// Little games on a card of their own: story time at the story nook.
import { THREE, Kit, ball, cap, cyl, torus, symGeo, rbox, TAU } from './core.js';
import { state, save } from './store.js';
import { play, say } from './audio.js';
import { thumb, itemThumb, svg, btn, im, sparkle, confetti, giveHearts } from './ui.js';
import { rocket } from './far.js';
import { umbrella, bugPic } from './play3.js';
const PI = Math.PI, $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const K = f => { const k = new Kit({ ao: false }); f(k); return k.build(); }, shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- the card every game sits on ----------
let cur = null;
export const gaming = () => !!cur;
export function frame(cls, onClose) { // a full page over the town, with a way back
  closeGame(true); const root = el('div', 'gm ' + cls), x = btn('rb gm-x', svg('back'), () => { play('tap'); closeGame(); }, 'back'); root.append(x); document.body.append(root); const timers = new Set();
  cur = { root, onClose, timers, later: (f, ms) => { const id = setTimeout(() => { timers.delete(id); if (cur?.root === root) f(); }, ms); timers.add(id); return id; } }; return cur;
}
export function closeGame(quiet) { const c = cur; if (!c) return; cur = null; c.timers.forEach(clearTimeout); c.root.remove(); if (!quiet) c.onClose?.(); }
const burst = (e, n = 14) => { const r = e.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, n, ['star', 'heart', 'spark'], 220); };

// ---------- story time ----------
const hat = () => K(k => { k.add(cyl(.34, .38, .5, .08, 20), '#ff5f7e', 0, .06, 0, { m: 'gloss' }); k.add(cyl(.62, .62, .07, .03, 24), '#ff5f7e', 0, 0, 0, { m: 'gloss' }); k.add(torus(.375, .05, TAU, 20), '#fff', 0, .16, 0, { rx: PI / 2 }); k.add(symGeo('heart', .12, .05, .02), '#ffd35c', 0, .2, .4, { m: 'gold' }); });
const sun = () => K(k => { k.add(ball(.5, 20), '#ffd35c', 0, 0, 0, { m: 'glow' }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.add(cap(.06, .2, 6), '#ffb347', Math.cos(a) * .78, Math.sin(a) * .78, 0, { rz: a - PI / 2, m: 'glow' }); } for (const s of [-1, 1]) k.add(ball(.05, 8), '#7a5a3a', s * .17, .08, .46); k.add(torus(.14, .025, PI, 10), '#7a5a3a', 0, -.06, .46, { rz: PI }); });
const moon = () => K(k => { k.add(ball(.55, 22), '#fff3b8', 0, 0, 0, { m: 'glow' }); for (const [x, y, r] of [[.2, .2, .12], [-.22, .05, .09], [.05, -.25, .1], [-.1, .32, .06]]) k.add(ball(r, 10), '#f0dc8f', x, y, .5 - Math.abs(x) * .3 - Math.abs(y) * .3, { s: [1, 1, .3] }); });
const cloud = () => K(k => { for (const [x, y, r] of [[0, 0, .4], [.42, -.05, .3], [-.42, -.06, .32], [.16, .2, .3], [-.2, .18, .28]]) k.add(ball(r, 14), '#fff', x, y, 0); });
const bed = () => K(k => { k.add(rbox(2.6, .34, 1.1, .12), '#fff', 0, .4, 0); k.add(rbox(2.5, .2, 1.04, .09), '#ffc5da', .06, .62, 0, { m: 'gloss' }); k.add(rbox(.16, 1, 1.16, .07), '#ff8fb0', -1.32, .6, 0, { m: 'gloss' }); k.add(rbox(.14, .66, 1.16, .06), '#ff8fb0', 1.32, .43, 0, { m: 'gloss' }); k.add(rbox(.5, .16, .8, .07), '#fff', -.95, .78, 0); for (const x of [-1.2, 1.2]) for (const z of [-.45, .45]) k.add(ball(.1, 8), '#ffd35c', x, .08, z, { m: 'gold' }); k.add(symGeo('heart', .16, .05, .02), '#fff', -1.24, .86, .3, { ry: PI / 2 }); });
const map = () => K(k => { k.add(rbox(.9, .66, .04, .03), '#fff6e0', 0, 0, 0, { rz: .06 }); k.add(ball(.16, 12), '#fff3b8', .12, .06, .03, { s: [1, 1, .2] }); k.add(symGeo('star', .08, .03, .01), '#ffb347', -.26, .16, .03); k.add(symGeo('heart', .07, .03, .01), '#ff7fae', -.2, -.16, .03); for (let i = 0; i < 4; i++) k.add(ball(.025, 6), '#ff7fae', -.12 + i * .07, -.1 + i * .05, .03); });
const PIC = { hat: () => thumb('st-hat', hat, { ry: -.3, rx: .25 }), sun: () => thumb('st-sun', sun, { ry: 0, rx: 0 }), moon: () => thumb('st-moon', moon, { ry: 0, rx: 0 }), cloud: () => thumb('st-cloud', cloud, { ry: 0, rx: 0 }), bed: () => thumb('st-bed', bed, { ry: -.35, rx: .3 }), map: () => thumb('st-map', map, { ry: -.1, rx: .05 }), rocket: () => thumb('st-rocket', rocket, { ry: -.3, rx: .05 }), umb: () => thumb('st-umb', umbrella, { ry: -.3, rx: .05 }) };
const P = k => PIC[k] ? PIC[k]() : k === 'bug' || k === 'snail' || k === 'bee' ? bugPic(k) : itemThumb(k);
// a page: [words, background, ...things], and a thing is [picture, x, y, size, how it moves]; x and y are the middle of its feet in hundredths of the picture
const DAY = 'day', NIGHT = 'night', WET = 'wet', IN = 'in';
export const STORIES = [
  { k: 'hat', t: 'The Red Hat', c: '#ffe3ef', cover: [['cat', 40, 88, 50], ['hat', 42, 44, 30, 'bob']], pages: [
    ['The cat has a red hat.', DAY, ['cat', 45, 90, 46], ['hat', 47, 47, 28, 'bob']],
    ['The hat is big!', DAY, ['hat', 50, 86, 62, 'bob'], ['cat', 82, 92, 24]],
    ['Up, up, up! The hat is in the tree.', DAY, ['tree', 58, 94, 70], ['hat', 58, 26, 24, 'sway'], ['cat', 18, 93, 30, 'hop']],
    ['The dog can get it.', DAY, ['tree', 64, 94, 66], ['hat', 64, 28, 22, 'sway'], ['dog', 26, 92, 40, 'hop']],
    ['The dog has the hat. No, dog!', DAY, ['dog', 56, 90, 48, 'run'], ['hat', 58, 46, 26, 'run'], ['cat', 16, 92, 28, 'hop']],
    ['The cat and the dog nap in the hat.', DAY, ['hat', 50, 90, 70], ['cat', 38, 52, 26, 'nap'], ['dog', 62, 52, 26, 'nap']]],
    q: ['Where did the hat go?', ['tree', 'tree', 1], ['pond', 'pond'], ['house', 'house']] },
  { k: 'cake', t: 'The Big Cake', c: '#fff3d0', cover: [['pig', 34, 90, 46], ['cake', 70, 90, 40]], pages: [
    ['The pig has a big cake.', IN, ['pig', 30, 90, 46], ['cake', 68, 90, 44, 'bob']],
    ['Can I have a bit? said the duck.', IN, ['pig', 22, 90, 36], ['cake', 50, 90, 34], ['duck', 80, 90, 34, 'hop']],
    ['Yes! said the pig.', IN, ['pig', 34, 90, 50, 'hop'], ['cake', 72, 90, 34]],
    ['The fox can have a bit too.', IN, ['pig', 16, 90, 30], ['duck', 38, 90, 28], ['cake', 58, 90, 28], ['fox', 82, 90, 34, 'hop']],
    ['Yum, yum, yum! The cake is all gone.', IN, ['pig', 22, 90, 36, 'bob'], ['duck', 50, 90, 32, 'bob'], ['fox', 78, 90, 36, 'bob']],
    ['The pig is not sad. It is fun to share!', IN, ['pig', 50, 90, 52, 'hop'], ['duck', 18, 90, 26], ['fox', 84, 90, 28]]],
    q: ['What did the pig have?', ['cake', 'cake', 1], ['ice', 'ice'], ['fly', 'balloon']] },
  { k: 'rain', t: 'Drip, Drip, Drip', c: '#e6f4ff', cover: [['duck', 36, 90, 44], ['umb', 70, 92, 50]], pages: [
    ['It is wet. Drip, drip, drip.', WET, ['cloud', 30, 30, 36, 'sway'], ['cloud', 72, 24, 30, 'sway'], ['tree', 50, 94, 50]],
    ['The duck is in the pond. It is a lot of fun!', WET, ['pond', 50, 96, 70], ['duck', 50, 80, 34, 'bob']],
    ['The bug hid. It did not get wet.', WET, ['mush', 50, 94, 56], ['bug', 52, 90, 22, 'bob']],
    ['The snail is not sad. A snail can go in the wet.', WET, ['snail', 46, 90, 44, 'run'], ['rose', 84, 92, 26]],
    ['The sun is up. Look! A rainbow!', DAY, ['bow', 50, 86, 76], ['sun', 82, 30, 22, 'bob'], ['duck', 24, 92, 26, 'hop'], ['snail', 72, 94, 20]]],
    q: ['Who was in the pond?', ['duck', 'duck', 1], ['bug', 'bug'], ['snail', 'snail']] },
  { k: 'moon', t: 'Fox on the Moon', c: '#efe7ff', cover: [['rocket', 36, 92, 52, 'bob'], ['fox', 74, 90, 36]], pages: [
    ['The fox has a map of the moon.', DAY, ['fox', 34, 90, 46], ['map', 72, 70, 34, 'bob']],
    ['The fox got in a rocket.', DAY, ['rocket', 56, 94, 62], ['fox', 22, 92, 30, 'hop']],
    ['Three, two, one. Go, go, go!', DAY, ['rocket', 50, 70, 56, 'up'], ['cloud', 18, 84, 30], ['cloud', 82, 88, 34]],
    ['The fox is on the moon. It can hop so far!', NIGHT, ['moon', 50, 128, 110], ['fox', 50, 56, 30, 'hop'], ['rocket', 84, 62, 24]],
    ['The fox met a panda on the moon.', NIGHT, ['moon', 50, 128, 110], ['fox', 34, 56, 28, 'bob'], ['panda', 64, 56, 28, 'hop']],
    ['Time for bed. The fox went home.', NIGHT, ['bed', 50, 92, 72], ['fox', 40, 62, 26, 'nap'], ['moon', 84, 30, 20, 'bob']]],
    q: ['How did the fox get to the moon?', ['rocket', 'rocket', 1], ['fly', 'balloon'], ['carousel', 'ride']] },
  { k: 'bed', t: 'Five on the Bed', c: '#e2f8ec', cover: [['bed', 50, 92, 80], ['cat', 30, 50, 24], ['dog', 50, 50, 24], ['pig', 70, 50, 24]], pages: [
    ['Five pals sat on the bed.', NIGHT, ['bed', 50, 92, 92], ['cat', 22, 50, 20, 'bob'], ['dog', 36, 50, 20, 'bob'], ['pig', 50, 50, 20, 'bob'], ['duck', 64, 50, 20, 'bob'], ['fox', 78, 50, 20, 'bob']],
    ['The fox fell off. Bump! Now it is four.', NIGHT, ['bed', 44, 92, 84], ['cat', 20, 50, 20], ['dog', 33, 50, 20], ['pig', 46, 50, 20], ['duck', 59, 50, 20], ['fox', 90, 92, 20, 'fall']],
    ['The duck fell off. Bump! Now it is three.', NIGHT, ['bed', 44, 92, 84], ['cat', 22, 50, 20], ['dog', 37, 50, 20], ['pig', 52, 50, 20], ['duck', 90, 92, 20, 'fall']],
    ['The pig fell off. Bump! Now it is two.', NIGHT, ['bed', 44, 92, 84], ['cat', 26, 50, 20], ['dog', 46, 50, 20], ['pig', 90, 92, 20, 'fall']],
    ['The dog fell off. Bump! Now it is one.', NIGHT, ['bed', 44, 92, 84], ['cat', 36, 50, 22], ['dog', 90, 92, 20, 'fall']],
    ['The cat has the bed. Nap, nap, nap.', NIGHT, ['bed', 50, 92, 92], ['cat', 44, 50, 28, 'nap'], ['moon', 84, 24, 18, 'bob']]],
    q: ['Five take away one is?', ['4', 'four', 1], ['3', 'three'], ['6', 'six']] },
];
const scene = (bg, things) => { const s = el('div', 'st-scene ' + bg); if (bg === WET) for (let i = 0; i < 16; i++) { const d = el('i', 'st-drop'); d.style.left = (i * 6.4 + (i % 3) * 2) + '%'; d.style.animationDelay = (-i * .37) + 's'; s.append(d); } if (bg === NIGHT) for (let i = 0; i < 14; i++) { const d = el('i', 'st-star'); d.style.left = (4 + i * 6.9) % 96 + '%'; d.style.top = (6 + (i * 37) % 46) + '%'; d.style.animationDelay = (-i * .3) + 's'; s.append(d); } things.forEach(([k, x, y, w, mv], i) => { const t = el('img', 'st-th ' + (mv || '')); t.src = P(k); t.alt = ''; t.draggable = false; Object.assign(t.style, { left: x + '%', top: y + '%', width: w + '%', animationDelay: (-i * .23) + 's' }); s.append(t); }); return s; };
export function openStory(onClose, hooks = {}) {
  const G = frame('st', onClose), box = el('div', 'st-box'); G.root.append(box); let hi = [];
  const stop = () => { hi.forEach(clearTimeout); hi = []; }, stars = k => state.story?.[k] ? '<em>' + svg('star') + '</em>' : '';
  const pickOne = quiet => { stop(); box.className = 'st-box pick'; box.innerHTML = ''; const h = el('div', 'st-h', 'story time'); box.append(h); const row = el('div', 'st-row'); box.append(row); STORIES.forEach((S, i) => { const b = btn('st-cov', '', () => { play('tap'); read(S, 0); }, S.t); b.style.setProperty('--c', S.c); b.append(scene(DAY, S.cover), el('span', '', S.t + stars(S.k))); b.style.animationDelay = i * .06 + 's'; row.append(b); }); if (!quiet) G.later(() => say('Story time! Pick a story.'), 350); };
  const read = (S, n) => { stop(); box.className = 'st-box read'; box.innerHTML = ''; const pg = S.pages[n], [text, bg, ...things] = pg, sc = scene(bg, things), line = el('div', 'st-line'), words = text.split(' '), nav = el('div', 'st-nav');
    const spans = words.map(w => { const s = btn('st-w', w, () => { stop(); spans.forEach(x => x.classList.remove('on')); s.classList.add('on'); say(w.replace(/[^A-Za-z']/g, ''), true); play('tap'); }, w); line.append(s); return s; });
    const tell = () => { stop(); say(text, true); let t = 350; spans.forEach((s, i) => { const d = 210 + words[i].replace(/[^A-Za-z]/g, '').length * 78 + (/[.!?,]$/.test(words[i]) ? 260 : 0); hi.push(setTimeout(() => { spans.forEach(x => x.classList.remove('on')); s.classList.add('on'); }, t)); t += d; }); hi.push(setTimeout(() => { spans.forEach(x => x.classList.remove('on')); next.classList.add('go'); }, t + 200)); };
    const back = btn('rb st-b', svg('back'), () => { play('tap'); n ? read(S, n - 1) : pickOne(true); }, 'back'), again = btn('rb st-b', svg('sound'), () => { play('tap'); tell(); }, 'hear'), next = btn('rb st-b st-n', svg('next'), () => { play('pop'); n + 1 < S.pages.length ? read(S, n + 1) : ask(S); }, 'next'), dots = el('div', 'st-dots', S.pages.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join(''));
    nav.append(back, again, dots, next); box.append(sc, line, nav); G.later(tell, 450); };
  const ask = S => { stop(); box.className = 'st-box ask'; box.innerHTML = ''; const [q, ...opts] = S.q, h = el('div', 'st-q', q), row = el('div', 'st-opts'); let done = 0; box.append(el('div', 'st-end', 'The end!'), h, row);
    for (const [k, w, ok] of shuf(opts)) { const num = /^\d+$/.test(k), b = btn('st-o', (num ? `<b>${k}</b>` : im(P(k))) + `<span>${w}</span>`, () => { if (done) return; if (!ok) { play('no'); say(w, true); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); return; } done = 1; b.classList.add('yes'); play('yay'); burst(b, 26); confetti(90); const first = !state.story?.[S.k]; (state.story ||= {})[S.k] = 1; save(); giveHearts(first ? 3 : 1); say(`Yes! ${w}! ${first ? 'Here are three hearts!' : 'Well done!'}`, true); hooks.done?.(S.k, Object.keys(state.story).length); G.later(() => pickOne(true), 2800); }, w); row.append(b); }
    G.later(() => say('The end! ' + q), 300); };
  pickOne();
}
