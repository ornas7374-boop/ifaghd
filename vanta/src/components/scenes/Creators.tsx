'use client';
import { useEffect, useRef } from 'react';
import { gsap, MQ, seg, clamp01, lerp } from '@/lib/gsap';
import { creators } from '@/lib/data';

function Panel({ c }: { c: (typeof creators)[number] }) {
  return (
    <div className="flex h-full flex-col justify-between bg-bg-dark-2 p-7 text-snow">
      <div>
        <div className="eyebrow text-snow-muted">Pilot</div>
        <div className="mt-2 text-[28px] font-medium leading-[1.05] tracking-[-0.03em]">{c.name}</div>
        <dl className="mt-7 space-y-4 text-[14px]">
          {[['Assets under management', c.aum], ['Subscribers', c.subs], ['Fund launched', c.launched]].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <dt className="text-snow-muted">{k}</dt><dd className="tnum text-[18px]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <div className="mb-4 text-[15px] text-snow-muted">Inspired by this story?</div>
        <a href="#launch" className="pill-btn bg-white text-black">Become a Pilot <span aria-hidden>→</span></a>
      </div>
    </div>
  );
}

function Card({ c }: { c: (typeof creators)[number] }) {
  return (
    <div className="creator-tilt relative h-full w-full overflow-hidden rounded-card bg-black" style={{ transformStyle: 'preserve-3d' }}>
      <video className="creator-media absolute inset-0 h-full w-full object-cover" data-src={`/media/creators/${c.id}.mp4`}
        poster={`/media/creators/${c.id}.jpg`} muted loop playsInline preload="none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <div className="absolute bottom-4 left-4 text-snow">
        <div className="text-[16px] font-medium tracking-[-0.02em]">{c.name}</div>
        <div className="text-[12px] text-white/60">{c.sub}</div>
      </div>
    </div>
  );
}

/** SCENE 6 — rise as a stack, fan out into a row, centre card expands; pinned horizontal scroll. */
export default function Creators() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!; const q = gsap.utils.selector(el);

    // lazy video play/pause
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: '20%' });
    (q('video') as HTMLVideoElement[]).forEach((v) => io.observe(v));

    const mm = gsap.matchMedia();
    mm.add(MQ.full, () => {
      const cards = q('.cr-card') as HTMLElement[];
      const panels = q('.cr-panel') as HTMLElement[];
      const N = cards.length; const START = 2;
      let W = innerWidth, H = innerHeight, w = 0, h = 0, P = 0; const gap = 16;
      const size = () => {
        W = innerWidth; H = innerHeight; h = Math.min(H * 0.58, 560); w = h * 0.75; P = Math.max(300, w * 1.15);
        cards.forEach((c) => gsap.set(c, { width: w, height: h, top: (H - h) / 2 + H * 0.04 }));
        panels.forEach((p) => gsap.set(p, { width: P, height: h, top: (H - h) / 2 + H * 0.04 }));
      };
      const ex = gsap.parseEase('expo.out'), e3 = gsap.parseEase('power3.out'), e2 = gsap.parseEase('power2.inOut');
      const proxy = { p: 0 };
      const render = (p: number) => {
        const fan = ex(seg(p, 0.1, 0.3));
        const firstExpand = e2(seg(p, 0.26, 0.36));
        const f = lerp(START, N - 1, e2(seg(p, 0.38, 0.96)));
        const e = cards.map((_, i) => e2(clamp01(1 - Math.abs(f - i) * 1.25)) * firstExpand);
        const rowX: number[] = []; let acc = 0;
        for (let i = 0; i < N; i++) { rowX.push(acc); acc += w + gap + P * e[i] + (e[i] > 0.001 ? gap * e[i] : 0); }
        const blockC = (i: number) => rowX[i] + (w + P * e[i]) / 2;
        const fi = Math.floor(f), fc = Math.min(N - 1, fi + 1);
        const X0 = W / 2 - lerp(blockC(fi), blockC(fc), f - fi);
        cards.forEach((c, i) => {
          const rise = e3(seg(p, i * 0.02, 0.12 + i * 0.02));
          const stackX = W / 2 - w / 2 + (i - START) * 10;
          gsap.set(c, {
            x: lerp(stackX, X0 + rowX[i], fan), y: (1 - rise) * H * 0.4,
            rotate: (i - START) * 4 * (1 - fan), opacity: Math.min(1, rise * 2.5 + 0.0001), zIndex: 10 - Math.abs(i - START),
          });
          gsap.set(panels[i], { x: X0 + rowX[i] + w - 20, clipPath: `inset(0 ${((1 - e[i]) * 100).toFixed(2)}% 0 0 round 0 20px 20px 0)`, opacity: e[i] > 0.002 ? 1 : 0 });
        });
        
      };
      const tw = gsap.to(proxy, { p: 1, ease: 'none', onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger: el, start: 'top top', end: '+=320%', pin: true, scrub: 1, anticipatePin: 1 } });
      size(); render(0);
      const onR = () => { size(); render(proxy.p); };
      addEventListener('resize', onR);

      // hover: tilt ±6deg
      const offs = cards.map((c) => {
        const t = c.querySelector('.creator-tilt') as HTMLElement;
        const rx = gsap.quickTo(t, 'rotateX', { duration: 0.8, ease: 'power3.out' });
        const ry = gsap.quickTo(t, 'rotateY', { duration: 0.8, ease: 'power3.out' });
        const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 12); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); };
        const lv = () => { rx(0); ry(0); };
        c.addEventListener('pointermove', mv); c.addEventListener('pointerleave', lv);
        return () => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerleave', lv); };
      });
      return () => { removeEventListener('resize', onR); offs.forEach((o) => o()); tw.scrollTrigger?.kill(); tw.kill(); };
    });
    return () => { mm.revert(); io.disconnect(); };
  }, []);

  return (
    <section ref={root} data-nav="light" className="cr-section relative w-full overflow-hidden bg-bg-light text-ink">
      <div className="cr-title px-4 pt-[14vh] md:absolute md:left-8 md:top-[9vh] md:px-0 md:pt-0">
        <div className="eyebrow text-ink-muted">Pilots on Vanta</div>
        <div className="mt-2 text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em]">Real strategies. Real subscribers.</div>
      </div>
      {/* desktop: pinned stage */}
      <div className="full-only absolute inset-0" style={{ perspective: 1400 }}>
        {creators.map((c) => (
          <div key={c.id} className="contents">
            <div className="cr-panel absolute left-0 overflow-hidden rounded-r-card" style={{ opacity: 0 }}><Panel c={c} /></div>
            <div className="cr-card creator absolute left-0" style={{ opacity: 0 }}><Card c={c} /></div>
          </div>
        ))}
      </div>
      {/* mobile / reduced motion: stacked cards */}
      <div className="static-only space-y-6 px-4 py-10">
        {creators.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-card">
            <div className="creator aspect-[3/4]"><Card c={c} /></div>
            <Panel c={c} />
          </div>
        ))}
      </div>
    </section>
  );
}
