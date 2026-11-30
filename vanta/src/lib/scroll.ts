'use client';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

/** Shared scroll velocity (px/frame, smoothed) for streaks + marquee. */
export const scrollState = { velocity: 0, lenis: null as Lenis | null };

export function initSmoothScroll(full: boolean) {
  if (!full) {
    const onScroll = () => ScrollTrigger.update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }
  const lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 0.9 });
  scrollState.lenis = lenis;
  lenis.on('scroll', (l: Lenis) => {
    scrollState.velocity = l.velocity;
    ScrollTrigger.update();
  });
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis.destroy();
    scrollState.lenis = null;
  };
}
