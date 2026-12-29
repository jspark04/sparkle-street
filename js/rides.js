// Things to ride around town: a scooter, a bike and a unicorn. Each is quicker than walking.
import { THREE, Kit, rbox, cyl, ball, cap, torus, symGeo } from './core.js';
import { PAL as P, cone, rainbowC as RB } from './models.js';

const PI = Math.PI, GOLD = '#ffd35c';
const tube = (k, a, b, r, c) => { const dy = b[1] - a[1], dz = b[2] - a[2]; k.add(cap(r, Math.hypot(dy, dz), 8), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { rx: Math.atan2(dz, dy) }); };
function wheel(r, tyre = '#fff', hub = P.rose) { // rolls about x
  const k = new Kit(); k.add(torus(r * .76, r * .24, PI * 2, 20), tyre, 0, 0, 0, { ry: PI / 2 }); k.add(ball(r * .5, 12), hub, 0, 0, 0, { s: [.5, 1, 1] }); for (let i = 0; i < 3; i++) k.add(rbox(.02, r * 1.4, .03, .01), '#fff', 0, 0, 0, { rx: i * PI / 3 });
  const g = k.build(); g.userData.r = r; return g;
}
const spin = (g, list) => { g.userData.wheels = list; for (const w of list) g.add(w); };

function scooter() {
  const k = new Kit(); k.add(rbox(.27, .06, .8, .03), P.pink, 0, .14, -.04, { top: '#ffd3e4' }); k.add(rbox(.2, .012, .5, .005), '#fff', 0, .175, -.1); k.add(cyl(.03, .03, .98, .01, 10), '#fff', 0, .13, .43, { rx: -.13 }); k.add(cap(.034, .4, 8), P.lav, 0, 1.1, .3, { rz: PI / 2 });
  for (const s of [-1, 1]) { k.add(ball(.055, 10), P.rose, s * .25, 1.1, .3); k.add(rbox(.02, .16, .02, .008), s > 0 ? P.yellow : P.sky, s * .27, 1.01, .3, { rz: s * .25 }); }
  k.add(symGeo('star', .1, .05, .02), P.yellow, 0, .72, .42, { m: 'gloss' }); k.add(rbox(.1, .1, .12, .03), P.pink, 0, .13, .43);
  const g = new THREE.Group(); g.add(k.build()); const a = wheel(.1), b = wheel(.1); a.position.set(0, .1, .44); b.position.set(0, .1, -.4); spin(g, [a, b]); return g;
}
function bike() {
  const k = new Kit(), c = P.lav, seat = [0, .7, -.2], crank = [0, .32, .02], head = [0, .78, .36], rear = [0, .3, -.46], front = [0, .3, .47];
  tube(k, rear, seat, .03, c); tube(k, seat, crank, .03, c); tube(k, crank, head, .03, c); tube(k, seat, head, .03, c); tube(k, rear, crank, .025, c); tube(k, head, front, .03, '#fff'); tube(k, head, [0, 1.02, .32], .028, '#fff');
  k.add(rbox(.2, .08, .32, .04), P.rose, 0, .76, -.22, { top: '#ffa9c8' }); k.add(cap(.032, .46, 8), '#fff', 0, 1.03, .32, { rz: PI / 2 }); for (const s of [-1, 1]) { k.add(ball(.055, 10), P.rose, s * .28, 1.03, .32); k.add(rbox(.02, .2, .02, .008), s > 0 ? P.yellow : P.mint, s * .3, .92, .32, { rz: s * .3 }); }
  k.add(rbox(.34, .2, .22, .05), P.cream, 0, .8, .56, { top: '#ffe9c4' }); k.add(symGeo('heart', .08, .04, .02), P.rose, 0, .8, .68, { m: 'gloss' }); k.add(ball(.07, 10), P.yellow, -.08, .93, .56); k.add(ball(.07, 10), P.pink, .07, .94, .58);
  k.add(ball(.06, 10), '#fff', 0, .32, .02, { s: [2.2, 1, 1] }); k.add(rbox(.3, .03, .03, .01), '#fff', 0, .2, -.46); k.add(rbox(.5, .03, .04, .012), P.rose, 0, .62, -.46, { top: '#ffa9c8' });
  const g = new THREE.Group(); g.add(k.build()); const a = wheel(.3, '#fff', P.yellow), b = wheel(.3, '#fff', P.yellow), l = wheel(.09, P.pink, '#fff'), r = wheel(.09, P.pink, '#fff'); a.position.set(...front); b.position.set(...rear); l.position.set(-.17, .09, -.46); r.position.set(.17, .09, -.46); spin(g, [a, b, l, r]); return g;
}
function pony() {
  const W = '#fffaf6', k = new Kit(); k.add(ball(.37, 22), W, 0, .68, 0, { s: [.86, .82, 1.32] }); k.add(ball(.2, 16), W, 0, .95, .36, { s: [.8, 1.25, .85], rx: .5 }); k.add(ball(.24, 20), W, 0, 1.2, .5, { s: [.92, .92, 1.05] }); k.add(ball(.15, 14), '#ffdbe8', 0, 1.12, .7, { s: [1, .85, .9] });
  for (const s of [-1, 1]) { k.add(ball(.036, 8), P.dark, s * .13, 1.25, .69); k.add(ball(.05, 8), '#ffb3cf', s * .17, 1.14, .62, { s: [.5, 1, 1] }); k.add(cone(.06, .15, .02, 10), W, s * .13, 1.38, .43); k.add(ball(.02, 6), P.dark, s * .05, 1.1, .84); }
  k.add(cone(.055, .34, .02, 12), GOLD, 0, 1.4, .56, { rx: .32, m: 'gold' }); RB.slice(0, 6).forEach((c, i) => k.add(ball(.1 - i * .006, 10), c, 0, 1.42 - i * .1, .4 - i * .075 - (i > 2 ? .03 : 0)));
  [P.lav, P.pink, P.sky, P.yellow].forEach((c, i) => k.add(ball(.11 - i * .012, 10), c, 0, .78 - i * .12, -.5 - i * .07)); k.add(rbox(.52, .09, .46, .04), P.rose, 0, .98, -.02, { top: '#ffa9c8' }); k.add(rbox(.6, .05, .1, .02), P.yellow, 0, .96, -.02); k.add(symGeo('heart', .07, .04, .02), '#fff', .27, .86, -.02, { ry: PI / 2 });
  const g = new THREE.Group(), body = k.build(); g.add(body); g.userData.body = body; g.userData.legs = [];
  for (const [x, z] of [[-.17, .3], [.17, .3], [-.17, -.3], [.17, -.3]]) { const q = new Kit(); q.add(cyl(.085, .075, .5, .03, 12), W, 0, -.5, 0); q.add(cyl(.08, .085, .1, .03, 12), GOLD, 0, -.52, 0, { m: 'gold' }); const m = q.build(), p = new THREE.Group(); p.add(m); p.position.set(x, .52, z); g.add(p); g.userData.legs.push(p); }
  return g;
}
const big = (g, s) => { g.scale.setScalar(s); g.userData.sc = s; return g; }; // she has a big head, so her rides are chunky too
// sp: how many times walking speed; lift: how high she sits; pose: how she holds on
export const RIDES = {
  scooter: { w: 'scooter', sp: 1.7, lift: .24, pose: 'scoot', b: () => big(scooter(), 1.4) },
  bike: { w: 'bike', sp: 1.95, lift: .6, pose: 'pedal', b: () => big(bike(), 1.35) },
  pony: { w: 'unicorn', sp: 2.2, lift: .9, pose: 'saddle', b: () => big(pony(), 1.35) },
};
export function rideTick(g, k, dt, v) { // v: speed over the ground
  const u = g.userData, sc = u.sc || 1; if (u.wheels) for (const w of u.wheels) w.rotation.x += v * dt / (w.userData.r * sc); u.ph = (u.ph || 0) + v * dt * 2.1;
  if (k === 'pony') { const s = v > .2 ? 1 : 0; u.legs.forEach((l, i) => { l.rotation.x = Math.sin(u.ph + (i === 0 || i === 3 ? 0 : PI)) * .7 * s; }); u.body.position.y = Math.abs(Math.sin(u.ph)) * .07 * s; u.body.rotation.x = Math.sin(u.ph * 2) * .04 * s; return u.body.position.y * sc; }
  return 0;
}
