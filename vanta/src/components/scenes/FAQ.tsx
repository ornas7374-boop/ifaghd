'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { faqs } from '@/lib/data';

/** SCENE 9 — accordion: GSAP height auto (.4s power2.inOut), + rotates 45°, items fade up stagger .05. */
export default function FAQ() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.faq-item', { y: 24, opacity: 0, duration: 0.9, stagger: 0.05, scrollTrigger: { trigger: '.faq-list', start: 'top 80%', once: true } });
      gsap.set('.faq-body', { height: 0 }); gsap.set('.faq-body-0', { height: 'auto' }); gsap.set('.faq-icon-0', { rotate: 45 });
    }, root);
    return () => ctx.revert();
  }, []);
  const toggle = (i: number) => {
    const next = open === i ? null : i;
    faqs.forEach((_, j) => {
      const on = j === next;
      gsap.to(`.faq-body-${j}`, { height: on ? 'auto' : 0, duration: 0.4, ease: 'power2.inOut' });
      gsap.to(`.faq-icon-${j}`, { rotate: on ? 45 : 0, duration: 0.4, ease: 'power2.inOut' });
    });
    setOpen(next);
  };
  return (
    <section ref={root} data-nav="light" className="grid gap-10 bg-bg-light px-4 pb-[22vh] pt-[16vh] text-ink md:grid-cols-[1fr_1.4fr] md:px-8">
      <h2 className="headline reveal-lines max-w-[360px]">Most Asked Questions.</h2>
      <div className="faq-list border-t border-black/10">
        {faqs.map((f, i) => (
          <div key={f.q} className="faq-item border-b border-black/10">
            <button className="flex w-full items-center justify-between gap-6 py-6 text-left text-[18px] font-medium tracking-[-0.02em]" aria-expanded={open === i} onClick={() => toggle(i)}>
              {f.q}
              <svg className={`faq-icon-${i} shrink-0`} width="18" height="18" viewBox="0 0 18 18" aria-hidden><path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
            <div className={`faq-body faq-body-${i} overflow-hidden`}><p className="max-w-[560px] pb-6 text-body text-ink-muted">{f.a}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
