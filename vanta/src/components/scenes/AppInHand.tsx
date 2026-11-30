'use client';
import { useRef } from 'react';
import { E, lerp, seg, op, tf, css, pt } from '@/lib/math';
import { quadMatrix } from '@/lib/quad';
import { CHIPS, PHONE_Q, paths, series, spark } from '@/lib/data';
import { useStageFrame } from '../stage/StageContext';

const BIG = paths(series(70, 7, 0.22), 1000, 500, 0.15);
const UI = paths(series(40, 21, 0.18), 200, 90);

/**
 * SCENE 2 — APP IN HAND. Real HTML phone UI mapped onto the photographed phone (matrix3d homography),
 * fingers re-layered on top, a glowing area chart drawn behind the hand, glass chips flying out of the phone.
 * Everything here moves with transform/opacity only; geometry is set on resize.
 */
export default function AppInHand() {
  const root = useRef<HTMLDivElement>(null);
  const widths = useRef<number[]>([]);

  useStageFrame((f) => {
    const r = root.current!; const q = (s: string) => r.querySelector<HTMLElement>(s);
    const { s, t1, t2, pScale, rPhone, MOB, KK, RM, T } = f;
    const on2 = s > 100 && s < 250;
    const host = q('.screen-host'), wrap = q('.chart-wrap'), cap = q('.cap2');
    const chips = Array.from(r.querySelectorAll<HTMLElement>('.chip'));
    css(host, 'visibility', on2 ? 'visible' : 'hidden'); css(wrap, 'visibility', on2 ? 'visible' : 'hidden');
    if (!on2) { chips.forEach((c) => op(c, 0)); op(cap, 0); return; }
    const out2 = seg(t2, 0, 0.08);
    op(host, seg(t1, 0.74, 0.84) * (1 - out2));
    tf(host, `scale(${pScale.toFixed(4)})`);
    tf(wrap, `scale(${pScale.toFixed(4)})`);
    // chart draws left → right: a transform-only wipe (clip translates in, content translates back)
    const draw = E.sm(seg(s, 142, 182));
    tf(q('.chart-clip'), `translate3d(${(-(1 - draw) * 100).toFixed(2)}%,0,0)`);
    tf(q('.chart-clip > div'), `translate3d(${((1 - draw) * 100).toFixed(2)}%,0,0)`);
    op(q('.big-area'), seg(s, 165, 190));
    op(wrap, seg(s, 138, 152) * (1 - out2));
    const pc = pt(rPhone, 0.71, 0.6);
    chips.forEach((c, i) => {
      const ci = E.p3o(seg(s, 150 + i * 5, 168 + i * 5));
      const kx = MOB ? 0.55 : KK;
      const { x: ox, y: oy } = CHIPS[i];
      const fl = RM ? 0 : Math.sin(T * 1.1 + i * 1.7) * 6;
      tf(c, `translate3d(${(pc[0] + ox * kx * ci - (widths.current[i] || 0) / 2).toFixed(1)}px,${(pc[1] + oy * kx * ci + fl - 18).toFixed(1)}px,0) scale(${lerp(0.6, 1, ci).toFixed(3)})`);
      op(c, ci * (1 - out2));
    });
    op(cap, seg(s, 148, 162) * (1 - out2));
    const sw = E.p3o(seg(s, 188, 200));
    tf(q('.cap2a'), `translate3d(0,${-105 * sw}%,0)`); tf(q('.cap2b'), `translate3d(0,${105 * (1 - sw)}%,0)`);
  }, ({ rPhone }) => {
    const r = root.current!; const q = (s: string) => r.querySelector<HTMLElement>(s);
    tf(q('.ui'), quadMatrix(230, 500, PHONE_Q.map(([u, v]) => pt(rPhone, u, v))));
    const fg = q('.fingers')!;
    Object.assign(fg.style, { left: rPhone.x + 'px', top: rPhone.y + 'px', width: rPhone.w + 'px', height: rPhone.h + 'px' });
    const wrap = q('.chart-wrap')!;
    wrap.style.setProperty('-webkit-mask-size', `${rPhone.w}px ${rPhone.h}px`); wrap.style.setProperty('mask-size', `${rPhone.w}px ${rPhone.h}px`);
    wrap.style.setProperty('-webkit-mask-position', `${rPhone.x}px ${rPhone.y}px`); wrap.style.setProperty('mask-position', `${rPhone.x}px ${rPhone.y}px`);
    const [cx0, cy0] = pt(rPhone, 0.42, 0.22), [cx1, cy1] = pt(rPhone, 1.02, 0.92);
    Object.assign(q('.chart-clip')!.style, { left: cx0 + 'px', top: cy0 + 'px', width: cx1 - cx0 + 'px', height: cy1 - cy0 + 'px' });
    widths.current = Array.from(r.querySelectorAll<HTMLElement>('.chip')).map((c) => c.offsetWidth);
  });

  return (
    <div ref={root} className="contents">
      <div className="chart-wrap" aria-hidden>
        <div className="chart-clip"><div>
          <svg viewBox="0 0 1000 500" preserveAspectRatio="none">
            <defs>
              <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34D27B" stopOpacity=".45" /><stop offset="1" stopColor="#34D27B" stopOpacity="0" /></linearGradient>
              <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
            </defs>
            <path className="big-area" d={BIG.area} fill="url(#gArea)" style={{ opacity: 0 }} />
            <path d={BIG.line} fill="none" stroke="#34D27B" strokeWidth="16" filter="url(#glow)" opacity=".8" />
            <path d={BIG.line} fill="none" stroke="#5CF09A" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
        </div></div>
      </div>
      <div className="screen-host">
        <div className="ui">
          <div className="t"><span>9:41</span><span>●●● ▮</span></div>
          <div style={{ marginTop: 16, color: '#8a8a8a' }}>Portfolio</div>
          <div className="bal tnum">$1,826</div>
          <div className="chg tnum">▲ $84.20 (4.8%) today</div>
          <svg viewBox="0 0 200 90" preserveAspectRatio="none"><path d={UI.area} fill="rgba(52,210,123,.18)" /><path d={UI.line} fill="none" stroke="#34D27B" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
          <div style={{ display: 'flex', gap: 6, color: '#8a8a8a', fontSize: 8, justifyContent: 'space-between', marginBottom: 10 }}><span>1D</span><span style={{ color: '#fff' }}>1W</span><span>1M</span><span>1Y</span><span>ALL</span></div>
          <div className="pos"><span className="ic" style={{ background: '#2b2b2b' }}>A</span><span>Apex Growth<br /><span style={{ color: '#8a8a8a' }}>12 shares</span></span><span className="tnum">$642<br /><span className="up">+3.1%</span></span></div>
          <div className="pos"><span className="ic" style={{ background: '#103d28', color: '#34D27B' }}>N</span><span>Northwind AI<br /><span style={{ color: '#8a8a8a' }}>8 shares</span></span><span className="tnum">$518<br /><span className="up">+6.4%</span></span></div>
          <div className="pos"><span className="ic" style={{ background: '#3b1414', color: '#ff4d4d' }}>K</span><span>Kestrel Energy<br /><span style={{ color: '#8a8a8a' }}>20 shares</span></span><span className="tnum">$366<br /><span className="dn">−1.2%</span></span></div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fingers" src="media/phone-hand-fingers.webp" alt="" />
      </div>
      <div className="chips">
        {CHIPS.map((c, i) => {
          if (c.k === 'card') {
            const [a, b, d] = c.t.split('|');
            return (
              <div key={c.t} className="chip mini">
                <div className="row"><b>{a}</b><span className="up">{d}</span></div>
                <div className="px tnum">{b}</div>
                <svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points={spark(i * 31 + 5, 1)} fill="none" stroke="#34D27B" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
              </div>
            );
          }
          return (
            <div key={c.t} className="chip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.k === 'img' ? <img src={c.v} alt="" /> : c.k === 'g' ? <i style={{ background: 'rgba(52,210,123,.2)', color: '#34D27B' }}>▲</i> : <i style={{ background: c.v, color: '#fff' }}>{c.k}</i>}
              <span className={c.k === 'g' ? 'up' : ''}>{c.t}</span>
            </div>
          );
        })}
      </div>
      <div className="caption cap2" style={{ opacity: 0 }}>
        <span className="mask-line"><span className="cap2a">Pick your stocks.</span></span>
        <span className="mask-line" style={{ marginTop: '-1.12em' }}><span className="cap2b" style={{ transform: 'translateY(105%)' }}>Users invest.</span></span>
      </div>
    </div>
  );
}
