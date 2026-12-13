import "./auth.css";

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <aside className="auth-art" aria-label="About HeyChat">
          <div className="auth-art-copy">
            <p>Real-time conversations.</p>
            <span>Chat with friends, share files, and ask HeyAI.</span>
          </div>
        </aside>
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-inner">
            <div className="auth-brand">
              <img src="/heychat.svg" width="36" height="36" alt="" />
              <span>HeyChat</span>
            </div>
            <h1 id="auth-title">{title}</h1>
            <p className="auth-description">{description}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
