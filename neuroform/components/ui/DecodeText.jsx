'use client';

// Glitch decode: random █▓▒░#%& glyphs resolve into the real letters.
// mode="time"  → plays on 'nf:ready' (0.03s stagger, ~1.5s total) with scattered pixels
// mode="scroll" → registers store.decoders[id](progress 0..1), driven by the Director
import { useEffect, useMemo, useRef } from 'react';
import { store } from '../store';

const GLYPHS = '█▓▒░#%&';
const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

export default function DecodeText({ text, mode = 'time', id, delay = 0, prefix = null, pixels = false }) {
  const spans = useRef([]);
  const px = useRef();
  const chars = useMemo(() => text.split(''), [text]);

  const set = (i, ch, final) => {
    const s = spans.current[i];
    if (!s) return;
    s.textContent = ch;
    s.style.opacity = ch === ' ' && !final ? 0 : 1;
  };
  const showFinal = () => chars.forEach((c, i) => set(i, c === ' ' ? ' ' : c, true));

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { showFinal(); return; }
    chars.forEach((c, i) => set(i, ' ', false));

    if (mode === 'scroll') {
      let last = -1;
      store.decoders[id] = (p) => {
        const q = Math.round(p * 60) / 60;
        if (q === last && p !== 1) return;
        last = q;
        const n = chars.length;
        chars.forEach((c, i) => {
          if (c === ' ') return set(i, ' ', true);
          const start = (i / n) * 0.6;
          const end = start + 0.4;
          if (p >= end) set(i, c, true);
          else if (p > start) set(i, rnd(), false);
          else set(i, ' ', false);
        });
      };
      store.decoders[id](0);
      return () => { delete store.decoders[id]; };
    }

    // time mode
    let raf, t0 = 0;
    const STAGGER = 0.03, RESOLVE = 0.45;
    const total = delay + chars.length * STAGGER + RESOLVE + 0.6;
    const frame = (now) => {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      chars.forEach((c, i) => {
        if (c === ' ') return set(i, ' ', true);
        const s = delay + i * STAGGER;
        if (t >= s + RESOLVE) set(i, c, true);
        else if (t >= s) set(i, rnd(), false);
      });
      if (px.current) {
        const k = Math.max(0, 1 - Math.max(0, t - delay) / (total - delay));
        px.current.style.opacity = k;
        [...px.current.children].forEach((d) => {
          d.style.opacity = Math.random() < 0.5 ? 1 : 0.2;
        });
      }
      if (t < total) raf = requestAnimationFrame(frame);
      else showFinal();
    };
    const start = () => { raf = requestAnimationFrame(frame); };
    if (store.ready) start();
    else window.addEventListener('nf:ready', start, { once: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('nf:ready', start); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, id, delay, chars]);

  const dots = useMemo(
    () => (pixels ? Array.from({ length: 26 }, () => ({
      l: Math.random() * 100, t: Math.random() * 100, s: 4 + Math.random() * 8,
    })) : []),
    [pixels]
  );

  return (
    <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
      {prefix}
      {chars.map((c, i) => (
        <span key={i} ref={(el) => (spans.current[i] = el)}>{c === ' ' ? ' ' : c}</span>
      ))}
      {pixels && (
        <span ref={px} className="decode-pixels" aria-hidden="true" style={{ opacity: 0 }}>
          {dots.map((d, i) => (
            <i key={i} style={{ left: `${d.l}%`, top: `${d.t}%`, width: d.s, height: d.s }} />
          ))}
        </span>
      )}
    </span>
  );
}
