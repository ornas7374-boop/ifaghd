'use client';
import { useEffect, useRef } from 'react';
import { gsap, pinScrub } from '@/lib/gsap';
import { E, seg, op, tf, css } from '@/lib/math';
import { STORY, HEAD, paths, series } from '@/lib/data';

const RISE = paths(series(40, 5, 0.2), 200, 90);
export const STORY_VH = 300;

/** SCENE 5 — story line blurs in word by word, the phone rises, the headline resolves word by word. */
export default function StoryReveal() {
  const sec = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = pinScrub(sec.current!, sec.current!, STORY_VH);
    const root = pin.current!;
    const storyW = Array.from(root.querySelectorAll<HTMLElement>('.story-line span'));
    const headW = Array.from(root.querySelectorAll<HTMLElement>('.story-head span'));
    const rise = root.querySelector<HTMLElement>('.rise');
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root);
    const tick = () => {
      if (!visible) return;
      const v = p.proxy.p;
      storyW.forEach((w, i) => { const a = E.p3o(seg(v, 0.01 + i * 0.006, 0.05 + i * 0.006)); op(w, a); css(w, 'filter', a < 0.99 ? `blur(${(6 * (1 - a)).toFixed(2)}px)` : 'none'); });
      const pr = E.p3o(seg(v, 0.06, 0.34)), pe = seg(v, 0.82, 1);
      tf(rise, `translate3d(-50%,${((1 - pr) * 60).toFixed(2)}vh,0) rotate(${(4 * (1 - pr)).toFixed(2)}deg) scale(${(1 - 0.25 * pe).toFixed(3)})`);
      op(rise, 1 - pe);
      headW.forEach((w, i) => { const a = seg(v, 0.36 + i * 0.045, 0.44 + i * 0.045); op(w, 0.15 + 0.85 * a); css(w, 'filter', a < 0.99 ? `blur(${(6 * (1 - a)).toFixed(2)}px)` : 'none'); });
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); p.kill(); };
  }, []);

  return (
    <section ref={sec} className="light relative h-screen" data-nav="light">
      <div ref={pin} className="light absolute inset-0 h-screen overflow-hidden">
        <p className="story-line">{STORY.split(' ').map((w, i) => <span key={i}>{w}&nbsp;</span>)}</p>
        <h2 className="story-head">{HEAD.split(' ').map((w, i) => <span key={i}>{w}&nbsp;</span>)}</h2>
        <div className="rise">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="media/phone-rise.webp" alt="Hand holding a phone with the Vanta app" />
          <div className="rise-ui">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8a8a8a' }}><span>Vanta</span><span>Following</span></div>
            <div className="bal tnum">$24,310</div>
            <div className="up">▲ 12.4% this year</div>
            <svg viewBox="0 0 200 90" style={{ width: '100%', height: '28%', marginTop: '10%' }} preserveAspectRatio="none"><path d={RISE.area} fill="rgba(52,210,123,.2)" /><path d={RISE.line} fill="none" stroke="#34D27B" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
            <div style={{ marginTop: '10%', color: '#8a8a8a' }}>Top fund this week</div>
            <div style={{ fontSize: '1.4em', marginTop: '.3em' }}>Hale Value Fund</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="media/phone-rise-fingers.webp" alt="" />
        </div>
      </div>
    </section>
  );
}
