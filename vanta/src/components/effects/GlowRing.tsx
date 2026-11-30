/**
 * GLOWING ARC / RING — 1.5px white stroke + drop-shadow 0 0 12px rgba(255,255,255,.6) + soft outer bloom.
 * Rendered as a circle in a viewBox; position/size from the parent.
 */
export default function GlowRing({ className = '', id, bloom = true, stroke = 1.5 }: { className?: string; id?: string; bloom?: boolean; stroke?: number }) {
  return (
    <svg id={id} className={`pointer-events-none overflow-visible ${className}`} viewBox="0 0 100 100" aria-hidden>
      {bloom && <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="10" vectorEffect="non-scaling-stroke" style={{ filter: 'blur(14px)' }} />}
      <circle cx="50" cy="50" r="49" fill="none" stroke="#fff" strokeWidth={stroke} vectorEffect="non-scaling-stroke"
        style={{ filter: 'drop-shadow(0 0 12px rgba(255,255,255,.6)) drop-shadow(0 0 2px rgba(255,255,255,.9))' }} />
    </svg>
  );
}
