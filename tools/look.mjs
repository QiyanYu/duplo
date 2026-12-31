// 走一遍流程并截图：node tools/look.mjs <文件夹>
import fs from 'node:fs'; import path from 'node:path'; import { serve, chrome } from './chrome.mjs';
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true }); const s = await serve();
const SIZES = [['phone', 390, 844], ['phoneL', 844, 390], ['pad', 820, 1180], ['padL', 1180, 820]]; let bad = 0; const ok = (x, m) => { if (!x) { bad++; console.log('✗ ' + m); } };
await Promise.all(SIZES.map(async ([n, w, h]) => {
  const c = await chrome(); const shot = (k) => c.png(path.join(dir, `${n}-${k}.png`)), tap = (q) => c.js(`document.querySelector(${JSON.stringify(q)}).click()`);
  try {
    await c.size(w, h, n.startsWith('pad') ? 1 : 2);
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.said=[];addEventListener('DOMContentLoaded',()=>{speechSynthesis.speak=(u)=>{said.push(u.lang+'|'+u.text)}})" });
    await c.open(s.url); await c.until("document.querySelectorAll('.card img').length===40"); await c.sleep(500); await shot('1首页');
    await c.js("document.querySelector('.scene').scrollIntoView()"); await c.sleep(600); await shot('1首页大场景');
    ok(await c.js('document.documentElement.scrollWidth<=innerWidth'), n + ' 首页能左右滑');
    await c.js("[...document.querySelectorAll('.card')].find(b=>b.textContent.includes('包子铺')).click()"); await c.until("document.querySelector('.prep')"); await c.sleep(300); await tap('.take'); await shot('2备料');
    ok(await c.js("document.querySelectorAll('.part.got').length===1"), n + ' 点掉没反应');
    await c.js("[...document.querySelectorAll('.part')].find(b=>b.textContent.includes('算盘')).querySelector('.none').click()"); await c.sleep(300); await shot('3没有这块'); await tap('.plain'); await c.sleep(200);
    ok(await c.js("localStorage['duplo.missing']==='[\"abacus\"]'"), n + ' 没记下来');
    await tap('.go'); await c.until("document.querySelector('.build')"); await c.sleep(1500); await shot('4第一步');
    for (let i = 0; i < 8; i++) { await tap('.next'); await c.sleep(120); } await c.sleep(1500); await shot('5第九步');
    ok(await c.js("location.hash.endsWith('/bunshop/9')"), n + ' 步数不对：' + await c.js('location.hash'));
    await c.send('Page.reload'); await c.until("document.querySelector('.num')?.textContent==='9 / 14'"); await tap('.prev'); ok(await c.js("document.querySelector('.num').textContent==='8 / 14'"), n + ' 上一步不对');
    for (let i = 0; i < 7; i++) { await tap('.next'); await c.sleep(60); } await c.sleep(1300); await shot('6拼完'); ok(await c.js("document.querySelector('.done')"), n + ' 没到拼完');
    if (n === 'phone') console.log((await c.js('said')).join('\n'));
    await tap('.next'); await c.until("document.querySelector('.home')"); ok(await c.js("document.querySelector('.card.no b')?.textContent==='包子铺' && document.querySelector('.scene .grid').lastElementChild.textContent.includes('包子铺')"), n + ' 缺零件没排到后面');
    await c.js("document.querySelector('.tag').scrollIntoView()"); await c.sleep(200); await shot('7首页底'); await tap('.tag'); ok(await c.js("!document.querySelector('.card.no')"), n + ' 放不回来');
    await c.js("document.querySelector('.big').scrollIntoView()"); await c.sleep(600); await shot('8首页大工程');
    await c.js("location.hash='#/m/bigcastle'"); await c.until("document.querySelector('.prep')"); await c.sleep(300); await shot('9大工程备料');
    await tap('.go'); await c.until("document.querySelector('.build')"); for (let i = 0; i < 2; i++) { await tap('.next'); await c.sleep(120); } await c.sleep(1500); await shot('A大工程第三步');
    for (let i = 0; i < 17; i++) { await tap('.next'); await c.sleep(60); } await c.sleep(1800); await shot('B大工程第二十步'); ok(await c.js("document.querySelector('.num').textContent==='20 / 22'"), n + ' 大工程步数不对');
    ok(!c.logs.length, n + ' 报错：' + [...new Set(c.logs)].join('\n'));
  } catch (e) { bad++; console.log('✗ ' + n + ' ' + e.message); } finally { await c.close(); }
}));
s.close(); console.log(bad ? `错 ${bad}` : '流程走通，错 0');
