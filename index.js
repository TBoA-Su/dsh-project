/**
 * dsh-project Host 半入口。
 *
 * 只做与 DSH 官方能力对齐的事：
 *   1. 通过 `ctx.connection.fetch.register()` 暴露 `/api/dsh-project/*`；
 *   2. 通过 `ctx.workspaceRegistry` 读取/注册 DSH 工作区；
 *   3. 项目定义落在主工作区的 `.dsh-project.json`（不复制会话、不改 DSH 数据）。
 *
 * 不注册覆盖层、不改变 DSH 布局、不读写其它插件 DOM。
 */
import { apply as applyHostServer } from './host/server.js'

export const name = 'dsh-project'
export const inject = ['connection', 'workspaceRegistry']

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  applyHostServer(ctx)
}
