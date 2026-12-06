/**
 * 主工作区项目上下文：把项目数据渲染成人类/Agent 可读文件。
 *
 * 只写两处，都在主工作区：
 *   - `.dsh-project/PROJECT.md`：由项目数据生成的项目地图，可随时重建；
 *   - `AGENTS.local.md`：可选的托管块，DSH 原生工作区指令链会加载它。
 *
 * 托管块只替换 `<!-- dsh-project:start -->` 与 `<!-- dsh-project:end -->` 之间的内容，
 * 块外用户内容原样保留；项目数据里的文本一律转义，避免把外部内容当成指令注入。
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
