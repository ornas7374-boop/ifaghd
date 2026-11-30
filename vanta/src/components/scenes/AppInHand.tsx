'use client';
import HalftoneShader from '../effects/HalftoneShader';
import { PortfolioScreen } from '../ui/PhoneScreens';
import { smoothPath, walk } from '@/lib/data';
import { coverMap, quadMatrix } from '@/lib/cover';

export const PHONE_QUAD: [number, number][] = [[953, 311], [1063, 314], [1001, 629], [891, 625]]; // TL TR BR BL (image px)
/** Static mode crops toward the phone. */
export const APP_STATIC_FOCUS = 0.74;

/** Places the HTML screen + fingers over the photographed phone for a given cover crop. */
export function placePhoneUI(root: HTMLElement, W: number, H: number, focusX: number) {
  const am = coverMap(W, H, 1376, 768, focusX, 0.5);
  const screen = root.querySelector<HTMLElement>('.app-screen')!;
  screen.style.transform = quadMatrix(390, 844, PHONE_QUAD.map(([x, y]) => am.pt(x, y)));
  const [fx, fy] = am.pt(840, 280);
  const f = root.querySelector<HTMLElement>('.app-fingers')!;
  Object.assign(f.style, { transform: `translate(${fx}px, ${fy}px)`, width: `${280 * am.s}px`, height: `${488 * am.s}px` });
  return am;
}

export const CHIPS = [
  { label: 'Dubai', img: '/media/investors/inv-2.jpg', x: -250, y: -170 },
  { label: 'Coinbase', img: '/media/investors/inv-5.jpg', x: 190, y: -230 },
  { label: '+12.4%', img: '/media/creators/brooker.jpg', x: 230, y: -20, up: true },
  { label: 'NVDA ×3', img: '/media/investors/inv-1.jpg', x: -290, y: 60 },
  { label: 'London', img: '/media/investors/inv-3.jpg', x: 200, y: 170 },
  { label: '+$842', img: '/media/investors/inv-4.jpg', x: -200, y: 220, up: true },
];

/** SCENE 2 — APP IN HAND. Real HTML UI composited onto the photographed phone; fingers re-layered on top. */
export default function AppInHand() {
  const d = smoothPath(walk(5, 24, 1.4).map((v) => 0.25 + v * 0.6), 1000, 420);
  return (
    <div data-layer="app" className="layer z-[2] bg-bg-dark" style={{ opacity: 0 }}>
      <div className="app-world absolute inset-0">
        <HalftoneShader id="app" src="/media/phone-hand.jpg" mask="/media/phone-hand-mask.png" size={[1376, 768]}
          fallbackHalftone="/media/phone-halftone.png" fallbackPosition={`${APP_STATIC_FOCUS * 100}% 50%`} alt="Man in profile looking down at a phone"
          initial={{ cell: 28, useMask: 1, alphaDots: 0, focusX: 0.62 }} />

        {/* glowing area chart BEHIND the phone: masked by the inverted phone+hand mask */}
        <div className="app-chart full-only pointer-events-none absolute" data-img-rect="760,250,1376,700">
          <svg viewBox="0 0 1000 440" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="bigArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34D27B" stopOpacity=".42" /><stop offset=".55" stopColor="#1f8a4f" stopOpacity=".12" /><stop offset="1" stopColor="#34D27B" stopOpacity="0" /></linearGradient>
              <linearGradient id="edgeFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" stopOpacity="1" /><stop offset=".9" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              <mask id="edgeMask" maskContentUnits="userSpaceOnUse"><rect x="-50" y="-100" width="1100" height="640" fill="url(#edgeFade)" /></mask>
            </defs>
            <g mask="url(#edgeMask)">
            <path className="app-chart-fill" d={`${d} L1000,440 L0,440 Z`} fill="url(#bigArea)" opacity="0" />
            <path className="app-chart-glow" d={d} fill="none" stroke="#34D27B" strokeWidth="10" opacity="0" style={{ filter: 'blur(20px)' }} />
            <path className="app-chart-line" d={d} fill="none" stroke="#5CF09B" strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            </g>
          </svg>
        </div>

        {/* phone screen (390×844 UI → quad via matrix3d) */}
        <div className="app-screen absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width: 390, height: 844, borderRadius: 54 }}>
          <PortfolioScreen />
        </div>
        {/* fingers back on top of the HTML screen */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="app-fingers pointer-events-none absolute left-0 top-0 origin-top-left" src="/media/phone-hand-fingers.png" alt="" aria-hidden width={280} height={488} />

        <div className="app-chips full-only pointer-events-none absolute left-0 top-0 h-0 w-0">
          {CHIPS.map((c) => (
            <div key={c.label} className="app-chip absolute left-0 top-0" style={{ opacity: 0 }}>
              <div className="app-chip-float">
              <div className="glass flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full py-1 pl-1 pr-3 text-[13px] text-snow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt="" className="h-6 w-6 rounded-full object-cover" />
                <span className={c.up ? 'tnum text-up' : ''}>{c.label}</span>
              </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="vignette pointer-events-none absolute inset-0" />
      <div className="absolute bottom-8 left-4 md:left-8">
        <div className="eyebrow mb-3 text-snow-muted">Autopilot investing</div>
        <div className="relative h-[1.1em] overflow-hidden text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em] text-snow">
          <div className="cap-a">Pick your stocks.</div>
          <div className="cap-b absolute inset-0 translate-y-full">Users invest.</div>
        </div>
      </div>
    </div>
  );
}
