#!/usr/bin/env node
/**
 * 从 CHANGELOG.md 提取一个版本的 release notes。
 *
 * 用法：node scripts/changelog-section.mjs v0.0.1 > notes.md
 * 支持 `## [0.0.1] - 2026-12-06` 和 `## 0.0.1` 两种标题。
 * 找不到对应段落时退出码 1，调用方可以回退到 GitHub 自动 notes。
 */
import { readFileSync } from 'node:fs'

const tag = process.argv[2]
if (typeof tag !== 'string' || tag.trim() === '') {
  console.error('usage: node scripts/changelog-section.mjs <tag>')
  process.exit(2)
}

const version = tag.trim().replace(/^v/u, '')
const escaped = version.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
const heading = new RegExp(`^##\\s+\\[?${escaped}\\]?(?:\\s|$)`, 'u')

const text = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').replace(/\r\n/gu, '\n')
const lines = text.split('\n')
const start = lines.findIndex((line) => heading.test(line))
if (start < 0) {
  console.error(`changelog section not found for ${tag}`)
  process.exit(1)
}

let end = lines.length
for (let index = start + 1; index < lines.length; index += 1) {
  if (/^##\s+/u.test(lines[index])) {
    end = index
    break
  }
}

const body = lines.slice(start + 1, end).join('\n').trim()
if (body === '') {
  console.error(`changelog section is empty for ${tag}`)
  process.exit(1)
}

process.stdout.write(`${body}\n`)
