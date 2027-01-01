// Shared helpers: maths, tweens, geometry kit, materials and canvas utilities.
import * as THREE from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from '../vendor/BufferGeometryUtils.js';
export { THREE };

// older tablets (iPadOS 15) lack these two; without them the game would never finish loading
for (const P of [globalThis.CanvasRenderingContext2D, globalThis.Path2D]) if (P && !P.prototype.roundRect) P.prototype.roundRect = function (x, y, w, h, r = 0) { if (Array.isArray(r)) r = r[0] || 0; if (typeof r === 'object') r = r.x || 0; if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
if (!Array.prototype.findLastIndex) Object.defineProperty(Array.prototype, 'findLastIndex', { value(f, me) { for (let i = this.length - 1; i >= 0; i--) if (f.call(me, this[i], i, this)) return i; return -1; }, writable: true, configurable: true });
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { i = Math.trunc(i) || 0; return this[i < 0 ? i + this.length : i]; }, writable: true, configurable: true });
if (!String.prototype.at) Object.defineProperty(String.prototype, 'at', { value(i) { i = Math.trunc(i) || 0; return this[i < 0 ? i + this.length : i]; }, writable: true, configurable: true });
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const wait = s => tween(s, () => {});
export const $ = s => document.querySelector(s);

// ---------- tweens ----------
export const ease = {
  linear: t => t, out: t => 1 - (1 - t) ** 3, inOut: t => t * t * (3 - 2 * t),
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  elastic: t => t === 0 || t === 1 ? t : 2 ** (-9 * t) * Math.sin((t * 8 - .75) * TAU / 3) + 1,
};
const tweens = new Set();
export function tween(dur, fn, e = ease.out) {
  return new Promise(res => tweens.add({ t: 0, dur: Math.max(dur, .001), fn, e, res }));
}
export function runTweens(dt) {
  for (const w of [...tweens]) {
    w.t = Math.min(w.t + dt, w.dur);
    try { w.fn(w.e(w.t / w.dur)); } catch (e) { console.error(e); w.t = w.dur; }
    if (w.t >= w.dur) { tweens.delete(w); w.res(); }
  }
}
export function bounce(obj, amt = .22, base = obj.userData.baseScale || 1) {
  obj.userData.baseScale = base;
  return tween(.6, t => { const k = Math.sin(t * Math.PI * 3) * (1 - t) * amt; obj.scale.set(base * (1 - k * .6), base * (1 + k), base * (1 - k * .6)); }, ease.linear);
}
export function popIn(obj, base = 1, dur = .7) {
  obj.userData.baseScale = base;
  return tween(dur, t => obj.scale.setScalar(Math.max(.001, base * t)), ease.elastic);
}

// ---------- canvas helpers ----------
export function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function texture(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  return t;
}
export function shade(hex, amt) { // amt -1..1, keeps pastel hue
  const c = new THREE.Color(hex), h = {}; c.getHSL(h, THREE.SRGBColorSpace);
  c.setHSL(h.h, clamp(h.s * (amt < 0 ? 1.05 : 1)), clamp(h.l + amt), THREE.SRGBColorSpace);
  return '#' + c.getHexString();
}
// 2D symbol paths, centred on 0,0 with radius ~1
export const SYM = {
  heart(g) { g.moveTo(0, .9); g.bezierCurveTo(-1.5, -.1, -.95, -1.1, -.35, -.95); g.bezierCurveTo(-.15, -.9, 0, -.7, 0, -.5); g.bezierCurveTo(0, -.7, .15, -.9, .35, -.95); g.bezierCurveTo(.95, -1.1, 1.5, -.1, 0, .9); },
  star(g) { for (let i = 0; i < 10; i++) { const r = i % 2 ? .48 : 1, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); },
  dot(g) { g.arc(0, 0, .8, 0, TAU); },
  flower(g) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.moveTo(Math.cos(a) * .55 + .42, Math.sin(a) * .55); g.arc(Math.cos(a) * .55, Math.sin(a) * .55, .42, 0, TAU); } },
  moon(g) { g.arc(0, 0, .95, .5, TAU - 1.2); g.quadraticCurveTo(-.25, -.1, .83, .46); g.closePath(); },
  cloud(g) { g.arc(-.5, .15, .4, 0, TAU); g.moveTo(.45, -.15); g.arc(0, -.15, .5, 0, TAU); g.moveTo(.95, .15); g.arc(.52, .15, .4, 0, TAU); g.rect(-.5, .1, 1, .45); },
  spark(g) { g.moveTo(0, -1); g.quadraticCurveTo(.12, -.12, 1, 0); g.quadraticCurveTo(.12, .12, 0, 1); g.quadraticCurveTo(-.12, .12, -1, 0); g.quadraticCurveTo(-.12, -.12, 0, -1); },
  bow(g) { g.moveTo(0, 0); g.bezierCurveTo(-.5, -.9, -1.2, -.7, -1, 0); g.bezierCurveTo(-1.2, .7, -.5, .9, 0, 0); g.bezierCurveTo(.5, -.9, 1.2, -.7, 1, 0); g.bezierCurveTo(1.2, .7, .5, .9, 0, 0); },
};
export function sym(g, name, x, y, r, fill, rot = 0, stroke, lw = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(r, r); g.beginPath(); SYM[name](g);
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / r; g.lineJoin = 'round'; g.stroke(); }
  if (fill) { g.fillStyle = fill; g.fill(); } g.restore();
}

// ---------- materials ----------
const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
export const MAT = {
  matte: std({ roughness: .78 }),
  gloss: std({ roughness: .22 }),
  leaf: std({ roughness: .85 }),
  pine: std({ roughness: .85 }),
  glow: std({ roughness: .18, emissive: 0xffc861, emissiveIntensity: 0 }),
  gold: std({ roughness: .25, metalness: .55 }),
  hair: std({ roughness: .42 }),
  curl: std({ roughness: .5 }), // round curls catch their own light, no shine band
};

// ---------- geometry primitives ----------
const cache = new Map();
const memo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const rbox = (w, h, d, r = .12, s = Math.max(w, h, d) > 1.8 && r > .12 ? 4 : 2) => memo(`b${w},${h},${d},${r},${s}`, () => mergeVertices(new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), 1e-4));
export const ball = (r = 1, s = 24) => memo(`s${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.ceil(s * .7)));
export const cap = (r, l, s = 14) => memo(`c${r},${l},${s}`, () => new THREE.CapsuleGeometry(r, l, 6, s));
export const torus = (R, r, a = TAU, s = 28) => memo(`t${R},${r},${a},${s}`, () => new THREE.TorusGeometry(R, r, 10, s, a));
export const lathe = (pts, s = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s);
// cylinder / cone with soft edges
export const cyl = (rt, rb, h, bev = .05, s = 24) => memo(`y${rt},${rb},${h},${bev},${s}`, () => {
  const p = [[0.0001, 0]], n = h < .15 ? 2 : 4, b = Math.min(bev, h / 2.1), bb = Math.min(b, rb), bt = Math.min(b, rt);
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([rb - bb + Math.sin(a) * bb, bb - Math.cos(a) * bb]); }
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([Math.max(0.0001, rt - bt + Math.cos(a) * bt), h - bt + Math.sin(a) * bt]); }
  p.push([0.0001, h]); return lathe(p, s);
});
export function extrude(shape, d, bevel = .06, seg = 12) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: seg });
  g.translate(0, 0, -d / 2); return g;
}
class P3 extends THREE.Shape { arc(x, y, r, a, b) { this.absarc(x, y, r, a, b, false); } rect() {} }
const bowGeo = (r, d) => { // two soft loops, a knot and two tails
  const parts = [], put = (g, x, y, z, s, rz = 0) => { g = g.clone(); g.scale(...s); g.rotateZ(rz); g.translate(x, y, z); parts.push(g); };
  for (const s of [-1, 1]) { put(ball(1, 16), s * .55, .08, 0, [.52, .4, d], s * .22); put(ball(1, 12), s * .28, -.48, 0, [.17, .4, d * .7], s * .5); }
  put(ball(1, 14), 0, 0, d * .45, [.22, .24, d]); const g = mergeGeometries(parts); g.scale(r, r, r); return g;
};
export const symGeo = (name, r = 1, d = .25, bev = .12) => memo(`e${name},${r},${d},${bev}`, () => {
  if (name === 'bow') return bowGeo(r * 1.1, d * .75);
  const s = new P3(); if (name === 'flower') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; s.absarc(Math.cos(a) * .55, Math.sin(a) * .55, .42, a - 1.506, a + 1.506, false); } s.closePath(); } else SYM[name](s); const g = extrude(s, d, bev, 10); g.rotateX(Math.PI); g.scale(r, r, r); return g;
});
export const archShape = (w, h, y0 = 0) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, y0); s.lineTo(r, y0); s.lineTo(r, y0 + h - r); s.absarc(0, y0 + h - r, r, 0, Math.PI, false); s.lineTo(-r, y0); return s; };
export const arch = (w, h, d, bev = .04) => memo(`a${w},${h},${d},${bev}`, () => extrude(archShape(w, h), d, bev, 14));
// ---------- softer shapes for models: a lumpy rock, a leaf or fin cut from a curved outline, an egg, half a ball ----------
export const prof = (...v) => t => { const x = Math.min(.9999, Math.max(0, t)) * (v.length - 1), i = Math.floor(x); return lerp(v[i], v[i + 1], x - i); };
export const leaf = (pts, d = .06, bev = .025) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru([...pts.slice(1), pts[0]].map(p => new THREE.Vector2(...p))); return extrude(s, d, bev, 14); };
export const lump = (seed = 1, sy = .8) => memo(`lump${seed},${sy}`, () => {
  let g = new THREE.IcosahedronGeometry(1, 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .13 * Math.sin(x * 3.1 + seed * 1.7) * Math.cos(z * 2.6 + seed) + .09 * Math.sin(y * 4.2 + x * 2.2 + seed * 2.3) + .06 * Math.cos(z * 5.1 - y * 3 + seed); p.setXYZ(i, x * f, Math.max(-.45, y * f) * sy, z * f); uv[i * 2] = x * .5 + .5; uv[i * 2 + 1] = y * .5 + .5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
});
export const halfBall = () => memo('halfball', () => { const g = ball(1, 28).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0); g.computeVertexNormals(); return g; });
export const eggGeo = (r, h, s = 16) => memo(`egg${r},${h},${s}`, () => { const p = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI, c = -Math.cos(a); p.push([Math.max(.0001, Math.sin(a) * r * (1 - .2 * c)), c * h]); } return lathe(p, s); });
const DROP = [[.001, 0], [.94, 0], [1.02, .07], [1.01, .22], [.96, .42], [.86, .6], [.7, .76], [.48, .89], [.22, .97], [.001, 1]];
export const dropGeo = () => memo('drop', () => lathe(DROP, 28)), dropAt = j => DROP[j];
export const fanGeo = () => memo('fan', () => { // a scallop shell: a low dome with ridges that fan out from the hinge at the back
  const parts = [], put = (g, sx, sy, sz, ry, x, y, z) => { g = g.clone(); g.scale(sx, sy, sz); g.rotateY(ry); g.translate(x, y, z); parts.push(g); }; put(ball(1, 20), 1, .3, .92, 0, 0, 0, 0);
  for (let i = -3; i <= 3; i++) { const a = i * .36, len = 1.5 - .5 * Math.abs(a), x = Math.sin(a) * len * .52, z = -.75 + Math.cos(a) * len * .52; put(ball(1, 10), .11, .13, len * .48, a, x, .3 * Math.sqrt(Math.max(.05, 1 - x * x - (z / .92) ** 2)) * .9, z); const ex = Math.sin(a) * len * .98, ez = -.75 + Math.cos(a) * len * .98; put(ball(1, 10), .15, .07, .13, a, ex, .03, ez); }
  return mergeGeometries(parts);
});
// tube along points with changing radius and round ends
export function taper(points, rad, { seg = 20, sides = 12, flat = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const R = typeof rad === 'function' ? rad : typeof rad === 'number' ? () => rad : t => lerp(rad[0], rad[1], t);
  const fr = curve.computeFrenetFrames(seg), pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPointAt(t), endK = Math.sqrt(Math.max(0, 1 - (2 * Math.max(0, Math.abs(t - .5) - .5 + .12) / .24) ** 2));
    const r = R(t) * Math.max(.02, endK);
    for (let j = 0; j <= sides; j++) {
      const a = j / sides * TAU, n = fr.normals[i], b = fr.binormals[i], c = Math.cos(a) * r, s = Math.sin(a) * r * flat;
      pos.push(p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s); uv.push(j / sides, t);
      if (i < seg && j < sides) { const k = i * (sides + 1) + j, q = k + sides + 1; idx.push(k, q, k + 1, q, q + 1, k + 1); }
    }
  }
  return surface(pos, uv, idx, sides + 1);
}
// Build geometry from a grid; averages normals across the wrap seam when cols given.
export function surface(pos, uv, idx, cols) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (cols) {
    const n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < n.count; i += cols) { a.fromBufferAttribute(n, i); b.fromBufferAttribute(n, i + cols - 1); a.add(b).normalize(); n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(i + cols - 1, a.x, a.y, a.z); }
  }
  return g;
}
// lathe with cloth folds that grow toward the hem
export function skirt(profile, folds = 0, amp = 0, s = 64) {
  const pos = [], uv = [], idx = [], rows = profile.length, len = [0];
  for (let i = 1; i < rows; i++) len[i] = len[i - 1] + Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]);
  for (let i = 0; i < rows; i++) for (let j = 0; j <= s; j++) {
    const a = j / s * TAU, [r, y, f = 0] = profile[i], R = r * (1 + Math.cos(a * folds) * amp * f);
    pos.push(-Math.sin(a) * R, y, -Math.cos(a) * R); uv.push(j / s, len[i] / len[rows - 1]);
    if (i < rows - 1 && j < s) { const k = i * (s + 1) + j, q = k + s + 1; idx.push(k, k + 1, q, q, k + 1, q + 1); }
  }
  return surface(pos, uv, idx, s + 1);
}
export function lining(g, y = -.004) { // the inside of a skirt, so it never looks torn from below
  const b = g.clone(), n = b.attributes.normal; b.setIndex([...g.index.array].reverse()); for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; return b.translate(0, y, 0);
}

// ---------- Kit: collects coloured parts and merges them into one mesh per material ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _c2 = new THREE.Color();
export class Kit {
  constructor({ ao = true, aoH = .9 } = {}) { this.p = {}; this.ao = ao; this.aoH = aoH; this.pre = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.pre.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); return this; }
  // o: rx ry rz, s (number|[x,y,z]), m material, top colour at the top of the part
  add(geo, col, x = 0, y = 0, z = 0, o = {}) {
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k].clone());
    const n = g.attributes.position.count;
    g.setIndex(geo.index ? geo.index.clone() : [...Array(n).keys()]);
    const s = o.s ?? 1, sv = Array.isArray(s) ? s : [s, s, s];
    _m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ')), new THREE.Vector3(...sv));
    let lo = 0, hi = 1;
    if (o.top) { g.computeBoundingBox(); lo = g.boundingBox.min.y; hi = g.boundingBox.max.y; }
    const col3 = new Float32Array(n * 3), ps = geo.attributes.position; _c.set(col); if (o.top) _c2.set(o.top);
    for (let i = 0; i < n; i++) { const t = o.top ? smooth(lo, hi, ps.getY(i)) : 0; col3[i * 3] = lerp(_c.r, _c2.r, t); col3[i * 3 + 1] = lerp(_c.g, _c2.g, t); col3[i * 3 + 2] = lerp(_c.b, _c2.b, t); }
    g.setAttribute('color', new THREE.BufferAttribute(col3, 3));
    g.applyMatrix4(_m).applyMatrix4(this.pre);
    (this.p[o.m || 'matte'] ||= []).push(g); return this;
  }
  build(shadow = true) {
    const grp = new THREE.Group();
    for (const [m, list] of Object.entries(this.p)) {
      const g = mergeGeometries(list, false);
      if (this.ao) { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = smooth(-.1, this.aoH, p.getY(i)); c.setXYZ(i, c.getX(i) * lerp(.72, 1, k), c.getY(i) * lerp(.68, 1, k), c.getZ(i) * lerp(.8, 1, k)); } }
      const mesh = new THREE.Mesh(g, MAT[m]); mesh.castShadow = shadow; mesh.receiveShadow = true; grp.add(mesh);
    }
    return grp;
  }
}
export function dispose(obj) { obj.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry?.dispose?.(); if (o.material?.userData?.own) o.material.dispose(); } }); obj.parent?.remove(obj); }
