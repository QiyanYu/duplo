// 查断网能不能开：node tools/offline.mjs [网址]，不给网址就查本机这一份
import { serve, chrome } from './chrome.mjs';
const s = process.argv[2] ? null : await serve(), url = process.argv[2] || s.url, c = await chrome(); let bad = 0;
try {
  await c.size(390, 844); await c.open(url + (s ? '?sw' : '')); await c.until("document.querySelectorAll('.card').length>30"); await c.js('navigator.serviceWorker.ready.then(()=>1)'); await c.sleep(1500);
  console.log('存了 ' + await c.js('caches.keys().then(k=>caches.open(k[0])).then(c=>c.keys()).then(k=>k.length)') + ' 个文件'); s?.close();
  await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }); c.logs.length = 0;
  await c.open('about:blank'); await c.open(url + (s ? '?sw' : '') + '#/m/house/18'); await c.until("document.querySelector('.num')?.textContent==='18 / 18'"); await c.sleep(1200); await c.png('/tmp/duplo-offline.png'); 
  await c.js("location.hash='#/m/m-house/5'"); await c.until("document.querySelector('.num')?.textContent.startsWith('5 /')"); await c.js("location.hash='#/'"); await c.sleep(800);
  if (await c.js("[...document.querySelectorAll('.card img')].slice(0,6).some(i=>!i.naturalWidth)")) { bad++; console.log('✗ 图没出来'); } if (c.logs.length) console.log(c.logs.join('\n'));
} catch (e) { bad++; console.log('✗ ' + e.message); } finally { await c.close(); } console.log(bad ? '错 ' + bad : '断网能开，错 0'); process.exit(bad);
