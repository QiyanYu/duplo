// 检查每个模型的每一步：node check.mjs   （要「错 0」）
import { PARTS, CAP, COLORS, layout } from './catalog.js';
import { MODELS, THEMES } from './models.js';
import { TILE_MODELS } from './tilemodels.js';
import { ASKS } from './asks.js';
import { checkTiles, TILE_TESTS } from './tilecheck.mjs';

export function check(model) {
  const errs = [], placed = layout(model);
  const occ = new Map(), studs = new Map(), use = {}, isScene = model.level === 'scene', isBig = model.level === 'big';
  const who = (q) => `第 ${q.step + 1} 步 ${q.color} ${q.p.zh}`;
  const parent = placed.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  placed.forEach((q, n) => {
    for (const [x, y, z] of q.cells) {
      const hit = occ.get(`${x},${y},${z}`);
      if (hit !== undefined) { errs.push(`${who(q)} 和 ${who(placed[hit])} 重叠`); break; }
    }
    // 从上面放得下去：上方不能有东西挡着
    const hi = q.y + q.h;
    if (q.cells.some(([x, , z]) => { for (let y = hi; y < hi + 40; y++) if (occ.has(`${x},${y},${z}`)) return true; return false; })) errs.push(`${who(q)} 上面有东西挡着，放不进去`);
    q.cells.forEach((c) => occ.set(c.join(','), n));
    if (q.id === 'w26' || q.id === 'loco') for (const i of [0, 1, 4, 5]) for (const s of [-1, 2]) {
      const k = q.r % 2 ? `${q.x + s},0,${q.z + i}` : `${q.x + i},0,${q.z + s}`;
      if (q.y === 0 && occ.has(k) && occ.get(k) !== n) errs.push(`${who(q)} 轮子碰到别的东西`);
      if (q.y === 0) occ.set(k, n);
    }
    // 有没有扣住
    const grip = q.feet.filter(([x, z]) => studs.has(`${x},${q.y},${z}`));
    q.grip = grip;
    if (q.y > 0) {
      if (!grip.length) errs.push(`${who(q)} 悬空，下面没有圆点扣住`);
      else if (q.p.kind === 'brick' && grip.length < 2) errs.push(`${who(q)} 只扣住一个圆点，容易掉`);
      // 这一块自己会不会翻：重心要在扣住的范围里（允许到边上）
      const cx = q.x + q.w / 2, cz = q.z + q.d / 2;
      const xs = grip.map((g) => g[0]), zs = grip.map((g) => g[1]);
      if (grip.length && (cx < Math.min(...xs) - .01 || cx > Math.max(...xs) + 1.01 || cz < Math.min(...zs) - .01 || cz > Math.max(...zs) + 1.01)) errs.push(`${who(q)} 伸出去太多，会翻`);
      grip.forEach(([x, z]) => { const o = studs.get(`${x},${q.y},${z}`); parent[find(n)] = find(o); });
    }
    q.studs.forEach(([x, z]) => studs.set(`${x},${hi},${z}`, n));
    // 每块占的格子要在它真有的范围里
    if (!q.p.toy && !PARTS[q.id].digit && !PARTS[q.id].pic && !COLORS[q.color]) errs.push(`${who(q)} 没有这个颜色`);
    // 手上有几个
    const h = q.p.have, key = typeof h === 'number' ? q.id : `${q.id}/${q.color}`;
    use[key] = (use[key] || 0) + 1;
    const max = h === undefined ? CAP : typeof h === 'number' ? h : h[q.color] || 0;
    if (use[key] > max) errs.push(`${who(q)} 用了 ${use[key]} 个，手上算 ${max} 个`);
    // 到这一步为止，每一堆连在一起的东西重心要在落地的范围里
    const groups = {};
    placed.slice(0, n + 1).forEach((r, i) => (groups[find(i)] ||= []).push(r));
    for (const g of Object.values(groups)) {
      let M = 0, X = 0, Z = 0; const gx = [], gz = [];
      for (const r of g) { const v = r.cells.length; M += v; X += v * (r.x + r.w / 2); Z += v * (r.z + r.d / 2); if (r.y === 0) r.feet.forEach(([x, z]) => { gx.push(x, x + 1); gz.push(z, z + 1); }); }
      if (!gx.length) continue;
      X /= M; Z /= M;
      if (X < Math.min(...gx) + .2 || X > Math.max(...gx) - .2 || Z < Math.min(...gz) + .2 || Z > Math.max(...gz) - .2) { errs.push(`${who(q)} 放上以后整个会倒`); break; }
    }
  });
  // 不是场景的，除了站在旁边的小动物、小人，应该连成一个
  const loose = new Set(placed.map((q, i) => (q.p.toy || q.p.pic ? null : find(i))).filter((x) => x !== null));
  // 写了 one 的，整个可以有这么多堆（比如钢琴和琴凳是两堆）
  if ((isBig ? model.one && loose.size > model.one : !isScene && !model.id.includes('train') && loose.size > (model.one || 1))) errs.push(`散成 ${loose.size} 堆，没连在一起`);
  if (model.steps.some((s) => s.parts.length > (isBig ? 4 : 2) || new Set(s.parts.map((q) => q[0] + q[1])).size > 2)) errs.push('有一步拿得太多');
  const n = placed.length, [a, b] = { tiny: [2, 4], easy: [5, 10], mid: [9, 18], scene: [18, 40], big: [28, 60] }[model.level];
  if (n < a || n > b) errs.push(`${n} 块，不在 ${a}～${b} 块里`);
  return { errs, n };
}

let bad = 0;
const ids = new Set();
for (const m of [...MODELS, ...TILE_MODELS]) {
  const { errs, n } = m.tiles ? checkTiles(m) : check(m);
  if (!m.theme || !m.theme.split(' ').every((x) => THEMES.some((t) => t[0] === x && x !== 'all'))) errs.push('没有写主题');
  if (!ASKS[m.id]) errs.push('asks.js 里没写开头的问题');
  if (ids.has(m.id)) errs.push('id 重复'); ids.add(m.id);
  bad += errs.length;
  console.log(`${errs.length ? '✗' : '✓'} ${m.zh}（${m.level}，${n} ${m.tiles ? '片' : '块'}，${m.steps.length} 步）${errs.map((e) => '\n    ' + e).join('')}`);
}
for (const k of Object.keys(ASKS)) if (!ids.has(k)) { bad++; console.log(`✗ asks.js 里的 ${k} 没有这个模型`); }
// 故意做错的，要查得出来
const T = (steps) => check({ id: 't', level: 'tiny', steps: steps.map((parts) => ({ parts })) }).errs.join('；');
const tests = [
  ['悬空', T([[['b22', 'red', 0, 0]], [['b22', 'red', 5, 0, { y: 4 }]]]), '悬空'],
  ['重叠', T([[['b24', 'red', 0, 0]], [['b22', 'red', 1, 0, { y: 0 }]]]), '重叠'],
  ['放不进', T([[['a28', 'lime', 0, 0]], [['b22', 'red', 3, 0, { y: 0 }]]]), '挡着'],
  ['太多', T([[['a24', 'sky', 0, 0]], [['a24', 'sky', 0, 0]]]), '手上算'],
  ['会倒', T([[['b22', 'red', 0, 0]], [['b24', 'red', 0, 0]], [['b24', 'red', 2, 0]]]), '倒'],
];
for (const [name, out, want] of [...tests, ...TILE_TESTS]) if (!out.includes(want)) { bad++; console.log(`✗ 自测「${name}」没查出来：${out}`); }
console.log(`\n${MODELS.length} 个 Duplo，${TILE_MODELS.length} 个磁力片，错 ${bad}`);
process.exit(bad ? 1 : 0);
