'use client';
import { useEffect, useRef } from 'react';
import { gsap, reducedMotion } from '@/lib/gsap';
import { scrollState } from '@/lib/scroll';
import { NAMES } from '@/lib/data';

/** SCENE 8 — infinite name marquee: 40px/s base + a lerped scroll-velocity boost; direction follows scroll. */
export default function Marquee() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const el = track.current!;
    let x = 0, boost = 0, visible = false, half = el.scrollWidth / 2;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; half = el.scrollWidth / 2; });
    io.observe(el);
    const tick = (_t: number, dtMs: number) => {
      if (!visible) return;
      const dt = Math.min(0.05, dtMs / 1000);
      boost += (Math.min(1400, Math.abs(scrollState.velocity) * 0.5) - boost) * 0.08;
      x -= (40 + boost) * scrollState.dir * dt;
      if (half > 0) { if (x < -half) x += half; if (x > 0) x -= half; }
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); };
  }, []);
  const row = NAMES.map((n, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <span key={n} className="mi"><img src={`media/investor-${(i % 3) + 1}.webp`} alt="" />{n},</span>
  ));
  return (
    <section className="light" style={{ paddingBottom: 40 }} data-nav="light" aria-label="Investors on Vanta">
      <div className="marq"><div ref={track} className="marq-track">{row}<span className="contents" aria-hidden>{row}</span></div></div>
    </section>
  );
}
