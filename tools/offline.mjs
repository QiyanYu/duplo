// 查断网能不能开：node tools/offline.mjs [网址]，不给网址就查本机这一份
import { serve, chrome } from './chrome.mjs';
const s = process.argv[2] ? null : await serve(), url = process.argv[2] || s.url, c = await chrome(); let bad = 0;
try {
  await c.size(390, 844); await c.open(url + (s ? '?sw' : '')); await c.until("document.querySelectorAll('.card').length>30"); await c.js('navigator.serviceWorker.ready.then(()=>1)'); await c.until("caches.open('voice').then(b=>b.keys()).then(async(k)=>k.length>0&&k.length>=Object.keys(await (await fetch('voice/list.json')).json()).length)", 1200);
  console.log('录音存了 ' + await c.js("caches.open('voice').then(b=>b.keys()).then(k=>k.length)") + ' 句');
  console.log('存了 ' + await c.js("caches.keys().then(k=>caches.open(k.find((x)=>x!=='voice'))).then(c=>c.keys()).then(k=>k.length)") + ' 个文件'); s?.close();
  await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }); c.logs.length = 0;
  await c.open('about:blank'); await c.open(url + (s ? '?sw' : '') + '#/m/house/18'); await c.until("document.querySelector('.num')?.textContent==='18 / 18'"); await c.sleep(1200); await c.png('/tmp/duplo-offline.png'); 
  // 断网时放录音：整段、切一段（iPhone 是这样要的）、真的放得出来
  const snd = await c.js(`(async()=>{const {voiceUrl}=await import('./voice.js'),{FIXED}=await import('./lines.js');const u=voiceUrl(FIXED.all);const full=await fetch(u),b=await full.arrayBuffer(),p=await fetch(u,{headers:{Range:'bytes=0-1'}}),q=await fetch(u,{headers:{Range:'bytes=100-'}});
    const a=new Audio(u);a.muted=true;await a.play();await new Promise(r=>setTimeout(r,400));return {full:full.status,p:p.status,pl:(await p.arrayBuffer()).byteLength,cr:p.headers.get('content-range'),q:(await q.arrayBuffer()).byteLength===b.byteLength-100,len:b.byteLength,t:a.currentTime,d:a.duration}})()`, true).catch((e) => ({ err: e.message }));
  if (!(snd.p === 206 && snd.pl === 2 && snd.q && snd.t > 0)) { bad++; console.log('✗ 断网放不了录音 ' + JSON.stringify(snd)); }
  await c.js("location.hash='#/m/m-house/5'"); await c.until("document.querySelector('.num')?.textContent.startsWith('5 /')"); await c.js("location.hash='#/'"); await c.sleep(800);
  if (await c.js("[...document.querySelectorAll('.card img')].slice(0,6).some(i=>!i.naturalWidth)")) { bad++; console.log('✗ 图没出来'); } if (c.logs.length) console.log(c.logs.join('\n'));
} catch (e) { bad++; console.log('✗ ' + e.message); } finally { await c.close(); } console.log(bad ? '错 ' + bad : '断网能开，错 0'); process.exit(bad);
