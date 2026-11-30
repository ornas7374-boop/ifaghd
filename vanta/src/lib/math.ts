// Ported 1:1 from the prototype (app.js): helpers, easings, cover-fit maths.
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
/** Local 0..1 progress of v inside [a, b] — the prototype's seg(). */
export const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const E = {
  p2o: (t: number) => 1 - (1 - t) ** 2,
  p3o: (t: number) => 1 - (1 - t) ** 3,
  p3i: (t: number) => t ** 3,
  p4i: (t: number) => t ** 4,
  sm: (t: number) => t * t * (3 - 2 * t),
  expo: (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
};

export const IMG_A = 1376 / 768;
export type Rect = { x: number; y: number; w: number; h: number };

/** Cover-fit rect of a 1376×768 photo; cx = which part stays centred when cropping sideways. */
export function cover(W: number, H: number, cx = 0.5): Rect {
  if (W / H > IMG_A) { const w = W, h = W / IMG_A; return { x: 0, y: (H - h) / 2, w, h }; }
  const h = H, w = H * IMG_A;
  return { x: clamp(W / 2 - cx * w, W - w, 0), y: 0, w, h };
}
export const pt = (r: Rect, u: number, v: number): [number, number] => [r.x + u * r.w, r.y + v * r.h];

/** The hero shot sits far away: person smaller, head near the middle of the frame. */
export function heroRect(W: number, H: number, MOB: boolean): Rect {
  const b = cover(W, H, 0.5), z = MOB ? 0.4 : 0.56, w = b.w * z, h = b.h * z;
  const HX = (MOB ? 0.5 : 0.62) * W, HY = (MOB ? 0.6 : 0.46) * H;
  return { x: HX - 0.575 * w, y: HY - 0.31 * h, w, h };
}

/** Scene-3 drive framing (the prototype zoomed the still 1.5× toward the valley road). */
export function driveRect(W: number, H: number, video: boolean): Rect {
  const rd = cover(W, H, 0.5);
  if (video) return rd; // drive.mp4 already carries that framing
  const z = 1.5, dw = rd.w * z, dh = rd.h * z;
  return { x: clamp(W * 0.5 - 0.46 * dw, W - dw, 0), y: clamp(H * 0.55 - 0.78 * dh, H - dh, 0), w: dw, h: dh };
}

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/** Cached style setter: writes only when the value changed. */
type Cached = HTMLElement & { _c?: Record<string, string> };
export function css(el: HTMLElement | null | undefined, k: string, v: string) {
  if (!el) return;
  const e = el as Cached;
  if (e._c?.[k] === v) return;
  (e._c ||= {})[k] = v;
  e.style.setProperty(k, v);
}
export const op = (el: HTMLElement | null | undefined, v: number) => css(el, 'opacity', (+v).toFixed(3));
export const tf = (el: HTMLElement | null | undefined, v: string) => css(el, 'transform', v);
