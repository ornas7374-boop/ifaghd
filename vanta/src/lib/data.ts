// All figures are fake placeholder data.
export const tickers = [
  { t: 'NVDA', c: +4.82 }, { t: 'AAPL', c: +1.27 }, { t: 'TSLA', c: -2.14 }, { t: 'MSFT', c: +0.86 },
  { t: 'AMZN', c: +2.31 }, { t: 'META', c: +3.05 }, { t: 'PLTR', c: +6.4 }, { t: 'COIN', c: -1.12 },
];

/** Deterministic random walk → SVG points. */
export function walk(seed: number, n = 28, trend = 0.35) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: number[] = []; let v = 0.5;
  for (let i = 0; i < n; i++) { v += (rnd() - 0.5 + trend * 0.08) * 0.18; v = Math.min(0.95, Math.max(0.05, v)); pts.push(v); }
  return pts;
}
export function linePath(pts: number[], w: number, h: number) {
  return pts.map((v, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * w).toFixed(1)},${((1 - v) * h).toFixed(1)}`).join(' ');
}
export function smoothPath(pts: number[], w: number, h: number) {
  const P = pts.map((v, i) => [(i / (pts.length - 1)) * w, (1 - v) * h]);
  let d = `M${P[0][0]},${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[Math.max(0, i - 1)], [x1, y1] = P[i], [x2, y2] = P[i + 1], [x3, y3] = P[Math.min(P.length - 1, i + 2)];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }
  return d;
}

/** Earnings model: 300 subs → $100k/yr, 50,000 subs → $10M/yr (power law). */
const K = Math.log(100) / Math.log(50000 / 300);
export const earningsFor = (subs: number) => 100000 * Math.pow(subs / 300, K);
export const subsAt = (t: number) => 300 * Math.pow(50000 / 300, t);
export const fmtMoney = (v: number) => '$' + (Math.round(v / 1000) * 1000).toLocaleString('en-US');
export const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US');

export const creators = [
  { id: 'lopez', name: 'Dr. Lopez Lira', sub: 'Quant researcher', aum: '$2.4M', subs: '812', launched: 'Aug 2025' },
  { id: 'whales', name: 'Unusual Whales', sub: 'Options flow', aum: '$8.1M', subs: '3,402', launched: 'Mar 2025' },
  { id: 'brooker', name: 'Brooker Belcourt', sub: 'Value investor', aum: '$5M', subs: '1,154', launched: 'Nov 2025' },
  { id: 'hale', name: 'Theo Hale', sub: 'Growth & AI', aum: '$1.2M', subs: '640', launched: 'Jan 2026' },
  { id: 'mercer', name: 'Grant Mercer', sub: 'Macro veteran', aum: '$12.7M', subs: '5,980', launched: 'Jun 2024' },
];

// Fictional placeholder names — swap for real, licensed talent before launch.
export const investors = [
  { name: 'Arthur Vance', img: 'inv-1' }, { name: 'Daniel Rourke', img: 'inv-2' }, { name: 'Clara Whitmore', img: 'inv-3' },
  { name: 'Walter Greaves', img: 'inv-5' }, { name: 'Maren Kessler', img: 'inv-4' },
];

export const faqs = [
  { q: 'What is Vanta?', a: 'Vanta lets anyone launch a fund-like strategy and lets subscribers mirror it automatically, with institutional-grade execution and full transparency on every trade.' },
  { q: 'How do creators earn money?', a: 'Subscribers pay a monthly fee to follow a strategy. Creators keep the majority of every subscription, paid out monthly. Earnings shown on this page are illustrative only.' },
  { q: 'Is my money safe?', a: 'Assets are held at a regulated, SIPC-member custodian in your own name. Vanta never takes custody of your funds. (Placeholder copy — replace with reviewed legal language.)' },
  { q: 'What does it cost to start?', a: 'Following a strategy starts at the creator’s subscription price. Launching a fund is free; Vanta takes a platform fee on subscription revenue only.' },
  { q: 'Can I stop following a strategy any time?', a: 'Yes. Unfollow with one tap, and your positions stay yours: keep them or sell them.' },
  { q: 'Which markets are supported?', a: 'US equities and ETFs at launch, with options and international markets on the roadmap.' },
];
