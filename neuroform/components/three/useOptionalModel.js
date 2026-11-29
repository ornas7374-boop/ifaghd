'use client';

// Returns true only if /public/models/<file> existed at build, so the site works
// with procedural placeholders until real .glb files are dropped in.
import { useEffect, useState } from 'react';
import * as THREE from 'three';

// Existence is detected at build time in app/layout.jsx (<html data-models="skull,mask">).
export function useOptionalModel(url) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const name = url.split('/').pop().replace('.glb', '');
    const list = (document.documentElement.dataset.models || '').split(',');
    setOk(list.includes(name));
  }, [url]);
  return ok;
}

// Scale any loaded scene so its largest side equals `size`, centered at origin.
export function normalize(object, size = 2) {
  const box = new THREE.Box3().setFromObject(object);
  const s = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const k = size / Math.max(s.x, s.y, s.z || 1);
  object.position.sub(c.multiplyScalar(k));
  object.scale.setScalar(k);
  return object;
}
