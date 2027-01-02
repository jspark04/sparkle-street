// Buttons, words, celebrations and 3D thumbnails.
import { THREE, $, SYM, sym, tween, ease, rnd, pick, TAU, clamp, canvas, lerp } from './core.js';
import { ITEMS, ICON } from './models.js';
import { play, say } from './audio.js';
import { state, save } from './store.js';

const p = (d, f = 'none', w = 3.2) => `<path d="${d}" fill="${f}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SVG = {
  talk: '<path d="M12 3.500c5 0 9 3.300 9 7.500s-4 7.500-9 7.500c-.900 0-1.800-.100-2.600-.300L5 20.500l1.100-3.900C4.200 15.200 3 13.200 3 11c0-4.200 4-7.500 9-7.500z" fill="#ffd0e4" stroke="#ff7fae" stroke-width="1.300" stroke-linejoin="round"/><path d="M12 9.300c1.100-1.400 3.200-.400 2.500 1.200-.400 1.100-2.500 2.600-2.500 2.600s-2.100-1.500-2.500-2.600c-.700-1.600 1.400-2.600 2.500-1.200z" fill="#ff6fa3"/>',
  boom: '<g stroke-width="2.200" stroke-linecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="#ff5fa2"/><path d="M5.600 5.600l2.800 2.800M15.600 15.600l2.800 2.800M18.400 5.600l-2.800 2.800M8.400 15.600l-2.800 2.800" stroke="#49b8ff"/></g><circle cx="12" cy="12" r="2.400" fill="#ffd83d"/>',
  rainbow: '<g fill="none" stroke-width="2.600" stroke-linecap="round"><path d="M3 18a9 9 0 0 1 18 0" stroke="#ff5fa2"/><path d="M6 18a6 6 0 0 1 12 0" stroke="#ffd83d"/><path d="M9 18a3 3 0 0 1 6 0" stroke="#49b8ff"/></g>',
  dance: '<path d="M9 17.500V6l9-2v11.500" fill="none" stroke="#a77bff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.600" cy="17.800" rx="3" ry="2.400" fill="#a77bff"/><ellipse cx="15.600" cy="15.800" rx="3" ry="2.400" fill="#a77bff"/>',
  big: '<path d="M12 21V5M5 11.500 12 4l7 7.500" fill="none" stroke="#ff7fae" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',
  flake: '<g fill="none" stroke="#6fb3f5" stroke-width="2.200" stroke-linecap="round"><path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/><path d="M9.800 4.800 12 7l2.200-2.200M9.800 19.200 12 17l2.200 2.200"/></g>',
  ball: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="#ff7fae" stroke-width="2"/><path d="M12 3c-4 3-4 15 0 18M12 3c4 3 4 15 0 18" fill="none" stroke="#6fb3f5" stroke-width="2"/><circle cx="12" cy="3.600" r="1.300" fill="#ffd83d"/>',
  lolly: '<path d="M12 14v8" stroke="#c9a9cf" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="9" r="7" fill="#ff7fae"/><path d="M12 9a2 2 0 1 1 2 2 4 4 0 1 1-4-4" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
  bub: '<path d="M3 13c4-6 10-6 14 0-4 6-10 6-14 0zM17 13l4.500-4v8z" fill="#ff9d3d"/><circle cx="7.500" cy="12" r="1.100" fill="#fff"/><circle cx="17" cy="5" r="2" fill="none" stroke="#6fb3f5" stroke-width="1.600"/><circle cx="12" cy="3.500" r="1.200" fill="none" stroke="#6fb3f5" stroke-width="1.400"/>',
  bloom: '<g fill="#ff8fbd"><circle cx="12" cy="6.200" r="3.600"/><circle cx="17.500" cy="10.200" r="3.600"/><circle cx="15.400" cy="16.600" r="3.600"/><circle cx="8.600" cy="16.600" r="3.600"/><circle cx="6.500" cy="10.200" r="3.600"/></g><circle cx="12" cy="12" r="3.200" fill="#ffd83d"/>',
  star: '<path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" fill="#ffc93f" stroke="#ffb020" stroke-width=".8" stroke-linejoin="round"/>',
  bag: '<path d="M7.500 9V7.500a4.500 4.500 0 0 1 9 0V9" fill="none" stroke="#d99a6c" stroke-width="2.200" stroke-linecap="round"/><path d="M4.500 9h15l-1.200 10.200a2 2 0 0 1-2 1.800H7.700a2 2 0 0 1-2-1.800z" fill="#ff9cc4"/><path d="M12 12.600c1.200-1.500 3.400-.400 2.700 1.300-.500 1.200-2.700 2.800-2.700 2.800s-2.200-1.600-2.700-2.800c-.700-1.700 1.500-2.800 2.700-1.300z" fill="#fff"/>',
  map: '<path d="M12 22s7-7.600 7-13A7 7 0 0 0 5 9c0 5.400 7 13 7 13z" fill="#ff8fbd"/><circle cx="12" cy="9" r="2.800" fill="#fff"/>', up: '<path d="M12 20V6M5.500 11.500 12 5l6.500 6.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', sync: '<path d="M19.500 8.500A8 8 0 0 0 5 9M4.500 15.500A8 8 0 0 0 19 15" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M20.500 3.500v5.500H15M3.500 20.500V15H9" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
  heart: '<path d="M12 21C-3 11 4 2 9.200 4.200 11 5 12 7 12 7s1-2 2.800-2.800C20 2 27 11 12 21z" fill="currentColor"/>',
  spark: p('M12 3.200l2.100 6.100 6.200 2.200-6.200 2.200L12 20l-2.100-6.300-6.200-2.200 6.200-2.200z', 'currentColor', 1.400),
  back: p('M14.500 4.500 7 12l7.500 7.500'), check: p('M4.500 12.800 10 18 19.800 6.600', 'none', 4), undo: p('M8.500 4.500 4 9l4.500 4.500M4.500 9H14a5.500 5.500 0 0 1 0 11h-3'), redo: p('M15.500 4.500 20 9l-4.500 4.500M19.500 9H10a5.500 5.500 0 0 0 0 11h3'),
  trash: p('M4 7h16M9.500 6.500V4h5v2.500M6 7.500 7 20h10l1-12.500M10.200 11v5.500M13.800 11v5.500', 'none', 2.6), full: p('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'),
  sound: p('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'currentColor', 2) + p('M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11', 'none', 2.6), mute: p('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'currentColor', 2) + p('M16 9.500l5 5M21 9.500l-5 5', 'none', 2.6),
  moon: '<path d="M20 14.500A8.700 8.700 0 1 1 10.200 3.200 7 7 0 0 0 20 14.500z" fill="#8f7cff"/>', sun: '<circle cx="12" cy="12" r="5" fill="#ffc93f"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#ffc93f" stroke-width="2.800" stroke-linecap="round"/>',
  s0: [0, 72, 144, 216, 288].map(a => `<ellipse cx="12" cy="6.500" rx="3.600" ry="4.600" fill="#ff9cc2" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="2.800" fill="#ffd95e"/>',
  s1: '<path d="M12 21V11" stroke="#a86f49" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="8.500" r="6.500" fill="#7fd68a"/><circle cx="7.500" cy="11.500" r="4" fill="#8fe09a"/><circle cx="16.500" cy="11.500" r="4" fill="#6fcb7c"/>',
  s2: '<path d="M12 2l2.500 4 3.500-1-.5 4 4 1-3 3.500 1 3.500-5-.5L12 22l-2.500-5.500-5 .5 1-3.500L2.500 10l4-1L6 5l3.500 1z" fill="#ff9d4d"/>', s3: p('M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500', 'none', 2.2).replace(/currentColor/g, '#6db8f5'),
  next: p('M9.500 4.500 17 12l-7.500 7.500', 'none', 4), plus: p('M12 5v14M5 12h14', 'none', 4),
  play: '<path d="M6 3.500v17a1.500 1.500 0 0 0 2.300 1.200l13-8.500a1.500 1.500 0 0 0 0-2.400l-13-8.500A1.500 1.500 0 0 0 6 3.500z" fill="currentColor"/>', none: p('M5 5l14 14M19 5 5 19', 'none', 3.6),
  hand: '<path d="M9 12V4.500a1.900 1.900 0 0 1 3.800 0V10l5 1.200c1.500.4 2.200 1.600 2 3l-.8 4.600a3.500 3.500 0 0 1-3.400 2.900h-3.800c-1.100 0-2-.5-2.700-1.400L5 15.500c-1.300-1.800.8-3.700 2.400-2.400z" fill="#ffe0c8" stroke="#6a4a78" stroke-width="1.500" stroke-linejoin="round"/>',
};
export const svg = n => `<svg viewBox="0 0 24 24">${SVG[n]}</svg>`;
export const icon = (el, n) => { el.dataset.i = n; el.innerHTML = svg(n); };
document.querySelectorAll('i[data-i]').forEach(e => icon(e, e.dataset.i));
$('#hand').innerHTML = svg('hand');

// ---------- thumbnails rendered from the real 3D models ----------
let R, tS, tC; const thumbs = new Map();
export function initThumbs(renderer, env) {
  R = renderer; tS = new THREE.Scene(); tS.environment = env; tS.environmentIntensity = .6; tS.add(new THREE.HemisphereLight('#fff6ff', '#ffd9c0', 1.2)); const d = new THREE.DirectionalLight('#fff0dc', 2.2); d.position.set(-3, 5, 6); tS.add(d); tC = new THREE.PerspectiveCamera(22, 1, .1, 200);
}
// Graphics programs are kept for good once they are made. Throwing one away with its last model, and building it again a minute later, stops the game for a moment.
export const pin = () => { if (R) for (const p of R.info.programs) if (!p.kept) { p.kept = 1; p.usedTimes++; } };
export function thumb(key, make, { ry = -.42, rx = .3, zoom = 1, look, up = 0 } = {}) {
  if (thumbs.has(key)) return thumbs.get(key);
  const o = make(), S = 176, w = new THREE.Group(); w.add(o); w.rotation.y = ry; tS.add(w); w.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(w), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), r = Math.max(z.x, z.y * Math.cos(rx) + z.z * Math.sin(rx)) * .54 / zoom; if (look) c.set(...look); c.y += z.y * up;
  const D = r / Math.tan(11 * Math.PI / 180) + z.z * .35; tC.position.set(c.x, c.y + Math.sin(rx) * D, c.z + Math.cos(rx) * D); tC.lookAt(c); tC.updateMatrixWorld();
  const pr = R.getPixelRatio(), sz = R.getSize(new THREE.Vector2()), v = (S + .25) / pr; R.setViewport(0, 0, v, v); R.setScissor(0, 0, v, v); R.setScissorTest(true); R.setClearColor(0, 0); R.clear(); R.render(tS, tC); pin();
  const q = canvas(S); const g = q.getContext('2d'); g.shadowColor = 'rgba(120,60,130,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.drawImage(R.domElement, 0, R.domElement.height - S, S, S, 0, 0, S, S); R.setScissorTest(false); R.setViewport(0, 0, sz.x, sz.y); tS.remove(w); o.userData.free?.();
  const u = q.toDataURL(); thumbs.set(key, u); return u;
}
export const dropThumb = k => thumbs.delete(k);
export const itemThumb = id => thumb('i-' + id, () => ITEMS[id].b(), ITEMS[id].pet ? { ry: -.5, rx: .2 } : {});
export const iconThumb = id => thumb('u-' + id, () => ICON[id](), { rx: .15, ry: -.3 });

// ---------- building blocks ----------
export function btn(cls, html, fn, label) { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', e => { play('tap'); fn(b, e); }); return b; }
export const im = src => `<img src="${src}" alt="" draggable="false">`;
export function hearts() { for (const s of ['#hearts b', '#hearts2 b', '#hearts3 b', '#hearts4 b']) $(s).textContent = state.hearts; }
let wt; export function word(w, speak = w) { const e = $('#word'), c = ['#ff7fae', '#ff9d4d', '#e0ae1f', '#5cc583', '#4fabf0', '#9a7cf5']; e.innerHTML = ''; [...w].forEach((l, i) => { const s = document.createElement('span'); s.textContent = l; s.style.color = c[i % 6]; e.append(s); }); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); if (speak) say(speak); }
export const pointAt = (x, y) => { const h = $('#hand'); if (x === undefined) { h.hidden = true; return; } h.hidden = false; h.style.left = x + 'px'; h.style.top = y + 'px'; };

// ---------- celebration particles on a light 2D overlay ----------
const fx = $('#fx'), g = fx.getContext('2d'); let ps = [], fw, fh, dirty;
export function sizeFx() { fw = innerWidth; fh = innerHeight; fx.width = fw; fx.height = fh; }
const CC = ['#ff8fbd', '#ffd45e', '#8fcbff', '#9be3a0', '#c5a8ff', '#ffb27a'];
export function sparkle(x, y, n = 10, kinds = ['spark', 'star', 'heart'], pow = 260) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * pow; ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .3, r: rnd(6, 15), c: pick(CC), k: pick(kinds), a: rnd(TAU), w: rnd(-4, 4), t: 0, l: rnd(.5, 1), g: 380 }); } }
export function confetti(n = 130) { for (let i = 0; i < n; i++) ps.push({ x: rnd(fw), y: rnd(-fh * .7, -10), vx: rnd(-50, 50), vy: rnd(150, 330), r: rnd(8, 17), c: pick(CC), k: pick(['heart', 'star', 'flower', 'rect', 'rect', 'dot']), a: rnd(TAU), w: rnd(-5, 5), t: 0, l: 5, g: 25, s: rnd(9) }); }
export function giveHearts(n, x = innerWidth / 2, y = innerHeight / 2) {
  const el = [...document.querySelectorAll('.pill')].find(e => e.offsetParent), b = el?.getBoundingClientRect(), tx = b ? b.left + 30 : 40, ty = b ? b.top + 30 : 40; state.hearts += n; save();
  for (let i = 0; i < n; i++) ps.push({ x, y, x0: x + rnd(-70, 70), y0: y + rnd(-70, 70), tx, ty, r: 17, c: '#ff6fa3', k: 'heart', a: 0, w: 0, t: -i * .07, l: .95, fly: 1 });
}
export function stepFx(dt) {
  if (!ps.length) { if (dirty) { g.clearRect(0, 0, fw, fh); dirty = 0; } return; } dirty = 1; g.clearRect(0, 0, fw, fh);
  ps = ps.filter(q => {
    q.t += dt; if (q.t < 0) return true; const k = q.t / q.l; if (k >= 1 || q.y > fh + 30) { if (q.fly) { play('heart'); hearts(); document.querySelectorAll('.pill').forEach(e => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }); } return false; }
    if (q.fly) { const a = clamp(k / .35), b = clamp((k - .35) / .65) ** 2; q.x = lerp(lerp(q.x0 * .0 + innerWidth * 0 + q.x0, q.x0, a), q.tx, b); q.y = lerp(q.y0 - Math.sin(a * Math.PI) * 24, q.ty, b); } else { q.vy += q.g * dt; q.x += (q.vx + (q.s ? Math.sin(q.t * 3 + q.s) * 60 : 0)) * dt; q.y += q.vy * dt; } q.a += q.w * dt;
    g.globalAlpha = q.fly ? 1 : Math.min(1, (1 - k) * 3); const r = q.fly ? q.r * Math.min(1, k * 6) : q.r;
    if (q.k === 'rect') { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, Math.cos(q.t * 6 + q.a)); g.fillStyle = q.c; g.fillRect(-r * .7, -r * .45, r * 1.4, r * .9); g.restore(); } else sym(g, q.k, q.x, q.y, r, q.c, q.a, q.fly ? '#fff' : null, 5); return true;
  }); g.globalAlpha = 1;
}

// ---------- heart-shaped wipe between places ----------
export async function wipe(mid) {
  const s = $('#iris'), path = s.firstElementChild, W = innerWidth, H = innerHeight, M = Math.hypot(W, H) * .95;
  const set = r => { const n = v => (v * r).toFixed(1), X = W / 2, Y = H / 2, q = (x, y) => (X + x * r).toFixed(1) + ' ' + (Y + y * r).toFixed(1); path.setAttribute('d', `M-9-9H${W + 9}V${H + 9}H-9z` + (r > 1 ? `M${q(0, .9)}C${q(-1.5, -.1)} ${q(-.95, -1.1)} ${q(-.35, -.95)}C${q(-.15, -.9)} ${q(0, -.7)} ${q(0, -.5)}C${q(0, -.7)} ${q(.15, -.9)} ${q(.35, -.95)}C${q(.95, -1.1)} ${q(1.5, -.1)} ${q(0, .9)}z` : '')); };
  s.removeAttribute('hidden'); play('whoosh'); await tween(.5, t => set(M * (1 - t) * 1.5), ease.inOut); let err; try { await mid(); } catch (e) { err = e; } await tween(.12, () => {}); play('whoosh'); await tween(.6, t => set(M * t * 1.5), ease.inOut); s.setAttribute('hidden', ''); if (err) throw err; // never leave the curtain down
}
export function fitTabs() { // every tab on the screen at once: smaller, or in two lines, but never hidden
  const T = $('#sTabs'), n = T.children.length, box = T.parentElement; if (!n || !box.clientHeight) return; T.style.removeProperty('--s'); const s = T.firstChild.offsetWidth, gap = parseFloat(getComputedStyle(T).rowGap) || 6, port = matchMedia('(orientation:portrait)').matches, c = getComputedStyle(box), room = (port ? box.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) : box.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)) - 18;
  let k = n, t = (room + gap) / n - gap; if (t < Math.min(s, 46)) { k = Math.ceil(n / 2); t = (room + gap) / k - gap; } T.style.setProperty('--s', Math.floor(Math.max(30, Math.min(s, t))) + 'px'); T.style.setProperty('--k', k);
}
let shown; export function show(id) { for (const l of ['town', 'build', 'shop', 'draw', 'pick', 'room', 'book', 'photo', 'craft', 'stall', 'show', 'sand']) $('#' + l).hidden = l !== id; if (id !== shown) { const quiet = ['shop', 'draw', 'pick', 'book', 'craft', 'sand', 'photo'].includes(id); ps = ps.filter(q => q.fly || (!quiet && q.t < 1.2)); shown = id; } } // confetti from the last place does not follow her onto the next screen, and never falls over her paper
