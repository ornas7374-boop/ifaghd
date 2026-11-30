# Vanta — cinematic scroll landing (placeholder brand)

Production rebuild of the HTML/WebGL prototype in Next.js 14 (App Router) · TypeScript · Tailwind ·
GSAP ScrollTrigger (scrub 1, pin, anticipatePin 1) · Lenis (lerp 0.08) · Three.js.

```bash
cd vanta
npm install
npm run dev      # http://localhost:3100
npm run build && npm start
```

## Timing = the prototype's app.js
Every scroll window is copied 1:1. Pinned section heights (pin length = height − 100vh):

| Section | Height | Windows (in vh of master scroll, or 0..1 of section) |
|---|---|---|
| Master stage (scenes 1–4) | 800vh | t1 60–140 · t2 230–300 · t3 370–470 · s4 470–620 · t4 620–700 |
| Story | 300vh | words .01+i·.006 · phone .06–.34 · headline .36+i·.045 · out .82–1 |
| Creators | 420vh | rise i·.012 · fan .12–.24 · focus .28–.96 |
| Finale | 300vh | curtain 0–.25 · screens .45/.72 · zoom .6–1 · headline .84 |

`src/components/stage/MasterStage.tsx` computes the shared frame (s, t1…t4, rects) once per tick;
each stage scene registers a frame function with `useStageFrame`.

## Components
| Spec name | File |
|---|---|
| Hero | `scenes/Hero.tsx` + `webgl/HeroCards.ts` |
| HalftoneShader / DitherShader | `webgl/HalftoneShader.ts`, `webgl/DitherShader.ts` (GLSL, unchanged from app.js) |
| (compositor) | `webgl/Compositor.ts`: Three.js ShaderMaterial; drive footage is a `VideoTexture` |
| SpeedStreaks, GlowRing | `ui/SpeedStreaks.tsx`, `ui/GlowRing.tsx` |
| AppInHand, Drive, ArcReveal, ShrinkToCard | `scenes/*.tsx` |
| StoryReveal, Creators, Stats, Marquee, FAQ, Finale | `scenes/*.tsx` |

Tokens: CSS variables in `src/app/globals.css`, mirrored in `tailwind.config.ts`.

## Hero cards (Three.js)
- 18 cards (3 rows × 6, facing outward), continuous turn + faster quarter-orbit over the first 60vh.
- `MeshPhysicalMaterial`: transmission 1, roughness .15, clearcoat 1, iridescence .22. The halftone portrait is drawn
  inside the same scene as an opaque backdrop, so the glass actually refracts it.
- Faces are `CanvasTexture`s (ticker, price, % change, glowing line) + the prototype's diagonal light sweep.
- Occlusion: `hero-cutout.webp` discards any card fragment behind the head plane.
- Post: one gather pass for depth of field (front sharp, back soft) and rotational motion blur
  (screen velocity = ω·z); bloom from a separate layer that only holds the chart lines.
- Mobile: 12 cards, no DOF, no motion blur. DPR capped at 1.5. Off-screen scenes skip rendering.

## Motion rules
- Scroll animation uses transform / opacity / filter only. The haze arc is a moving circle element (not an
  animated clip-path); rounded corners fade in as overlays (no animated border-radius); the chart draws with a
  transform wipe. The FAQ's `height: auto` tween is the one layout animation, and it runs on click only.
- No film grain.
- `prefers-reduced-motion`: no smoothing, no halftone/dither, no orbit or blur; scenes crossfade.

## Placeholders — replace before launch
- `public/media/drive.mp4`: **generated stand-in** (slow push over `mountains.webp`). Swap in the real drive
  footage with the same name; `drive-poster.jpg` is shown until it plays.
- Creator videos: none were supplied. Add `public/media/creators/<name>.mp4` and set `video` on that creator in
  `src/lib/data.ts`; the card then lazy-loads an autoplay/muted/loop clip instead of the still.
- All names, funds and figures are sample content.
