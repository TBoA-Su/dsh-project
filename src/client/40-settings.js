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
