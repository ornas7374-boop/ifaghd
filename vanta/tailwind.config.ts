import type { Config } from 'tailwindcss';

// Design tokens mirror the CSS variables in src/app/globals.css
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-dark': 'var(--bg-dark)',
        'bg-dark-2': 'var(--bg-dark-2)',
        'bg-light': 'var(--bg-light)',
        haze: 'var(--haze)',
        ink: { DEFAULT: 'var(--text-on-light)', muted: 'var(--text-on-light-muted)' },
        snow: { DEFAULT: 'var(--text-on-dark)', muted: 'var(--text-on-dark-muted)' },
        up: 'var(--accent-green)',
        down: 'var(--accent-red)',
      },
      fontFamily: { sans: ['"Inter Tight Variable"', 'Inter Tight', 'system-ui', 'sans-serif'] },
      fontSize: {
        body: ['15px', { lineHeight: '1.55' }],
        headline: ['clamp(36px, 4.4vw, 64px)', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '500' }],
        bignum: ['clamp(64px, 8.4vw, 120px)', { lineHeight: '1', letterSpacing: '-0.04em', fontWeight: '300' }],
      },
      borderRadius: { card: '20px', panel: '28px' },
      transitionTimingFunction: { expo: 'cubic-bezier(0.87, 0, 0.13, 1)', out3: 'cubic-bezier(0.215, 0.61, 0.355, 1)' },
    },
  },
  plugins: [],
};
export default config;
