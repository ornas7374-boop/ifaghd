'use client';

// Section 6: matte white tube along a CatmullRom curve (vertical → diagonal → vertical).
// The depth-of-field rack is done in Effects.jsx.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg, smooth } from '../store';

export default function Tube() {
  const g = useRef();
  const { tube, caps } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.6, 2.4, 0),
      new THREE.Vector3(0.6, 0.9, 0),
      new THREE.Vector3(-0.6, -0.9, 0),
      new THREE.Vector3(-0.6, -2.4, 0),
    ], false, 'catmullrom', 0.5);
    const tube = new THREE.TubeGeometry(curve, 200, 0.3, 48, false);
    const caps = [curve.getPoint(0), curve.getPoint(1)];
    return { tube, caps };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: 0.7, metalness: 0 }), []);

  useFrame((state) => {
    const o = g.current;
    if (!o) return;
    const s = store.c.s6;
    o.visible = store.active >= 6;
    if (!o.visible) return;
    const k = smooth(seg(s, 0.2, 1));
    o.position.set(store.mobile ? 0.2 : 1.6, -0.1, 0);
    o.scale.setScalar(store.mobile ? 0.75 : 1.1);
    o.rotation.set(0, 0.4 * k + Math.sin(state.clock.elapsedTime * 0.4) * 0.03, -0.35);
  });

  return (
    <group ref={g} visible={false}>
      <mesh geometry={tube} material={mat} />
      {caps.map((p, i) => (
        <mesh key={i} position={p} material={mat}>
          <sphereGeometry args={[0.3, 48, 32]} />
        </mesh>
      ))}
    </group>
  );
}
