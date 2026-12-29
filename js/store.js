// Saves on the device: settings and town in localStorage, drawings in IndexedDB.
import { newLook, SKIN, HAIRC, COLORS } from './character.js';
const KEY = 'sparkle-street-1';
const C = COLORS, H = HAIRC, S = SKIN;
const fresh = () => ({
  v: 1, hearts: 20, season: 0, night: false, sound: true, uid: 100, seen: {}, done: 0,
  folk: {
    me: { n: 'me', look: newLook({ hair: { s: 'pig', c: H[0], tip: null }, outfit: { s: 'dress', c: C[7], p: 'star', c2: C[0] }, hat: 'bow', shoe: { s: 'shoe', c: C[0] } }) },
    mia: { n: 'Mia', look: newLook({ skin: S[3], eye: '#7a4b35', hair: { s: 'curl', c: H[1], tip: null }, outfit: { s: 'skirt', c: C[3], p: 'plain', c2: C[0] }, shoe: { s: 'shoe', c: C[6] } }) },
    leo: { n: 'Leo', look: newLook({ skin: S[1], eye: '#5fa878', hair: { s: 'short', c: H[4], tip: null }, outfit: { s: 'pants', c: C[6], p: 'line', c2: C[11] }, shoe: { s: 'boot', c: C[1] } }) },
    zoe: { n: 'Zoe', look: newLook({ skin: S[0], eye: '#5a8fc0', hair: { s: 'long', c: H[3], tip: null }, outfit: { s: 'dress', c: C[4], p: 'plain', c2: C[6] }, shoe: { s: 'shoe', c: C[9] } }) },
    max: { n: 'Max', look: newLook({ skin: S[5], eye: '#6b4a3e', hair: { s: 'short', c: H[1], tip: null }, outfit: { s: 'pants', c: C[2], p: 'plain', c2: C[6] }, shoe: { s: 'shoe', c: C[9] } }) },
    ava: { n: 'Ava', look: newLook({ skin: S[2], eye: '#8a5a44', hair: { s: 'braid', c: H[2], tip: null }, outfit: { s: 'coat', c: C[5], p: 'plain', c2: C[6] }, shoe: { s: 'boot', c: C[8] } }) },
    kai: { n: 'Kai', look: newLook({ skin: S[2], eye: '#46303c', hair: { s: 'bob', c: H[1], tip: null }, outfit: { s: 'pants', c: C[4], p: 'check', c2: C[10] }, shoe: { s: 'shoe', c: C[3] } }) },
    bea: { n: 'Bea', look: newLook({ skin: S[4], eye: '#8a5a44', hair: { s: 'bun', c: H[0], tip: null }, outfit: { s: 'tutu', c: C[0], p: 'plain', c2: C[6] }, shoe: { s: 'shoe', c: C[0] } }) },
  },
  items: [['house', -16, 7], ['blue', 16, 6], ['tree', -20, 4], ['tree', -13, 12], ['bush', -8, 5], ['rose', -7, 9], ['rose', 7, 9], ['rose', 7, 5], ['lamp', -5, 3.9], ['lamp', 5, 3.9], ['bench', -8, 12], ['tree', 9, 12], ['sun', 17, 12], ['palm', 20, 9], ['palm', 13, 14], ['dog', -9, 7], ['cat', 8, 7], ['mush', -18, 11], ['bush', 20, 3]].map(([t, x, z], i) => ({ id: i + 1, t, x, z })),
  art: [], signs: {}, cloth: [], pals: [], asks: [],
});
export let state = fresh();
export const img = new Map();   // id -> HTMLImageElement
let db;
const open = () => new Promise(r => { try { const q = indexedDB.open('sparkle-street', 1); q.onupgradeneeded = () => q.result.createObjectStore('img'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const toImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export async function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) { const f = fresh(); state = { ...f, ...s, folk: { ...f.folk, ...s.folk } }; } } catch { /* first visit */ }
  db = await open(); navigator.storage?.persist?.().catch(() => {});
  if (db) await new Promise(res => { const q = db.transaction('img').objectStore('img').openCursor(), jobs = []; q.onsuccess = () => { const c = q.result; if (c) { const id = c.key; jobs.push(toImg(c.value).then(i => i && img.set(id, i))); c.continue(); } else Promise.all(jobs).then(res); }; q.onerror = res; });
  const ok = a => a.filter(id => img.has(id)); state.art = ok(state.art); state.cloth = ok(state.cloth); state.pals = ok(state.pals); for (const k in state.signs) if (!img.has(state.signs[k])) delete state.signs[k];
}
let timer; const flush = () => { clearTimeout(timer); timer = 0; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ } };
export const save = () => { if (!timer) timer = setTimeout(flush, 400); };
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush());
export async function putImage(id, canvas, type = 'image/png') { const src = canvas.toDataURL(type, .9), i = await toImg(src); img.set(id, i); if (db) db.transaction('img', 'readwrite').objectStore('img').put(src, id); return i; }
export function dropImage(id) { img.delete(id); if (db) db.transaction('img', 'readwrite').objectStore('img').delete(id); }
export const uid = p => p + (++state.uid);
export function makeup(id) { const f = state.folk[id]; if (!f.mk) return null; return { under: img.get('f-' + id + '-u'), lips: img.get('f-' + id + '-l'), lipC: f.mk.lipC }; }
export const clothImg = look => look.outfit.p.startsWith('my') ? img.get(look.outfit.p.slice(3)) : null;
