'use client';

// Section 3: four thin discs on a diagonal, GPU particle streaks
// (teal in from the left, red/orange burst out to the right),
// snap together (power4.in), become one ring, hyperspace streaks.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg, inOut, power4In } from '../store';

const R = 1.1;

const particleVert = /* glsl */ `
  attribute vec4 aSeed; attribute float aEnd; attribute float aKind;
  uniform float uTime; uniform float uGap; uniform float uBoost;
  uniform vec3 uTeal; uniform vec3 uRed; uniform vec3 uOrange;
  varying float vA; varying vec3 vC;
  const float TAU = 6.2831853;
  vec3 tealPos(float ph, vec4 s) {
    float x = mix(-7.0, -1.5 * uGap, ph);
    float r0 = 0.3 + s.y * 2.6;
    float r = mix(r0, s.y * 0.95, smoothstep(0.0, 1.0, ph));
    float a = s.z * TAU + ph * 0.6;
    return vec3(x, r * cos(a), r * sin(a));
  }
  vec3 redPos(float ph, vec4 s) {
    float a = s.z * TAU;
    float cone = 0.12 + s.y * 0.95;
    vec3 dir = normalize(vec3(1.0, cone * cos(a), cone * sin(a)));
    vec3 o = vec3(1.5 * uGap, s.w * 0.8 * cos(a), s.w * 0.8 * sin(a));
    return o + dir * (ph * ph * 7.0);
  }
  void main() {
    bool teal = aKind < 0.5;
    float speed = (teal ? 0.16 + aSeed.w * 0.12 : 0.2 + aSeed.x * 0.16) * uBoost;
    float ph = fract(aSeed.x * 7.13 + uTime * speed);
    float len = teal ? 0.04 : 0.06;
    float pv = max(ph - (1.0 - aEnd) * len, 0.0);
    vec3 p = teal ? tealPos(pv, aSeed) : redPos(pv, aSeed);
    vA = aEnd * smoothstep(0.0, 0.08, ph) * (1.0 - smoothstep(0.82, 1.0, ph));
    vC = teal ? uTeal : mix(uOrange, uRed, aSeed.w);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const lineFrag = /* glsl */ `
  uniform float uAlpha; varying float vA; varying vec3 vC;
  void main() { gl_FragColor = vec4(vC * vA * uAlpha, 1.0); }
`;
const hyperVert = /* glsl */ `
  attribute vec4 aSeed; attribute float aEnd;
  uniform float uTime; uniform float uPush; uniform vec3 uTeal;
  varying float vA; varying vec3 vC;
  void main() {
    float a = aSeed.x * 6.2831853;
    float r = 1.05 + aSeed.y * aSeed.y * 6.0;
    float z = mod(aSeed.z * 40.0 + uTime * (18.0 + 40.0 * uPush), 40.0) - 34.0;
    z -= (1.0 - aEnd) * (0.4 + uPush * 7.0);
    vA = aEnd * (0.4 + 0.6 * aSeed.w);
    vC = mix(uTeal, vec3(1.0), aSeed.w * 0.4);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(r * cos(a), r * sin(a), z, 1.0);
  }
`;

function lineGeometry(count, withKind) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 2 * 3); // positions are computed in the shader
  const seed = new Float32Array(count * 2 * 4);
  const end = new Float32Array(count * 2);
  const kind = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const s = [Math.random(), Math.random(), Math.random(), Math.random()];
    const k = i % 2; // half teal, half red
    for (let e = 0; e < 2; e++) {
      const v = i * 2 + e;
      seed.set(s, v * 4);
      end[v] = e;
      kind[v] = k;
    }
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  if (withKind) g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
  return g;
}

const color = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

export default function FilterStack() {
  const root = useRef();
  const stack = useRef();
  const discs = useRef([]);
  const hyper = useRef();

  const count = typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches ? 5000 : 20000;

  const particles = useMemo(() => {
    const geo = lineGeometry(count, true);
    const mat = new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: lineFrag,
      uniforms: {
        uTime: { value: 0 }, uGap: { value: 0.35 }, uAlpha: { value: 0 }, uBoost: { value: 1 },
        uTeal: { value: color('#2FD6C3', 2.2) },
        uRed: { value: color('#C1121F', 2.2) },
        uOrange: { value: color('#FF4A1C', 2.6) },
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    });
    return new THREE.LineSegments(geo, mat);
  }, [count]);

  const streaks = useMemo(() => {
    const geo = lineGeometry(count > 5000 ? 1800 : 600, false);
    const mat = new THREE.ShaderMaterial({
      vertexShader: hyperVert,
      fragmentShader: lineFrag,
      uniforms: { uTime: { value: 0 }, uPush: { value: 0 }, uAlpha: { value: 0 }, uTeal: { value: color('#2FD6C3', 3) } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    });
    return new THREE.LineSegments(geo, mat);
  }, [count]);

  const mats = useMemo(() => ({
    glass: new THREE.MeshPhysicalMaterial({
      color: '#0a0d10', roughness: 0.18, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1,
      transparent: true, opacity: 0.88, side: THREE.DoubleSide,
    }),
    rim: new THREE.MeshBasicMaterial({ color: color('#ffffff', 4), toneMapped: false, transparent: true }),
  }), []);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const s = store.c.s3;
    g.visible = store.active === 3;
    if (!g.visible) return;
    const t = state.clock.elapsedTime;

    const drift = inOut(seg(s, 0, 0.7));
    const snap = power4In(seg(s, 0.7, 0.85));
    const gap = (0.35 + 0.55 * drift) * (1 - snap);

    // diagonal stack (lower-left → upper-right) → faces the camera
    // ENTRY (mask → discs): appear face-on and close, then turn into the diagonal and pull back
    const e = inOut(seg(s, 0, 0.12));
    const k = (store.mobile ? 0.6 : 1) * THREE.MathUtils.lerp(1.35, 1, e);
    stack.current.scale.setScalar(k);
    stack.current.rotation.set(
      0,
      THREE.MathUtils.lerp(THREE.MathUtils.lerp(-1.2, -0.6, e), -Math.PI / 2, snap),
      THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.08, 0.42, e), 0, snap)
    );
    stack.current.position.x = THREE.MathUtils.lerp(-0.7, 0, e);
    stack.current.position.y = store.reduced ? 0 : Math.sin(t * 0.8) * 0.05 * (1 - snap);
    discs.current.forEach((d, i) => { if (d) d.position.x = (i - 1.5) * gap; });

    // glass faces disappear while snapping, so only the glowing ring is left
    mats.glass.opacity = 0.88 * (1 - seg(s, 0.8, 0.88));
    mats.glass.visible = mats.glass.opacity > 0.01;

    const pu = particles.material.uniforms;
    pu.uTime.value = store.reduced ? 3 : t;
    pu.uGap.value = gap;
    pu.uBoost.value = 1 + drift * 0.6;
    pu.uAlpha.value = 1 - seg(s, 0.72, 0.84); // hard cut in
    particles.visible = pu.uAlpha.value > 0.001;

    const hu = streaks.material.uniforms;
    hu.uTime.value = t;
    hu.uPush.value = inOut(seg(s, 0.85, 0.93));
    hu.uAlpha.value = seg(s, 0.8, 0.87);
    streaks.visible = hu.uAlpha.value > 0.001;
  });

  return (
    <group ref={root} visible={false}>
      <group ref={stack}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} ref={(el) => (discs.current[i] = el)}>
            {/* disc: axis along local x */}
            <mesh material={mats.glass} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[R, R, 0.06, 96, 1, true]} />
            </mesh>
            <mesh material={mats.glass} rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[R, 96]} />
            </mesh>
            <mesh material={mats.rim} rotation={[0, Math.PI / 2, 0]} position={[0.03, 0, 0]}>
              <torusGeometry args={[R, 0.012, 12, 128]} />
            </mesh>
            <mesh material={mats.rim} rotation={[0, Math.PI / 2, 0]} position={[-0.03, 0, 0]}>
              <torusGeometry args={[R, 0.008, 12, 128]} />
            </mesh>
          </group>
        ))}
        <primitive object={particles} />
      </group>
      <primitive ref={hyper} object={streaks} />
    </group>
  );
}
