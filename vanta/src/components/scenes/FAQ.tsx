'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { QA } from '@/lib/data';

/**
 * SCENE 9 — FAQ. Items fade up (stagger .05) on enter; the accordion opens with GSAP height:auto
 * (.4s power2.inOut) and the + turns 45°. The height tween is the one layout animation on the page:
 * it only runs on click, never while scrolling.
 */
export default function FAQ() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const items = root.current!.querySelectorAll('.qa');
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top 80%', once: true,
      onEnter: () => gsap.fromTo(items, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out' }),
    });
    return () => st.kill();
  }, []);
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget, qa = b.parentElement!, a = qa.querySelector('.a')!, plus = qa.querySelector('.plus');
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    gsap.to(a, { height: open ? 'auto' : 0, duration: 0.4, ease: 'power2.inOut', onComplete: () => ScrollTrigger.refresh() });
    gsap.to(plus, { rotate: open ? 45 : 0, duration: 0.4, ease: 'power2.inOut' });
  };
  return (
    <section ref={root} id="faq" className="band light faq" data-nav="light">
      <h2>Most Asked<br />Questions.</h2>
      <div>
        {QA.map(([q, a]) => (
          <div key={q} className="qa">
            <button type="button" aria-expanded="false" onClick={toggle}><span>{q}</span><span className="plus" aria-hidden>+</span></button>
            <div className="a"><p>{a}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
