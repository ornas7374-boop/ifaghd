'use client';

// Reads scroll progress of each sticky section (ScrollTrigger), smooths it
// ("scrub: 1"), and drives every DOM overlay. The 3D scene reads the same store.
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { store, SECTIONS, seg, smooth, inOut, clamp } from './store';

gsap.registerPlugin(ScrollTrigger);

export default function Director() {
  useEffect(() => {
    const triggers = SECTIONS.map((id) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top top',
        end: id === 's6' ? 'bottom bottom' : 'bottom top',
        onUpdate: (self) => { store.t[id] = self.progress; },
        onRefresh: (self) => { store.t[id] = self.progress; },
      })
    );

    const $ = (id) => document.getElementById(id);
    const el = {
      head: $('hero-head'), flash: $('flash'), light: $('xr-light'), move: $('xr-move'),
      title: $('p-title'), spec: $('p-spec'), card: $('p-card'), otext: $('o-text'),
    };

    const stages = SECTIONS.map((id) => document.querySelector(`#${id} > .stage`));
    const secs = SECTIONS.map((id) => document.getElementById(id));
    const vis = SECTIONS.map(() => null);

    // spotlight follows cursor with lerp 0.08
    const spot = { x: 0.5, y: 0.46 };

    const tick = (time, deltaMs) => {
      const dt = Math.min(0.1, (deltaMs || 16) / 1000);
      const k = store.reduced ? 1 : 1 - Math.exp(-dt * 11); // short scrub: responsive, still smooth
      // skull → mask transition: from S1 at 50% to S2 at 20%
      const y = window.scrollY;
      const a1 = secs[0].offsetTop + secs[0].offsetHeight * 0.5;
      const b1 = secs[1].offsetTop + secs[1].offsetHeight * 0.2;
      store.t.m1 = clamp((y - a1) / (b1 - a1));
      for (const id of [...SECTIONS, 'm1']) store.c[id] += (store.t[id] - store.c[id]) * k;
      const c = store.c;

      // active section = the one whose scroll range contains the current scroll position
      store.active = 7;
      for (let i = 0; i < secs.length; i++) {
        const top = secs[i].offsetTop, end = top + secs[i].offsetHeight - (i === 5 ? window.innerHeight : 0);
        if (y >= top - 1 && y < end) { store.active = i + 1; break; }
      }
      if (y < secs[0].offsetTop) store.active = 1;

      // show only the active stage (the hero stays while it slides out during the mask transition)
      stages.forEach((st, i) => {
        if (!st) return;
        const on = store.active === i + 1
          || (i === 0 && store.active === 2 && c.m1 < 0.999)
          || (i === 5 && store.active === 7); // outro stays under the footer
        if (vis[i] !== on) { st.style.visibility = on ? 'visible' : 'hidden'; vis[i] = on; }
      });
      // hero stage leaves upward during the transition, as the old sticky scroll-out did
      if (stages[0]) stages[0].style.transform = `translate3d(0, ${-window.innerHeight * 1.05 * inOut(seg(c.m1, 0.07, 0.79))}px, 0)`;

      // HERO headline: in after intro; it is NOT faded out: it stays over the arriving mask
      // and leaves by scrolling up with the hero stage (as in the reference).
      if (el.head) {
        const o = clamp(store.intro * 2 - 1);
        el.head.style.opacity = o;
        el.head.style.transform = `translate3d(0, ${-c.s1 * 60}px, 0)`;
      }

      // White flash: s3 92–97% up, hold to 100%, fades during the first part of s4
      if (el.flash) {
        const up = seg(c.s3, 0.92, 0.97);
        const down = seg(c.s4, 0.0, 0.25);
        el.flash.style.opacity = store.active >= 3 && store.active <= 4 ? up * (1 - down) : 0;
      }

      // X-RAY spotlight
      if (el.light) {
        const tx = (store.mouse.x + 1) / 2, ty = (1 - store.mouse.y) / 2;
        spot.x += (tx - spot.x) * 0.08; spot.y += (ty - spot.y) * 0.08;
        el.light.style.setProperty('--mx', `${spot.x * 100}%`);
        el.light.style.setProperty('--my', `${spot.y * 100}%`);
        const r = store.mobile ? 60 : 35;
        el.light.style.setProperty('--r', `${r * (0.6 + 0.4 * seg(c.s4, 0, 0.2))}vw`);
      }
      if (el.move) el.move.style.transform = `translate3d(0, ${-100 * inOut(seg(c.s4, 0.75, 1))}vh, 0)`;

      // PRODUCT
      store.decoders.oxygen?.(seg(c.s5, 0.02, 0.2));
      store.decoders.band?.(seg(c.s5, 0.08, 0.25));
      const shrink = inOut(seg(c.s5, 0.25, 0.5));
      if (el.title) {
        const s = 1 - 0.6 * shrink;
        const y = (-window.innerHeight * 0.5 + 150) * shrink;
        el.title.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
      }
      if (el.spec) el.spec.style.opacity = seg(c.s5, 0.38, 0.5);
      if (el.card) {
        const rise = inOut(seg(c.s5, 0.5, 0.82));
        const grow = 0.55 + 0.45 * smooth(seg(c.s5, 0.62, 1));
        el.card.style.transform = `translate3d(-50%, ${(1 - rise) * 110}%, 0) scale(${grow})`;
      }

      // OUTRO headline fades up as the blur starts
      if (el.otext) {
        const o = smooth(seg(c.s6, 0.18, 0.45));
        el.otext.style.opacity = o;
        el.otext.style.transform = `translate3d(0, ${(1 - o) * 40}px, 0)`;
      }
    };

    gsap.ticker.add(tick);
    const onResize = () => { store.mobile = window.matchMedia('(max-width: 860px)').matches; ScrollTrigger.refresh(); };
    window.addEventListener('resize', onResize);
    // fonts change layout → refresh once loaded
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', onResize);
      triggers.forEach((t) => t.kill());
    };
  }, []);
  return null;
}
