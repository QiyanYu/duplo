// 改完模型跑这个：查模型 → 出缩略图 → 更新 sw.js（离线用的文件清单和版本号）
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const R = path.resolve(import.meta.dirname, '..'), run = (...a) => execFileSync('node', a, { cwd: R, stdio: 'inherit' });
run('check.mjs'); if (!process.argv.includes('--不出图')) run('tools/shot.mjs'); run('tools/voice.mjs', '查');
const files = ['index.html', 'style.css', 'app.js', 'stage.js', 'parts.js', 'catalog.js', 'models.js', 'words.js', 'asks.js', 'lines.js', 'voice.js', 'tiles.js', 'tileparts.js', 'tilemodels.js', 'manifest.webmanifest', ...fs.readdirSync(path.join(R, 'vendor')).filter((f) => f.endsWith('.js')).map((f) => 'vendor/' + f), ...fs.readdirSync(path.join(R, 'img')).filter((f) => /\.(webp|png)$/.test(f)).map((f) => 'img/' + f)];
const H = crypto.createHash('sha256'); for (const f of files) H.update(f).update(fs.readFileSync(path.join(R, f)));
fs.writeFileSync(path.join(R, 'sw.js'), `// tools/build.mjs 生成的，不要手改。第一次打开时把整个 app 存在手机里，以后没网也能开。
const V = 'duplo-${H.digest('hex').slice(0, 10)}';
const FILES = ${JSON.stringify(['./', ...files])};
// 录音单独存，换新版也留着。iPhone 放声音时只要其中一段（Range），要照它要的切给它，不然放不出来
async function sound(q) {
  const box = await caches.open('voice'); let r = await box.match(q.url);
  if (!r) { r = await fetch(q.url); if (r.status !== 200) return r; await box.put(q.url, r.clone()); }
  const m = /bytes=(\\d+)-(\\d*)/.exec(q.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(), from = +m[1], to = Math.min(m[2] ? +m[2] : Infinity, b.byteLength - 1);
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': \`bytes \${from}-\${to}/\${b.byteLength}\` } });
}
addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('duplo-') && k !== V).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\\/voice\\/.+\\.m4a$/.test(e.request.url)) return e.respondWith(sound(e.request));
  e.respondWith(caches.open(V).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
`); console.log(`sw.js 更新好了，${files.length} 个文件`);
