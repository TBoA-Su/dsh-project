/**
 * 项目存储：一个项目 = 主工作区里的 `.dsh-project.json`。
 *
 * 文件格式（version 1）：
 *   {
 *     "version": 1,
 *     "revision": 1,
 *     "name": "项目名",
 *     "mainWorkspaceId": "工作区 ID",
 *     "mainWorkspacePath": "D:\\...\\主工作区",
 *     "members": [
 *       { "workspaceId": "工作区 ID", "path": "D:\\...\\主工作区" }
 *     ],
 *     "createdAt": "ISO",
 *     "updatedAt": "ISO"
 *   }
 * *
 * 项目只做分组，不复制会话；项目总对话 = 主工作区下的会话。
 */
import { readFile, writeFile, rename, unlink, mkdir, stat } from 'node:fs/promises'
import { basename, dirname, join, isAbsolute } from 'node:path'
import { randomUUID } from 'node:crypto'
import { ApiError } from './util.js'
import {
  syncProjectContext,
  clearProjectContext,
  migrateProjectContext,
  renderProjectMarkdown,
  readProjectMarkdown,
  writeProjectMarkdownContent,
} from './context.js'
import { buildExportPayload, parseExportPayload, resolveImportedMembers, assertImportSize } from './transfer.js'

const PROJECT_FILE = '.dsh-project.json'
const PROJECT_VERSION = 1
const MAX_PROJECT_NAME = 120
const MAX_PROJECT_MEMBERS = 100
const MAX_PROJECT_FILE_BYTES = 256 * 1024
const WINDOWS = process.platform === 'win32'
const MACOS = process.platform === 'darwin'

/** 项目文件写入串行化，避免同一 Host 进程内 read-check-write 竞争。 */
let mutationQueue = Promise.resolve()

function serializeMutation(operation) {
  const result = mutationQueue.then(operation, operation)
  mutationQueue = result.then(() => undefined, () => undefined)
  return result
}

/** 项目修订号；缺失时按 0 处理。 */
function projectRevision(project) {
  const value = project !== null && typeof project === 'object' ? project.revision : undefined
  return Number.isInteger(value) && value >= 0 ? value : 0
}

/** 读取调用方期望的 revision。 */
function requireRevision(body) {
  const value = body !== null && typeof body === 'object' ? body.revision : undefined
  if (!Number.isInteger(value) || value < 0) {
    throw new ApiError('bad-request', 'revision is required')
  }
  return value
}

/** 比较文件当前 revision 与调用方期望 revision。 */
function assertRevision(project, expected) {
  if (projectRevision(project) !== expected) {
    throw new ApiError('project-conflict', 'Project file changed; reload and retry', 409)
  }
}

/** 校验项目名：空值回退，超长拒绝。 */
function projectName(value, fallback) {
  const name = typeof value === 'string' ? value.trim() : ''
  if (name.length > MAX_PROJECT_NAME) {
    throw new ApiError('project-limit', `Project name is too long (max ${MAX_PROJECT_NAME})`)
  }
  return name !== '' ? name : fallback
}

/** 校验成员数量。 */
function assertMemberLimit(members) {
  if (members.length > MAX_PROJECT_MEMBERS) {
    throw new ApiError('project-limit', `Too many project members (max ${MAX_PROJECT_MEMBERS})`)
  }
}

/** 解析成员条目；当前 schema 只接受 { workspaceId, path } 对象。 */
function parseMember(entry) {
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
    throw new ApiError('project-invalid', 'Project member must be an object with a path')
  }
  const path = typeof entry.path === 'string' ? entry.path.trim() : ''
  if (path === '') {
    throw new ApiError('project-invalid', 'Project member path must be a non-empty string')
  }
  return {
    workspaceId: typeof entry.workspaceId === 'string' ? entry.workspaceId : '',
    path,
  }
}

/** 解析当前 version 1 项目文件。 */
function parseProject(parsed) {
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError('project-invalid', 'Project file must be a JSON object')
  }
  if (parsed.version !== PROJECT_VERSION) {
    throw new ApiError('project-invalid', `Unsupported project version: ${String(parsed.version)}`)
  }
  const members = []
  const rawMembers = Array.isArray(parsed.members) ? parsed.members : []
  for (const entry of rawMembers) {
    const member = parseMember(entry)
    if (!members.some((existing) => samePath(existing.path, member.path))) members.push(member)
  }
  const name = typeof parsed.name === 'string' ? parsed.name.trim() : ''
  if (name.length > MAX_PROJECT_NAME) {
    throw new ApiError('project-invalid', `Project name is too long (max ${MAX_PROJECT_NAME})`)
  }
  return {
    version: PROJECT_VERSION,
    revision: projectRevision(parsed),
    name,
    mainWorkspaceId: typeof parsed.mainWorkspaceId === 'string' ? parsed.mainWorkspaceId : '',
    mainWorkspacePath: typeof parsed.mainWorkspacePath === 'string' ? parsed.mainWorkspacePath : '',
    members,
    createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
  }
}

/** 工作区在项目文件中的持久化引用。 */
function workspaceRef(workspace) {
  return { workspaceId: workspace.workspaceId, path: workspace.path }
}

/** 规范化比较路径：Windows 大小写不敏感；POSIX 保留大小写和反斜杠。 */
export function samePath(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const clean = (value) => {
    if (WINDOWS) {
      const normalized = value.replace(/\//gu, '\\').replace(/\\+$/u, '')
      return normalized === '' ? '\\' : normalized
    }
    if (value === '/') return '/'
    return value.replace(/\/+$/u, '')
  }
  const left = clean(a)
  const right = clean(b)
  if (left === right) return true
  if (WINDOWS) return left.toLowerCase() === right.toLowerCase()
  /* macOS 默认卷大小写不敏感；Linux 保持大小写敏感。 */
  if (MACOS) return left.toLowerCase() === right.toLowerCase()
  return false
}

/** 当前注册的 DSH 工作区列表。 */
export function listWorkspaces(ctx) {
  const registry = ctx === null || ctx === undefined ? undefined : ctx.get('workspaceRegistry')
  if (registry === undefined || registry === null || typeof registry.list !== 'function') {
    throw new ApiError('workspace-unavailable', 'Workspace registry is unavailable', 503)
  }
  return registry.list().map((workspace) => ({
    workspaceId: String(workspace.id),
    path: workspace.path,
    title: workspace.title,
    sessionIds: Array.isArray(workspace.sessionIds) ? workspace.sessionIds.map(String) : [],
  }))
}

/** 找到注册工作区，找不到返回 undefined。 */
function findWorkspace(workspaces, path) {
  return workspaces.find((workspace) => samePath(workspace.path, path))
}

/** 按 ID 找注册工作区。 */
function findWorkspaceById(workspaces, workspaceId) {
  if (typeof workspaceId !== 'string' || workspaceId === '') return undefined
  return workspaces.find((workspace) => workspace.workspaceId === workspaceId)
}

/** 成员引用优先按 ID 解析，路径只作为旧文件/失效 ID 的回退。 */
function resolveMember(member, workspaces) {
  const byId = findWorkspaceById(workspaces, member.workspaceId)
  if (byId !== undefined) return byId
  return findWorkspace(workspaces, member.path)
}

/** 要求路径是已注册工作区。 */
function requireWorkspace(workspaces, path, field) {
  if (typeof path !== 'string' || path.trim() === '') {
    throw new ApiError('bad-request', `${field ?? 'path'} must be a non-empty string`)
  }
  const workspace = findWorkspace(workspaces, path)
  if (workspace === undefined) {
    throw new ApiError('workspace-unknown', `Not a registered DSH workspace: ${path}`, 403)
  }
  return workspace
}

/** 把项目文件内容规范化成对外视图。 */
function normalizeProject(parsed, mainWorkspace, workspaces) {
  const project = parseProject(parsed)
  assertMemberLimit(project.members)
  const name = project.name !== '' ? project.name : basename(mainWorkspace.path)
  const refs = []
  for (const member of project.members) {
    const workspace = resolveMember(member, workspaces)
    const path = workspace !== undefined ? workspace.path : member.path
    if (!refs.some((entry) => samePath(entry.path, path))) {
      refs.push({
        workspaceId: workspace !== undefined ? workspace.workspaceId : member.workspaceId,
        path,
      })
    }
  }
  if (!refs.some((entry) => samePath(entry.path, mainWorkspace.path))) {
    refs.unshift(workspaceRef(mainWorkspace))
  }
  const members = refs.map((ref) => {
    const workspace = resolveMember(ref, workspaces)
    return {
      path: workspace !== undefined ? workspace.path : ref.path,
      title: workspace !== undefined ? workspace.title : basename(ref.path),
      workspaceId: workspace !== undefined ? workspace.workspaceId : (ref.workspaceId === '' ? null : ref.workspaceId),
      registered: workspace !== undefined,
    }
  })
  return {
    name,
    mainPath: mainWorkspace.path,
    mainWorkspaceId: mainWorkspace.workspaceId,
    revision: project.revision,
    members,
    contextPath: join(mainWorkspace.path, '.dsh-project', 'PROJECT.md'),
    instructionsPath: join(mainWorkspace.path, 'AGENTS.local.md'),
  }
}

/** 列出所有工作区里的项目文件。 */
export async function listProjects(ctx) {
  const workspaces = listWorkspaces(ctx)
  const projects = []
  const errors = []
  for (const workspace of workspaces) {
    const file = join(workspace.path, PROJECT_FILE)
    try {
      const parsed = await readProjectFileAt(file)
      projects.push(normalizeProject(parsed, workspace, workspaces))
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.code === 'ENOENT') continue
      errors.push({
        mainPath: workspace.path,
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }
  return { projects, workspaces, errors, platform: process.platform }
}

/** 原子写入项目文件。 */
async function writeProjectFile(mainPath, payload) {
  const file = join(mainPath, PROJECT_FILE)
  const temp = join(mainPath, `.dsh-project.${randomUUID()}.tmp`)
  await mkdir(dirname(file), { recursive: true })
  const content = `${JSON.stringify(payload, null, 2)}\n`
  if (Buffer.byteLength(content) > MAX_PROJECT_FILE_BYTES) {
    throw new ApiError('project-limit', `Project file is too large (max ${MAX_PROJECT_FILE_BYTES} bytes)`)
  }
  await writeFile(temp, content, 'utf8')
  await rename(temp, file)
}

/** 读取单个项目文件并检查大小。 */
async function readProjectFileAt(file) {
  const info = await stat(file)
  if (info.size > MAX_PROJECT_FILE_BYTES) {
    throw new ApiError('project-invalid', `Project file is too large (max ${MAX_PROJECT_FILE_BYTES} bytes)`)
  }
  const text = await readFile(file, 'utf8')
  return parseProject(JSON.parse(text))
}

/** 读取已有项目文件（没有则 undefined）。 */
async function readProjectFile(mainPath) {
  try {
    return await readProjectFileAt(join(mainPath, PROJECT_FILE))
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') return undefined
    if (error instanceof ApiError) throw error
    throw new ApiError('project-invalid', error instanceof Error ? error.message : String(error))
  }
}

/** 从请求体读取 autoInstructions 开关。 */
function contextAutoInstructions(body) {
  return body !== null && typeof body === 'object' && body.autoInstructions === true
}

/** 项目上下文写入失败不阻断项目本身，只记录诊断。 */
async function syncContext(project, body = {}) {
  const autoInstructions = body !== null && typeof body === 'object' && body.autoInstructions === true
  try {
    await syncProjectContext(project, { autoInstructions })
  } catch (error) {
    // 上下文文件是辅助产物；失败时保留项目数据，由客户端提示用户。
    throw new ApiError('project-context-failed', error instanceof Error ? error.message : String(error), 500)
  }
}

/** 导出项目（只返回数据，不写文件）。 */
export async function exportProject(ctx, body = {}) {
  const workspaces = listWorkspaces(ctx)
  const mainWorkspace = requireWorkspace(workspaces, body.mainPath, 'mainPath')
  const existing = await readProjectFile(mainWorkspace.path)
  if (existing === undefined) throw new ApiError('project-unknown', 'Project file does not exist', 404)
  const project = normalizeProject(existing, mainWorkspace, workspaces)
  const projectMap = await readProjectMarkdown(mainWorkspace.path)
  const payload = buildExportPayload(project, {
    projectMap,
    autoInstructions: contextAutoInstructions(body),
  })
  assertImportSize(Buffer.byteLength(JSON.stringify(payload)))
  return payload
}

/** 导入项目：在目标主工作区创建项目文件，成员必须能解析到本机工作区。 */
export async function importProject(ctx, body = {}) {
  return serializeMutation(async () => {
    const parsed = parseExportPayload(body?.payload)
    const workspaces = listWorkspaces(ctx)
    const remap = body !== null && typeof body.remap === 'object' && body.remap !== null ? body.remap : {}
    const { members, missing } = resolveImportedMembers(parsed.members, workspaces, remap)
    if (missing.length > 0) {
      throw new ApiError('import-unresolved', `Some members are not registered workspaces: ${missing.map((entry) => entry.path).join(', ')}`, 409)
    }
    const targetPath = typeof body.mainPath === 'string' && body.mainPath !== ''
      ? body.mainPath
      : parsed.mainWorkspacePath
    const mainWorkspace = requireWorkspace(workspaces, targetPath, 'mainPath')
    /* 显式指定的新主工作区可能不在原成员里：把它加入成员，而不是拒绝导入。 */
    const importMembers = members.some((workspace) => samePath(workspace.path, mainWorkspace.path))
      ? members
      : [mainWorkspace, ...members]
    assertMemberLimit(importMembers)
    const existing = await readProjectFile(mainWorkspace.path)
    if (existing !== undefined && body.overwrite !== true) {
      throw new ApiError('project-exists', 'Target workspace already has a project file', 409)
    }
    const now = new Date().toISOString()
    const payload = {
      version: PROJECT_VERSION,
      revision: 1,
      name: projectName(parsed.name, basename(mainWorkspace.path)),
      mainWorkspaceId: mainWorkspace.workspaceId,
      mainWorkspacePath: mainWorkspace.path,
      members: importMembers.map(workspaceRef),
      createdAt: now,
      updatedAt: now,
    }
    await writeProjectFile(mainWorkspace.path, payload)
    const project = normalizeProject(payload, mainWorkspace, listWorkspaces(ctx))
    /* 导入时优先恢复导出里的项目地图，再按当前数据重建，保证路径是本机的。 */
    if (typeof parsed.context?.projectMap === 'string' && parsed.context.projectMap !== '') {
      await writeProjectMarkdownContent(mainWorkspace.path, renderProjectMarkdown(project))
    }
    await syncContext(project, { ...body, autoInstructions: parsed.context?.autoInstructions === true || contextAutoInstructions(body) })
    return project
  })
}

/**
 * 把现有项目作为模板创建新项目。
 *
 * 与导入不同：成员来自本机已注册工作区，只复制项目名和成员集合，
 * 不复制任何项目文件内容，也不会覆盖已有项目。
 */
export async function createProjectFromTemplate(ctx, body = {}) {
  return serializeMutation(async () => {
    const workspaces = listWorkspaces(ctx)
    const source = requireWorkspace(workspaces, body.sourcePath, 'sourcePath')
    const existing = await readProjectFile(source.path)
    if (existing === undefined) throw new ApiError('project-unknown', 'Template project does not exist', 404)
    const template = normalizeProject(existing, source, workspaces)
    const target = requireWorkspace(workspaces, body.mainPath, 'mainPath')
    if (await readProjectFile(target.path) !== undefined) {
      throw new ApiError('project-exists', 'Target workspace already has a project file', 409)
    }
    const memberRefs = []
    const requested = Array.isArray(body.members) ? body.members : template.members.map((member) => member.path)
    for (const path of requested) {
      const workspace = requireWorkspace(workspaces, path, 'members[]')
      if (!memberRefs.some((member) => samePath(member.path, workspace.path))) memberRefs.push(workspaceRef(workspace))
    }
    if (!memberRefs.some((member) => samePath(member.path, target.path))) memberRefs.unshift(workspaceRef(target))
    assertMemberLimit(memberRefs)
    const now = new Date().toISOString()
    const payload = {
      version: PROJECT_VERSION,
      revision: 1,
      name: projectName(body.name, template.name),
      mainWorkspaceId: target.workspaceId,
      mainWorkspacePath: target.path,
      members: memberRefs,
      createdAt: now,
      updatedAt: now,
    }
    await writeProjectFile(target.path, payload)
    const project = normalizeProject(payload, target, listWorkspaces(ctx))
    await syncContext(project, body)
    return project
  })
}

/** 读取一个项目的上下文视图（只读，不写文件）。 */
export async function readProjectContext(ctx, body = {}) {
  const workspaces = listWorkspaces(ctx)
  const mainWorkspace = requireWorkspace(workspaces, body.mainPath, 'mainPath')
  const existing = await readProjectFile(mainWorkspace.path)
  if (existing === undefined) throw new ApiError('project-unknown', 'Project file does not exist', 404)
  const project = normalizeProject(existing, mainWorkspace, workspaces)
  return {
    project,
    markdown: renderProjectMarkdown(project),
    contextPath: project.contextPath,
    instructionsPath: project.instructionsPath,
  }
}

/** 新建项目（主工作区必须已注册）。 */
export async function createProject(ctx, body = {}) {
  return serializeMutation(async () => {
    const workspaces = listWorkspaces(ctx)
    const mainWorkspace = requireWorkspace(workspaces, body.mainPath, 'mainPath')
    const name = projectName(body.name, basename(mainWorkspace.path))
    const existing = await readProjectFile(mainWorkspace.path)
    if (existing !== undefined) {
      throw new ApiError('project-exists', 'This workspace already has a project file', 409)
    }
    const now = new Date().toISOString()
    const payload = {
      version: PROJECT_VERSION,
      revision: 1,
      name,
      mainWorkspaceId: mainWorkspace.workspaceId,
      mainWorkspacePath: mainWorkspace.path,
      members: [workspaceRef(mainWorkspace)],
      createdAt: now,
      updatedAt: now,
    }
    await writeProjectFile(mainWorkspace.path, payload)
    const project = normalizeProject(payload, mainWorkspace, listWorkspaces(ctx))
    await syncContext(project, body)
    return project
  })
}

/** 保存项目（改名 / 成员 / 主工作区切换）。 */
export async function saveProject(ctx, body = {}) {
  return serializeMutation(async () => {
    const workspaces = listWorkspaces(ctx)
    const mainWorkspace = requireWorkspace(workspaces, body.mainPath, 'mainPath')
    const expectedRevision = requireRevision(body)
    const existing = await readProjectFile(mainWorkspace.path)
    if (existing === undefined) {
      throw new ApiError('project-unknown', 'Project file does not exist', 404)
    }
    assertRevision(existing, expectedRevision)
    const requested = Array.isArray(body.members) ? body.members : []
    const memberRefs = []
    for (const entry of requested) {
      const path = typeof entry === 'string' ? entry : ''
      if (path === '') continue
      const workspace = requireWorkspace(workspaces, path, 'members[]')
      if (!memberRefs.some((member) => samePath(member.path, workspace.path))) memberRefs.push(workspaceRef(workspace))
    }
    if (!memberRefs.some((member) => samePath(member.path, mainWorkspace.path))) memberRefs.unshift(workspaceRef(mainWorkspace))
    const name = projectName(
      body.name,
      typeof existing.name === 'string' && existing.name.trim() !== '' ? existing.name.trim() : basename(mainWorkspace.path),
    )
    const payload = {
      version: PROJECT_VERSION,
      revision: expectedRevision + 1,
      name,
      mainWorkspaceId: mainWorkspace.workspaceId,
      mainWorkspacePath: mainWorkspace.path,
      members: memberRefs,
      createdAt: typeof existing.createdAt === 'string' ? existing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await writeProjectFile(mainWorkspace.path, payload)
    const project = normalizeProject(payload, mainWorkspace, listWorkspaces(ctx))
    await syncContext(project, body)
    return project
  })
}

/** 删除项目文件（不删除工作区/会话/文件目录）。 */
export async function deleteProject(ctx, body = {}) {
  return serializeMutation(async () => {
    const workspaces = listWorkspaces(ctx)
    const mainWorkspace = requireWorkspace(workspaces, body.mainPath, 'mainPath')
    const expectedRevision = requireRevision(body)
    const existing = await readProjectFile(mainWorkspace.path)
    if (existing === undefined) {
      throw new ApiError('project-unknown', 'Project file does not exist', 404)
    }
    assertRevision(existing, expectedRevision)
    const file = join(mainWorkspace.path, PROJECT_FILE)
    try {
      await unlink(file)
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.code === 'ENOENT') {
        throw new ApiError('project-unknown', 'Project file does not exist', 404)
      }
      throw new ApiError('project-delete-failed', error instanceof Error ? error.message : String(error), 500)
    }
    await clearProjectContext(mainWorkspace.path, { autoInstructions: true })
    return { deleted: true, mainPath: mainWorkspace.path }
  })
}

/** 把项目文件从旧主工作区移动到新的主工作区（新主工作区必须是成员）。 */
export async function moveProject(ctx, body = {}) {
  return serializeMutation(async () => {
    const workspaces = listWorkspaces(ctx)
    const from = requireWorkspace(workspaces, body.mainPath, 'mainPath')
    const to = requireWorkspace(workspaces, body.newMainPath, 'newMainPath')
    if (samePath(from.path, to.path)) return null
    const expectedRevision = requireRevision(body)
    const existing = await readProjectFile(from.path)
    if (existing === undefined) throw new ApiError('project-unknown', 'Project file does not exist', 404)
    assertRevision(existing, expectedRevision)
    if (await readProjectFile(to.path) !== undefined) {
      throw new ApiError('project-conflict', 'Target workspace already has a project file', 409)
    }
    const memberRefs = []
    for (const member of existing.members) {
      const workspace = resolveMember(member, workspaces)
      const path = workspace !== undefined ? workspace.path : member.path
      if (!memberRefs.some((value) => samePath(value.path, path))) {
        memberRefs.push({ workspaceId: workspace !== undefined ? workspace.workspaceId : member.workspaceId, path })
      }
    }
    for (const workspace of [to, from]) {
      if (!memberRefs.some((member) => samePath(member.path, workspace.path))) memberRefs.push(workspaceRef(workspace))
    }
    assertMemberLimit(memberRefs)
    const payload = {
      version: PROJECT_VERSION,
      revision: expectedRevision + 1,
      name: projectName(existing.name, basename(to.path)),
      mainWorkspaceId: to.workspaceId,
      mainWorkspacePath: to.path,
      members: memberRefs,
      createdAt: typeof existing.createdAt === 'string' ? existing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await writeProjectFile(to.path, payload)
    const project = normalizeProject(payload, to, listWorkspaces(ctx))
    /* 迁移：在新主工作区重建上下文，再清理旧主工作区的插件产物。 */
    await migrateProjectContext(project, from.path, { autoInstructions: contextAutoInstructions(body) })
    try {
      await unlink(join(from.path, PROJECT_FILE))
    } catch {
      /* 旧文件已不存在，视为成功 */
    }
    return project
  })
}

/** 保证目录是已注册工作区；未注册则注册（供项目添加子工作区使用）。 */
export async function ensureWorkspace(ctx, body = {}) {
  const rawPath = typeof body.path === 'string' ? body.path.trim() : ''
  if (rawPath === '' || !isAbsolute(rawPath)) {
    throw new ApiError('bad-request', 'path must be an absolute directory path')
  }
  let info
  try {
    info = await stat(rawPath)
  } catch {
    throw new ApiError('not-found', `Directory does not exist: ${rawPath}`, 404)
  }
  if (!info.isDirectory()) throw new ApiError('not-directory', `Not a directory: ${rawPath}`, 400)
  const registry = ctx.get('workspaceRegistry')
  const existing = listWorkspaces(ctx).find((workspace) => samePath(workspace.path, rawPath))
  if (existing !== undefined) return existing
  if (registry === undefined || registry === null || typeof registry.create !== 'function') {
    throw new ApiError('workspace-unavailable', 'Workspace registry cannot create workspaces', 503)
  }
  try {
    const created = await registry.create(rawPath, typeof body.title === 'string' && body.title.trim() !== '' ? body.title.trim() : undefined)
    return {
      workspaceId: String(created.id),
      path: created.path,
      title: created.title,
      sessionIds: Array.isArray(created.sessionIds) ? created.sessionIds.map(String) : [],
    }
  } catch (error) {
    throw new ApiError('workspace-create-failed', error instanceof Error ? error.message : String(error), 500)
  }
}
