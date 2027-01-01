import { PARTS, partName } from './catalog.js';
import { MODELS, LEVELS, THEMES } from './models.js';
import { TILE_MODELS, TILE_LEVELS } from './tilemodels.js';
import { Stage, partIcon } from './stage.js';
import { ASKS } from './asks.js';
import { sentences, groups, allParts, count } from './words.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const h = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('duplo.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('duplo.' + k, JSON.stringify(v)); } catch { } } };
let missing = new Set(store.get('missing', [])), mute = store.get('mute', false);
const lacks = (m) => allParts(m).filter((x) => missing.has(x.id));
const byId = Object.fromEntries([...MODELS, ...TILE_MODELS].map((m) => [m.id, m]));
const img = (x) => partIcon(x.id, x.color);

/* ---- 朗读。iPhone 要求在点按里直接开口，所以都在点按的处理函数里同步调用 ---- */
const synth = window.speechSynthesis; let unlocked = false, last;
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function unlock() {
  if (unlocked || !synth) return; unlocked = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  try { const a = new Audio(SILENT); a.play().catch(() => { }); } catch { }
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u);
}
document.addEventListener('click', unlock, true);
function say(text, { lang = 'zh-CN', force = false } = {}) {
  if (!synth || (mute && !force)) return;
  const go = () => { last = new SpeechSynthesisUtterance(text); last.lang = lang; last.rate = lang === 'zh-CN' ? .92 : .85; synth.resume(); synth.speak(last); };
  if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 60); } else go();
}
const hush = () => { if (synth && (synth.speaking || synth.pending)) synth.cancel(); };

/* ---- 拼的时候屏幕不要自己黑掉 ---- */
let lock; async function awake(on) { try { if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } else if (!on) { await lock?.release(); lock = null; } } catch { } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('.build')) awake(true); });

const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', on: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="M16.5 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="M17 10l4 4M21 10l-4 4"/></svg>', ok: '<svg viewBox="0 0 24 24"><path d="M5 13l4.500 4.500L19 7"/></svg>',
};
const muteBtn = () => { const b = h('<button class="round"></button>'); const up = () => { b.innerHTML = mute ? ICON.off : ICON.on; b.setAttribute('aria-label', mute ? '打开朗读' : '关掉朗读'); }; up(); b.onclick = () => { mute = !mute; store.set('mute', mute); if (mute) hush(); up(); if (!mute) say('我来读给你听'); }; return b; };
const go = (hash) => { location.hash = hash; };
const home = () => go('#/');

let stage, clean = () => { };
function page(el) { clean(); clean = () => { }; closeSheet(); app.replaceChildren(el); window.scrollTo(0, 0); }

/* ---- 首页 ---- */
let homeY = 0;
const KINDS = { duplo: ['Duplo', 'duck', MODELS, LEVELS, '块'], tiles: ['磁力片', 'm-house', TILE_MODELS, TILE_LEVELS, '片'] };
let kind = KINDS[store.get('kind')] ? store.get('kind') : 'duplo', theme = 'all';
const inTheme = (m) => theme === 'all' || m.theme.split(' ').includes(theme);
function viewHome() {
  const [, , ALL, LV, unit] = KINDS[kind], list = ALL.filter(inTheme);
  const el = h(`<main class="home"><header><h1>今天<span>拼什么？</span></h1><button class="brick yellow pick">随便挑一个</button></header><div class="kinds"></div><div class="themes"></div></main>`);
  for (const [k, [zh, pic]] of Object.entries(KINDS)) { const b = h(`<button class="kind ${k}" aria-pressed="${k === kind}"><img src="img/${pic}.webp" alt=""><b>${zh}</b></button>`); b.onclick = () => { kind = k; theme = 'all'; store.set('kind', k); homeY = 0; say(zh); viewHome(); }; $('.kinds', el).append(b); }
  for (const [id, zh, a, b2] of THEMES) { const b = h(`<button class="theme" data-t="${id}" aria-pressed="${id === theme}"><img src="img/${kind === 'tiles' ? b2 : a}.webp" alt=""><b>${zh}</b></button>`); b.onclick = () => { theme = id; homeY = scrollY; say(zh); viewHome(); }; $('.themes', el).append(b); }
  $('.pick', el).onclick = () => { const ok = list.filter((m) => !lacks(m).length), m = ok[Math.floor(Math.random() * ok.length)] || list[0]; say(`拼${m.zh}吧！`); go('#/m/' + m.id); };
  for (const [id, zh, sub] of LV) {
    const sec = h(`<section class="lv ${id}"><h2>${zh}<small>${sub}</small></h2><div class="grid"></div></section>`), ms = list.filter((m) => m.level === id); if (!ms.length) continue;
    ms.sort((a, b) => !!lacks(a).length - !!lacks(b).length);
    for (const m of ms) {
      const n = m.steps.reduce((s, x) => s + x.parts.length, 0), no = lacks(m).length;
      const b = h(`<button class="card${no ? ' no' : ''}"><img src="img/${m.id}.webp" alt="" loading="lazy"><b>${m.zh}</b><i>${no ? '缺零件' : `${n} ${unit}`}</i></button>`);
      b.onclick = () => { homeY = scrollY; say(m.zh); go('#/m/' + m.id); }; $('.grid', sec).append(b);
    }
    el.append(sec);
  }
  if (missing.size) {
    const s = h(`<section class="miss"><h2>记成没有的零件<small>找到了就点一下，放回来</small></h2><div class="tags"></div></section>`);
    for (const id of missing) { const b = h(`<button class="tag">${PARTS[id].zh}　找到了</button>`); b.onclick = () => { setMissing(id, false); homeY = scrollY; viewHome(); }; $('.tags', s).append(b); }
    el.append(s);
  }
  el.append(h('<footer>颜色都可以随便换，拼得不一样也很好。</footer>')); page(el); window.scrollTo(0, homeY); awake(false);
}
function setMissing(id, on) { on ? missing.add(id) : missing.delete(id); store.set('missing', [...missing]); }

/* ---- 备料页 ---- */
const picked = {};
function viewPrep(m) {
  const ps = allParts(m), got = picked[m.id] ||= new Set();
  const el = h(`<main class="prep lv ${m.level}"><nav><button class="round" aria-label="回首页">${ICON.back}</button><span></span></nav>
    <div class="top"><img src="img/${m.id}.webp" alt=""><div><h1>${m.zh}</h1><button class="en">${m.en}</button></div></div>
    <div class="asks"><button class="ask">${ICON.on}<span><small>先问问孩子</small>${ASKS[m.id]}</span></button></div>
    <div class="need"><h2>先找出这些<small>找到一样点一下，颜色随便换</small></h2><div class="parts"></div></div>
    <div class="dock"><button class="brick red go">开始拼</button></div></main>`);
  $('nav', el).append(muteBtn()); $('nav .round', el).onclick = home; $('.en', el).onclick = () => say(m.en, { lang: 'en-US', force: true }); $('.ask', el).onclick = () => say(ASKS[m.id], { force: true });
  for (const x of ps) {
    const k = x.id + '/' + x.color, no = missing.has(x.id);
    const c = h(`<div class="part${got.has(k) ? ' got' : ''}"><button class="take"><img src="${img(x)}" alt=""><em>${x.n}</em><span class="tick">${ICON.ok}</span><b>${partName(x.id, x.color)}</b></button><button class="none">${no ? '记成没有了' : m.tiles ? '没有这片？' : '没有这块？'}</button></div>`);
    $('.take', c).onclick = () => { const on = !got.has(k); on ? got.add(k) : got.delete(k); c.classList.toggle('got', on); if (on) say(got.size === ps.length ? '都找齐了，开始拼吧！' : count(x.id, x.n) + partName(x.id, x.color)); };
    $('.none', c).onclick = () => sheet(x, () => viewPrep(m)); $('.parts', el).append(c);
  }
  $('.go', el).onclick = () => { const s = sentences(m)[0]; say(s); go(`#/m/${m.id}/1`); }; page(el); awake(false);
}

/* ---- 没有这块 ---- */
function closeSheet() { $('.veil')?.remove(); }
function sheet(x, done) {
  closeSheet(); const p = PARTS[x.id], brick = p.kind === 'brick', no = missing.has(x.id);
  const v = h(`<div class="veil"><div class="sheet" role="dialog" aria-modal="true"><img src="${img(x)}" alt=""><h3>没有${partName(x.id, x.color)}？</h3><p>${p.sub || '换一个差不多的就行。'}</p>
    <button class="brick yellow ok">好，换一个</button>${brick ? '' : `<button class="plain">${no ? '找到了，放回来' : '家里真的没有，记下来'}</button>${no ? '' : '<small>记下来以后，用到它的模型会排到后面。首页最下面可以放回来。</small>'}`}</div></div>`);
  v.onclick = (e) => { if (e.target === v) closeSheet(); }; $('.ok', v).onclick = closeSheet;
  const q = $('.plain', v); if (q) q.onclick = () => { setMissing(x.id, !no); closeSheet(); done?.(); };
  document.body.append(v); say(p.sub || '换一个差不多的就行');
}

/* ---- 一步步拼 ---- */
function viewBuild(m, start) {
  const N = m.steps.length, S = sentences(m); let i = Math.min(N, Math.max(1, start)) - 1, done = false;
  const el = h(`<main class="build lv ${m.level}"><nav><button class="round" aria-label="回到零件">${ICON.back}</button><div class="bar"><i></i></div><span class="num"></span></nav>
    <div class="view"><canvas></canvas><div class="takes"></div></div>
    <div class="panel"><button class="say"></button><div class="btns"><button class="brick white prev">上一步</button><button class="brick red next">下一步</button></div></div></main>`);
  $('nav', el).append(muteBtn()); $('nav .round', el).onclick = () => { hush(); go('#/m/' + m.id); };
  page(el); awake(true); stage?.r.dispose(); stage = new Stage($('canvas', el)); stage.load(m);
  const ro = new ResizeObserver(() => stage.size()); ro.observe($('.view', el)); clean = () => { ro.disconnect(); stage.stop?.(); };
  function draw(anim) {
    el.classList.remove('done'); done = false; $('.confetti', el)?.remove(); $('.bar i', el).style.width = (i + 1) / N * 100 + '%'; $('.num', el).textContent = `${i + 1} / ${N}`;
    const t = $('.takes', el); t.replaceChildren(h(`<b>${m.tiles ? '拿这片' : '拿这块'}</b>`)); const g = groups(m.steps[i].parts); if (g.length > 1 || g[0].n > 1) t.firstChild.textContent = '拿这些';
    for (const x of g) { const b = h(`<button aria-label="${partName(x.id, x.color)}"><img src="${img(x)}" alt="">${x.n > 1 ? `<em>${x.n}</em>` : ''}</button>`); b.onclick = () => sheet(x); t.append(b); }
    $('.say', el).textContent = S[i]; $('.prev', el).disabled = false; $('.prev', el).textContent = '上一步'; $('.prev', el).style.visibility = i ? '' : 'hidden'; $('.next', el).textContent = i === N - 1 ? '拼好了！' : '下一步';
    stage.show(i, { anim }); history.replaceState(null, '', `#/m/${m.id}/${i + 1}`);
  }
  function finish() {
    done = true; el.classList.add('done'); $('.takes', el).replaceChildren(); $('.say', el).innerHTML = `<strong>${m.zh}拼好了！</strong>${m.play}`; $('.prev', el).style.visibility = ''; $('.prev', el).textContent = '再看一遍'; $('.next', el).textContent = '拼别的';
    $('.bar i', el).style.width = '100%'; $('.num', el).textContent = ''; stage.finish(!matchMedia('(prefers-reduced-motion: reduce)').matches); confetti(el); say(`${m.zh}拼好了！${m.play}`);
  }
  $('.next', el).onclick = () => { if (done) { hush(); return home(); } if (i === N - 1) return finish(); i++; draw(true); say(S[i]); };
  $('.prev', el).onclick = () => { if (done) { i = 0; stage.step = -1; } else i--; draw(true); say(S[i]); };
  $('.say', el).onclick = () => say(done ? m.play : S[i], { force: true }); draw(true);
}
function confetti(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = h('<div class="confetti" aria-hidden="true"></div>'), cs = ['#c9242b', '#f8cb1c', '#3db4c8', '#a8c91d', '#f47a20', '#e067b4'];
  for (let k = 0; k < 46; k++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cs[k % 6]};animation-delay:${Math.random() * .9}s;animation-duration:${2.2 + Math.random() * 1.6}s;--r:${Math.random() * 900 - 450}deg;--x:${Math.random() * 120 - 60}px;${k % 3 ? '' : 'width:22px;'}`; c.append(s); }
  $('.view', el).append(c); setTimeout(() => c.remove(), 5000);
}

function route() {
  const [, , id, n] = location.hash.split('/'), m = byId[id];
  if (!m) viewHome(); else if (n) viewBuild(m, +n || 1); else viewPrep(m);
}
addEventListener('hashchange', route); route();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.search.includes('sw')) navigator.serviceWorker.register('sw.js').catch(() => { });
