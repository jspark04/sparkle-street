// Things to ride around town: a scooter, a bike and a unicorn. Each is quicker than walking.
// Every ride is built round her: the grips sit where her hands are, the deck, saddle and pedals where her feet and seat are.
import { THREE, Kit, rbox, cyl, ball, cap, torus, symGeo } from './core.js';
import { PAL as P, cone, rainbowC as RB } from './models.js';

const PI = Math.PI, GOLD = '#ffd35c', HIP = .36, LEG = .37;
const HAND = { scoot: [.398, .652, .269], pedal: [.398, .652, .269], saddle: [.263, .584, .311] }; // where her hands are in each pose, from her feet up
const rod = (k, a, b, r, c, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz); k.add(cap(r, l, 8), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { ...o, rz: -Math.asin(dx / l), rx: Math.atan2(dz, dy) }); };
function wheel(r, tyre = '#fff', hub = P.rose, w = .24) { // rolls about x
  const k = new Kit(); k.add(torus(r * (1 - w), r * w, PI * 2, 22), tyre, 0, 0, 0, { ry: PI / 2 }); k.add(ball(r * .5, 12), hub, 0, 0, 0, { s: [.5, 1, 1] }); for (let i = 0; i < 3; i++) k.add(rbox(.02, r * 1.4, .03, .01), '#fff', 0, 0, 0, { rx: i * PI / 3 });
  const g = k.build(); g.userData.r = r; return g;
}
const spin = (g, list) => { g.userData.wheels = list; for (const w of list) g.add(w); };
const grips = (k, lift, [hx, hy, hz], bar, c1, c2) => { // a handlebar that runs through both of her hands, with streamers
  const y = lift + hy; rod(k, [-hx - .05, y, hz], [hx + .05, y, hz], .026, bar); for (const s of [-1, 1]) { k.add(cap(.04, .15, 10), P.rose, s * hx, y, hz, { rz: PI / 2 }); k.add(ball(.045, 10), P.rose, s * (hx + .11), y, hz); for (const [i, c] of [[0, c1], [1, c2]]) k.add(rbox(.018, .15, .018, .007), c, s * (hx + .13 + i * .03), y - .08, hz - i * .02, { rz: s * (.3 + i * .25) }); } return y;
};

function scooter(lift) {
  const k = new Kit(), top = lift, H = HAND.scoot, fz = .6, rz = -.52, r = .13; k.add(rbox(.36, .055, .9, .028), P.pink, 0, top - .028, -.03, { top: '#ffd3e4' }); k.add(rbox(.26, .012, .56, .005), '#fff', 0, top + .003, -.08); k.add(symGeo('star', .075, .02, .008), P.yellow, 0, top + .012, .2, { rx: -PI / 2 });
  k.add(rbox(.12, .05, .2, .02), P.pink, 0, top + .02, rz + .02, { rx: -.5 }); for (const s of [-1, 1]) { rod(k, [s * .075, r, fz], [s * .05, top + .16, fz - .07], .02, '#fff'); rod(k, [s * .07, r, rz], [s * .07, top - .03, rz + .14], .02, P.pink); }
  const y = grips(k, lift, H, '#fff', P.yellow, P.sky); rod(k, [0, top + .14, fz - .07], [0, y, H[2]], .03, '#fff'); k.add(ball(.05, 10), P.lav, 0, top + .15, fz - .07); k.add(ball(.042, 10), P.lav, 0, y, H[2]); k.add(symGeo('heart', .07, .05, .02), P.rose, 0, top + .3, fz - .085, { m: 'gloss', rx: -.35 });
  const g = new THREE.Group(); g.add(k.build()); const a = wheel(r), b = wheel(r); a.position.set(0, r, fz); b.position.set(0, r, rz); spin(g, [a, b]); return g;
}
function bike(lift) {
  const k = new Kit(), c = P.lav, H = HAND.pedal, r = .26, rear = [0, r, -.56], front = [0, r, .68], bb = [0, lift + .17, .26], seat = [0, lift + .2, -.05], head = [0, lift + .46, .47];
  rod(k, rear, seat, .028, c); rod(k, rear, bb, .026, c); rod(k, seat, bb, .03, c); rod(k, bb, head, .032, c); k.add(ball(.045, 10), c, ...head); for (const s of [-1, 1]) { rod(k, [s * .065, r, .68], [s * .04, head[1] - .02, head[2] + .01], .02, '#fff'); rod(k, [s * .06, r, -.56], [s * .03, seat[1], seat[2] - .05], .018, c); }
  const y = grips(k, lift, H, '#fff', P.yellow, P.mint); rod(k, head, [0, y, H[2]], .028, '#fff'); k.add(ball(.04, 10), '#fff', 0, y, H[2]);
  k.add(rbox(.2, .07, .3, .035), P.rose, 0, lift + .235, -.07, { top: '#ffa9c8' }); k.add(cyl(.105, .105, .03, .01, 20), '#fff', -.015, bb[1], bb[2], { rz: PI / 2 }); k.add(ball(.035, 8), P.yellow, 0, bb[1], bb[2], { s: [3.4, 1, 1] });
  k.add(rbox(.34, .2, .22, .05), P.cream, 0, r * 2 + .16, .74, { top: '#ffe9c4' }); k.add(symGeo('heart', .075, .04, .02), P.rose, 0, r * 2 + .16, .86, { m: 'gloss' }); k.add(ball(.07, 10), P.yellow, -.08, r * 2 + .29, .74); k.add(ball(.07, 10), P.pink, .07, r * 2 + .3, .76); k.add(ball(.05, 8), '#fff', .01, r * 2 + .31, .68);
  k.add(rbox(.5, .03, .04, .012), P.rose, 0, r * 2 + .03, -.56, { top: '#ffa9c8' }); k.add(rbox(.36, .028, .03, .01), '#fff', 0, .09, -.56); for (const s of [-1, 1]) rod(k, [s * .18, .09, -.56], [s * .06, r, -.56], .016, '#fff');
  const g = new THREE.Group(); g.add(k.build()); const a = wheel(r, '#fff', P.yellow, .2), b = wheel(r, '#fff', P.yellow, .2), l = wheel(.09, P.pink, '#fff'), t = wheel(.09, P.pink, '#fff'); a.position.set(...front); b.position.set(...rear); l.position.set(-.19, .09, -.56); t.position.set(.19, .09, -.56); spin(g, [a, b, l, t]);
  g.userData.pedals = [-1, 1].map(s => { const q = new Kit({ ao: false }); q.add(rbox(.11, .03, .12, .012), P.yellow, 0, -.016, 0); const m = q.build(); m.position.set(s * .1, bb[1], bb[2]); g.add(m); return m; }); g.userData.lift = lift; return g;
}
function pony(lift) { // big enough to carry her: she sits on its back with a leg each side and holds the gold handle
  const W = '#fffaf6', k = new Kit(), by = lift + .02, H = HAND.saddle, hy = by + .56, hz = .98; k.add(ball(.32, 24), W, 0, by, -.04, { s: [1, .84, 1.95] }); k.add(ball(.24, 18), W, 0, by + .3, .62, { s: [.78, 1.3, .8], rx: .7 }); k.add(ball(.27, 22), W, 0, hy, hz, { s: [.92, .9, 1.08] }); k.add(ball(.17, 16), '#ffdbe8', 0, hy - .09, hz + .23, { s: [1, .82, .9] });
  for (const s of [-1, 1]) { k.add(ball(.043, 10), P.dark, s * .157, hy + .07, hz + .2); k.add(ball(.015, 6), '#fff', s * .166, hy + .088, hz + .236); k.add(ball(.056, 8), '#ffb3cf', s * .2, hy - .05, hz + .12, { s: [.5, 1, 1] }); k.add(cone(.07, .17, .02, 10), W, s * .15, hy + .22, hz - .08); k.add(cone(.04, .1, .015, 8), '#ffdbe8', s * .15, hy + .23, hz - .06); k.add(ball(.022, 6), P.dark, s * .056, hy - .1, hz + .38); }
  k.add(cone(.062, .38, .02, 12), GOLD, 0, hy + .23, hz + .08, { rx: .32, m: 'gold' }); RB.slice(0, 6).forEach((c, i) => k.add(ball(.115 - i * .008, 10), c, 0, hy + .22 - i * .105, hz - .14 - i * .068 - (i > 2 ? .025 : 0)));
  [P.lav, P.pink, P.sky, P.yellow, P.mint].forEach((c, i) => k.add(ball(.13 - i * .014, 10), c, 0, by + .12 - i * .12, -.68 - i * .07)); k.add(ball(.31, 20), P.rose, 0, by + .05, -.06, { s: [1.06, .8, .92], top: '#ffa9c8' }); k.add(torus(.33, .024, PI * 2, 28), P.yellow, 0, by + .01, .26, { s: [1, .87, 1], m: 'gold' }); k.add(symGeo('heart', .07, .04, .02), '#fff', .335, by + .05, -.06, { ry: PI / 2 }); k.add(symGeo('heart', .07, .04, .02), '#fff', -.335, by + .05, -.06, { ry: -PI / 2 });
  const y = lift + H[1], z = H[2]; rod(k, [-H[0] - .04, y, z], [H[0] + .04, y, z], .028, P.yellow, { m: 'gold' }); for (const s of [-1, 1]) { rod(k, [s * .14, by + .2, z + .08], [s * .17, y, z], .024, P.yellow, { m: 'gold' }); k.add(ball(.042, 10), P.rose, s * (H[0] + .06), y, z); rod(k, [s * (H[0] - .02), y, z + .01], [s * .15, hy - .1, hz + .22], .012, P.rose); }
  const g = new THREE.Group(), body = k.build(); g.add(body); g.userData.body = body; g.userData.legs = [];
  for (const [x, zz] of [[-.17, .36], [.17, .36], [-.17, -.42], [.17, -.42]]) { const q = new Kit(), l = by - .14; q.add(cyl(.092, .08, l, .03, 14), W, 0, -l, 0); q.add(cyl(.088, .096, .11, .03, 14), GOLD, 0, -l, 0, { m: 'gold' }); const m = q.build(), p = new THREE.Group(); p.add(m); p.position.set(x, by - .14, zz); g.add(p); g.userData.legs.push(p); }
  return g;
}
// sp: how many times walking speed; lift: how far the ride raises her feet; pose: how she holds on
export const RIDES = {
  scooter: { w: 'scooter', sp: 1.7, lift: .2, pose: 'scoot', b: () => scooter(.2) },
  bike: { w: 'bike', sp: 1.95, lift: .3, pose: 'pedal', b: () => bike(.3) },
  pony: { w: 'unicorn', sp: 2.2, lift: .7, pose: 'saddle', b: () => pony(.7) },
};
export function rideTick(g, k, dt, v, p) { // v: speed over the ground; p: her body, so the pedals stay under her feet
  const u = g.userData; if (u.wheels) for (const w of u.wheels) w.rotation.x += v * dt / w.userData.r; u.ph = (u.ph || 0) + v * dt * 2.1;
  if (u.pedals && p) u.pedals.forEach((m, i) => { const a = p.legs[i].rotation.x; m.position.y = u.lift + HIP - LEG * Math.cos(a); m.position.z = -LEG * Math.sin(a); m.rotation.x = a * .3; });
  if (k === 'pony') { const s = v > .2 ? 1 : 0; u.legs.forEach((l, i) => { l.rotation.x = Math.sin(u.ph + (i === 0 || i === 3 ? 0 : PI)) * .6 * s; }); u.body.position.y = Math.abs(Math.sin(u.ph)) * .05 * s; return u.body.position.y; }
  return 0;
}
