// Saves on the device: settings and town in localStorage, drawings in IndexedDB.
import { clamp } from './core.js';
import { newLook, SKIN, HAIRC, COLORS } from './character.js';
const BASE = 'sparkle-street-1', LAST = 'sparkle-street-last'; export const SLOTS = 4; export let slot = 0;
const key = i => i ? BASE + '-' + i : BASE, pre = () => slot ? slot + '|' : '', read = k => { try { return localStorage.getItem(k); } catch { return null; } };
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
  art: [], signs: {}, cloth: [], pals: [], asks: [], land: {}, house: null, pet: null, made: 0,
});
export let state = fresh();
export const img = new Map();   // id -> HTMLImageElement
let db;
const open = () => new Promise(r => { try { const q = indexedDB.open('sparkle-street', 1); q.onupgradeneeded = () => q.result.createObjectStore('img'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const toImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export async function load(i = +read(LAST) || 0) { // each player has their own town
  if (timer) flush(); slot = clamp(i, 0, SLOTS - 1); state = fresh(); img.clear(); try { localStorage.setItem(LAST, slot); const s = JSON.parse(read(key(slot))); if (s?.v === 1) { const f = fresh(); state = { ...f, ...s, folk: { ...f.folk, ...s.folk } }; } } catch { /* first visit */ }
  db ||= await open(); navigator.storage?.persist?.().catch(() => {});
  if (db) await new Promise(res => { const q = db.transaction('img').objectStore('img').openCursor(), jobs = []; q.onsuccess = () => { const c = q.result; if (c) { const id = mineOf(c.key); if (id) jobs.push(toImg(c.value).then(i => i && img.set(id, i))); c.continue(); } else Promise.all(jobs).then(res); }; q.onerror = res; });
  const ok = a => a.filter(id => img.has(id)); state.art = ok(state.art); state.cloth = ok(state.cloth); state.pals = ok(state.pals); for (const k in state.signs) if (!img.has(state.signs[k])) delete state.signs[k];
}
const mineOf = (k, i = slot) => { const p = k.includes('|') ? k.split('|') : ['0', k]; return +p[0] === i ? p[1] : null; };
export function slots() { return [...Array(SLOTS)].map((_, i) => { if (i === slot) return { i, cur: 1, used: !!read(key(i)), look: state.folk.me.look, face: read(key(i) + '-face'), hearts: state.hearts }; try { const s = JSON.parse(read(key(i))); return s?.v === 1 ? { i, used: 1, look: s.folk?.me?.look, face: read(key(i) + '-face'), hearts: s.hearts } : { i }; } catch { return { i }; } }); }
export const saveFace = src => { try { localStorage.setItem(key(slot) + '-face', src); } catch { /* storage full */ } };
export async function erase(i) { if (i === slot) { clearTimeout(timer); timer = 0; state = fresh(); img.clear(); } for (const k of [key(i), key(i) + '-face']) try { localStorage.removeItem(k); } catch { /* nothing stored */ } if (db) await new Promise(res => { const t = db.transaction('img', 'readwrite'), q = t.objectStore('img').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { if (mineOf(c.key, i)) c.delete(); c.continue(); } }; t.oncomplete = t.onerror = res; }); }
let timer = 0; export const flush = () => { clearTimeout(timer); timer = 0; try { localStorage.setItem(key(slot), JSON.stringify(state)); } catch { /* storage unavailable */ } };
export const save = () => { if (!timer) timer = setTimeout(flush, 400); };
addEventListener('pagehide', () => timer && flush()); document.addEventListener('visibilitychange', () => document.hidden && timer && flush());
export async function putImage(id, canvas, type = 'image/png') { const at = pre() + id, src = canvas.toDataURL(type, .9), i = await toImg(src); if (!i) return null; img.set(id, i); if (db) db.transaction('img', 'readwrite').objectStore('img').put(src, at); return i; }
export function dropImage(id) { img.delete(id); if (db) db.transaction('img', 'readwrite').objectStore('img').delete(pre() + id); }
export const uid = p => p + (++state.uid);
export function makeup(id) { const f = state.folk[id]; if (!f.mk) return null; return { under: img.get('f-' + id + '-u'), lips: img.get('f-' + id + '-l'), lipC: f.mk.lipC }; }
export const clothImg = look => look.outfit.p.startsWith('my') ? img.get(look.outfit.p.slice(3)) : null;
