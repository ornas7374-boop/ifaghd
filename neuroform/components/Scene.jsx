'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';
import Background from './three/Background';
import Statement from './three/Statement';
import Skull from './three/Skull';
import Mask from './three/Mask';
import FilterStack from './three/FilterStack';
import Tube from './three/Tube';
import CameraRig from './three/CameraRig';
import Effects from './three/Effects';

// One fixed, opaque WebGL canvas behind the whole page.
export default function Scene() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 40, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
        onCreated={({ gl }) => {
          gl.setClearColor('#050505', 1);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <AdaptiveDpr pixelated={false} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <directionalLight position={[-4, 1, -3]} intensity={0.9} color="#ffd9cc" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer form="ring" intensity={1.5} color="#ffb199" position={[5, 1, -2]} scale={3} />
        </Environment>

        <CameraRig />
        <Background />
        <Statement />
        <Suspense fallback={null}>
          <Skull />
          <Mask />
        </Suspense>
        <FilterStack />
        <Tube />
        <Effects />
      </Canvas>
    </div>
  );
}
