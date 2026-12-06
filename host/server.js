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
} from './project.js'
import { diagAppend, diagnosticsPath } from './diagnostics.js'

const ROUTES = {
  'project.list': (ctx) => listProjects(ctx),
  'project.create': (ctx, body) => createProject(ctx, body),
  'project.save': (ctx, body) => saveProject(ctx, body),
  'project.delete': (ctx, body) => deleteProject(ctx, body),
  'project.move': (ctx, body) => moveProject(ctx, body),
  'project.context': (ctx, body) => readProjectContext(ctx, body),
  'workspace.list': (ctx) => ({ workspaces: listWorkspaces(ctx) }),
  'workspace.ensure': (ctx, body) => ensureWorkspace(ctx, body),
  'diag.log': (ctx, body) => diagAppend(body?.kind, body?.message, body?.data),
  'diag.path': () => ({ path: diagnosticsPath() }),
}

async function dispatch(ctx, handler, request) {
  try {
    const body = await readJsonBody(request)
    return jsonValue(await handler(ctx, body))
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
