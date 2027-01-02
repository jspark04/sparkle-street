// The way there. When she has something to find, she can see where it is without reading a word: little prints run over the ground from her feet
// to it, a big arrow bounces above it, and (in main.js) its picture waits at the edge of the screen; a tap on that walks her there.
import { THREE, Kit, cyl, cap, symGeo, clamp, TAU } from './core.js';
import { cone } from './models.js';

const PI = Math.PI, N = 15, GAP = .95, COL = { paw: '#ff7fae', heart: '#ff7fae', star: '#ffb52e', cross: '#ff5f6f' };
const flat = (k, r, c, x, z, sx = 1, sz = 1) => k.add(cyl(r, r, .012, .003, 18), c, x, 0, z, { s: [sx, 1, sz] });
const print = { // white underneath, so that it shows on grass, sand and stone alike
  paw(k) { for (const [g, c, y] of [[.05, '#ffffff', 0], [0, COL.paw, 1]]) { k.add(cyl(.17 + g, .17 + g, .012 + y * .012, .003, 20), c, 0, 0, .06, { s: [1.1, 1, .9] }); for (const [x, z] of [[-.2, -.1], [-.07, -.21], [.07, -.21], [.2, -.1]]) k.add(cyl(.068 + g, .068 + g, .012 + y * .012, .003, 14), c, x, 0, z); } },
  sym: n => k => { k.add(symGeo(n, .27, .012, .003), '#ffffff', 0, 0, 0, { rx: -PI / 2 }); k.add(symGeo(n, .2, .028, .006), COL[n], 0, .004, 0, { rx: -PI / 2 }); } };
const make = { paw: print.paw, heart: print.sym('heart'), star: print.sym('star'), cross(k) { for (const a of [-1, 1]) k.add(cap(.05, .34, 6), COL.cross, 0, 0, 0, { rx: PI / 2, rz: a * PI / 4, s: [1, 1, .3] }); } };
export const arrowModel = (c = '#ff5f93') => { const k = new Kit({ ao: false }); k.add(cyl(.17, .17, .55, .07, 18), c, 0, .55, 0, { m: 'gloss' }); k.add(cone(.42, .6, .08, 24), c, 0, .6, 0, { rx: PI, m: 'gloss' }); k.add(symGeo('heart', .11, .05, .02), '#ffffff', 0, .88, .17); return k.build(false); };

export function way(T) {
  const sets = {}, arrow = arrowModel(), ring = new THREE.Mesh(new THREE.RingGeometry(.62, .8, 40), new THREE.MeshBasicMaterial({ color: '#ff7fae', transparent: true, depthWrite: false, toneMapped: false })); ring.material.userData.own = 1; ring.rotation.x = -PI / 2; arrow.visible = ring.visible = false; T.scene.add(arrow, ring);
  let key = null, line = null, wait = 0, t = 0, on = 0, last = null, hint = null;
  const kind = k => sets[k] ||= Array.from({ length: N }, (_, i) => { const o = i ? sets0[k].clone() : sets0[k] = (q => { const m = new Kit({ ao: false }); q(m); return m.build(false); })(make[k]); o.visible = false; T.scene.add(o); return o; }), sets0 = {};
  T.hintAt = (x, z, k, secs, pic, o) => { hint = { x, z, k, t: secs, key: 'hint' + x + z, pic, ...o }; }; T.hintOff = () => { hint = null; }; T.goals ||= [];
  T.goal = () => { const ask = hint?.ask; if (ask) { if (hint.o) { hint.x = hint.o.position.x; hint.z = hint.o.position.z; hint.sx = hint.x; hint.sz = hint.z + 1.1; } return hint; } const j = T.job?.(); if (j) return j.fin || j.go || j.has || j.wait > 0 ? null : j.goal?.() || null; const a = T.asks?.goal?.(); if (a) return a; for (const f of T.goals) { const g = f(); if (g) return g; } return (hint && { ...hint, far: 1 }); };
  T.walkTo = g => { const m = T.people.me; if (!g || !m || T.hold) return false; const r = T.route(m.o.position, [g.sx ?? g.x, g.sz ?? g.z], true); if (!r) return false; m.path = r; m.wait = 3; T.follow = true; return true; };
  const plan = (g, p) => { const r = T.route(p, [g.sx ?? g.x, g.sz ?? g.z], true); line = r?.length ? [[p.x, p.z], ...r] : null; last = [g.x, g.z]; wait = .9; };
  return dt => { const me = T.people.me, g = me && T.live !== false ? T.goal() : null; t += dt; wait -= dt; if (hint && (hint.t -= dt) <= 0) hint = null; if (hint?.ask && g && (T.hold || Math.hypot(me.o.position.x - g.sx, me.o.position.z - g.sz) < (g.by || 1.5))) { const h = hint; hint = null; if (!T.hold) h.ask(h); return; }
    if (!g) { if (key) { key = null; line = null; on = 0; arrow.visible = ring.visible = false; for (const k in sets) for (const o of sets[k]) o.visible = false; } return; }
    const p = me.o.position; if (g.key !== key) { for (const k in sets) for (const o of sets[k]) o.visible = false; key = g.key; line = null; on = 0; wait = 0; } on = Math.min(1, on + dt * 1.6);
    // her place on the line: everything behind her is gone; when she wanders off, or it moves, a new line is drawn
    let off = 0; if (line) { let b = 1e9, bi = 0, bx = 0, bz = 0; for (let i = 0; i < line.length - 1; i++) { const [ax, az] = line[i], dx = line[i + 1][0] - ax, dz = line[i + 1][1] - az, u = clamp(((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz || 1)), x = ax + dx * u, z = az + dz * u, d = Math.hypot(p.x - x, p.z - z); if (d < b) { b = d; bi = i; bx = x; bz = z; } } off = b; if (b < 1.6) { line.splice(0, bi); line[0] = [bx, bz]; } }
    if (wait <= 0 && !T.hold && (!line || off > 1.6 || last && Math.hypot(last[0] - g.x, last[1] - g.z) > 1.5)) plan(g, p);
    const L = kind(g.k || 'heart'); let n = 0; if (line && !T.hold) { let s = .9, seg = 0, run = 0; for (; n < N && seg < line.length - 1;) { const [ax, az] = line[seg], dx = line[seg + 1][0] - ax, dz = line[seg + 1][1] - az, d = Math.hypot(dx, dz); if (s > run + d || d < 1e-4) { run += d; seg++; continue; } const u = (s - run) / d, side = g.k === 'paw' ? (n % 2 ? .13 : -.13) : 0, o = L[n], w = .5 + .5 * Math.sin(t * 5 - n * .8), k = on * (.82 + .3 * w) * clamp(s - .3) * (n > N - 4 ? (N - n) / 4 : 1); o.visible = k > .03; o.position.set(ax + dx * u + dz / d * side, .055 + w * .05, az + dz * u - dx / d * side); o.rotation.y = Math.atan2(-dx, -dz); o.scale.setScalar(Math.max(.01, k * 1.15 * (T.big || 1))); n++; s += GAP; } }
    for (; n < N; n++) L[n].visible = false;
    const far = clamp((T.cam.position.distanceTo(arrow.position) - 10) / 14), sc = on * (.8 + far * .9); arrow.visible = !g.noArrow && !T.hold; arrow.position.set(g.x, (g.y || 0) + (g.up ?? 1.2) + Math.abs(Math.sin(t * 3.4)) * .4, g.z + (g.dz || 0)); arrow.rotation.y = Math.sin(t * 1.7) * .5; arrow.scale.set(sc, sc * (1 - .08 * Math.cos(t * 6.8)), sc);
    ring.visible = g.sx !== undefined && !T.hold; if (ring.visible) { const u = t * .8 % 1; ring.position.set(g.sx, .05, g.sz); ring.scale.setScalar(.6 + u * .9); ring.material.opacity = (1 - u) * .8 * on; }
  };
}
