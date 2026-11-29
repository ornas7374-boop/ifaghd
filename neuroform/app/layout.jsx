import fs from 'node:fs';
import path from 'node:path';
import { Anton, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'block' });
const mono = JetBrains_Mono({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--font-mono' });

export const metadata = {
  title: 'NEUROFORM — Neuro Layered Intelligence System',
  description: 'A wearable healthcare interface.',
};

// Which optional .glb models exist (checked at build), so the client never probes for missing files.
const models = ['skull', 'mask']
  .filter((m) => fs.existsSync(path.join(process.cwd(), 'public', 'models', `${m}.glb`)))
  .join(',');

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${anton.variable} ${mono.variable}`} data-models={models}>
      <body>{children}</body>
    </html>
  );
}
