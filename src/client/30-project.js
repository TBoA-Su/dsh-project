/**
 * 30-project：项目面板（项目列表 / 项目详情 / 成员工作区与会话管理）。
 *
 * 会话默认交给 DSH 原生会话主面板；设置可切换为在项目面板内嵌官方
 * conversation.content。当前项目路径用模块级 `G.openProjectPath` 在本次运行内保留。
 */
'use strict'

/** 当前打开的项目（内存态）。 */
G.openProjectPath = ''
/** 右侧栏点击“内嵌打开”时预选的会话；项目面板挂载后消费一次。 */
G.openProjectSession = null

const projectSamePath = G.projectSamePath
const projectTime = G.projectTime

const PINNED_PROJECTS_KEY = 'pinnedProjects'
const RECENT_PROJECTS_KEY = 'recentProjects'
const MAX_RECENT_PROJECTS = 12

function readProjectPaths(key) {
  const value = G.storage.get(key, [])
  return Array.isArray(value) ? value.filter((path) => typeof path === 'string' && path !== '') : []
}

function storeProjectPaths(key, paths) {
  G.storage.set(key, paths)
}

function ProjectPanelBody(props) {
  G.useLocaleVersion()
  const settings = G.useSettings()
  const t = G.t
  const rightbar = props !== null && props !== undefined && props.rightbar === true
  const sessionOpen = rightbar ? 'navigate' : settings.sessionOpen === 'embed' ? 'embed' : 'navigate'
  const autoInstructions = settings.projectAutoContext === true
  const { loading, projects, hostWorkspaces, errors, refresh, externalUpdate, applyExternalUpdate } = G.useProjectsData()
  const { sessionsService, workspacesService, sessions, workspaces, findWorkspace, sessionsOf, archivedSessionsOf } = G.useProjectWorkspaceLookup(hostWorkspaces)

  const initialSession = typeof G.openProjectSession === 'string' ? G.openProjectSession : null

  const [openProjectPath, setOpenProjectPath] = useState(() => {
    let path = ''
    if (typeof G.openProjectPath === 'string' && G.openProjectPath !== '') {
      path = G.openProjectPath
    } else if (G.readSettings().rememberProject === true) {
      const saved = G.storage.get('openProjectPath', '')
      if (typeof saved === 'string') path = saved
    }
    if (path !== '') G.openProjectPath = path
    return path
  })
  const [selectedSessionId, setSelectedSessionId] = useState(initialSession)
  const [pendingSessionId, setPendingSessionId] = useState(initialSession)
  const [sessionBinding, setSessionBinding] = useState(null)
  const [pinnedProjects, setPinnedProjects] = useState(() => readProjectPaths(PINNED_PROJECTS_KEY))
  const [recentProjects, setRecentProjects] = useState(() => readProjectPaths(RECENT_PROJECTS_KEY))
  const [projectQuery, setProjectQuery] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  useEffect(() => {
    G.openProjectSession = null
  }, [])
  const [modal, setModal] = useState(null)
  const [draft, setDraft] = useState({ name: '', source: 'workspace', newPath: '', selectValue: '' })
  const [busy, setBusy] = useState(false)
  const [menuProjectPath, setMenuProjectPath] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteWorkspaces, setDeleteWorkspaces] = useState(false)
  const [archiveTarget, setArchiveTarget] = useState(null)
  const [renameTarget, setRenameTarget] = useState(null)
  const [contextView, setContextView] = useState(null)
  const [importDraft, setImportDraft] = useState({ text: '', error: '' })
  const [templateDraft, setTemplateDraft] = useState({ name: '', source: '', target: '' })
  const [renameDraft, setRenameDraft] = useState('')

  /* 记录一次面板挂载（诊断用途，不阻塞渲染）。 */
  useEffect(() => {
    try {
      void G.api('diag.log', { kind: 'project-panel', message: 'mounted' }).catch(() => {})
    } catch {
      /* ignore */
    }
  }, [])

  /* 项目列表的「更多」菜单：点空白或 Esc 关闭。 */
  useEffect(() => {
    if (menuProjectPath === null) return () => {}
    const close = () => setMenuProjectPath(null)
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuProjectPath])

  const rememberRecentProject = useCallback((path) => {
    if (typeof path !== 'string' || path === '') return
    setRecentProjects((current) => {
      const next = [path, ...current.filter((item) => !projectSamePath(item, path))].slice(0, MAX_RECENT_PROJECTS)
      storeProjectPaths(RECENT_PROJECTS_KEY, next)
      return next
    })
  }, [])

  const togglePinnedProject = useCallback((project) => {
    if (project === null || project === undefined || typeof project.mainPath !== 'string') return
    setPinnedProjects((current) => {
      const pinned = current.some((path) => projectSamePath(path, project.mainPath))
      const next = pinned
        ? current.filter((path) => !projectSamePath(path, project.mainPath))
        : [project.mainPath, ...current]
      storeProjectPaths(PINNED_PROJECTS_KEY, next)
      return next
    })
  }, [])

  const openProject = useCallback((path) => {
    if (typeof path !== 'string' || path === '') return
    G.openProjectPath = path
    if (G.readSettings().rememberProject === true) G.storage.set('openProjectPath', path)
    rememberRecentProject(path)
    setOpenProjectPath(path)
    setSelectedSessionId(null)
    setPendingSessionId(null)
    setSessionBinding(null)
  }, [rememberRecentProject])

  const backToProjects = useCallback(() => {
    G.openProjectPath = ''
    G.storage.remove('openProjectPath')
    setOpenProjectPath('')
    setSelectedSessionId(null)
    setPendingSessionId(null)
    setSessionBinding(null)
  }, [])

  /* 关闭「重新打开 DSH 时回到上次项目」后，清掉持久化的打开项目。 */
  useEffect(() => {
    if (settings.rememberProject !== true) G.storage.remove('openProjectPath')
  }, [settings.rememberProject])

  /* 项目列表刷新后，打开的项目不存在则回到列表。 */
  useEffect(() => {
    if (loading || openProjectPath === '') return
    if (!projects.some((project) => projectSamePath(project.mainPath, openProjectPath))) backToProjects()
  }, [loading, projects, openProjectPath, backToProjects])

  const selectedProject = openProjectPath === ''
    ? null
    : projects.find((project) => projectSamePath(project.mainPath, openProjectPath)) ?? null

  useEffect(() => {
    if (selectedProject !== null) rememberRecentProject(selectedProject.mainPath)
  }, [selectedProject?.mainPath, rememberRecentProject])

  const mainMember = selectedProject === null
    ? undefined
    : selectedProject.members.find((member) => projectSamePath(member.path, selectedProject.mainPath))
  const mainSessions = selectedProject === null || mainMember === undefined ? [] : sessionsOf(mainMember.path)
  const archivedGroups = selectedProject === null
    ? []
    : selectedProject.members
      .map((member) => ({ member, sessions: archivedSessionsOf(member.path) }))
      .filter((group) => group.sessions.length > 0)
  const archivedTotal = archivedGroups.reduce((total, group) => total + group.sessions.length, 0)

  /* 非内嵌模式不需要保留 selectedSession/reference。 */
  useEffect(() => {
    if (sessionOpen === 'embed') return
    setSelectedSessionId(null)
    setPendingSessionId(null)
    setSessionBinding(null)
  }, [sessionOpen])

  /* 内嵌模式：选中会话失效时回落到主工作区第一个会话。 */
  useEffect(() => {
    if (sessionOpen !== 'embed' || selectedProject === null) return
    const byId = sessions !== undefined && sessions !== null && typeof sessions.byId === 'object' ? sessions.byId : {}
    const archived = Array.isArray(workspaces?.archivedSessionIds) ? workspaces.archivedSessionIds : []
    if (selectedSessionId !== null && archived.includes(selectedSessionId)) {
      setSelectedSessionId(null)
      return
    }
    if (selectedSessionId !== null && byId[selectedSessionId] !== undefined) {
      if (pendingSessionId === selectedSessionId) setPendingSessionId(null)
      return
    }
    if (pendingSessionId !== null && pendingSessionId === selectedSessionId) return
    setSelectedSessionId(mainSessions.length > 0 ? mainSessions[0].id : null)
  }, [sessionOpen, selectedProject, selectedSessionId, pendingSessionId, mainSessions, sessions, workspaces])

  /* 内嵌模式：retain 出 reference，显式绑定给项目对话子槽。 */
  useEffect(() => {
    if (sessionOpen !== 'embed' || selectedSessionId === null || sessionsService === undefined || sessionsService === null || typeof sessionsService.retain !== 'function') {
      setSessionBinding(null)
      return () => {}
    }
    let reference
    try {
      reference = sessionsService.retain(selectedSessionId, { source: 'dsh-project' })
    } catch {
      setSessionBinding(null)
      return () => {}
    }
    if (reference !== null && reference !== undefined && reference.ready !== undefined && typeof reference.ready.catch === 'function') {
      reference.ready.catch(() => {})
    }
    setSessionBinding({ sessionId: selectedSessionId, reference })
    return () => {
      setSessionBinding((current) => (current !== null && current.reference === reference ? null : current))
      try {
        reference.release()
      } catch {
        /* 已释放 */
      }
    }
  }, [sessionOpen, selectedSessionId, sessionsService])

  const activeReference = sessionBinding !== null && sessionBinding.sessionId === selectedSessionId
    ? sessionBinding.reference
    : null

  /* 右侧栏在“直接打开会话”模式下把会话交给已挂载的项目面板。 */
  useEffect(() => {
    const onOpenSession = (event) => {
      const detail = event !== null && typeof event === 'object' ? event.detail : undefined
      if (detail === null || typeof detail !== 'object' || typeof detail.sessionId !== 'string') return
      if (typeof detail.projectPath === 'string' && detail.projectPath !== '') {
        G.openProjectPath = detail.projectPath
        setOpenProjectPath(detail.projectPath)
      }
      G.openProjectSession = null
      setPendingSessionId(detail.sessionId)
      setSelectedSessionId(detail.sessionId)
    }
    window.addEventListener('dsh-project:open-session', onOpenSession)
    return () => window.removeEventListener('dsh-project:open-session', onOpenSession)
  }, [])

  const openSession = useCallback((sessionId) => {
    if (sessionOpen === 'embed') {
      setPendingSessionId(sessionId)
      setSelectedSessionId(sessionId)
      return
    }
    if (G.openNativeSession(sessionId) !== true) G.toast(t('project.sessionUnavailable'))
  }, [sessionOpen, t])

  const createSession = useCallback(async (path) => {
    const workspace = findWorkspace(path)
    if (workspace === undefined) {
      G.toast(t('project.workspaceMissing'))
      return
    }
    if (sessionsService === undefined || sessionsService === null || typeof sessionsService.create !== 'function') {
      G.toast(t('project.sessionUnavailable'))
      return
    }
    try {
      const sessionId = await sessionsService.create({ workspaceId: workspace.workspaceId })
      openSession(sessionId)
    } catch (error) {
      G.toast(G.errorMessage(error))
    }
  }, [findWorkspace, openSession, sessionsService, t])

  const runBusy = useCallback(async (operation) => {
    if (busy) return
    setBusy(true)
    try {
      await operation()
    } catch (error) {
      G.toast(G.errorMessage(error))
      if (error !== null && typeof error === 'object' && error.code === 'project-conflict') await refresh()
    } finally {
      setBusy(false)
    }
  }, [busy, refresh])

  const chooseDirectory = useCallback(async () => {
    try {
      const uiWorkspace = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('uiWorkspace')
      if (uiWorkspace === undefined || uiWorkspace === null || typeof uiWorkspace.pickDirectory !== 'function') {
        G.toast(t('project.pickerUnavailable'))
        return
      }
      const picked = await uiWorkspace.pickDirectory()
      if (typeof picked === 'string' && picked.trim() !== '') {
        setDraft((current) => ({ ...current, source: 'directory', newPath: picked }))
      }
    } catch (error) {
      G.toast(G.errorMessage(error))
    }
  }, [t])

  const openCreate = useCallback(() => {
    const options = hostWorkspaces.map((workspace) => ({ value: workspace.path, label: workspace.title, icon: 'workspace' }))
    setDraft({
      name: '',
      source: options.length > 0 ? 'workspace' : 'directory',
      newPath: '',
      selectValue: options[0]?.value ?? '',
    })
    setModal({ type: 'create', options })
  }, [hostWorkspaces])

  const openAdd = useCallback(() => {
    if (selectedProject === null) return
    const memberPaths = selectedProject.members.map((member) => member.path)
    const options = hostWorkspaces
      .filter((workspace) => !memberPaths.some((path) => projectSamePath(path, workspace.path)))
      .map((workspace) => ({ value: workspace.path, label: workspace.title, icon: 'workspace' }))
    setDraft({
      name: '',
      source: options.length > 0 ? 'workspace' : 'directory',
      newPath: '',
      selectValue: options[0]?.value ?? '',
    })
    setModal({ type: 'add', options })
  }, [selectedProject, hostWorkspaces])

  const openRename = useCallback(() => {
    if (selectedProject === null) return
    setDraft({ name: selectedProject.name, source: 'workspace', newPath: '', selectValue: '' })
    setModal({ type: 'rename' })
  }, [selectedProject])

  const submitModal = useCallback(async () => {
    if (modal === null) return
    if (modal.type === 'create') {
      let path = draft.source === 'directory' ? draft.newPath.trim() : draft.selectValue
      if (path === '') {
        G.toast(t(draft.source === 'directory' ? 'project.directoryRequired' : 'project.selectWorkspaceRequired'))
        return
      }
      await runBusy(async () => {
        if (draft.source === 'directory') {
          const ensured = await G.api('workspace.ensure', { path })
          path = ensured.path
        }
        const project = await G.api('project.create', { mainPath: path, name: draft.name, autoInstructions })
        setModal(null)
        await refresh()
        G.notifyProjectDataChanged()
        openProject(project?.mainPath ?? path)
      })
      return
    }
    if (selectedProject === null) {
      setModal(null)
      return
    }
    if (modal.type === 'rename') {
      await runBusy(async () => {
        await G.api('project.save', {
          mainPath: selectedProject.mainPath,
          revision: selectedProject.revision,
          name: draft.name,
          members: selectedProject.members.map((member) => member.path),
          autoInstructions,
        })
        setModal(null)
        await refresh()
        G.notifyProjectDataChanged()
      })
      return
    }
    if (modal.type === 'add') {
      await runBusy(async () => {
        let path = draft.source === 'directory' ? draft.newPath.trim() : draft.selectValue
        if (path === '') {
          G.toast(t(draft.source === 'directory' ? 'project.directoryRequired' : 'project.selectWorkspaceRequired'))
          return
        }
        if (draft.source === 'directory') {
          const ensured = await G.api('workspace.ensure', { path })
          path = ensured.path
        }
        const members = selectedProject.members.map((member) => member.path)
        if (!members.some((value) => projectSamePath(value, path))) members.push(path)
        await G.api('project.save', { mainPath: selectedProject.mainPath, revision: selectedProject.revision, name: selectedProject.name, members, autoInstructions })
        setModal(null)
        await refresh()
        G.notifyProjectDataChanged()
      })
    }
  }, [modal, draft, selectedProject, refresh, runBusy, t, openProject])

  const removeMember = useCallback(async (path) => {
    if (selectedProject === null) return
    if (projectSamePath(path, selectedProject.mainPath)) {
      G.toast(t('project.cannotRemoveMain'))
      return
    }
    await runBusy(async () => {
      const members = selectedProject.members.map((member) => member.path).filter((member) => !projectSamePath(member, path))
      await G.api('project.save', { mainPath: selectedProject.mainPath, revision: selectedProject.revision, name: selectedProject.name, members, autoInstructions })
      await refresh()
      G.notifyProjectDataChanged()
    })
  }, [selectedProject, refresh, runBusy, t])

  const setMain = useCallback(async (path) => {
    if (selectedProject === null || projectSamePath(path, selectedProject.mainPath)) return
    await runBusy(async () => {
      const project = await G.api('project.move', { mainPath: selectedProject.mainPath, revision: selectedProject.revision, newMainPath: path, autoInstructions })
      openProject(project !== null && project !== undefined && typeof project.mainPath === 'string' ? project.mainPath : path)
      await refresh()
      G.notifyProjectDataChanged()
    })
  }, [selectedProject, refresh, runBusy, openProject])

  const requestDelete = useCallback((project) => {
    if (project === null || project === undefined) return
    setMenuProjectPath(null)
    setDeleteTarget(project)
    setDeleteWorkspaces(false)
    setModal({ type: 'delete' })
  }, [])

  const confirmDelete = useCallback(async () => {
    if (deleteTarget === null) return
    await runBusy(async () => {
      await G.api('project.delete', { mainPath: deleteTarget.mainPath, revision: deleteTarget.revision })

      /* 勾选后只调用 DSH 的工作区删除；会话/目录怎么处理完全跟随 DSH，本插件不直接删除。 */
      if (deleteWorkspaces === true) {
        if (workspacesService === undefined || workspacesService === null || typeof workspacesService.delete !== 'function') {
          G.toast(t('project.workspaceDeleteUnavailable'))
        } else {
          const ids = []
          for (const member of deleteTarget.members) {
            const workspaceId = member.workspaceId ?? findWorkspace(member.path)?.workspaceId
            if (workspaceId !== undefined && workspaceId !== null && !ids.includes(workspaceId)) ids.push(workspaceId)
          }
          let firstError = null
          for (const workspaceId of ids) {
            try {
              await workspacesService.delete(workspaceId)
            } catch (error) {
              if (firstError === null) firstError = error
            }
          }
          if (firstError !== null) G.toast(G.errorMessage(firstError))
        }
      }

      setModal(null)
      setDeleteWorkspaces(false)
      if (projectSamePath(openProjectPath, deleteTarget.mainPath)) backToProjects()
      setDeleteTarget(null)
      await refresh()
      G.notifyProjectDataChanged()
    })
  }, [deleteTarget, deleteWorkspaces, workspacesService, findWorkspace, openProjectPath, backToProjects, refresh, runBusy, t])

  const archiveSessionApi = useCallback(() => {
    const uiWorkspace = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('uiWorkspace')
    if (uiWorkspace !== undefined && uiWorkspace !== null && typeof uiWorkspace.archiveSession === 'function') {
      return (sessionId, options) => uiWorkspace.archiveSession(sessionId, options)
    }
    const workspaces = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('workspaces')
    if (workspaces !== undefined && workspaces !== null && typeof workspaces.archiveSession === 'function') {
      return (sessionId, options) => workspaces.archiveSession(sessionId, options)
    }
    return null
  }, [])

  const archiveSession = useCallback(async (session, options = {}) => {
    const api = archiveSessionApi()
    if (api === null) {
      G.toast(t('project.archiveUnavailable'))
      return
    }
    if (session.running === true && options.stopActivity !== true) {
      setArchiveTarget(session)
      setModal({ type: 'archive' })
      return
    }
    await runBusy(async () => {
      try {
        await api(session.id, options)
      } catch (error) {
        const rpcCode = error !== null && typeof error === 'object' && error.rpcError !== undefined && error.rpcError !== null
          ? error.rpcError.code
          : undefined
        if (options.stopActivity !== true && (rpcCode === 'workspace/session-active' || (error instanceof Error && error.name === 'WorkspaceArchiveError'))) {
          setArchiveTarget(session)
          setModal({ type: 'archive' })
          return
        }
        G.toast(G.errorMessage(error))
        return
      }
      if (sessionOpen === 'embed' && selectedSessionId === session.id) setSelectedSessionId(null)
      setArchiveTarget(null)
      await refresh()
      G.toast(t('project.archived'))
    })
  }, [archiveSessionApi, runBusy, refresh, sessionOpen, selectedSessionId, t])

  const confirmArchive = useCallback(async () => {
    if (archiveTarget === null) return
    const target = archiveTarget
    setModal(null)
    await archiveSession(target, { stopActivity: true })
  }, [archiveTarget, archiveSession])

  const unarchiveSessionApi = useCallback(() => {
    const uiWorkspace = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('uiWorkspace')
    if (uiWorkspace !== undefined && uiWorkspace !== null && typeof uiWorkspace.unarchiveSession === 'function') {
      return (sessionId) => uiWorkspace.unarchiveSession(sessionId)
    }
    const workspaces = G.ctx === null || G.ctx === undefined ? undefined : G.ctx.get('workspaces')
    if (workspaces !== undefined && workspaces !== null && typeof workspaces.unarchiveSession === 'function') {
      return (sessionId) => workspaces.unarchiveSession(sessionId)
    }
    return null
  }, [])

  const restoreSession = useCallback(async (session) => {
    if (session === null || session === undefined) return
    const api = unarchiveSessionApi()
    if (api === null) {
      G.toast(t('project.unarchiveUnavailable'))
      return
    }
    await runBusy(async () => {
      await api(session.id)
      await refresh()
      G.toast(t('project.sessionRestored'))
    })
  }, [unarchiveSessionApi, runBusy, refresh, t])

  const openTemplate = useCallback(() => {
    const first = projects[0]
    const target = hostWorkspaces[0]
    setTemplateDraft({
      name: first === undefined ? '' : `${first.name} 副本`,
      source: first === undefined ? '' : first.mainPath,
      target: target === undefined ? '' : target.path,
    })
    setModal({ type: 'template' })
  }, [projects, hostWorkspaces])

  const submitTemplate = useCallback(async () => {
    if (templateDraft.source === '' || templateDraft.target === '') {
      G.toast(t('project.templateRequired'))
      return
    }
    await runBusy(async () => {
      const project = await G.api('project.fromTemplate', {
        sourcePath: templateDraft.source,
        mainPath: templateDraft.target,
        name: templateDraft.name,
        autoInstructions,
      })
      setModal(null)
      await refresh()
      G.notifyProjectDataChanged()
      openProject(project?.mainPath ?? templateDraft.target)
      G.toast(t('project.templateCreated'))
    })
  }, [templateDraft, runBusy, t, autoInstructions, refresh, openProject])

  const exportProjectFile = useCallback(async () => {
    if (selectedProject === null) return
    await runBusy(async () => {
      const payload = await G.api('project.export', { mainPath: selectedProject.mainPath })
      const json = JSON.stringify(payload, null, 2)
      try {
        const blob = new Blob([json], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${selectedProject.name || 'project'}.dsh-project.json`
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
        G.toast(t('project.exported'))
      } catch {
        G.toast(t('project.exportFailed'))
      }
    })
  }, [selectedProject, runBusy, t])

  const openImport = useCallback(() => {
    setImportDraft({ text: '', error: '' })
    setModal({ type: 'import' })
  }, [])

  /* DSH 没有文件选择 API，用浏览器原生 file input 读本地 JSON。 */
  const chooseImportFile = useCallback(() => {
    try {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json,application/json'
      input.style.display = 'none'
      input.addEventListener('change', () => {
        const file = input.files !== null && input.files.length > 0 ? input.files[0] : null
        input.remove()
        if (file === null) return
        const reader = new FileReader()
        reader.onload = () => {
          const text = typeof reader.result === 'string' ? reader.result : ''
          if (text.trim() === '') {
            setImportDraft({ text: '', error: t('project.importEmptyFile') })
            return
          }
          setImportDraft({ text, error: '' })
        }
        reader.onerror = () => {
          setImportDraft({ text: '', error: t('project.importReadFailed') })
        }
        reader.readAsText(file)
      })
      document.body.appendChild(input)
      input.click()
    } catch {
      G.toast(t('project.chooseFileUnavailable'))
    }
  }, [t])

  const submitImport = useCallback(async () => {
    await runBusy(async () => {
      let payload
      try {
        payload = JSON.parse(importDraft.text)
      } catch {
        setImportDraft((current) => ({ ...current, error: t('project.importInvalidJson') }))
        return
      }
      /* 优先使用文件里记录的主工作区；只有它在本机不存在时才让用户另选。 */
      const declaredMain = typeof payload?.project?.mainWorkspacePath === 'string' ? payload.project.mainWorkspacePath : ''
      const declaredExists = hostWorkspaces.some((workspace) => projectSamePath(workspace.path, declaredMain))
      const mainPath = declaredExists
        ? declaredMain
        : (hostWorkspaces.length > 0 ? hostWorkspaces[0].path : '')
      let project
      try {
        project = await G.api('project.import', {
          payload,
          mainPath,
          overwrite: false,
          autoInstructions,
        })
      } catch (error) {
        if (error !== null && typeof error === 'object' && error.code === 'project-exists') {
          setImportDraft((current) => ({ ...current, error: t('project.importConflict') }))
          return
        }
        throw error
      }
      setModal(null)
      await refresh()
      G.notifyProjectDataChanged()
      openProject(project?.mainPath ?? mainPath)
      G.toast(t('project.imported'))
    })
  }, [importDraft, hostWorkspaces, runBusy, t, autoInstructions, refresh, openProject])

  const openProjectContext = useCallback(async () => {
    if (selectedProject === null) return
    await runBusy(async () => {
      const context = await G.api('project.context', { mainPath: selectedProject.mainPath })
      setContextView({
        markdown: typeof context?.markdown === 'string' ? context.markdown : '',
        contextPath: typeof context?.contextPath === 'string' ? context.contextPath : '',
        instructionsPath: typeof context?.instructionsPath === 'string' ? context.instructionsPath : '',
      })
      setModal({ type: 'projectContext' })
    })
  }, [selectedProject, runBusy])

  const openRenameSession = useCallback((session) => {
    if (session === null || session === undefined) return
    setRenameTarget(session)
    setRenameDraft(session.displayTitle ?? '')
    setModal({ type: 'renameSession' })
  }, [])

  const confirmRenameSession = useCallback(async () => {
    const target = renameTarget
    const title = renameDraft.trim()
    if (target === null || title === '') return
    await runBusy(async () => {
      if (sessionsService === undefined || sessionsService === null || typeof sessionsService.using !== 'function') {
        throw new Error(t('project.sessionUnavailable'))
      }
      const result = await sessionsService.using(
        target.id,
        { source: 'dsh-project' },
        (reference) => reference.binding.session.rename(title),
      )
      if (result === null || typeof result !== 'object' || result.ok !== true) {
        throw new Error(result?.error?.message ?? t('project.renameSessionFailed'))
      }
      setModal(null)
      setRenameTarget(null)
      await refresh()
      G.toast(t('project.sessionRenamed'))
    })
  }, [renameTarget, renameDraft, runBusy, sessionsService, t, refresh])

  const sessionRow = (session) => {
    const active = sessionOpen === 'embed' && session.id === selectedSessionId
    return h('div', { key: session.id, className: G.classNames('dside-project-session-row', active && 'is-active') },
      h('button', {
        type: 'button',
        className: 'dside-project-session',
        title: session.displayTitle ?? session.id,
        onClick: () => openSession(session.id),
      },
      h(G.Icon, { name: 'ai', size: 13, className: 'dside-project-session-icon' }),
      h('span', { className: 'dside-project-session-name' }, session.displayTitle ?? t('project.sessionUntitled')),
      session.running === true ? h(G.Spinner, { size: 10 }) : null,
      h('span', { className: 'dside-project-session-time' }, projectTime(session.updatedAt))),
      h('div', { className: 'dside-project-session-actions' },
        h(G.IconBtn, {
          icon: 'edit',
          size: 14,
          title: t('project.renameSession'),
          className: 'dside-project-session-action',
          onClick: (event) => {
            event.stopPropagation()
            openRenameSession(session)
          },
        }),
        h(G.IconBtn, {
          icon: 'archive',
          size: 14,
          title: t('project.archiveSession'),
          className: 'dside-project-session-action',
          onClick: (event) => {
            event.stopPropagation()
            void archiveSession(session)
          },
        })))
  }

  const workspaceBlock = (member, isMain) => {
    const rows = sessionsOf(member.path)
    const workspace = findWorkspace(member.path)
    return h('section', { key: member.path, className: G.classNames('dside-project-workspace', isMain && 'is-main') },
      h('div', { className: 'dside-project-ws-head' },
        h(G.Icon, { name: isMain ? 'workspace' : 'folder', size: 14, className: 'dside-project-ws-icon' }),
        h('div', { className: 'dside-project-ws-text' },
          h('div', { className: 'dside-project-ws-title' },
            h('span', { className: 'dside-project-ws-name' }, member.title),
            isMain ? h('span', { className: 'dside-project-badge' }, t('project.main')) : null),
          h('div', { className: 'dside-project-ws-path', title: member.path }, member.path)),
        h('div', { className: 'dside-project-ws-actions' },
          h(G.IconBtn, {
            icon: 'plus',
            title: t('project.newSession'),
            disabled: workspace === undefined,
            onClick: () => void createSession(member.path),
          }),
          isMain ? null : h(G.IconBtn, {
            icon: 'workspace',
            title: t('project.setMain'),
            onClick: () => void setMain(member.path),
          }),
          isMain ? null : h(G.IconBtn, {
            icon: 'close',
            title: t('project.removeWorkspace'),
            onClick: () => void removeMember(member.path),
          }))),
      member.registered === false
        ? h('div', { className: 'dside-project-warning' }, t('project.unregistered'))
        : null,
      rows.length === 0
        ? h('div', { className: 'dside-project-empty' }, t('project.noSessions'))
        : h('div', { className: 'dside-project-sessions' }, rows.map(sessionRow)))
  }

  const errorsBlock = errors.length === 0
    ? null
    : h('div', { className: 'dside-project-errors' },
      h('div', { className: 'dside-project-errors-title' }, t('project.errors')),
      errors.map((error) => h('div', { key: error.mainPath, className: 'dside-project-warning', title: error.message }, error.mainPath)))

  const orderedProjects = useMemo(() => {
    const originalOrder = new Map(projects.map((project, index) => [project.mainPath, index]))
    const isPinned = (project) => pinnedProjects.some((path) => projectSamePath(path, project.mainPath))
    const recentRank = (project) => {
      const index = recentProjects.findIndex((path) => projectSamePath(path, project.mainPath))
      return index < 0 ? Number.MAX_SAFE_INTEGER : index
    }
    return [...projects].sort((a, b) => {
      const pinDelta = Number(isPinned(b)) - Number(isPinned(a))
      if (pinDelta !== 0) return pinDelta
      const recentDelta = recentRank(a) - recentRank(b)
      if (recentDelta !== 0) return recentDelta
      return (originalOrder.get(a.mainPath) ?? 0) - (originalOrder.get(b.mainPath) ?? 0)
    })
  }, [projects, pinnedProjects, recentProjects])

  const visibleProjects = useMemo(() => {
    const query = projectQuery.trim().toLocaleLowerCase()
    return orderedProjects.filter((project) => {
      if (projectFilter === 'pinned' && !pinnedProjects.some((path) => projectSamePath(path, project.mainPath))) return false
      if (query === '') return true
      const haystack = [
        project.name,
        project.mainPath,
        ...project.members.flatMap((member) => [member.title, member.path]),
      ].join('\n').toLocaleLowerCase()
      return haystack.includes(query)
    })
  }, [orderedProjects, projectFilter, projectQuery, pinnedProjects])

  const invalidProjectCount = projects.filter((project) => project.members.some((member) => member.registered === false)).length
  const emptyProjectCount = projects.filter((project) => project.members.length <= 1).length

  const projectToolbar = h('div', { className: 'dside-project-toolbar' },
    h(G.TextInput, {
      value: projectQuery,
      placeholder: t('project.searchPlaceholder'),
      className: 'dside-project-search',
      onChange: setProjectQuery,
    }),
    h('div', { className: 'dside-project-filters', role: 'group', 'aria-label': t('project.filterLabel') },
      h('button', {
        type: 'button',
        className: G.classNames('dside-project-filter', projectFilter === 'all' && 'is-active'),
        onClick: () => setProjectFilter('all'),
      }, t('project.filterAll')),
      h('button', {
        type: 'button',
        className: G.classNames('dside-project-filter', projectFilter === 'pinned' && 'is-active'),
        onClick: () => setProjectFilter('pinned'),
      }, t('project.filterPinned'))))

  const projectIssues = invalidProjectCount === 0 && emptyProjectCount === 0
    ? null
    : h('div', { className: 'dside-project-issues' },
      invalidProjectCount > 0
        ? h('span', { className: 'dside-project-issue' },
          h(G.Icon, { name: 'warning', size: 13 }),
          h('span', null, t('project.issuesInvalid', { n: invalidProjectCount })))
        : null,
      emptyProjectCount > 0
        ? h('span', { className: 'dside-project-issue' },
          h(G.Icon, { name: 'folder', size: 13 }),
          h('span', null, t('project.issuesEmpty', { n: emptyProjectCount })))
        : null)

  const syncBanner = externalUpdate
    ? h('div', { className: 'dside-project-sync-banner' },
      h(G.Icon, { name: 'refresh', size: 14 }),
      h('span', { className: 'dside-project-sync-text' }, t('project.externalUpdateHint')),
      h(G.Btn, {
        variant: 'outline',
        size: 'sm',
        icon: 'refresh',
        onClick: () => void applyExternalUpdate(),
      }, t('project.reload')))
    : null

  const picker = h('div', { className: 'dside-project-picker' },
    projects.length === 0
      ? h(G.Empty, {
        icon: 'workspace',
        title: t('project.empty'),
        description: t('project.emptyHint'),
        action: h(G.Btn, { variant: 'primary', icon: 'plus', title: t('project.create'), onClick: openCreate }, t('project.create')),
      })
      : h('div', { className: 'dside-project-picker-list' },
        projectToolbar,
        projectIssues,
        visibleProjects.length === 0
          ? h(G.Empty, {
            icon: 'search',
            title: t('project.noMatches'),
            description: t('project.noMatchesHint'),
          })
          : visibleProjects.map((project) => h('div', {
          key: project.mainPath,
          className: G.classNames('dside-project-picker-row', menuProjectPath === project.mainPath && 'is-menu-open'),
        },
        h('button', {
          type: 'button',
          className: 'dside-project-picker-main',
          title: project.mainPath,
          onClick: () => openProject(project.mainPath),
        },
        h('span', { className: 'dside-project-picker-icon' }, h(G.Icon, { name: 'workspace', size: 17 })),
        h('span', { className: 'dside-project-picker-text' },
          h('span', { className: 'dside-project-picker-name' }, project.name),
          h('span', { className: 'dside-project-picker-meta' }, project.mainPath)),
        project.members.some((member) => member.registered === false)
          ? h('span', { className: 'dside-project-picker-warning', title: t('project.invalidBadge') }, h(G.Icon, { name: 'warning', size: 13 }))
          : null,
        h('span', { className: 'dside-project-picker-count' }, t('project.memberCount', { n: project.members.length })),
        h(G.Icon, { name: 'chevron-right', size: 14, className: 'dside-project-picker-chevron' })),
        (() => {
          const pinned = pinnedProjects.some((path) => projectSamePath(path, project.mainPath))
          return h(G.IconBtn, {
            icon: 'star',
            title: t(pinned ? 'project.unpin' : 'project.pin'),
            pressed: pinned,
            className: G.classNames('dside-project-picker-pin', pinned && 'is-pinned'),
            onClick: (event) => {
              event.stopPropagation()
              togglePinnedProject(project)
            },
          })
        })(),
        h('div', { className: 'dside-project-picker-menu-wrap', onMouseDown: (event) => event.stopPropagation() },
          h(G.IconBtn, {
            icon: 'more',
            title: t('project.more'),
            className: 'dside-project-picker-more',
            onClick: () => setMenuProjectPath((current) => (current === project.mainPath ? null : project.mainPath)),
          }),
          menuProjectPath === project.mainPath
            ? h('div', { className: 'dside-project-menu', role: 'menu' },
              h('button', {
                type: 'button',
                role: 'menuitem',
                className: 'dside-project-menu-item',
                onClick: () => {
                  setMenuProjectPath(null)
                  openProject(project.mainPath)
                  void exportProjectFile()
                },
              },
              h(G.Icon, { name: 'export', size: 14 }),
              h('span', null, t('project.export'))),
              h('button', {
                type: 'button',
                role: 'menuitem',
                className: 'dside-project-menu-item is-danger',
                onClick: () => requestDelete(project),
              },
              h(G.Icon, { name: 'trash', size: 14 }),
              h('span', null, t('project.delete'))))
            : null))),
        errorsBlock))

  const conversation = sessionOpen !== 'embed' || selectedProject === null
    ? null    : selectedSessionId === null
      ? h(G.Empty, {
        icon: 'ai',
        title: t('project.noSessionTitle'),
        description: t('project.noSessionHint'),
        action: mainMember === undefined
          ? null
          : h(G.Btn, { variant: 'primary', icon: 'plus', title: t('project.newMainSession'), onClick: () => void createSession(mainMember.path) }, t('project.newMainSession')),
      })
      : activeReference === null
        ? h('div', { className: 'dside-project-conv-loading' }, h(G.Spinner, { size: 16 }), h('span', null, t('project.preparing')))
        : (typeof props.SessionProvider === 'function'
            ? h(props.SessionProvider, { session: activeReference },
              typeof props.renderSlot === 'function' ? props.renderSlot('dsh-project.conversation', {}) : null)
            : (typeof props.renderSlot === 'function' ? props.renderSlot('dsh-project.conversation', {}) : null))

  const detail = selectedProject === null
    ? null
    : sessionOpen === 'embed'
      ? h('div', { className: 'dside-project-body' },
        h('div', { className: 'dside-project-side' },
          mainMember === undefined ? null : workspaceBlock(mainMember, true),
          selectedProject.members
            .filter((member) => !projectSamePath(member.path, selectedProject.mainPath))
            .map((member) => workspaceBlock(member, false)),
          errorsBlock),
        h('div', { className: 'dside-project-main' }, conversation))
      : h('div', { className: 'dside-project-body is-single' },
        h('div', { className: 'dside-project-side' },
          h('div', { className: 'dside-project-native-hint' },
            h(G.Icon, { name: 'ai', size: 15 }),
            h('span', null, t('project.nativeHint'))),
          mainMember === undefined ? null : workspaceBlock(mainMember, true),
          selectedProject.members
            .filter((member) => !projectSamePath(member.path, selectedProject.mainPath))
            .map((member) => workspaceBlock(member, false)),
          errorsBlock))

  const header = selectedProject === null
    ? h('div', { className: 'dside-project-header' },
      h('div', { className: 'dside-project-head-text' },
        h('div', { className: 'dside-project-title' },
          h(G.Icon, { name: 'workspace', size: 16 }),
          h('span', null, t('project.title')))),
      h('div', { className: 'dside-project-header-actions' },
        h(G.Btn, { variant: 'primary', size: 'sm', icon: 'plus', title: t('project.new'), onClick: openCreate }, t('project.new')),
        h(G.IconBtn, { icon: 'import', title: t('project.import'), onClick: openImport }),
        h(G.IconBtn, { icon: 'template', title: t('project.fromTemplate'), onClick: openTemplate, disabled: projects.length === 0 }),
        h(G.IconBtn, { icon: 'refresh', title: t('project.refresh'), onClick: () => void refresh() })))
    : h('div', { className: 'dside-project-header' },
      h(G.IconBtn, { icon: 'chevron-left', title: t('project.back'), onClick: backToProjects, className: 'dside-project-back' }),
      h('div', { className: 'dside-project-head-text' },
        h('div', { className: 'dside-project-title' },
          h(G.Icon, { name: 'workspace', size: 15 }),
          h('span', null, selectedProject.name)),
        h('div', { className: 'dside-project-subtitle', title: selectedProject.mainPath }, selectedProject.mainPath)),
      h('div', { className: 'dside-project-header-actions' },
        h(G.Btn, { variant: 'primary', size: 'sm', icon: 'plus', title: t('project.newMainSession'), onClick: () => void createSession(selectedProject.mainPath) }, t('project.newMainSession')),
        h(G.Btn, { variant: 'outline', size: 'sm', icon: 'add-workspace', title: t('project.addWorkspace'), onClick: openAdd, disabled: busy }, t('project.addWorkspace')),
        h(G.IconBtn, {
          icon: 'archive',
          title: t('project.archivedSessions'),
          onClick: () => setModal({ type: 'archivedSessions' }),
        }),
        sessionOpen === 'embed' && selectedSessionId !== null
          ? h(G.IconBtn, {
            icon: 'external',
            title: t('project.openInChat'),
            onClick: () => {
              if (G.openNativeSession(selectedSessionId) !== true) G.toast(t('project.sessionUnavailable'))
            },
          })
          : null,
        h(G.IconBtn, { icon: 'context', title: t('project.viewContext'), onClick: () => void openProjectContext(), disabled: busy }),
        h(G.IconBtn, { icon: 'export', title: t('project.export'), onClick: () => void exportProjectFile(), disabled: busy }),
        h(G.IconBtn, { icon: 'edit', title: t('project.rename'), onClick: openRename, disabled: busy }),
        h(G.IconBtn, { icon: 'refresh', title: t('project.refresh'), onClick: () => void refresh() })))

  const sourceSwitch = (options) => {
    if (!Array.isArray(options) || options.length === 0) return null
    const button = (value, labelKey) => h('button', {
      type: 'button',
      className: G.classNames('dside-project-source-btn', draft.source === value && 'is-active'),
      onClick: () => setDraft((current) => ({ ...current, source: value })),
    }, t(labelKey))
    return h('div', { className: 'dside-project-source' },
      button('workspace', 'project.fromWorkspace'),
      button('directory', 'project.fromDirectory'))
  }

  const workspaceField = (labelKey, options) => h(G.Field, {
    label: t(labelKey),
    hint: options.length === 0 ? t('project.noWorkspaceOptions') : undefined,
  },
  h(G.Select, {
    value: draft.selectValue,
    options,
    onChange: (value) => setDraft((current) => ({ ...current, selectValue: value })),
  }))

  const directoryField = (labelKey, placeholder, hintKey) => h(G.Field, {
    label: t(labelKey),
    hint: hintKey === undefined ? undefined : t(hintKey),
  },
  h('div', { className: 'dside-project-path-row' },
    h(G.TextInput, {
      value: draft.newPath,
      placeholder,
      onChange: (value) => setDraft((current) => ({ ...current, newPath: value })),
    }),
    h(G.Btn, {
      variant: 'outline',
      size: 'sm',
      icon: 'folder',
      title: t('project.chooseDirectory'),
      onClick: () => void chooseDirectory(),
    }, t('project.chooseDirectory'))))

  const sourceFields = (options, workspaceLabelKey, directoryLabelKey, placeholder, directoryHintKey) => {
    if (draft.source === 'workspace' && options.length > 0) return workspaceField(workspaceLabelKey, options)
    return directoryField(directoryLabelKey, placeholder, directoryHintKey)
  }

  const sourceReady = draft.source === 'directory'
    ? draft.newPath.trim() !== ''
    : draft.selectValue !== ''

  const archivedContent = archivedTotal === 0
    ? h(G.Empty, {
      icon: 'archive',
      title: t('project.noArchived'),
      description: t('project.noArchivedHint'),
    })
    : h('div', { className: 'dside-archive-list' },
      archivedGroups.map((group) => {
        const rows = group.sessions.map((session) => h('div', { key: session.id, className: 'dside-archive-row' },
          h('span', { className: 'dside-archive-name' }, session.displayTitle ?? t('project.sessionUntitled')),
          h(G.Btn, {
            variant: 'outline',
            size: 'sm',
            icon: 'unarchive',
            disabled: busy,
            onClick: () => void restoreSession(session),
          }, t('project.restoreSession'))))
        return h('section', { key: group.member.path, className: 'dside-archive-group' },
          h('div', { className: 'dside-archive-title' },
            h('span', null, group.member.title),
            h('span', { className: 'dside-archive-path' }, group.member.path)),
          rows)
      }))

  const modalNode = modal === null ? null : (() => {
    if (modal.type === 'create') {
      return h(G.Modal, {
        title: t('project.create'),
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'primary', disabled: busy || !sourceReady, onClick: () => void submitModal() }, t('common.create')),
        ],
      },
      h(G.Field, { label: t('project.name') },
        h(G.TextInput, {
          autoFocus: true,
          maxLength: 120,
          value: draft.name,
          placeholder: t('project.namePlaceholder'),
          onChange: (value) => setDraft((current) => ({ ...current, name: value })),
        })),
      sourceSwitch(modal.options),
      sourceFields(modal.options, 'project.mainWorkspace', 'project.directory', 'D:\\\\Projects\\\\project-root', 'project.directoryHint'))
    }
    if (modal.type === 'add') {
      return h(G.Modal, {
        title: t('project.addWorkspace'),
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'primary', disabled: busy || !sourceReady, onClick: () => void submitModal() }, t('common.add')),
        ],
      },
      h('p', { className: 'dside-project-modal-hint' }, t('project.addWorkspaceHint')),
      sourceSwitch(modal.options),
      sourceFields(modal.options, 'project.selectWorkspace', 'project.directory', 'D:\\\\Projects\\\\subsystem', 'project.directoryHint'))
    }
    if (modal.type === 'rename') {
      return h(G.Modal, {
        title: t('project.rename'),
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'primary', disabled: busy, onClick: () => void submitModal() }, t('common.save')),
        ],
      },
      h(G.Field, { label: t('project.name') },
        h(G.TextInput, {
          autoFocus: true,
          maxLength: 120,
          value: draft.name,
          onChange: (value) => setDraft((current) => ({ ...current, name: value })),
        })))
    }
    if (modal.type === 'template') {
      const templateOptions = projects.map((project) => ({ value: project.mainPath, label: project.name }))
      const workspaceOptions = hostWorkspaces.map((workspace) => ({ value: workspace.path, label: workspace.title }))
      return h(G.Modal, {
        title: t('project.fromTemplate'),
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
          h(G.Btn, {
            key: 'confirm',
            variant: 'primary',
            disabled: busy || templateDraft.source === '' || templateDraft.target === '',
            onClick: () => void submitTemplate(),
          }, t('common.create')),
        ],
      },
      h('p', { className: 'dside-project-modal-hint' }, t('project.fromTemplateHint')),
      h(G.Field, { label: t('project.templateSource') },
        h(G.Select, {
          value: templateDraft.source,
          options: templateOptions,
          onChange: (value) => setTemplateDraft((current) => ({ ...current, source: value })),
        })),
      h(G.Field, { label: t('project.templateTarget') },
        h(G.Select, {
          value: templateDraft.target,
          options: workspaceOptions,
          onChange: (value) => setTemplateDraft((current) => ({ ...current, target: value })),
        })),
      h(G.Field, { label: t('project.name') },
        h(G.TextInput, {
          autoFocus: true,
          maxLength: 120,
          value: templateDraft.name,
          onChange: (value) => setTemplateDraft((current) => ({ ...current, name: value })),
        })))
    }
    if (modal.type === 'import') {
      return h(G.Modal, {
        title: t('project.import'),
        wide: true,
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'primary', disabled: busy || importDraft.text.trim() === '', onClick: () => void submitImport() }, t('project.importAction')),
        ],
      },
      h('p', { className: 'dside-project-modal-hint' }, t('project.importHint')),
      h('div', { className: 'dside-import-actions' },
        h(G.Btn, {
          variant: 'outline',
          size: 'sm',
          icon: 'folder',
          title: t('project.chooseFile'),
          onClick: () => void chooseImportFile(),
        }, t('project.chooseFile')),
        h('span', { className: 'dside-import-file-hint' }, t('project.chooseFileHint'))),
      h('textarea', {
        className: 'dside-import-input',
        value: importDraft.text,
        placeholder: t('project.importPlaceholder'),
        spellCheck: false,
        onChange: (event) => setImportDraft({ text: event.target.value, error: '' }),
      }),
      importDraft.error === ''
        ? null
        : h('p', { className: 'dside-import-error', role: 'alert' }, importDraft.error))
    }
    if (modal.type === 'projectContext') {
      const context = contextView
      return h(G.Modal, {
        title: t('project.viewContext'),
        wide: true,
        onClose: () => {
          setModal(null)
          setContextView(null)
        },
        footer: [
          h(G.Btn, { key: 'close', variant: 'ghost', onClick: () => { setModal(null); setContextView(null) } }, t('common.close')),
        ],
      },
      context === null
        ? h(G.Empty, { icon: 'warning', title: t('project.contextUnavailable') })
        : h('div', { className: 'dside-context-view' },
          h('div', { className: 'dside-context-paths' },
            h('div', { className: 'dside-context-path' }, h('span', null, t('project.contextFile')), h('code', null, context.contextPath)),
            h('div', { className: 'dside-context-path' }, h('span', null, t('project.instructionsFile')), h('code', null, context.instructionsPath))),
          h('pre', { className: 'dside-context-markdown' }, context.markdown)))
    }
    if (modal.type === 'archivedSessions') {
      return h(G.Modal, {
        title: t('project.archivedSessions'),
        wide: true,
        onClose: () => setModal(null),
        footer: [
          h(G.Btn, { key: 'close', variant: 'ghost', onClick: () => setModal(null) }, t('common.close')),
        ],
      }, archivedContent)
    }
    if (modal.type === 'renameSession') {
      return h(G.Modal, {
        title: t('project.renameSession'),
        onClose: () => {
          setModal(null)
          setRenameTarget(null)
        },
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => { setModal(null); setRenameTarget(null) } }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'primary', disabled: busy || renameDraft.trim() === '', onClick: () => void confirmRenameSession() }, t('common.save')),
        ],
      },
      h(G.Field, { label: t('project.sessionName') },
        h(G.TextInput, {
          autoFocus: true,
          maxLength: 120,
          value: renameDraft,
          onChange: setRenameDraft,
        })))
    }
    if (modal.type === 'archive') {
      const title = archiveTarget !== null && archiveTarget !== undefined
        ? (archiveTarget.displayTitle ?? archiveTarget.id)
        : ''
      return h(G.Modal, {
        title: t('project.archiveConfirmTitle'),
        onClose: () => {
          setModal(null)
          setArchiveTarget(null)
        },
        footer: [
          h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => { setModal(null); setArchiveTarget(null) } }, t('common.cancel')),
          h(G.Btn, { key: 'confirm', variant: 'danger', disabled: busy, onClick: () => void confirmArchive() }, t('project.archiveAction')),
        ],
      },
      h('p', { className: 'dside-project-modal-hint' }, t('project.archiveConfirmDesc', { title })))
    }
    return h(G.Modal, {
      title: t('project.delete'),
      onClose: () => setModal(null),
      footer: [
        h(G.Btn, { key: 'cancel', variant: 'ghost', onClick: () => setModal(null) }, t('common.cancel')),
        h(G.Btn, { key: 'confirm', variant: 'danger', disabled: busy, onClick: () => void confirmDelete() }, t('project.delete')),
      ],
    },
    h('p', { className: 'dside-project-modal-hint' }, t('project.deleteHint')),
    deleteTarget === null
      ? null
      : h('p', { className: 'dside-project-modal-target', title: deleteTarget.mainPath }, deleteTarget.name),
    h('label', { className: G.classNames('dside-project-check', deleteWorkspaces === true && 'is-danger') },
      h('input', {
        type: 'checkbox',
        checked: deleteWorkspaces === true,
        onChange: (event) => setDeleteWorkspaces(event.target.checked === true),
      }),
      h('span', { className: 'dside-project-check-text' },
        h('span', { className: 'dside-project-check-title' }, t('project.deleteWorkspaces')),
        h('span', { className: 'dside-project-check-hint' }, t('project.deleteWorkspacesHint')))))
  })()

  return h('div', { className: G.classNames('dside-root dside-project-root', rightbar && 'is-rightbar'), 'data-dsh-project-panel': '' },
    header,
    syncBanner,
    loading && projects.length === 0
      ? h('div', { className: 'dside-project-loading' }, h(G.Spinner, { size: 16 }), h('span', null, t('project.loading')))
      : (selectedProject === null ? picker : detail),
    modalNode)
}

/** 面板局部错误边界：渲染失败只影响项目面板，不拖垮 DSH。 */
G.ProjectBoundary = class ProjectBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { failed: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { failed: true, message: error instanceof Error ? error.message : String(error) }
  }

  componentDidCatch(error, info) {
    console.error('[dsh-project] project panel crashed', error, info)
    try {
      void G.api('diag.log', {
        kind: 'project-panel',
        message: 'crashed',
        data: { error: error instanceof Error ? error.message : String(error) },
      }).catch(() => {})
    } catch {
      /* ignore */
    }
  }

  render() {
    if (this.state.failed !== true) return this.props.children
    return h(G.Empty, {
      icon: 'warning',
      title: G.t('project.crashed'),
      description: this.state.message,
      action: h(G.Btn, {
        variant: 'outline',
        title: G.t('common.reload'),
        onClick: () => {
          try {
            window.location.reload()
          } catch {
            /* ignore */
          }
        },
      }, G.t('common.reload')),
    })
  }
}

G.ProjectPanel = function ProjectPanel(props) {
  return h(G.ProjectBoundary, null, h(ProjectPanelBody, props))
}
