'use client';
import { useEffect, useRef } from 'react';
import { gsap, pinScrub, reducedMotion } from '@/lib/gsap';
import { E, cover, lerp, pt, seg, op, tf, css } from '@/lib/math';
import GlowRing from '../ui/GlowRing';

export const FINALE_VH = 300;

/**
 * SCENE 10 — curtain reveal, then the camera zooms out: hilltop close-up → mid → wide sea of clouds,
 * grass foreground at 1.3× parallax, drifting mist, a soft glowing ring behind the man, and the phone
 * stepping through profile → order → balances. Top corners fade from rounded to square (opacity only).
 */
export default function Finale() {
  const sec = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = pinScrub(sec.current!, pin.current!, FINALE_VH);
    const root = pin.current!; const q = (s: string) => root.querySelector<HTMLElement>(s)!;
    const panel = q('.f-panel'), fClose = q('.f-close'), fMid = q('.f-mid'), fWide = q('.f-wide'), grass = q('.f-grass'), mist = q('.f-mist');
    const ring = q('.f-ring'), phone = q('.fphone'), link = q('.fhead a');
    const screens = Array.from(root.querySelectorAll<HTMLElement>('.fscr'));
    const heads = Array.from(root.querySelectorAll<HTMLElement>('.fh'));
    const corners = Array.from(root.querySelectorAll<HTMLElement>('.f-corner'));
    const RM = reducedMotion();
    let W = innerWidth, H = innerHeight, R = 1;
    const layout = () => { W = innerWidth; H = innerHeight; R = H * 0.17; css(ring, 'width', `${2 * R}px`); css(ring, 'height', `${2 * R}px`); };
    layout(); addEventListener('resize', layout);
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root);
    const tick = () => {
      if (!visible) return;
      const v = p.proxy.p, T = performance.now() / 1000;
      const r = E.p3o(seg(v, 0, 0.25));
      tf(panel, `translate3d(0,${((1 - r) * 100).toFixed(2)}%,0)`);
      corners.forEach((c) => op(c, 1 - r));
      const zo = E.sm(seg(v, 0.6, 1));
      tf(fClose, `scale(${lerp(1.1, 1, seg(v, 0.2, 0.62)).toFixed(4)})`);
      op(fClose, 1 - seg(v, 0.6, 0.72));
      tf(fMid, `scale(${lerp(1.45, 1.05, seg(v, 0.6, 0.86)).toFixed(4)})`);
      op(fMid, seg(v, 0.6, 0.7) * (1 - seg(v, 0.78, 0.88)));
      const wsc = lerp(1.6, 1, zo);
      tf(fWide, `scale(${wsc.toFixed(4)})`);
      op(fWide, seg(v, 0.78, 0.88));
      tf(grass, `translate3d(0,${(seg(v, 0.55, 1) * 45 * 1.3).toFixed(2)}vh,0) scale(${lerp(1.15, 1, zo).toFixed(3)})`);
      op(grass, 0.92 * (1 - seg(v, 0.75, 0.95)));
      tf(mist, `translate3d(${((RM ? 0 : Math.sin(T * 0.15) * 30) - v * 60).toFixed(1)}px,0,0)`);
      // ring behind the man in the wide shot, scaling with the zoom
      const rw = cover(W, H, 0.5), O = [W * 0.24, H * 0.58];
      const P = pt(rw, 0.245, 0.56), Pc = [O[0] + (P[0] - O[0]) * wsc, O[1] + (P[1] - O[1]) * wsc];
      tf(ring, `translate3d(${(Pc[0] - R).toFixed(1)}px,${(Pc[1] - R).toFixed(1)}px,0) scale(${wsc.toFixed(4)})`);
      op(ring, seg(v, 0.82, 0.95));
      op(phone, seg(v, 0.25, 0.33)); tf(phone, `translate3d(0,${((1 - E.p3o(seg(v, 0.25, 0.4))) * 40).toFixed(1)}px,0)`);
      const scr = v < 0.45 ? 0 : v < 0.72 ? 1 : 2;
      screens.forEach((e, i) => e.classList.toggle('on', i === scr));
      heads.forEach((e, i) => tf(e, `translate3d(0,${(105 * (1 - E.p3o(seg(v, 0.84 + i * 0.03, 0.95 + i * 0.03)))).toFixed(1)}%,0)`));
      op(link, seg(v, 0.93, 1));
      sec.current!.dataset.nav = v > 0.18 ? 'dark' : 'light';
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); removeEventListener('resize', layout); p.kill(); };
  }, []);

  return (
    <section ref={sec} id="finale" className="light relative h-screen" data-nav="light">
      <div ref={pin} className="absolute inset-0 h-screen overflow-hidden" style={{ background: 'var(--bg-light)' }}>
        <div className="f-panel">
          <div className="fimg f-close" style={{ backgroundImage: 'url(media/finale-close.webp)' }} role="img" aria-label="A man relaxing on a chair on a grassy hilltop" />
          <div className="fimg f-mid" style={{ backgroundImage: 'url(media/finale-mid.webp)', opacity: 0, transformOrigin: '39% 61%' }} />
          <div className="fimg f-wide" style={{ backgroundImage: 'url(media/finale-wide.webp)', opacity: 0, transformOrigin: '24% 58%' }} role="img" aria-label="Wide view over a lake and a sea of clouds" />
          <GlowRing className="f-ring" />
          <div className="f-mist" />
          <div className="f-grass" />
          <div className="layer" style={{ background: 'linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0) 45%)' }} />
          <div className="fphone">
            <div className="fscr s1 on">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="media/creator-3.webp" alt="" /><b>Liam Carter</b><span style={{ opacity: 0.8 }}>Carter Momentum Fund</span>
              <span style={{ marginTop: 14, padding: '8px 18px', borderRadius: 999, background: 'rgba(255,255,255,.18)' }}>Follow</span>
            </div>
            <div className="fscr s2"><div style={{ fontSize: 16, fontWeight: 600 }}>Buy Carter Momentum</div>
              <div className="fld"><span>Amount</span><b className="tnum">$500.00</b></div><div className="fld"><span>Units</span><b className="tnum">18.42</b></div>
              <div className="fld"><span>Fee</span><b className="tnum">$0.00</b></div><div className="send">Send Order</div></div>
            <div className="fscr s3"><div style={{ color: '#6b6b6b' }}>Balance</div>
              <div className="tnum bal3" style={{ fontSize: 26, fontWeight: 300, letterSpacing: '-.03em', margin: '4px 0 14px' }}>$18,318.31</div>
              <div className="row"><span className="ic" style={{ background: '#111' }}>C</span><span>Carter Momentum</span><span>$4,792.64</span></div>
              <div className="row"><span className="ic" style={{ background: '#2f7d55' }}>H</span><span>Hale Value</span><span>$6,095.58</span></div>
              <div className="row"><span className="ic" style={{ background: '#b8452f' }}>R</span><span>Reyes Global</span><span>$7,430.09</span></div></div>
          </div>
          <div className="fhead" id="finale-cta">
            <h2><span className="mask-line"><span className="fh" style={{ transform: 'translateY(105%)' }}>Access the world&apos;s</span></span><span className="mask-line"><span className="fh" style={{ transform: 'translateY(105%)' }}>capital with a tap.</span></span></h2>
            <a href="#top">Launch your fund →</a>
          </div>
          <div className="corner f-corner tl" style={{ opacity: 1 }} /><div className="corner f-corner tr" style={{ opacity: 1 }} />
        </div>
      </div>
    </section>
  );
}
