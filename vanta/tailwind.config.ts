import type { Config } from 'tailwindcss';

// Design tokens — the same values live as CSS variables in src/app/globals.css
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-dark': 'var(--bg-dark)',
        'bg-dark-2': 'var(--bg-dark-2)',
        'bg-light': 'var(--bg-light)',
        haze: 'var(--haze)',
        'on-dark': { DEFAULT: 'var(--t-dark)', muted: 'var(--t-dark-m)' },
        'on-light': { DEFAULT: 'var(--t-light)', muted: 'var(--t-light-m)' },
        up: 'var(--green)',
        down: 'var(--red)',
        glass: { DEFAULT: 'var(--glass)', border: 'var(--glass-b)' },
      },
      fontFamily: { sans: ['var(--font)'] },
      fontSize: {
        body: ['15px', { lineHeight: '1.5' }],
        headline: ['clamp(44px, 4.4vw, 64px)', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '500' }],
        bignum: ['clamp(72px, 8.4vw, 120px)', { lineHeight: '1', letterSpacing: '-0.045em', fontWeight: '300' }],
      },
      borderRadius: { card: '20px', panel: '28px', pill: '999px' },
      spacing: { gutter: 'var(--gutter)' },
      transitionTimingFunction: { out: 'var(--ease-out)', io: 'var(--ease-io)' },
    },
  },
  plugins: [],
};
export default config;
