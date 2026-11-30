import { smoothPath, walk } from '@/lib/data';

const Status = ({ dark = true }: { dark?: boolean }) => (
  <div className={`flex items-center justify-between px-7 pt-4 text-[15px] font-semibold ${dark ? 'text-white' : 'text-black'}`}>
    <span>9:41</span>
    <span className="flex items-center gap-1.5">
      <i className="block h-[10px] w-[16px] rounded-[2px] border border-current not-italic opacity-80" />
    </span>
  </div>
);

const Logo = ({ l, bg }: { l: string; bg: string }) => (
  <span className="grid h-10 w-10 place-items-center rounded-full text-[14px] font-semibold text-white" style={{ background: bg }}>{l}</span>
);

/** Dark portfolio — balance $1,826, green area chart, positions. 390×844 design size. */
export function PortfolioScreen() {
  const pts = walk(11, 40, 1);
  const d = smoothPath(pts, 390, 170);
  return (
    <div className="flex h-full w-full flex-col bg-[#070707] text-white">
      <Status />
      <div className="px-6 pt-6">
        <div className="text-[15px] text-white/50">Portfolio</div>
        <div className="tnum mt-1 text-[52px] font-light tracking-[-0.04em]">$1,826<span className="text-white/40">.40</span></div>
        <div className="tnum text-[15px] text-up">▲ $214.20 (13.3%) <span className="text-white/40">all time</span></div>
      </div>
      <svg viewBox="0 0 390 190" className="mt-6 w-full" aria-hidden>
        <defs>
          <linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34D27B" stopOpacity=".45" /><stop offset="1" stopColor="#34D27B" stopOpacity="0" /></linearGradient>
        </defs>
        <path d={`${d} L390,190 L0,190 Z`} fill="url(#pf)" />
        <path d={d} fill="none" stroke="#34D27B" strokeWidth="2.5" style={{ filter: 'drop-shadow(0 0 6px rgba(52,210,123,.9))' }} />
      </svg>
      <div className="mx-6 mt-3 flex justify-between rounded-full bg-white/[.06] p-1 text-[13px] text-white/50">
        {['1D', '1W', '1M', '1Y', 'ALL'].map((x) => <span key={x} className={`rounded-full px-3.5 py-1.5 ${x === '1M' ? 'bg-white/15 text-white' : ''}`}>{x}</span>)}
      </div>
      <div className="mt-6 px-6 text-[13px] text-white/40">Positions</div>
      {[['NVDA', 'NVIDIA', '$642.18', '+4.8%', '#2a7a3b'], ['AAPL', 'Apple', '$511.90', '+1.3%', '#333'], ['TSLA', 'Tesla', '$402.55', '-2.1%', '#8a1f1f'], ['PLTR', 'Palantir', '$269.77', '+6.4%', '#1d2b4a']].map(([t, n, v, c, bg]) => (
        <div key={t} className="mx-6 flex items-center gap-3 border-b border-white/[.06] py-3.5">
          <Logo l={t[0]} bg={bg} />
          <div className="flex-1"><div className="text-[16px] font-medium">{t}</div><div className="text-[13px] text-white/40">{n}</div></div>
          <div className="tnum text-right"><div className="text-[16px]">{v}</div><div className={`text-[13px] ${c.startsWith('-') ? 'text-down' : 'text-up'}`}>{c}</div></div>
        </div>
      ))}
    </div>
  );
}

/** Red creator profile. */
export function ProfileScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-[#120606] text-white">
      <div className="relative h-[46%] bg-[radial-gradient(120%_90%_at_50%_0%,#ff4d4d_0%,#b3121b_45%,#2a0507_100%)]">
        <Status />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center translate-y-1/2">
          <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-[#120606] bg-cover bg-center" style={{ backgroundImage: 'url(/media/creators/brooker.jpg)' }} />
        </div>
      </div>
      <div className="mt-16 px-6 text-center">
        <div className="text-[26px] font-medium tracking-[-0.03em]">Brooker Belcourt</div>
        <div className="mt-1 text-[14px] text-white/50">Value investor · 1,154 subscribers</div>
        <div className="mt-6 grid grid-cols-3 gap-2 text-left">
          {[['1Y', '+38.2%'], ['AUM', '$5M'], ['Fee', '$19/mo']].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white/[.06] p-3"><div className="text-[12px] text-white/40">{k}</div><div className="tnum text-[17px]">{v}</div></div>
          ))}
        </div>
        <div className="mt-6 rounded-full bg-[#ff4d4d] py-4 text-[16px] font-semibold">Subscribe</div>
      </div>
    </div>
  );
}

/** Order form with Send Order. */
export function OrderScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-[#f4f3ef] text-black">
      <Status dark={false} />
      <div className="px-6 pt-6">
        <div className="text-[14px] text-black/50">Buy</div>
        <div className="text-[26px] font-medium tracking-[-0.03em]">Belcourt Value Fund</div>
      </div>
      <div className="tnum mt-10 text-center text-[64px] font-light tracking-[-0.05em]">$500</div>
      <div className="text-center text-[14px] text-black/50">≈ 4.21 units · Market</div>
      <div className="mx-6 mt-8 space-y-3 text-[15px]">
        {[['Order type', 'Market'], ['Pay with', 'Cash · $2,140.00'], ['Fee', '$0.00']].map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-black/10 pb-3"><span className="text-black/50">{k}</span><span>{v}</span></div>
        ))}
      </div>
      <div className="mt-auto px-6 pb-10">
        <div className="rounded-full bg-black py-4 text-center text-[16px] font-semibold text-white">Send Order</div>
      </div>
    </div>
  );
}

/** Portfolio balance list. */
export function BalancesScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-[#0b0b0b] text-white">
      <Status />
      <div className="px-6 pt-6">
        <div className="text-[15px] text-white/50">Total balance</div>
        <div className="tnum text-[44px] font-light tracking-[-0.04em]">$18,318.31</div>
        <div className="tnum text-[14px] text-up">▲ $1,204.77 today</div>
      </div>
      <div className="mt-6 px-6 text-[13px] text-white/40">Following</div>
      {[['Belcourt Value', 'Brooker Belcourt', '$4,792.64', '+2.4%', '#b3121b'], ['Whale Flow', 'Unusual Whales', '$6,095.58', '+5.1%', '#1d4f8a'], ['Quant Core', 'Dr. Lopez Lira', '$7,430.09', '+1.8%', '#2a7a3b']].map(([f, n, v, c, bg]) => (
        <div key={f} className="mx-6 flex items-center gap-3 border-b border-white/[.06] py-4">
          <Logo l={f[0]} bg={bg} />
          <div className="flex-1"><div className="text-[16px] font-medium">{f}</div><div className="text-[13px] text-white/40">{n}</div></div>
          <div className="tnum text-right"><div className="text-[16px]">{v}</div><div className="text-[13px] text-up">{c}</div></div>
        </div>
      ))}
    </div>
  );
}

/** Code-built phone frame (finale / fallbacks). Children = stacked screens. */
export function PhoneFrame({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative aspect-[390/844] rounded-[46px] bg-[#1a1a1a] p-[9px] shadow-[0_40px_100px_rgba(0,0,0,.5),inset_0_0_0_1.5px_rgba(255,255,255,.12)] ${className}`}>
      <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-black">
        {children}
        <div className="absolute left-1/2 top-2.5 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}
