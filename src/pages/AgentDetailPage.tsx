import { Link, useParams } from 'react-router-dom'
import { WorkbenchShell } from '../components/WorkbenchShell'
import { getAgentBySlug } from '../data/agents'

export function AgentDetailPage() {
  const { slug = '' } = useParams()
  const agent = getAgentBySlug(slug)

  if (!agent) {
    return (
      <WorkbenchShell
        eyebrow="路由不存在"
        title="这个机器人入口还没有建立。"
        intro="返回总览页，重新选择一个可用工作区。"
      >
        <section className="panel">
          <Link className="button" to="/">
            返回总览
          </Link>
        </section>
      </WorkbenchShell>
    )
  }

  return (
    <WorkbenchShell eyebrow={agent.category} title={agent.name} intro={agent.tagline}>
      <section className="panel-grid">
        <section className="panel panel--wide">
          <div className="section-heading">
            <p className="label">适用说明</p>
            <h3 className="section-title">{agent.description}</h3>
          </div>

          <div className="detail-columns">
            <div>
              <h4>适合场景</h4>
              <ul className="bullet-list">
                {agent.idealFor.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>输出预期</h4>
              <ul className="bullet-list">
                {agent.outputPromise.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">使用入口</p>
            <h3 className="section-title">先进入专属开始页，再按结构化方式投入使用。</h3>
          </div>
          <Link className="button button--block" to={`/agents/${agent.slug}/start`}>
            {agent.startCtaLabel}
          </Link>
        </section>
      </section>

      <section className="panel-grid panel-grid--lower">
        <section className="panel">
          <div className="section-heading">
            <p className="label">推荐输入</p>
          </div>
          <div className="prompt-stack">
            {agent.sampleInputs.map((sample) => (
              <article className="prompt-card" key={sample}>
                <p>{sample}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">核心能力</p>
          </div>
          <ul className="bullet-list">
            {agent.capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">能力边界</p>
          </div>
          <ul className="bullet-list">
            {agent.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </section>
    </WorkbenchShell>
  )
}
