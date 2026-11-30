'use client';
import { createContext, useContext, useEffect, useRef } from 'react';
import type { Rect } from '@/lib/math';
import type { Compositor } from '../webgl/Compositor';

/** Everything a stage scene needs for one frame — computed once by MasterStage, exactly as app.js did. */
export type StageFrame = {
  s: number; // master progress in vh (0..700)
  t1: number; t2: number; t3: number; s4: number; t4: number;
  T: number; dt: number; now: number;
  ip: number; ipE: number; introSec: number; introOn: boolean;
  W: number; H: number; MOB: boolean; RM: boolean; KK: number;
  rHero: Rect; rPhone: Rect; pScale: number; hs: number;
  mouse: { sx: number; sy: number };
  vel: number;
  comp: Compositor | null;
};
export type FrameFn = (f: StageFrame) => void;
export type LayoutFn = (f: Pick<StageFrame, 'W' | 'H' | 'MOB' | 'KK' | 'rHero' | 'rPhone'>) => void;

export const StageCtx = createContext<{ add: (fn: FrameFn) => () => void; addLayout: (fn: LayoutFn) => () => void } | null>(null);

/** Register a per-frame updater (and optional resize layout) with the master stage. */
export function useStageFrame(fn: FrameFn, layout?: LayoutFn) {
  const ctx = useContext(StageCtx)!;
  const f = useRef(fn); f.current = fn;
  const l = useRef(layout); l.current = layout;
  useEffect(() => {
    const off1 = ctx.add((fr) => f.current(fr));
    const off2 = ctx.addLayout((fr) => l.current?.(fr));
    return () => { off1(); off2(); };
  }, [ctx]);
}
