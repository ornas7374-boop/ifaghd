'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { scrollState } from '@/lib/scroll';

/**
 * SPEED STREAKS — thin diagonal light streaks (1px, white 25%, ~-20°).
 * Speed follows scroll velocity. `intensity` (0..1) is set by the master timeline via data-intensity.
 */
export default function SpeedStreaks({ id = 'streaks' }: { id?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!; const ctx = c.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const resize = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); addEventListener('resize', resize);
    const ang = (-20 * Math.PI) / 180, dx = Math.cos(ang), dy = Math.sin(ang);
    const N = 70;
    const s = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), len: 60 + Math.random() * 260, sp: 0.4 + Math.random(), a: 0.3 + Math.random() * 0.7 }));
    let vel = 0;
    const tick = () => {
      const k = parseFloat(c.dataset.intensity || '0');
      ctx.clearRect(0, 0, W, H);
      if (k < 0.01) return;
      vel += (Math.min(Math.abs(scrollState.velocity), 80) - vel) * 0.08;
      const speed = 2 + vel * 1.4;
      ctx.lineWidth = 1;
      for (const p of s) {
        p.x += (dx * speed * p.sp) / W; p.y += (dy * speed * p.sp) / H;
        if (p.x > 1.2 || p.y < -0.2) { p.x = -0.2 + Math.random() * 0.4; p.y = 0.2 + Math.random() * 1.1; }
        const x = p.x * W, y = p.y * H, L = p.len * (0.6 + vel / 40);
        const g = ctx.createLinearGradient(x, y, x - dx * L, y - dy * L);
        g.addColorStop(0, `rgba(255,255,255,${0.25 * p.a * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * L, y - dy * L); ctx.stroke();
      }
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); removeEventListener('resize', resize); };
  }, []);
  return <canvas id={id} ref={ref} data-intensity="0" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
