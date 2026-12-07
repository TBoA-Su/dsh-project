/**
 * `/api/dsh-project/*` Host 路由。
 *
 * 全部 POST JSON，统一响应 { ok: true, value } / { ok: false, error }。
 * 路由只操作 DSH Workspace 注册表与主工作区内的 `.dsh-project.json`。
 */
import { readJsonBody, jsonValue, jsonError } from './util.js'
import {
  listProjects,
  listWorkspaces,
  createProject,
  saveProject,
  deleteProject,
  ensureWorkspace,
  moveProject,
  readProjectContext,
  exportProject,
  importProject,
  createProjectFromTemplate,
} from './project.js'
import { diagAppend, diagnosticsPath } from './diagnostics.js'
import { refreshProjectCache, setWritableRootsEnabled, isWritableRootsEnabled } from './context.js'

async function mutate(ctx, operation) {
  const value = await operation()
  refreshProjectCache((await listProjects(ctx)).projects)
  return value
}

async function listAndCache(ctx) {
  const result = await listProjects(ctx)
  refreshProjectCache(result.projects)
  return result
}

const ROUTES = {
  'project.list': (ctx) => listAndCache(ctx),
  'project.create': (ctx, body) => mutate(ctx, () => createProject(ctx, body)),
  'project.save': (ctx, body) => mutate(ctx, () => saveProject(ctx, body)),
  'project.delete': (ctx, body) => mutate(ctx, () => deleteProject(ctx, body)),
  'project.move': (ctx, body) => mutate(ctx, () => moveProject(ctx, body)),
  'project.context': (ctx, body) => readProjectContext(ctx, body),
  'project.export': (ctx, body) => exportProject(ctx, body),
  'project.import': (ctx, body) => mutate(ctx, () => importProject(ctx, body)),
  'project.fromTemplate': (ctx, body) => mutate(ctx, () => createProjectFromTemplate(ctx, body)),
  'workspace.list': (ctx) => ({ workspaces: listWorkspaces(ctx) }),
  'workspace.ensure': (ctx, body) => ensureWorkspace(ctx, body),
  'context.settings': () => ({ writableRoots: isWritableRootsEnabled() }),
  'context.configure': (ctx, body) => {
    setWritableRootsEnabled(body?.writableRoots === true)
    return { writableRoots: isWritableRootsEnabled() }
  },
  'diag.log': (ctx, body) => diagAppend(body?.kind, body?.message, body?.data),
  'diag.path': () => ({ path: diagnosticsPath() }),
}

async function dispatch(ctx, handler, request) {
  try {
    const body = await readJsonBody(request)
    const value = await handler(ctx, body)
    return jsonValue(value)
  } catch (error) {
    return jsonError(error)
  }
}

export function apply(ctx) {
  ctx.effect(() => {
    const connection = ctx.get('connection')
    if (connection === undefined || connection === null || typeof connection.fetch?.register !== 'function') {
      ctx.logger?.warn?.('dsh-project: connection.fetch is unavailable; Host API disabled')
      return () => {}
    }
    const disposers = []
    for (const [name, handler] of Object.entries(ROUTES)) {
      try {
        disposers.push(connection.fetch.register({
          path: `/api/dsh-project/${name}`,
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: (request) => dispatch(ctx, handler, request),
        }))
      } catch (error) {
        ctx.logger?.warn?.(`dsh-project: cannot register route ${name}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    return () => {
      for (const dispose of disposers) {
        try {
          const result = dispose()
          if (result !== undefined && typeof result.catch === 'function') result.catch(() => {})
        } catch {
          /* 已注销 */
        }
      }
    }
  }, 'dsh-project: host API')
}
