// The sand table: she presses sand shapes with moulds, draws with a finger, pours water and decorates. What she builds stays in the sandbox.
import { $, canvas, Kit, rbox, cyl, ball, cap, symGeo, rng, TAU } from './core.js';
import { PAL as P, cone } from './models.js';
import { btn, im, sparkle, thumb, word } from './ui.js';
import { play, say, setMood } from './audio.js';
import { shell } from './places.js';

const PI = Math.PI, S1 = '#e6ad62', S2 = '#f9d596', S3 = '#c98f4a', SIZE = 768;
const K = f => () => { const k = new Kit({ ao: false }); f(k); return k.build(); }, ring = (k, n, r, y, s = .15) => { for (let i = 0; i < n; i++) k.add(rbox(s, s, s, .04), S1, Math.sin(i * TAU / n) * r, y, Math.cos(i * TAU / n) * r, { ry: i * TAU / n, top: S2 }); };
const MOULD = { // pressed out of damp sand
  tower: K(k => { k.add(cyl(.4, .5, .56, .06, 22), S1, 0, 0, 0, { top: S2 }); ring(k, 6, .3, .56); k.add(rbox(.16, .22, .06, .03), S3, 0, .1, .47); }),
  castle: K(k => { k.add(rbox(1.25, .3, .5, .08), S1, 0, .15, 0, { top: S2 }); k.add(cyl(.3, .36, .7, .05, 20), S1, 0, 0, 0, { top: S2 }); ring(k, 6, .22, .7, .12); for (const s of [-1, 1]) { k.add(cyl(.2, .24, .46, .04, 16), S1, s * .62, 0, .04, { top: S2 }); k.add(cone(.25, .3, .05, 16), S2, s * .62, .46, .04); } k.add(rbox(.2, .26, .06, .04), S3, 0, .13, .26); k.add(cyl(.018, .018, .42, .005, 6), '#fff', 0, .7, 0); k.add(rbox(.2, .12, .02, .01), P.rose, .11, 1.04, 0); }),
  star: K(k => k.add(symGeo('star', .56, .2, .07), S1, 0, .02, 0, { rx: -PI / 2 })),
  heart: K(k => k.add(symGeo('heart', .54, .2, .07), S1, 0, .02, 0, { rx: -PI / 2 })),
  fish: K(k => { k.add(ball(.4, 18), S1, .08, .1, 0, { s: [1.2, .5, .72] }); for (const s of [-1, 1]) k.add(ball(.2, 10), S1, -.52, .08, s * .15, { s: [1, .45, .55], ry: s * .7 }); k.add(ball(.13, 8), S2, .12, .26, 0, { s: [1.3, .5, .5] }); k.add(ball(.045, 8), S3, .36, .24, .14); }),
  turtle: K(k => { k.add(ball(.4, 18), S1, 0, .1, 0, { s: [1, .62, .9] }); for (let i = 0; i < 6; i++) k.add(ball(.1, 8), S2, Math.sin(i * TAU / 6) * .2, .31, Math.cos(i * TAU / 6) * .18, { s: [1, .4, 1] }); k.add(ball(.1, 8), S2, 0, .34, 0, { s: [1, .4, 1] }); k.add(ball(.17, 12), S1, .5, .14, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(ball(.13, 8), S1, x * .26, .05, z * .36, { s: [1, .45, 1] }); for (const z of [-1, 1]) k.add(ball(.03, 6), S3, .6, .2, z * .08); }),
  cake: K(k => { k.add(cyl(.44, .48, .28, .05, 24), S1, 0, 0, 0, { top: S2 }); k.add(cyl(.3, .34, .24, .05, 20), S1, 0, .28, 0, { top: S2 }); for (let i = 0; i < 8; i++) k.add(ball(.07, 8), S2, Math.sin(i * TAU / 8) * .38, .3, Math.cos(i * TAU / 8) * .38); k.add(ball(.1, 10), S2, 0, .56, 0); }),
  hill: K(k => { k.add(ball(.5, 18), S1, 0, 0, 0, { s: [1, .62, 1] }); k.add(ball(.3, 14), S2, -.08, .2, -.05, { s: [1, .5, 1] }); }),
};
// decorations are real little things, so they are built as models of their own
const flagM = K(k => { k.add(cyl(.02, .02, .62, .005, 6), '#fff', 0, 0, 0); k.add(symGeo('heart', .2, .03, .01), P.rose, .14, .52, 0); k.add(ball(.035, 8), P.yellow, 0, .64, 0); }),
  flowerM = K(k => { for (let i = 0; i < 6; i++) k.add(ball(.13, 10), i % 2 ? '#ff9cc2' : '#ffc0d8', Math.sin(i * TAU / 6) * .17, .04, Math.cos(i * TAU / 6) * .17, { s: [1, .4, 1] }); k.add(ball(.11, 10), P.yellow, 0, .07, 0, { s: [1, .6, 1] }); }),
  stoneM = K(k => { for (const [x, z, s, c] of [[-.14, .02, .17, '#cfc8de'], [.13, -.06, .14, '#b9e3ff'], [.04, .16, .11, '#c9f2d8']]) k.add(ball(s, 10), c, x, .03, z, { s: [1, .6, .85], m: 'gloss' }); }),
  pailM = K(k => { k.add(cyl(.24, .18, .34, .04, 18), P.rose, 0, 0, 0, { m: 'gloss', top: S2 }); k.add(rbox(.07, .5, .03, .012), P.sky, .34, .02, .1, { rz: -.9, rx: PI / 2 }); k.add(rbox(.16, .03, .2, .015), P.sky, .56, .02, .1, { ry: 0 }); }),
  duckM = K(k => { k.add(ball(.2, 14), P.yellow, 0, .12, 0, { s: [1.1, .8, .9], m: 'gloss' }); k.add(ball(.13, 12), P.yellow, .16, .34, 0, { m: 'gloss' }); k.add(ball(.05, 8), '#ffa23d', .29, .32, 0, { s: [1.4, .6, 1] }); for (const z of [-1, 1]) k.add(ball(.022, 6), '#5a3a2a', .22, .39, z * .07); });
const TOOLS = [
  { k: 'finger', w: 'draw' }, { k: 'water', w: 'water' },
  ...Object.keys(MOULD).map(k => ({ k, w: k, m: MOULD[k], z: k === 'castle' ? 250 : k === 'hill' ? 170 : 190, sand: 1 })),
  { k: 'shell', w: 'shell', m: () => shell(0), z: 96 }, { k: 'starfish', w: 'star', m: () => shell(1), z: 100 }, { k: 'snail', w: 'shell', m: () => shell(2), z: 96 },
  { k: 'flag', w: 'flag', m: flagM, z: 120 }, { k: 'flower', w: 'flower', m: flowerM, z: 92 }, { k: 'stone', w: 'stones', m: stoneM, z: 92 }, { k: 'pail', w: 'pail', m: pailM, z: 130 }, { k: 'duck', w: 'duck', m: duckM, z: 110 },
];
const pic = t => thumb('sd-' + t.k, t.m, { ry: -.5, rx: t.sand ? .85 : .7 });
const icon = k => { const c = canvas(120), g = c.getContext('2d'); g.lineCap = 'round'; if (k === 'finger') { g.fillStyle = '#ffe3b0'; g.beginPath(); g.roundRect(8, 14, 104, 92, 22); g.fill(); groove(g, [[26, 78], [44, 44], [62, 74], [80, 40], [96, 62]], 11, 1); } else { g.fillStyle = '#ffe3b0'; g.beginPath(); g.roundRect(8, 14, 104, 92, 22); g.fill(); groove(g, [[24, 70], [50, 48], [72, 72], [98, 50]], 17, 2); } return c.toDataURL(); };
const line = (g, pts, ox, oy) => { g.beginPath(); pts.forEach((p, i) => { if (!i) return g.moveTo(p[0] + ox, p[1] + oy); const q = pts[i + 1]; q ? g.quadraticCurveTo(p[0] + ox, p[1] + oy, (p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oy) : g.lineTo(p[0] + ox, p[1] + oy); }); if (pts.length === 1) g.lineTo(pts[0][0] + ox + .01, pts[0][1] + oy); g.stroke(); };
function groove(g, pts, w, kind) { // a furrow drawn by a finger (1), or a little river (2)
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (kind === 1) { g.strokeStyle = 'rgba(255,246,222,.95)'; g.lineWidth = w; line(g, pts, w * .16, w * .16); g.strokeStyle = '#d7a468'; g.lineWidth = w; line(g, pts, -w * .06, -w * .06); g.strokeStyle = '#ebbf85'; g.lineWidth = w * .66; line(g, pts, w * .05, w * .05); }
  else { g.strokeStyle = '#dcae72'; g.lineWidth = w * 1.45; line(g, pts, 0, 0); g.strokeStyle = '#f7e2b8'; g.lineWidth = w * 1.2; line(g, pts, w * .05, w * .05); g.strokeStyle = '#7fd3f2'; g.lineWidth = w; line(g, pts, 0, 0); g.strokeStyle = '#a6e6fa'; g.lineWidth = w * .62; line(g, pts, -w * .06, -w * .08); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = w * .12; g.setLineDash([w * .5, w * 1.3]); line(g, pts, -w * .16, -w * .2); }
  g.restore();
}
function smoothSand(g) { // fresh, flat sand with a few sparkles
  const r = rng(Math.floor(Math.random() * 1e6)); g.fillStyle = '#fbd99c'; g.fillRect(0, 0, SIZE, SIZE); for (let i = 0; i < 160; i++) { const x = r() * SIZE, y = r() * SIZE, R = 30 + r() * 90, k = g.createRadialGradient(x, y, 0, x, y, R); k.addColorStop(0, i % 2 ? 'rgba(255,240,205,.5)' : 'rgba(240,196,132,.3)'); k.addColorStop(1, 'rgba(251,217,156,0)'); g.fillStyle = k; g.fillRect(x - R, y - R, R * 2, R * 2); }
  for (let i = 0; i < 5200; i++) { g.fillStyle = i % 3 ? 'rgba(214,165,100,.32)' : 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(r() * SIZE, r() * SIZE, .6 + r() * 1.5, 0, TAU); g.fill(); }
}
export const sandPic = () => thumb('sd-pic', MOULD.castle, { ry: -.4, rx: .4 });

export class Sand {
  constructor() {
    this.cv = $('#sView'); this.g = this.cv.getContext('2d'); this.cv.width = this.cv.height = SIZE; this.tool = TOOLS[2]; this.undoS = []; this.im = {}; this.wk = canvas(SIZE);
    $('#sBackS').onclick = () => { play('tap'); this.stop(); this.onDone?.(this.dirty ? this.cv : null, 0, 1); }; $('#sUndo').onclick = () => this.undo(); $('#sDoneS').onclick = () => this.done(); $('#sNew').onclick = () => { this.stop(); this.snap(); play('whoosh'); smoothSand(this.g); this.n = 0; const r = this.cv.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 14, ['dot'], r.width * .4); };
    addEventListener('resize', () => this.on && this.fit());
    const c = this.cv, at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left - c.clientLeft) / c.clientWidth * SIZE, (e.clientY - r.top - c.clientTop) / c.clientHeight * SIZE]; };
    c.addEventListener('pointerdown', e => { if (!this.on) return; const pen = e.pointerType === 'pen'; if (this.id != null) { if (pen ? this.pen : this.pen || this.long || this.pts?.length > 3 || performance.now() - this.t0 < 350) return; this.stop(true); } this.pen = pen; this.t0 = performance.now(); this.long = 0; e.preventDefault(); this.id = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { /* fine */ } const p = at(e), t = this.tool; this.snap(); if (t.m) { this.id = null; return this.stamp(t, p, e); } this.pts = [p]; this.wk.getContext('2d').drawImage(this.cv, 0, 0); this.draw(); play(t.k === 'water' ? 'pour' : 'brush'); this.lastS = performance.now(); });
    c.addEventListener('pointermove', e => { if (e.pointerId !== this.id || !this.pts) return; for (const q of e.getCoalescedEvents?.() || [e]) { const p = at(q), l = this.pts.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > (this.pts.length > 700 ? 11 : 5)) this.pts.push(p); } this.draw(); if (this.pts.length > 4) this.long = 1; if (this.pts.length > 2600) { this.wk.getContext('2d').drawImage(this.cv, 0, 0); this.pts = this.pts.slice(-1); } const now = performance.now(); if (this.tool.k === 'finger' && now - this.lastS > 110) { this.lastS = now; play('brush'); } });
    const up = e => { if (e.pointerId !== this.id) return; this.id = null; if (this.pts) { this.draw(); this.pts = null; this.n++; if (this.tool.k === 'water') play('splash'); } }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(k, up);
  }
  fit() { const b = $('#sBox').getBoundingClientRect(), z = Math.floor(Math.min(b.width, b.height)); if (z > 40) this.cv.style.width = this.cv.style.height = z + 'px'; }
  open(old) { this.on = true; this.fit(); this.n = 0; this.dirty = 0; this.id = null; this.pts = null; this.undoS = []; setMood('art'); if (old) this.g.drawImage(old, 0, 0, SIZE, SIZE); else smoothSand(this.g); this.tray(); setTimeout(() => this.on && say('Play in the sand! Pick a shape. Then tap the sand.'), 600); }
  close() { this.on = false; this.undoS.forEach(c => { c.width = 0; }); this.undoS = []; }
  tray() { const A = $('#sMoulds'), B = $('#sDecos'), sa = A.scrollLeft, sb = B.scrollLeft, ta = A.scrollTop, tb = B.scrollTop; A.innerHTML = ''; B.innerHTML = ''; for (const t of TOOLS) { const src = t.m ? pic(t) : icon(t.k); if (t.m && !this.im[t.k]) { const i = new Image(); i.src = src; this.im[t.k] = i; } const b = btn('it' + (t === this.tool ? ' on' : ''), im(src), () => { this.tool = t; play('pop'); word(t.w); this.tray(); }, t.w); (t.m && !t.sand ? B : A).append(b); } A.scrollLeft = sa; B.scrollLeft = sb; A.scrollTop = ta; B.scrollTop = tb; }
  stop(undo) { if (this.pts && undo) { const s = this.undoS.pop(); if (s) { this.g.drawImage(s, 0, 0); this.n = s.n; s.width = 0; } } else if (this.pts) this.n++; this.pts = null; this.id = null; } // a stroke cut short: kept as it is, or taken back
  snap() { const c = canvas(SIZE); c.getContext('2d').drawImage(this.cv, 0, 0); c.n = this.n; this.dirty = 1; this.undoS.push(c); if (this.undoS.length > 6) this.undoS.shift().width = 0; }
  undo() { this.pts = null; this.id = null; const c = this.undoS.pop(); if (!c) return play('no'); this.g.drawImage(c, 0, 0); this.n = c.n; c.width = 0; play('pop'); }
  draw() { this.g.drawImage(this.wk, 0, 0); groove(this.g, this.pts, this.tool.k === 'water' ? 30 : 17, this.tool.k === 'water' ? 2 : 1); }
  stamp(t, [x, y], e) {
    const g = this.g, i = this.im[t.k], z = t.z; if (!i?.complete) return; g.save(); g.translate(x, y); if (!t.sand) g.rotate((Math.random() - .5) * .5);
    if (t.sand) { g.fillStyle = 'rgba(196,140,78,.34)'; g.beginPath(); g.ellipse(z * .03, z * .2, z * .47, z * .23, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,244,214,.55)'; g.beginPath(); g.ellipse(-z * .02, z * .17, z * .4, z * .18, 0, 0, TAU); g.fill(); } g.drawImage(i, -z / 2, -z * .56, z, z); g.restore(); this.n++; play(t.sand ? 'place' : 'pop'); sparkle(e.clientX, e.clientY, t.sand ? 9 : 6, t.sand ? ['dot', 'star'] : ['star', 'spark'], 110);
  }
  done() { this.stop(); if (!this.n) { play('no'); return say('Tap the sand first!'); } play('yay'); this.onDone?.(this.cv, this.n); }
}
