// All sound is synthesised: no files to download, works offline.
import { rnd } from './core.js';
import { makePlayer, rehearse } from './music.js';
const LOUD = 1, HUSH = .26, anaBuf = new Float32Array(256); let lastTap = 0, drops = 0, own = 0, loud = LOUD, still, ac, master, musicBus, on = true, mode = 'day', band, little, seen = 0, anaM, anaO, heardM = 0, heardO = 0, timer = 0, wT = 0, wC = 0, tries = 0, try0 = 0, lastTry = -1e9, stallT = 0, muteM = 0, muteO = 0, kicked = 0, renewed = 0, fails = 0, lastNew = -1e9, why = '';
export function unlock() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older tablets */ } // sound even when the tablet's side switch is on silent
 
  if (!ac) {
    build(); if (!timer) timer = setInterval(schedule, 90);
    if (!still && !navigator.audioSession && 'ontouchend' in document && /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)) try { // older iPads: a silent tune keeps sound going when the tablet is on silent
      const n = 4000, b = new Uint8Array(44 + n).fill(128, 44), v = new DataView(b.buffer), txt = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); txt(0, 'RIFF'); v.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); txt(36, 'data'); v.setUint32(40, n, true);
      still = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); still.loop = true; still.setAttribute('playsinline', '');
    } catch { still = null; }
  }
  wake();
}
// The whole sound desk, made fresh: at the start, and again if the tablet's sound engine has died on us (see watch).
function build() {
  const A = ac = new (window.AudioContext || window.webkitAudioContext)(), comp = A.createDynamicsCompressor(); master = A.createGain(); master.gain.value = on ? .8 : 0; master.connect(comp);
  musicBus = A.createGain(); musicBus.gain.value = cur ? Math.min(HUSH, loud) : loud; musicBus.connect(master); band = little = null; nb = null; anaM = anaO = null;
  try { anaO = A.createAnalyser(); anaO.fftSize = 256; comp.connect(anaO); anaO.connect(A.destination); } catch { anaO = null; comp.connect(A.destination); } // two listening posts: after the band, and at the way out
  try { anaM = A.createAnalyser(); anaM.fftSize = 256; musicBus.connect(anaM); if (!anaM.getFloatTimeDomainData) anaM = anaO = null; } catch { anaM = null; }
  rehearse().then(() => { if (ac !== A) return; band = makePlayer(A, musicBus); little = band.desk(master); seen = A.currentTime; });
  A.onstatechange = () => { if (ac !== A) return; if (A.state === 'running') tries = 0; if (A.state !== 'running' && !own) drops++; if (A.state !== 'running' && !document.hidden) wake(); };
}
function renew(w) { const t = performance.now(); if (t - lastNew < (fails < 3 ? 15000 : 120000)) return; lastNew = t; renewed++; fails++; why = w; tries = stallT = muteM = muteO = kicked = 0; const old = ac; try { old.onstatechange = null; old.close?.()?.catch?.(() => { }); } catch { /* already gone */ } build(); wake(); }
const peak = a => { let p = 0; a.getFloatTimeDomainData(anaBuf); for (const v of anaBuf) { if (v !== v) return NaN; if (Math.abs(v) > p) p = Math.abs(v); } return p; };
// Once a second: is sound really coming out? A tablet can leave the engine asleep after a call or another app, freeze
// its clock, or go silent while saying all is well. Each is nudged first, and if that does not help the desk is rebuilt.
function watch() {
  const w = performance.now(), dt = w - wT; if (dt < 1000) return; wT = w; const c = ac.currentTime, adv = c - wC; wC = c;
  if (document.hidden || !on) { tries = stallT = muteM = muteO = 0; return; } if (cur || own) return; // hidden or switched off: count afresh. The voice is talking: wait
  if (ac.state !== 'running') { stallT = muteM = muteO = 0; return wake(); } tries = 0; if (dt > 3000) return; // asleep: keep asking. If it will not wake, her next tap gets a new engine (see the tap listener). After a late tick nothing more can be judged
  if (adv < dt / 1000 * .3) { stallT += dt; muteM = muteO = 0; if (stallT >= 2000 && !kicked) { kicked = 1; const A = ac; try { A.suspend().then(() => A.resume()).catch(() => { }); } catch { /* next round */ } } if (stallT >= 5000) renew('stuck'); return; } stallT = kicked = 0; if (w - lastNew > 20000) fails = 0;
  if (!anaM || !band?.playing) { muteM = muteO = 0; return; } let m, o; try { m = peak(anaM); o = anaO ? peak(anaO) : 1; } catch { return; }
  if (m !== m || o !== o) return renew('broken'); if (m > 0) heardM = 1; if (o > 0) heardO = 1; // only a post that has heard something before is believed when it hears nothing
  muteM = m > 0 || !heardM ? 0 : muteM + dt; muteO = o > 0 || !(m > 0) || !heardO ? 0 : muteO + dt; if (muteM >= 6000 || muteO >= 6000) renew('silent');
}
export const soundInfo = () => !ac ? 'music not started' : 'music ' + (ac.state === 'running' ? 'running' : ac.state) + (renewed ? ' \u00b7 restarted ' + renewed + ' (' + why + ')' : '');
function wake() { try { if (cur) return; if (ac.state !== 'running') ac.resume().catch(() => { }); if (still && still.paused && on) still.play().catch(() => { }); } catch { /* the next touch tries again */ } }
for (const n of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click']) addEventListener(n, () => { lastTap = performance.now(); if (!ac) return; if (!cur && !own && on && ac.state !== 'running') { if (tries >= 3 && lastTap - try0 > 3000) renew('asleep'); else if (lastTap - lastTry > 700) { if (!tries++) try0 = lastTap; lastTry = lastTap; } } wake(); }, true); // three of her taps could not wake the sound: the next one gets a new engine // phones and tablets pause sound after a call or an app switch
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { shush(); duck(0); ac.suspend(); still?.pause(); } else { wake(); setTimeout(() => !document.hidden && wake(), 700); } });
export const setSound = v => { on = v; if (master) master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); if (!v) { quiet(); still?.pause(); } else if (ac) wake(); };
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
function mouth(t, len, n, to, { v = .5, f = [800, 1800], q = 4, vib = 0, a = .015, hold = .55 } = {}) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(n), t); o.frequency.exponentialRampToValueAtTime(hz(to), t + len);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = hz(n) * .045; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len + .05); }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + len * hold); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  f.forEach((fq, i) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q; k.gain.value = i ? .6 : 1; o.connect(b); b.connect(k); k.connect(g); }); g.connect(master); o.start(t); o.stop(t + len + .05);
}
const ding = (i, n, t, len, v) => little ? little?.note(t, i, n, len, v) : tone(n, t, .25, { v: v * .15 });
export const sfx = {
  tap: t => ding('marimba', 79, t, .2, .5),
  pop: t => { ding('marimba', 72, t, .2, .6); ding('marimba', 79, t + .06, .2, .6); noise(t, .04, 2400, .04); },
  boom: t => { tone(50, t, .45, { v: .2, to: 31, harm: 1 }); noise(t, .5, 700, .13, .7, 160); for (let i = 0; i < 5; i++) noise(t + .1 + i * .07 + rnd(.03), .05, rnd(3800, 6400), .022, 1.5); },
  magic: t => { [72, 76, 79, 84, 88, 91, 96, 100].forEach((n, i) => ding('box', n, t + i * .045, .7, .5)); ding('marimba', 84, t + .4, .9, .5); },
  boing: t => { tone(55, t, .16, { v: .2, to: 72, harm: 1 }); tone(72, t + .13, .2, { v: .12, to: 60 }); },
  spark: t => [84, 86, 88, 91, 96].forEach((n, i) => ding('box', n, t + i * .055, .5, .55 + i * .07)),
  heart: t => { ding('box', 84, t, .3, .7); ding('box', 91, t + .09, .6, .8); },
  yay: t => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach((n, j) => { const at = t + i * .15 + j * .012, l = i === 3 ? 1.3 : .2; ding('uke', n, at, l, .62); ding('marimba', n + 12, at, l, .42); if (i === 3) ding('box', n + 12, at + .1 + j * .08, 1.2, .8); })); for (let i = 0; i < 22; i++) noise(t + .35 + rnd(.9), .05, rnd(900, 2400), .05, 2); },
  no: t => { ding('marimba', 67, t, .15, .6); ding('marimba', 62, t + .14, .3, .6); },
  whoosh: t => noise(t, .45, 400, .3, .8, 2600), brush: t => noise(t, .09, rnd(2200, 3400), .022, .7), spray: t => noise(t, .1, 5200, .025, .5),
  stepsand: t => { noise(t, .07, rnd(1500, 2000), .05, 1.1, 800); noise(t + .03, .05, 3200, .018, 1); }, stepgrass: t => { noise(t, .06, rnd(3000, 3900), .03, 1.4, 2200); }, steppath: t => { noise(t, .025, rnd(1900, 2300), .05, 2.2); tone(rnd(58, 61), t, .035, { v: .022, to: 50 }); }, stepwood: t => { tone(rnd(52, 55), t, .07, { type: 'triangle', v: .05, to: 45 }); noise(t, .02, 1300, .04, 2); },
  stepsnow: t => { for (let i = 0; i < 3; i++) noise(t + i * .022, .035, rnd(2300, 3400), .045, 2.6, 1500); }, stepwet: t => { noise(t, .08, 900, .05, 1.6, 2100); tone(rnd(76, 81), t + .02, .06, { v: .018, to: 88 }); },
  place: t => { tone(48, t, .14, { v: .3, to: 40 }); ding('marimba', 72, t + .05, .3, .6); ding('box', 84, t + .12, .4, .5); }, snip: t => { noise(t, .05, 5200, .3, 3); noise(t + .09, .05, 4400, .3, 3); ding('box', 96, t + .09, .2, .25); },
  splash: t => { noise(t, .32, 1600, .3, .8, 500); noise(t + .08, .3, 3200, .1, 1.2, 1400); for (const [d, n] of [[.05, 80], [.13, 86], [.2, 91]]) tone(n, t + d, .08, { v: .07, to: n + 7 }); },
  snap: t => { tone(98, t, .025, { type: 'square', v: .07 }); tone(62, t + .045, .07, { type: 'square', v: .09, to: 50 }); tone(110, t + .16, .25, { type: 'sine', v: .05 }); },
  whee: t => { tone(74, t, .2, { type: 'triangle', v: .1, to: 88 }); tone(88, t + .18, .38, { type: 'triangle', v: .1, to: 78 }); }, munch: t => { for (const d of [0, .16, .32]) { noise(t + d, .07, 1500, .5, 2.5, 700); ding('marimba', 62, t + d, .08, .3); } },
  knock: t => { for (const d of [0, .17, .34]) { tone(50, t + d, .06, { v: .2, to: 44 }); ding('marimba', 60, t + d, .07, .75); noise(t + d, .02, 1900, .1, 1.5); } }, kick: t => { tone(52, t, .1, { v: .12, to: 40 }); ding('marimba', 67, t, .1, .7); noise(t, .04, 1500, .3, 1.2); },
  dog: t => { for (const d of [0, .22]) { mouth(t + d, .13, 55, 47, { v: .46, f: [520, 1250], q: 3 }); noise(t + d, .04, 800, .12, 1.5); } }, cat: t => { mouth(t, .2, 74, 81, { v: .3, f: [1000, 2500], q: 5, a: .03, hold: .9 }); mouth(t + .18, .36, 81, 71, { v: .3, f: [750, 1500], q: 5, a: .02 }); },
  bun: t => { for (const d of [0, .1, .2]) tone(88 + d * 20, t + d, .07, { v: .1 }); }, duck: t => { for (const d of [0, .17, .34]) mouth(t + d, .11, 63, 58, { v: .7, f: [1050, 2500], q: 7 }); },
  pig: t => { for (const d of [0, .2]) { mouth(t + d, .15, 46, 53, { v: .5, f: [480, 1400], q: 3.5, a: .03 }); noise(t + d, .12, 520, .22, 5, 300); } }, fox: t => { for (const d of [0, .14]) mouth(t + d, .1, 82, 76, { v: .62, f: [1300, 2700], q: 5 }); }, uni: t => { sfx.spark(t); sfx.spark(t + .22); },
};
[45, 50, 57].forEach((n, i) => { sfx['d' + i] = t => { tone(n, t, .24, { v: .24, to: n - 7, harm: 1 }); noise(t, .05, 900 + i * 500, .05); }; }); // hand drums far away
[60, 62, 64, 65, 67, 69, 71, 72].forEach((n, i) => { sfx['k' + i] = t => { ding('marimba', n + 12, t, .6, 1.1); ding('box', n + 24, t, .9, .6); }; }); // the singing keys in the park
sfx.moo = t => { mouth(t, .32, 43, 47, { v: .44, f: [300, 850], q: 3, a: .06, hold: .95 }); mouth(t + .3, .6, 47, 42, { v: .44, f: [420, 760], q: 3, a: .03 }); }; sfx.baa = t => mouth(t, .55, 67, 64, { v: .44, f: [850, 1750], q: 4, vib: 9, a: .03 });
sfx.rain = t => { noise(t, 2.7, 5200, .03, .5, 4300); noise(t + .4, 2, 2400, .012, .7, 1900); for (let i = 0; i < 5; i++) tone(94 + (i * 7) % 12, t + .15 + i * .5, .035, { v: .022, to: 88 }); }; sfx.sip = t => { noise(t, .2, 2600, .1, 3, 4200); tone(64, t + .2, .07, { v: .09, to: 58 }); tone(60, t + .3, .08, { v: .08, to: 54 }); }; sfx.giggle = t => { for (const [d, n] of [[0, 86], [.09, 90], [.18, 86], [.27, 91], [.36, 88]]) tone(n, t + d, .065, { v: .11, to: n + 3, type: 'triangle' }); }; sfx.peep = t => { for (const d of [0, .13]) tone(96, t + d, .07, { v: .14, to: 101 }); }; sfx.pour = t => { noise(t, .9, 2600, .12, .7, 1500); for (let i = 0; i < 5; i++) tone(88 + (i * 5) % 9, t + .1 + i * .15, .06, { v: .09, to: 96 }); };
export const play = n => { if (!ac || !on || !sfx[n] || document.hidden) return; if (ac.state === 'running') return sfx[n](ac.currentTime + .005); if (cur) return; const t = performance.now(); try { ac.resume().then(() => { if (performance.now() - t < 900 && ac.state === 'running') sfx[n](ac.currentTime + .005); }).catch(() => { }); } catch { /* the next touch wakes it */ } }; // a sleeping sound engine is woken first, so nothing piles up to play all at once
export const hush = q => { loud = q ? .16 : LOUD; if (musicBus) { const g = musicBus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(cur ? Math.min(HUSH, loud) : loud, t, .35); } }; // the band plays softly while she plays the keys

// The band plays a different tune for each place; muting pauses it.
function schedule() { if (!ac) return; watch(); if (!band || ac.state !== 'running') return; const now = ac.currentTime; if (!on) band.hold(now - seen); else { band.set(mode); band.tick(); } seen = now; }

// Spoken words help a new reader connect the word, the picture and the sound.
// The voice is the tablet's own. Some of its voices are far more natural than others, so they are ranked: the downloaded
// "Premium" and "Enhanced" ones first, then the warm everyday ones; the joke and buzzer voices are never used.
const ODD = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|eSpeak)\b/i, FINE = /premium|enhanced|natural|neural|siri/i;
const WARM = [[/^(Ava|Zoe)\b/i, 34], [/^(Samantha|Nicky|Google US English)/i, 30], [/^(Allison|Susan|Joelle|Noelle)\b/i, 27], [/Microsoft (Aria|Jenny|Ana|Michelle)/i, 30], [/^(Karen|Moira|Serena|Kate|Martha|Tessa|Google UK English Female)/i, 18], [/en-us-x-(tpf|sfg|iob)/i, 20]];
const vid = v => v.name + ' ' + (v.voiceURI || ''), key = v => v.voiceURI || v.name, base = v => v.name.replace(/\s*\(.*$/, '').trim().toLowerCase();
const rank = v => (/premium/i.test(vid(v)) ? 100 : FINE.test(vid(v)) ? 60 : 0) + (WARM.find(([r]) => r.test(v.name) || r.test(v.voiceURI || ''))?.[1] || 0) + (/en.US/i.test(v.lang) ? 10 : /en.GB/i.test(v.lang) ? 6 : /en.(AU|IE|CA)/i.test(v.lang) ? 4 : 0);
// The standard voice is the tablet's everyday one, the kind that was used from the start: it talks over the band without trouble.
// The downloaded "Enhanced" and "Premium" voices sound nicer, but a tablet gives them the sound to themselves, so the band stops while they talk.
let voice = null, plain = null, voices = []; const VK = 'sparkle-voice2', SK = 'sparkle-solo', IOS = 'ontouchend' in document && /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent), kept = k => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
let soloF = kept(SK) === '1' ? true : kept(SK) === '0' ? false : null; // the grown-up's own choice, if one was made for this voice
const solo = () => soloF ?? (IOS && !!voice && FINE.test(vid(voice)));
const pickVoice = () => { const got = speechSynthesis.getVoices(), en = got.filter(v => /^en/i.test(v.lang) && !ODD.test(v.name)), easy = en.filter(v => !FINE.test(vid(v))), first = l => l.find(x => /Samantha|Ava|Allison|Karen|Moira|Google US English|en-us-x-(tpf|sfg|iob)/i.test(vid(x))) || l.find(x => /en.US/i.test(x.lang));
  plain = first(easy) || first(en) || en[0] || null; voices = en; const k = kept(VK); voice = k && got.find(v => key(v) === k) || null; };
// The grown-up's list: every English voice the tablet offers, best first, to pick from by name.
const REGION = { us: 'US', gb: 'UK', au: 'Australia', ie: 'Ireland', za: 'South Africa', in: 'India', ca: 'Canada', nz: 'New Zealand', sg: 'Singapore' };
export function voiceList() {
  if (!('speechSynthesis' in window)) return []; pickVoice(); const seen = new Set();
  return [{ k: '', name: 'Standard', where: '', fine: '', std: 1, on: !voice }, ...speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && !seen.has(key(v)) && seen.add(key(v))).map(v => [rank(v) - (ODD.test(v.name) ? 500 : 0), v]).sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name))
    .map(([, v]) => ({ k: key(v), name: v.name.replace(/\s*\((enhanced|premium)\)\s*/i, ''), where: REGION[(v.lang.split(/[-_]/)[1] || '').toLowerCase()] || v.lang, fine: /premium/i.test(vid(v)) ? 'Premium' : /enhanced/i.test(vid(v)) ? 'Enhanced' : '', on: !!voice && key(v) === key(voice) }))];
}
export function setVoice(k) { voice = k && speechSynthesis.getVoices().find(v => key(v) === k) || null; keep(VK, voice ? k : ''); soloF = null; keep(SK, ''); }
export const soloOn = () => solo(), setSolo = v => { soloF = !!v; keep(SK, v ? '1' : '0'); };
export function voiceTest(rep) { if (!on || !ac || !('speechSynthesis' in window)) return rep?.('Sound is off'); shush(); const hold = cur = { text: '' }; setTimeout(() => { if (cur === hold) speak('Hello! Do you like my voice? I can not wait to play with you today. Let us go and find a new sticker!', { rep }); }, 140); }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
// One thing is said at a time, and a sentence is always allowed to finish: a new sentence waits its turn, and a single
// word (the name of what she tapped) is not said over a sentence. The band stays soft until the last word is out.
// If the tablet itself stops a sentence part-way, the rest of it is said again from the word it stopped at.
let cur = null, waitQ = [], endT = 0, cutT = -1e9, sentT = -1e9;
const long = t => t.trim().split(/\s+/).length > 2;
const duck = d => { if (!musicBus) return; const g = musicBus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(d ? Math.min(HUSH, loud) : loud, t, d ? .08 : .45); };
function shush() { waitQ = []; cur = null; clearTimeout(endT); try { window.speechSynthesis?.cancel?.(); } catch { /* no voice */ } }
export function quiet() { shush(); if (ac) { duck(0); if (!document.hidden) wake(); } }
function speak(text, o = {}) {
  const w = !o.plain && (voice || plain), v = w && (speechSynthesis.getVoices().find(x => key(x) === key(w)) || w), u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = v?.lang || 'en-US'; u.rate = .92; u.pitch = v && FINE.test(vid(v)) ? 1 : 1.06; u.volume = 1; u.sent = o.sent ?? long(text); cur = u;
  const t0 = performance.now(), d0 = drops; let at = -1, atT = t0, nb = 0;
  u.onstart = () => { atT = performance.now(); }; u.onboundary = e => { if (typeof e.charIndex === 'number' && e.charIndex >= at) { at = e.charIndex; atT = performance.now(); nb++; } };
  const done = why => { if (cur !== u) return; cur = null; clearTimeout(endT); const now = performance.now(), left = text.length - Math.max(0, at), cut = why !== 'time' && left > 14 && now - atT < left * 45, n = (o.cuts | 0) + (cut ? 1 : 0);
    if (cut && n < (at > 0 ? 3 : 2) && on && !document.hidden) return speak(at > 0 ? text.slice(at) : text, { ...o, sent: u.sent, cuts: n, t0: o.t0 || t0, plain: o.plain || (at < 0 && now - t0 < 350) }); // stopped before the words were out: say the rest
    o.rep?.((n ? 'Stopped early ' + n + (n > 1 ? ' times' : ' time') + (cut ? '' : ', then finished') : 'Finished') + ' \u00b7 ' + ((now - (o.t0 || t0)) / 1000).toFixed(1) + ' s' + (nb ? '' : ' \u00b7 no word marks') + (drops > d0 ? ' \u00b7 band paused ' + (drops - d0) : '') + (/error/.test(why) ? ' \u00b7 ' + why : ''));
    let stuck = 0; if (why === 'time' && speechSynthesis.speaking) try { speechSynthesis.cancel(); stuck = 1; } catch { /* no voice */ }
    let q; while ((q = waitQ.shift())) if (now - q[1] < 15000) break; if (!q || !on || document.hidden) { duck(0); return wake(); } if (!stuck) return speak(q[0]); const hold = cur = { text: q[0] }; setTimeout(() => { if (cur === hold) speak(q[0]); }, 120); };
  u.onend = () => done('end'); u.onerror = e => done('error ' + (e?.error || ''));
  const tick = () => { if (cur !== u) return; if ((speechSynthesis.speaking || speechSynthesis.pending) && performance.now() - t0 < Math.min(30000, 4000 + text.length * 170)) return void (endT = setTimeout(tick, 400)); done('time'); }; // a tablet that never says it has finished
  clearTimeout(endT); endT = setTimeout(tick, 1300 + text.length * 95); duck(1); const go = () => { if (cur !== u) return; try { speechSynthesis.resume?.(); } catch { /* not paused */ } try { speechSynthesis.speak(u); } catch { done('error'); } };
  if (!solo() || ac.state !== 'running') return go(); own = 1; let went = 0; const once = () => { if (went++) return; setTimeout(() => { own = 0; }, 60); go(); }; ac.suspend().then(once, once); setTimeout(once, 160); // the band stops first, then the voice has the sound to itself
}
export const line = { text: '', t: -1e9 }; // the last thing that told her what to do, so that it can be said again
const ASKS = /\?|\b(tap|pick|find|join|put|make|match|count|give|paint|mix|listen|start|choose|wait)\b/i;
export function say(text, now) {
  if (text && text.split(' ').length > 2 && ASKS.test(text)) { line.text = text; line.t = performance.now(); }
  if (!text || !on || !ac || !('speechSynthesis' in window) || document.hidden) return;
  try { const t = performance.now();
    if (cur && !now) { if (text === cur.text) return; const push = () => { if (long(text)) sentT = t; if (t - lastTap < 350) waitQ = long(text) ? [] : waitQ.filter(q => long(q[0])); if (waitQ[waitQ.length - 1]?.[0] !== text) waitQ.push([text, t]); if (waitQ.length > 3) waitQ.shift(); }; // after her own tap only the newest line waits: older ones are about a page she has left
      if (cur.sent ?? long(cur.text)) { if (long(text) || (t - lastTap < 350 && t - sentT > 200)) push(); return; } if (t - lastTap > 350) return push(); }
    waitQ = []; cur = null; clearTimeout(endT); if (long(text)) sentT = t; if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); cutT = t; } const gap = 90 - (t - cutT); if (gap <= 0) return speak(text); const hold = cur = { text }; duck(1); setTimeout(() => { if (cur === hold) speak(text); }, gap); // a tablet can drop a line that starts in the same instant as the one before it is stopped
  } catch { /* no voice on this device */ } }
