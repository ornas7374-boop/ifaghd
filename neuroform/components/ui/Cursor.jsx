'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { store } from '../store';

export default function Cursor() {
  const dot = useRef();
  const ring = useRef();

  useEffect(() => {
    const p = { x: -100, y: -100 }, r = { x: -100, y: -100 };
    const move = (e) => {
      p.x = e.clientX; p.y = e.clientY;
      store.mouse.px = p.x; store.mouse.py = p.y;
      store.mouse.x = (p.x / window.innerWidth) * 2 - 1;
      store.mouse.y = -((p.y / window.innerHeight) * 2 - 1);
      // spotlight uses screen-space y (down = +), Director converts
    };
    const over = (e) => {
      const hot = e.target.closest?.('a, button');
      ring.current?.classList.toggle('hot', !!hot);
    };
    const tick = () => {
      r.x += (p.x - r.x) * 0.18; r.y += (p.y - r.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerover', over);
    gsap.ticker.add(tick);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </>
  );
}
