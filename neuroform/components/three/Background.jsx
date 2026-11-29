'use client';

// Full-screen red radial background drawn in clip space (ignores the camera),
// so it stays behind everything even when the camera flies through the ring.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { store, seg, inOut } from '../store';

export default function Background() {
  const mat = useRef();
  const uniforms = useMemo(
    () => ({
      uRed: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uCenter: { value: new THREE.Color('#8B0A0A') },
      uEdge: { value: new THREE.Color('#1A0000') },
      uBlack: { value: new THREE.Color('#050505') },
    }),
    []
  );

  useFrame((state, dt) => {
    const c = store.c;
    let red = 0;
    if (store.active <= 2) red = inOut(store.intro) * (1 - seg(c.s2, 0, 0.2));
    uniforms.uRed.value = red;
    uniforms.uTime.value += dt;
    uniforms.uAspect.value = state.size.width / state.size.height;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
        `}
        fragmentShader={/* glsl */ `
          uniform float uRed, uTime, uAspect;
          uniform vec3 uCenter, uEdge, uBlack;
          varying vec2 vUv;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          void main() {
            vec2 p = vUv - 0.5; p.x *= uAspect;
            float d = length(p - vec2(-0.15, 0.02));
            float g = smoothstep(0.0, 0.95, d);
            vec3 red = mix(uCenter, uEdge, g);
            // slow breathing so the red never looks flat
            red *= 0.92 + 0.08 * sin(uTime * 0.6 + d * 3.0);
            vec3 col = mix(uBlack, red, uRed);
            col += (hash(vUv * 900.0 + uTime) - 0.5) * 0.012; // dither, kills banding
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}
