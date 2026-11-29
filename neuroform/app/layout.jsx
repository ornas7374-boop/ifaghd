import { Anton, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'block' });
const mono = JetBrains_Mono({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--font-mono' });

export const metadata = {
  title: 'NEUROFORM — Neuro Layered Intelligence System',
  description: 'A wearable healthcare interface.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${anton.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
