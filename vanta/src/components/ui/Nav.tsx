'use client';

/** Fixed nav. Theme flips via [data-nav-theme] on <html> (set by ScrollTriggers in Experience). */
export default function Nav() {
  return (
    <header className="nav fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-4 py-4 md:px-8 md:py-6">
      <div className="flex items-center gap-3">
        <a href="#top" aria-label="Vanta home" className="nav-logo grid h-9 w-9 place-items-center rounded-full transition-colors duration-500">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M2 3h3.2L8 10.2 10.8 3H14L9.4 13H6.6z" fill="currentColor" /></svg>
        </a>
        <button className="nav-text text-[14px] font-medium tracking-[-0.01em] transition-colors duration-500">Menu</button>
      </div>
      <div className="flex items-center gap-5">
        <span className="nav-muted hidden text-[13px] transition-colors duration-500 md:inline">Visuals are illustrative only</span>
        <a href="#launch" className="nav-cta pill-btn">Launch a Fund</a>
      </div>
    </header>
  );
}
