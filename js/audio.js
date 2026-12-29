// All sound is synthesised: no files to download, works offline.
import { rnd, pick } from './core.js';
let ac, master, musicBus, on = true, step = 0, nextT = 0, mode = 'day', motif = [];
export function unlock() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .8 : 0;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = .34; const d = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = .33; f.gain.value = .28; lp.type = 'lowpass'; lp.frequency.value = 2200;
    musicBus.connect(master); musicBus.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(master); nextT = ac.currentTime + .2; setInterval(schedule, 90);
  }
  if (ac.state !== 'running') ac.resume();
}
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
export const setSound = v => { on = v; if (master) master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); if (!v) speechSynthesis?.cancel?.(); };
export const setMood = m => { mode = m; };
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tone(n, t, len, { type = 'sine', v = .2, a = .005, to, out = master, harm = 0 } = {}) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n), t); if (to) o.frequency.exponentialRampToValueAtTime(hz(to), t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  if (harm) tone(n + 12 * harm + (harm > 1 ? 4 : 0), t, len * .45, { v: v * .28, out });
}
let nb; function noise(t, len, f, v = .1, q = 1, f2) {
  if (!ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + len);
}
export const sfx = {
  tap: t => tone(76, t, .12, { v: .2, to: 84, type: 'triangle' }),
  pop: t => { tone(62, t, .1, { v: .3, to: 86 }); noise(t, .04, 2400, .06); },
  boing: t => { tone(55, t, .16, { v: .26, to: 72, type: 'triangle' }); tone(72, t + .13, .2, { v: .16, to: 60, type: 'triangle' }); },
  spark: t => { for (let i = 0; i < 5; i++) tone(84 + [0, 4, 7, 12, 16][i], t + i * .05, .32, { v: .09, harm: 1 }); },
  heart: t => { tone(79, t, .14, { v: .14, harm: 1 }); tone(84, t + .07, .28, { v: .14, harm: 1 }); },
  yay: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach(n => tone(n + 12, t + i * .13, i === 3 ? .9 : .2, { v: .09, type: 'triangle', harm: 1 }))); for (let i = 0; i < 22; i++) noise(t + .3 + rnd(.9), .05, rnd(900, 2400), .09, 2); },
  no: t => { tone(64, t, .15, { v: .16, type: 'triangle' }); tone(60, t + .12, .22, { v: .16, type: 'triangle' }); },
  whoosh: t => noise(t, .45, 400, .14, .8, 2600), brush: t => noise(t, .09, rnd(2200, 3400), .022, .7), spray: t => noise(t, .1, 5200, .025, .5),
  place: t => { tone(48, t, .14, { v: .32, to: 40 }); tone(79, t + .06, .2, { v: .1, harm: 1 }); }, snip: t => { noise(t, .05, 5200, .16, 3); noise(t + .09, .05, 4400, .16, 3); },
  splash: t => { noise(t, .3, 1400, .13, .8, 500); tone(80, t + .05, .1, { v: .08, to: 90 }); },
  dog: t => { for (const d of [0, .2]) tone(57, t + d, .1, { type: 'sawtooth', v: .12, to: 50 }); }, cat: t => { tone(76, t, .18, { type: 'triangle', v: .16, to: 83 }); tone(83, t + .17, .3, { type: 'triangle', v: .15, to: 74 }); },
  bun: t => { for (const d of [0, .1, .2]) tone(88 + d * 20, t + d, .07, { v: .1 }); }, duck: t => { for (const d of [0, .17, .34]) { tone(64, t + d, .1, { type: 'sawtooth', v: .09, to: 59 }); noise(t + d, .08, 1100, .07, 4); } },
  pig: t => { for (const d of [0, .16]) noise(t + d, .12, 420, .3, 5, 260); }, fox: t => { for (const d of [0, .13]) tone(79, t + d, .1, { type: 'triangle', v: .14, to: 72 }); }, uni: t => { sfx.spark(t); sfx.spark(t + .22); },
};
export const play = n => { if (ac && on && sfx[n]) sfx[n](ac.currentTime + .005); };

// A gentle music box that improvises over a warm chord loop.
const PROG = { day: [[60, 'M'], [57, 'm'], [65, 'M'], [67, 'M'], [60, 'M'], [64, 'm'], [65, 'M'], [67, 'M']], night: [[65, 'M'], [64, 'm'], [62, 'm'], [60, 'M']], shop: [[62, 'M'], [59, 'm'], [67, 'M'], [69, 'M']], art: [[65, 'M'], [60, 'M'], [62, 'm'], [58, 'M']] };
function schedule() {
  if (ac.state !== 'running' || !on) { nextT = Math.max(nextT, ac.currentTime + .1); return; }
  const bpm = mode === 'night' ? 66 : mode === 'shop' ? 104 : 92, eighth = 30 / bpm;
  while (nextT < ac.currentTime + .35) {
    const p = PROG[mode] || PROG.day, bar = Math.floor(step / 8) % p.length, k = step % 8, [root, q] = p[bar], ch = [0, q === 'M' ? 4 : 3, 7, 12], o = { out: musicBus };
    if (k === 0) { tone(root - 24, nextT, eighth * 5, { ...o, v: .34, type: 'triangle', a: .01 }); if (Math.floor(step / 8) % 4 === 0) motif = [...Array(8)].map((_, i) => Math.random() < (i % 2 ? .38 : .72) ? pick([0, 1, 2, 3, 3, 2]) : null); }
    if (k === 4) tone(root - 17, nextT, eighth * 3, { ...o, v: .2, type: 'triangle' });
    if (mode !== 'night' && (k === 2 || k === 6)) for (const c of [0, 1, 2]) tone(root + ch[c], nextT + c * .012, .22, { ...o, v: .1, type: 'triangle' });
    if (mode === 'night' && k % 2 === 0) tone(root + ch[(k / 2) % 4], nextT, .9, { ...o, v: .12 });
    if (motif[k] != null) { let n = root + 12 + ch[motif[k]]; if (n > 86) n -= 12; if (k % 2 && Math.random() < .4) n += q === 'M' ? 2 : 0; tone(n, nextT, eighth * 2.6, { ...o, v: .2, harm: 1 }); if (Math.random() < .12) tone(n + 12, nextT + eighth / 2, .3, { ...o, v: .07 }); }
    step++; nextT += eighth;
  }
}

// Spoken words help a new reader connect the word, the picture and the sound.
let voice; const pickVoice = () => { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); voice = v.find(x => /Samantha|Ava|Allison|Karen|Moira|Google US English|en-us-x-(tpf|sfg|iob)/i.test(x.name)) || v.find(x => /en.US/i.test(x.lang)) || v[0]; };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
export function say(text) { if (!on || !ac || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice?.lang || 'en-US'; u.rate = .88; u.pitch = 1.2; u.volume = 1; speechSynthesis.speak(u); if (musicBus) { musicBus.gain.setTargetAtTime(.15, ac.currentTime, .08); musicBus.gain.setTargetAtTime(.34, ac.currentTime + 1.4, .4); } } catch { /* no voice on this device */ } }
