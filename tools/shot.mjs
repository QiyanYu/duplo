// 出缩略图：node tools/shot.mjs [模型 id …]；加 --步骤 <文件夹> 把每一步也存出来检查
import path from 'node:path'; import fs from 'node:fs'; import { serve, chrome, save, ROOT } from './chrome.mjs';
const a = process.argv.slice(2), k = a.indexOf('--步骤'), dir = k >= 0 ? a.splice(k, 2)[1] : null;
const s = await serve(), c = await chrome();
try {
  await c.size(800, 800, 1); await c.open(s.url + 'tools/shot.html'); await c.until('window.ready');
  for (const [id, n, lv] of await c.js('ids')) {
    if (a.length && !a.includes(id)) continue;
    save(path.join(ROOT, 'img', id + '.webp'), await c.js(`shot('${id}',${['scene', 'big', 'bigt'].includes(lv) ? 600 : 480},480)`));
    if (dir) { fs.mkdirSync(dir, { recursive: true }); for (let i = 0; i < n; i++) save(path.join(dir, `${id}-${String(i + 1).padStart(2, '0')}.png`), await c.js(`shot('${id}',420,420,${i},'image/png')`)); }
  }
  if (!a.length) for (const S of [180, 192, 512]) save(path.join(ROOT, 'img', `icon-${S}.png`), await c.js(`appIcon(${S})`));
  if (c.logs.length) console.log('报错：\n' + [...new Set(c.logs)].join('\n')); else console.log('好了，没有报错');
} finally { await c.close(); s.close(); }
