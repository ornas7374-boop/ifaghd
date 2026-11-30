// All copy and sample data, verbatim from the prototype. Figures are illustrative.
export type Ticker = [string, string, string, 0 | 1];
export const CARDS: Ticker[] = [['NVDA', '131.42', '+2.8%', 1], ['AAPL', '228.10', '+0.9%', 1], ['TSLA', '251.38', '−1.4%', 0], ['MSFT', '441.06', '+1.2%', 1], ['AMZN', '198.77', '+3.5%', 1], ['BTC', '96,240', '+4.1%', 1], ['META', '588.20', '+0.6%', 1], ['GOOGL', '176.30', '+1.9%', 1], ['NFLX', '702.15', '−0.8%', 0], ['ETH', '3,412', '+2.2%', 1], ['AMD', '158.44', '+5.1%', 1], ['SPY', '598.02', '+0.4%', 1]];
export const RING: Ticker[] = Array.from({ length: 18 }, (_, i) => CARDS[(i * 5) % CARDS.length]);
export const JIT = RING.map((_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { y: r(1) - 0.5, rad: r(2) - 0.5, a: r(3) - 0.5, rx: r(4) - 0.5, rz: r(5) - 0.5, s: 0.85 + r(6) * 0.3 };
});

/** Seeded sparkline → "x,y x,y" in a 100×30 box. */
export function spark(seed: number, up: boolean | number, n = 24) {
  let v = 50, s = seed; const pts: number[] = [];
  for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; v += (s / 233280 - (up ? 0.38 : 0.62)) * 12; pts.push(v); }
  const mn = Math.min(...pts), mx = Math.max(...pts);
  return pts.map((y, i) => `${(i / (n - 1)) * 100},${30 - ((y - mn) / (mx - mn || 1)) * 30}`).join(' ');
}
export function series(n: number, seed: number, rise: number) {
  let s = seed, v = 0; const out: number[] = [];
  for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; v += (s / 233280 - 0.42) * 1.6 + rise; out.push(v); }
  return out;
}
export function paths(vals: number[], w: number, h: number, padTop = 0.08) {
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const P = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - ((v - mn) / (mx - mn)) * h * (1 - padTop) - h * 0.02]);
  const line = 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  return { line, area: line + ` L${w} ${h} L0 ${h} Z` };
}

export type Chip = { t: string; k: 'img' | 'g' | 'card' | string; v: string; x: number; y: number };
export const CHIPS: Chip[] = [
  { t: 'Dubai', k: 'img', v: 'media/creator-2.webp', x: -250, y: -190 },
  { t: 'Coinbase', k: 'C', v: '#1652f0', x: 200, y: -230 },
  { t: '+12.4%', k: 'g', v: '', x: 250, y: 10 },
  { t: 'Hale Value', k: 'img', v: 'media/creator-1.webp', x: -280, y: 120 },
  { t: 'Lisbon', k: 'img', v: 'media/creator-4.webp', x: 170, y: 240 },
  { t: 'NVDA|$131.42|+2.8%', k: 'card', v: '', x: -330, y: -40 },
  { t: 'Portfolio|$1,826|+4.8%', k: 'card', v: '', x: 330, y: -130 },
];
export const PHONE_Q: [number, number][] = ([[952, 314], [1062, 312], [1022, 628], [894, 612]] as [number, number][]).map(([x, y]) => [x / 1376, y / 768]);

export const STORY = 'In 1990 a schoolteacher put $5,000 behind one fund manager she believed in. Thirty years later it was worth $1.4 million.';
export const HEAD = 'The next Warren Buffett will be found on Vanta';

export type Creator = { name: string; fund: string; aum: string; subs: string; launched: string; img: string; video?: string };
// Set `video` to a file under /public/media/creators/ to swap the still for a lazy-loaded loop.
export const CREATORS: Creator[] = [
  { name: 'Marcus Hale', fund: 'Hale Value Fund', aum: '$12.4M', subs: '3,920', launched: 'Mar 2025', img: 'media/creator-1.webp' },
  { name: 'Sofia Reyes', fund: 'Reyes Global Macro', aum: '$8.1M', subs: '2,604', launched: 'Jun 2025', img: 'media/creator-2.webp' },
  { name: 'Liam Carter', fund: 'Carter Momentum', aum: '$5M', subs: '1,154', launched: 'Nov 2025', img: 'media/creator-3.webp' },
  { name: 'Owen Price', fund: 'Price Quant Lab', aum: '$2.7M', subs: '880', launched: 'Aug 2025', img: 'media/creator-4.webp' },
  { name: 'Walter Grant', fund: 'Grant Dividend Trust', aum: '$21.9M', subs: '6,310', launched: 'Jan 2025', img: 'media/creator-5.webp' },
];

export const NAMES = ['Arthur Vale', 'Nina Castell', 'Ross Hartley', 'Mira Okafor', 'Leon Brandt', 'Clara Voss'];

export const QA: [string, string][] = [
  ['What is Vanta?', 'Vanta lets you follow investors you trust and mirror their portfolios automatically, or launch your own fund and earn from subscribers.'],
  ['How do fund creators earn?', 'Subscribers pay a monthly fee to follow a fund. Creators keep the majority of it, paid out every month.'],
  ['Is my money safe?', 'Assets are held with a regulated custodian in your own name. Vanta never lends out your holdings.'],
  ['Can I stop following a fund at any time?', 'Yes. Unfollow in one tap; your positions stay yours and you can keep or sell them.'],
  ['What does it cost to launch a fund?', 'Launching is free. Vanta takes a small share of subscription revenue only once you start earning.'],
  ['Which markets are available?', 'US and EU equities, ETFs and major crypto assets, with more markets rolling out through 2026.'],
];

export const STATS = [
  { to: 12.9, pre: '$', suf: 'B', dec: 1, label: 'Assets followed on Vanta' },
  { to: 9.8, pre: '$', suf: 'M', dec: 1, label: 'Paid out to fund creators' },
  { to: 1.6, pre: '$', suf: 'B', dec: 1, label: 'Traded every month' },
];
