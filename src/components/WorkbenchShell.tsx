import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type WorkbenchShellProps = {
  eyebrow: string
  title: string
  intro: string
  children: ReactNode
}

export function WorkbenchShell({
  eyebrow,
  title,
  intro,
  children,
}: WorkbenchShellProps) {
  return (
    <div className="shell">
      <aside className="shell__rail">
        <div className="rail-card rail-card--brand">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="brand-title">私人机器人工作台</h1>
          <p className="rail-copy">
            一个以桌面端为主的私人机器人入口，专门放你真正会反复使用的高价值助手。
          </p>
        </div>

        <nav className="rail-card rail-card--nav" aria-label="主导航">
          <Link className="rail-link" to="/">
            总览
          </Link>
          <a className="rail-link rail-link--muted" href="/#agents">
            机器人
          </a>
          <a className="rail-link rail-link--muted" href="#notes">
            说明
          </a>
        </nav>

        <div className="rail-card rail-card--note" id="notes">
          <p className="label">工作台说明</p>
          <p className="rail-copy">
            第一版先把结构、入口和知识沉淀方式搭稳，后面再往上接真实对话能力与工作流。
          </p>
        </div>
      </aside>

      <main className="shell__main">
        <header className="hero-panel">
          <div>
            <p className="label">{eyebrow}</p>
            <h2 className="page-title">{title}</h2>
          </div>
          <p className="page-intro">{intro}</p>
        </header>

        {children}
      </main>
    </div>
  )
}
