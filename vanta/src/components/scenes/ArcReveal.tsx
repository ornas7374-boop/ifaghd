'use client';
import { useRef } from 'react';
import { E, lerp, seg, op, tf, css, fmt } from '@/lib/math';
import { useStageFrame } from '../stage/StageContext';
import GlowRing from '../ui/GlowRing';
import SpeedStreaks, { type StreaksHandle } from '../ui/SpeedStreaks';
import Earnings from './Earnings';

/**
 * TRANSITION 3 → 4 + SCENE 4 — horizon arc wipe. A huge haze disc slides in from the left (its edge is
 * the arc); the GlowRing rides the same circle; speed streaks follow scroll velocity; then the earnings
 * counter scrubs $100,000 → $10,000,000 as subscribers scrub 300 → 50,000.
 */
export default function ArcReveal() {
  const mount = useRef<HTMLDivElement>(null), haze = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  const e4 = useRef<HTMLDivElement>(null), cap4 = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null);
  const streaks = useRef<StreaksHandle>(null);
  const R = useRef(1);

  useStageFrame(({ s, t3, s4, t4, W, H, MOB, RM, dt, vel }) => {
    op(mount.current, E.sm(seg(t3, 0, 0.5)));
    tf(mount.current, `scale(${lerp(1.08, 1, seg(t3, 0, 1)).toFixed(4)})`);
    const edge = lerp(-0.06 * W, (MOB ? 0.7 : 0.6) * W, E.expo(seg(t3, 0.05, 0.95)));
    const r = R.current, acy = H * 1.35;
    const acx = edge - Math.sqrt(Math.max(0, r * r - (acy - H * 0.5) ** 2));
    const t = `translate3d(${(acx - r).toFixed(1)}px,${(acy - r).toFixed(1)}px,0)`;
    tf(haze.current, t); tf(ring.current, t);
    op(haze.current, t3 > 0 ? 0.85 : 0);
    op(ring.current, seg(t3, 0, 0.06));
    const so = RM ? 0 : seg(t3, 0, 0.15) * (1 - seg(t4, 0, 0.4)) * 0.9;
    op(wrap.current?.querySelector('canvas'), so);
    if (so > 0.01) streaks.current?.draw(dt, 260 + Math.abs(vel) * 0.9);

    const in4 = E.p3o(seg(t3, 0.7, 1));
    op(e4.current, in4); tf(e4.current, `translate3d(0,${(1 - in4) * 24}px,0)`);
    if (s > 360) {
      const subs = 300 * (50000 / 300) ** s4, earn = 1e5 * 100 ** (Math.log(subs / 300) / Math.log(50000 / 300));
      const subsR = subs < 1000 ? Math.round(subs / 10) * 10 : Math.round(subs / 100) * 100;
      const amt = e4.current!.querySelector('.amt')!, sb = e4.current!.querySelector('.subs')!;
      const a = fmt(earn < 1e6 ? Math.round(earn / 1000) * 1000 : Math.round(earn / 10000) * 10000), b = fmt(subsR);
      if (amt.textContent !== a) amt.textContent = a;
      if (sb.textContent !== b) sb.textContent = b;
      tf(e4.current!.querySelector<HTMLElement>('.knob'), `translateX(${((0.08 + 0.84 * s4) * 86).toFixed(1)}px)`);
    }
    op(cap4.current, seg(s4, 0.85, 0.95));
  }, ({ W, H }) => {
    const r = Math.max(1.4 * W, 1.9 * H); R.current = r;
    for (const el of [haze.current, ring.current]) { css(el, 'width', `${2 * r}px`); css(el, 'height', `${2 * r}px`); }
    streaks.current?.resize(W, H);
  });

  return (
    <>
      <div ref={mount} className="layer mountains" />
      <div className="layer overflow-hidden">
        <div ref={haze} className="haze-disc" />
        <GlowRing ref={ring} className="arc-ring" style={{ opacity: 0 }} />
      </div>
      <div ref={wrap} className="layer"><SpeedStreaks ref={streaks} /></div>
      <Earnings ref={e4} className="e4" amount="100,000" subs="300" />
      <div ref={cap4} className="right-cap">This is where it gets fun.</div>
    </>
  );
}
