'use client';

// Section 2 text: gray Anton, full width, drawn ONCE to a canvas texture on a plane
// IN FRONT of the mask (mask front face ≈ z 1.4), so the mask never covers the text.
// The scroll blur runs on the GPU (shader), so nothing is redrawn while scrolling.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg } from '../store';

const TEXT =
  'A WEARABLE HEALTHCARE INTERFACE DESIGNED TO SUPPORT RESPIRATORY STABILITY IN OXYGEN-REDUCED ENVIRONMENTS';
const Z = 2.2;
const CW = 2048;
const MAX_BLUR_PX = 5; // was 16: the text stays readable while it moves up

function fontFamily() {
  if (typeof window === 'undefined') return 'Impact, sans-serif';
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-anton').trim();
  return v ? `${v}, Impact, sans-serif` : 'Anton, Impact, sans-serif';
}

const frag = /* glsl */ `
  uniform sampler2D uMap; uniform float uBlur; uniform float uOpacity; uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    // 16-tap golden-angle disc blur, radius uBlur pixels
    vec4 acc = texture2D(uMap, vUv);
    float n = 1.0;
    if (uBlur > 0.05) {
      for (int i = 1; i < 16; i++) {
        float fi = float(i);
        float r = sqrt(fi / 15.0) * uBlur;
        float a = fi * 2.39996;
        acc += texture2D(uMap, vUv + vec2(cos(a), sin(a)) * r * uTexel);
        n += 1.0;
      }
    }
    acc /= n;
    gl_FragColor = vec4(acc.rgb / max(acc.a, 0.001), acc.a * uOpacity);
  }
`;
const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

export default function Statement() {
  const mesh = useRef();
  const { camera } = useThree();
  const state = useRef({ ch: 1024, ready: false });

  const { canvas, ctx, texture, material } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CW;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uMap: { value: texture },
        uBlur: { value: 0 },
        uOpacity: { value: 0 },
        uTexel: { value: new THREE.Vector2(1 / CW, 1 / 1024) },
      },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { canvas, ctx, texture, material };
  }, []);

  // draw once (and again only if fonts change)
  const drawOnce = () => {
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
    const pad = 40;
    canvas.height = Math.ceil(lines.length * lh + pad * 2);
    ctx.clearRect(0, 0, CW, canvas.height);
    ctx.font = `${size}px ${fontFamily()}`;
    ctx.fillStyle = '#9A9A9A'; // lighter gray: readable over black and over the white mask
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => {
      // justify each line to the full width, like the reference
      const ws = l.split(' ');
      const wordsW = ws.reduce((a, w) => a + ctx.measureText(w).width, 0);
      const gap = ws.length > 1 && i < lines.length - 1 ? (CW - 80 - wordsW) / (ws.length - 1) : ctx.measureText(' ').width;
      let x = 40;
      for (const w of ws) { ctx.fillText(w, x, pad + i * lh); x += ctx.measureText(w).width + gap; }
    });
    texture.needsUpdate = true;
    material.uniforms.uTexel.value.set(1 / CW, 1 / canvas.height);
    Object.assign(state.current, { ch: canvas.height, ready: true });
  };

  useEffect(() => {
    let alive = true;
    (document.fonts?.ready || Promise.resolve()).then(() => alive && drawOnce());
    return () => { alive = false; texture.dispose(); material.dispose(); };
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

    material.uniforms.uBlur.value = MAX_BLUR_PX * p;
    material.uniforms.uOpacity.value = Math.min(1, seg(store.c.s2, 0.15, 0.25)) * (1 - seg(store.c.s2, 0.82, 0.88));
  });

  return (
    <mesh ref={mesh} position={[0, 0, Z]} visible={false} renderOrder={10} material={material}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
