// Every 3D object in the town, built from soft rounded shapes.
import { THREE, Kit, rbox, ball, cap, torus, cyl, lathe, extrude, symGeo, arch, archShape, taper, surface, rng, TAU, shade, MAT } from './core.js';

export const PAL = { pink: '#ff9cc2', rose: '#ff7fae', peach: '#ffc09a', yellow: '#ffdc7d', mint: '#a4e6c4', sky: '#9ed3ff', lav: '#c9b1ff', cream: '#fff4e2', white: '#ffffff', wood: '#d79f6c', brown: '#a86f49', red: '#ff7272', green: '#8bd68b', dark: '#5b4560' };
const P = PAL, PI = Math.PI;
const cone = (r, h, bev = .08, s = 24) => cyl(.02, r, h, bev, s);
const dome = (r, sq = 1) => { const p = [[.001, r * sq]]; for (let i = 1; i <= 14; i++) { const a = i / 14 * PI / 2; p.push([Math.sin(a) * r, Math.cos(a) * r * sq]); } return lathe(p.reverse(), 36); };

// ---------- architecture bits ----------
function gable(k, w, h, d, y, col, wall, alt = shade(col, .07)) {
  const a = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h) + .55, t = .2;
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 + .1, 0); tri.lineTo(w / 2 - .1, 0); tri.lineTo(0, h - .1); tri.closePath();
  k.add(extrude(tri, d - .35, .04), wall, 0, y, 0);
  const row = .42, rows = Math.ceil(L / row), n = Math.round((d + .5) / .46), dw = (d + .5) / n;
  for (const s of [-1, 1]) {
    const cx = s * (Math.cos(a) * (L / 2 - .02)), cy = y + h + .1 - Math.sin(a) * (L / 2 - .02);
    k.add(rbox(L, t, d + .5, .09), shade(col, -.05), cx, cy, 0, { rz: -s * a });
    for (let i = 0; i < rows; i++) for (let j = 0; j <= n; j++) {
      const off = i % 2 ? .5 : 0, z = -(d + .5) / 2 + (j + off) * dw; if (z > (d + .5) / 2 + .01) continue;
      const u = .3 + i * row; if (u > L - .05) continue;
      k.add(cyl(dw * .54, dw * .54, .09, .04, 12), (i + j) % 3 ? col : alt, s * Math.cos(a) * u + s * Math.sin(a) * .1, y + h + .1 - Math.sin(a) * u + Math.cos(a) * .1, z, { rz: -s * (a - .1) });
    }
  }
  k.add(cap(.13, d + .3), alt, 0, y + h + .22, 0, { rx: PI / 2 });
}
function coneRoof(k, r, h, y, col, alt = shade(col, .07), x = 0, z = 0) {
  k.add(cone(r, h), shade(col, -.05), x, y, z);
  const rows = Math.round(h / .34), a = Math.atan2(h, r);
  for (let i = 0; i < rows; i++) { const t = i / rows, R = r * (1 - t) + .02, n = Math.max(5, Math.round(R * TAU / .44)); for (let j = 0; j < n; j++) { const b = (j + (i % 2) * .5) / n * TAU; const w = R * TAU / n * .56; k.add(cyl(w, w, .07, .03, 10), (i + j) % 3 ? col : alt, x + Math.sin(b) * (R + .02), y + t * h + .02, z + Math.cos(b) * (R + .02), { rx: a - .1, ry: b, order: 'YXZ', s: [1, 1, 1.15] }); } }
  k.add(ball(.16), P.yellow, x, y + h + .08, z, { m: 'gloss' });
}
function win(k, x, y, z, w = .85, h = 1, frame = P.white, o = {}) {
  k.add(arch(w + .22, h + .2, .16), frame, x, y - .1, z);
  k.add(arch(w, h, .2, .01), '#bfe9ff', x, y, z + .02, { m: 'glow', top: '#e8fbff' });
  k.add(rbox(.07, h, .06, .02), frame, x, y + h / 2, z + .14); k.add(rbox(w, .07, .06, .02), frame, x, y + h * .48, z + .14);
  if (!o.noBox) {
    k.add(rbox(w + .3, .24, .34, .07), P.wood, x, y - .22, z + .2);
    const c = o.fl || [P.rose, P.yellow, P.white];
    for (let i = 0; i < 5; i++) { const fx = x - w / 2 + i * w / 4; k.add(ball(.13, 10), i % 2 ? '#7fce86' : '#93dc93', fx, y - .06, z + .22); k.add(ball(.085, 10), c[i % c.length], fx + .02, y + .05, z + .28); }
  }
}
function door(k, x, y, z, w, h, col) {
  k.add(arch(w + .28, h + .14, .2), P.white, x, y, z); k.add(arch(w, h, .26), col, x, y, z + .03);
  k.add(arch(w * .56, h * .42, .3, .01), '#bfe9ff', x, y + h * .46, z + .035, { m: 'glow', top: '#e8fbff' });
  k.add(ball(.07, 12), P.yellow, x + w * .32, y + h * .38, z + .2, { m: 'gold' });
  k.add(rbox(w + .6, .14, .6, .06), '#f1e3d3', x, .07, z + .3);
}
function awning(k, x, y, z, w, dep, a, b) {
  const n = Math.round(w / .42), s = w / n;
  for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * s, c = i % 2 ? a : b; k.add(rbox(s, .08, dep, .03), c, X, y - .14, z + dep / 2 - .04, { rx: .36 }); k.add(cyl(s / 2, s / 2, .07, .02, 14), c, X, y - .33, z + dep - .1, { rx: PI / 2 + .1 }); }
}
function potplant(k, x, z, s = 1, c = P.peach, f = P.rose) { k.add(cyl(.26 * s, .19 * s, .36 * s, .05), c, x, 0, z); k.add(ball(.32 * s, 14), '#84d08a', x, .58 * s, z, { top: '#a9e8a0' }); for (let i = 0; i < 6; i++) k.add(ball(.07 * s, 8), f, x + Math.sin(i * 1.05) * .27 * s, (.62 + .13 * (i % 2)) * s, z + Math.cos(i * 1.05) * .27 * s); }
function lampBulbs(k, x0, x1, y, z, n) { const c = [P.pink, P.yellow, P.mint, P.sky, P.lav]; for (let i = 0; i <= n; i++) { const t = i / n; k.add(ball(.09, 10), c[i % 5], x0 + (x1 - x0) * t, y - Math.sin(t * PI) * .28, z, { m: 'glow' }); } }
export function signFrame(k, y, z, w = 2.7, h = 1.25, col = P.white, x = 0) { k.add(rbox(w + .3, h + .3, .2, .16), col, x, y, z); k.add(rbox(w + .1, h + .1, .22, .1), shade(col, -.12), x, y, z + .012); }

// ---------- shops ----------
export const SHOP = {
  salon() {
    const k = new Kit();
    k.add(rbox(5.6, .3, 4.4, .12), '#f6e4ee', 0, .1, 0);
    k.add(rbox(5, 3.1, 3.7, .35), '#ffa9ca', 0, 1.7, 0, { top: '#ffc3da' });
    k.add(rbox(5.3, .3, 4, .14), P.white, 0, 3.2, 0);
    k.add(dome(2.05, .82), P.lav, 0, 3.32, -.05, { m: 'gloss', top: '#e1d2ff' });
    for (let i = 0; i < 9; i++) { const pts = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * PI / 2, b = i / 9 * TAU + .17; pts.push([Math.sin(a) * 2.07 * Math.sin(b), 3.32 + Math.cos(a) * 1.7, -.05 + Math.sin(a) * 2.07 * Math.cos(b)]); } k.add(taper(pts, [.05, .1], { seg: 14, sides: 8 }), P.white); }
    // giant lipstick
    k.add(cyl(.5, .5, .75, .08), P.yellow, 0, 4.85, 0, { m: 'gold' }); k.add(cyl(.42, .42, .3, .05), '#fff0b8', 0, 5.5, 0, { m: 'gold' });
    const lip = cyl(.36, .36, 1.2, .16).clone(), p = lip.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .6) p.setY(i, p.getY(i) - (.36 - p.getX(i)) * .9 * ((p.getY(i) - .6) / .6)); lip.computeVertexNormals();
    k.add(lip, '#ff5c93', 0, 5.65, 0, { m: 'gloss', top: '#ff85b0' });
    door(k, 0, .22, 1.86, 1.15, 1.95, '#ff7fae'); win(k, -1.65, 1.05, 1.86); win(k, 1.65, 1.05, 1.86);
    awning(k, 0, 2.72, 1.86, 4.9, .85, P.rose, P.white);
    signFrame(k, 3.72, 2.02);
    // mirror with bulbs
    k.add(rbox(1, .16, .5, .07), P.yellow, 3.15, .1, 1.5, { m: 'gold' }); k.add(cyl(.07, .07, .8, .02), P.yellow, 3.15, .15, 1.5, { m: 'gold' });
    k.add(cyl(.62, .62, .14, .06), P.white, 3.15, 1.45, 1.43, { rx: PI / 2 }); k.add(cyl(.48, .48, .16, .02), '#d6f2ff', 3.15, 1.45, 1.44, { rx: PI / 2, m: 'gloss' });
    for (let i = 0; i < 10; i++) k.add(ball(.07, 8), '#fff2c0', 3.15 + Math.sin(i / 10 * TAU) * .56, 1.45 + Math.cos(i / 10 * TAU) * .56, 1.62, { m: 'glow' });
    potplant(k, -3, 1.6, 1, P.lav); lampBulbs(k, -2.4, 2.4, 3.08, 2.1, 12);
    return done(k, 3.72, 2.145);
  },
  boutique() {
    const k = new Kit();
    k.add(rbox(5.8, .3, 4.6, .12), '#e4f3ea', 0, .1, 0);
    k.add(rbox(5.2, 2.7, 3.9, .3), '#8fdcb6', 0, 1.5, 0, { top: '#a9e9c8' });
    k.add(rbox(5.5, .26, 4.2, .12), P.white, 0, 2.85, 0);
    k.add(rbox(4.5, 2.2, 3.3, .3), '#c3f2d8', 0, 3.95, -.15);
    k.add(rbox(4.9, .26, 3.7, .12), P.white, 0, 5.05, -.15);
    gable(k, 4.5, 1.45, 3.1, 5.15, P.pink, '#d8f8e6');
    // giant bow
    for (const s of [-1, 1]) { k.add(ball(.62, 20), P.rose, s * .72, 6.1, 1.75, { s: [1.15, .85, .5], m: 'gloss', top: P.pink }); k.add(taper([[s * .1, 6, 1.75], [s * .45, 5.5, 1.85], [s * .55, 5, 1.9]], [.13, .24], { flat: .45 }), P.rose, 0, 0, 0, { m: 'gloss' }); }
    k.add(ball(.3, 16), '#ff639b', 0, 6.08, 1.88, { m: 'gloss' });
    door(k, 0, .22, 1.96, 1.15, 1.95, '#ff9cc2'); awning(k, 0, 2.62, 1.96, 5.1, .85, P.pink, P.white);
    // display windows with little dresses
    for (const s of [-1, 1]) {
      k.add(rbox(1.5, 1.6, .16, .12), P.white, s * 1.72, 1.35, 1.95); k.add(rbox(1.28, 1.38, .2, .08), '#cdeeff', s * 1.72, 1.35, 1.96, { m: 'glow' });
      const c = s < 0 ? P.lav : P.yellow; k.add(cyl(.13, .42, .55, .04), c, s * 1.72, .78, 2.16); k.add(cyl(.17, .13, .3, .04), c, s * 1.72, 1.3, 2.16); k.add(ball(.05, 8), P.white, s * 1.72, 1.65, 2.16); k.add(symGeo('bow', .13, .3, .2), P.rose, s * 1.72, 1.34, 2.36);
    }
    signFrame(k, 3.85, 1.6, 2.7, 1.25, P.white);
    potplant(k, -3.1, 1.7, 1, P.white, P.yellow); potplant(k, 3.1, 1.7, 1, P.white, P.rose); lampBulbs(k, -2.5, 2.5, 2.78, 2.2, 12);
    return done(k, 3.85, 1.725);
  },
  art() {
    const k = new Kit(), cs = ['#ff8f8f', '#ffc27a', '#ffe27a', '#9be3a0', '#8fcbff', '#c5a8ff'];
    k.add(rbox(5.6, .3, 4.4, .12), '#f7ead2', 0, .1, 0);
    k.add(rbox(4.8, 3, 3.7, .3), '#ffe0a0', 0, 1.6, 0, { top: '#fff0c6' });
    gable(k, 4.8, 1.9, 3.7, 3.05, P.sky, '#fff0c6');
    // crayon columns
    for (const [i, x] of [-2.55, 2.55].entries()) { const c = i ? '#8fcbff' : '#ff8f8f'; k.add(cyl(.3, .3, 2.5, .05), c, x, .2, 1.95); k.add(cyl(.31, .31, .16, .02), shade(c, -.12), x, .55, 1.95); k.add(cyl(.31, .31, .16, .02), shade(c, -.12), x, 2.2, 1.95); k.add(cyl(.09, .3, .5, .05), shade(c, .03), x, 2.68, 1.95); }
    // giant pencil through the roof
    const pz = -.5; k.add(cyl(.42, .42, 2.3, .04, 6), '#ffc94f', 1.35, 3.5, pz); k.add(cyl(.42, .42, .3, .04), '#cfd8e6', 1.35, 3.6, pz, { m: 'gold' }); k.add(cyl(.12, .42, .7, .03, 6), '#ffe6c4', 1.35, 5.78, pz); k.add(cyl(.02, .13, .22, .02, 8), '#ff6d9f', 1.35, 6.45, pz);
    door(k, 0, .22, 1.86, 1.15, 1.95, '#7cc3ff'); win(k, -1.5, 1.05, 1.86, .8, .95, P.white, { fl: cs }); win(k, 1.5, 1.05, 1.86, .8, .95, P.white, { fl: cs });
    awning(k, 0, 2.66, 1.86, 3.6, .8, P.sky, P.white);
    signFrame(k, 3.6, 2.05);
    // easel & paint pots
    k.at(-3.25, 0, 1.4, .35); for (const s of [-1, 1]) k.add(cap(.05, 1.5, 8), P.wood, s * .32, .8, 0, { rz: -s * .16 }); k.add(rbox(1.05, .85, .08, .03), P.white, 0, 1.05, .1, { rx: -.1 }); k.add(symGeo('heart', .24, .1, .05), P.rose, 0, 1.08, .17, { rx: -.1 }); k.at();
    for (let i = 0; i < 3; i++) { const x = 3.05 + i * .42 - .1, z = 2 - i * .5; k.add(cyl(.2, .18, .36, .04), P.white, x, 0, z); k.add(cyl(.17, .17, .1, .03), cs[i * 2], x, .31, z, { m: 'gloss' }); }
    return done(k, 3.6, 2.175);
  },
  home() {
    const k = new Kit();
    k.add(rbox(5, .3, 4.2, .12), '#efe3f4', 0, .1, 0);
    k.add(rbox(4.2, 2.6, 3.4, .3), '#cdb8ff', 0, 1.4, 0, { top: '#e2d6ff' });
    gable(k, 4.2, 1.9, 3.4, 2.65, '#ff9f9f', '#eee6ff');
    k.add(rbox(.6, 1.5, .6, .08), P.cream, -1.2, 4.2, -.5); k.add(rbox(.75, .2, .75, .07), P.peach, -1.2, 4.95, -.5);
    door(k, 0, .22, 1.7, 1.05, 1.8, P.yellow); win(k, -1.35, .95, 1.7, .75, .9); win(k, 1.35, .95, 1.7, .75, .9);
    signFrame(k, 3.25, 1.95, 1.6, .74);
    potplant(k, 2.5, 1.7); for (let i = 0; i < 7; i++) if (Math.abs(i - 3) > .6) { k.add(rbox(.2, .62, .1, .05), P.white, -2.4 + i * .8, .33, 2.75); k.add(cone(.13, .16, .03, 4), P.white, -2.4 + i * .8, .6, 2.75); }
    return done(k, 3.25, 2.075, [1.6, .74]);
  },
};
function done(k, y, z, size = [2.7, 1.25]) { const g = k.build(); g.userData.sign = { y, z, size }; return g; }

// ---------- animals ----------
function animal(o) {
  const k = new Kit({ aoH: .5 }), c = o.c, b = o.belly || shade(c, .1);
  const L = o.long || .42, y = o.y || .42;
  k.add(cap(.27, L * .55, 18), c, 0, y, -.08, { rx: PI / 2, s: [1, 1, 1.02] }); k.add(ball(.22), b, 0, y - .07, .1, { s: [.95, .9, 1] });
  for (const [sx, sz] of [[-1, .13], [1, .13], [-1, -.27], [1, -.27]]) { k.add(cap(.09, y * .5, 10), c, sx * .15, y * .42, sz); k.add(ball(.105, 12), o.paw || b, sx * .15, .08, sz + .03, { s: [1, .75, 1.15] }); }
  const hy = y + (o.neck ?? .42), hz = .24;
  if (o.neck > .5) k.add(taper([[0, y, .1], [0, (y + hy) / 2, .2], [0, hy, hz]], [.23, .2]), c);
  k.add(ball(.36, 28), c, 0, hy, hz, { s: [1.05, .95, .95] });
  if (o.snout) k.add(ball(o.snout, 18), o.muz || b, 0, hy - .1, hz + .27, { s: [1.15, .85, .95] });
  const nz = hz + .27 + (o.snout ? o.snout * .85 : .05);
  if (o.nose) k.add(ball(.05, 12), o.nose, 0, hy - .03, nz + .02, { s: [1.35, 1, .8], m: 'gloss' });
  eyes(k, hy + .02, hz + .3, .165, .062); for (const s of [-1, 1]) k.add(ball(.07, 10), '#ffa8b8', s * .265, hy - .1, hz + .235, { s: [1, .7, .4] });
  o.extra?.(k, hy, hz, y); return k.build();
}
function eyes(k, y, z, x, r) { for (const s of [-1, 1]) { k.add(ball(r, 14), '#46304c', s * x, y, z, { s: [.9, 1.25, .55], m: 'gloss' }); k.add(ball(r * .36, 8), '#fff', s * x + r * .28, y + r * .55, z + r * .45, { m: 'gloss' }); k.add(ball(r * .2, 8), '#fff', s * x - r * .25, y - r * .4, z + r * .5, { m: 'gloss' }); } }
const rainbowC = ['#ff9ab0', '#ffc48f', '#ffe58f', '#a5e8b0', '#9fd2ff', '#ccb2ff'];

// ---------- the catalogue: id -> { w word, c cost, f footprint, t tab, b builder } ----------
const flower = (k, x, z, c, h = .45, s = 1) => { k.add(cap(.025 * s, h, 6), '#79c97e', x, h / 2, z); for (let i = 0; i < 5; i++) k.add(ball(.09 * s, 10), c, x + Math.sin(i * TAU / 5) * .1 * s, h + .03, z + Math.cos(i * TAU / 5) * .1 * s, { s: [1, .6, 1] }); k.add(ball(.075 * s, 10), P.yellow, x, h + .08, z); };
const blob = (k, x, y, z, r, c, m = 'leaf') => k.add(ball(r, 16), shade(c, -.07), x, y, z, { top: shade(c, .07), m, s: [1, .92, 1] });

function houseM(wall, roof, dr) { return () => { const k = new Kit(); k.add(rbox(3.5, .26, 3.3, .1), '#f3ead9', 0, .08, 0); k.add(rbox(3, 2.2, 2.7, .26), wall, 0, 1.2, 0, { top: shade(wall, .06) }); gable(k, 3, 1.5, 2.7, 2.25, roof, shade(wall, .06)); k.add(rbox(.44, 1.1, .44, .07), P.cream, .85, 3.35, -.5); k.add(rbox(.56, .16, .56, .06), shade(roof, -.08), .85, 3.92, -.5); door(k, -.6, .2, 1.35, .85, 1.5, dr); win(k, .75, .85, 1.35, .7, .8); k.add(cyl(.32, .32, .1, .03), P.white, 0, 2.95, 1.36, { rx: PI / 2 }); k.add(cyl(.23, .23, .14, .02), '#bfe9ff', 0, 2.95, 1.36, { rx: PI / 2, m: 'glow' }); return k.build(); }; }

export const ITEMS = {
  tree: { w: 'tree', c: 3, f: 1, t: 'plant', b() { const k = new Kit(); k.add(cyl(.14, .24, 1.2, .05), P.brown, 0, 0, 0, { top: P.wood }); const g = '#eefbe6'; blob(k, 0, 1.85, 0, .85, g); blob(k, -.5, 1.5, .25, .55, shade(g, -.02)); blob(k, .55, 1.55, .15, .58, shade(g, .02)); blob(k, .1, 1.45, -.5, .55, shade(g, -.03)); blob(k, .15, 2.35, .1, .55, shade(g, .04)); for (let i = 0; i < 6; i++) { const a = i * 2.4; k.add(ball(.09, 10), '#ff8b9b', Math.sin(a) * .72, 1.75 + Math.cos(i * 1.7) * .4, Math.abs(Math.cos(a)) * .6 + .25, { m: 'gloss' }); } return k.build(); } },
  pine: { w: 'pine', c: 3, f: 1, t: 'plant', b() { const k = new Kit(); k.add(cyl(.14, .2, .6, .04), P.brown); for (let i = 0; i < 4; i++) k.add(cone(.95 - i * .19, .95, .14), '#c4e4d6', 0, .45 + i * .55, 0, { m: 'pine', top: '#ffffff' }); return k.build(); } },
  palm: { w: 'palm', c: 4, f: 1, t: 'plant', b() { const k = new Kit(); k.add(taper([[0, 0, 0], [.12, .9, 0], [.38, 1.75, 0], [.5, 2.3, 0]], [.2, .12]), P.wood); for (let i = 0; i < 6; i++) k.add(torus(.17 - i * .009, .03, TAU, 14), P.brown, .02 + i * i * .014, .25 + i * .34, 0, { rx: PI / 2 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, s = Math.sin(a), c = Math.cos(a); k.add(taper([[.5, 2.3, 0], [.5 + s * .6, 2.62, c * .6], [.5 + s * 1.15, 2.3, c * 1.15], [.5 + s * 1.35, 1.85, c * 1.35]], t => .06 + Math.sin(t * PI) * .2, { flat: .3 }), i % 2 ? '#7fd39a' : '#93e0a4'); } for (let i = 0; i < 3; i++) k.add(ball(.14, 12), P.brown, .5 + Math.sin(i * 2.1) * .17, 2.2, Math.cos(i * 2.1) * .17); return k.build(); } },
  bush: { w: 'bush', c: 2, f: 1, t: 'plant', b() { const k = new Kit(); for (const [x, y, z, r] of [[0, .36, 0, .45], [-.33, .26, .12, .32], [.34, .28, .1, .34], [0, .25, .3, .3]]) blob(k, x, y, z, r, '#e2f2dc'); for (let i = 0; i < 8; i++) { const a = i * .8; k.add(ball(.07, 8), rainbowC[i % 6], Math.sin(a) * .45, .42 + .2 * Math.sin(i * 2), Math.cos(a) * .35 + .12); } return k.build(); } },
  rose: { w: 'rose', c: 1, f: 1, t: 'plant', b() { const k = new Kit({ aoH: .3 }), c = ['#ff8fb4', '#ffd36e', '#c5a8ff', '#ff9f8a', '#8fcbff', '#fff']; k.add(cyl(.48, .5, .1, .04), '#b98a68'); for (let i = 0; i < 7; i++) flower(k, i ? Math.sin(i) * .31 : 0, i ? Math.cos(i) * .31 : 0, c[i % 6], .35 + (i % 3) * .1, 1.1); return k.build(); } },
  mush: { w: 'mushroom', c: 2, f: 1, t: 'plant', b() { const k = new Kit({ aoH: .3 }); for (const [x, z, s] of [[0, 0, 1], [.36, .2, .55], [-.33, .22, .45]]) { k.add(cyl(.13 * s, .19 * s, .5 * s, .05), P.cream, x, 0, z); k.add(dome(.42 * s, .85), '#ff7c86', x, .42 * s, z, { m: 'gloss' }); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i % 2 ? .2 : .33; k.add(ball(.065 * s, 8), '#fff', x + Math.sin(a) * r * s, (.42 + .355 * Math.sqrt(1 - (r / .42) ** 2)) * s, z + Math.cos(a) * r * s, { s: [1, .5, 1] }); } } return k.build(); } },
  pond: { w: 'pond', c: 6, f: 3, t: 'plant', b() { const k = new Kit({ ao: false }); k.add(cyl(1.25, 1.25, .1, .04, 36), '#8fdcf5', 0, 0, 0, { m: 'gloss', s: [1, 1, .85] }); const r = rng(4); for (let i = 0; i < 17; i++) { const a = i / 17 * TAU; k.add(ball(.2 + r() * .08, 12), i % 2 ? '#e4dce8' : '#d3cadd', Math.sin(a) * 1.28, .06, Math.cos(a) * 1.1, { s: [1.15, .7, 1] }); } for (const [x, z] of [[-.5, .3], [.45, -.3], [.55, .4]]) { k.add(cyl(.22, .22, .04, .015), '#8bd98e', x, .1, z); k.add(ball(.09, 10), P.pink, x, .18, z); } k.at(0, .02, -.1, .6, .62); duckParts(k); return k.build(); } },

  house: { w: 'house', c: 12, f: 4, t: 'home', b: houseM('#ffcfa6', '#ff8f9f', '#8fcbff') },
  blue: { w: 'house', c: 12, f: 4, t: 'home', b: houseM('#a8d8ff', '#b79cff', '#ffdc7d') },
  pink: { w: 'house', c: 12, f: 4, t: 'home', b: houseM('#ffb9d2', '#8edcb8', '#fff') },
  castle: { w: 'castle', c: 30, f: 5, t: 'home', b() { const k = new Kit(), w = '#f4e6ff'; k.add(rbox(3.4, 2.4, 2.4, .2), w, 0, 1.2, 0); for (let i = 0; i < 6; i++) k.add(rbox(.36, .4, .36, .07), w, -1.4 + i * .56, 2.5, 1.05); for (const [x, z, h, r, c] of [[-1.9, .9, 3.3, .7, P.pink], [1.9, .9, 3.3, .7, P.pink], [-1.4, -1.1, 4.3, .62, P.sky], [1.4, -1.1, 4.3, .62, P.sky], [0, -.6, 5.3, .8, P.lav]]) { k.add(cyl(r, r * 1.05, h, .08), w, x, 0, z, { top: '#fff' }); k.add(cyl(r * 1.15, r * 1.1, .28, .08), P.white, x, h - .1, z); coneRoof(k, r * 1.22, 1.4, h + .1, c, undefined, x, z); win(k, x, h - 1.15, z + r - .06, .34, .5, P.yellow, { noBox: 1 }); } door(k, 0, .05, 1.2, 1.1, 1.6, '#c98fe0'); k.add(symGeo('heart', .28, .3, .15), P.rose, 0, 2.05, 1.27, { m: 'gloss' }); return k.build(); } },
  tent: { w: 'tent', c: 6, f: 2, t: 'home', b() { const k = new Kit(), n = 10; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, pos = [], uv = [], idx = []; if (i === 0 || i === 9) continue; for (let r = 0; r <= 8; r++) for (let j = 0; j <= 4; j++) { const t = r / 8, a = a0 + (a1 - a0) * j / 4, R = .05 + t * 1.05 - Math.sin(t * PI) * .12; pos.push(Math.sin(a) * R, 1.9 * (1 - t), Math.cos(a) * R); uv.push(0, 0); if (r < 8 && j < 4) { const q = r * 5 + j; idx.push(q, q + 5, q + 1, q + 5, q + 6, q + 1); } } const g = surface(pos, uv, idx); k.add(g, i % 2 ? P.sky : P.white); const g2 = g.clone(); g2.index.array.reverse(); const nn = g2.attributes.normal; for (let q = 0; q < nn.array.length; q++) nn.array[q] *= -1; k.add(g2, '#ffe3b0', 0, 0, 0, { s: .985 }); } k.add(cyl(.9, .9, .08, .03), P.pink); k.add(cap(.17, .3), P.yellow, 0, .16, .25, { rz: PI / 2 }); k.add(symGeo('star', .2, .3, .1), P.yellow, 0, 2.05, 0, { m: 'gloss' }); for (const s of [-1, 1]) k.add(cap(.045, .95, 8), P.wood, s * .62, .5, .82, { rz: s * .28, rx: -.42 }); return k.build(); } },

  lamp: { w: 'lamp', c: 2, f: 1, t: 'fun', b() { const k = new Kit(); k.add(cyl(.12, .22, .22, .05), P.lav); k.add(cyl(.05, .06, 1.75, .02), P.lav, 0, .15); k.add(cyl(.2, .1, .12, .03), P.white, 0, 1.85); k.add(ball(.26), '#fff3c9', 0, 2.12, 0, { m: 'glow' }); k.add(cone(.25, .22, .05), P.lav, 0, 2.3); for (const s of [-1, 1]) k.add(symGeo('heart', .1, .3, .15), P.rose, s * .16, 1.62, 0); return k.build(); } },
  bench: { w: 'bench', c: 3, f: 2, t: 'fun', b() { const k = new Kit(); for (let i = 0; i < 3; i++) k.add(rbox(1.7, .09, .19, .04), i % 2 ? P.white : P.pink, 0, .48, -.12 + i * .22); for (let i = 0; i < 2; i++) k.add(rbox(1.7, .2, .09, .04), i ? P.white : P.pink, 0, .75 + i * .25, -.27, { rx: -.1 }); for (const s of [-1, 1]) { k.add(rbox(.12, .48, .55, .05), P.lav, s * .66, .24, .08); k.add(rbox(.12, .65, .1, .04), P.lav, s * .66, .75, -.3, { rx: -.1 }); } return k.build(); } },
  swing: { w: 'swing', c: 7, f: 2, t: 'fun', b() { const k = new Kit(); for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(cap(.07, 1.95, 10), z > 0 ? P.pink : P.sky, s * .9, 1, z * .35, { rx: -z * .33 }); k.add(cap(.08, 1.8, 10), P.yellow, 0, 1.97, 0, { rz: PI / 2 }); const g = k.build(), q = new Kit({ ao: false }); for (const s of [-1, 1]) q.add(cyl(.02, .02, 1.45, .005, 8), P.white, s * .28, -1.45); q.add(rbox(.75, .09, .34, .04), P.rose, 0, -1.47); const sw = q.build(); sw.position.y = 1.95; g.add(sw); g.userData.anim = t => { sw.rotation.x = Math.sin(t * 2) * .45; }; return g; } },
  slide: { w: 'slide', c: 8, f: 3, t: 'fun', b() { const k = new Kit(); for (const x of [-1.1, -.45]) for (const z of [-.35, .35]) k.add(cap(.07, 1.4, 10), P.sky, x, .75, z); k.add(rbox(.85, .1, .9, .04), P.yellow, -.78, 1.35, 0); for (let i = 0; i < 4; i++) k.add(cap(.045, .6, 8), P.white, -1.12, .28 + i * .3, 0, { rx: PI / 2 }); const pts = [[-.45, 1.38], [-.1, 1.22], [.45, .6], [.9, .22], [1.35, .16]].map(p => [p[0], p[1], 0]); for (let j = -3; j <= 3; j++) k.add(taper(pts.map(p => [p[0], p[1] + (Math.abs(j) === 3 ? .12 : 0), j * .1]), [.075, .075], { seg: 24, sides: 8 }), Math.abs(j) === 3 ? P.rose : P.pink, 0, 0, 0, { m: 'gloss' }); coneRoof(k, .75, .7, 2.15, P.lav, undefined, -.78, 0); for (const z of [-.4, .4]) for (const x of [-1.13, -.42]) k.add(cap(.04, .85, 8), P.white, x, 1.75, z); return k.build(); } },
  bow: { w: 'rainbow', c: 10, f: 3, t: 'fun', b() { const k = new Kit({ ao: false }); rainbowC.forEach((c, i) => k.add(torus(1.5 - i * .15, .085, PI, 40), c, 0, .15, 0, { m: 'gloss', s: [1, 1, 1.6] })); for (const s of [-1, 1]) for (const [x, y, r] of [[0, .22, .32], [-.32, .16, .22], [.32, .17, .24]]) k.add(ball(r, 14), '#fff', s * 1.12 + x, y, .05); return k.build(); } },
  cake: { w: 'cake', c: 5, f: 2, t: 'fun', b() { const k = new Kit(), tiers = [[.8, .5, P.pink], [.56, .45, P.cream], [.33, .4, P.mint]]; let y = .12; k.add(cyl(1, .85, .12, .05), P.white); for (const [r, h, c] of tiers) { k.add(cyl(r, r, h, .09, 32), c, 0, y); const n = Math.round(r * 11); for (let i = 0; i < n; i++) { const a = i / n * TAU; k.add(ball(.085, 10), '#fff', Math.sin(a) * r, y + h - .02, Math.cos(a) * r); if (i % 2) k.add(cap(.05, .1, 8), '#fff', Math.sin(a) * r, y + h - .12, Math.cos(a) * r); } y += h; } for (let i = 0; i < 6; i++) { const a = i * 1.05; k.add(ball(.09, 10), '#ff5f7f', Math.sin(a) * .44, y - .33, Math.cos(a) * .44, { m: 'gloss' }); } k.add(cyl(.05, .05, .32, .02), P.sky, 0, y); k.add(ball(.075, 10), '#ffd25e', 0, y + .4, 0, { s: [1, 1.5, 1], m: 'glow' }); return k.build(); } },
  ice: { w: 'ice', c: 6, f: 2, t: 'fun', b() { const k = new Kit(); k.add(rbox(1.5, .8, .85, .14), P.pink, 0, .7, 0, { top: '#ffc5da' }); k.add(rbox(1.62, .1, .97, .04), P.white, 0, 1.12, 0); for (const s of [-1, 1]) { k.add(torus(.26, .06, TAU, 20), P.yellow, s * .45, .32, .46); k.add(ball(.09, 10), P.white, s * .45, .32, .47); for (const z of [-.36, .36]) k.add(cyl(.035, .035, 1.05, .01, 8), P.white, s * .7, 1.15, z); } const n = 8; for (let i = 0; i < n; i++) { const X = -.77 + i * .22; k.add(rbox(.22, .08, 1.15, .03), i % 2 ? P.white : P.sky, X, 2.22, 0); for (const z of [-1, 1]) k.add(cyl(.11, .11, .06, .02, 12), i % 2 ? P.white : P.sky, X, 2.16, z * .57 - .03, { rx: PI / 2 }); } [P.cream, P.rose, P.mint].forEach((c, i) => k.add(ball(.16, 14), c, -.45 + i * .45, 1.22, .1)); k.add(cone(.2, .55, .03), '#e9b679', 0, 2.75, 0, { rx: PI }); k.add(ball(.27, 16), '#ffb1cf', 0, 2.85, 0, { m: 'gloss' }); k.add(ball(.2, 14), P.cream, 0, 3.13, 0, { m: 'gloss' }); k.add(ball(.07, 10), '#ff5f7f', 0, 3.35, 0, { m: 'gloss' }); return k.build(); } },
  sun: { w: 'beach', c: 4, f: 2, t: 'fun', b() { const k = new Kit(); k.add(cyl(.05, .05, 2, .02), P.white, -.4, 0, -.2); const n = 10; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, pos = [], uv = [], idx = []; for (let r = 0; r <= 6; r++) for (let j = 0; j <= 3; j++) { const t = r / 6, a = a0 + (a1 - a0) * j / 3, R = t * 1.15; pos.push(-.4 + Math.sin(a) * R, 2.15 - t * t * .42, -.2 + Math.cos(a) * R); uv.push(0, 0); if (r < 6 && j < 3) { const q = r * 4 + j; idx.push(q, q + 4, q + 1, q + 4, q + 5, q + 1); } } k.add(surface(pos, uv, idx), i % 2 ? P.yellow : P.rose); } k.add(ball(.09, 10), P.white, -.4, 2.18, -.2); for (let i = 0; i < 5; i++) k.add(rbox(.22, .1, 1.5, .04), i % 2 ? P.white : P.sky, .15 + i * .2, .12, .2); k.add(cap(.1, .6), P.yellow, .55, .24, -.42, { rz: PI / 2 }); k.add(ball(.24, 18), P.rose, -.75, .24, .65, { top: P.yellow, m: 'gloss' }); return k.build(); } },
  snow: { w: 'snowman', c: 4, f: 1, t: 'fun', b() { const k = new Kit({ aoH: .4 }), c = '#fdfdff'; k.add(ball(.5), c, 0, .42, 0); k.add(ball(.38), c, 0, 1.05, 0); k.add(ball(.3), c, 0, 1.55, 0); eyes(k, 1.6, .27, .11, .045); k.add(cone(.055, .28, .02, 10), '#ff9f55', 0, 1.52, .27, { rx: PI / 2 }); k.add(torus(.27, .085, TAU, 22), P.rose, 0, 1.3, 0, { rx: PI / 2 }); k.add(cap(.08, .25, 10), P.rose, .17, 1.12, .33, { rz: .2 }); for (let i = 0; i < 2; i++) k.add(ball(.05, 8), P.sky, 0, .95 + i * .2, .37, { m: 'gloss' }); k.add(cyl(.33, .33, .06, .02), P.lav, 0, 1.78); k.add(cyl(.2, .22, .32, .05), P.lav, 0, 1.8); for (const s of [-1, 1]) k.add(taper([[s * .33, 1.1, 0], [s * .65, 1.3, .1], [s * .8, 1.5, .1]], [.035, .025]), P.brown); return k.build(); } },
  fly: { w: 'balloon', c: 14, f: 2, t: 'fun', b() { const k = new Kit({ ao: false }), n = 12; for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(1.05, 5, 18, i / n * TAU, TAU / n + .01); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); if (y < 0) { const s = 1 - (y * y) * .42; p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); p.setY(j, y * 1.25); } } g.computeVertexNormals(); k.add(g, rainbowC[i % 6], 0, 2.9, 0, { m: 'gloss' }); } k.add(rbox(.62, .48, .62, .1), P.wood, 0, .85, 0); k.add(torus(.32, .06), P.brown, 0, 1.1, 0, { rx: PI / 2 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(.018, .018, .7, .005, 6), P.white, x * .26, 1.05, z * .26); const m = k.build(), g = new THREE.Group(); g.add(m); g.userData.anim = t => { m.position.y = .35 + Math.sin(t * .8) * .35; m.rotation.y = t * .2; }; return g; } },

  dog: { w: 'dog', c: 5, f: 1, t: 'pet', pet: 1, b: () => animal({ c: '#f2bd86', belly: '#fff1dc', snout: .17, nose: '#5b4048', extra(k, y, z) { for (const s of [-1, 1]) k.add(cap(.1, .22, 12), '#c98a5b', s * .37, y - .02, z - .02, { rz: s * .3, s: [.75, 1, 1] }); k.add(taper([[0, .5, -.35], [0, .7, -.5], [0, .88, -.45]], [.07, .05]), '#c98a5b'); k.add(torus(.24, .05), P.rose, 0, y - .28, z - .1, { rx: PI / 2 - .4 }); k.add(ball(.06, 10), P.yellow, 0, y - .42, z + .16, { m: 'gold' }); k.add(ball(.05, 10), '#ff8095', 0, y - .2, z + .39, { s: [1, 1.3, .6] }); } }) },
  cat: { w: 'cat', c: 5, f: 1, t: 'pet', pet: 1, b: () => animal({ c: '#fff', belly: '#fff', snout: .1, nose: '#ff8aa3', paw: '#fff', extra(k, y, z) { for (const s of [-1, 1]) { k.add(cone(.15, .26, .05, 4), s < 0 ? '#ffb87a' : '#8a7490', s * .22, y + .24, z, { rz: -s * .3, ry: PI / 4 }); k.add(cone(.08, .15, .03, 4), '#ffb3c6', s * .22, y + .26, z + .07, { rz: -s * .3, ry: PI / 4 }); for (let i = 0; i < 2; i++) k.add(cap(.009, .16, 5), '#b9a3b8', s * .3, y - .06 - i * .06, z + .27, { rz: PI / 2 + s * (.15 - i * .25), ry: -s * .4 }); } k.add(ball(.2, 14), '#ffb87a', -.17, y + .19, z - .02, { s: [1, .75, 1] }); k.add(ball(.2, 14), '#8a7490', .19, .5, -.2, { s: [.6, .8, 1] }); k.add(taper([[0, .45, -.35], [.1, .75, -.55], [-.05, 1.05, -.48]], [.075, .055]), '#8a7490'); k.add(symGeo('bow', .13, .35, .2), P.rose, .2, y + .32, z + .13, { rz: -.3, m: 'gloss' }); } }) },
  bun: { w: 'bunny', c: 5, f: 1, t: 'pet', pet: 1, b: () => animal({ c: '#f6dfe9', belly: '#fff', snout: .1, nose: '#ff8aa3', y: .34, long: .3, extra(k, y, z) { for (const s of [-1, 1]) { k.add(cap(.09, .38, 14), '#f6dfe9', s * .15, y + .5, z - .05, { rz: -s * .14, s: [1, 1, .6] }); k.add(cap(.05, .3, 12), '#ffb9cd', s * .15, y + .5, z, { rz: -s * .14, s: [1, 1, .5] }); } k.add(ball(.14, 14), '#fff', 0, .4, -.42); k.add(rbox(.1, .08, .03, .01), '#fff', 0, y - .19, z + .34); } }) },
  duck: { w: 'duck', c: 4, f: 1, t: 'pet', pet: 1, b() { const k = new Kit({ aoH: .4 }); duckParts(k); return k.build(); } },
  pig: { w: 'pig', c: 5, f: 1, t: 'pet', pet: 1, b: () => animal({ c: '#ffb7c9', belly: '#ffd0dc', extra(k, y, z) { k.add(cyl(.13, .13, .13, .04), '#ff9db6', 0, y - .06, z + .3, { rx: PI / 2 }); for (const s of [-1, 1]) { k.add(ball(.028, 8), '#c9607e', s * .045, y - .06, z + .435); k.add(cone(.12, .18, .05, 4), '#ff9db6', s * .23, y + .24, z + .02, { rz: -s * .5, rx: .35 }); } k.add(torus(.07, .025, 5, 16), '#ff9db6', 0, .5, -.42, { ry: 1 }); } }) },
  fox: { w: 'fox', c: 6, f: 1, t: 'pet', pet: 1, b: () => animal({ c: '#ffa56b', belly: '#fff3e6', snout: .15, nose: '#5b4048', paw: '#7a5260', extra(k, y, z) { for (const s of [-1, 1]) { k.add(cone(.16, .32, .05, 4), '#ffa56b', s * .23, y + .22, z, { rz: -s * .28, ry: PI / 4, top: '#7a5260' }); k.add(ball(.15, 12), '#fff3e6', s * .2, y - .11, z + .2, { s: [1, .8, .8] }); } k.add(taper([[0, .42, -.32], [.05, .55, -.7], [.1, .85, -.9]], t => .08 + Math.sin(t * 2.6) * .13), '#ffa56b'); k.add(ball(.13, 12), '#fff3e6', .1, .85, -.9); } }) },
  uni: { w: 'unicorn', c: 12, f: 1, t: 'pet', pet: 1, b() { return animal({ c: '#fffafd', belly: '#fff', y: .62, neck: .58, snout: .2, muz: '#ffdbe7', paw: '#d6b8ff', long: .55, extra(k, y, z, by) { k.add(cone(.09, .5, .02, 12), P.yellow, 0, y + .3, z + .14, { rx: .3, m: 'gold' }); for (let i = 0; i < 3; i++) k.add(torus(.075 - i * .02, .016, TAU, 14), '#fff3c4', 0, y + .38 + i * .12, z + .165 + i * .036, { rx: PI / 2 + .3, m: 'gold' }); for (const s of [-1, 1]) { k.add(cone(.09, .22, .04, 10), '#fffafd', s * .2, y + .26, z - .02, { rz: -s * .25 }); k.add(ball(.028, 8), '#e08aa8', s * .07, y - .08, z + .455); } const m = rainbowC; for (let i = 0; i < 6; i++) k.add(ball(.17 - i * .006, 14), m[i], (i % 2 ? .07 : -.05), y + .3 - i * .17, z - .22 - i * .035); k.add(ball(.13, 12), m[0], .06, y + .33, z + .04); for (let i = 0; i < 5; i++) { const x = (i - 2) * .055; k.add(taper([[x, by + .1, -.42], [x * 1.8, by + .1, -.72], [x * 2.4, by - .25, -.85], [x * 2, by - .42, -.7]], t => .05 + Math.sin(t * PI) * .045), m[i]); } } }); } },
};
function duckParts(k) { k.add(ball(.36), '#ffe07a', 0, .34, -.05, { s: [.95, .85, 1.15] }); k.add(ball(.29), '#ffe88f', 0, .8, .16); k.add(cone(.16, .3, .05), '#ffe07a', 0, .42, -.4, { rx: -2 }); for (const s of [-1, 1]) { k.add(ball(.22, 14), '#ffd45c', s * .31, .37, -.08, { s: [.4, .7, 1.05], rx: .25 }); k.add(ball(.1, 10), '#ffa34d', s * .14, .05, .08, { s: [1, .4, 1.4] }); k.add(ball(.05, 8), '#ffb0a8', s * .2, .74, .37, { s: [1, .7, .4] }); } k.add(ball(.12, 14), '#ffa34d', 0, .75, .45, { s: [1.15, .5, 1], m: 'gloss' }); eyes(k, .85, .4, .115, .045); k.add(taper([[0, 1.07, .14], [.03, 1.18, .1], [.1, 1.2, .06]], [.04, .02], { seg: 8 }), '#ffd45c'); }

// ---------- town centre pieces ----------
export function fountain() {
  const k = new Kit(); k.add(cyl(2, 2.1, .5, .12, 40), '#f6e8f6'); k.add(cyl(1.78, 1.78, .1, .03, 40), '#8fdcf5', 0, .43, 0, { m: 'gloss' }); k.add(cyl(.28, .45, 1.1, .08), '#f6e8f6', 0, .3); k.add(cyl(1, .4, .32, .1, 32), '#fbf2fb', 0, 1.3); k.add(cyl(.86, .86, .06, .02, 32), '#8fdcf5', 0, 1.58, 0, { m: 'gloss' }); k.add(cyl(.14, .2, .6, .05), '#f6e8f6', 0, 1.5); k.add(symGeo('heart', .38, .4, .22), P.rose, 0, 2.45, 0, { m: 'gloss' });
  for (let i = 0; i < 12; i++) k.add(ball(.13, 12), i % 2 ? P.pink : P.lav, Math.sin(i / 12 * TAU) * 2, .5, Math.cos(i / 12 * TAU) * 2); return k.build();
}
export function easel() { const k = new Kit(); for (const s of [-1, 1]) k.add(cap(.08, 2.1, 10), P.wood, s * .85, 1.05, -.05, { rz: -s * .06 }); k.add(cap(.07, 2, 10), P.brown, 0, 1, -.55, { rx: .35 }); k.add(rbox(2.3, 1.8, .14, .1), P.yellow, 0, 1.65, .02, { m: 'gold' }); k.add(rbox(2.02, 1.52, .16, .03), '#fffdf8', 0, 1.65, .03); k.add(symGeo('bow', .24, .4, .2), P.rose, 0, 2.6, .1, { m: 'gloss' }); return k.build(); }
export function boat() { const k = new Kit({ ao: false }); const g = ball(1, 28).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) p.setY(i, 0); } g.computeVertexNormals(); k.add(g, P.white, 0, .55, 0, { s: [1.5, .7, .72] }); k.add(torus(1, .07, TAU, 36), P.rose, 0, .56, 0, { rx: PI / 2, s: [1.5, .72, 1] }); k.add(cyl(.06, .06, 2.6, .02), P.wood, .1, .5); for (const [s, c] of [[1, P.pink], [-1, P.cream]]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(s * .9, .3, s * (s > 0 ? 1.15 : .85), .05); sh.quadraticCurveTo(s * .7, 1.3, 0, s > 0 ? 2.1 : 1.7); sh.closePath(); k.add(extrude(sh, .06, .025), c, .1 + s * .1, .95, 0); } k.add(symGeo('heart', .2, .2, .1), P.rose, .55, 1.6, .06); return k.build(); }
export function dock() { const k = new Kit({ ao: false }); for (let i = 0; i < 9; i++) k.add(rbox(1.6, .12, .42, .05), i % 2 ? P.wood : '#e3b283', 0, .12, i * .46); for (const s of [-1, 1]) for (const z of [0, 1.8, 3.6]) { k.add(cyl(.11, .11, 1.5, .04), P.brown, s * .8, -1, z); k.add(ball(.13, 10), P.white, s * .8, .52, z); } return k.build(); }
export function cloud(seed) { const k = new Kit({ ao: false }), r = rng(seed); for (let i = 0; i < 6; i++) k.add(ball(.8 + r() * .7, 16), '#fff', (i - 2.5) * .95, r() * .5 - Math.abs(i - 2.5) * .18, r() * .7, { s: [1, .8, .9] }); const g = k.build(false); g.children[0].receiveShadow = false; return g; }
export function giftBalloon(c = P.rose) { const k = new Kit({ ao: false }); k.add(symGeo('heart', .55, .5, .3), c, 0, 1.25, 0, { m: 'gloss' }); k.add(cyl(.012, .012, .8, .003, 6), '#fff', 0, .1); k.add(rbox(.42, .36, .42, .06), P.yellow, 0, 0, 0); k.add(rbox(.44, .38, .1, .03), P.white, 0, 0, 0); k.add(rbox(.1, .38, .44, .03), P.white); k.add(symGeo('bow', .16, .35, .2), P.rose, 0, .26, 0); return k.build(); }

// ---------- 3D icons for buttons ----------
const stick = (k, c, tipc, o = {}) => { k.add(cyl(.2, .2, 1.3, .04, o.s || 24), c, 0, -.55); k.add(cyl(.06, .2, .4, .03, o.s || 24), o.cone || '#ffe6c4', 0, .73); k.add(cyl(.01, .07, .14, .01, 10), tipc, 0, 1.11); };
export const ICON = {
  pencil() { const k = new Kit({ ao: false }); stick(k, '#ffc94f', '#59c', { s: 6 }); k.add(cyl(.21, .21, .16, .02), '#d5dcea', 0, -.66, 0, { m: 'gold' }); k.add(cyl(.2, .2, .24, .08), P.rose, 0, -.88); return tilt(k); },
  marker() { const k = new Kit({ ao: false }); k.add(cyl(.26, .26, 1.1, .06), '#fff', 0, -.8); k.add(cyl(.27, .27, .5, .06), '#8f7cff', 0, -.8); k.add(cyl(.14, .24, .3, .04), '#e9e3f7', 0, .3); k.add(cyl(.08, .13, .28, .05), '#8f7cff', 0, .58); return tilt(k); },
  crayon() { const k = new Kit({ ao: false }), c = '#ff7f7f'; k.add(cyl(.27, .27, 1.3, .05), c, 0, -.85); for (const y of [-.6, .15]) k.add(cyl(.28, .28, .1, .02), '#b84c5a', 0, y); k.add(cyl(.09, .26, .45, .06), c, 0, .43); return tilt(k); },
  brush() { const k = new Kit({ ao: false }); k.add(taper([[0, -1.1, 0], [0, -.4, 0], [0, .25, 0]], [.07, .15]), P.sky, 0, 0, 0, { m: 'gloss' }); k.add(cyl(.17, .14, .35, .03), P.yellow, 0, .15, 0, { m: 'gold' }); k.add(taper([[0, .4, 0], [0, .7, 0], [0, 1.15, 0]], t => .22 * (1 - t * .8)), '#ff7fae', 0, 0, 0, { top: '#ffb0cf' }); return tilt(k); },
  rainbow() { const k = new Kit({ ao: false }); rainbowC.forEach((c, i) => k.add(torus(1 - i * .13, .07, PI, 32), c, 0, -.45, 0, { m: 'gloss' })); for (const s of [-1, 1]) for (const x of [-.18, .18]) k.add(ball(.24, 14), '#fff', s * .7 + x, -.45, .1); return k.build(); },
  glitter() { const k = new Kit({ ao: false }); k.add(cyl(.42, .42, .95, .12), '#ffd6f0', 0, -.85, 0, { m: 'gloss', top: '#d7b8ff' }); k.add(cyl(.3, .4, .22, .06), P.yellow, 0, .1, 0, { m: 'gold' }); for (const [x, y, s, c] of [[-.45, .65, .28, P.yellow], [.4, .8, .34, P.rose], [0, 1.1, .2, P.sky]]) k.add(symGeo('star', s, .4, .15), c, x, y, 0, { m: 'gloss' }); k.add(symGeo('star', .24, .3, .12), P.yellow, 0, -.35, .42, { m: 'gold' }); return k.build(); },
  bucket() { const k = new Kit({ ao: false }); k.add(cyl(.62, .46, .95, .06), '#fff', 0, -.75); k.add(cyl(.55, .55, .1, .03), '#ff7fae', 0, .16, 0, { m: 'gloss' }); for (const [x, l] of [[-.3, .5], [0, .75], [.28, .4]]) k.add(cap(.11, l, 12), '#ff7fae', x, .15 - l / 2, .52, { m: 'gloss' }); k.add(torus(.6, .04, PI, 28), P.yellow, 0, .15, 0, { m: 'gold', rx: -.5 }); return k.build(); },
  eraser() { const k = new Kit({ ao: false }); k.add(rbox(1.5, .55, .7, .16), P.pink, 0, 0, 0); k.add(rbox(.85, .6, .75, .06), P.sky, -.35, 0, 0); k.add(rbox(.2, .62, .77, .04), '#fff', -.3, 0, 0); return tilt(k, .4); },
  stamp() { const k = new Kit({ ao: false }); k.add(ball(.36), P.rose, 0, .75, 0, { m: 'gloss' }); k.add(cyl(.14, .3, .75, .05), P.wood, 0, -.15); k.add(cyl(.62, .66, .3, .08), P.lav, 0, -.45); k.add(symGeo('star', .5, .2, .08), P.yellow, 0, -.62, .45, { rx: .3 }); return k.build(); },
  mirror() { const k = new Kit({ ao: false }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.add(ball(.42 - i * .08, 16), [P.pink, P.lav, P.sky][i], s * (.45 + i * .06), .45 - i * .45, 0, { s: [1, .9, .35] }); k.add(cap(.09, 1.2), P.dark, 0, 0, .05); return k.build(); },
  comb() { const k = new Kit({ ao: false }); k.add(rbox(1.7, .4, .2, .1), P.lav, 0, .35, 0, { m: 'gloss' }); for (let i = 0; i < 9; i++) k.add(cap(.06, .6, 8), P.lav, -.72 + i * .18, -.1, 0, { m: 'gloss' }); k.add(symGeo('flower', .22, .3, .12), P.rose, -.55, .4, .14); return tilt(k, .3); },
  dye() { const k = new Kit({ ao: false }); k.add(cyl(.45, .45, .95, .12), '#fff', 0, -.9, 0, { top: '#ffe3ef' }); k.add(cyl(.12, .36, .4, .05), P.rose, 0, .08); k.add(cyl(.05, .1, .4, .03), P.rose, 0, .45); [P.rose, P.yellow, P.sky].forEach((c, i) => k.add(ball(.16, 12), c, -.27 + i * .27, -.45, .4, { m: 'gloss' })); return tilt(k, .25); },
  lips() { const k = new Kit({ ao: false }); k.add(cyl(.33, .33, .7, .06), P.lav, 0, -1, 0, { m: 'gloss' }); k.add(cyl(.28, .28, .3, .03), P.yellow, 0, -.35, 0, { m: 'gold' }); const g = cyl(.23, .23, .95, .12).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .5) p.setY(i, p.getY(i) - (.23 - p.getX(i)) * 1.1 * ((p.getY(i) - .5) / .45)); g.computeVertexNormals(); k.add(g, '#ff4f87', 0, -.05, 0, { m: 'gloss' }); return tilt(k, .3); },
  eyes() { const k = new Kit({ ao: false }); k.add(rbox(1.7, .22, 1.15, .1), '#fff', 0, 0, 0, { rx: .9 }); rainbowC.forEach((c, i) => k.add(cyl(.21, .21, .1, .04), c, -.52 + (i % 3) * .52, .2 - Math.floor(i / 3) * .38, .12 + Math.floor(i / 3) * .3, { rx: .9, m: 'gloss' })); return k.build(); },
  cheeks() { const k = new Kit({ ao: false }); k.add(cyl(.62, .62, .28, .1), P.rose, 0, -.75, 0, { m: 'gloss' }); k.add(ball(.58), '#ffc3d6', 0, -.05, 0, { s: [1, .75, 1], top: '#fff' }); k.add(symGeo('bow', .34, .4, .2), P.rose, 0, .5, .1, { m: 'gloss' }); return k.build(); },
  sponge() { const k = new Kit({ ao: false }); k.add(rbox(1.4, .75, .7, .2), '#ffe27a', 0, -.2, 0); for (const [x, y, r] of [[-.4, .35, .3], [.1, .5, .38], [.5, .3, .25], [-.05, .95, .18], [.6, .85, .13]]) k.add(ball(r, 16), '#d9f3ff', x, y, .15, { m: 'gloss', top: '#fff' }); return k.build(); },
  dress() { const k = new Kit({ ao: false }); k.add(cyl(.26, .85, 1.2, .08), P.rose, 0, -1, 0, { s: [1, 1, .5], top: P.pink }); k.add(cyl(.38, .28, .6, .1), P.pink, 0, .15, 0, { s: [1, 1, .55] }); for (const s of [-1, 1]) k.add(ball(.2, 14), P.pink, s * .42, .6, 0); k.add(symGeo('bow', .28, .4, .2), P.yellow, 0, .2, .2, { m: 'gloss' }); for (let i = 0; i < 5; i++) k.add(ball(.07, 8), '#fff', -.45 + i * .22, -.6 + (i % 2) * .3, .4); return k.build(); },
  fabric() { const k = new Kit({ ao: false }); [P.rose, P.yellow, P.sky].forEach((c, i) => { k.add(cyl(.34, .34, 1.7, .05), c, .85, -.45 + (i === 2 ? .58 : 0), (i === 2 ? 0 : (i - .5) * .7), { rz: PI / 2 }); k.add(cyl(.12, .12, 1.74, .02), '#fff', .87, -.45 + (i === 2 ? .58 : 0), (i === 2 ? 0 : (i - .5) * .7), { rz: PI / 2 }); }); return tilt(k, -.1); },
  shoe() { const k = new Kit({ ao: false }); k.add(ball(.5), P.rose, .3, -.35, 0, { s: [1.3, .75, .85], m: 'gloss' }); k.add(cyl(.38, .42, .85, .1), P.rose, -.35, -.55, 0, { m: 'gloss' }); k.add(rbox(1.75, .16, .85, .08), '#fff', .1, -.7, 0); k.add(torus(.36, .09), '#fff', -.35, .3, 0, { rx: PI / 2 }); k.add(symGeo('bow', .26, .4, .2), P.yellow, .3, .05, .2, { m: 'gloss' }); return k.build(); },
  hammer() { const k = new Kit({ ao: false }); k.add(cap(.12, 1.5), P.wood, 0, -.3, 0); k.add(rbox(1.15, .5, .5, .14), P.rose, 0, .6, 0, { m: 'gloss' }); k.add(cyl(.28, .28, .16, .04), P.yellow, .56, .6, 0, { rz: -PI / 2, m: 'gold' }); return tilt(k, -.5); },
  art() { const k = new Kit({ ao: false }); k.add(rbox(1.9, 1.5, .16, .1), P.yellow, 0, 0, 0, { m: 'gold' }); k.add(rbox(1.6, 1.2, .2, .03), '#cdeeff', 0, 0, 0); k.add(ball(.2, 14), '#ffd25e', .45, .3, .1, { s: [1, 1, .4] }); k.add(ball(.6), P.green, -.3, -.62, .05, { s: [1, .7, .2] }); k.add(symGeo('heart', .22, .2, .1), P.rose, -.3, .02, .12); return k.build(); },
  sheet() { const k = new Kit({ ao: false }); k.add(rbox(1.4, 1.7, .1, .06), '#fff', 0, 0, 0); k.add(symGeo('star', .55, .12, .05), P.dark, 0, .15, .05); k.add(symGeo('star', .43, .2, .05), P.yellow, 0, .15, .06); k.at(.55, -.35, .35, 0, .6); stick(k, P.rose, P.rose); k.at(); return k.build(); },
  sign() { const k = new Kit({ ao: false }); k.add(cap(.09, 1.7), P.wood, 0, -.3, -.1); signFrame(k, .3, 0, 1.6, .8, '#fff'); k.add(symGeo('heart', .28, .2, .1), P.rose, 0, .32, .14, { m: 'gloss' }); return k.build(); },
  home: () => ITEMS.house.b(), plant: () => ITEMS.tree.b(), fun: () => ITEMS.cake.b(), pet: () => ITEMS.cat.b(),
};
function tilt(k, a = -.55) { const g = k.build(), o = new THREE.Group(); g.rotation.z = a; o.add(g); return o; }
