// The workshop where she designs her house or her pet. It shares the dressing room's stage and panel.
import { THREE, $, canvas, bounce, popIn, tween, shade, sym, rnd, TAU } from './core.js';
import { ICON, ITEMS } from './models.js';
import { house, pet, extraIcon, HOUSE, WALLS, ROOFS, SHAPES, WINS, DOORS, EXTRA, PETS, PETC, PETHAT } from './home.js';
import { single, hatKit } from './character.js';
import { play, say, setMood } from './audio.js';
import { thumb, iconThumb, btn, im, svg, icon, sparkle, confetti, word } from './ui.js';
import { free } from './shop.js';

const NAME = { cot: 'home', tall: 'tall', round: 'mushroom', castle: 'castle', sweet: 'cake', arch: 'door', heart: 'heart', star: 'star', chim: 'smoke', lights: 'lights', bed: 'flowers', fence: 'fence', bow: 'bow', ears: 'ears', bal: 'balloon', rain: 'rainbow', flag: 'flag', none: '', crown: 'crown', party: 'party', rose: 'flowers', sun: 'hat', cap: 'cap' };
const drop = o => o.traverse(m => m.geometry?.dispose());
const COLS = ['#ffffff', '#ff8fbd', '#ff8f7f', '#ffb35f', '#ffdc6b', '#8edcb8', '#7fbdf5', '#b79cff', '#a87f6a', '#7d86c9'];

export class Maker {
  constructor(stage) { this.st = stage; }
  open(kind, spec, { steps = false } = {}) {
    this.kind = kind; this.steps = steps; this.busy = 0; this.t = 0; this.st.room(kind === 'house' ? 'yard' : 'pets'); this.st.free = free(); setMood('shop'); this.hint = 0; this.tool = null;
    this.spec = JSON.parse(JSON.stringify(spec || (kind === 'house' ? HOUSE : { k: 'dog', c: null, h: 'none' }))); $('#wish').hidden = $('#who').hidden = true; const mini = o => () => { const m = house({ ...HOUSE, x: [], ...o }); m.userData.free = () => drop(m); return m; }; this.mini = mini;
    this.tabs = kind === 'house' ? [[thumb('t-shape', mini({})), 'house', 'Pick a house!'], [this.dab('#ffb9d2', 'wall'), 'wall', 'Pick a color for the walls!'], [this.dab('#ff8f9f', 'roof'), 'roof', 'Pick a color for the roof!'], [this.dab('#8fcbff', 'door'), 'door', 'Pick a door!'], [this.dab('#bfe9ff', 'win'), 'window', 'Pick windows!'], [thumb('t-fun', () => single(hatKit, 'bow')), 'fun', 'Add some fun!']] : [[iconThumb('paw'), 'pet', 'Pick a pet!'], [iconThumb('dye'), 'color', 'Pick a color!'], [thumb('t-hat', () => single(hatKit, 'crown')), 'hat', 'Pick a hat!']];
    const T = $('#sTabs'); T.innerHTML = ''; this.tabs.forEach(([src, w], i) => T.append(btn('tab', im(src), () => { this.tab(i); say(w); }, w)));
    $('#sBack').hidden = steps; $('#sBack').onclick = () => { play('tap'); this.ti && this.steps ? this.tab(this.ti - 1, 1) : this.finish(false); }; $('#sDone').onclick = () => { play('tap'); this.steps && this.ti < this.tabs.length - 1 ? this.tab(this.ti + 1, 1) : this.finish(true); };
    this.make(true); this.tab(0); setTimeout(() => this.kind && say(this.tabs[0][2]), 750);
  }
  dab(c, k) { const q = canvas(150), g = q.getContext('2d'); g.lineJoin = 'round'; const box = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; if (k === 'wall') { box(20, 34, 110, 92, 12, c); g.fillStyle = shade(c, -.07); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(24 + i * 27 - (j % 2) * 10 + 4, 40 + j * 21, 21, 15, 4); g.fill(); } } if (k === 'roof') { g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 16; g.beginPath(); g.moveTo(75, 34); g.lineTo(134, 104); g.lineTo(16, 104); g.closePath(); g.stroke(); g.fill(); } if (k === 'door') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(34, 16, 82, 120, [41, 41, 8, 8]); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(43, 25, 64, 111, [32, 32, 4, 4]); g.fill(); sym(g, 'dot', 94, 90, 8, '#ffd45e'); } if (k === 'win') { box(24, 24, 102, 102, 18, '#fff'); box(35, 35, 80, 80, 10, c); g.fillStyle = '#fff'; g.fillRect(70, 35, 10, 80); g.fillRect(35, 70, 80, 10); } return q.toDataURL(); }
  make(first) { // rebuild the model on the turntable
    const s = this.spec, old = this.obj, o = this.obj = new THREE.Group(), m = this.kind === 'house' ? house(s) : pet(s); if (this.kind === 'house') { m.scale.setScalar(s.s === 'castle' ? .28 : s.s === 'tall' ? .29 : s.s === 'sweet' ? .32 : .33); m.position.y = -.02; } else m.scale.setScalar(s.k === 'uni' ? 1.02 : 1.25); o.add(m); if (old) { this.st.spin.remove(old); drop(old); }
    this.st.p = { root: o, update: dt => this.tick(dt) }; this.st.spin.add(o); if (first) { this.st.rot = this.st.spin.rotation.y = this.kind === 'house' ? -.35 : -.4; popIn(o, 1, .8); } this.st.frame(this.kind); this.st.p = { root: o, update: dt => this.tick(dt) };
  }
  tick(dt) { this.t += dt; if (this.kind === 'pet') { this.joy = Math.max(0, (this.joy || 0) - dt); this.obj.position.y = this.joy > 0 ? Math.abs(Math.sin(this.t * 9)) * .28 : Math.max(0, Math.sin(this.t * 2.4)) * .025; } }
  set(k, v, w) { this.spec[k] = v; this.make(); this.changed = 1; if (this.kind === 'pet') { this.joy = .7; if (k === 'k') play(v in { panda: 1, drag: 1 } ? 'bun' : v); } play(this.kind === 'house' && k !== 'x' ? 'place' : 'pop'); bounce(this.obj, .1, 1); const [x, y] = this.mid(); sparkle(x + rnd(-70, 70), y + rnd(-90, 60), 10, ['spark', 'star', 'heart'], 230); if (w) word(w); }
  mid() { const f = this.st.free; return [innerWidth * (f[0] + f[2]) / 2, innerHeight * (f[1] + f[3]) / 2]; }
  tab(i, talk) {
    this.ti = i; [...$('#sTabs').children].forEach((b, j) => b.classList.toggle('on', j === i)); $('#sBack').hidden = this.steps && !i; icon($('#sDone i'), this.steps && i < this.tabs.length - 1 ? 'next' : 'check'); if (talk) say(this.tabs[i][2]); const G = $('#sGrid'), S = this.spec, t = this.tabs[i][1]; G.innerHTML = ''; G.scrollTop = 0;
    const mark = (b, g) => G.querySelectorAll(`[data-g="${g}"]`).forEach(x => x.classList.toggle('on', x === b)); const it = (src, on, g, fn, label) => { const b = btn('it' + (on ? ' on' : ''), src ? im(src) : `<i>${svg('none')}</i>`, b => { if (g) mark(b, g); fn(b); }, label || 'none'); if (g) b.dataset.g = g; if (!src) b.style.color = '#f3b9d5'; G.append(b); return b; };
    const col = (c, on, g, fn) => { const b = btn('it col' + (on ? ' on' : ''), '', b => { mark(b, g); fn(); }, 'color'); b.dataset.g = g; b.style.background = c ? `radial-gradient(circle at 34% 28%,${shade(c, .1)},${c} 55%,${shade(c, -.07)})` : 'conic-gradient(#ff9cc2,#ffdc7d,#a4e6c4,#9ed3ff,#c9b1ff,#ff9cc2)'; G.append(b); }; const hr = () => G.append(document.createElement('hr'));
    if (t === 'house') SHAPES.forEach((s, n) => it(thumb('hs-' + s, this.mini({ s, wall: WALLS[[0, 4, 6, 5, 2][n]], roof: ROOFS[[3, 0, 0, 5, 6][n]], door: ['#ffffff', '#ffdc6b', '#8fcbff', '#ff8fbd', '#ffffff'][n] })), S.s === s, 's', () => this.set('s', s, NAME[s]), NAME[s]));
    if (t === 'wall') WALLS.forEach(c => col(c, S.wall === c, 'c', () => this.set('wall', c))); if (t === 'roof') ROOFS.forEach(c => col(c, S.roof === c, 'c', () => this.set('roof', c)));
    if (t === 'door') { DOORS.forEach(d => it(this.look('ds', d), S.ds === d, 'd', () => this.set('ds', d, 'door'), 'door')); hr(); COLS.forEach(c => col(c, S.door === c, 'c', () => this.set('door', c))); }
    if (t === 'window') WINS.forEach(d => it(this.look('win', d), S.win === d, 'd', () => this.set('win', d, { arch: 'window', round: 'circle' }[d] || d), d));
    if (t === 'fun') EXTRA.forEach(e => { const b = it(thumb('hx-' + e, () => extraIcon(e), { ry: -.2, rx: .1 }), S.x.includes(e), null, () => { const on = !this.spec.x.includes(e); b.classList.toggle('on', on); this.set('x', on ? [...this.spec.x, e] : this.spec.x.filter(q => q !== e), on ? NAME[e] : null); }, NAME[e]); });
    if (t === 'pet') PETS.forEach(p => it(thumb('pt-' + p, () => ITEMS[p].b(), { ry: -.5, rx: .2 }), S.k === p, 'p', () => { this.spec.c = null; this.set('k', p, ITEMS[p].w); }, ITEMS[p].w));
    if (t === 'color') PETC.forEach(c => col(c, (S.c || null) === c, 'c', () => this.set('c', c)));
    if (t === 'hat') PETHAT.forEach(h => it(h === 'none' ? null : thumb('hat' + h, () => single(hatKit, h), { zoom: 1.12 }), S.h === h, 'h', () => this.set('h', h, NAME[h]), NAME[h]));
  }
  look(k, v) { return thumb('hl-' + k + v, this.mini({ [k]: v, door: '#8fcbff' }), { ry: 0, rx: .04, zoom: k === 'win' ? 4.6 : 3.1, look: k === 'win' ? [1.72, 1.6, 1.9] : [0, 1.25, 1.9] }); }
  down(x, y) { this.drag = { x, y, r: this.st.rot, t: performance.now() }; }
  move(x) { if (this.drag) this.st.rot = this.drag.r + (x - this.drag.x) * .012; }
  up() { const d = this.drag; this.drag = null; if (d && performance.now() - d.t < 250 && Math.abs(this.st.rot - d.r) < .1) { bounce(this.obj, .12, 1); if (this.kind === 'pet') { this.joy = 1; play(this.spec.k in { panda: 1, drag: 1 } ? 'bun' : this.spec.k); } else play('boing'); const [x, y] = this.mid(); sparkle(x, y, 10, ['heart'], 220); } }
  update() { }
  async finish(ok) {
    if (this.busy) return; this.busy = 1; if (ok) { this.st.rot = -.2; this.joy = 1.4; play('yay'); confetti(); word('yay!'); await tween(1.5, () => { }); } const kind = this.kind, spec = this.spec; await this.onClose?.({ kind, spec: ok ? spec : null, steps: this.steps });
  }
  close() { if (this.obj) { this.st.spin.remove(this.obj); drop(this.obj); this.obj = null; } this.st.p = null; this.kind = null; $('#sBack').hidden = false; icon($('#sDone i'), 'check'); }
}
