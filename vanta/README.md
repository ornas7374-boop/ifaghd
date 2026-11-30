# Vanta — cinematic scroll landing (placeholder brand)

Next.js 14 (App Router) · TypeScript · Tailwind 3 · GSAP 3.13 + ScrollTrigger + SplitText · Lenis (lerp 0.08) · OGL (WebGL2)

```bash
cd vanta
npm install
npm run dev        # http://localhost:3100
npm run build && npm start
```

## Scroll map (~1,350vh total on desktop)
| Section | Scroll | Component |
|---|---|---|
| Master pinned stage: Hero → T1 halftone fly-through → App in hand → T2 dither dip → Drive → T3 arc wipe → Earnings → T4 shrink-to-card | 750vh | `Stage.tsx` + `scenes/Hero, AppInHand, Drive, ArcReveal` |
| Story line + phone rise + scrubbed headline | 220vh pin | `scenes/StoryReveal.tsx` |
| Creator cards: rise → fan → expand, horizontal | 320vh pin | `scenes/Creators.tsx` |
| Stats / Marquee / FAQ | flow | `scenes/Stats, Marquee, FAQ` |
| Finale: curtain → zoom-out | 220vh pin | `scenes/Finale.tsx` |

The stage is **one** ScrollTrigger (`scrub: 1`) driving one progress value. Every layer is a pure function of it
(`render(p)` in `Stage.tsx`), so the scene budget lives in the `T` table. Change the numbers there to retime anything.

## Effect library (`src/components/effects`)
- `mediaShader.ts`: one WebGL fragment shader: **halftone** (round dots, radius from luminance, source colour, random dropout, sharp-mask), **Bayer 4×4 dither**, zoom, horizontal motion blur, saturation, darken. Layers register in `shaders` by id; timelines tween `shaders.get(id).state`.
- `HalftoneShader.tsx` / `DitherShader.tsx`: React wrappers (image / video source) with static fallbacks.
- `SpeedStreaks.tsx`: canvas streaks, speed from Lenis velocity, intensity via `data-intensity`.
- `GlowRing.tsx`: SVG ring with glow + bloom (arc wipe + finale).
- `FilmGrain.tsx`: 24fps noise overlay at 6%.

The phone UI in Scene 2 is real HTML mapped onto the photographed phone with a `matrix3d` homography
(`lib/cover.ts → quadMatrix`). The fingers are re-layered on top from `phone-hand-fingers.png`.

## Modes
- **Full** (`min-width:768px` + motion allowed): Lenis, pinning, shaders.
- **Static** (mobile or `prefers-reduced-motion`): no pinning/shaders. Scenes stack at 100svh, the halftone PNG crossfades over the photo, creator cards stack vertically. Counters, line reveals and the marquee stay.

## Placeholder assets: replace before launch
Everything in `public/media` comes from `scripts/prepare-assets.py` (re-run with `npm run assets <uploads_dir>`).
- `drive.mp4`: **generated pan over a still**, not car footage. Replace with the real car-interior clip (same name, 16:9; update `size` in `Drive.tsx`).
- `creators/*.mp4`: Ken Burns loops from stills. Replace with real talking-to-camera clips (3:4).
- `phone-hand-mask.png`, `*-fingers.png`, `hand-phone.png`, `grass-foreground.webp`, `mist.webp`: auto-keyed cut-outs; hand-mask them for production.
- Creator names, investor names, stats, FAQ answers and earnings are **fake**. Investor names are fictional on purpose; don't pair real people's names with other people's photos.
