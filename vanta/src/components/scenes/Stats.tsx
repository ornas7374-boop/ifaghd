'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, reducedMotion } from '@/lib/gsap';
import { STATS } from '@/lib/data';

/** SCENE 7 — three big numbers count up on enter (1.6s power3.out, stagger .15). */
export default function Stats() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const nums = Array.from(root.current!.querySelectorAll<HTMLElement>('.n'));
    const run = () => nums.forEach((n, i) => {
      const s = STATS[i], o = { v: 0 };
      gsap.to(o, { v: s.to, duration: reducedMotion() ? 0 : 1.6, delay: i * 0.15, ease: 'power3.out',
        onUpdate: () => { n.textContent = s.pre + o.v.toFixed(s.dec) + s.suf; } });
    });
    const st = ScrollTrigger.create({ trigger: root.current, start: 'top 75%', once: true, onEnter: run });
    return () => st.kill();
  }, []);
  return (
    <section ref={root} className="band light" data-nav="light">
      <div className="stats">
        {STATS.map((s) => <div key={s.label}><div className="n">{s.pre}0{s.suf}</div><div className="l">{s.label}</div></div>)}
      </div>
      <p className="note">Figures, names and funds on this page are illustrative sample content.</p>
    </section>
  );
}
