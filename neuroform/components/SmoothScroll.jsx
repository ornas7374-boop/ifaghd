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

    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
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
