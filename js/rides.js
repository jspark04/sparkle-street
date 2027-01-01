// Things to ride around town: a scooter, a bike and a unicorn, and the magic rides that fly. Each is quicker than walking.
// Every ride is built round her: the grips sit where her hands are, the deck, saddle and pedals where her feet and seat are.
import { THREE, Kit, rbox, cyl, ball, cap, torus, symGeo, taper, fanGeo, TAU } from './core.js';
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
// Magic rides: the gift for a full sticker book. Every one of them flies, so she can cross the brook, the lake and the sea.
function sleigh(L) { // she sits on the white cushion with her legs out in front
  const k = new Kit(), R = '#ff6f8f'; k.add(rbox(.8, .3, 1.25, .13), R, 0, L + .08, .05, { m: 'gloss' }); k.add(rbox(.6, .1, .9, .05), '#fff', 0, L + .24, .08); for (const s of [-1, 1]) { k.add(rbox(.09, .32, 1.2, .04), R, s * .4, L + .36, .05, { m: 'gloss' }); k.add(cap(.035, 1.16, 8), GOLD, s * .4, L + .53, .05, { rx: PI / 2, m: 'gold' }); k.add(taper([[s * .36, L - .3, -.78], [s * .36, L - .36, -.4], [s * .36, L - .36, .55], [s * .36, L - .27, .92], [s * .36, L - .02, 1.1], [s * .36, L + .2, 1.02], [s * .36, L + .24, .86]], .036, { sides: 10 }), GOLD, 0, 0, 0, { m: 'gold' }); for (const z of [-.4, .45]) rod(k, [s * .36, L - .36, z], [s * .34, L - .06, z], .026, GOLD, { m: 'gold' }); k.add(ball(.06, 10), GOLD, s * .4, L + .56, .66, { m: 'gold' }); k.add(symGeo('star', .1, .04, .015), '#fff', s * .452, L + .3, .05, { ry: s * PI / 2 }); }
  k.add(rbox(.8, .62, .11, .05), R, 0, L + .47, -.53, { m: 'gloss' }); k.add(ball(.41, 20), R, 0, L + .36, .64, { s: [.97, .82, .5], m: 'gloss' }); k.add(torus(.13, .04, PI * 1.5, 14), GOLD, 0, L + .75, .72, { ry: PI / 2, m: 'gold' }); k.add(symGeo('heart', .13, .05, .02), '#fff', 0, L + .56, -.6, { ry: PI });
  k.add(ball(.27, 16), '#c9b1ff', 0, L + .47, -.83, { s: [1, 1.08, .9] }); k.add(torus(.1, .03, TAU, 12), GOLD, 0, L + .73, -.83, { rx: PI / 2, m: 'gold' }); k.add(rbox(.2, .2, .2, .04), P.mint, -.2, L + .78, -.78, { ry: .4 }); k.add(rbox(.16, .16, .16, .03), P.yellow, .18, L + .8, -.86, { ry: -.3 }); k.add(ball(.05, 8), P.rose, -.2, L + .9, -.78); k.add(ball(.04, 8), P.rose, .18, L + .9, -.86);
  return k.build();
}
function waveBoard(L) { // she stands on the board and the wave carries it
  const k = new Kit(), SEA = '#58cfe6'; k.add(ball(.42, 22), P.pink, 0, L - .045, .05, { s: [.74, .1, 1.95], m: 'gloss' }); k.add(rbox(.07, .02, 1.3, .01), '#fff', 0, L - .005, .05); k.add(symGeo('star', .1, .02, .008), P.yellow, 0, L, .52, { rx: -PI / 2 }); k.add(ball(.1, 8), P.rose, 0, L - .17, -.6, { s: [.25, 1.2, 1] });
  k.add(ball(.72, 24), SEA, 0, L - .45, -.05, { s: [1.02, .55, 1.55], m: 'gloss', top: '#aeeef2' }); k.add(torus(.5, .2, PI * .85, 18), SEA, 0, L - .28, -.62, { ry: -PI / 2, rx: 0, m: 'gloss', top: '#aeeef2' });
  for (let i = 0; i < 9; i++) { const a = i / 8 * PI * .8 + .1, x = Math.sin(i * 2.3) * .2; k.add(ball(.11 + (i % 3) * .025, 10), '#fff', x, L - .28 + Math.sin(a) * .7, -.62 - Math.cos(a) * .62 + .08); } for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; k.add(ball(.1 + (i % 3) * .03, 10), '#fff', Math.cos(a) * .72, L - .62, -.05 + Math.sin(a) * 1.1, { s: [1, .7, 1] }); }
  return k.build();
}
function candyCloud(L) { // a cotton candy cloud: soft to sit on, with sweets stuck all over it
  const k = new Kit(), C = ['#ffc4de', '#e3d2ff', '#c9f2e0', '#fff1f7', '#ffd9c2']; k.add(ball(.5, 22), C[3], 0, L + .02, .02, { s: [1.25, .55, 1.4] });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, back = Math.sin(a) < -.3; k.add(ball(.3 + (i % 3) * .045, 16), C[i % 5], Math.cos(a) * .6, L - .04 + (back ? .26 : 0) + (i % 2) * .04, Math.sin(a) * .68, { s: [1, .88, 1] }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 1; k.add(ball(.25, 14), C[(i + 2) % 5], Math.cos(a) * .36, L - .27, Math.sin(a) * .42, { s: [1, .7, 1] }); }
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .58 + (i % 3) * .1; k.add(cap(.022, .07, 6), RB[i % RB.length], Math.cos(a) * r, L + .2 + (Math.sin(a) < -.3 ? .3 : 0) + (i % 2) * .05, Math.sin(a) * r * 1.1, { rz: i * 1.3, rx: i * .7 }); }
  k.add(cyl(.02, .02, .55, .005, 8), '#fff', -.45, L + .42, -.58); k.add(ball(.19, 18), P.pink, -.45, L + 1.04, -.58, { s: [1, 1, .32], m: 'gloss' }); k.add(torus(.1, .028, TAU, 14), '#fff', -.45, L + 1.04, -.515); k.add(ball(.04, 8), '#fff', -.45, L + 1.04, -.51); k.add(ball(.09, 12), P.red, .46, L + .56, -.55, { m: 'gloss' }); k.add(cap(.01, .12, 6), P.green, .48, L + .68, -.55, { rz: -.4 });
  return k.build();
}
function bubble(L) { // she floats inside a big soap bubble, on a pearl pink cushion
  const k = new Kit(), cy = L + .5; k.add(ball(.32, 18), '#ffb7d3', 0, L + .18, .06, { s: [1.25, .36, 1.3], m: 'gloss' }); k.add(ball(.14, 10), '#fff', -.5, cy + .58, .5, { s: [1.5, .6, .25], ry: -.75, rx: -.5 }); k.add(ball(.06, 8), '#fff', -.68, cy + .36, .5, { s: [1, 1, .3], ry: -.9 }); k.add(ball(.1, 10), '#ffd9ec', .55, cy - .55, .55, { s: [1.6, .5, .25], ry: .8, rx: .5 });
  const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: '#9fdcff', transparent: true, opacity: .42, roughness: .08, emissive: '#8fd6ff', emissiveIntensity: .35, depthWrite: false }); M.userData.own = 1; g.add(k.build()); const big = new THREE.Mesh(new THREE.SphereGeometry(1.02, 36, 24), M); big.position.y = cy; g.add(big);
  const ring = new THREE.Group(); ring.position.y = cy; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, m = new THREE.Mesh(new THREE.SphereGeometry(.07 + (i % 3) * .04, 14, 10), M); m.position.set(Math.cos(a) * 1.3, Math.sin(i * 2.1) * .55, Math.sin(a) * 1.3); ring.add(m); } g.add(ring); g.userData.spin = ring; return g;
}
function shootStar(L) { // she sits on a big gold star with a rainbow tail
  const k = new Kit(), Y = '#ffdf6b'; k.add(symGeo('star', .92, .22, .09), Y, 0, L + .18, .05, { rx: -PI / 2, m: 'gold' }); k.add(ball(.36, 18), '#fff3bd', 0, L + .2, .02, { s: [1.1, .28, 1.1] });
  for (const s of [-1, 1]) { k.add(ball(.05, 10), P.dark, s * .13, L + .24, .72, { s: [1, 1, .6] }); k.add(ball(.018, 6), '#fff', s * .14, L + .26, .75); k.add(ball(.06, 8), '#ffb3cf', s * .25, L + .19, .66, { s: [1, .6, .5] }); }
  RB.forEach((c, i) => k.add(ball(.3 - i * .03, 14), c, Math.sin(i * 1.1) * .08, L + .16 - i * .015, -.86 - i * .3, { s: [1, .7, 1.2], m: 'glow' })); for (let i = 0; i < 8; i++) k.add(symGeo('star', .07 + (i % 3) * .025, .03, .01), '#fff', Math.sin(i * 2.7) * .5, L + .3 + Math.cos(i * 1.9) * .25, -.9 - i * .26, { ry: i, m: 'glow' });
  return k.build();
}
function dragon(L) { // a baby dragon with flapping wings; she sits on its back and holds the gold handle
  const G = '#9fe3c3', B = '#fff1cf', k = new Kit(), by = L + .02, H = HAND.saddle, hy = by + .6, hz = 1; k.add(ball(.34, 24), G, 0, by, -.04, { s: [1, .86, 1.95], top: '#c2f2dc' }); k.add(ball(.3, 20), B, 0, by - .07, .02, { s: [.88, .72, 1.75] }); k.add(ball(.25, 18), G, 0, by + .32, .62, { s: [.78, 1.3, .8], rx: .7 }); k.add(ball(.3, 22), G, 0, hy, hz, { s: [.96, .9, 1.08], top: '#c2f2dc' }); k.add(ball(.2, 16), '#c9f5e1', 0, hy - .09, hz + .24, { s: [1.05, .78, .95] });
  for (const s of [-1, 1]) { k.add(ball(.05, 10), P.dark, s * .165, hy + .07, hz + .21); k.add(ball(.018, 6), '#fff', s * .176, hy + .09, hz + .25); k.add(ball(.06, 8), '#ffb3cf', s * .22, hy - .06, hz + .13, { s: [.5, 1, 1] }); k.add(cone(.055, .2, .02, 10), GOLD, s * .13, hy + .22, hz - .1, { rz: -s * .25, m: 'gold' }); k.add(ball(.09, 10), '#ffb3cf', s * .27, hy + .12, hz - .12, { s: [.35, 1.2, 1], rz: -s * .5 }); k.add(ball(.022, 6), P.dark, s * .07, hy - .08, hz + .42); for (const z of [.38, -.44]) k.add(ball(.11, 12), G, s * .2, by - .27, z, { s: [1, .9, 1.25] }); }
  k.add(taper([[0, by + .02, -.55], [0, by + .04, -.95], [0, by + .16, -1.3], [0, by + .36, -1.55]], [.2, .04], { sides: 12 }), G, 0, 0, 0); k.add(symGeo('heart', .13, .06, .02), P.rose, 0, by + .44, -1.6, { ry: PI / 2 }); for (let i = 0; i < 5; i++) k.add(cone(.06, .14, .02, 8), '#ffb3cf', 0, by + (i < 2 ? .27 - i * .03 : .2 + (i - 2) * .06), -.42 - i * .22, { rx: -.5 });
  k.add(ball(.31, 20), P.rose, 0, by + .06, -.06, { s: [1.02, .8, .9], top: '#ffa9c8' }); const y = L + H[1], z = H[2]; rod(k, [-H[0] - .04, y, z], [H[0] + .04, y, z], .028, GOLD, { m: 'gold' }); for (const s of [-1, 1]) { rod(k, [s * .14, by + .2, z + .08], [s * .17, y, z], .024, GOLD, { m: 'gold' }); k.add(ball(.042, 10), P.rose, s * (H[0] + .06), y, z); }
  const g = new THREE.Group(); g.add(k.build()); g.userData.wings = [];
  for (const s of [-1, 1]) { const q = new Kit({ ao: false }); q.add(fanGeo(), '#ffb3cf', 0, 0, .75, { s: [.62, .5, .86], top: '#ffd3e3' }); q.add(cap(.035, .8, 8), G, 0, .03, .42, { rx: PI / 2 }); const m = q.build(), p = new THREE.Group(); m.rotation.y = s * PI / 2; p.add(m); p.position.set(s * .2, by + .2, -.12); g.add(p); g.userData.wings.push(p); }
  return g;
}
function cloudShoes(L) { // little winged shoes: she walks on air with a puff of cloud under her feet
  const k = new Kit(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.add(ball(.07, 10), '#fff', s * (.19 + i * .035), L + .1 + i * .045, -.06 - i * .05, { s: [.35, .8, 1.5 - i * .25], rx: .5 + i * .2 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(.13 + (i % 2) * .03, 12), i % 2 ? '#fff' : '#f1e9ff', Math.cos(a) * .2, L - .13, Math.sin(a) * .22, { s: [1, .6, 1] }); } k.add(ball(.18, 12), '#fff', 0, L - .12, 0, { s: [1, .6, 1] });
  return k.build();
}

export const RIDES = {
  scooter: { w: 'scooter', sp: 1.7, lift: .2, pose: 'scoot', b: () => scooter(.2) },
  bike: { w: 'bike', sp: 1.95, lift: .3, pose: 'pedal', b: () => bike(.3) },
  pony: { w: 'unicorn', sp: 2.2, lift: .7, pose: 'saddle', b: () => pony(.7) },
  shoes: { w: 'shoes', th: { rx: .45, zoom: .95 }, say: 'Magic cloud shoes! Walk on air, even over the sea!', sp: 1.5, lift: .32, fly: 1, need: 'more', trail: ['spark'], b: () => cloudShoes(.32) },
  sleigh: { w: 'sleigh', say: 'A magic sleigh! It can fly!', sp: 2.4, lift: .55, pose: 'sit', fly: 1, need: 'snow', trail: ['dot', 'spark'], b: () => sleigh(.55) },
  wave: { w: 'wave', th: { rx: .3 }, say: 'A magic wave to surf on! Even over the sea!', sp: 2.4, lift: .62, pose: 'pose', fly: 1, need: 'isle', trail: ['dot'], b: () => waveBoard(.62) },
  cloud: { w: 'cloud', say: 'A candy cloud to ride! It can fly!', sp: 2.1, lift: 1.1, pose: 'sit', fly: 1, need: 'candy', trail: ['heart', 'dot'], b: () => candyCloud(1.1) },
  bubble: { w: 'bubble', say: 'A magic bubble! Float over the sea in it!', sp: 2, lift: .75, pose: 'sit', fly: 1, need: 'sea', trail: ['dot'], b: () => bubble(.75) },
  star: { w: 'star', th: { rx: .7, ry: -.6 }, say: 'A shooting star to ride! It is so fast!', sp: 2.7, lift: 1.4, pose: 'sit', fly: 1, need: 'moon', trail: ['star', 'spark'], b: () => shootStar(1.4) },
  dragon: { w: 'dragon', th: { ry: -.8, rx: .3 }, say: 'A baby dragon! It can fly!', sp: 2.6, lift: 1.5, pose: 'saddle', fly: 1, need: 'all', trail: ['heart', 'star'], b: () => dragon(1.5) },
};
export const rideOK = (k, st) => { const n = RIDES[k]?.need; return !!RIDES[k] && (!n || !!(n === 'more' ? st.moreDone : st.tdone?.[n])); }; // a magic ride is hers once that sticker book is full
export function rideTick(g, k, dt, v, p) { // v: speed over the ground; p: her body, so the pedals stay under her feet
  const u = g.userData; if (u.wheels) for (const w of u.wheels) w.rotation.x += v * dt / w.userData.r; u.ph = (u.ph || 0) + v * dt * 2.1;
  if (u.pedals && p) u.pedals.forEach((m, i) => { const a = p.legs[i].rotation.x; m.position.y = u.lift + HIP - LEG * Math.cos(a); m.position.z = -LEG * Math.sin(a); m.rotation.x = a * .3; });
  if (u.wings) { u.fl = (u.fl || 0) + dt * (v > .2 ? 10 : 5); u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (.12 + Math.sin(u.fl) * .5); }); } if (u.spin) u.spin.rotation.y += dt * .9;
  if (k === 'pony') { const s = v > .2 ? 1 : 0; u.legs.forEach((l, i) => { l.rotation.x = Math.sin(u.ph + (i === 0 || i === 3 ? 0 : PI)) * .6 * s; }); u.body.position.y = Math.abs(Math.sin(u.ph)) * .05 * s; return u.body.position.y; }
  return 0;
}
