// Light that really falls on things. At night a few true lights travel with whatever glows nearest to her: fireflies first, then the street lamps.
// The grass, the bushes, her pet and she herself brighten as one drifts by. There are always exactly three lights, dark by day, so that no material ever has to be built again.
import { THREE, canvas, texture, rnd, clamp, smooth, TAU } from './core.js';

const N = 3, FLIES = 9, GOLD = '#ffe27a', LAMP = '#ffc98a';
const dot = (stops, s = 64) => { const c = canvas(s), g = c.getContext('2d'), q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); for (const [k, v] of stops) q.addColorStop(k, v); g.fillStyle = q; g.fillRect(0, 0, s, s); return texture(c); };

export function glow(T, lamps) {
  const halo = dot([[0, 'rgba(255,255,225,1)'], [.14, 'rgba(255,240,150,.95)'], [.34, 'rgba(255,214,96,.34)'], [1, 'rgba(255,200,80,0)']]), soft = dot([[0, 'rgba(255,226,120,.9)'], [.35, 'rgba(255,214,110,.42)'], [1, 'rgba(255,205,100,0)']]);
  const lights = Array.from({ length: N }, () => { const l = new THREE.PointLight(GOLD, 0, 6.5, 1.25); l.userData.k = 0; T.scene.add(l); return l; });
  const aura = () => { const m = new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), s = new THREE.Sprite(m), p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.userData.own = p.material.userData.own = 1; p.rotation.x = -Math.PI / 2; p.renderOrder = 2; s.visible = p.visible = false; T.scene.add(s, p); return { s, p }; };
  // small wild fireflies that keep her company on the grass, and a halo for each of the big ones she can catch
  const wild = Array.from({ length: FLIES }, (_, i) => ({ a: aura(), ph: rnd(0, 9), x: 0, y: .8, z: 0, hx: 1e6, hz: 0, sp: rnd(.5, .9), i, size: rnd(.5, .7), b: 0 })), big = Array.from({ length: 4 }, aura), lamp = lamps.map(([x, z]) => ({ x, y: 2.15, z, b: 1, lamp: 1 }));
  const blink = ph => { const u = (ph * .36) % 1; return .28 + .72 * smooth(0, .22, u) * (1 - smooth(.5, .92, u)); }; // lights up quickly, fades slowly, never quite dark
  const put = (a, x, y, z, b, size, k) => { a.s.visible = a.p.visible = k * b > .01; if (!a.s.visible) return; a.s.position.set(x, y, z).lerp(T.cam.position, .03); a.s.scale.setScalar(size * (1 + b * .7)); a.s.material.opacity = k * (.25 + b * .75); const h = clamp(1.25 - y * .32, .3, 1); a.p.position.set(x, .07, z); a.p.scale.setScalar(size * (2.9 + y * 1.3)); a.p.material.opacity = k * b * h * .3; };
  let pickT = 0, lookT = 0, hers = [];
  return dt => {
    const me = T.people.me?.o.position, n = T.n || 0, cold = (T.snow || 0) > .4 || (T.rainK || 0) > .3, k = smooth(.5, .95, n); if (!me) return;
    if (k <= 0) { if (lights[0].userData.on) for (const l of lights) { l.intensity = 0; l.userData.k = 0; l.userData.src = null; l.userData.on = 0; } if (wild[0].on) { for (const f of wild) { f.a.s.visible = f.a.p.visible = false; f.on = 0; } for (const a of big) a.s.visible = a.p.visible = false; } return; }
    lights[0].userData.on = 1; wild[0].on = 1; const src = [];
    for (const f of wild) { f.ph += dt; f.fade = clamp((f.fade ?? 0) + (Math.hypot(f.hx - me.x, f.hz - me.z) < 15 && !cold && !f.gone ? dt : -dt * 1.4));
      if (f.fade <= 0 && !cold) { f.gone = 0; for (let t = 0; t < 8; t++) { const a = rnd(0, TAU), r = rnd(2.2, 10), x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r; if (T.dry(x, z)) { f.hx = x; f.hz = z; break; } } f.life = rnd(14, 30); } if ((f.life -= dt) < 0) f.gone = 1;
      const t = f.ph * f.sp; f.x = f.hx + Math.sin(t * .9 + f.i) * 1.5 + Math.sin(t * 2.1) * .4; f.z = f.hz + Math.cos(t * .7 + f.i * 2) * 1.3 + Math.cos(t * 1.9) * .35; f.y = .75 + Math.sin(t * 1.3 + f.i) * .38; f.b = blink(f.ph + f.i * .31); put(f.a, f.x, f.y, f.z, f.b, f.size, k * f.fade); if (f.fade > .05) { f.w = f.fade; src.push(f); } }
    let j = 0; for (const b of T.bugList || []) if (b.k === 'glow' && j < big.length) { const p = b.o.position, s = b.src ||= { b: 1, w: 1, big: 1 }; s.x = p.x; s.y = Math.max(.35, p.y); s.z = p.z; s.b = b.hold > 0 || b.got ? 1 : .35 + .65 * blink((b.ph || 0) * .9); put(big[j++], p.x, p.y, p.z, s.b, .95 * (b.o.scale.x || 1), k); src.push(s); } for (; j < big.length; j++) big[j].s.visible = big[j].p.visible = false;
    if ((lookT -= dt) < 0) { lookT = 2; hers = T.ents.filter(e => e.t === 'item' && e.it.t === 'lamp').map(e => e.glow ||= { x: 0, y: 2.15, z: 0, b: 1, lamp: 1, o: e.o }); } // and the lamps she put up herself
    for (const l of hers) { l.x = l.o.position.x; l.z = l.o.position.z; if (l.o.parent && Math.hypot(l.x - me.x, l.z - me.z) < 9) src.push(l); }
    for (const l of lamp) if (Math.hypot(l.x - me.x, l.z - me.z) < 9) src.push(l);
    // the three that matter most to what she can see; a light that changes places fades out first
    if ((pickT -= dt) < 0) { pickT = .3; for (const s of src) s.d = Math.hypot(s.x - me.x, s.z - me.z) + (s.big ? -3 : 0) - (lights.some(l => l.userData.src === s) ? 1.5 : 0); const top = src.sort((a, b) => a.d - b.d).slice(0, N), free = top.filter(s => !lights.some(l => l.userData.src === s)); for (const l of lights) { const u = l.userData; if (!u.src || !top.includes(u.src)) u.next = free.shift() || null; else u.next = u.src; } }
    for (const l of lights) { const u = l.userData; if (u.src !== u.next) { u.k -= dt * 3.5; if (u.k <= 0) { u.k = 0; u.src = u.next; } } else if (u.src) u.k = Math.min(1, u.k + dt * 2.2); const s = u.src; if (!s) { l.intensity = 0; continue; } l.position.set(s.x, s.y + (s.lamp ? .3 : .45), s.z); l.color.set(s.lamp ? LAMP : GOLD); l.distance = s.lamp ? 8 : s.big ? 6.5 : 5; l.intensity = k * u.k * (s.lamp ? 1.5 : (s.big ? 1.25 : .8) * s.b * (s.w ?? 1)); }
  };
}
