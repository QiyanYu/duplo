// 小工具：开一个本地网页服务和后台 Chrome，用 CDP 控制。
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process';
export const ROOT = path.resolve(import.meta.dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.m4a': 'audio/mp4', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
export async function serve() {
  const s = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, b) => { if (e || !p.startsWith(ROOT)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'content-length': b.length, 'cache-control': 'no-store' }); r.end(b); }); });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}/`, close: () => { s.closeAllConnections(); s.close(); } };
}
export async function chrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'duplo-chrome-'));
  const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', '--use-angle=metal', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let b = ''; p.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('Chrome 没开起来')), 15000).unref(); });
  const base = ws.replace(/^ws/, 'http').replace(/\/devtools.*/, ''), tab = (await (await fetch(base + '/json')).json()).find((t) => t.type === 'page');
  const sock = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok) => { sock.onopen = ok; }); let n = 0; const wait = new Map(), logs = [];
  sock.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.args.map((a) => a.value || a.description).join(' ')); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push(m.params.entry.text + ' ' + (m.params.entry.url || '')); };
  const send = (method, params = {}) => new Promise((ok, no) => { const id = ++n; wait.set(id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result))); sock.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable'); await send('Network.enable');
  const js = async (expression, userGesture = false) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  return { send, js, logs, sleep, async open(u) { await send('Page.navigate', { url: u }); await sleep(300); }, async until(x, n = 100) { for (let i = 0; i < n; i++) { if (await js(x).catch(() => 0)) return; await sleep(100); } throw new Error('等不到：' + x + '\n' + logs.join('\n')); }, async size(w, h, s = 2) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: s, mobile: true }); }, async png(f) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); }, async close() { const gone = new Promise((ok) => p.exitCode !== null ? ok() : p.once('exit', ok)); send('Browser.close').catch(() => { }); /* 有时来不及回话就关了，只等它退出 */ if (await Promise.race([gone.then(() => 0), sleep(5000).then(() => 1)])) { p.kill('SIGKILL'); await gone; } fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } };
}
export const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
