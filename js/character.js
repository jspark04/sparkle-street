// Chibi townsfolk: body, hair, clothes, accessories and a paintable face.
import { THREE, Kit, MAT, SYM, sym, rbox, ball, cap, torus, cyl, lathe, symGeo, taper, surface, skirt, lining, canvas, texture, shade, lerp, clamp, smooth, TAU, tween, ease, rnd } from './core.js';
import { PAL as P, rainbowC as RB } from './models.js';
const PI = Math.PI;

export const SKIN = ['#ffe3d3', '#ffd3b5', '#f3bd95', '#d99a6c', '#a86d48', '#7a4b35'];
export const HAIRC = ['#6b4a3e', '#3a2d38', '#c98350', '#ffd884', '#ff9a6b', '#ff8fbd', '#b594ff', '#7fc4ff', '#7fdcb4', '#fff3f6'];
export const COLORS = ['#ff8fbd', '#ff7f7f', '#ffb27a', '#ffe07a', '#9be3a0', '#7fdcc8', '#8fcbff', '#b79cff', '#e59cf0', '#ffffff', '#c99b7a', '#6f6079'];
export const HAIRS = ['bob', 'long', 'pony', 'pig', 'bun', 'curl', 'short', 'braid'];
export const OUTFITS = ['dress', 'gown', 'tutu', 'coat', 'petal', 'pj'];
export const TOPS = ['tee', 'puff', 'tank', 'sweat', 'hood', 'frill', 'sailor'], BOTS = ['skirt', 'pleat', 'maxi', 'tier', 'pants', 'shorts', 'over'];
export const SOCKS = ['none', 'short', 'high', 'stripe', 'rsock'], NECKS = ['none', 'beads', 'locket', 'scarf', 'ribbon', 'lei', 'bell'], EARS = ['none', 'stud', 'hoop', 'estar', 'eheart', 'drop'];
export const PRINTS = ['none', 'heart', 'star', 'flower', 'rain', 'kitty', 'moon', 'cloud'];
export const cloths = { get: () => null }; // her own fabrics and pictures, by id
export const fabricOf = (l, part) => l.outfit.s !== 'none' ? l.outfit : l[part === 'bot' ? 'bot' : 'top'];
export function fixLook(l) { // older looks had one outfit; now a dress, or a top and a bottom
  const o = l.outfit; if (o.s === 'skirt' || o.s === 'pants') { l.top = { s: 'tee', c: o.c, p: o.p }; l.bot = { s: o.s, c: o.c2 || shade(o.c, -.1), p: 'plain' }; o.s = 'none'; } if (!OUTFITS.includes(o.s)) o.s = 'none';
  l.top ||= { s: 'tee', c: COLORS[4], p: 'plain' }; l.bot ||= { s: 'skirt', c: COLORS[7], p: 'plain' }; l.sock ||= 'short'; l.neck ||= 'none'; l.ear ||= 'none'; l.print ||= 'none'; return l;
}
export const PATTERNS = ['plain', 'dot', 'heart', 'star', 'flower', 'line', 'check', 'rain', 'cloud', 'moon'];
export const HATS = ['none', 'bow', 'crown', 'tiara', 'band', 'clip', 'rose', 'sun', 'cap', 'beanie', 'berry', 'cat', 'bunny', 'bear', 'horn', 'wizard', 'party', 'phones'];
const COVER = ['sun', 'cap', 'beanie', 'berry', 'wizard'];
export const GLASS = ['none', 'round', 'heart', 'star', 'cool', 'petal', 'kit', 'big'];
export const BACKS = ['none', 'wing', 'fly', 'drag', 'cape', 'bag', 'ted', 'tail', 'jet'];
export const HANDS = ['none', 'wand', 'ice', 'up', 'rose', 'teddy', 'lolly', 'umb', 'purse', 'brush'];
export const SHOES = ['shoe', 'boot', 'sneak', 'sandal', 'ballet', 'wel', 'skate', 'slip'];

const HY = 1.16, HR = .44, HS = [1.07, .97, 1]; // head centre, radius, scale
const FW = 150, FT0 = 42, FT = 105;             // face patch: degrees wide, top angle, degrees tall
export const faceSize = w => [w, Math.round(w * FT / FW)];
const fx = (a, W) => W / 2 + a * W / FW, fy = (t, W) => (t - FT0) * W / FW;

// ---------- fabric ----------
const fabrics = new Map();
export function forget() { for (const m of [fabrics, prints]) for (const [k, t] of [...m]) if (k.startsWith('my')) { t?.dispose?.(); m.delete(k); } } // another player's drawings have the same names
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
    const mouth = () => { g.beginPath(); g.moveTo(x(-7), y(112.5)); g.quadraticCurveTo(x(0), y(114.5), x(7), y(112.5)); g.quadraticCurveTo(x(6), y(123), x(0), y(123)); g.quadraticCurveTo(x(-6), y(123), x(-7), y(112.5)); }; g.fillStyle = '#a13d58'; mouth(); g.fill();
    g.save(); g.clip(); g.fillStyle = '#ff8da1'; g.beginPath(); g.ellipse(x(0), y(122), 30 * u, 20 * u, 0, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = mk?.lipC || deep(skin, .35); g.lineWidth = (mk?.lipC ? 11 : 6) * u; mouth(); g.stroke();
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
  if (st === 'pony') { if (COVER.includes(look.hat)) k.at(0, -.32, .02); k.add(torus(.13, .05), P.rose, 0, .33, -.4, { rx: .9, m: 'gloss' }); for (const s of [-.12, 0, .12]) strand([[s * .3, .34, -.4], [s, .46, -.66], [s * 1.6, .12, -.84], [s * 1.9, -.4, -.7]], t => .08 + Math.sin(t * PI) * .12); if (!COVER.includes(look.hat)) bow(0, .5, -.42, .16); k.at(); }
  if (st === 'pig') for (const s of [-1, 1]) { k.add(torus(.1, .045), P.rose, s * .47, .16, -.08, { ry: s * 1.2, m: 'gloss' }); for (const q of [-.07, .07]) strand([[s * .46, .16, -.08 + q], [s * .68, .14, -.08 + q * 1.5], [s * .76, -.2, -.04 + q * 2], [s * .66, -.52, .02 + q]], t => .06 + Math.sin(t * PI) * .11); }
  if (st === 'bun') for (const s of [-1, 1]) { if (COVER.includes(look.hat)) { k.add(ball(.19), c, s * .46, -.08, -.12, o); k.add(torus(.12, .04), P.yellow, s * .42, -.05, -.1, { ry: s * 1.2, m: 'gloss' }); continue; } k.add(ball(.2), c, s * .3, .44, -.04, o); for (let i = 0; i < 3; i++) k.add(torus(.15 - i * .04, .045, TAU, 20), shade(c, .04), s * .3, .47 + i * .055, -.03, { rx: PI / 2, rz: s * .2, m: 'hair' }); k.add(torus(.13, .04), P.yellow, s * .25, .33, -.03, { rx: PI / 2, ry: 0, rz: s * .4, m: 'gloss' }); }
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
const BOD = [[.001, .8], [.09, .8], [.17, .77], [.2, .7], [.205, .6], [.19, .5]];
const bodR = y => { for (let i = 2; i < BOD.length; i++) if (y >= BOD[i][1]) { const [r0, y0] = BOD[i - 1], [r1, y1] = BOD[i]; return lerp(r1, r0, (y - y1) / (y0 - y1)); } return .19; };
const prints = new Map();
export function printTex(n) { // a picture on the front
  if (prints.has(n)) return prints.get(n); const c = canvas(256), g = c.getContext('2d'), mine = n.startsWith('my') ? cloths.get(n.slice(3)) : null; if (n.startsWith('my') && !mine) return null;
  if (mine) { const k = Math.min(236 / mine.width, 236 / mine.height); g.drawImage(mine, 128 - mine.width * k / 2, 128 - mine.height * k / 2, mine.width * k, mine.height * k); }
  else if (n === 'rain') RB.forEach((q, i) => { g.strokeStyle = q; g.lineWidth = 17; g.beginPath(); g.arc(128, 176, 104 - i * 16, PI, TAU); g.stroke(); });
  else if (n === 'kitty') { g.fillStyle = '#fff'; g.strokeStyle = '#6f6079'; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(52, 120); g.lineTo(50, 40); g.lineTo(104, 72); g.lineTo(152, 72); g.lineTo(206, 40); g.lineTo(204, 120); g.bezierCurveTo(214, 226, 42, 226, 52, 120); g.closePath(); g.fill(); g.stroke(); for (const q of [-1, 1]) { sym(g, 'dot', 128 + q * 38, 128, 13, '#6f6079'); g.beginPath(); g.moveTo(128 + q * 70, 150); g.lineTo(128 + q * 112, 142); g.moveTo(128 + q * 70, 164); g.lineTo(128 + q * 112, 172); g.lineWidth = 7; g.stroke(); } sym(g, 'heart', 128, 158, 13, '#ff7fae'); }
  else { sym(g, n, 128, n === 'cloud' ? 140 : 128, n === 'cloud' ? 78 : 96, { heart: '#ff7fae', star: '#ffd25e', flower: '#c9a6ff', moon: '#ffe07a', cloud: '#ffffff' }[n], n === 'star' ? .2 : 0, n === 'cloud' ? '#9ed3ff' : '#fff', 13); if (n === 'flower') sym(g, 'dot', 128, 128, 30, '#ffd86b'); }
  const t = texture(c); prints.set(n, t); return t;
}
export function buildOutfit(L, texOf) {
  const body = new THREE.Group(), k = new Kit({ ao: false }), mats = [], one = L.outfit.s !== 'none', A = one ? L.outfit : L.top, c = A.c, s = A.s, bod = BOD, trim = c === '#ffffff' ? P.pink : '#fff';
  const fab = f => { const mat = new THREE.MeshStandardMaterial({ map: texOf(f), roughness: .82, side: THREE.DoubleSide }), zoom = f.p.startsWith('my') || f.p === 'live' ? .72 : 1; mat.userData.own = 1; mats.push(mat); return (geo, rep, par = body) => { const m = new THREE.Mesh(geo, mat); if (rep) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.round(rep[0] * zoom) / 4, u.getY(i) * rep[1] * zoom); } m.castShadow = m.receiveShadow = true; par.add(m); return m; }; };
  const cloth = fab(A), collar = (col = trim, r = .035) => k.add(torus(.115, r, TAU, 24), col, 0, .79, 0, { rx: PI / 2 }), torso = () => cloth(skirt([...bod, [.2, .47]], 0, 0), [3, .9]), hips = f => f(skirt([[.2, .5], [.215, .4], [.2, .32], [.08, .28], [.001, .28]]), [3, .6]);
  let legs = null, legCloth = null, cuff = null, sleeve = 'puff';
  if (s === 'dress') { cloth(skirt([...bod.slice(0), [.24, .42, .3], [.33, .3, .8], [.385, .22, 1]], 10, .06), [4, 1.7]); k.add(torus(.2, .032, TAU, 28), trim, 0, .51, 0, { rx: PI / 2 }); k.add(symGeo('bow', .09, .4, .2), trim, 0, .51, .22, { m: 'gloss' }); hem(k, .385, .22, trim, 22); collar(); }
  if (s === 'gown') { cloth(skirt([...bod, [.3, .42, .3], [.42, .27, .8], [.5, .12, 1], [.53, .04, 1]], 12, .06), [5, 2]); k.add(skirt([[.2, .5], [.3, .44, .3], [.4, .33, 1]], 14, .08), trim); k.add(torus(.2, .035, TAU, 28), P.yellow, 0, .51, 0, { rx: PI / 2, m: 'gold' }); k.add(symGeo('heart', .06, .5, .2), P.rose, 0, .52, .22, { m: 'gloss' }); hem(k, .53, .05, trim, 30); k.add(torus(.13, .035, TAU, 24), P.yellow, 0, .78, 0, { rx: PI / 2, m: 'gold' }); }
  if (s === 'tutu') { cloth(skirt(bod, 0, 0), [3, .8]); for (let i = 0; i < 3; i++) { const g = skirt([[.17, .52 - i * .015], [.33 + i * .03, .5 - i * .045, .6], [.45 + i * .015, .43 - i * .065, 1]], 16 + i, .07); i ? k.add(g, i === 1 ? '#fff' : shade(c, .08)) : cloth(g, [6, .9]); const b = g.clone(); b.index.array.reverse(); const n = b.attributes.normal; for (let q = 0; q < n.array.length; q++) n.array[q] *= -1; k.add(b, '#fff', 0, -.004, 0); } k.add(torus(.195, .03, TAU, 28), trim, 0, .52, 0, { rx: PI / 2 }); sleeve = 'strap'; }
  if (s === 'coat') { cloth(skirt([...bod, [.23, .42], [.29, .28], [.31, .22]], 0, 0), [4, 1.6]); for (let i = 0; i < 3; i++) k.add(ball(.03, 10), P.yellow, 0, .7 - i * .14, .2 + i * .022, { m: 'gloss' }); k.add(torus(.15, .06, TAU, 24), trim, 0, .78, 0, { rx: PI / 2 }); hem(k, .31, .23, trim, 18); sleeve = 'long'; }
  if (s === 'petal') { cloth(skirt(bod, 0, 0), [3, .8]); cloth(skirt([[.19, .5], [.26, .4, .5], [.3, .31, 1]], 8, .04), [4, .7]); for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = (i + j * .5) / 8 * TAU, r = .255 - j * .03; k.add(ball(.15 - j * .025, 14), j ? shade(c, .12) : i % 2 ? shade(c, .06) : c, Math.sin(a) * r, .37 + j * .06, Math.cos(a) * r, { s: [.8, 1.25, .3], ry: a, rx: -.5, order: 'YXZ' }); } k.add(torus(.195, .03, TAU, 28), '#8bd68b', 0, .51, 0, { rx: PI / 2 }); for (let i = 0; i < 5; i++) k.add(ball(.035, 8), P.yellow, Math.sin(i * 1.256) * .04, .52 + Math.cos(i * 1.256) * .04, .215); k.add(ball(.03, 8), '#fff', 0, .52, .23); sleeve = 'strap'; }
  if (s === 'pj') { cloth(skirt([...bod, [.215, .42]], 0, 0), [3, 1]); hips(cloth); legCloth = cloth; k.add(ball(.13, 18), '#fff', 0, .58, .12, { s: [1, 1.2, .75] }); for (let i = 0; i < 2; i++) k.add(ball(.022, 8), P.yellow, 0, .73 - i * .07, .2 + i * .012, { m: 'gloss' }); k.add(ball(.07, 12), '#fff', 0, .36, -.22); collar(trim, .045); sleeve = 'long'; }
  if (!one) {
    torso(); const B = L.bot, c2 = B.c, t2 = c2 === '#ffffff' ? P.pink : '#fff', f2 = fab(B), band = (col = t2) => k.add(torus(.2, .03, TAU, 28), col, 0, .5, 0, { rx: PI / 2 }), flare = (pr, folds, amp, rep, seg = 110) => { const g = skirt(pr, folds, amp, seg); f2(g, rep); k.add(lining(g), shade(c2, -.12)); };
    if (s === 'tee') { collar(); sleeve = 'tee'; }
    if (s === 'puff') { collar(); for (const q of [-1, 1]) k.add(ball(.075, 12), '#fff', q * .075, .775, .125, { s: [1, .45, .7], ry: q * .5 }); k.add(symGeo('bow', .06, .3, .15), P.rose, 0, .745, .2, { m: 'gloss' }); }
    if (s === 'tank') { k.add(torus(.13, .022, TAU, 24), trim, 0, .775, 0, { rx: PI / 2 }); sleeve = 'strap'; }
    if (s === 'sweat') { collar(shade(c, -.08), .05); k.add(torus(.2, .036, TAU, 28), shade(c, -.08), 0, .49, 0, { rx: PI / 2 }); sleeve = 'long'; }
    if (s === 'hood') { collar(shade(c, -.06), .045); k.add(ball(.17, 18), c, 0, .8, -.15, { s: [1.2, .8, .9] }); k.add(rbox(.22, .1, .05, .04), shade(c, -.08), 0, .56, .185); for (const q of [-1, 1]) { k.add(cap(.011, .1, 6), '#fff', q * .05, .7, .2); k.add(ball(.02, 8), '#fff', q * .05, .63, .205); } sleeve = 'long'; }
    if (s === 'frill') { cloth(skirt([[.19, .52], [.25, .47, .5], [.32, .42, 1]], 12, .05), [4, .5]); collar(); k.add(torus(.2, .026, TAU, 28), trim, 0, .52, 0, { rx: PI / 2 }); }
    if (s === 'sailor') { k.add(cyl(.2, .255, .05, .02, 28), '#fff', 0, .745, 0, { s: [1, 1, .95] }); k.add(torus(.215, .013, TAU, 28), P.sky, 0, .775, 0, { rx: PI / 2, s: [1, .95, 1] }); k.add(symGeo('bow', .08, .35, .18), P.rose, 0, .7, .215, { m: 'gloss' }); sleeve = 'tee'; }
    const b = B.s;
    if (b === 'skirt') { flare([[.2, .5], [.27, .4, .4], [.345, .3, .9], [.36, .265, 1]], 11, .07, [4, 1]); band(); }
    if (b === 'pleat') { flare([[.2, .5], [.29, .38, .5], [.335, .3, 1]], 22, .035, [4, .9], 132); band(); }
    if (b === 'maxi') { flare([[.2, .5], [.25, .38, .3], [.31, .2, .8], [.345, .075, 1]], 10, .06, [4, 1.8]); hem(k, .345, .08, t2, 24); band(); }
    if (b === 'tier') { for (let i = 0; i < 3; i++) { const g = skirt([[.19 + i * .045, .5 - i * .075], [.25 + i * .05, .44 - i * .075, .6], [.305 + i * .05, .385 - i * .075, 1]], 14 + i * 2, .05); if (i === 1) k.add(g, t2); else f2(g, [5, .6]); if (i === 2) k.add(lining(g), shade(c2, -.12)); } band(); }
    if (b === 'pants' || b === 'over') { hips(f2); legCloth = f2; band(shade(c2, -.1)); }
    if (b === 'shorts') { hips(f2); cuff = f2; band(shade(c2, -.1)); }
    if (b === 'over') { k.add(rbox(.27, .2, .06, .04), c2, 0, .625, .18); for (const q of [-1, 1]) { k.add(taper([[q * .1, .7, .2], [q * .125, .815, .04], [q * .11, .72, -.19], [q * .09, .52, -.19]], [.026, .026], { seg: 14, sides: 8 }), c2); k.add(ball(.028, 10), P.yellow, q * .1, .69, .215, { m: 'gold' }); } k.add(symGeo('heart', .05, .3, .1), t2, 0, .61, .215); }
  }
  if (L.print !== 'none') { const t = printTex(L.print); if (t) { const pos = [], uv = [], idx = [], C = 10, R = 6; for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const y = lerp(.752, .532, i / R), a = lerp(-.6, .6, j / C), r = bodR(y) + .013; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(j / C, 1 - i / R); if (i < R && j < C) { const q = i * (C + 1) + j, w = q + C + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); } } const m = new THREE.Mesh(surface(pos, uv, idx), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.material.userData.own = 1; m.renderOrder = 1; body.add(m); } }
  body.add(k.build()); return { body, legs, legCloth, cuff, sleeve, mats, cloth, trim, c };
}
export function shoeKit(k, s, sc, skin) { // on one leg; the ground is at -.36
  const foot = (c = sc, m = 'gloss', sx = .95) => k.add(ball(.105, 20), c, 0, -.3, .035, { s: [sx, .62, 1.4], m }), sole = (c = '#fff', h = .3) => k.add(ball(.108, 20), c, 0, -.33, .035, { s: [.95, h, 1.4] });
  if (s === 'shoe') { foot(); sole(); k.add(symGeo('bow', .045, .4, .2), '#fff', 0, -.25, .12, { rx: -.6 }); }
  if (s === 'boot' || s === 'skate') { k.add(cyl(.1, .092, .2, .04), sc, 0, -.32, 0, { m: 'gloss' }); k.add(torus(.095, .028, TAU, 20), '#fff', 0, -.13, 0, { rx: PI / 2 }); foot(); sole(); }
  if (s === 'skate') { for (const x of [-.07, .07]) for (const z of [-.04, .11]) k.add(ball(.042, 12), P.yellow, x, -.335, z, { s: [.6, 1, 1], m: 'gloss' }); k.add(ball(.035, 10), P.rose, 0, -.325, .185, { m: 'gloss' }); }
  if (s === 'sneak') { foot(sc, 'matte'); sole('#fff', .38); k.add(ball(.075, 14), '#fff', 0, -.315, .125, { s: [1.1, .62, .85] }); k.add(cyl(.086, .09, .06, .02, 16), sc, 0, -.27, 0); for (let i = 0; i < 3; i++) k.add(cap(.009, .07, 4), '#fff', 0, -.238 + i * .012, .05 + i * .03, { rz: PI / 2 }); k.add(symGeo('star', .035, .2, .05), P.yellow, .098, -.3, .03, { ry: PI / 2 }); }
  if (s === 'sandal') { sole(sc, .24); k.add(ball(.09, 16), skin, 0, -.3, .04, { s: [.9, .55, 1.35] }); for (const z of [.0, .1]) k.add(torus(.086, .017, TAU, 18), sc, 0, -.305, z, { s: [1, .64, 1] }); for (let i = 0; i < 5; i++) k.add(ball(.022, 8), '#fff', Math.sin(i * 1.256) * .026, -.235, .1 + Math.cos(i * 1.256) * .026); k.add(ball(.02, 8), P.yellow, 0, -.228, .1); }
  if (s === 'ballet') { foot(sc, 'gloss', .88); for (const [y, r] of [[-.2, .5], [-.14, -.5]]) k.add(torus(.074, .011, TAU, 18), sc, 0, y, 0, { rx: PI / 2, rz: r * .5 }); k.add(symGeo('bow', .035, .3, .15), sc, 0, -.1, .07, { m: 'gloss' }); }
  if (s === 'wel') { k.add(cyl(.105, .094, .25, .04), sc, 0, -.32, 0, { m: 'gloss' }); k.add(torus(.1, .02, TAU, 20), P.yellow, 0, -.085, 0, { rx: PI / 2 }); foot(); sole(shade(sc, -.16), .32); }
  if (s === 'slip') { k.add(ball(.115, 18), '#fff', 0, -.295, .04, { s: [1, .7, 1.4] }); sole(sc, .26); for (const x of [-1, 1]) { k.add(cap(.026, .08, 8), '#fff', x * .045, -.19, .09, { rx: -.35, rz: -x * .2 }); k.add(cap(.013, .06, 6), sc, x * .045, -.19, .103, { rx: -.35, rz: -x * .2 }); k.add(ball(.014, 8), '#5b4560', x * .04, -.265, .175); } k.add(ball(.018, 8), P.rose, 0, -.285, .195); }
}
export function sockKit(k, s, sc) {
  if (s === 'short') k.add(cyl(.082, .08, .08, .02), '#fff', 0, -.29, 0);
  if (s === 'high') { k.add(cyl(.081, .077, .2, .02), '#fff', 0, -.3, 0); k.add(torus(.078, .013, TAU, 18), sc, 0, -.1, 0, { rx: PI / 2 }); }
  if (s === 'stripe') for (let i = 0; i < 5; i++) k.add(cyl(.081 - i * .0006, .08, .044, .006, 16), i % 2 ? '#fff' : P.rose, 0, -.3 + i * .04, 0);
  if (s === 'rsock') for (let i = 0; i < 6; i++) k.add(cyl(.081 - i * .0006, .08, .038, .006, 16), RB[i], 0, -.3 + i * .034, 0);
}
const necklace = (n, fn, out = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, f = Math.max(0, Math.cos(a)); fn(Math.sin(a) * (.145 + .05 * f + out), .792 - .085 * f ** 1.5, Math.cos(a) * (.125 + .105 * f + out), i); } };
export const BEADC = ['#ff7fae', '#ffb84d', '#ffdc7d', '#8bd68b', '#9ed3ff', '#b79cff', '#ffffff', '#ff7272'];
function bead3(k, s, c, x, y, z) { // one bead of a necklace she threaded herself
  const o = { m: 'gloss' }; if (s === 'h') k.add(symGeo('heart', .05, .4, .15), c, x, y - .004, z, { ...o, ry: Math.atan2(x, z) }); else if (s === 's') k.add(symGeo('star', .052, .4, .15), c, x, y, z, { ...o, ry: Math.atan2(x, z) }); else if (s === 'c') k.add(rbox(.062, .062, .062, .016), c, x, y, z, { ...o, ry: Math.atan2(x, z) });
  else if (s === 'f') { const a = Math.atan2(x, z), cx = Math.cos(a), sx = Math.sin(a); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU; k.add(ball(.022, 8), c, x + Math.cos(q) * .03 * cx, y + Math.sin(q) * .03, z - Math.cos(q) * .03 * sx, o); } k.add(ball(.02, 8), c === '#ffdc7d' ? '#fff' : '#ffdc7d', x + sx * .012, y, z + cx * .012, o); } else k.add(ball(.036, 12), c, x, y, z, o);
}
export function neckKit(k, n) {
  if (n.startsWith('my:')) { const c = n.slice(3), F = [14, 15, 16, 17, 0, 1, 2, 3, 4]; necklace(18, (x, y, z, i) => { const j = F.indexOf(i), s = j < 0 ? '_' : c[j * 2], col = j < 0 ? null : BEADC[+c[j * 2 + 1]]; if (!col || s === '_') k.add(ball(.016, 6), '#fff', x, y, z, { m: 'gloss' }); else bead3(k, s, col, x, y, z); }, .012); return; }
  if (n === 'beads') necklace(18, (x, y, z, i) => k.add(ball(.03, 10), RB[i % 6], x, y, z, { m: 'gloss' }));
  if (n === 'locket') { necklace(30, (x, y, z) => k.add(ball(.013, 6), P.yellow, x, y, z, { m: 'gold' })); k.add(symGeo('heart', .058, .4, .15), P.rose, 0, .665, .236, { m: 'gloss' }); }
  if (n === 'scarf') { k.add(torus(.135, .062, TAU, 24), P.rose, 0, .8, 0, { rx: PI / 2 }); k.add(taper([[.07, .8, .13], [.12, .69, .21], [.13, .56, .225]], [.062, .05], { flat: .5 }), P.rose); for (let i = 0; i < 3; i++) k.add(ball(.022, 8), '#fff', .1 + i * .03, .53, .23); k.add(torus(.135, .064, TAU, 24), '#fff', 0, .8, 0, { rx: PI / 2, s: [1, 1, .25] }); }
  if (n === 'ribbon') { k.add(symGeo('bow', .13, .4, .2), P.rose, 0, .765, .2, { m: 'gloss' }); k.add(ball(.04, 12), '#ff5f95', 0, .765, .245, { m: 'gloss' }); }
  if (n === 'lei') necklace(13, (x, y, z, i) => { k.add(ball(.052, 10), [P.rose, '#fff', P.yellow, P.lav][i % 4], x, y, z, { s: [1, .7, 1] }); k.add(ball(.022, 8), i % 4 === 2 ? P.rose : '#ffc94f', x * 1.08, y + .02, z * 1.08); }, .025);
  if (n === 'bell') { k.add(torus(.128, .032, TAU, 24), '#ff6f8a', 0, .8, 0, { rx: PI / 2 }); k.add(ball(.052, 14), P.yellow, 0, .745, .16, { m: 'gold' }); k.add(ball(.014, 8), '#5b4560', 0, .715, .195); }
}
export function earKit(k, e) {
  for (const s of [-1, 1]) { const x = s * .5;
    if (e === 'stud') k.add(ball(.036, 10), P.rose, s * .487, -.135, 0, { m: 'gloss' });
    if (e === 'hoop') k.add(torus(.055, .013, TAU, 18), P.yellow, x, -.19, 0, { ry: PI / 2, m: 'gold' });
    if (e === 'estar') k.add(symGeo('star', .068, .3, .1), P.yellow, x + s * .01, -.2, 0, { ry: s * PI / 2, m: 'gloss' });
    if (e === 'eheart') k.add(symGeo('heart', .058, .3, .1), P.rose, x + s * .01, -.2, 0, { ry: s * PI / 2, m: 'gloss' });
    if (e === 'drop') { k.add(cyl(.006, .006, .09, .002, 6), P.yellow, x, -.24, 0, { m: 'gold' }); k.add(ball(.04, 12), P.sky, x, -.265, 0, { s: [1, 1.35, 1], m: 'gloss' }); } }
}
function moreHat(k, h) {
  const dome = (c, a = .42) => k.add(new THREE.SphereGeometry(HR * 1.17, 36, 16, 0, TAU, 0, PI * a), c, 0, .03, -.02, { s: HS });
  if (h === 'tiara') { k.add(torus(.33, .02, PI, 26), P.yellow, 0, .3, .05, { rx: PI / 2 - .5, m: 'gold' }); for (let i = -2; i <= 2; i++) { const a = i * .3, x = Math.sin(a) * .31, z = Math.cos(a) * .31 * .88 + .05, hh = .2 - Math.abs(i) * .05, y = .31 + Math.cos(a) * .16; k.add(cyl(.006, .045, hh, .01, 10), P.yellow, x, y, z, { m: 'gold' }); k.add(ball(i ? .026 : .04, 10), i % 2 ? P.sky : P.rose, x, y + hh + .01, z, { m: 'gloss' }); } }
  if (h === 'band') { k.add(torus(.5, .04, PI, 30), P.rose, 0, -.03, .05, { s: [1.07, 1, 1], m: 'gloss' }); k.add(symGeo('bow', .17, .45, .22), P.rose, .2, .43, .1, { rz: -.3, m: 'gloss' }); k.add(ball(.05, 12), '#fff', .2, .43, .17); }
  if (h === 'clip') { k.add(symGeo('star', .1, .3, .1), P.yellow, .33, .29, .3, { ry: .8, rx: -.5, m: 'gloss' }); k.add(symGeo('heart', .08, .3, .1), P.rose, .43, .11, .25, { ry: 1.05, rx: -.2, m: 'gloss' }); for (let i = 0; i < 5; i++) k.add(ball(.045, 8), '#fff', -.34 + Math.sin(i * 1.256) * .055 * .6, .27 + Math.cos(i * 1.256) * .055, .31 + Math.sin(i * 1.256) * .033); k.add(ball(.036, 8), P.yellow, -.355, .27, .335); }
  if (h === 'beanie') { dome(P.lav); k.add(torus(.5, .062, TAU, 36), '#fff', 0, .16, -.02, { rx: PI / 2, s: [1.05, 1, 1] }); k.add(ball(.12, 14), '#fff', 0, .56, -.02); for (let i = 0; i < 9; i++) k.add(symGeo('star', .035, .1, .03), P.yellow, Math.sin(i * 2.4) * .3, .34 + (i % 3) * .05, Math.cos(i * 2.4) * .3 - .02, { ry: i * 2.4 }); }
  if (h === 'berry') { dome('#ff6f8a', .44); for (let i = 0; i < 26; i++) { const y = .97 - i / 26 * .72, r = Math.sqrt(1 - y * y), a = i * 2.39996; k.add(ball(.02, 6), '#fff3c4', Math.sin(a) * r * .555, y * .5 + .03, Math.cos(a) * r * .52 - .02, { s: [1, 1.4, 1] }); } for (let i = 0; i < 5; i++) k.add(ball(.1, 10), '#79c97e', Math.sin(i * 1.256) * .11, .52, Math.cos(i * 1.256) * .11 - .02, { s: [1, .35, 1] }); k.add(cap(.02, .1, 6), '#5fb56a', 0, .6, -.02, { rz: .2 }); }
  if (h === 'bunny') for (const s of [-1, 1]) { k.add(cap(.075, .36, 12), '#fff', s * .17, .64, 0, { rz: -s * .16 }); k.add(cap(.04, .28, 10), P.pink, s * .17, .64, .045, { rz: -s * .16 }); }
  if (h === 'bear') for (const s of [-1, 1]) { k.add(ball(.135, 16), '#c99b7a', s * .3, .36, .02, { s: [1, 1, .55] }); k.add(ball(.075, 12), '#ffdcc0', s * .3, .36, .065, { s: [1, 1, .5] }); }
  if (h === 'wizard') { k.add(cyl(.56, .56, .05, .02, 44), P.lav, 0, .29, -.03, { rx: -.1 }); k.add(cyl(.02, .36, .72, .05, 30), P.lav, 0, .3, -.03, { rx: -.1, rz: .06 }); k.add(torus(.335, .04, TAU, 30), P.yellow, 0, .38, -.045, { rx: PI / 2 - .1, m: 'gold' }); k.add(symGeo('star', .1, .25, .08), P.yellow, 0, .56, .2, { rx: -.5, m: 'gloss' }); k.add(symGeo('moon', .06, .2, .05), '#fff', .17, .47, .23, { rx: -.45, ry: .5 }); }
  if (h === 'phones') { k.add(torus(.475, .032, PI, 30), P.lav, 0, -.03, 0, { s: [1.05, 1.02, 1] }); for (const s of [-1, 1]) { k.add(ball(.17, 16), P.pink, s * .53, -.05, 0, { s: [.5, 1, 1], m: 'gloss' }); k.add(symGeo('heart', .07, .2, .06), '#fff', s * .62, -.05, 0, { ry: s * PI / 2 }); } }
}
function moreGlass(k, h) {
  if (!['petal', 'kit', 'big'].includes(h)) return false; const z = .43, y = -.06, c = { petal: P.lav, kit: P.rose, big: P.mint }[h];
  for (const s of [-1, 1]) { const x = s * .165, o = { ry: s * .3, m: 'gloss' };
    if (h === 'petal') { k.add(torus(.095, .02, TAU, 24), c, x, y, z, o); for (let i = 0; i < 7; i++) k.add(ball(.042, 8), i % 2 ? P.pink : '#fff', x + Math.cos(i / 7 * TAU) * .135 * Math.cos(.3), y + Math.sin(i / 7 * TAU) * .135, z - .02 - s * Math.cos(i / 7 * TAU) * .135 * Math.sin(.3) * 1); }
    if (h === 'kit') { k.add(torus(.11, .024, TAU, 24), c, x, y, z, { ...o, s: [1.12, .8, 1] }); k.add(cyl(.004, .05, .1, .01, 4), c, s * .285, y + .06, z - .045, { rz: -s * .75, m: 'gloss' }); k.add(ball(.02, 8), '#fff', s * .31, y + .1, z - .05); }
    if (h === 'big') { k.add(torus(.135, .03, TAU, 28), c, x * 1.05, y, z + .005, o); }
    k.add(cap(.014, .3, 6), c, s * .4, y + .03, .26, { rx: PI / 2, ry: s * .42 }); }
  k.add(cap(.014, .1, 6), c, 0, y + .02, z + .05, { rz: PI / 2 }); return true;
}
function moreBack(k, h) {
  if (h === 'drag') for (const s of [-1, 1]) { for (const [x, y, r, q] of [[.36, .9, .2, .75], [.42, .72, .17, .25], [.33, .56, .13, -.3]]) k.add(ball(r, 16), '#8fdcb6', s * x, y, -.27, { s: [1.5, .8, .12], rz: s * q, ry: s * .3 }); k.add(taper([[s * .14, .68, -.2], [s * .34, .98, -.27], [s * .6, 1.06, -.3]], [.035, .012]), '#5fbf97'); k.add(taper([[s * .14, .68, -.2], [s * .5, .7, -.28], [s * .66, .78, -.3]], [.03, .012]), '#5fbf97'); }
  if (h === 'ted') { k.add(ball(.19, 18), '#c99b7a', 0, .6, -.3, { s: [1, 1.1, .75] }); k.add(ball(.14, 18), '#c99b7a', 0, .86, -.33); for (const s of [-1, 1]) { k.add(ball(.055, 10), '#c99b7a', s * .1, .97, -.33); k.add(ball(.06, 10), '#c99b7a', s * .2, .66, -.33); k.add(ball(.065, 10), '#c99b7a', s * .13, .44, -.34); k.add(ball(.016, 6), '#46303c', s * .05, .88, -.455); k.add(torus(.13, .024, PI, 18), '#a87f6a', s * .13, .68, -.06, { ry: PI / 2 }); } k.add(ball(.06, 10), '#ffe9d2', 0, .83, -.44); k.add(ball(.02, 6), '#46303c', 0, .845, -.495); k.add(symGeo('heart', .05, .2, .08), P.rose, 0, .6, -.45, { ry: PI }); }
  if (h === 'tail') { k.add(taper([[0, .38, -.17], [0, .42, -.42], [0, .66, -.6], [0, .93, -.52]], t => .05 + Math.sin(t * PI) * .12, { seg: 20, sides: 14 }), '#ffb27a'); k.add(ball(.1, 14), '#fff', 0, .95, -.5, { s: [1, 1.2, 1] }); }
  if (h === 'jet') { for (const s of [-1, 1]) { k.add(cyl(.095, .095, .36, .04, 18), P.sky, s * .11, .44, -.3, { m: 'gloss' }); k.add(cyl(.02, .095, .14, .03, 18), P.rose, s * .11, .8, -.3, { m: 'gloss' }); k.add(cyl(.06, .1, .08, .02, 16), '#d5dcea', s * .11, .38, -.3, { m: 'gold' }); k.add(ball(.07, 10), P.yellow, s * .11, .31, -.3, { s: [1, 1.6, 1], m: 'glow' }); k.add(torus(.13, .024, PI, 18), '#fff', s * .13, .68, -.06, { ry: PI / 2 }); } k.add(symGeo('star', .07, .2, .06), P.yellow, 0, .62, -.4, { ry: PI }); }
}
function moreHand(k, h) {
  if (h === 'teddy') { k.add(ball(.11, 14), '#c99b7a', 0, -.02, .02, { s: [1, 1.1, .85] }); k.add(ball(.095, 14), '#c99b7a', 0, .15, .02); for (const s of [-1, 1]) { k.add(ball(.04, 8), '#c99b7a', s * .075, .225, .02); k.add(ball(.045, 8), '#c99b7a', s * .1, -.09, .05); k.add(ball(.012, 6), '#46303c', s * .035, .17, .105); } k.add(ball(.04, 8), '#ffe9d2', 0, .135, .1); k.add(ball(.014, 6), '#46303c', 0, .145, .136); k.add(symGeo('bow', .05, .3, .12), P.rose, 0, .075, .1, { m: 'gloss' }); }
  if (h === 'lolly') { k.add(cyl(.014, .014, .34, .004, 8), '#fff', 0, -.08); k.add(cyl(.15, .15, .05, .02, 28), P.pink, 0, .37, -.025, { rx: PI / 2, m: 'gloss' }); for (let i = 0; i < 3; i++) k.add(torus(.035 + i * .042, .014, TAU, 22), ['#fff', P.rose, '#fff'][i], 0, .37, .03, { m: 'gloss' }); k.add(symGeo('bow', .05, .3, .12), P.sky, 0, .2, .03, { m: 'gloss' }); }
  if (h === 'umb') { k.add(cyl(.012, .012, 1.42, .004, 8), '#fff', 0, -.1); k.add(torus(.04, .012, PI, 10), '#fff', .04, -.1, 0, { rz: PI }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.add(new THREE.SphereGeometry(.62, 6, 10, a, TAU / 8 + .01, 0, PI * .36), i % 2 ? P.rose : '#fff', 0, .86, 0, { s: [1, .75, 1] }); k.add(ball(.035, 8), i % 2 ? '#fff' : P.rose, Math.sin(a) * .56, 1.06, Math.cos(a) * .56); } k.add(ball(.035, 8), P.yellow, 0, 1.35, 0); }
  if (h === 'purse') { k.add(rbox(.22, .17, .1, .05), P.lav, 0, -.2, .02, { m: 'gloss' }); k.add(rbox(.23, .07, .11, .03), P.pink, 0, -.14, .02, { m: 'gloss' }); k.add(torus(.07, .014, PI, 14), '#fff', 0, -.11, .02); k.add(symGeo('heart', .035, .2, .06), P.yellow, 0, -.17, .08, { m: 'gold' }); }
  if (h === 'brush') { k.add(cyl(.02, .016, .36, .008, 10), '#e9b679', 0, -.1); k.add(cyl(.026, .024, .07, .008, 10), '#d5dcea', 0, .26, 0, { m: 'gold' }); k.add(ball(.045, 12), P.rose, 0, .37, 0, { s: [.9, 1.5, .9], m: 'gloss' }); k.add(ball(.02, 8), P.rose, .05, .3, .02, { m: 'gloss' }); }
}
const hem = (k, r, y, c, n) => { for (let i = 0; i < n; i++) k.add(ball(r * 3.3 / n, 8), c, Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r); };

export function hatKit(k, h) {
  moreHat(k, h);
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
  if (moreGlass(k, h)) return;
  const z = .43, y = -.06, c = { round: P.sky, heart: P.rose, star: P.yellow, cool: '#4b3b52' }[h]; if (!c) return;
  for (const s of [-1, 1]) { const x = s * .165; if (h === 'round') k.add(torus(.115, .02, TAU, 28), c, x, y, z, { ry: s * .3, m: 'gloss' }); else if (h === 'cool') k.add(rbox(.27, .19, .05, .07), c, x, y, z + .01, { ry: s * .32, m: 'gloss' }); else { const G = new THREE.Shape(); const q = symGeo(h, .165, .22, .1); k.add(q, c, x, y, z + .015, { ry: s * .32, m: 'gloss' }); k.add(symGeo(h, .115, .22, .05), shade(c, .14), x + s * .006, y, z + .032, { ry: s * .32, m: 'gloss' }); } k.add(cap(.014, .3, 6), c, s * .4, y + .03, .26, { rx: PI / 2, ry: s * .42 }); }
  k.add(cap(.014, .1, 6), c, 0, y + .02, z + .05, { rz: PI / 2 });
}
export function backKit(k, h) {
  moreBack(k, h);
  if (h === 'wing') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(ball(.2 - i * .022, 16), i % 2 ? '#fff' : '#fdeef6', s * (.2 + i * .1), .72 + i * .075 - (i > 2 ? .05 : 0), -.25 - i * .015, { s: [.85, 1.6, .32], rz: -s * (1.25 - i * .22) });
  if (h === 'fly') for (const s of [-1, 1]) { for (const [x, y, r, c, q] of [[.33, .88, .3, P.lav, .5], [.27, .52, .22, P.pink, -.35]]) { k.add(ball(r, 22), c, s * x, y, -.27, { s: [1, 1.12, .13], rz: -s * q, ry: s * .25, m: 'gloss' }); k.add(ball(r * .55, 16), '#fff', s * (x + .04), y + .02, -.29, { s: [1, 1.1, .16], rz: -s * q, ry: s * .25, m: 'gloss' }); } }
  if (h === 'cape') { const pos = [], uv = [], idx = [], C = 24, R = 10; for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const t = i / R, a = (95 + j / C * 170) * deg, r = lerp(.17, .5, t ** .8) * (1 + .06 * Math.cos(a * 12) * t); pos.push(Math.sin(a) * r, .8 - t * .62, Math.cos(a) * r - .03 - t * .06); uv.push(0, 0); if (i < R && j < C) { const q = i * (C + 1) + j, w = q + C + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); } } const g = surface(pos, uv, idx), b = surface(pos, uv, [...idx].reverse()); k.add(g, P.rose); k.add(b, P.yellow); k.add(ball(.05, 12), P.yellow, 0, .78, .17, { m: 'gold' }); }
  if (h === 'bag') { k.add(rbox(.38, .42, .2, .1), P.mint, 0, .62, -.3); k.add(rbox(.26, .16, .08, .05), P.yellow, 0, .52, -.42); k.add(symGeo('heart', .07, .4, .15), P.rose, 0, .72, -.41, { m: 'gloss' }); for (const s of [-1, 1]) k.add(torus(.13, .024, PI, 18), shade(P.mint, -.1), s * .13, .68, -.06, { ry: PI / 2 }); }
}
export function handKit(k, h) { // held in the hand at the origin, pointing up
  moreHand(k, h);
  if (h === 'wand') { k.add(cyl(.018, .018, .42, .005, 10), '#fff', 0, -.08); k.add(symGeo('star', .14, .4, .16), P.yellow, 0, .42, 0, { m: 'gloss' }); k.add(taper([[0, .3, 0], [.1, .22, .02], [.14, .06, .02]], [.025, .015]), P.rose); }
  if (h === 'ice') { k.add(cyl(.085, .015, .2, .015, 18), '#e9b679', 0, -.05); k.add(ball(.1, 18), P.pink, 0, .19, 0, { m: 'gloss' }); k.add(ball(.075, 16), P.cream, 0, .3, 0, { m: 'gloss' }); k.add(ball(.028, 10), '#ff5f7f', 0, .38, 0, { m: 'gloss' }); }
  if (h === 'up') { k.add(cyl(.006, .006, .8, .002, 6), '#fff', 0, 0); k.add(ball(.22), P.rose, 0, 1.02, 0, { m: 'gloss', s: [1, 1.15, 1], top: P.pink }); k.add(cyl(.01, .035, .05, .01, 10), P.rose, 0, .74); }
  if (h === 'rose') { k.add(cyl(.013, .013, .34, .004, 8), '#79c97e', 0, -.1); for (let i = 0; i < 6; i++) k.add(ball(.06, 10), P.rose, Math.sin(i * 1.047) * .075, .3 + Math.cos(i * 1.047) * .075, 0); k.add(ball(.055, 10), P.yellow, 0, .3, .03); k.add(ball(.05, 10), '#8bd68b', .05, .08, 0, { s: [1.3, .5, .8] }); }
}
export const single = (fn, h) => { const k = new Kit({ ao: false }); fn(k, h); return k.build(); };

// ---------- the person ----------
export const newLook = (o = {}) => fixLook({ skin: SKIN[1], eye: '#8a5a44', hair: { s: 'bob', c: HAIRC[0], tip: null }, outfit: { s: 'dress', c: COLORS[0], p: 'dot', c2: '#8fcbff' }, shoe: { s: 'shoe', c: '#ff8fbd' }, hat: 'none', glass: 'none', back: 'none', hand: 'none', ...o });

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
  free() { for (const e in this.fc) { this.fc[e].t?.dispose(); this.fc[e].c.width = 0; } this.root.parent?.remove(this.root); dispose(this.root); dispose(this.head); }
  set(look, img = this.img) {
    const old = this.look; this.look = fixLook(JSON.parse(JSON.stringify(look))); this.img = img; const L = this.look, ch = k => !old || JSON.stringify(old[k]) !== JSON.stringify(L[k]);
    const skinCh = ch('skin'), swap = (key, parent, make) => { if (this[key]) dispose(this[key]); this[key] = make(); if (this[key]) parent.add(this[key]); };
    if (skinCh) swap('skull', this.head, () => { const k = new Kit({ ao: false }), s = L.skin; k.add(ball(HR, 40), s, 0, 0, 0, { s: HS }); for (const q of [-1, 1]) k.add(ball(.085, 16), s, q * .455, -.06, -.01, { s: [.6, 1, .8] }); k.add(cyl(.1, .11, .14, .02), shade(s, -.06), 0, -.5, 0); return k.build(); });
    if (ch('hair') || ch('hat')) swap('hairG', this.head, () => buildHair(L));
    if (ch('hat')) swap('hatG', this.head, () => L.hat === 'none' ? null : single(hatKit, L.hat)); if (this.hatG) this.hatG.position.y = L.hair.s === 'curl' ? .1 : 0;
    if (ch('glass')) swap('glassG', this.head, () => L.glass === 'none' ? null : single(glassKit, L.glass));
    if (ch('back')) swap('backG', this.body, () => L.back === 'none' ? null : single(backKit, L.back));
    if (ch('neck')) swap('neckG', this.body, () => L.neck === 'none' ? null : single(neckKit, L.neck)); if (ch('ear')) swap('earG', this.head, () => L.ear === 'none' ? null : single(earKit, L.ear));
    if (skinCh || ch('outfit') || ch('top') || ch('bot') || ch('sock') || ch('print') || ch('shoe') || this._img !== img) {
      this._img = img; const texOf = f => f.p === 'live' && this.liveTex ? this.liveTex : patternTexture(f.p, f.c, f.p.startsWith('my') ? cloths.get(f.p.slice(3)) || (f === L.outfit ? img : null) || null : null);
      if (this.outG) dispose(this.outG); const o = buildOutfit(L, texOf); this.outG = o.body; this.body.add(o.body);
      this.legs.forEach(g => { [...g.children].forEach(dispose); const k = new Kit({ ao: false }), sh = L.shoe.s, bare = !o.legCloth; if (o.legCloth) o.legCloth(cap(.088, .18, 14).clone(), [1, 1], g).position.y = -.14; else k.add(cap(.072, .18, 14), L.skin, 0, -.14, 0); if (o.cuff) o.cuff(cyl(.096, .107, .13, .02, 18).clone(), [1, .4], g).position.y = -.085; if (bare && !['boot', 'wel', 'skate'].includes(sh)) sockKit(k, L.sock, L.shoe.c); shoeKit(k, sh, L.shoe.c, L.skin); g.add(k.build()); });
      this.arms.forEach((g, i) => { [...g.children].forEach(dispose); const s = i ? 1 : -1, k = new Kit({ ao: false }); k.add(taper([[0, 0, 0], [s * .1, -.13, 0], [s * .15, -.29, .02]], [.062, .055], { seg: 12 }), o.sleeve === 'long' ? o.c : L.skin); k.add(ball(.068, 16), L.skin, s * .155, -.31, .02); if (o.sleeve === 'long') k.add(torus(.06, .028, TAU, 18), o.trim, s * .15, -.26, .02, { rx: PI / 2, ry: s * .2 }); g.add(k.build()); if (o.sleeve === 'puff') { const m = o.cloth(ball(.105, 18).clone(), [1.5, .7], g); m.position.set(s * .025, -.02, 0); } if (o.sleeve === 'tee') { const m = o.cloth(taper([[0, .015, 0], [s * .05, -.05, 0], [s * .095, -.12, 0]], [.085, .09], { seg: 10, sides: 16 }), [1.4, .4], g); } if (o.sleeve === 'strap') { const b = new Kit({ ao: false }); b.add(ball(.05, 12), o.trim, 0, .03, 0); g.add(b.build()); } }); this.handG = null; this.reHand = 1;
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
    let bob = Math.sin(t * 2.2) * .008, A = [-.06, .06], fwd = [0, 0], L = [0, 0], Lz = [0, 0], tilt = Math.sin(t * 1.1) * .035, ry = 0;
    const hold = this.look.hand !== 'none', up = (i, y) => { const n = Math.hypot(.82, y, .5); fwd[i] = Math.atan2(-.5, -y); A[i] = (i ? 1 : -1) * (Math.asin(.82 / n) - .464); }; // a hand up, out to the side and a little in front: straight up it would be lost inside her big head
    if (this.act === 'walk') { const w = Math.sin(t * 9); L = [w * .7, -w * .7]; fwd = [-w * .6, w * .6]; bob = Math.abs(Math.cos(t * 9)) * .05; tilt = Math.sin(t * 9) * .03; }
    else if (this.act === 'cheer') { bob = Math.abs(Math.sin(t * 8)) * .16; const w = Math.sin(t * 16) * .2; up(0, .42 + w); up(1, .42 - w); tilt = Math.sin(t * 8) * .09; ry = Math.sin(t * 4) * .2; }
    else if (this.act === 'wave') { up(1, .38 + Math.sin(t * 11) * .36); tilt = -.09; bob = Math.abs(Math.sin(t * 5)) * .03; }
    else if (this.act === 'sit') { const k = this.sway || 0; L = [-1.5 + k, -1.5 - k]; A = [-.22, .22]; tilt = Math.sin(t * 1.2) * .04; }
    else if (this.act === 'swing') { const k = -1.3 + (this.sway || 0) * .6; L = [k, k]; fwd = [-.1, -.1]; A = [-.33, .33]; tilt = 0; bob = 0; } // a hand on each rope
    else if (this.act === 'grip') { L = [-1.5, -1.5]; fwd = [-1.18, -1.18]; A = [.46, -.46]; tilt = 0; bob = 0; } // both hands on a handle in front of her
    else if (this.act === 'whee') { L = [-1.5, -1.5]; const w = Math.sin(t * 15) * .14; up(0, .6 + w); up(1, .6 - w); bob = 0; }
    else if (this.act === 'swim') { const w = Math.sin(t * 6); fwd = [-1.7 + w * .8, -1.7 - w * .8]; A = [-.25, .25]; L = [.3 + w * .3, .3 - w * .3]; bob = Math.sin(t * 3) * .03; tilt = 0; }
    else if (this.act === 'dig') { const w = Math.sin(t * 7); fwd = [-.95 + w * .45, -.95 - w * .45]; A = [.1, -.1]; tilt = Math.sin(t * 3.5) * .05; }
    else if (this.act === 'eat') { fwd[0] = -1.72 + Math.sin(t * 7) * .22; A[0] = .74; tilt = Math.sin(t * 7) * .03; }
    else if (this.act === 'hug') { fwd = [-1.4, -1.4]; A = [.4, -.4]; tilt = .1; }
    else if (this.act === 'knock') { fwd[0] = -1.55 + Math.sin(t * 17) * .3; A[0] = .1; }
    else if (this.act === 'pet') { fwd[0] = -1.15 + Math.sin(t * 6) * .3; A[0] = .15; tilt = .08; }
    else if (this.act === 'ride') { fwd = [-1, -1]; A = [-.3, .3]; }
    else if (this.act === 'scoot') { fwd = [-1.25, -1.25]; A = [-.18, .18]; tilt = .04; bob = 0; if (this.speed > 1) L[1] = Math.max(0, Math.sin(t * 5.5)) * .6; }
    else if (this.act === 'pedal') { const s = this.speed > 1 ? Math.sin(t * 11) * .45 : 0; fwd = [-1.25, -1.25]; A = [-.18, .18]; L = [-.95 + s, -.95 - s]; tilt = .05; bob = 0; }
    else if (this.act === 'saddle') { fwd = [-1.1, -1.1]; A = [.25, -.25]; L = [-.3, -.3]; Lz = [-1.1, 1.1]; bob = 0; }
    else if (this.act === 'lie') { A = [-.2, .2]; bob = 0; tilt = 0; }
    else if (this.act === 'net') { const n = this.net || {}, f = n.f ?? -1.2; fwd = [f, f]; A = [.5 + (n.a || 0), -.5 - (n.a || 0)]; tilt = 0; bob = n.bob || 0; } // both hands on a pole, swung from over her head
    else if (this.act === 'aim') { const n = this.aim || {}, i = n.i | 0; fwd[i] = n.f ?? -1; A[i] = n.a ?? 0; tilt = .05; bob = 0; } // one hand reaches for a point: see the pet brush
    else if (this.act === 'climb') { const w = Math.sin(t * 8); fwd = [-2 + w * .5, -2 - w * .5]; A = [-.12, .12]; L = [-.5 + w * .5, -.5 - w * .5]; bob = 0; tilt = w * .04; } // hand over hand up a ladder
    else if (this.act === 'pose') { A = [-.55, .55]; tilt = Math.sin(t * 1.4) * .06; ry = Math.sin(t * .8) * .06; }
    if (this.low) L = [-1.5, -1.5];
    if (hold && !['cheer', 'whee', 'scoot', 'pedal', 'saddle', 'swing', 'grip', 'net', 'climb'].includes(this.act)) { if (this.act !== 'wave') { fwd[1] = fwd[1] * .2 - .85; A[1] = .12; } }
    if (this.carry && !['cheer', 'whee', 'scoot', 'pedal', 'saddle', 'swing', 'grip', 'net', 'climb', 'swim'].includes(this.act)) { fwd[1] = this.carry.f; A[1] = this.carry.a || 0; } // an umbrella or a kite string while she walks about
    const k = Math.min(1, dt * 14), go = (o, p, v) => { o.rotation[p] += (v - o.rotation[p]) * k; };
    this.arms.forEach((a, i) => { const w = this.act === 'cheer' || this.act === 'whee' || (i ? this.act === 'wave' : this.act === 'eat') ? 1.25 : 1; let r = a.userData.r || 1; if (w === 1 && r === 1) return; r += (w - r) * k; if (w === 1 && r < 1.005) r = 1; a.userData.r = a.scale.y = r; }); // a happy stretch
    go(la, 'z', A[0]); go(ra, 'z', A[1]); go(la, 'x', fwd[0]); go(ra, 'x', fwd[1]); go(ll, 'x', L[0]); go(rl, 'x', L[1]); go(ll, 'z', Lz[0]); go(rl, 'z', Lz[1]); go(this.head, 'z', tilt); go(b, 'y', ry); b.position.y += (bob - b.position.y) * k;
    if (this.handG) this.handG.rotation.x = -ra.rotation.x; 
    if (this.actT !== undefined) { this.actT -= dt; if (this.actT <= 0) { this.actT = undefined; this.act = this.rest || 'idle'; this.expr = this.lock || 'smile'; } }
    this.blinkAt -= dt; if (this.blinkAt < 0) this.blinkAt = rnd(2, 5);
    this.show(this.expr === 'smile' && this.blinkAt < .13 ? 'closed' : this.expr);
  }
}
function dispose(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.userData.own) m.material.dispose(); } }); o.parent?.remove(o); }
