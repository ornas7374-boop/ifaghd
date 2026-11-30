'use client';
import HalftoneShader from '../effects/HalftoneShader';
import MiniCard from '../ui/MiniCard';
import { tickers } from '@/lib/data';

// Card slots around the head (px offsets from head centre, z depth, base rotateY)
export const HERO_CARDS = [
  { x: -330, y: -150, z: 120, ry: 18, ...tickers[0] },
  { x: -380, y: 40, z: -60, ry: 24, ...tickers[1] },
  { x: -250, y: 200, z: 200, ry: 14, ...tickers[2] },
  { x: 250, y: -200, z: -120, ry: -20, ...tickers[3] },
  { x: 330, y: -20, z: 160, ry: -24, ...tickers[4] },
  { x: 260, y: 190, z: 40, ry: -16, ...tickers[5] },
  { x: -60, y: -300, z: -220, ry: 4, ...tickers[6] },
  { x: 40, y: 300, z: -180, ry: -6, ...tickers[7] },
];

/** SCENE 1 — HERO. Face assembles from halftone dots; glass cards orbit the head in 3D. */
export default function Hero() {
  return (
    <div data-layer="hero" className="layer z-[1] bg-bg-dark">
      <div className="hero-img absolute inset-0">
        <HalftoneShader id="hero" src="/media/hero-portrait.jpg" size={[1376, 768]} fallbackHalftone="/media/hero-halftone.png"
          alt="Side-lit portrait of a man looking up and to the right" initial={{ cell: 24, dropout: 0.8, focusX: 0.62 }} />
      </div>

      {/* 3D card orbit, anchored to the head (positioned in JS from the cover mapping) */}
      <div className="hero-anchor full-only pointer-events-none absolute left-[64%] top-[42%] h-0 w-0" style={{ perspective: '1200px' }}>
        <div className="hero-parallax" style={{ transformStyle: 'preserve-3d' }}>
          <div className="hero-orbit" style={{ transformStyle: 'preserve-3d' }}>
            {HERO_CARDS.map((c, i) => (
              <div key={c.t} className="hero-slot absolute" style={{ transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px) rotateY(${c.ry}deg) translate(-50%, -50%)`, transformStyle: 'preserve-3d' }}>
                <div className="hero-fly" style={{ transformStyle: 'preserve-3d' }}>
                  <div className="hero-float"><div className="hero-card"><MiniCard t={c.t} c={c.c} seed={i + 3} /></div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hero-copy absolute left-4 top-[22vh] max-w-[440px] md:left-8">
        <h1 className="headline reveal-lines text-snow">Instant access to the world&rsquo;s capital.</h1>
        <p className="reveal-lines mt-5 max-w-[340px] text-body text-snow-muted">Follow the strategies of proven investors, or launch your own fund in minutes and get paid by every subscriber.</p>
        <div className="hero-tabs mt-8 flex gap-1 text-[11px] font-medium tracking-[0.14em] text-snow-muted">
          {['LIST', 'VOTE', 'APPS', 'SPLIT'].map((t, i) => (
            <span key={t} className={`rounded-full px-3 py-1.5 ${i === 0 ? 'bg-white/10 text-snow' : ''}`}>{t}</span>
          ))}
        </div>
      </div>

      <div className="hero-wordmark absolute bottom-6 left-4 overflow-hidden md:left-8">
        <div className="hero-wordmark-inner text-[clamp(88px,11vw,168px)] font-medium leading-[0.85] tracking-[-0.06em] text-snow">Vanta</div>
      </div>
      <div className="vignette pointer-events-none absolute inset-0" />
    </div>
  );
}
