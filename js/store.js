// Saves on the device: settings and town in localStorage, drawings in IndexedDB.
import { clamp } from './core.js';
import { newLook, fixLook, cloths, forget, SKIN, HAIRC, COLORS } from './character.js';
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
    ivy: { n: 'Ivy', look: newLook({ skin: S[0], eye: '#5fa878', hair: { s: 'braid', c: H[2], tip: null }, outfit: { s: 'dress', c: C[2], p: 'plain', c2: C[8] }, shoe: { s: 'boot', c: C[2] } }) },
    sam: { n: 'Sam', look: newLook({ skin: S[4], eye: '#46303c', hair: { s: 'short', c: H[1], tip: null }, outfit: { s: 'pants', c: C[1], p: 'star', c2: C[9] }, shoe: { s: 'shoe', c: C[5] } }) },
    noa: { n: 'Noa', look: newLook({ skin: S[2], eye: '#6c7fd8', hair: { s: 'long', c: H[5], tip: null }, outfit: { s: 'tutu', c: C[5], p: 'plain', c2: C[2] }, shoe: { s: 'shoe', c: C[8] } }) },
    eli: { n: 'Eli', look: newLook({ skin: S[1], eye: '#7a4b35', hair: { s: 'curl', c: H[3], tip: null }, outfit: { s: 'pants', c: C[8], p: 'line', c2: C[3] }, shoe: { s: 'boot', c: C[10] } }) },
    bea: { n: 'Bea', look: newLook({ skin: S[4], eye: '#8a5a44', hair: { s: 'bun', c: H[0], tip: null }, outfit: { s: 'tutu', c: C[0], p: 'plain', c2: C[6] }, shoe: { s: 'shoe', c: C[0] } }) },
  },
  items: [['house', -16, 7], ['blue', 16, 6], ['tree', -20, 4], ['tree', -13, 12], ['bush', -8, 5], ['rose', -7, 9], ['rose', 7, 9], ['rose', 7, 5], ['lamp', -5, 3.9], ['lamp', 5, 3.9], ['bench', -8, 12], ['tree', 9, 12], ['sun', 17, 12], ['palm', 20, 9], ['palm', 13, 14], ['dog', -9, 7], ['cat', 8, 7], ['mush', -18, 11], ['bush', 20, 3]].map(([t, x, z], i) => ({ id: i + 1, t, x, z })),
  art: [], signs: {}, cloth: [], prints: [], room: null, pals: [], asks: [], land: {}, house: null, pet: null, made: 0, rooms: null, den: null, treeUp: null, treats: 0, garden: null, shells: 0, bag: {}, ride: null, stickers: null, crafts: [], beads: 0, clock: null, days: 0,
});
export let state = fresh();
export const img = new Map();   // id -> HTMLImageElement
cloths.get = id => img.get(id);
let db, lost = null; export let whole = true; const LISTS = ['art', 'cloth', 'pals', 'prints'];
const open = () => new Promise(r => { const t = setTimeout(() => r(null), 4000); try { const q = indexedDB.open('sparkle-street', 1); q.onupgradeneeded = () => q.result.createObjectStore('img'); q.onsuccess = () => { clearTimeout(t); const d = q.result; d.onclose = () => { if (db === d) db = null; }; r(d); }; q.onerror = q.onblocked = () => { clearTimeout(t); r(null); }; } catch { clearTimeout(t); r(null); } });
const tx = async mode => { for (let i = 0; i < 2; i++) { db ||= await open(); if (!db) return null; try { return db.transaction('img', mode); } catch { db = null; } } return null; }; // the tablet may have closed the store while the game slept
const toImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
export async function load(i = +read(LAST) || 0) { // each player has their own town
  if (timer) flush(); slot = clamp(i, 0, SLOTS - 1); state = fresh(); img.clear(); try { localStorage.setItem(LAST, slot); } catch { /* storage full */ } try { const s = JSON.parse(read(key(slot))); if (s?.v === 1) { const f = fresh(); state = { ...f, ...s, folk: { ...f.folk, ...s.folk } }; if (!s.bag && s.shells) state.bag = { shell: Math.min(12, Math.ceil(s.shells * 2 / 3)), starfish: Math.min(6, Math.floor(s.shells / 3)) }; } } catch { /* first visit */ }
  navigator.storage?.persist?.().catch(() => {}); forget(); const t = await tx('readonly'), me = slot;
  whole = !!t && await new Promise(res => { const q = t.objectStore('img').openCursor(), jobs = []; q.onsuccess = () => { const c = q.result; if (c) { const id = mineOf(c.key, me); if (id) jobs.push(toImg(c.value).then(i => i && slot === me && img.set(id, i))); c.continue(); } else Promise.all(jobs).then(() => res(true)); }; q.onerror = t.onabort = () => res(false); setTimeout(() => res(false), 15000); });
  lost = null; if (!whole) { lost = { signs: { ...state.signs } }; for (const k of LISTS) lost[k] = (state[k] || []).filter(id => !img.has(id)); } // pictures that could not be read this time stay in the save
  for (const k of LISTS) state[k] = (state[k] || []).filter(id => img.has(id)); for (const f of Object.values(state.folk)) fixLook(f.look); for (const k in state.signs) if (!img.has(state.signs[k])) delete state.signs[k];
}
const mineOf = (k, i = slot) => { const p = k.includes('|') ? k.split('|') : ['0', k]; return +p[0] === i ? p[1] : null; };
export function slots() { return [...Array(SLOTS)].map((_, i) => { if (i === slot) return { i, cur: 1, used: !!read(key(i)), look: state.folk.me.look, face: read(key(i) + '-face'), hearts: state.hearts }; try { const s = JSON.parse(read(key(i))); return s?.v === 1 ? { i, used: 1, look: s.folk?.me?.look && fixLook(s.folk.me.look), face: read(key(i) + '-face'), hearts: s.hearts } : { i }; } catch { return { i }; } }); }
export const saveFace = src => { try { localStorage.setItem(key(slot) + '-face', src); } catch { /* storage full */ } };
export async function erase(i) { if (i === slot) { clearTimeout(timer); timer = 0; state = fresh(); img.clear(); lost = null; } for (const k of [key(i), key(i) + '-face']) try { localStorage.removeItem(k); } catch { /* nothing stored */ } const t = await tx('readwrite'); if (t) await new Promise(res => { const q = t.objectStore('img').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { if (mineOf(c.key, i)) c.delete(); c.continue(); } }; t.oncomplete = t.onerror = t.onabort = res; }); }
let timer = 0; export const flush = () => { clearTimeout(timer); timer = 0; try { localStorage.setItem(key(slot), JSON.stringify(lost ? { ...state, ...Object.fromEntries(LISTS.map(k => [k, [...state[k], ...lost[k]]])), signs: { ...lost.signs, ...state.signs } } : state)); } catch { /* storage unavailable */ } };
export const save = () => { if (!timer) timer = setTimeout(flush, 400); };
addEventListener('pagehide', () => timer && flush()); document.addEventListener('visibilitychange', () => document.hidden && timer && flush());
export async function putImage(id, canvas, type = 'image/png') { const at = pre() + id, src = canvas.toDataURL(type, .9), i = await toImg(src); if (!i) return null; img.set(id, i); const t = await tx('readwrite'); try { t?.objectStore('img').put(src, at); } catch { /* kept for this visit only */ } return i; }
export function stash(id, canvas) { const at = pre() + id; let src; try { src = canvas.toDataURL('image/png'); } catch { return; } tx('readwrite').then(t => { try { t?.objectStore('img').put(src, at); } catch { /* not this time */ } }); } // straight into the store, for the moment the game is put away
export function dropImage(id) { img.delete(id); const at = pre() + id; tx('readwrite').then(t => { try { t?.objectStore('img').delete(at); } catch { /* gone already */ } }); }
export const uid = p => p + (++state.uid);
export function makeup(id) { const f = state.folk[id]; if (!f.mk) return null; return { under: img.get('f-' + id + '-u'), lips: img.get('f-' + id + '-l'), lipC: f.mk.lipC }; }
export const clothImg = look => look.outfit.p.startsWith('my') ? img.get(look.outfit.p.slice(3)) : null;
