import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { WorkbenchShell } from '../components/WorkbenchShell'
import { agents, upcomingAgents } from '../data/agents'

export function HomePage() {
  return (
    <WorkbenchShell
      eyebrow="机器人工作台"
      title="把你最常用、最值钱的机器人都放进一个入口。"
      intro="首页负责快速分流，你可以先判断任务类型，再进入对应机器人。V1 先强调清晰结构和可扩展性，不做花哨但空心的假平台感。"
    >
      <section className="panel-grid" id="agents">
        <section className="panel panel--wide">
          <div className="section-heading">
            <p className="label">精选机器人</p>
            <h3 className="section-title">两个主力工作区，各自服务不同场景。</h3>
          </div>

          <div className="agent-grid">
            {agents.map((agent) => (
              <article
                key={agent.slug}
                className="agent-card"
                style={
                  {
                    '--agent-glow': agent.accentTheme.glow,
                    '--agent-line': agent.accentTheme.line,
                    '--agent-panel': agent.accentTheme.panel,
                    '--agent-chip': agent.accentTheme.chip,
                  } as CSSProperties
                }
              >
                <div className="agent-card__header">
                  <p className="label">{agent.category}</p>
                  <span className="status-pill">已启用</span>
                </div>
                <h3>{agent.name}</h3>
                <p className="agent-card__tagline">{agent.tagline}</p>
                <p className="agent-card__description">{agent.description}</p>
                <div className="chip-row">
                  {agent.tags.map((tag) => (
                    <span className="chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="agent-card__footer">
                  <Link className="button button--secondary" to={`/agents/${agent.slug}`}>
                    查看详情
                  </Link>
                  <Link className="button" to={`/agents/${agent.slug}/start`}>
                    {agent.startCtaLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">快捷入口</p>
            <h3 className="section-title">直接进入你此刻要用的工作区。</h3>
          </div>
          <div className="action-stack">
            {agents.map((agent) => (
              <Link className="action-card" to={`/agents/${agent.slug}/start`} key={agent.slug}>
                <span>{agent.name}</span>
                <strong>{agent.startCtaLabel}</strong>
              </Link>
            ))}
          </div>
        </section>
      </section>

      <section className="panel-grid panel-grid--lower">
        <section className="panel">
          <div className="section-heading">
            <p className="label">为什么这样设计</p>
            <h3 className="section-title">新增机器人靠配置扩展，不靠重写页面。</h3>
          </div>
          <ul className="bullet-list">
            <li>每个机器人都由一份配置驱动，卡片、详情页和开始页会同步生成。</li>
            <li>首页保持桌面优先的信息密度，方便你快速识别和切换任务。</li>
            <li>后续可以继续接表单、聊天面板或外部 skill，而不用打断现在的路由结构。</li>
          </ul>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">即将加入</p>
            <h3 className="section-title">给下一批专业机器人预留的位置。</h3>
          </div>
          <div className="coming-soon-grid">
            {upcomingAgents.map((agent) => (
              <article className="coming-card" key={agent.name}>
                <p className="label">敬请期待</p>
                <h3>{agent.name}</h3>
                <p>{agent.note}</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </WorkbenchShell>
  )
}
