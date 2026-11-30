'use client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}
export { gsap, ScrollTrigger };

export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isMobile = () => typeof window !== 'undefined' && innerWidth < 768;

/**
 * Pins `trigger` for (heightVh − 100)vh and scrubs a 0..1 proxy (scrub: 1, anticipatePin: 1).
 * Returns the live proxy; read proxy.p every frame.
 */
export function pinScrub(trigger: HTMLElement, pin: HTMLElement, heightVh: number) {
  const proxy = { p: 0 };
  const tween = gsap.to(proxy, {
    p: 1, ease: 'none',
    scrollTrigger: {
      trigger, pin, start: 'top top', end: () => `+=${((heightVh - 100) / 100) * innerHeight}`,
      scrub: reducedMotion() ? true : 1, anticipatePin: 1, invalidateOnRefresh: true,
    },
  });
  return { proxy, kill: () => { tween.scrollTrigger?.kill(); tween.kill(); }, st: () => tween.scrollTrigger! };
}
