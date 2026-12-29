// The island: ground, sea, weather, townsfolk, building.
import { THREE, Kit, MAT, canvas, texture, tween, ease, bounce, popIn, wait, rnd, pick, rng, clamp, lerp, smooth, TAU, sym, shade, ball, cyl, cap, $, dispose } from './core.js';
import { ITEMS, SHOP, PAL as P, fountain, easel, boat, dock, cloud, giftBalloon } from './models.js';
import { house, site, lot, pet as petModel } from './home.js';
import { Person } from './character.js';
import { play, say } from './audio.js';
import { state, save, img, makeup, clothImg } from './store.js';
import { WISH, DRAW } from './themes.js';
import { word, sparkle, giveHearts, thumb, itemThumb, iconThumb, btn, im, svg, hearts } from './ui.js';

// The town is on the west side; her own land is on the east side, joined by a neck of land that carries the street.
const A = 25.5, B = 17.5, MX = 49, MZ = 1, MA = 19, MB = 15.5, X0 = -27, GW = 96, GH = 38, CX = 21, TW = 104, TH = 42, SX = 184, SZ = 80; // island half sizes, grid, texture span, sea span
const sq = (x, z, a, b) => (Math.abs(x / a) ** 2.8 + Math.abs(z / b) ** 2.8) ** (1 / 2.8), join = (a, b, k) => { const h = clamp(.5 + (a - b) / (2 * k)); return lerp(b, a, h) + k * h * (1 - h); };
export const land = (x, z) => {
  const a = Math.atan2(z / B, x / A), t = (1 - sq(x, z, A, B) * (1 + .022 * Math.sin(a * 5 + 1) + .02 * Math.sin(a * 3))) * B; if (x < 12) return t;
  const q = Math.atan2(z - MZ, x - MX), m = (1 - sq(x - MX, z - MZ, MA, MB) * (1 + .02 * Math.sin(q * 5 + 2))) * MB, n = Math.min(5 - Math.abs(z - 1.6), x - 14, 42 - x); return join(join(t, m, 1.5), n, 1.5);
};
export const HOME = [49, -5.6], EDGE = { x0: -21, x1: 64, z0: -9, z1: 17 };
export const LOTS = [{ x: 39.3, z: -4.9, w: 7, d: 6, c: 5 }, { x: 58.7, z: -4.9, w: 7, d: 6, c: 8 }, { x: 40.6, z: 8, w: 8.500, d: 6, c: 10 }, { x: 57.4, z: 8, w: 8.500, d: 6, c: 12 }];
const beach = (x, z) => x > 27 ? 1.9 : 1.9 + 3.6 * smooth(.8, 1, (x / A * .72 + z / B * .69) / Math.max(.01, Math.hypot(x / A, z / B)));
const ROADS = [{ w: 3, p: [[-20, 1.6], [62, 1.6]] }, { w: 2.2, p: [[-12, 1.6], [-12, 9.500], [0, 9.500], [12, 9.500], [12, 1.6]] }, { w: 2.4, p: [[0, 1.6], [0, 16.6]] }, { w: 2, p: [[-20, 1.6], [-20, -2]] }, { w: 2.2, p: [[49, 1.6], [49, 13]] }, { w: 2, p: [[49, 1.6], [49, -2.6]] }], PLAZA = [0, 8.500, 4.4];
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const road = (x, z) => { let d = Math.hypot(x - PLAZA[0], z - PLAZA[1]) - PLAZA[2]; for (const r of ROADS) for (let i = 1; i < r.p.length; i++) d = Math.min(d, segD(x, z, r.p[i - 1], r.p[i]) - r.w / 2); return d; };
export const SPOT = { salon: [-12, -2.6], boutique: [0, -2.8], art: [12, -2.6], pets: [-20, -4.6], home: HOME };
const EASEL = [[-6.2, -1.6], [6.2, -1.6], [17.6, -1.8], [-16, -1.8]];
const SEASON = [{ leaf: '#ffb0cf', pine: '#8fd8ae', g: ['#b9eaa6', '#a9e09a', '#c9f0b2'], fall: '#ffc2da' }, { leaf: '#92d98a', pine: '#74c79a', g: ['#a6e399', '#97d98d', '#b6eaa2'], fall: null }, { leaf: '#ffb164', pine: '#8cc79a', g: ['#dfe09a', '#d3d288', '#e9e6a8'], fall: '#ff9d4d' }, { leaf: '#f3f8ff', pine: '#cfe9ea', g: ['#f1f6ff', '#e3edfb', '#fbfdff'], fall: '#ffffff' }];

export class Town {
  constructor(renderer, env) {
    const s = this.scene = new THREE.Scene(); s.environment = env; s.environmentIntensity = .5; s.background = new THREE.Color('#bfe6ff'); s.fog = new THREE.Fog('#bfe6ff', 70, 150);
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 260); this.tgt = new THREE.Vector3(0, 0, 3); this.dist = 30; this.want = { x: 0, z: 3, d: 30 };
    s.add(this.hemi = new THREE.HemisphereLight('#fff8ff', '#ffdcc4', 1.05)); const d = this.sun = new THREE.DirectionalLight('#fff0d8', 2.35); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 3; d.shadow.normalBias = .05; d.shadow.bias = -.0004; s.add(d, d.target);
    this.ents = []; this.people = {}; this.pets = []; this.t = 0; this.n = state.night ? 1 : 0; this.grid = new Uint8Array(GW * GH); this.anim = []; this.models = new Map(); this.ray = new THREE.Raycaster();
    this.ground(); this.sea(); this.fixed(); this.weather(); this.setSeason(state.season, true); this.build(); this.light();
  }
  // ---------- terrain ----------
  ground() {
    const g = new THREE.PlaneGeometry(TW + 8, TH + 8, 250, 110); g.rotateX(-Math.PI / 2); g.translate(CX, 0, 0); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = land(x, z), b = beach(x, z); p.setY(i, d > 0 ? lerp(-.42, -.1, smooth(0, b, d)) + .1 * smooth(b - .15, b + .3, d) : -.42 + Math.max(d * .45, -2.2)); uv.setXY(i, (x - CX) / TW + .5, .5 - z / TH); } g.computeVertexNormals();
    this.gc = canvas(4096, Math.round(4096 * TH / TW)); this.gt = texture(this.gc); this.gt.anisotropy = 8; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.gt, roughness: .95 })); m.receiveShadow = true; this.scene.add(m);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const [x, z] = this.pos(i, j); if (land(x, z) < 1.3) this.grid[j * GW + i] = 1; else if (road(x, z) < .35) this.grid[j * GW + i] = 2; }
    const tuft = new Kit({ ao: false }); for (let i = 0; i < 3; i++) tuft.add(cyl(.005, .05, .26, .01, 5), '#eefbe2', (i - 1) * .07, 0, 0, { rz: (1 - i) * .35, m: 'leaf' }); this.tuftG = tuft.build().children[0].geometry;
    const N = 700, NF = 420, r = rng(9); this.tufts = new THREE.InstancedMesh(this.tuftG, this.tuftM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), N); this.tufts.receiveShadow = true; const fl = new Kit({ ao: false }); for (let i = 0; i < 5; i++) fl.add(ball(.055, 6), '#fff', Math.sin(i * 1.256) * .06, .12, Math.cos(i * 1.256) * .06, { s: [1, .5, 1] }); const flg = fl.build().children[0].geometry; this.flowers = new THREE.InstancedMesh(flg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), NF);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = ['#ffffff', '#ff9cc2', '#ffe07a', '#c9b1ff', '#9ed3ff']; const put = (mesh, n, sc) => { for (let i = 0; i < n;) { const x = r() * 95 - 26, z = r() * 36 - 18; if (land(x, z) < beach(x, z) + .5 || road(x, z) < .6 || LOTS.some(l => Math.abs(x - l.x) < l.w / 2 + .8 && Math.abs(z - l.z) < l.d / 2 + .8) || Math.abs(x - HOME[0]) < 6.2 && Math.abs(z - HOME[1]) < 4.8) continue; mesh.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, r() * 6), new THREE.Vector3().setScalar(sc * (.7 + r() * .7)))); i++; } };
    put(this.tufts, N, 1); put(this.flowers, NF, 1); for (let i = 0; i < NF; i++) this.flowers.setColorAt(i, new THREE.Color(col[i % 5])); this.scene.add(this.tufts, this.flowers);
  }
  paint(se) {
    const c = this.gc, g = c.getContext('2d'), S = c.width / TW, X = x => (x - CX + TW / 2) * S, Z = z => (z + TH / 2) * S, r = rng(3), w = c.width, h = c.height; g.fillStyle = '#ffe9c4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8000; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(225,180,125,.25)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2, 0, TAU); g.fill(); }
    const shape = k => { // outline of the grass, traced cell by cell
      const p = new Path2D(), q = .5, nx = Math.round(TW / q), nz = Math.round(TH / q), f = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = CX - TW / 2 + i * q, z = j * q - TH / 2; f[j * (nx + 1) + i] = land(x, z) - beach(x, z) - k + .06 * Math.sin(x * 2.1 + z) * Math.sin(z * 1.7); }
      const o = .6; for (let j = 0; j < nz; j++) { let run = -1; const end = i => { if (run >= 0) p.rect(run * q * S - o, j * q * S - o, (i - run) * q * S + 2 * o, q * S + 2 * o); run = -1; }; for (let i = 0; i < nx; i++) { const v = [f[j * (nx + 1) + i], f[j * (nx + 1) + i + 1], f[(j + 1) * (nx + 1) + i + 1], f[(j + 1) * (nx + 1) + i]], c = v.filter(x => x > 0).length; if (c === 4) { if (run < 0) run = i; continue; } end(i); if (!c) continue; const pt = [[0, 0], [1, 0], [1, 1], [0, 1]], out = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4], A = pt[e], B = pt[(e + 1) % 4]; if (a > 0) out.push(A); if (a > 0 !== b > 0) { const t = a / (a - b); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } } out.forEach((u, e) => p[e ? 'lineTo' : 'moveTo']((i + u[0]) * q * S, (j + u[1]) * q * S)); p.closePath(); } end(nx); } return p; };
    const q = SEASON[se], rim = this.rim ||= shape(-.12), turf = this.turf ||= shape(.08); g.fillStyle = shade(q.g[1], -.035); g.fill(rim); const sandy = c, top = canvas(w, h); { const g = top.getContext('2d'); g.fillStyle = q.g[0]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 720; i++) { const x = r() * w, y = r() * h, R = 25 + r() * 80, k = g.createRadialGradient(x, y, 0, x, y, R), col = q.g[1 + (i % 2)]; k.addColorStop(0, col); k.addColorStop(1, col + '00'); g.globalAlpha = .55; g.fillStyle = k; g.fillRect(x - R, y - R, R * 2, R * 2); } g.globalAlpha = 1;
    for (let i = 0; i < 4500; i++) { const x = r() * w, y = r() * h; g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.28)' : shade(q.g[1], -.07) + '66'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 6 - r() * 4); g.stroke(); }
      g.globalCompositeOperation = 'destination-in'; g.fill(turf); } sandy.getContext('2d').drawImage(top, 0, 0); top.width = 0; g.save();
    const way = (lw, st) => { g.strokeStyle = g.fillStyle = st; g.lineCap = g.lineJoin = 'round'; for (const R of ROADS) { g.lineWidth = (R.w + lw) * S; g.beginPath(); R.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.stroke(); } g.beginPath(); g.arc(X(PLAZA[0]), Z(PLAZA[1]), (PLAZA[2] + lw / 2) * S, 0, TAU); g.fill(); };
    way(.5, shade(q.g[1], -.04)); way(.32, '#fffaf3'); way(0, '#f3dfe3');
    const st = ['#fff3ee', '#ffe7ea', '#f6e6fb', '#fff0d9', '#e9eefc']; for (let z = -TH / 2; z < TH / 2; z += .52) for (let x = CX - TW / 2, k = 0; x < CX + TW / 2; x += .62, k++) { const cx = x + (Math.round(z / .52) % 2 ? .31 : 0) + (r() - .5) * .08, cz = z + (r() - .5) * .08, pd = Math.hypot(cx - PLAZA[0], cz - PLAZA[1]); if (road(cx, cz) > -.22 || pd < PLAZA[2]) continue; g.fillStyle = st[Math.floor(r() * 5)]; g.beginPath(); g.roundRect(X(cx) - .27 * S, Z(cz) - .22 * S, .54 * S, .44 * S, .15 * S); g.fill(); }
    for (let R = 2.3, n = 26; R < PLAZA[2]; R += .56, n += 6) for (let i = 0; i < n; i++) { const a = i / n * TAU, L = TAU * R / n; g.save(); g.translate(X(PLAZA[0] + Math.cos(a) * R), Z(PLAZA[1] + Math.sin(a) * R)); g.rotate(a); g.fillStyle = ['#ffd5e4', '#fff3ee', '#e6dcff', '#fff0d9'][(i + Math.round(R / .56)) % 4]; g.beginPath(); g.roundRect(-.23 * S, -L * .44 * S, .46 * S, L * .88 * S, .13 * S); g.fill(); g.restore(); }
    g.restore(); this.gt.needsUpdate = true;
  }
  sea() {
    const n = 232, nz = 112, data = new Uint8Array(n * nz * 4); for (let j = 0; j < nz; j++) for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * SX + CX, z = ((j + .5) / nz - .5) * SZ, k = (j * n + i) * 4; data[k] = clamp(-land(x, z) / 16) * 255; data[k + 3] = 255; }
    const t = new THREE.DataTexture(data, n, nz); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    this.seaM = new THREE.ShaderMaterial({ transparent: true, fog: false, uniforms: { d: { value: t }, t: { value: 0 }, n: { value: 0 }, sky: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: `uniform sampler2D d;uniform float t,n;uniform vec3 sky;varying vec3 p;
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float v(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 u=vec2((p.x-${CX.toFixed(1)})/${SX.toFixed(1)}+.5,p.z/${SZ.toFixed(1)}+.5);float e=(all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1))))?texture2D(d,u).r*16.:16.;float w=v(p.xz*.55+t*.25)*.9+v(p.xz*1.3-t*.3)*.35;
      vec3 c=mix(vec3(.60,.93,.87),vec3(.42,.80,.95),smoothstep(.2,5.,e+w*.8));c=mix(c,vec3(.36,.66,.93),smoothstep(5.,16.,e+w));
      float s=smoothstep(.80,.83,v(p.xz*vec2(.9,2.2)+vec2(t*.35,t*.1))*.6+v(p.xz*vec2(2.1,4.)-t*.2)*.4);c+=s*.18;
      float f=smoothstep(.34,.18,e-.12*sin(t*1.1+w*4.)-.1);float f2=smoothstep(.1,.0,abs(e-1.15-.4*sin(t*.7)+w*.35-.2))*.75*smoothstep(2.4,1.,e);c=mix(c,vec3(1.),max(f*.95,f2));
      c=mix(c,c*vec3(.30,.36,.66)+vec3(.02,.02,.09)+s*.12,n);float fog=smoothstep(45.,125.,distance(p,cameraPosition)-10.);c=mix(c,sky,fog);gl_FragColor=vec4(c,mix(.72,.97,smoothstep(0.,1.6,e)));
      #include <colorspace_fragment>
      }` });
    // colours above are display values, so undo the output transform
    this.seaM.fragmentShader = this.seaM.fragmentShader.replace('#include <colorspace_fragment>', ''); const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), this.seaM); m.rotation.x = -Math.PI / 2; m.position.set(CX, -.3, 0); this.scene.add(m);
  }
  pos(i, j) { return [i + X0 + .5, j - GH / 2 + .5]; } cell(x, z) { return [Math.floor(x - X0), Math.floor(z + GH / 2)]; }
  block(x, z, w, d, v) { const [i0, j0] = this.cell(x - w / 2 + .5, z - d / 2 + .5); for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) if (i >= 0 && j >= 0 && i < GW && j < GH) this.grid[j * GW + i] = v; }
  fixed() {
    const add = (o, x, z, y = 0) => { o.position.set(x, y, z); this.scene.add(o); return o; }; this.shops = {}; this.signMesh = {};
    for (const [k, [x, z]] of Object.entries(SPOT)) { if (k === 'home') continue;
      const o = add(SHOP[k](), x, z), s = o.userData.sign; this.shops[k] = o; this.block(x, z - .4, 7, 5, 1);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(...s.size), new THREE.MeshStandardMaterial({ roughness: .7 })); m.position.set(0, s.y, s.z); o.add(m); this.signMesh[k] = m;
      this.ents.push({ t: 'shop', id: k, o, box: [6, 6.4, 4.6], cy: 3.2, tap: () => { bounce(o, .06); play('boing'); this.onShop?.(k); } });
    }
    this.easels = EASEL.map(([x, z]) => { const o = add(easel(), x, z); this.block(x, z, 3, 1, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.44), new THREE.MeshStandardMaterial({ roughness: .8 })); m.position.set(0, 1.65, .12); m.visible = false; o.add(m); const e = { o, m }; this.ents.push({ t: 'easel', o, box: [2.4, 2.8, .8], cy: 1.4, tap: () => { bounce(o, .1); play('spark'); word('art'); this.onEasel?.(); } }); return e; });
    const f = add(fountain(), 0, 8.5); this.block(0, 8.5, 5, 5, 1); this.ents.push({ t: 'fountain', o: f, box: [4.2, 2.8, 4.2], cy: 1.4, tap: () => { bounce(f, .08); play('splash'); this.splash = 1.5; word('water'); } });
    const N = 90; this.dropG = new THREE.InstancedMesh(ball(.07, 8), new THREE.MeshStandardMaterial({ color: '#c9f0ff', roughness: .1, emissive: '#8fd8f8', emissiveIntensity: .25 }), N); this.dropG.frustumCulled = false; this.scene.add(this.dropG); this.drops = [...Array(N)].map((_, i) => ({ t: i / N, a: i * 2.4, k: i % 3 }));
    add(dock(), 0, 16.2, -.12); const b = add(boat(), 4.6, 20.4, -.55); this.anim.push(t => { b.position.y = -.5 + Math.sin(t * 1.3) * .07; b.rotation.z = Math.sin(t) * .04; b.rotation.x = Math.sin(t * .7) * .03; }); this.ents.push({ t: 'boat', o: b, box: [3, 3, 1.6], cy: 1.2, tap: () => { bounce(b, .1); play('splash'); word('boat'); } });
    // framing trees behind the shops
    const r = rng(12); for (let i = 0; i < 52; i++) { const x = -21 + i * 1.7 + (r() - .5), z = -8.6 - r() * 4.6; if (land(x, z) < 2.6 || Math.abs(x + 20) < 3.4 && z > -8 || x > 27 && z > -10.4) continue; const id = r() < .6 ? 'tree' : 'pine', o = add(this.clone(id), x, z); o.scale.setScalar(.95 + r() * .5); o.userData.baseScale = o.scale.x; this.block(x, z, 1, 1, 1); this.ents.push({ t: 'tree', o, box: [1.7, 2.8, 1.5], cy: 1.4, tap: () => { bounce(o); play('pop'); word(ITEMS[id].w); this.shake(o); } }); }
    this.clouds = [0, 1, 2, 3, 4, 5].map(i => { const o = add(cloud(i + 2), -40 + i * 26, -24 - (i % 2) * 8, 9 + (i % 2) * 3); o.scale.setScalar(1.3); return o; }); this.cloudM = MAT.matte;
    // soft pools of light at night
    const c = canvas(128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,140,.95)'); q.addColorStop(.4, 'rgba(255,196,120,.4)'); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    this.poolM = new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }); for (const [x, z] of Object.values(SPOT)) this.pool(this.scene, 5, x, z + 3.6); this.pool(this.scene, 5.5, 0, 8.5);
    for (const [x, z] of [[27, -.7], [33, 3.9], [46.600, 3.7], [51.400, 3.7]]) { const o = add(this.clone('lamp'), x, z); this.block(x, z, 1, 1, 1); this.pool(o, 2.6); }
  }
  pool(par, r, x = 0, z = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), this.poolM); m.rotation.x = -Math.PI / 2; m.position.set(x, .06, z); m.renderOrder = 2; par.add(m); return m; }
  clone(id) { if (id === 'swing' || id === 'fly') return ITEMS[id].b(); if (!this.models.has(id)) this.models.set(id, ITEMS[id].b()); return this.models.get(id).clone(); }
  weather() {
    const N = 170; this.wx = [...Array(N)].map(() => ({ x: rnd(-28, 28), y: rnd(0, 16), z: rnd(-18, 20), s: rnd(.5, 1.2), a: rnd(9) })); const g = new THREE.SphereGeometry(.1, 7, 5); g.scale(1, .35, .7);
    this.wm = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .8 }), N); this.wm.frustumCulled = false; this.scene.add(this.wm);
    this.bugs = [...Array(7)].map((_, i) => { const o = new THREE.Group(), k = [P.pink, P.yellow, P.lav, P.sky][i % 4]; o.userData.w = [-1, 1].map(s => { const q = new Kit({ ao: false }); q.add(ball(.11, 10), k, s * .1, 0, 0, { s: [1, .15, 1.2] }); q.add(ball(.07, 8), '#fff', s * .09, .012, 0, { s: [1, .15, 1] }); const m = q.build(false); o.add(m); return m; }); o.userData.p = rnd(99); this.scene.add(o); return o; });
    const st = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { const a = rnd(TAU), y = rnd(.05, .8); st.set([Math.cos(a) * 170 * Math.sqrt(1 - y * y), y * 120, Math.sin(a) * 170 * Math.sqrt(1 - y * y)], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(st, 3)); this.starM = new THREE.PointsMaterial({ color: '#fff', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }); this.scene.add(new THREE.Points(sg, this.starM));
  }
  setSeason(s, now) {
    state.season = s; const q = SEASON[s], c = [MAT.leaf.color.clone(), MAT.pine.color.clone(), this.tuftM.color.clone()], to = [q.leaf, q.pine, q.g[1]].map(x => new THREE.Color(x)); this.paint(s); this.tufts.visible = s !== 3; this.flowers.visible = s < 2;
    this.wm.visible = !!q.fall; if (q.fall) this.wm.material.color.set(q.fall); this.bugs.forEach(b => b.visible = s < 2); const set = t => [MAT.leaf, MAT.pine, this.tuftM].forEach((m, i) => m.color.copy(c[i]).lerp(to[i], t)); const sn = this.snow || 0, go = t => { set(t); this.snow = lerp(sn, s === 3 ? 1 : 0, t); if (this.starM) this.light(); }; now ? go(1) : tween(1.2, go);
  }
  light() {
    const n = this.n, dim = 1 - .5 * n * (this.snow || 0), L = (o, a, b) => o.color.set(a).lerp(new THREE.Color(b), n); L(this.sun, '#fff0d8', '#9fb0ff'); this.sun.intensity = lerp(2.35, .75, n) * dim; L(this.hemi, '#fff8ff', '#8f8cf0'); this.hemi.groundColor.set('#ffdcc4').lerp(new THREE.Color('#5c4a8c'), n); this.hemi.intensity = lerp(1.05, .85, n) * dim;
    this.scene.environmentIntensity = lerp(.5, .16, n) * dim; const sky = new THREE.Color('#bfe6ff').lerp(new THREE.Color('#3a3f86'), n); this.scene.background.copy(sky); this.scene.fog.color.copy(sky); MAT.glow.emissiveIntensity = n * 1.15; this.poolM.opacity = n * .62 * (1 - .4 * (this.snow || 0)); this.starM.opacity = n; this.seaM.uniforms.n.value = n; this.seaM.uniforms.sky.value.set(sky.getHex(THREE.SRGBColorSpace)).convertLinearToSRGB();
  }
  setNight(v) { state.night = v; const a = this.n; tween(1.4, t => { this.n = lerp(a, v ? 1 : 0, t); this.light(); }, ease.inOut); }

  // ---------- contents from the save ----------
  build() {
    this.setHouse(); LOTS.forEach((l, i) => this.addLot(i)); for (const it of state.items) { const d = ITEMS[it.t]; if (d && !this.can(d, it.x, it.z)) [it.x, it.z] = this.spot(d, it.x, it.z); this.addItem(it); } this.addPet(); for (const id in state.folk) this.addPerson(id); for (const id of state.pals) this.addPal(id); this.refreshArt(); this.refreshSigns(); this.nextAsk = 2.5; this.nextGift = 22;
  }
  addItem(it, pop) {
    const d = ITEMS[it.t]; if (!d) return; const o = d.pet ? this.clone(it.t) : this.clone(it.t); o.position.set(it.x, 0, it.z); if (d.f % 2 === 0) o.position.x += 0; this.scene.add(o); const e = { t: 'item', it, o, d }; if (it.t === 'lamp') this.pool(o, 2.6);
    const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); e.box = [Math.min(s.x, 5.5), Math.max(s.y, .9), Math.min(s.z, 4)]; e.cy = e.box[1] / 2; this.ents.push(e); if (o.userData.anim) { e.fn = o.userData.anim; this.anim.push(e.fn); }
    if (d.pet) { e.pet = { o, path: [], wait: rnd(1, 5), hop: 0, e }; this.pets.push(e.pet); } else this.block(it.x, it.z, d.f, d.f > 1 ? Math.max(1, d.f - 1) : 1, 1);
    e.tap = () => { if (d.pet) { play(it.t); e.pet.joy = 1.2; } else { bounce(o, .14); play(it.t === 'pond' ? 'splash' : 'pop'); if (it.t === 'tree' || it.t === 'bush') this.shake(o); } word(d.w); }; if (pop) popIn(o); return e;
  }
  snapTo(d, x, z) { const D = d.f > 1 ? d.f - 1 : 1, s = (v, n) => n % 2 ? Math.floor(v) + .5 : Math.round(v); return [s(x, d.f), s(z, D)]; }
  can(d, x, z) { if (!d.pet) return this.fits(d, x, z); const [i, j] = this.cell(x, z); return land(x, z) > 1.6 && i >= 0 && j >= 0 && i < GW && j < GH && this.grid[j * GW + i] !== 1; } // a pet may stand on a road, never inside a house
  spot(d, x, z) { for (let r = 0; r < 40; r++) for (let a = 0; a < Math.max(1, r * 7); a++) { const q = a / Math.max(1, r * 7) * TAU, p = this.snapTo(d, x + Math.cos(q) * r, z + Math.sin(q) * r); if (this.can(d, ...p)) return p; } return this.snapTo(d, x, z); }
  // her house, or the building site where it will stand
  setHouse() {
    if (this.shops.home) { this.scene.remove(this.shops.home); this.ents = this.ents.filter(e => e.id !== 'home'); const sm = this.signMesh.home; this.shops.home.traverse(m => m.geometry && m !== sm && m.geometry.dispose()); if (sm) { sm.geometry.dispose(); sm.material.dispose(); } delete this.signMesh.home; } const spec = state.house, o = spec ? house(spec) : site(); o.position.set(HOME[0], 0, HOME[1]); this.scene.add(o); this.shops.home = o; this.block(HOME[0], HOME[1], 10, 6, 1);
    if (spec) { const s = o.userData.sign, m = new THREE.Mesh(new THREE.PlaneGeometry(...s.size), new THREE.MeshStandardMaterial({ roughness: .7 })); m.position.set(s.x, s.y, s.z); o.add(m); this.signMesh.home = m; this.refreshSigns(); }
    this.ents.push({ t: 'shop', id: 'home', o, box: [spec ? 7.500 : 10.500, spec ? 6.5 : 4.5, 6], cy: spec ? 3.2 : 2.2, tap: () => { bounce(o, .05); play('boing'); this.onShop?.('home'); } }); return o;
  }
  addLot(i) { if (state.land[i]) return; const l = LOTS[i], o = lot(l.w, l.d, l.c, i); o.position.set(l.x, 0, l.z); this.scene.add(o); this.block(l.x, l.z, l.w + 1 | 0, l.d + 1 | 0, 1); this.ents.push({ t: 'lot', id: 'lot' + i, i, o, box: [l.w + .6, 1.9, l.d + .6], cy: .95, tap: () => { bounce(o, .05); play('boing'); this.onLot?.(i); } }); }
  dropLot(i) { const e = this.ents.find(e => e.id === 'lot' + i); if (!e) return; this.ents = this.ents.filter(x => x !== e); this.reblock(); return tween(.5, t => e.o.scale.set(1, Math.max(.01, 1 - t), 1)).then(() => dispose(e.o)); }
  addPet(pop) {
    if (this.mine) { dispose(this.mine.o); this.pets = this.pets.filter(p => p !== this.mine); this.ents = this.ents.filter(e => e.t !== 'mypet'); this.mine = null; } if (!state.pet) return; const me = this.people.me?.o.position || { x: HOME[0], z: 1 }, o = petModel(state.pet), q = { o, path: [], wait: 3, hop: 0, mine: 1 }; o.position.set(me.x - 1.7, 0, me.z + .5); this.scene.add(o); this.mine = q; this.trail = []; this.pets.push(q);
    this.ents.push({ t: 'mypet', o, box: [1, 1.5, 1.1], cy: .75, tap: () => { play(state.pet.k in { panda: 1, drag: 1 } ? 'bun' : state.pet.k); q.joy = 1.4; const p = this.screen(o.position, 1); sparkle(p.x, p.y, 10, ['heart'], 200); word(ITEMS[state.pet.k].w); } }); if (pop) { popIn(o); q.joy = 2; }
  }
  reset() { // another saved game takes over
    const mine = e => ['item', 'folk', 'pal', 'mypet', 'lot', 'gift'].includes(e.t); this.walked = 0; for (const e of this.ents) if (mine(e)) { if (e.q) { this.drop(e.q); e.q.p.free(); } else dispose(e.o); this.scene.remove(e.o); if (e.fn) this.anim = this.anim.filter(f => f !== e.fn); } this.ents = this.ents.filter(e => !mine(e)); this.people = {}; this.pets = []; this.mine = this.gift = null; this.drive = null; for (const e of this.easels) e.id = undefined; this.reblock(); this.n = state.night ? 1 : 0; this.setSeason(state.season, true); this.build(); this.light();
  }
  removeItem(e) { dispose(e.o); this.ents = this.ents.filter(x => x !== e); this.anim = this.anim.filter(f => f !== e.fn); if (e.pet) this.pets = this.pets.filter(p => p !== e.pet); else this.reblock(); state.items = state.items.filter(i => i !== e.it); save(); }
  reblock() { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const [x, z] = this.pos(i, j), k = j * GW + i; this.grid[k] = land(x, z) < 1.3 ? 1 : road(x, z) < .35 ? 2 : 0; } for (const [k, [x, z]] of Object.entries(SPOT)) k === 'home' ? this.block(x, z, 10, 6, 1) : this.block(x, z - .4, 7, 5, 1); LOTS.forEach((l, i) => { if (!state.land[i]) this.block(l.x, l.z, l.w + 1 | 0, l.d + 1 | 0, 1); }); for (const [x, z] of [[27, -.7], [33, 3.9], [46.600, 3.7], [51.400, 3.7]]) this.block(x, z, 1, 1, 1); for (const [x, z] of EASEL) this.block(x, z, 3, 1, 1); this.block(0, 8.5, 5, 5, 1); for (const e of this.ents) if (e.t === 'tree') this.block(e.o.position.x, e.o.position.z, 1, 1, 1); else if (e.t === 'item' && !e.d.pet && !e.held) this.block(e.it.x, e.it.z, e.d.f, e.d.f > 1 ? Math.max(1, e.d.f - 1) : 1, 1); }
  fits(d, x, z) { const f = d.f, D = f > 1 ? Math.max(1, f - 1) : 1, [i0, j0] = this.cell(x - f / 2 + .5, z - D / 2 + .5); for (let j = j0; j < j0 + D; j++) for (let i = i0; i < i0 + f; i++) if (this.grid[j * GW + i] !== 0) return false; return true; }
  addPerson(id) {
    const f = state.folk[id], p = new Person(f.look, makeup(id), 512); p.set(f.look, clothImg(f.look)); const o = p.root, h = id === 'me' ? [HOME[0], .9] : this.freeRoad(); o.position.set(h[0], 0, h[1]); this.scene.add(o); const q = { id, p, o, path: [], wait: rnd(.5, 6), sp: id === 'me' ? 4.4 : rnd(1.2, 1.7), me: id === 'me' }; this.people[id] = q; if (q.me) { const m = new THREE.Mesh(new THREE.RingGeometry(.52, .64, 36), new THREE.MeshBasicMaterial({ color: '#ff6fa3', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); m.rotation.x = -Math.PI / 2; m.position.y = .05; m.renderOrder = 3; o.add(m); }
    this.ents.push({ t: 'folk', id, o, box: [1, 1.9, .9], cy: .95, q, tap: () => { if (q.ask) return this.onAsk?.(q.ask); p.wave(); play('spark'); q.path = []; q.wait = 2.5; q.o.rotation.y = 0; id === 'me' ? word('me') : (word(f.n), say('Hi! I am ' + f.n)); } });
  }
  refreshPerson(id) { const q = this.people[id], f = state.folk[id]; q.p.mk = makeup(id); q.p.set(f.look, clothImg(f.look)); q.p.repaint(); }
  addPal(id, pop) { // a drawing that has come to life
    const im = img.get(id); if (!im) return; const S = 256, c = canvas(S), g = c.getContext('2d'), k = Math.min((S - 28) / im.width, (S - 28) / im.height), w = im.width * k, h = im.height * k, edge = canvas(S), eg = edge.getContext('2d');
    for (let i = 0; i < 20; i++) eg.drawImage(im, S / 2 - w / 2 + Math.cos(i / 20 * TAU) * 9, S - 11 - h + Math.sin(i / 20 * TAU) * 9, w, h); eg.globalCompositeOperation = 'source-in'; eg.fillStyle = '#fff'; eg.fillRect(0, 0, S, S); g.drawImage(edge, 0, 0); g.drawImage(im, S / 2 - w / 2, S - 11 - h, w, h);
    const o = new THREE.Group(), pl = new THREE.PlaneGeometry(1.7, 1.7), m1 = new THREE.MeshStandardMaterial({ map: texture(c), alphaTest: .45, roughness: .7 }), m2 = new THREE.MeshStandardMaterial({ map: texture(edge), alphaTest: .45, roughness: .8, side: THREE.DoubleSide }), inn = new THREE.Group(); inn.position.y = .85;
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(pl, m2); m.position.z = (i - 3) * .022; m.castShadow = i === 3; inn.add(m); } const fr = new THREE.Mesh(pl, m1); fr.position.z = .07; inn.add(fr); const bk = new THREE.Mesh(pl, m1); bk.rotation.y = Math.PI; bk.position.z = -.07; inn.add(bk); o.add(inn);
    const [x, z] = pop || this.freeRoad(); o.position.set(x, 0, z); this.scene.add(o); const pet = { o, inn, path: [], wait: rnd(1, 4), hop: 0, flat: 1 }; this.pets.push(pet); this.ents.push({ t: 'pal', o, id, box: [1.4, 1.7, .6], cy: .85, tap: () => { pet.joy = 1.5; play('boing'); play('spark'); const s = this.screen(o.position, 1); sparkle(s.x, s.y, 12); } }); if (pop) popIn(o, 1, 1); return pet;
  }
  tex(im) { const c = canvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return texture(c); }
  refreshArt() { this.easels.forEach((e, i) => { const id = state.art[i], im = id && img.get(id); e.m.visible = true; if (e.id === (id || 0)) return; e.id = id || 0; let t; if (im) t = this.tex(im); else { const c = canvas(256, 192), g = c.getContext('2d'); g.fillStyle = ['#ffeaf3', '#e8f5ff', '#fff6da', '#eee6ff'][i]; g.fillRect(0, 0, 256, 192); sym(g, ['heart', 'star', 'flower', 'moon'][i], 128, 98, 52, ['#ff9cc2', '#ffd45e', '#8fcbff', '#c5a8ff'][i]); t = texture(c); } e.m.material.map?.dispose(); e.m.material.map = t; e.m.material.needsUpdate = true; }); }
  refreshSigns() { for (const k in this.signMesh) { const m = this.signMesh[k], id = state.signs[k], im = id && img.get(id); let t; if (im) t = this.tex(im); else { const c = canvas(512, 237), g = c.getContext('2d'); g.fillStyle = { salon: '#ffe3ef', boutique: '#e2f8ec', art: '#fff3d0', home: '#efe7ff', pets: '#e6f4ff' }[k]; g.fillRect(0, 0, 512, 237); const s = { salon: ['heart', '#ff7fae'], boutique: ['bow', '#ff7fae'], art: ['star', '#ffc93f'], home: ['heart', '#b79cff'], pets: ['heart', '#ff9f57'] }[k]; for (const [x, r] of [[256, 78], [105, 40], [407, 40]]) sym(g, s[0], x, 118, r, s[1], 0, '#fff', 12); t = texture(c); } m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true; } }

  // ---------- wishes ----------
  makeAsk() {
    const busy = Object.values(this.people).filter(q => q.ask).map(q => q.ask.shop), shop = ['boutique', 'salon', 'art'].find(s => !busy.includes(s) && (state.done > 0 || s === 'boutique')); if (!shop || busy.length > 2) return; const c = Object.values(this.people).filter(q => !q.me && !q.ask); if (!c.length) return; const q = pick(c), th = shop === 'art' ? { w: '', pic: pick(DRAW) } : pick(WISH.filter(w => shop === 'boutique' || w.stick || w.w === 'party' || w.w === 'castle'));
    const ask = { id: q.id, shop, th }; if (shop === 'art') { th.w = ITEMS[th.pic].w; th.say = `Can you draw a ${th.w}?`; } q.ask = ask; const [x, z] = SPOT[shop]; q.path = this.route(q.o.position, [x + 1.7, z + 3.9]) || []; q.wait = 0;
    const cv = canvas(256, 288), g = cv.getContext('2d'); g.shadowColor = 'rgba(120,60,120,.35)'; g.shadowBlur = 12; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(18, 14, 220, 214, 76); g.fill(); g.beginPath(); g.moveTo(98, 214); g.lineTo(128, 268); g.lineTo(158, 214); g.fill(); g.shadowBlur = 0; const i = new Image(); i.onload = () => { g.drawImage(i, 38, 26, 180, 180); if (shop === 'art') { const p = new Image(); p.onload = () => { g.drawImage(p, 160, 130, 86, 86); t.needsUpdate = true; }; p.src = iconThumb('pencil'); } t.needsUpdate = true; }; i.src = itemThumb(th.pic);
    const t = texture(cv), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 9; s.center.set(.5, 0); s.position.y = 1.85; q.o.add(s); q.bub = s; popIn(s); s.userData.pop = 1; play('pop');
  }
  drop(q) { const b = q.bub; if (!b) return; q.o.remove(b); b.material.map?.dispose(); b.material.dispose(); q.bub = null; }
  endAsk(id) { const q = this.people[id]; if (!q) return; q.ask = null; this.drop(q); this.nextAsk = rnd(5, 10); }
  greet(id, shop) { const q = this.people[id], [x, z] = SPOT[shop]; this.clear(id, x, z + 6); q.path = []; q.o.position.set(x + .1, 0, z + 3.9); q.o.rotation.y = 0; q.wait = 3.5; q.p.cheer(3); }

  clear(id, x, z) { for (const p of Object.values(this.people)) if (p.id !== id && !p.me && Math.hypot(p.o.position.x - x, p.o.position.z - z) < 5.5 && !p.ask) { let h; do h = this.freeRoad(); while (Math.hypot(h[0] - x, h[1] - z) < 7); p.o.position.set(h[0], 0, h[1]); p.path = []; } }
  // ---------- paths ----------
  freeRoad() { for (; ;) { const i = Math.floor(rnd(GW)), j = Math.floor(rnd(GH)); if (this.grid[j * GW + i] === 2 && (i + X0 < 24 || Math.random() < .12)) return this.pos(i, j); } }
  route(from, to) {
    const [ai, aj] = this.cell(from.x, from.z); let [bi, bj] = this.cell(...to); const G = this.grid, ok = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && G[j * GW + i] !== 1; if (!ok(bi, bj)) { let best = 1e9, n; for (let j = bj - 4; j <= bj + 4; j++) for (let i = bi - 4; i <= bi + 4; i++) if (ok(i, j)) { const d = (i - bi) ** 2 + (j - bj) ** 2; if (d < best) { best = d; n = [i, j]; } } if (!n) return null; [bi, bj] = n; }
    const S = aj * GW + ai, E = bj * GW + bi, cost = new Float32Array(GW * GH).fill(1e9), prev = new Int16Array(GW * GH).fill(-1), open = [[0, S]]; cost[S] = 0;
    while (open.length) { let m = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[m][0]) m = k; const [, c] = open.splice(m, 1)[0]; if (c === E) { const out = []; for (let k = E; k !== S && k >= 0; k = prev[k]) out.push(this.pos(k % GW, Math.floor(k / GW))); return out.reverse(); } const ci = c % GW, cj = Math.floor(c / GW); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = ci + dx, j = cj + dy; if (!ok(i, j) || dx && dy && (!ok(ci + dx, cj) || !ok(ci, cj + dy))) continue; const k = j * GW + i, w = cost[c] + Math.hypot(dx, dy) * (G[k] === 2 ? 1 : 1.5); if (w < cost[k] - 1e-4) { cost[k] = w; prev[k] = c; open.push([w + Math.hypot(i - bi, j - bj), k]); } } } return null;
  }
  walk(q, dt, sp) { const g = q.path[0]; if (!g) return false; const o = q.o, dx = g[0] - o.position.x, dz = g[1] - o.position.z, d = Math.hypot(dx, dz); if (d < .12) { q.path.shift(); return q.path.length > 0; } const m = Math.min(d, sp * dt); o.position.x += dx / d * m; o.position.z += dz / d * m; let a = Math.atan2(dx, dz) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); if (!q.flat) o.rotation.y += a * Math.min(1, dt * 9); else { const to = dx > .05 ? 1 : dx < -.05 ? -1 : q.dir || 1; q.dir = to; } return true; }
  steer(q, dt) { // the thumb stick moves her directly, sliding along walls
    const v = this.drive; if (!v) return this.walk(q, dt, q.sp); q.path = []; const m = Math.hypot(v.x, v.z); if (m < .12) return false; const o = q.o.position, s = 5 * Math.min(1, m * 1.15) * dt, dx = v.x / m * s, dz = v.z / m * s, ok = (x, z) => { const [i, j] = this.cell(x, z); return i >= 0 && j >= 0 && i < GW && j < GH && this.grid[j * GW + i] !== 1; }, stuck = !ok(o.x, o.z);
    if (stuck ? land(o.x + dx, o.z + dz) > .8 : ok(o.x + dx, o.z + dz)) { o.x += dx; o.z += dz; } else if (ok(o.x + dx, o.z)) o.x += dx; else if (ok(o.x, o.z + dz)) o.z += dz; this.walked = (this.walked || 0) + s;
    const a = Math.atan2(v.x, v.z) - q.o.rotation.y; q.o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 12); return true;
  }
  heel(q, dt) { // her pet runs along the path she took
    const me = this.people.me; if (!me) return false; const p = me.o.position, o = q.o.position, T = this.trail, l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.z) > .4) { T.push([p.x, p.z]); if (T.length > 60) T.shift(); } const d = Math.hypot(p.x - o.x, p.z - o.z);
    if (d > 13) { o.set(p.x - 1.2, 0, p.z + .4); T.length = 0; return false; } if (d < 1.75 || !T.length) { if (d < 1.3) T.splice(0, T.length - 1); return false; } while (T.length > 1 && Math.hypot(T[0][0] - o.x, T[0][1] - o.z) < .35) T.shift(); q.path = [T[0].slice()]; return this.walk(q, dt, d > 4 ? 7 : 4.6);
  }
  mingle(dt) { // nobody stands inside anybody else; visitors with a wish keep their place
    const f = [...Object.values(this.people), ...this.pets.filter(p => !p.held)], rank = q => q.ask ? 2 : q.me ? 1 : 0;
    for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const a = f[i], b = f[j], A = a.o.position, B = b.o.position, dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || .01; if (d > 2.5) continue; const here = q => q.ask && !q.path.length, R = here(a) || here(b) ? 2.5 : 1.45; // leave room round a waiting visitor
      if (d > R) continue; const ra = rank(a), rb = rank(b), k = Math.min(1, (R - d) * 2.2) * 1.5 * dt, ux = (dx - dz * .5) / d, uz = (dz + dx * .5) / d;
      for (const [q, s] of [[a, ra <= rb && ra < 2 ? -1 : 0], [b, rb <= ra && rb < 2 ? 1 : 0]]) { if (!s) continue; const x = q.o.position.x + ux * k * s, z = q.o.position.z + uz * k * s, [ci, cj] = this.cell(x, z); if (this.grid[cj * GW + ci] === 1 || land(x, z) < 1.6) continue; q.o.position.x = x; q.o.position.z = z; if (q.path.length === 1 && d < R * .8) q.path = []; } }
  }
  shake(o) { for (let i = 0; i < 9; i++) { const p = this.screen(o.position, 1.8); sparkle(p.x + rnd(-30, 30), p.y + rnd(-20, 20), 1, ['flower', 'heart'], 90); } }

  // ---------- frame ----------
  update(dt) {
    this.t += dt; const t = this.t; this.seaM.uniforms.t.value = t; for (const f of this.anim) f(t);
    for (const q of Object.values(this.people)) {
      const moving = q.me ? this.steer(q, dt) : this.walk(q, dt, q.sp); if (q.me && moving && this.follow) { this.want.x = q.o.position.x; this.want.z = q.o.position.z - 1.2; } if (moving) { if (q.p.act !== 'walk' && !(q.p.actT > 0)) q.p.act = 'walk'; q.p.speed = q.me ? 1.15 : .8; } else { q.p.speed = 1; if (q.p.act === 'walk') { q.p.act = 'idle'; if (q.ask) q.p.wave(1.5); } if (q.ask || q.wait > 0) { let a = -q.o.rotation.y; q.o.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 5); } q.wait -= dt; if (q.ask) { if (q.wait < -5) { q.wait = 0; q.p.wave(1.4); } } else if (q.wait <= 0 && !this.frozen) { q.wait = q.me ? 9e9 : rnd(2, 8); if (!q.me) q.path = this.route(q.o.position, this.freeRoad()) || []; } }
      q.p.update(dt); if (q.bub) { const s = clamp(this.dist * .07, 1.4, 2.8) * (1 + Math.sin(t * 3) * .035); if (q.bub.userData.pop) q.bub.userData.pop = 0; q.bub.scale.set(s, s * 1.125, 1); }
    }
    this.mingle(dt);
    for (const q of this.pets) { if (q.held) continue; const mv = q.mine ? this.heel(q, dt) : this.walk(q, dt, 1.25); q.hop += dt * (q.joy > 0 ? 11 : 7.5); if (q.joy > 0) q.joy -= dt; const b = q.inn || q.o; const y = mv || q.joy > 0 ? Math.abs(Math.sin(q.hop)) * (q.joy > 0 ? .5 : .16) : 0; if (q.inn) { q.inn.position.y = .85 + y; q.inn.rotation.z = Math.sin(q.hop) * (mv ? .1 : .03); if (q.joy > 0) q.inn.rotation.y += dt * TAU / 1.5; else { const a = (q.dir === -1 ? Math.PI : 0) - q.inn.rotation.y; q.inn.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); } } else q.o.position.y = y; if (!mv) { q.wait -= dt; if (q.wait <= 0 && q.mine) { q.wait = rnd(5, 11); q.joy = .6; } else if (q.wait <= 0) { q.wait = rnd(2, 7); const p = q.o.position, tx = p.x + rnd(-7, 7), tz = p.z + rnd(-6, 6); if (land(tx, tz) > 2.2) q.path = (this.route(p, [tx, tz]) || []).slice(0, 14); } } }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(); const pw = this.splash > 0 ? 1.8 : 1; if (this.splash > 0) this.splash -= dt;
    this.drops.forEach((d, i) => { d.t = (d.t + dt * .75) % 1; const k = d.t, up = d.k === 0, r = up ? k * .85 * pw : .95 + k * .7, y = up ? 1.75 + Math.sin(k * Math.PI) * 1.1 * pw : 1.55 - k * k * 1.05; M.compose(V.set(Math.sin(d.a) * r, y, 8.5 + Math.cos(d.a) * r), Q.identity(), Z.setScalar(1 - k * .3)); this.dropG.setMatrixAt(i, M); }); this.dropG.instanceMatrix.needsUpdate = true;
    if (this.wm.visible) { const sn = state.season === 3; this.wx.forEach((p, i) => { p.y -= dt * (sn ? 1.1 : .75) * p.s; p.x += dt * (.6 + Math.sin(t + p.a) * .8); if (p.y < 0) { p.y = 15; p.x = rnd(-30, 26); } if (p.x > 30) p.x = -30; Z.setScalar(p.s * (sn ? .85 : 1.15)); const ox = this.tgt.x; M.compose(V.set(ox + ((p.x - ox + 30) % 60 + 60) % 60 - 30, p.y, p.z), Q.setFromEuler(E.set(t * p.s + p.a, p.a, t * 1.3 * p.s)), Z); this.wm.setMatrixAt(i, M); }); this.wm.instanceMatrix.needsUpdate = true; }
    this.bugs.forEach(b => { const p = b.userData.p, a = t * .22 + p; const x = Math.sin(a * 1.3 + p) * 15 + (b.position.x > 24 || !b.userData.far && this.bugs.indexOf(b) > 3 ? MX : 0), z = Math.cos(a + p * 2) * 9 + 5; b.rotation.y = Math.atan2(x - b.position.x, z - b.position.z); b.position.set(x, 1.3 + Math.sin(t * 1.7 + p) * .5, z); b.userData.w.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(t * 16 + p) * .9); }); this.clouds.forEach((c, i) => { c.position.x += dt * (.35 + i * .06); if (c.position.x > 96) c.position.x = -52; });
    if (this.active) { this.nextAsk -= dt; if (this.nextAsk < 0) { this.nextAsk = rnd(7, 14); this.makeAsk(); } this.nextGift -= dt; if (this.nextGift < 0 && !this.gift) this.addGift(); }
    if (this.gift) { const g = this.gift; g.o.position.x += dt * .9; g.o.position.y = 3.1 + Math.sin(t * 1.5) * .3; g.o.rotation.z = Math.sin(t * 1.2) * .09; if (g.o.position.x > g.x0 + 52) this.popGift(true); }
    // camera
    const w = this.want, k = 1 - Math.exp(-dt * 7); this.tgt.x += (w.x - this.tgt.x) * k; this.tgt.z += (w.z - this.tgt.z) * k; this.dist += (w.d - this.dist) * k; const ph = lerp(.5, .82, smooth(12, 46, this.dist)), D = this.dist * this.zoomK; this.cam.position.set(this.tgt.x, 1.1 + Math.sin(ph) * D, this.tgt.z + Math.cos(ph) * D); this.cam.lookAt(this.tgt.x, 1.1, this.tgt.z);
    const S = clamp(this.dist * .72 * Math.max(1, this.zoomK * .8), 13, 34), c = this.sun.shadow.camera; if (Math.abs(c.right - S) > 1) { Object.assign(c, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 110 }); c.updateProjectionMatrix(); } const sx = Math.round(this.tgt.x * 2) / 2, sz = Math.round((this.tgt.z - 2) * 2) / 2; this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx - 20, 38, sz + 22);
  }
  addGift() { const o = giftBalloon(pick([P.rose, P.lav, P.sky, P.yellow])); const x0 = (this.tgt.x > 24 ? MX : 0) - 25; o.position.set(x0, 3, rnd(3, 11)); this.scene.add(o); this.gift = { o, x0 }; this.ents.push(this.gift.e = { t: 'gift', o, box: [1.9, 3, 1.4], cy: .8, tap: () => { const p = this.screen(o.position, .8); play('pop'); play('spark'); sparkle(p.x, p.y, 26); giveHearts(3, p.x, p.y); this.popGift(); } }); }
  popGift() { this.scene.remove(this.gift.o); this.ents = this.ents.filter(e => e !== this.gift.e); this.gift = null; this.nextGift = rnd(30, 60); }
  resize(w, h) { this.w = w; this.h = h; this.cam.aspect = w / h; this.zoomK = w / h < 1 ? clamp(1.25 / (w / h) * .72, 1, 1.75) : 1; this.cam.updateProjectionMatrix(); }
  screen(p, y = 0) { const v = new THREE.Vector3(p.x, (p.y || 0) + y, p.z).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h }; }
  aim(x, z, d) { this.follow = false; Object.assign(this.want, { x, z, d }); }
  floor(px, py) { this.ray.setFromCamera(new THREE.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), this.cam); return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); }
  hit(px, py, filter) { // what a finger touched: places she can use beat decorations, and the shape itself beats the empty space around it
    this.ray.setFromCamera(new THREE.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), this.cam); const b = new THREE.Box3(), v = new THREE.Vector3(), s = new THREE.Vector3(), out = new THREE.Vector3(), from = this.ray.ray.origin; let L = [];
    for (const e of this.ents) {
      if (filter && !filter(e)) continue; const small = ['folk', 'gift', 'pal', 'mypet'].includes(e.t) || e.d?.pet, k = e.o.userData.baseScale || 1, bub = e.q?.bub; const box = ex => this.ray.ray.intersectBox(b.setFromCenterAndSize(v.set(e.o.position.x, e.o.position.y + e.cy * k + (bub ? .9 : 0), e.o.position.z), s.set(Math.max(e.box[0] * k, bub ? bub.scale.x * k : 0) + ex, e.box[1] * k + ex + (bub ? 2.2 + (bub.scale.y - 1.4) * 2 * k : 0), Math.max(e.box[2] * k, bub ? bub.scale.x * k * .6 : 0) + ex)), out);
      const p = box(small ? .4 : 0); if (!p) continue; const d = p.distanceTo(from); L.push({ e, d, r: filter ? 0 : bub || e.t === 'gift' ? 4 : small && !e.q?.me && box(0) ? 3 : ['shop', 'easel', 'lot'].includes(e.t) ? 2 : small || e.t === 'fountain' || e.t === 'boat' ? 1 : 0 });
    }
    if (!L.length) return null; const top = Math.max(...L.map(x => x.r)); L = L.filter(x => x.r === top).sort((a, b) => a.d - b.d); if (L.length === 1) return L[0].e;
    let best = 1e9, r = null; for (const { e, d } of L) { if (d > best) break; const h = this.ray.intersectObject(e.o, true)[0]; if (h && h.distance < best) { best = h.distance; r = e; } } return r || L[0].e;
  }
  near() { // the closest thing she could use from where she stands
    const p = this.people.me?.o.position; if (!p) return null; let best = 1e9, r = null; for (const e of this.ents) { const q = e.o.position; let d; if (e.q?.ask) d = Math.hypot(q.x - p.x, q.z - p.z) - 3.2; else if (e.t === 'shop') d = Math.max(Math.abs(q.x - p.x) - (e.id === 'home' ? 3 : 1.6), Math.abs(q.z + (e.id === 'home' ? 4.7 : 3.4) - p.z) - 1.7); else if (e.t === 'easel') d = Math.hypot(q.x - p.x, q.z + 1.2 - p.z) - 1.5; else if (e.t === 'lot') d = Math.max(Math.abs(q.x - p.x) - LOTS[e.i].w / 2, Math.abs(q.z - p.z) - LOTS[e.i].d / 2) - 1.9; else continue; if (d < 0 && d - (e.q ? 5 : 0) < best) { best = d - (e.q ? 5 : 0); r = e; } } return r;
  }
}
