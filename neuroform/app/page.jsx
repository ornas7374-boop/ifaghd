'use client';

import dynamic from 'next/dynamic';
import SmoothScroll from '@/components/SmoothScroll';
import Director from '@/components/Director';
import TopBar from '@/components/ui/TopBar';
import Preloader from '@/components/ui/Preloader';
import Cursor from '@/components/ui/Cursor';
import Grain from '@/components/ui/Grain';
import DecodeText from '@/components/ui/DecodeText';

// WebGL only runs in the browser.
const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Director />
      <Scene />
      <Grain />
      <Cursor />
      <TopBar />
      <Preloader />
      <div id="flash" className="flash" />

      <main style={{ position: 'relative', zIndex: 2 }}>
        {/* 1 — HERO (150vh). Skull + mask live in the WebGL canvas behind. */}
        <section id="s1" className="scene" style={{ height: '150vh' }}>
          <div className="stage">
            <div className="mono corner" style={{ left: 28, bottom: 28, position: 'absolute' }}>
              <span className="dot-live" />SCAN 01 / CRANIAL MAP
            </div>
            <h1 id="hero-head" className="anton hero-head">
              <DecodeText mode="time" text="NEURO LAYERED" prefix={<span className="slash">/</span>} pixels />
              <br />
              <DecodeText mode="time" text="INTELLIGENCE" delay={0.12} pixels />
              <br />
              <DecodeText mode="time" text="SYSTEM" delay={0.24} prefix={<span className="bullet" />} pixels />
            </h1>
          </div>
        </section>

        {/* 2 — STATEMENT (250vh). Gray blurred text is a 3D plane behind the mask. */}
        <section id="s2" className="scene" style={{ height: '250vh' }}>
          <div className="stage" />
        </section>

        {/* 3 — FILTER STACK (300vh). Fully WebGL. */}
        <section id="s3" className="scene" style={{ height: '300vh' }}>
          <div className="stage">
            <div className="mono" style={{ position: 'absolute', left: 28, bottom: 28, color: 'rgba(237,234,228,.55)' }}>
              04 LAYER FILTRATION / <span style={{ color: 'var(--teal)' }}>O₂ IN</span> · <span style={{ color: 'var(--orange)' }}>CO₂ OUT</span>
            </div>
          </div>
        </section>

        {/* 4 — X-RAY SPOTLIGHT (150vh) */}
        <section id="s4" className="scene" style={{ height: '150vh' }}>
          <div className="stage xr-stage">
            <div className="curtain" />
            <div id="xr-move" className="xr-move">
              <div id="xr-light" className="xr-image" />
              <div className="xr-card">
                <img src="/images/subject.jpg" alt="Subject wearing the NEUROFORM mask" />
                <div className="panel">
                  <div className="mono" style={{ color: 'rgba(237,234,228,.55)' }}>PATIENT FILE / 0427</div>
                  <div className="mono" style={{ lineHeight: 1.7, letterSpacing: '.12em' }}>
                    THORACIC SCAN — AIRWAY<br />RESPONSE UNDER LOW O₂
                  </div>
                  <span className="mono tag">VERIFIED</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5 — PRODUCT (250vh) */}
        <section id="s5" className="scene" style={{ height: '250vh' }}>
          <div className="stage p-stage">
            <div className="curtain" />
            <div id="p-title" className="p-title">
              <h2 className="anton">
                <DecodeText mode="scroll" id="oxygen" text="OXYGEN" />
                <br />
                <span className="box12">12</span>
                <DecodeText mode="scroll" id="band" text="BAND" />
              </h2>
            </div>
            <p id="p-spec" className="mono p-spec">
              TWELVE-CHANNEL RESPIRATORY BAND. CONTINUOUS SPO₂, AIRFLOW AND CO₂ SENSING,
              ADAPTIVE FILTRATION AND HAPTIC ALERTS — CALIBRATED FOR OXYGEN-REDUCED ENVIRONMENTS.
            </p>
            <div id="p-card" className="p-card-wrap">
              <span className="streak" style={{ left: '-14%' }} />
              <span className="streak" style={{ left: '-22%', opacity: 0.5 }} />
              <span className="streak" style={{ right: '-14%' }} />
              <span className="streak" style={{ right: '-22%', opacity: 0.5 }} />
              <div className="p-card">
                <div className="mono" style={{ position: 'absolute', left: 18, right: 18, top: 18, display: 'flex', justifyContent: 'space-between', color: '#3a3a3a' }}>
                  <span>NF-12 / BAND</span><span>REV 2026.1</span>
                </div>
                <div className="mono" style={{ position: 'absolute', left: 18, top: 44, color: '#3a3a3a', lineHeight: 1.9, fontSize: 9 }}>
                  WEIGHT 38G<br />BATTERY 72H<br />SENSORS 12<br />IP68
                </div>
                <div className="band"><span className="anton" style={{ color: 'var(--white)', fontSize: 34 }}>/</span></div>
                <div className="mono" style={{ position: 'absolute', left: 18, right: 18, bottom: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: 8, color: '#555' }}>
                  <span>· SPO₂ SENSING</span><span>· AIRFLOW MAP</span>
                  <span>· CO₂ VENT</span><span>· HAPTIC ALERT</span>
                  <span>· BLE 5.3</span><span>· MEDICAL GRADE</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6 — OUTRO (200vh). Transparent so the 3D tube shows through. */}
        <section id="s6" className="scene" style={{ height: '200vh' }}>
          <div className="stage">
            <h2 id="o-text" className="anton o-text">
              THE <span className="blob-n">
                <svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#c1121f" d="M52 6c22 2 42 18 40 42s-14 44-40 46S6 78 8 50 30 4 52 6z" /></svg>
                <span>N</span>
              </span>EUROFORM<br />TECH MADE TO BE<br />WORN
            </h2>
          </div>
        </section>

        <footer className="mono">
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            <a href="#">INSTAGRAM</a><a href="#">LINKEDIN</a><a href="#">BEHANCE</a><a href="mailto:hello@neuroform.io">HELLO@NEUROFORM.IO</a>
          </div>
          <span>© 2026 NEUROFORM — ALL RIGHTS RESERVED</span>
          <a href="#top" className="hit" onClick={(e) => { e.preventDefault(); window.__lenis ? window.__lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            BACK TO TOP ↑
          </a>
        </footer>
      </main>
    </>
  );
}
