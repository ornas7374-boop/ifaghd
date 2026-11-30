'use client';
import { useEffect, useRef } from 'react';

/** Animated film grain over the whole page — canvas-generated noise tiles, opacity .06, 24fps. */
export default function FilmGrain() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = document.createElement('canvas'); const S = 200; c.width = c.height = S;
    const ctx = c.getContext('2d')!;
    const urls = Array.from({ length: 6 }, () => {
      const d = ctx.createImageData(S, S);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      ctx.putImageData(d, 0, 0);
      return `url(${c.toDataURL('image/png')})`;
    });
    let i = 0;
    el.style.backgroundImage = urls[0];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      i = (i + 1) % urls.length;
      el.style.backgroundImage = urls[i];
      el.style.backgroundPosition = `${(Math.random() * S) | 0}px ${(Math.random() * S) | 0}px`;
    }, 1000 / 24);
    return () => clearInterval(id);
  }, []);
  return <div ref={ref} className="pointer-events-none fixed inset-0 z-[90]" style={{ opacity: 0.06, backgroundSize: '200px 200px' }} aria-hidden />;
}
