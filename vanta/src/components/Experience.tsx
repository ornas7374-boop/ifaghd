'use client';
import { useEffect } from 'react';
import { gsap, ScrollTrigger, SplitText, MQ } from '@/lib/gsap';
import { initSmoothScroll } from '@/lib/scroll';
import Nav from './ui/Nav';
import FilmGrain from './effects/FilmGrain';
import Stage from './Stage';
import StoryReveal from './scenes/StoryReveal';
import Creators from './scenes/Creators';
import Stats from './scenes/Stats';
import Marquee from './scenes/Marquee';
import FAQ from './scenes/FAQ';
import Finale from './scenes/Finale';
import Footer from './scenes/Footer';

export default function Experience() {
  useEffect(() => {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    const full = matchMedia(MQ.full).matches;
    const stopScroll = initSmoothScroll(full);

    // Line-mask reveals: split by lines, yPercent 100 → 0, stagger .06
    const splits: SplitText[] = [];
    document.fonts.ready.then(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-lines').forEach((node) => {
        const s = SplitText.create(node, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
        splits.push(s);
        const inHero = !!node.closest('[data-layer=hero]');
        gsap.from(s.lines, {
          yPercent: 100, duration: 1.2, ease: 'power3.out', stagger: 0.06, delay: inHero ? 0.5 : 0,
          scrollTrigger: inHero ? undefined : { trigger: node, start: 'top 85%', once: true },
        });
      });
      ScrollTrigger.refresh();
    });

    // Nav theme: whichever [data-nav] section sits under the nav wins
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));
    let list = sections();
    const html = document.documentElement;
    const tick = () => {
      let theme = 'dark';
      for (const s of list) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) theme = s.dataset.nav!; }
      if (html.dataset.navTheme !== theme) html.dataset.navTheme = theme;
    };
    gsap.ticker.add(tick);
    const onR = () => { list = sections(); };
    addEventListener('resize', onR);
    return () => { stopScroll(); gsap.ticker.remove(tick); removeEventListener('resize', onR); splits.forEach((s) => s.revert()); };
  }, []);

  return (
    <main className="relative">
      <Nav />
      <Stage />
      <div className="relative bg-bg-light">
        <StoryReveal />
        <Creators />
        <Stats />
        <Marquee />
        <FAQ />
      </div>
      <Finale />
      <Footer />
      <FilmGrain />
    </main>
  );
}
