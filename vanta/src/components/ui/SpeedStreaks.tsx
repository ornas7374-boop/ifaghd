'use client';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type StreaksHandle = { draw: (dt: number, speed: number) => void; resize: (W: number, H: number) => void };

/** SPEED STREAKS — 70 thin diagonal light streaks (1px, white, −20°); speed is fed by scroll velocity. */
const SpeedStreaks = forwardRef<StreaksHandle, { className?: string }>(function SpeedStreaks({ className = '' }, ref) {
  const cv = useRef<HTMLCanvasElement>(null);
  const S = useRef(Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), l: 60 + Math.random() * 220, s: 0.5 + Math.random(), a: 0.1 + Math.random() * 0.2 })));
  const size = useRef({ W: 1, H: 1 });
  useImperativeHandle(ref, () => ({
    resize(W, H) { size.current = { W, H }; const c = cv.current!; c.width = W; c.height = H; },
    draw(dt, speed) {
      const c = cv.current!; const x = c.getContext('2d')!; const { W, H } = size.current;
      x.clearRect(0, 0, W, H);
      const ang = (-20 * Math.PI) / 180, dx = Math.cos(ang), dy = Math.sin(ang);
      x.lineWidth = 1;
      for (const s of S.current) {
        s.x += (dx * speed * s.s * dt) / W; s.y += (dy * speed * s.s * dt) / H;
        if (s.x > 1.2) { s.x = -0.2; s.y = Math.random() * 1.4; }
        if (s.y < -0.2) { s.y = 1.2; s.x = Math.random(); }
        const px = s.x * W, py = s.y * H, L = s.l * (0.6 + Math.min(2, speed / 800));
        const g = x.createLinearGradient(px, py, px - dx * L, py - dy * L);
        g.addColorStop(0, `rgba(255,255,255,${0.25 * s.a * 4})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.strokeStyle = g; x.beginPath(); x.moveTo(px, py); x.lineTo(px - dx * L, py - dy * L); x.stroke();
      }
    },
  }), []);
  useEffect(() => { const c = cv.current!; size.current = { W: c.clientWidth || 1, H: c.clientHeight || 1 }; }, []);
  return <canvas ref={cv} className={`absolute inset-0 h-full w-full ${className}`} style={{ opacity: 0 }} aria-hidden />;
});
export default SpeedStreaks;
