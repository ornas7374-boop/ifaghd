// Post-processes `EXPORT=1 next build` (./out) into a folder with relative paths only,
// plus artifact.html (head + body content, no document skeleton) for artifact hosting.
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('out');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
// the artifact host reserves top-level names starting with "_" → move _next/ to next/
if (fs.existsSync(path.join(out, '_next'))) fs.renameSync(path.join(out, '_next'), path.join(out, 'next'));
for (const f of walk(out).filter((f) => /\.(js|css|html)$/.test(f))) {
  let t = fs.readFileSync(f, 'utf8');
  const u0 = t;
  t = t.replaceAll('./_next/', './next/').replaceAll('_next/static', 'next/static')
    .replaceAll('�', '\\ufffd'); // literal U+FFFD only appears inside JS string literals
  if (f.endsWith('.css')) t = t.replaceAll('url(/media/', 'url(../../../media/').replaceAll('url(next/static/media/', 'url(../media/');
  if (t !== u0) fs.writeFileSync(f, t);
}
for (const f of walk(path.join(out, 'next/static'))) if (path.basename(f).startsWith('_')) fs.rmSync(f);
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
fs.writeFileSync(path.join(out, 'artifact.html'), `${head}\n${body}\n`);
for (const f of ['404.html', 'index.txt']) fs.rmSync(path.join(out, f), { force: true });
fs.rmSync(path.join(out, '404'), { recursive: true, force: true });
console.log('artifact.html', fs.statSync(path.join(out, 'artifact.html')).size, 'bytes');
