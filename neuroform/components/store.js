// One mutable store shared by the DOM director and the WebGL scene.
// t = raw scroll progress per section (0..1), c = smoothed ("scrub: 1") values.
export const SECTIONS = ['s1', 's2', 's3', 's4', 's5', 's6'];

export const store = {
  t: { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, m1: 0 },
  c: { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, m1: 0 },
  // m1 = skull → mask transition. It spans the hero hand-off (scroll 0.4vh → 1.8vh, i.e. S2 at 20%),
  // where neither s1 nor s2 moves, so the mask keeps travelling while the hero scrolls away.
  active: 1, // which section owns the middle of the viewport (1..6, 7 = footer)
  intro: 0, // preloader → hero transition, 0..1
  ready: false,
  mouse: { x: 0, y: 0, px: -100, py: -100 }, // x,y in -1..1
  mobile: false,
  reduced: false,
  fontFamily: 'Anton, Impact, sans-serif',
  decoders: {},
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (v, a, b) => clamp((v - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const power4In = (t) => t * t * t * t;
export const lerp = (a, b, k) => a + (b - a) * k;
