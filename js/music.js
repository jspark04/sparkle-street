// The town band. Five little written tunes, played by instruments that are computed once at start-up (no audio files).
const SR = 32000, TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12), rand = (a, b) => a + Math.random() * (b - a);

// ---------- instruments: each returns one recorded note ----------
const buf = s => new Float32Array(Math.floor(s * SR));
function partial(d, f, amp, decay, phase = 0) { // a ringing sine that dies away over `decay` seconds
  if (f > SR * .46) return; const w = TAU * f / SR, r = Math.exp(-1 / (decay * SR)), c = 2 * r * Math.cos(w), r2 = r * r; let y1 = amp * Math.sin(phase - w) / r, y2 = amp * Math.sin(phase - 2 * w) / r2;
  for (let i = 0; i < d.length; i++) { const y = c * y1 - r2 * y2; d[i] += y; y2 = y1; y1 = y; }
}
function puff(d, amp, len, f, q = .7) { // a short breath of filtered noise: hammers, mallets, fingers
  const w = TAU * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0, n = Math.min(d.length, len * 6 * SR); i < n; i++) { const x = Math.random() * 2 - 1, y = b * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] += y * amp * Math.exp(-i / (len * SR)); }
}
function finish(d, peak = .8, a = .002, z = .06) { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); const A = a * SR, Z = z * SR, n = d.length; for (let i = 0; i < n; i++) d[i] *= peak / m * Math.min(1, i / A) * Math.min(1, (n - i) / Z); return d; }
const MAKE = {
  uke(n) { // plucked nylon string: a burst of noise circulating in a loop, then a small wooden body
    const d = buf(2), P = SR / hz(n), s = .42, D = P - s, L = Math.floor(D - .3), fr = D - L, c = (1 - fr) / (1 + fr), keep = Math.exp(-6.9 * P / SR / (3.1 - (n - 55) * .055)), line = new Float32Array(L); let lp = 0;
    for (let i = 0; i < L; i++) { lp += .42 * (Math.random() * 2 - 1 - lp); line[i] = lp; } const src = line.slice(), pk = Math.max(1, Math.round(L * .22)); let mean = 0; for (let i = 0; i < L; i++) { line[i] = src[i] - src[(i + pk) % L] * .85; mean += line[i] / L; } for (let i = 0; i < L; i++) line[i] -= mean;
    let j = 0, prev = 0, ax = 0, ay = 0; for (let i = 0; i < d.length; i++) { const x = line[j], f = ((1 - s) * x + s * prev) * keep; prev = x; const y = c * f + ax - c * ay; ax = f; ay = y; line[j] = y; j = (j + 1) % L; d[i] = x; }
    const dry = d.slice(); for (const [f, q, g] of [[245, 3, .5], [430, 4, .35], [900, 2, .2]]) { const w = TAU * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = dry[i], y = b * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] += y * g; } }
    return finish(d);
  },
  keys(n) { const d = buf(3.4), f = hz(n), T = 2.3 * 2 ** ((60 - n) / 26); for (const dt of [.9996, 1.0005]) for (let k = 1; k < 9; k++) partial(d, f * dt * k * Math.sqrt(1 + .0004 * k * k), k ** -1.5 * (k % 7 ? 1 : .3), T / (1 + (k - 1) * .55), rand(0, .6)); puff(d, .22, .012, 520); return finish(d, .8, .005); },
  box(n) { const d = buf(2.6), f = hz(n), T = .95 * 2 ** ((76 - n) / 30); partial(d, f, 1, T); partial(d, f * 1.0016, .35, T * 1.2); partial(d, f * 2.003, .16, T * .5); partial(d, f * 4.02, .2, T * .18); partial(d, f * 6.7, .09, T * .08); puff(d, .1, .003, 3800); return finish(d, .8, .001); },
  marimba(n) { const d = buf(1.5), f = hz(n), T = .4 * 2 ** ((72 - n) / 22); partial(d, f, 1, T); partial(d, f * 3.94, .2, T * .22); partial(d, f * 9.3, .05, T * .07); puff(d, .3, .008, 700); return finish(d, .8, .0015); },
  bass(n) { const d = buf(1.8), f = hz(n); [1, .7, .36, .16, .06].forEach((a, i) => partial(d, f * (i + 1), a, .75 / (1 + i * .7), i * .5)); puff(d, .16, .01, 600); return finish(d, .8, .006); },
  flute(n) { const d = buf(3), f = hz(n); let ph = 0, nz = 0; for (let i = 0; i < d.length; i++) { const t = i / SR, vib = Math.sin(TAU * 5.1 * t) * Math.min(1, Math.max(0, t - .22) * 2.4); ph += TAU * f * (1 + vib * .0045) / SR; nz += .25 * (Math.random() * 2 - 1 - nz); d[i] = (Math.sin(ph) + .24 * Math.sin(2 * ph + .4) + .09 * Math.sin(3 * ph) + .02 * Math.sin(4 * ph) + nz * (.05 + .3 * Math.exp(-t * 30))) * (1 + vib * .07); } return finish(d, .8, .03, .1); },
  pad(n) { // strings: every overtone is a small crowd of slightly different pitches; each fits the loop exactly, so it never clicks
    const d = buf(4), f = hz(n); for (let k = 1; k < 9; k++) { if (f * k > 5200) break; for (let v = -3; v < 4; v++) { const g = Math.round(f * k * (1 + v * .0016 + rand(-.0004, .0004)) * 4) / 4, w = TAU * g / SR, c = 2 * Math.cos(w), p = rand(0, TAU), a = k ** -1.5 * Math.exp(-v * v / 5); let y1 = a * Math.sin(p - w), y2 = a * Math.sin(p - 2 * w); for (let i = 0; i < d.length; i++) { const y = c * y1 - y2; d[i] += y; y2 = y1; y1 = y; } } }
    let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= .8 / m; return d;
  },
  shaker() { const d = buf(.16); puff(d, 1, .024, 6800, .8); return finish(d, .8, .012); },
  kick() { const d = buf(.35); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; ph += TAU * (52 + 60 * Math.exp(-t * 38)) / SR; d[i] = Math.sin(ph) * Math.exp(-t * 13); } return finish(d, .8, .004); },
  rim() { const d = buf(.14); partial(d, 1720, .6, .012); partial(d, 860, .5, .018); puff(d, .4, .006, 2400); return finish(d, .8, .001); },
};
// name: [lowest, highest] recorded note, loudness, left-right place, echo, how long it rings after release
const BAND = { uke: [54, 78, .72, -.28, .16, .35], keys: [48, 84, .34, .16, .24, .5], box: [66, 96, .20, .3, .42, 1.2], marimba: [60, 87, .36, .08, .22, .6], bass: [33, 57, .40, 0, .04, .12], flute: [60, 87, .20, -.1, .4, .14], pad: [48, 78, .072, 0, .5, .9], shaker: [0, 0, .30, .4, .1, .1], kick: [0, 0, .30, 0, .03, .3], rim: [0, 0, .16, -.35, .3, .1] };
const rec = {}, KEY = (i, n) => { const [lo, hi] = BAND[i]; return Math.min(hi, lo + Math.max(0, Math.round((n - lo) / 3)) * 3); };
let made; export function rehearse() { // record every instrument, a note at a time, so nothing on screen stutters
  return made ||= (async () => { let t = performance.now(); for (const i in BAND) for (let n = BAND[i][0]; n <= BAND[i][1]; n += 3) { rec[i + n] = MAKE[i](n); if (performance.now() - t > 30) { await new Promise(r => setTimeout(r, 0)); t = performance.now(); } } })();
}

// ---------- the tunes ----------
// Melody: note/length in eighth-notes, "-" is a rest, "|" ends a bar. Chords: one or two to a bar.
const SONGS = {
  stroll: { bpm: 100, bar: 8, swing: .16, comp: 'pick',
    A: ['F | Am7 | Bb | C | F | Dm7 | Gm7 C7 | F', 'C5/3 A4 C5/2 D5/2 | C5/4 A4/2 -/2 | Bb4/3 D5 F5/2 D5/2 | C5/6 -/2 | C5/3 A4 C5/2 F5/2 | E5/2 D5/2 A4/2 -/2 | Bb4/2 D5/2 E5/2 C5/2 | F5/6 -/2'],
    Z: ['F | Am7 | Bb | C | F | Dm7 | Gm7 C7 | F', 'C5/3 A4 C5/2 D5/2 | C5/4 A4/2 -/2 | Bb4/3 D5 F5/2 D5/2 | C5/6 -/2 | C5/3 A4 C5/2 F5/2 | E5/2 D5/2 A4/2 -/2 | Bb4/2 A4/2 G4/2 E4/2 | F4/6 -/2'],
    B: ['Bb | C | Am7 | Dm7 | Bb | Gm7 | C7sus | C7', 'D5/2 F5/2 F5/3 D5 | E5/2 G5/2 G5/4 | E5/2 C5/2 E5/3 C5 | D5/4 A4/2 -/2 | D5/2 F5/2 F5/3 D5 | Bb4/2 D5/2 G5/2 F5/2 | F5/4 D5/2 F5/2 | E5/6 -/2'],
    I: ['F | Bb | F | C7', ''], form: ['I . bc', 'A marimba bcs', 'Z marimba bcsf', 'B flute bcpsk', 'Z marimba bcpskfh', 'I . bcpsf', 'A flute bcpsk', 'Z flute bcpskfh', 'B marimba bcpsk', 'Z box bcpf'] },
  carousel: { bpm: 132, bar: 6, swing: 0, comp: 'waltz',
    A: ['G | D/F# | Em7 | C | G | Bm7 | Am7 | D7', 'B4/4 D5/2 | A4/4 F#4/2 | G4/2 B4/2 E5/2 | D5/4 C5/2 | B4/4 D5/2 | F#5/4 D5/2 | E5/2 C5/2 A4/2 | D5/6'],
    Z: ['G | D/F# | Em7 | C | G | Bm7 | D7 | G', 'B4/4 D5/2 | A4/4 F#4/2 | G4/2 B4/2 E5/2 | D5/4 C5/2 | B4/4 D5/2 | F#5/4 D5/2 | C5/2 A4/2 F#4/2 | G4/6'],
    B: ['C | D | Bm7 | Em | Am7 | D7 | G | D7', 'E5/2 G5/4 | F#5/2 A5/4 | F#5/2 D5/2 F#5/2 | E5/4 B4/2 | C5/2 E5/2 A5/2 | G5/2 F#5/2 E5/2 | D5/6 | -/2 D5/2 C5/2'],
    I: ['G | C | G | D7', ''], form: ['I . bc', 'A box bc', 'Z box bcp', 'B flute bcps', 'Z marimba bcpsf', 'I . bcps', 'A keys bcps', 'Z flute bcpsfh', 'B box bcp', 'Z box bcph'] },
  boutique: { bpm: 108, bar: 8, swing: .12, comp: 'bounce',
    A: ['Dmaj7 | Bm7 | Em7 | A7 | D6 | F#m7 | Em7 A7 | D6', 'F#5 - D5 F#5/2 - A5/2 | F#5/2 D5/2 B4/2 -/2 | E5 - G5 E5/2 - D5/2 | C#5/4 A4/2 -/2 | D5 - F#5 A5/2 - F#5/2 | E5/2 C#5/2 A4/2 -/2 | G4/2 B4/2 C#5/2 E5/2 | D5/5 -/3'],
    B: ['Gmaj7 | F#m7 | Em7 | Dmaj7 | Gmaj7 | F#m7 | Em7 | A7', 'B4/3 D5 F#5/2 D5/2 | C#5/3 E5 A4/2 -/2 | B4/3 D5 G5/2 E5/2 | F#5/4 D5/2 -/2 | B4/3 D5 F#5/2 A5/2 | A5/2 F#5/2 E5/2 C#5/2 | D5/2 E5/2 G5/2 E5/2 | C#5/4 E5/2 -/2'],
    I: ['Dmaj7 | Bm7 | Em7 | A7', ''], form: ['I . bcsr', 'A marimba bcsr', 'A marimba bcskrf', 'B flute bcpskr', 'A marimba bcpskrfh', 'I . bcpsr', 'B keys bcpsr', 'A flute bcpskrf', 'A box bcpskrfh'] },
  studio: { bpm: 78, bar: 8, swing: 0, comp: 'flow',
    A: ['Fmaj7 | C/E | Dm7 | Cmaj7 | Fmaj7 | Em7 | Dm7 | G7sus', 'A4/4 C5/2 E5/2 | G5/4 E5/2 -/2 | F5/4 D5/2 A4/2 | B4/6 -/2 | A4/4 C5/2 E5/2 | D5/4 B4/2 G4/2 | A4/4 F4/2 A4/2 | G4/6 -/2'],
    B: ['Am7 | Em7 | Fmaj7 | C | Am7 | Em7 | Dm7 | G7sus', 'E5/6 C5/2 | B4/6 -/2 | A4/2 C5/2 E5/2 A5/2 | G5/6 -/2 | E5/4 A5/2 G5/2 | G5/2 E5/2 D5/2 B4/2 | C5/4 A4/2 F4/2 | G4/4 C5/2 D5/2'],
    Z: ['Fmaj7 | C/E | Dm7 | Cmaj7 | Fmaj7 | Em7 | Dm7 G7 | C', 'A4/4 C5/2 E5/2 | G5/4 E5/2 -/2 | F5/4 D5/2 A4/2 | B4/6 -/2 | A4/4 C5/2 E5/2 | D5/4 B4/2 G4/2 | A4/2 F4/2 D5/2 B4/2 | C5/6 -/2'],
    I: ['Fmaj7 | C | Fmaj7 | C', ''], form: ['I . c', 'A box bcp', 'Z box bcp', 'B flute bcpf', 'Z box bcp', 'I . bcp', 'A flute bcpf', 'B box bcp', 'Z keys bcpf'] },
  lullaby: { bpm: 84, bar: 6, swing: 0, comp: 'rock',
    A: ['F | C/E | Dm7 | Bb | F | Dm7 | Gm7 | C7', 'F4/2 A4/2 C5/2 | E5/4 C5/2 | D5/6 | D5/2 C5/2 Bb4/2 | A4/4 C5/2 | A4/4 F4/2 | Bb4/4 A4/2 | G4/6'],
    Z: ['F | C/E | Dm7 | Bb | F | Dm7 | C7 | F', 'F4/2 A4/2 C5/2 | E5/4 C5/2 | D5/6 | D5/2 C5/2 Bb4/2 | A4/4 C5/2 | A4/4 F4/2 | Bb4/2 G4/2 E4/2 | F4/6'],
    B: ['Bb | F/A | Gm7 | F | Bb | Am7 | Gm7 | C7sus', 'F5/4 D5/2 | C5/4 A4/2 | Bb4/2 D5/2 G5/2 | F5/6 | D5/2 F5/2 Bb5/2 | A5/4 E5/2 | D5/4 Bb4/2 | C5/6'],
    I: ['F | Bb | F | Bb', ''], form: ['I . c', 'A box bcp', 'Z box bcp', 'B flute bcpf', 'Z box bcp', 'I . cp', 'B box bcp', 'Z flute bcpf'] },
  sunny: { bpm: 112, bar: 8, swing: .14, comp: 'bounce',
    A: ['G | Em7 | C | D7 | G | Em7 | Am7 D7 | G', 'D5/2 B4/2 D5/2 G5/2 | E5/3 D5 B4/2 -/2 | C5/2 E5/2 G5/2 E5/2 | D5/4 A4/2 -/2 | D5/2 B4/2 D5/2 G5/2 | B5/3 A5 G5/2 E5/2 | C5/2 E5/2 D5/2 F#5/2 | G5/6 -/2'],
    B: ['C | G/B | Am7 | D7 | C | Bm7 | Am7 | D7sus', 'E5/2 G5/2 G5/3 E5 | D5/2 G5/2 B4/4 | C5/2 E5/2 A5/3 G5 | F#5/4 D5/2 -/2 | E5/2 G5/2 C6/3 G5 | F#5/2 D5/2 B4/2 D5/2 | E5/2 C5/2 A4/2 C5/2 | D5/6 -/2'],
    I: ['G | C | G | D7', ''], form: ['I . bcs', 'A marimba bcsr', 'A flute bcskr', 'B marimba bcpskr', 'A marimba bcpskrfh', 'I . bcps', 'B flute bcpskr', 'A box bcpskrf', 'A marimba bcpskrfh'] },
  disco: { bpm: 122, bar: 8, swing: 0, comp: 'dance',
    A: ['C | G | Am7 | F | C | G | F | G7', 'E5 E5 G5/2 E5 C5 -/2 | D5 D5 G5/2 D5 B4 -/2 | C5 C5 E5/2 C5 A4 C5 E5 | F5/3 E5 D5/2 C5/2 | E5 E5 G5/2 E5 C5 -/2 | D5 D5 G5/2 B5/2 A5 G5 | A5/2 G5 F5 E5/2 D5/2 | D5/2 E5/2 F5/2 G5/2'],
    Z: ['C | G | Am7 | F | C | G | F G7 | C', 'E5 E5 G5/2 E5 C5 -/2 | D5 D5 G5/2 D5 B4 -/2 | C5 C5 E5/2 C5 A4 C5 E5 | F5/3 E5 D5/2 C5/2 | E5 E5 G5/2 E5 C5 -/2 | D5 D5 G5/2 B5/2 A5 G5 | A5/2 F5/2 G5/2 B5/2 | C6/6 -/2'],
    B: ['F | G | Em7 | Am7 | F | G | C | C', 'A5/2 A5 A5 G5/2 F5/2 | G5/2 G5 G5 F5/2 D5/2 | E5/2 G5/2 B5/2 G5/2 | A5/3 G5 E5/2 -/2 | A5/2 A5 A5 G5/2 F5/2 | G5/2 B5/2 D6/2 B5/2 | C6/3 G5 E5/2 G5/2 | C6/4 -/4'],
    form: ['A marimba bcsd', 'Z marimba bcsdr', 'B flute bcpsdr', 'Z marimba bcpsdrh', 'B keys bcpsdrf', 'A flute bcsdr', 'Z box bcpsdrh'] },
};
export const LIST = { day: ['stroll', 'sunny', 'carousel'], shop: ['boutique'], art: ['studio'], night: ['lullaby'], dance: ['disco'] };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pc = s => PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0), midi = s => pc(s) + 12 * (+s.at(-1) + 1);
const Q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], '7sus': [0, 5, 7, 10] };
const chord = s => { const [, r, q, b] = s.match(/^([A-G][#b]?)([^/]*)(?:\/(.+))?$/); return { pcs: Q[q].map(i => (pc(r) + i + 12) % 12), root: ((b ? pc(b) : pc(r)) + 12) % 12, fifth: (pc(r) + 7) % 12 }; };
const bars = s => s.split('|').map(b => b.trim().split(/\s+/).filter(Boolean));
export function voicing(ch, lo, size, last) { // the nearest comfortable hand shape to the previous chord, so harmony glides
  let best, bs = 1e9; for (let base = lo; base < lo + 12; base++) { if (!ch.pcs.includes(base % 12)) continue; const v = [base]; for (let n = base + 1; v.length < size; n++) if (ch.pcs.includes(n % 12) && (n - v.at(-1) > 1)) v.push(n); const s = last ? v.reduce((a, x, i) => a + Math.abs(x - last[i]), 0) : Math.abs(v[0] - lo - 4); if (s < bs) { bs = s; best = v; } } return best;
}
export function arrange(name) { // a tune becomes a list of [time, instrument, note, length, loudness]
  const S = SONGS[name], E = 30 / S.bpm, out = []; let T = 0, last = null, lastPad = null;
  const at = x => T + (x + (x % 2 === 1 ? S.swing * 2 : 0)) * E, add = (x, i, n, len, v, loose = 1) => out.push([Math.max(0, at(x) + rand(-.006, .008) * loose), i, n, len * E, v * rand(.9, 1.06)]);
  for (const row of S.form) {
    const [part, lead, fl] = row.split(' '), has = c => fl.includes(c), cs = bars(S[part][0]), ms = S[part][1] ? bars(S[part][1]) : [];
    cs.forEach((names, bi) => {
      const L = S.bar, ch = names.map(chord), half = L / names.length, cAt = x => ch[Math.min(ch.length - 1, Math.floor(x / half))];
      const vs = ch.map(c => last = voicing(c, S.comp === 'flow' || S.comp === 'rock' ? 53 : 58, 4, last)), v = x => vs[Math.min(vs.length - 1, Math.floor(x / half))], ring = (x, l) => Math.min(l, (Math.floor(x / half) + 1) * half - x); // let go when the chord changes
      const low = p => { let n = 36 + p; if (n < 38) n += 12; return n > 47 ? n - 12 : n; };
      if (has('b')) { if (L === 6) add(0, 'bass', low(ch[0].root), 4, .8); else if (S.comp === 'dance') for (let x = 0; x < 8; x++) add(x, 'bass', low(cAt(x).root) + (x % 2 ? 12 : 0), .8, x % 2 ? .5 : .86, .4); else if (S.comp === 'flow') ch.forEach((c, i) => add(i * half, 'bass', low(c.root), half * .95, .62)); else { add(0, 'bass', low(ch[0].root), 2.6, .9); if (S.comp === 'bounce') add(3, 'bass', low(ch[0].root), .8, .5); const c = ch.at(-1); add(4, 'bass', low(ch.length > 1 ? c.root : c.fifth), 2.4, .74); if (bi % 4 === 3 && ch.length === 1) add(7, 'bass', low(c.fifth), .8, .5); } }
      if (has('c')) {
        if (S.comp === 'pick') [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, x) => add(x, 'uke', v(x)[k], ring(x, 3), x === 0 ? .8 : x % 2 ? .46 : .6)); 
        if (S.comp === 'waltz') for (const x of [2, 4]) v(x).forEach((n, i) => out.push([at(x) + i * .014, 'uke', n, E * ring(x, 1.7), (x === 2 ? .52 : .42) * rand(.9, 1.05)]));
        if (S.comp === 'bounce') for (const [x, l, g] of bi % 2 ? [[1, 1, .4], [3, 1.6, .5], [6, 1, .42]] : [[0, 1.4, .5], [3, 1.6, .5], [6, 1, .4]]) { v(x).slice(1).forEach(n => add(x, 'keys', n, l, g * .8, .5)); v(x).forEach((n, i) => out.push([at(x) + i * .009, 'uke', n, E * l, g * .5])); }
        if (S.comp === 'dance') for (const x of [1, 3, 5, 7]) { v(x).forEach((n, i) => out.push([at(x) + i * .006, 'keys', n, E * .7, .44 * rand(.92, 1.05)])); if (x % 4 === 3) v(x).slice(1).forEach(n => add(x, 'uke', n + 12, .8, .3, .5)); }
        if (S.comp === 'flow') [0, 1, 2, 3, 2, 1, 2, 1].forEach((k, x) => add(x, 'keys', v(x)[k], ring(x, 4), x === 0 ? .56 : .36));
        if (S.comp === 'rock') [0, 1, 2, 3, 2, 1].forEach((k, x) => x % 2 === 0 || k === 3 ? add(x, 'keys', v(x)[k], ring(x, 4), x === 0 ? .5 : .32) : 0);
      }
      if (has('p')) ch.forEach((c, i) => { lastPad = voicing(c, 55, 3, lastPad); lastPad.forEach(n => out.push([T + i * half * E, 'pad', n, half * E, .8])); });
      if (has('s')) for (let x = 0; x < L; x++) if (L === 8 || x % 2 === 0 && x) add(x, 'shaker', 0, 1, x % 4 === 2 ? .9 : x % 2 ? .38 : .55);
      if (has('k')) for (const x of L === 8 ? [0, 4] : [0]) add(x, 'kick', 0, 1, x ? .5 : .7, .4);
      if (has('d')) for (const x of [0, 2, 4, 6]) add(x, 'kick', 0, 1, x % 4 ? .62 : .8, .3);
      if (has('r')) for (const x of S.comp === 'dance' ? [2, 6] : bi % 2 ? [2, 5] : [0, 3, 6]) add(x, 'rim', 0, 1, .7);
      let x = 0, tail = 0; const m = ms[bi] || []; if (m.length) {
        for (const tk of m) { const [p, l] = tk.split('/'), len = +(l || 1); if (p !== '-') { const n = midi(p), up = lead === 'box' ? 12 : 0, g = (x === 0 ? .92 : x % 4 === 0 ? .84 : .74) * (n > 77 ? .9 : 1); add(x, lead, n + up, lead === 'flute' ? len * .94 : len, g);
          if (has('h') && len > 1) { let h = n - 3; while (!cAt(x).pcs.includes(h % 12)) h--; add(x, lead === 'marimba' ? 'flute' : lead === 'box' ? 'keys' : 'marimba', h, len * .9, g * .5); } tail = x + (len >= 4 ? 3 : len); } x += len; }
        if (Math.abs(x - L) > 1e-6) throw Error(`${name} ${part} bar ${bi + 1} has ${x} of ${L}`);
        if (has('f') && lead !== 'box' && bi % 4 === 3) { const c = v(L - 1).map(n => n + 24); for (let k = 0, y = Math.ceil(tail); y < L; y++, k++) add(y, 'box', c[k % 4], 2, .46 + k * .05); }
      }
      T += L * E;
    });
  }
  const end = chord(bars(S.Z ? S.Z[0] : S.A[0]).at(-1)[0]); [...voicing(end, 53, 4, last), 24 + voicing(end, 53, 4, last)[1]].forEach((n, i) => out.push([T + i * .05, i === 4 ? 'box' : 'keys', n, 3, .5])); out.push([T, 'bass', 36 + (end.root < 2 ? end.root + 12 : end.root > 9 ? end.root - 12 : end.root), 1.6, .7]);
  return { notes: out.sort((a, b) => a[0] - b[0]), length: T + 5 };
}

// ---------- the player ----------
export function makeBand(ac, out) {
  const bufs = {}, room = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 2.2, ac.sampleRate); // a soft hall
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / ac.sampleRate; lp += (.55 * Math.exp(-t * 1.5) + .06) * (Math.random() * 2 - 1 - lp); d[i] = lp * Math.exp(-t * 3) * Math.min(1, t / .012); } }
  room.buffer = ir; const wet = ac.createGain(); wet.gain.value = .9; room.connect(wet); wet.connect(out);
  const sample = (i, k) => bufs[i + k] ||= (() => { const s = rec[i + k], b = ac.createBuffer(1, s.length, SR); b.copyToChannel(s, 0); return b; })();
  return function stage(to = out) { // one tune's own mixing desk, so tunes can fade into each other
    const bus = ac.createGain(), send = ac.createGain(), desk = {}; bus.connect(to); send.connect(room);
    for (const i in BAND) { const [, , v, p, r] = BAND[i], g = ac.createGain(), s = ac.createGain(); g.gain.value = v; s.gain.value = r; let node = g; if (ac.createStereoPanner) { node = ac.createStereoPanner(); node.pan.value = p; g.connect(node); } node.connect(bus); node.connect(s); s.connect(send); desk[i] = g; }
    return { fade(v, t, secs, from) { for (const g of [bus.gain, send.gain]) { g.cancelScheduledValues(t); if (secs > 0) { g.setValueAtTime(from ?? g.value, t); g.linearRampToValueAtTime(v, t + secs); } else g.setValueAtTime(v, t); } }, close() { bus.disconnect(); send.disconnect(); },
      note(t, i, n, len, v) { const k = KEY(i, n), s = ac.createBufferSource(), g = ac.createGain(), rel = BAND[i][5]; s.buffer = sample(i, k); s.playbackRate.value = 2 ** ((n - k) / 12); s.connect(g); g.connect(desk[i]);
        if (i === 'pad') { s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + Math.max(.5, len)); g.gain.linearRampToValueAtTime(0, t + Math.max(.5, len) + rel); s.start(t, Math.random() * 3); s.stop(t + Math.max(.5, len) + rel + .05); return; }
        g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + len); g.gain.setTargetAtTime(0, t + len, rel / 3); s.start(t); s.stop(t + len + rel * 2); } };
  };
}
export function makePlayer(ac, out) {
  let stage, mood, cur, i = 0, t0 = 0, last = -1e9; const band = makeBand(ac, out), turn = {}, place = {};
  const begin = (from = 0) => { const l = LIST[mood] || LIST.day, name = l[(turn[mood] ||= 0) % l.length], s = arrange(name); cur = { ...s, name }; i = s.notes.findIndex(n => n[0] >= from); if (i < 0) i = 0, from = 0; t0 = ac.currentTime + .15 - from; };
  return {
    set(m) { if (m === mood) return; const now = ac.currentTime; if (stage) { const old = stage; old.fade(0, now, 1.1); setTimeout(() => old.close(), 2600); if (cur) { const S = SONGS[cur.name], b = S.bar * 30 / S.bpm * 4, p = now - t0; place[mood] = p > cur.length - 6 ? 0 : Math.floor(p / b) * b; } } mood = m; stage = band(); stage.fade(1, now, .9, 0); begin(m === 'dance' ? 0 : place[m] || 0); },
    tick() { if (!cur) return; const now = ac.currentTime; if (now - t0 > cur.length) { turn[mood]++; place[mood] = 0; begin(); }
      while (i < cur.notes.length && cur.notes[i][0] + t0 < now + .5) { const [t, ...r] = cur.notes[i++]; if (t + t0 > now - .05) { stage.note(Math.max(now, t + t0), ...r); last = Math.max(now, t + t0); } } },
    hold(d) { t0 += d; }, // the screen was off: carry on where we stopped
    desk: to => band(to), // for the little sounds, played on the same instruments
    get song() { return cur?.name; }, get playing() { const d = ac.currentTime - last; return d > -.6 && d < 1.5; }, // notes are being played around now, so sound should be coming out
  };
}
