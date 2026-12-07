/**
 * 项目导入 / 导出。
 *
 * 导出只包含项目分组关系，不含会话数据、密钥或诊断日志：
 *   {
 *     "format": "dsh-project",
 *     "formatVersion": 1,
 *     "exportedAt": "ISO",
 *     "project": { name, mainWorkspacePath, members: [{ workspaceId, path }] }
 *   }
 *
 * 导入按 workspaceId 优先匹配本机已注册工作区，路径作为回退；
 * 成员无法匹配时要求调用方提供 remap，不会静默丢成员。
 */
import { ApiError } from './util.js'
import { samePath } from './project.js'

const EXPORT_FORMAT = 'dsh-project'
const EXPORT_FORMAT_VERSION = 1
const MAX_IMPORT_BYTES = 256 * 1024
const MAX_PROJECT_NAME = 120
const MAX_PROJECT_MEMBERS = 100

/** 转义不用于导出文本；这里只做结构校验，保持纯 JSON。 */

/** 校验导出载荷的基本结构，返回规范化结果。 */
export function parseExportPayload(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new ApiError('import-invalid', 'Export payload must be a JSON object')
  }
  if (raw.format !== EXPORT_FORMAT) {
    throw new ApiError('import-invalid', `Unsupported export format: ${String(raw.format)}`)
  }
  if (raw.formatVersion !== EXPORT_FORMAT_VERSION) {
    throw new ApiError('import-invalid', `Unsupported export version: ${String(raw.formatVersion)}`)
  }
  const project = raw.project
  if (project === null || typeof project !== 'object' || Array.isArray(project)) {
    throw new ApiError('import-invalid', 'Export payload is missing the project object')
  }
  const name = typeof project.name === 'string' ? project.name.trim() : ''
  if (name === '') throw new ApiError('import-invalid', 'Project name is required')
  if (name.length > MAX_PROJECT_NAME) throw new ApiError('import-invalid', `Project name is too long (max ${MAX_PROJECT_NAME})`)
  const rawMembers = Array.isArray(project.members) ? project.members : []
  if (rawMembers.length === 0) throw new ApiError('import-invalid', 'Project must contain at least one member')
  if (rawMembers.length > MAX_PROJECT_MEMBERS) {
    throw new ApiError('import-invalid', `Too many project members (max ${MAX_PROJECT_MEMBERS})`)
  }
  const members = []
  for (const entry of rawMembers) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new ApiError('import-invalid', 'Project member must be an object')
    }
    const path = typeof entry.path === 'string' ? entry.path.trim() : ''
    if (path === '') throw new ApiError('import-invalid', 'Project member path is required')
    const workspaceId = typeof entry.workspaceId === 'string' ? entry.workspaceId : ''
    if (!members.some((member) => samePath(member.path, path))) members.push({ workspaceId, path })
  }
  const mainPath = typeof project.mainWorkspacePath === 'string' ? project.mainWorkspacePath.trim() : ''
  if (mainPath !== '' && !members.some((member) => samePath(member.path, mainPath))) {
    members.unshift({ workspaceId: '', path: mainPath })
  }
  return {
    name,
    mainWorkspacePath: mainPath !== '' ? mainPath : members[0].path,
    members,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
    context: raw.context !== null && typeof raw.context === 'object' && !Array.isArray(raw.context)
      ? {
        projectMap: typeof raw.context.projectMap === 'string' ? raw.context.projectMap : null,
        autoInstructions: raw.context.autoInstructions === true,
      }
      : { projectMap: null, autoInstructions: false },
  }
}

/** 生成导出载荷（不写文件；由路由返回给客户端下载）。 */
export function buildExportPayload(project, options = {}) {
  return {
    format: EXPORT_FORMAT,
    formatVersion: EXPORT_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    project: {
      name: project.name,
      mainWorkspacePath: project.mainPath,
      members: project.members.map((member) => ({
        workspaceId: member.workspaceId ?? '',
        path: member.path,
      })),
    },
    /* 上下文目录是生成物，导出时一并带上，导入时可原样恢复。 */
    context: {
      projectMap: options.projectMap ?? null,
      autoInstructions: options.autoInstructions === true,
    },
  }
}

/**
 * 把导入的成员解析为本机工作区。
 *
 * @param members 导出载荷中的成员
 * @param workspaces 本机已注册工作区
 * @param remap 可选：{ [导出路径]: 本机路径 } 的用户重映射
 * @returns 解析后的成员、未解析成员和主工作区
 */
export function resolveImportedMembers(members, workspaces, remap = {}) {
  const resolved = []
  const missing = []
  const findById = (workspaceId) => (workspaceId === '' ? undefined : workspaces.find((workspace) => workspace.workspaceId === workspaceId))
  const findByPath = (path) => workspaces.find((workspace) => samePath(workspace.path, path))
  for (const member of members) {
    const target = typeof remap[member.path] === 'string' && remap[member.path] !== ''
      ? remap[member.path]
      : member.path
    const workspace = findById(member.workspaceId) ?? findByPath(target)
    if (workspace === undefined) {
      missing.push({ workspaceId: member.workspaceId, path: member.path, remapped: target })
      continue
    }
    if (!resolved.some((entry) => samePath(entry.path, workspace.path))) resolved.push(workspace)
  }
  return { members: resolved, missing }
}

/** 校验导入请求体大小。 */
export function assertImportSize(byteLength) {
  if (byteLength > MAX_IMPORT_BYTES) {
    throw new ApiError('import-too-large', `Import payload is too large (max ${MAX_IMPORT_BYTES} bytes)`, 413)
  }
}
