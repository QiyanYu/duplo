// 立体画面：摆零件、一步步放、转镜头。
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { layout, PARTS } from './catalog.js';
import { buildPart, addOutline, PH } from './parts.js';
import { layoutTiles, hits, V } from './tiles.js';
import { buildTile, tileOutline, poseTile, tileBox } from './tileparts.js';

const RAD = Math.PI / 180, YAW = 35, PITCH = 27, FOV = 26;
const ease = (t) => 1 - Math.pow(1 - t, 3);

export function makeRenderer(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, ...o });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping; r.setClearColor(0, 0); return r;
}
export function makeScene() {
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight('#ffffff', '#c9d3dc', 2.1));
  const key = new THREE.DirectionalLight('#fff6e8', 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 4;
  const fill = new THREE.DirectionalLight('#e6f0ff', .6);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .17 }));
  ground.receiveShadow = true; ground.position.y = -.005; s.add(key, key.target, fill, ground);
  s.userData = { key, fill, ground }; return s;
}
function aimLights(s, box) {
  const c = box.getCenter(new THREE.Vector3()), R = box.getSize(new THREE.Vector3()).length() / 2 + 4, { key, fill } = s.userData;
  key.position.copy(c).add(new THREE.Vector3(-.3, 1.7, .62).normalize().multiplyScalar(R * 2)); key.target.position.copy(c);
  const k = key.shadow.camera; k.left = k.bottom = -R; k.right = k.top = R; k.near = .1; k.far = R * 4; k.updateProjectionMatrix();
  fill.position.copy(c).add(new THREE.Vector3(1, .4, -.2).multiplyScalar(R));
}
const dirOf = (yaw, pitch) => new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
// 从这个方向看，把整个盒子装进画面要离多远
function fitDist(box, yaw, pitch, aspect, pad = 1.05) {
  const d = dirOf(yaw, pitch), c = box.getCenter(new THREE.Vector3());
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), up = new THREE.Vector3().crossVectors(d, right);
  const tv = Math.tan(FOV * RAD / 2) / pad, th = tv * aspect; let D = 0;
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
    const z = p.dot(d); D = Math.max(D, z + Math.abs(p.dot(up)) / tv, z + Math.abs(p.dot(right)) / th);
  }
  return D;
}
const boxOf = (q) => new THREE.Box3(new THREE.Vector3(q.x, q.y * PH, q.z), new THREE.Vector3(q.x + q.w, (q.y + q.h) * PH + (q.studs.length ? .25 : 0), q.z + q.d));

export class Stage {
  constructor(canvas, { interactive = true, preserve = false } = {}) {
    this.canvas = canvas; this.r = makeRenderer(canvas, { preserveDrawingBuffer: preserve }); this.scene = makeScene();
    this.cam = new THREE.PerspectiveCamera(FOV, 1, .5, 500); this.zoom = 1; this.box = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3(1, 1, 1));
    this.root = new THREE.Group(); this.scene.add(this.root); this.items = []; this.tw = null; this.spin = false;
    if (interactive) {
      const c = this.ctl = new OrbitControls(this.cam, canvas); c.enablePan = false; c.enableDamping = true; c.minPolarAngle = 15 * RAD; c.maxPolarAngle = 88 * RAD; c.rotateSpeed = .9;
      c.addEventListener('start', () => { this.tw = null; this.spin = false; this.held = true; });
      c.addEventListener('end', () => { const { yaw, pitch, dist } = this.view(); this.pref = { yaw, pitch }; this.zoom = Math.min(2, Math.max(.35, dist / fitDist(this.box, yaw, pitch, this.cam.aspect))); this.held = false; });
      c.addEventListener('change', () => this.wake());
    }
    this.size();
  }
  size() {
    const w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.items.length) this.frame(false); this.wake();
  }
  load(model) {
    this.root.clear(); this.model = model; this.step = -1; this.zoom = 1; this.held = false; this.spin = false; this.tw = null;
    this.items = model.tiles ? layoutTiles(model).map((q) => { const o = buildTile(q.id, q.color); poseTile(o, q); o.visible = false; this.root.add(o); return { q, o, y: o.position.y, box: tileBox(q) }; }) : layout(model).map((q) => {
      const o = buildPart(q.id, q.color, q.r); o.position.set(q.x, q.y * PH, q.z); o.visible = false; this.root.add(o); return { q, o, y: q.y * PH, box: boxOf(q) };
    });
    this.full = this.items.reduce((b, i) => b.union(i.box), new THREE.Box3()); aimLights(this.scene, this.full);
    this.solid = new Map(); if (!model.tiles) for (const { q } of this.items) for (const c of q.cells) this.solid.set(c.join(), q);
    const [yaw, pitch] = this.home(); this.pref = { yaw, pitch }; this.setView(yaw, pitch);
  }
  home() { return [(this.model.yaw ?? YAW) * RAD, (this.model.pitch ?? PITCH) * RAD]; }
  view() {
    const v = this.cam.position.clone().sub(this.target()); const dist = v.length();
    return { yaw: Math.atan2(v.x, v.z), pitch: Math.asin(Math.min(1, v.y / dist)), dist };
  }
  target() { return this.ctl ? this.ctl.target : (this.tgt ||= new THREE.Vector3()); }
  place(t, yaw, pitch, dist) { this.target().copy(t); this.cam.position.copy(t).addScaledVector(dirOf(yaw, pitch), dist); this.cam.lookAt(t); }
  setView(yaw, pitch) { this.box = this.full.clone(); const c = this.box.getCenter(new THREE.Vector3()); this.place(c, yaw, pitch, fitDist(this.box, yaw, pitch, this.cam.aspect)); }
  // 画面装下已经搭好的部分，再往整个模型的大小留一点，免得镜头跳来跳去
  frame(anim, yaw, pitch) {
    const now = this.items.filter((i) => i.o.visible).reduce((b, i) => b.union(i.box), new THREE.Box3()); if (now.isEmpty()) return;
    const last = this.step >= this.model.steps.length - 1;
    if (!last) { now.min.lerp(this.full.min, .35); now.max.lerp(this.full.max, .35); }
    this.box = now; const v = this.view(); yaw ??= v.yaw; pitch ??= v.pitch;
    let dy = yaw - v.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const to = { t: now.getCenter(new THREE.Vector3()), yaw: v.yaw + dy, pitch, dist: fitDist(now, yaw, pitch, this.cam.aspect) * this.zoom };
    if (!anim) { this.place(to.t, to.yaw, to.pitch, to.dist); this.wake(); return; }
    this.tw = { from: { t: this.target().clone(), ...v }, to, t0: performance.now(), ms: 650 }; this.wake();
  }
  // 新放的几块从这个方向看得见多少（0～1）：从每个外露的面往镜头走，看有没有东西挡着
  seen(step, yaw, pitch) {
    if (this.model.tiles) return this.seenTiles(step, yaw, pitch);
    const d = dirOf(yaw, pitch), vis = [];
    for (const { q } of this.items.filter((i) => i.q.step === step)) {
      const own = new Set(q.cells.map((c) => c.join())); let ok = 0, n = 0;
      for (const [cx, cy, cz] of q.cells) for (const [ax, ay, az] of [[0, 1, 0], [Math.sign(d.x), 0, 0], [0, 0, Math.sign(d.z)]]) {
        const nb = [cx + ax, cy + ay, cz + az].join(); if (own.has(nb) || this.solid.get(nb)?.step <= step) continue; // 贴着别的砖的面本来就看不见
        const wt = Math.abs(ax * d.x + ay * d.y + az * d.z) * (ay ? 1 : PH); n += wt;
        const p = [cx + .5 + ax * .51, cy + .5 + ay * .51, cz + .5 + az * .51]; let clear = true;
        for (let s = 0; s < 40; s += .3) {
          const h = this.solid.get([Math.floor(p[0] + d.x * s), Math.floor(p[1] + d.y * s / PH), Math.floor(p[2] + d.z * s)].join());
          if (h && h !== q && h.step <= step) { clear = false; break; }
        }
        if (clear) ok += wt;
      }
      vis.push(n ? ok / n : 1);
    }
    return Math.min(...vis);
  }
  // 磁力片是透明的，隔着别的片也看得见一点；正好侧着对镜头的只剩一条线，要转一转
  seenTiles(step, yaw, pitch) {
    const d = dirOf(yaw, pitch).toArray(), on = this.items.filter((i) => i.q.step <= step).map((i) => i.q);
    return Math.min(...on.filter((q) => q.step === step).map((q) => {
      const at = q.verts.map((v) => V.add(V.mul(v, .5), q.mid, .5)), clear = at.filter((x) => !on.some((r) => r !== q && hits(r, x, d))).length / at.length;
      return Math.min(1, Math.abs(V.dot(q.n, d)) * 2.5) * (.4 + .6 * clear);
    }));
  }
  bestView(step) {
    const v = this.pref, cur = this.seen(step, v.yaw, v.pitch); if (cur >= .3) return v;
    let best = { ...v, s: cur + .15 };
    for (const p of [PITCH, 48]) for (let k = 0; k < 8; k++) {
      const yaw = (YAW + k * 45) * RAD, dy = Math.abs(Math.atan2(Math.sin(yaw - v.yaw), Math.cos(yaw - v.yaw)));
      const s = this.seen(step, yaw, p * RAD) - dy * .15 - (p > PITCH ? .05 : 0); if (s > best.s) best = { s, yaw, pitch: p * RAD };
    }
    return best;
  }
  show(step, { anim = true, outline = true } = {}) {
    const fwd = step > this.step; this.step = step; this.spin = false;
    for (const i of this.items) {
      i.o.visible = i.q.step <= step; i.o.position.y = i.y; i.drop = null;
      const fresh = i.q.step === step;
      if (fresh && outline && !i.line) i.line = i.q.p.tile ? tileOutline(i.o) : addOutline(i.o);
      if (i.line) i.line.visible = fresh && outline;
      if (fresh && anim && fwd) { i.drop = performance.now() + 350; i.o.position.y += 5; }
    }
    const b = outline ? this.bestView(step) : null; this.frame(anim, b?.yaw, b?.pitch);
  }
  finish(spin = true) {
    this.show(this.model.steps.length - 1, { anim: false, outline: false }); this.zoom = 1; this.frame(true, ...this.home()); this.spin = spin; this.spinAt = performance.now() + 900; this.wake();
  }
  wake() { if (!this.raf) this.raf = requestAnimationFrame(() => this.tick()); }
  tick() {
    this.raf = 0; const now = performance.now(); let busy = false;
    if (this.tw) {
      const { from, to, t0, ms } = this.tw, k = Math.min(1, (now - t0) / ms), e = ease(k), L = (a, b) => a + (b - a) * e;
      this.place(from.t.clone().lerp(to.t, e), L(from.yaw, to.yaw), L(from.pitch, to.pitch), L(from.dist, to.dist)); if (k === 1) this.tw = null; busy = true;
    } else if (this.spin && now > this.spinAt) { const v = this.view(); this.place(this.target().clone(), v.yaw + .006, v.pitch, v.dist); busy = true; } else if (this.spin) busy = true;
    for (const i of this.items) if (i.drop) {
      const k = Math.max(0, Math.min(1, (now - i.drop) / 520)); i.o.position.y = i.y + 5 * (1 - k * k); if (k === 1) i.drop = null; busy = true;
    }
    if (this.ctl && !this.tw && !this.spin && this.ctl.update()) busy = true;
    this.draw(); if (busy) this.wake();
  }
  draw() { this.r.render(this.scene, this.cam); }
}

// 单块零件的小图（备料页、「拿这块」用）
let icon; const icons = new Map();
export function partIcon(id, color, S = 200) {
  const key = id + '/' + color; if (icons.has(key)) return icons.get(key);
  if (!icon) { const c = document.createElement('canvas'); icon = { c, r: makeRenderer(c, { preserveDrawingBuffer: true }), s: makeScene(), g: new THREE.Group(), cam: new THREE.PerspectiveCamera(FOV, 1, .5, 200) }; icon.s.add(icon.g); icon.r.setSize(S, S, false); }
  const p = PARTS[id], { r, s, g, cam, c } = icon; g.clear(); g.add(p.tile ? buildTile(id, color) : buildPart(id, color));
  if (id === 'cart') { g.children[0].rotation.x = -Math.PI / 2; g.children[0].position.y = 2; }
  const b = new THREE.Box3().setFromObject(g); aimLights(s, b);
  const yaw = 28 * RAD, pitch = 28 * RAD, t = b.getCenter(new THREE.Vector3());
  // 小件不放大到和大件一样大，看得出大小
  const D = Math.max(fitDist(b, yaw, pitch, 1, 1.12), 11); cam.position.copy(t).addScaledVector(dirOf(yaw, pitch), D); cam.lookAt(t);
  r.render(s, cam); const url = c.toDataURL('image/png'); icons.set(key, url); return url;
}
