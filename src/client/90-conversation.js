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
