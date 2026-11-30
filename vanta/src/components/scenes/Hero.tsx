'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { E, clamp, lerp, seg, op, tf, css } from '@/lib/math';
import { JIT } from '@/lib/data';
import { useStageFrame } from '../stage/StageContext';
import { HeroCards, type CardDraw } from '../webgl/HeroCards';

const LINES = ['Instant access', "to the world's", 'capital.'];

/**
 * SCENE 1 — HERO. The portrait assembles from halftone dots (cell 24 → 1, dropout .8 → 0, 1.6s);
 * a cylinder of glass cards (3 rows × 6, every card facing outward) turns around the head,
 * orbiting faster on scroll, then flies at the camera in transition 1 → 2.
 */
export default function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const gl = useRef<HeroCards | null>(null);
  const prevRot = useRef<number | null>(null);
  const prevT = useRef(0);

  useEffect(() => {
    const mobile = innerWidth < 768;
    try { gl.current = new HeroCards(cv.current!, { mobile, count: mobile ? 12 : 18 }); }
    catch { gl.current = null; }
    return () => { gl.current?.dispose(); gl.current = null; };
  }, []);

  useStageFrame((f) => {
    const r = root.current!; const q = (s: string) => r.querySelector<HTMLElement>(s);
    const { t1, s, introSec, introOn, ip, ipE, W, H, MOB, RM, KK, rHero, hs, mouse, T } = f;

    // copy + wordmark (time-based intro, then out on scroll)
    const out1 = seg(t1, 0, 0.3);
    r.querySelectorAll<HTMLElement>('.hero-copy .mask-line > span').forEach((l, i) =>
      tf(l, `translate3d(0,${(1 - E.p3o(clamp((introSec - 0.3 - i * 0.06) / 0.9))) * 105}%,0)`));
    const copy = q('.hero-copy');
    op(copy, (introOn ? 1 : 0) * (1 - out1)); tf(copy, `translate3d(0,${-40 * out1}px,0)`);
    const wm = introOn ? E.p3o(clamp((introSec - 0.5) / 1.2)) : 0;
    const word = q('.wordmark');
    op(word, wm * (1 - out1)); tf(word, `translate3d(0,${(1 - wm) * 40 - 60 * out1}px,0)`);

    // cards
    const cards = gl.current;
    const cardsOn = t1 < 1 && !!cards;
    cv.current!.classList.toggle('on', cardsOn);
    if (!cardsOn || !cards) return;
    const head: [number, number] = [rHero.x + 0.575 * rHero.w, rHero.y + 0.31 * rHero.h];
    const hx = (head[0] - W / 2) * hs + W / 2, hy = (head[1] - H / 2) * hs + H / 2;
    const PER = MOB ? 4 : 6, ROWS = [-0.35, 0.25, 0.85];
    const R = MOB ? 125 : 255 * Math.max(0.85, KK);
    // continuous turn + a faster quarter-orbit across the first 60vh of scroll
    const rot = (RM ? 0 : T * 0.22) + (Math.PI / 2) * E.sm(seg(s, 0, 60));
    // shutter: the angle swept in 35ms at the current angular speed (measured on real elapsed time)
    const nowS = performance.now() / 1000, realDt = Math.max(1 / 240, nowS - prevT.current); prevT.current = nowS;
    const dRot = prevRot.current === null ? 0 : rot - prevRot.current; prevRot.current = rot;
    const omega = RM ? 0 : clamp((dRot / realDt) * 0.035, -0.18, 0.18);
    const mx = mouse.sx * 24, my = mouse.sy * 24;
    const wx = hx - W / 2 + mx, wy = H / 2 - hy;
    const count = MOB ? 12 : 18;
    const list: CardDraw[] = [];
    const M = new THREE.Matrix4(), tmp = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / PER), k = i % PER, j = JIT[i];
      const pe = introOn ? E.p3o(clamp((introSec - 0.6 - i * 0.05) / 0.8)) : 0;
      const fly = RM ? seg(t1, 0.2, 0.5) : E.p3i(seg(t1, 0.2 + (i % 9) * 0.03, 0.5 + (i % 9) * 0.03));
      const alpha0 = pe * (1 - fly);
      if (alpha0 < 0.003) continue;
      const fl = RM ? 0 : Math.sin(T * 0.9 + i * 1.3) * 5;
      const y = (ROWS[row] + j.y * 0.32) * R + fl + my;
      const sc = lerp(0.8, 1, pe) * (1 + 1.5 * fly) * j.s;
      const rad = R * (1 + j.rad * 0.35 + 0.6 * fly) + 900 * fly;
      const a = (k / PER) * Math.PI * 2 + rot + row * 0.55 + j.a * 0.5 + (row === 1 ? -rot * 0.35 : 0);
      M.makeTranslation(wx, wy - y, 0)
        .multiply(tmp.makeRotationY(a))
        .multiply(tmp.makeTranslation(0, 0, rad))
        .multiply(tmp.makeRotationX(-j.rx * 0.38))
        .multiply(tmp.makeRotationZ(-j.rz * 0.17 - (i % 2 ? 0.26 : -0.26) * fly))
        .multiply(tmp.makeScale(sc, sc, 1));
      const z = Math.cos(a) * rad;
      list.push({ i, m: M.clone(), alpha: alpha0 * (z > 0 ? 1 : 0.8), lod: (1 - pe) * 4 + fly * 4, sweep: 0.5 + 0.9 * Math.sin(a + 0.7) });
    }
    // portrait: the card scene draws it (so the glass can refract it)
    const hCell = RM ? 1 : Math.max(lerp(24, 1, ipE), 1 + 27 * E.sm(seg(t1, 0, 0.35)));
    const hDrop = Math.max(lerp(0.8, 0, ipE), 0.75 * seg(t1, 0.08, 0.45));
    const cutOn = (RM ? 1 : seg(ip, 0.97, 1)) * (1 - seg(t1, 0, 0.04)) > 0.5;
    cards.render({
      cards: list, R, omega, dof: !MOB && !RM, motionBlur: !MOB && !RM,
      hero: { rect: rHero, op: 1 - seg(t1, 0.5, 0.8), cell: hCell, drop: hDrop, scale: hs },
      occlude: cutOn ? { x: (rHero.x - W / 2) * hs + W / 2, y: (rHero.y - H / 2) * hs + H / 2, w: rHero.w * hs, h: rHero.h * hs } : null,
    });
  }, (f) => {
    gl.current?.resize(f.W, f.H, f.MOB, f.MOB ? 12 : 18);
    css(cv.current, 'width', '100%'); css(cv.current, 'height', '100%');
  });

  return (
    <div ref={root} className="contents">
      <canvas ref={cv} className="cards-gl" aria-hidden />
      <div className="layer vignette" />
      <div className="hero-copy" style={{ opacity: 0 }}>
        <h1 className="h-xl">{LINES.map((l) => <span key={l} className="mask-line"><span style={{ transform: 'translateY(105%)' }}>{l}</span></span>)}</h1>
        <p className="sub">Follow the investors you trust, copy their moves in one tap, or launch a fund of your own.</p>
        <div className="tabs"><span className="tab on">LIST</span><span className="tab">VOTE</span><span className="tab">APPS</span><span className="tab">SPLIT</span></div>
      </div>
      <div className="wordmark" style={{ opacity: 0 }}>Vanta</div>
    </div>
  );
}
