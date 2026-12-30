// Her own market stall, where friends come to buy, and the fashion show outside the dress shop.
import { THREE, Kit, rbox, ball, cyl, symGeo, canvas, texture, rnd, pick, tween, bounce, popIn, ease, TAU, shade, dispose } from './core.js';
import { PAL as P, ITEMS, cone } from './models.js';
import { state, save, img, whole } from './store.js';
import { play, say, setMood, mood } from './audio.js';
import { thumb, dropThumb, itemThumb, sparkle, giveHearts, word } from './ui.js';
import { craftPic } from './craft.js';
import { single as one, neckKit } from './character.js';
import { treat, TREATW } from './treats.js';

const PI = Math.PI, FINDS = ['shell', 'starfish', 'carrot', 'berry', 'sunflower', 'pumpkin', 'tulip'];
export const STALL = [-3.9, 29.1], WALK = [0, -.2, 5.2]; // where her stall stands; the runway's x, start and end
function juice() { const k = new Kit({ ao: false }); k.add(cyl(.2, .15, .46, .04, 18), '#ffd0e0', 0, 0, 0, { m: 'gloss', top: '#ff9fbf' }); k.add(cyl(.215, .215, .05, .02, 18), '#fff', 0, .44, 0); k.add(cyl(.022, .022, .5, .01, 8), '#8bd68b', .07, .25, 0, { rz: -.2 }); k.add(cyl(.11, .11, .03, .01, 16), P.yellow, -.19, .4, 0, { rz: PI / 2, m: 'gloss' }); return k.build(); }
function cookie() { const k = new Kit({ ao: false }); k.add(cyl(.27, .27, .09, .04, 22), '#e9b877', 0, 0, 0, { top: '#f2c98c' }); for (const [x, z, c] of [[.09, .06, P.pink], [-.1, .1, P.sky], [-.04, -.12, P.mint], [.13, -.1, P.yellow], [-.15, -.04, P.lav], [.02, 0, P.rose]]) k.add(ball(.042, 8), c, x, .09, z, { s: [1, .6, 1], m: 'gloss' }); return k.build(); }
// what her shop can sell: two things that are always there, what she found or grew, and above all what she made herself
const BASIC = { juice: { w: 'juice', h: 1, make: juice, pic: () => thumb('g-juice', juice, { rx: .2, zoom: 1.25 }) }, cookie: { w: 'cookie', h: 1, make: cookie, pic: () => thumb('g-cookie', cookie, { rx: .75, zoom: 1.2 }) } }, SHELF = 6;
function framed(im) { const k = new Kit({ ao: false }); k.add(rbox(.62, .5, .05, .02), '#fff', 0, .25, 0); k.add(rbox(.07, .3, .05, .02), '#ffd9e6', 0, .16, -.12, { rx: .5 }); const g = k.build(), t = new THREE.Texture(im), m = new THREE.Mesh(new THREE.PlaneGeometry(.54, .42), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; m.material.userData.own = 1; m.position.set(0, .25, .03); g.add(m); g.rotation.x = -.14; const o = new THREE.Group(); o.add(g); o.userData.free = () => t.dispose(); return o; }
function beadsOn(code) { const o = new THREE.Group(), n = one(neckKit, 'my:' + code), k = new Kit({ ao: false }); k.add(cyl(.2, .24, .05, .02, 20), '#ffe6ef', 0, 0, 0); k.add(ball(.15, 14), '#fff6ea', 0, .05, 0, { s: [1, 1.5, .8] }); const b = new THREE.Box3().setFromObject(n), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), f = .36 / Math.max(z.x, z.z, .01); n.scale.setScalar(f); n.position.set(-c.x * f, .26 - c.y * f, -c.z * f + .02); n.rotation.x = .25; o.add(k.build(), n); return o; }
export function goodOf(k) {
  if (BASIC[k]) return { k, n: 99, own: 0, ...BASIC[k] }; if (FINDS.includes(k)) { const n = state.bag?.[k] || 0; return n > 0 ? { k, n, own: 0, w: ITEMS[k].w, h: 2, pic: () => itemThumb(k), make: () => ITEMS[k].b() } : null; }
  const i = k.indexOf(':'), a = k.slice(0, i), b = k.slice(i + 1);
  if (a === 'cake') { const c = (state.cakes || []).find(c => c.i === b); return c ? { k, n: 99, own: 1, w: TREATW[c.s.k] || 'cake', h: 2, pic: () => thumb('g-' + JSON.stringify(c.s), () => treat(c.s), { rx: .22 }), make: () => treat(c.s) } : null; }
  if (a === 'neck') return (state.crafts || []).includes(b) ? { k, n: 99, own: 1, w: 'beads', h: 2, pic: () => thumb('neckmy:' + b, () => one(neckKit, 'my:' + b), { zoom: 1.12 }), make: () => beadsOn(b) } : null;
  if (a === 'art') { const im = img.get(b); return im && state.art.includes(b) ? { k, n: 99, own: 1, w: 'art', h: 2, pic: () => im.src, make: () => framed(im) } : null; }
  return null;
}
export const allGoods = () => [...new Set([...(state.cakes || []).map(c => 'cake:' + c.i), ...(state.crafts || []).slice(0, 8).map(c => 'neck:' + c), ...state.art.slice(0, 8).map(a => 'art:' + a), ...FINDS, 'juice', 'cookie', ...(state.shelf || [])])].map(goodOf).filter(Boolean); // what is on the shelf is always in the list, however old
const onShelf = () => state.shelf ||= [...(state.crafts || []).slice(0, 2).map(c => 'neck:' + c), 'juice', 'cookie'];
export const shelf = () => { let l = onShelf().map(goodOf).filter(Boolean); if (l.length > SHELF) { const out = l.slice(SHELF).map(g => g.k); state.shelf = state.shelf.filter(k => !out.includes(k)); l = l.slice(0, SHELF); } if (!l.length) { state.shelf.push('juice'); l.push(goodOf('juice')); } return l; }; // never an empty shop
export function shelve(k) { const s = state.shelf = onShelf().filter(x => goodOf(x) || !whole); if (!s.includes(k) && goodOf(k) && s.length < SHELF) { s.unshift(k); save(); return true; } return false; } // a new thing she made goes straight on her shelf, if there is room
// how her shop looks is hers to choose
export const AWNING = ['#ff9fbf', '#ffb37a', '#ffd35c', '#8fdcae', '#8fcbff', '#b79cff', '#ff7f9f', '#7fd8d0'], COUNTER = ['#fff6ea', '#ffe1ec', '#e2f1ff', '#e3f7e8', '#fff3c4', '#efe4ff'], TOPPERS = ['heart', 'star', 'bow', 'flower', 'cup', 'crown'], GARLANDS = ['hearts', 'stars', 'flags', 'lights'];
export const stallSpec = () => { const s = { a: 0, c: 0, t: 'heart', g: 'hearts', ...(state.stall || {}) }; s.a = AWNING[s.a] ? s.a : 0; s.c = COUNTER[s.c] ? s.c : 0; if (!TOPPERS.includes(s.t)) s.t = 'heart'; if (!GARLANDS.includes(s.g)) s.g = 'hearts'; return s; };
const FIVE = [P.pink, P.yellow, P.sky, P.mint, P.lav];
export function topper(k, t, x = 0, y = 0, z = 0) {
  if (t === 'heart') k.add(symGeo('heart', .3, .3, .1), P.rose, x, y + .3, z, { m: 'gloss' }); else if (t === 'star') k.add(symGeo('star', .34, .3, .1), P.yellow, x, y + .34, z, { m: 'gold' }); else if (t === 'bow') k.add(symGeo('bow', .36, .4, .2), P.rose, x, y + .26, z, { m: 'gloss' });
  else if (t === 'flower') { k.add(symGeo('flower', .32, .3, .1), '#ff9cc2', x, y + .32, z, { m: 'gloss' }); k.add(ball(.12, 12), P.yellow, x, y + .32, z + .1, { s: [1, 1, .6] }); }
  else if (t === 'cup') { k.add(cyl(.2, .15, .26, .03, 16), P.sky, x, y, z); k.add(ball(.24, 14), '#fff', x, y + .3, z, { s: [1, .75, 1] }); k.add(ball(.16, 12), '#ffd3e3', x, y + .46, z, { s: [1, .8, 1] }); k.add(ball(.07, 10), '#ff5f7f', x, y + .62, z, { m: 'gloss' }); }
  else { k.add(cyl(.26, .26, .16, .03, 20), P.yellow, x, y, z, { m: 'gold' }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.add(cone(.07, .22, .02, 10), P.yellow, x + Math.sin(a) * .2, y + .14, z + Math.cos(a) * .2, { m: 'gold' }); k.add(ball(.04, 8), [P.rose, P.sky, P.mint, P.lav, P.pink][i], x + Math.sin(a) * .2, y + .38, z + Math.cos(a) * .2, { m: 'gloss' }); } }
}
export function garland(k, g, i, x, y, z) { const c = FIVE[i % 5]; if (g === 'hearts') k.add(symGeo('heart', .075, .3, .1), c, x, y, z, { m: 'gloss' }); else if (g === 'stars') k.add(symGeo('star', .085, .3, .1), c, x, y, z, { m: 'gloss' }); else if (g === 'flags') k.add(rbox(.15, .15, .03, .012), c, x, y - .02, z, { rz: PI / 4 }); else k.add(ball(.065, 10), c, x, y, z, { m: 'glow' }); }

export function stallModel(sp = stallSpec()) { // a counter in front, shelves and a little roof behind, so she can be seen serving
  const k = new Kit(), W = 2.7, A = AWNING[sp.a], C = COUNTER[sp.c], soft = shade(A, .5); k.add(rbox(W, .9, .7, .1), C, 0, .45, .55, { top: shade(C, .3) }); for (let i = 0; i < 6; i++) k.add(rbox(W / 6 - .03, .62, .04, .015), i % 2 ? '#fff' : soft, -W / 2 + W / 12 + i * W / 6, .43, .91); k.add(rbox(W + .16, .1, .9, .045), soft, 0, .95, .55, { top: shade(soft, .35) });
  k.add(rbox(W, 2.3, .14, .05), shade(C, -.04), 0, 1.15, -1.08); for (const y of [1.05, 1.7]) k.add(rbox(W - .1, .07, .36, .025), soft, 0, y, -.86); for (const x of [-1.31, 1.31]) k.add(cyl(.06, .06, 2.62, .02, 10), '#fff', x, 0, -1.06);
  for (let i = 0; i < 7; i++) { const x = -1.26 + i * .42, c = i % 2 ? '#fff' : A; k.add(rbox(.42, .07, 1.05, .03), c, x, 2.52, -.66, { rx: .3 }); k.add(ball(.21, 12), c, x, 2.3, -.17, { s: [1, .75, .32] }); }
  k.add(rbox(1.84, .9, .1, .04), '#fff', 0, 3.25, -1); topper(k, sp.t, 0, 3.72, -.98);
  for (let i = 0; i < 9; i++) { const u = i / 8; garland(k, sp.g, i, -1.2 + u * 2.4, .84 - Math.sin(u * PI) * .13, .95); }
  for (const [x, c] of [[-1, P.pink], [-.6, P.sky], [-.2, P.yellow]]) { k.add(cyl(.11, .09, .3, .03, 12), c, x, 1.09, -.86, { m: 'gloss' }); k.add(cyl(.12, .12, .04, .015, 12), '#fff', x, 1.38, -.86); } for (const [x, c] of [[.35, P.mint], [.8, P.lav]]) { k.add(rbox(.3, .26, .24, .05), c, x, 1.22, -.86); k.add(symGeo('star', .07, .3, .1), '#fff', x, 1.22, -.73); }
  for (const [x, c] of [[-.9, P.rose], [-.3, P.yellow], [.3, P.sky], [.9, P.pink]]) k.add(ball(.13, 10), c, x, 1.86, -.86, { m: 'gloss' }); return k.build();
}
function starPost() { const k = new Kit(); k.add(cyl(.34, .4, .16, .06, 20), '#ffd9e6', 0, 0, 0, { top: '#ffe6ef' }); k.add(cyl(.055, .055, 1.75, .02, 10), '#fff', 0, .16, 0); k.add(symGeo('star', .42, .3, .12), P.yellow, 0, 2.2, 0, { m: 'gold' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.add(ball(.05, 8), i % 2 ? '#fff' : P.pink, Math.sin(a) * .56, 2.2 + Math.cos(a) * .56, 0, { m: 'glow' }); } k.add(symGeo('bow', .2, .4, .2), P.rose, 0, 1.55, .07, { m: 'gloss' }); return k.build(); }
const single = (geo, c, o = {}) => { const k = new Kit({ ao: false }); k.add(geo, c, 0, 0, 0, o); return k.build(); };
const giftBox = () => { const k = new Kit({ ao: false }); k.add(rbox(.6, .46, .6, .06), P.pink, 0, .23, 0); k.add(rbox(.66, .14, .66, .05), P.rose, 0, .5, 0); k.add(rbox(.12, .62, .64, .02), P.yellow, 0, .3, 0); k.add(rbox(.64, .62, .12, .02), P.yellow, 0, .3, 0); k.add(symGeo('bow', .22, .4, .2), P.yellow, 0, .66, 0, { m: 'gloss' }); return k.build(); }, giftPic = () => thumb('g-gift', giftBox, { ry: -.5, rx: .3 });
export const topPic = t => thumb('tp-' + t, () => { const k = new Kit({ ao: false }); topper(k, t); return k.build(); }, { ry: -.25, rx: .1 }), garPic = g => thumb('gl-' + g, () => { const k = new Kit({ ao: false }); for (let i = 0; i < 3; i++) garland(k, g, i, (i - 1) * .21, i === 1 ? -.05 : 0, 0); return k.build(); }, { ry: 0, rx: .05 }), shelfPic = () => thumb('g-shelf', () => { const k = new Kit({ ao: false }); k.add(rbox(1.3, .08, .44, .03), '#ffd9e6', 0, 0, 0); const g = k.build(), j = juice(), c = cookie(); j.position.set(-.36, .04, 0); c.position.set(.3, .04, 0); c.rotation.x = .9; c.position.y = .22; g.add(j, c); return g; }, { ry: -.3, rx: .2 });
export const stallPic = () => thumb('p-stall', () => { const m = stallModel(); m.userData.free = () => dispose(m); return m; }, { ry: -.3, rx: .12, zoom: 1.15 }), showPic = () => thumb('p-show', starPost, { ry: -.2, rx: .05 });

export function market(pl) {
  const T = pl.town, [sx, sz] = STALL, me = () => T.people.me, name = q => state.folk[q.id]?.n || 'She', free = q => !q.me && !q.ask && !q.script;
  const step = (q, x, z, sp, dt) => { const o = q.o, dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d < .08) return true; const m = Math.min(d, sp * dt); o.position.x += dx / d * m; o.position.z += dz / d * m; turn(q, Math.atan2(dx, dz), dt); q.p.act = 'walk'; q.p.speed = sp > 2 ? 1.2 : .9; return false; };
  const turn = (q, to, dt, k = 9) => { let a = to - q.o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); q.o.rotation.y += a * Math.min(1, dt * k); };
  const letGo = q => { if (!q) return; T.drop(q); q.script = null; q.path = []; q.wait = rnd(.2, 1.5); q.o.position.y = 0; q.p.act = 'idle'; q.p.expr = 'smile'; q.p.actT = undefined; };

  // ---------- her stall ----------
  const st = pl.put(new THREE.Group(), sx, sz), disp = new THREE.Group(); let body = stallModel(); st.add(body, disp);
  const SLOT = [-.22, .22, -.66, .66, -1.1, 1.1].map(x => [x, 1, .6]), lay = () => { for (const m of [...disp.children]) { m.userData.free?.(); m.traverse(o => o.userData.free?.()); dispose(m); } shelf().slice(0, SHELF).forEach((g, i) => { let m; try { m = g.make(); } catch { return; } const h = new THREE.Group(), b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), f = Math.min(.38 / Math.max(z.x, .01), .42 / Math.max(z.y, .01), .7 / Math.max(z.z, .01)); m.scale.multiplyScalar(f); m.position.set(-c.x * f, -b.min.y * f, -c.z * f); h.add(m); h.position.set(...SLOT[i]); h.userData.k = g.k; disp.add(h); }); };
  const redo = () => { dispose(body); body = stallModel(); st.add(body); dropThumb('p-stall'); lay(); }; lay(); pl.resets.push(redo);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.66, .74), new THREE.MeshStandardMaterial({ roughness: .7 })); sign.position.set(0, 3.25, -.94); st.add(sign); T.signMesh.stall = sign; pl.solid(sx, sz + .5, 3, 1); pl.solid(sx, sz - 1.1, 3, 1);
  const sg = new THREE.Group(); sg.position.set(sx, 0, sz - .94); T.scene.add(sg); T.ents.push({ t: 'sign', id: 'stallsign', o: sg, box: [1.8, .9, .5], cy: 3.25, tap: () => { bounce(sign, .08); play('pop'); T.onSignTap?.('stall'); } });
  const S = { c: null, ph: '', t: 0, want: null, n: 0 }, spot = [sx + 2.05, sz + .75], off = [[sx + 3.4, sz + 3.3], [sx + 7.5, sz + 4.2]], BY = sz - .32;
  const next = () => { const c = Object.values(T.people).filter(free); if (!c.length) return; const q = pick(c), o = q.o.position; q.script = 'stall'; q.path = []; T.drop(q); if (Math.hypot(o.x - spot[0], o.z - spot[1]) > 11) { const [x, z] = off[1]; o.set(x + rnd(-1, 1), 0, z + rnd(-.5, .5)); popIn(q.o); } S.c = q; S.ph = 'come'; S.leg = 0; S.way = [...(T.route(o, spot) || [off[0]]), spot]; };
  const sell = { reach: 4.2, at: () => [sx + .2, sz + 1.8], act: () => [stallPic(), 'shop'],
    start: q => { q.o.position.set(sx, 0, BY); q.o.rotation.y = 0; q.p.act = 'idle'; q.p.expr = 'joy'; S.c = null; S.t = .7; S.n = 0; lay(); const m = T.mine; if (m && !m.held) { m.held = S.pet = 1; m.path = []; m.o.position.set(sx - 2.05, 0, sz + .75); m.o.rotation.set(0, .45, 0); popIn(m.o); } bounce(st, .05); play('spark'); T.onPlace?.('stall'); },
    tick: (dt, q) => {
      q.o.position.set(sx, 0, BY); const c = S.c; turn(q, c && S.ph !== 'come' ? Math.atan2(c.o.position.x - sx, c.o.position.z - BY) * .5 : 0, dt, 5); if (!(q.p.actT > 0)) q.p.act = 'idle';
      if (!c) { if ((S.t -= dt) < 0) { S.t = 1; next(); } return; } const o = c.o.position;
      if (S.ph === 'come') { const g = S.way[0] || spot; if (step(c, g[0], g[1], 2.7, dt)) { S.way.shift(); if (S.way.length) { /* on to the next corner */ } else { S.ph = 'ask'; S.t = 0; const s = shelf(), own = s.filter(g => g.own), any = s.length > 1 && Math.random() < .3, g = pick(own.length && Math.random() < .65 ? own : s); c.p.act = 'idle'; c.p.wave(1.4); if (any || !g) { S.want = '?'; T.bubble(c, giftPic()); word('you pick', ''); say(`${name(c)} says: you choose for me!`); } else { S.want = g.k; T.bubble(c, g.pic()); word(g.w); say(`${name(c)} wants ${a(g.w)}${g.w}!`); } T.onStall?.(); } } }
      else if (S.ph === 'ask') { turn(c, Math.atan2(sx - o.x, BY - o.z) * .6, dt); if (c.p.act === 'walk') c.p.act = 'idle'; if ((S.t += dt) > 7) { S.t = 0; c.p.wave(1.2); if (S.want !== '?') T.onStall?.(S.want, true); } }
      else if (S.ph === 'happy') { if ((S.t -= dt) < 0) { S.ph = 'go'; S.leg = 0; } }
      else if (S.ph === 'go') { const g = off[S.leg]; if (step(c, g[0], g[1], 2.4, dt)) { if (S.leg++) { letGo(c); S.c = null; S.t = .5; } } }
      c.p.update(dt);
    },
    stop: () => { letGo(S.c); S.c = null; S.want = null; if (S.pet && T.mine) { T.mine.held = 0; T.trail.length = 0; } S.pet = 0; return [sx + .2, sz + 1.8]; } };
  pl.ent(st, [3, 3.6, 2.2], 1.8, () => { bounce(st, .04); play('spark'); }, sell);
  const a = w => w === 'beads' || w === 'juice' || w === 'art' ? '' : /^[aeiou]/.test(w) ? 'an ' : 'a ', hop = k => { const h = disp.children.find(h => h.userData.k === k); if (h) bounce(h, .3); };
  T.stall = { hop, shelf, all: allGoods, has: k => onShelf().includes(k) && !!goodOf(k), want: () => S.ph === 'ask' ? S.want : null, sold: () => S.n, spec: stallSpec, lay,
    toggle(k) { // she puts a thing on her shelf, or takes it off
      shelf(); const s = onShelf(), i = s.indexOf(k); if (i >= 0) { if (shelf().length < 2) return 'last'; if (S.ph === 'ask' && S.want === k) return 'wanted'; s.splice(i, 1); save(); lay(); return 'off'; }
      if (!goodOf(k)) return null; if (shelf().length >= SHELF) return 'full'; state.shelf = s.filter(x => goodOf(x) || !whole); state.shelf.push(k); save(); lay(); hop(k); if (goodOf(k).own) T.onStick?.('shelf'); return 'on';
    },
    set(part, v) { state.stall = { ...stallSpec(), [part]: v }; save(); redo(); bounce(st, .06); pl.fx(st.position, part === 't' ? 3.9 : 1.6, 14, ['star', 'spark', 'heart'], 190); T.onStick?.('myshop'); },
    give(k) { // she hands something over: what was asked for, or her own pick when the friend said "you choose"
      const c = S.c, g = goodOf(k); if (!c || S.ph !== 'ask' || !g) return null; const any = S.want === '?'; if (!any && k !== S.want) { const w = goodOf(S.want); play('no'); c.p.wave(.8); if (w) say(`${name(c)} wants ${a(w.w)}${w.w}.`); T.onStall?.(S.want, true); return false; }
      if (FINDS.includes(k) && state.bag?.[k] > 0) { state.bag[k]--; if (!state.bag[k]) state.shelf = onShelf().filter(x => x !== k); } save(); S.n++; S.ph = 'happy'; S.t = 1.7; S.want = null; T.drop(c); c.p.cheer(1.7); c.p.expr = 'joy'; me().p.cheer(1.2); bounce(st, .05); hop(k); play('yay'); const s = pl.fx(c.o.position, 1.3, 16, ['heart', 'star', 'spark'], 200); giveHearts(g.h + (any ? 1 : 0), s.x, s.y); T.onStick?.('shop'); if (!goodOf(k)) lay();
      if (any) setTimeout(() => say(pick(['I love it! Thank you!', 'Oh, just what I wanted!', 'You always know!'])), 500); else if (S.n % 4 === 0) setTimeout(() => say(pick(['What a good shop!', 'Everybody loves your shop!', 'You are so kind!'])), 900); return true;
    } };

  // ---------- the fashion show ----------
  const [wx, z0, z1] = WALK, L = z1 - z0, post = pl.put(starPost(), wx + 2.45, z0 + .25), cv = canvas(128, 512), g = cv.getContext('2d'); g.fillStyle = '#ff6fa3'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#ffd35c'; g.fillRect(0, 0, 9, 512); g.fillRect(119, 0, 9, 512); g.fillStyle = '#ff8fb8'; for (let i = 0; i < 8; i++) { g.save(); g.translate(64, 32 + i * 64); g.rotate(i % 2 ? .3 : -.3); g.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - PI / 2, r = j % 2 ? 9 : 21; g[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }
  const rug = new THREE.Group(), mat = new THREE.Mesh(new THREE.PlaneGeometry(1.8, L), new THREE.MeshStandardMaterial({ map: texture(cv), roughness: .9, polygonOffset: true, polygonOffsetFactor: -4 })), roll = single(cyl(.2, .2, 1.84, .05, 16), '#ff6fa3', { rz: PI / 2 }); mat.rotation.x = -PI / 2; mat.position.set(0, 0, L / 2); mat.receiveShadow = true; rug.add(mat); rug.position.set(wx, .05, z0); rug.scale.z = .001; rug.visible = false; T.scene.add(rug); roll.position.set(wx + .92, .02, z0 + .1); T.scene.add(roll);
  const W = { on: false, crowd: [], f: null, ph: '', t: 0, ov: null, lap: 0, next: 0 }, lane = .4, top = z0 + .55, end = z1 - .6, flash = n => { for (let i = 0; i < n; i++) { const q = pick(W.crowd); if (q) pl.fx(q.o.position, 1.5, 3, ['spark', 'star'], 90); } }, cheer = (t = 1.2) => { for (const q of W.crowd) if (q !== W.f?.q) q.p.cheer(t + rnd(.3)); };
  const show = { reach: 5, at: () => [wx - lane, top], act: () => [showPic(), 'show'],
    start: q => {
      W.on = true; W.ph = 'wait'; W.t = 1; W.ov = null; W.f = null; W.lap = 0; W.next = 0; q.o.position.set(wx - lane, 0, top); q.o.rotation.y = 0; q.p.act = 'cheer'; q.p.actT = undefined; q.p.expr = 'joy'; setMood('dance'); word('show'); say('It is a fashion show! Walk like a star!'); play('whoosh'); rug.visible = true; roll.visible = true; tween(.9, e => { rug.scale.z = Math.max(.001, e); roll.position.z = z0 + .1 + e * (L - .2); roll.scale.setScalar(1 - e * .55); }, ease.inOut).then(() => { if (W.on) roll.visible = false; });
      const c = Object.values(T.people).filter(free).sort((a, b) => Math.hypot(a.o.position.x - wx, a.o.position.z - 2) - Math.hypot(b.o.position.x - wx, b.o.position.z - 2)).slice(0, 8); W.crowd = c; c.forEach((f, i) => { const s = i % 2 ? 1 : -1; f.script = 'show'; f.path = []; f.home = [wx + s * (1.95 + (i >> 1) % 2 * .5), z0 + 1.2 + (i >> 1) * 1.05]; f.o.position.set(f.home[0], 0, f.home[1]); f.o.rotation.y = -s * PI / 3.2; f.p.act = 'idle'; f.p.expr = 'joy'; popIn(f.o); }); T.onPlace?.('show');
    },
    tick: (dt, q, e, t) => {
      const o = q.o.position, B = 60 / 122, u = t / B; if (mood() !== 'dance') setMood('dance'); q.p.expr = 'joy'; o.y = 0;
      if (W.ov) { const v = W.ov; v.t += dt; const k = v.t / v.d; if (v.k === 'spin') { q.o.rotation.y = v.r + ease.inOut(Math.min(1, k)) * TAU; q.p.act = 'cheer'; } else if (v.k === 'jump') { o.y = Math.sin(Math.min(1, k) * PI) * .6; q.p.act = 'whee'; turn(q, 0, dt); } else { q.p.act = v.k === 'kiss' ? 'wave' : 'pose'; turn(q, 0, dt); } if (k >= 1) { W.ov = null; o.y = 0; } }
      else if (W.ph === 'wait') { q.p.act = 'cheer'; turn(q, 0, dt); if ((W.t -= dt) < 0) W.ph = 'down'; }
      else if (W.ph === 'down') { if (step(q, wx - lane, end, 1.75, dt)) { W.ph = 'pose'; W.t = 2.3; W.lap++; play('snap'); cheer(2); flash(6); pl.fx(o, 1.2, 18, ['star', 'heart', 'flower'], 210); pl.heart('show', 40, o, 2); } else q.o.rotation.y += Math.sin(u * PI) * .012; }
      else if (W.ph === 'pose') { q.p.act = 'pose'; turn(q, 0, dt); if ((W.t -= dt) < 0) { W.ph = 'up'; const c = W.crowd; if (c.length) { const f = c[W.next++ % c.length]; W.f = { q: f, ph: 0, t: 0 }; } } }
      else if (W.ph === 'up') { if (step(q, wx - lane, top, 2.1, dt)) { W.ph = 'wait'; W.t = .7; } }
      const F = W.f; if (F) { const f = F.q, s = f.home[0] > wx ? 1 : -1; f.p.expr = 'joy';
        if (F.ph === 0) { if (step(f, wx + lane, top, 3, dt)) F.ph = 1; } else if (F.ph === 1) { if (step(f, wx + lane, end, 1.75, dt)) { F.ph = 2; F.t = 1.9; play('snap'); flash(4); cheer(1.4); pl.fx(f.o.position, 1.2, 10, ['star', 'heart'], 170); } } else if (F.ph === 2) { f.p.act = 'pose'; f.p.actT = undefined; turn(f, 0, dt); if ((F.t -= dt) < 0) F.ph = 3; } else if (F.ph === 3) { if (step(f, wx + lane, f.home[1], 2.4, dt)) F.ph = 4; } else if (step(f, f.home[0], f.home[1], 2.4, dt)) { f.p.act = 'idle'; f.o.rotation.y = -s * PI / 3.2; W.f = null; } }
      for (const f of W.crowd) { if (f !== W.f?.q) { if (f.p.act === 'walk') f.p.act = 'idle'; f.o.position.y = Math.abs(Math.sin(u * PI + f.home[1])) * .05; } f.p.update(dt); } if (Math.floor(u) !== W.b) { W.b = Math.floor(u); if (W.b % 2 === 0) flash(1); }
    },
    stop: () => { W.on = false; W.crowd.forEach(letGo); W.crowd = []; W.f = null; W.ov = null; if (mood() === 'dance') setMood(state.night ? 'night' : 'day'); roll.visible = true; tween(.45, u => { const e = 1 - u; rug.scale.z = Math.max(.001, e); roll.position.z = z0 + .1 + e * (L - .2); roll.scale.setScalar(1 - e * .55); }, ease.inOut).then(() => { if (!W.on) rug.visible = false; }); } };
  pl.ent(post, [1.3, 2.9, 1], 1.45, () => { bounce(post, .06); play('spark'); }, show);
  T.show = { pose(k) { const q = me(); if (!W.on || W.ov || !q) return false; W.ov = { k, t: 0, d: k === 'spin' ? .95 : k === 'jump' ? .8 : 1.5, r: q.o.rotation.y }; play(k === 'jump' ? 'boing' : k === 'spin' ? 'whee' : k === 'kiss' ? 'heart' : 'snap'); cheer(1.3); flash(k === 'pose' ? 5 : 2); pl.fx(q.o.position, 1.3, k === 'kiss' ? 14 : 8, k === 'kiss' ? ['heart'] : ['star', 'spark'], 170); return true; }, laps: () => W.lap, crowd: () => W.crowd.length, walker: () => W.f?.q.id };
}
