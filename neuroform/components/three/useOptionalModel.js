'use client';

// Returns true only if /public/models/<file> exists, so the site works
// with procedural placeholders until real .glb files are dropped in.
import { useEffect, useState } from 'react';
import * as THREE from 'three';

export function useOptionalModel(url) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(url, { method: 'HEAD' })
      .then((r) => alive && setOk(r.ok && !(r.headers.get('content-type') || '').includes('text/html')))
      .catch(() => {});
    return () => { alive = false; };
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
