'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { store } from './store';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    store.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    store.mobile = window.matchMedia('(max-width: 860px)').matches;
    if (store.reduced) return;

    // light, responsive smoothing (was duration 1.2s, which stacked with the scrub smoothing)
    const lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.1, touchMultiplier: 1.4 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Hold scrolling during the preloader.
    lenis.stop();
    const go = () => lenis.start();
    window.addEventListener('nf:ready', go);

    return () => {
      window.removeEventListener('nf:ready', go);
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);
  return null;
}
