/* dsh-project — built by scripts/build-client.mjs; edit src/client/*.js instead. */
window.__ModuleLoader__.load({
  id: "dsh-project",
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const {
      useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect, useContext, useReducer, createContext, Fragment,
    } = React
    const LOCALE_DICTS = {"en":{"common.cancel":"Cancel","common.create":"Create","common.close":"Close","common.save":"Save","common.reload":"Reload","error.badRequest":"Invalid request","error.unauthorized":"Your session expired; refresh the page","error.workspaceUnknown":"That path is not a registered DSH workspace","error.notFound":"File or directory not found","error.projectConflict":"The project was changed elsewhere and has been reloaded; try again","error.projectLimit":"Project name or member count exceeds the limit","error.projectInvalid":"Project file is invalid or too large","error.tooLarge":"File is too large","error.unknown":"Unknown error: {message}","project.title":"Projects","project.new":"New project","project.create":"Create project","project.name":"Project name","project.namePlaceholder":"e.g. Drone ground station","project.mainWorkspace":"Main workspace","project.selectWorkspace":"Select workspace","project.selectWorkspaceRequired":"Select a workspace first","project.addWorkspace":"Add workspace","project.addWorkspaceHint":"Choose a registered workspace, or a directory (registered automatically if missing).","project.removeWorkspace":"Remove from project","project.setMain":"Set as main workspace","project.cannotRemoveMain":"The main workspace cannot be removed. Set another workspace as main first.","project.rename":"Rename project","project.delete":"Delete project","project.deleteHint":"By default only .dsh-project.json is removed; workspaces, sessions and files stay untouched.","project.refresh":"Refresh","project.export":"Export project","project.exported":"Project exported","project.exportFailed":"Export failed","project.import":"Import project","project.fromTemplate":"Create from project","project.fromTemplateHint":"Copies an existing project’s name and member workspaces into a new independent project; project file contents are not copied.","project.templateSource":"Template project","project.templateTarget":"New main workspace","project.templateRequired":"Choose a template project and a new main workspace","project.templateCreated":"Project created from template","project.importAction":"Import","project.importHint":"Paste the exported project JSON. Member workspaces must already be registered in DSH, otherwise the import is rejected.","project.importPlaceholder":"Paste .dsh-project.json content here","project.importInvalidJson":"The content is not valid JSON","project.imported":"Project imported","project.viewContext":"View project context","project.contextFile":"Project map","project.instructionsFile":"Instructions file","project.contextUnavailable":"Project context is unavailable","project.externalUpdateHint":"Project files may have changed externally; reload to sync the list.","project.reload":"Reload","project.loading":"Loading projects…","project.empty":"No projects yet","project.emptyHint":"Group several DSH workspaces into one project: the main workspace holds project-level conversations, other workspaces stay independent, and the project file lives in the main workspace.","project.main":"Main","project.unregistered":"This directory is not registered as a DSH workspace","project.workspaceMissing":"The matching DSH workspace was not found","project.errors":"Some project files could not be read","project.noSessions":"No sessions yet","project.newSession":"New session","project.sessionUntitled":"New session","project.justNow":"just now","project.minutesAgo":"{n} min ago","project.hoursAgo":"{n} h ago","common.add":"Add","project.crashed":"The project panel failed to render","project.chooseDirectory":"Choose folder…","project.pickerUnavailable":"Directory picker is unavailable; enter a path manually","settings.title":"Projects","settings.language":"Language","settings.languageHint":"Applies to this plugin only; \"Auto\" follows DSH's language.","settings.langAuto":"Auto","settings.langZh":"中文","settings.langEn":"English","settings.rememberProject":"Reopen the last project","settings.projectAutoContext":"Let main sessions discover the project","settings.projectAutoContextHint":"Writes project context into the main workspace AGENTS.local.md so new or resumed main sessions read it automatically; existing sessions may need to reopen.","settings.projectWriteAccess":"Allow main sessions to write member workspaces","settings.projectWriteAccessHint":"Grants the project’s other workspaces as extra writable directories for main-workspace sessions; on Windows this applies to file tools only, not sandboxed processes.","settings.rememberProjectHint":"Reopen DSH on the project you used last. Within a run, the open project is always kept.","project.back":"Back to projects","project.memberCount":"{n} workspaces","project.newMainSession":"New main session","project.sessionUnavailable":"Session service is unavailable","project.renameSession":"Rename session","project.sessionName":"Session name","project.sessionRenamed":"Session renamed","project.renameSessionFailed":"Could not rename the session","project.more":"More actions","project.pin":"Pin project","project.unpin":"Unpin project","project.searchPlaceholder":"Search projects…","project.filterLabel":"Project filter","project.filterAll":"All","project.filterPinned":"Pinned","project.noMatches":"No matching projects","project.noMatchesHint":"Try another keyword or filter.","project.issuesInvalid":"{n} projects contain unregistered workspaces","project.issuesEmpty":"{n} projects only have a main workspace","project.invalidBadge":"Contains unregistered workspaces","project.archiveSession":"Archive session","project.archivedSessions":"Archived sessions","project.noArchived":"No archived sessions","project.noArchivedHint":"Archived sessions appear here and can be restored to their workspace.","project.restoreSession":"Restore session","project.sessionRestored":"Session restored","project.unarchiveUnavailable":"Restoring sessions is unavailable","project.archived":"Session archived","project.archiveUnavailable":"Archiving is unavailable","project.archiveConfirmTitle":"Archive a running session?","project.archiveConfirmDesc":"\"{title}\" is running. Archiving will stop the current task first.","project.archiveAction":"Archive","project.deleteWorkspaces":"Also delete the project workspaces from DSH","project.deleteWorkspacesHint":"Calls DSH workspace deletion for each member. Directories and sessions follow DSH behavior; this plugin never deletes files or sessions itself.","project.workspaceDeleteUnavailable":"This DSH build does not support workspace deletion; workspaces were kept","settings.projectSidebar":"Project entry placement","settings.projectSidebarHint":"The right sidebar always shows project navigation. Enable the extra option to also show the 「Projects」 entry on the left for the full project panel.","settings.projectSidebarRight":"Right sidebar only (default)","settings.projectSidebarBoth":"Right sidebar + left project panel","project.nativeHint":"Clicking a session opens it in the native DSH conversation.","project.rightbarGuide":"Project page: create/manage projects and member workspaces; click a session to open it natively.","settings.sessionOpen":"When clicking a session","settings.sessionOpenHint":"Open the conversation inside the project panel, or jump to the native DSH conversation (trajectory, context and other plugins only appear natively).","settings.sessionOpenNavigate":"Jump to native conversation","settings.sessionOpenEmbed":"Open directly (embedded in project panel)","project.noSessionTitle":"Select a session","project.noSessionHint":"Choose a session in the workspace list, or create one.","project.preparing":"Preparing session…","project.conversationUnavailable":"Embedded conversation is unavailable","project.conversationUnavailableHint":"You can open the session natively instead.","project.openInChat":"Open in conversation","project.fromWorkspace":"Choose a registered workspace","project.fromDirectory":"Choose a directory","project.directory":"Directory path","project.directoryHint":"A missing directory will be registered as a DSH workspace automatically.","project.directoryRequired":"Choose a directory","project.noWorkspaceOptions":"No registered workspace is available; choose a directory instead.","settings.rightbarView":"Right sidebar view","settings.rightbarViewHint":"Show the full project page (manage in place) or a compact project tree in the right sidebar.","settings.rightbarViewPage":"Full project page (default)","settings.rightbarViewTree":"Project tree","project.rightbarEmpty":"No projects yet","project.rightbarEmptyHint":"Create or import a project in the project panel.","project.manage":"Manage projects","project.rightbarCrash":"Right sidebar project pane failed to render","project.chooseFile":"Choose JSON file","project.chooseFileHint":"You can also paste the file contents below.","project.chooseFileUnavailable":"This environment cannot open a file picker; paste the contents instead","project.importEmptyFile":"The file is empty","project.importReadFailed":"Could not read the file","project.importConflict":"That main workspace already has a project; remove it or pick another main workspace"},"zh":{"common.cancel":"取消","common.create":"创建","common.close":"关闭","common.save":"保存","common.reload":"重新加载","error.badRequest":"请求参数有误","error.unauthorized":"登录状态已失效，请刷新页面","error.workspaceUnknown":"该路径不是 DSH 已注册的工作区","error.notFound":"文件或目录不存在","error.projectConflict":"项目已被其他窗口修改，已重新加载，请重试","error.projectLimit":"项目名称或成员数量超出限制","error.projectInvalid":"项目文件格式无效或内容过大","error.tooLarge":"文件过大","error.unknown":"未知错误：{message}","project.title":"项目","project.new":"新建项目","project.create":"创建项目","project.name":"项目名称","project.namePlaceholder":"例如：无人机地面站","project.mainWorkspace":"主工作区","project.selectWorkspace":"选择工作区","project.selectWorkspaceRequired":"请先选择一个工作区","project.addWorkspace":"添加工作区","project.addWorkspaceHint":"选择已注册工作区，或选择一个目录（不存在会自动注册）。","project.removeWorkspace":"从项目移除","project.setMain":"设为主工作区","project.cannotRemoveMain":"主工作区不能从项目移除，请先把其他工作区设为主工作区。","project.rename":"重命名项目","project.delete":"删除项目","project.deleteHint":"默认只删除项目文件 .dsh-project.json，不会删除工作区、会话或磁盘文件。","project.refresh":"刷新","project.export":"导出项目","project.exported":"项目已导出","project.exportFailed":"导出失败","project.import":"导入项目","project.fromTemplate":"从项目创建","project.fromTemplateHint":"复制已有项目的名称和成员工作区，创建一个独立的新项目；不会复制项目文件内容。","project.templateSource":"模板项目","project.templateTarget":"新项目主工作区","project.templateRequired":"请选择模板项目和新主工作区","project.templateCreated":"已从模板创建项目","project.importAction":"导入","project.importHint":"粘贴导出的项目 JSON。成员工作区必须已经注册在 DSH 中，否则导入会被拒绝。","project.importPlaceholder":"在此粘贴 .dsh-project.json 内容","project.importInvalidJson":"内容不是合法的 JSON","project.imported":"项目已导入","project.viewContext":"查看项目上下文","project.contextFile":"项目地图","project.instructionsFile":"指令文件","project.contextUnavailable":"暂时无法读取项目上下文","project.externalUpdateHint":"项目文件可能有外部修改，重新加载以同步列表。","project.reload":"重新加载","project.loading":"正在加载项目…","project.empty":"还没有项目","project.emptyHint":"把多个 DSH 工作区放进同一个项目：主工作区存放项目级对话，其他工作区各自独立；项目文件放在主工作区里。","project.main":"主工作区","project.unregistered":"这个目录还没有注册为 DSH 工作区","project.workspaceMissing":"找不到对应的 DSH 工作区","project.errors":"有项目文件无法读取","project.noSessions":"还没有会话","project.newSession":"新建会话","project.sessionUntitled":"新会话","project.justNow":"刚刚","project.minutesAgo":"{n} 分钟前","project.hoursAgo":"{n} 小时前","common.add":"添加","project.crashed":"项目面板渲染失败","project.chooseDirectory":"选择目录…","project.pickerUnavailable":"目录选择器不可用，请手动输入路径","settings.title":"项目","settings.language":"界面语言","settings.languageHint":"只影响本插件的文案；「自动」跟随 DSH 的语言设置。","settings.langAuto":"自动","settings.langZh":"中文","settings.langEn":"English","settings.rememberProject":"重新打开 DSH 时回到上次项目","settings.projectAutoContext":"让主会话自动感知项目","settings.projectAutoContextHint":"开启后会把项目上下文写进主工作区的 AGENTS.local.md，新建或恢复的主工作区会话会自动读取；已有会话可能需要重新打开。","settings.projectWriteAccess":"允许主会话写入成员工作区","settings.projectWriteAccessHint":"开启后，主工作区的会话会把项目内其它工作区当作额外可写目录；在 Windows 上只对文件工具生效，受沙箱限制的进程不受影响。","settings.rememberProjectHint":"重新打开 DSH 后自动回到上次打开的项目；本次运行内始终会保留当前项目。","project.back":"返回项目列表","project.memberCount":"{n} 个工作区","project.newMainSession":"新建主会话","project.sessionUnavailable":"会话服务不可用","project.renameSession":"重命名会话","project.sessionName":"会话名称","project.sessionRenamed":"会话已重命名","project.renameSessionFailed":"重命名会话失败","project.more":"更多操作","project.pin":"置顶项目","project.unpin":"取消置顶","project.searchPlaceholder":"搜索项目…","project.filterLabel":"项目筛选","project.filterAll":"全部","project.filterPinned":"置顶","project.noMatches":"没有匹配的项目","project.noMatchesHint":"换个关键词，或切换筛选条件。","project.issuesInvalid":"{n} 个项目包含未注册工作区","project.issuesEmpty":"{n} 个项目只有主工作区","project.invalidBadge":"包含未注册工作区","project.archiveSession":"归档会话","project.archivedSessions":"已归档会话","project.noArchived":"没有已归档会话","project.noArchivedHint":"归档的会话会显示在这里，可以恢复到工作区。","project.restoreSession":"恢复会话","project.sessionRestored":"会话已恢复","project.unarchiveUnavailable":"恢复功能不可用","project.archived":"已归档会话","project.archiveUnavailable":"归档功能不可用","project.archiveConfirmTitle":"归档正在运行的会话？","project.archiveConfirmDesc":"「{title}」正在运行。归档会先停止当前任务。","project.archiveAction":"归档","project.deleteWorkspaces":"同时从 DSH 删除项目内的工作区","project.deleteWorkspacesHint":"会逐个调用 DSH 的工作区删除；目录与会话按 DSH 原生规则处理，本插件不直接删除任何文件或会话。","project.workspaceDeleteUnavailable":"当前 DSH 不支持工作区删除，工作区已保留","settings.projectSidebar":"项目入口位置","settings.projectSidebarHint":"右侧栏始终显示项目导航；开启后左侧还会显示「项目」入口，方便打开完整项目面板。","settings.projectSidebarRight":"仅右侧栏（默认）","settings.projectSidebarBoth":"右侧栏 + 左侧项目面板","project.nativeHint":"点击会话将在 DSH 原生会话中打开。","project.rightbarGuide":"项目页：新建/管理项目和成员工作区，点会话在原生会话中打开。","settings.sessionOpen":"点击会话时","settings.sessionOpenHint":"选择在项目面板内直接打开对话，或跳转到 DSH 原生会话（轨迹、上下文等插件只在原生会话中显示）。","settings.sessionOpenNavigate":"跳转到原生会话","settings.sessionOpenEmbed":"直接打开会话（项目内嵌）","project.noSessionTitle":"选择一个会话","project.noSessionHint":"在左侧工作区里选择会话；没有会话时可以直接新建。","project.preparing":"正在准备会话…","project.conversationUnavailable":"内嵌对话不可用","project.conversationUnavailableHint":"可以直接在原生会话中打开。","project.openInChat":"在会话中打开","project.fromWorkspace":"从已注册工作区选择","project.fromDirectory":"选择目录新建工作区","project.directory":"目录路径","project.directoryHint":"目录不存在时会自动注册为 DSH 工作区。","project.directoryRequired":"请选择目录","project.noWorkspaceOptions":"没有可选的已注册工作区，请选择目录。","settings.rightbarView":"右侧栏显示","settings.rightbarViewHint":"右侧栏可以显示完整项目页（可直接管理），或更紧凑的项目树。","settings.rightbarViewPage":"完整项目页（默认）","settings.rightbarViewTree":"项目树","project.rightbarEmpty":"还没有项目","project.rightbarEmptyHint":"到项目面板新建或导入项目。","project.manage":"管理项目","project.rightbarCrash":"右侧栏项目面板渲染失败","project.chooseFile":"选择 JSON 文件","project.chooseFileHint":"也可以直接把文件内容粘贴到下方。","project.chooseFileUnavailable":"当前环境不支持选择文件，请粘贴内容","project.importEmptyFile":"文件内容为空","project.importReadFailed":"读取文件失败","project.importConflict":"该主工作区已有项目，请先删除或换一个主工作区"}}
    const LOCALE_DEFAULT = {"common.cancel":"取消","common.create":"创建","common.close":"关闭","common.save":"保存","common.reload":"重新加载","error.badRequest":"请求参数有误","error.unauthorized":"登录状态已失效，请刷新页面","error.workspaceUnknown":"该路径不是 DSH 已注册的工作区","error.notFound":"文件或目录不存在","error.projectConflict":"项目已被其他窗口修改，已重新加载，请重试","error.projectLimit":"项目名称或成员数量超出限制","error.projectInvalid":"项目文件格式无效或内容过大","error.tooLarge":"文件过大","error.unknown":"未知错误：{message}","project.title":"项目","project.new":"新建项目","project.create":"创建项目","project.name":"项目名称","project.namePlaceholder":"例如：无人机地面站","project.mainWorkspace":"主工作区","project.selectWorkspace":"选择工作区","project.selectWorkspaceRequired":"请先选择一个工作区","project.addWorkspace":"添加工作区","project.addWorkspaceHint":"选择已注册工作区，或选择一个目录（不存在会自动注册）。","project.removeWorkspace":"从项目移除","project.setMain":"设为主工作区","project.cannotRemoveMain":"主工作区不能从项目移除，请先把其他工作区设为主工作区。","project.rename":"重命名项目","project.delete":"删除项目","project.deleteHint":"默认只删除项目文件 .dsh-project.json，不会删除工作区、会话或磁盘文件。","project.refresh":"刷新","project.export":"导出项目","project.exported":"项目已导出","project.exportFailed":"导出失败","project.import":"导入项目","project.fromTemplate":"从项目创建","project.fromTemplateHint":"复制已有项目的名称和成员工作区，创建一个独立的新项目；不会复制项目文件内容。","project.templateSource":"模板项目","project.templateTarget":"新项目主工作区","project.templateRequired":"请选择模板项目和新主工作区","project.templateCreated":"已从模板创建项目","project.importAction":"导入","project.importHint":"粘贴导出的项目 JSON。成员工作区必须已经注册在 DSH 中，否则导入会被拒绝。","project.importPlaceholder":"在此粘贴 .dsh-project.json 内容","project.importInvalidJson":"内容不是合法的 JSON","project.imported":"项目已导入","project.viewContext":"查看项目上下文","project.contextFile":"项目地图","project.instructionsFile":"指令文件","project.contextUnavailable":"暂时无法读取项目上下文","project.externalUpdateHint":"项目文件可能有外部修改，重新加载以同步列表。","project.reload":"重新加载","project.loading":"正在加载项目…","project.empty":"还没有项目","project.emptyHint":"把多个 DSH 工作区放进同一个项目：主工作区存放项目级对话，其他工作区各自独立；项目文件放在主工作区里。","project.main":"主工作区","project.unregistered":"这个目录还没有注册为 DSH 工作区","project.workspaceMissing":"找不到对应的 DSH 工作区","project.errors":"有项目文件无法读取","project.noSessions":"还没有会话","project.newSession":"新建会话","project.sessionUntitled":"新会话","project.justNow":"刚刚","project.minutesAgo":"{n} 分钟前","project.hoursAgo":"{n} 小时前","common.add":"添加","project.crashed":"项目面板渲染失败","project.chooseDirectory":"选择目录…","project.pickerUnavailable":"目录选择器不可用，请手动输入路径","settings.title":"项目","settings.language":"界面语言","settings.languageHint":"只影响本插件的文案；「自动」跟随 DSH 的语言设置。","settings.langAuto":"自动","settings.langZh":"中文","settings.langEn":"English","settings.rememberProject":"重新打开 DSH 时回到上次项目","settings.projectAutoContext":"让主会话自动感知项目","settings.projectAutoContextHint":"开启后会把项目上下文写进主工作区的 AGENTS.local.md，新建或恢复的主工作区会话会自动读取；已有会话可能需要重新打开。","settings.projectWriteAccess":"允许主会话写入成员工作区","settings.projectWriteAccessHint":"开启后，主工作区的会话会把项目内其它工作区当作额外可写目录；在 Windows 上只对文件工具生效，受沙箱限制的进程不受影响。","settings.rememberProjectHint":"重新打开 DSH 后自动回到上次打开的项目；本次运行内始终会保留当前项目。","project.back":"返回项目列表","project.memberCount":"{n} 个工作区","project.newMainSession":"新建主会话","project.sessionUnavailable":"会话服务不可用","project.renameSession":"重命名会话","project.sessionName":"会话名称","project.sessionRenamed":"会话已重命名","project.renameSessionFailed":"重命名会话失败","project.more":"更多操作","project.pin":"置顶项目","project.unpin":"取消置顶","project.searchPlaceholder":"搜索项目…","project.filterLabel":"项目筛选","project.filterAll":"全部","project.filterPinned":"置顶","project.noMatches":"没有匹配的项目","project.noMatchesHint":"换个关键词，或切换筛选条件。","project.issuesInvalid":"{n} 个项目包含未注册工作区","project.issuesEmpty":"{n} 个项目只有主工作区","project.invalidBadge":"包含未注册工作区","project.archiveSession":"归档会话","project.archivedSessions":"已归档会话","project.noArchived":"没有已归档会话","project.noArchivedHint":"归档的会话会显示在这里，可以恢复到工作区。","project.restoreSession":"恢复会话","project.sessionRestored":"会话已恢复","project.unarchiveUnavailable":"恢复功能不可用","project.archived":"已归档会话","project.archiveUnavailable":"归档功能不可用","project.archiveConfirmTitle":"归档正在运行的会话？","project.archiveConfirmDesc":"「{title}」正在运行。归档会先停止当前任务。","project.archiveAction":"归档","project.deleteWorkspaces":"同时从 DSH 删除项目内的工作区","project.deleteWorkspacesHint":"会逐个调用 DSH 的工作区删除；目录与会话按 DSH 原生规则处理，本插件不直接删除任何文件或会话。","project.workspaceDeleteUnavailable":"当前 DSH 不支持工作区删除，工作区已保留","settings.projectSidebar":"项目入口位置","settings.projectSidebarHint":"右侧栏始终显示项目导航；开启后左侧还会显示「项目」入口，方便打开完整项目面板。","settings.projectSidebarRight":"仅右侧栏（默认）","settings.projectSidebarBoth":"右侧栏 + 左侧项目面板","project.nativeHint":"点击会话将在 DSH 原生会话中打开。","project.rightbarGuide":"项目页：新建/管理项目和成员工作区，点会话在原生会话中打开。","settings.sessionOpen":"点击会话时","settings.sessionOpenHint":"选择在项目面板内直接打开对话，或跳转到 DSH 原生会话（轨迹、上下文等插件只在原生会话中显示）。","settings.sessionOpenNavigate":"跳转到原生会话","settings.sessionOpenEmbed":"直接打开会话（项目内嵌）","project.noSessionTitle":"选择一个会话","project.noSessionHint":"在左侧工作区里选择会话；没有会话时可以直接新建。","project.preparing":"正在准备会话…","project.conversationUnavailable":"内嵌对话不可用","project.conversationUnavailableHint":"可以直接在原生会话中打开。","project.openInChat":"在会话中打开","project.fromWorkspace":"从已注册工作区选择","project.fromDirectory":"选择目录新建工作区","project.directory":"目录路径","project.directoryHint":"目录不存在时会自动注册为 DSH 工作区。","project.directoryRequired":"请选择目录","project.noWorkspaceOptions":"没有可选的已注册工作区，请选择目录。","settings.rightbarView":"右侧栏显示","settings.rightbarViewHint":"右侧栏可以显示完整项目页（可直接管理），或更紧凑的项目树。","settings.rightbarViewPage":"完整项目页（默认）","settings.rightbarViewTree":"项目树","project.rightbarEmpty":"还没有项目","project.rightbarEmptyHint":"到项目面板新建或导入项目。","project.manage":"管理项目","project.rightbarCrash":"右侧栏项目面板渲染失败","project.chooseFile":"选择 JSON 文件","project.chooseFileHint":"也可以直接把文件内容粘贴到下方。","project.chooseFileUnavailable":"当前环境不支持选择文件，请粘贴内容","project.importEmptyFile":"文件内容为空","project.importReadFailed":"读取文件失败","project.importConflict":"该主工作区已有项目，请先删除或换一个主工作区"}

/* ─────────────────────────────── 00-core.js ─────────────────────────────── */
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
G.BUILD = "0.0.3" // x-release-please-version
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


/* ─────────────────────────────── 10-icons.js ─────────────────────────────── */
/**
 * 10-icons：项目面板/设置页用到的内联 SVG 图标（16×16，stroke=currentColor）。
 *
 * 定义格式：字符串（单个 path 的 d）或数组：字符串=追加 <path d>；[tag, attrs]=追加指定标签。
 */
'use strict'

G.ICON_PATHS = {
  "ai": ["M2.4 4.2h11.2a1.2 1.2 0 0 1 1.2 1.2v5.2a1.2 1.2 0 0 1-1.2 1.2H6.6L3.6 14v-2.2a1.2 1.2 0 0 1-1.2-1.2V5.4a1.2 1.2 0 0 1 1.2-1.2z","M5.4 8.1h.01M8 8.1h.01M10.6 8.1h.01"],
  "check": ["M2.25 8.5L5.49732 11.7473C5.90519 12.1552 6.57263 12.1344 6.95426 11.7018L13.75 4"],
  "chevron-down": ["M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6"],
  "chevron-left": ["M10 4L6.70711 7.29289C6.31658 7.68342 6.31658 8.31658 6.70711 8.70711L10 12"],
  "chevron-right": ["M6 12L9.29289 8.70711C9.68342 8.31658 9.68342 7.68342 9.29289 7.29289L6 4"],
  "add-workspace": [["rect", { x: 2.4, y: 4.4, width: 8.2, height: 7.4, rx: 1.5 }],"M13.1 6.4v5","M10.6 8.9h5"],
  "import": ["M8 2.2v8.2","M4.9 7.5L8 10.6l3.1-3.1","M2.6 12.6h10.8"],
  "export": ["M8 10.6V2.4","M4.9 5.5L8 2.4l3.1 3.1","M2.6 12.6h10.8"],
  "template": [["rect", { x: 5.6, y: 5.6, width: 8, height: 8, rx: 1.6 }],"M10 5.6V4a1.6 1.6 0 0 0-1.6-1.6H4A1.6 1.6 0 0 0 2.4 4v4.4A1.6 1.6 0 0 0 4 10h1.6"],
  "context": [["rect", { x: 3.2, y: 1.9, width: 9.6, height: 12.2, rx: 1.5 }],"M5.7 5.4h4.6","M5.7 8h4.6","M5.7 10.6h2.6"],
  "unarchive": ["M2 5.25h12","M2.75 5.25V12.5c0 .69.56 1.25 1.25 1.25h8c.69 0 1.25-.56 1.25-1.25V5.25","M5.5 2.5h5","M8 10.5V6.5","M6.2 8.3L8 6.5l1.8 1.8"],
  "search": [["circle", { cx: 7, cy: 7, r: 4.2 }], "M10.2 10.2L14 14"],
  "star": ["M8 2.2l1.76 3.57 3.94.57-2.85 2.78.67 3.93L8 11.19l-3.52 1.86.67-3.93L2.3 6.34l3.94-.57L8 2.2Z"],
  "archive": [
    "M2 5.25h12",
    "M2.75 5.25V12.5c0 .69.56 1.25 1.25 1.25h8c.69 0 1.25-.56 1.25-1.25V5.25",
    "M5.5 2.5h5",
    "M6.5 8.5h3",
  ],
  "more": [
    ["circle", { cx: 3.5, cy: 8, r: 1, fill: "currentColor", stroke: "none" }],
    ["circle", { cx: 8, cy: 8, r: 1, fill: "currentColor", stroke: "none" }],
    ["circle", { cx: 12.5, cy: 8, r: 1, fill: "currentColor", stroke: "none" }],
  ],
  "close": ["M2.5 2.5L13.5 13.5","M13.5 2.5L2.5 13.5"],
  "edit": ["M8.85596 2.69971H4.19971C3.37141 2.69971 2.69992 3.37146 2.69971 4.19971V11.8003C2.69992 12.6285 3.37141 13.3003 4.19971 13.3003H11.8003C12.6283 13.2999 13.3001 12.6283 13.3003 11.8003V7.89893H14.3003V11.8003C14.3001 13.1806 13.1806 14.2999 11.8003 14.3003H4.19971C2.81913 14.3003 1.69992 13.1808 1.69971 11.8003V4.19971C1.69992 2.81918 2.81913 1.69971 4.19971 1.69971H8.85596V2.69971Z","M7.7849 8.23878L13.888 2.13574"],
  "external": ["M11.7256 2.77441C12.5538 2.77469 13.2256 3.44616 13.2256 4.27441V10.1416H12.2256V4.27441C12.2256 3.99844 12.0015 3.77469 11.7256 3.77441H5.7207V2.77441H11.7256Z","M2.77441 13.2255L12.3756 3.62427"],
  "folder": ["M1.50439 3.11059C1.50439 2.55831 1.95211 2.1106 2.50439 2.1106H5.43389C5.67773 2.1106 5.91318 2.19969 6.09593 2.36113L7.71649 3.79265C7.89924 3.95409 8.1347 4.04319 8.3785 4.04319H13.4958C14.0481 4.04319 14.4958 4.4909 14.4958 5.04319V12.8894C14.4958 13.4417 14.0481 13.8894 13.4958 13.8894H2.50439C1.95211 13.8894 1.50439 13.4417 1.50439 12.8894V4.04319V3.11059Z","M3.63501 7.66614H12.3647"],
  "plus": ["M8 2V14","M2 8H14"],
  "refresh": ["M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5C9.9001 1.5 11.7001 2.3 13.0001 3.6L14.5001 5.1","M14.4999 1.5V5.1H10.8999"],
  "trash": ["M1.28149 3.88831H14.7187","M5.41602 3.88833V2.47962C5.41602 2.29282 5.52492 2.11366 5.71876 1.98157C5.9126 1.84948 6.17551 1.77527 6.44964 1.77527H9.55053C9.82466 1.77527 10.0876 1.84948 10.2814 1.98157C10.4753 2.11366 10.5842 2.29282 10.5842 2.47962V3.88833","M2.57349 3.88831L3.19366 13.2943C3.21937 13.5502 3.33952 13.7872 3.53065 13.9593C3.72178 14.1313 3.97016 14.2259 4.22729 14.2246H11.7728C12.0299 14.2259 12.2783 14.1313 12.4694 13.9593C12.6605 13.7872 12.7807 13.5502 12.8064 13.2943L13.4266 3.88831","M6.44946 6.98926V11.1238","M9.55054 6.98926V11.1238"],
  "warning": ["M6.87 2.6a1.33 1.33 0 0 1 2.26 0l5.34 9.33A1.33 1.33 0 0 1 13.33 14H2.67a1.33 1.33 0 0 1-1.14-2.07Z","M8 6v3m0 2.33h.01"],
  "workspace": ["M14 12.05c0 .8-.65 1.45-1.46 1.45H3.46C2.65 13.5 2 12.85 2 12.05v-8.1c0-.8.65-1.45 1.46-1.45h2.4c.49 0 .94.24 1.21.65l.5.73c.27.4.73.65 1.21.65h3.76c.8 0 1.46.65 1.46 1.45v6.02Z","M8.7 8.1v3M11.2 8.1v3"],
}

/** 渲染图标：官方图标集与自绘图标共用同一 stroke 风格（1.3，与 DSH medium 一致）。 */
G.Icon = function Icon(props) {
  const name = typeof props.name === 'string' ? props.name : 'warning'
  const size = typeof props.size === 'number' && props.size > 0 ? props.size : 16
  const definition = G.ICON_PATHS[name] ?? G.ICON_PATHS.warning
  const items = Array.isArray(definition) ? definition : [definition]
  const children = []
  items.forEach((item, index) => {
    if (typeof item === 'string') {
      children.push(h('path', { key: index, d: item }))
      return
    }
    if (Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'object' && item[1] !== null) {
      children.push(h(item[0], { key: index, ...item[1] }))
    }
  })
  return h('svg', {
    className: G.classNames('dside-icon', props.className),
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': props['aria-hidden'] === true,
    focusable: 'false',
  }, children)
}


/* ─────────────────────────────── 20-data.js ─────────────────────────────── */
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


/* ─────────────────────────────── 30-project.js ─────────────────────────────── */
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


/* ─────────────────────────────── 40-settings.js ─────────────────────────────── */
/**
 * 40-settings：DSH 设置页里的「项目」分区。
 *
 * 暴露真正生效的设置：
 *   - lang：本插件文案语言；
 *   - projectSidebar：仅右侧栏 / 右侧栏 + 左侧项目面板；
 *   - rightbarView：完整项目页 / 项目树；
 *   - sessionOpen：跳转原生会话 / 项目内嵌对话；
 *   - rememberProject：重新打开 DSH 时回到上次打开的项目；
 *   - projectAutoContext：把项目上下文写进主工作区 AGENTS.local.md。
 */
'use strict'

/** 导航图标：复用侧栏「项目」的堆叠工作区图形。 */
G.SettingsNavIcon = function SettingsNavIcon(props) {
  const size = typeof props?.size === 'number' && props.size > 0 ? props.size : 16
  return h(G.ProjectSidebarIcon, { size, 'aria-hidden': true })
}

/** 一行设置：左侧标签 + 说明，右侧控件（结构对齐 DSH 设置页行）。 */
function settingsRow(titleKey, hintKey, control) {
  return h('div', { className: 'dside-set-row', key: titleKey },
    h('div', { className: 'dside-set-row-text' },
      h('div', { className: 'dside-set-row-label' }, G.t(titleKey)),
      h('div', { className: 'dside-set-row-hint' }, G.t(hintKey))),
    h('div', { className: 'dside-set-row-control' }, control))
}

G.SettingsSection = function SettingsSection() {
  G.useLocaleVersion()
  const settings = G.useSettings()

  /* 记录一次分区挂载（诊断用途，不阻塞渲染）。 */
  useEffect(() => {
    try {
      void G.api('diag.log', { kind: 'settings-section', message: 'mounted' }).catch(() => {})
    } catch {
      /* ignore */
    }
  }, [])

  /* 页面重载后把本地设置重新同步给 Host；Host 状态不持久化，需要客户端推动。 */
  useEffect(() => {
    const settings = G.readSettings()
    void G.api('context.configure', { writableRoots: settings.projectWriteAccess === true }).catch(() => {})
  }, [])

  const update = (patch) => {
    G.writeSettings({ ...G.readSettings(), ...patch })
  }

  const languageOptions = [
    { value: 'auto', label: G.t('settings.langAuto') },
    { value: 'zh', label: G.t('settings.langZh') },
    { value: 'en', label: G.t('settings.langEn') },
  ]

  const sidebarOptions = [
    { value: 'right', label: G.t('settings.projectSidebarRight') },
    { value: 'both', label: G.t('settings.projectSidebarBoth') },
  ]

  const sessionOpenOptions = [
    { value: 'navigate', label: G.t('settings.sessionOpenNavigate') },
    { value: 'embed', label: G.t('settings.sessionOpenEmbed') },
  ]

  const rightbarViewOptions = [
    { value: 'page', label: G.t('settings.rightbarViewPage') },
    { value: 'tree', label: G.t('settings.rightbarViewTree') },
  ]

  return h('div', { className: 'dside-root dside-settings-section' },
    settingsRow('settings.language', 'settings.languageHint', h(G.Select, {
      className: 'dside-select-sm',
      value: settings.lang,
      options: languageOptions,
      onChange: (value) => update({ lang: value }),
    })),
    settingsRow('settings.projectSidebar', 'settings.projectSidebarHint', h(G.Select, {
      className: 'dside-select-sm',
      value: settings.projectSidebar,
      options: sidebarOptions,
      onChange: (value) => update({ projectSidebar: value }),
    })),
    settingsRow('settings.sessionOpen', 'settings.sessionOpenHint', h(G.Select, {
      className: 'dside-select-sm',
      value: settings.sessionOpen,
      options: sessionOpenOptions,
      onChange: (value) => update({ sessionOpen: value }),
    })),
    settingsRow('settings.rightbarView', 'settings.rightbarViewHint', h(G.Select, {
      className: 'dside-select-sm',
      value: settings.rightbarView,
      options: rightbarViewOptions,
      onChange: (value) => update({ rightbarView: value }),
    })),
    settingsRow('settings.projectAutoContext', 'settings.projectAutoContextHint', h(G.Toggle, {
      checked: settings.projectAutoContext === true,
      onChange: (next) => update({ projectAutoContext: next }),
    })),
    settingsRow('settings.projectWriteAccess', 'settings.projectWriteAccessHint', h(G.Toggle, {
      checked: settings.projectWriteAccess === true,
      onChange: (next) => {
        update({ projectWriteAccess: next })
        void G.api('context.configure', { writableRoots: next }).catch((error) => G.toast(G.errorMessage(error)))
      },
    })),
    settingsRow('settings.rememberProject', 'settings.rememberProjectHint', h(G.Toggle, {
      checked: settings.rememberProject === true,
      onChange: (next) => {
        update({ rememberProject: next })
        if (next === true) {
          if (typeof G.openProjectPath === 'string' && G.openProjectPath !== '') G.storage.set('openProjectPath', G.openProjectPath)
        } else {
          G.storage.remove('openProjectPath')
        }
      },
    })))
}


/* ─────────────────────────────── 50-rightbar.js ─────────────────────────────── */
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


/* ─────────────────────────────── 90-conversation.js ─────────────────────────────── */
/**
 * 90-conversation：项目总对话 —— 复用 DSH 官方对话（Factory `conversation.content`）。
 *
 * DSH 的对话包把「对话正文 + 输入框」开放成可复用 Factory（官方子代理在右侧栏的聊天就是用
 * 同一 Factory 实例化的）。本文件按同样的官方用法，把当前会话的对话渲染到项目面板右侧：
 *
 *   main(children: dsh-project.conversation, scope session-maybe)   ← 99-main 注册
 *     └─ G.ProjectConversation（本文件，session 作用域 occupant）
 *          └─ renderFactorySlot('conversation.content', { variant:'embedded', phase, hero },
 *                                { slots: { views: 固定 chat 视图 } })
 *
 * 不复制任何对话实现、不读别的插件 DOM；Factory 不可用时降级为「在对话中打开」。
 */
'use strict'

/** 内嵌对话固定用 Chat 视图（与官方子代理右侧聊天一致）。 */
G.ProjectChatViewModel = function ProjectChatViewModel(props) {
  return props.renderSlot('conversation.session', { view: 'chat' })
}

/** 对话区局部错误边界：对话渲染失败只影响这一栏，不拖垮项目面板。 */
G.ConversationBoundary = class ConversationBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('[dsh-project] project conversation crashed', error, info)
    try {
      void G.api('diag.log', {
        kind: 'project-conv-crash',
        message: String(error?.message ?? error).slice(0, 800),
      }).catch(() => {})
    } catch {
      /* ignore */
    }
  }

  render() {
    if (this.state.failed !== true) return this.props.children
    return h('div', { className: 'dside-project-conv-fallback' },
      h(G.Icon, { name: 'warning', size: 18 }),
      h('p', null, G.t('project.conversationUnavailable')),
      h('p', { className: 'dside-empty-desc' }, G.t('project.conversationUnavailableHint')),
      h(G.Btn, {
        size: 'sm',
        variant: 'outline',
        icon: 'external',
        onClick: () => {
          try {
            const layout = G.ctx === null ? undefined : G.ctx.get('layout')
            layout?.selectPanel?.(null)
          } catch {
            /* ignore */
          }
        },
      }, G.t('project.openInChat')))
  }
}

/** 官方会话已就绪时的真实渲染（只在 session 存在时挂载，保证 hooks 顺序稳定）。 */
function dshProjectConversationReady(props) {
  const { sessionId, useSession, useSessions, useConversation, renderFactorySlot } = props
  const session = useSession((snapshot) => snapshot)
  const conversation = useConversation((snapshot) => snapshot)
  const summaryBlank = useSessions((state) => state.byId[sessionId]?.blank)
  const active = conversation !== undefined && conversation !== null && conversation.activeTargets !== undefined
    ? conversation.activeTargets.size > 0
    : false
  const running = session !== undefined && session !== null && session.running === true
  const blank = session !== undefined && session !== null && session.blank === true
  const awaiting = session !== undefined && session !== null && session.awaitingFirstTurn === true
  const promptAttempted = session !== undefined && session !== null && session.promptAttempted === true
  const openState = session !== undefined && session !== null ? session.openState : undefined
  const shellPhase = active || (!blank && !awaiting) || running
    ? 'active'
    : promptAttempted
      ? 'engaging'
      : 'blank'
  const settling = shellPhase === 'blank' && openState === 'loading' && summaryBlank !== true
  const hero = shellPhase === 'blank' && (openState === 'open' || summaryBlank === true)
  const phase = settling ? 'settling' : hero ? 'hero' : 'active'
  return h('div', { className: 'dside-project-conv-conv' },
    h(G.ConversationBoundary, null,
      renderFactorySlot('conversation.content', {
        variant: 'embedded',
        phase,
        hero,
      }, {
        slots: { views: G.ProjectChatViewModel },
      })))
}

/**
 * `dsh-project.conversation` slot occupant（scope: session-maybe）。
 * props 由 DSH 的 slot 渲染器注入：sessionId / useSession / useSessions / useConversation / renderFactorySlot …
 */
G.ProjectConversation = function ProjectConversation(props) {
  G.useLocaleVersion()
  const sessionId = props !== null && props !== undefined ? props.sessionId : undefined
  const ready = typeof props.renderFactorySlot === 'function'
    && typeof props.useSession === 'function'
    && typeof props.useSessions === 'function'
    && typeof props.useConversation === 'function'
  if (!ready) {
    return h('div', { className: 'dside-project-conv-fallback' },
      h(G.Icon, { name: 'ai', size: 18 }),
      h('p', null, G.t('project.conversationUnavailable')),
      h('p', { className: 'dside-empty-desc' }, G.t('project.conversationUnavailableHint')),
      h(G.Btn, {
        size: 'sm',
        variant: 'outline',
        icon: 'external',
        onClick: () => {
          try {
            const layout = G.ctx === null ? undefined : G.ctx.get('layout')
            layout?.selectPanel?.(null)
          } catch {
            /* ignore */
          }
        },
      }, G.t('project.openInChat')))
  }
  if (sessionId === undefined || sessionId === null) {
    // 会话绑定还没落到这个 slot（retain 生效前的短暂窗口）：不要渲染「新会话」欢迎页，
    // 否则用户可能把消息发到一个并非目标会话的新建会话里。
    return h('div', { className: 'dside-project-conv-loading' },
      h(G.Spinner, { size: 16 }),
      h('span', null, G.t('project.preparing')))
  }
  return h(dshProjectConversationReady, props)
}


/* ─────────────────────────────── 99-main.js ─────────────────────────────── */
/**
 * 99-main：dsh-project 客户端装配。
 *
 * 使用官方扩展点：
 *   1. `main` keyed panel —— 项目主面板与内嵌对话子槽；
 *   2. `sidebar.panellist` —— 可选左侧「项目」入口；
 *   3. `sidebarRightTabs` —— 官方右侧栏项目页/项目树；
 *   4. `settings.section` / `settings.section.icon` —— DSH 设置页「项目」分区。
 *
 * 不注册覆盖层、不改变 DSH 布局、不读写其它插件 DOM。
 */
'use strict'

/** 左侧栏/面板图标：堆叠的工作区（currentColor 线性图标）。 */
G.ProjectSidebarIcon = function ProjectSidebarIcon(props) {
  G.useLocaleVersion()
  const size = typeof props.size === 'number' && props.size > 0 ? props.size : 18
  return h('svg', {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    role: 'img',
    'aria-label': G.t('project.title'),
    'aria-hidden': props['aria-hidden'] === true,
    style: { display: 'block' },
  },
  h('path', { d: 'M8 1.9 13.9 4.6 8 7.3 2.1 4.6z' }),
  h('path', { d: 'M2.1 7.6 8 10.3l5.9-2.7' }),
  h('path', { d: 'M2.1 10.6 8 13.3l5.9-2.7' }))
}

const DSPROJECT_PLUGIN = {
  name: 'dsh-project',
  inject: ['slots', 'locale'],
  apply(ctx) {
    G.ctx = ctx

    try {
      const locale = ctx.get('locale')
      if (locale !== undefined && locale !== null && typeof locale.register === 'function') {
        ctx.effect(() => locale.register(G.NS, LOCALE_DICTS), 'dsh-project: locale dictionaries')
      }
    } catch (error) {
      console.error('[dsh-project] locale registration failed', error)
    }

    ctx.effect(() => G.injectStyles(), 'dsh-project: styles')

    /* 把本地的可写根开关同步给 Host；Host 侧状态不落盘。 */
    try {
      void G.api('context.configure', { writableRoots: G.readSettings().projectWriteAccess === true }).catch(() => {})
    } catch {
      /* Host API 不可用时忽略 */
    }

    /* 主面板 + 内嵌项目对话子槽（由「直接打开会话」模式使用）。 */
    ctx.slots.inject('main', function* registerProjectPanel() {
      yield ctx.slots.register({
        name: 'main',
        key: G.PANEL_KEY,
        locale: G.NS,
        children: { 'dsh-project.conversation': { kind: 'single', scope: 'session-maybe' } },
      }, G.ProjectPanel)
      yield ctx.slots.register({ name: 'dsh-project.conversation', locale: G.NS }, G.ProjectConversation)
    })

    /* 右侧栏项目树（方案 C）。服务不存在时安静跳过。 */
    try {
      const disposeRightbar = G.setupProjectRightbar(ctx)
      if (typeof disposeRightbar === 'function') ctx.effect(() => disposeRightbar, 'dsh-project: rightbar')
    } catch (error) {
      console.warn('[dsh-project] right sidebar setup skipped', error)
    }

    /* 左侧栏入口：仅右侧栏模式隐藏；右侧栏 + 左侧项目面板时显示。 */
    try {
      const disposeNav = G.setupProjectNav(ctx)
      if (typeof disposeNav === 'function') ctx.effect(() => disposeNav, 'dsh-project: nav')
    } catch (error) {
      console.warn('[dsh-project] sidebar nav setup skipped', error)
    }

    /* DSH 设置页：独立的「项目」分区。 */
    try {
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: G.NS,
        order: 40,
        label: () => G.t('settings.title'),
        locale: G.NS,
      }, G.SettingsSection))
      ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
        name: 'settings.section.icon',
        id: G.NS,
        order: 40,
        label: () => G.t('settings.title'),
        locale: G.NS,
      }, G.SettingsNavIcon))
    } catch (error) {
      console.warn('[dsh-project] settings section registration skipped', error)
    }

  },
}

/* 浏览器控制台调试句柄（只读句柄，不改变插件注册）。 */
try {
  if (typeof window !== 'undefined') {
    window.__DSH_PROJECT__ = { version: G.BUILD, G, plugin: DSPROJECT_PLUGIN }
  }
} catch {
  /* 只读 window 环境忽略 */
}

return DSPROJECT_PLUGIN

  },
})
