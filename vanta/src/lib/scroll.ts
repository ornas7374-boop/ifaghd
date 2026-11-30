'use client';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, reducedMotion } from './gsap';

/** Shared scroll velocity (px/s, smoothed) and direction for streaks + marquee. */
export const scrollState = { velocity: 0, dir: 1, lenis: null as Lenis | null };

export function initSmoothScroll() {
  let last = scrollY, lastT = performance.now();
  const track = () => {
    const now = performance.now(), dt = Math.max(1, now - lastT) / 1000;
    const v = (scrollY - last) / dt; last = scrollY; lastT = now;
    scrollState.velocity += (v - scrollState.velocity) * 0.15;
    if (Math.abs(scrollState.velocity) > 20) scrollState.dir = Math.sign(scrollState.velocity);
  };
  gsap.ticker.add(track);
  if (reducedMotion()) {
    const onScroll = () => ScrollTrigger.update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { gsap.ticker.remove(track); removeEventListener('scroll', onScroll); };
  }
  const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
  scrollState.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); gsap.ticker.remove(track); lenis.destroy(); scrollState.lenis = null; };
}
