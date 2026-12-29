// Chibi townsfolk: body, hair, clothes, accessories and a paintable face.
import { THREE, Kit, MAT, SYM, sym, rbox, ball, cap, torus, cyl, lathe, symGeo, taper, surface, skirt, lining, canvas, texture, shade, lerp, clamp, smooth, TAU, tween, ease, rnd } from './core.js';
import { PAL as P } from './models.js';
const PI = Math.PI;

export const SKIN = ['#ffe3d3', '#ffd3b5', '#f3bd95', '#d99a6c', '#a86d48', '#7a4b35'];
export const HAIRC = ['#6b4a3e', '#3a2d38', '#c98350', '#ffd884', '#ff9a6b', '#ff8fbd', '#b594ff', '#7fc4ff', '#7fdcb4', '#fff3f6'];
export const COLORS = ['#ff8fbd', '#ff7f7f', '#ffb27a', '#ffe07a', '#9be3a0', '#7fdcc8', '#8fcbff', '#b79cff', '#e59cf0', '#ffffff', '#c99b7a', '#6f6079'];
export const HAIRS = ['bob', 'long', 'pony', 'pig', 'bun', 'curl', 'short', 'braid'];
export const OUTFITS = ['dress', 'gown', 'tutu', 'skirt', 'pants', 'coat'];
export const PATTERNS = ['plain', 'dot', 'heart', 'star', 'flower', 'line', 'check', 'rain', 'cloud', 'moon'];
export const HATS = ['none', 'bow', 'crown', 'sun', 'cap', 'cat', 'horn', 'rose', 'party'];
export const GLASS = ['none', 'round', 'heart', 'star', 'cool'];
export const BACKS = ['none', 'wing', 'fly', 'cape', 'bag'];
export const HANDS = ['none', 'wand', 'ice', 'up', 'rose'];
export const SHOES = ['shoe', 'boot'];

const HY = 1.16, HR = .44, HS = [1.07, .97, 1]; // head centre, radius, scale
const FW = 150, FT0 = 42, FT = 105;             // face patch: degrees wide, top angle, degrees tall
export const faceSize = w => [w, Math.round(w * FT / FW)];
const fx = (a, W) => W / 2 + a * W / FW, fy = (t, W) => (t - FT0) * W / FW;

// ---------- fabric ----------
const fabrics = new Map();
export function patternTexture(name, color, img) {
  const key = img ? name : name + color; if (fabrics.has(key)) return fabrics.get(key);
  const S = 256, c = canvas(S), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, S, S);
  const lite = color === '#ffffff', w = lite ? '#ffb7d3' : '#fff', w2 = lite ? '#a9d8ff' : shade(color, .1);
  if (img) g.drawImage(img, 0, 0, S, S);
  else if (['dot', 'heart', 'star', 'flower', 'cloud', 'moon'].includes(name)) for (const [x, y, k] of [[64, 64, 0], [192, 192, 0], [192, 64, 1], [64, 192, 1]]) { sym(g, name, x, y, (name === 'cloud' ? 36 : 34) * (k ? .62 : 1), k ? w2 : w, name === 'star' || name === 'heart' ? (k ? .3 : -.2) : 0); if (name === 'flower') sym(g, 'dot', x, y, k ? 9 : 14, '#ffd86b'); }
  else if (name === 'line') for (let i = 0; i < 4; i++) { g.fillStyle = w; g.fillRect(i * 64, 0, 26, S); }
  else if (name === 'check') { g.globalAlpha = .5; g.fillStyle = w; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, S); g.fillRect(0, i * 64, S, 32); } }
  else if (name === 'rain') ['#ffa3b8', '#ffcb98', '#ffea9c', '#b2ecbc', '#aadaff', '#d2bbff'].forEach((q, i) => { g.fillStyle = q; g.fillRect(0, i * S / 6, S, S / 6 + 1); });
  const t = texture(c, { repeat: [4, 1] }); fabrics.set(key, t); return t;
}

// ---------- face ----------
const lipPath = (g, W, open = 0) => { // cute lips, centre 0,116
  const x = a => fx(a, W), y = t => fy(t, W), T = 115.5;
  g.beginPath(); g.moveTo(x(-7.2), y(T - 1)); g.quadraticCurveTo(x(-3), y(T - 2.6), x(0), y(T - .9)); g.quadraticCurveTo(x(3), y(T - 2.6), x(7.2), y(T - 1)); g.quadraticCurveTo(x(4), y(T + 5 + open), x(0), y(T + 5 + open)); g.quadraticCurveTo(x(-4), y(T + 5 + open), x(-7.2), y(T - 1)); g.closePath();
};
export const FACE = {
  lips(g, W) { lipPath(g, W); g.fill(); },
  shadow(g, W) { for (const s of [-1, 1]) { const x = fx(s * 21, W), y = fy(91, W), r = W * .082; const q = g.createRadialGradient(x, y, r * .35, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(.65, 'rgba(0,0,0,.85)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * .86, 0, 0, TAU); g.fill(); } },
  blush(g, W) { for (const s of [-1, 1]) { const x = fx(s * 34, W), y = fy(110, W), r = W * .062; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.5, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } },
};
// mk: { under: canvas|img (blush+shadow+paint), lips: canvas|img, lipC }
export function drawFace(g, W, look, mk, expr = 'smile') {
  const H = Math.round(W * FT / FW), u = W / 1024, x = a => fx(a, W), y = t => fy(t, W), skin = look.skin;
  g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) { const q = g.createRadialGradient(x(s * 34), y(110), 0, x(s * 34), y(110), 52 * u); q.addColorStop(0, 'rgba(255,120,140,.42)'); q.addColorStop(1, 'rgba(255,120,140,0)'); g.fillStyle = q; g.fillRect(x(s * 34) - 60 * u, y(110) - 60 * u, 120 * u, 120 * u); }
  if (mk?.under) g.drawImage(mk.under, 0, 0, W, H);
  const line = '#4b3040', brow = shade(look.hair.c, -.16), deep = (h, t) => lerpC(h, '#8a3350', t);
  for (const s of [-1, 1]) {
    const ex = x(s * 21), ey = y(97.5);
    g.strokeStyle = brow; g.lineWidth = 9 * u; g.beginPath(); g.moveTo(ex - 27 * u, y(79.5) + s * -3 * u); g.quadraticCurveTo(ex, y(76.5), ex + 27 * u, y(79.5) + s * 3 * u); g.stroke();
    if (expr === 'closed' || expr === 'joy') {
      const d = expr === 'joy' ? -1 : 1; g.strokeStyle = line; g.lineWidth = 11 * u; g.beginPath(); g.moveTo(ex - 50 * u, ey + 4 * u); g.quadraticCurveTo(ex, ey + 4 * u + d * 48 * u, ex + 50 * u, ey + 4 * u); g.stroke();
      if (d > 0) { g.lineWidth = 7 * u; for (const k of [.45, .75, 1]) { const px = ex + s * 50 * k * u, py = ey + 4 * u + 24 * u * (1 - (k * k)); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * 13 * u * k, py + 13 * u); g.stroke(); } }
      continue;
    }
    const rx = 52 * u, ry = 70 * u;
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, rx + 5 * u, ry + 2 * u, 0, 0, TAU); g.fill();
    const q = g.createLinearGradient(0, ey - ry, 0, ey + ry), ec = look.eye || '#8a5a44'; q.addColorStop(0, shade(ec, -.28)); q.addColorStop(.55, ec); q.addColorStop(1, shade(ec, .22));
    g.fillStyle = q; g.beginPath(); g.ellipse(ex, ey + 2 * u, rx, ry, 0, 0, TAU); g.fill();
    g.fillStyle = shade(ec, -.36); g.beginPath(); g.ellipse(ex, ey - 2 * u, rx * .56, ry * .58, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex + 17 * u, ey - 28 * u, 18 * u, 22 * u, .3, 0, TAU); g.fill(); g.beginPath(); g.arc(ex - 19 * u, ey + 29 * u, 10 * u, 0, TAU); g.fill();
    g.strokeStyle = line; g.lineWidth = 11 * u; g.beginPath(); g.ellipse(ex, ey + 2 * u, rx + 3 * u, ry + 3 * u, 0, PI * 1.08, PI * 1.92); g.stroke();
    g.lineWidth = 8 * u; for (const [a, l] of [[.12, 24], [.25, 20]]) { const an = s > 0 ? -a * PI : -PI + a * PI, px = ex + Math.cos(an) * (rx + 3 * u), py = ey + Math.sin(an) * (ry + 3 * u); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * l * u, py - l * .62 * u); g.stroke(); }
  }
  g.fillStyle = deep(skin, .2); g.beginPath(); g.ellipse(x(0), y(107), 10 * u, 6.5 * u, 0, 0, TAU); g.fill();
  if (expr === 'joy') {
    g.fillStyle = '#a13d58'; g.beginPath(); g.moveTo(x(-7), y(112.5)); g.quadraticCurveTo(x(0), y(114.5), x(7), y(112.5)); g.quadraticCurveTo(x(6), y(123), x(0), y(123)); g.quadraticCurveTo(x(-6), y(123), x(-7), y(112.5)); g.fill();
    g.save(); g.clip(); g.fillStyle = '#ff8da1'; g.beginPath(); g.ellipse(x(0), y(122), 30 * u, 20 * u, 0, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = mk?.lipC || deep(skin, .35); g.lineWidth = (mk?.lipC ? 11 : 6) * u; g.stroke();
  } else {
    lipPath(g, W); const c = new THREE.Color(skin).lerp(new THREE.Color('#ff8096'), .42); g.fillStyle = '#' + c.getHexString(); g.fill();
    if (mk?.lips) { g.save(); lipPath(g, W); g.clip(); g.drawImage(mk.lips, 0, 0, W, H); g.restore(); }
    g.strokeStyle = deep(mk?.lipC || skin, .55); g.lineWidth = 5.5 * u; g.beginPath(); g.moveTo(x(-8), y(113.8)); g.quadraticCurveTo(x(-3.5), y(117.6), x(0), y(117)); g.quadraticCurveTo(x(3.5), y(117.6), x(8), y(113.8)); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x(1.6), y(118.6), 11 * u, 3.6 * u, -.1, 0, TAU); g.fill();
  }
}

// ---------- hair ----------
const deg = PI / 180;
function hairCap(line, { vol = 1.09, puff = .03, strands = 16 } = {}) {
  const cols = 96, rows = 18, pos = [], uv = [], idx = [], R = rows + 3;
  for (let i = 0; i <= R; i++) for (let j = 0; j <= cols; j++) {
    const ph = (j / cols * 360 - 180), v = Math.min(1, i / rows), th = v * line(ph) * deg, tuck = i > rows ? (i - rows) : 0;
    let r = HR * (vol + puff * Math.sin(v * PI)) * (1 + .014 * Math.cos(ph * deg * strands) * smooth(.12, .7, v)); r *= 1 + .035 * Math.sin(smooth(.6, 1, v) * PI);
    r *= [1, .975, .94, .9][tuck]; const y = tuck ? [0, -.012, -.006, .02][tuck] : 0;
    pos.push(Math.sin(ph * deg) * Math.sin(th) * r * HS[0], Math.cos(th) * r * HS[1] + y, Math.cos(ph * deg) * Math.sin(th) * r * HS[2]); uv.push(j / cols, v);
    if (i < R && j < cols) { const k = i * (cols + 1) + j, q = k + cols + 1; idx.push(k, q, k + 1, q, q + 1, k + 1); }
  }
  return surface(pos, uv, idx, cols + 1);
}
const bangs = (kind) => ph => { // hairline angle (from crown) around the head
  const a = Math.abs(ph), side = smooth(46, 74, a), back = smooth(80, 130, a);
  let f = kind === 'swept' ? lerp(52, 76, smooth(-50, 48, ph)) - 3 * Math.abs(Math.sin(ph * deg * 5)) : kind === 'part' ? 47 + 26 * smooth(2, 46, a) : 71 - 5 * Math.abs(Math.cos(ph * deg * 6.5));
  return lerp(lerp(f, kind === 'short' ? 92 : 113, side), kind === 'short' ? 118 : 132, back);
};
function buildHair(look) {
  const k = new Kit({ ao: false }), h = look.hair, c = h.c, tip = h.tip || shade(c, -.03), st = h.s, o = { m: st === 'curl' ? 'curl' : 'hair' }, T = { m: 'hair', top: c };
  const kind = { bob: 'full', long: 'part', pony: 'swept', pig: 'full', bun: 'swept', curl: 'swept', short: 'swept', braid: 'part' }[st];
  k.add(hairCap(bangs(st === 'short' ? 'swept' : kind)), st === 'curl' ? c : c, 0, 0, 0, o);
  const strand = (pts, r, col = tip) => { const g = taper(pts, r, { seg: 18, sides: 14, flat: .8 }); k.add(g, col, 0, 0, 0, T); };
  const bow = (x, y, z, s = .12, rz = 0) => k.add(symGeo('bow', s, .4, .2), P.rose, x, y, z, { m: 'gloss', rz });
  if (st === 'bob') for (let i = 0; i <= 12; i++) { const a = lerp(62, 298, i / 12) * deg, s = Math.sin(a), q = Math.cos(a); strand([[s * .45, .05, q * .42], [s * .5, -.18, q * .45], [s * .44, -.4, q * .38]], t => .115 + Math.sin(t * PI) * .035); }
  if (st === 'long') for (let i = 0; i <= 12; i++) { const a = lerp(64, 296, i / 12) * deg, s = Math.sin(a), q = Math.cos(a), w = Math.abs(i - 6) / 6; strand([[s * .44, .08, q * .41], [s * .52, -.25, q * .43 - .02], [s * .5, -.6, q * .36 - .08], [s * .47, -.86 + w * .16, q * .34 - .06]], t => .12 + Math.sin(t * 2.6) * .035); }
  if (st === 'pony') { if (['sun', 'cap'].includes(look.hat)) k.at(0, -.32, .02); k.add(torus(.13, .05), P.rose, 0, .33, -.4, { rx: .9, m: 'gloss' }); for (const s of [-.12, 0, .12]) strand([[s * .3, .34, -.4], [s, .46, -.66], [s * 1.6, .12, -.84], [s * 1.9, -.4, -.7]], t => .08 + Math.sin(t * PI) * .12); if (!['sun', 'cap'].includes(look.hat)) bow(0, .5, -.42, .16); k.at(); }
  if (st === 'pig') for (const s of [-1, 1]) { k.add(torus(.1, .045), P.rose, s * .47, .16, -.08, { ry: s * 1.2, m: 'gloss' }); for (const q of [-.07, .07]) strand([[s * .46, .16, -.08 + q], [s * .68, .14, -.08 + q * 1.5], [s * .76, -.2, -.04 + q * 2], [s * .66, -.52, .02 + q]], t => .06 + Math.sin(t * PI) * .11); }
  if (st === 'bun') for (const s of [-1, 1]) { if (['sun', 'cap'].includes(look.hat)) { k.add(ball(.19), c, s * .46, -.08, -.12, o); k.add(torus(.12, .04), P.yellow, s * .42, -.05, -.1, { ry: s * 1.2, m: 'gloss' }); continue; } k.add(ball(.2), c, s * .3, .44, -.04, o); for (let i = 0; i < 3; i++) k.add(torus(.15 - i * .04, .045, TAU, 20), shade(c, .04), s * .3, .47 + i * .055, -.03, { rx: PI / 2, rz: s * .2, m: 'hair' }); k.add(torus(.13, .04), P.yellow, s * .25, .33, -.03, { rx: PI / 2, ry: 0, rz: s * .4, m: 'gloss' }); }
  if (st === 'curl') { for (let i = 0; i < 46; i++) { const y = 1 - i / 45 * 1.45, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .35 && y < .52) continue; k.add(ball(.17, 14), y < 0 ? tip : c, x * .52, y * .47 + .03, z * .49 - .02, o); } }
  if (st === 'short') { for (const [x, y, z, a, b] of [[-.1, .42, .08, -.25, .16], [.05, .45, .02, .12, .18], [.18, .4, .05, .4, .14]]) strand([[x, y - .08, z], [x + a * .3, y + b * .6, z + .03], [x + a * .8, y + b, z + .08]], [.11, .03], c); }
  if (st === 'braid') for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) k.add(ball(.125 - i * .006, 14), lerpC(c, tip, i / 6), s * (.43 + .02 * i - (i % 2) * .03), -.16 - i * .125, .14 + i * .012, { m: 'hair', s: [1, .85, .95], rz: s * (i % 2 ? .4 : -.4) }); k.add(torus(.065, .035), P.rose, s * .53, -1.02, .22, { rx: PI / 2, m: 'gloss' }); k.add(ball(.1, 12), tip, s * .54, -1.1, .22, { m: 'hair', s: [.9, 1.2, .9] }); }
  const g = k.build(); shine(g, c); return g;
}
const lerpC = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
function shine(g) { // soft anime-style highlight ring
  g.traverse(m => { if (!m.isMesh || m.material !== MAT.hair) return; const p = m.geometry.attributes.position, c = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), yy = y - .27 - .02 * Math.sin(a * 9), k = Math.exp(-(yy * yy) / .0022) * .34 * smooth(-.3, .2, z), d = lerp(.84, 1, smooth(-.5, .15, y)); for (const [f, v] of [['X', c.getX(i)], ['Y', c.getY(i)], ['Z', c.getZ(i)]]) c['set' + f](i, Math.min(1, v * d + (1 - v * .5) * k * .6)); } });
}

// ---------- clothes ----------
export function buildOutfit(o, skin, tex) {
  const body = new THREE.Group(), k = new Kit({ ao: false }), c = o.c, mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .82, side: THREE.DoubleSide }); mat.userData.own = 1;
  const zoom = o.p.startsWith('my') || o.p === 'live' ? .72 : 1; const cloth = (geo, rep, par = body) => { const m = new THREE.Mesh(geo, mat); if (rep) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.round(rep[0] * zoom) / 4, u.getY(i) * rep[1] * zoom); } m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const bod = [[.001, .8], [.09, .8], [.17, .77], [.2, .7], [.205, .6], [.19, .5]], trim = c === '#ffffff' ? P.pink : '#fff', t2 = o.c2 || shade(c, -.1);
  const collar = () => k.add(torus(.115, .035, TAU, 24), trim, 0, .79, 0, { rx: PI / 2 });
  let legs = null, sleeve = 'puff';
  if (o.s === 'dress') { cloth(skirt([...bod.slice(0), [.24, .42, .3], [.33, .3, .8], [.385, .22, 1]], 10, .06), [4, 1.7]); k.add(torus(.2, .032, TAU, 28), trim, 0, .51, 0, { rx: PI / 2 }); k.add(symGeo('bow', .09, .4, .2), trim, 0, .51, .22, { m: 'gloss' }); hem(k, .385, .22, trim, 22); collar(); }
  if (o.s === 'gown') { cloth(skirt([...bod, [.3, .42, .3], [.42, .27, .8], [.5, .12, 1], [.53, .04, 1]], 12, .06), [5, 2]); k.add(skirt([[.2, .5], [.3, .44, .3], [.4, .33, 1]], 14, .08), trim); k.add(torus(.2, .035, TAU, 28), P.yellow, 0, .51, 0, { rx: PI / 2, m: 'gold' }); k.add(symGeo('heart', .06, .5, .2), P.rose, 0, .52, .22, { m: 'gloss' }); hem(k, .53, .05, trim, 30); k.add(torus(.13, .035, TAU, 24), P.yellow, 0, .78, 0, { rx: PI / 2, m: 'gold' }); }
  if (o.s === 'tutu') { cloth(skirt(bod, 0, 0), [3, .8]); for (let i = 0; i < 3; i++) { const g = skirt([[.17, .52 - i * .015], [.33 + i * .03, .5 - i * .045, .6], [.45 + i * .015, .43 - i * .065, 1]], 16 + i, .07); i ? k.add(g, i === 1 ? '#fff' : shade(c, .08)) : cloth(g, [6, .9]); const b = g.clone(); b.index.array.reverse(); const n = b.attributes.normal; for (let q = 0; q < n.array.length; q++) n.array[q] *= -1; k.add(b, '#fff', 0, -.004, 0); } k.add(torus(.195, .03, TAU, 28), trim, 0, .52, 0, { rx: PI / 2 }); sleeve = 'strap'; }
  if (o.s === 'skirt') { cloth(skirt([...bod, [.2, .47]], 0, 0), [3, .9]); const sk = skirt([[.2, .5], [.27, .4, .4], [.345, .3, .9], [.36, .265, 1]], 11, .07, 110); k.add(sk, t2); k.add(lining(sk), shade(t2, -.12)); k.add(torus(.2, .032, TAU, 28), trim, 0, .5, 0, { rx: PI / 2 }); collar(); sleeve = 'tee'; }
  if (o.s === 'pants') { cloth(skirt([...bod, [.215, .42]], 0, 0), [3, 1]); k.add(skirt([[.2, .47], [.215, .4], [.2, .32], [.08, .28], [.001, .28]]), t2); legs = t2; collar(); sleeve = 'tee'; }
  if (o.s === 'coat') { cloth(skirt([...bod, [.23, .42], [.29, .28], [.31, .22]], 0, 0), [4, 1.6]); for (let i = 0; i < 3; i++) k.add(ball(.03, 10), P.yellow, 0, .7 - i * .14, .2 + i * .022, { m: 'gloss' }); k.add(torus(.15, .06, TAU, 24), trim, 0, .78, 0, { rx: PI / 2 }); hem(k, .31, .23, trim, 18); sleeve = 'long'; }
  body.add(k.build()); return { body, legs, sleeve, mat, cloth, trim };
}
const hem = (k, r, y, c, n) => { for (let i = 0; i < n; i++) k.add(ball(r * 3.3 / n, 8), c, Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r); };

export function hatKit(k, h) {
  if (h === 'bow') { k.add(symGeo('bow', .27, .45, .22), P.rose, .22, .42, .16, { rz: -.35, rx: -.35, m: 'gloss' }); k.add(ball(.075, 14), '#ff5f95', .23, .43, .22, { m: 'gloss' }); }
  if (h === 'crown') { k.add(cyl(.27, .25, .13, .03, 30), P.yellow, 0, .4, 0, { m: 'gold' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * .25, z = Math.cos(a) * .25; k.add(cyl(.01, .075, .2, .01, 10), P.yellow, x, .5, z, { m: 'gold' }); k.add(ball(.038, 10), i % 2 ? P.rose : P.sky, x, .72, z, { m: 'gloss' }); k.add(ball(.033, 10), i % 2 ? P.sky : P.rose, x * 1.05, .465, z * 1.05, { m: 'gloss' }); } }
  if (h === 'sun') { k.add(cyl(.74, .74, .05, .02, 44), '#ffe6ac', 0, .3, -.04, { rx: -.12 }); k.add(cyl(.33, .44, .3, .14, 36), '#fff0c6', 0, .31, -.04, { rx: -.12 }); k.add(torus(.425, .045, TAU, 36), P.rose, 0, .37, -.05, { rx: PI / 2 - .12 }); for (const [i, a] of [[0, .5], [1, .85], [2, .2]]) { const x = Math.sin(a) * .45, z = Math.cos(a) * .45; for (let j = 0; j < 5; j++) k.add(ball(.04, 8), ['#fff', P.lav, P.yellow][i], x + Math.sin(j * 1.256) * .05, .4 + Math.cos(j * 1.256) * .05, z); k.add(ball(.032, 8), '#ffc94f', x, .4, z + .035); } }
  if (h === 'cap') { const g = new THREE.SphereGeometry(HR * 1.17, 36, 16, 0, TAU, 0, PI * .4); k.add(g, P.sky, 0, .02, -.02, { s: HS }); k.add(cyl(.33, .33, .05, .02, 30), P.sky, 0, .17, .42, { rx: .22, s: [1.05, 1, .85] }); k.add(ball(.05, 10), P.yellow, 0, .52, -.02); k.add(symGeo('star', .13, .3, .1), P.yellow, 0, .35, .4, { rx: -.55, m: 'gloss' }); }
  if (h === 'cat') for (const s of [-1, 1]) { k.add(cyl(.01, .17, .32, .05, 4), '#6f6079', s * .27, .36, .14, { rz: -s * .4, ry: PI / 4 }); k.add(cyl(.01, .1, .2, .03, 4), P.pink, s * .275, .375, .215, { rz: -s * .4, ry: PI / 4 }); }
  if (h === 'horn') { k.add(cyl(.01, .085, .48, .02, 16), P.yellow, 0, .42, .15, { rx: .3, m: 'gold' }); for (let i = 0; i < 4; i++) k.add(torus(.075 - i * .016, .015, TAU, 16), '#fff6d5', 0, .47 + i * .09, .165 + i * .028, { rx: PI / 2 + .3, m: 'gold' }); for (const s of [-1, 1]) { k.add(cyl(.01, .1, .24, .05, 12), '#fff', s * .3, .35, 0, { rz: -s * .4 }); k.add(cyl(.01, .06, .15, .03, 12), P.pink, s * .305, .365, .05, { rz: -s * .4 }); } ['#ff9ab0', '#ffe58f', '#a5e8b0', '#9fd2ff', '#ccb2ff'].forEach((c, i) => k.add(ball(.065, 10), c, (i - 2) * .1, .44 - Math.abs(i - 2) * .022, .19)); }
  if (h === 'rose') { k.add(torus(.4, .03, TAU, 36), '#8bd68b', 0, .28, 0, { rx: PI / 2 - .14 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.sin(a) * .42, z = Math.cos(a) * .42, y = .28 + z * .14, c = [P.rose, '#fff', P.yellow, P.lav][i % 4]; for (let j = 0; j < 5; j++) k.add(ball(.05, 8), c, x + Math.cos(a) * Math.sin(j * 1.256) * .06, y + Math.cos(j * 1.256) * .06, z - Math.sin(a) * Math.sin(j * 1.256) * .06); k.add(ball(.038, 8), c === P.yellow ? P.rose : '#ffc94f', x * 1.07, y, z * 1.07); } }
  if (h === 'party') { k.add(cyl(.015, .24, .56, .03, 30), P.sky, .06, .38, 0, { rz: -.14 }); for (let i = 0; i < 4; i++) k.add(torus(.2 - i * .05, .022, TAU, 24), [P.rose, P.yellow, '#fff', P.lav][i], .075 + i * .018, .47 + i * .12, 0, { rx: PI / 2, ry: .14 }); k.add(ball(.075, 12), P.rose, .145, .96, 0); }
}
export function glassKit(k, h) {
  const z = .43, y = -.06, c = { round: P.sky, heart: P.rose, star: P.yellow, cool: '#4b3b52' }[h]; if (!c) return;
  for (const s of [-1, 1]) { const x = s * .165; if (h === 'round') k.add(torus(.115, .02, TAU, 28), c, x, y, z, { ry: s * .3, m: 'gloss' }); else if (h === 'cool') k.add(rbox(.27, .19, .05, .07), c, x, y, z + .01, { ry: s * .32, m: 'gloss' }); else { const G = new THREE.Shape(); const q = symGeo(h, .165, .22, .1); k.add(q, c, x, y, z + .015, { ry: s * .32, m: 'gloss' }); k.add(symGeo(h, .115, .22, .05), shade(c, .14), x + s * .006, y, z + .032, { ry: s * .32, m: 'gloss' }); } k.add(cap(.014, .3, 6), c, s * .4, y + .03, .26, { rx: PI / 2, ry: s * .42 }); }
  k.add(cap(.014, .1, 6), c, 0, y + .02, z + .05, { rz: PI / 2 });
}
export function backKit(k, h) {
  if (h === 'wing') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(ball(.2 - i * .022, 16), i % 2 ? '#fff' : '#fdeef6', s * (.2 + i * .1), .72 + i * .075 - (i > 2 ? .05 : 0), -.25 - i * .015, { s: [.85, 1.6, .32], rz: -s * (1.25 - i * .22) });
  if (h === 'fly') for (const s of [-1, 1]) { for (const [x, y, r, c, q] of [[.33, .88, .3, P.lav, .5], [.27, .52, .22, P.pink, -.35]]) { k.add(ball(r, 22), c, s * x, y, -.27, { s: [1, 1.12, .13], rz: -s * q, ry: s * .25, m: 'gloss' }); k.add(ball(r * .55, 16), '#fff', s * (x + .04), y + .02, -.29, { s: [1, 1.1, .16], rz: -s * q, ry: s * .25, m: 'gloss' }); } }
  if (h === 'cape') { const pos = [], uv = [], idx = [], C = 24, R = 10; for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const t = i / R, a = (95 + j / C * 170) * deg, r = lerp(.17, .5, t ** .8) * (1 + .06 * Math.cos(a * 12) * t); pos.push(Math.sin(a) * r, .8 - t * .62, Math.cos(a) * r - .03 - t * .06); uv.push(0, 0); if (i < R && j < C) { const q = i * (C + 1) + j, w = q + C + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); } } const g = surface(pos, uv, idx), b = surface(pos, uv, [...idx].reverse()); k.add(g, P.rose); k.add(b, P.yellow); k.add(ball(.05, 12), P.yellow, 0, .78, .17, { m: 'gold' }); }
  if (h === 'bag') { k.add(rbox(.38, .42, .2, .1), P.mint, 0, .62, -.3); k.add(rbox(.26, .16, .08, .05), P.yellow, 0, .52, -.42); k.add(symGeo('heart', .07, .4, .15), P.rose, 0, .72, -.41, { m: 'gloss' }); for (const s of [-1, 1]) k.add(torus(.13, .024, PI, 18), shade(P.mint, -.1), s * .13, .68, -.06, { ry: PI / 2 }); }
}
export function handKit(k, h) { // held in the hand at the origin, pointing up
  if (h === 'wand') { k.add(cyl(.018, .018, .42, .005, 10), '#fff', 0, -.08); k.add(symGeo('star', .14, .4, .16), P.yellow, 0, .42, 0, { m: 'gloss' }); k.add(taper([[0, .3, 0], [.1, .22, .02], [.14, .06, .02]], [.025, .015]), P.rose); }
  if (h === 'ice') { k.add(cyl(.085, .015, .2, .015, 18), '#e9b679', 0, -.05); k.add(ball(.1, 18), P.pink, 0, .19, 0, { m: 'gloss' }); k.add(ball(.075, 16), P.cream, 0, .3, 0, { m: 'gloss' }); k.add(ball(.028, 10), '#ff5f7f', 0, .38, 0, { m: 'gloss' }); }
  if (h === 'up') { k.add(cyl(.006, .006, .8, .002, 6), '#fff', 0, 0); k.add(ball(.22), P.rose, 0, 1.02, 0, { m: 'gloss', s: [1, 1.15, 1], top: P.pink }); k.add(cyl(.01, .035, .05, .01, 10), P.rose, 0, .74); }
  if (h === 'rose') { k.add(cyl(.013, .013, .34, .004, 8), '#79c97e', 0, -.1); for (let i = 0; i < 6; i++) k.add(ball(.06, 10), P.rose, Math.sin(i * 1.047) * .075, .3 + Math.cos(i * 1.047) * .075, 0); k.add(ball(.055, 10), P.yellow, 0, .3, .03); k.add(ball(.05, 10), '#8bd68b', .05, .08, 0, { s: [1.3, .5, .8] }); }
}
export const single = (fn, h) => { const k = new Kit({ ao: false }); fn(k, h); return k.build(); };

// ---------- the person ----------
export const newLook = (o = {}) => ({ skin: SKIN[1], eye: '#8a5a44', hair: { s: 'bob', c: HAIRC[0], tip: null }, outfit: { s: 'dress', c: COLORS[0], p: 'dot', c2: '#8fcbff' }, shoe: { s: 'shoe', c: '#ff8fbd' }, hat: 'none', glass: 'none', back: 'none', hand: 'none', ...o });

export class Person {
  constructor(look, mk = null, faceW = 512) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.faceW = faceW; this.mk = mk; this.t = rnd(9); this.blinkAt = rnd(1, 4); this.expr = 'smile'; this.act = 'idle'; this.speed = 1;
    this.head = new THREE.Group(); this.head.position.y = HY; this.body.add(this.head);
    this.legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .1, .36, 0); this.body.add(g); return g; });
    this.arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .19, .72, 0); this.body.add(g); return g; });
    const [w, h] = faceSize(faceW); this.fc = {}; for (const e of ['smile', 'closed', 'joy']) { const c = canvas(w, h); this.fc[e] = { c, g: c.getContext('2d'), t: null, dirty: true }; }
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); this.faceMat.userData.own = 1;
    this.face = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.004, 48, 36, (90 - FW / 2) * deg, FW * deg, FT0 * deg, FT * deg), this.faceMat); this.face.scale.set(...HS); this.head.add(this.face); this.face.renderOrder = 1;
    this.set(look); this.root.userData.free = this.head.userData.free = () => this.free();
  }
  free() { for (const e in this.fc) { this.fc[e].t?.dispose(); this.fc[e].c.width = 0; } this.root.parent?.remove(this.root); dispose(this.root); if (!this.head.parent) dispose(this.head); }
  set(look, img = this.img) {
    const old = this.look; this.look = JSON.parse(JSON.stringify(look)); this.img = img; const L = this.look, ch = k => !old || JSON.stringify(old[k]) !== JSON.stringify(L[k]);
    const skinCh = ch('skin'), swap = (key, parent, make) => { if (this[key]) dispose(this[key]); this[key] = make(); if (this[key]) parent.add(this[key]); };
    if (skinCh) swap('skull', this.head, () => { const k = new Kit({ ao: false }), s = L.skin; k.add(ball(HR, 40), s, 0, 0, 0, { s: HS }); for (const q of [-1, 1]) k.add(ball(.085, 16), s, q * .455, -.06, -.01, { s: [.6, 1, .8] }); k.add(cyl(.1, .11, .14, .02), shade(s, -.06), 0, -.5, 0); return k.build(); });
    if (ch('hair') || ch('hat')) swap('hairG', this.head, () => buildHair(L));
    if (ch('hat')) swap('hatG', this.head, () => L.hat === 'none' ? null : single(hatKit, L.hat)); if (this.hatG) this.hatG.position.y = L.hair.s === 'curl' ? .1 : 0;
    if (ch('glass')) swap('glassG', this.head, () => L.glass === 'none' ? null : single(glassKit, L.glass));
    if (ch('back')) swap('backG', this.body, () => L.back === 'none' ? null : single(backKit, L.back));
    if (skinCh || ch('outfit') || ch('shoe') || this._img !== img) {
      this._img = img; const tex = this.liveTex && L.outfit.p === 'live' ? this.liveTex : patternTexture(L.outfit.p, L.outfit.c, L.outfit.p.startsWith('my') ? img : null);
      if (this.outG) dispose(this.outG); const o = buildOutfit(L.outfit, L.skin, tex); this.outG = o.body; this.body.add(o.body); this.outMat = o.mat;
      this.legs.forEach((g, i) => { [...g.children].forEach(dispose); const k = new Kit({ ao: false }), boot = L.shoe.s === 'boot', sc = L.shoe.c; k.add(cap(o.legs ? .088 : .072, .18, 14), o.legs || L.skin, 0, -.14, 0); if (!o.legs && !boot) k.add(cyl(.082, .08, .08, .02), '#fff', 0, -.29, 0); if (boot) { k.add(cyl(.1, .092, .2, .04), sc, 0, -.32, 0, { m: 'gloss' }); k.add(torus(.095, .028, TAU, 20), '#fff', 0, -.13, 0, { rx: PI / 2 }); } k.add(ball(.105, 20), sc, 0, -.3, .035, { s: [.95, .62, 1.4], m: 'gloss' }); k.add(ball(.108, 20), '#fff', 0, -.33, .035, { s: [.95, .3, 1.4] }); if (!boot) k.add(symGeo('bow', .045, .4, .2), '#fff', 0, -.25, .12, { rx: -.6 }); g.add(k.build()); });
      this.arms.forEach((g, i) => { [...g.children].forEach(dispose); const s = i ? 1 : -1, k = new Kit({ ao: false }); k.add(taper([[0, 0, 0], [s * .1, -.13, 0], [s * .15, -.29, .02]], [.062, .055], { seg: 12 }), o.sleeve === 'long' ? L.outfit.c : L.skin); k.add(ball(.068, 16), L.skin, s * .155, -.31, .02); if (o.sleeve === 'long') k.add(torus(.06, .028, TAU, 18), o.trim, s * .15, -.26, .02, { rx: PI / 2, ry: s * .2 }); g.add(k.build()); if (o.sleeve === 'puff') { const m = o.cloth(ball(.105, 18).clone(), [1.5, .7], g); m.position.set(s * .025, -.02, 0); } if (o.sleeve === 'tee') { const m = o.cloth(taper([[0, .015, 0], [s * .05, -.05, 0], [s * .095, -.12, 0]], [.085, .09], { seg: 10, sides: 16 }), [1.4, .4], g); } if (o.sleeve === 'strap') { const b = new Kit({ ao: false }); b.add(ball(.05, 12), o.trim, 0, .03, 0); g.add(b.build()); } }); this.handG = null; this.reHand = 1;
    }
    if (ch('hand') || this.reHand) { this.reHand = 0; if (this.handG) dispose(this.handG); this.handG = L.hand === 'none' ? null : single(handKit, L.hand); if (this.handG) { this.handG.position.set(.155, -.31, .06); this.arms[1].add(this.handG); } }
    if (!old || skinCh || ch('eye') || ch('hair')) this.repaint(); return this;
  }
  setMakeup(mk) { this.mk = mk; this.repaint(); }
  repaint(only) { for (const e in this.fc) if (!only || e === only) this.fc[e].dirty = true; this.show(this.expr, true); }
  show(e, force) { if (e === this.shown && !force) return; const f = this.fc[e]; if (f.dirty) { drawFace(f.g, this.faceW, this.look, this.mk, e); f.dirty = false; if (!f.t) { f.t = texture(f.c); f.t.generateMipmaps = true; } f.t.needsUpdate = true; } this.shown = e; if (this.faceMat.map !== f.t) { this.faceMat.map = f.t; this.faceMat.needsUpdate = !this._mapped; this._mapped = 1; } }
  cheer(t = 1.6) { this.act = 'cheer'; this.actT = t; this.expr = 'joy'; }
  wave(t = 1.6) { this.act = 'wave'; this.actT = t; this.expr = 'joy'; }
  update(dt) {
    this.t += dt * this.speed; const t = this.t, [la, ra] = this.arms, [ll, rl] = this.legs, b = this.body;
    let bob = Math.sin(t * 2.2) * .008, A = [-.06, .06], fwd = [0, 0], L = [0, 0], tilt = Math.sin(t * 1.1) * .035, ry = 0;
    const hold = this.look.hand !== 'none';
    if (this.act === 'walk') { const w = Math.sin(t * 9); L = [w * .7, -w * .7]; fwd = [-w * .6, w * .6]; bob = Math.abs(Math.cos(t * 9)) * .05; tilt = Math.sin(t * 9) * .03; }
    else if (this.act === 'cheer') { bob = Math.abs(Math.sin(t * 8)) * .16; A = [-2.3 + Math.sin(t * 16) * .15, 2.3 - Math.sin(t * 16) * .15]; tilt = Math.sin(t * 8) * .09; ry = Math.sin(t * 4) * .2; }
    else if (this.act === 'wave') { A[1] = 2.25 + Math.sin(t * 11) * .3; tilt = -.09; bob = Math.abs(Math.sin(t * 5)) * .03; }
    else if (this.act === 'pose') { A = [-.55, .55]; tilt = Math.sin(t * 1.4) * .06; ry = Math.sin(t * .8) * .06; }
    if (hold && this.act !== 'cheer') { fwd[1] = fwd[1] * .2 - .85; if (this.act !== 'wave') A[1] = .12; }
    const k = Math.min(1, dt * 14), go = (o, p, v) => { o.rotation[p] += (v - o.rotation[p]) * k; };
    go(la, 'z', A[0]); go(ra, 'z', A[1]); go(la, 'x', fwd[0]); go(ra, 'x', fwd[1]); go(ll, 'x', L[0]); go(rl, 'x', L[1]); go(this.head, 'z', tilt); go(b, 'y', ry); b.position.y += (bob - b.position.y) * k;
    if (this.handG) this.handG.rotation.x = -ra.rotation.x; 
    if (this.actT !== undefined) { this.actT -= dt; if (this.actT <= 0) { this.actT = undefined; this.act = this.rest || 'idle'; this.expr = this.lock || 'smile'; } }
    this.blinkAt -= dt; if (this.blinkAt < 0) this.blinkAt = rnd(2, 5);
    this.show(this.expr === 'smile' && this.blinkAt < .13 ? 'closed' : this.expr);
  }
}
function dispose(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.userData.own) m.material.dispose(); } }); o.parent?.remove(o); }
