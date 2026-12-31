// 把零件目录里的零件画成立体的。单位：1 = 一个圆点；半块砖高 = PH。
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from './vendor/BufferGeometryUtils.js';
import { PARTS, COLORS } from './catalog.js';

export const PH = 0.6;
const hex = (c) => (COLORS[c] ? COLORS[c][0] : c);
const T = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
const G = 0.02; // 砖和砖之间的细缝
const plain = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
const merge = (gs) => mergeGeometries(gs.map(plain));

const rbox = (w, h, d, x = 0, y = 0, z = 0, r = 0.06) => T(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), x + w / 2, y + h / 2, z + d / 2);
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => T(new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz), x, y, z);
const tube = (r1, r2, h, x, y, z, n = 24) => T(new THREE.CylinderGeometry(r1, r2, h, n), x, y + h / 2, z);
const lathe = (pts, x = 0, y = 0, z = 0, n = 32) => T(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n), x, y, z);
const stud = (x, y, z) => lathe([[0.29, 0], [0.29, 0.24], [0.27, 0.26], [0.19, 0.26], [0.17, 0.24], [0.17, 0.02], [0, 0.02]], x, y, z, 18);
const studsAt = (cells, y) => cells.map(([i, j]) => stud(i + 0.5, y, j + 0.5));
const extrude = (pts, d, z = 0, bevel = 0.04) => {
  const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  return T(new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 24 }), 0, 0, z + bevel);
};

// 图案：画在 canvas 上，贴在前后两面
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const font = (px, w = 900) => `${w} ${px}px "PingFang SC","Hiragino Sans GB","Heiti SC",sans-serif`;
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const PICS = {
  fu: (g, w, h) => { g.fillStyle = '#cf2230'; g.fillRect(w * .27, h * .1, w * .46, h * .8); g.strokeStyle = '#f3c34a'; g.lineWidth = 6; g.strokeRect(w * .31, h * .13, w * .38, h * .74); g.fillStyle = '#f7cf57'; g.font = font(w * .3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('新', w / 2, h * .33); g.fillText('年', w / 2, h * .66); },
  abacus: (g, w, h) => { g.strokeStyle = '#a5282c'; g.lineWidth = 16; g.strokeRect(w * .15, h * .14, w * .7, h * .72); g.lineWidth = 8; g.beginPath(); g.moveTo(w * .15, h * .36); g.lineTo(w * .85, h * .36); g.stroke(); const cs = ['#e0453a', '#f2b32c', '#3aa655', '#3d8fd8', '#e0453a']; for (let i = 0; i < 5; i++) { const x = w * (.24 + i * .13); g.strokeStyle = '#555'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, h * .14); g.lineTo(x, h * .86); g.stroke(); dot(g, x, h * .28, w * .05, cs[i]); for (let k = 0; k < 3; k++) dot(g, x, h * (.52 + k * .11), w * .05, cs[i]); } },
  gift: (g, w, h) => { g.fillStyle = '#e88ac4'; [[.2, .2], [.8, .25], [.22, .8], [.78, .85], [.5, .12], [.15, .5]].forEach(([x, y]) => { g.font = font(w * .16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', w * x, h * y); }); g.strokeStyle = '#9c2b8e'; g.lineWidth = w * .1; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); g.fillStyle = '#b53aa6'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * .17, h * .42, w * .18, h * .09, s * -.5, 0, 7); g.fill(); } dot(g, w / 2, h * .47, w * .08, '#8a227c'); },
  juice: (g, w, h) => { g.fillStyle = '#fff6df'; g.beginPath(); g.roundRect(w * .16, h * .12, w * .68, h * .76, 30); g.fill(); g.fillStyle = '#f07a3c'; g.beginPath(); g.moveTo(w * .33, h * .38); g.lineTo(w * .67, h * .38); g.lineTo(w * .62, h * .78); g.lineTo(w * .38, h * .78); g.fill(); g.strokeStyle = '#2f9e44'; g.lineWidth = 12; g.beginPath(); g.moveTo(w * .5, h * .6); g.lineTo(w * .62, h * .2); g.stroke(); dot(g, w * .3, h * .76, w * .1, '#f79a2b'); },
  sign: (g, w, h) => { g.fillStyle = '#c9242b'; g.fillRect(w * .2, h * .14, w * .6, h * .72); g.fillStyle = '#f7cf57'; g.font = font(h * .42); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福星高照', w / 2, h * .52); for (const x of [.1, .9]) { for (let a = 0; a < 6; a++) dot(g, w * x + Math.cos(a) * h * .13, h / 2 + Math.sin(a) * h * .13, h * .09, '#c9242b'); dot(g, w * x, h / 2, h * .07, '#f7cf57'); } },
  flags: (g, w, h) => { const cs = ['#f8cb1c', '#c9242b', '#3db4c8', '#f8cb1c', '#c9242b', '#3db4c8', '#f8cb1c']; g.strokeStyle = '#333'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .04, h * .7); g.quadraticCurveTo(w / 2, h * .98, w * .96, h * .7); g.stroke(); cs.forEach((c, i) => { const x = w * (.1 + i * .125), y = h * (.76 + .1 * Math.sin((i + .5) / 7 * Math.PI)); g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .1, y); g.lineTo(x + w * .05, y - h * .5); g.fill(); }); },
};
const DIGIT = ['#a31f3a', '#f3a7c9', '#fbe04a', '#fff2a8', '#e98b1a', '#3f9142', '#fff27a', '#ffffff', '#2f9ec4', '#6a45b0'];
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
function decal(tex, w, h, x, y, d) { // 贴在 z=0 和 z=d 两面，中心 x、底 y
  const f = new THREE.PlaneGeometry(w, h).translate(x, y + h / 2, d + 0.004);
  const b = new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(x, y + h / 2, -0.004);
  return { g: merge([f, b]), tex };
}

/* ---- 动物和人：简化的样子，都朝 +x ---- */
const eye = (x, y, z, r = .09) => [{ g: merge([ball(r, x, y, z), ball(r, x, y, 2 - z)]), c: '#1c1c1f' }];
function beast({ c, len = 3.4, leg = 1.1, bodyR = .62, head = [3.3, 2.7], hr = .5, snout = .35, ear = 'round', c2, neck = true }) {
  const x0 = .55, x1 = len - .35, y = leg + bodyR * .8, main = [];
  main.push(T(new THREE.CapsuleGeometry(bodyR, x1 - x0 - .3, 8, 18).rotateZ(Math.PI / 2), (x0 + x1) / 2, y, 1));
  for (const x of [x0 + .1, x1 - .1]) for (const z of [.62, 1.38]) main.push(tube(.24, .3, leg + .1, x, 0, z, 14));
  if (neck) { const [hx, hy] = head, a = new THREE.Vector3(x1 - .15, y + .1, 1), b = new THREE.Vector3(hx, hy, 1), L = a.distanceTo(b); const g = new THREE.CylinderGeometry(.3, .45, L, 16); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); main.push(T(g, (a.x + b.x) / 2, (a.y + b.y) / 2, 1)); }
  main.push(ball(hr, head[0], head[1], 1), ball(hr * .62, head[0] + snout, head[1] - .14, 1, 1.15, .85, .95));
  for (const z of [1 - hr * .65, 1 + hr * .65]) main.push(ear === 'round' ? ball(.17, head[0] - .1, head[1] + hr * .85, z) : ear === 'flop' ? ball(.2, head[0] - .1, head[1] + .05, z < 1 ? z - .2 : z + .2, .7, 1.5, .5) : T(new THREE.ConeGeometry(.17, .42, 12), head[0] - .1, head[1] + hr + .08, z));
  const out = [{ g: merge(main), c }];
  out.push(...eye(head[0] + hr * .72, head[1] + .14, 1 - hr * .55));
  out.push({ g: ball(.11, head[0] + snout + hr * .66, head[1] - .08, 1), c: c2 || '#2a2024' });
  return out;
}
const tail = (c, x, y, a = .7, L = .9, r = .12) => ({ g: T(new THREE.CapsuleGeometry(r, L, 6, 10).rotateZ(a), x, y, 1), c });
const spots = (c, list, r = .16) => ({ g: merge(list.map(([x, y, z]) => ball(r, x, y, z))), c });
function sitter({ c, belly, ear, earC, extra = [] }) { // 坐着的小动物，2×2
  return [
    { g: merge([ball(.68, .85, .72, 1, 1, 1.05, 1), ball(.55, 1.05, 1.75, 1), ball(.25, 1.35, .2, .55, 1.4, .8, 1), ball(.25, 1.35, .2, 1.45, 1.4, .8, 1)]), c },
    { g: merge([.62, 1.38].map((z) => (ear === 'cone' ? T(new THREE.ConeGeometry(.2, .5, 12), .95, 2.3, z) : ball(.2, .95, 2.2, z)))), c: earC || c },
    { g: merge([ball(.45, 1.2, .72, 1, 1, 1.05, .9), ball(.26, 1.5, 1.62, 1)]), c: belly },
    ...eye(1.5, 1.86, .76, .08), { g: ball(.08, 1.76, 1.68, 1), c: '#1c1c1f' }, ...extra,
  ];
}
function person({ s = 1, top, leg, hair, hat, skin = '#e0a878' }) { // 站着的小人，2×2，朝 +x
  const f = (g) => T(g.scale(s, s, s), 1, 0, 1), o = [];
  o.push({ g: merge([f(rbox(.62, 1.35, .56, -.31, 0, -.6, .12)), f(rbox(.62, 1.35, .56, -.31, 0, .04, .12))]), c: leg });
  o.push({ g: merge([f(rbox(.7, 1.15, 1.24, -.35, 1.3, -.62, .16)), f(T(new THREE.CapsuleGeometry(.17, .7, 6, 10).rotateX(.25), .08, 1.95, .76)), f(T(new THREE.CapsuleGeometry(.17, .7, 6, 10).rotateX(-.25), .08, 1.95, -.76))]), c: top });
  o.push({ g: merge([f(ball(.5, 0, 2.85, 0, 1, 1.02, 1)), f(ball(.17, .1, 1.42, .9)), f(ball(.17, .1, 1.42, -.9))]), c: skin });
  o.push({ g: merge([f(ball(.56, -.1, 3.0, 0, 1, 1, 1.04))]), c: hat || hair });
  if (hat) o.push({ g: f(tube(.62, .62, .08, .12, 2.98, 0)), c: hat });
  o.push({ g: merge([f(ball(.065, .47, 2.88, .18)), f(ball(.065, .47, 2.88, -.18))]), c: '#1c1c1f' });
  o.push({ g: f(T(new THREE.TorusGeometry(.13, .03, 6, 12, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), .47, 2.7, 0)), c: '#7a3026' });
  return o;
}
const wheels = (list, r, w, rim) => { const a = [], b = []; for (const [x, z] of list) { a.push(T(new THREE.CylinderGeometry(r, r, w, 28).rotateX(Math.PI / 2), x, r, z)); b.push(T(new THREE.CylinderGeometry(r * .45, r * .45, w + .06, 20).rotateX(Math.PI / 2), x, r, z)); } return rim === undefined ? [{ g: merge(a) }] : [{ g: merge(a), c: '#26272b' }, { g: merge(b), c: rim }]; };
// 车底轮子的颜色
const WHEEL = { yellow: '#f5f5f1', lime: '#f8cb1c', sky: '#aee6d6', red: '#f47a20', blue: '#f8cb1c', green: '#f8cb1c' };
const LEAF = { red: '#dfc48d', white: '#dfc48d', gray: '#6b3a26', yellow: '#a8c91d', black: '#f5f5f1' };
const petal = (R, r, n, h) => { const s = new THREE.Shape(); for (let k = 0; k <= n * 12; k++) { const a = k / (n * 12) * Math.PI * 2, q = r + (R - r) * Math.pow(Math.abs(Math.cos(a * n / 2)), .8); k ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }).rotateX(-Math.PI / 2); };

const BUILD = {
  box: (p) => [{ g: merge([rbox(p.w - 2 * G, p.h * PH - G, p.d - 2 * G, G, 0, G), ...studsAt(p.studs, p.h * PH - G)]) }],
  p612: (p) => BUILD.box(p), slab: (p) => BUILD.box(p),
  arch: (p) => {
    const w = p.w, h = p.h * PH - G, a = w === 4 ? .75 : 2, rx = w / 2 - a, ry = w === 4 ? 1.35 : 1.45;
    const s = new THREE.Shape(); s.moveTo(G, 0); s.lineTo(a, 0); s.absellipse(w / 2, 0, rx, ry, Math.PI, 0, true); s.lineTo(w - G, 0); s.lineTo(w - G, h); s.lineTo(G, h); s.closePath();
    return [{ g: merge([extrude(s, 2 - 2 * G, G), ...studsAt(p.studs, h)]) }];
  },
  cyl: (p) => { const h = p.h * PH - G; return [{ g: merge([lathe([[0, 0], [.95, 0], [.97, .05], [.97, h - .06], [.92, h], [0, h]], 1, 0, 1), ...studsAt([[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [i * .8 + .1, j * .8 + .1]), h)]) }]; },
  cone: (p) => { const h = p.h * PH; return [{ g: lathe([[0, 0], [1.16, 0], [1.18, .1], [1.16, .34], [1.0, .4], [.8, .9], [.55, 1.6], [.36, 2.3], [.28, h - .3], [.28, h], [.15, h], [0, h - .05]], 1, 0, 1, 36) }]; },
  dome: () => { const s = new THREE.Shape(); s.moveTo(G, 0); s.lineTo(4 - G, 0); s.lineTo(4 - G, .16); s.absellipse(2, .16, 2 - G, 1.95, 0, Math.PI, false); s.lineTo(G, 0); return [{ g: extrude(s, 2 - 2 * G, G, .05) }]; },
  tea: () => { const o = BUILD.dome(); const t = memo('tea', () => canvas(512, 256, (g, w, h) => { g.beginPath(); g.ellipse(w / 2, h, w * .48, h * .94, 0, Math.PI, 0); g.clip(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#f9a51b' : '#c9242b'; g.fillRect(i * w / 9, 0, w / 9, h); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h * .74, w * .3, h * .07, 0, 0, 7); g.fill(); g.fillStyle = '#e88ac4'; g.beginPath(); g.arc(w * .38, h * .5, h * .2, 0, Math.PI); g.fill(); g.fillStyle = '#7a4030'; g.fillRect(w * .54, h * .55, w * .12, h * .16); dot(g, w * .6, h * .5, h * .13, '#e88ac4'); dot(g, w * .6, h * .35, h * .05, '#c9242b'); })); o.push(decal(t, 3.9, 1.95, 2, .1, 2)); return o; },
  frame: (p, c) => {
    const h = p.h * PH - G, tall = p.h === 10, leaf = LEAF[c] || '#f5f5f1', solid = c === 'gray' || c === 'yellow';
    const body = [rbox(.3, h, 2 - 2 * G, G, 0, G), rbox(.3, h, 2 - 2 * G, 3.7 - G, 0, G), rbox(4 - 2 * G, .3, 2 - 2 * G, G, h - .3, G), rbox(4 - 2 * G, .22, 2 - 2 * G, G, 0, G), ...studsAt(p.studs, h)];
    const L = [], y0 = .26, y1 = h - .34, x0 = .34, x1 = 3.66, z = 1.78, t = .14;
    if (solid) { L.push(rbox(x1 - x0, y1 - y0, t, x0, y0, z)); L.push(rbox(.9, .16, .22, 2.3, y0 + .6, z + .05)); for (const y of [y0 + .35, y1 - .5]) L.push(rbox(1.5, .12, .08, x0 + .1, y, z + .1)); }
    else {
      const b = .34; L.push(rbox(b, y1 - y0, t, x0, y0, z), rbox(b, y1 - y0, t, x1 - b, y0, z), rbox(x1 - x0, b, t, x0, y0, z), rbox(x1 - x0, b, t, x0, y1 - b, z), rbox(.24, y1 - y0, t, 1.88, y0, z));
      if (!tall) L.push(rbox(x1 - x0, .24, t, x0, (y0 + y1) / 2 - .12, z));
    }
    return [{ g: merge(body) }, { g: merge(L), c: leaf }];
  },
  digit: (p) => { const o = BUILD.box(p), t = memo('d' + p.digit, () => canvas(256, 160, (g, w, h) => { g.font = `900 150px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.35)'; g.strokeText(p.digit, w / 2, h / 2 + 6); g.fillStyle = DIGIT[p.digit]; g.fillText(p.digit, w / 2, h / 2 + 6); })); o.push(decal(t, 1.76, 1.1, 1, .04, 2)); return o; },
  pic: (p) => { const o = BUILD.box(p), W = p.w, H = p.h * PH; const t = memo(p.pic, () => canvas(p.w * 128, Math.round(H * 128), PICS[p.pic])); o[0].c = p.pic === 'juice' ? hex('yellow') : hex('white'); o.push(decal(t, W - .16, H - .16, W / 2, .06, p.d)); return o; },
  flower: () => [{ g: merge([tube(.27, .3, .3, .5, 0, .5), T(petal(.92, .34, 5, .1), .5, .28, .5), stud(.5, .4, .5)]) }],
  palm: () => { const gs = [rbox(1.9, .4, 1.9, .05, .1, .05, .3), ...studsAt([[0, 0], [1, 0], [0, 1], [1, 1]], .48)]; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3; const g = new THREE.SphereGeometry(1, 18, 10).scale(1.3, .1, .72); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) - .13 * Math.pow(pos.getX(i) + 1.3, 2) * .8); g.computeVertexNormals(); g.translate(1.75, .42, 0).rotateY(a).translate(1, 0, 1); gs.push(g); } return [{ g: merge(gs) }]; },
  bush: () => { const gs = [ball(.8, 1, .45, 1, 1.15, .75, 1.05)]; for (let k = 0; k < 26; k++) { const a = k * 2.4, u = 1 - k / 26 * .95, r = Math.sqrt(1 - u * u); gs.push(T(new THREE.IcosahedronGeometry(.27, 0), 1 + Math.cos(a) * r * .95, .4 + u * .62, 1 + Math.sin(a) * r * .88)); } return [{ g: merge(gs) }]; },
  fence: () => { const gs = []; for (const x of [.5, 5.5]) gs.push(tube(.22, .27, 2.1, x, 0, .5), tube(.29, .29, .16, x, 1.95, .5)); for (const x of [2.2, 3.8]) gs.push(tube(.13, .13, 1.25, x, .55, .5)); for (const y of [.75, 1.5]) gs.push(rbox(5, .2, .16, .5, y, .42)); return [{ g: merge(gs) }]; },
  w26: (p, c) => { const W = WHEEL[c] || '#f8cb1c', w = wheels([[1, -.42], [5, -.42], [1, 2.42], [5, 2.42]], .72, .72); w[0].c = W; return [{ g: merge([rbox(6 - 2 * G, .72, 2 - 2 * G, G, .46, G), ...studsAt(p.studs, 1.18), T(new THREE.CylinderGeometry(.14, .14, 3.2, 12).rotateX(Math.PI / 2), 1, .72, 1), T(new THREE.CylinderGeometry(.14, .14, 3.2, 12).rotateX(Math.PI / 2), 5, .72, 1), rbox(.5, .22, .4, 5.95, .6, .8), rbox(.5, .22, .4, -.45, .6, .8)]) }, w[0]]; },
  loco: () => { const w = wheels([[1, -.42], [5, -.42], [1, 2.42], [5, 2.42]], .72, .72); w[0].c = '#f5f5f1'; const sky = hex('sky'); return [{ g: merge([rbox(6, .72, 2, 0, .46, 0), rbox(2.4, .5, 2, .1, 1.18, 0)]), c: hex('yellow') }, w[0], { g: merge([rbox(.3, 1.6, 1.9, 2.3, 1.18, .05), T(new THREE.CylinderGeometry(.85, .85, 2.9, 28).rotateZ(Math.PI / 2), 4.0, 2.0, 1), tube(.3, .34, 1.0, 4.4, 2.7, 1), tube(.46, .3, .4, 4.4, 3.6, 1), extrude([[5.4, .3], [6.5, .1], [5.5, 1.2]], 1.9, .05)]), c: sky }, { g: T(new THREE.CylinderGeometry(.6, .6, .06, 28).rotateZ(Math.PI / 2), 5.47, 2.0, 1), c: '#f5f5f1' }, { g: T(new THREE.CylinderGeometry(.3, .3, .1, 20).rotateZ(Math.PI / 2), 5.48, 2.0, 1), c: sky }]; },
  loader: () => { const y = hex('yellow'); return [...wheels([[1.1, .35], [4.3, .35], [1.1, 3.65], [4.3, 3.65]], .8, .6, y), { g: merge([rbox(5.4, 1.1, 2.6, .2, .7, .7), rbox(1.6, .8, 2.4, .3, 1.7, .8), rbox(.24, 1.7, .24, 1.8, 1.7, .8), rbox(.24, 1.7, .24, 1.8, 1.7, 2.96), rbox(.24, 1.7, .24, 3.7, 1.7, .8), rbox(.24, 1.7, .24, 3.7, 1.7, 2.96), rbox(2.5, .26, 2.7, 1.6, 3.3, .65)]), c: y }, { g: merge([rbox(1.6, .3, .3, 5.0, .8, .9), rbox(1.6, .3, .3, 5.0, .8, 2.8), extrude([[6.2, .2], [7.9, .1], [7.9, .25], [6.6, .5], [6.5, 1.9], [6.2, 1.9]], 3.8, .1)]), c: '#2a2b2f' }]; },
  digger: () => { const y = hex('yellow'), s = hex('sky'); const arm = (x1, y1, x2, y2, c) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); return { g: T(rbox(L + .4, .44, .5, -(L + .4) / 2, -.22, -.25, .15).rotateZ(Math.atan2(dy, dx)), (x1 + x2) / 2, (y1 + y2) / 2, 2), c }; }; return [{ g: merge([rbox(4.6, 1.0, .9, .1, 0, .1, .45), rbox(4.6, 1.0, .9, .1, 0, 3, .45)]), c: '#2a2b2f' }, { g: merge([rbox(4.2, .5, 2.4, .3, .8, .8), rbox(4, .9, 2.8, .2, 1.25, .6)]), c: y }, { g: merge([rbox(.24, 1.8, .24, 1.4, 2.1, .7), rbox(.24, 1.8, .24, 1.4, 2.1, 3.06), rbox(.24, 1.8, .24, 3.8, 2.1, .7), rbox(.24, 1.8, .24, 3.8, 2.1, 3.06), rbox(2.9, .28, 2.8, 1.25, 3.85, .6)]), c: '#2a2b2f' }, arm(4.1, 1.9, 5.8, 3.9, s), arm(5.8, 3.9, 7.1, 2.4, s), { g: extrude([[6.6, 2.4], [7.7, 2.3], [7.8, 1.2], [7.1, .7], [6.3, 1.0], [6.9, 1.5]], 1.5, 1.25), c: hex('orange') }]; },
  horse: () => [...beast({ c: '#2b2a30', len: 3.5, leg: 1.4, head: [3.35, 3.15], hr: .42, snout: .42, ear: 'cone' }), tail('#17171a', .3, 1.7, -.4, 1), { g: merge([ball(.2, 2.8, 3.2, 1, 1, 1.4, .8), ball(.2, 2.55, 2.8, 1, 1, 1.4, .8)]), c: '#17171a' }, { g: rbox(1.0, .12, 1.36, 1.35, 2.42, .32, .05), c: hex('gold') }],
  cow: () => [...beast({ c: '#9a4a26', len: 3.5, leg: 1.0, bodyR: .7, head: [3.3, 2.2], hr: .46, snout: .4, ear: 'flop' }), tail('#6b3018', .25, 1.4, -.2, .8, .08), { g: merge([.72, 1.28].map((z) => T(new THREE.ConeGeometry(.1, .34, 10), 3.2, 2.75, z))), c: hex('tan') }],
  dog: () => [...beast({ c: '#f5f5f1', len: 2.0, leg: .5, bodyR: .42, head: [1.55, 1.65], hr: .46, snout: .3, ear: 'flop' }), spots('#26272b', [[.7, 1.12, 1.3], [1.0, .85, .66], [.5, .8, .68], [1.05, .95, 1.36], [1.4, 2.0, 1.25]], .13), tail('#26272b', .15, 1.2, .6, .4, .08)],
  panda: () => sitter({ c: '#f5f5f1', belly: '#ffffff', earC: '#26272b', extra: [{ g: merge([ball(.24, 1.35, .2, .5, 1.5, .9, 1.1), ball(.24, 1.35, .2, 1.5, 1.5, .9, 1.1), ball(.22, 1.2, .95, .42, 1.3, 1, .9), ball(.22, 1.2, .95, 1.58, 1.3, 1, .9), ball(.15, 1.42, 1.85, .76), ball(.15, 1.42, 1.85, 1.24)]), c: '#26272b' }] }),
  fox: () => sitter({ c: '#ef7b1f', belly: '#fff3e0', ear: 'cone', extra: [tail('#ef7b1f', .2, .7, .9, .7, .2)] }),
  chick: () => [{ g: merge([ball(.62, .95, .62, 1, 1.1, 1, 1), ball(.44, 1.25, 1.4, 1), ball(.3, .8, .8, .35, 1.3, .6, .7), ball(.3, .8, .8, 1.65, 1.3, .6, .7)]), c: hex('yellow') }, { g: T(new THREE.ConeGeometry(.15, .36, 12).rotateZ(-Math.PI / 2), 1.78, 1.36, 1), c: hex('orange') }, ...eye(1.6, 1.52, .78, .075)],
  deer: () => [...beast({ c: '#9a4a26', len: 2.1, leg: 1.1, bodyR: .4, head: [1.7, 2.45], hr: .36, snout: .3, ear: 'cone' }), spots('#f5f5f1', [[.7, 1.75, .8], [1.0, 1.78, 1.2], [.75, 1.6, 1.36], [1.1, 1.55, .64], [.55, 1.65, 1.2]], .07)],
  trex: () => [...beast({ c: '#bcd83a', len: 3.2, leg: .7, bodyR: .75, head: [3.1, 1.75], hr: .52, snout: .35, ear: 'none', neck: false }), { g: T(new THREE.CylinderGeometry(.95, .95, .16, 24).rotateZ(Math.PI / 2 - .35), 2.7, 2.15, 1), c: '#8fb320' }, { g: merge([T(new THREE.ConeGeometry(.12, .55, 12).rotateZ(-.7), 3.3, 2.4, .68), T(new THREE.ConeGeometry(.12, .55, 12).rotateZ(-.7), 3.3, 2.4, 1.32), T(new THREE.ConeGeometry(.12, .4, 12).rotateZ(-.7), 3.75, 1.95, 1)]), c: '#8a9098' }, spots('#8a9a6a', [[.9, 1.85, .7], [1.4, 2.0, 1.1], [1.9, 1.85, 1.35], [1.0, 1.7, 1.45]], .18), tail('#bcd83a', .25, .95, 1.2, .8, .26)],
  man: () => person({ top: '#7a4a35', leg: hex('tan'), hair: '#aeb4ba' }),
  kid: () => person({ s: .8, top: hex('cream'), leg: hex('coral'), hair: '#1f1c1e' }),
  worker: () => person({ top: hex('orange'), leg: '#2a2b2f', hat: '#f5f5f1' }),
  buns: () => [{ g: merge([lathe([[0, 0], [.92, 0], [.98, .08], [.98, .8], [.86, .8], [.86, .45], [0, .45]], 1, 0, 1)]), c: '#c99a5b' }, { g: merge([[.7, .72], [1.35, .8], [.98, 1.38]].map(([x, z]) => merge([ball(.34, x, .68, z, 1, .8, 1), ball(.09, x, .96, z)]))), c: '#fffaf0' }],
  candle: () => [{ g: tube(.25, .29, 2.0, .5, 0, .5), c: '#f5f5f1' }, { g: lathe([[0, 0], [.3, .25], [.3, .5], [.16, .85], [0, 1.1]], .5, 1.98, .5), c: '#f8cb1c' }],
  stone: () => [{ g: T(new THREE.IcosahedronGeometry(1, 0).scale(.95, .85, .95), 1, .75, 1), c: '#8f989f' }],
  roadsign: () => { const tri = (s) => new THREE.Shape([[-1.0, -.6], [1.0, -.6], [0, 1.1]].map(([x, y]) => new THREE.Vector2(x * s, y * s))); return [{ g: merge([T(new THREE.ExtrudeGeometry(tri(1), { depth: .2, bevelEnabled: false }), 1, 1.2, .4), rbox(1.2, .3, .9, .4, 0, .05), tube(.12, .12, .5, 1, .2, .5)]), c: hex('red') }, { g: T(new THREE.ExtrudeGeometry(tri(.72), { depth: .26, bevelEnabled: false }), 1, 1.2, .37), c: '#f5f5f1' }, { g: merge([rbox(.18, .5, .3, .92, 1.15, .35, .03), rbox(.6, .16, .3, .7, 1.0, .35, .03), ball(.12, 1, 1.75, .5)]), c: '#1c1c1f' }]; },
};
const kindOf = (p) => p.digit !== undefined ? 'digit' : p.pic ? 'pic' : p.id === 'a24' || p.id === 'a28' ? 'arch' : p.id === 'door' || p.id === 'win' ? 'frame' : BUILD[p.id] ? p.id : 'box';

const mats = new Map();
const mat = (c) => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .38, metalness: 0 })); return mats.get(c); };
const texMat = (t) => memo(t.uuid, () => new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -1 }));
const geos = new Map();

// 一块零件：原点在它占的格子的左、下、后角；转向在里面处理好
export function buildPart(id, color, r = 0) {
  const p = PARTS[id], key = id + '/' + color;
  if (!geos.has(key)) geos.set(key, BUILD[kindOf(p)](p, color));
  const inner = new THREE.Group();
  for (const { g, c, tex } of geos.get(key)) {
    const mesh = new THREE.Mesh(g, tex ? texMat(tex) : mat(hex(c || color)));
    mesh.castShadow = !tex; mesh.receiveShadow = true; inner.add(mesh);
  }
  inner.rotation.y = -Math.PI / 2 * r;
  // 转了以后挪回第一格
  if (r === 1) inner.position.x = p.d; if (r === 2) inner.position.set(p.w, 0, p.d); if (r === 3) inner.position.z = p.w;
  const o = new THREE.Group(); o.add(inner); o.userData = { id, color }; return o;
}

// 新的一块外面描一圈亮边：把外壳沿法线撑大一点，只画背面
const outGeo = new Map();
export const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { t: { value: .09 }, c: { value: new THREE.Color('#ff2e9a') } },
  vertexShader: 'uniform float t; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * t, 1.0); }',
  fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
});
export function addOutline(part) {
  const { id, color } = part.userData, key = id + '/' + color;
  if (!outGeo.has(key)) {
    const gs = geos.get(key).filter((q) => !q.tex).map((q) => { const g = plain(q.g).clone(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g; });
    const g = mergeVertices(mergeGeometries(gs), 1e-3); g.computeVertexNormals(); outGeo.set(key, g);
  }
  const m = new THREE.Mesh(outGeo.get(key), outlineMat); m.userData.outline = true; part.children[0].add(m); return m;
}
