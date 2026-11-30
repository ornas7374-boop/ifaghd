'use client';
import GlowRing from '../effects/GlowRing';
import SpeedStreaks from '../effects/SpeedStreaks';
import Earnings from './Earnings';

/**
 * TRANSITION 3 → 4 + SCENE 4 — Horizon arc wipe. Haze layer is clip-path: circle(); the GlowRing tracks its edge.
 */
export default function ArcReveal() {
  return (
    <>
      <div data-layer="mount" className="layer z-[4] overflow-hidden" style={{ opacity: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/arc-mountains.jpg" alt="Dramatic rocky mountains at dusk" className="mount-img absolute inset-0 h-full w-full object-cover" />
        <div className="vignette pointer-events-none absolute inset-0" />
        <div className="static-only absolute inset-0 bg-gradient-to-r from-[#d9d6cf] via-[#d9d6cf]/85 to-transparent" />
        <div className="static-only"><Earnings tone="dark" cls="" amount="10,000,000" subs="50,000" /></div>
        <div className="static-only absolute bottom-8 right-4 text-right text-[24px] font-medium tracking-[-0.03em] text-snow">This is where<br />it gets fun.</div>
      </div>
      <div data-layer="haze" className="layer full-only z-[5]" style={{ clipPath: 'circle(0px at -20% 130%)' }}>
        <div className="absolute inset-0 bg-haze/[.85] backdrop-blur-[6px]" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_40%,rgba(255,255,255,.55),transparent)]" />
        <Earnings tone="dark" cls="arc-earn" amount="100,000" subs="300" />
      </div>
      <div className="arc-ring full-only pointer-events-none absolute left-0 top-0 z-[6]" style={{ opacity: 0 }}>
        <GlowRing className="h-full w-full" />
      </div>
      <div className="arc-streaks full-only pointer-events-none absolute inset-0 z-[7]"><SpeedStreaks /></div>
      <div className="arc-cap full-only absolute bottom-8 right-4 z-[8] text-right text-[clamp(22px,2.2vw,32px)] font-medium tracking-[-0.03em] text-snow md:right-8" style={{ opacity: 0 }}>
        This is where<br />it gets fun.
      </div>
    </>
  );
}
