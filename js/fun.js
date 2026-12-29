// Things to play with around town: what she does with each thing she walks up to, and the playground in the park.
import { THREE, Kit, rbox, ball, cap, torus, cyl, symGeo, taper, bounce, popIn, rnd, clamp, lerp, smooth, TAU } from './core.js';
import { ITEMS, PAL as P, cone, coneRoof, rainbowC } from './models.js';
import { PLACES } from './world.js';
import { play, say } from './audio.js';
import { word, sparkle, giveHearts, itemThumb, thumb } from './ui.js';
const PI = Math.PI;

// a spot on a thing, given in the thing's own space, as a place in the world
const loc = (e, x, y, z) => { const o = e.o, s = e.sc || 1, a = o.rotation.y, c = Math.cos(a), n = Math.sin(a); return [o.position.x + (x * c + z * n) * s, y * s, o.position.z + (z * c - x * n) * s]; };
const put = (q, e, x, y, z, yaw = 0, pitch = 0, dy = 0) => { const p = loc(e, x, y, z); q.o.position.set(p[0], p[1] + dy, p[2]); q.o.rotation.set(pitch, e.o.rotation.y + yaw, 0, 'YXZ'); };
const rel = (q, x, y, z) => { const o = q.o, a = o.rotation.y, c = Math.cos(a), n = Math.sin(a); return [o.position.x + x * c + z * n, o.position.y + y, o.position.z + z * c - x * n]; };
const face = (q, e, dt) => { const o = q.o, a = Math.atan2(e.o.position.x - o.position.x, e.o.position.z - o.position.z) - o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 10); };
const turn = (q, yaw, dt) => { const a = yaw - q.o.rotation.y; q.o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); };
const every = (s, k, t, per, fn) => { const n = Math.floor(t / per); if (n !== s[k]) { s[k] = n; fn(n); } }, once = (s, k, ok, fn) => { if (ok && !s[k]) { s[k] = 1; fn(); } };
const along = (pts, k) => { const n = pts.length - 1, len = []; let tot = 0; for (let i = 0; i < n; i++) tot += len[i] = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); let d = clamp(k) * tot; for (let i = 0; i < n; i++) { if (d <= len[i] || i === n - 1) { const u = len[i] ? Math.min(1, d / len[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u), Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])]; } d -= len[i]; } };

// ---------- what she does with each kind of thing ----------
const swing = (e, F, seat, o = {}) => ({ w: 'swing', reach: o.reach || 2, at: o.at || [0, 1.35], start(q, s) { s.g = seat(q); play('pop'); },
  tick(q, t, dt, s) { const g = s.g, v = Math.sin(t * 2.3), a = v * Math.min(g.max, .2 + t * .22), L = g.len + .3; g.node.rotation.x = a; put(q, e, g.x, g.py - L * Math.cos(a), -L * Math.sin(a), 0, a); q.p.act = 'swing'; q.p.sway = a; q.p.expr = 'joy'; if (v < -.95 && s.v >= -.95 && t > 3 && (s.c = (s.c || 0) + 1) % 2) play('whee'); s.v = v; } });
const slide = (e, F, c) => ({ w: 'slide', reach: c.reach, at: [c.lad[0] - .2, c.side], tick(q, t, dt, s) {
  let u = t % (c.up + c.down + c.back + 1.15); q.p.expr = 'joy';
  if (u < c.up) { const k = u / c.up; put(q, e, lerp(c.lad[0], c.top[0], smooth(.6, 1, k)), c.top[1] * smooth(0, .85, k), 0, PI / 2); q.p.act = 'walk'; s.w = 0; }
  else if ((u -= c.up) < .35) { put(q, e, c.pts[0][0], c.pts[0][1], 0, PI / 2 - .55, 0, -.22); q.p.act = 'whee'; }
  else if ((u -= .35) < c.down) { const [x, y] = along(c.pts, (u / c.down) ** 1.7); put(q, e, x, y, 0, PI / 2 - .55, 0, -.22); q.p.act = 'whee'; if (!s.w) { s.w = 1; play('whee'); play('whoosh'); } }
  else if ((u -= c.down) < .8) { put(q, e, c.out, 0, 0, PI / 2 * (1 - smooth(0, .3, u))); q.p.act = 'cheer'; if (s.w === 1) { s.w = 2; F.spark(q.o.position, 1, 8, ['star', 'heart'], 170); } }
  else { const [x, z, a] = along([[c.out, 0], [c.out, c.side], [c.lad[0], c.side], [c.lad[0], 0]], (u - .8) / c.back); put(q, e, x, 0, z, a); q.p.act = 'walk'; } } });
const smell = (e, F) => ({ w: 'smell', reach: 1.5, at: [.8, .15], tick(q, t, dt, s) { const k = smooth(.2, .7, t) * (1 - smooth(1.9, 2.4, t)); turn(q, -.5, dt); q.o.rotation.order = 'YXZ'; q.o.rotation.x = .15 * k; q.o.rotation.z = .3 * k; q.p.act = 'pose'; q.p.expr = t > .7 ? 'joy' : 'smile'; once(s, 'a', t > .8, () => { F.spark(e.o.position, .7, 8, ['flower', 'heart'], 150); play('spark'); }); return t < 2.7; } });
const shake = (e, F) => ({ w: 'shake', reach: 1.7, at: [.95, .3], tick(q, t, dt, s) { turn(q, -.4, dt); q.p.act = 'cheer'; every(s, 'k', t + .5, .9, n => { if (n && n < 3) { bounce(e.o, .1); F.town.shake(e.o); play('pop'); } }); return t < 2.4; } });
const knock = (e, F) => ({ w: 'knock', reach: e.d.f / 2 + .9, tick(q, t, dt, s) { if (t < 1.1) face(q, e, dt); else turn(q, 0, dt); q.p.act = t < 1.1 ? 'knock' : t < 2.6 ? 'wave' : 'idle'; once(s, 'a', t > .25, () => play('knock')); once(s, 'b', t > 1.2, () => { say('Hello!'); bounce(e.o, .04); F.spark(loc(e, 0, 1, e.d.f / 2 - .4), 0, 8, ['heart', 'star'], 160); play('spark'); }); return t < 3; } });
const BE = {
  bench: (e, F) => ({ w: 'sit', at: [0, 1.05], start() { for (const f of Object.values(F.town.people)) if (!f.me && Math.hypot(f.o.position.x - e.o.position.x, f.o.position.z - e.o.position.z) < 7) f.p.wave(1.8); play('pop'); }, tick(q, t) { put(q, e, 0, .525, .06, 0, 0, -.3); q.p.act = 'sit'; q.p.sway = Math.sin(t * 3) * .3; } }),
  swing: (e, F) => swing(e, F, () => ({ node: e.o.children[e.o.children.length - 1], x: 0, py: 1.95, len: 1.425, max: .75 })),
  slide: (e, F) => slide(e, F, { lad: [-1.45, 0], top: [-.78, 1.42], pts: [[-.45, 1.38], [-.1, 1.22], [.45, .6], [.9, .22], [1.35, .16]], out: 1.85, side: 1.05, up: .9, down: .9, back: 1.5, reach: 2.3 }),
  tramp: (e, F) => ({ w: 'jump', at: [0, 1.3], tick(q, t, dt, s) { const n = Math.floor(t / 1.05), u = t / 1.05 - n, h = 4 * Math.min(1.7, .8 + n * .25) * u * (1 - u), a = n % 3 === 2 ? -u * TAU : 0, p = loc(e, 0, .52, 0), y = e.o.rotation.y; q.o.position.set(p[0] - Math.sin(y) * .75 * Math.sin(a), p[1] + h + .75 - .75 * Math.cos(a), p[2] - Math.cos(y) * .75 * Math.sin(a)); q.o.rotation.set(a, y, 0, 'YXZ'); q.p.act = 'cheer'; q.p.expr = 'joy'; if (n !== s.n) { s.n = n; play('boing'); bounce(e.o, .07); if (n % 3 === 2) play('whee'); } } }),
  pool: (e, F) => ({ w: 'swim', reach: 2.7, at: [0, 2.2], start() { play('splash'); }, tick(q, t, dt, s) { const a = t * .8, x = .1 + Math.cos(a) * .85, z = .38 + Math.sin(a) * .4; put(q, e, x, .33, z, Math.sin(t * .9) * .7, .1, -.66 + Math.sin(t * 3) * .03); q.p.act = 'swim'; q.p.expr = 'joy'; every(s, 'r', t, .6, () => { const p = loc(e, x, .36, z); F.ring(p[0], p[1], p[2], .7); }); every(s, 'sp', t, 3.2, () => { play('splash'); F.spark(q.o.position, .9, 6, ['dot'], 150); }); } }),
  sand: (e, F) => ({ w: 'dig', reach: 2, at: [0, 1.6], start(q, s) { s.c = F.prop('castle'); }, tick(q, t, dt, s) { put(q, e, -.08, .18, .22, 0, 0, -.3); q.p.act = 'dig'; q.p.low = 1; every(s, 'd', t, .8, n => { if (n) { play('brush'); F.spark(q.o.position, .45, 2, ['dot'], 80); } }); const c = s.c, p = loc(e, .5, .17, .52); c.visible = true; c.position.set(p[0], p[1], p[2]); c.scale.setScalar(clamp((t % 9) / 6.5, .01, 1) * (e.sc || 1)); every(s, 'cc', t + 2.5, 9, n => { if (n) { play('spark'); F.spark(c.position, .5, 9, ['star'], 150); word('castle'); } }); }, stop(q, s) { s.c.visible = false; } }),
  picnic: (e, F) => ({ w: 'eat', reach: 2, at: [0, 1.6], start() { word('yum'); }, tick(q, t, dt, s) { put(q, e, -.05, .06, .12, 0, 0, -.3); q.p.act = 'eat'; q.p.low = 1; every(s, 'm', t, 1.3, n => { if (n) { play('munch'); F.spark(rel(q, 0, .95, .4), 0, 2, ['dot'], 60); } }); } }),
  cake: (e, F) => ({ w: 'eat', at: [1.5, .1], tick(q, t, dt, s) { turn(q, -.45, dt); q.p.act = t < .5 ? 'knock' : t < 2.9 ? 'eat' : 'cheer'; every(s, 'm', t + .3, .9, n => { if (n && n < 4) { play('munch'); bounce(e.o, .04); F.spark(rel(q, 0, .95, .4), 0, 3, ['dot'], 70); } }); once(s, 'a', t > 3, () => { word('yum'); play('spark'); F.spark(q.o.position, 1.5, 8, ['heart'], 170); }); return t < 4.2; } }),
  ice: (e, F) => ({ w: 'ice', at: [1.5, .1], start(q, s) { s.c = F.prop('treat'); play('pop'); }, tick(q, t, dt, s) { turn(q, -.45, dt); const c = s.c, a = loc(e, .3, 1.35, .3), b = rel(q, -.13, .76, .42), k = smooth(.1, .8, t); c.visible = t < 3.2; c.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * PI) * .3, lerp(a[2], b[2], k)); c.rotation.y = q.o.rotation.y; c.scale.setScalar([1, .8, .55, .3][clamp(Math.floor((t - .4) / .8), 0, 3)]); q.p.act = t < .8 ? 'idle' : t < 3.2 ? 'eat' : 'cheer'; every(s, 'm', t - .4, .8, n => { if (n > 0 && n < 4) play('munch'); }); once(s, 'a', t > 3.2, () => { word('yum'); play('spark'); F.spark(q.o.position, 1.5, 8, ['heart'], 170); }); return t < 4.3; }, stop(q, s) { s.c.visible = false; } }),
  tent: (e, F) => ({ w: 'hide', reach: 2, at: [0, 1.7], tick(q, t, dt, s) { const u = Math.max(0, t - .5) % 3.6, k = t < .5 ? 0 : smooth(1.2, 1.5, u) - smooth(3.3, 3.6, u); put(q, e, 0, 0, lerp(.15, .72, k), 0, 0, -.3); q.o.visible = t < .5 || k > .03; q.p.low = 1; q.p.act = k > .8 ? 'wave' : 'sit'; q.p.expr = 'joy'; every(s, 'p', Math.max(0, t - .5) + 2.4, 3.6, n => { if (n) { play('pop'); if (n === 1) say('Peekaboo!'); F.spark(loc(e, 0, 1, .8), 0, 6, ['star'], 140); } }); }, stop(q) { if (q) q.o.visible = true; } }),
  bow: (e, F) => ({ w: 'wow', reach: 2.3, at: [0, 1.6], start() { play('spark'); }, tick(q, t, dt, s) { if (t < .5) face(q, e, dt); else q.o.rotation.y += dt * 5.5 * smooth(.5, .9, t) * (1 - smooth(2.2, 2.7, t)); q.p.act = 'cheer'; q.p.expr = 'joy'; every(s, 'k', t, .22, () => { const a = rnd(PI); F.spark(loc(e, Math.cos(a) * 1.2, .15 + Math.sin(a) * 1.2, 0), 0, 3, ['star', 'spark', 'heart'], 110); }); once(s, 'a', t > 1.4, () => play('spark')); return t < 3; } }),
  fly: (e, F) => ({ w: 'fly', reach: 2.1, at: [0, 1.5], start(q, s) { s.m = e.o.children[0]; F.fly = null; q.p.legs.forEach(l => { l.visible = false; }); play('whoosh'); }, tick(q, t, dt, s) { const u = t % 13, H = 3.4 * (smooth(.4, 4.4, u) - smooth(7.4, 11.4, u)), m = s.m; m.position.y += H; s.H = H; put(q, e, 0, m.position.y + .58, 0); q.o.scale.setScalar(.72); q.p.act = H > 2.6 ? 'wave' : 'ride'; q.p.expr = 'joy'; once(s, 'a', H > 3, () => { play('spark'); word('up'); }); }, stop(q, s) { F.fly = { m: s.m, off: s.H || 0 }; } }),
  pond: (e, F) => ({ w: 'duck', reach: 2.3, at: [1.95, .2], tick(q, t, dt, s) { turn(q, -.55, dt); q.p.act = t < 1.6 ? 'wave' : 'idle'; q.p.expr = 'joy'; every(s, 'r', t, .55, () => { const p = loc(e, rnd(-.7, .7), .13, rnd(-.5, .5)); F.ring(p[0], p[1], p[2], .45); }); once(s, 'a', t > .5, () => play('duck')); once(s, 'b', t > 1.4, () => { play('splash'); F.spark(e.o.position, .3, 6, ['dot'], 130); }); return t < 3.4; } }),
  snow: (e, F) => ({ w: 'hug', reach: 1.6, at: [.9, .5], tick(q, t, dt, s) { put(q, e, .62, 0, .14, -.45); q.o.rotation.z = .14 * smooth(.2, .6, t); q.p.act = 'hug'; q.p.expr = 'joy'; once(s, 'a', t > .6, () => { bounce(e.o, .07); play('heart'); F.spark(loc(e, .2, 1.3, .2), 0, 8, ['heart'], 150); }); return t < 2.8; } }),
  mail: (e, F) => ({ w: 'mail', reach: 1.5, at: [.95, .3], start(q, s) { s.c = F.prop('letter'); play('pop'); bounce(e.o, .1); }, tick(q, t, dt, s) { if (t < 1.2) face(q, e, dt); else turn(q, -.3, dt); const c = s.c, a = loc(e, 0, 1.05, .2), b = rel(q, 0, .85, .45), k = smooth(.5, 1.5, t); c.visible = t < 2.6; c.position.set(lerp(a[0], b[0], k), lerp(a[1] + smooth(0, .5, t) * .7, b[1], k), lerp(a[2], b[2], k)); c.rotation.y = q.o.rotation.y + PI + (1 - k) * 6; q.p.act = t < 1.5 ? 'idle' : 'cheer'; once(s, 'a', t > 1.5, () => { play('heart'); F.spark(q.o.position, 1.2, 8, ['heart'], 160); }); return t < 3; }, stop(q, s) { s.c.visible = false; } }),
  kennel: (e, F) => ({ w: 'pet', reach: 1.9, at: [1.25, .6], tick(q, t, dt, s) { turn(q, -.6, dt); q.o.position.y = -.3; q.p.low = 1; q.p.act = 'pet'; once(s, 'a', t > .5, () => { const m = F.town.mine; if (m) m.joy = 1.6; play('dog'); F.spark(loc(e, 0, .6, .7), 0, 7, ['heart'], 140); }); return t < 3.2; } }),
  lamp: (e, F) => ({ w: 'spin', reach: 1.4, at: [.8, .1], start() { play('spark'); }, tick(q, t) { const a = t * 2.7; put(q, e, Math.cos(a) * .72, 0, Math.sin(a) * .72, -a, 0); q.o.rotation.z = -.16; q.p.act = 'walk'; q.p.expr = 'joy'; return a < TAU; } }),
  sun: (e, F) => ({ w: 'nap', reach: 2, at: [.6, 1.5], tick(q, t, dt, s) { put(q, e, .55, .3, .9, 0, -PI / 2); q.p.act = 'lie'; q.p.expr = 'closed'; once(s, 'a', t > 2, () => word('zzz', 'z z z')); } }),
  pet: (e, F) => ({ w: 'pet', reach: 1.5, at: () => [e.o.position.x + .95, e.o.position.z + .25], start() { if (e.pet) { e.pet.path = []; e.pet.wait = 5; } }, tick(q, t, dt, s) { turn(q, -.6, dt); q.o.position.y = -.3; q.p.low = 1; q.p.act = 'pet'; q.p.expr = 'joy'; if (e.pet) { const c = rel(q, -.78, 0, .3), o = e.o.position, k = Math.min(1, dt * 5); e.pet.path = []; e.pet.wait = 1.5; o.x += (c[0] - o.x) * k; o.z += (c[2] - o.z) * k; } once(s, 'a', t > .5, () => { if (e.pet) e.pet.joy = 1.6; play(e.it.t in { panda: 1, drag: 1 } ? 'bun' : e.it.t); F.spark(e.o.position, .7, 7, ['heart'], 140); }); return t < 3.2; } }),
  rose: smell, bush: smell, mush: smell, tree: shake, pine: shake, palm: shake, house: knock, blue: knock, pink: knock, castle: knock,
};

// ---------- the big pieces of the playground ----------
const TP = [[-.25, 2.12], [.4, 1.95], [1.3, 1.2], [2.3, .52], [3.1, .24], [3.7, .18]];
function tower() {
  const k = new Kit(); for (const x of [-1.5, -.3]) for (const z of [-.6, .6]) { k.add(cap(.08, 2.1, 10), P.sky, x, 1.1, z); k.add(cap(.05, 1.6, 8), P.white, x, 2.92, z); } k.add(rbox(1.5, .12, 1.5, .05), P.yellow, -.9, 2.05, 0);
  for (let i = 0; i < 6; i++) k.add(cap(.05, .8, 8), P.white, -1.74, .3 + i * .32, 0, { rx: PI / 2 }); for (const z of [-.45, .45]) k.add(cap(.05, 2, 8), P.pink, -1.74, 1.05, z); for (const z of [-.68, .68]) k.add(rbox(1.3, .09, .09, .03), P.pink, -.9, 2.62, z);
  coneRoof(k, 1.2, 1.05, 3.75, P.lav, undefined, -.9, 0); k.add(cyl(.03, .03, .6, .01, 8), P.white, -.9, 4.75, 0); k.add(rbox(.5, .32, .04, .02), P.rose, -.63, 5.15, 0); const pts = TP.map(p => [p[0], p[1], 0]);
  for (let j = -3; j <= 3; j++) k.add(taper(pts.map(p => [p[0], p[1] + (Math.abs(j) === 3 ? .17 : 0), j * .13]), [.09, .09], { seg: 30, sides: 8 }), Math.abs(j) === 3 ? P.rose : j % 2 ? P.pink : '#ffc5da', 0, 0, 0, { m: 'gloss' });
  for (const [x, h] of [[1.3, 1.05], [2.3, .4]]) for (const z of [-.3, .3]) k.add(cap(.05, h, 8), P.sky, x, h / 2 + .05, z); return k.build();
}
function swings() {
  const k = new Kit(); for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(cap(.09, 2.9, 10), z > 0 ? P.pink : P.sky, s * 2.75, 1.42, z * .55, { rx: -z * .36 }); k.add(cap(.1, 5.5, 10), P.yellow, 0, 2.82, 0, { rz: PI / 2 }); const o = k.build();
  o.userData.seats = [-1.65, 0, 1.65].map((x, i) => { const q = new Kit({ ao: false }); for (const s of [-1, 1]) q.add(cyl(.022, .022, 2.2, .005, 8), P.white, s * .3, -2.2); q.add(rbox(.8, .1, .36, .04), [P.rose, P.mint, P.lav][i], 0, -2.22); const m = q.build(); m.position.set(x, 2.8, 0); o.add(m); return m; }); return o;
}
function round() {
  const k = new Kit(); k.add(cyl(.5, .62, .16, .05, 24), P.lav); const o = k.build(), q = new Kit({ ao: false }); q.add(cyl(1.5, 1.5, .12, .05, 44), P.pink, 0, .14, 0, { top: '#ffc5da' });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; q.add(ball(.2, 12), [P.yellow, P.mint, P.sky, P.lav, P.white, P.peach][i], Math.sin(a) * 1.12, .25, Math.cos(a) * 1.12, { s: [1.5, .12, 1.5] }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; q.at(Math.sin(a) * .95, .26, Math.cos(a) * .95, a); q.add(torus(.33, .045, PI, 16), [P.sky, P.yellow, P.mint][i]); q.at(); } q.add(cyl(.12, .15, 1, .04, 16), P.white, 0, .2, 0); q.add(ball(.2, 14), P.yellow, 0, 1.3, 0, { m: 'gold' }); const sp = q.build(); o.add(sp); o.userData.spin = sp; return o;
}
const ballModel = () => { const k = new Kit({ ao: false }); for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(.38, 5, 12, i / 6 * TAU, TAU / 6 + .01), i % 2 ? '#ffffff' : rainbowC[i], 0, 0, 0, { m: 'gloss' }); return k.build(); };
const PROP = {
  treat() { const k = new Kit({ ao: false }); k.add(cone(.1, .28, .03, 14), '#e9b679', 0, .28, 0, { rx: PI }); k.add(ball(.13, 14), '#ffb1cf', 0, .34, 0, { m: 'gloss' }); k.add(ball(.1, 12), P.cream, 0, .5, 0, { m: 'gloss' }); k.add(ball(.04, 8), '#ff5f7f', 0, .61, 0, { m: 'gloss' }); return k.build(false); },
  letter() { const k = new Kit({ ao: false }); k.add(rbox(.4, .27, .04, .02), '#fff', 0, 0, 0); k.add(symGeo('heart', .08, .04, .01), P.rose, 0, 0, .02); return k.build(false); },
  castle() { const k = new Kit({ ao: false }), c = '#ffdca0'; k.add(cyl(.2, .25, .32, .03, 16), c); for (let i = 0; i < 4; i++) k.add(rbox(.1, .1, .1, .02), c, Math.sin(i * PI / 2) * .15, .36, Math.cos(i * PI / 2) * .15); k.add(cone(.13, .22, .04, 12), c, 0, .32, 0); k.add(cyl(.012, .012, .26, .004, 6), '#fff', 0, .5, 0); k.add(rbox(.14, .09, .02, .01), P.rose, .08, .71, 0); return k.build(false); },
};

export class Fun {
  constructor(town) { this.town = town; this.fixedE = []; this.blocks = []; this.got = new Set(); this.rings = []; this.props = {}; this.t = 0; this.cur = this.out = this.fly = null; this.park(); }
  // what she can do with a thing she placed (or a fixed piece of the same kind)
  for(e) { const f = BE[e.it.t] || (e.d?.pet ? BE.pet : null); return f ? this.wrap(e, f(e, this), e.it.t) : undefined; }
  wrap(e, c, type, pic) {
    const F = this, d = e.d ? (e.d.f > 1 ? Math.max(1, e.d.f - 1) : 1) / 2 + .7 : 1.2; let s;
    const A = Array.isArray(c.at) ? c.at : [0, d]; return { reach: Math.max((c.reach || 1.9) * Math.max(1, (e.sc || 1) * .85), Math.hypot(A[0], A[1]) * (e.sc || 1) + .85), at: () => { if (typeof c.at === 'function') return c.at(); const p = loc(e, A[0], 0, A[1]); return [p[0], p[2]]; }, act: () => [pic ? pic() : itemThumb(type), c.w],
      start(q) { s = { p0: q.o.position.clone() }; s.p0.y = 0; F.cur = { e, s }; F.out = null; q.p.body.position.x = q.p.body.position.z = 0; c.start?.(q, s); },
      tick(dt, q, _, t) { q.o.position.copy(s.p0); const r = c.tick(q, t, dt, s); if (t < .4) { const k = smooth(0, .4, t), p = q.o.position; p.set(lerp(s.p0.x, p.x, k), p.y * k + Math.sin(k * PI) * .4, lerp(s.p0.z, p.z, k)); } if (!s.paid && t > 1.2) { s.paid = 1; F.reward(type, q); } return r; },
      stop(q) { c.stop?.(q, s); F.cur = null; if (q) F.leave(q, s); } };
  }
  leave(q, s) { // back to herself, with a little hop from where she was to where she stands
    const o = q.o, p = q.p, b = p.body, dx = o.position.x - s.p0.x, dz = o.position.z - s.p0.z, a = o.rotation.y, c = Math.cos(a), n = Math.sin(a); o.rotation.order = 'XYZ'; o.scale.setScalar(1); o.visible = true; p.low = 0; p.sway = 0; p.legs.forEach(l => { l.visible = true; });
    b.position.set(dx * c - dz * n, clamp(o.position.y, -.4, 2.5), dx * n + dz * c); this.out = b;
  }
  reward(type, q) { if (this.got.has(type)) return; this.got.add(type); const p = this.town.screen(q.o.position, 1.7); giveHearts(1, p.x, p.y); }
  spark(p, up, n, kinds, pow) { const v = Array.isArray(p) ? { x: p[0], y: p[1], z: p[2] } : p, q = this.town.screen(v, up); sparkle(q.x, q.y, n, kinds, pow); }
  ring(x, y, z, r = .7) { let m = this.rings.find(m => !m.visible); if (!m) { if (this.rings.length > 9) return; m = new THREE.Mesh(this.ringG ||= new THREE.RingGeometry(.84, 1, 30), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 2; this.town.scene.add(m); this.rings.push(m); } m.visible = true; m.position.set(x, y, z); m.userData.t = 0; m.userData.r = r; m.scale.setScalar(.01); }
  prop(n) { const m = this.props[n] ||= (m => (m.visible = false, this.town.scene.add(m), m))(PROP[n]()); m.scale.setScalar(1); m.rotation.set(0, 0, 0); return m; }
  // a piece that stays where it is: scenery she can use like the things she places
  fixed(type, x, z, ry = 0, sc = 1) {
    const T = this.town, d = ITEMS[type], o = T.clone(type); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(sc); o.userData.baseScale = sc; T.scene.add(o); const e = { t: 'fun', it: { t: type, x, z }, d, o, sc }, s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    e.box = [Math.min(s.x, 5.5), Math.max(s.y, .9), Math.min(s.z, 4)]; e.cy = e.box[1] / 2; e.use = this.for(e); e.tap = () => { bounce(o, .12); play(type === 'pond' ? 'splash' : 'pop'); word(d.w); if (type === 'tree' || type === 'bush') T.shake(o); }; if (o.userData.anim) T.anim.push(o.userData.anim);
    const f = Math.max(1, Math.round(d.f * sc)), dd = f > 1 ? Math.max(1, f - 1) : 1, q = Math.abs(Math.sin(ry)) > .7; this.solid(x, z, q ? dd : f, q ? f : dd); T.ents.push(e); this.fixedE.push(e); return e;
  }
  solid(x, z, w, d) { this.blocks.push([x, z, w, d]); this.town.block(x, z, w, d, 1); }
  own(o, x, z, box, w, use, pic) { const T = this.town; o.position.set(x, 0, z); T.scene.add(o); const e = { t: 'fun', it: { t: w, x, z }, o, box, cy: box[1] / 2 }; e.tap = () => { bounce(o, .06); play('pop'); word(w); }; e.use = this.wrap(e, use(e, this), w, pic); T.ents.push(e); return e; }
  park() { // the playground, the ball and the picnic
    const T = this.town, [cx, cz] = PLACES.play, k = new Kit({ ao: false }), pad = (x, z, r, c, s = 1) => k.add(cyl(r, r, .06, .025, 40), c, x, -.02, z, { s: [1, 1, s] });
    pad(cx - 3.6, cz - 2, 3.6, '#ffe9f2', .55); pad(cx + 3.8, cz - 1.8, 3.4, '#e4f3ff', .55); pad(cx, cz + 1.3, 2.3, '#fff3cf'); pad(cx + 4.5, cz + 2.5, 1.9, '#ece2ff'); pad(cx - 4.5, cz + 2.3, 2.2, '#fff0d8'); pad(PLACES.picnic[0], PLACES.picnic[1], 2, '#e9f8e4'); const g = k.build(false); g.children.forEach(m => { m.receiveShadow = true; }); T.scene.add(g);
    this.own(tower(), cx - 4.6, cz - 2, [5.6, 5, 1.8], 'slide', (e, F) => slide(e, F, { lad: [-2.15, 0], top: [-.9, 2.13], pts: TP, out: 4.15, side: 1.15, up: 1.3, down: 1.3, back: 2.3, reach: 3.3 }), () => itemThumb('slide')); this.solid(cx - 5.5, cz - 2, 2, 2); this.solid(cx - 3, cz - 2, 3, 1);
    const sw = this.own(swings(), cx + 3.8, cz - 1.8, [5.8, 3, 1.4], 'swing', (e, F) => swing(e, F, q => { const S = e.o.userData.seats, a = F.pickSeat ?? 1; return { node: S[a], x: S[a].position.x, py: 2.8, len: 2.17, max: .85 }; }, { reach: 3.1, at: () => { const me = T.people.me.o.position, S = e.o.userData.seats; let b = 1; S.forEach((m, i) => { if (Math.abs(e.o.position.x + m.position.x - me.x) < Math.abs(e.o.position.x + S[b].position.x - me.x)) b = i; }); F.pickSeat = b; return [e.o.position.x + S[b].position.x, e.o.position.z + 1.4]; } }), () => itemThumb('swing')); this.seats = sw.o.userData.seats; for (const s of [-1, 1]) this.solid(cx + 3.8 + s * 2.75, cz - 1.8, 1, 1);
    const rb = this.own(round(), cx, cz + 1.3, [3.1, 1.5, 3.1], 'spin', (e, F) => ({ w: 'spin', reach: 2.5, at: [0, 2.1], start() { play('pop'); }, tick(q, t, dt, s) { const R = F.rb; R.on = 1; const a = R.sp.rotation.y + 1.55; put(q, e, Math.sin(a) * 1.02, .26, Math.cos(a) * 1.02, a, 0, -.3); q.p.act = R.w > 1.7 ? 'whee' : 'sit'; q.p.expr = 'joy'; every(s, 'w', t + 2.5, 5, n => { if (n) play('whee'); }); } }), () => thumb('fun-round', round, { rx: .5 })); this.rb = { sp: rb.o.userData.spin, w: 0, on: 0 }; this.solid(cx, cz + 1.3, 3, 3);
    this.fixed('tramp', cx + 4.5, cz + 2.5, 0, 1.5); this.fixed('sand', cx - 4.5, cz + 2.3, 0, 1.6); this.fixed('bench', cx + 1.5, cz + 5.2); this.fixed('bench', cx + 6.3, cz + 5.4); this.fixed('picnic', PLACES.picnic[0], PLACES.picnic[1], 0, 1.3);
    const bo = ballModel(), [bx, bz] = PLACES.ball; bo.position.set(bx, .38, bz); T.scene.add(bo); const b = this.ball = { o: bo, vx: 0, vy: 0, vz: 0, cool: 0, home: [bx, bz] };
    const be = { t: 'fun', it: { t: 'ball' }, o: bo, box: [1, 1, 1], cy: .1, tap: () => { word('ball'); const me = T.people.me?.o.position; if (me && Math.hypot(me.x - bo.position.x, me.z - bo.position.z) < 1.6) this.kick(me, 6.5); else { b.vy = 3; play('boing'); } } };
    be.use = { reach: 1.5, at: () => { const me = T.people.me.o.position, p = bo.position, d = Math.hypot(me.x - p.x, me.z - p.z) || 1; return [p.x + (me.x - p.x) / d * .8, p.z + (me.z - p.z) / d * .8]; }, act: () => [thumb('fun-ball', ballModel, { zoom: .9 }), 'kick'], start: q => { this.kick(q.o.position, 7); q.p.cheer(.8); this.reward('ball', q); }, tick: () => false }; T.ents.push(be);
  }
  kick(from, v) { const b = this.ball, p = b.o.position; let dx = p.x - from.x, dz = p.z - from.z, d = Math.hypot(dx, dz); if (d < .05) { dx = rnd(-1, 1); dz = rnd(-1, 1); d = Math.hypot(dx, dz) || 1; } b.vx = dx / d * v; b.vz = dz / d * v; b.vy = v * .5; b.cool = .35; play('kick'); }
  update(dt) {
    const T = this.town; this.t += dt;
    for (const m of this.rings) if (m.visible) { const u = (m.userData.t += dt) / .9; if (u >= 1) m.visible = false; else { m.scale.setScalar(m.userData.r * (.25 + u * .75)); m.material.opacity = .8 * (1 - u); } }
    if (this.out) { const b = this.out.position, k = Math.exp(-dt * 11); b.x *= k; b.z *= k; if (Math.abs(b.x) + Math.abs(b.z) < .01) { b.x = b.z = 0; this.out = null; } }
    if (this.fly) { const f = this.fly; f.off *= Math.exp(-dt * 2.5); f.m.position.y += f.off; if (f.off < .01) this.fly = null; }
    const R = this.rb; R.w += ((R.on ? 2.9 : 0) - R.w) * Math.min(1, dt * (R.on ? .7 : .5)); R.sp.rotation.y += R.w * dt; R.on = 0;
    this.seats.forEach((m, i) => { if (!this.cur || this.cur.s.g?.node !== m) m.rotation.x += (Math.sin(this.t * 1.5 + i * 2.1) * .1 - m.rotation.x) * Math.min(1, dt * 3); });
    const b = this.ball, p = b.o.position, free = (x, z) => T.can({ pet: 1 }, x, z); b.cool -= dt;
    if (b.cool <= 0 && p.y < 1) { for (const q of Object.values(T.people)) { const o = q.o.position; if (Math.hypot(p.x - o.x, p.z - o.z) < .72 && !(q.me && T.hold)) { this.kick(o, q.me ? 6.5 : 3.5); if (q.me) this.reward('ball', q); break; } } if (b.cool <= 0) for (const q of T.pets) if (!q.held && Math.hypot(p.x - q.o.position.x, p.z - q.o.position.z) < .6) { this.kick(q.o.position, 3); break; } }
    const sp = Math.hypot(b.vx, b.vz); if (sp > .02 || p.y > .39 || b.vy) {
      b.vy -= 15 * dt; p.y += b.vy * dt; if (p.y < .38) { p.y = .38; b.vy = b.vy < -2 ? -b.vy * .5 : 0; } const nx = p.x + b.vx * dt, nz = p.z + b.vz * dt; if (free(nx, p.z)) p.x = nx; else b.vx *= -.7; if (free(p.x, nz)) p.z = nz; else b.vz *= -.7;
      if (p.y <= .39) { const k = Math.exp(-dt * 1.3); b.vx *= k; b.vz *= k; } if (sp > .02) b.o.rotateOnWorldAxis(V.set(b.vz / sp, 0, -b.vx / sp), sp * dt / .38); if (sp < .15 && p.y <= .39) b.vx = b.vz = 0;
      if (!free(p.x, p.z) || Math.hypot(p.x - b.home[0], p.z - b.home[1]) > 22) this.home();
    }
  }
  home() { const b = this.ball; b.o.position.set(b.home[0], .38, b.home[1]); b.vx = b.vy = b.vz = 0; popIn(b.o); }
  reset() { this.cur = this.out = this.fly = null; this.got.clear(); for (const m of this.rings) m.visible = false; for (const m of Object.values(this.props)) m.visible = false; this.rb.w = 0; this.home(); }
  block() { for (const b of this.blocks) this.town.block(...b, 1); }
}
const V = new THREE.Vector3();
