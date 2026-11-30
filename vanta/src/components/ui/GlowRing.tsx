import { forwardRef } from 'react';

/**
 * GLOW RING — 1.5px white circle + 12px glow + soft outer bloom. A plain element positioned and sized
 * by its owner, moved with transform only (no animated clip-path or SVG attributes).
 */
const GlowRing = forwardRef<HTMLDivElement, { className?: string; style?: React.CSSProperties }>(function GlowRing({ className = '', style }, ref) {
  return (
    <div ref={ref} className={`glow-ring ${className}`} style={style} aria-hidden>
      <div className="bloom" />
      <div className="line" />
    </div>
  );
});
export default GlowRing;
