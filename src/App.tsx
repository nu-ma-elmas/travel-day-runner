function App() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#main-content">Travel Day Runner</a>
      </header>
      <main id="main-content">
        <section className="hero" aria-labelledby="page-title">
          <p className="eyebrow">Vite Static template</p>
          <h1 id="page-title">Travel Day Runner</h1>
          <p className="description">すでに作成済みの1日旅行計画を、旅行当日に迷わず実行するためのスマートフォン向けWebアプリ。</p>
          <p>
            Deadline-Driven Lightweight SDD keeps a 24-hour MVP focused: settle the
            smallest complete experience before implementation, then retain every
            quality gate.
          </p>
          <a className="primary-action" href="#initialize-project">
            View the first step
          </a>
        </section>

        <section id="initialize-project" className="next-step" aria-labelledby="next-step-title">
          <h2 id="next-step-title">Start with project initialization</h2>
          <p>
            In Codex CLI, run <code>$initialize-project</code> to apply the app name,
            description, repository settings, and selected profile safely.
          </p>
        </section>
      </main>
      <footer>
        <p>Scope first. Quality stays.</p>
      </footer>
    </>
  )
}

export default App
