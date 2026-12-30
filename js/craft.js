// The craft table: she threads beads on a string, and the necklace is hers to wear.
import { $, canvas } from './core.js';
import { BEADC } from './character.js';
import { btn, im, sparkle } from './ui.js';
import { play, say, setMood } from './audio.js';

export const SHAPES = ['o', 'h', 's', 'f', 'c'], N = 9, WORD = { o: 'ball', h: 'heart', s: 'star', f: 'flower', c: 'block' };
const TAU = Math.PI * 2, shade = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + 255 * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export function drawBead(g, s, c, x, y, r) { // a glossy bead, drawn flat
  g.save(); g.translate(x, y); const path = new Path2D();
  if (s === 'o') path.arc(0, 0, r, 0, TAU); else if (s === 'c') path.roundRect(-r * .88, -r * .88, r * 1.76, r * 1.76, r * .36);
  else if (s === 'h') { const k = r / 10; path.moveTo(0, 9.5 * k); path.bezierCurveTo(-16 * k, -1 * k, -9 * k, -12 * k, 0, -4.500 * k); path.bezierCurveTo(9 * k, -12 * k, 16 * k, -1 * k, 0, 9.5 * k); }
  else if (s === 's') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .52 : r * 1.12; path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } path.closePath(); }
  else if (s === 'f') for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; path.moveTo(Math.cos(a) * r * .62 + r * .52, Math.sin(a) * r * .62); path.arc(Math.cos(a) * r * .62, Math.sin(a) * r * .62, r * .52, 0, TAU); }
  g.shadowColor = 'rgba(120,60,120,.3)'; g.shadowBlur = r * .3; g.shadowOffsetY = r * .14; const gr = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * 1.2); gr.addColorStop(0, shade(c, .22)); gr.addColorStop(.55, c); gr.addColorStop(1, shade(c, -.14)); g.fillStyle = gr; g.lineJoin = 'round'; g.fill(path); g.shadowColor = 'transparent'; g.lineWidth = Math.max(1.5, r * .1); g.strokeStyle = shade(c, -.2); g.stroke(path);
  if (s === 'f') { g.fillStyle = c === '#ffdc7d' ? '#fff' : '#ffdc7d'; g.beginPath(); g.arc(0, 0, r * .36, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-r * .3, -r * .38, r * .22, r * .13, -.6, 0, TAU); g.fill(); g.restore();
}
export const craftPic = () => { const cv = canvas(160), g = cv.getContext('2d'); g.strokeStyle = '#d9b99a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, 52); g.quadraticCurveTo(80, 150, 148, 52); g.stroke(); drawBead(g, 'o', BEADC[4], 36, 80, 19); drawBead(g, 'h', BEADC[0], 80, 100, 26); drawBead(g, 's', BEADC[2], 124, 80, 19); return cv.toDataURL(); };
const pic = (s, c) => { const cv = canvas(96), g = cv.getContext('2d'); drawBead(g, s, c, 48, 48, 32); return cv.toDataURL(); };

export class Craft {
  constructor() { this.cv = $('#cView'); this.g = this.cv.getContext('2d'); this.col = 0; this.beads = []; $('#cBack').onclick = () => { play('tap'); this.kept = this.beads.some(Boolean); this.onDone?.(null); }; $('#cUndo').onclick = () => this.undo(); $('#cDone').onclick = () => this.done(); this.cv.addEventListener('pointerdown', e => this.tap(e)); addEventListener('resize', () => this.on && this.fit()); }
  open() { this.on = true; this.full = 0; if (!this.kept || this.beads.length !== N) this.beads = Array(N).fill(null); this.kept = 0; this.at = Math.max(0, this.beads.findIndex(b => !b)); this.pop = -1; setMood('art'); this.tray(); this.fit(); this.loop(); setTimeout(() => this.on && say('Make a necklace! Pick a color. Then tap the beads.'), 600); }
  close() { this.on = false; }
  tray() {
    const B = $('#cBeads'), C = $('#cCols'), sb = B.scrollLeft, sc = C.scrollLeft; B.innerHTML = ''; C.innerHTML = ''; for (const s of SHAPES) B.append(btn('it', im(pic(s, BEADC[this.col])), () => this.add(s), WORD[s]));
    BEADC.forEach((c, i) => { const b = btn('it sw' + (i === this.col ? ' on' : ''), '', () => { this.col = i; play('pop'); this.tray(); }, 'color'); b.style.background = c; C.append(b); }); B.scrollLeft = sb; C.scrollLeft = sc;
  }
  fit() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); }
  spot(i) { const W = this.cv.width, H = this.cv.height, u = (i + .5) / N, m = Math.min(W * .46, H * .95), dp = Math.min(H * .56, m * .62), x = W / 2 + (u - .5) * 2 * m * .92, y = Math.max(H * .16, (H - dp) / 2 - m * .08) + (1 - (2 * u - 1) ** 2) * dp; return [x, y, Math.min(m * .105, H * .11)]; }
  add(s) { if (!this.on) return; if (this.at >= N) this.at = 0; this.beads[this.at] = s + this.col; this.pop = this.at; this.popT = performance.now(); const [x, y] = this.spot(this.at), r = this.cv.getBoundingClientRect(), k = r.width / this.cv.width; sparkle(r.left + x * k, r.top + y * k, 8, ['star', 'spark'], 130); play('place'); const was = this.at; this.at++; while (this.at < N && this.beads[this.at]) this.at++; if (this.at >= N) { const gap = this.beads.findIndex(b => !b); this.at = gap >= 0 ? gap : (was + 1) % N; } if (this.beads.every(Boolean) && !this.full) { this.full = 1; setTimeout(() => this.on && say('So pretty! Tap the green button.'), 500); } }
  undo() { let i = this.pop >= 0 && this.beads[this.pop] ? this.pop : this.beads.findLastIndex(Boolean); if (i < 0) return play('no'); this.beads[i] = null; this.at = i; this.pop = -1; this.full = 0; play('pop'); }
  tap(e) { const r = this.cv.getBoundingClientRect(), k = this.cv.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; for (let i = 0; i < N; i++) { const [a, b, q] = this.spot(i); if (Math.hypot(x - a, y - b) < q * 1.5) { this.at = i; play('tap'); return; } } }
  done() { if (!this.beads.some(Boolean)) { play('no'); return say('Tap a bead first!'); } this.kept = 0; play('yay'); this.onDone?.(this.beads.map(b => b || '__').join('')); }
  loop() {
    if (!this.on) return; requestAnimationFrame(() => this.loop()); const g = this.g, W = this.cv.width, H = this.cv.height, t = performance.now(); g.clearRect(0, 0, W, H);
    g.lineWidth = Math.max(3, H * .012); g.lineCap = 'round'; g.strokeStyle = '#d9b99a'; g.beginPath(); for (let i = -1; i <= N; i += .25) { const [x, y] = this.spot(i); g[i === -1 ? 'moveTo' : 'lineTo'](x, y); } g.stroke(); for (const i of [-1, N]) { const [x, y, r] = this.spot(i); g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(x, y, r * .34, 0, TAU); g.fill(); }
    for (let i = 0; i < N; i++) { const [x, y, r] = this.spot(i), b = this.beads[i]; if (b) { const k = i === this.pop ? 1 + Math.max(0, 1 - (t - this.popT) / 260) * .35 : 1; drawBead(g, b[0], BEADC[+b[1]], x, y, r * k); } else { g.setLineDash([r * .3, r * .26]); g.lineWidth = Math.max(2, r * .09); g.strokeStyle = i === this.at ? '#ff6fa3' : '#e3cfe0'; g.beginPath(); g.arc(x, y, r * (i === this.at ? .8 + Math.sin(t / 220) * .08 : .7), 0, TAU); g.stroke(); g.setLineDash([]); } }
  }
}
