'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg, inOut } from '../store';

// Camera: mouse parallax in the hero, push through the ring in section 3.
export default function CameraRig() {
  const { camera } = useThree();
  const ref = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const cur = ref.current;
    const s3 = store.c.s3;
    const push = store.active === 3 ? inOut(seg(s3, 0.85, 0.93)) : 0;
    const par = store.active <= 2 && !store.reduced ? 1 : 0;
    const k = 1 - Math.exp(-dt * 3);
    cur.x += (store.mouse.x * 0.18 * par - cur.x) * k;
    cur.y += (store.mouse.y * 0.12 * par - cur.y) * k;

    camera.position.set(cur.x, cur.y, THREE.MathUtils.lerp(6, -3, push));
    const fov = 40 + 35 * Math.sin(push * Math.PI) // stretch while flying through
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.lookAt(cur.x * 0.3, cur.y * 0.3, camera.position.z - 6);
  });
  return null;
}
