// "Show me!" Every sticker she does not have yet, and every wish, can show her the way: where it is in town, or which button it lives behind.
import { state } from './store.js';
import { BRIDGE } from './town.js';
import { BUGS } from './play3.js';
import { PILES, SNOWM } from './play6.js';

const near = (o, list) => { let b = null, bd = 1e9; for (const e of list) { const p = e.o?.position; if (!p || e.o.visible === false) continue; const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd) { bd = d; b = e; } } return b; };
const act = e => { try { return e.use?.act?.(e)?.[1]; } catch { return null; } };
// how to look: a: the word on its button, i: a toy by its name, s: a house in the street, e: any other kind of thing, p: a place, b: a button on the screen
const TOWN = {
  swing: 'a:swing', slide: 'a:slide', seesaw: 'a:seesaw', tramp: 'a:jump', sand: 'a:dig', mould: 'a:dig', tune: 'a:song', pool: 'i:pool|b:#bBuild', bench: 'i:bench', picnic: 'i:picnic', fly: 'i:fly|b:#bBuild', tent: 'i:tent|b:#bBuild', dance: 'a:dance', keys: 'p:8,41.6', boat: 'e:boat',
  castle: 'a:build@-9,53', chair: 'a:sit@10,53', ice: 'a:ice', duck: 'a:feed@20,45', cow: 'a:feed@-45,-6', shell: 'a:shell', starfish: 'a:star', carrot: 'c:carrot', berry: 'c:berry', sunflower: 'c:sunflower', pumpkin: 'c:pumpkin', tulip: 'c:tulip',
  art: 's:art', color: 's:art', cloth: 's:art', print: 's:art', pal: 's:art', craft: 's:art', sign: 's:art', photo: 'b:#bCam', shop: 'a:shop', shelf: 'a:shop', myshop: 'a:shop', show: 'a:show', woods: 'p:' + BRIDGE[0] + ',' + BRIDGE[1], log: 'a:rest', treat: 's:cafe', hair: 's:salon', dress: 's:boutique', pet: 's:pets',
  scooter: 'b:#bRide', bike: 'b:#bRide', pony: 'b:#bRide', house: 's:home', room: 's:home', furn: 's:home', lot: 'e:lot', help1: 'w:', help5: 'w:', help15: 'w:', bring: 'w:bring', gift: 'e:gift', night: 'b:#bNight', snow: 'b:#bSeason', map: 'b:#bMap' };
const MORE = {
  mail: 'b:#bMail|a:mail', bubble: 'e:fountain', kite: 'a:kite', goal: 'a:kick', fish: 'a:fish', care: 'e:mypet|s:pets', trick: 'e:mypet|s:pets', carousel: 'i:carousel|b:#bBuild', send: 'a:mail', tree: 'a:add|a:build@-33,15', hunt: 'b:#bHunt|a:hunt', tea: 's:home', sleep: 's:home', guest: 's:home', party: 'b:#bMail|a:mail', baby: 'a:hug|b:#bMail|a:mail', sea: 'a:plane', moon: 'a:plane', spell: 'a:plane',
  sums: 'a:school', words: 'a:school', seek: 'a:seek', net: 'g:', rainbow: 'a:gold', story: 'a:story', jig: 'a:play@-9,48', pairs: 'a:play@-9,48', vet: 'a:vet', job: 'a:jobs', gift: 'a:open', bake: 'a:bake', myparty: 'a:party', album: 'a:album', stars: 'a:stars', nails: 'a:nails', leaf: 'l:', snowman: 'n:' };

export function where(T, page, k) { // { x, z, sx, sz, y, e } for a place, { btn } for a button, null when there is nothing to show just now
  const me = T.people.me?.o.position; if (!me) return null; const at = (e, up) => { const p = e.o.position; let s; try { s = e.use?.at?.(e); } catch { /* it has no place to stand just now */ } return { e, x: p.x, z: p.z, sx: s?.[0] ?? p.x, sz: s?.[1] ?? p.z + 1.6, y: Math.min(3.4, e.top && e.box ? e.box[1] : e.box?.[1] ?? up ?? 2), o: e.t === 'mypet' || e.t === 'folk' || e.t === 'gift' ? e.o : null }; };
  const one = s => { const [t, v] = [s[0], s.slice(2)], [w, c] = v.split('@'), from = c ? { x: +c.split(',')[0], z: +c.split(',')[1] } : me; let e = null;
    if (t === 'b') { const b = document.querySelector(v); return b && !b.hidden ? { btn: v } : null; }
    if (t === 'p') { const [x, z] = v.split(',').map(Number); return { x, z, sx: x, sz: z, y: 1 }; }
    if (t === 'c') { const b = T.cropAt?.(v, me); return b ? at({ o: { position: { x: b.x, z: b.z } }, use: b.use, box: [1, .8, 1] }) : null; }
    if (t === 'w') { e = near(me, Object.values(T.people).filter(q => q.ask && (!w || q.ask.shop === w))); return e && { ...at({ o: e.o, box: [1, 2.6, 1] }), e: null, o: e.o, by: 3.6 }; }
    if (t === 'g') { const b = near(me, (T.bugList || []).filter(b => !b.got && (!w || b.k === w))); if (b) return { ...at({ o: b.o, box: [1, .6, 1] }), o: b.o, sz: b.o.position.z + .9 }; const Z = w ? BUGS[w]?.zone?.[0] : [0, 44]; return Z && !(BUGS[w]?.night && !state.night) ? { x: Z[0], z: Z[1], sx: Z[0], sz: Z[1], y: .6 } : BUGS[w]?.night && !state.night ? { btn: '#bNight' } : { x: 0, z: 44, sx: 0, sz: 44, y: .6 }; }
    if (t === 'l') { if (state.season !== 2) return { btn: '#bSeason' }; const p = PILES.reduce((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) < Math.hypot(b[0] - me.x, b[1] - me.z) ? a : b); return { x: p[0], z: p[1], sx: p[0], sz: p[1], y: .9 }; }
    if (t === 'n') return state.season !== 3 ? { btn: '#bSeason' } : { x: SNOWM[0], z: SNOWM[1], sx: SNOWM[0] - 1.45, sz: SNOWM[1] + 1.1, y: 2.4 };
    const L = T.ents.filter(e => t === 'a' ? (e.use?.reach ?? 1) > 0 && (act(e) === w || w === 'ice' && /^ice/.test(act(e) || '')) : t === 'i' ? e.it?.t === w : t === 's' ? e.t === 'shop' && e.id === w : e.t === w); e = near(from, L); if (!e) return null;
    const r = at(e); if (t === 's') { const b = T.route(me, [r.x, r.z + 4.2], true)?.at(-1); r.sx = b?.[0] ?? r.x; r.sz = b?.[1] ?? r.z + 4.2; r.y = 3.4; r.by = 3.8; } if (t === 'e' && w === 'lot') { r.sz = r.z + 2.6; r.by = 5; } return r; };
  const spec = page === 'town' ? TOWN[k] : page === 'more' ? MORE[k] : page === 'bugs' ? 'g:' + k : page === 'land' ? 'a:plane' : null; if (!spec) return null; for (const s of spec.split('|')) { const r = one(s); if (r) return r; } return null;
}
