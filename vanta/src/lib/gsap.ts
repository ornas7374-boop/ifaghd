'use client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out', duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText };

/** Desktop + motion allowed → full cinematic mode. Otherwise "static" (mobile / reduced motion). */
export const MQ = {
  full: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  static: '(max-width: 767px), (prefers-reduced-motion: reduce)',
};

export const isFullMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.full).matches;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Local 0..1 progress of p inside [a, b]. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
