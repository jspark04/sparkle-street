// Her sticker book: a sticker for each new thing she does, makes or finds, and a spoken hint for the ones still to get.
import { $, THREE, Kit, canvas, rbox, cyl, ball, symGeo } from './core.js';
import { ITEMS, PAL as P, giftBalloon } from './models.js';
import { thumb, itemThumb, iconThumb, svg, btn, im, sparkle, confetti, giveHearts } from './ui.js';
import { state, save } from './store.js';
import { play, say } from './audio.js';
import { RIDES } from './rides.js';
import { PICS } from './places.js';
import { FURN } from './room.js';
import { craftPic } from './craft.js';
import { stallPic, showPic } from './market.js';
import { woodsPic, logPic } from './nature.js';

const I = k => () => itemThumb(k), U = k => () => iconThumb(k), sv = (n, c = '#ff6fa3') => () => 'data:image/svg+xml,' + encodeURIComponent(svg(n).replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" color="${c}"`));
const num = (n, c) => () => { const cv = canvas(160), g = cv.getContext('2d'); g.translate(80, 84); g.scale(6, 6); g.fillStyle = c; g.fill(new Path2D('M0 10C-15 0 -8 -9 -2.800 -6.800 -1 -6 0 -4 0 -4s1 -2 2.800 -2.800C8 -9 15 0 0 10z')); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.font = '700 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 80, 78); return cv.toDataURL(); };
export function cameraModel() { const k = new Kit(); k.add(rbox(1.3, .86, .56, .16), P.pink, 0, .5, 0, { top: '#ffc4da' }); k.add(rbox(.5, .2, .4, .07), P.rose, -.2, 1, 0); k.add(cyl(.36, .36, .2, .04, 28), '#fff', 0, .5, .26, { rx: Math.PI / 2 }); k.add(cyl(.26, .26, .1, .03, 28), P.sky, 0, .5, .44, { rx: Math.PI / 2, m: 'gloss' }); k.add(ball(.07, 10), '#fff', .08, .58, .55); k.add(rbox(.24, .16, .06, .03), P.yellow, .42, .76, .28, { m: 'glow' }); k.add(cyl(.09, .09, .08, .02, 14), P.yellow, .38, .93, 0); k.add(symGeo('heart', .09, .04, .02), '#fff', -.45, .74, .29); return k.build(); }
export function bookModel() { const k = new Kit(); k.add(rbox(1.1, 1.34, .26, .07), P.lav, 0, .7, 0); k.add(rbox(1, 1.24, .2, .03), '#fff', .05, .7, 0); k.add(rbox(1.1, 1.34, .05, .02), '#d9c8ff', 0, .7, .13); k.add(rbox(.14, 1.34, .28, .06), '#a98bf0', -.5, .7, 0); k.add(symGeo('star', .26, .06, .02), P.yellow, .08, .92, .17, { m: 'gloss' }); k.add(symGeo('heart', .15, .06, .02), P.rose, -.14, .44, .17, { m: 'gloss', rz: .3 }); k.add(symGeo('heart', .11, .06, .02), P.mint, .28, .38, .17, { rz: -.3 }); const g = k.build(); g.rotation.x = -.12; const o = new THREE.Group(); o.add(g); return o; }
const cam = () => thumb('u-camera', cameraModel, { ry: -.35, rx: .2 }), ride = k => () => thumb('ride-' + k, () => RIDES[k].b(), { ry: -1.05, rx: .16, zoom: 1.1 }), find = k => [k, null, I(k), k === 'shell' || k === 'starfish' ? 'Look for it on the beach!' : 'Grow it in the farm garden!'];
// key, word, picture, hint
export const STICKERS = [
  ['swing', 'swing', I('swing'), 'Go on a swing!'], ['slide', 'slide', I('slide'), 'Go down a slide!'], ['seesaw', 'seesaw', I('seesaw'), 'Ride the seesaw in the park!'], ['tramp', 'jump', I('tramp'), 'Jump on a trampoline!'], ['sand', 'sand', I('sand'), 'Play in the sand!'], ['pool', 'pool', I('pool'), 'Swim in a pool!'],
  ['bench', 'bench', I('bench'), 'Sit on a bench!'], ['picnic', 'picnic', I('picnic'), 'Have a picnic!'], ['fly', 'balloon', I('fly'), 'Fly in a balloon! You can build one on your land.'], ['tent', 'tent', I('tent'), 'Go in a tent! You can build one on your land.'], ['dance', 'dance', () => PICS.dance(), 'Dance on the bandstand in the park!'], ['keys', 'music', I('bow'), 'Walk on the rainbow keys in the park!'],
  ['boat', 'boat', () => PICS.boat(), 'Sail the boat at the beach!'], ['castle', 'castle', () => PICS.castle(), 'Build a sand castle on the beach!'], ['chair', 'climb', () => PICS.chair(), 'Climb the tall chair on the beach!'], ['ice', 'ice', I('ice'), 'Get an ice cream on the beach!'], ['duck', 'duck', I('duck'), 'Feed the ducks at the pond!'], ['cow', 'cow', () => PICS.cow(), 'Feed the animals on the farm!'],
  find('shell'), find('starfish'), find('carrot'), find('berry'), find('sunflower'), find('pumpkin'), find('tulip'),
  ['art', 'art', U('art'), 'Draw a picture at the art house!'], ['color', 'color', U('sheet'), 'Color in a page at the art house!'], ['cloth', 'cloth', U('fabric'), 'Draw your own cloth at the art house!'], ['print', 'shirt', U('pencil'), 'Draw a picture for your shirt!'], ['pal', 'alive', I('cat'), 'Draw a pet at the art house. It comes alive!'], ['sign', 'sign', U('sign'), 'Draw a new sign for a shop!'],
  ['photo', 'photo', cam, 'Take a photo with the camera!'], ['craft', 'beads', craftPic, 'Make a necklace at the art house!'], ['shop', 'shop', stallPic, 'Sell things at your shop, by the cake house!'], ['show', 'show', showPic, 'Walk in the fashion show, by the dress shop!'], ['woods', 'bridge', woodsPic, 'Walk over the bridge in the woods!'], ['log', 'log', logPic, 'Sit on a log in the woods!'], ['treat', 'cake', I('cake'), 'Make a treat at the café!'], ['hair', 'hair', U('comb'), 'Get new hair at the salon!'], ['dress', 'dress', U('dress'), 'Dress up at the shop!'], ['pet', 'pet', U('paw'), 'Pick a pet at the pet house!'],
  ['scooter', 'scooter', ride('scooter'), 'Ride a scooter!'], ['bike', 'bike', ride('bike'), 'Ride a bike!'], ['pony', 'unicorn', ride('pony'), 'Ride a unicorn!'],
  ['house', 'house', U('home'), 'Build your house!'], ['room', 'room', U('hammer'), 'Build a new room in your house!'], ['furn', 'sofa', () => thumb('f-sofa', () => FURN.sofa.b()), 'Put something new in your room!'], ['lot', 'garden', U('plant'), 'Clear your land and build on it!'],
  ['help1', 'friend', num(1, '#ff7fae'), 'Help a friend with a wish!'], ['help5', 'friends', num(5, '#b79cff'), 'Help five friends!'], ['help15', 'friends', num(15, '#ffb84d'), 'Help fifteen friends!'], ['bring', 'give', sv('bag'), 'Give a friend something from your bag!'], ['gift', 'gift', () => thumb('p-gift', () => giftBalloon(P.rose), { zoom: .9 }), 'Pop a gift balloon!'],
  ['night', 'night', sv('moon'), 'Make it night!'], ['snow', 'snow', sv('s3'), 'Make it winter!'], ['map', 'map', sv('map'), 'Hop to a place with the map!'],
].map(([k, w, pic, hint]) => ({ k, w: w || ITEMS[k]?.w || k, pic, hint }));
const BY = Object.fromEntries(STICKERS.map(s => [s.k, s])), got = () => STICKERS.filter(s => state.stickers?.[s.k]).length;
const derive = () => { const d = state.done || 0, r = []; if (state.house) r.push('house'); if (state.rooms?.length > 1) r.push('room'); if (state.pet) r.push('pet'); if (d >= 1) r.push('help1'); if (d >= 5) r.push('help5'); if (d >= 15) r.push('help15'); if (RIDES[state.ride]) r.push(state.ride); for (const k in state.bag || {}) if (state.bag[k] > 0 && BY[k]) r.push(k); return r; };

let can = () => false, queue = [], busy = false, told = false;
export function bookUI(bump) { const b = $('#bBook'); if (!b.firstChild) b.innerHTML = im(thumb('u-book', bookModel, { ry: -.5, rx: .25 })) + '<b></b>'; b.lastChild.textContent = got(); if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
export function initBook(o) { can = o.can; }
export function bookLoad() { if (!state.stickers) { state.stickers = {}; for (const k of derive()) state.stickers[k] = 1; queue = []; } bookUI(); } // an old saved game gets the stickers it has plainly earned, without a parade
export function stick(k) { if (!BY[k] || !state.stickers || state.stickers[k]) return; state.stickers[k] = 1; save(); queue.push(k); showNext(); }
export function showNext() { // one at a time, and only while she is out in town to see it
  if (state.stickers) for (const k of derive()) if (!state.stickers[k]) { state.stickers[k] = 1; queue.push(k); } if (busy || !queue.length || !can()) return; busy = true; const k = queue.shift(), s = BY[k], i = new Image(); i.className = 'stk fly2'; i.src = s.pic(); document.body.append(i);
  const b = $('#bBook').getBoundingClientRect(), cx = innerWidth / 2, cy = innerHeight * .42, z = Math.min(innerWidth, innerHeight) * .3; Object.assign(i.style, { width: z + 'px', height: z + 'px', left: cx - z / 2 + 'px', top: cy - z / 2 + 'px' }); play('yay'); sparkle(cx, cy, 34, ['star', 'heart', 'spark'], 320); const n = got(); setTimeout(() => say(told ? s.w + '!' : 'A new sticker! ' + s.w + '!'), 150); told = true;
  i.animate([{ transform: 'scale(.1) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(6deg)', opacity: 1, offset: .22 }, { transform: 'scale(1) rotate(-3deg)', opacity: 1, offset: .32 }, { transform: 'scale(1) rotate(-3deg)', opacity: 1, offset: .72 }, { transform: `translate(${b.left + b.width / 2 - cx}px,${b.top + b.height / 2 - cy}px) scale(.16) rotate(0deg)`, opacity: .9 }], { duration: 2100, easing: 'ease-in-out' }).onfinish = () => {
    i.remove(); play('pop'); bookUI(true); save(); if (n % 5 === 0 && can()) { confetti(110); play('yay'); giveHearts(10); say(n + ' stickers! Here are ten hearts!'); } busy = false; setTimeout(showNext, n % 5 === 0 ? 1900 : 350); };
}
export function openBook(back) {
  const G = $('#kGrid'); G.innerHTML = ''; G.scrollTop = 0; $('#kCount b').textContent = got() + ' / ' + STICKERS.length; $('#kBack').onclick = () => { play('tap'); back(); };
  STICKERS.forEach((s, j) => { const on = !!state.stickers?.[s.k], b = btn('stk ' + (on ? 'got' : 'not'), im(s.pic()) + `<span>${on ? s.w : '?'}</span>`, () => { if (on) { say(s.w); const r = b.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 10, ['star', 'heart'], 150); play('spark'); } else say(s.hint); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); }, on ? s.w : 'not yet'); b.style.setProperty('--rot', ((j * 37) % 11 - 5) + 'deg'); b.style.setProperty('--bg', ['#ffe3ef', '#e6f4ff', '#fff3d0', '#e2f8ec', '#efe7ff'][j % 5]); G.append(b); });
  setTimeout(() => say(got() ? 'Your sticker book! Tap a gray one to see how to get it.' : 'Your sticker book! Tap one to see how to get it.'), 500);
}
