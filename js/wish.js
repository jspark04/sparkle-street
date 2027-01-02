// More kinds of wishes, so a friend does not always ask for the same thing: a lost toy to find and carry back, a game of catch to count, and a bug to catch with the net.
import { THREE, Kit, rbox, ball, cap, cyl, torus, symGeo, rnd, pick, clamp, lerp, popIn, dispose, TAU } from './core.js';
import { PAL as P, cone } from './models.js';
import { state, save } from './store.js';
import { play, say } from './audio.js';
import { thumb, word, sparkle, giveHearts } from './ui.js';
import { BUGS, BUGK, bugPic } from './play3.js';

const PI = Math.PI, K = f => { const k = new Kit({ ao: false }); f(k); return k.build(); }, an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w, NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
const teddy = () => K(k => { const c = '#d9a877', d = '#f3d9b8'; k.add(ball(.2, 16), c, 0, .22, 0, { s: [1, 1.1, .9] }); k.add(ball(.12, 12), d, 0, .21, .12, { s: [1, 1.1, .5] }); k.add(ball(.17, 16), c, 0, .53, 0); k.add(ball(.075, 10), d, 0, .49, .13, { s: [1, .8, .8] }); k.add(ball(.026, 8), '#5a3d33', 0, .52, .2); for (const s of [-1, 1]) { k.add(ball(.07, 10), c, s * .13, .68, 0, { s: [1, 1, .6] }); k.add(ball(.04, 8), d, s * .13, .68, .03, { s: [1, 1, .5] }); k.add(ball(.022, 8), '#3b2a30', s * .065, .57, .15, { m: 'gloss' }); k.add(cap(.06, .13, 8), c, s * .22, .3, .03, { rz: s * .7 }); k.add(cap(.07, .1, 8), c, s * .11, .06, .07, { rx: 1.3 }); k.add(ball(.05, 8), d, s * .11, .06, .17, { s: [1, 1, .4] }); } k.add(symGeo('bow', .09, .2, .1), P.rose, 0, .39, .15); });
const duck = () => K(k => { const c = '#ffd84d'; k.add(ball(.21, 16), c, 0, .2, 0, { s: [1, .85, 1.25], m: 'gloss' }); k.add(ball(.15, 16), c, 0, .45, .13, { m: 'gloss' }); k.add(cone(.09, .14, .02, 10), c, 0, .27, -.27, { rx: -1.2, m: 'gloss' }); k.add(ball(.07, 10), '#ff9a3d', 0, .42, .28, { s: [1.1, .45, 1], m: 'gloss' }); for (const s of [-1, 1]) { k.add(ball(.024, 8), '#3b2a30', s * .07, .5, .24, { m: 'gloss' }); k.add(ball(.1, 10), '#ffc93f', s * .19, .22, -.02, { s: [.4, .7, 1.2], m: 'gloss' }); } });
const hat = () => K(k => { k.add(cyl(.42, .44, .04, .02, 24), '#ffe9a8', 0, 0, 0); k.add(ball(.24, 18), '#ffe9a8', 0, .04, 0, { s: [1, .85, 1] }); k.add(cyl(.245, .25, .07, .01, 24), P.rose, 0, .05, 0); k.add(symGeo('bow', .1, .22, .1), P.rose, 0, .1, .25); k.add(symGeo('flower', .07, .04, .02), '#fff', .2, .12, .14, { rx: -.5 }); });
const toyBall = () => K(k => { const C = [P.rose, '#fff', P.sky, '#fff', P.yellow, '#fff']; for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(.2, 6, 14, i / 6 * TAU, TAU / 6 + .01), C[i], 0, 0, 0, { m: 'gloss' }); k.add(ball(.05, 8), P.lav, 0, .19, 0, { s: [1, .4, 1] }); k.add(ball(.05, 8), P.lav, 0, -.19, 0, { s: [1, .4, 1] }); });
const TOY = { teddy: { w: 'teddy', make: teddy, s: 1, hy: -.5 }, duck: { w: 'duck', make: duck, s: 1, hy: -.42 }, hat: { w: 'hat', make: hat, s: 1, hy: -.2 } };
const toyPic = k => thumb('w-' + k, TOY[k].make, { ry: -.35, rx: .25, zoom: .95 }), ballPic = () => thumb('w-ball', toyBall, { ry: -.3, rx: .2, zoom: .8 });

export const wishPics = [...Object.keys(TOY).map(k => () => toyPic(k)), ballPic];

export function wishes(pl) {
  const T = pl.town, me = () => T.people.me, V = new THREE.Vector3(), V2 = new THREE.Vector3(), live = [], keep = [];
  const ent = q => T.ents.find(e => e.q === q), name = q => state.folk[q.id]?.n || 'your friend', free = (x, z) => { const [i, j] = T.cell(x, z); return T.dry(x, z) && T.grid[j * 152 + i] !== 1; };
  const hands = (p, out) => { const [l, r] = p.arms; r.updateWorldMatrix(true, false); l.updateWorldMatrix(true, false); V2.set(-.15, -.29, .04).applyMatrix4(l.matrixWorld); return out.set(.15, -.29, .04).applyMatrix4(r.matrixWorld).add(V2).multiplyScalar(.5); };
  const side = q => { const p = q.o.position; const m = me().o.position, s = m.x < p.x ? -1 : 1; for (const [dx, dz] of [[s, 0], [-s, 0], [0, 1], [0, -1]]) if (free(p.x + dx * 2.7, p.z + dz * 2.7) && free(p.x + dx * 1.3, p.z + dz * 1.3)) return [dx, dz]; return [s, 0]; };
  const thanks = (q, a, line, n = 4) => { const s = T.screen(q.o.position, 1.2); play('yay'); sparkle(s.x, s.y, 22, ['heart', 'star', 'spark'], 260); giveHearts(n, s.x, s.y); say(line); q.p.cheer(2.2); state.done++; save(); a.given = 1; };
  const glance = { t: 0, d: 0 }, both = (q, m) => { const a = q.o.position, b = m.o.position; T.follow = false; T.want.x = (a.x + b.x) / 2; T.want.z = (a.z + b.z) / 2 - 1.2; };
  const take = (m, parent, x, y, z, s = 1) => { parent.add(m); m.position.set(x, y, z); m.rotation.set(0, 0, 0); m.scale.setScalar(s); };

  // --- a lost toy: it sparkles somewhere near by; she picks it up, carries it back and hands it over ---
  const lost = {
    make(q) { const k = pick(Object.keys(TOY)), p = q.o.position; let at = null; for (let i = 0; i < 90 && !at; i++) { const a = rnd(0, TAU), r = rnd(9, 17), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (free(x, z) && free(x + .8, z) && free(x, z + .8) && [1.6, 2.5, 3.4].every(d => free(x, z + d) && free(x - .9, z + d) && free(x + .9, z + d)) && T.route(p, [x, z], true)) at = [x, z]; } if (!at) return null;
      const o = TOY[k].make(); o.position.set(at[0], 0, at[1]); o.rotation.y = rnd(-.6, .6); T.scene.add(o); popIn(o); const A = { th: { w: TOY[k].w, src: toyPic(k), k, say: `I lost my ${TOY[k].w}! Can you find it?` }, kind: 'lost', o, at, has: 0, t: 0 };
      A.e = { t: 'fun', o, box: [1.5, 1.4, 1.5], cy: .4, tap: () => { play('pop'); word(TOY[k].w); }, use: { reach: 1.6, at: () => free(at[0] + .75, at[1] + .2) ? [at[0] + .75, at[1] + .2] : [at[0], at[1] + .8], act: () => [toyPic(k), 'get'], start: m => { const d = o.position; m.o.rotation.y = Math.atan2(d.x - m.o.position.x, d.z - m.o.position.z); A.pt = 0; },
        tick: (dt, m, e, t) => { const B = m.p; B.act = 'aim'; B.aim = { i: 1, f: -.75, a: 0 }; B.body.rotation.x = Math.min(.5, t * 2.2); if (t > .34 && !A.has) { A.has = 1; play('pop'); play('spark'); word(TOY[k].w); const s = T.screen(o.position, .3); sparkle(s.x, s.y, 12, ['star', 'spark'], 160); say('You found it! Take it back to ' + name(q) + '.'); T.ents = T.ents.filter(x => x !== A.e); ent(q).use = lost.give(q, A); } },
        stop: m => { m.p.body.rotation.x = 0; if (m.p.act === 'aim') m.p.act = 'idle'; } } }; T.ents.push(A.e); return A; },
    give: (q, A) => ({ reach: 2.2, at: () => { const [dx, dz] = A.dir = side(q), p = q.o.position; return [p.x + dx * 2.7, p.z + dz * 2.7]; }, act: () => [A.th.src, 'give'],
      start: m => { const [dx, dz] = A.dir; q.script = 1; if (q.bub) q.bub.visible = false; q.o.rotation.y = Math.atan2(dx, dz); m.o.rotation.y = Math.atan2(-dx, -dz); A.gt = 0; both(q, m); },
      tick: (dt, m, e, t) => { const B = m.p, F = q.p, o = A.o, fp = q.o.position, mp = m.o.position, d = Math.hypot(mp.x - fp.x, mp.z - fp.z), step = Math.min(d - 1.5, dt * 3.2); q.o.rotation.y = Math.atan2(mp.x - fp.x, mp.z - fp.z); m.o.rotation.y = q.o.rotation.y + PI; if (step > 0) { mp.x -= (mp.x - fp.x) / d * step; mp.z -= (mp.z - fp.z) / d * step; B.act = 'walk'; F.update(dt); return; } if (A.gt === 0) A.gt = t; t -= A.gt - .0001; F.update(dt);
        if (t < .9) { B.act = 'aim'; B.aim = { i: 1, f: -1.45 * clamp(t / .3), a: 0 }; F.act = 'net'; F.net = { f: -1.1 * clamp((t - .15) / .3) }; if (t > .35) { if (o.parent !== T.scene) { o.getWorldPosition(V); take(o, T.scene, V.x, V.y, V.z); A.from = V.clone(); A.has = 2; play('whoosh'); } const k = clamp((t - .35) / .45); hands(F, V); o.position.lerpVectors(A.from, V, k); o.position.y += Math.sin(k * PI) * .35 - .12 * k; o.rotation.y = q.o.rotation.y; } return; }
        if (!A.given) { thanks(q, A, `My ${A.th.w}! Thank you!`); B.cheer(2); F.act = 'net'; F.actT = undefined; } F.act = 'net'; F.net = { f: -1.25 + Math.sin(t * 9) * .12, bob: Math.abs(Math.sin(t * 9)) * .06 }; F.expr = 'joy'; hands(F, V); o.position.set(V.x, V.y - .12, V.z); if (t > 2.6) return false; },
      stop: m => { const B = m.p, at = [m.o.position.x, m.o.position.z]; q.script = 0; T.follow = true; if (q.bub) q.bub.visible = true; if (B.act === 'aim' || B.act === 'walk') B.act = 'idle'; if (A.given) { const o = A.o; q.o.attach(o); o.position.set(0, .5, .26); o.rotation.set(0, 0, 0); keep.push({ o, t: 9 }); A.o = null; q.p.act = 'idle'; T.endAsk(q.id); } else if (A.has === 2) A.has = 1; return at; } }),
    tap(q, A) { if (A.has) { say('Take it back to ' + name(q) + '!'); return; } A.seen = 1; say(A.th.say + ' Follow the stars!'); play('pop'); q.p.wave(1.5); const m = me().o.position; if (Math.hypot(A.at[0] - m.x, A.at[1] - m.z) > 7 && !glance.t) { glance.t = 2.4; glance.d = T.want.d; T.aim(A.at[0], A.at[1] - .5, 15); } const s = T.screen(A.o.position, .3); sparkle(s.x, s.y, 10, ['star', 'spark'], 150); },
    tick(q, A, dt, t) { const o = A.o; if (!o) return; if (!A.has) { o.position.y = Math.abs(Math.sin(t * 2.2)) * .08; o.rotation.z = Math.sin(t * 2.2) * .06; if ((A.t -= dt) < 0) { A.t = 1.1; pl.fx(o.position, .5, 2, ['star', 'spark'], 70); } } else if (A.has === 1) { const B = me().p, arm = B.arms[1]; if (o.parent !== arm) { take(o, arm, .15, TOY[A.th.k].hy, .06, .8); if (B.handG) B.handG.visible = false; } } },
    end(q, A) { if (A.o) { A.o.parent?.remove(A.o); dispose(A.o); A.o = null; } T.ents = T.ents.filter(x => x !== A.e); const B = me()?.p; if (B?.handG) B.handG.visible = true; } };

  // --- a game of catch: the ball goes back and forth six times, and they count each catch ---
  const FLY = .62, HOLD = .34, N = 6;
  const catchG = {
    make(q) { const o = toyBall(); T.scene.add(o); popIn(o); const A = { th: { w: 'play', src: ballPic(), k: 'ball', say: 'Will you play catch with me?' }, kind: 'ball', o, n: 0 }; return A; },
    use: (q, A) => ({ reach: 2.8, at: () => { const [dx, dz] = A.dir = side(q), p = q.o.position; return [p.x + dx * 2.7, p.z + dz * 2.7]; }, act: () => [A.th.src, 'play'],
      start: m => { const [dx, dz] = A.dir; q.script = 1; if (q.bub) q.bub.visible = false; q.o.rotation.y = Math.atan2(dx, dz); m.o.rotation.y = Math.atan2(-dx, -dz); A.n = 0; A.from = null; A.done = 0; both(q, m); },
      tick: (dt, m, e, t) => { const B = m.p, F = q.p, o = A.o, P2 = [F, B]; q.o.rotation.y = Math.atan2(A.dir[0], A.dir[1]); F.update(dt);
        if (A.n >= N) { const u = t - A.done; if (!A.given) { thanks(q, A, 'That was fun! Thank you!'); B.cheer(2.2); } hands(B, V); F.expr = 'joy'; if (B.act !== 'cheer') { B.act = 'net'; B.net = { f: -1.1 }; } o.position.set(V.x, V.y + (B.act === 'cheer' ? .5 : 0) + Math.abs(Math.sin(u * 7)) * .3 * Math.max(0, 1 - u / 1.6), V.z); o.rotation.x += dt * 4; return u < 2.4 ? undefined : false; }
        const ph = t - A.n * (FLY + HOLD), th = P2[A.n % 2], ca = P2[(A.n + 1) % 2];
        if (ph < HOLD) { const w = ph / HOLD; th.act = 'net'; th.net = { f: -1.1 + Math.sin(w * PI) * .45 - w * .5 }; ca.act = 'net'; ca.net = { f: -1.2 }; hands(th, V); o.position.copy(V); A.from = null; return; }
        const k = clamp((ph - HOLD) / FLY); if (!A.from) { A.from = hands(th, new THREE.Vector3()).clone(); play('whoosh'); } th.act = 'net'; th.net = { f: lerp(-2.1, -1.1, k) }; ca.act = 'net'; ca.net = { f: -1.35 - Math.sin(k * PI) * .2 }; hands(ca, V); o.position.lerpVectors(A.from, V, k); o.position.y += Math.sin(k * PI) * 1.05; o.rotation.x += dt * 9; o.rotation.z += dt * 5;
        if (k >= 1) { A.n++; play('pop'); word(String(A.n)); say(NUM[A.n]); const s = T.screen(o.position, 0); sparkle(s.x, s.y, 5, ['star'], 90); ca.expr = 'joy'; if (A.n >= N) A.done = t; } },
      stop: m => { const B = m.p; q.script = 0; T.follow = true; if (q.bub) q.bub.visible = true; B.net = null; if (B.act === 'net') B.act = 'idle'; q.p.act = 'idle'; if (A.given) { const o = A.o; A.o = null; take(o, T.scene, o.position.x, .2, o.position.z); keep.push({ o, t: 1.2, drop: 1 }); T.endAsk(q.id); } } }),
    tap(q, A) { say(A.th.say); q.p.wave(1.2); },
    tick(q, A, dt, t) { const F = q.p, o = A.o; if (!o || q.script) return; q.wait = 0; if (F.act === 'idle') { F.act = 'net'; F.net = { f: -1.1, bob: Math.abs(Math.sin(t * 3)) * .03 }; } if (F.act === 'net') { hands(F, V); o.position.copy(V); } else { const p = q.o.position; o.position.set(p.x + .34, .2, p.z + .3); } o.rotation.y = t; },
    end(q, A) { if (A.o) { A.o.parent?.remove(A.o); dispose(A.o); A.o = null; } q.script = 0; if (q.p.act === 'net') q.p.act = 'idle'; q.p.net = null; } };

  // --- a bug to see: she catches one with the net and comes back ---
  const bug = {
    make(q) { const night = (T.n || 0) > .6; if ((T.snow || 0) > .5 || !T.bugAdd) return null; const k = pick(BUGK.filter(k => !!BUGS[k].night === night && !BUGS[k].slow)); if (!k) return null; return { th: { w: BUGS[k].w, src: bugPic(k), k, say: `Can you catch ${an(BUGS[k].w)} for me?` }, kind: 'bug', n0: state.bugs?.[k] || 0, t: 0 }; },
    tap(q, A) { const k = A.th.k, p = q.o.position; if ((state.bugs?.[k] || 0) > A.n0) { if (A.given) return; thanks(q, A, `Wow, ${an(A.th.w)}! Thank you!`); me().p.cheer(1.8); const o = BUGS[k].make(); o.scale.setScalar(1.2); T.scene.add(o); keep.push({ o, t: 7, orbit: q, fly: !!BUGS[k].fly }); T.endAsk(q.id); return; }
      say(A.th.say + ' Tap it, and use your net!'); play('pop'); q.p.wave(1.5); if (!T.bugList.some(b => b.k === k && !b.got)) { for (let i = 0; i < 20; i++) { const x = p.x + rnd(-5, 5), z = p.z + rnd(1.5, 6); if (free(x, z)) { T.bugAdd(k, x, z); break; } } } },
    tick() { }, end() { } };
  const KIND = { lost, ball: catchG, bug };

  T.asks = { kinds: Object.keys(KIND), goal() { const A = live.find(a => a.kind === 'lost' && a.o && a.seen); if (!A || A.q.script) return null; if (!A.has) return { key: 'toy' + A.q.id, k: 'star', x: A.at[0], z: A.at[1], sz: A.at[1] + .2, up: 1.1, pic: A.th.src }; const p = A.q.o.position; return { key: 'back' + A.q.id, k: 'heart', x: p.x, z: p.z, sz: p.z + 1.1, noArrow: 1, pic: T.facePic?.(A.q.id) || A.th.src, q: A.q }; },
    make(q, kind) { const A = KIND[kind].make(q); if (!A) return null; A.q = q; live.push(A); const e = ent(q); if (e && kind === 'ball') e.use = catchG.use(q, A); return A; },
    tap(a) { const A = a.w, q = T.people[a.id]; if (!A || !q) return; state.seen.ask = 1; KIND[A.kind].tap(q, A); },
    end(a) { const A = a?.w; if (!A) return; const i = live.indexOf(A); if (i >= 0) live.splice(i, 1); const e = ent(A.q); if (e) delete e.use; KIND[A.kind].end(A.q, A); } };
  pl.ticks.push((dt, q, t) => { for (const A of live) KIND[A.kind].tick(A.q, A, dt, t);
    if (glance.t > 0 && (glance.t -= dt) <= 0) { glance.t = 0; const o = me()?.o.position; if (o && !T.follow) { T.aim(o.x, o.z - 1.2, glance.d); T.follow = true; } }
    for (let i = keep.length; i--;) { const k = keep[i], o = k.o; k.t -= dt; if (k.orbit) { const p = k.orbit.o.position, a = t * 2.6; k.fly ? o.position.set(p.x + Math.cos(a) * .7, 1.7 + Math.sin(t * 5) * .12, p.z + Math.sin(a) * .7) : o.position.set(p.x + Math.cos(a * .6) * .95, .02 + Math.abs(Math.sin(t * 9)) * .04, p.z + Math.sin(a * .6) * .95); o.rotation.y = -(k.fly ? a : a * .6); } if (k.drop) o.position.y = .2 + Math.abs(Math.sin(k.t * 7)) * .25 * k.t; if (k.t < .4) o.scale.setScalar(Math.max(.001, k.t / .4) * (k.orbit ? 1.2 : 1)); if (k.t <= 0) { o.parent?.remove(o); dispose(o); keep.splice(i, 1); } } });
  pl.resets.push(() => { for (const A of [...live]) { KIND[A.kind].end(A.q, A); } live.length = 0; for (const k of keep) { k.o.parent?.remove(k.o); dispose(k.o); } keep.length = 0; glance.t = 0; });
}
