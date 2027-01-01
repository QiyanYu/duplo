// 走一遍流程并截图：node tools/look.mjs <文件夹>
import fs from 'node:fs'; import path from 'node:path'; import { serve, chrome } from './chrome.mjs';
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true }); const s = await serve();
const SIZES = [['phone', 390, 844], ['phoneL', 844, 390], ['pad', 820, 1180], ['padL', 1180, 820]]; let bad = 0; const ok = (x, m) => { if (!x) { bad++; console.log('✗ ' + m); } };
await Promise.all(SIZES.map(async ([n, w, h]) => {
  const c = await chrome(); const shot = (k) => c.png(path.join(dir, `${n}-${k}.png`)), tap = (q) => c.js(`document.querySelector(${JSON.stringify(q)}).click()`, true);
  try {
    await c.size(w, h, n.startsWith('pad') ? 1 : 2);
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.said=[];window.robot=[];addEventListener('say',(e)=>said.push(e.detail));speechSynthesis.speak=(u)=>{if(u.text.trim())robot.push(u.text)}" });
    await c.open(s.url); await c.until("document.querySelectorAll('.card img').length===75"); await c.sleep(500); await shot('1首页');
    await c.js("document.querySelector('.scene').scrollIntoView()"); await c.sleep(600); await shot('1首页大场景');
    ok(await c.js('document.documentElement.scrollWidth<=innerWidth'), n + ' 首页能左右滑');
    await c.js("[...document.querySelectorAll('.card')].find(b=>b.textContent.includes('包子铺')).click()", true); await c.until("document.querySelector('.prep')"); await c.sleep(300); ok(await c.js("document.querySelector('.ask').textContent.includes('你去买过包子吗')"), n + ' 没有开头的问题'); await tap('.ask'); await c.sleep(150); ok(await c.js("said.some(x=>x.includes('你去买过包子吗'))"), n + ' 开头的问题点了不读'); ok(await c.js('document.documentElement.scrollWidth<=innerWidth'), n + ' 备料页能左右滑'); await tap('.take'); await shot('2备料');
    ok(await c.js("document.querySelectorAll('.part.got').length===1"), n + ' 点掉没反应');
    await c.js("[...document.querySelectorAll('.part')].find(b=>b.textContent.includes('算盘')).querySelector('.none').click()", true); await c.sleep(300); await shot('3没有这块'); await tap('.plain'); await c.sleep(200);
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
    // 主题和磁力片
    await c.js("location.hash='#/'"); await c.until("document.querySelector('.home')"); await c.js('scrollTo(0,0)');
    await tap('.theme[data-t=food]'); await c.sleep(400); await shot('C好吃的'); const food = await c.js("[...document.querySelectorAll('.card b')].map(b=>b.textContent).join()");
    ok(food.includes('胡萝卜') && !food.includes('城堡') && await c.js("document.querySelector('.theme[data-t=food]').getAttribute('aria-pressed')==='true'"), n + ' 主题没筛对：' + food);
    await tap('.kind.tiles'); await c.until("document.querySelectorAll('.card img').length===17"); await c.sleep(500); await shot('D磁力片首页'); ok(await c.js('document.documentElement.scrollWidth<=innerWidth'), n + ' 磁力片首页能左右滑');
    for (const t of ['animal', 'car', 'food', 'house', 'other']) { await tap(`.theme[data-t=${t}]`); ok(await c.js("document.querySelectorAll('.card').length>0"), n + ' 磁力片这个主题是空的：' + t); }
    await c.send('Page.reload'); await c.until("document.querySelectorAll('.card img').length===17"); ok(await c.js("document.querySelector('.kind.tiles').getAttribute('aria-pressed')==='true'"), n + ' 没记住上次选磁力片');
    await c.js("document.querySelector('.bigt').scrollIntoView()"); await c.sleep(600); await shot('E磁力片大一点');
    await c.js("[...document.querySelectorAll('.card')].find(b=>b.textContent.includes('小房子')).click()", true); await c.until("document.querySelector('.prep')"); await c.sleep(500); await shot('F磁力片备料'); await tap('.none'); await c.sleep(300); await shot('G没有这片'); await tap('.ok');
    await c.js('said.length=0'); await tap('.go'); await c.until("document.querySelector('.build')"); const N = +(await c.js("document.querySelector('.num').textContent")).split('/')[1];
    for (let i = 1; i < N; i++) { await tap('.next'); await c.sleep(120); if (i === 1) { await c.sleep(1500); await shot('H磁力片第二步'); } } await c.sleep(1500); await shot('I磁力片最后一步'); await tap('.next'); await c.sleep(1500); await shot('J磁力片拼完'); ok(await c.js("document.querySelector('.done')"), n + ' 磁力片没到拼完');
    if (n === 'phone') console.log('\n' + (await c.js('said')).join('\n'));
    await c.js("location.hash='#/m/m-castle/9'"); await c.until("document.querySelector('.num')?.textContent.startsWith('9 /')"); await c.sleep(1800); await shot('K城堡第九步');
    ok(!await c.js('robot.length'), n + ' 这几句没有录音：' + await c.js('robot.join()')); ok(!c.logs.length, n + ' 报错：' + [...new Set(c.logs)].join('\n'));
  } catch (e) { bad++; console.log('✗ ' + n + ' ' + e.message); } finally { await c.close(); }
}));
s.close(); console.log(bad ? `错 ${bad}` : '流程走通，错 0'); process.exit(bad ? 1 : 0);
