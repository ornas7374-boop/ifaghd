// Post-processes `EXPORT=1 next build` output (./out) into a self-contained folder with
// only relative paths, plus artifact.html (head + body content, no document skeleton).
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('out');
// The artifact host reserves top-level names starting with "_" → move _next/ to next/
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
if (fs.existsSync(path.join(out, '_next'))) {
  fs.renameSync(path.join(out, '_next'), path.join(out, 'next'));
  for (const f of walk(out).filter((f) => /\.(js|css|html)$/.test(f))) {
    const t = fs.readFileSync(f, 'utf8');
    const u = t.replaceAll('./_next/', './next/').replaceAll('_next/static', 'next/static')
      .replaceAll('\uFFFD', '\\ufffd'); // literal U+FFFD only occurs in JS string literals; escape it
    if (u !== t) fs.writeFileSync(f, u);
  }
}
// drop the unused build manifests (pages router only) — also start with "_"
for (const f of walk(path.join(out, 'next/static'))) if (path.basename(f).startsWith('_')) fs.rmSync(f);
const cssDir = path.join(out, 'next/static/css');
for (const f of fs.readdirSync(cssDir)) {
  const p = path.join(cssDir, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('url(next/static/media/', 'url(../media/'));
}
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
// head kept verbatim (title comes from layout metadata) so React hydrates without mismatches
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
fs.writeFileSync(path.join(out, 'artifact.html'), `${head}\n${body}\n`);
for (const f of ['404.html', 'index.txt']) fs.rmSync(path.join(out, f), { force: true });
fs.rmSync(path.join(out, '404'), { recursive: true, force: true });
console.log('artifact.html written', fs.statSync(path.join(out, 'artifact.html')).size, 'bytes');
