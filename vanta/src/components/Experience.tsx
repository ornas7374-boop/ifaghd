'use client';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { initSmoothScroll, scrollState } from '@/lib/scroll';
import Nav from './ui/Nav';
import MasterStage from './stage/MasterStage';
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
    const stop = initSmoothScroll();

    // nav theme: the section under the nav wins
    const html = document.documentElement;
    const tick = () => {
      let theme = 'dark';
      document.querySelectorAll<HTMLElement>('[data-nav]').forEach((s) => {
        if (s === html) return;
        const r = s.getBoundingClientRect();
        if (r.top <= 38 && r.bottom > 38) theme = s.dataset.nav!;
      });
      if (html.dataset.nav !== theme) html.dataset.nav = theme;
    };
    gsap.ticker.add(tick);

    // in-page links: let Lenis glide (or jump under reduced motion)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      const id = a.getAttribute('href')!.slice(1);
      let y = 0;
      if (id === 'finale-cta') { const fin = document.getElementById('finale'); const st = ScrollTrigger.getAll().find((t) => t.trigger === fin); y = st ? st.end - 2 : document.body.scrollHeight; }
      else if (id !== 'top') { const el = document.getElementById(id); if (el) y = el.getBoundingClientRect().top + scrollY; }
      if (scrollState.lenis) scrollState.lenis.scrollTo(y, { duration: 2.4 }); else scrollTo(0, y);
    };
    document.addEventListener('click', onClick);

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh());
    return () => { stop(); gsap.ticker.remove(tick); document.removeEventListener('click', onClick); };
  }, []);

  return (
    <>
      <Nav />
      <main>
        <MasterStage />
        <StoryReveal />
        <Creators />
        <Stats />
        <Marquee />
        <FAQ />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
