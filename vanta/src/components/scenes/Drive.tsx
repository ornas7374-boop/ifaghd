'use client';
import DitherShader from '../effects/DitherShader';
import Earnings from './Earnings';

/** SCENE 3 — THE DRIVE. Video through the dither shader; scroll only drives the transition. */
export default function Drive() {
  return (
    <div data-layer="drive" className="layer z-[3] bg-bg-dark" style={{ opacity: 0 }}>
      <div className="drive-shake absolute -inset-2">
        {/* PLACEHOLDER: /media/drive.mp4 is a generated pan — replace with real car-interior footage */}
        <DitherShader id="drive" video="/media/drive.mp4" poster="/media/drive-poster.jpg" size={[1600, 900]} initial={{ zoom: 1.15, blurX: 8 }} />
      </div>
      <div className="vignette pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(0,0,0,.55)_0%,rgba(0,0,0,.15)_45%,transparent_70%)]" />
      <Earnings tone="light" cls="drive-earn" amount="100,000" subs="300" />
      <div className="drive-cap absolute bottom-8 left-4 text-[clamp(28px,3vw,44px)] font-medium tracking-[-0.03em] text-snow md:left-8">Monetize your strategy.</div>
    </div>
  );
}
