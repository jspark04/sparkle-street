// A hidden menu for the grown-up: tap the little "ver" chip seven times quickly. It only changes the saved game that is open now.
import { state, save } from './store.js';
import { giveHearts } from './ui.js';
import { fillBook, stick, mstick } from './book.js';
import { BUGK } from './play3.js';

let A = null, taps = [];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; };
export function initAdmin(G) {
  const note = m => { const n = A?.querySelector('.ad-note'); if (n) n.textContent = m; };
  const reload = () => { save(); setTimeout(() => location.reload(), 350); };
  const groups = [
    ['Hearts', [['+100', () => { giveHearts(100); note('100 hearts added'); }], ['+1,000', () => { giveHearts(1000); note('1,000 hearts added'); }], ['Set to 99,999', () => { giveHearts(Math.max(0, 99999 - state.hearts)); note('Hearts set to 99,999'); }]]],
    ['Time', [['Next season', () => { document.querySelector('#bSeason')?.click(); note('Season changed'); }], ['Day / night', () => { document.querySelector('#bNight')?.click(); note('Switched day / night'); }]]],
    ['Make it happen now', [['Balloon present', () => { const t = G.town(); if (t.gift) t.popGift(); t.addGift(); const o = t.people.me.o.position; t.gift.o.position.set(o.x - 4, 3, o.z - 1); close(); }], ['A friend\'s wish', () => { G.town().makeAsk(); close(); }], ['Treasure hunt (last clue)', () => { close(); G.hunt(); }], ['Rain', () => { close(); G.rain?.(); }]]],
    ['Sticker books', [['Town book: finish it now', () => { const k = fillBook('town'); close(); k ? stick(k) : 0; }], ['New things book: finish it now', () => { const k = fillBook('more'); close(); k ? mstick(k) : 0; }], ['Far-away lands: all but one sticker each', () => { fillBook('lands'); reload(); }]]],
    ['Unlock (reloads the game)', [['Magic wand', () => { state.wand = 1; reload(); }], ['All bugs in the bug book', () => { state.bugs ||= {}; for (const k of BUGK) state.bugs[k] ||= 1; reload(); }], ['New day (presents and daily hearts again)', () => { state.gift = null; state.spay = null; state.huntT = 0; reload(); }]]],
    ['Save file', [['Copy save', async () => { try { await navigator.clipboard.writeText(JSON.stringify(state)); note('Save copied. You can paste it into a message.'); } catch { note('Copy is not allowed here.'); } }], ['Paste save', async () => { try { const s = JSON.parse(await navigator.clipboard.readText()); if (!s || typeof s !== 'object' || !('hearts' in s)) return note('That is not a save.'); if (!confirm('Replace this saved game with the pasted one?')) return; for (const k of Object.keys(state)) delete state[k]; Object.assign(state, s); reload(); } catch { note('Paste is not allowed here, or that is not a save.'); } }]]],
  ];
  const close = () => { A?.remove(); A = null; };
  const open = () => { if (A) return; A = el('div', 'admin'); const box = el('div', 'ad-box'); box.append(el('h2', '', 'Grown-up test menu'), el('p', 'ad-sub', 'Changes only the saved game that is open now. Tap outside to close.'));
    for (const [name, list] of groups) { box.append(el('h3', '', name)); const row = el('div', 'ad-row'); for (const [w, fn] of list) { const b = el('button', '', w); b.dataset.native = '1'; b.onclick = e => { e.stopPropagation(); try { fn(); } catch (err) { note('That did not work here: ' + err.message); } }; row.append(b); } box.append(row); }
    box.append(el('p', 'ad-note', '')); A.append(box); const at = Date.now(); A.onclick = e => { if (e.target === A && Date.now() - at > 900) close(); }; document.body.append(A); };
  document.addEventListener('pointerdown', e => { if (A || !e.target.closest?.('.ver')) return; const now = Date.now(); taps = taps.filter(t => now - t < 3000); taps.push(now); if (taps.length >= 7) { taps = []; open(); } }, true);
}
