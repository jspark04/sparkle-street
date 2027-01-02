// The last of the new things in town: a telescope for the night sky, a nail stand, leaf piles in the fall and a snowman in winter.
import { THREE, Kit, rbox, ball, cap, cyl, torus, symGeo, rnd, pick, clamp, bounce, popIn, TAU } from './core.js';
import { PAL as P, cone } from './models.js';
import { state, save } from './store.js';
import { play, say } from './audio.js';
import { thumb, word, confetti, giveHearts } from './ui.js';
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }, PI = Math.PI, NUM = ['zero', 'one', 'two', 'three', 'four', 'five'], LEAF = ['#ff9d4d', '#ffc93f', '#f2674a', '#d98a3a', '#ffb164'];
export const SCOPE = [22, 47.6], NAILS = [-22.5, 3.4], SNOWM = [5, 12.6], PILES = [[2.5, 46.6], [11, 46.6], [-3.3, 49.6], [2, 40.2], [16.3, 48.2]];
const K = (f, o = { ao: false }) => { const k = new Kit(o); f(k); return k.build(); };

// ---------- models ----------
export const telescope = () => K(k => {
  k.add(cyl(.95, 1.05, .12, .04, 24), '#fff', 0, 0, 0); k.add(cyl(.8, .8, .03, .01, 24), '#4a4c9c', 0, .12, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; k.add(symGeo('star', .11, .03, .01), '#ffe48a', Math.cos(a) * .58, .15, Math.sin(a) * .58, { rx: -PI / 2, m: 'glow' }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 6; k.add(cap(.04, 1.25, 8), '#c9a9cf', Math.sin(a) * .3, .72, Math.cos(a) * .3, { rx: Math.cos(a) * .42, rz: -Math.sin(a) * .42 }); k.add(ball(.06, 8), P.rose, Math.sin(a) * .56, .16, Math.cos(a) * .56); }
  k.add(ball(.14, 12), P.yellow, 0, 1.32, 0, { m: 'gold' }); const t = .62, c = Math.cos(t), s = Math.sin(t), at = (d, r) => [0, 1.42 + s * d, -c * d];
  k.add(cyl(.2, .15, 1.25, .03, 18), P.lav, ...at(-.45), { rx: -(PI / 2 - t), m: 'gloss' }); k.add(cyl(.24, .24, .16, .03, 18), P.rose, ...at(.72), { rx: -(PI / 2 - t), m: 'gloss' }); k.add(cyl(.18, .18, .02, .005, 18), '#aee4ff', ...at(.89), { rx: -(PI / 2 - t), m: 'glow' });
  k.add(cyl(.17, .17, .1, .02, 18), '#fff', ...at(.1), { rx: -(PI / 2 - t) }); k.add(cyl(.09, .11, .24, .02, 12), '#fff', ...at(-.66), { rx: -(PI / 2 - t), m: 'gloss' }); k.add(cyl(.11, .11, .06, .02, 12), '#5a4a78', ...at(-.7), { rx: -(PI / 2 - t) });
  k.add(cyl(.035, .04, 2.3, .01, 8), '#fff', .8, .1, -.45); k.add(symGeo('star', .24, .08, .03), '#ffe48a', .8, 2.55, -.45, { m: 'glow' }); k.add(ball(.09, 10), '#fff', .8, 2.3, -.45);
}, {});
export const nailStand = () => K(k => {
  k.add(rbox(1.8, .78, .8, .1), '#fff', 0, .39, 0); k.add(rbox(1.95, .09, .95, .04), P.lav, 0, .82, 0, { m: 'gloss' }); k.add(symGeo('heart', .2, .05, .02), P.rose, 0, .42, .41); for (const s of [-1, 1]) k.add(symGeo('star', .09, .04, .01), P.yellow, s * .55, .42, .41);
  [P.rose, '#ff4f5e', '#6fb3f5', '#7fdcb0', '#ffc93f', '#9a5cc8'].forEach((c, i) => { const x = -.7 + i * .2 + (i > 2 ? .4 : 0), z = -.12 + (i % 2) * .1; k.add(cyl(.075, .075, .17, .03, 12), c, x, .87, z, { m: 'gloss' }); k.add(cyl(.035, .04, .15, .01, 8), '#5a4a78', x, 1.04, z, { m: 'gloss' }); });
  k.add(rbox(.46, .07, .3, .03), '#ffe3ef', 0, .9, .14); k.add(ball(.16, 12), '#ffd9c0', 0, .97, .12, { s: [1.2, .35, .9] }); for (let i = 0; i < 4; i++) k.add(cap(.028, .14, 6), '#ffd9c0', -.1 + i * .066, .98, .28, { rx: PI / 2 }); for (let i = 0; i < 4; i++) k.add(ball(.024, 6), P.rose, -.1 + i * .066, 1, .38, { m: 'gloss' });
  for (const s of [-1, 1]) k.add(cyl(.045, .055, 2.45, .02, 8), '#fff', s * .93, 0, -.38); k.add(rbox(2.2, .12, .16, .05), P.lav, 0, 2.45, -.38, { m: 'gloss' }); for (let i = 0; i < 6; i++) k.add(cyl(.19, .19, .16, .06, 12), i % 2 ? '#fff' : '#e3d3ff', -.85 + i * .34, 2.32, -.38, { rx: PI / 2, s: [1, .5, 1] });
  k.add(cyl(.17, .17, .3, .06, 16), P.rose, 0, 2.58, -.38, { m: 'gloss' }); k.add(cyl(.07, .09, .1, .02, 10), '#fff', 0, 2.88, -.38); k.add(cyl(.075, .085, .26, .03, 10), '#5a4a78', 0, 2.96, -.38, { m: 'gloss' });
  k.add(cyl(.26, .26, .1, .04, 16), P.rose, 0, .42, 1, { m: 'gloss' }); k.add(cyl(.04, .05, .42, .01, 8), '#fff', 0, 0, 1); k.add(cyl(.2, .22, .04, .01, 14), '#fff', 0, 0, 1);
}, {});
export const leafPile = () => K(k => {
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .95, h = .55 * (1 - r / 1.05); k.add(ball(.3, 8), LEAF[i % 5], Math.cos(a) * r, h * .8 + .05, Math.sin(a) * r * .9, { s: [1, .42, 1], ry: a }); }
  for (let i = 0; i < 12; i++) { const a = i * 1.9 + .5, r = .35 + (i % 4) * .22; k.add(symGeo('heart', .13, .02, .005), LEAF[(i + 2) % 5], Math.cos(a) * r, .5 - r * .34, Math.sin(a) * r * .9, { rx: -PI / 2 + .3, ry: a, rz: i }); }
});
const leaf = i => K(k => k.add(symGeo('heart', .13, .02, .005), LEAF[i % 5], 0, 0, 0));
const snowPart = i => K(k => {
  if (i === 0) { k.add(ball(.62, 22), '#fff', 0, .52, 0, { s: [1, .9, 1] }); }
  if (i === 1) { k.add(ball(.47, 22), '#fff', 0, 1.3, 0, { s: [1, .92, 1] }); for (const y of [1.18, 1.38]) k.add(ball(.055, 8), P.rose, 0, y, .45 - (y - 1.28) ** 2 * .6, { m: 'gloss' }); }
  if (i === 2) { k.add(ball(.36, 22), '#fff', 0, 1.98, 0); for (const s of [-1, 1]) { k.add(ball(.05, 8), '#4a3a5a', s * .13, 2.06, .32, { m: 'gloss' }); k.add(ball(.07, 8), '#ffb9d3', s * .23, 1.94, .27, { s: [1, .7, .5] }); } for (let j = 0; j < 5; j++) { const a = (j - 2) * .3; k.add(ball(.024, 6), '#4a3a5a', Math.sin(a) * .16, 1.86 - Math.cos(a) * .05 + .03, .33); } }
  if (i === 3) { k.add(cone(.075, .36, .02, 10), '#ff9d4d', 0, 1.98, .3, { rx: PI / 2 }); }
  if (i === 4) { k.add(cyl(.34, .34, .05, .02, 18), P.lav, 0, 2.26, 0, { m: 'gloss' }); k.add(cyl(.22, .24, .36, .05, 18), P.lav, 0, 2.3, 0, { m: 'gloss' }); k.add(cyl(.245, .245, .09, .02, 18), P.rose, 0, 2.34, 0); k.add(symGeo('star', .08, .03, .01), P.yellow, 0, 2.39, .25, { m: 'gold' });
    k.add(torus(.3, .085, TAU, 18), P.rose, 0, 1.7, 0, { rx: PI / 2, m: 'gloss' }); k.add(rbox(.16, .46, .07, .03), P.rose, .2, 1.46, .3, { rz: -.16 }); k.add(rbox(.16, .08, .075, .02), '#fff', .23, 1.3, .3, { rz: -.16 });
    for (const s of [-1, 1]) { k.add(cap(.03, .6, 6), '#a9774f', s * .68, 1.5, 0, { rz: s * -1.05 }); k.add(cap(.022, .2, 6), '#a9774f', s * .95, 1.74, 0, { rz: s * -.3 }); k.add(cap(.022, .18, 6), '#a9774f', s * .98, 1.6, 0, { rz: s * -1.5 }); } }
});
const snowHeap = () => K(k => { k.add(ball(.8, 18), '#fff', 0, 0, 0, { s: [1, .3, 1] }); k.add(ball(.4, 14), '#fff', .5, .05, .25, { s: [1, .4, 1] }); k.add(ball(.24, 12), '#fff', -.5, .2, .4); k.add(cyl(.03, .035, 1, .01, 8), '#c9a9cf', -.75, 0, -.3, { rz: .12 }); k.add(rbox(.34, .36, .04, .06), P.sky, -.82, .95, -.3, { rz: .12, m: 'gloss' }); });
export const snowman = () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(snowPart(i)); return g; };
export const PICS6 = { stars: () => thumb('n6-scope', telescope, { ry: -.5, rx: .1 }), nails: () => thumb('n6-nails', nailStand, { ry: -.35, rx: .14 }), leaf: () => thumb('n6-leaf', leafPile, { ry: -.3, rx: .4 }), snowman: () => thumb('n6-snowman', snowman, { ry: -.3, rx: .1 }),
  part: i => thumb('n6-part' + i, () => i < 3 ? K(k => k.add(ball(.5, 20), '#eef6ff', 0, 0, 0, { m: 'gloss' })) : i === 3 ? K(k => k.add(cone(.16, .8, .03, 12), '#ff9d4d', 0, -.3, 0, { rz: -.5 })) : K(k => { k.add(cyl(.5, .5, .06, .02, 18), P.lav, 0, 0, 0, { m: 'gloss' }); k.add(cyl(.32, .35, .5, .05, 18), P.lav, 0, .04, 0, { m: 'gloss' }); k.add(cyl(.36, .36, .12, .02, 18), P.rose, 0, .1, 0); }), { ry: -.3, rx: .2 }) };

export function more6(pl) {
  const T = pl.town, got = k => T.onMore?.(k), me = () => T.people.me;
  const walkUp = (o, box, cy, w, at, pic, fn, reach = 2.8) => pl.ent(o, box, cy, () => { bounce(o, .04); play('pop'); word(w); }, { reach, at: () => at, act: () => [pic(), w], start: (q, e) => { q.o.rotation.y = PI; e.did = 0; }, tick: (dt, q, e, t) => { if (t > .4 && !e.did) { e.did = 1; fn(); } if (t > .7) { e.did = 0; return false; } } });
  { const [x, z] = SCOPE, o = pl.put(telescope(), x, z); pl.solid(x, z, 1, 1); walkUp(o, [1.9, 2.7, 1.9], 1.3, 'stars', [x + 1.15, z + 1.1], PICS6.stars, () => T.onStars?.()); }
  { const [x, z] = NAILS, o = pl.put(nailStand(), x, z); pl.solid(x, z, 2, 1); walkUp(o, [2.2, 3, 1.2], 1.4, 'nails', [x, z + 1.9], PICS6.nails, () => T.onNails?.()); }
  const inOut = (e, on, was) => { if (on === was) return on; if (on) T.ents.push(e); else T.ents = T.ents.filter(o => o !== e); return on; };

  // ---------- leaf piles in the fall: jump in all five ----------
  { const piles = PILES.map(([x, z], i) => { const o = pl.put(leafPile(), x, z, i * 1.3); o.visible = false; const bits = []; for (let j = 0; j < 9; j++) { const b = leaf(i + j); b.visible = false; T.scene.add(b); bits.push({ o: b, v: new THREE.Vector3(), t: 9 }); } const e = pl.ent(o, [2.2, .9, 2.2], .4, () => { bounce(o, .06); play('brush'); word('leaves'); }); return { o, e, x, z, bits, sq: 0, in: false, on: true }; }); let found = new Set(), hop = 0, was = null;
    pl.resets.push(() => { found = new Set(); hop = 0; });
    pl.ticks.push((dt, q, t) => { const on = state.season === 2; if (on !== was) { was = on; for (const p of piles) { p.o.visible = on; p.on = inOut(p.e, on, p.on); if (on) popIn(p.o, 1); } if (!on) { found = new Set(); if (hop > 0) { hop = 0; q.o.position.y = 0; } } } if (!on) { for (const p of piles) for (const b of p.bits) if (b.o.visible) b.o.visible = false; return; } const o = q.o.position;
      if (hop > 0) { hop += dt; if (state.ride || T.hold) hop = 0; else if (hop > .5) { hop = 0; o.y = 0; } else o.y = Math.sin(hop / .5 * PI) * .6; }
      piles.forEach((p, i) => { const inn = !state.ride && !T.hold && Math.hypot(o.x - p.x, o.z - p.z) < 1; if (inn && !p.in && p.sq < .25) { p.sq = 1; hop = .001; play('brush'); play('boing'); q.p.cheer(.8); for (const b of p.bits) { b.t = 0; b.o.visible = true; b.o.position.set(p.x + rnd(-.5, .5), .4, p.z + rnd(-.5, .5)); b.v.set(rnd(-2.2, 2.2), rnd(3, 5.4), rnd(-2.2, 2.2)); b.o.rotation.set(rnd(TAU), rnd(TAU), rnd(TAU)); }
          if (!found.has(i)) { found.add(i); const n = found.size; word(String(n), NUM[n]); if (n === 5) { found = new Set(); got('leaf'); play('yay'); confetti(90); const s = T.screen(o, 1.4); if ((state.spay ||= {}).leaf !== today()) { state.spay.leaf = today(); save(); giveHearts(5, s.x, s.y); setTimeout(() => say('Five leaf piles! You jumped in them all! Here are five hearts!'), 900); } else setTimeout(() => say('Five leaf piles! Hooray!'), 900); } } else say(pick(['Whee!', 'Crunch!', 'So many leaves!'])); } p.in = inn;
        if (p.sq > 0) { p.sq = Math.max(0, p.sq - dt / 3.5); p.o.scale.set(1 + p.sq * .25, 1 - p.sq * .55, 1 + p.sq * .25); }
        for (const b of p.bits) if (b.o.visible) { b.t += dt; b.v.y -= 5.5 * dt; if (b.v.y < -1.1) b.v.y = -1.1; b.v.x *= 1 - dt * 1.4; b.v.z *= 1 - dt * 1.4; b.o.position.addScaledVector(b.v, dt); b.o.position.x += Math.sin(b.t * 5 + b.v.z) * dt * .6; b.o.rotation.x += dt * 4; b.o.rotation.z += dt * 3; if (b.o.position.y < .05 || b.t > 4) b.o.visible = false; } }); }); }

  // ---------- a snowman to build in winter, one part at a time ----------
  { const [x, z] = SNOWM, g = new THREE.Group(), heap = snowHeap(), parts = [0, 1, 2, 3, 4].map(i => { const p = snowPart(i); p.visible = false; g.add(p); return p; }), WORDS = [['one', 'One big snowball!'], ['two', 'Two snowballs!'], ['three', 'Three snowballs! That is the head.'], ['nose', 'A carrot nose!'], ['hat', 'A hat and a scarf!']], MY = [x - 1.45, z + 1.1]; g.add(heap); pl.put(g, x, z); g.visible = false; let was = false, inE = true, wig = 0, shown = -1;
    const step = () => clamp(state.snowm | 0, 0, 5), sync = () => { const n = step(); parts.forEach((p, i) => { p.visible = i < n; p.scale.setScalar(1); }); heap.visible = n < 1; shown = n; };
    const e = pl.ent(g, [1.7, 2.7, 1.5], 1.3, () => { bounce(g, .05); play('pop'); if (step() >= 5) { wig = 1.6; play('giggle'); word('hi!', 'Hello! I am your snowman!'); } else word('snow'); }, { reach: 2.8, at: () => MY, act: () => step() >= 5 ? [PICS6.snowman(), 'hi!'] : [PICS6.part(step()), WORDS[step()][0]], start: (q, en) => { q.o.rotation.y = Math.atan2(x - MY[0], z - MY[1]); en.did = 0; },
      tick: (dt, q, en, t) => { if (!en.did) { if (t > .3) { en.did = 1; const n = step(); if (n >= 5) { wig = 1.6; q.p.wave(2); play('giggle'); word('hi!', 'Hello, snowman!'); } else { state.snowm = n + 1; save(); const p = parts[n]; p.visible = true; popIn(p, 1); heap.visible = false; shown = n + 1; play(n < 3 ? 'boing' : 'pop'); pl.fx({ x, y: 0, z }, .5 + n * .4, 10, ['dot', 'spark'], 160); word(...WORDS[n]); if (n === 4) { wig = 3; got('snowman'); play('yay'); confetti(120); const s = T.screen({ x, y: 0, z }, 2.2), pay = (state.spay ||= {}).snow !== today(); if (pay) { state.spay.snow = today(); save(); giveHearts(5, s.x, s.y); } q.p.cheer(1.6); setTimeout(() => say(pay ? 'You made a snowman! Here are five hearts!' : 'You made a snowman! Hooray!'), 1500); } } } } if (t > 1.1) { en.did = 0; return false; } } });
    pl.resets.push(() => { sync(); });
    pl.ticks.push((dt, q, t) => { const on = state.season === 3; if (on !== was) { was = on; g.visible = on; if (on) { sync(); popIn(g, 1); } } if (on !== inE) inE = inOut(e, on, inE); if (!on) { if (state.snowm) { state.snowm = 0; save(); } return; } if (shown !== step()) sync(); if (wig > 0) { wig -= dt; g.rotation.z = Math.sin(t * 9) * .07 * Math.min(1, wig); g.rotation.y = Math.sin(t * 4.5) * .25 * Math.min(1, wig); } else if (g.rotation.z) { g.rotation.z = 0; g.rotation.y = 0; } }); }
}
