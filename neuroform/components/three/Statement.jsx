'use client';

// Section 2 text: gray Anton, full width, drawn to a canvas texture on a plane
// IN FRONT of the mask (mask front face ≈ z 1.4), so the mask never covers the text.
// The plane is sized to the viewport at its depth, so on-screen layout is unchanged.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg } from '../store';

const TEXT =
  'A WEARABLE HEALTHCARE INTERFACE DESIGNED TO SUPPORT RESPIRATORY STABILITY IN OXYGEN-REDUCED ENVIRONMENTS';
const Z = 2.2;
const CW = 2048;

function fontFamily() {
  if (typeof window === 'undefined') return 'Impact, sans-serif';
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-anton').trim();
  return v ? `${v}, Impact, sans-serif` : 'Anton, Impact, sans-serif';
}

export default function Statement() {
  const mesh = useRef();
  const { camera } = useThree();
  const state = useRef({ blur: -1, lines: [], ch: 1024, ready: false });

  const { canvas, ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CW;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { canvas, ctx, texture };
  }, []);

  const layout = () => {
    const size = 190;
    const lh = size * 0.98;
    ctx.font = `${size}px ${fontFamily()}`;
    const words = TEXT.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > CW - 80 && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    const pad = 80; // room for blur
    canvas.height = Math.ceil(lines.length * lh + pad * 2);
    Object.assign(state.current, { lines, size, lh, pad, ch: canvas.height, ready: true, blur: -1 });
  };

  const draw = (blur) => {
    const s = state.current;
    ctx.clearRect(0, 0, CW, s.ch);
    ctx.font = `${s.size}px ${fontFamily()}`;
    ctx.fillStyle = '#5A5A5A';
    ctx.textBaseline = 'top';
    if ('filter' in ctx) ctx.filter = blur > 0.2 ? `blur(${blur}px)` : 'none';
    s.lines.forEach((l, i) => {
      // justify each line to the full width, like the reference
      const words = l.split(' ');
      const wordsW = words.reduce((a, w) => a + ctx.measureText(w).width, 0);
      const gap = words.length > 1 && i < s.lines.length - 1 ? (CW - 80 - wordsW) / (words.length - 1) : ctx.measureText(' ').width;
      let x = 40;
      for (const w of words) { ctx.fillText(w, x, s.pad + i * s.lh); x += ctx.measureText(w).width + gap; }
    });
    if ('filter' in ctx) ctx.filter = 'none';
    texture.needsUpdate = true;
    s.blur = blur;
  };

  useEffect(() => {
    let alive = true;
    const go = () => { if (alive) { layout(); draw(0); } };
    (document.fonts?.ready || Promise.resolve()).then(go);
    return () => { alive = false; texture.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const p = seg(store.c.s2, 0.2, 0.85);
    const on = store.active === 2 && store.c.s2 > 0.15 && store.c.s2 < 0.9 && state.current.ready;
    m.visible = on;
    if (!on) return;

    // size the plane to the full viewport width at its depth
    const dist = camera.position.z - Z;
    const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const vw = vh * camera.aspect;
    const w = vw * 0.98;
    const h = w * (state.current.ch / CW);
    m.scale.set(w, h, 1);
    // scrolls up through the frame
    m.position.y = THREE.MathUtils.lerp(-(vh / 2 + h / 2), vh / 2 + h / 2, p);

    const blur = Math.round(16 * p * 2) / 2; // quantized: redraw only on change
    if (blur !== state.current.blur) draw(blur);
    m.material.opacity = Math.min(1, seg(store.c.s2, 0.15, 0.25)) * (1 - seg(store.c.s2, 0.82, 0.88));
  });

  return (
    <mesh ref={mesh} position={[0, 0, Z]} visible={false} renderOrder={10}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
