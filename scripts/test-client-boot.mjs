#!/usr/bin/env node
/**
 * 客户端装配冒烟测试：把构建好的 client.js 放进最小 React/DOM 桩里执行，
 * 验证 main / sidebar.panellist / 右侧栏 / 设置分区注册与渲染。
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bundle = readFileSync(join(root, 'client.js'), 'utf8')

let failures = 0
let checks = 0
function check(name, fn) {
  checks += 1
  try {
    fn()
    console.log(`  ok  ${name}`)
  } catch (error) {
    failures += 1
    console.log(`  FAIL ${name}: ${error instanceof Error ? error.message : String(error)}`)
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message ?? 'assertion failed')
}

/* ── DOM 桩 ── */
const listeners = new Map()
const documentStub = {
  head: { children: [], appendChild(node) { this.children.push(node); return node }, removeChild(node) { const index = this.children.indexOf(node); if (index >= 0) this.children.splice(index, 1) } },
  body: { appendChild() {}, removeChild() {} },
  createElement(tag) {
    return {
      tag,
      attributes: {},
      style: {},
      children: [],
      textContent: '',
      setAttribute(name, value) { this.attributes[name] = String(value) },
      removeAttribute(name) { delete this.attributes[name] },
      appendChild(node) { this.children.push(node); return node },
      remove() {},
    }
  },
  querySelector() { return null },
  addEventListener(type, fn) { listeners.set(type, fn) },
  removeEventListener() {},
}
const localStorageStub = {
  store: new Map(),
  getItem(key) { return this.store.has(key) ? this.store.get(key) : null },
  setItem(key, value) { this.store.set(key, String(value)) },
  removeItem(key) { this.store.delete(key) },
}
const windowStub = {
  localStorage: localStorageStub,
  setTimeout: () => 0,
  clearTimeout: () => {},
  addEventListener() {},
  removeEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  dispatchEvent() {},
  CustomEvent: class CustomEvent { constructor(type, options) { this.type = type; this.detail = options?.detail } },
  location: { href: 'http://127.0.0.1/' },
}
globalThis.window = windowStub
globalThis.document = documentStub
globalThis.localStorage = localStorageStub
globalThis.CustomEvent = windowStub.CustomEvent
globalThis.location = windowStub.location
Object.defineProperty(globalThis, 'navigator', { value: { language: 'zh-CN' }, configurable: true })
globalThis.fetch = async () => ({ ok: true, json: async () => ({ ok: true, value: {} }) })

/* ── React 桩 ── */
const React = {
  version: '18.2.0',
  Fragment: Symbol.for('react.fragment'),
  createElement(type, props, ...children) {
    const merged = { ...(props ?? {}) }
    if (children.length === 1) merged.children = children[0]
    else if (children.length > 1) merged.children = children
    return { type, props: merged }
  },
  useState(initial) {
    const value = typeof initial === 'function' ? initial() : initial
    return [value, () => {}]
  },
  useEffect() {},
  useLayoutEffect() {},
  useRef(initial) { return { current: initial } },
  useMemo(fn) { return fn() },
  useCallback(fn) { return fn },
  useContext(context) { return context?.defaultValue },
  useReducer(reducer, initial) { return [typeof initial === 'function' ? initial() : initial, () => {}] },
  createContext(defaultValue) { return { defaultValue, Provider: Symbol.for('provider') } },
  Component: class Component {
    constructor(props) { this.props = props; this.state = this.state ?? {} }
    setState() {}
    forceUpdate() {}
  },
  memo(component) { return component },
  lazy() { return () => null },
  Suspense: Symbol.for('react.suspense'),
}

/* ── 渲染器 ── */
function render(node) {
  if (node === null || node === undefined || node === false) return
  if (typeof node === 'string' || typeof node === 'number') return
  if (Array.isArray(node)) {
    for (const child of node) render(child)
    return
  }
  if (typeof node !== 'object') return
  const { type, props } = node
  if (typeof type === 'function') {
    if (type.prototype !== undefined && (type.prototype.isReactComponent === true || typeof type.prototype.render === 'function')) {
      const instance = new type(props ?? {})
      render(instance.render())
      return
    }
    render(type(props ?? {}))
    return
  }
  if (typeof type === 'symbol') return
  const children = props?.children
  if (Array.isArray(children)) for (const child of children) render(child)
  else if (children !== undefined) render(children)
}

/* ── 加载 bundle ── */
let moduleDefinition = null
windowStub.__ModuleLoader__ = { load(def) { moduleDefinition = def } }
const requireStub = createRequire(import.meta.url)
globalThis.require = requireStub
const factoryExports = (() => {
  // eslint-disable-next-line no-new-func
  const run = new Function('window', 'document', 'React', 'setTimeout', 'clearTimeout', 'CustomEvent', bundle)
  const captured = {}
  windowStub.__ModuleLoader__ = { load(def) { captured.def = def } }
  globalThis.window = windowStub
  globalThis.document = documentStub
  run(windowStub, documentStub, React, windowStub.setTimeout, windowStub.clearTimeout, windowStub.CustomEvent)
  moduleDefinition = captured.def
  return moduleDefinition === null ? undefined : moduleDefinition.factory((name) => {
    if (name === 'react') return React
    return requireStub(name)
  })
})()

const plugin = factoryExports
const G = windowStub.__DSH_PROJECT__?.G
const registrations = { main: [], sidebar: [], locale: [], section: [], sectionIcon: [] }
const fakeCtx = {
  get(key) {
    if (key === 'locale') return { register: (...args) => registrations.locale.push(args) }
    return undefined
  },
  effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
  slots: {
    inject(name, callback) {
      const result = callback()
      if (result !== null && typeof result === 'object' && typeof result.next === 'function') {
        let step = result.next()
        while (step.done !== true) step = result.next()
        return () => {}
      }
      return typeof result === 'function' ? result : () => {}
    },
    register(options, component) {
      if (options.name === 'main') registrations.main.push({ options, component })
      if (options.name === 'sidebar.panellist') registrations.sidebar.push({ options, component })
      if (options.name === 'settings.section') registrations.section.push({ options, component })
      if (options.name === 'settings.section.icon') registrations.sectionIcon.push({ options, component })
      return () => {}
    },
  },
}
G.ctx = { get: () => undefined }

check('bundle exports plugin', () => {
  assert(plugin !== undefined && plugin !== null, 'plugin missing')
  assert(plugin.name === 'dsh-project', `plugin name ${String(plugin.name)}`)
  assert(Array.isArray(plugin.inject) && plugin.inject.includes('slots'), 'plugin inject')
})
check('bundle exposes namespace', () => {
  assert(G !== undefined, 'G missing')
  assert(typeof G.ProjectPanel === 'function', 'G.ProjectPanel missing')
  assert(typeof G.ProjectConversation === 'function', 'G.ProjectConversation missing')
  assert(typeof G.ProjectRightPane === 'function', 'G.ProjectRightPane missing')
  assert(typeof G.ProjectRightTreePane === 'function', 'G.ProjectRightTreePane missing')
  assert(typeof G.setupProjectRightbar === 'function', 'G.setupProjectRightbar missing')
  assert(typeof G.ProjectSidebarIcon === 'function', 'G.ProjectSidebarIcon missing')
})
check('apply registers slots + locale only', () => {
  G.writeSettings({ ...G.readSettings(), projectSidebar: 'both' })
  plugin.apply(fakeCtx)
  assert(registrations.main.length === 1, 'main registration')
  assert(registrations.main[0].options.key === 'dsh-project', 'main key')
  assert(Object.keys(registrations.main[0].options.children ?? {}).includes('dsh-project.conversation'), 'embedded conversation child')
  assert(registrations.sidebar.length === 1, 'sidebar registration')
  assert(registrations.sidebar[0].options.id === 'dsh-project', 'sidebar id')
  assert(registrations.locale.length === 1, 'locale registration')
  G.writeSettings({ ...G.readSettings(), projectSidebar: 'right' })
})
check('panel renders without throwing', () => {
  render(React.createElement(registrations.main[0].component, {}))
})
check('sidebar icon renders without throwing', () => {
  render(React.createElement(registrations.sidebar[0].component, { size: 18 }))
})
check('left sidebar nav follows the placement setting', () => {
  const nav = []
  const ctx = {
    get() { return undefined },
    slots: {
      inject(name, callback) { return callback() },
      register(options) { nav.push(options); return () => {} },
    },
  }
  G.writeSettings({ ...G.readSettings(), projectSidebar: 'right' })
  const hide = G.setupProjectNav(ctx)
  assert(nav.length === 0, 'right-only must not register the left project nav')
  hide()
  G.writeSettings({ ...G.readSettings(), projectSidebar: 'both' })
  const show = G.setupProjectNav(ctx)
  assert(nav.length === 1 && nav[0].id === 'dsh-project', 'both must register the left project nav')
  show()
  G.writeSettings({ ...G.readSettings(), projectSidebar: 'right' })
})
check('right sidebar registers the project tab and auto-opens it', () => {
  const registrations = { tabs: [], panes: [], titles: [], opened: [] }
  const current = { getSnapshot: () => ({ key: 'session-1' }), subscribe: () => () => {} }
  const panelInfo = { getSnapshot: () => ({ activePanelId: null }), subscribe: () => () => {} }
  const noopStore = { getSnapshot: () => ({}), subscribe: () => () => {} }
  const right = {
    tabsIn: () => [],
    openTab: (kind) => registrations.opened.push(kind),
    closeIn: () => {},
    registerCloseHandler: () => () => {},
  }
  const scoped = {
    sidebarRightTabs: { register: (descriptor) => { registrations.tabs.push(descriptor); return () => {} } },
    sidebarRight: right,
    get(key) {
      if (key === 'uiSession') return { adapter: { current } }
      if (key === 'layout') return { panelInfo, layoutInfo: noopStore }
      if (key === 'sessions') return { list: noopStore }
      return undefined
    },
    effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
    slots: {
      inject(name, callback) { return callback() },
      register(options) {
        if (options.name === 'sidebar.right.pane.tab') registrations.panes.push(options)
        if (options.name === 'sidebar.right.pane.tab.title') registrations.titles.push(options)
        return () => {}
      },
    },
  }
  const ctx = {
    inject(deps, callback) {
      assert(deps.includes('sidebarRightTabs') && deps.includes('sidebarRight'), 'right sidebar deps')
      callback(scoped)
      return { dispose() {} }
    },
    slots: scoped.slots,
  }
  const dispose = G.setupProjectRightbar(ctx)
  assert(registrations.tabs.length === 1, 'tab descriptor missing')
  assert(registrations.tabs[0].id === 'dsh-project', 'tab id')
  assert(registrations.tabs[0].kind === 'dsh-project', 'tab kind')
  assert(registrations.panes.some((options) => options.key === 'dsh-project'), 'pane slot key')
  assert(registrations.titles.some((options) => options.key === 'dsh-project'), 'title slot key')
  assert(registrations.opened.includes('dsh-project'), 'tab should auto-open for the default right mode')
  dispose()
})
check('right sidebar project pane renders without throwing', () => {
  render(React.createElement(G.ProjectRightPane, {}))
})
check('right sidebar tree view renders without throwing', () => {
  G.writeSettings({ ...G.readSettings(), rightbarView: 'tree' })
  render(React.createElement(G.ProjectRightTreePane, {}))
  G.writeSettings({ ...G.readSettings(), rightbarView: 'page' })
})
check('embedded conversation fallback renders without throwing', () => {
  render(React.createElement(G.ProjectConversation, {}))
})
check('locale dictionaries resolve', () => {
  assert(G.t('project.title') !== 'project.title', 'zh project.title missing')
  assert(G.t('settings.title') !== 'settings.title', 'zh settings.title missing')
})
check('registers a DSH settings section and nav icon', () => {
  assert(registrations.section.length === 1, 'settings.section registration')
  const options = registrations.section[0].options
  assert(options.name === 'settings.section', 'settings slot name')
  assert(options.id === 'dsh-project', 'settings id')
  assert(options.order === 40, 'settings order')
  assert(typeof options.label === 'function', 'settings label')
  assert(options.label() === G.t('settings.title'), 'settings label text')
  assert(registrations.sectionIcon.length === 1, 'settings.section.icon registration')
  assert(registrations.sectionIcon[0].options.id === 'dsh-project', 'settings icon id')
})
check('settings section renders without throwing', () => {
  render(React.createElement(registrations.section[0].component, {}))
  render(React.createElement(registrations.sectionIcon[0].component, { size: 16 }))
})
check('language setting switches plugin strings', () => {
  G.writeSettings({ ...G.readSettings(), lang: 'en' })
  assert(G.t('settings.title') === 'Projects', 'english title')
  G.writeSettings({ ...G.readSettings(), lang: 'zh' })
  assert(G.t('settings.title') === '项目', 'chinese title')
  G.writeSettings({ ...G.readSettings(), lang: 'auto' })
})
check('primary button keeps an explicit label color in both themes', () => {
  const css = String(G.CSS ?? '')
  // 浅色主题 brand-primary 近黑、深色主题近白；文字色必须走 label-primary-inverted，
  // 且不能再被 `.dside-root button { color: inherit }` 这类复合选择器压掉。
  assert(css.includes('--dsw-alias-label-primary-inverted'), 'primary label token missing')
  assert(/\.dside-root :where\(button\)/.test(css), 'button reset must stay at zero specificity')
  assert(!/\.dside-root button\s*\{/.test(css), 'compound .dside-root button reset overrides variant colors')
})
check('session open supports embedded and native modes', () => {
  // 设置可切换“直接打开会话”（内嵌）与“跳转到原生会话”；右侧栏用官方 tab API。
  assert(bundle.includes('SessionProvider'), 'embedded conversation missing')
  assert(bundle.includes('uiWorkspace.openSession'), 'native openSession usage missing')
  assert(bundle.includes('sidebarRightTabs'), 'right sidebar tab API missing')
})
check('legacy only-panel placement migrates to both', () => {
  G.storage.set('settings', { ...G.readSettings(), projectSidebar: 'navigate' })
  assert(G.readSettings().projectSidebar === 'both', 'navigate should migrate to both')
  G.storage.set('settings', { ...G.readSettings(), projectSidebar: 'right' })
})
check('native hint no longer lists specific plugins', () => {
  const hint = G.t('project.nativeHint')
  assert(!hint.includes('轨迹') && !hint.includes('上下文') && !hint.includes('统计'), 'native hint still lists plugin names')
})
check('path comparison handles Windows and POSIX hosts', () => {
  G.hostPlatform = 'win32'
  assert(G.projectSamePath('D:\\Projects\\A\\', 'd:/projects/a'), 'Windows paths should ignore slash and case')
  G.hostPlatform = 'linux'
  assert(G.projectSamePath('/srv/app/', '/srv/app'), 'POSIX trailing slash')
  assert(!G.projectSamePath('/srv/App', '/srv/app'), 'Linux paths are case-sensitive')
  assert(!G.projectSamePath('/srv/a\\b', '/srv/a/b'), 'POSIX backslash is not a separator')
  G.hostPlatform = 'darwin'
  assert(G.projectSamePath('/Users/Me/App', '/Users/me/app'), 'macOS default case-insensitive')
  G.hostPlatform = ''
})
check('settings select trigger uses native control chrome', () => {
  const css = String(G.CSS ?? '')
  assert(/\.dside-select-trigger\s*\{[^}]*background:\s*var\(--dsw-alias-bg-module-platform/.test(css), 'select trigger must use native module background')
  assert(/\.dside-select-trigger\s*\{[^}]*border:\s*none/.test(css), 'select trigger must not draw a custom border')
  assert(/\.dside-select-trigger\s*\{[^}]*height:\s*36px/.test(css), 'select trigger must match native 36px height')
  assert(/\.dside-select-trigger\s*\{[^}]*font-size:\s*14px/.test(css), 'select trigger must match native type size')
})
check('project pin and recent UI assets are present', () => {
  assert(Array.isArray(G.ICON_PATHS.star), 'pin star icon missing')
  const css = String(G.CSS ?? '')
  assert(css.includes('.dside-project-picker-pin.is-pinned'), 'pinned project style missing')
})
check('project search and issue hints are wired', () => {
  assert(Array.isArray(G.ICON_PATHS.search), 'search icon missing')
  const css = String(G.CSS ?? '')
  assert(css.includes('.dside-project-toolbar'), 'project toolbar style missing')
  assert(css.includes('.dside-project-issue'), 'project issue style missing')
  assert(G.t('project.searchPlaceholder') !== 'project.searchPlaceholder', 'project search locale missing')
  assert(G.t('project.issuesInvalid', { n: 2 }).includes('2'), 'project issue count placeholder missing')
})
check('session rename uses the DSH session face', () => {
  assert(bundle.includes('binding.session.rename'), 'session rename call missing')
  const css = String(G.CSS ?? '')
  assert(css.includes('.dside-project-session-actions'), 'session row action style missing')
  assert(G.t('project.renameSession') !== 'project.renameSession', 'session rename locale missing')
})
check('archived sessions expose restore controls', () => {
  assert(bundle.includes('archivedSessionsOf'), 'archived session lookup missing')
  assert(bundle.includes('unarchiveSession'), 'session unarchive API missing')
  const css = String(G.CSS ?? '')
  assert(css.includes('.dside-archive-row'), 'archived session style missing')
  assert(G.t('project.restoreSession') !== 'project.restoreSession', 'session restore locale missing')
})
check('modal focus setup is stable across input renders', () => {
  assert(bundle.includes('const onCloseRef = useRef(props.onClose)'), 'modal close handler must be ref-stable')
  assert(bundle.includes('data-autofocus'), 'modal autofocus marker missing')
  assert(bundle.includes('const preferred = node.querySelector'), 'modal focus selector missing')
})
check('project data detects external changes', () => {
  assert(bundle.includes('checkExternalChange'), 'external change check missing')
  assert(bundle.includes('visibilitychange'), 'visibility refresh listener missing')
  assert(String(G.CSS ?? '').includes('.dside-project-sync-banner'), 'external change banner style missing')
  assert(G.t('project.externalUpdateHint') !== 'project.externalUpdateHint', 'external change locale missing')
})
check('project mutations notify other views and windows', () => {
  assert(bundle.includes('notifyProjectDataChanged'), 'project change notifier missing')
  assert(bundle.includes('PROJECT_SYNC_CHANNEL'), 'project sync channel missing')
  assert(bundle.includes('BroadcastChannel'), 'cross-window sync missing')
})
check('project context viewer and auto context setting are wired', () => {
  assert(bundle.includes("project.context"), 'project context API usage missing')
  assert(bundle.includes('projectAutoContext'), 'auto context setting missing')
  assert(String(G.CSS ?? '').includes('.dside-context-markdown'), 'context viewer style missing')
  assert(G.t('project.viewContext') !== 'project.viewContext', 'context viewer locale missing')
})
check('main sessions can request member write access', () => {
  assert(bundle.includes('context.configure'), 'write access API usage missing')
  assert(bundle.includes('projectWriteAccess'), 'write access setting missing')
  assert(G.t('settings.projectWriteAccess') !== 'settings.projectWriteAccess', 'write access locale missing')
})
check('project transfer UI is wired', () => {
  assert(bundle.includes("project.export"), 'export API usage missing')
  assert(bundle.includes("project.import"), 'import API usage missing')
  assert(String(G.CSS ?? '').includes('.dside-import-input'), 'import textarea style missing')
  assert(G.t('project.export') !== 'project.export', 'export locale missing')
  assert(G.t('project.importAction') !== 'project.importAction', 'import locale missing')
})
check('project template creation is wired', () => {
  assert(bundle.includes('project.fromTemplate'), 'template API usage missing')
  assert(G.t('project.fromTemplate') !== 'project.fromTemplate', 'template locale missing')
})
console.log(`\n${checks} checks passed, ${failures} failed`)
if (failures > 0) process.exit(1)
