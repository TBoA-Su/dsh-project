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
