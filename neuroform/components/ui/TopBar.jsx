'use client';

export default function TopBar() {
  return (
    <header className="topbar">
      <a href="#" className="anton logo">NEUROFORM</a>
      <div className="mid mono">
        <span>WEARABLE SYSTEM</span>
        <span>EST. 2026</span>
      </div>
      <div className="right mono">
        <button className="icon-btn hide-m" aria-label="Sound">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 10v4M8 7v10M13 4v16M18 9v6M22 11v2" /></svg>
        </button>
        <button className="icon-btn" aria-label="Menu">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 8h16M4 16h16" /></svg>
        </button>
        <a className="pill mono" href="mailto:hello@neuroform.io">GET IN TOUCH</a>
      </div>
    </header>
  );
}
