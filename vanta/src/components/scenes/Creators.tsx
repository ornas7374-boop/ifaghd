'use client';
import { useEffect, useRef } from 'react';
import { gsap, pinScrub, reducedMotion } from '@/lib/gsap';
import { E, clamp, lerp, seg, op, tf, css } from '@/lib/math';
import { CREATORS } from '@/lib/data';

export const CREATORS_VH = 420;

/**
 * SCENE 6 — creator cards rise as a stack, fan out into a row, and each card expands an info panel as it
 * reaches the centre (pinned horizontal scroll). The panel slides out from behind the card (transform only).
 * Cards use a lazy-loaded autoplay loop when `video` is set in data.ts, otherwise the still.
 */
export default function Creators() {
  const sec = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = pinScrub(sec.current!, pin.current!, CREATORS_VH);
    const root = pin.current!;
    const crc = Array.from(root.querySelectorAll<HTMLElement>('.crc'));
    const slides = crc.map((c) => c.querySelector<HTMLElement>('.panel .slide')!);
    let W = innerWidth, H = innerHeight, MOB = W < 768, cw = 0, pw = 0, gap = 22;
    const layout = () => {
      W = innerWidth; H = innerHeight; MOB = W < 768;
      const ch = Math.min(H * 0.54, 460); cw = ch * 0.75; pw = MOB ? 0 : 320; gap = MOB ? 14 : 22;
      crc.forEach((c) => css(c, 'width', `${cw}px`));
    };
    layout(); addEventListener('resize', layout);

    // lazy video: attach src when near the viewport, play only while visible
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: '25%' });
    root.querySelectorAll('video').forEach((v) => vio.observe(v));

    // hover tilt ±6°
    const RM = reducedMotion();
    const offs = crc.map((c) => {
      const v = c.querySelector<HTMLElement>('.vid')!;
      const mv = (e: PointerEvent) => { if (RM) return; const r = v.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; v.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`; };
      const lv = () => { v.style.transform = ''; };
      v.addEventListener('pointermove', mv); v.addEventListener('pointerleave', lv);
      return () => { v.removeEventListener('pointermove', mv); v.removeEventListener('pointerleave', lv); };
    });

    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root);
    const tick = () => {
      if (!visible) return;
      const v = p.proxy.p;
      const fan = E.expo(seg(v, 0.12, 0.24));
      const f = 4 * E.sm(seg(v, 0.28, 0.96));
      const ex = crc.map((_, i) => E.sm(clamp(1 - Math.abs(f - i) * 1.4)) * fan);
      const wd = ex.map((e) => cw + pw * e);
      const xs: number[] = []; let acc = 0; wd.forEach((w) => { xs.push(acc); acc += w + gap; });
      const ctr = (i: number) => xs[i] + wd[i] / 2;
      const i0 = Math.floor(f), i1 = Math.min(4, i0 + 1);
      const shift = W / 2 - lerp(ctr(i0), ctr(i1), f - i0);
      crc.forEach((c, i) => {
        const a = E.p3o(seg(v, i * 0.012, 0.1 + i * 0.012));
        const stackX = W / 2 - cw / 2 + (i - 2) * 16, rowX = xs[i] + shift;
        const x = lerp(stackX, rowX, fan), y = (1 - a) * 0.4 * H + (1 - fan) * Math.abs(i - 2) * 8;
        tf(c, `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${((i - 2) * 3 * (1 - fan)).toFixed(2)}deg)`);
        css(c, 'z-index', String(10 - Math.abs(i - 2)));
        op(c, a);
        tf(slides[i], `translate3d(${(-(1 - ex[i]) * 100).toFixed(2)}%,0,0)`);
      });
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); vio.disconnect(); offs.forEach((o) => o()); removeEventListener('resize', layout); p.kill(); };
  }, []);

  return (
    <section ref={sec} className="light relative h-screen" data-nav="light">
      <div ref={pin} className="light absolute inset-0 h-screen overflow-hidden">
        <h2 className="cr-head">Real investors.<br />Real funds.</h2>
        <div className="absolute inset-0">
          {CREATORS.map((c) => (
            <div key={c.name} className="crc">
              <div className="vid">
                {c.video
                  ? <video data-src={c.video} poster={c.img} muted loop playsInline preload="none" aria-label={`${c.name}, fund creator`} />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={c.img} alt={`${c.name}, fund creator`} loading="lazy" />}
                <span className="live"><i />LIVE</span>
                <span className="name">{c.name}<small>{c.fund}</small><small className="m-only">{c.aum} AUM · {c.subs} subscribers</small></span>
              </div>
              <div className="panel"><div className="slide"><div className="in">
                <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-.02em' }}>{c.name}</div>
                <dl>
                  <div><dt>Assets under management</dt><dd className="tnum">{c.aum}</dd></div>
                  <div><dt>Subscribers</dt><dd className="tnum">{c.subs}</dd></div>
                  <div><dt>Fund launched</dt><dd>{c.launched}</dd></div>
                </dl>
                <div className="cta"><div style={{ color: '#8a8a8a', marginBottom: 12 }}>Inspired by this story?</div><a className="pill" href="#finale-cta">Become a Pilot</a></div>
              </div></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
