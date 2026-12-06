/**
 * 00-core：dsh-project 客户端命名空间 G（项目面板与设置页共用的 UI kit）。
 *
 * 本文件在 lazy-CJS factory 内执行，共享头部的 React/h/hooks 与构建时内联的
 * LOCALE_DICTS / LOCALE_DEFAULT（来自 locale/*.json）。
 *
 * 约定：
 *   - 只使用 `--dsw-alias-*` 主题 token，不写死颜色（图标/品牌除外）；
 *   - 所有可见文案走 G.t()；
 *   - 不改写其它插件的 DOM / localStorage / CSS 变量。
 */
'use strict'

const G = {}
G.BUILD = 'dev' // x-release-please-version
G.NS = 'dsh-project'
G.PANEL_KEY = 'dsh-project'
G.STORAGE_PREFIX = 'dsh-project:'
G.ctx = null
G.t = (key) => key

/* ────────────────────────────── i18n ────────────────────────────── */

const LOCALE_IDS = Object.keys(LOCALE_DICTS)

/** 读取界面语言：插件设置 > DSH locale 服务 > 浏览器 > 默认。 */
G.localeId = function localeId() {
  const override = G.readSettings().lang
  if (typeof override === 'string' && override !== '' && override !== 'auto' && LOCALE_IDS.includes(override)) return override
  try {
    const service = G.ctx === null ? undefined : G.ctx.get('locale')
    if (service !== undefined && service !== null) {
      const snapshot = typeof service.getLocale === 'function' ? service.getLocale() : undefined
      const id = snapshot !== null && typeof snapshot === 'object'
        ? (typeof snapshot.id === 'string' ? snapshot.id : typeof snapshot.locale === 'string' ? snapshot.locale : '')
        : ''
      if (LOCALE_IDS.includes(id)) return id
      if (id.startsWith('zh')) return 'zh'
      if (id !== '') return 'en'
    }
  } catch {
    /* locale 服务不可用时走兜底 */
  }
  try {
    const browser = typeof navigator === 'object' && typeof navigator.language === 'string' ? navigator.language : ''
    if (browser.toLowerCase().startsWith('zh')) return 'zh'
    if (browser !== '') return 'en'
  } catch {
    /* ignore */
  }
  return LOCALE_IDS.includes('zh') ? 'zh' : (LOCALE_IDS[0] ?? 'en')
}

/** 当前语言的字典。 */
G.dict = function dict() {
  return LOCALE_DICTS[G.localeId()] ?? LOCALE_DEFAULT
}

/** 文案 + `{param}` 插值。 */
G.t = function translate(key, params) {
  let text = G.dict()[key]
  if (typeof text !== 'string') text = LOCALE_DEFAULT[key]
  if (typeof text !== 'string') return key
  if (params === undefined || params === null) return text
  return text.replace(/\{(\w+)\}/gu, (match, name) => {
    const value = params[name]
    return value === undefined || value === null ? match : String(value)
  })
}

/** 语言变化时强制重渲染（订阅 DSH locale + 插件设置）。 */
G.useLocaleVersion = function useLocaleVersion() {
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let disposed = false
    const bump = () => {
      if (!disposed) setVersion((value) => value + 1)
    }
    let off = () => {}
    try {
      const service = G.ctx === null ? undefined : G.ctx.get('locale')
      if (service !== undefined && service !== null && typeof service.subscribe === 'function') off = service.subscribe(bump) ?? (() => {})
    } catch {
      /* ignore */
    }
    const onLocal = () => bump()
    window.addEventListener('dsh-project:settings', onLocal)
    return () => {
      disposed = true
      try {
        off()
      } catch {
        /* ignore */
      }
      window.removeEventListener('dsh-project:settings', onLocal)
    }
  }, [])
  return version
}

/* ─────────────────────────── 持久化 ─────────────────────────── */

G.storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(G.STORAGE_PREFIX + key)
      if (raw === null) return fallback
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(G.STORAGE_PREFIX + key, JSON.stringify(value))
    } catch {
      /* 隐私模式/配额失败不影响使用 */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(G.STORAGE_PREFIX + key)
    } catch {
      /* ignore */
    }
  },
}

/** 设置读写 + 事件广播（同一页面内多个组件同步）。 */
G.SETTINGS_KEY = 'settings'
G.DEFAULT_SETTINGS = {
  /** 插件文案语言：'auto' 跟随 DSH，或 'zh' / 'en'。 */
  lang: 'auto',
  /** 重新打开 DSH 时回到上次打开的项目（默认关闭，打开总是先到项目列表）。 */
  rememberProject: false,
  /** 项目入口位置：'right' 仅右侧栏（默认）、'both' 右侧栏 + 左侧项目面板。 */
  projectSidebar: 'right',
  /** 右侧栏内容：'page' 完整项目页（默认）、'tree' 紧凑项目树。 */
  rightbarView: 'page',
  /** 点击会话：'navigate' 跳原生会话（默认）、'embed' 在项目面板内直接打开对话。 */
  sessionOpen: 'navigate',
  /** 是否把项目上下文写进主工作区 AGENTS.local.md，让新主会话自动感知项目（默认关闭）。 */
  projectAutoContext: false,
  /** 是否让项目主工作区的会话获得成员工作区的可写根（默认关闭）。 */
  projectWriteAccess: false,
}

G.readSettings = function readSettings() {
  const saved = G.storage.get(G.SETTINGS_KEY, {})
  const merged = { ...G.DEFAULT_SETTINGS }
  if (saved !== null && typeof saved === 'object') {
    for (const key of Object.keys(G.DEFAULT_SETTINGS)) {
      if (saved[key] !== undefined) merged[key] = saved[key]
    }
  }
  /* 旧版本有“仅项目面板”模式；右侧栏现在始终保留，迁移为两者共存。 */
  if (merged.projectSidebar === 'navigate') merged.projectSidebar = 'both'
  if (merged.projectSidebar !== 'right' && merged.projectSidebar !== 'both') merged.projectSidebar = G.DEFAULT_SETTINGS.projectSidebar
  if (merged.rightbarView !== 'tree' && merged.rightbarView !== 'page') merged.rightbarView = G.DEFAULT_SETTINGS.rightbarView
  return merged
}

G.writeSettings = function writeSettings(next) {
  G.storage.set(G.SETTINGS_KEY, next)
  try {
    window.dispatchEvent(new CustomEvent('dsh-project:settings'))
  } catch {
    /* ignore */
  }
}

/** 订阅设置变化。 */
G.useSettings = function useSettings() {
  const [settings, setSettings] = useState(() => G.readSettings())
  useEffect(() => {
    const sync = () => setSettings(G.readSettings())
    window.addEventListener('dsh-project:settings', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('dsh-project:settings', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return settings
}

/* ─────────────────────────── Host API ─────────────────────────── */

/** 业务错误：稳定 code + 原始 message。 */
G.ApiError = class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/** 页面基址：浏览器下是 `/`，桌面壳下是 `dsh-app://app/`。 */
G.baseUrl = function baseUrl() {
  try {
    if (typeof document === 'object' && typeof document.baseURI === 'string' && document.baseURI !== '') return document.baseURI
  } catch {
    /* ignore */
  }
  return location.href
}

/** 同源相对 URL。 */
G.url = function url(path) {
  return new URL(String(path).replace(/^\/+/u, ''), G.baseUrl()).href
}

/** POST /api/dsh-project/<method>。 */
G.api = async function api(method, body) {
  let response
  try {
    response = await fetch(G.url(`api/dsh-project/${method}`), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body === undefined ? {} : body),
      credentials: 'same-origin',
      cache: 'no-store',
    })
  } catch (error) {
    throw new G.ApiError('network', error instanceof Error ? error.message : String(error))
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    throw new G.ApiError('http', `HTTP ${response.status}`)
  }
  if (payload === null || typeof payload !== 'object' || payload.ok !== true) {
    const code = payload !== null && typeof payload === 'object' && payload.error !== undefined && payload.error !== null
      ? String(payload.error.code ?? 'http')
      : 'http'
    const message = payload !== null && typeof payload === 'object' && payload.error !== undefined && payload.error !== null
      ? String(payload.error.message ?? `HTTP ${response.status}`)
      : `HTTP ${response.status}`
    throw new G.ApiError(code, message)
  }
  return payload.value
}

G.API_ERROR_KEYS = {
  'bad-request': 'error.badRequest',
  'unauthorized': 'error.unauthorized',
  'workspace-unknown': 'error.workspaceUnknown',
  'project-conflict': 'error.projectConflict',
  'project-limit': 'error.projectLimit',
  'project-invalid': 'error.projectInvalid',
  'not-found': 'error.notFound',
  'too-large': 'error.tooLarge',
  'network': 'error.unknown',
  'http': 'error.unknown',
  'internal': 'error.unknown',
}

/** 把业务错误翻译成用户可读文案。 */
G.errorMessage = function errorMessage(error) {
  const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
  const key = G.API_ERROR_KEYS[code] ?? 'error.unknown'
  const message = error instanceof Error ? error.message : String(error)
  return G.t(key, { message })
}

/* ─────────────────────────── 通用工具 ─────────────────────────── */

G.classNames = function classNames(...values) {
  const out = []
  for (const value of values) {
    if (value === undefined || value === null || value === false || value === '') continue
    if (typeof value === 'string') out.push(value)
    else if (Array.isArray(value)) {
      const nested = G.classNames(...value)
      if (nested !== '') out.push(nested)
    } else if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value)) if (enabled === true) out.push(key)
    }
  }
  return out.join(' ')
}

G.uid = function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

/* ─────────────────────────── UI 基础件 ─────────────────────────── */

G.Spinner = function Spinner(props) {
  const size = typeof props.size === 'number' ? props.size : 14
  return h('span', { className: G.classNames('dside-spinner', props.className), style: { width: size, height: size } })
}

G.Btn = function Btn(props) {
  const variant = props.variant === undefined ? 'ghost' : props.variant
  const size = props.size === undefined ? 'md' : props.size
  return h('button', {
    type: 'button',
    className: G.classNames('dside-btn', `dside-btn-${variant}`, `dside-btn-${size}`, props.className),
    title: props.title,
    disabled: props.disabled === true,
    'aria-label': props.title,
    onClick: props.disabled === true ? undefined : props.onClick,
  },
  props.icon !== undefined ? h(G.Icon, { name: props.icon, size: size === 'sm' ? 14 : 15 }) : null,
  props.children === undefined || props.children === null || props.children === false
    ? null
    : h('span', { className: 'dside-btn-label' }, props.children))
}

G.IconBtn = function IconBtn(props) {
  return h('button', {
    type: 'button',
    className: G.classNames('dside-iconbtn', props.className),
    title: props.title,
    'aria-label': props.title,
    'aria-pressed': props.pressed === undefined ? undefined : props.pressed === true,
    disabled: props.disabled === true,
    onClick: props.disabled === true ? undefined : props.onClick,
  }, props.children ?? h(G.Icon, { name: props.icon ?? 'more', size: typeof props.size === 'number' ? props.size : 15 }))
}

G.Empty = function Empty(props) {
  return h('div', { className: G.classNames('dside-empty', props.className) },
    props.icon === undefined ? null : h(G.Icon, { name: props.icon, size: props.iconSize ?? 22 }),
    props.title === undefined ? null : h('p', { className: 'dside-empty-title' }, props.title),
    props.description === undefined ? null : h('p', { className: 'dside-empty-desc' }, props.description),
    props.action === undefined ? null : h('div', { className: 'dside-empty-action' }, props.action))
}

G.TextInput = function TextInput(props) {
  const ref = useRef(null)
  useEffect(() => {
    if (props.autoFocus === true && ref.current !== null) {
      ref.current.focus()
      if (typeof ref.current.select === 'function') ref.current.select()
    }
  }, [props.autoFocus])
  return h('input', {
    ref,
    className: G.classNames('dside-input', props.className),
    type: props.type ?? 'text',
    value: props.value ?? '',
    placeholder: props.placeholder,
    maxLength: props.maxLength,
    'data-autofocus': props.autoFocus === true ? 'true' : undefined,
    spellCheck: false,
    disabled: props.disabled === true,
    onChange: (event) => props.onChange?.(event.target.value, event),
    onKeyDown: props.onKeyDown,
    onFocus: props.onFocus,
    onBlur: props.onBlur,
  })
}

G.Select = function Select(props) {
  const options = Array.isArray(props.options) ? props.options : []
  const disabled = props.disabled === true
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const [focusIndex, setFocusIndex] = useState(0)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const currentValue = props.value === undefined || props.value === null ? '' : String(props.value)
  const selectedIndex = Math.max(0, options.findIndex((option) => String(option.value) === currentValue))
  const selected = options[selectedIndex]
  const label = selected !== undefined && selected !== null
    ? String(selected.label ?? selected.value)
    : (props.placeholder !== undefined ? String(props.placeholder) : '')

  useLayoutEffect(() => {
    if (open !== true) return
    const node = triggerRef.current
    if (node === null || node === undefined) return
    const rect = node.getBoundingClientRect()
    const width = Math.max(rect.width, 200)
    const maxHeight = 280
    const below = window.innerHeight - rect.bottom - 8
    const above = rect.top - 8
    const openUp = below < 140 && above > below
    const height = Math.min(maxHeight, Math.max(120, openUp ? above : below))
    const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8))
    const top = openUp ? rect.top - height - 4 : rect.bottom + 4
    setPosition({ left, top, width, maxHeight: height })
    setFocusIndex(selectedIndex)
  }, [open, selectedIndex])

  useEffect(() => {
    if (open !== true) return () => {}
    const close = () => setOpen(false)
    const onDown = (event) => {
      const target = event.target
      if (triggerRef.current !== null && triggerRef.current.contains(target)) return
      if (menuRef.current !== null && menuRef.current.contains(target)) return
      setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        return
      }
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length > 0) {
        event.preventDefault()
        event.stopPropagation()
        setFocusIndex((index) => {
          const delta = event.key === 'ArrowDown' ? 1 : -1
          return (index + delta + options.length) % options.length
        })
        return
      }
      if (event.key === 'Enter' && options.length > 0) {
        event.preventDefault()
        event.stopPropagation()
        const option = options[focusIndex]
        if (option !== undefined) {
          setOpen(false)
          props.onChange?.(String(option.value), option)
        }
      }
    }
    window.addEventListener('mousedown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', close, true)
    const onScroll = (event) => {
      const target = event.target
      if (menuRef.current !== null && menuRef.current.contains(target)) return
      setOpen(false)
    }
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('mousedown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', close, true)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open, focusIndex, options, props.onChange])

  const choose = (option) => {
    setOpen(false)
    props.onChange?.(String(option.value), option)
  }

  return h('div', { className: G.classNames('dside-select', props.className) },
    h('button', {
      ref: triggerRef,
      type: 'button',
      className: G.classNames('dside-select-trigger', open && 'is-open'),
      disabled,
      title: typeof props.title === 'string' ? props.title : undefined,
      'aria-haspopup': 'listbox',
      'aria-expanded': open,
      onClick: () => {
        if (disabled) return
        setOpen((value) => !value)
      },
      onKeyDown: (event) => {
        if (disabled) return
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setOpen(true)
        }
      },
    },
    h('span', { className: 'dside-select-value' }, label),
    h(G.Icon, { name: 'chevron-down', size: 13, className: G.classNames('dside-select-caret', open && 'is-open') })),
    open && position !== null
      ? h('div', {
        ref: menuRef,
        className: 'dside-select-menu',
        role: 'listbox',
        style: {
          left: `${position.left}px`,
          top: `${position.top}px`,
          width: `${position.width}px`,
          maxHeight: `${position.maxHeight}px`,
        },
      }, options.map((option, index) => h('button', {
        key: String(option.value),
        type: 'button',
        role: 'option',
        'aria-selected': String(option.value) === currentValue,
        'data-focused': index === focusIndex,
        className: G.classNames('dside-select-option', String(option.value) === currentValue && 'is-selected'),
        onMouseEnter: () => setFocusIndex(index),
        onClick: () => choose(option),
      },
      option.icon === undefined || option.icon === null ? null : h(G.Icon, { name: option.icon, size: 15 }),
      h('span', { className: 'dside-select-option-label' }, String(option.label ?? option.value)),
      String(option.value) === currentValue ? h(G.Icon, { name: 'check', size: 13 }) : null)))
      : null)
}


G.Toggle = function Toggle(props) {
  return h('button', {
    type: 'button',
    role: 'switch',
    'aria-checked': props.checked === true,
    className: G.classNames('dside-toggle', props.checked === true && 'is-on'),
    onClick: () => props.onChange?.(props.checked !== true),
    title: props.title,
  }, h('span', { className: 'dside-toggle-knob' }))
}

G.Field = function Field(props) {
  return h('div', { className: G.classNames('dside-field', props.className) },
    h('div', { className: 'dside-field-head' },
      h('span', { className: 'dside-field-label' }, props.label),
      props.control === undefined ? null : props.control),
    props.hint === undefined ? null : h('p', { className: 'dside-field-hint' }, props.hint),
    props.children === undefined ? null : h('div', { className: 'dside-field-body' }, props.children))
}

/** 面板内的模态层（绝对定位在项目面板内，不覆盖 DSH 其它区域）。 */
G.Modal = function Modal(props) {
  const ref = useRef(null)
  /* onClose 每次渲染都是新函数；放进依赖会让输入时反复执行挂载 effect 并抢走焦点。 */
  const onCloseRef = useRef(props.onClose)
  onCloseRef.current = props.onClose
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current?.()
      }
    }
    const node = ref.current
    if (node === null) return () => {}
    node.addEventListener('keydown', onKey)
    /* 只在挂载时聚焦一次；优先输入框，绝不再把焦点交给关闭按钮。 */
    const timer = window.setTimeout(() => {
      const preferred = node.querySelector('[data-autofocus="true"]')
      const input = node.querySelector('input:not([type="hidden"]), textarea, select')
      const focusable = preferred !== null ? preferred : input
      if (focusable !== null) focusable.focus()
    }, 30)
    return () => {
      node.removeEventListener('keydown', onKey)
      window.clearTimeout(timer)
    }
  }, [])
  return h('div', {
    ref,
    className: G.classNames('dside-modal-layer', props.className),
    onMouseDown: (event) => {
      if (event.target === event.currentTarget) props.onClose?.()
    },
  }, h('div', {
    className: G.classNames('dside-modal', props.wide === true && 'is-wide'),
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': typeof props.title === 'string' ? props.title : undefined,
    style: props.width === undefined ? undefined : { width: props.width },
  },
  h('div', { className: 'dside-modal-head' },
    h('h2', { className: 'dside-modal-title' }, props.title),
    h(G.IconBtn, { icon: 'close', title: G.t('common.close'), onClick: props.onClose })),
  h('div', { className: 'dside-modal-body' }, props.children),
  props.footer === undefined ? null : h('div', { className: 'dside-modal-foot' }, props.footer)))
}

/** 轻提示（面板内），用于复制成功等反馈。 */
G.toast = function toast(message) {
  const id = G.uid('toast')
  const node = document.createElement('div')
  node.className = 'dside-toast'
  node.textContent = message
  node.setAttribute('data-dsh-project-toast', id)
  node.setAttribute('role', 'status')
  node.setAttribute('aria-live', 'polite')
  const host = document.querySelector('[data-dsh-project-panel]')
  ;(host ?? document.body).appendChild(node)
  window.setTimeout(() => node.classList.add('is-leaving'), 1600)
  window.setTimeout(() => node.remove(), 2100)
}

/* ─────────────────────────── 样式 ─────────────────────────── */

G.CSS = `
.dside-root {
  --dside-bg: var(--dsw-alias-bg-base);
  --dside-layer: var(--dsw-alias-bg-layer-1);
  --dside-overlay: var(--dsw-alias-bg-overlay);
  --dside-border: var(--dsw-alias-border-l1);
  --dside-border-strong: var(--dsw-alias-border-l2);
  --dside-text: var(--dsw-alias-label-primary);
  --dside-text-dim: var(--dsw-alias-label-secondary);
  --dside-accent: var(--dsw-alias-brand-primary);
  --dside-danger: var(--dsw-alias-state-error-primary);
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  flex: 1 1 auto;
  overflow: hidden;
  container-type: inline-size;
  background: var(--dside-bg);
  color: var(--dside-text);
  font-size: 13px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
.dside-root *, .dside-root *::before, .dside-root *::after { box-sizing: border-box; }
.dside-root :where(button) { font: inherit; color: inherit; }
.dside-icon { display: block; flex: none; }
.dside-root ::-webkit-scrollbar { width: 10px; height: 10px; }
.dside-root ::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dside-text-dim) 26%, transparent); border-radius: 8px; border: 2px solid transparent; background-clip: content-box; }
.dside-root ::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--dside-text-dim) 44%, transparent); background-clip: content-box; border: 2px solid transparent; }
.dside-root ::-webkit-scrollbar-track { background: transparent; }

/* ── buttons ── */
.dside-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 30px; padding: 0 12px; border-radius: var(--dsw-radius-sm, 8px); border: 1px solid transparent;
  background: transparent; cursor: pointer; white-space: nowrap; font-size: 13px;
  transition: background .14s ease, border-color .14s ease, color .14s ease;
}
.dside-btn-sm { height: 26px; padding: 0 9px; font-size: 12px; border-radius: 7px; }
.dside-btn:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 7%, transparent)); }
.dside-btn:disabled { cursor: default; }
.dside-btn:not(.dside-btn-primary):disabled { opacity: .5; }
.dside-btn-primary {
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary, var(--dside-accent)));
  color: var(--dsw-alias-label-primary-inverted, var(--dsw-alias-bg-base, #fff));
}
.dside-btn-primary:hover { background: var(--dsw-alias-button-primary-hover, color-mix(in srgb, var(--dsw-alias-brand-primary, var(--dside-accent)) 88%, var(--dsw-alias-label-primary, #fff))); }
.dside-btn-primary:disabled {
  opacity: 1;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, var(--dside-text)) 9%, transparent);
  color: var(--dsw-alias-label-secondary, var(--dside-text-dim));
}
.dside-btn-outline { border-color: var(--dsw-alias-border-l2, var(--dside-border-strong)); }
.dside-btn-outline:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 7%, transparent)); }
.dside-btn-danger { color: var(--dside-danger); border-color: color-mix(in srgb, var(--dside-danger) 42%, transparent); }
.dside-btn-danger:hover { background: color-mix(in srgb, var(--dside-danger) 12%, transparent); }
.dside-root button:focus-visible { outline: 2px solid color-mix(in srgb, var(--dside-accent) 60%, transparent); outline-offset: 1px; }
.dside-iconbtn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: var(--dsw-radius-sm, 8px); border: 0; background: transparent;
  cursor: pointer; color: var(--dside-text-dim); transition: background .14s ease, color .14s ease;
}
.dside-iconbtn:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 8%, transparent)); color: var(--dside-text); }
.dside-iconbtn:disabled { opacity: .4; cursor: default; }
.dside-iconbtn:focus-visible { outline: 2px solid color-mix(in srgb, var(--dside-accent) 55%, transparent); outline-offset: 1px; }

/* ── forms ── */
.dside-input {
  width: 100%; height: 32px; padding: 0 10px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2, var(--dside-border-strong));
  background: var(--dside-bg); color: var(--dside-text);
  outline: none; font: inherit; font-size: 13px;
  transition: border-color .13s ease, box-shadow .13s ease;
}
.dside-input:hover { border-color: color-mix(in srgb, var(--dsw-alias-border-l2, var(--dside-border-strong)) 70%, var(--dside-text-dim)); }
.dside-input:focus { border-color: var(--dside-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dside-accent) 16%, transparent); }
.dside-input::placeholder { color: color-mix(in srgb, var(--dside-text-dim) 78%, transparent); }
.dside-select { position: relative; display: inline-flex; flex-direction: column; width: 100%; min-width: 0; }
.dside-select-trigger {
  display: flex; align-items: center; gap: 12px; width: 100%; height: 36px; padding: 0 14px;
  border: none; border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-1, var(--dside-layer)));
  color: var(--dsw-alias-label-primary, var(--dside-text));
  font: inherit; font-size: 14px; line-height: 22px;
  text-align: left; cursor: pointer; outline: none;
  transition: background .13s ease, box-shadow .13s ease;
}
@media (hover: hover) {
  .dside-select-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, var(--dsw-alias-bg-module-platform, var(--dside-layer)))); }
}
.dside-select-trigger:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, var(--dside-accent))); }
.dside-select-trigger.is-open { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, var(--dsw-alias-bg-module-platform, var(--dside-layer)))); }
.dside-select-trigger:disabled { color: var(--dsw-alias-label-dimmed, var(--dside-text-dim)); cursor: default; }
.dside-select-value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-select-caret { flex: none; color: var(--dsw-alias-label-secondary, var(--dside-text-dim)); transition: transform .12s ease; }
.dside-select-caret.is-open { transform: rotate(180deg); }
.dside-select-menu {
  position: fixed; z-index: 80; display: flex; flex-direction: column; gap: 1px;
  overflow-y: auto; padding: 8px;
  border-radius: var(--dsw-radius-panel, 16px);
  border: 1px solid var(--dsw-alias-border-l1, var(--dside-border));
  background: var(--dsw-alias-bg-layer-2, var(--dside-overlay));
  box-shadow: var(--dsw-elevation-prominent, 0 16px 40px -12px rgba(0, 0, 0, .3));
  animation: dside-pop .1s ease;
}
.dside-select-option {
  display: flex; align-items: center; gap: 10px; flex: none; height: 40px; padding: 0 10px;
  border: 0; border-radius: 10px; background: transparent; color: var(--dside-text);
  font: inherit; font-size: 14px; text-align: left; cursor: pointer;
}
.dside-select-option:hover, .dside-select-option[data-focused='true'] {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 7%, transparent));
}
.dside-select-option.is-selected { font-weight: 500; }
.dside-select-option .dside-icon { color: var(--dside-text-dim); flex: none; }
.dside-select-option-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-toggle { width: 34px; height: 19px; border-radius: 999px; border: 1px solid var(--dside-border-strong); background: color-mix(in srgb, var(--dside-text) 10%, transparent); position: relative; cursor: pointer; padding: 0; transition: background .15s ease, border-color .15s ease; flex: none; }
.dside-toggle-knob { position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: var(--dside-text); transition: transform .15s ease; }
.dside-toggle.is-on { background: var(--dside-accent); border-color: var(--dside-accent); }
.dside-toggle.is-on .dside-toggle-knob { transform: translateX(15px); background: var(--dsw-alias-bg-base, #fff); }
.dside-toggle:focus-visible { outline: 2px solid color-mix(in srgb, var(--dside-accent) 55%, transparent); outline-offset: 2px; }
.dside-field { display: flex; flex-direction: column; gap: 5px; padding: 9px 0; border-bottom: 1px solid color-mix(in srgb, var(--dside-border) 65%, transparent); }
.dside-field:last-child { border-bottom: 0; }
.dside-field-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dside-field-label { font-weight: 560; }
.dside-field-hint { margin: 0; color: var(--dside-text-dim); font-size: 11.5px; line-height: 1.45; }
.dside-field-body { display: flex; align-items: center; gap: 8px; }

/* ── modal / menu / toast ── */
.dside-modal-layer { position: absolute; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--dsw-alias-bg-mask-1, color-mix(in srgb, #000 30%, transparent)); backdrop-filter: var(--dsw-mask-blur, blur(2px)); animation: dside-fade .12s ease; }
.dside-modal { width: 480px; max-width: 100%; max-height: 100%; display: flex; flex-direction: column; border-radius: var(--dsw-radius-panel, 16px); border: 1px solid var(--dside-border); background: var(--dsw-alias-bg-layer-2, var(--dside-overlay)); box-shadow: var(--dsw-elevation-prominent, 0 24px 64px -16px rgba(0, 0, 0, .45)); overflow: hidden; animation: dside-pop .14s ease; }
.dside-modal.is-wide { width: 660px; }
.dside-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 12px 12px 20px; }
.dside-modal-title { margin: 0; font-size: 16px; font-weight: 500; line-height: 24px; }
.dside-modal-body { padding: 4px 20px 16px; overflow: auto; min-height: 0; }
.dside-modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 4px 20px 16px; }
.dside-toast { position: absolute; left: 50%; bottom: 40px; transform: translateX(-50%); z-index: 60; padding: 8px 14px; border-radius: 10px; background: var(--dsw-alias-bg-overlay, var(--dside-overlay)); border: 1px solid var(--dsw-alias-border-l1, var(--dside-border)); box-shadow: var(--dsw-elevation-prominent, 0 12px 32px -12px rgba(0, 0, 0, .35)); font-size: 12.5px; color: var(--dsw-alias-label-primary, var(--dside-text)); opacity: 1; transition: opacity .4s ease, transform .4s ease; pointer-events: none; }
.dside-toast.is-leaving { opacity: 0; transform: translate(-50%, 6px); }
.dside-spinner { display: inline-block; border: 2px solid color-mix(in srgb, var(--dside-text-dim) 35%, transparent); border-top-color: var(--dside-accent); border-radius: 50%; animation: dside-spin .8s linear infinite; flex: none; }

/* ── empty states ── */
.dside-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 28px 18px; text-align: center; color: var(--dside-text-dim); }
.dside-empty-title { margin: 0; color: var(--dside-text); font-weight: 500; font-size: 14px; line-height: 20px; }
.dside-empty-desc { margin: 0; font-size: 12px; max-width: 340px; line-height: 1.5; }
.dside-empty-action { margin-top: 6px; }
/* ── DSH 设置页里的「项目」分区（不套项目面板的整页布局） ── */
.dside-root.dside-settings-section { height: auto; min-height: 0; flex: none; background: transparent; overflow: visible; }
.dside-settings-section .dside-set-row:first-child { padding-top: 4px; }

/* ── 设置行（DSH 设置页「项目」分区复用） ── */
.dside-set-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 16px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2, var(--dside-border-strong)); }
.dside-set-row:last-child { border-bottom: none; }
.dside-set-row-text { min-width: 0; }
.dside-set-row-label { font-size: 14px; line-height: 20px; }
.dside-set-row-hint { margin-top: 4px; color: var(--dsw-alias-label-secondary, var(--dside-text-dim)); font-size: 12px; line-height: 18px; max-width: 400px; }
.dside-set-row-control { flex: none; display: flex; align-items: center; gap: 8px; }
.dside-select-sm { width: 220px; }
.dside-select-sm .dside-select-trigger { height: 36px; }
@container (max-width: 420px) {
  .dside-set-row { flex-direction: column; align-items: stretch; gap: 10px; }
  .dside-set-row-control { justify-content: flex-start; }
  .dside-select-sm { width: 100%; }
}

@keyframes dside-spin { to { transform: rotate(360deg); } }
@keyframes dside-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dside-pop { from { opacity: 0; transform: translateY(4px) scale(.99); } to { opacity: 1; transform: none; } }

/* ── dsh-project 项目面板 ── */
.dside-project-root { padding: 0; overflow: hidden; }
.dside-project-header {
  display: flex; align-items: center; gap: 8px; flex: none;
  min-height: 46px; padding: 7px 12px;
  border-bottom: 1px solid var(--dside-border);
  background: var(--dside-layer);
}
.dside-project-back { flex: none; }
.dside-project-head-text { flex: 1 1 auto; min-width: 0; }
.dside-project-title { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 13px; font-weight: 600; line-height: 18px; }
.dside-project-title > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-title .dside-icon { color: var(--dside-text-dim); }
.dside-project-subtitle {
  margin-top: 1px; font-size: 11px; line-height: 15px; color: var(--dside-text-dim);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dside-project-header-actions { display: flex; align-items: center; gap: 4px; flex: none; }
.dside-project-sync-banner {
  flex: none; display: flex; align-items: center; gap: 8px;
  margin: 8px 12px 0; padding: 8px 10px; border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 9%, transparent);
  color: var(--dsw-alias-label-secondary, var(--dside-text-dim)); font-size: 12px; line-height: 18px;
}
.dside-project-sync-banner .dside-icon { flex: none; color: var(--dsw-alias-state-warn-primary, #b7791f); }
.dside-project-sync-text { flex: 1 1 auto; min-width: 0; }
.dside-project-sync-banner .dside-btn { flex: none; }

.dside-project-picker { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: auto; padding: 14px 18px 24px; }
.dside-project-picker > .dside-empty { flex: 1 1 auto; }
.dside-project-picker-list { display: flex; flex-direction: column; gap: 2px; width: min(760px, 100%); margin: 0 auto; }
.dside-project-picker-row {
  display: flex; align-items: center; gap: 2px;
  border-radius: 10px; padding: 2px;
}
.dside-project-picker-row:hover, .dside-project-picker-row.is-menu-open { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, transparent)); }
.dside-project-picker-main {
  display: flex; align-items: center; gap: 10px; flex: 1 1 auto; min-width: 0;
  min-height: 52px; padding: 7px 8px; border: 0; border-radius: 8px;
  background: transparent; color: var(--dside-text); font: inherit; text-align: left; cursor: pointer;
}
.dside-project-picker-menu-wrap { position: relative; flex: none; margin-right: 2px; }
.dside-project-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; width: min(760px, 100%); margin: 0 auto 10px; }
.dside-project-search { flex: 1 1 180px; min-width: 0; }
.dside-project-filters { flex: none; display: inline-flex; gap: 2px; padding: 2px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform, var(--dside-layer)); }
.dside-project-filter { height: 28px; padding: 0 10px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, var(--dside-text-dim)); font: inherit; font-size: 12px; cursor: pointer; }
.dside-project-filter.is-active { background: var(--dsw-alias-bg-base, var(--dside-bg)); color: var(--dsw-alias-label-primary, var(--dside-text)); }
.dside-project-issues { display: flex; flex-wrap: wrap; gap: 6px; width: min(760px, 100%); margin: 0 auto 10px; }
.dside-project-issue { display: inline-flex; align-items: center; gap: 5px; padding: 5px 8px; border-radius: 7px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 9%, transparent); color: var(--dsw-alias-label-secondary, var(--dside-text-dim)); font-size: 11.5px; }
.dside-project-issue .dside-icon { flex: none; color: var(--dsw-alias-state-warn-primary, #d97706); }
.dside-project-picker-warning { flex: none; display: inline-flex; color: var(--dsw-alias-state-warn-primary, #d97706); }
.dside-project-picker-pin { flex: none; width: 28px; height: 28px; color: var(--dside-text-dim); }
.dside-project-picker-pin.is-pinned { color: var(--dsw-alias-state-warn-primary, #d97706); }
.dside-project-picker-pin.is-pinned .dside-icon { fill: currentColor; }
.dside-project-picker-more { width: 28px; height: 28px; color: var(--dside-text-dim); }
.dside-project-menu {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 60;
  min-width: 160px; padding: 6px;
  border-radius: 10px; border: 1px solid var(--dside-border);
  background: var(--dsw-alias-bg-layer-2, var(--dside-overlay));
  box-shadow: var(--dsw-elevation-prominent, 0 16px 40px -12px rgba(0, 0, 0, .3));
}
.dside-project-menu-item {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 34px;
  padding: 0 8px; border: 0; border-radius: 6px; background: transparent;
  color: var(--dside-text); font: inherit; font-size: 12.5px; text-align: left; cursor: pointer;
}
.dside-project-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 7%, transparent)); }
.dside-project-menu-item.is-danger { color: var(--dside-danger); }
.dside-project-picker-icon {
  display: flex; align-items: center; justify-content: center; flex: none;
  width: 34px; height: 34px; border-radius: 9px;
  color: var(--dside-text-dim); background: color-mix(in srgb, var(--dside-text) 6%, transparent);
}
.dside-project-picker-text { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; min-width: 0; }
.dside-project-picker-name { font-size: 13px; font-weight: 600; line-height: 18px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-picker-meta { font-size: 11px; line-height: 15px; color: var(--dside-text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-picker-count { flex: none; font-size: 11px; color: var(--dside-text-dim); }
.dside-project-picker-chevron { flex: none; color: var(--dside-text-dim); }

.dside-project-body { flex: 1 1 auto; min-height: 0; display: flex; }
.dside-project-body.is-single .dside-project-side { width: 100%; max-width: none; border-right: 0; }
.dside-project-side {
  width: 288px; max-width: 42%; flex: none; overflow: auto;
  padding: 6px 8px 12px;
  border-right: 1px solid var(--dside-border);
  background: var(--dsw-specific-sidebar-fill, var(--dside-layer));
}
.dside-project-native-hint {
  display: flex; align-items: flex-start; gap: 7px;
  margin: 4px 6px 10px; padding: 8px 9px;
  border-radius: 8px; border: 1px solid var(--dside-border);
  background: color-mix(in srgb, var(--dside-text) 3%, transparent);
  color: var(--dside-text-dim); font-size: 11.5px; line-height: 1.5;
}
.dside-project-native-hint .dside-icon { flex: none; margin-top: 1px; }
.dside-project-workspace { border: 0; border-radius: 0; background: transparent; overflow: visible; }
.dside-project-workspace + .dside-project-workspace {
  margin-top: 4px; padding-top: 4px;
  border-top: 1px solid color-mix(in srgb, var(--dside-border) 70%, transparent);
}
.dside-project-ws-head { display: flex; align-items: center; gap: 7px; min-height: 32px; padding: 2px 6px; border-radius: 7px; }
.dside-project-workspace:hover .dside-project-ws-head { background: color-mix(in srgb, var(--dside-text) 4%, transparent); }
.dside-project-ws-icon { color: var(--dside-text-dim); flex: none; }
.dside-project-ws-text { flex: 1 1 auto; min-width: 0; }
.dside-project-ws-title { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12.5px; font-weight: 600; line-height: 17px; }
.dside-project-ws-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-ws-path { font-size: 11px; line-height: 15px; color: var(--dside-text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-badge {
  flex: none; display: inline-flex; align-items: center; padding: 0 6px; height: 16px;
  border-radius: 999px; font-size: 10px; font-weight: 500;
  color: var(--dside-text-dim); background: color-mix(in srgb, var(--dside-text) 8%, transparent);
}
.dside-project-ws-actions { display: flex; align-items: center; gap: 1px; flex: none; opacity: 0; transition: opacity .12s ease; }
.dside-project-workspace:hover .dside-project-ws-actions,
.dside-project-workspace:focus-within .dside-project-ws-actions { opacity: 1; }
.dside-project-sessions { display: flex; flex-direction: column; gap: 1px; padding: 2px 0 2px 18px; }
.dside-project-session-row { display: flex; align-items: center; gap: 2px; border-radius: 6px; }
.dside-project-session-row:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, transparent)); }
.dside-project-session-row.is-active { background: color-mix(in srgb, var(--dside-accent) 10%, transparent); }
.dside-project-session {
  display: flex; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0;
  min-height: 30px; padding: 3px 7px; border: 0; border-radius: 6px; background: transparent;
  color: var(--dside-text); font: inherit; font-size: 12px; text-align: left; cursor: pointer;
}
.dside-project-session-icon { color: var(--dside-text-dim); flex: none; }
.dside-project-session-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-session-time { flex: none; font-size: 10.5px; color: var(--dside-text-dim); }
.dside-project-session-actions {
  flex: none; display: flex; align-items: center; gap: 1px; margin-right: 2px;
  opacity: 0; transition: opacity .12s ease;
}
.dside-project-session-row:hover .dside-project-session-actions,
.dside-project-session-row:focus-within .dside-project-session-actions { opacity: 1; }
.dside-project-session-action { width: 24px; height: 24px; color: var(--dside-text-dim); }
.dside-project-session-row:hover .dside-project-session-time { display: none; }
.dside-archive-list { display: flex; flex-direction: column; gap: 16px; }
.dside-archive-group { display: flex; flex-direction: column; gap: 4px; }
.dside-archive-title { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary, var(--dside-text)); padding: 0 2px; }
.dside-archive-path { margin-left: 6px; font-size: 10.5px; font-weight: 400; color: var(--dside-text-dim); }
.dside-archive-row { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 4px 2px; border-bottom: 1px solid color-mix(in srgb, var(--dside-border) 55%, transparent); }
.dside-archive-row:last-child { border-bottom: 0; }
.dside-archive-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: var(--dside-text); }
.dside-archive-row .dside-btn { flex: none; }
.dside-project-empty { padding: 3px 8px 6px 24px; font-size: 11.5px; color: var(--dside-text-dim); }
.dside-project-warning {
  margin: 4px 8px; padding: 6px 8px; border-radius: 6px; font-size: 11.5px;
  color: var(--dsw-alias-state-warn-primary, #b7791f);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 10%, transparent);
}
.dside-project-errors { display: flex; flex-direction: column; gap: 2px; }
.dside-project-errors-title { padding: 0 8px; font-size: 11px; font-weight: 600; color: var(--dside-text-dim); }
.dside-project-main { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dside-project-main > .dside-empty { flex: 1 1 auto; }
.dside-project-conv-conv { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dside-project-conv-fallback, .dside-project-conv-loading {
  flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px; padding: 24px;
  text-align: center; color: var(--dside-text-dim);
}
.dside-project-conv-loading { flex-direction: row; gap: 8px; font-size: 12.5px; }
.dside-project-conv-fallback p { margin: 0; }
.dside-project-loading { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--dside-text-dim); }
.dside-import-input {
  width: 100%; min-height: 180px; max-height: 40vh; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2, var(--dside-border-strong));
  border-radius: 10px; background: var(--dsw-alias-bg-module-platform, var(--dside-layer));
  color: var(--dsw-alias-label-primary, var(--dside-text));
  font-family: var(--dsw-font-mono, ui-monospace, monospace); font-size: 12px; line-height: 1.55;
  resize: vertical; outline: none;
}
.dside-import-input:focus { border-color: var(--dsw-alias-state-business-primary, var(--dside-accent)); }
.dside-import-error { margin: 8px 0 0; color: var(--dsw-alias-state-error-primary, var(--dside-danger)); font-size: 12px; }
.dside-context-view { display: flex; flex-direction: column; gap: 10px; }
.dside-context-paths { display: flex; flex-direction: column; gap: 4px; }
.dside-context-path { display: flex; align-items: baseline; gap: 8px; font-size: 11.5px; color: var(--dside-text-dim); }
.dside-context-path code { font-family: var(--dsw-font-mono, ui-monospace, monospace); font-size: 11px; color: var(--dsw-alias-label-primary, var(--dside-text)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-context-markdown {
  max-height: 46vh; overflow: auto; margin: 0; padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dside-border));
  border-radius: 10px; background: var(--dsw-alias-bg-module-platform, var(--dside-layer));
  color: var(--dsw-alias-label-primary, var(--dside-text));
  font-family: var(--dsw-font-mono, ui-monospace, monospace); font-size: 12px; line-height: 1.6;
  white-space: pre-wrap; word-break: break-word;
}
.dside-project-modal-hint { margin: 0 0 6px; color: var(--dside-text-dim); font-size: 12.5px; line-height: 1.55; }
.dside-project-source {
  display: flex; gap: 3px; margin: 2px 0 12px; padding: 3px;
  border-radius: 8px; background: color-mix(in srgb, var(--dside-text) 5%, transparent);
}
.dside-project-source-btn {
  flex: 1 1 0; min-width: 0; height: 30px; padding: 0 8px;
  border: 0; border-radius: 6px; background: transparent; color: var(--dside-text-dim);
  font: inherit; font-size: 12px; cursor: pointer;
}
.dside-project-source-btn.is-active {
  background: var(--dsw-alias-bg-layer-2, var(--dside-layer));
  color: var(--dside-text);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .14);
}
.dside-project-modal-target { margin: 0 0 4px; color: var(--dside-text); font-size: 12.5px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-check {
  display: flex; align-items: flex-start; gap: 8px; margin-top: 10px; padding: 10px;
  border-radius: 8px; border: 1px solid var(--dside-border);
  background: color-mix(in srgb, var(--dside-text) 3%, transparent);
  cursor: pointer;
}
.dside-project-check input { flex: none; width: 14px; height: 14px; margin: 2px 0 0; accent-color: var(--dside-accent); cursor: pointer; }
.dside-project-check-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dside-project-check-title { font-size: 12.5px; font-weight: 500; color: var(--dside-text); }
.dside-project-check-hint { font-size: 11.5px; line-height: 1.5; color: var(--dside-text-dim); }
.dside-project-check.is-danger { border-color: color-mix(in srgb, var(--dside-danger) 40%, var(--dside-border)); }
.dside-project-check.is-danger .dside-project-check-title { color: var(--dside-danger); }
.dside-project-path-row { display: flex; align-items: center; gap: 8px; flex: 1 1 auto; width: 100%; min-width: 0; }
.dside-project-path-row .dside-input { flex: 1 1 0; width: auto; min-width: 0; }
.dside-project-path-row .dside-btn { flex: none; }

/* ── 右侧栏项目树 ── */
.dside-project-rb {
  height: 100%; min-height: 0; display: flex; flex-direction: column;
  background: var(--dsw-alias-bg-base, var(--dside-bg));
  color: var(--dside-text);
}
.dside-project-rb-head {
  flex: none; display: flex; align-items: center; justify-content: space-between;
  gap: 6px; height: 34px; padding: 0 4px 0 2px;
}
.dside-project-rb-title { padding-left: 6px; font-size: 12px; font-weight: 600; color: var(--dside-text-dim); }
.dside-project-rb-actions { display: flex; align-items: center; gap: 1px; }
.dside-project-rb-actions .dside-iconbtn { width: 24px; height: 24px; }
.dside-project-rb-list { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 0 4px 12px; }
.dside-project-rb-project + .dside-project-rb-project { margin-top: 2px; }
.dside-project-rb-project-head {
  display: flex; align-items: center; gap: 2px; border-radius: 7px;
}
.dside-project-rb-project-head:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, transparent)); }
.dside-project-rb-project-main {
  display: flex; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0;
  min-height: 30px; padding: 3px 6px; border: 0; border-radius: 7px; background: transparent;
  color: var(--dside-text); font: inherit; font-size: 12.5px; font-weight: 600; text-align: left; cursor: pointer;
}
.dside-project-rb-chev { flex: none; color: var(--dside-text-dim); }
.dside-project-rb-icon { flex: none; color: var(--dside-text-dim); }
.dside-project-rb-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-rb-count { flex: none; font-size: 10.5px; font-weight: 400; color: var(--dside-text-dim); }
.dside-project-rb-members { padding-left: 16px; }
.dside-project-rb-workspace { padding-top: 1px; }
.dside-project-rb-ws-head { display: flex; align-items: center; gap: 5px; min-height: 26px; padding: 2px 5px; border-radius: 6px; }
.dside-project-rb-workspace:hover .dside-project-rb-ws-head { background: color-mix(in srgb, var(--dside-text) 4%, transparent); }
.dside-project-rb-ws-icon { flex: none; color: var(--dside-text-dim); }
.dside-project-rb-ws-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; color: var(--dside-text-dim); }
.dside-project-rb-ws-add { flex: none; width: 22px; height: 22px; opacity: 0; transition: opacity .12s ease; }
.dside-project-rb-workspace:hover .dside-project-rb-ws-add,
.dside-project-rb-workspace:focus-within .dside-project-rb-ws-add { opacity: 1; }
.dside-project-rb-sessions { display: flex; flex-direction: column; gap: 1px; padding: 1px 0 3px 12px; }
.dside-project-rb-session {
  display: flex; align-items: center; gap: 6px; width: 100%; min-height: 28px;
  padding: 2px 6px; border: 0; border-radius: 6px; background: transparent;
  color: var(--dside-text); font: inherit; font-size: 11.5px; text-align: left; cursor: pointer;
}
.dside-project-rb-session:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dside-text) 6%, transparent)); }
.dside-project-rb-session-icon { flex: none; color: var(--dside-text-dim); }
.dside-project-rb-session-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dside-project-rb-session-time { flex: none; font-size: 10px; color: var(--dside-text-dim); }
.dside-project-rb-empty { padding: 2px 8px 5px 22px; font-size: 11px; color: var(--dside-text-dim); }
.dside-project-rb-loading { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; }
.dside-project-rb-crash { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; padding: 24px 16px; text-align: center; color: var(--dside-text-dim); }
.dside-project-rb-crash p { margin: 0; font-size: 12px; }
.dside-project-rb-blank {
  flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 7px; padding: 24px 16px; text-align: center;
  color: var(--dside-text-dim);
}
.dside-project-rb-blank p { margin: 0; font-size: 12px; }
.dside-project-rb-empty-hint { font-size: 11.5px !important; color: var(--dside-text-dim); }

/* ── 右侧栏项目页 ── */
.dside-project-rb-page {
  height: 100%; min-height: 0; display: flex; flex-direction: column;
  position: relative; overflow: hidden;
  background: var(--dsw-alias-bg-base, var(--dside-bg));
}
.dside-project-rb-page > .dside-project-root { flex: 1 1 auto; min-height: 0; height: 100%; }
.dside-project-rb-page .dside-modal-layer { padding: 10px; }
.dside-project-rb-page .dside-modal { width: 100%; max-width: 100%; }
.dside-project-rb-page .dside-modal-head { padding: 12px 10px 8px 14px; }
.dside-project-rb-page .dside-modal-title { font-size: 14px; }
.dside-project-rb-page .dside-modal-body { padding: 2px 14px 10px; }
.dside-project-rb-page .dside-modal-foot { padding: 2px 14px 12px; }
.dside-project-rb-page .dside-project-header { min-height: 40px; padding: 5px 8px; }
.dside-project-rb-page .dside-project-title { font-size: 13px; }
.dside-project-rb-page .dside-project-subtitle { display: none; }
.dside-project-rb-page .dside-project-picker { padding: 6px 6px 10px; }
.dside-project-rb-page .dside-project-side { padding: 4px 6px 10px; }
.dside-project-rb-page .dside-project-ws-actions { opacity: 1; }
@container (max-width: 760px) { .dside-project-body.is-single .dside-project-side { width: 100%; max-width: none; } }
@container (max-width: 760px) { .dside-project-side { width: 240px; } }
@container (max-width: 620px) {
  .dside-project-header-actions .dside-btn { padding: 0 9px; }
  .dside-project-header-actions .dside-btn-label { display: none; }
}
@container (max-width: 620px) { .dside-project-side { display: none; } }
@container (max-width: 620px) { .dside-project-body.is-single .dside-project-side { display: block; } }
@container (max-width: 520px) { .dside-project-picker-count { display: none; } }`

/** 注入样式（跟随 ctx.effect 清理）。 */
G.injectStyles = function injectStyles() {
  const style = document.createElement('style')
  style.setAttribute('data-dsh-project-style', '')
  style.textContent = G.CSS
  document.head.appendChild(style)
  return () => {
    style.remove()
  }
}
