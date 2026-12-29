// Treats from the café: cakes, cupcakes, ice cream, donuts, jelly and macarons, each with icing and toppings.
import { Kit, TAU, shade, ball, cyl, cap, torus, symGeo, skirt } from './core.js';

export const TREATS = ['cake', 'cup', 'ice', 'donut', 'jelly', 'mac'];
export const FLAVORS = ['#ffb7d3', '#fff1c9', '#c99b7a', '#bfecd0', '#ffe08a', '#c9b1ff', '#a9d8ff', '#ffc09a', '#ff8fa8', '#ffffff'];
export const ICINGS = ['#ffffff', '#ff9cc2', '#8a5a44', '#a4e6c4', '#ffdc7d', '#b79cff', '#8fcbff', '#ff8f7f', '#fff1c9', '#ff6f9f'];
export const TOPS = ['sprink', 'cherry', 'cream', 'berry', 'candle', 'choc', 'heart', 'star', 'wafer', 'flower', 'bow'];
export const TREATW = { cake: 'cake', cup: 'cupcake', ice: 'ice cream', donut: 'donut', jelly: 'jelly', mac: 'macaron', sprink: 'sprinkles', cherry: 'cherry', cream: 'cream', berry: 'strawberry', candle: 'candles', choc: 'chocolate', heart: 'hearts', star: 'star', wafer: 'wafer', flower: 'flower', bow: 'bow' };
export const TREAT = { k: 'cake', c: FLAVORS[0], f: ICINGS[0], n: 2, top: ['cherry'] };
const PI = Math.PI, RB = ['#ff9ab0', '#ffc48f', '#ffe58f', '#a5e8b0', '#9fd2ff', '#ccb2ff'], lim = (v, a, b) => Math.max(a, Math.min(b, v));
const plate = (k, r) => { k.add(cyl(r, r * .82, .06, .028, 36), '#ffffff', 0, 0, 0, { m: 'gloss' }); k.add(torus(r * .98, .018, TAU, 36), '#ffd3e3', 0, .045, 0, { rx: PI / 2 }); return .06; };

// Each kind builds itself and says where things can sit: cy the very top, ring [y, r] a circle for the small
// toppings, sp circles for sprinkles, s how big toppings are, pr and py where the tall ones stand, front for the bow.
const KIND = {
  cake(k, c, f, n) {
    let y = plate(k, .66), r; const R = [[.46], [.5, .35], [.5, .38, .27]][n - 1], H = [[.46], [.4, .36], [.38, .33, .3]][n - 1];
    R.forEach((q, i) => { r = q; const h = H[i]; k.add(cyl(r, r, h, .06, 36), c, 0, y, 0, { top: shade(c, .05) }); k.add(cyl(r + .014, r + .014, .09, .045, 36), f, 0, y + h - .075, 0, { m: 'gloss' }); const m = Math.round(r * 26); for (let j = 0; j < m; j++) { const a = j / m * TAU; k.add(ball(.052, 8), f, Math.sin(a) * (r + .006), y + h - .08 - (j % 2 ? .045 : 0), Math.cos(a) * (r + .006), { s: [1, j % 2 ? 1.8 : 1.1, 1], m: 'gloss' }); } y += h + .014; });
    return { cy: y, ring: [y, r * .66], sp: [[y, r * .2], [y, r * .45], [y, r * .86]], s: lim(r / .4, .72, 1.12), pr: .42, front: [.06 + H[0] * .45, R[0] + .02] };
  },
  cup(k, c, f, n) {
    k.add(cyl(.335, .225, .38, .02, 28), shade(c, -.05), 0, 0, 0); k.add(skirt([[.232, .005, 1], [.35, .385, 1]], 16, .045, 64), shade(c, -.1), 0, 0, 0, { top: shade(c, .04) }); k.add(ball(.36, 24), c, 0, .37, 0, { s: [1, .5, 1] });
    const L = n + 1, R = [[.3, .15], [.3, .21, .13], [.3, .24, .18, .12]][n - 1], sp = []; let y = .47, y0 = 0;
    R.forEach((r, i) => { k.add(ball(r, 20), f, 0, y + r * .3, 0, { s: [1, .56, 1], m: 'gloss' }); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + i; k.add(ball(r * .2, 8), f, Math.sin(a) * r * .88, y + r * .26, Math.cos(a) * r * .88, { m: 'gloss' }); } sp.push([y + r * .3 + .56 * r * .6 + .004, r * .8]); if (!i) y0 = y + r * .3 + .56 * r * .5; y += r * .56 + (i < L - 1 ? .0 : r * .3); });
    return { cy: y - .01, ring: [y0 + .012, .262], sp, s: .62, pr: .3, py: y0 + .05, front: [.2, .31] };
  },
  ice(k, c, f, n) {
    k.add(cyl(.3, .34, .07, .03, 28), '#ffffff', 0, 0, 0, { m: 'gloss' }); k.add(cyl(.19, .15, .2, .03, 20), '#ffd3e3', 0, .06, 0); k.add(cyl(.31, .06, .48, .02, 24), '#edc084', 0, .12, 0, { top: '#f6d6a3' }); for (const [y, r] of [[.3, .16], [.43, .228]]) k.add(torus(r, .014, TAU, 20), '#d9a566', 0, y, 0, { rx: PI / 2 });
    const R = [[.31], [.3, .26], [.28, .25, .22]][n - 1]; let y = .6 + R[0] * .42, r, col;
    R.forEach((q, i) => { r = q; col = i % 2 ? f : c; k.add(ball(r, 22), col, 0, y, 0); k.add(torus(r * .84, r * .2, TAU, 22), col, 0, y - r * .46, 0, { rx: PI / 2 }); if (i < R.length - 1) y += r * .74 + R[i + 1] * .56; });
    const o = col === c ? f : c; k.add(ball(r * .8, 18), o, 0, y + r * .62, 0, { s: [1, .55, 1], m: 'gloss' }); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + .3; k.add(ball(r * .15, 8), o, Math.sin(a) * r * .76, y + r * (j % 2 ? .5 : .58), Math.cos(a) * r * .76, { s: [1, j % 2 ? 1.9 : 1.2, 1], m: 'gloss' }); }
    return { cy: y + r * 1.06, ring: [y + r * .915, r * .6], sp: [[y + r * 1.035, r * .28], [y + r * .84, r * .7]], s: lim(r / .31 * .8, .5, .8), pr: .5, py: y + r * .9, front: [.17, .2] };
  },
  donut(k, c, f, n) {
    let y = plate(k, .62) + .12;
    for (let i = 0; i < n; i++) { k.add(torus(.29, .15, TAU, 30), c, 0, y, 0, { rx: PI / 2, s: [1, 1, .8], top: shade(c, .04) }); k.add(torus(.29, .156, TAU, 30), f, 0, y + .04, 0, { rx: PI / 2, s: [1, 1, .8], m: 'gloss' }); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + i * .5; k.add(ball(.05, 8), f, Math.sin(a) * .44, y + .02 - (j % 3 ? 0 : .04), Math.cos(a) * .44, { s: [1, j % 3 ? 1.2 : 2, .7], ry: a, m: 'gloss' }); } if (i < n - 1) y += .22; }
    const t = y + .165; return { cy: t - .1, ring: [t - .004, .29], sp: [[t - .024, .205], [t, .29], [t - .024, .375]], s: .7, pr: 1, py: t - .03, front: [.19, .445] };
  },
  jelly(k, c, f, n) {
    let y = plate(k, .64), rt; const R = [[.46, .34], [.33, .25], [.23, .17]], H = [.36, .3, .26]; if (n === 1) R[0] = [.44, .32];
    for (let i = 0; i < n; i++) { const [rb, q] = R[i], h = H[i] + (n === 1 ? .1 : 0); rt = q; k.add(cyl(rt - .012, rb - .016, h, .07, 32), c, 0, y, 0, { m: 'gloss', top: shade(c, .08) }); k.add(skirt([[rb, .012, 1], [(rb + rt) / 2, h * .55, 1], [rt, h - .05, 1], [rt - .05, h - .008, .4]], 10, .055, 60), c, 0, y, 0, { m: 'gloss', top: shade(c, .08) }); const m = Math.round(rb * 24); for (let j = 0; j < m; j++) { const a = j / m * TAU; k.add(ball(.062, 10), f, Math.sin(a) * (rb + .03), y + .04, Math.cos(a) * (rb + .03), { s: [1, .85, 1] }); } y += h; }
    return { cy: y, ring: [y, rt * .66], sp: [[y, rt * .22], [y, rt * .5], [y, rt * .84]], s: lim(rt / .36, .5, 1), pr: .42, front: [.06 + H[0] * .5, (R[0][0] + R[0][1]) / 2 + .045] };
  },
  mac(k, c, f, n) {
    let y = plate(k, .58);
    for (let i = 0; i < n; i++) { const a = i % 2 ? f : c, b = i % 2 ? c : f; for (const q of [0, .2]) { k.add(cyl(.33, .33, .13, .064, 32), a, 0, y + q, 0, { top: shade(a, .05) }); k.add(torus(.315, .024, TAU, 32), shade(a, .07), 0, y + (q ? .215 : .115), 0, { rx: PI / 2 }); } k.add(cyl(.3, .3, .09, .04, 32), b, 0, y + .12, 0, { m: 'gloss' }); y += .33; }
    return { cy: y, ring: [y - .004, .205], sp: [[y, .07], [y, .15], [y - .008, .26]], s: .8, pr: .42, front: [.06 + .165, .335] };
  },
};

// Toppings, each drawn around its own spot so it can also stand alone as a button picture.
const TOP = {
  sprink(k, T) { T.sp.forEach(([y, r], q) => { const m = Math.max(5, Math.round(r * 46)); for (let i = 0; i < m; i++) { const a = i / m * TAU + q * 1.3 + (i % 2) * .2, d = r * (.9 + (i % 3) * .07); k.add(cap(.013, .045, 6), RB[(i + q * 2) % 6], Math.sin(a) * d, y + .012 * T.s + .004, Math.cos(a) * d, { rz: PI / 2, ry: a * 2.7 + q, order: 'YXZ', s: lim(T.s * 1.15, .6, 1.1), m: 'gloss' }); } }); },
  cream(k, T) { k.at(0, T.cy, 0, 0, T.s); k.add(ball(.16, 16), '#fffaf0', 0, .045, 0, { s: [1, .5, 1] }); for (let i = 0; i < 7; i++) k.add(ball(.05, 8), '#fffaf0', Math.sin(i / 7 * TAU) * .13, .04, Math.cos(i / 7 * TAU) * .13); k.add(ball(.115, 14), '#fffaf0', 0, .115, 0, { s: [1, .55, 1] }); k.add(ball(.07, 12), '#fffaf0', 0, .17, 0, { s: [1, .75, 1] }); },
  cherry(k, T) { k.at(0, T.cy + (T.on.cream ? .19 * T.s : 0), 0, 0, T.s); k.add(ball(.1, 16), '#ff4f6d', 0, .085, 0, { m: 'gloss' }); k.add(ball(.022, 8), '#ffffff', .04, .14, .06); k.add(cap(.008, .15, 6), '#7fbf6a', .025, .24, 0, { rz: -.28 }); },
  berry(k, T) { for (const i of [2, 6, 10]) { const a = i / 12 * TAU; k.at(Math.sin(a) * T.ring[1], T.ring[0] - .004, Math.cos(a) * T.ring[1], a, T.s); k.add(ball(.07, 10), '#7fcf7a', 0, .012, 0, { s: [1.25, .22, 1.25] }); k.add(cyl(.022, .075, .15, .03, 14), '#ff5f7f', 0, .01, 0, { m: 'gloss' }); for (let j = 0; j < 5; j++) k.add(ball(.009, 6), '#ffe58f', Math.sin(j * 1.256) * (.05 - (j % 2) * .014), .05 + (j % 2) * .045, Math.cos(j * 1.256) * (.05 - (j % 2) * .014)); } },
  candle(k, T) { [0, 4, 8].forEach((i, n) => { const a = i / 12 * TAU; k.at(Math.sin(a) * T.ring[1], T.ring[0] - .01, Math.cos(a) * T.ring[1], a, T.s); k.add(cyl(.024, .024, .21, .008, 10), ['#ff9cc2', '#9ed3ff', '#ffdc7d'][n], 0, 0, 0, { top: '#ffffff' }); k.add(ball(.032, 10), '#ffd25e', 0, .255, 0, { s: [1, 1.7, 1], m: 'glow' }); k.add(ball(.016, 8), '#ff9d4d', 0, .245, 0, { s: [1, 1.5, 1], m: 'glow' }); }); },
  choc(k, T) { for (const i of [1, 5, 9]) { const a = i / 12 * TAU; k.at(Math.sin(a) * T.ring[1], T.ring[0] - .004, Math.cos(a) * T.ring[1], a, T.s); k.add(cyl(.01, .062, .1, .022, 14), '#8a5a44', 0, 0, 0, { m: 'gloss', top: '#a9745a' }); } },
  heart(k, T) { [3, 7, 11].forEach((i, n) => { const a = i / 12 * TAU; k.at(Math.sin(a) * T.ring[1], T.ring[0], Math.cos(a) * T.ring[1], a, T.s); k.add(symGeo('heart', .062, .5, .2), ['#ff7fae', '#ffffff', '#c9b1ff'][n], 0, .07, 0, { m: 'gloss' }); }); },
  star(k, T) { const r = T.ring[1] * T.pr; k.at(0, T.py - .04, -r, 0, T.s); k.add(cyl(.012, .012, .34, .005, 8), '#ffffff', 0, 0, 0); k.add(symGeo('star', .12, .32, .12), '#ffd25e', 0, .43, 0, { m: 'gold' }); },
  wafer(k, T) { const r = T.ring[1] * T.pr; k.at(r * .78, T.py - .05, -r * .62, 0, T.s); k.add(cyl(.04, .04, .46, .012, 12), '#e9b679', 0, 0, 0, { rz: -.4, top: '#f8dcae' }); for (let i = 0; i < 4; i++) k.add(torus(.041, .008, TAU, 12), '#c98f52', Math.sin(.4) * (.1 + i * .09), Math.cos(.4) * (.1 + i * .09), 0, { rx: PI / 2, rz: -.4, order: 'ZXY' }); },
  flower(k, T) { const r = T.ring[1] * T.pr; k.at(-r * .78, T.py - .04, -r * .62, 0, T.s); k.add(cyl(.011, .011, .26, .005, 8), '#8fd08a', 0, 0, 0, { rz: .3 }); k.add(symGeo('flower', .11, .3, .12), '#ff9cc2', -.095, .31, 0, { rz: .3, m: 'gloss' }); k.add(ball(.04, 10), '#ffe58f', -.095, .31, .03); },
  bow(k, T) { k.at(0, T.front[0], T.front[1], 0, lim(T.s * 1.1, .7, 1.1)); k.add(symGeo('bow', .17, .4, .2), '#ff7fae', 0, 0, 0, { m: 'gloss' }); },
};
const fix = s => ({ k: KIND[s?.k] ? s.k : 'cake', c: s?.c || TREAT.c, f: s?.f || TREAT.f, n: lim(Math.round(s?.n || 1), 1, 3), top: (s?.top || []).filter(t => TOP[t]) });
const done = k => { k.at(); const g = k.build(); g.userData.free = () => g.traverse(m => m.geometry?.dispose()); return g; };
export function treat(spec) { const s = fix(spec), k = new Kit({ aoH: .5 }), T = KIND[s.k](k, s.c, s.f, s.n); T.py ??= T.ring[0]; T.on = Object.fromEntries(s.top.map(t => [t, 1])); for (const t of TOPS) if (T.on[t]) TOP[t](k, T); return done(k); }
export function topIcon(t) { const k = new Kit({ ao: false }), at = k.at.bind(k), row = t in { heart: 1, berry: 1, candle: 1, choc: 1 }; let i = 0; k.at = (x, y, z, ry, s) => at(row ? (i++ - 1) * .19 : 0, y, 0, 0, s); const T = { cy: 0, ring: [0, 0], sp: [[0, .06], [0, .15], [0, .24]], s: 1, pr: 1, py: .04, front: [0, 0], on: {} }; TOP[t](k, T); return done(k); }
