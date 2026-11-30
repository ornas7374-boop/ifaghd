'use client';
import { useEffect, useRef } from 'react';
import { gsap, MQ, seg, lerp } from '@/lib/gsap';
import { coverMap } from '@/lib/cover';
import GlowRing from '../effects/GlowRing';
import { PhoneFrame, ProfileScreen, OrderScreen, BalancesScreen } from '../ui/PhoneScreens';
import ScreenFit from '../ui/ScreenFit';

const MAN_WIDE = [330, 445]; // man's position in finale-wide.jpg (px)

/** SCENE 10 — curtain reveal, then camera zoom-out from the hilltop to the wide sea of clouds. */
export default function Finale() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!; const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.full, () => {
      const e2 = gsap.parseEase('power2.inOut'), e3 = gsap.parseEase('power3.out'), ex = gsap.parseEase('expo.inOut');
      let origin = '24% 58%';
      const layout = () => {
        const W = innerWidth, H = innerHeight;
        const m = coverMap(W, H, 1376, 768);
        const [mx, my] = m.pt(MAN_WIDE[0], MAN_WIDE[1]);
        origin = `${mx}px ${my}px`;
        const R = Math.min(W, H) * 0.42;
        gsap.set('.fn-ring', { left: mx - R, top: my - R * 1.25, width: R * 2, height: R * 2 });
        gsap.set('.fn-wide', { transformOrigin: origin });
      };
      layout(); addEventListener('resize', layout);

      // curtain: panel rises with top corners 28 → 0
      const curtain = gsap.fromTo('.fn-panel', { borderTopLeftRadius: 28, borderTopRightRadius: 28 }, {
        borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1 },
      });
      const inner = gsap.fromTo('.fn-inner', { yPercent: -18, scale: 1.08 }, {
        yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1 },
      });

      const screens = q('.fn-screen') as HTMLElement[];
      const proxy = { p: 0 };
      const render = (p: number) => {
        const z = ex(seg(p, 0.42, 1));
        const xf = e2(seg(p, 0.42, 0.68));
        gsap.set('.fn-close', { scale: lerp(1, 0.82, z), opacity: 1 - xf, filter: `blur(${4 * xf}px)` });
        gsap.set('.fn-wide', { scale: lerp(1.6, 1, z), y: `${lerp(6, 0, z)}vh`, opacity: xf });
        gsap.set('.fn-grass', { y: `${lerp(0, 46, z) * 1.3}vh`, scale: lerp(1.15, 1.35, z), opacity: 1 - seg(p, 0.85, 1) });
        gsap.set('.fn-mist', { xPercent: lerp(-6, 8, p), opacity: 0.25 + 0.35 * xf });
        gsap.set('.fn-ring', { opacity: e3(seg(p, 0.62, 0.95)), scale: lerp(0.6, 1, e3(seg(p, 0.6, 1))) });
        const ph = e3(seg(p, 0.02, 0.2));
        gsap.set('.fn-phone', { x: `${(1 - ph) * 30}vw`, opacity: ph, rotate: 6 * (1 - ph), scale: lerp(1, 0.86, z) });
        const s12 = e2(seg(p, 0.24, 0.36)), s23 = e2(seg(p, 0.66, 0.78));
        gsap.set(screens[0], { xPercent: -100 * s12, opacity: 1 - s12 * 0.6 });
        gsap.set(screens[1], { xPercent: 100 * (1 - s12) - 100 * s23, opacity: 1 });
        gsap.set(screens[2], { xPercent: 100 * (1 - s23) });
        const hl = e3(seg(p, 0.55, 0.8));
        gsap.set('.fn-line', { yPercent: 105 * (1 - hl), stagger: 0 });
        gsap.set('.fn-link', { opacity: e3(seg(p, 0.75, 0.9)) });
      };
      const tw = gsap.to(proxy, { p: 1, ease: 'none', onUpdate: () => render(proxy.p),
        scrollTrigger: { trigger: el, start: 'top top', end: '+=220%', pin: true, scrub: 1, anticipatePin: 1 } });
      render(0);
      return () => { removeEventListener('resize', layout); [curtain, inner, tw].forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="launch" data-nav="dark" className="relative h-screen min-h-[600px] w-full bg-bg-light">
      <div className="fn-panel absolute inset-0 overflow-hidden bg-bg-dark">
        <div className="fn-inner absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/finale-wide.jpg" alt="Wide view: a man relaxing on a chair above a sea of clouds and a lake" className="fn-wide absolute inset-0 h-full w-full object-cover" style={{ opacity: 0 }} />
          <div className="fn-ring full-only absolute mix-blend-screen" style={{ opacity: 0 }}>
            <div className="absolute inset-[-10%] rounded-full bg-[radial-gradient(closest-side,rgba(255,240,220,.0)_70%,rgba(255,236,210,.35)_86%,rgba(255,236,210,0)_100%)] blur-xl" />
            <GlowRing className="h-full w-full" stroke={2} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/finale-close.jpg" alt="Close-up: a man relaxing on a modern chair on a grassy hilltop" className="fn-close full-only absolute inset-0 h-full w-full object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/mist.webp" alt="" aria-hidden className="fn-mist pointer-events-none absolute -left-[10%] top-[30%] w-[120%] opacity-40 mix-blend-screen" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/grass-foreground.webp" alt="" aria-hidden className="fn-grass full-only pointer-events-none absolute -bottom-[16vh] -left-[5%] w-[110%] origin-bottom blur-[5px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
        </div>

        <div className="fn-phone absolute right-[6vw] top-1/2 hidden w-[min(20vw,300px)] -translate-y-1/2 md:block">
          <PhoneFrame>
            <div className="fn-screen absolute inset-0"><Scaled><ProfileScreen /></Scaled></div>
            <div className="fn-screen absolute inset-0"><Scaled><OrderScreen /></Scaled></div>
            <div className="fn-screen absolute inset-0"><Scaled><BalancesScreen /></Scaled></div>
          </PhoneFrame>
        </div>

        <div className="absolute bottom-10 left-4 max-w-[560px] md:left-8">
          <h2 className="headline text-snow">
            <span className="block overflow-hidden"><span className="fn-line block">Access the world&rsquo;s</span></span>
            <span className="block overflow-hidden"><span className="fn-line block">capital with a tap.</span></span>
          </h2>
          <a href="#launch" className="fn-link mt-5 inline-flex items-center gap-2 text-[15px] text-snow/80 underline-offset-4 hover:underline">Launch your fund <span aria-hidden>→</span></a>
        </div>
      </div>
    </section>
  );
}

function Scaled({ children }: { children: React.ReactNode }) { return <ScreenFit>{children}</ScreenFit>; }
