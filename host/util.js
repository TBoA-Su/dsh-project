/**
 * dsh-project Host 公共设施：业务错误与 JSON 响应。
 *
 * 所有 `/api/dsh-project/*` 路由都是 POST JSON，统一响应：
 *   { ok: true, value } / { ok: false, error: { code, message } }
 */

/** 业务错误：稳定 code + HTTP 状态。 */
export class ApiError extends Error {
  /**
   * @param {string} code 稳定错误码（客户端按码翻译）
   * @param {string} message 开发者可读信息
   * @param {number} [status] HTTP 状态
   */
  constructor(code, message, status = 400) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** 读取 JSON 请求体（对象）。 */
export async function readJsonBody(request, limit = 12 * 1024 * 1024) {
  const declared = typeof request?.headers?.get === 'function' ? request.headers.get('content-length') : null
  if (declared !== null && declared !== undefined && Number(declared) > limit) {
    throw new ApiError('too-large', 'request body is too large', 413)
  }
  let text = ''
  try {
    text = await request.text()
  } catch {
    throw new ApiError('bad-request', 'request body could not be read')
  }
  if (text.length > limit) throw new ApiError('too-large', 'request body is too large', 413)
  if (text.trim() === '') return {}
  let value
  try {
    value = JSON.parse(text)
  } catch {
    throw new ApiError('bad-request', 'request body must be valid JSON')
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError('bad-request', 'request body must be a JSON object')
  }
  return value
}

/** 成功响应。 */
export function jsonValue(value) {
  return Response.json({ ok: true, value }, { headers: { 'cache-control': 'no-store' } })
}

/** 失败响应。 */
export function jsonError(error) {
  const known = error instanceof ApiError
    ? error
    : new ApiError('internal', error instanceof Error ? error.message : String(error), 500)
  return Response.json(
    { ok: false, error: { code: known.code, message: known.message } },
    { status: known.status, headers: { 'cache-control': 'no-store' } },
  )
}
