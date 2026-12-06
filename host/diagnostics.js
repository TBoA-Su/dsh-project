/**
 * 轻量诊断日志：只写本插件运行事实（不采集文件内容）。
 * 路径：<DSH_HOME 或 ~/.dsh>/dsh-project-diagnostics.jsonl
 */
import { appendFile, mkdir, rename, rm, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

const MAX_DIAGNOSTICS_BYTES = 1024 * 1024

export function diagnosticsPath() {
  const home = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME.trim() !== ''
    ? process.env.DSH_HOME.trim()
    : join(homedir(), '.dsh')
  return join(home, 'dsh-project-diagnostics.jsonl')
}

async function rotateIfNeeded(file) {
  const info = await stat(file)
  if (info.size < MAX_DIAGNOSTICS_BYTES) return
  const backup = `${file}.1`
  await rm(backup, { force: true })
  await rename(file, backup)
}

export async function diagAppend(kind, message, data) {
  try {
    const file = diagnosticsPath()
    await mkdir(dirname(file), { recursive: true })
    try {
      await rotateIfNeeded(file)
    } catch (error) {
      if (error !== null && typeof error === 'object' && error.code !== 'ENOENT') throw error
    }
    const line = `${JSON.stringify({ time: new Date().toISOString(), kind: String(kind ?? ''), message: String(message ?? ''), data })}\n`
    await appendFile(file, line.slice(0, 4000), 'utf8')
  } catch {
    /* 诊断失败不影响插件 */
  }
}
