/**
 * 主工作区项目上下文：让主工作区会话知道项目与成员工作区。
 *
 * 两条互补路径：
 *   1. 动态注入：通过 `ctx.systemPrompt.context()` 在每次请求时给项目主工作区的
 *      会话附加项目上下文。它总是最新的，也不依赖文件是否被读取。
 *   2. 可读产物：`.dsh-project/PROJECT.md` 是由项目数据生成的项目地图，
 *      可选地把摘要写进主工作区 `AGENTS.local.md` 的托管块。
 *
 * 注入只按 Session 的工作目录（header.cwd）匹配项目主工作区，不碰其它会话。
 * 项目数据里的文本一律转义，避免外部内容变成指令。
 */
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

const CONTEXT_DIR = '.dsh-project'
const CONTEXT_FILE = 'PROJECT.md'
const INSTRUCTIONS_FILE = 'AGENTS.local.md'
const BLOCK_START = '<!-- dsh-project:start -->'
const BLOCK_END = '<!-- dsh-project:end -->'
const MAX_PROJECT_MD_BYTES = 64 * 1024
const MAX_INSTRUCTIONS_BYTES = 256 * 1024
const MAX_SESSION_TEXT_BYTES = 8 * 1024
/* 排在官方 WORKING_DIRECTORY(100) / SANDBOX_POLICY(110) 之后，保持运行事实在前。 */
const CONTEXT_ORDER = 950
const CONTEXT_NAME = 'dsh-project:workspace'

/** 最近一次成功读取的项目列表；prompt 回调是同步的，只读这个快照。 */
let projectsCache = []

/** 当前作用域的重算钩子；未启用时为 null。 */
let writableRootsRefresh = null

/** 开关变化后重算已有会话的授权。 */
export function refreshWritableRoots() {
  if (typeof writableRootsRefresh === 'function') writableRootsRefresh()
}


/** 由 Host 路由在读取或写入项目后更新快照，并重算已有会话的授权。 */
export function refreshProjectCache(projects) {
  projectsCache = Array.isArray(projects) ? projects : []
  refreshWritableRoots()
}

/** 转义会改变 Markdown/HTML 结构的字符，防止项目名等外部内容变成指令。 */
function escapeText(value) {
  return String(value ?? '')
    .replace(/&/gu, '&amp;')
    .replace(/</gu, '&lt;')
    .replace(/>/gu, '&gt;')
    .replace(/[[\]`]/gu, (match) => `\\${match}`)
    .replace(/\r?\n/gu, ' ')
    .trim()
}

/** 代码路径用行内代码呈现，反引号本身会被替换。 */
function inlineCode(value) {
  return `\`${escapeText(value).replace(/`/gu, "'")}\``
}

/** 生成 `.dsh-project/PROJECT.md` 的内容。 */
export function renderProjectMarkdown(project) {
  const lines = [
    `# ${escapeText(project.name)}`,
    '',
    '本文件由 dsh-project 插件根据 `.dsh-project.json` 生成，可以随时重建。',
    '请修改 `.dsh-project.json` 或使用插件界面，不要手工编辑本文件。',
    '',
    '## 项目',
    '',
    `- 名称：${escapeText(project.name)}`,
    `- 主工作区：${inlineCode(project.mainPath)}`,
    `- 成员工作区：${project.members.length} 个`,
    '',
    '## 成员工作区',
    '',
  ]
  project.members.forEach((member, index) => {
    const label = member.path === project.mainPath ? '（主工作区）' : ''
    const state = member.registered === false ? '，未注册' : ''
    lines.push(`${index + 1}. ${escapeText(member.title || member.path)}${label}${state}`)
    lines.push(`   - 路径：${inlineCode(member.path)}`)
    if (typeof member.workspaceId === 'string' && member.workspaceId !== '') {
      lines.push(`   - 工作区 ID：${inlineCode(member.workspaceId)}`)
    }
  })
  lines.push(
    '',
    '## 约定',
    '',
    '- 项目只做工作区分组，不复制会话，也不修改 DSH 会话数据。',
    '- 项目文件保存在主工作区的 `.dsh-project.json`。',
    '- 其它成员工作区保持独立，各自的会话仍属于各自的工作区。',
    '- 需要读取或修改其它成员工作区时，先确认当前会话的文件权限。',
    '',
  )
  return lines.join('\n')
}

/** 项目上下文的紧凑版，用于每次请求的运行时注入。 */
export function renderSessionContext(project) {
  const lines = [
    `当前会话属于 DSH 项目「${escapeText(project.name)}」。`,
    `主工作区：${project.mainPath}`,
    `项目文件：${join(project.mainPath, '.dsh-project.json')}`,
    `项目地图：${join(project.mainPath, CONTEXT_DIR, CONTEXT_FILE)}`,
    '',
    '成员工作区：',
  ]
  for (const member of project.members) {
    const label = member.path === project.mainPath ? '（主工作区）' : ''
    const state = member.registered === false ? '（未注册）' : ''
    lines.push(`- ${member.path}${label}${state}`)
  }
  lines.push(
    '',
    '说明：项目只做分组，成员工作区的会话仍属于各自工作区；读取或修改其它工作区前先确认当前的文件权限。',
  )
  const text = lines.join('\n')
  return Buffer.byteLength(text) > MAX_SESSION_TEXT_BYTES ? '' : text
}

/** 生成托管块内容（放进 AGENTS.local.md）。 */
function renderInstructionsBlock(project) {
  const members = project.members
    .map((member) => {
      const label = member.path === project.mainPath ? '主工作区' : '成员工作区'
      return `- ${label}：${inlineCode(member.path)}`
    })
    .join('\n')
  return [
    BLOCK_START,
    '',
    `## 项目：${escapeText(project.name)}`,
    '',
    '本段由 dsh-project 插件维护；修改项目后请让插件重新生成。',
    '',
    `- 项目文件：${inlineCode(join(project.mainPath, '.dsh-project.json'))}`,
    `- 项目地图：${inlineCode(join(project.mainPath, CONTEXT_DIR, CONTEXT_FILE))}`,
    members,
    '',
    '引用 `PROJECT.md` 可以查看完整的成员工作区列表；项目只做分组，成员工作区的会话保持不变。',
    '',
    BLOCK_END,
  ].join('\n')
}

/** 原子写入文本文件。 */
async function writeAtomic(file, content) {
  await mkdir(dirname(file), { recursive: true })
  const temp = `${file}.${randomUUID()}.tmp`
  await writeFile(temp, content, 'utf8')
  try {
    await rename(temp, file)
  } catch (error) {
    await unlink(temp).catch(() => {})
    throw error
  }
}

/** 直接写入给定的项目地图内容（导入恢复时使用）。 */
export async function writeProjectMarkdownContent(mainPath, content) {
  if (Buffer.byteLength(content) > MAX_PROJECT_MD_BYTES) {
    throw new Error(`PROJECT.md is too large (max ${MAX_PROJECT_MD_BYTES} bytes)`)
  }
  await writeAtomic(join(mainPath, CONTEXT_DIR, CONTEXT_FILE), content)
}

/** 写 `.dsh-project/PROJECT.md`。 */
export async function writeProjectMarkdown(project) {
  const content = renderProjectMarkdown(project)
  if (Buffer.byteLength(content) > MAX_PROJECT_MD_BYTES) {
    throw new Error(`PROJECT.md is too large (max ${MAX_PROJECT_MD_BYTES} bytes)`)
  }
  await writeAtomic(join(project.mainPath, CONTEXT_DIR, CONTEXT_FILE), content)
}

/** 把托管块写进主工作区的 AGENTS.local.md，保留块外内容。 */
export async function writeInstructionsBlock(project) {
  const file = join(project.mainPath, INSTRUCTIONS_FILE)
  const block = renderInstructionsBlock(project)
  let existing = ''
  try {
    existing = await readFile(file, 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code !== 'ENOENT') throw error
  }
  const start = existing.indexOf(BLOCK_START)
  const end = existing.indexOf(BLOCK_END)
  let next
  if (start >= 0 && end > start) {
    next = `${existing.slice(0, start)}${block}${existing.slice(end + BLOCK_END.length)}`
  } else if (existing.trim() === '') {
    next = `${block}\n`
  } else {
    next = `${existing.replace(/\s*$/u, '')}\n\n${block}\n`
  }
  if (Buffer.byteLength(next) > MAX_INSTRUCTIONS_BYTES) {
    throw new Error(`AGENTS.local.md is too large (max ${MAX_INSTRUCTIONS_BYTES} bytes)`)
  }
  await writeAtomic(file, next)
}

/** 从 AGENTS.local.md 移除托管块；文件为空时删除文件。 */
export async function removeInstructionsBlock(mainPath) {
  const file = join(mainPath, INSTRUCTIONS_FILE)
  let existing
  try {
    existing = await readFile(file, 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') return
    throw error
  }
  const start = existing.indexOf(BLOCK_START)
  const end = existing.indexOf(BLOCK_END)
  if (start < 0 || end <= start) return
  const next = `${existing.slice(0, start)}${existing.slice(end + BLOCK_END.length)}`.replace(/\s*\n{3,}/gu, '\n\n').replace(/\s+$/u, '')
  if (next.trim() === '') {
    await unlink(file).catch(() => {})
    return
  }
  await writeAtomic(file, `${next}\n`)
}

/** 读取已有 PROJECT.md（用于迁移时判断是否需要保留用户可见历史）。 */
export async function readProjectMarkdown(mainPath) {
  try {
    return await readFile(join(mainPath, CONTEXT_DIR, CONTEXT_FILE), 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') return undefined
    throw error
  }
}

/**
 * 迁移项目上下文到新的主工作区。
 *
 * PROJECT.md 的内容完全由项目数据生成，因此直接在新主工作区重建即可；
 * 旧主工作区只清理插件生成的托管块和项目地图，不碰用户其它文件。
 *
 * @param project 迁移后的项目视图（mainPath 已是新主工作区）
 * @param previousMainPath 旧主工作区路径
 * @param options autoInstructions 是否维护 AGENTS.local.md 托管块
 */
export async function migrateProjectContext(project, previousMainPath, options = {}) {
  await syncProjectContext(project, options)
  if (previousMainPath === project.mainPath) return
  await clearProjectContext(previousMainPath, { autoInstructions: true })
}

/** 重新生成项目上下文文件；autoInstructions 决定是否写 AGENTS.local.md 托管块。 */
export async function syncProjectContext(project, options = {}) {
  await writeProjectMarkdown(project)
  if (options.autoInstructions === true) await writeInstructionsBlock(project)
  else await removeInstructionsBlock(project.mainPath)
}

/** 删除项目上下文：只清理插件生成的文件和托管块。 */
export async function clearProjectContext(mainPath, options = {}) {
  if (options.autoInstructions === true) await removeInstructionsBlock(mainPath)
  const file = join(mainPath, CONTEXT_DIR, CONTEXT_FILE)
  await unlink(file).catch(() => {})
}

/**
 * 注册运行时项目上下文注入。
 *
 * 只有工作目录等于某个项目主工作区的 Session 才会拿到这段上下文；
 * 每次组装请求时重新读取项目文件，因此不会出现过期内容。
 *
 * @param ctx Cordis 上下文
 * @param listProjects 读取当前项目列表的函数
 */
export function applySessionContext(ctx) {
  const systemPrompt = ctx.get('systemPrompt')
  if (systemPrompt === undefined || systemPrompt === null || typeof systemPrompt.context !== 'function') {
    ctx.logger?.warn?.('dsh-project: systemPrompt is unavailable; session context injection disabled')
    return
  }
  /* 官方 context order 只覆盖内置项；外部贡献用固定值，排在 WORKING_DIRECTORY 之后。 */
  const order = CONTEXT_ORDER
  try {
    ctx.effect(() => systemPrompt.context({
      name: CONTEXT_NAME,
      order,
      interpolate: false,
      text: (context) => {
        const session = context?.agent?.session
        const cwd = session?.header?.cwd
        if (typeof cwd !== 'string' || cwd === '') return ''
        const project = projectsCache.find((entry) => entry.mainPath === cwd)
        if (project === undefined) return ''
        return renderSessionContext(project)
      },
    }), 'dsh-project: session context')
  } catch (error) {
    ctx.logger?.warn?.(`dsh-project: cannot register session context: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * 给项目主工作区的会话注册成员工作区可写根。
 *
 * 只在用户显式开启、且 Session 的工作目录等于某个项目主工作区时注册；
 * Session 释放时移除。成员或主工作区变化后由当前会话的下次创建/显式刷新重建。
 *
 * @param ctx Cordis 上下文
 */
export function applyWritableRoots(ctx) {
  const sandboxPolicy = ctx.get('sandboxPolicy')
  if (sandboxPolicy === undefined || sandboxPolicy === null || typeof sandboxPolicy.registerWritableRoot !== 'function') {
    ctx.logger?.warn?.('dsh-project: sandboxPolicy is unavailable; writable roots disabled')
    return
  }
  const sessionGrants = new WeakMap()

  const revoke = (session) => {
    const state = sessionGrants.get(session)
    if (state === undefined) return
    sessionGrants.delete(session)
    for (const dispose of state.disposers) {
      try {
        dispose()
      } catch {
        /* 已释放 */
      }
    }
  }

  const wantedRoots = (cwd) => {
    if (writableRootsEnabled !== true) return []
    const project = projectsCache.find((entry) => entry.mainPath === cwd)
    if (project === undefined) return null
    return project.members
      .filter((member) => member.registered !== false
        && typeof member.path === 'string'
        && member.path !== ''
        && member.path !== project.mainPath)
      .map((member) => member.path)
  }

  const applyTo = (session) => {
    const cwd = session?.header?.cwd
    if (typeof cwd !== 'string' || cwd === '') return
    const roots = wantedRoots(cwd)
    if (roots === null || roots === undefined) {
      revoke(session)
      return
    }
    const state = sessionGrants.get(session)
    if (state !== undefined && state.roots.length === roots.length && state.roots.every((root, index) => root === roots[index])) return
    revoke(session)
    const disposers = []
    for (const directory of roots) {
      try {
        const dispose = sandboxPolicy.registerWritableRoot(session, directory)
        if (typeof dispose === 'function') disposers.push(dispose)
      } catch (error) {
        ctx.logger?.warn?.(`dsh-project: cannot grant ${directory}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    sessionGrants.set(session, { roots, disposers })
  }

  const liveSessions = new Set()
  ctx.on('session/created', (session) => {
    liveSessions.add(session)
    applyTo(session)
  })
  ctx.on('session/disposed', (session) => {
    liveSessions.delete(session)
    revoke(session)
  })

  /* 开关或项目数据变化后，重算已有会话的授权。 */
  const refresh = () => {
    for (const session of liveSessions) applyTo(session)
  }
  writableRootsRefresh = refresh
  ctx.effect(() => () => {
    writableRootsRefresh = null
    for (const session of liveSessions) revoke(session)
    liveSessions.clear()
  }, 'dsh-project: writable roots')
}

/** 运行时开关：由 Host 路由设置，默认关闭。 */
let writableRootsEnabled = false

/** 设置是否为主会话注册成员工作区可写根，并立即重算。 */
export function setWritableRootsEnabled(enabled) {
  writableRootsEnabled = enabled === true
  refreshWritableRoots()
}

/** 读取当前开关状态。 */
export function isWritableRootsEnabled() {
  return writableRootsEnabled
}
