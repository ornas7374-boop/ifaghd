'use client';

// Animated film grain, opacity 0.08 (see .grain in globals.css).
import { useEffect, useRef } from 'react';

export default function Grain() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext('2d');
    const S = 200;
    c.width = c.height = S;
    const img = ctx.createImageData(S, S);
    let raf, f = 0;
    const draw = () => {
      if (f++ % 3 === 0) {
        for (let i = 0; i < img.data.length; i += 4) {
          const v = (Math.random() * 255) | 0;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
      }
      raf = requestAnimationFrame(draw);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { f = 0; draw(); cancelAnimationFrame(raf); }
    else draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="grain" style={{ imageRendering: 'pixelated' }} aria-hidden="true" />;
}
