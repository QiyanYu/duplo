// 把磁力片画成立体的：透明的彩色片、边框、黑色磁条。K = 画面里一格多大（和 Duplo 差不多大，镜头、影子能共用）。
import * as THREE from 'three';
import { PARTS, COLORS } from './catalog.js';
import { CAR_H } from './tiles.js';
export const K = 4, LIFT = .17;
const TH = .3, memo = new Map(), once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const shape = (pts) => new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
const path = (pts) => new THREE.Path(pts.map((p) => new THREE.Vector2(...p)));
// 凸多边形整个往里缩 d
function inset(pts, d) {
  const n = pts.length, L = pts.map((a, i) => { const b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] - t[1] * d, a[1] + t[0] * d], t }; });
  return L.map((m, i) => { const k = L[(i + n - 1) % n], c = k.t[0] * m.t[1] - k.t[1] * m.t[0], r = [m.p[0] - k.p[0], m.p[1] - k.p[1]], s = (r[0] * m.t[1] - r[1] * m.t[0]) / c; return [k.p[0] + k.t[0] * s, k.p[1] + k.t[1] * s]; });
}
const ex = (s, t) => new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -t / 2);
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

function faces(id) {
  const P = PARTS[id].poly.map(([x, y]) => [x * K, y * K]), out = inset(P, .07), g = [];
  if (id === 'fen') { const s = [[.07, .07], [3.93, .07]]; for (let i = 3; i >= 0; i--) { const x = .07 + i * 1.11; s.push([x + .53, 1.93], [x, 1.93]); if (i) s.push([x, .8], [x - .58, .8]); } g.push(['frame', ex(shape(s), TH)]); }
  else if (id === 'pane') { const s = shape(out); for (const x of [.5, 2.14]) for (const y of [.5, 2.14]) s.holes.push(path(rect(x, y, 1.36, 1.36))); g.push(['frame', ex(s, TH)]); }
  else if (id === 'gate') { const s = shape(out), h = new THREE.Path(); h.moveTo(1.05, .42); h.lineTo(2.95, .42); h.lineTo(2.95, 2.3); h.absarc(2, 2.3, .95, 0, Math.PI); h.lineTo(1.05, .42); s.holes.push(h); g.push(['frame', ex(s, TH)]); }
  else { const inn = inset(P, .5), s = shape(out); s.holes.push(path(inn)); g.push(['frame', ex(s, TH)], ['fill', ex(shape(inn), .12)]); }
  // 磁条：每一格边上两根
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = Math.max(1, Math.round(l / 2)); if (id === 'fen' && i) return;
    for (let k = 0; k < m; k++) { const c = l * (k + .5) / m, x = a[0] + t[0] * c - t[1] * .27, y = a[1] + t[1] * c + t[0] * .27; g.push(['mag', new THREE.BoxGeometry(Math.min(.95, l / m * .55), .17, TH + .02).rotateZ(Math.atan2(t[1], t[0])).translate(x, y, 0)]); }
  });
  return g;
}
const hex = (c) => COLORS[c][0];
const mat = (c, k) => once('m' + c + k, () => k === 'mag' ? new THREE.MeshStandardMaterial({ color: '#33363c', transparent: true, opacity: .62, roughness: .6, depthWrite: false })
  : new THREE.MeshStandardMaterial({ color: hex(c), transparent: true, opacity: k === 'fill' ? .5 : .86, roughness: .22, side: THREE.DoubleSide, depthWrite: k !== 'fill' }));

function cart(color) {
  const o = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: hex(color), roughness: .3 }), add = (g, m, ...p) => { const q = new THREE.Mesh(g, m); q.position.set(...p); q.castShadow = q.receiveShadow = true; o.add(q); return q; };
  const top = CAR_H * K, tyre = once('tyre', () => new THREE.MeshStandardMaterial({ color: '#24262b', roughness: .7 })), hub = once('hub', () => new THREE.MeshStandardMaterial({ color: '#f5f5f1', roughness: .5 }));
  // 局部坐标和别的片一样：x = u，y = v，z 朝上，台面在 z = 0
  add(new THREE.BoxGeometry(7.86, 3.86, .5), body, 4, 2, -.25); add(new THREE.BoxGeometry(6.6, 2.9, .6), body, 4, 2, -.8);
  for (const x of [1.45, 6.55]) for (const y of [.12, 3.88]) { add(new THREE.CylinderGeometry(.95, .95, .6, 28), tyre, x, y, .95 - top); add(new THREE.CylinderGeometry(.5, .5, .64, 20), hub, x, y, .95 - top); }
  add(new THREE.BoxGeometry(.8, .6, .25), body, 8.2, 2, -.7); add(new THREE.BoxGeometry(.8, .6, .25), body, -.2, 2, -.7); return o;
}
export function buildTile(id, color) {
  const o = new THREE.Group(); o.userData = { id, color, tile: 1 };
  if (id === 'cart') { o.add(cart(color)); return o; }
  const P = PARTS[id].poly, c = [P.reduce((s, p) => s + p[0], 0) / P.length * K, P.reduce((s, p) => s + p[1], 0) / P.length * K];
  // 透明的东西按远近排着画，所以每块的中心要在片的正中
  for (const [k, g] of once('g' + id, () => faces(id).map(([k, g]) => [k, g.translate(-c[0], -c[1], 0)]))) { const m = new THREE.Mesh(g, mat(color, k)); m.position.set(c[0], c[1], 0); m.castShadow = k !== 'mag'; if (k === 'mag') m.renderOrder = 1; o.add(m); }
  return o;
}
export function tileOutline(part) {
  const P = PARTS[part.userData.id].poly.map(([x, y]) => new THREE.Vector3(x * K, y * K, 0)), g = new THREE.Group(), m = once('pink', () => new THREE.MeshBasicMaterial({ color: '#ff2e9a' })); g.renderOrder = 2;
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], d = b.clone().sub(a), t = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, d.length(), 8), m); t.position.copy(a).addScaledVector(d, .5); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); const s = new THREE.Mesh(once('dot', () => new THREE.SphereGeometry(.13, 10, 8)), m); s.position.copy(a); g.add(t, s); });
  part.add(g); return g;
}
// 放到位：把片自己的坐标转到画面里
export function poseTile(o, q) { const v = (a) => new THREE.Vector3(...a); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v(q.u), v(q.v), v(q.n))); o.position.set(q.o[0] * K, q.o[1] * K + (q.id === 'cart' ? 0 : LIFT), q.o[2] * K); }
export function tileBox(q) { const b = new THREE.Box3().setFromPoints(q.verts.map((a) => new THREE.Vector3(...a).multiplyScalar(K))); if (q.id === 'cart') b.min.y = 0; b.expandByScalar(.12); b.min.y = Math.max(0, b.min.y); return b; }
