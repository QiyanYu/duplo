// 检查磁力片的每一步：边有没有贴上、有没有对歪、有没有穿过去、立不立得住、片数够不够。check.mjs 会调用。
// 查不了：磁铁实际吸不吸得住。
import { V, layoutTiles, joint, inside, isFlat } from './tiles.js';
import { COLORS } from './catalog.js';
const RANGE = { flat: [5, 16], stand: [5, 20], bigt: [10, 40] };
const near = (a, b, e = .02) => V.len(V.sub(a, b)) < e;
const pts = (q) => { const r = []; for (const v of q.verts) for (const k of [.12, .5, .85]) r.push(V.add(V.mul(v, 1 - k), q.mid, k)); return [...r, q.mid]; };
// a 的边从 b 的中间穿过去，或者两片叠在同一个地方
function cross(a, b) {
  for (let i = 0; i < a.verts.length; i++) {
    const P = a.verts[i], Q = a.verts[(i + 1) % a.verts.length], s = V.dot(b.n, V.sub(P, b.o)), t = V.dot(b.n, V.sub(Q, b.o));
    if (s * t < 0 && Math.min(Math.abs(s), Math.abs(t)) > .03 && inside(b, V.add(P, V.sub(Q, P), s / (s - t))) > .03) return true;
  }
  return pts(a).some((x) => Math.abs(V.dot(b.n, V.sub(x, b.o))) < .03 && inside(b, x) > .03);
}
function hull(ps) { ps = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (s) => { const h = []; for (const p of s) { while (h.length > 1 && c(h.at(-2), h.at(-1), p) <= 1e-9) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(ps), ...half(ps.reverse())]; }

export function checkTiles(model) {
  const errs = [], L = layoutTiles(model), use = {}, who = (q) => `第 ${q.step + 1} 步 ${q.name}（${q.color} ${q.p.zh}）`;
  L.forEach((q, i) => {
    if (!COLORS[q.color]) errs.push(`${who(q)} 没有这个颜色`);
    use[q.id] = (use[q.id] || 0) + 1; if (use[q.id] === q.p.have + 1) errs.push(`${q.p.zh}用超了，手上算 ${q.p.have} 片`);
    if (q.verts.some((v) => v[1] < -.01)) errs.push(`${who(q)} 钻到桌子下面了`);
    for (const r of L.slice(0, i)) {
      if (cross(q, r) || cross(r, q)) errs.push(`${who(q)} 和 ${who(r)} 穿过去了`);
      for (const a of q.verts) for (const b of r.verts) if (!near(a, b) && near(a, b, .2)) errs.push(`${who(q)} 和 ${who(r)} 差一点没对齐`);
    }
  });
  model.steps.forEach((s, si) => {
    const now = L.filter((q) => q.step <= si);
    for (const q of now.filter((x) => x.step === si)) {
      if (isFlat(q) || q.id === 'cart') continue;
      const js = now.filter((r) => r !== q).map((r) => ({ r, j: joint(q, r) })).filter((x) => x.j);
      if (!js.length) { errs.push(`${who(q)} 没贴到别的片`); continue; }
      // 贴着两条不同方向的边就稳；只贴一条边的，要么另一头撑在桌上，要么直直地立在那条边上
      const d = js[0].j, two = js.some(({ j }) => V.len(V.cross(j.d, d.d)) > .1 || V.len(V.cross(V.sub(j.at, d.at), d.d)) > .1);
      const foot = q.verts.some((v) => Math.abs(v[1]) < .01 && V.len(V.cross(V.sub(v, d.at), d.d)) > .1), up = Math.abs(q.n[1]) < .02;
      const above = up && js.some(({ r, j }) => q.mid[1] > j.at[1] + .1 && (Math.abs(r.n[1]) < .02 || r.mid[1] > .6));
      if (!two && !foot && !above) errs.push(`${who(q)} 只靠一条边，会倒`);
    }
    // 连在一起的每一堆：重心要在落地的范围里
    const par = now.map((_, i) => i), find = (i) => par[i] === i ? i : (par[i] = find(par[i])); now.forEach((a, i) => now.forEach((b, j) => { if (j < i && joint(a, b)) par[find(i)] = find(j); }));
    const g = {}; now.forEach((q, i) => (g[find(i)] ||= []).push(q));
    for (const c of Object.values(g)) {
      if (c.every(isFlat)) continue; let M = 0, X = 0, Z = 0; const f = [];
      for (const q of c) { let A = 0; q.verts.forEach((v, i) => { if (i > 1) A += V.len(V.cross(V.sub(q.verts[i - 1], q.verts[0]), V.sub(v, q.verts[0]))) / 2; }); if (q.id === 'cart') A = 6; M += A; X += A * q.mid[0]; Z += A * q.mid[2]; for (const v of q.verts) if (Math.abs(v[1]) < .01 || q.id === 'cart') f.push([v[0], v[2]]); }
      const H = hull(f), x = X / M, z = Z / M, ok = H.length > 2 && H.every((a, i) => { const b = H[(i + 1) % H.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l > .1; });
      if (!ok) errs.push(`第 ${si + 1} 步放完，整个会倒`);
    }
    if (si === model.steps.length - 1 && Object.keys(g).length > (model.one || 1)) errs.push(`散成 ${Object.keys(g).length} 堆，没连在一起`);
    if (s.parts.length > (model.level === 'bigt' ? 4 : 2)) errs.push(`第 ${si + 1} 步拿得太多`);
  });
  const n = L.length, [a, b] = RANGE[model.level]; if (n < a || n > b) errs.push(`${n} 片，不在 ${a}～${b} 片里`);
  return { errs, n };
}
// 故意做错的，要查得出来
const T = (...steps) => checkTiles({ id: 't', level: 'stand', steps: steps.map((parts) => ({ parts })) }).errs.join('；'), F = [['sq', 'red', 'f', [0, 0]]];
export const TILE_TESTS = [
  ['磁力片：只靠一条边', T(F, [['sq', 'red', 'a', 'f.0', 90]]), '只靠一条边'],
  ['磁力片：穿过去', T(F, [['sq', 'red', 'a', 'f.0', 90], ['sq', 'red', 'b', 'f.1', 90]], [['big', 'red', 'c', [-.5, .5]]]), '穿过去'],
  ['磁力片：叠在一起', T(F, [['sq', 'red', 'a', [.5, 0]]]), '穿过去'],
  ['磁力片：斜顶没合上', T(F, [['tri', 'red', 'a', 'f.0', 120], ['tri', 'red', 'b', 'f.1', 120]]), '没对齐'],
  ['磁力片：片数不够', T([['gate', 'red', 'a', [0, 0]]], [['gate', 'red', 'b', 'a.1']], [['gate', 'red', 'c', 'b.2']]), '用超了'],
  ['磁力片：头重脚轻', T(F, [['sq', 'red', 'a', 'f.0', 90], ['sq', 'red', 'b', 'f.1', 90]], [['big', 'red', 'c', 'a.2', -90], ['sq', 'red', 'd', 'a.2', 90]]), '整个会倒'],
  ['磁力片：散开', T(F, [['sq', 'red', 'a', [3, 0]]]), '散成'],
];
