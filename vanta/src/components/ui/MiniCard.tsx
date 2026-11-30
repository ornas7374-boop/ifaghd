import { linePath, walk } from '@/lib/data';

/** Glass trading card: ticker, % change, mini chart. */
export default function MiniCard({ t, c, seed, w = 168 }: { t: string; c: number; seed: number; w?: number }) {
  const up = c >= 0;
  const pts = walk(seed, 26, up ? 1 : -1);
  const d = linePath(pts, 140, 44);
  return (
    <div className="glass rounded-[16px] p-3 text-[11px] shadow-[0_20px_60px_rgba(0,0,0,.45)]" style={{ width: w }}>
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-semibold tracking-wide text-white">
          <i className="grid h-4 w-4 place-items-center rounded-full bg-white/15 text-[8px] not-italic">{t[0]}</i>{t}
        </span>
        <span className={`tnum ${up ? 'text-up' : 'text-down'}`}>{up ? '+' : ''}{c.toFixed(2)}%</span>
      </div>
      <svg viewBox="0 0 140 44" className="h-11 w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`mg${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={up ? '#34D27B' : '#FF4D4D'} stopOpacity=".35" />
            <stop offset="1" stopColor={up ? '#34D27B' : '#FF4D4D'} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L140,44 L0,44 Z`} fill={`url(#mg${seed})`} />
        <path d={d} fill="none" stroke={up ? '#34D27B' : '#FF4D4D'} strokeWidth="1.4" style={{ filter: `drop-shadow(0 0 4px ${up ? 'rgba(52,210,123,.8)' : 'rgba(255,77,77,.7)'})` }} />
      </svg>
      <div className="mt-1 flex justify-between text-[9px] text-white/40"><span>1D</span><span className="tnum">${(120 + seed * 37.3).toFixed(2)}</span></div>
    </div>
  );
}
