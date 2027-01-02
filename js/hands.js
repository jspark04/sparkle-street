// Things she really holds, throws, picks up and opens. Every prop has a place in her hand, and everything that leaves it lands somewhere.
import { THREE, Kit, ball, rbox, cyl, cap, torus, symGeo, clamp, lerp, smooth, rnd, pick } from './core.js';
import { PAL as P } from './models.js';
import { play } from './audio.js';

const PI = Math.PI, TAU = PI * 2, one = f => { const k = new Kit({ ao: false }); f(k); return k.build(); };
export const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// put a thing in her hand (1 right, 0 left). up() keeps it upright however the arm swings; off() gives her own held thing back
export function grip(q, o, i = 1, at = [0, 0, 0]) {
  const p = q.p, a = p.arms[i], s = i ? 1 : -1; a.add(o); o.visible = true; o.position.set(s * .15 + at[0], -.31 + at[1], .05 + at[2]); if (i && p.handG) p.handG.visible = false;
  const g = { o, up: (x = 0, z = 0, y = 0) => { o.rotation.order = 'ZXY'; o.rotation.set(x - a.rotation.x, y, z - a.rotation.z); }, off: () => { if (o.parent === a) a.remove(o); if (i && p.handG) p.handG.visible = true; } }; g.up(); return g;
}
export const handAt = (q, i, out) => { const a = q.p.arms[i]; a.updateWorldMatrix(true, false); return out.set(i ? .15 : -.15, -.31, .05).applyMatrix4(a.matrixWorld); };
// a ring that spreads on the water
export function ring(T, x, z, y = .1) { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, y, z); T.scene.add(m); T.props.run(t => { m.scale.setScalar(.08 + t * .7); m.material.opacity = .75 * (1 - t / .9); return t < .9; }, () => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }); }
const PROTO = {
  dirt: k => k.add(ball(.07, 6), '#b58a5d', 0, 0, 0), seed: k => k.add(ball(.045, 6), '#f0c98a', 0, 0, 0, { s: [1, 1.4, 1] }), crumb: k => k.add(ball(.055, 6), '#f7d98b', 0, 0, 0, { s: [1, .8, 1] }), drop: k => k.add(ball(.05, 8), '#7fd0ff', 0, 0, 0, { s: [1, 1.35, 1], m: 'gloss' }),
  hay: k => { for (let i = 0; i < 4; i++) k.add(cap(.012, .2, 4), '#f0c95c', rnd(-.04, .04), rnd(-.03, .03), rnd(-.04, .04), { rx: rnd(0, 3), rz: rnd(0, 3) }); }, sand: k => k.add(ball(.06, 6), '#f0d6a0', 0, 0, 0), snow: k => k.add(ball(.07, 6), '#ffffff', 0, 0, 0), smoke: k => k.add(ball(.07, 8), '#e6dff2', 0, 0, 0), chip: k => k.add(rbox(.1, .03, .05, .01), '#e9c39a', 0, 0, 0), shell: k => k.add(rbox(.13, .02, .11, .008), '#fff7e8', 0, 0, 0),
  coin: k => k.add(cyl(.1, .1, .03, .01, 14), P.yellow, 0, -.015, 0, { m: 'gold' }), heart: k => k.add(symGeo('heart', .12, .05, .02), '#ff7fae', 0, 0, 0, { m: 'gloss' }), star: k => k.add(symGeo('star', .13, .05, .02), '#9ed3ff', 0, 0, 0, { m: 'gloss' }), leaf: k => k.add(ball(.09, 8), '#9be0a0', 0, 0, 0, { s: [1, .16, .6] }), gold: k => k.add(ball(.09, 8), '#ffc861', 0, 0, 0, { s: [1, .16, .65] }), rust: k => k.add(ball(.09, 8), '#f59a5c', 0, 0, 0, { s: [1, .16, .65] }), petal: k => k.add(ball(.08, 8), '#ffc4dc', 0, 0, 0, { s: [1, .16, .7] }),
};
const made = {}, proto = k => made[k] ||= one(PROTO[k]);

export class Props {
  constructor(scene) { this.s = scene; this.L = []; }
  run(f, end) { const j = { f, end, t: 0 }; this.L.push(j); return j; } // f(time, dt) until it says false
  update(dt) { const L = this.L; if (!L.length) return; this.L = []; const keep = L.filter(j => { if (j.dead) return false; j.t += dt; if (j.f(j.t, dt) === false) { j.end?.(); return false; } return true; }); this.L = keep.concat(this.L); }
  clear() { const L = this.L; this.L = []; for (const j of L) j.end?.(); }
  // a little thing that flies, lands, hops once or twice and fades away
  bit(kind, p, v, life = 1, o = {}) { const m = typeof kind === 'string' ? proto(kind).clone() : kind, fl = o.floor ?? 0, g = o.g ?? 11, s0 = o.s || 1, sp = rnd(5, 10); m.position.set(...p); m.scale.setScalar(s0); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); this.s.add(m); let n = 0; const e = [...v];
    this.run((t, dt) => { const q = m.position; if (n < 3) { e[1] -= g * dt; q.x += e[0] * dt; q.y += e[1] * dt; q.z += e[2] * dt; m.rotation.x += sp * dt; m.rotation.z += sp * .6 * dt; if (q.y < fl + .04 && e[1] < 0) { q.y = fl + .04; n++; o.land?.(q, n); if (o.stop) n = 3; e[1] *= -.38; e[0] *= .5; e[2] *= .5; if (Math.abs(e[1]) < .5) n = 3; } } const k = (life - t) / .3; if (k < 1) m.scale.setScalar(Math.max(.001, k) * s0); return t < life; }, () => { m.parent?.remove(m); o.end?.(); }); return m; }
  burst(kinds, p, n, pow = 3, life = 1, o) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), r = rnd(.35, 1) * pow * .5; this.bit(pick(kinds), p, [Math.cos(a) * r, rnd(.6, 1.1) * pow, Math.sin(a) * r], life * rnd(.8, 1.2), o); } }
  // carry a thing along an arc to a place that may move: to() is asked every frame
  arc(m, to, dur, h, done, spin = 0) { const a = m.position.clone(), y0 = m.rotation.y; this.run(t => { const k = clamp(t / dur), u = k * k * (3 - 2 * k), b = to(); m.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(k * PI) * h, lerp(a.z, b.z, u)); m.rotation.y = y0 + spin * u; return k < 1; }, done); }
  // pick something up: it hops into her hands, she takes a look, and it goes into her bag
  scoop(q, m, done) { const c = m.clone(); c.position.copy(m.position); c.rotation.copy(m.rotation); c.scale.copy(m.scale); this.s.add(c); const s0 = c.scale.x, o = q.o, V = new THREE.Vector3(), at = (x, y, z) => { const r = o.rotation.y; return V.set(o.position.x + Math.cos(r) * x + Math.sin(r) * z, o.position.y + y, o.position.z - Math.sin(r) * x + Math.cos(r) * z); }, p0 = c.position.clone();
    this.run((t, dt) => { const k = clamp(t / .34), u = k * k * (3 - 2 * k), b = at(0, 1.72 + Math.sin(t * 5) * .03, .22); if (t < .95) { c.position.set(lerp(p0.x, b.x, u), lerp(p0.y, b.y, u) + Math.sin(k * PI) * .5, lerp(p0.z, b.z, u)); c.rotation.y += dt * 7; c.scale.setScalar(s0 * (1 + .25 * Math.sin(k * PI))); return; } const w = clamp((t - .95) / .32), e = at(.1, lerp(1.72, .72, w) + Math.sin(w * PI) * .35, lerp(.22, -.16, w)); c.position.copy(e); c.scale.setScalar(Math.max(.001, s0 * (1 - w * .85))); return w < 1; }, () => { c.parent?.remove(c); play('tap'); done?.(); }); }
  // blow out a candle: a deep breath, a puff of air that flies to it, and a curl of smoke
  blow(q, at, out) { const o = q.o, p = q.p, B = p.body, V = new THREE.Vector3(); let n = 0, s = 0; if (q.bl && !q.bl.dead) { q.bl.dead = 1; q.bl.out(); } const X0 = o.position.x, Z0 = o.position.z, put = () => { if (!s) { s = 1; out?.(); } }, J = this.run((t, dt) => { if (Math.hypot(o.position.x - X0, o.position.z - Z0) > .05) { put(); return false; } p.act = 'idle'; p.actT = undefined; p.expr = t > .2 && t < .6 ? 'closed' : 'joy'; B.rotation.x = t < .22 ? -.16 * t / .22 : t < .32 ? lerp(-.16, .34, (t - .22) / .1) : .34 * (1 - smooth(.6, .85, t)); if (t > .26 && n < 7 && t > .26 + n * .035) { n++; p.head.getWorldPosition(V); const r = o.rotation.y, x = V.x + Math.sin(r) * .46, y = V.y - .14, z = V.z + Math.cos(r) * .46, k = .34; this.bit('snow', [x, y, z], [(at.x - x) / k + rnd(-.3, .3), (at.y - y) / k + rnd(-.2, .2), (at.z - z) / k + rnd(-.3, .3)], k + .1, { g: 0, s: rnd(.35, .7), floor: -9 }); } if (t > .55 && !s) { put(); for (let i = 0; i < 4; i++) this.bit('smoke', [at.x, at.y + i * .05, at.z], [rnd(-.1, .1), .7 + i * .12, 0], 1 + i * .12, { g: 0, s: .6 + i * .2, floor: -9 }); } return t < .9; }, () => { B.rotation.x = 0; J.dead = 1; }); J.out = put; q.bl = J; return J; }
  // open a present: it shivers, the lid jumps off and lands beside it, light and treats come out, and at the end the box tidies itself away
  unwrap(box, { treats = ['heart', 'star', 'coin'], n = 22, pay, end } = {}) { const lid = box.getObjectByName('lid'), s0 = box.scale.x, y0 = box.position.y, ly = lid.position.y, glow = new THREE.Mesh(new THREE.CylinderGeometry(.34, .2, .85, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe48a', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); glow.position.y = .82; box.add(glow);
    let o = 0, n0 = 0, k0 = 0, vy = 0, lx = 0, sp = 0, down = 0; const sd = Math.random() < .5 ? -1 : 1, K = new THREE.Vector3();
    return this.run((t, dt) => { const p = box.position;
      if (t < .75) { const a = smooth(0, .6, t), w = Math.sin(t * 46) * .09 * a; box.rotation.z = w; lid.rotation.z = -w * 1.6; lid.position.y = ly + Math.abs(w) * .25; box.scale.set(s0 * (1 + .06 * a), s0 * (1 - .12 * a), s0 * (1 + .06 * a)); const i = Math.floor(t / .18); if (i !== k0) { k0 = i; play('tap'); } return; }
      const u = t - .75; if (!o) { o = 1; box.rotation.z = 0; vy = 5.4; play('pop'); play('whoosh'); pay?.(); }
      const q = 1 + Math.sin(Math.min(u / .5, 1) * PI) * .2; box.scale.set(s0 * (2 - q), s0 * q, s0 * (2 - q)); box.position.y = y0;
      if (!down) { vy -= 13 * dt; lid.position.y += vy * dt / s0; lx += dt * 1.15; lid.position.x = sd * lx / s0; lid.position.z = .12 * lx; sp += dt * 9; lid.rotation.set(0, sp * .4, -sd * sp); if (lid.position.y < .08 && vy < 0) { lid.position.y = .08; down = 1; lid.rotation.set(0, .5, -sd * .16); play('place'); this.burst(['petal'], [p.x + lid.position.x * s0, .1, p.z], 4, 1.4, .6); } }
      const g = smooth(0, .25, u) * (1 - smooth(1.5, 2.1, u)); glow.material.opacity = .13 * g; glow.scale.set(1, .4 + g * .7, 1); glow.rotation.y += dt;
      const m = Math.min(n, Math.floor(clamp((u - .04) / 1.1) * n)); while (n0 < m) { n0++; const a = rnd(0, TAU), v = rnd(.7, 1.9); this.bit(pick(treats), [p.x + rnd(-.12, .12), y0 + .5 * s0, p.z], [Math.cos(a) * v, rnd(4, 6), Math.sin(a) * v], rnd(1.3, 2)); if (n0 % 4 === 0) play('spark'); }
      if (u > 2.6) { const k = clamp((u - 2.6) / .4); box.scale.setScalar(Math.max(.001, s0 * (1 + .25 * Math.sin(k * PI) - k))); box.rotation.y += dt * 9 * k; return k < 1; }
    }, () => { box.remove(glow); glow.geometry.dispose(); glow.material.dispose(); box.rotation.set(0, 0, 0); box.scale.setScalar(s0); box.position.y = y0; lid.position.set(0, ly, 0); lid.rotation.set(0, 0, 0); box.visible = false; end?.(); }); }
}
