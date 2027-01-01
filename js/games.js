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

// ---------- pictures to play with: her own first, then some of ours ----------
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const SCENES = [['#cfeeff', '#c9f0c9', [['tree', 130, 330, 250], ['cat', 300, 340, 190], ['fly', 420, 200, 130]]], ['#ffe9f2', '#f6d3a8', [['cake', 256, 340, 260], ['pig', 110, 350, 170], ['duck', 410, 350, 150]]], ['#4a4c9c', '#6a62b8', [['moon', 400, 170, 170], ['rocket', 180, 350, 260], ['fox', 380, 350, 150]]], ['#c9ecff', '#ffe9b8', [['castle', 256, 330, 300], ['uni', 110, 350, 170], ['bow', 400, 180, 180]]]];
async function compose([sky, ground, things]) { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.fillStyle = sky; g.fillRect(0, 0, 512, 240); g.fillStyle = ground; g.fillRect(0, 240, 512, 144); for (const [k, x, y, w] of things) { const i = await load(P(k)); if (i) g.drawImage(i, x - w / 2, y - w * .88, w, w); } return c; }
const fit = im => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.max(512 / w, 384 / h); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 384); g.drawImage(im, 256 - w * k / 2, 192 - h * k / 2, w * k, h * k); return c; };
export async function pictures(hers = []) { const out = hers.filter(Boolean).slice(0, 8).map(fit); for (const s of SCENES) out.push(await compose(s)); return out; }

// ---------- jigsaws ----------
function edge(g, x0, y0, x1, y1, s, T) { // one side of a piece, with a knob that sticks out (s = 1), in (-1), or a flat side (0)
  if (!s) return g.lineTo(x1, y1); const dx = x1 - x0, dy = y1 - y0, nx = dy, ny = -dx, L = Math.hypot(dx, dy), k = T / L * s, p = (u, v) => [x0 + dx * u + nx * v * k, y0 + dy * u + ny * v * k], B = (a, b, c) => g.bezierCurveTo(...p(...a), ...p(...b), ...p(...c));
  g.lineTo(...p(.34, 0)); B([.4, 0], [.43, .16], [.39, .3]); B([.3, .56], [.36, 1], [.5, 1]); B([.64, 1], [.7, .56], [.61, .3]); B([.57, .16], [.6, 0], [.66, 0]); g.lineTo(x1, y1);
}
const SIZES = [[2, 2], [3, 2], [3, 3], [4, 3]];
export function openJigsaw(onClose, pics, hooks = {}) {
  const G = frame('jg', onClose), box = el('div', 'jg-box'); G.root.append(box); let size = Math.min(3, (state.jig | 0) >> 1);
  const pickOne = quiet => { box.className = 'jg-box pick'; box.innerHTML = ''; box.append(el('div', 'st-h', 'jigsaw')); const sz = el('div', 'jg-sz'), row = el('div', 'jg-row'); SIZES.forEach(([c, r], i) => { const b = btn('jg-n' + (i === size ? ' on' : ''), `<b>${c * r}</b>`, () => { size = i; play('tap'); say(NUM[c * r] + ' pieces', true); [...sz.children].forEach((x, j) => x.classList.toggle('on', j === i)); }, NUM[c * r]); sz.append(b); });
    pics.forEach((c, i) => { const b = btn('jg-p', '', () => { play('pop'); start(c); }, 'picture'); const v = document.createElement('canvas'); v.width = 256; v.height = 192; v.getContext('2d').drawImage(c, 0, 0, 256, 192); b.append(v); b.style.animationDelay = i * .04 + 's'; row.append(b); }); box.append(sz, row); if (!quiet) G.later(() => say('Pick a picture for your jigsaw! The number is how many pieces.'), 350); };
  const start = pic => { const [C, R] = SIZES[size], n = C * R; box.className = 'jg-box play'; box.innerHTML = ''; const field = el('div', 'jg-field'), count = el('div', 'jg-count', `<b>0</b> / ${n}`); box.append(field, count);
    const FW = field.clientWidth, FH = field.clientHeight, land = FW > FH, bw = Math.floor(Math.min(land ? FW * .48 : FW * .86, (land ? FH * .9 : FH * .5) * 4 / 3)), bh = Math.floor(bw * .75), bx = land ? Math.floor(FW * .04) : Math.floor((FW - bw) / 2), by = land ? Math.floor((FH - bh) / 2) : Math.floor(FH * .03), w = bw / C, h = bh / R, T = Math.min(w, h) * .24, pad = Math.ceil(T + 4);
    const board = el('div', 'jg-board'); Object.assign(board.style, { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px' }); const ghost = document.createElement('canvas'); ghost.width = 512; ghost.height = 384; ghost.getContext('2d').drawImage(pic, 0, 0); board.append(ghost); field.append(board);
    const H = [...Array(R)].map(() => [...Array(C - 1)].map(() => Math.random() < .5 ? 1 : -1)), V = [...Array(R - 1)].map(() => [...Array(C)].map(() => Math.random() < .5 ? 1 : -1)); let done = 0, top = 10;
    const tray = land ? [bx + bw + 6, 0, FW - (bx + bw + 6) - (w + pad * 2), FH - (h + pad * 2)] : [0, by + bh + 6, FW - (w + pad * 2), FH - (by + bh + 6) - (h + pad * 2)], cols = Math.min(n, Math.max(land ? 1 : 2, Math.round(Math.max(0, tray[2]) / (w * (land ? .75 : .6))) + 1)), rows = Math.ceil(n / cols), jit = () => (Math.random() - .5) * 12;
    const free = i => [tray[0] + (cols > 1 ? (i % cols) / (cols - 1) : .5) * Math.max(0, tray[2]) + jit(), tray[1] + (rows > 1 ? Math.floor(i / cols) / (rows - 1) : .5) * Math.max(0, tray[3]) + jit()];
    const order = shuf([...Array(n).keys()]);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.ceil((w + pad * 2) * dpr); cv.height = Math.ceil((h + pad * 2) * dpr); cv.className = 'jg-pc'; Object.assign(cv.style, { width: w + pad * 2 + 'px', height: h + pad * 2 + 'px' }); const g = cv.getContext('2d'); g.scale(dpr, dpr);
      g.beginPath(); g.moveTo(pad, pad); edge(g, pad, pad, pad + w, pad, r ? -V[r - 1][c] : 0, T); edge(g, pad + w, pad, pad + w, pad + h, c < C - 1 ? H[r][c] : 0, T); edge(g, pad + w, pad + h, pad, pad + h, r < R - 1 ? V[r][c] : 0, T); edge(g, pad, pad + h, pad, pad, c ? -H[r][c - 1] : 0, T); g.closePath();
      g.save(); g.clip(); g.drawImage(pic, pad - c * w, pad - r * h, bw, bh); g.restore(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(150,90,150,.35)'; g.lineWidth = 1; g.stroke();
      const hx = bx + c * w - pad, hy = by + r * h - pad, [sx, sy] = free(order[r * C + c]), P0 = { x: clampN(sx, 0, FW - w - pad * 2), y: clampN(sy, 0, FH - h - pad * 2) }; let lock = 0, drag = null; const put = () => { cv.style.transform = `translate(${P0.x}px,${P0.y}px)`; }; put(); cv.style.zIndex = ++top;
      cv.onpointerdown = e => { if (lock) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ } drag = { x: e.clientX - P0.x, y: e.clientY - P0.y }; cv.style.zIndex = ++top; cv.classList.add('up'); play('tap'); };
      cv.onpointermove = e => { if (!drag || lock) return; P0.x = clampN(e.clientX - drag.x, -pad, FW - w - pad); P0.y = clampN(e.clientY - drag.y, -pad, FH - h - pad); put(); };
      cv.onpointerup = cv.onpointercancel = () => { if (!drag || lock) return; drag = null; cv.classList.remove('up'); if (Math.hypot(P0.x - hx, P0.y - hy) < Math.min(w, h) * .38) { lock = 1; P0.x = hx; P0.y = hy; cv.classList.add('home'); put(); cv.style.zIndex = 1; done++; count.firstChild.textContent = done; play('pop'); const b = field.getBoundingClientRect(); sparkle(b.left + hx + pad + w / 2, b.top + hy + pad + h / 2, 8, ['star', 'spark'], 150); if (done < n) say(NUM[done], true); else win(n); } };
      field.append(cv); }
    const win = n => { play('yay'); confetti(140); board.classList.add('win'); field.classList.add('win'); state.jig = (state.jig | 0) + 1; save(); const pay = 2 + Math.ceil(n / 3); giveHearts(pay); say(`You did it! ${NUM[n]} pieces! Here are ${NUM[pay]} hearts!`, true); hooks.done?.(n); G.later(() => { size = Math.min(3, Math.max(size, (state.jig | 0) >> 1)); pickOne(true); }, 4200); };
    G.later(() => say(`${NUM[n]} pieces! Put them in the picture.`), 300); };
  pickOne();
}
const clampN = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));

// ---------- find the pairs ----------
const FACES = [['cat', 'cat'], ['dog', 'dog'], ['pig', 'pig'], ['fox', 'fox'], ['duck', 'duck'], ['bee', 'bee'], ['bug', 'bug'], ['hat', 'hat'], ['sun', 'sun'], ['bed', 'bed'], ['cake', 'cake'], ['tree', 'tree'], ['moon', 'moon'], ['bun', 'bunny']];
export function openPairs(onClose, hers = [], hooks = {}) {
  const G = frame('mc', onClose), box = el('div', 'mc-box'); G.root.append(box);
  const round = () => { const lv = state.pairs | 0, words = lv > 0 && lv % 2 === 1, pairs = lv < 2 ? 3 : lv < 5 ? 4 : 6, cols = pairs === 3 ? 3 : 4; box.innerHTML = ''; const head = el('div', 'mc-stars'), grid = el('div', 'mc-grid'); grid.style.setProperty('--c', cols); grid.style.setProperty('--r', pairs * 2 / cols); for (let i = 0; i < pairs; i++) head.append(el('i', '', svg('star'))); box.append(head, grid);
    const mine = words ? [] : shuf(hers).slice(0, Math.min(2, hers.length)).map((c, i) => ({ k: 'my' + i, w: 'my picture', src: c.toDataURL('image/jpeg', .8) })), rest = shuf(FACES).slice(0, pairs - mine.length).map(([k, w]) => ({ k, w, src: P(k) })), set = [...mine, ...rest], cards = shuf(set.flatMap(f => [{ f, word: 0 }, { f, word: words ? 1 : 0 }])); let open = [], busy = 0, found = 0;
    cards.forEach((c, i) => { const b = btn('mc-card', `<span class="mc-in"><i class="mc-back">${svg('star')}</i><i class="mc-face">${c.word ? `<b>${c.f.w}</b>` : im(c.f.src)}</i></span>`, () => { if (busy || b.classList.contains('up') || b.classList.contains('ok')) return; b.classList.add('up'); play('tap'); say(c.f.w, true); open.push({ b, c }); if (open.length < 2) return; const [x, y] = open; open = []; if (x.c.f === y.c.f) { const nth = ++found; busy = 1; G.later(() => { busy = 0; for (const o of [x, y]) { o.b.classList.add('ok'); burst(o.b, 8); } play('spark'); head.children[nth - 1].classList.add('on'); if (nth === pairs) { play('yay'); confetti(130); state.pairs = lv + 1; save(); const pay = 2 + pairs; giveHearts(pay); say(`You found all ${NUM[pairs]} pairs! Here are ${NUM[pay]} hearts!`, true); hooks.done?.(pairs); G.later(round, 4200); } else say(NUM[nth], true); }, 550); } else { busy = 1; G.later(() => { busy = 0; x.b.classList.remove('up'); y.b.classList.remove('up'); play('no'); }, 1150); } }, 'card'); b.style.animationDelay = i * .04 + 's'; grid.append(b); });
    G.later(() => say(words ? 'Find the pairs! Match the word to the picture.' : 'Find the pairs! Tap two cards.'), 350); };
  round();
}

// ---------- the pet doctor ----------
const scope = () => K(k => { k.add(torus(.3, .03, PI * 1.25, 18), '#9a7cf5', 0, .3, 0, { rz: PI * .88 }); for (const s of [-1, 1]) k.add(ball(.05, 8), '#7a5a9c', s * .28, .42, 0); k.add(cap(.03, .4, 6), '#9a7cf5', 0, -.2, 0); k.add(cyl(.16, .16, .08, .03, 18), '#fff', 0, -.48, 0, { rx: PI / 2, m: 'gloss' }); k.add(torus(.16, .03, TAU, 18), '#ffd35c', 0, -.44, 0, { m: 'gold' }); k.add(symGeo('heart', .08, .03, .01), '#ff7fae', 0, -.44, .05); });
const plaster = () => K(k => { k.add(rbox(1, .3, .06, .14), '#ffc9a8', 0, 0, 0, { rz: .35 }); k.add(rbox(.32, .26, .07, .06), '#fff', 0, 0, .01, { rz: .35 }); k.add(symGeo('heart', .09, .03, .01), '#ff7fae', 0, 0, .05, { rz: .35 }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.add(ball(.022, 6), '#f0a880', s * (.3 + i * .1) * Math.cos(.35), s * (.3 + i * .1) * Math.sin(.35), .03); });
const spoon = () => K(k => { k.add(cap(.045, .7, 8), '#8fb8f0', .2, .12, 0, { rz: -1.05, m: 'gloss' }); k.add(ball(.22, 14), '#8fb8f0', -.26, -.14, 0, { s: [1.15, .5, 1], m: 'gloss' }); k.add(ball(.15, 12), '#ff8fbd', -.26, -.1, 0, { s: [1.1, .45, .95], m: 'gloss' }); });
const hug = () => K(k => { k.add(symGeo('heart', .5, .2, .08), '#ff7fae', 0, 0, 0, { m: 'gloss' }); k.add(symGeo('heart', .16, .06, .02), '#fff', -.18, .16, .14); });
const VPIC = { scope: () => thumb('vt-scope', scope, { ry: -.2, rx: .05 }), plaster: () => thumb('vt-plaster', plaster, { ry: 0, rx: 0 }), spoon: () => thumb('vt-spoon2', spoon, { ry: 0, rx: .1 }), hug: () => thumb('vt-hug', hug, { ry: -.15, rx: 0 }) };
export const vetPic = () => VPIC.scope();
const PATIENTS = [['cat', 'cat'], ['dog', 'dog'], ['bun', 'bunny'], ['duck', 'duck'], ['pig', 'pig'], ['fox', 'fox'], ['panda', 'panda']], SORE = [[33, 80], [66, 80], [50, 58], [40, 30]];
export function openVet(onClose, hooks = {}) {
  const G = frame('vt', onClose), box = el('div', 'vt-box'); G.root.append(box); let last = null;
  const patient = () => { let pt; do pt = PATIENTS[Math.floor(Math.random() * PATIENTS.length)]; while (pt === last); last = pt; const [k, name] = pt, beats = 2 + Math.floor(Math.random() * 4), spoons = 2 + Math.floor(Math.random() * 4), sore = SORE[Math.floor(Math.random() * SORE.length)]; box.innerHTML = ''; let step = 0, busy = 0, fed = 0; const oset = new Set([beats]); for (const d of shuf([1, -1, 2, -2])) if (oset.size < 3 && beats + d > 0) oset.add(beats + d); const opts = [...oset].sort((a, b) => a - b);
    const chart = el('div', 'vt-chart', `<b>${name}</b><div class="vt-steps"></div><div class="vt-num"></div>`), stage = el('div', 'vt-stage'), pet = el('img', 'vt-pet sad'), tray = el('div', 'vt-tray'), heart = el('i', 'vt-beat', svg('heart')), spot = el('i', 'vt-sore'), tear = el('i', 'vt-tear'), ask = el('div', 'vt-ask'); pet.src = itemThumb(k); pet.alt = ''; pet.draggable = false; spot.style.left = sore[0] + '%'; spot.style.top = sore[1] + '%'; spot.hidden = true; heart.hidden = true; stage.append(pet, heart, spot, tear, ask); box.append(chart, stage, tray);
    const steps = chart.children[1], num = chart.children[2], TOOLS = ['scope', 'plaster', 'spoon', 'hug'], tb = TOOLS.map((t, i) => { const b = btn('vt-tool', im(VPIC[t]()), () => use(i), ['listen', 'plaster', 'medicine', 'hug'][i]); tray.append(b); steps.append(el('i', '', im(VPIC[t]()))); return b; });
    const show = () => { tb.forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('done', i < step); }); [...steps.children].forEach((s, i) => s.classList.toggle('done', i < step)); };
    const tell = () => say(['Listen to the heart. Tap to listen!', 'Where does it hurt? Tap the red spot to put a plaster on.', `Give ${NUM[spoons]} spoons of medicine. Tap the spoon ${NUM[spoons]} times!`, 'All done! Now give a big hug.'][step], true);
    const next = () => { step++; busy = 0; show(); play('spark'); if (step === 1) spot.hidden = false; if (step === 2) { num.innerHTML = `<b>${spoons}</b><span>${NUM[spoons]}</span>`; num.classList.add('on'); } if (step === 3) { num.classList.remove('on'); pet.classList.remove('sad'); tear.hidden = true; } G.later(tell, 500); };
    const listen = () => { busy = 1; ask.innerHTML = ''; heart.hidden = false; for (let i = 0; i < beats; i++) G.later(() => { play('boom'); heart.classList.remove('go'); void heart.offsetWidth; heart.classList.add('go'); pet.classList.remove('bump'); void pet.offsetWidth; pet.classList.add('bump'); }, 500 + i * 800); G.later(() => { heart.hidden = true; busy = 0; say('How many beats?', true); for (const v of opts) ask.append(btn('vt-n', `<b>${v}</b><span>${NUM[v]}</span>`, () => { if (step !== 0) return; if (v !== beats) { play('no'); say('Listen again!', true); ask.innerHTML = ''; G.later(listen, 900); return; } play('yay'); ask.innerHTML = ''; say(`Yes! ${NUM[beats]} beats!`, true); busy = 1; G.later(next, 1300); }, NUM[v])); }, 700 + beats * 800); };
    const use = i => { if (busy || i !== step) { if (!busy && i > step) { play('no'); tb[step].classList.remove('wig'); void tb[step].offsetWidth; tb[step].classList.add('wig'); } return; } play('tap');
      if (i === 0) listen(); else if (i === 1) { say('Tap the red spot!', true); spot.classList.add('big'); } else if (i === 2) { fed++; busy = 1; const s = el('img', 'vt-spoon'); s.src = VPIC.spoon(); stage.append(s); play('pour'); say(NUM[fed], true); num.firstChild.textContent = spoons - fed; num.lastChild.textContent = fed < spoons ? NUM[spoons - fed] + ' more' : 'done'; G.later(() => { s.remove(); play('munch'); busy = 0; if (fed >= spoons) { busy = 1; G.later(next, 600); } }, 800); } else cuddle(); };
    const cuddle = () => { if (step !== 3 || busy) return; busy = 1; pet.classList.add('happy'); play('heart'); play('yay'); burst(pet, 30); confetti(120); giveHearts(4); say(`The ${name} is all better! Thank you, doctor! Here are four hearts!`, true); state.vet = (state.vet | 0) + 1; save(); hooks.done?.(k); step = 4; show(); G.later(() => { const nx = btn('rb vt-next', svg('next'), () => { play('pop'); patient(); }, 'next'); stage.append(nx); }, 2600); };
    spot.onclick = () => { if (step !== 1 || busy) return; busy = 1; spot.classList.add('fixed'); spot.innerHTML = im(VPIC.plaster()); play('pop'); burst(spot, 10); say('A plaster! All better.', true); G.later(next, 1300); }; pet.onclick = () => { if (step === 3) cuddle(); else if (!busy) { pet.classList.remove('bump'); void pet.offsetWidth; pet.classList.add('bump'); play('peep'); } };
    show(); G.later(() => say(`The ${name} feels poorly. Can you help? Tap to listen to the heart.`), 400); };
  patient();
}
