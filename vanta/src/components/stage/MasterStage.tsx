'use client';
import { useEffect, useMemo, useRef } from 'react';
import { gsap, pinScrub, reducedMotion } from '@/lib/gsap';
import { E, clamp, cover, heroRect, driveRect, lerp, seg } from '@/lib/math';
import { scrollState } from '@/lib/scroll';
import { Compositor } from '../webgl/Compositor';
import { StageCtx, type FrameFn, type LayoutFn, type StageFrame } from './StageContext';
import Hero from '../scenes/Hero';
import AppInHand from '../scenes/AppInHand';
import Drive from '../scenes/Drive';
import ArcReveal from '../scenes/ArcReveal';
import ShrinkToCard from '../scenes/ShrinkToCard';

/** Section height in vh (pin length = height − 100vh), as in the prototype: #master{height:800vh}. */
export const MASTER_VH = 800;

/**
 * MASTER PINNED STAGE (scenes 1–4 + shrink-to-card). One ScrollTrigger (scrub 1, anticipatePin 1)
 * gives one progress value; s = progress in vh, and every scene reads the same windows app.js used:
 * t1 = seg(s,60,140) · t2 = seg(s,230,300) · t3 = seg(s,370,470) · s4 = seg(s,470,620) · t4 = seg(s,620,700)
 */
export default function MasterStage() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef(new Set<FrameFn>());
  const layouts = useRef(new Set<LayoutFn>());
  const api = useMemo(() => ({
    add: (fn: FrameFn) => { frames.current.add(fn); return () => frames.current.delete(fn); },
    addLayout: (fn: LayoutFn) => { layouts.current.add(fn); return () => layouts.current.delete(fn); },
  }), []);

  useEffect(() => {
    const RM = reducedMotion();
    let W = innerWidth, H = innerHeight, MOB = W < 768, KK = 1;
    let comp: Compositor | null = null;
    try { comp = new Compositor(canvas.current!, { video: 'media/drive.mp4', fallback: 'media/drive-poster.jpg' }); }
    catch { stage.current!.querySelector<HTMLElement>('.card')!.classList.add('no-gl'); }

    let introStart = 0;
    const startIntro = () => { if (!introStart) introStart = performance.now(); };
    if (comp) comp.onReady = startIntro;
    if (!comp || RM) introStart = performance.now() - 5000;
    const introTimer = setTimeout(startIntro, 2500);

    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX / W - 0.5; mouse.y = e.clientY / H - 0.5; };
    addEventListener('pointermove', onMove);

    const layout = () => {
      W = innerWidth; H = innerHeight; MOB = W < 768; KK = Math.min(W / 1440, H / 900) * (MOB ? 1.25 : 1);
      comp?.resize(W, H);
      const f = { W, H, MOB, KK, rHero: heroRect(W, H, MOB), rPhone: cover(W, H, MOB ? 0.7 : 0.5) };
      layouts.current.forEach((fn) => fn(f));
    };
    layout();
    addEventListener('resize', layout);

    const pin = pinScrub(section.current!, section.current!, MASTER_VH);
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '50px' });
    io.observe(stage.current!);

    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000) || 0.016; last = now;
      if (!visible) { comp?.setVideoActive(false); return; }
      mouse.sx = lerp(mouse.sx, mouse.x, 0.06); mouse.sy = lerp(mouse.sy, mouse.y, 0.06);
      const T = now / 1000;
      const s = pin.proxy.p * (MASTER_VH - 100);
      const t1 = seg(s, 60, 140), t2 = seg(s, 230, 300), t3 = seg(s, 370, 470), s4 = seg(s, 470, 620), t4 = seg(s, 620, 700);
      const ip = introStart ? clamp((now - introStart) / 1600) : 0, ipE = E.p2o(ip);
      const rHero = heroRect(W, H, MOB), rPhone = cover(W, H, MOB ? 0.7 : 0.5);
      const pIn = E.sm(seg(t1, 0.5, 0.8));
      const pScale = lerp(1.08, 1, pIn);
      const hs = 1 + 0.04 * seg(s, 0, 60);

      // ── compositor uniforms: verbatim from app.js ──
      if (comp) {
        const heroInCards = !!document.querySelector('.cards-gl.on'); // the card scene draws the portrait itself
        const hOp = heroInCards ? 0 : 1 - seg(t1, 0.5, 0.8);
        let hCell = Math.max(lerp(24, 1, ipE), 1 + 27 * E.sm(seg(t1, 0, 0.35)));
        const hDrop = Math.max(lerp(0.8, 0, ipE), 0.75 * seg(t1, 0.08, 0.45));
        const pOp = pIn * (1 - seg(t2, 0.28, 0.32));
        const pMaskK = seg(t1, 0.7, 0.8) * (1 - seg(t2, 0, 0.06));
        let pCell = t1 < 1 ? lerp(28, 1, E.sm(seg(t1, 0.8, 1))) : s < 230 ? 1 + 17 * Math.sin(Math.PI * seg(s, 150, 222)) : 1 + 39 * E.sm(seg(t2, 0, 0.3));
        const pDrop = 0.5 * seg(t2, 0.1, 0.3);
        const pBright = 1 - seg(t2, 0.12, 0.3);
        const dOp = seg(t2, 0.38, 0.48) * (1 - 0.7 * seg(t3, 0.3, 0.9));
        let dDither = t2 < 0.7 ? 1 : 1 - E.sm(seg(t2, 0.7, 1));
        const dScale = lerp(1.15, 1, E.p3o(seg(t2, 0.4, 0.7))) * (1 + 0.06 * seg(s, 300, 470));
        const dBlur = MOB ? 0 : lerp(8, 0, seg(t2, 0.4, 0.7));
        const dSat = 1 - 0.7 * seg(t3, 0, 0.6);
        if (RM) { hCell = 1; pCell = 1; dDither = 0; }
        comp.setVideoActive(dOp > 0.001 && t4 < 1);
        comp.render({
          rHero, rPhone, rDrive: driveRect(W, H, comp.usingVideo), time: RM ? 0 : T,
          hOp, hCell, hDrop, hScale: hs, pOp, pCell, pDrop, pScale, pMaskK, pBright,
          dOp, dDither, dBlur, dScale, dSat,
        });
      }

      const f: StageFrame = {
        s, t1, t2, t3, s4, t4, T, dt, now, ip, ipE, introSec: introStart ? (now - introStart) / 1000 : -1, introOn: !!introStart,
        W, H, MOB, RM, KK, rHero, rPhone, pScale, hs, mouse, vel: scrollState.velocity, comp,
      };
      frames.current.forEach((fn) => fn(f));
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick); clearTimeout(introTimer); io.disconnect(); pin.kill();
      removeEventListener('resize', layout); removeEventListener('pointermove', onMove);
      comp?.dispose();
    };
  }, []);

  return (
    <StageCtx.Provider value={api}>
      <section ref={section} id="top" className="relative h-screen" data-nav="dark">
        <div ref={stage} className="stage absolute inset-0 overflow-hidden">
          <ShrinkToCard>
            <canvas ref={canvas} className="absolute inset-0 block h-full w-full" aria-hidden />
            <ArcReveal />
            <AppInHand />
            <Hero />
            <Drive />
          </ShrinkToCard>
        </div>
      </section>
    </StageCtx.Provider>
  );
}
