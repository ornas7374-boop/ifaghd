'use client';
import { useRef } from 'react';
import { E, lerp, seg, op, tf } from '@/lib/math';
import { useStageFrame } from '../stage/StageContext';

/**
 * TRANSITION 4 → LIGHT — "Shrink to Card". The whole stage scales 1 → .86 and lifts 10vh; rounded corners
 * and the light page around it fade in (opacity only, no animated border-radius); the take-off row appears.
 */
export default function ShrinkToCard({ children }: { children: React.ReactNode }) {
  const card = useRef<HTMLDivElement>(null), light = useRef<HTMLDivElement>(null), foot = useRef<HTMLDivElement>(null);
  useStageFrame(({ t4, H }) => {
    const sk = E.expo(t4), sc = lerp(1, 0.86, sk);
    tf(card.current, `translate3d(0,${(-0.1 * H * sk).toFixed(2)}px,0) scale(${sc.toFixed(4)})`);
    op(light.current, sk);
    card.current!.querySelectorAll<HTMLElement>(':scope > .corner').forEach((c) => op(c, sk));
    op(foot.current, seg(t4, 0.4, 0.9));
    const sec = card.current!.closest('section');
    if (sec) sec.dataset.nav = t4 < 0.5 ? 'dark' : 'light';
  });
  return (
    <>
      <div ref={light} className="stage-light" />
      <div ref={card} className="card">
        {children}
        <div ref={foot} className="takeoff"><h3>It&apos;s your time to take off</h3><span className="stat-pill"><span className="dot" />+38.2% avg. top-fund return*</span></div>
        <div className="corner tl" /><div className="corner tr" /><div className="corner bl" /><div className="corner br" />
      </div>
    </>
  );
}
