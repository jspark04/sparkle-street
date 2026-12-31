// Newer things to do in town: letters in her mail box, bubbles at the fountain, a goal for the ball, a kite, fishing, and looking after her pet.
import { THREE, Kit, rbox, ball, cap, cyl, torus, symGeo, rnd, pick, clamp, lerp, smooth, bounce, popIn, TAU } from './core.js';
import { PAL as P } from './models.js';
import { PLACES } from './world.js';
import { state, save } from './store.js';
import { play } from './audio.js';
import { thumb, word, sparkle } from './ui.js';
const PI = Math.PI, FIVE = ['#ff9cc2', '#ffdc7d', '#9ed3ff', '#c9b1ff', '#a4e6c4'];
export const MAILAT = [52.6, -1.2], GOAL = [-7.4, 40.2], KITE = [-2.8, 55.6], ROD = [PLACES.pond[0] + 4.1, PLACES.pond[1] + .3];

// ---------- models ----------
export function envelope() { const k = new Kit({ ao: false }); k.add(rbox(.9, .6, .06, .03), '#fff', 0, 0, 0); k.add(rbox(.62, .04, .02, .01), '#ffd3e2', 0, .13, .04, { rz: .5 }); k.add(rbox(.62, .04, .02, .01), '#ffd3e2', 0, .13, .04, { rz: -.5 }); k.add(symGeo('heart', .16, .05, .02), P.rose, 0, -.02, .05, { m: 'gloss' }); return k.build(); }
export function mailbox() {
  const k = new Kit(); k.add(cyl(.07, .09, 1.05, .02, 10), '#fff', 0, 0, 0); k.add(cyl(.2, .26, .1, .03, 14), P.mint, 0, 0, 0); k.add(rbox(.62, .5, .9, .22), P.pink, 0, 1.3, 0, { m: 'gloss' }); k.add(rbox(.5, .36, .05, .02), '#fff', 0, 1.28, .44); k.add(symGeo('heart', .13, .05, .02), P.rose, 0, 1.28, .48, { m: 'gloss' }); k.add(ball(.05, 10), P.yellow, .16, 1.28, .49, { m: 'gold' });
  const g = k.build(), f = new Kit({ ao: false }); f.add(rbox(.05, .52, .05, .02), '#fff', 0, .26, 0); f.add(rbox(.05, .22, .3, .02), '#ff5f86', 0, .42, .15, { m: 'gloss' }); const flag = f.build(); flag.name = 'flag'; flag.position.set(.35, 1.22, -.12); g.add(flag);
  const env = envelope(); env.name = 'env'; env.scale.setScalar(.55); env.position.set(0, 1.42, .5); env.rotation.x = -.5; g.add(env); return g;
}
export function goalModel() {
  const k = new Kit(), W = 2.6, H = 1.5, D = 1, L = Math.hypot(H, D), a = Math.atan2(D, H);
  for (const s of [-1, 1]) { k.add(cap(.075, H, 10), '#fff', s * W / 2, H / 2, 0); for (let i = 0; i < 3; i++) k.add(cyl(.085, .085, .16, .02, 12), i % 2 ? P.sky : P.pink, s * W / 2, .25 + i * .45, 0); k.add(cap(.05, L - .1, 8), '#fff', s * W / 2, H / 2, -D / 2, { rx: a }); k.add(ball(.1, 12), P.yellow, s * W / 2, H + .06, 0, { m: 'gold' }); }
  k.add(cap(.075, W, 10), '#fff', 0, H, 0, { rz: PI / 2 }); k.add(cap(.05, W, 8), '#fff', 0, .05, -D, { rz: PI / 2 });
  for (let i = 1; i < 9; i++) k.add(rbox(.025, L - .1, .025, .01), '#fdeef6', -W / 2 + i * W / 9, H / 2, -D / 2, { rx: a }); for (let i = 1; i < 5; i++) k.add(rbox(W, .025, .025, .01), '#fdeef6', 0, H - i * H / 5, -i * D / 5);
  k.add(symGeo('star', .2, .06, .02), P.yellow, 0, H + .2, 0, { m: 'gold' }); return k.build();
}
export function kiteModel() {
  const k = new Kit({ ao: false }), c = ['#ff9cc2', '#9ed3ff', '#ffdc7d', '#c9b1ff'], h = .318; [[0, h], [h, 0], [-h, 0], [0, -h]].forEach(([x, y], i) => k.add(rbox(.45, .45, .035, .015), c[i], x, y, 0, { rz: PI / 4, m: 'gloss' }));
  k.add(rbox(.03, 1.3, .03, .01), '#fff', 0, 0, -.03); k.add(rbox(1.3, .03, .03, .01), '#fff', 0, 0, -.03); k.add(symGeo('heart', .15, .05, .02), '#fff', 0, 0, .03, { m: 'gloss' }); return k.build();
}
const bow = c => { const k = new Kit({ ao: false }); for (const s of [-1, 1]) k.add(rbox(.2, .13, .03, .02), c, s * .1, 0, 0, { rz: s * .35, m: 'gloss' }); k.add(ball(.045, 8), '#fff', 0, 0, 0); return k.build(); };
export function kiteStand() { const k = new Kit(); k.add(cyl(.05, .07, 1.5, .02, 10), P.wood, 0, 0, 0); k.add(cyl(.3, .36, .14, .05, 16), '#f3d7a2', 0, 0, 0); k.add(torus(.16, .04, TAU, 14), P.pink, 0, .9, .1); const g = k.build(), m = kiteModel(); m.name = 'kite'; m.position.set(0, 1.9, 0); g.add(m); return g; }
export function fishModel(c = '#ff9cc2', kind = 'fish') {
  const k = new Kit({ ao: false });
  if (kind === 'boot') { k.add(rbox(.3, .5, .3, .1), '#b9a8ff', 0, .2, 0, { m: 'gloss' }); k.add(rbox(.3, .22, .56, .1), '#b9a8ff', 0, -.04, .14, { m: 'gloss' }); k.add(rbox(.34, .08, .34, .03), '#fff', 0, .44, 0); return k.build(); }
  if (kind === 'star') { k.add(symGeo('star', .34, .14, .05), '#ffd35c', 0, 0, 0, { m: 'gloss' }); for (const s of [-1, 1]) k.add(ball(.035, 8), P.dark, s * .07, .04, .09); return k.build(); }
  k.add(ball(.3, 18), c, 0, 0, 0, { s: [1.35, 1, .62], m: 'gloss' }); k.add(symGeo('heart', .26, .08, .03), c, -.5, 0, 0, { rz: -PI / 2, m: 'gloss' }); k.add(rbox(.2, .16, .04, .02), '#fff', .02, .26, 0, { rz: .5 }); for (const s of [-1, 1]) { k.add(ball(.06, 10), '#fff', .24, .07, s * .15); k.add(ball(.034, 8), P.dark, .27, .07, s * .18); k.add(rbox(.14, .1, .03, .02), '#fff', -.02, -.1, s * .19, { rz: -.6 }); } if (kind === 'gold') k.add(symGeo('star', .12, .05, .02), '#fff', .02, .46, 0, { m: 'gloss' }); return k.build();
}
export function jetty() {
  const k = new Kit(); for (let i = 0; i < 5; i++) k.add(rbox(.5, .09, 1.5, .03), i % 2 ? '#e2b184' : P.wood, i * .52 - .2, .2, 0); for (const [x, z] of [[-.3, -.7], [-.3, .7], [2, -.7], [2, .7]]) { k.add(cyl(.09, .1, .5, .03, 10), P.brown, x, -.12, z); k.add(ball(.1, 10), '#fff', x, .4, z); }
  k.add(cyl(.2, .16, .3, .04, 14), P.sky, -.05, .24, -.48, { m: 'gloss' }); k.add(torus(.17, .025, PI, 12), '#fff', -.05, .54, -.48); k.add(cap(.025, 1.5, 8), P.rose, .15, .95, .5, { rz: -.5 }); k.add(ball(.07, 10), '#fff', .5, 1.6, .5); return k.build();
}
export function rodModel() { const k = new Kit({ ao: false }); k.add(cap(.028, 1.7, 8), P.rose, 0, .85, 0); k.add(cyl(.045, .045, .3, .02, 10), '#fff', 0, 0, 0); k.add(torus(.07, .02, TAU, 10), P.yellow, .06, .34, 0, { m: 'gold' }); return k.build(); }
export const floatModel = () => { const k = new Kit({ ao: false }); k.add(ball(.13, 14), '#ff5f86', 0, .05, 0, { m: 'gloss' }); k.add(ball(.13, 14), '#fff', 0, -.03, 0, { s: [1, .7, 1] }); k.add(cyl(.02, .02, .2, .005, 6), '#fff', 0, .12, 0); return k.build(); };
export const CARE = {
  feed() { const k = new Kit({ ao: false }); k.add(cyl(.26, .2, .16, .05, 18), P.pink, 0, 0, 0, { m: 'gloss' }); k.add(cyl(.21, .21, .05, .02, 18), '#b98250', 0, .13, 0); for (let i = 0; i < 6; i++) k.add(ball(.055, 8), i % 2 ? '#e7a868' : '#d48f52', Math.sin(i) * .11, .19, Math.cos(i * 2) * .11); k.add(symGeo('heart', .09, .03, .01), '#fff', 0, .08, .24, { m: 'gloss' }); return k.build(); },
  bath() { const k = new Kit({ ao: false }); k.add(cyl(.62, .5, .34, .1, 22), P.lav, 0, 0, 0, { m: 'gloss' }); k.add(cyl(.56, .56, .05, .02, 22), '#c9f0ff', 0, .3, 0, { m: 'gloss' }); for (let i = 0; i < 9; i++) k.add(ball(.09 + (i % 3) * .03, 10), '#fff', Math.sin(i * 2.4) * .46, .36 + (i % 2) * .05, Math.cos(i * 2.4) * .46, { m: 'gloss' }); return k.build(); },
  brush() { const k = new Kit({ ao: false }); k.add(rbox(.2, .07, .36, .03), P.sky, 0, .1, 0, { m: 'gloss' }); k.add(cap(.035, .3, 8), P.sky, 0, .1, .3, { rx: PI / 2 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.add(cyl(.012, .012, .1, .003, 5), '#fff', (j - 1) * .06, 0, (i - 1.5) * .08); k.add(symGeo('heart', .07, .03, .01), '#fff', 0, .15, 0, { rx: -PI / 2 }); return k.build(); },
};
export const carePic = k => thumb('care-' + k, CARE[k], { ry: -.4, rx: .5, zoom: k === 'brush' ? .95 : 1 });
const bubbleGeo = new THREE.SphereGeometry(1, 22, 16), shineGeo = new THREE.SphereGeometry(.16, 8, 6);
function bubbleMesh(c) { const m = new THREE.Mesh(bubbleGeo, new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: .5, roughness: .05, emissive: c, emissiveIntensity: .7, depthWrite: false })), rim = new THREE.Mesh(bubbleGeo, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .6, side: THREE.BackSide, depthWrite: false })), s = new THREE.Mesh(shineGeo, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .95 })), s2 = new THREE.Mesh(shineGeo, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .7 })); rim.scale.setScalar(1.07); s.position.set(-.42, .5, .6); s2.position.set(-.62, .22, .62); s2.scale.setScalar(.5); m.add(rim, s, s2); return m; }
export const bubblePic = () => thumb('n-bub', () => { const g = new THREE.Group(); [[0, 0, .5, 0], [.62, .5, .3, 2], [-.5, .56, .22, 3]].forEach(([x, y, r, i]) => { const k = new Kit({ ao: false }); k.add(ball(r, 20), FIVE[i], x, y, 0, { m: 'gloss' }); k.add(ball(r * .2, 8), '#fff', x - r * .4, y + r * .45, r * .7); g.add(k.build()); }); return g; }, { ry: 0, rx: .1 });
export const PICS = { mail: () => thumb('n-mail', mailbox, { ry: -.5, rx: .15 }), letter: () => thumb('n-env', envelope, { ry: -.25, rx: .1, zoom: .9 }), bubble: bubblePic, goal: () => thumb('n-goal', goalModel, { ry: -.5, rx: .2 }), kite: () => thumb('n-kite', kiteModel, { ry: -.3, rx: 0, zoom: .9 }), fish: () => thumb('n-fish', () => fishModel('#ff9cc2'), { ry: -.3, rx: .1, zoom: .85 }), care: () => carePic('bath') };
// what the letters tell her about: [key, word, picture, what is said, where it is]
export const NEWS = [
  ['bubble', 'pop', PICS.bubble, 'A letter for you! There are bubbles at the fountain. Tap them to pop them!', [0, 12.4]],
  ['kite', 'kite', PICS.kite, 'A letter for you! You can fly a kite at the beach!', [KITE[0] + .4, KITE[1] - 2.2]],
  ['goal', 'goal', PICS.goal, 'A letter for you! There is a goal at the park. Kick the ball in!', [-5.6, 44]],
  ['fish', 'fish', PICS.fish, 'A letter for you! You can catch fish at the duck pond!', [ROD[0] + 2.2, ROD[1] + 1]],
  ['care', 'pet', PICS.care, 'A letter for you! Your pet wants you. Walk to your pet. You can feed it, wash it and brush it!', null],
];

// ---------- letters: what is waiting in her mail box ----------
const PALS = () => Object.keys(state.folk).filter(k => k !== 'me');
export function mailNext() { // null, or { k, w, pic, say, at } for news, { k: 'pal' | 're', who } for a letter from a friend
  const m = state.mail ||= { got: {}, play: 0 }; m.got ||= {}; m.play ||= 0; if (m.re && m.play >= m.re.t) return { k: 're', who: m.re.who }; if (m.play < (m.at || 0)) return null;
  const n = NEWS.find(L => !m.got[L[0]] && (L[0] !== 'care' || state.pet)); if (n) return { k: n[0], w: n[1], pic: n[2], say: n[3], at: n[4] }; if (m.play < (m.pal || 0)) return null; const l = PALS(); if (!l.length) return null; if (!l.includes(m.who)) m.who = pick(l); return { k: 'pal', who: m.who };
}
export function mailDone(L) { const m = state.mail; if (L.k === 're') delete m.re; else if (L.k === 'pal') { m.pal = m.play + 300; delete m.who; } else { m.got[L.k] = 1; m.pal = Math.max(m.pal || 0, m.play + 150); } m.at = m.play + 50; save(); }
export function mailSend(who) { const m = state.mail ||= { got: {}, play: 0 }; m.re = { who, t: (m.play || 0) + 70 }; save(); }

export function more(pl, sandY) {
  const T = pl.town, F = T.fun, got = k => T.onMore?.(k), me = () => T.people.me;
  // ---------- the mail box by her house ----------
  { const [x, z] = MAILAT, o = pl.put(mailbox(), x, z, -.25), flag = o.getObjectByName('flag'), env = o.getObjectByName('env'); pl.solid(x, z); let chk = 0, wig = 0; T.mail = null; env.visible = false; flag.rotation.x = PI / 2;
    pl.ent(o, [1, 2, 1.2], 1, () => { bounce(o, .1); play('pop'); word('mail'); }, { reach: 2, at: () => [x + .5, z + 1.3], act: () => [PICS.letter(), 'mail'], start: q => { q.p.wave(1); T.onMail?.(); }, tick: (dt, q, e, t) => t < .6 ? undefined : false });
    pl.ticks.push((dt, q, t) => { const m = state.mail ||= { got: {}, play: 0 }; m.play = (m.play || 0) + dt; if ((chk -= dt) < 0) { chk = 1; const L = t > 12 ? mailNext() : null; if (!!L !== !!T.mail || L?.k !== T.mail?.k) { T.mail = L; env.visible = !!L; if (L) { popIn(env); wig = 2; } } } const a = T.mail ? 0 : PI / 2; flag.rotation.x += (a - flag.rotation.x) * Math.min(1, dt * 6); if (T.mail) { wig += dt; env.position.y = 1.42 + Math.abs(Math.sin(wig * 3)) * .1; env.rotation.z = Math.sin(wig * 6) * .08; } });
    pl.resets.push(() => { T.mail = null; env.visible = false; chk = 0; }); }
  // ---------- bubbles at the fountain ----------
  { const fe = T.ents.find(e => e.t === 'fountain'), FX = 0, FZ = 8.5, L = [], tap0 = fe.tap; let amb = 3, pops = 0;
    const pop = (b, hers) => { if (!b.on) return; b.on = 0; b.m.visible = false; const s = T.screen(b.m.position, 0); if (s.x > -50 && s.x < innerWidth + 50) sparkle(s.x, s.y, hers ? 12 : 4, hers ? ['dot', 'star', 'spark'] : ['dot'], hers ? 220 : 90); if (!hers) return; play(pick(['pop', 'k4', 'k5', 'k6', 'k7'])); got('bubble'); if (++pops % 5 === 0) { if (pl.heart('bubble', 25, b.m.position)) { play('heart'); word('pop!', ''); } } };
    const blow = n => { for (let i = 0; i < n; i++) { let b = L.find(b => !b.on); if (!b) { if (L.length >= 12) return; const m = bubbleMesh(FIVE[L.length % 5]); m.renderOrder = 5; T.scene.add(m); b = { m }; b.e = { t: 'bub', top: 1, o: m, box: [1.5, 1.5, 1.5], cy: 0, tap: () => pop(b, 1) }; L.push(b); } const a = rnd(0, TAU); b.on = 1; b.t = -i * .22; b.life = rnd(9, 13); b.a = a; b.R = rnd(2.6, 4.6); b.h = rnd(1.3, 3.1); b.r = rnd(.36, .56); b.ph = rnd(0, 9); b.m.visible = false; b.m.position.set(FX, 2.3, FZ); if (!T.ents.includes(b.e)) T.ents.push(b.e); } };
    fe.tap = () => { tap0(); blow(6); }; fe.use = { reach: 3.8, at: () => { const p = me().o.position, a = Math.atan2(p.x - FX, p.z - FZ); return [FX + Math.sin(a) * 3.5, FZ + Math.cos(a) * 3.5]; }, act: () => [bubblePic(), 'pop'], start: q => { q.p.cheer(1.2); blow(7); play('splash'); T.splash = 1.5; }, tick: (dt, q, e, t) => t < 1 ? undefined : false };
    pl.ticks.push((dt, q) => { const p = q.o.position, near = Math.hypot(p.x - FX, p.z - FZ) < 15; if (near && (amb -= dt) < 0) { amb = rnd(3.5, 6); if (L.filter(b => b.on).length < 3) blow(1); }
      for (const b of L) { if (!b.on) continue; b.t += dt; if (b.t < 0) continue; const u = smooth(0, 2.4, b.t), m = b.m, w = b.t * .5 + b.ph; m.visible = true; m.position.set(FX + Math.sin(b.a + Math.sin(w) * .25) * b.R * u, lerp(2.3, b.h, u) + Math.sin(w * 1.7) * .22 + Math.max(0, b.t - b.life + 2) * .8, FZ + Math.cos(b.a + Math.sin(w) * .25) * b.R * u); const s = b.r * Math.min(1, b.t * 2.5) * (1 + Math.sin(b.t * 5 + b.ph) * .05); m.scale.set(s, s * (1 + Math.sin(b.t * 4) * .06), s); if (b.t > b.life) pop(b, 0); } const act = L.filter(b => b.on).map(b => b.e); if (L.some(b => !b.on && T.ents.includes(b.e))) T.ents = T.ents.filter(e => e.t !== 'bub' || act.includes(e)); });
    pl.resets.push(() => { for (const b of L) { b.on = 0; b.m.visible = false; } T.ents = T.ents.filter(e => e.t !== 'bub'); pops = 0; }); }
  // ---------- a goal for the ball ----------
  { const [gx, gz] = GOAL, o = pl.put(goalModel(), gx, gz); pl.solid(gx, gz - .8, 3, 1); let done = 0; pl.ent(o, [2.8, 1.7, 1.2], .85, () => { bounce(o, .05); play('pop'); word('goal'); });
    const kick0 = F.kick.bind(F); F.kick = (from, v) => { kick0(from, v); const b = F.ball, p = b.o.position, dx = gx - p.x, dz = gz - .45 - p.z, d = Math.hypot(dx, dz), sp = Math.hypot(b.vx, b.vz); if (v > 5 && d > .5 && d < 9 && sp > .1 && (b.vx * dx + b.vz * dz) / (sp * d) > .3) { const s = clamp(1.3 * (d + 1.4), sp, 13); b.vx = dx / d * s; b.vz = dz / d * s; } }; // a kick that goes roughly the right way is helped in
    pl.ticks.push((dt, q) => { const b = F.ball, p = b.o.position; if (done > 0) { done -= dt; const k = Math.min(1, dt * 7); b.vx = b.vz = 0; p.x += (gx + b.gx - p.x) * k; p.z += (gz - .55 - p.z) * k; if (done <= 0) F.home(); return; } if (Math.abs(p.x - gx) < 1.2 && p.z < gz + .15 && p.z > gz - 1.1 && p.y < 1.5 && Math.hypot(b.vx, b.vz) > .3) { done = 1.7; b.gx = clamp(p.x - gx, -.9, .9); play('yay'); word('goal!', 'Goal!'); bounce(o, .12); pl.fx({ x: gx, y: 0, z: gz }, 1.2, 26, ['star', 'heart', 'spark', 'rect'], 300); q.p.cheer(1.6); if (!pl.heart('goal', 40, o.position, 2)) play('spark'); got('goal'); } });
    pl.resets.push(() => { done = 0; }); }
  // ---------- a kite at the beach ----------
  { const [x, z] = KITE, y = sandY(x, z), st = pl.put(kiteStand(), x, z, .3, y - .05), kite = st.getObjectByName('kite'), fly = kiteModel(), tail = [0, 1, 2, 3].map(i => bow(FIVE[i])), V = new THREE.Vector3(), line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(27), 3)), new THREE.LineBasicMaterial({ color: '#ff6f9f' })); line.frustumCulled = false; fly.visible = line.visible = false; T.scene.add(fly, line); for (const m of tail) { m.visible = false; T.scene.add(m); } pl.solid(x, z);
    let on = 0, loop = 0; const K = { o: fly }, home = () => V.set(x, y + 1.85, z);
    const ke = { t: 'bub', top: 1, o: fly, box: [1.6, 1.6, 1], cy: 0, tap: () => { if (loop <= 0) { loop = 1; play('whee'); const s = T.screen(fly.position, 0); sparkle(s.x, s.y, 14, ['star', 'heart'], 200); } } };
    const end = () => { on = 0; fly.visible = line.visible = false; for (const m of tail) m.visible = false; kite.visible = true; popIn(kite); T.ents = T.ents.filter(e => e !== ke); };
    pl.ent(st, [1.2, 2.6, 1], 1.3, () => { bounce(st, .08); play('pop'); word('kite'); }, { reach: 2, at: () => [x + .5, z - 1.3], act: () => [PICS.kite(), 'kite'], start: q => { if (on <= 0) { fly.position.copy(home()); for (const m of tail) m.position.copy(fly.position); fly.visible = line.visible = true; for (const m of tail) m.visible = true; kite.visible = false; T.ents.push(ke); } on = 50; play('whoosh'); word('kite'); q.p.cheer(1); if (pl.heart('kite', 60, st.position)) play('heart'); got('kite'); }, tick: (dt, q, e, t) => t < .8 ? undefined : false });
    pl.ticks.push((dt, q, t) => { if (on <= 0) return; on -= dt; if (on <= 0) { end(); return; } const p = q.o.position, k = Math.min(1, dt * 1.8), up = on < 1.5 ? on / 1.5 : 1; loop = Math.max(0, loop - dt * 1.1);
      const tx = p.x + Math.sin(t * .9) * 1.1 + Math.sin(t * 2.3) * .3, ty = 1.2 + (3 + Math.sin(t * 1.3) * .3) * up, tz = p.z - 1.7 + Math.cos(t * .7) * .4, f = fly.position; f.x += (tx - f.x) * k; f.y += (ty - f.y) * k; f.z += (tz - f.z) * k; fly.rotation.set(.35, 0, Math.sin(t * .9 + .8) * .3 + (tx - f.x) * -.25 + loop * TAU);
      let a = f, n = 0; for (const m of tail) { const g = m.position, gap = .42, dx = a.x - g.x, dy = a.y - (n ? 0 : .64) - g.y - .12, dz = a.z - g.z, d = Math.hypot(dx, dy, dz) || 1; if (d > gap) { g.x += dx * (1 - gap / d); g.y += dy * (1 - gap / d); g.z += dz * (1 - gap / d); } g.y -= dt * .5; g.x += Math.sin(t * 4 + n) * dt * .25; m.rotation.z = Math.sin(t * 5 + n * 1.3) * .5; a = g; n++; }
      const hx = p.x + .28, hy = p.y + 1.15, hz = p.z + .1, A = line.geometry.attributes.position; for (let i = 0; i < 9; i++) { const u = i / 8; A.setXYZ(i, lerp(hx, f.x, u), lerp(hy, f.y - .1, u) - Math.sin(u * PI) * .45, lerp(hz, f.z, u)); } A.needsUpdate = true; });
    pl.resets.push(() => { if (on > 0) end(); }); }
  // ---------- fishing at the duck pond ----------
  { const [px, pz] = PLACES.pond, [x, z] = ROD, D = -1, o = pl.put(jetty(), x, z, PI), rod = rodModel(), fl = floatModel(), FISH = [['fish', '#ff9cc2'], ['fish', '#9ed3ff'], ['fish', '#ffdc7d'], ['fish', '#a4e6c4'], ['fish', '#c9b1ff'], ['star', 0], ['boot', 0], ['gold', '#ffd35c']].map(([k, c]) => { const m = fishModel(c, k); m.visible = false; T.scene.add(m); return { k, m }; });
    const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: '#ffffff' })); line.frustumCulled = false; rod.visible = fl.visible = line.visible = false; T.scene.add(rod, fl, line); pl.solid(x + .6, z); const S = { }, sx = x + D * 1.55, hx = sx + D * .55, HOME2 = [x + 1.7, z + .15], spot = () => { S.fx = px - D * rnd(.2, 1.4); S.fz = pz + rnd(-.9, .9); };
    const hide = () => { rod.visible = fl.visible = line.visible = false; for (const f of FISH) f.m.visible = false; };
    const use = { reach: 2.4, at: () => HOME2, act: () => [PICS.fish(), 'fish'], start: q => { S.ph = 'cast'; S.t = 0; S.n = 0; S.f = null; spot(); play('whoosh'); word('fish'); },
      tick: (dt, q, e, t) => { const o = q.o; o.position.set(sx, .26, z); o.rotation.set(0, D * PI / 2, 0); q.p.act = 'sit'; q.p.low = 0; q.p.expr = S.ph === 'show' ? 'joy' : 'smile'; S.t += dt; rod.visible = line.visible = true; const pull = S.ph === 'pull' || S.ph === 'show' ? 1 : 0; rod.position.set(sx + D * .3, .95, z + .22); rod.rotation.set(0, 0, -D * (pull ? .15 : .75 + Math.sin(t * 2) * .03)); const tip = pull ? [sx + D * .55, 2.6, z + .22] : [sx + D * 1.5, 2.2, z + .22];
        let fx = S.fx, fy = .1, fz = S.fz;
        if (S.ph === 'cast') { const u = Math.min(1, S.t / .7); fx = lerp(tip[0], S.fx, u); fz = lerp(tip[2], S.fz, u); fy = lerp(tip[1], .1, u) + Math.sin(u * PI) * 1.2; if (u >= 1) { S.ph = 'wait'; S.t = 0; S.w = rnd(1.6, 3.4); play('splash'); pl.fx({ x: S.fx, y: 0, z: S.fz }, .2, 5, ['dot'], 120); } }
        else if (S.ph === 'wait') { fy = .1 + Math.sin(S.t * 3) * .03; if (S.t > S.w) { S.ph = 'bite'; S.t = 0; play('splash'); pl.fx({ x: fx, y: 0, z: fz }, .2, 8, ['dot', 'spark'], 160); } }
        else if (S.ph === 'bite') { fy = -.05 + Math.sin(S.t * 30) * .05; if (S.t > .7) { S.ph = 'pull'; S.t = 0; const r = Math.random(); S.f = r < .08 ? FISH[7] : r < .2 ? FISH[6] : r < .32 ? FISH[5] : FISH[S.n++ % 5]; play('whee'); } }
        else if (S.ph === 'pull') { const u = Math.min(1, S.t / .6); fx = lerp(S.fx, hx, u); fz = lerp(S.fz, z + .22, u); fy = lerp(0, 1.75, u) + Math.sin(u * PI) * .7; if (u >= 1) { S.ph = 'show'; S.t = 0; const k = S.f.k; play(k === 'boot' ? 'boing' : 'yay'); word(k === 'gold' ? 'gold!' : k, k === 'gold' ? 'A gold fish!' : k === 'boot' ? 'A boot!' : k === 'star' ? 'A star!' : 'A fish!'); pl.fx({ x: hx, y: 1.7, z }, 0, k === 'gold' ? 26 : 12, k === 'boot' ? ['dot'] : ['star', 'heart', 'spark'], 220); if (k !== 'boot') { if (pl.heart(k === 'gold' ? 'gold' : 'fish', k === 'gold' ? 5 : 35, { x: sx, y: 0, z }, k === 'gold' ? 3 : 1)) play('heart'); got('fish'); } } }
        else if (S.ph === 'show') { fx = hx; fz = z + .22; fy = 1.75 + Math.sin(S.t * 4) * .05; if (S.t > 1.7) { S.ph = 'back'; S.t = 0; } }
        else if (S.ph === 'back') { const u = Math.min(1, S.t / .6); fx = lerp(hx, S.fx, u); fz = lerp(z + .22, S.fz, u); fy = lerp(1.75, 0, u) + Math.sin(u * PI) * .9; if (u >= 1) { play('splash'); pl.fx({ x: S.fx, y: 0, z: S.fz }, .2, 6, ['dot'], 130); S.f.m.visible = false; S.f = null; S.ph = 'cast'; S.t = 0; spot(); } }
        const hook = S.ph === 'pull' || S.ph === 'show' || S.ph === 'back'; fl.visible = !hook; fl.position.set(fx, fy, fz); if (S.f) { const m = S.f.m; m.visible = hook; m.position.set(fx, fy, fz); m.rotation.set(0, S.ph === 'show' ? -.6 + Math.sin(S.t * 14) * .35 : D > 0 ? -1.2 : -1.9, S.ph === 'show' ? Math.sin(S.t * 14) * .2 : .9); } line.visible = S.ph !== 'back'; const A = line.geometry.attributes.position; A.setXYZ(0, tip[0], tip[1], tip[2]); A.setXYZ(1, fx, fy + .12, fz); A.needsUpdate = true; },
      stop: () => { hide(); return HOME2; } };
    pl.ent(o, [3, 1.4, 1.8], .5, () => { bounce(o, .05); play('pop'); word('fish'); }, use); pl.resets.push(hide); }
  // ---------- her pet now and then wants something ----------
  { const bub = new THREE.Group(), k = new Kit({ ao: false }); k.add(ball(.36, 18), '#fff', 0, 0, 0, { s: [1, 1, .5] }); k.add(ball(.09, 10), '#fff', -.2, -.42, 0); k.add(ball(.05, 8), '#fff', -.3, -.56, 0); bub.add(k.build()); const pics = {}; for (const c of ['feed', 'bath', 'brush']) { const m = CARE[c](); m.scale.setScalar(c === 'bath' ? .42 : .7); m.position.set(0, -.12, .2); m.visible = false; bub.add(m); pics[c] = m; } bub.visible = false; T.scene.add(bub); let wait = 70;
    pl.ticks.push((dt, q, t) => { const m = T.mine; if (!m) { bub.visible = false; return; } if (!T.wish && (wait -= dt) < 0) { T.wish = pick(['feed', 'bath', 'brush']); wait = rnd(150, 240); const p = m.o.position; if (Math.hypot(p.x - q.o.position.x, p.z - q.o.position.z) < 12) play('peep'); } bub.visible = !!T.wish; if (!T.wish) return; for (const c in pics) pics[c].visible = c === T.wish; const p = m.o.position; bub.position.set(p.x + .15, p.y + 1.75 + Math.sin(t * 3) * .06, p.z); bub.quaternion.copy(T.cam.quaternion); });
    pl.resets.push(() => { bub.visible = false; wait = 70; T.wish = null; }); }
}
