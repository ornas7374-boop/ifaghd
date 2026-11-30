'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

const STATS = [
  { v: 12.9, pre: '$', suf: 'B', label: 'Assets following Pilots' },
  { v: 9.8, pre: '$', suf: 'M', label: 'Paid out to creators' },
  { v: 1.6, pre: '$', suf: 'B', label: 'Traded in the last 30 days' },
];

/** SCENE 7 — rolling count-up on enter (1.6s power3.out, stagger .15). Figures are placeholders. */
export default function Stats() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const nums = gsap.utils.toArray<HTMLElement>('.stat-num');
      nums.forEach((n, i) => {
        const o = { v: 0 }; const s = STATS[i];
        gsap.to(o, { v: s.v, duration: 1.6, ease: 'power3.out', delay: i * 0.15,
          onUpdate: () => { n.textContent = o.v.toFixed(1); },
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
      });
      gsap.from('.stat', { y: 40, opacity: 0, duration: 1.2, stagger: 0.15, scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} data-nav="light" className="bg-bg-light px-4 py-[18vh] text-ink md:px-8">
      <div className="grid gap-14 md:grid-cols-3 md:gap-8">
        {STATS.map((s) => (
          <div key={s.label} className="stat border-t border-black/10 pt-6">
            <div className="bignum tnum">{s.pre}<span className="stat-num">0.0</span><span className="suffix">{s.suf}</span></div>
            <div className="mt-4 text-body text-ink-muted">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
