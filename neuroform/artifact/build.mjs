// Builds one self-contained HTML file (JS + CSS inline, images as data URIs).
// Usage: node artifact/build.mjs <out.html>
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || path.join(root, 'artifact', 'neuroform.html');

const res = await build({
  entryPoints: [path.join(root, 'artifact/entry.jsx')],
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2020',
  outdir: 'o', jsx: 'automatic', loader: { '.js': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
  alias: { 'next/dynamic': path.join(root, 'artifact/next-dynamic.js'), '@': root },
  external: ['/images/*'],
  logLevel: 'warning', logOverride: { 'unsupported-directive': 'silent' },
});
let js = res.outputFiles.find((f) => f.path.endsWith('.js')).text;
let css = res.outputFiles.find((f) => f.path.endsWith('.css')).text;

const uri = (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'public/images', f)).toString('base64')}`;
for (const f of ['xray.jpg', 'subject.jpg', 'skull-scan.jpg']) {
  js = js.split(`/images/${f}`).join(uri(f));
  css = css.split(`/images/${f}`).join(uri(f));
}
js = js.split('</script').join('<\\/script');

const html = `<title>NEUROFORM</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=JetBrains+Mono:wght@400;500;700&display=block">
<style>
/* single dark look by design: every color is set explicitly */
:root { --font-anton: 'Anton'; --font-mono: 'JetBrains Mono'; color-scheme: dark; background: #050505; }
${css}
</style>
<div id="root"></div>
<script>${js}</script>
`;
fs.writeFileSync(out, html);
console.log(out, (html.length / 1024 / 1024).toFixed(2) + ' MB');
