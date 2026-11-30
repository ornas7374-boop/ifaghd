'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { MediaShader, shaders, type ShaderState } from './mediaShader';

type Props = {
  id: string;
  src: string;
  srcB?: string;
  mask?: string;
  size: [number, number];
  initial?: Partial<ShaderState>;
  className?: string;
  /** Static fallback (mobile / reduced motion): plain image + optional halftone PNG crossfade. */
  fallbackHalftone?: string;
  alt?: string;
  video?: string;
  /** object-position for the static fallback image (e.g. '75% 50%'). */
  fallbackPosition?: string;
};

/**
 * HALFTONE DOT SHADER — WebGL layer registered under `id` in the shader registry.
 * The master timeline tweens `shaders.get(id).state` (cell, dropout, mix, useMask…).
 */
export default function HalftoneShader({ id, src, srcB, mask, size, initial, className = '', fallbackHalftone, alt = '', video, fallbackPosition }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    if (getComputedStyle(canvas).display === 'none') return; // static mode
    let sh: MediaShader;
    try {
      sh = new MediaShader(canvas, { src, srcB, mask, size, video: video ? videoRef.current : null });
    } catch {
      canvas.style.display = 'none';
      return;
    }
    Object.assign(sh.state, initial);
    shaders.set(id, sh);
    const io = new IntersectionObserver(([e]) => { sh.visible = e.isIntersecting; }, { rootMargin: '10%' });
    io.observe(canvas);
    const tick = () => {
      // skip when the owning layer is fully transparent
      const layer = canvas.closest('[data-layer]') as HTMLElement | null;
      if (layer && parseFloat(getComputedStyle(layer).opacity) < 0.003) return;
      sh.render();
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); io.disconnect(); sh.destroy(); shaders.delete(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className={`absolute inset-0 ${className}`}>
      {video ? (
        <video ref={videoRef} className="fx-fallback absolute inset-0 h-full w-full object-cover" src={video}
          autoPlay muted loop playsInline preload="auto" crossOrigin="anonymous" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="fx-fallback absolute inset-0 h-full w-full object-cover" src={src} alt={alt} decoding="async" style={{ objectPosition: fallbackPosition }} />
      )}
      {fallbackHalftone && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="fx-halftone absolute inset-0 h-full w-full object-cover" src={fallbackHalftone} alt="" aria-hidden style={{ objectPosition: fallbackPosition }} />
      )}
      <canvas ref={canvasRef} className="fx-canvas absolute inset-0 h-full w-full" aria-hidden />
    </div>
  );
}
