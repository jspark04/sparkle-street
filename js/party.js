// The secret at the end of the sticker book: a fireworks party at the fountain, and a magic wand that is hers to keep.
import { THREE, Kit, canvas, texture, rbox, cyl, ball, torus, symGeo, ease, rnd, pick, TAU } from './core.js';
import { PAL as P } from './models.js';
import { state } from './store.js';
import { play, say, setMood, mood } from './audio.js';
import { sparkle, confetti, word } from './ui.js';
import { snowman } from './play6.js';

const SPELLS = ['boom', 'rainbow', 'dance', 'big', 'bloom'], PI = Math.PI, N = 1400, LANDS = [['snow', 'flake'], ['isle', 'ball'], ['candy', 'lolly'], ['sea', 'bub'], ['moon', 'moon']], BRIGHT = ['#ff5fa2', '#ff9d3d', '#ffd83d', '#4fdc8c', '#49b8ff', '#a77bff', '#ff7fd0', '#ffffff'];
export function wandModel() { // a striped wand with a golden star
  const k = new Kit({ ao: false }); k.add(cyl(.045, .045, 1, .02, 12), '#fff', 0, 0, 0); for (let i = 0; i < 4; i++) k.add(cyl(.05, .05, .1, .01, 12), P.rose, 0, .08 + i * .24, 0); k.add(ball(.07, 12), P.rose, 0, 0, 0);
  k.add(symGeo('star', .3, .1, .04), P.yellow, 0, 1.2, 0, { m: 'gloss' }); k.add(symGeo('star', .09, .05, .02), '#fff', .36, 1.5, 0, { m: 'gloss' }); k.add(symGeo('star', .07, .05, .02), '#ffb3d1', -.34, 1.02, 0, { m: 'gloss' }); k.add(symGeo('star', .06, .05, .02), '#bfe3ff', .3, .86, 0, { m: 'gloss' });
  const g = k.build(), o = new THREE.Group(); g.rotation.z = -.5; o.add(g); return o;
}
export function secretModel() { // a wrapped present: what is inside?
  const k = new Kit(); k.add(rbox(1, .8, 1, .1), '#c9a8ff', 0, .4, 0); k.add(rbox(1.08, .26, 1.08, .09), '#b48cff', 0, .86, 0); k.add(rbox(.2, 1.02, 1.1, .04), P.yellow, 0, .5, 0); k.add(rbox(1.1, 1.02, .2, .04), P.yellow, 0, .5, 0);
  for (const s of [-1, 1]) k.add(torus(.17, .06, TAU, 16), P.yellow, s * .2, 1.14, 0, { rz: s * .5, m: 'gloss' }); k.add(ball(.09, 10), P.yellow, 0, 1.04, 0); k.add(symGeo('star', .16, .06, .02), '#fff', .36, 1.36, .1, { m: 'gloss' }); k.add(symGeo('star', .11, .06, .02), P.rose, -.4, 1.3, -.1, { m: 'gloss' }); return k.build();
}
function arc(R, w) { // a glowing rainbow, drawn across the sky from one end to the other
  const o = new THREE.Group(), S = 64; ['#ff6b9d', '#ffa24d', '#ffe14d', '#6fe39a', '#5cbcff', '#b18cff'].forEach((c, i) => { const r1 = R - i * w, r0 = r1 - w, p = [], ix = []; for (let j = 0; j <= S; j++) { const a = PI - j / S * PI; p.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0); if (j < S) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, side: THREE.DoubleSide, fog: false, toneMapped: false, depthWrite: false })); m.frustumCulled = false; o.add(m); }); o.userData.S = S; return o;
}
const gone = o => { o.parent?.remove(o); o.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); };
const SHAPE = { // where the sparks of one burst fly: a ball, a ring, a heart or a star
  ball: () => { const u = rnd(-1, 1), a = rnd(TAU), s = Math.sqrt(1 - u * u), r = rnd(.55, 1); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; },
  ring: (i, n) => { const a = i / n * TAU; return [Math.cos(a), Math.sin(a), rnd(-.06, .06)]; },
  heart: (i, n) => { const t = i / n * TAU; return [Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + .15, rnd(-.05, .05)]; },
  star: (i, n) => { const u = i / n * 5, k = Math.floor(u), f = u - k, A = j => (j * 72 - 90) * PI / 180, B = j => (j * 72 - 54) * PI / 180, a = [Math.cos(A(k)), -Math.sin(A(k))], m = [Math.cos(B(k)) * .42, -Math.sin(B(k)) * .42], b = [Math.cos(A(k + 1)), -Math.sin(A(k + 1))], [p, q, g] = f < .5 ? [a, m, f * 2] : [m, b, f * 2 - 1]; return [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g, rnd(-.05, .05)]; },
};

const KK = f => { const k = new Kit({ ao: false }); f(k); return k.build(); }, SIX = ['#ff7fae', '#ffffff', '#6fb3f5', '#ffffff', '#ffd83d', '#ffffff'];
const beachBall = n => KK(k => { for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(.38, 5, 12, i * TAU / 6, TAU / 6), SIX[(i + n) % 6], 0, 0, 0, { m: 'gloss' }); for (const s of [-1, 1]) k.add(ball(.07, 8), '#fff', 0, s * .36, 0, { s: [1, .4, 1] }); });
const lolly = i => KK(k => { const c = BRIGHT[i % 6]; k.add(cyl(.045, .05, 1.5, .01, 8), '#fff', 0, 0, 0); k.add(cyl(.55, .55, .16, .07, 24), c, 0, 1.9, -.08, { rx: PI / 2, m: 'gloss' }); for (const r of [.4, .22]) k.add(torus(r, .05, TAU, 20), '#fff', 0, 1.9, .1); k.add(ball(.09, 10), '#fff', 0, 1.9, .1); k.add(symGeo('bow', .2, .06, .02), '#fff', 0, 1.32, .06); });
const fish = i => KK(k => { const c = ['#ff9d3d', '#ff7fae', '#6fb3f5', '#ffd83d', '#a77bff'][i % 5]; k.add(ball(.3, 14), c, 0, 0, 0, { s: [1.35, 1, .6], m: 'gloss' }); k.add(cyl(.02, .24, .3, .02, 8), c, -.62, 0, 0, { rz: -PI / 2, s: [1, 1, .3] }); k.add(ball(.12, 8), '#fff', .1, .24, 0, { s: [1.2, .8, .3] }); for (const s of [-1, 1]) { k.add(ball(.06, 8), '#fff', .24, .06, s * .15); k.add(ball(.032, 6), '#4a3a5a', .27, .06, s * .19); } for (const x of [-.12, .04]) k.add(torus(.22, .025, PI * .7, 10), '#fff', x, 0, 0, { ry: PI / 2, rz: PI * .15, s: [.55, 1, 1] }); });
const bubble = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 12), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: .42, roughness: .1, metalness: .2, emissive: '#9fd8ff', emissiveIntensity: .25 })); m.material.userData.own = 1; const g = new THREE.Group(); g.add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); h.material.userData.own = 1; h.position.set(-.16, .2, .3); g.add(h); return g; };
export class Magic {
  constructor(T, o = {}) {
    this.T = T; this.o = o; this.jobs = []; this.last = T.t; this.n = 0; this.spell = 0; this.st = state;
    const c = canvas(64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(N * 3).fill(-99); this.col = new Float32Array(N * 4); this.vel = new Float32Array(N * 3); this.life = new Float32Array(N); this.len = new Float32Array(N); this.drag = new Float32Array(N);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(this.col, 4));
    this.pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .6, map: texture(c), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); this.pts.frustumCulled = false; this.pts.renderOrder = 9; T.scene.add(this.pts);
    T.anim.push(t => this.tick(t));
  }
  at(secs, fn) { this.jobs.push({ t: this.T.t + secs, fn }); }
  spark(x, y, z, vx, vy, vz, c, life, drag = 1.5) { const i = this.n = (this.n + 1) % N, C = new THREE.Color(c); this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3); this.col.set([C.r, C.g, C.b, 1], i * 4); this.life[i] = this.len[i] = life; this.drag[i] = drag; }
  burst(x, y, z, kind = 'ball', size = 1) { // one firework opens in the sky
    const two = pick(BRIGHT), one = pick(BRIGHT), n = kind === 'ball' ? 100 : 84, f = SHAPE[kind], sp = (kind === 'ball' ? 5.6 : 4.6) * size; for (let i = 0; i < n; i++) { const [a, b, c] = f(i, n); this.spark(x, y, z, a * sp, b * sp, c * sp, kind === 'ball' && i % 3 === 0 ? two : one, rnd(1.3, 1.8), kind === 'ball' ? 1.7 : 1.45); }
    if (kind !== 'ball') for (let i = 0; i < 40; i++) { const [a, b, c] = f(i, 40); this.spark(x, y, z, a * sp * .55, b * sp * .55, c * sp * .55, two, rnd(1.2, 1.6), 1.45); }
    for (let i = 0; i < 14; i++) { const [a, b, c] = SHAPE.ball(); this.spark(x, y, z, a * 2, b * 2, c * 2, '#ffffff', rnd(.4, .8)); } if (this.T.t - (this.bt || 0) > .09) { this.bt = this.T.t; play('boom'); }
    if (this.o.live?.()) { const p = this.T.screen({ x, y, z }); sparkle(p.x, p.y, 5, ['star', 'spark', 'heart'], 220); }
  }
  rocket(x, z, y = 6.5, kind, size) { if (this.T.t - (this.wt || 0) > .2) { this.wt = this.T.t; play('whee'); } this.rockets.push({ x, z, y0: .6, y, t: 0, kind: kind || pick(['ball', 'ball', 'ring', 'heart', 'star']), size, c: pick(BRIGHT) }); }
  show(cx, cz, n, wide = 5, gap = .42, lo = 2.4, hi = 4.8, back = 5, size) { for (let i = 0; i < n; i++) this.at(i * gap + rnd(.12), () => this.rocket(cx + rnd(-wide, wide), cz - rnd(back), rnd(lo, hi), 0, size)); } // a row of rockets, one after another
  rockets = [];
  tick(t) {
    const dt = Math.min(.05, t - this.last), T = this.T; this.last = t; if (this.st !== state) this.clear(); if (dt <= 0) return; const add = T.n > .5 ? THREE.AdditiveBlending : THREE.NormalBlending, M = this.pts.material; if (M.blending !== add) { M.blending = add; M.needsUpdate = true; }
    if (this.jobs.length) { const due = this.jobs.filter(j => j.t <= t); if (due.length) { this.jobs = this.jobs.filter(j => j.t > t); for (const j of due) j.fn(); } }
    for (const r of this.rockets) { r.t += dt / .6; const y = r.y0 + (r.y - r.y0) * ease.out(Math.min(1, r.t)); this.spark(r.x + rnd(-.05, .05), y, r.z, rnd(-.3, .3), -1.2, rnd(-.3, .3), r.c, .45, 3); if (r.t >= 1) { r.done = 1; this.burst(r.x, r.y, r.z, r.kind, r.size); } } if (this.rockets.length) this.rockets = this.rockets.filter(r => !r.done);
    let any = false; for (let i = 0; i < N; i++) { if (this.life[i] <= 0) continue; any = true; const l = this.life[i] -= dt, j = i * 3; if (l <= 0) { this.col[i * 4 + 3] = 0; this.pos[j + 1] = -99; continue; } const k = Math.exp(-this.drag[i] * dt); this.vel[j] *= k; this.vel[j + 1] = this.vel[j + 1] * k - 2.1 * dt; this.vel[j + 2] *= k; this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt; const u = l / this.len[i]; this.col[i * 4 + 3] = Math.min(1, u * 1.8) * (u < .5 ? .7 + .3 * Math.sin(t * 40 + i) : 1); }
    if (any || this.live) { this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true; } this.live = any;
    const me = T.people.me; if (!me) return; if (this.lookT && t > this.lookT) { this.lookT = 0; if (!this.fin) T.lift = 0; }
    if (this.big != null) { const stop = T.going || T.hold || !this.o.live?.(), on = !stop && t < this.bigT; this.big = stop ? 1 : this.big + ((on ? 1.8 : 1) - this.big) * Math.min(1, dt * 5); if (!on && Math.abs(this.big - 1) < .01) { this.big = null; me.o.scale.setScalar(1); } else me.o.scale.setScalar(this.big); }
    if (this.bow) { const b = this.bow, u = Math.min(1, (t - b.t0) / 1.6), d = Math.min(1, Math.max(0, (b.t1 - t) / .9)), n = Math.round(b.o.userData.S * (u * u * (3 - 2 * u))) * 6; for (const m of b.o.children) { m.geometry.setDrawRange(0, n); m.material.opacity = .9 * d; } if (t > b.t1) { gone(b.o); this.bow = null; } }
    if (this.grow) { for (const f of this.grow.list) { const u = Math.min(1, Math.max(0, (t - f.t0) / .5)), d = Math.min(1, Math.max(0, (this.grow.t1 - t) / .6)); f.o.scale.setScalar(Math.max(.001, f.s * ease.back(u) * d)); } if (t > this.grow.t1) { for (const f of this.grow.list) T.scene.remove(f.o); this.grow = null; } }
    if (this.things?.length) { for (const h of this.things) { if (t < h.t0) continue; const u = t - h.t0, d = h.pop ? 1 : Math.min(1, Math.max(0, (h.t1 - t) / .45)); h.o.scale.setScalar(Math.max(.001, h.s * ease.back(Math.min(1, u / .45)) * d)); h.f?.(h.o, u, dt); if (t > h.t1) { h.done = 1; if (h.pop) { play('pop'); const q = h.o.position; for (let i = 0; i < 8; i++) this.spark(q.x, q.y + .4, q.z, rnd(-1.5, 1.5), rnd(0, 2), rnd(-1.5, 1.5), '#cfefff', .5, 3); } this.away(h); } } this.things = this.things.filter(h => !h.done); }
    if (this.fall) { const F = this.fall, p = me.o.position; if (t > F.t1) this.fall = null; else { F.a = (F.a || 0) + dt * F.n; while (F.a > 1) { F.a--; this.spark(p.x + rnd(-8, 8), rnd(4.2, 5.4), p.z + rnd(-6, 3), rnd(-.3, .3), -.6, rnd(-.2, .2), pick(F.c), 5.2, 2.6); } } }
    if (this.float) { const F = this.float, u = t - F.t0, k = Math.min(1, u / 1.2) * Math.min(1, Math.max(0, (F.t1 - t) / 1)); for (const q of F.list) if (T.people[q.id] === q) { q.o.position.y = k * (1.1 + Math.sin(u * 1.6 + q.o.position.x) * .25); q.o.rotation.y += dt * .8; } if (!T.hold && !T.rideG && !T.going) { const y = k * (1.2 + Math.sin(u * 1.8) * .25); me.o.position.y = y; if (me.ring) me.ring.position.y = .05 - y; F.up = 1; } else if (F.up) { F.up = 0; if (!T.rideG) me.o.position.y = 0; if (me.ring) me.ring.position.y = .05; } if (Math.random() < dt * 14) { const p = me.o.position; this.spark(p.x + rnd(-6, 6), rnd(.5, 4.5), p.z + rnd(-5, 2), 0, .5, 0, pick(['#fff3b8', '#ffffff', '#cfd6ff']), 1.4, .5); } if (t > F.t1 || !this.o.live?.()) this.endFloat(); }
    if (this.dance) { const D = this.dance, u = (t - D.t0) / (60 / 122), b = Math.floor(u); for (const q of D.list) if (T.people[q.id] === q) q.o.position.y = Math.abs(Math.sin(u * PI)) * .22; if (b !== D.b) { D.b = b; for (const q of [...D.list, me]) if (T.people[q.id] === q && !(q.me && (T.hold || T.rideG))) { q.p.act = ['cheer', 'wave', 'cheer', 'whee'][(b + (q.me ? 0 : q.o.position.x > me.o.position.x ? 1 : 2)) % 4]; q.p.actT = .55; q.p.expr = 'joy'; } if (T.mine && !T.mine.held) T.mine.joy = Math.max(T.mine.joy || 0, .6); }
      if (Math.random() < dt * 5 && D.list.length) { const q = pick(D.list), s = T.screen(q.o.position, 1.9); sparkle(s.x, s.y, 2, ['heart', 'star'], 70); }
      if (t > D.t1) { for (const q of D.list) if (T.people[q.id] === q) { q.o.position.y = 0; q.wait = rnd(.5, 3); } this.dance = null; if (mood() === 'dance') setMood(state.night ? 'night' : 'day'); } }
  }
  clear() { // another saved game: everything magic is put away
    const T = this.T; this.st = state; this.jobs = []; this.rockets = []; this.life.fill(0); this.col.fill(0); this.pos.fill(-99); this.live = true; this.unhide(); if (this.fin) { T.tilt = 0; T.lift = 0; this.pts.material.size = .6; } if (this.bow) gone(this.bow.o); if (this.grow) for (const f of this.grow.list) T.scene.remove(f.o); for (const h of this.things || []) this.away(h); this.things = []; this.fall = null; this.endFloat(); this.bow = this.grow = this.dance = this.big = null; if (this.lookT) { this.lookT = 0; T.lift = 0; } this.fin = 0; T.dark = 0;
  }
  unhide() { for (const q of this.hid || []) if (q.bub) q.bub.visible = true; this.hid = null; }
  // ---------- the spells ----------
  rainbow(x, z, secs = 12, R = 4.4) { const T = this.T; if (this.bow) gone(this.bow.o); const o = arc(R, R * .075); o.position.set(x, -R * .06, z); T.scene.add(o); this.bow = { o, t0: T.t, t1: T.t + secs }; play('spark'); }
  dancing(list, secs) { const T = this.T; for (const q of this.dance?.list || []) if (T.people[q.id] === q) { q.o.position.y = 0; q.wait = .3; } for (const q of list) { q.path = []; q.wait = secs + 1; } this.dance = { list, t0: T.t, t1: T.t + secs, b: -1 }; setMood('dance'); }
  flowers(x, z, secs = 14) { const T = this.T; if (this.grow) for (const f of this.grow.list) T.scene.remove(f.o); const list = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1.3 + i * .2, o = T.clone(i % 5 === 4 ? 'mush' : 'rose'); o.position.set(x + Math.cos(a) * r, 0, z + Math.sin(a) * r * .8); o.rotation.y = rnd(TAU); o.scale.setScalar(.001); T.scene.add(o); list.push({ o, s: rnd(.75, 1.25), t0: T.t + i * .09 }); this.at(i * .09, () => play('pop')); } this.grow = { list, t1: T.t + secs }; }
  spells() { const d = state.tdone || {}, L = []; SPELLS.forEach((k, i) => { L.push(k); const w = LANDS[i]; if (d[w[0]]) L.push(w[1]); }); return L; } // a finished land adds its own magic to the wand
  get nextSpell() { const L = this.spells(); return L[this.spell % L.length]; }
  thing(o, x, z, secs, { t0 = 0, s = 1, f, pop } = {}) { const T = this.T; o.position.set(x, 0, z); o.scale.setScalar(.001); T.scene.add(o); (this.things ||= []).push({ o, s, f, pop, t0: T.t + t0, t1: T.t + t0 + secs }); }
  away(h) { this.T.scene.remove(h.o); h.o.traverse(c => { c.geometry?.dispose(); if (c.material?.userData.own) c.material.dispose(); }); }
  endFloat() { const T = this.T, F = this.float; if (!F) return; for (const q of F.list) if (T.people[q.id] === q) { q.o.position.y = 0; q.wait = rnd(.4, 2); } const me = T.people.me; if (me) { if (!T.hold && !T.rideG) me.o.position.y = 0; if (me.ring) me.ring.position.y = .05; } this.float = null; if (!this.fin) T.dark = 0; }
  look(secs) { const T = this.T; T.lift = 1.7; this.lookT = T.t + secs; } // the camera looks up a little at the sky
  cast() { // the wand: a different spell with every tap
    const T = this.T, me = T.people.me; if (!me || this.fin || T.t < (this.next || 0)) return false; this.next = T.t + 1.5; const p = me.o.position, s = T.screen(p, 1.5), noBig = T.hold || T.going; const L = this.spells(); let k = L[this.spell++ % L.length]; if (k === 'big' && noBig) k = L[this.spell++ % L.length];
    play('magic'); sparkle(s.x, s.y, 26, ['star', 'spark', 'heart'], 300); if (!T.hold && !T.rideG) me.p.cheer(1.2);
    if (k === 'boom') { word('boom!', 'Fireworks!'); this.show(p.x, p.z - .5, 10, 5.5, .38, 2.6, 5.6, 3, 1.25); this.look(5.5); }
    else if (k === 'rainbow') { word('rainbow', 'A rainbow!'); this.rainbow(p.x, p.z - .9, 14, 4.6); confetti(60); this.look(4); }
    else if (k === 'dance') { word('dance!', 'Everybody dance!'); confetti(90); this.dancing(Object.values(T.people).filter(q => !q.me && !q.script && !q.ask && Math.hypot(q.o.position.x - p.x, q.o.position.z - p.z) < 22), 10); }
    else if (k === 'big') { word('big!', 'You are so big!'); this.big = this.big ?? 1; this.bigT = T.t + 12; play('boing'); }
    else if (k === 'flake') { word('snow', 'Snow!'); this.fall = { t1: T.t + 9, c: ['#ffffff', '#f4fbff'], n: 95 }; const o = snowman(); this.thing(o, p.x + 1.5, p.z - .7, 9.5, { s: .8, f: (o, u) => { o.rotation.z = Math.sin(u * 7) * .06; o.rotation.y = Math.sin(u * 3) * .3 - .3; } }); play('spark'); this.look(3); }
    else if (k === 'ball') { word('ball', 'Beach balls!'); for (let i = 0; i < 7; i++) { const o = beachBall(i), b = { vx: rnd(-1.6, 1.6), vz: rnd(-1.2, 1.2), vy: 0, y: 6 + i * 1.1, n: 0 }; this.thing(o, p.x + rnd(-3, 3), p.z + rnd(-2.4, 1.2), 10, { f: (o, u, dt) => { b.vy -= 9 * dt; b.y += b.vy * dt; if (b.y < .38) { b.y = .38; if (b.vy < -1.5 && b.n++ < 3) play('boing'); b.vy = -b.vy * .74; b.vx *= .9; b.vz *= .9; } o.position.x += b.vx * dt; o.position.z += b.vz * dt; o.position.y = b.y; o.rotation.x += b.vz * dt * 2.4; o.rotation.z -= b.vx * dt * 2.4; } }); } }
    else if (k === 'lolly') { word('candy', 'Candy rain!'); this.fall = { t1: T.t + 8, c: BRIGHT, n: 60 }; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; this.thing(lolly(i), p.x + Math.cos(a) * 2.5, p.z + Math.sin(a) * 2, 10, { t0: i * .12, s: rnd(.85, 1.2), f: (o, u) => { o.rotation.y = Math.sin(u * 2 + i) * .45; o.rotation.z = Math.sin(u * 1.4 + i * 2) * .06; } }); this.at(i * .12, () => play('pop')); } confetti(50); this.look(3); }
    else if (k === 'bub') { word('fish', 'Fish and bubbles!'); for (let i = 0; i < 5; i++) { const o = fish(i), r = 2 + i * .35, h = 1.3 + (i % 3) * .55, w = (i % 2 ? 1 : -1) * (1 + i * .13); this.thing(o, p.x, p.z, 10, { f: (o, u) => { const a = u * w + i * 1.3; o.position.set(me.o.position.x + Math.cos(a) * r, h + Math.sin(u * 2 + i) * .2, me.o.position.z + Math.sin(a) * r * .8); o.rotation.y = -a + (w > 0 ? 0 : PI); } }); }
      for (let i = 0; i < 9; i++) { const o = bubble(), x = p.x + rnd(-3.2, 3.2), z = p.z + rnd(-2.4, 1.4), sp = rnd(.7, 1.2), life = rnd(3.5, 6); this.thing(o, x, z, life, { t0: i * .45, s: rnd(.5, 1.1), pop: 1, f: (o, u) => { o.position.y = .2 + u * sp; o.position.x = x + Math.sin(u * 2.2 + i) * .3; } }); } play('splash'); }
    else if (k === 'moon') { this.endFloat(); word('float', 'Float like on the moon!'); this.float = { t0: T.t, t1: T.t + 9, list: Object.values(T.people).filter(q => !q.me && !q.script && !q.ask && Math.hypot(q.o.position.x - p.x, q.o.position.z - p.z) < 16) }; for (const q of this.float.list) { q.path = []; q.wait = 10; } T.dark = 1; play('whoosh'); }
    else { word('flowers', 'Flowers!'); this.flowers(p.x, p.z); }
    this.onCast?.(k); return true;
  }
  party(done) { // the big one: night falls, her friends gather at the fountain, the sky is full of hearts and stars
    const T = this.T, me = T.people.me; if (!me || this.fin) return; this.fin = 1; this.lookT = 0; const fx = 0, fz = 8.5; T.jump(fx, fz + 4.5); T.aim(fx, fz, 25); T.tilt = .12; T.lift = 3.5; T.dark = 1; this.pts.material.size = 1.15; this.big = null; me.o.scale.setScalar(1);
    const pals = Object.values(T.people).filter(q => !q.me && !q.script && !q.ask); pals.forEach((q, i) => { const side = i % 2 ? 1 : -1, a = side * (.5 + Math.floor(i / 2) * .36), [x, z] = [fx + Math.sin(a) * 5.6, fz + Math.cos(a) * 4.9]; const at = T.dry(x, z) ? [x, z] : T.ashore(x, z) || [x, z]; q.path = []; q.wait = 3; q.o.position.set(at[0], 0, at[1]); q.o.rotation.y = 0; }); T.nextAsk = Math.max(T.nextAsk, 30); this.hid = Object.values(T.people).filter(q => q.bub?.visible); for (const q of this.hid) q.bub.visible = false; pals.push(...Object.values(T.people).filter(q => q.ask && !q.script && !q.path.length));
    this.at(.5, () => { say('You found every sticker! Here comes a surprise!'); confetti(140); play('yay'); me.p.cheer(2.5); });
    this.at(1.4, () => { this.dancing(pals, 14.5); this.show(fx, fz - 4, 9, 11, .55, 7, 12, 9, 1.8); });
    this.at(5, () => this.rainbow(fx, fz - 19, 11.2, 14.5));
    this.at(6.6, () => { for (const [x, k] of [[-8, 'heart'], [0, 'star'], [8, 'heart']]) this.rocket(fx + x, fz - 8, x ? 8.5 : 11, k, 2.3); confetti(120); });
    this.at(8, () => this.show(fx, fz - 4, 9, 11, .5, 7, 12, 9, 1.8));
    this.at(12.6, () => { for (let i = 0; i < 7; i++) this.rocket(fx + (i - 3) * 3.6, fz - 5 - (i % 2) * 5, 7.5 + (i % 3) * 2, ['heart', 'star', 'ball', 'heart', 'ball', 'star', 'heart'][i], 2.1); confetti(200); play('yay'); me.p.cheer(3); });
    this.at(16.2, () => { this.unhide(); T.dark = 0; T.tilt = 0; T.lift = 0; this.pts.material.size = .6; this.fin = 0; done?.(); });
  }
}
