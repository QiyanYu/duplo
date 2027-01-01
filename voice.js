// 朗读：放提前录好的声音 voice/<编号>.m4a；没有录音的那句，退回手机自带的机器音。
export const voiceId = (text, lang = 'zh-CN') => { // 句子 → 文件名（句子一改，编号就变）
  const s = lang + '|' + text; let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
};
export const voiceUrl = (text, lang) => `voice/${voiceId(text, lang)}.m4a`;

const synth = globalThis.speechSynthesis, SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const player = globalThis.Audio && new Audio(); let unlocked = false, turn = 0, last;
// iPhone 要求第一次出声在点按里。点一下就把播放器和机器音都打开，后面才能随时换句子。
export function unlock() {
  if (unlocked) return; unlocked = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  if (player) { player.src = SILENT; player.play().catch(() => { }); }
  if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }
}
function robot(text, lang) {
  if (!synth) return; last = new SpeechSynthesisUtterance(text); last.lang = lang; last.rate = lang === 'zh-CN' ? .92 : .85; synth.resume(); synth.speak(last);
}
export function hush() { turn++; player?.pause(); if (synth && (synth.speaking || synth.pending)) synth.cancel(); }
export function speak(text, lang = 'zh-CN') {
  hush(); const t = turn; dispatchEvent(new CustomEvent('say', { detail: lang + '|' + text }));
  const fail = () => { if (t === turn) { turn++; robot(text, lang); } }; // 已经换下一句了就不管
  if (!player) return robot(text, lang);
  player.onerror = fail; player.src = voiceUrl(text, lang); player.play().catch((e) => { if (e.name !== 'AbortError') fail(); });
}

// 把录音存进手机，以后没网也能听：正要拼的先存，其余的在后面慢慢存，改过的句子旧录音删掉。
const BOX = 'voice';
async function keep(urls) {
  const box = await caches.open(BOX), todo = [...urls];
  await Promise.all([1, 2, 3, 4].map(async () => { for (let u; (u = todo.shift());) { if (await box.match(u)) continue; const r = await fetch(u, { cache: 'no-cache' }).catch(() => null); if (r?.status === 200 && !(await box.match(u))) await box.put(u, r); } }));
  return box;
}
export const keepNow = (texts) => { if (globalThis.caches) keep(texts.map((t) => voiceUrl(t))).catch(() => { }); };
export async function keepAll() {
  if (!globalThis.caches) return; const r = await fetch('voice/list.json', { cache: 'no-cache' }).catch(() => null); if (!r?.ok) return;
  const size = Object.fromEntries(Object.entries(await r.json()).map(([id, n]) => [new URL(`voice/${id}.m4a`, location).href, n])), box = await caches.open(BOX);
  for (const q of await box.keys()) { // 没用的、重录过的（大小变了）删掉，重录过的下面再存新的
    const n = +(await box.match(q))?.headers.get('content-length'); if (!(q.url in size) || (n && n !== size[q.url])) await box.delete(q);
  }
  for (let i = 0; i < 3; i++) { await keep(Object.keys(size)); if ((await box.keys()).length >= Object.keys(size).length) return; await new Promise((ok) => setTimeout(ok, 5000)); } // 有几句没拿到就再试
}
