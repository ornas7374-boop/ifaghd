'use client';
import HalftoneShader from './HalftoneShader';
import type { ShaderState } from './mediaShader';

/**
 * DITHER SHADER — same pipeline as the halftone, fed by a <video>.
 * Timeline drives state.dither (Bayer 4×4 warm-grey, 0 → 1), state.zoom and state.blurX.
 * The video plays normally; scroll only drives the transition uniforms.
 */
export default function DitherShader(props: { id: string; video: string; poster: string; size: [number, number]; initial?: Partial<ShaderState>; className?: string }) {
  return (
    <HalftoneShader id={props.id} src={props.poster} video={props.video} size={props.size}
      initial={{ dither: 1, alphaDots: 0, ...props.initial }} className={props.className} />
  );
}
