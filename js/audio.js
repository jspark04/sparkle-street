// All sound is synthesised: no files to download, works offline.
import { rnd } from './core.js';
import { makePlayer, rehearse } from './music.js';
const LOUD = 1, HUSH = .35; let ac, master, musicBus, on = true, mode = 'day', band, little, seen = 0;
export function unlock() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older tablets */ } // sound even when the tablet's side switch is on silent
 
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .8 : 0;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = LOUD; musicBus.connect(master);
    rehearse().then(() => { band = makePlayer(ac, musicBus); little = band.desk(master); seen = ac.currentTime; setInterval(schedule, 90); });
  }
  if (ac.state !== 'running') ac.resume();
}
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume(); }, true); // phones and tablets pause sound after a call or an app switch
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
export const setSound = v => { on = v; if (master) master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); if (!v) speechSynthesis?.cancel?.(); };
export const setMood = m => { mode = m; }; export const mood = () => mode, song = () => band?.song;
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
const ding = (i, n, t, len, v) => little ? little.note(t, i, n, len, v) : tone(n, t, .25, { v: v * .15 });
export const sfx = {
  tap: t => ding('marimba', 79, t, .2, .5),
  pop: t => { ding('marimba', 72, t, .2, .6); ding('marimba', 79, t + .06, .2, .6); noise(t, .04, 2400, .04); },
  boing: t => { tone(55, t, .16, { v: .2, to: 72 }); tone(72, t + .13, .2, { v: .12, to: 60 }); },
  spark: t => [84, 86, 88, 91, 96].forEach((n, i) => ding('box', n, t + i * .055, .5, .55 + i * .07)),
  heart: t => { ding('box', 84, t, .3, .7); ding('box', 91, t + .09, .6, .8); },
  yay: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach((n, j) => { const at = t + i * .15 + j * .012, l = i === 3 ? 1.3 : .2; ding('uke', n, at, l, .75); ding('marimba', n + 12, at, l, .5); if (i === 3) ding('box', n + 12, at + .1 + j * .08, 1.2, .8); })); for (let i = 0; i < 22; i++) noise(t + .35 + rnd(.9), .05, rnd(900, 2400), .05, 2); },
  no: t => { ding('marimba', 67, t, .15, .6); ding('marimba', 62, t + .14, .3, .6); },
  whoosh: t => noise(t, .45, 400, .14, .8, 2600), brush: t => noise(t, .09, rnd(2200, 3400), .022, .7), spray: t => noise(t, .1, 5200, .025, .5),
  place: t => { tone(48, t, .14, { v: .3, to: 40 }); ding('marimba', 72, t + .05, .3, .6); ding('box', 84, t + .12, .4, .5); }, snip: t => { noise(t, .05, 5200, .16, 3); noise(t + .09, .05, 4400, .16, 3); },
  splash: t => { noise(t, .3, 1400, .13, .8, 500); tone(80, t + .05, .1, { v: .08, to: 90 }); },
  snap: t => { tone(98, t, .025, { type: 'square', v: .07 }); tone(62, t + .045, .07, { type: 'square', v: .09, to: 50 }); tone(110, t + .16, .25, { type: 'sine', v: .05 }); },
  whee: t => { tone(74, t, .2, { type: 'triangle', v: .1, to: 88 }); tone(88, t + .18, .38, { type: 'triangle', v: .1, to: 78 }); }, munch: t => { for (const d of [0, .15]) noise(t + d, .06, 900, .1, 2, 500); },
  knock: t => { for (const d of [0, .17, .34]) tone(50, t + d, .06, { v: .28, to: 44 }); }, kick: t => { tone(52, t, .1, { v: .26, to: 40 }); noise(t, .03, 1800, .05); },
  dog: t => { for (const d of [0, .2]) tone(57, t + d, .1, { type: 'sawtooth', v: .12, to: 50 }); }, cat: t => { tone(76, t, .18, { type: 'triangle', v: .16, to: 83 }); tone(83, t + .17, .3, { type: 'triangle', v: .15, to: 74 }); },
  bun: t => { for (const d of [0, .1, .2]) tone(88 + d * 20, t + d, .07, { v: .1 }); }, duck: t => { for (const d of [0, .17, .34]) { tone(64, t + d, .1, { type: 'sawtooth', v: .09, to: 59 }); noise(t + d, .08, 1100, .07, 4); } },
  pig: t => { for (const d of [0, .16]) noise(t + d, .12, 420, .3, 5, 260); }, fox: t => { for (const d of [0, .13]) tone(79, t + d, .1, { type: 'triangle', v: .14, to: 72 }); }, uni: t => { sfx.spark(t); sfx.spark(t + .22); },
};
[60, 62, 64, 65, 67, 69, 71, 72].forEach((n, i) => { sfx['k' + i] = t => { ding('marimba', n + 12, t, .5, .8); ding('box', n + 24, t, .8, .4); }; }); // the singing keys in the park
sfx.moo = t => { tone(46, t, .55, { type: 'sawtooth', v: .1, to: 41 }); tone(53, t, .55, { type: 'triangle', v: .14, to: 48 }); }; sfx.baa = t => { for (let i = 0; i < 5; i++) tone(66 - i * .4, t + i * .075, .09, { type: 'sawtooth', v: .07 }); };
sfx.peep = t => { for (const d of [0, .13]) tone(96, t + d, .07, { v: .09, to: 101 }); }; sfx.pour = t => { noise(t, .9, 2600, .05, .7, 1500); for (let i = 0; i < 5; i++) tone(88 + (i * 5) % 9, t + .1 + i * .15, .06, { v: .05, to: 96 }); };
export const play = n => { if (ac && on && sfx[n]) sfx[n](ac.currentTime + .005); };

// The band plays a different tune for each place; muting pauses it.
function schedule() { const now = ac.currentTime; if (ac.state !== 'running') return; if (!on) band.hold(now - seen); else { band.set(mode); band.tick(); } seen = now; }

// Spoken words help a new reader connect the word, the picture and the sound.
let voice; const pickVoice = () => { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); voice = v.find(x => /Samantha|Ava|Allison|Karen|Moira|Google US English|en-us-x-(tpf|sfg|iob)/i.test(x.name)) || v.find(x => /en.US/i.test(x.lang)) || v[0]; };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
export function say(text) { if (!on || !ac || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice?.lang || 'en-US'; u.rate = .88; u.pitch = 1.2; u.volume = 1; speechSynthesis.speak(u); if (musicBus) { musicBus.gain.setTargetAtTime(HUSH, ac.currentTime, .08); musicBus.gain.setTargetAtTime(LOUD, ac.currentTime + 1.4, .4); } } catch { /* no voice on this device */ } }
