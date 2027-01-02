// Footsteps: everyone who walks leaves a mark that fits the ground. Sand and snow keep a trail, grass bends and throws up a few blades, water ripples and drips,
// wet feet print a stone path until they are dry, moon dust drifts up slowly. Wheels leave a line, paws leave paws.
import { THREE, canvas, texture, rnd, clamp, TAU } from './core.js';
import { play } from './audio.js';

const NP = 260, NB = 90, CELL = { shoe: 0, paw: 1, ring: 2, hoof: 3, track: 4 };
// mark: colour, strength, seconds it stays; bits: colours, how many, lift, fall, seconds; snd: sound
const KIND = {
  sand: { c: '#c48f52', a: .5, life: 11, bits: ['#f0d6a4', '#e6c488'], n: 2, up: 1.1, g: 6, t: .5, r: .03, snd: 'stepsand' },
  wet: { c: '#a98052', a: .5, life: 4, bits: ['#dff6ff', '#a8e2f5'], n: 3, up: 1.7, g: 8, t: .5, r: .026, snd: 'stepwet', soak: 9, ring: 1 },
  grass: { c: '#5fa35f', a: .3, life: 1.7, bits: ['#8fd68a', '#6fbf73'], n: 1, up: 1.5, g: 6, t: .5, r: .03, flat: 1, snd: 'stepgrass' },
  path: { c: '#a99ac0', a: 0, life: 1, bits: ['#efe3ea'], n: 1, up: .5, g: 1.5, t: .4, r: .025, snd: 'steppath' },
  wood: { c: '#a98052', a: 0, life: 1, n: 0, snd: 'stepwood' },
  dirt: { c: '#8f6842', a: .4, life: 6, bits: ['#d9b98c'], n: 2, up: .9, g: 4, t: .45, r: .03, snd: 'stepsand' },
  snow: { c: '#9db8de', a: .7, life: 20, bits: ['#ffffff', '#eef5ff'], n: 3, up: 1.2, g: 3.5, t: .6, r: .034, snd: 'stepsnow' },
  moon: { c: '#7d76ad', a: .7, life: 45, bits: ['#cfc9ee', '#b6afe0'], n: 4, up: 1.1, g: .8, t: 1.7, r: .035, snd: 'stepsand' },
  sugar: { c: '#dd8fb6', a: .42, life: 8, bits: ['#ff9cc2', '#ffe08a', '#9fdcff', '#c9a8ff'], n: 2, up: 1.5, g: 6, t: .55, r: .024, snd: 'stepsand' } };
const SOAK = { c: '#8e7fa8', a: .34, life: 3.2 };

function atlas() { const c = canvas(640, 128), g = c.getContext('2d'); g.fillStyle = '#fff'; const el = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  el(64, 48, 23, 34); el(64, 98, 19, 20); g.globalCompositeOperation = 'destination-out'; g.fillRect(30, 76, 68, 6); g.globalCompositeOperation = 'source-over';
  el(192, 80, 27, 23); el(160, 46, 11, 15, -.4); el(181, 30, 11, 16, -.1); el(204, 30, 11, 16, .1); el(225, 46, 11, 15, .4);
  g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.arc(320, 64, 52, 0, TAU); g.stroke(); g.lineWidth = 3; g.globalAlpha = .6; g.beginPath(); g.arc(320, 64, 34, 0, TAU); g.stroke(); g.globalAlpha = 1;
  g.lineWidth = 20; g.beginPath(); g.arc(448, 62, 32, .75 * Math.PI, .25 * Math.PI); g.stroke();
  for (let i = 0; i < 8; i++) { g.fillRect(560, i * 16 + 2, 14, 11); g.fillRect(578, i * 16 + 6, 14, 11); } return texture(c); }

export class Steps {
  constructor(scene, surface) { // surface(x, z) says what the ground is there: a name from KIND, or [name, colour], or null for nothing
    this.surface = surface; this.who = new Map(); this.p = []; this.b = []; this.pi = this.bi = 0; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.V = new THREE.Vector3(); this.S = new THREE.Vector3(); this.C = new THREE.Color();
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); this.al = new THREE.InstancedBufferAttribute(new Float32Array(NP * 2), 2); g.setAttribute('al', this.al);
    const m = new THREE.MeshBasicMaterial({ map: atlas(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.userData.own = 1;
    m.onBeforeCompile = s => { s.vertexShader = 'attribute vec2 al; varying float vAl;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vAl = al.x; vMapUv.x = (vMapUv.x + al.y) / 5.;'); s.fragmentShader = 'varying float vAl;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vAl;'); };
    this.pm = new THREE.InstancedMesh(g, m, NP); const bm = new THREE.MeshBasicMaterial(); bm.userData.own = 1; this.bm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), bm, NB); this.M.makeScale(0, 0, 0);
    for (const [q, n, l] of [[this.pm, NP, this.p], [this.bm, NB, this.b]]) { q.frustumCulled = false; for (let i = 0; i < n; i++) { q.setMatrixAt(i, this.M); q.setColorAt(i, this.C); l.push({ on: 0 }); } scene.add(q); } this.pm.renderOrder = 1; }
  clear() { this.who.clear(); this.M.makeScale(0, 0, 0); for (const [q, l] of [[this.pm, this.p], [this.bm, this.b]]) { l.forEach((e, i) => { e.on = 0; q.setMatrixAt(i, this.M); }); q.instanceMatrix.needsUpdate = true; } }
  mark(x, z, yaw, cell, c, a, life, w, h, grow = 0) { const i = this.pi++ % NP, e = this.p[i]; Object.assign(e, { on: 1, t: 0, x, z, yaw, a, life, w, h, grow, y: .018 + (i % 20) * .0006 }); this.pm.setColorAt(i, this.C.set(c)); this.pm.instanceColor.needsUpdate = true; this.al.setXY(i, a, CELL[cell]); this.place(i, e); }
  place(i, e) { const k = 1 + e.grow * (1 - (1 - e.t / e.life) ** 2); this.E.set(0, e.yaw, 0); this.pm.setMatrixAt(i, this.M.compose(this.V.set(e.x, e.y, e.z), this.Q.setFromEuler(this.E), this.S.set(e.w * k, 1, e.h * k))); this.pm.instanceMatrix.needsUpdate = true; }
  bit(x, z, K, dx, dz, s) { const i = this.bi++ % NB, a = rnd(0, TAU), v = rnd(.15, .5); Object.assign(this.b[i], { on: 1, t: 0, x, y: .04, z, vx: Math.cos(a) * v - dx * .5, vy: K.up * rnd(.7, 1.2), vz: Math.sin(a) * v - dz * .5, g: K.g, life: K.t * rnd(.8, 1.15), r: K.r * s * rnd(.7, 1.3), f: K.flat, sp: rnd(4, 10) }); this.bm.setColorAt(i, this.C.set(K.bits[Math.floor(rnd(0, K.bits.length))])); this.bm.instanceColor.needsUpdate = true; }
  step(w, x, z, yaw, o) { // one foot, paw, hoof or bit of wheel comes down
    const r = this.surface(x, z); if (!r) return; const [k, tint] = Array.isArray(r) ? r : [r], K = KIND[k], s = o.s || 1, fx = Math.sin(yaw), fz = Math.cos(yaw); if (!K) return; w.n++; const sd = w.n % 2 ? 1 : -1, off = o.kind === 'track' ? 0 : (o.kind === 'paw' ? .12 : .13) * s * sd, px = x + fz * off, pz = z - fx * off, kind = o.kind || 'shoe', sz = kind === 'track' ? [.13, .42] : kind === 'paw' ? [.25 * s, .25 * s] : kind === 'hoof' ? [.32, .32] : [.28 * s, .38 * s];
    if (K.soak) w.wet = K.soak; if (K.a) this.mark(px, pz, yaw + Math.PI + (kind === 'track' ? 0 : sd * -.14), kind, tint || K.c, K.a, K.life, sz[0], sz[1]);
    else if (w.wet > 0) { w.wet--; this.mark(px, pz, yaw + Math.PI + sd * -.14, kind, SOAK.c, SOAK.a * Math.min(1, w.wet / 5), SOAK.life, sz[0], sz[1]); }
    if (K.ring) this.mark(px, pz, 0, 'ring', '#ffffff', .55, .8, .2 * s, .2 * s, 2.6); if (K.bits) for (let i = 0; i < K.n * (o.me ? 1 : .5); i++) this.bit(px, pz, K, fx, fz, s); if (o.me && w.n % 2 && kind !== 'track') play(K.snd); }
  walk(key, p, yaw, o = {}) { // call every frame for everybody who can walk; it steps by itself once they have moved far enough
    let w = this.who.get(key); if (!w) this.who.set(key, w = { x: p.x, z: p.z, d: 0, n: 0, wet: 0 }); const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz); w.x = p.x; w.z = p.z; if (d > 2 || o.off) { w.d = 0; return; } w.d += d; const L = o.len || .6; if (w.d > L) { w.d %= L; this.step(w, p.x, p.z, d > .004 ? Math.atan2(dx, dz) : yaw, o); } }
  land(key, p, yaw, o = {}) { const w = this.who.get(key) || { n: 0, wet: 0 }, r = this.surface(p.x, p.z), K = KIND[Array.isArray(r) ? r[0] : r]; if (!K) return; this.step(w, p.x, p.z, yaw, o); this.step(w, p.x, p.z, yaw, { ...o, me: 0 }); if (K.bits) for (let i = 0; i < 7; i++) this.bit(p.x, p.z, K, 0, 0, 1.2); } // both feet at once, after a hop
  update(dt) {
    let any = 0; for (let i = 0; i < NP; i++) { const e = this.p[i]; if (!e.on) continue; any = 1; e.t += dt; const k = e.t / e.life; if (k >= 1) { e.on = 0; this.al.setX(i, 0); this.M.makeScale(0, 0, 0); this.pm.setMatrixAt(i, this.M); this.pm.instanceMatrix.needsUpdate = true; continue; } this.al.setX(i, e.a * (k < .55 ? 1 : 1 - (k - .55) / .45)); if (e.grow) this.place(i, e); } if (any) this.al.needsUpdate = true;
    any = 0; for (let i = 0; i < NB; i++) { const e = this.b[i]; if (!e.on) continue; any = 1; e.t += dt; e.vy -= e.g * dt; e.x += e.vx * dt; e.y = Math.max(.01, e.y + e.vy * dt); e.z += e.vz * dt; const k = clamp(1 - e.t / e.life), r = e.r * Math.min(1, k * 2.5); if (k <= 0) e.on = 0; this.E.set(e.t * e.sp, e.t * e.sp * .7, 0); this.bm.setMatrixAt(i, this.M.compose(this.V.set(e.x, e.y, e.z), this.Q.setFromEuler(this.E), this.S.set(r, e.f ? r * .25 : r, e.f ? r * 1.7 : r))); } if (any) this.bm.instanceMatrix.needsUpdate = true; }
}

// The far-away lands: the ground picture itself says what is underfoot, and the print is a darker shade of it.
export function landSteps(trip) {
  let S = null, k = null, px = null; const C = new THREE.Color(), H = {}, N = 256, hop = new Map();
  const at = (x, z) => { if (!px) return null; const i = Math.floor((.5 + x / 92) * N), j = Math.floor((.5 + z / 92) * N); if (i < 0 || j < 0 || i >= N || j >= N) return null; const o = (j * N + i) * 4; C.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255, THREE.SRGBColorSpace); C.getHSL(H, THREE.SRGBColorSpace);
    const kind = k === 'snow' ? 'snow' : k === 'moon' ? 'moon' : k === 'candy' ? 'sugar' : H.h > .2 && H.h < .42 ? 'grass' : H.h >= .42 && H.h < .62 && H.s > .3 ? 'wet' : 'sand'; if (k === 'snow' && H.l < .8) return 'path'; if (kind === 'wet') return 'wet'; return [kind, '#' + C.setHSL(H.h, Math.min(1, H.s * (k === 'snow' ? 1.3 : 1.05)), H.l * (k === 'snow' ? .8 : k === 'moon' ? .68 : .72), THREE.SRGBColorSpace).getHexString()]; };
  const bounce = (key, p, yaw, o) => { const h = hop.get(key) || { y: 0, v: 0 }, v = p.y - h.y; if (h.v < -.002 && v > 0 && p.y < .35) S.land(key, p, yaw, o); if (Math.abs(v) > 1e-5) h.v = v; h.y = p.y; hop.set(key, h); S.walk(key, p, yaw, { ...o, off: 1 }); };
  return dt => { if (!trip.live || !trip.me) return; if (!S) S = new Steps(trip.scene, at); if (trip.k !== k) { k = trip.k; S.clear(); hop.clear(); const c = canvas(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(trip.gt.image, 0, 0, N, N); px = g.getImageData(0, 0, N, N).data; }
    if (!trip.spec.swim) { const go = trip.spec.hop ? bounce : (q, p, r, o) => S.walk(q, p, r, o), me = trip.me.o; go('me', me.position, me.rotation.y, { me: 1, off: !!trip.doing || me.position.y > .3 }); if (trip.pet) go('pet', trip.pet.position, trip.pet.rotation.y, { kind: 'paw', len: .45 }); if (trip.baby) go('baby', trip.baby.position, trip.baby.rotation.y, { kind: 'paw', len: .34, s: .65 }); } S.update(dt); };
}
