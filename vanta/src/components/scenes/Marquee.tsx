'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { scrollState } from '@/lib/scroll';
import { investors } from '@/lib/data';

/** SCENE 8 — infinite name marquee. 40px/s base, scroll velocity adds a lerped boost, direction follows scroll. */
export default function Marquee() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    let x = 0, boost = 0, dir = 1, lastY = scrollY;
    const tick = (_t: number, dt: number) => {
      const v = scrollState.lenis ? scrollState.velocity : scrollY - lastY; lastY = scrollY;
      if (Math.abs(v) > 0.2) dir = v > 0 ? 1 : -1;
      boost += (Math.min(Math.abs(v) * 25, 900) - boost) * 0.06;
      const half = el.scrollWidth / 2;
      x -= ((40 + boost) * dir * dt) / 1000;
      if (x <= -half) x += half; if (x > 0) x -= half;
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  const row = [...investors, ...investors];
  return (
    <section data-nav="light" className="overflow-hidden border-y border-black/10 bg-bg-light py-10 text-ink" aria-label="Investors on Vanta">
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((p, i) => (
              <span key={`${k}-${i}`} className="inv-item flex items-center whitespace-nowrap pr-6 text-[clamp(36px,4vw,56px)] font-medium tracking-[-0.04em]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/investors/${p.img}.jpg`} alt="" className="inv-photo mr-4 h-[0.95em] w-[0.95em] rounded-full object-cover" />
                {p.name},
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
