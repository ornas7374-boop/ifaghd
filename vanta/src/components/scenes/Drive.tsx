'use client';
import { useRef } from 'react';
import { E, seg, op, tf } from '@/lib/math';
import { useStageFrame } from '../stage/StageContext';
import Earnings from './Earnings';

/**
 * SCENE 3 — THE DRIVE. The footage itself is media/drive.mp4 rendered as a Three.js VideoTexture by the
 * compositor (dither-in, 8px → 0 horizontal motion blur, ±1.5px camera shake — see DitherShader).
 * This component owns the overlay copy, which rises when the colour returns.
 */
export default function Drive() {
  const e3 = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  useStageFrame(({ t2, t3 }) => {
    const in3 = E.p3o(seg(t2, 0.85, 1)), out3 = seg(t3, 0.12, 0.35);
    op(e3.current, in3 * (1 - out3)); tf(e3.current, `translate3d(0,${(1 - in3) * 24}px,0)`);
    op(cap.current, in3 * (1 - out3));
  });
  return (
    <>
      <Earnings ref={e3} className="e3" amount="100,000" subs="300" />
      <div ref={cap} className="caption" style={{ opacity: 0 }}><span className="mask-line"><span>Monetize your strategy.</span></span></div>
    </>
  );
}
