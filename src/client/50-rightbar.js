/**
 * 50-rightbar：DSH 官方右侧栏中的项目入口。
 *
 * 使用官方扩展点：
 *   - `sidebarRightTabs.register` 注册 tab；
 *   - `sidebar.right.pane.tab` / `.title` 渲染内容；
 *   - `sidebarRight.openTab(kind)` 在当前会话打开并展开右侧栏。
 *
 * 内容按设置显示完整项目页或紧凑项目树；会话默认交给原生主面板。
 */
'use strict'

const PROJECT_RIGHT_KIND = 'dsh-project'
const PROJECT_RIGHT_ID = 'dsh-project'

/** 右侧栏标题。 */
G.ProjectRightTitle = function ProjectRightTitle() {
  G.useLocaleVersion()
  return h('span', null, G.t('project.title'))
}

/** 右侧栏项目树。 */
function ProjectRightTreeBody() {
  G.useLocaleVersion()
  const t = G.t
  const { loading, projects, hostWorkspaces, refresh } = G.useProjectsData()
  const { sessionsOf, findWorkspace } = G.useProjectWorkspaceLookup(hostWorkspaces)
  const [collapsed, setCollapsed] = useState(() => {
    const saved = G.storage.get('rightbarCollapsed', {})
    return saved !== null && typeof saved === 'object' ? saved : {}
  })

  useEffect(() => {
    try {
      void G.api('diag.log', { kind: 'rightbar', message: 'pane-mounted' }).catch(() => {})
    } catch {
      /* ignore */
    }
  }, [])

  const toggleProject = (path) => {
    const next = { ...collapsed, [path]: collapsed[path] !== true }
    setCollapsed(next)
    G.storage.set('rightbarCollapsed', next)
  }

  const openSession = (session, project) => {
    if (G.readSettings().sessionOpen === 'embed') {
      G.openProjectPath = project.mainPath
      G.openProjectSession = session.id
      try {
        const layout = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('layout')
        layout?.selectPanel?.(G.PANEL_KEY)
      } catch {
        /* ignore */
      }
      try {
        window.dispatchEvent(new CustomEvent('dsh-project:open-session', {
          detail: { sessionId: session.id, projectPath: project.mainPath },
        }))
      } catch {
        /* ignore */
      }
      return
    }
    if (G.openNativeSession(session.id) !== true) G.toast(t('project.sessionUnavailable'))
  }

  const createSession = async (path, project) => {
    const workspace = findWorkspace(path)
    const sessions = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('sessions')
    if (workspace === undefined || sessions === undefined || sessions === null || typeof sessions.create !== 'function') {
      G.toast(t('project.sessionUnavailable'))
      return
    }
    try {
      const sessionId = await sessions.create({ workspaceId: workspace.workspaceId })
      openSession({ id: sessionId }, project)
    } catch (error) {
      G.toast(G.errorMessage(error))
    }
  }

  const openPanel = () => {
    try {
      const layout = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('layout')
      layout?.selectPanel?.(G.PANEL_KEY)
    } catch {
      /* ignore */
    }
  }

  const projectNode = (project) => {
    const isCollapsed = collapsed[project.mainPath] === true
    const head = h('div', { className: 'dside-project-rb-project-head' },
      h('button', {
        type: 'button',
        className: 'dside-project-rb-project-main',
        title: project.mainPath,
        onClick: () => toggleProject(project.mainPath),
      },
      h(G.Icon, { name: isCollapsed ? 'chevron-right' : 'chevron-down', size: 13, className: 'dside-project-rb-chev' }),
      h(G.Icon, { name: 'workspace', size: 14, className: 'dside-project-rb-icon' }),
      h('span', { className: 'dside-project-rb-name' }, project.name),
      h('span', { className: 'dside-project-rb-count' }, String(project.members.length))))

    const members = project.members.map((member) => {
      const rows = sessionsOf(member.path)
      const sessionNodes = rows.map((session) => h('button', {
        key: session.id,
        type: 'button',
        className: 'dside-project-rb-session',
        title: session.displayTitle ?? session.id,
        onClick: () => openSession(session, project),
      },
      h(G.Icon, { name: 'ai', size: 12, className: 'dside-project-rb-session-icon' }),
      h('span', { className: 'dside-project-rb-session-name' }, session.displayTitle ?? t('project.sessionUntitled')),
      session.running === true ? h(G.Spinner, { size: 9 }) : null,
      h('span', { className: 'dside-project-rb-session-time' }, G.projectTime(session.updatedAt))))

      return h('div', { key: member.path, className: 'dside-project-rb-workspace' },
        h('div', { className: 'dside-project-rb-ws-head' },
          h(G.Icon, { name: 'folder', size: 12, className: 'dside-project-rb-ws-icon' }),
          h('span', { className: 'dside-project-rb-ws-name', title: member.path }, member.title),
          h(G.IconBtn, {
            icon: 'plus',
            size: 12,
            title: t('project.newSession'),
            className: 'dside-project-rb-ws-add',
            onClick: () => void createSession(member.path, project),
          })),
        rows.length === 0
          ? h('div', { className: 'dside-project-rb-empty' }, t('project.noSessions'))
          : h('div', { className: 'dside-project-rb-sessions' }, sessionNodes))
    })

    return h('section', { key: project.mainPath, className: 'dside-project-rb-project' },
      head,
      isCollapsed ? null : h('div', { className: 'dside-project-rb-members' }, members))
  }

  return h('div', { className: 'dside-root dside-project-rb' },
    h('div', { className: 'dside-project-rb-head' },
      h('span', { className: 'dside-project-rb-title' }, t('project.title')),
      h('div', { className: 'dside-project-rb-actions' },
        h(G.IconBtn, { icon: 'refresh', size: 13, title: t('project.refresh'), onClick: () => void refresh() }),
        h(G.IconBtn, { icon: 'workspace', size: 13, title: t('project.manage'), onClick: openPanel }))),
    loading && projects.length === 0
      ? h('div', { className: 'dside-project-rb-loading' }, h(G.Spinner, { size: 14 }))
      : projects.length === 0
        ? h('div', { className: 'dside-project-rb-blank' },
          h(G.Icon, { name: 'workspace', size: 18 }),
          h('p', null, t('project.rightbarEmpty')),
          h('p', { className: 'dside-project-rb-empty-hint' }, t('project.rightbarEmptyHint')),
          h(G.Btn, { size: 'sm', variant: 'outline', icon: 'plus', onClick: openPanel }, t('project.manage')))
        : h('div', { className: 'dside-project-rb-list' }, projects.map(projectNode)))
}

G.ProjectRightTreeBoundary = class ProjectRightTreeBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { failed: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { failed: true, message: error instanceof Error ? error.message : String(error) }
  }

  componentDidCatch(error, info) {
    console.error('[dsh-project] right sidebar pane crashed', error, info)
    try {
      void G.api('diag.log', {
        kind: 'rightbar',
        message: 'pane-crashed',
        data: { error: error instanceof Error ? error.message : String(error) },
      }).catch(() => {})
    } catch {
      /* ignore */
    }
  }

  render() {
    if (this.state.failed !== true) return this.props.children
    return h('div', { className: 'dside-project-rb-crash' },
      h(G.Icon, { name: 'warning', size: 18 }),
      h('p', null, G.t('project.rightbarCrash')),
      h('p', { className: 'dside-project-rb-empty-hint' }, this.state.message))
  }
}

G.ProjectRightTreePane = function ProjectRightTreePane() {
  return h(G.ProjectRightTreeBoundary, null, h(ProjectRightTreeBody))
}

/** 右侧栏：按设置选择完整项目页或紧凑项目树。 */
G.ProjectRightPane = function ProjectRightPane() {
  G.useLocaleVersion()
  const settings = G.useSettings()
  const view = settings.rightbarView === 'tree' ? 'tree' : 'page'
  useEffect(() => {
    try {
      void G.api('diag.log', { kind: 'rightbar', message: 'pane-mounted', data: { view } }).catch(() => {})
    } catch {
      /* ignore */
    }
  }, [view])
  return h('div', { className: 'dside-project-rb-page' },
    view === 'tree'
      ? h(G.ProjectRightTreePane)
      : h(G.ProjectPanel, { rightbar: true }))
}

/**
 * 注册/注销左侧栏「项目」入口：'right'（仅右侧栏）不显示左侧入口；
 * 'both' 显示。设置变化时即时更新。
 */
G.setupProjectNav = function setupProjectNav(ctx) {
  if (ctx === null || ctx === undefined || typeof ctx.slots.inject !== 'function') return () => {}
  let disposeRegistration = null

  const disposeValue = (value) => {
    try {
      if (typeof value === 'function') value()
      else value?.dispose?.()
    } catch {
      /* ignore */
    }
  }

  const sync = () => {
    const mode = G.readSettings().projectSidebar
    const show = mode !== 'right'
    if (show && disposeRegistration === null) {
      disposeRegistration = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: G.PANEL_KEY,
        order: 25,
        label: () => G.t('project.title'),
        locale: G.NS,
      }, G.ProjectSidebarIcon))
      return
    }
    if (!show && disposeRegistration !== null) {
      disposeValue(disposeRegistration)
      disposeRegistration = null
      /* 仅右侧栏时如果项目主面板正开着，切回原生会话，避免留下一个无法从左侧进入的面板。 */
      try {
        const layout = ctx.get('layout')
        if (layout?.panelInfo?.getSnapshot?.().activePanelId === G.PANEL_KEY) layout.selectPanel(null)
      } catch {
        /* ignore */
      }
    }
  }

  const onSettings = () => sync()
  window.addEventListener('dsh-project:settings', onSettings)
  sync()

  return () => {
    window.removeEventListener('dsh-project:settings', onSettings)
    if (disposeRegistration !== null) {
      disposeValue(disposeRegistration)
      disposeRegistration = null
    }
  }
}

/**
 * 注册右侧栏 tab，并在模式允许时自动打开。
 * 右侧栏服务不存在时安静跳过：项目主面板仍然可用。
 */
G.setupProjectRightbar = function setupProjectRightbar(ctx) {
  if (ctx === null || ctx === undefined || typeof ctx.inject !== 'function') return () => {}

  /* pane 内容槽与右侧栏服务无关，直接在插件 apply 时注册，避免依赖注入回调的生命周期。 */
  try {
    if (ctx.slots !== undefined && ctx.slots !== null && typeof ctx.slots.inject === 'function') {
      const paneKeys = [PROJECT_RIGHT_ID, `${PROJECT_RIGHT_ID}::${PROJECT_RIGHT_ID}`]
      for (const key of paneKeys) {
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key,
          locale: G.NS,
        }, G.ProjectRightPane))
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key,
        }, G.ProjectRightTitle))
      }
    }
  } catch (error) {
    console.warn('[dsh-project] right sidebar pane pre-registration failed', error)
  }

  let scope
  try {
    scope = ctx.inject(['sidebarRightTabs', 'sidebarRight'], (scoped) => {
      const log = (message, data) => {
        try {
          void G.api('diag.log', { kind: 'rightbar', message, data }).catch(() => {})
        } catch {
          /* ignore */
        }
      }
      const tabs = scoped.sidebarRightTabs
      const right = scoped.sidebarRight
      if (tabs === undefined || tabs === null || typeof tabs.register !== 'function') {
        log('service-missing', { tabs: tabs !== undefined, right: right !== undefined })
        return
      }

      try {
        tabs.register({
          id: PROJECT_RIGHT_ID,
          kind: PROJECT_RIGHT_KIND,
          title: () => G.t('project.title'),
          icon: (size) => h(G.ProjectSidebarIcon, { size }),
          guide: [{
            id: PROJECT_RIGHT_ID,
            order: 30,
            title: () => G.t('project.title'),
            description: () => G.t('project.rightbarGuide'),
            icon: (size) => h(G.ProjectSidebarIcon, { size }),
          }],
        })
        log('registered', { id: PROJECT_RIGHT_ID })
      } catch (error) {
        log('register-failed', { message: error instanceof Error ? error.message : String(error) })
        console.error('[dsh-project] right sidebar tab registration failed', error)
        return
      }

      const definition = typeof tabs.get === 'function' ? tabs.get(PROJECT_RIGHT_KIND) : undefined
      const paneKey = definition !== undefined && definition !== null && typeof definition.id === 'string'
        ? definition.id
        : PROJECT_RIGHT_ID
      log('pane-key', { paneKey, kind: definition?.kind ?? null })

      try {
        const paneKeys = [paneKey, PROJECT_RIGHT_ID, `${PROJECT_RIGHT_ID}::${PROJECT_RIGHT_ID}`]
          .filter((value, index, list) => list.indexOf(value) === index)
        for (const key of paneKeys) {
          ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
            name: 'sidebar.right.pane.tab',
            key,
            locale: G.NS,
          }, G.ProjectRightPane))
          ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
            name: 'sidebar.right.pane.tab.title',
            key,
          }, G.ProjectRightTitle))
        }
        log('pane-slots-registered', { keys: paneKeys })
      } catch (error) {
        log('pane-slot-failed', { message: error instanceof Error ? error.message : String(error) })
        console.error('[dsh-project] right sidebar pane registration failed', error)
      }

      /* 自动打开项目 tab 并展开右侧栏；用户手动关闭后不在本轮会话里反复抢焦点。 */
      const uiSession = scoped.get('uiSession')
      const layout = scoped.get('layout')
      const sessions = scoped.get('sessions')
      const current = uiSession !== null && uiSession !== undefined && uiSession.adapter !== undefined
        ? uiSession.adapter.current
        : undefined
      const suppressed = new Set()
      const revealed = new Set()
      const opening = new Set()
      const attempts = new Map()

      const currentSessionId = () => {
        const snapshot = current !== undefined && current !== null && typeof current.getSnapshot === 'function'
          ? current.getSnapshot()
          : undefined
        if (snapshot !== null && typeof snapshot === 'object' && typeof snapshot.key === 'string') return snapshot.key
        const list = sessions !== undefined && sessions !== null && sessions.list !== undefined && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : undefined
        const row = list !== undefined && list !== null && typeof list.byId === 'object'
          ? Object.values(list.byId).find((session) => (session.retainedBy?.mainView ?? 0) > 0)
          : undefined
        return row?.id
      }

      const tabsIn = (sessionId) => (right !== undefined && right !== null && typeof right.tabsIn === 'function' ? right.tabsIn(sessionId) : [])
      const openTabsSnapshot = () => {
        try {
          return right !== undefined && right !== null && right.openTabs !== undefined && typeof right.openTabs.getSnapshot === 'function'
            ? right.openTabs.getSnapshot()
            : []
        } catch {
          return []
        }
      }
      const projectTabOf = (sessionId) => {
        const row = openTabsSnapshot().find((tab) => (tab.sessionId === undefined || tab.sessionId === sessionId)
          && (tab.kind === PROJECT_RIGHT_KIND || tab.id === PROJECT_RIGHT_ID))
        if (row !== undefined) return { tabId: row.tabId ?? row.id }
        return tabsIn(sessionId).find((tab) => tab.kind === PROJECT_RIGHT_KIND || tab.id === PROJECT_RIGHT_ID)
      }
      const mountedSession = () => {
        try {
          return right !== undefined && right !== null && right.mounted !== undefined && typeof right.mounted.getSnapshot === 'function'
            ? right.mounted.getSnapshot()
            : undefined
        } catch {
          return undefined
        }
      }
      const revealProjectTab = (sessionId) => {
        const tab = projectTabOf(sessionId)
        if (tab === undefined) return false
        if (revealed.has(sessionId)) return true
        const mounted = mountedSession()
        if (mounted !== undefined && mounted !== sessionId) return false
        try {
          if (typeof right.focus === 'function') right.focus(tab.tabId ?? tab.id)
        } catch {
          /* ignore */
        }
        try {
          if (typeof right.isExpanded === 'function' && right.isExpanded() === false && typeof right.toggleExpanded === 'function') {
            right.toggleExpanded()
          }
        } catch {
          /* ignore */
        }
        revealed.add(sessionId)
        let expanded = null
        try {
          expanded = typeof right.isExpanded === 'function' ? right.isExpanded() : null
        } catch {
          /* ignore */
        }
        log('revealed', { sessionId, mounted: mounted ?? null, expanded })
        return true
      }

      const openIfNeeded = () => {
        const sessionId = currentSessionId()
        if (sessionId === undefined || suppressed.has(sessionId)) return
        if (projectTabOf(sessionId) !== undefined) {
          suppressed.delete(sessionId)
          revealProjectTab(sessionId)
          return
        }
        if (opening.has(sessionId)) return
        const attempt = attempts.get(sessionId) ?? 0
        if (attempt >= 10) return
        attempts.set(sessionId, attempt + 1)
        opening.add(sessionId)
        try {
          if (typeof right.openTab === 'function') right.openTab(PROJECT_RIGHT_KIND)
        } catch (error) {
          /* 右侧栏尚未挂载时静默重试 */
          log('open-failed', { sessionId, message: error instanceof Error ? error.message : String(error) })
        }
        window.setTimeout(() => {
          opening.delete(sessionId)
          if (suppressed.has(sessionId)) return
          if (revealProjectTab(sessionId) !== true) sync()
        }, 400)
      }

      if (right !== undefined && right !== null && typeof right.registerCloseHandler === 'function') {
        try {
          scoped.effect(() => right.registerCloseHandler(PROJECT_RIGHT_KIND, (sessionId) => {
            suppressed.add(sessionId)
          }), 'dsh-project: rightbar close handler')
        } catch (error) {
          console.warn('[dsh-project] rightbar close handler skipped', error)
        }
      }

      const sync = () => {
        openIfNeeded()
      }

      scoped.effect(() => {
        const disposers = []
        if (current !== undefined && current !== null && typeof current.subscribe === 'function') {
          disposers.push(current.subscribe(sync))
        }
        if (layout !== undefined && layout !== null && layout.panelInfo !== undefined && typeof layout.panelInfo.subscribe === 'function') {
          disposers.push(layout.panelInfo.subscribe(sync))
        }
        if (layout !== undefined && layout !== null && layout.layoutInfo !== undefined && typeof layout.layoutInfo.subscribe === 'function') {
          disposers.push(layout.layoutInfo.subscribe(sync))
        }
        if (sessions !== undefined && sessions !== null && sessions.list !== undefined && typeof sessions.list.subscribe === 'function') {
          disposers.push(sessions.list.subscribe(sync))
        }
        if (right !== undefined && right !== null && right.mounted !== undefined && typeof right.mounted.subscribe === 'function') {
          disposers.push(right.mounted.subscribe(sync))
        }
        if (right !== undefined && right !== null && right.openTabs !== undefined && typeof right.openTabs.subscribe === 'function') {
          disposers.push(right.openTabs.subscribe(sync))
        }
        const onSettings = () => {
          suppressed.clear()
          revealed.clear()
          sync()
        }
        window.addEventListener('dsh-project:settings', onSettings)
        sync()
        return () => {
          for (const dispose of disposers) {
            try {
              dispose()
            } catch {
              /* ignore */
            }
          }
          window.removeEventListener('dsh-project:settings', onSettings)
        }
      }, 'dsh-project: rightbar auto-open')
    })
  } catch (error) {
    console.warn('[dsh-project] right sidebar registration skipped', error)
    return () => {}
  }
  return () => {
    try {
      if (typeof scope === 'function') scope()
      else scope?.dispose?.()
    } catch {
      /* ignore */
    }
  }
}
