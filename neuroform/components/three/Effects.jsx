'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, DepthOfField, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { store, seg, smooth } from '../store';

// Bloom only catches emissive objects (luminanceThreshold 1 + toneMapped:false colours > 1).
export default function Effects() {
  const dof = useRef();
  const offset = useRef(new THREE.Vector2(0.0006, 0.0006));
  // Depth of field is only used by the outro; mount it from S5 (an HTML-only scene, so the
  // one-time shader compile is hidden) instead of paying for it on every frame of the site.
  const [dofOn, setDofOn] = useState(false);

  useFrame(() => {
    const want = store.active >= 5;
    if (want !== dofOn) setDofOn(want);
    // extra RGB split during the ring fly-through
    const push = store.active === 3 ? Math.sin(seg(store.c.s3, 0.84, 0.94) * Math.PI) : 0;
    offset.current.set(0.0006 + push * 0.004, 0.0006 + push * 0.002);
    const d = dof.current;
    if (!d) return;
    // outro: sharp for the first 20%, then rack to a heavy blur
    const k = store.active >= 6 ? smooth(seg(store.c.s6, 0.2, 1)) : 0;
    const scale = 9 * k;
    if ('bokehScale' in d) d.bokehScale = scale;
    else if (d.blurPass) d.blurPass.scale = scale;
  });

  return (
    <EffectComposer multisampling={0} disableNormalPass>
      {dofOn && <DepthOfField ref={dof} worldFocusDistance={1.2} worldFocusRange={1} bokehScale={0} />}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={1.15} radius={0.75} />
      <ChromaticAberration offset={offset.current} radialModulation={false} modulationOffset={0} />
      <Vignette eskil={false} offset={0.25} darkness={0.6} />
    </EffectComposer>
  );
}
