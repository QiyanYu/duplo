// 磁力片的零件和摆法：纯数据，网页和 check 都用。单位：1 = 小正方形的边长。
// 零件并进 catalog.js 的 PARTS，备料页、「没有这块」、朗读都能直接用。
import { PARTS } from './catalog.js';

export const CAR_H = .5; // 带轮底座的台面离桌面多高
const S3 = Math.sqrt(3) / 2, IH = Math.sqrt(3.75);
const SQ = [[0, 0], [1, 0], [1, 1], [0, 1]], HALF = [[0, 0], [1, 0], [1, .5], [0, .5]];
const add = (id, zh, en, poly, have, sub, o = {}) => { PARTS[id] = { id, zh, en, poly, have, sub, tile: 1, unit: '片', kind: 'special', size: zh, ...o }; };
// have 是往少里算的（2026-12-31 按盒子照片估，没逐片数）
add('sq', '小正方形', 'small square', SQ, 30, '找不到这个颜色，换别的颜色就行。', { kind: 'brick' });
add('big', '大正方形', 'big square', [[0, 0], [2, 0], [2, 2], [0, 2]], 4, '用四片小正方形拼成一片大的。');
add('tri', '小三角形', 'triangle', [[0, 0], [1, 0], [.5, S3]], 12, '换别的颜色的小三角形。');
add('iso', '长三角形', 'tall triangle', [[0, 0], [1, 0], [.5, IH]], 6, '用小三角形代替，会矮一点。');
add('rt', '直角三角形', 'right triangle', [[0, 0], [1, 0], [0, 1]], 4, '用小三角形代替，或者不放。');
add('half', '长方形', 'rectangle', HALF, 6, '用栅栏代替，一样高。');
add('fen', '栅栏', 'fence', HALF, 4, '用长方形代替，一样高。');
add('pane', '窗户', 'window', SQ, 4, '用一片小正方形代替。');
add('gate', '门', 'door', SQ, 2, '用一片小正方形代替。');
add('cart', '带轮子的车底', 'wheels', [[0, 0], [2, 0], [2, 1], [0, 1]], 2, '没有就把两片小正方形平放在桌上当车底。', { unit: '个' });

export const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(...a), mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
};

// 每一片：[形状, 颜色, 名字, 贴哪里, 折多少度, {my: 用自己的哪条边}]
// 贴哪里：[x, z, 转几度] = 平放在桌上；'f.1' = 贴着 f 这片的第 1 条边；'f.0+1' = 从那条边的头上错开 1 格。
// 边从 0 数，逆时针；折 0 = 接着往外平铺，折 90 = 竖起来（往这片的正面折）。
export function layoutTiles(model) {
  const all = [], by = {};
  model.steps.forEach((s, step) => s.parts.forEach(([id, color, name, to, fold = 0, o = {}]) => {
    const p = PARTS[id]; if (!p?.tile) throw new Error(`${model.id}：没有磁力片 ${id}`);
    const q = { id, color, name, step, p, fold, parent: null };
    if (Array.isArray(to)) {
      const r = (to[2] || 0) * Math.PI / 180; q.n = [0, 1, 0]; q.u = [Math.cos(r), 0, -Math.sin(r)]; q.v = V.cross(q.n, q.u); q.o = [to[0], id === 'cart' ? CAR_H : 0, to[1]];
    } else {
      const [, pn, e, off] = to.match(/^(\w+)\.(\d)(?:\+([\d.]+))?$/) || [], f = by[pn]; if (!f) throw new Error(`${model.id}：${name} 要贴的 ${to} 还没放`);
      const P = f.verts[+e], Q = f.verts[(+e + 1) % f.verts.length], d = V.mul(V.sub(Q, P), 1 / V.len(V.sub(Q, P))), a = fold * Math.PI / 180;
      const w = V.add(V.mul(V.cross(d, f.n), Math.cos(a)), f.n, Math.sin(a)), c = V.mul(d, -1), my = o.my || 0;
      const A = p.poly[my], B = p.poly[(my + 1) % p.poly.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
      q.u = V.add(V.mul(c, t[0]), w, -t[1]); q.v = V.add(V.mul(c, t[1]), w, t[0]); q.n = V.cross(q.u, q.v);
      q.o = V.sub(V.add(Q, d, -(+off || 0)), V.add(V.mul(q.u, A[0]), q.v, A[1])); q.parent = f;
    }
    q.verts = p.poly.map(([x, y]) => V.add(V.add(q.o, q.u, x), q.v, y));
    q.mid = V.mul(q.verts.reduce((m, v) => V.add(m, v)), 1 / q.verts.length);
    if (by[name]) throw new Error(`${model.id}：名字 ${name} 用了两次`); by[name] = q; all.push(q);
  }));
  return all;
}

// 点 x 在这片的平面里时，离边多远（正的在里面）
export const inside = (q, x) => Math.min(...q.verts.map((a, i) => { const b = q.verts[(i + 1) % q.verts.length], d = V.sub(b, a); return V.dot(V.cross(q.n, d), V.sub(x, a)) / V.len(d); }));
// 从 x 往 dir 走，碰不碰得到这片
export function hits(q, x, dir) { const k = V.dot(q.n, dir); if (Math.abs(k) < 1e-6) return false; const t = V.dot(q.n, V.sub(q.o, x)) / k; return t > .02 && inside(q, V.add(x, dir, t)) > 0; }
export const isFlat = (q) => q.verts.every((v) => Math.abs(v[1]) < .01);

// 两片有没有一段边贴在一起（至少半格）；返回那段边的方向，没有就是 null
export function joint(a, b) {
  for (let i = 0; i < a.verts.length; i++) for (let j = 0; j < b.verts.length; j++) {
    const P = a.verts[i], Q = a.verts[(i + 1) % a.verts.length], L = V.len(V.sub(Q, P)), d = V.mul(V.sub(Q, P), 1 / L);
    const s = [b.verts[j], b.verts[(j + 1) % b.verts.length]].map((x) => { const r = V.sub(x, P), t = V.dot(r, d); return [t, V.len(V.add(r, d, -t))]; });
    if (s[0][1] > .02 || s[1][1] > .02) continue;
    const lo = Math.max(0, Math.min(s[0][0], s[1][0])), hi = Math.min(L, Math.max(s[0][0], s[1][0])); if (hi - lo > .45) return { d, at: V.add(P, d, lo) };
  }
  return null;
}
