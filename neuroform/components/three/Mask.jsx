'use client';

// Matte white respirator mask: shell + two round vents + head strap arc.
// Procedural placeholder unless /public/models/mask.glb exists.
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { store, seg, inOut } from '../store';
import { useOptionalModel, normalize } from './useOptionalModel';

const SHELL = { phiStart: Math.PI / 2 - 1.15, phiLen: 2.3, thStart: 0.34 * Math.PI, thLen: 0.44 * Math.PI };
const SCALE = [1.05, 1, 1.15];

// point + outward normal on the (scaled) sphere
function onShell(phi, theta, lift = 0) {
  const n = new THREE.Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
  const p = n.clone().multiply(new THREE.Vector3(...SCALE)).addScaledVector(n, lift);
  return { p, n };
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#1b1b1b';
  x.beginPath(); x.arc(64, 64, 64, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#cfcdc8';
  for (let i = 10; i < 128; i += 13) for (let j = 10; j < 128; j += 13) {
    if ((i - 64) ** 2 + (j - 64) ** 2 < 52 ** 2) { x.beginPath(); x.arc(i, j, 3.2, 0, Math.PI * 2); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Vent({ phi, theta, mats }) {
  const ref = useRef();
  const { p, n } = useMemo(() => onShell(phi, theta, 0.02), [phi, theta]);
  useEffect(() => {
    ref.current.position.copy(p);
    ref.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  }, [p, n]);
  return (
    <group ref={ref}>
      <mesh material={mats.white} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}>
        <cylinderGeometry args={[0.24, 0.26, 0.1, 48]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 0, 0.085]}>
        <torusGeometry args={[0.2, 0.022, 16, 48]} />
      </mesh>
      <mesh material={mats.grill} position={[0, 0, 0.082]}>
        <circleGeometry args={[0.19, 48]} />
      </mesh>
    </group>
  );
}

function ProceduralMask({ mats }) {
  return (
    <group>
      <mesh material={mats.white} scale={SCALE}>
        <sphereGeometry args={[1, 96, 64, SHELL.phiStart, SHELL.phiLen, SHELL.thStart, SHELL.thLen]} />
      </mesh>
      {/* cheek vents */}
      <Vent phi={Math.PI / 2 - 0.78} theta={0.58 * Math.PI} mats={mats} />
      <Vent phi={Math.PI / 2 + 0.78} theta={0.58 * Math.PI} mats={mats} />
      {/* headband loop up and over the head, leaning back */}
      <group position={[0, 0.02, -0.12]} rotation={[-0.42, 0, 0]}>
        <mesh material={mats.strap}>
          <torusGeometry args={[1.12, 0.075, 20, 120, Math.PI]} />
        </mesh>
        {[-1, 1].map((k) => (
          <mesh key={k} material={mats.strap} position={[k * 1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 40]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function GLBMask({ mats }) {
  const { scene } = useGLTF('/models/mask.glb');
  const obj = useMemo(() => {
    const o = scene.clone(true);
    o.traverse((m) => {
      if (m.isMesh) {
        m.material = m.material.clone();
        m.material.transparent = true;
        mats.extra.push(m.material);
      }
    });
    return normalize(o, 2.3);
  }, [scene, mats]);
  return <primitive object={obj} />;
}

export default function Mask() {
  const root = useRef();
  const hasGLB = useOptionalModel('/models/mask.glb');
  const mats = useMemo(() => {
    const white = new THREE.MeshStandardMaterial({ color: '#ecebe7', roughness: 0.62, metalness: 0, side: THREE.DoubleSide, transparent: true });
    const strap = new THREE.MeshStandardMaterial({ color: '#d9d7d1', roughness: 0.8, transparent: true });
    const seam = new THREE.MeshStandardMaterial({ color: '#b9b6ae', roughness: 0.7, transparent: true });
    const metal = new THREE.MeshStandardMaterial({ color: '#9a9a9a', roughness: 0.25, metalness: 1, transparent: true });
    const grill = new THREE.MeshStandardMaterial({ map: dotTexture(), roughness: 0.7, transparent: true });
    return { white, strap, seam, metal, grill, extra: [] };
  }, []);
  const all = () => [mats.white, mats.strap, mats.seam, mats.metal, mats.grill, ...mats.extra];

  useFrame((state) => {
    const g = root.current;
    if (!g) return;
    const c = store.c;
    const t = state.clock.elapsedTime;
    const fadeIn = seg(store.intro, 0.4, 1);
    const fadeOut = 1 - seg(c.s2, 0.85, 0.94); // gone by 94% → short pause of pure black
    const op = fadeIn * fadeOut;
    g.visible = store.active <= 2 && op > 0.01;
    if (!g.visible) return;

    const center = inOut(seg(c.s2, 0, 0.2)); // 0 hero → 1 centred, facing camera
    const mob = store.mobile;
    const hero = mob ? { x: 0.7, y: -0.9, s: 0.45 } : { x: 2.3, y: 1.1, s: 0.55 };
    const mid = { x: 0, y: 0, s: mob ? 0.8 : 1.1 };
    const float = store.reduced ? 0 : Math.sin(t * 1.1) * 0.06 * (1 - center * 0.6);

    g.position.set(
      THREE.MathUtils.lerp(hero.x, mid.x, center),
      THREE.MathUtils.lerp(hero.y, mid.y, center) + float - c.s1 * 0.4 * (1 - center),
      0
    );
    g.scale.setScalar(THREE.MathUtils.lerp(hero.s, mid.s, center));
    const tilt = 1 - center * 0.7;
    g.rotation.y = THREE.MathUtils.lerp(-0.6, 0, center) + store.mouse.x * 0.3 * tilt;
    g.rotation.x = store.mouse.y * 0.18 * tilt + Math.sin(t * 0.7) * 0.03;
    g.rotation.z = Math.sin(t * 0.9) * 0.02;

    all().forEach((m) => { m.opacity = op; m.depthWrite = op > 0.98; });
  });

  return (
    <group ref={root} visible={false}>
      {hasGLB ? (
        <Suspense fallback={<ProceduralMask mats={mats} />}>
          <GLBMask mats={mats} />
        </Suspense>
      ) : (
        <ProceduralMask mats={mats} />
      )}
    </group>
  );
}
