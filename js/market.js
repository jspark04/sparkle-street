// Her own market stall, where friends come to buy, and the fashion show outside the dress shop.
import { THREE, Kit, rbox, ball, cyl, symGeo, canvas, texture, rnd, pick, tween, bounce, popIn, ease, TAU } from './core.js';
import { PAL as P, ITEMS } from './models.js';
import { state, save } from './store.js';
import { play, say, setMood, mood } from './audio.js';
import { thumb, itemThumb, sparkle, giveHearts, word } from './ui.js';
import { craftPic } from './craft.js';

const PI = Math.PI, FINDS = ['shell', 'starfish', 'carrot', 'berry', 'sunflower', 'pumpkin', 'tulip'];
export const STALL = [-3.9, 29.1], WALK = [0, -.2, 5.2]; // where her stall stands; the runway's x, start and end
function juice() { const k = new Kit({ ao: false }); k.add(cyl(.2, .15, .46, .04, 18), '#ffd0e0', 0, 0, 0, { m: 'gloss', top: '#ff9fbf' }); k.add(cyl(.215, .215, .05, .02, 18), '#fff', 0, .44, 0); k.add(cyl(.022, .022, .5, .01, 8), '#8bd68b', .07, .25, 0, { rz: -.2 }); k.add(cyl(.11, .11, .03, .01, 16), P.yellow, -.19, .4, 0, { rz: PI / 2, m: 'gloss' }); return k.build(); }
function cookie() { const k = new Kit({ ao: false }); k.add(cyl(.27, .27, .09, .04, 22), '#e9b877', 0, 0, 0, { top: '#f2c98c' }); for (const [x, z, c] of [[.09, .06, P.pink], [-.1, .1, P.sky], [-.04, -.12, P.mint], [.13, -.1, P.yellow], [-.15, -.04, P.lav], [.02, 0, P.rose]]) k.add(ball(.042, 8), c, x, .09, z, { s: [1, .6, 1], m: 'gloss' }); return k.build(); }
export const GOODS = { juice: { w: 'juice', h: 1, pic: () => thumb('g-juice', juice, { rx: .2, zoom: 1.25 }) }, cookie: { w: 'cookie', h: 1, pic: () => thumb('g-cookie', cookie, { rx: .75, zoom: 1.2 }) }, beads: { w: 'beads', h: 3, pic: craftPic } }; for (const k of FINDS) GOODS[k] = { get w() { return ITEMS[k].w; }, h: 2, pic: () => itemThumb(k) };
const have = k => k === 'juice' || k === 'cookie' ? 99 : k === 'beads' ? state.beads || 0 : state.bag?.[k] || 0;
export const stock = () => Object.keys(GOODS).filter(k => have(k) > 0).map(k => ({ k, n: have(k), ...GOODS[k] }));

function stallModel() { // a counter in front, shelves and a little roof behind, so she can be seen serving
  const k = new Kit(), W = 2.7; k.add(rbox(W, .9, .7, .1), '#fff6ea', 0, .45, .55, { top: '#fffaf2' }); for (let i = 0; i < 6; i++) k.add(rbox(W / 6 - .03, .62, .04, .015), i % 2 ? '#fff' : P.pink, -W / 2 + W / 12 + i * W / 6, .43, .91); k.add(rbox(W + .16, .1, .9, .045), '#ffd9e6', 0, .95, .55, { top: '#ffe6ef' });
  k.add(rbox(W, 2.3, .14, .05), '#fff3e4', 0, 1.15, -1.08); for (const y of [1.05, 1.7]) k.add(rbox(W - .1, .07, .36, .025), '#ffd9e6', 0, y, -.86); for (const x of [-1.31, 1.31]) k.add(cyl(.06, .06, 2.62, .02, 10), '#fff', x, 0, -1.06);
  for (let i = 0; i < 7; i++) { const x = -1.26 + i * .42, c = i % 2 ? '#fff' : '#ff9fbf'; k.add(rbox(.42, .07, 1.05, .03), c, x, 2.52, -.66, { rx: .3 }); k.add(ball(.21, 12), c, x, 2.3, -.17, { s: [1, .75, .32] }); }
  k.add(rbox(1.84, .9, .1, .04), '#fff', 0, 3.25, -1); for (const x of [-.98, .98]) k.add(symGeo('heart', .12, .3, .1), P.rose, x, 3.68, -.98, { m: 'gloss' });
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -1.2 + u * 2.4; k.add(symGeo('heart', .075, .3, .1), [P.pink, P.yellow, P.sky, P.mint, P.lav][i % 5], x, .84 - Math.sin(u * PI) * .13, .95, { m: 'gloss' }); }
  for (const [x, c] of [[-1, P.pink], [-.6, P.sky], [-.2, P.yellow]]) { k.add(cyl(.11, .09, .3, .03, 12), c, x, 1.09, -.86, { m: 'gloss' }); k.add(cyl(.12, .12, .04, .015, 12), '#fff', x, 1.38, -.86); } for (const [x, c] of [[.35, P.mint], [.8, P.lav]]) { k.add(rbox(.3, .26, .24, .05), c, x, 1.22, -.86); k.add(symGeo('star', .07, .3, .1), '#fff', x, 1.22, -.73); }
  for (const [x, c] of [[-.9, P.rose], [-.3, P.yellow], [.3, P.sky], [.9, P.pink]]) k.add(ball(.13, 10), c, x, 1.86, -.86, { m: 'gloss' });
  k.add(cyl(.2, .15, .46, .04, 16), '#ffd0e0', -1, 1, .6, { m: 'gloss', top: '#ff9fbf' }); k.add(cyl(.022, .022, .5, .01, 8), '#8bd68b', -.95, 1.25, .6, { rz: -.2 }); k.add(cyl(.3, .3, .05, .02, 18), '#fff', 1, 1, .62); for (const [x, z] of [[.92, .58], [1.08, .68], [1, .54]]) k.add(cyl(.11, .11, .05, .02, 12), '#e9b877', x, 1.05 + (x - .9) * .2, z, { top: '#f2c98c' }); return k.build();
}
function starPost() { const k = new Kit(); k.add(cyl(.34, .4, .16, .06, 20), '#ffd9e6', 0, 0, 0, { top: '#ffe6ef' }); k.add(cyl(.055, .055, 1.75, .02, 10), '#fff', 0, .16, 0); k.add(symGeo('star', .42, .3, .12), P.yellow, 0, 2.2, 0, { m: 'gold' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.add(ball(.05, 8), i % 2 ? '#fff' : P.pink, Math.sin(a) * .56, 2.2 + Math.cos(a) * .56, 0, { m: 'glow' }); } k.add(symGeo('bow', .2, .4, .2), P.rose, 0, 1.55, .07, { m: 'gloss' }); return k.build(); }
const single = (geo, c, o = {}) => { const k = new Kit({ ao: false }); k.add(geo, c, 0, 0, 0, o); return k.build(); };
export const stallPic = () => thumb('p-stall', stallModel, { ry: -.3, rx: .12 }), showPic = () => thumb('p-show', starPost, { ry: -.2, rx: .05 });

export function market(pl) {
  const T = pl.town, [sx, sz] = STALL, me = () => T.people.me, name = q => state.folk[q.id]?.n || 'She', free = q => !q.me && !q.ask && !q.script;
  const step = (q, x, z, sp, dt) => { const o = q.o, dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d < .08) return true; const m = Math.min(d, sp * dt); o.position.x += dx / d * m; o.position.z += dz / d * m; turn(q, Math.atan2(dx, dz), dt); q.p.act = 'walk'; q.p.speed = sp > 2 ? 1.2 : .9; return false; };
  const turn = (q, to, dt, k = 9) => { let a = to - q.o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); q.o.rotation.y += a * Math.min(1, dt * k); };
  const letGo = q => { if (!q) return; T.drop(q); q.script = null; q.path = []; q.wait = rnd(.2, 1.5); q.o.position.y = 0; q.p.act = 'idle'; q.p.expr = 'smile'; q.p.actT = undefined; };

  // ---------- her stall ----------
  const st = pl.put(stallModel(), sx, sz), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.66, .74), new THREE.MeshStandardMaterial({ roughness: .7 })); sign.position.set(0, 3.25, -.94); st.add(sign); T.signMesh.stall = sign; pl.solid(sx, sz + .5, 3, 1); pl.solid(sx, sz - 1.1, 3, 1);
  const sg = new THREE.Group(); sg.position.set(sx, 0, sz - .94); T.scene.add(sg); T.ents.push({ t: 'sign', id: 'stallsign', o: sg, box: [1.8, .9, .5], cy: 3.25, tap: () => { bounce(sign, .08); play('pop'); T.onSignTap?.('stall'); } });
  const S = { c: null, ph: '', t: 0, want: null, n: 0 }, spot = [sx + 2.05, sz + .75], off = [[sx + 3.4, sz + 3.3], [sx + 7.5, sz + 4.2]], BY = sz - .32;
  const next = () => { const c = Object.values(T.people).filter(free); if (!c.length) return; const q = pick(c), o = q.o.position; q.script = 'stall'; q.path = []; T.drop(q); if (Math.hypot(o.x - spot[0], o.z - spot[1]) > 11) { const [x, z] = off[1]; o.set(x + rnd(-1, 1), 0, z + rnd(-.5, .5)); } S.c = q; S.ph = 'come'; S.leg = 0; };
  const sell = { reach: 4.2, at: () => [sx + .2, sz + 1.8], act: () => [stallPic(), 'shop'],
    start: q => { q.o.position.set(sx, 0, BY); q.o.rotation.y = 0; q.p.act = 'idle'; q.p.expr = 'joy'; S.c = null; S.t = .7; S.n = 0; bounce(st, .05); play('spark'); T.onPlace?.('stall'); },
    tick: (dt, q) => {
      q.o.position.set(sx, 0, BY); const c = S.c; turn(q, c && S.ph !== 'come' ? Math.atan2(c.o.position.x - sx, c.o.position.z - BY) * .5 : 0, dt, 5); if (!(q.p.actT > 0)) q.p.act = 'idle';
      if (!c) { if ((S.t -= dt) < 0) { S.t = 1; next(); } return; } const o = c.o.position;
      if (S.ph === 'come') { const g = S.leg ? spot : off[0], far = Math.hypot(o.x - spot[0], o.z - spot[1]); if (step(c, S.leg || far < 3 ? spot[0] : g[0], S.leg || far < 3 ? spot[1] : g[1], 2.7, dt)) { if (!S.leg && far >= 3) S.leg = 1; else { S.ph = 'ask'; S.t = 0; const s = stock(), own = s.filter(g => g.h > 1), g = pick(own.length && Math.random() < .6 ? own : s); S.want = g.k; c.p.act = 'idle'; c.p.wave(1.4); T.bubble(c, g.pic()); word(g.w); say(`${name(c)} wants ${g.k === 'beads' || g.k === 'juice' ? '' : 'a '}${g.w}!`); T.onStall?.(); } } }
      else if (S.ph === 'ask') { turn(c, Math.atan2(sx - o.x, BY - o.z) * .6, dt); if (c.p.act === 'walk') c.p.act = 'idle'; if ((S.t += dt) > 7) { S.t = 0; c.p.wave(1.2); T.onStall?.(S.want, true); } }
      else if (S.ph === 'happy') { if ((S.t -= dt) < 0) { S.ph = 'go'; S.leg = 0; } }
      else if (S.ph === 'go') { const g = off[S.leg]; if (step(c, g[0], g[1], 2.4, dt)) { if (S.leg++) { letGo(c); S.c = null; S.t = .5; } } }
      c.p.update(dt);
    },
    stop: () => { letGo(S.c); S.c = null; S.want = null; return [sx + .2, sz + 1.8]; } };
  pl.ent(st, [3, 3.6, 2.2], 1.8, () => { bounce(st, .04); play('spark'); }, sell);
  T.stall = { stock, want: () => S.ph === 'ask' ? S.want : null, sold: () => S.n,
    give(k) { // she hands over what was asked for
      const c = S.c; if (!c || S.ph !== 'ask') return null; if (k !== S.want) { play('no'); c.p.wave(.8); say(`${name(c)} wants ${GOODS[S.want].w}.`); T.onStall?.(S.want, true); return false; }
      const g = GOODS[k]; if (k === 'beads') state.beads = Math.max(0, (state.beads || 0) - 1); else if (state.bag?.[k] > 0 && g.h > 1) state.bag[k]--; save(); S.n++; S.ph = 'happy'; S.t = 1.7; S.want = null; T.drop(c); c.p.cheer(1.7); c.p.expr = 'joy'; me().p.cheer(1.2); bounce(st, .05); play('yay'); const s = pl.fx(c.o.position, 1.3, 16, ['heart', 'star', 'spark'], 200); giveHearts(g.h, s.x, s.y); T.onStick?.('shop'); if (S.n % 4 === 0) setTimeout(() => say(pick(['What a good shop!', 'Everybody loves your shop!', 'You are so kind!'])), 900); return true;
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
