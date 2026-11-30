/** Fixed nav. Its theme follows html[data-nav], set from whichever section sits under it. */
export default function Nav() {
  return (
    <header className="nav">
      <div className="l">
        <a className="logo" href="#top" aria-label="Vanta home"><svg viewBox="0 0 24 24" aria-hidden><path d="M3 4h4.2L12 15.6 16.8 4H21l-7.4 16h-3.2z" /></svg></a>
        <button className="menu" type="button">Menu</button>
      </div>
      <div className="r">
        <span className="muted-note">Visuals are illustrative only</span>
        <a className="pill" href="#finale-cta">Launch a Fund</a>
      </div>
    </header>
  );
}
