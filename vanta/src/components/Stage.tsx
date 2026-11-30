'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, MQ, seg, lerp } from '@/lib/gsap';
import { coverMap } from '@/lib/cover';
import { earningsFor, subsAt, fmtInt } from '@/lib/data';
import { shaders } from './effects/mediaShader';
import Hero, { HERO_CARDS } from './scenes/Hero';
import AppInHand, { CHIPS, placePhoneUI, APP_STATIC_FOCUS } from './scenes/AppInHand';
import Drive from './scenes/Drive';
import ArcReveal from './scenes/ArcReveal';

/** Stage scroll budget, in vh. One pinned stage, one progress value, every scene a function of it. */
const T = {
  heroHold: [0, 70], t1: [70, 150], s2: [150, 260], t2: [260, 330], s3: [330, 420], t3: [420, 520], s4: [520, 670], t4: [670, 750],
} as const;
const TOTAL = 750;

const e2 = gsap.parseEase('power2.inOut');
const e3o = gsap.parseEase('power3.out');
const e2i = gsap.parseEase('power2.in');
const ex = gsap.parseEase('expo.inOut');
const mixColor = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
const DARK = [10, 10, 10], LIGHT = [244, 243, 239];

/**
 * MASTER PINNED STAGE — scenes 1–4 stacked as full-viewport layers + "Shrink to Card" exit.
 */
export default function Stage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();

    mm.add(MQ.full, () => {
      const $ = <T extends HTMLElement = HTMLElement>(s: string) => q(s)[0] as T;
      const card = $('.stage-card');
      const hero = $('[data-layer=hero]'), app = $('[data-layer=app]'), drive = $('[data-layer=drive]');
      const mount = $('[data-layer=mount]'), haze = $('[data-layer=haze]');
      const ring = $('.arc-ring'), streaks = q('.arc-streaks canvas')[0] as HTMLCanvasElement;
      const flys = q('.hero-fly') as HTMLElement[];
      const chips = q('.app-chip') as HTMLElement[];
      const orbit = $('.hero-orbit');
      let W = innerWidth, H = innerHeight;
      let chipOrigin = [0, 0];

      // ── layout: pin HTML overlays to image features through the cover mapping ──
      const layout = () => {
        W = innerWidth; H = innerHeight;
        const hm = coverMap(W, H, 1376, 768, 0.62, 0.5);
        const [hx, hy] = hm.pt(860, 300);
        const k = Math.min(1.25, Math.max(0.7, hm.s / 1.05));
        gsap.set('.hero-anchor', { left: hx, top: hy, scale: k });

        const am = placePhoneUI(app, W, H, 0.62);
        const [cx0, cy0] = am.pt(560, 220), [cx1, cy1] = am.pt(1376, 700);
        const chart = $('.app-chart');
        Object.assign(chart.style, {
          left: `${cx0}px`, top: `${cy0}px`, width: `${cx1 - cx0}px`, height: `${cy1 - cy0}px`,
          maskImage: 'url(/media/phone-hand-mask-inv.png)', webkitMaskImage: 'url(/media/phone-hand-mask-inv.png)',
          maskSize: `${am.w}px ${am.h}px`, webkitMaskSize: `${am.w}px ${am.h}px`,
          maskPosition: `${am.ox - cx0}px ${am.oy - cy0}px`, webkitMaskPosition: `${am.ox - cx0}px ${am.oy - cy0}px`,
          maskRepeat: 'no-repeat', webkitMaskRepeat: 'no-repeat',
        } as Partial<CSSStyleDeclaration>);
        chipOrigin = am.pt(977, 470);
        gsap.set('.app-chips', { x: chipOrigin[0], y: chipOrigin[1], scale: k });
        render(proxy.p);
      };

      // ── intro (time-based): face assembles from dots, cards pop, headline rises ──
      const intro = { cell: 24, dropout: 0.8 };
      const proxy = { p: 0 };

      const render = (p: number) => {
        const v = p * TOTAL;
        const hs = shaders.get('hero'), as = shaders.get('app'), ds = shaders.get('drive');

        // SCENE 1 + T1 — halftone disintegration + fly-through
        const a = seg(v, T.t1[0], T.t1[1]);
        gsap.set(orbit, { rotateY: 60 * e2(seg(v, 0, 150)) });
        if (hs) {
          const f1 = e2(seg(a, 0, 0.35));
          hs.state.cell = Math.max(intro.cell, 1 + 27 * f1);
          hs.state.dropout = Math.max(intro.dropout, 0.75 * seg(a, 0, 0.85));
        }
        flys.forEach((f, i) => {
          const c = HERO_CARDS[i];
          const t = e2i(seg(a, 0.2 + i * 0.04, 0.55 + i * 0.04));
          const sx = Math.sign(c.x) || 1, sy = Math.sign(c.y) || 1;
          gsap.set(f, {
            x: c.x * 0.9 * t, y: c.y * 0.6 * t, z: 900 * t, scale: 1 + 1.5 * t,
            rotateZ: 15 * t * sx * (i % 2 ? -1 : 1), rotateX: -8 * t * sy,
            filter: `blur(${(14 * t).toFixed(2)}px)`, opacity: 1 - seg(t, 0.55, 1),
          });
        });
        const copyOut = e3o(seg(a, 0, 0.3));
        gsap.set('.hero-copy, .hero-wordmark', { y: -50 * copyOut, opacity: 1 - copyOut, filter: `blur(${6 * copyOut}px)` });
        gsap.set(hero, { opacity: 1 - seg(a, 0.72, 1), visibility: a >= 1 ? 'hidden' : 'visible' });

        // SCENE 2 — fades in underneath; phone resolves sharp first (mask), face de-pixelates
        const appIn = seg(a, 0.5, 0.8);
        const c = seg(v, T.t2[0], T.t2[1]);
        gsap.set(app, { opacity: appIn * (1 - seg(c, 0.3, 0.4)), visibility: appIn > 0 && c < 0.4 ? 'visible' : 'hidden' });
        gsap.set('.app-world', { scale: lerp(1.08, 1, e3o(seg(a, 0.5, 1))) });
        if (as) {
          const depix = 28 - 27 * e2(seg(a, 0.7, 1));
          const breathe = 17 * Math.sin(Math.PI * seg(v, 195, 255));
          const t2c = e2i(seg(c, 0, 0.3));
          as.state.cell = Math.max(depix, 1 + breathe, 1 + 39 * t2c);
          as.state.dropout = 0.5 * t2c;
          as.state.useMask = 1 - seg(c, 0, 0.12);
          as.state.dark = e2(seg(c, 0.1, 0.33));
        }
        const uiOut = seg(c, 0, 0.18);
        gsap.set('.app-screen, .app-fingers', { opacity: 1 - uiOut });
        gsap.set('.app-chart', { opacity: 1 - uiOut, filter: `blur(${10 * uiOut}px)` });
        q('.app-chart-line')[0].setAttribute('stroke-dashoffset', String(1 - e2(seg(v, 135, 195))));
        const glow = seg(v, 160, 205);
        q('.app-chart-glow')[0].setAttribute('opacity', String(0.85 * glow));
        q('.app-chart-fill')[0].setAttribute('opacity', String(glow));
        chips.forEach((ch, i) => {
          const t = e3o(seg(v, 150 + i * 5, 182 + i * 5));
          const o = CHIPS[i];
          gsap.set(ch, { x: o.x * t, y: o.y * t, scale: 0.6 + 0.4 * t, opacity: t * (1 - uiOut), filter: `blur(${8 * uiOut}px)` });
        });
        const cap = e2(seg(v, 215, 240));
        gsap.set('.cap-a', { yPercent: -100 * cap });
        gsap.set('.cap-b', { yPercent: 100 - 100 * cap });

        // T2 → SCENE 3 — dither dip, motion in
        const d = seg(v, T.t3[0], T.t3[1]);
        const driveIn = seg(c, 0.4, 0.52);
        gsap.set(drive, { opacity: driveIn * (1 - seg(d, 0.35, 0.95)), visibility: driveIn > 0 && d < 0.95 ? 'visible' : 'hidden' });
        if (ds) {
          const push = e3o(seg(c, 0.4, 0.75));
          ds.state.zoom = lerp(1.15, 1, push);
          ds.state.blurX = 8 * (1 - push);
          ds.state.dither = 1 - e2(seg(c, 0.7, 1));
          ds.state.sat = lerp(1, 0.3, seg(d, 0, 0.6));
        }
        const colorBack = e3o(seg(v, 318, 345));
        gsap.set('.drive-earn', { y: 30 * (1 - colorBack), opacity: colorBack * (1 - seg(d, 0.05, 0.3)) });
        gsap.set('.drive-cap', { y: 20 * (1 - colorBack), opacity: colorBack * (1 - seg(d, 0, 0.25)) });

        // T3 — horizon arc wipe + speed streaks
        gsap.set(mount, { opacity: e2(seg(d, 0.05, 0.5)), scale: lerp(1.12, 1, e3o(seg(d, 0, 1))), visibility: d > 0.05 ? 'visible' : 'hidden' });
        const Cx = -0.25 * W, Cy = 1.35 * H;
        const Rf = Math.hypot(0.58 * W - Cx, 0.5 * H - Cy);
        const R = Rf * ex(d) ;
        haze.style.clipPath = `circle(${R.toFixed(1)}px at ${Cx}px ${Cy}px)`;
        gsap.set(ring, { left: Cx - R, top: Cy - R, width: 2 * R, height: 2 * R, opacity: seg(d, 0.02, 0.12) * (1 - seg(v, 690, 740) * 0.6) });
        const e = seg(v, T.t4[0], T.t4[1]);
        streaks.dataset.intensity = String((seg(d, 0, 0.25) - 0.55 * seg(d, 0.8, 1)) * (1 - seg(e, 0, 0.5)));

        // SCENE 4 — earnings scrub (subs drive earnings)
        const st = gsap.parseEase('power1.inOut')(seg(v, 470, 640));
        const subs = subsAt(st);
        q('.arc-earn .earn-amount')[0].textContent = fmtInt(Math.round(earningsFor(subs) / 1000) * 1000);
        q('.arc-earn .earn-subs')[0].textContent = fmtInt(subs < 1000 ? subs : Math.round(subs / 10) * 10);
        const kp = `${8 + 84 * st}%`;
        gsap.set('.arc-earn .earn-knob', { left: kp });
        gsap.set('.arc-earn .earn-fill', { width: kp });
        gsap.set('.arc-cap', { opacity: e3o(seg(v, 647, 668)) * (1 - seg(v, 672, 700)), y: 20 * (1 - e3o(seg(v, 647, 668))) });

        // T4 — shrink to card
        const sh = e2(e);
        gsap.set(card, { scale: lerp(1, 0.86, sh), y: -0.1 * H * sh, borderRadius: 28 * sh });
        document.body.style.backgroundColor = mixColor(DARK, LIGHT, e2(seg(e, 0.1, 0.7)));
        el.dataset.nav = e > 0.5 ? 'light' : 'dark';
        gsap.set('.card-foot', { opacity: e3o(seg(e, 0.35, 0.9)), y: 24 * (1 - e3o(seg(e, 0.35, 0.9))) });
      };

      const tween = gsap.to(proxy, {
        p: 1, ease: 'none',
        onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger: el, start: 'top top', end: `+=${TOTAL}%`, pin: true, scrub: 1, anticipatePin: 1 },
      });

      // intro
      const tl = gsap.timeline({ delay: 0.2 });
      tl.to(intro, { cell: 1, dropout: 0, duration: 1.6, ease: 'power2.out', onUpdate: () => render(proxy.p) }, 0)
        .fromTo('.hero-card', { scale: 0.8, opacity: 0, filter: 'blur(10px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.2, stagger: 0.08, ease: 'power3.out' }, 0.5)
        .fromTo('.hero-wordmark-inner', { yPercent: 100 }, { yPercent: 0, duration: 1.4, ease: 'expo.out' }, 0.6)
        .fromTo('.hero-tabs > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.8 }, 1.0);

      // idle float (sine, 6–10s) + mouse parallax ±12px
      (q('.hero-float') as HTMLElement[]).forEach((f, i) => {
        gsap.to(f, { y: i % 2 ? 8 : -8, duration: 3 + (i % 4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3 });
      });
      (q('.app-chip-float') as HTMLElement[]).forEach((f, i) => {
        gsap.to(f, { y: i % 2 ? 6 : -6, duration: 2.6 + (i % 3) * 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
      gsap.to('.drive-shake', { keyframes: { x: [0, 1.5, -1, 0.5, -1.5, 0], y: [0, -1, 1.5, -0.5, 1, 0] }, duration: 4, repeat: -1, ease: 'sine.inOut' });
      const px = gsap.quickTo('.hero-parallax', 'x', { duration: 1.2, ease: 'power3.out' });
      const py = gsap.quickTo('.hero-parallax', 'y', { duration: 1.2, ease: 'power3.out' });
      const onMove = (e: PointerEvent) => { px((e.clientX / innerWidth - 0.5) * -24); py((e.clientY / innerHeight - 0.5) * -24); };
      addEventListener('pointermove', onMove);

      layout();
      addEventListener('resize', layout);
      // shaders register after mount → re-render once they exist
      const raf = requestAnimationFrame(() => render(proxy.p));
      return () => {
        cancelAnimationFrame(raf);
        removeEventListener('resize', layout); removeEventListener('pointermove', onMove);
        tween.scrollTrigger?.kill(); tween.kill(); tl.kill();
        document.body.style.backgroundColor = '';
      };
    });

    // STATIC MODE: simple fades per layer
    mm.add(MQ.static, () => {
      const app = q('[data-layer=app]')[0] as HTMLElement;
      const place = () => placePhoneUI(app, app.clientWidth, app.clientHeight, APP_STATIC_FOCUS);
      place(); addEventListener('resize', place);
      (q('.layer') as HTMLElement[]).forEach((layer) => {
        gsap.from(layer.querySelectorAll('h1, p, .bignum, .drive-cap, .eyebrow'), {
          opacity: 0, y: 24, duration: 1, stagger: 0.08,
          scrollTrigger: { trigger: layer, start: 'top 70%' },
        });
      });
      return () => removeEventListener('resize', place);
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="top" data-stage data-nav="dark" className="relative h-screen w-full">
      <div className="stage-card absolute inset-0 overflow-hidden bg-bg-dark will-change-transform" style={{ transformOrigin: '50% 50%' }}>
        <Hero />
        <AppInHand />
        <Drive />
        <ArcReveal />
        {/* Shrink-to-card bottom row */}
        <div className="card-foot full-only absolute inset-x-0 bottom-0 z-[9] flex items-end justify-between px-8 pb-8" style={{ opacity: 0 }}>
          <div className="text-[clamp(22px,2.2vw,32px)] font-medium tracking-[-0.03em] text-snow">It&rsquo;s your time to take off</div>
          <div className="glass flex items-center gap-3 rounded-full px-4 py-2 text-[13px] text-white">
            <span className="h-2 w-2 rounded-full bg-up shadow-[0_0_10px_#34D27B]" /> <span className="tnum">1,154 pilots launched this month</span>
          </div>
        </div>
      </div>
    </section>
  );
}
