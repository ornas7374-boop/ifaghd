'use client';

// X-ray skull: fresnel rim shader + scanlines, drawn three times
// (main + green + yellow, offset in x) for the chromatic split.
// Image hologram (public/images/skull-scan.jpg) unless /public/models/skull.glb exists.
import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { store, seg, inOut } from '../store';
import { useOptionalModel, normalize } from './useOptionalModel';

const vert = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColor; uniform float uTime; uniform float uOpacity; uniform float uPower;
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
    float scan = 0.7 + 0.3 * sin(vW.y * 140.0 - uTime * 5.0);
    float band = smoothstep(0.0, 0.05, fract(vW.y * 0.6 - uTime * 0.35)) * 0.35 + 0.65;
    float flick = 0.92 + 0.08 * sin(uTime * 31.0) * sin(uTime * 7.0);
    vec3 col = uColor * (f * 2.6 + 0.035) * scan * band * flick * uOpacity;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeMat(color, power) {
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms: {
      uColor: { value: new THREE.Color(...color) },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uPower: { value: power },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

// Image-based hologram: the X-ray skull render (black bg) drawn additively,
// so black disappears and only the glow remains. Scanlines + flicker on top.
const imgFrag = /* glsl */ `
  uniform sampler2D uMap; uniform vec3 uColor; uniform float uTime; uniform float uOpacity;
  varying vec2 vUv; varying vec3 vW;
  void main() {
    vec3 tex = texture2D(uMap, vUv).rgb;
    float lum = max(tex.r, max(tex.g, tex.b));
    float scan = 0.82 + 0.18 * sin(vW.y * 140.0 - uTime * 5.0);
    float band = smoothstep(0.0, 0.05, fract(vW.y * 0.6 - uTime * 0.35)) * 0.25 + 0.75;
    float flick = 0.94 + 0.06 * sin(uTime * 31.0) * sin(uTime * 7.0);
    // soft edge so the plane border never shows
    vec2 e = smoothstep(0.0, 0.12, vUv) * smoothstep(0.0, 0.12, 1.0 - vUv);
    vec3 col = mix(tex, uColor * lum, 0.35) * scan * band * flick * uOpacity * e.x * e.y * 1.25;
    gl_FragColor = vec4(col, 1.0);
  }
`;
const imgVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

function ImageSkull({ material }) {
  const map = useTexture('/images/skull-scan.jpg');
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    material.uniforms.uMap = { value: map };
    material.vertexShader = imgVert;
    material.fragmentShader = imgFrag;
    material.side = THREE.FrontSide;
    material.needsUpdate = true;
  }, [map, material]);
  // 1408×768 source; skull fills ~80% of its height
  return (
    <mesh material={material} position={[0, 0.05, 0]}>
      <planeGeometry args={[2.6 * (1408 / 768), 2.6]} />
    </mesh>
  );
}

function GLBSkull({ material }) {
  const { scene } = useGLTF('/models/skull.glb');
  const obj = useMemo(() => {
    const o = scene.clone(true);
    o.traverse((m) => { if (m.isMesh) m.material = material; });
    return normalize(o, 2.1);
  }, [scene, material]);
  return <primitive object={obj} />;
}

export default function Skull() {
  const root = useRef();
  const hasGLB = useOptionalModel('/models/skull.glb');
  const mats = useMemo(
    () => [makeMat([0.75, 1.0, 0.9], 2.2), makeMat([0.1, 1.0, 0.25], 2.6), makeMat([1.0, 0.85, 0.05], 2.6)],
    []
  );
  const offsets = [0, -0.028, 0.028];

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const c = store.c;
    const t = state.clock.elapsedTime;
    const e = inOut(store.intro);
    const opacity = (1 - 0.6 * seg(c.s1, 0, 1)) * (1 - seg(c.s2, 0, 0.2));
    g.visible = store.active <= 2 && opacity > 0.01;
    if (!g.visible) return;

    const mob = store.mobile;
    const hero = mob ? [0, 1.0, 0, 0.8] : [-1.9, 0, 0, 1.15];
    const pre = [0, 0.15, 0, 0.55];
    // preloader pulse: 1 → 1.05, 1.2s loop (fades out as intro runs)
    const pulse = 1 + 0.05 * (0.5 - 0.5 * Math.cos((t / 1.2) * Math.PI * 2)) * (1 - e);
    const s = THREE.MathUtils.lerp(pre[3], hero[3], e) * pulse;
    g.position.set(THREE.MathUtils.lerp(pre[0], hero[0], e), THREE.MathUtils.lerp(pre[1], hero[1], e) + c.s1 * 0.6, 0);
    g.scale.setScalar(s);
    g.rotation.y = hasGLB ? (store.reduced ? 0.5 : t * 0.25) + store.mouse.x * 0.15 : (store.reduced ? 0 : Math.sin(t * 0.4) * 0.08) + store.mouse.x * 0.12;
    g.rotation.x = -0.08 + store.mouse.y * 0.08;

    // ghosting: chromatic copies drift apart as you scroll
    const ghost = 1 + c.s1 * 3;
    mats.forEach((m, i) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uOpacity.value = opacity * (i === 0 ? 1 : 0.55);
    });
    g.children.forEach((child, i) => { child.position.x = offsets[i] * ghost; });
  });

  return (
    <group ref={root} visible={false}>
      {mats.map((m, i) => (
        <group key={i}>
          {hasGLB ? (
            <Suspense fallback={null}>
              <GLBSkull material={m} />
            </Suspense>
          ) : (
            <ImageSkull material={m} />
          )}
        </group>
      ))}
    </group>
  );
}
