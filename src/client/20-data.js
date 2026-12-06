/**
 * 20-data：项目面板与右侧栏共用的数据钩子。
 *
 * 只做订阅/查询，不注册 UI：
 *   - projects：Host 的 project.list 结果；
 *   - sessions/workspaces：DSH 客户端实时快照；
 *   - 工作区/会话查找：优先实时快照，Host 列表兜底；
 *   - openNativeSession：把会话交给 DSH 原生主面板（方案 B/C 共用）。
 */
'use strict'

/** Host 平台（project.list 返回；用于 macOS/Linux 的路径大小写判断）。 */
G.hostPlatform = ''

/** 路径比较：按 Host 平台和路径格式判断，避免把 POSIX 的反斜杠当分隔符。 */
G.projectSamePath = function projectSamePath(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const isWindowsPath = (value) => /^[A-Za-z]:[\\/]/u.test(value) || /^\\\\/u.test(value) || /^\/\/[^/]+\/[^/]/u.test(value)
  const cleanWindows = (value) => {
    const normalized = value.replace(/\//gu, '\\').replace(/\\+$/u, '')
    return (normalized === '' ? '\\' : normalized).toLowerCase()
  }
  const cleanPosix = (value) => (value === '/' ? '/' : value.replace(/\/+$/u, ''))
  const windows = G.hostPlatform === 'win32' || isWindowsPath(a) || isWindowsPath(b)
  if (windows) return cleanWindows(a) === cleanWindows(b)
  const left = cleanPosix(a)
  const right = cleanPosix(b)
  if (left === right) return true
  return G.hostPlatform === 'darwin' && left.toLowerCase() === right.toLowerCase()
}

/** 订阅一个 ObservableSnapshot（可空）。 */
G.useProjectSnapshot = function useProjectSnapshot(source) {
  const [value, setValue] = useState(() => {
    if (source === undefined || source === null || typeof source.getSnapshot !== 'function') return undefined
    return source.getSnapshot()
  })
  useEffect(() => {
    if (source === undefined || source === null || typeof source.getSnapshot !== 'function' || typeof source.subscribe !== 'function') {
      setValue(undefined)
      return () => {}
    }
    const read = () => setValue(source.getSnapshot())
    read()
    const dispose = source.subscribe(read)
    return typeof dispose === 'function' ? dispose : () => {}
  }, [source])
  return value
}

/** 简单时间显示。 */
G.projectTime = function projectTime(value) {
  const time = typeof value === 'number' ? value : Date.parse(String(value))
  if (!Number.isFinite(time)) return ''
  const delta = Date.now() - time
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  if (delta < minute) return G.t('project.justNow')
  if (delta < hour) return G.t('project.minutesAgo', { n: Math.floor(delta / minute) })
  if (delta < day) return G.t('project.hoursAgo', { n: Math.floor(delta / hour) })
  return new Date(time).toLocaleDateString()
}

/** DSH 客户端实时服务 + 快照。 */
G.useProjectLive = function useProjectLive() {
  const sessionsService = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('sessions')
  const workspacesService = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('workspaces')
  const sessions = G.useProjectSnapshot(sessionsService === undefined ? undefined : sessionsService.list)
  const workspaces = G.useProjectSnapshot(workspacesService === undefined ? undefined : workspacesService.list)
  return { sessionsService, workspacesService, sessions, workspaces }
}

const PROJECT_SYNC_KEY = 'projectSyncAt'
const PROJECT_SYNC_CHANNEL = 'dsh-project:projects'
const PROJECT_SYNC_EVENT = 'dsh-project:data-changed'

/** 通知同标签页实例、其它标签页和其它窗口重新读取项目列表。 */
G.notifyProjectDataChanged = function notifyProjectDataChanged() {
  try {
    G.storage.set(PROJECT_SYNC_KEY, Date.now())
  } catch {
    /* ignore */
  }
  try {
    window.dispatchEvent(new CustomEvent(PROJECT_SYNC_EVENT))
  } catch {
    /* ignore */
  }
  try {
    if (typeof BroadcastChannel === 'function') {
      const channel = new BroadcastChannel(PROJECT_SYNC_CHANNEL)
      channel.postMessage('projects-changed')
      window.setTimeout(() => {
        try { channel.close() } catch { /* ignore */ }
      }, 0)
    }
  } catch {
    /* ignore */
  }
}

/** 项目列表 Host 数据。 */
G.useProjectsData = function useProjectsData() {
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState([])
  const [hostWorkspaces, setHostWorkspaces] = useState([])
  const [errors, setErrors] = useState([])
  const [externalUpdate, setExternalUpdate] = useState(false)
  const dataRef = useRef({ projects: [], workspaces: [], errors: [] })
  const pendingRef = useRef(null)
  const checkingRef = useRef(false)

  const applyResult = useCallback((result) => {
    const next = {
      projects: Array.isArray(result?.projects) ? result.projects : [],
      workspaces: Array.isArray(result?.workspaces) ? result.workspaces : [],
      errors: Array.isArray(result?.errors) ? result.errors : [],
    }
    G.hostPlatform = typeof result?.platform === 'string' ? result.platform : ''
    dataRef.current = next
    pendingRef.current = null
    setProjects(next.projects)
    setHostWorkspaces(next.workspaces)
    setErrors(next.errors)
    setExternalUpdate(false)
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const result = await G.api('project.list', {})
      applyResult(result)
    } catch (error) {
      G.toast(G.errorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [applyResult])

  /* 后台检查只标记变化，不打断当前编辑。 */
  const checkExternalChange = useCallback(async () => {
    if (checkingRef.current) return
    checkingRef.current = true
    try {
      const result = await G.api('project.list', {})
      const current = dataRef.current
      const changed = JSON.stringify({
        projects: Array.isArray(result?.projects) ? result.projects : [],
        workspaces: Array.isArray(result?.workspaces) ? result.workspaces : [],
        errors: Array.isArray(result?.errors) ? result.errors : [],
      }) !== JSON.stringify(current)
      if (changed) {
        pendingRef.current = result
        setExternalUpdate(true)
      }
    } catch {
      /* 后台检查失败保持静默，下一次焦点/轮询再试 */
    } finally {
      checkingRef.current = false
    }
  }, [])

  const applyExternalUpdate = useCallback(async () => {
    if (pendingRef.current !== null) {
      applyResult(pendingRef.current)
      return
    }
    await refresh()
  }, [applyResult, refresh])

  useEffect(() => {
    void refresh()
  }, [refresh])

  /* 窗口重新获得焦点、回到前台时检查；后台标签页不轮询。 */
  useEffect(() => {
    const check = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      void checkExternalChange()
    }
    const onVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') check()
    }
    const timer = window.setInterval(check, 20000)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [checkExternalChange])

  useEffect(() => {
    const sync = async () => {
      try {
        const result = await G.api('project.list', {})
        const next = {
          projects: Array.isArray(result?.projects) ? result.projects : [],
          workspaces: Array.isArray(result?.workspaces) ? result.workspaces : [],
          errors: Array.isArray(result?.errors) ? result.errors : [],
        }
        if (JSON.stringify(next) !== JSON.stringify(dataRef.current)) applyResult(result)
      } catch {
        /* 同步失败保持当前列表 */
      }
    }
    let channel = null
    let hasChannel = false
    try {
      if (typeof BroadcastChannel === 'function') {
        channel = new BroadcastChannel(PROJECT_SYNC_CHANNEL)
        hasChannel = true
        channel.onmessage = () => { void sync() }
      }
    } catch {
      channel = null
    }
    const onLocal = () => { void sync() }
    const onStorage = (event) => {
      if (hasChannel) return
      if (event.key === G.STORAGE_PREFIX + PROJECT_SYNC_KEY) void sync()
    }
    window.addEventListener(PROJECT_SYNC_EVENT, onLocal)
    window.addEventListener('storage', onStorage)
    return () => {
      if (channel !== null) channel.close()
      window.removeEventListener(PROJECT_SYNC_EVENT, onLocal)
      window.removeEventListener('storage', onStorage)
    }
  }, [applyResult])

  return { loading, projects, hostWorkspaces, errors, refresh, externalUpdate, applyExternalUpdate }
}

/**
 * 工作区/会话查找。hostWorkspaces 是 Host project.list 的兜底列表。
 * 返回稳定 callback，避免每次 render 重建。
 */
G.useProjectWorkspaceLookup = function useProjectWorkspaceLookup(hostWorkspaces) {
  const live = G.useProjectLive()

  const findWorkspace = useCallback((path) => {
    const items = Array.isArray(live.workspaces?.items) ? live.workspaces.items : []
    const hit = items.find((workspace) => G.projectSamePath(workspace.path, path))
    if (hit !== undefined) {
      return { workspaceId: String(hit.workspaceId), path: hit.path, title: hit.title, sessionIds: hit.sessionIds ?? [] }
    }
    const host = Array.isArray(hostWorkspaces) ? hostWorkspaces.find((workspace) => G.projectSamePath(workspace.path, path)) : undefined
    if (host !== undefined) {
      return { workspaceId: host.workspaceId, path: host.path, title: host.title, sessionIds: host.sessionIds ?? [] }
    }
    return undefined
  }, [live.workspaces, hostWorkspaces])

  const sessionsOf = useCallback((path) => {
    const workspace = findWorkspace(path)
    const ids = workspace === undefined || !Array.isArray(workspace.sessionIds) ? [] : workspace.sessionIds
    const archived = new Set(Array.isArray(live.workspaces?.archivedSessionIds) ? live.workspaces.archivedSessionIds : [])
    const byId = live.sessions !== undefined && live.sessions !== null && typeof live.sessions.byId === 'object' ? live.sessions.byId : {}
    return ids
      .filter((id) => !archived.has(id))
      .map((id) => byId[id])
      .filter((row) => row !== undefined && row !== null)
  }, [findWorkspace, live.sessions, live.workspaces])

  const archivedSessionsOf = useCallback((path) => {
    const workspace = findWorkspace(path)
    const ids = workspace === undefined || !Array.isArray(workspace.sessionIds) ? [] : workspace.sessionIds
    const archived = new Set(Array.isArray(live.workspaces?.archivedSessionIds) ? live.workspaces.archivedSessionIds : [])
    const byId = live.sessions !== undefined && live.sessions !== null && typeof live.sessions.byId === 'object' ? live.sessions.byId : {}
    return ids
      .filter((id) => archived.has(id))
      .map((id) => byId[id])
      .filter((row) => row !== undefined && row !== null)
  }, [findWorkspace, live.sessions, live.workspaces])

  return { ...live, findWorkspace, sessionsOf, archivedSessionsOf }
}

/** 交给 DSH 原生会话主面板（B/C 的共同出口）。 */
G.openNativeSession = function openNativeSession(sessionId) {
  const uiWorkspace = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('uiWorkspace')
  if (uiWorkspace === undefined || uiWorkspace === null || typeof uiWorkspace.openSession !== 'function') return false
  try {
    uiWorkspace.openSession(sessionId)
    return true
  } catch {
    return false
  }
}
