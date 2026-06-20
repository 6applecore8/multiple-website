import { Link, useParams } from 'react-router-dom'
import { WorkbenchShell } from '../components/WorkbenchShell'
import { WritingKnowledgeBase } from '../components/WritingKnowledgeBase'
import { getAgentBySlug } from '../data/agents'

export function AgentStartPage() {
  const { slug = '' } = useParams()
  const agent = getAgentBySlug(slug)

  if (!agent) {
    return (
      <WorkbenchShell
        eyebrow="路由不存在"
        title="这个开始页还没有接到可用机器人。"
        intro="请返回总览，重新选择一个已启用的工作区。"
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
    <WorkbenchShell
      eyebrow="开始使用"
      title={`开始使用${agent.name}`}
      intro={agent.openingPrompt}
    >
      {agent.knowledgeBase ? <WritingKnowledgeBase config={agent.knowledgeBase} /> : null}

      <section className="panel-grid">
        <section className="panel panel--wide">
          <div className="section-heading">
            <p className="label">推荐输入</p>
            <h3 className="section-title">尽量把素材带够，这样机器人的输出才会更具体。</h3>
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
            <p className="label">当前输出</p>
          </div>
          <ul className="bullet-list">
            {agent.outputPromise.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </section>

      <section className="panel-grid panel-grid--lower">
        <section className="panel">
          <div className="section-heading">
            <p className="label">后续接入位</p>
          </div>
          <ul className="bullet-list">
            {agent.futureSurfaces.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="section-heading">
            <p className="label">V1 说明</p>
          </div>
          <p className="soft-copy">
            这里现在还是一个结构化入口页，还不是实时聊天系统。这样设计是为了以后接入真实提示词、工具链或外部会话时，不需要重新改路由形态。
          </p>
          <div className="inline-actions">
            <Link className="button button--secondary" to={`/agents/${agent.slug}`}>
              查看详情
            </Link>
            <Link className="button" to="/">
              返回工作台
            </Link>
          </div>
        </section>
      </section>
    </WorkbenchShell>
  )
}
