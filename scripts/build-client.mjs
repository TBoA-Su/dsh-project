#!/usr/bin/env node
/**
 * 把 src/client/*.js 按文件名排序拼接成单个浏览器产物 client.js。
 *
 * 每个零件文件都在 lazy-CJS factory 函数体内执行，共享头部解构出的
 * React / h / hooks 以及 G（dsh-project 命名空间）。
 *
 * 规则：
 *   - 零件里不要写顶层 import/export；
 *   - 不要重复声明头部已解构的 hooks 名字；
 *   - 组件挂到 G 上（G.IdeApp = ...），常量加唯一前缀；
 *   - 修改源码后必须重新运行本脚本。
 */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const partsDir = join(root, 'src', 'client')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const packageName = typeof pkg.name === 'string' ? pkg.name : 'dsh-project'

const files = readdirSync(partsDir)
  .filter((name) => name.endsWith('.js'))
  .sort()
if (files.length === 0) {
  console.error('build-client: src/client 下没有零件文件')
  process.exit(1)
}

/*
 * locale/*.json 是文案单一来源：构建时把去掉 meta 的字典内联进浏览器产物。
 * 运行时 `G.dict(localeId)` 读取；TEXT_DIRS 由各语言文件名派生。
 */
const localeDir = join(root, 'locale')
const localeFiles = readdirSync(localeDir).filter((name) => name.endsWith('.json')).sort()
const dicts = {}
const defaultDict = {}
for (const name of localeFiles) {
  const id = name.slice(0, -'.json'.length)
  const json = JSON.parse(readFileSync(join(localeDir, name), 'utf8'))
  const { meta: _meta, ...rest } = json
  dicts[id] = rest
  if (name === 'zh.json') Object.assign(defaultDict, rest)
  else if (Object.keys(defaultDict).length === 0) Object.assign(defaultDict, rest)
}
const localeSource = `const LOCALE_DICTS = ${JSON.stringify(dicts)}\n    const LOCALE_DEFAULT = ${JSON.stringify(defaultDict)}`

const header = `/* dsh-project — built by scripts/build-client.mjs; edit src/client/*.js instead. */
window.__ModuleLoader__.load({
  id: ${JSON.stringify(packageName)},
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const {
      useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect, useContext, useReducer, createContext, Fragment,
    } = React
    ${localeSource}
`

const parts = files.map((name) => {
  const code = readFileSync(join(partsDir, name), 'utf8')
  return `\n/* ─────────────────────────────── ${name} ─────────────────────────────── */\n${code}`
})

const footer = `
  },
})
`

const output = header + parts.join('\n') + footer
/* 版本号由 package.json 注入，避免 00-core 里手写的 G.BUILD 漂移。 */
const versioned = output.replace("G.BUILD = 'dev'", `G.BUILD = ${JSON.stringify(String(pkg.version ?? '0.0.0'))}`)
/* 源文件在 Windows 上可能是 CRLF；统一产物为 LF，避免无意义的整文件 diff。 */
const normalized = versioned.replace(/\r\n/gu, '\n')
const outPath = join(root, 'client.js')
writeFileSync(outPath, normalized, 'utf8')
const sizeKb = (Buffer.byteLength(normalized) / 1024).toFixed(1)
console.log(`build-client: ${files.length} parts -> client.js (${sizeKb} KB, ${statSync(outPath).size} bytes)`)
if (process.argv.includes('--list')) console.log(files.join('\n'))
