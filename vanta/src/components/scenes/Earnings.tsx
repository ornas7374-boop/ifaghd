/** Shared "You can earn" block for Drive (light text) and ArcReveal (dark text on haze). */
export default function Earnings({ tone, amount, subs, cls }: { tone: 'light' | 'dark'; amount: string; subs: string; cls: string }) {
  const light = tone === 'light';
  return (
    <div className={`${cls} absolute left-4 top-[20vh] md:left-8`}>
      <div className={`text-[17px] ${light ? 'text-snow-muted' : 'text-ink-muted'}`}>You can earn</div>
      <div className={`bignum tnum mt-2 ${light ? 'text-snow' : 'text-ink'}`}>
        ~<span className="earn-amount">{amount}</span><span className="suffix">/yr</span>
      </div>
      <div className={`mt-6 inline-flex items-center gap-4 rounded-full py-2 pl-5 pr-2 text-[14px] ${light ? 'glass text-snow' : 'border border-black/10 bg-white/50 text-ink backdrop-blur'}`}>
        <span>With <b className="earn-subs tnum font-medium">{subs}</b> subscribers</span>
        <span className={`relative block h-[3px] w-28 rounded-full ${light ? 'bg-white/20' : 'bg-black/15'}`}>
          <span className={`earn-fill absolute inset-y-0 left-0 w-[8%] rounded-full ${light ? 'bg-white' : 'bg-black'}`} />
          <span className={`earn-knob absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full shadow ${light ? 'bg-white' : 'bg-black'}`} style={{ left: '8%' }} />
        </span>
      </div>
    </div>
  );
}
