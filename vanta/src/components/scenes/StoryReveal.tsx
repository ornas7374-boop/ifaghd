'use client';
import { useEffect, useRef } from 'react';
import { gsap, MQ, seg } from '@/lib/gsap';
import ScreenFit from '../ui/ScreenFit';
import { PortfolioScreen } from '../ui/PhoneScreens';

const LINE = 'One trader turned $10,000 into $1.2M by sharing every move. Today 1,154 people invest alongside him.';
const HEAD = 'The next Warren Buffett will be found on Vanta';

/** SCENE 5 — story line, phone rise, scrubbed word-by-word headline. */
export default function StoryReveal() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!; const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.full, () => {
      const small = q('.st-small .w') as HTMLElement[];
      const words = q('.st-head .w') as HTMLElement[];
      const pe = gsap.parseEase('power3.out'), e2 = gsap.parseEase('power2.inOut');
      const proxy = { p: 0 };
      const render = (p: number) => {
        small.forEach((w, i) => {
          const t = pe(seg(p, 0.02 + i * 0.006, 0.1 + i * 0.006));
          gsap.set(w, { opacity: t, filter: `blur(${8 * (1 - t)}px)`, y: 6 * (1 - t) });
        });
        const rise = pe(seg(p, 0.06, 0.42));
        const out = e2(seg(p, 0.82, 1));
        gsap.set('.st-phone', { yPercent: 0, y: `${(1 - rise) * 60 - out * 14}vh`, rotate: 4 * (1 - rise), scale: 1 - 0.3 * out, opacity: 1 - out });
        words.forEach((w, i) => {
          const t = seg(p, 0.36 + i * 0.045, 0.46 + i * 0.045);
          gsap.set(w, { opacity: 0.15 + 0.85 * t, filter: `blur(${6 * (1 - t)}px)` });
        });
        gsap.set('.st-small', { opacity: 1 - out * 0.6 });
      };
      const tw = gsap.to(proxy, { p: 1, ease: 'none', onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger: el, start: 'top top', end: '+=220%', pin: true, scrub: 1, anticipatePin: 1 } });
      render(0);
      return () => { tw.scrollTrigger?.kill(); tw.kill(); };
    });
    mm.add(MQ.static, () => {
      gsap.from(q('.st-phone'), { y: 80, opacity: 0, duration: 1.2, scrollTrigger: { trigger: el, start: 'top 60%' } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} data-nav="light" className="relative flex h-screen min-h-[640px] w-full overflow-hidden bg-bg-light text-ink">
      <p className="st-small absolute left-4 top-[16vh] max-w-[300px] text-[15px] leading-[1.5] text-ink-muted md:left-8">
        {LINE.split(' ').map((w, i) => <span key={i} className="w inline-block whitespace-pre">{w} </span>)}
      </p>
      <h2 className="st-head absolute left-4 right-4 top-[28vh] text-[clamp(40px,5.6vw,88px)] md:right-auto md:max-w-[52vw] font-medium leading-[1.0] tracking-[-0.045em] md:left-8">
        {HEAD.split(' ').map((w, i) => <span key={i} className="w inline-block whitespace-pre">{w} </span>)}
      </h2>
      <div className="st-phone absolute bottom-[-16vh] left-1/2 aspect-[520/678] h-[84vh] -translate-x-1/2 md:left-[74%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/hand-phone.png" alt="Hand holding a phone running the Vanta app" className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="absolute overflow-hidden" style={{ left: '29.6%', top: '5.6%', width: '43.1%', height: '69.9%', borderRadius: '13% / 6%' }}>
          <ScreenFit><PortfolioScreen /></ScreenFit>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/hand-phone-fingers.png" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
    </section>
  );
}
