'use client';

// Section 0: counter while the small skull pulses in WebGL,
// then the skull grows into place and the red hero fades in (store.intro 0 → 1).
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { store } from '../store';

export default function Preloader() {
  const count = useRef();
  const [gone, setGone] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const ready = () => {
      store.ready = true;
      window.dispatchEvent(new Event('nf:ready'));
    };

    if (store.reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      store.intro = 1;
      setGone(true);
      ready();
      return;
    }

    const o = { v: 0 };
    const tl = gsap.timeline();
    tl.to(o, {
      v: 100, duration: 2.2, ease: 'power2.inOut',
      onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(o.v)).padStart(3, '0'); },
    })
      .add(() => setHide(true))
      .to(store, { intro: 1, duration: 1.8, ease: 'power3.inOut' }, '+=0.1')
      .add(ready, '-=0.9')
      .add(() => setGone(true));
    return () => tl.kill();
  }, []);

  if (gone) return null;
  return (
    <div className="preloader" style={{ opacity: hide ? 0 : 1 }}>
      <div className="mono" style={{ color: 'rgba(237,234,228,.55)' }}><span className="dot-live" />LOADING NEURAL MAP</div>
      <div className="anton" style={{ fontSize: 44 }} ref={count}>000</div>
    </div>
  );
}
