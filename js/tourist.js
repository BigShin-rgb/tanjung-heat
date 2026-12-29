'use strict';
/* Being a tourist in Penang: Hin Bus Depot and Lebuh Armenian with souvenir stalls, famous hawker stalls,
   dusky leaf monkeys at the Botanic Gardens and on Penang Hill, buses between stops, and petrol stations with a fuel gauge.
   Shop names, the petrol brand and all the wall paintings are invented. */

const HINBUS = [-120, -40], ARMEN = [120, 40], SELAMAT = [-200, -40];

/* ---------- a choice box that keeps its order (the game's own one shuffles) ---------- */
function askFixed(who, text, opts) {
  ASK.on = { opts, x: P.x, z: P.z }; const q = $('askQ'); q.innerHTML = ''; const w = document.createElement('b'); w.textContent = who + ' '; q.append(w, text);
  const a = $('askA'); a.innerHTML = ''; opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}  ${o[0]}`; b.onclick = e => { e.stopPropagation(); answer(i); }; a.append(b); }); $('ask').hidden = false; sfx.blip();
}
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([4-6])$/.exec(e.code); if (m && ASK.on && !e.repeat) answer(m[1] - 1); });

/* ---------- souvenirs ---------- */
const SOUV = [['George Town postcards', 5], ['Hand-drawn island map', 12], ['Batik scarf', 35], ['Batik tote bag', 25], ['Straw sun hat', 18], ['Kopitiam enamel mug', 15],
  ['Beaded kasut manek', 60], ['Peranakan tile coaster', 10], ['Tau sar pneah biscuits', 12], ['Nutmeg balm', 8], ['Wooden terompah clogs', 20], ['Trishaw fridge magnet', 5], ['Wire-art cat', 45], ['Street art print', 30]];
const SOUVSAY = ['Wah, good choice!', 'Last one already, for you special price.', 'Take photo also can, but buy better lah.', 'Where you from? Welcome to Penang!', 'Handmade, you know. My auntie make one.', 'Thank you, come again ya!'];
function buySouv(i, seller) {
  const [n, rm] = SOUV[i]; if (!pay(rm)) return; const first = !G.souv.includes(i); if (first) G.souv.push(i); if (seller) shout(seller, pick(SOUVSAY), 1);
  if (i === 4) { G.hat = 1; toast('Straw sun hat. Now you really look like a tourist'); }
  else if (i === 8) treat(40, 'heal', `${n}! Flaky, sweet and still warm`);
  else toast(`Bought: ${n}${first ? `. Souvenirs ${G.souv.length} of ${SOUV.length}` : ''}`);
  if (first && G.souv.length === SOUV.length) { G.money += 1500; sfx.win(); banner('Pelancong Sejati', `Every souvenir collected. +RM 1,500`, 5); }
  save(); souvList();
}
function souvList() { const e = $('souvs'); if (e) e.innerHTML = SOUV.map((s, i) => `<li class="${G.souv.includes(i) ? 'yes' : ''}">${G.souv.includes(i) ? '✓ ' : ''}${s[0]}<span>RM ${s[1]}</span></li>`).join(''); const h = $('souvsN'); if (h) h.textContent = `Souvenirs bought: ${G.souv.length} of ${SOUV.length}`; }
{ const fl = foodList; foodList = () => { fl(); souvList(); }; }
const keeper = (x, z) => peds.filter(p => p.kind === 'sell' && hyp(p.x - x, p.z - z) < 5).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0];
const shop = (who, line, items, x, z) => () => askFixed(who, line, items.map(i => [`${SOUV[i][0]}, RM ${SOUV[i][1]}${G.souv.includes(i) ? ' (got one)' : ''}`, () => buySouv(i, keeper(x, z))]).concat([['Just looking', () => { const k = keeper(x, z); if (k) shout(k, pick(['Look, look, no need to buy!', 'Can touch, can try!', 'Okay, come back later ya!']), 1); }]]));

/* stalls: x, z, facing (towards the customer), awning colour, name, who, what they say, items */
const STALLS = [
  [-138, -37.5, 0, '#d8412f', 'POSKAD', 'Postcard uncle', 'Hand-drawn, all of George Town.', [0, 1]], [-126, -37.5, 0, '#1d6f8a', 'BATIK', 'Batik auntie', 'Real batik, hand-waxed. Feel it.', [2, 3]],
  [-114, -37.5, 0, '#e0a21c', 'TOURIST KIT', 'Hat seller', 'Sun very hot today. Hat or not?', [4, 5]],
  [112.5, 45.1, Math.PI, '#7a2e6e', 'NYONYA', 'Nyonya auntie', 'Beads sewn one by one. Three months for one pair.', [6, 7]], [128, 45.1, Math.PI, '#b3261e', 'BISKUT', 'Biscuit uncle', 'Fresh from the oven this morning.', [8, 9]],
  [137, 34.9, 0, '#5c3d22', 'TEROMPAH', 'Clog maker', 'Wooden clogs. Clip-clop, like old times.', [10, 11]], [107, 34.9, 0, '#22262b', 'WIRE ART', 'Wire artist', 'All bent by hand from one wire.', [12, 13]]
];
for (const s of STALLS) FUN.push([s[0] + Math.sin(s[2]) * 1.9, s[1] + Math.cos(s[2]) * 1.9, 2.3, `Shop: ${s[5].toLowerCase()}`, shop(s[5], s[6], s[7], s[0], s[1])]);
FUN.push([-102 + 0, -37.5 + 1.9, 2.3, 'Nutmeg juice, RM 4', () => { if (pay(4)) treat(30, 'cool', 'Iced nutmeg juice. Sour, sweet and very Penang'); }]);
FUN.push([122.6, 30.4, 2.4, 'Take a selfie with the bicycle mural', () => selfie('Lebuh Armenian')], [-108, -66, 3, 'Take a selfie with the old bus', () => selfie('Hin Bus Depot')]);
function selfie(where) { G.photoT = .35; sfx.noise(.08, 5000, .5); me.cheer = 1; setTimeout(() => { me.cheer = 0; }, 1400); const k = where === 'Hin Bus Depot' ? 1 : 2; if (!(G.selfie & k)) { G.selfie |= k; G.money += 20; sfx.coin(); toast(`Selfie at ${where}! 300 likes already. +RM 20`); save(); } else toast(pick(['Another one. The light is better this side', 'Nice. Got the whole wall', 'Wah, very the tourist']) ); }

/* ---------- famous hawker stalls: more dishes ---------- */
// cart x, z, facing of the cart front, name on the cart, colour, then the dish: name, price, boost, place
const CARTS = [[-9.8, -120, Math.PI / 2, 'CENDOL', '#1d6f5c', 'Teochew cendol', 4, 'cool', 'Jalan Penang'], [-728, 166, Math.PI, 'ASAM LAKSA', '#c9502a', 'Air Itam asam laksa', 7, 'run', 'Air Itam'],
  [-188, -50.5, 0, 'HOKKIEN MEE', '#c05a12', 'Hokkien mee', 8, 'heal', 'Lorong Selamat'], [118.4, 45.3, Math.PI, 'AIS KACANG', '#2b6cb0', 'Ais kacang', 5, 'jump', 'Lebuh Armenian'],
  [134, 45.3, Math.PI, 'LOR BAK', '#7a2e6e', 'Lor bak', 9, 'power', 'Lebuh Armenian'], [-97, -22, -Math.PI / 2, 'OH CHIEN', '#b3261e', 'Oh chien (oyster omelette)', 10, 'tough', 'Hin Bus Depot']];
for (const [x, z, h, , , n, rm, k, at] of CARTS) DISH.push([n, x + Math.sin(h) * 1.9, z + Math.cos(h) * 1.9, rm, k, at, h + Math.PI]);

/* ---------- petrol ---------- */
const PUMPS = [['Jelutong', -124, 310], ['Air Itam', -553, 127], ['Tanjung Bungah', -547, -630], ['Bayan Lepas', -366, 949], ['Balik Pulau', -1236, 757]].map(([n, x, z]) => ({ n, x, z }));
for (const s of PUMPS) TAKEN.push([s.x, s.z, 18]);
const RANGE = c => c.T.pedal ? 0 : c.T.bus ? 6500 : c.T.bike ? 3400 : c.type === 'sport' ? 3600 : 4800;   // metres on a full tank
const TANKRM = c => c.T.bus ? 160 : c.T.bike ? 12 : c.type === 'pickup' ? 70 : c.type === 'sport' ? 75 : 55;
const fuelGate = (c, th) => c.fuel === undefined || c.fuel > 0 || c.T.pedal ? th : (th < 0 && fwd(c) > .5 ? th : 0);
const toLocal = (s, x, z) => { const S = Math.sin(s.ry), K = Math.cos(s.ry), a = x - s.x, b = z - s.z; return [a * K - b * S, a * S + b * K]; };
const atPump = () => { const c = P.car; if (!c || c.T.pedal) return null; for (const s of PUMPS) { if (hyp(c.x - s.x, c.z - s.z) > 16) continue; const [u, v] = toLocal(s, c.x, c.z); if (Math.abs(u) < 9 && v > -5 && v < 9) return s; } return null; };
let fill = null, lowSaid = 0;
function pumpUse() {
  const c = P.car, s = atPump(); if (!s || fill) return false; if (speed(c) > 1.5) { toast('Stop at the pump first'); return true; }
  if (c.fuel === undefined) c.fuel = .6; if (c.fuel > .97) { toast('The tank is already full'); return true; }
  const need = Math.max(1, Math.ceil((1 - c.fuel) * TANKRM(c))), rm = Math.min(need, G.money); if (rm < 1) { toast('No money for petrol'); return true; }
  G.money -= rm; sfx.coin(); fill = { c, to: Math.min(1, c.fuel + rm / TANKRM(c)), rm, s }; talk([['Cashier', pick([`Pump ${1 + Math.floor(Math.random() * 6)}, RM ${rm}. Okay, go.`, `RM ${rm} on the pump. Want air for the tyres also?`, `RON95, RM ${rm}. Next time pay first ah.`])]]); return true;
}
function fuelStep(dt) {
  const c = P.car; if (fill) { const f = fill.c; if (f !== P.car || f.gone) fill = null; else { f.fuel = Math.min(fill.to, f.fuel + dt * .3); if (Math.random() < dt * 9) sfx.tone(180 + Math.random() * 40, .05, 'square', .03); if (f.fuel >= fill.to - .001) { toast(fill.to >= .999 ? `Full tank. RM ${fill.rm} at ${fill.s.n}` : `RM ${fill.rm} of petrol. That is all your money`); sfx.blip(); fill = null; lowSaid = 0; } } }
  if (!c || c.T.pedal) return; if (c.fuel === undefined) c.fuel = c.keep || c.tag || c.type === 'police' ? 1 : rand(.32, .85);
  if (racing() || fill) return; const was = c.fuel; c.fuel = Math.max(0, c.fuel - (speed(c) * dt + (c.fuel > 0 ? dt * .25 : 0)) / RANGE(c));
  if (was > .15 && c.fuel <= .15 && lowSaid < 1) { lowSaid = 1; toast('Low petrol. Petrol stations are the orange P on the map'); sfx.tone(520, .2, 'triangle', .1); }
  if (was > 0 && c.fuel <= 0) { toast('Out of petrol! Push it to a station, or find another ride'); sfx.tone(300, .4, 'sawtooth', .08, 150); }
}
function buildStation(s) {
  const { q } = nearRoad(s.x, s.z); s.ry = Math.atan2(q.x - s.x, q.z - s.z); let y = 0; const S = Math.sin(s.ry), K = Math.cos(s.ry);
  for (let u = -15; u <= 15; u += 3) for (let v = -12; v <= 12; v += 3) y = Math.max(y, groundAt(s.x + u * K + v * S, s.z - u * S + v * K)); s.y = y + .02;
  placed(s.x, s.z, s.ry, () => {
    box('ground', 0, -1.5, 0, 31, 1.5, 25, '#85827b'); flat('ground', 0, 0, 30, 24, .012, '#9b978e'); for (const v of [-2.9, 2, 6.9]) flat('ground', 0, v, 9, .12, .02, '#e8e2d0');
    box('plain', 0, 5.5, 2, 21, .75, 12, '#f2f0ea'); for (const [a, b, w, d] of [[0, 8.05, 21.2, .14], [0, -4.05, 21.2, .14], [10.55, 2, .14, 12.2], [-10.55, 2, .14, 12.2]]) box('plain', a, 5.5, b, w, .56, d, '#d8332a');
    for (const v of [-.45, 4.45]) { box('plain', 0, 0, v, 7.6, .22, 1.3, '#cfc8ba'); for (const e of [-1, 1]) { cyl('plain', e * 3.4, 0, v, .2, 5.5, '#e9e6de', 'cyl8'); box('gloss', e * 3.85, .22, v, .12, .7, .12, '#e0b12a'); } for (const u of [-1.5, 1.5]) { box('gloss', u, .22, v, .75, 1.75, .55, '#ecebe6'); box('gloss', u, 1.97, v, .8, .3, .6, '#d8332a'); box('glow', u, 1.2, v + .28, .5, .3, .02, '#9fe0a0'); box('glow', u, 1.2, v - .28, .5, .3, .02, '#9fe0a0'); for (const e of [-1, 1]) box('plain', u + .2, .8, v + e * .32, .08, .35, .08, '#22262b'); solid(u, v, .8, .6, 2.2); } solid(-3.4, v, .45, .45, 5.5); solid(3.4, v, .45, .45, 5.5); }
    for (const [a, b] of [[-6, -.5], [6, -.5], [-6, 4.5], [6, 4.5]]) box('glow', a, 5.42, b, 2.4, .06, .6, '#fff6dd');
    box('plain', 0, 0, -9, 13, 3.8, 5, '#f1ede3'); box('plain', 0, 3.8, -9, 13.6, .35, 5.6, '#d8332a'); box('glow', -2, .3, -6.48, 7, 2.6, .06, '#fff3cf'); box('plain', 4, 0, -6.48, 1.4, 2.4, .08, '#5b6a70'); solid(0, -9, 13, 5, 4.2); sign('KEDAI 24 JAM', 0, 3.25, -6.42, 5, .7, 0, '#ffffff', '#d8332a');
    cyl('plain', 12.5, 0, 9.5, .18, 7.5, '#9ba3a6', 'cyl8'); box('plain', 12.5, 5.2, 9.5, 2.6, 3, .3, '#f4f2ec'); solid(12.5, 9.5, .5, .5, 7.5);
    sign('PETRO JAYA', 12.5, 6.15, 9.68, 2.5, .8, 0, '#d8332a', '#ffffff'); sign('RON95 1.99', 12.5, 5.2, 9.68, 2.5, .6, 0, '#14231f', '#ffd35c'); sign('RON97 3.18', 12.5, 4.45, 9.68, 2.5, .6, 0, '#14231f', '#ffd35c');
    sign('PETRO JAYA', 0, 5.78, 8.14, 7, .55, 0, '#d8332a', '#ffffff'); sign('PETRO JAYA', 0, 5.78, -4.14, 7, .55, Math.PI, '#d8332a', '#ffffff');
    box('plain', -12, 0, -8, 1.4, 1.5, 1, '#3b78b8'); sign('AIR', -12, 1.15, -7.48, .9, .45, 0, '#3b78b8', '#ffffff'); solid(-12, -8, 1.4, 1, 1.6);
  }, s.y);
}

/* ---------- buses ---------- */
const BUSTOPS = [['Komtar', -6, -46], ['Hin Bus Depot', -120, -6], ['Pengkalan Weld', 246, 104], ['Lebuh Armenian', 154, 56.5], ['Gurney Drive', -120, -246], ['Air Itam', -700, 150], ['Penang Hill', -562, -128],
  ['Botanic Gardens', -556, -238], ['Batu Ferringhi', -1090, -700], ['Balik Pulau', -1150, 705], ['Queensbay', -350, 985], ['Airport', -815, 1395]].map(([n, x, z]) => ({ n, x, z }));
for (const s of BUSTOPS) s.main = 1;
function placeStop(s) {
  let best = null; for (const A of nodes) { if (A.hill || A.bridge) continue; for (const bi of A.nb) { const N = nodes[bi]; if (N.hill || N.bridge) continue; const [dx, dz, len] = DIRS(A.i, bi); if (len < 26) continue; const t = clamp((s.x - A.x) * dx + (s.z - A.z) * dz, 11, len - 11), [lx, lz] = lane(A.i, bi, t, 3.6), d = hyp(lx - s.x, lz - s.z); if (!best || d < best.d) best = { a: A.i, b: bi, t, d }; } }
  Object.assign(s, best); const [dx, dz] = DIRS(s.a, s.b); s.h = Math.atan2(dx, dz); [s.bx, s.bz] = lane(s.a, s.b, s.t, 3.6); const town = ISLE.town(s.bx, s.bz); [s.sx, s.sz] = lane(s.a, s.b, s.t, town ? 8.3 : 10.4); [s.px, s.pz] = lane(s.a, s.b, s.t + 2.5, town ? 7.9 : 8.6); s.sy = Math.max(0, groundAt(s.sx, s.sz));
}
function buildStop(s) {
  { const h = Math.atan2(s.bx - s.sx, s.bz - s.sz), S = Math.sin(h), K = Math.cos(h); for (let i = 0; i < 4; i++) { const u = -.3 + (i - 1.5) * .78, v = -.55; SEATLIST.push({ x: s.sx + u * K + v * S, z: s.sz - u * S + v * K, h, a: h, y: .62, g: s.sy }); } }
  placed(s.sx, s.sz, Math.atan2(s.bx - s.sx, s.bz - s.sz), () => {
    for (const e of [-1, 1]) for (const o of [-.9, .7]) cyl('gloss', e * 2.3, 0, o, .05, 2.65, '#5a6468', 'cyl8'); box('plain', 0, 2.6, -.1, 5.1, .14, 2.2, '#1f4f8a'); box('gloss', 0, .5, -.92, 4.5, 1.9, .04, '#a9bcc0'); solid(0, -.92, 4.6, .3, 2.5);
    box('gloss', -.3, .55, -.55, 3.2, .07, .42, '#e0a21c'); for (const e of [-1, 1]) box('gloss', -.3 + e * 1.3, 0, -.55, .07, .55, .3, '#5a6468');
    sign(s.n.toUpperCase(), 0, 2.98, 1.02, 4.8, .55, 0, '#1f4f8a', '#ffffff'); cyl('gloss', 3.2, 0, .7, .05, 2.9, '#8d9294', 'cyl8'); solid(3.2, .7, .2, .2, 3); sign('BAS', 3.2, 2.6, .76, .8, .55, 0, '#f0b429', '#1f4f8a');
  }, s.sy);
}
const fare = (a, b) => clamp(Math.round(1 + hyp(a.x - b.x, a.z - b.z) / 380), 2, 5);
const nearStop = () => { for (const s of BUSTOPS) if (s.sx !== undefined && (hyp(P.x - s.sx, P.z - s.sz) < 3.4 || hyp(P.x - s.px, P.z - s.pz) < 2.4)) return s; return null; };
function busMenu(s, page = 0) {
  if (G.stars) return toast('The bus driver pretends not to see you. Lose the police first'); if (G.mission && G.mission.steps[G.step] && G.mission.steps[G.step].car) return toast('This job needs your own wheels');
  const all = BUSTOPS.filter(o => o !== s && o.main).sort((a, b) => hyp(a.x - s.x, a.z - s.z) - hyp(b.x - s.x, b.z - s.z)), per = 3, pages = Math.ceil(all.length / per), list = all.slice(page * per, page * per + per);
  askFixed(`Bus stop: ${s.n}.`, 'Where to?', list.map(o => [`${o.n}, RM ${fare(s, o)}`, () => takeBus(s, o)]).concat([[page + 1 < pages ? 'More stops' : 'Back to the first stops', () => busMenu(s, (page + 1) % pages)]]));
}
function takeBus(from, to) {
  const rm = fare(from, to); if (!pay(rm)) return; G.fade = 1;
  for (const c of [...cars]) if (c !== P.car && !c.keep && !(CALL && CALL.c === c) && hyp(c.x - from.bx, c.z - from.bz) < 10) dropCar(c);
  const ready = CALL && CALL.here && CALL.s === from ? CALL.c : null; if (ready) CALL = null; const c = ready || makeCar('bus', from.bx, from.bz, from.h, 'tour'); const path = to.a === from.a && to.b === from.b && to.t > from.t ? [] : route(from.b, to.a).slice(1).concat(to.b);
  Object.assign(c, { mode: 'tour', a: from.a, b: from.b, n: undefined, lo: 3.6, cruise: 10.5, keep: 1, tag: 'bus', driver: true, tour: path, fuel: 1 });
  P.trip = { bus: c, from, to, t: 0, max: 45 + hyp(from.x - to.x, from.z - to.z) / 6 }; P.vx = P.vz = P.vy = 0; me.swing = 0; cam.idle = 9;
  talk([['Bus driver', pick([`${to.n}? Sit, sit. Hold on tight.`, `Tap card next time, ah. ${to.n}, okay.`, `${to.n}. Don’t sleep, I won’t wake you!`, `Move to the back, please. ${to.n} coming.`])]]);
}
const busLeft = c => [Math.cos(c.h), -Math.sin(c.h)];
function getOff(c, x, z) { const T = P.trip; P.trip = null; me.g.visible = true; const [lx, lz] = busLeft(c); if (x === undefined) { x = c.x + lx * 2.3; z = c.z + lz * 2.3; } Object.assign(P, { x, z, y: Math.max(0, groundAt(x, z)), vx: 0, vz: 0, vy: 0, air: false, h: c.h }); c.mode = 'stand'; c.vx = c.vz = 0; c.leaveT = 3; G.busGone = c; }
function busTrip(dt) {
  const T = P.trip, c = T.bus, d = T.to; T.t += dt; if (c.gone || c.hp <= 0 || c.sunk) { getOff(c); toast('Everybody off the bus!'); return false; }
  P.x = c.x; P.z = c.z; P.y = c.y + 1.6; P.h = c.h; P.vx = c.vx; P.vz = c.vz; P.air = false; me.g.visible = false; me.g.position.set(c.x, c.y, c.z);
  if (cam.idle > 2.5) { cam.yaw += wrap(c.h - cam.yaw) * Math.min(1, dt * 1.3); cam.pitch = lerp(cam.pitch, .24, Math.min(1, dt)); }
  if (T.skip && (T.skipT = (T.skipT || 0) + dt) > 12) { getOff(c, d.px, d.pz); arrivedAt(d); return true; }
  if (!T.bell && speed(c) < .6) { T.jam = (T.jam || 0) + dt; if (T.jam > 5 && !T.clear) { T.clear = 1; for (const o of [...cars]) if (o !== c && !o.keep && hyp(o.x - c.x, o.z - c.z) < 16) dropCar(o); } if (T.jam > 9) { const [dx, dz, len] = DIRS(c.a, c.b), A = nodes[c.a], t = (c.x - A.x) * dx + (c.z - A.z) * dz, on = c.a === d.a && c.b === d.b ? d.t - 8 : len - 14, [x, z] = lane(c.a, c.b, Math.max(t, Math.min(on, t + 34)), 3.6); G.fade = 1; Object.assign(c, { x, z, h: Math.atan2(dx, dz), y: Math.max(0, groundAt(x, z)), lo: 3.6, spin: 0 }); T.jam = T.clear = 0; } } else T.jam = T.clear = 0;
  if (T.bell) { c.cruise = 0; if (speed(c) < .7) { getOff(c); toast('Get off here. Mind the step'); } return true; }
  if (((key.Space && G.mode === 'play' && T.t > .8) || T.t > T.max) && !T.skip) {   // skip ahead: the rest of the ride passes in a blink
    T.skip = 1; G.fade = 1; for (const o of [...cars]) if (o !== c && !o.keep && hyp(o.x - d.bx, o.z - d.bz) < 12) dropCar(o); const [lx, lz] = lane(d.a, d.b, Math.max(4, d.t - 14), 3.6);
    Object.assign(c, { x: lx, z: lz, y: Math.max(0, groundAt(lx, lz)), h: d.h, a: d.a, b: d.b, n: undefined, tour: [], vx: Math.sin(d.h) * 4, vz: Math.cos(d.h) * 4, vy: 0, pitch: 0, roll: 0, settled: 0 }); G.hour = (G.hour + .25) % 24;
  }
  if (c.a === d.a && c.b === d.b) { const [dx, dz] = DIRS(c.a, c.b), A = nodes[c.a], t = (c.x - A.x) * dx + (c.z - A.z) * dz, left = d.t - t; if (left < 32) c.cruise = clamp(left * .42, 1.4, 10.5); if (left < 1.5 || (left < 7 && speed(c) < .5) || left < -3) { getOff(c, d.px, d.pz); toast(`${d.n}. ${pick(['Thank you, come again', 'Mind the step', 'Have a nice day'])}`); arrivedAt(d); } }
  return true;
}
const arrivedAt = d => { if (d.n === 'Lebuh Armenian' || d.n === 'Hin Bus Depot') talk([['Tourist', pick(['Excuse me, where is the famous street art?', 'So hot! Where can I buy a hat?', 'Is the cendol near here?'])]]); };
{ const ts = tripStep; tripStep = (dt, ix, iy) => P.trip && P.trip.bus ? busTrip(dt) : ts(dt, ix, iy); }
function busStep(dt) {
  const c = G.busGone; if (c && (c.leaveT -= dt) <= 0) { G.busGone = null; if (!c.gone && c.hp > 0) Object.assign(c, { mode: 'traffic', keep: 0, tag: null, tour: null, cruise: rand(8, 10), n: undefined }); }
  if (P.trip && P.trip.bus && G.mode !== 'play' && G.mode !== 'pause' && G.mode !== 'map') { const b = P.trip.bus; P.trip = null; Object.assign(b, { mode: 'traffic', keep: 0, tag: null, tour: null }); }
}

/* ---------- dusky leaf monkeys ---------- */
const TROOPS = [{ n: 'Botanic Gardens', x: -578, z: -299, r: 15, trees: [[-584, -286, 4.4], [-591, -301, 4.8], [-579, -314, 4.4], [-567, -293, 3.9]], k: 5 },
  { n: 'Penang Hill', x: SUMMIT.x + 3, z: SUMMIT.z - 35, r: 7, trees: [[SUMMIT.x - 7, SUMMIT.z - 43, 4.2], [SUMMIT.x + 3, SUMMIT.z - 26, 4.6], [SUMMIT.x + 9, SUMMIT.z - 46, 4]], k: 4 },   // between the train station and the summit
  { n: 'Botanic Gardens gate', x: -583, z: -255, r: 7, trees: [[-592, -258, 4], [-585, -264, 3.8]], k: 4 }];   // beside the bus stop
const monkeys = [], MONKFACT = ['Dusky leaf monkey. Those white rings round the eyes look like spectacles', 'Leaf monkeys eat leaves, not your nasi lemak. Please don’t feed them', 'The babies are born bright orange, then turn grey', 'Shy and gentle. They spend most of the day up in the trees', 'They are called lotong here. Look, but no touching'];
const MONKGEO = {};
function monkeyGeos(baby) {
  const k = baby ? 'b' : 'a'; if (MONKGEO[k]) return MONKGEO[k];
  const C = baby ? { fur: '#e3923a', back: '#eba650', belly: '#f2bd73', face: '#b8743a', ring: '#f8e2bc', muzzle: '#f3d3a8', eye: '#2a1608', limb: '#dc8a32', hand: '#a8652a' } : { fur: '#4d4a48', back: '#76716b', belly: '#8f8981', face: '#2b2928', ring: '#f2ede4', muzzle: '#dcd3c6', eye: '#120f0e', limb: '#423f3d', hand: '#2a2726' };
  const part = f => { const b = newBatch(); f((x, y, z, sx, sy, sz, c, g = GEO.sph) => add(b, g, mat(x, y, z, sx, sy, sz), c)); const g = toGeo(b); g.computeBoundingSphere(); return g; };
  const tor = part(p => { p(0, .02, .17, .115, .115, .2, C.fur); p(0, .075, .13, .095, .065, .16, C.back); p(0, -.035, .18, .09, .08, .16, C.belly); p(0, .04, .3, .11, .1, .1, C.fur); p(0, .0, .02, .1, .1, .09, C.fur); });
  const head = part(p => { p(0, .05, .03, .085, .08, .08, C.fur); p(0, .118, .01, .055, .045, .06, C.fur); p(0, .045, .085, .062, .058, .032, C.face); for (const s of [-1, 1]) { p(s * .03, .058, .108, .025, .022, .012, C.ring); p(s * .03, .058, .116, .011, .011, .006, C.eye); p(s * .075, .058, .02, .016, .022, .012, C.face); } p(0, .012, .112, .036, .028, .026, C.muzzle); p(0, .03, .128, .012, .008, .006, C.face); });
  const leg = L => part(p => { p(0, -L / 2, 0, .032, L / 2, .032, C.limb, GEO.cyl8); p(0, -L, .018, .032, .02, .048, C.hand); });
  const tail = part(p => { let q = [0, 0, 0]; for (let i = 1; i <= 9; i++) { const t = i / 9, n = [0, -.62 * t, -.16 * t + .05 * t * t * t], w = lerp(.026, .016, t); const b = newBatch(); beam(b, q, n, w, w, i > 7 ? C.back : C.fur); const g = toGeo(b); p(0, 0, 0, 1, 1, 1, null, g); q = n; } });
  return MONKGEO[k] = { tor, head, legF: leg(.25), legH: leg(.27), tail, mat: new THREE.MeshLambertMaterial({ vertexColors: true }) };
}
function makeMonkey(troop, baby, mom) {
  const G_ = monkeyGeos(baby), g = new THREE.Group(), M = geo => { const m = new THREE.Mesh(geo, G_.mat); m.castShadow = !coarse; return m; };
  const tor = new THREE.Group(), head = M(G_.head), tail = M(G_.tail), body = M(G_.tor); tor.add(body); head.position.set(0, .05, .38); tail.position.set(0, .04, -.02); tor.add(head, tail);
  const legs = [[-.075, .32, 1], [.075, .32, 1], [-.075, .03, 0], [.075, .03, 0]].map(([x, z, f]) => { const m = M(f ? G_.legF : G_.legH); m.position.set(x, -.02, z); tor.add(m); return m; }); g.add(tor); if (baby) g.scale.setScalar(.52);
  const a = rand(0, 6.28), r = rand(0, troop.r * .8), x = mom ? mom.x + .6 : troop.x + Math.cos(a) * r, z = mom ? mom.z : troop.z + Math.sin(a) * r;
  const m = { g, tor, head, tail, legs, troop, baby, mom, x, z, y: Math.max(0, groundAt(x, z)), h: rand(0, 6.28), st: 'sit', T: rand(2, 8), ph: rand(0, 9), sp: 0, look: 0 };
  scene_.add(g); monkeys.push(m); return m;
}
const treeTop = (t, i) => { const [x, z, s] = t, y = Math.max(0, groundAt(x, z)), tall = s * 1.2, a = i * 2.1 + x; return { x: x + Math.cos(a) * s * .5, z: z + Math.sin(a) * s * .5, y: y + tall + s * .32, bx: x, bz: z, by: y, top: y + tall }; };
function monkeyBrain(m, dt) {
  const tr = m.troop, d = hyp(P.x - m.x, P.z - m.z); m.T -= dt; let want = 0;
  const pv = P.car ? speed(P.car) : hyp(P.vx, P.vz), danger = (P.car && d < 12 && pv > 3) || (!P.car && d < 3.5 && pv > 5.2) || (d < 9 && me.swing > 0) || (P.car && key.KeyH && d < 35);
  if (danger && (m.st === 'sit' || m.st === 'walk')) { m.tree = nearestTree(m); m.st = 'flee'; m.scared = 1; if (Math.random() < .5) sfx.tone(900, .08, 'square', .05 * sfx.at(m.x, m.z), 1400); }
  if (m.baby && m.mom && monkeys.includes(m.mom)) { const o = m.mom; if (['flee', 'climb', 'perch', 'down'].includes(o.st) && !['climb', 'perch', 'down'].includes(m.st)) { m.tree = o.tree; m.st = 'flee'; } }
  if (m.st === 'sit') { if (m.T <= 0) { if (Math.random() < .25 && !m.baby && monkeys.filter(o => o.troop === tr && o.tree && ['walk', 'climb', 'perch'].includes(o.st) && (o.st !== 'walk' || o.climbAfter)).length < 2) { m.tree = pick(tr.trees.map((t, i) => [t, i])); m.st = 'walk'; m.to = [m.tree[0][0], m.tree[0][1]]; m.climbAfter = 1; } else { const a = rand(0, 6.28), r = rand(0, tr.r); m.to = m.baby && m.mom ? [m.mom.x + rand(-.8, .8), m.mom.z + rand(-.8, .8)] : [tr.x + Math.cos(a) * r, tr.z + Math.sin(a) * r]; m.st = 'walk'; m.climbAfter = 0; } } }
  else if (m.st === 'walk' || m.st === 'flee') {
    const [tx, tz] = m.st === 'flee' ? [m.tree[0][0], m.tree[0][1]] : m.to, dx = tx - m.x, dz = tz - m.z, l = hyp(dx, dz); want = m.st === 'flee' ? 3.3 : .85;
    if (l < .45 + want * .15) { if (m.st === 'flee' || m.climbAfter) { m.st = 'climb'; m.top = treeTop(m.tree[0], monkeys.indexOf(m) + (m.baby ? 1 : 0)); m.h = Math.atan2(m.tree[0][0] - m.x, m.tree[0][1] - m.z) || m.h; } else { m.st = 'sit'; m.T = rand(4, 12); m.groom = Math.random() < .5; } }
    else { m.h += wrap(Math.atan2(dx, dz) - m.h) * Math.min(1, dt * 6); m.x += Math.sin(m.h) * want * dt; m.z += Math.cos(m.h) * want * dt; m.y = Math.max(0, groundAt(m.x, m.z)); }
  } else if (m.st === 'climb') { const t = m.top; m.y = Math.min(t.top, m.y + dt * 1.4); m.x = lerp(m.x, t.bx - Math.sin(m.h) * .3, Math.min(1, dt * 4)); m.z = lerp(m.z, t.bz - Math.cos(m.h) * .3, Math.min(1, dt * 4)); if (m.y >= t.top - .01) { m.x = t.x; m.z = t.z; m.y = t.y; m.st = 'perch'; m.T = m.scared ? rand(25, 45) : rand(10, 30); m.scared = 0; m.h = rand(0, 6.28); } }
  else if (m.st === 'perch') { if (m.T <= 0 && d > 6) { m.st = 'down'; const t = m.top; m.x = t.bx + .2; m.z = t.bz + .2; m.y = t.top; } }
  else if (m.st === 'down') { const g = Math.max(0, groundAt(m.x, m.z)); m.y -= dt * 1.6; if (m.y <= g) { m.y = g; m.st = 'sit'; m.T = rand(3, 8); m.x += Math.sin(m.h) * .4; m.z += Math.cos(m.h) * .4; } }
  m.sp = lerp(m.sp, want, Math.min(1, dt * 8)); m.look = lerp(m.look, d < 7 && (m.st === 'sit' || m.st === 'perch') ? clamp(wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.h), -1, 1) : 0, Math.min(1, dt * 3));
}
const nearestTree = m => { let b = null, bd = 1e9; m.troop.trees.forEach((t, i) => { const q = hyp(t[0] - m.x, t[1] - m.z); if (q < bd) { bd = q; b = [t, i]; } }); return b; };
function poseMonkey(m, dt) {
  const s = m.sp > .2, ph = (m.ph += dt * (2 + m.sp * 3.2)), sw = Math.sin(ph) * (s ? clamp(.25 + m.sp * .12, 0, .7) : 0), L = m.legs; m.g.position.set(m.x, m.y, m.z); m.g.rotation.y = m.h;
  if (m.st === 'climb' || m.st === 'down') { const c = Math.sin(G.t * 9 + m.ph); m.tor.rotation.x = -1.5; m.tor.position.set(0, .12, -.12); L[0].rotation.x = -2.5 + c * .4; L[1].rotation.x = -2.5 - c * .4; L[2].rotation.x = -.6 - c * .35; L[3].rotation.x = -.6 + c * .35; m.tail.rotation.x = 1.35; m.head.rotation.x = 1.2; m.head.rotation.y = 0; }
  else if (s) { m.tor.rotation.x = -.1 + Math.sin(ph * 2) * .02; m.tor.position.set(0, .26 + Math.abs(Math.sin(ph)) * .02 * m.sp, -.16); L[0].rotation.x = sw; L[3].rotation.x = sw; L[1].rotation.x = -sw; L[2].rotation.x = -sw; m.tail.rotation.x = .75 + Math.sin(ph * .5) * .1; m.head.rotation.x = .1; m.head.rotation.y = 0; }
  else { const b = Math.sin(G.t * 1.3 + m.ph) * .03, gr = m.groom && Math.sin(G.t * .7 + m.ph) > 0; m.tor.rotation.x = -1.22 + b; m.tor.position.set(0, .07, -.05); L[2].rotation.x = -.25; L[3].rotation.x = -.22; L[0].rotation.x = gr ? -.9 + Math.sin(G.t * 6) * .25 : .55; L[1].rotation.x = .6; m.tail.rotation.x = 1.25; m.head.rotation.x = 1.12 + (gr ? .25 : 0); m.head.rotation.y = m.look; }
}
const nearMonkey = () => { if (P.car || P.trip) return null; let b = null, bd = 1e9; for (const m of monkeys) { const d = hyp(m.x - P.x, m.z - P.z); if ((d < 3.4 || (m.st === 'perch' && d < 7)) && d < bd) { bd = d; b = m; } } return b; };
function photoMonkey(m) { G.photoT = .35; sfx.noise(.08, 5000, .5); P.h = Math.atan2(m.x - P.x, m.z - P.z); G.monk = (G.monk || 0) + 1; const first = G.monk === 1; if (first) { G.money += 30; sfx.coin(); } toast((first ? 'Snap! +RM 30. ' : 'Snap! ') + MONKFACT[(G.monk - 1) % MONKFACT.length]); if (m.st === 'sit') { m.look = clamp(wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.h), -1, 1); m.T = Math.max(m.T, 3); } save(); }
let monkTold = 0;
/* a pink M floats over the nearest monkey of each group until the player has taken three photos, so they can be spotted from far off */
function markMonkeys() {
  for (const t of TROOPS) {
    let b = null, bd = 70; if ((G.monk || 0) < 3 && !P.trip && G.mode === 'play') for (const m of monkeys) if (m.troop === t) { const d = hyp(m.x - cam.x, m.z - cam.z) - (t.on === m ? 4 : 0); if (d < bd) { bd = d; b = m; } } t.on = b;
    if (!t.pin) { if (!b) continue; const c = canvas(64, 64, g => { g.fillStyle = '#10201f'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.fillStyle = '#10201f'; g.font = '700 36px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 32, 34); }); t.pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: false, fog: false, toneMapped: false, transparent: true })); t.pin.renderOrder = 9; scene_.add(t.pin); }
    t.pin.visible = !!b; if (b) { const k = clamp(bd * .06, .3, 3.4); t.pin.scale.set(k, k, 1); t.pin.position.set(b.x, b.y + .9 + k * .6 + Math.sin(G.t * 3) * .06, b.z); }
  }
}
function stepMonkeys(dt) {
  if (!monkTold && !P.trip && G.mode === 'play' && !(G.toastT > 0) && TROOPS.some(t => hyp(P.x - t.x, P.z - t.z) < 45)) { monkTold = 1; toast(G.monk ? 'Monkeys nearby. Follow the M on the map' : 'Monkeys nearby! Follow the M on the map and take a photo for RM 30'); }
  for (const tr of TROOPS) { const d = hyp(P.x - tr.x, P.z - tr.z), mine = monkeys.filter(m => m.troop === tr); if (d < 170 && !mine.length) { const moms = []; for (let i = 0; i < tr.k; i++) moms.push(makeMonkey(tr, false)); makeMonkey(tr, true, moms[0]); } else if (d > 230 && mine.length) for (const m of mine) { scene_.remove(m.g); monkeys.splice(monkeys.indexOf(m), 1); } }
  for (const m of monkeys) { monkeyBrain(m, dt); const far = hyp(m.x - cam.x, m.z - cam.z) > 95; m.g.visible = !far; if (!far) poseMonkey(m, dt); }
  markMonkeys();
}

/* ---------- the straw hat ---------- */
function dressHat() {
  if (!G.hat || !me || me.hat || !me.c || !me.c.head) return; const [hi, bk, fr] = me.c.head, zc = (fr + bk) / 2 - .012, b = newBatch();
  add(b, GEO.cyl, mat(0, hi - .06, zc, .2, .012, .2), '#e2c67e'); add(b, GEO.taper, mat(0, hi - .02, zc, .1, .085, .1), '#e8cf8a'); add(b, GEO.cyl, mat(0, hi - .045, zc, .104, .022, .104), '#b3261e');
  const h = new THREE.Mesh(toGeo(b), new THREE.MeshLambertMaterial({ vertexColors: true })); h.matrixAutoUpdate = false; h.matrix.copy(me.c.headInv); h.castShadow = true; me.B[HEAD].add(h); me.hat = h;
}

/* ---------- building it all ---------- */
const muralMesh = (scene, draw, x, y, z, w, h, ry) => { const t = tex(canvas(512, Math.round(512 * h / w), draw)), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
const LANGURS = (g, W, H) => { g.fillStyle = '#8fc0b0'; g.fillRect(0, 0, W, H); g.fillStyle = '#5f9a5a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H * .5, 40, 16, Math.random() * 3, 0, 7); g.fill(); } g.strokeStyle = '#5a4030'; g.lineWidth = 22; g.beginPath(); g.moveTo(0, H * .45); g.bezierCurveTo(W * .3, H * .35, W * .6, H * .55, W, H * .4); g.stroke();
  for (const [x, s, o] of [[150, 1, 0], [330, .8, 0], [255, .45, 1]]) { const y = H * .42; g.fillStyle = o ? '#e8963a' : '#4d4a48'; g.beginPath(); g.ellipse(x, y + 40 * s, 42 * s, 55 * s, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 30 * s, 34 * s, 0, 7); g.fill(); g.lineWidth = 9 * s; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x + 20 * s, y + 80 * s); g.quadraticCurveTo(x + 40 * s, y + 170 * s, x + 10 * s, y + 220 * s); g.stroke(); g.fillStyle = '#f2ede4'; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 13 * s, y - 34 * s, 10 * s, 0, 7); g.fill(); } g.fillStyle = '#111'; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * 13 * s, y - 34 * s, 4.5 * s, 0, 7); g.fill(); } g.fillStyle = '#dcd3c6'; g.beginPath(); g.ellipse(x, y - 16 * s, 12 * s, 9 * s, 0, 0, 7); g.fill(); }
  g.fillStyle = '#fff3dc'; g.font = '700 44px Bungee, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('LOTONG', W / 2, H - 26); };
const KITEGIRL = (g, W, H) => { g.fillStyle = '#e9dcc2'; g.fillRect(0, 0, W, H); g.fillStyle = '#d7c6a6'; for (let y = 0; y < H; y += 32) for (let x = (y / 32 % 2) * 30; x < W; x += 60) g.fillRect(x, y, 56, 28); g.strokeStyle = '#2b2a4c'; g.lineWidth = 3; g.beginPath(); g.moveTo(150, 230); g.quadraticCurveTo(300, 120, 400, 70); g.stroke();
  g.fillStyle = '#d8412f'; g.beginPath(); g.moveTo(400, 30); g.lineTo(450, 75); g.lineTo(400, 130); g.lineTo(355, 75); g.fill(); g.fillStyle = '#f6c945'; g.beginPath(); g.moveTo(400, 30); g.lineTo(400, 130); g.lineTo(355, 75); g.fill();
  g.fillStyle = '#2b2a4c'; g.beginPath(); g.arc(130, 200, 22, 0, 7); g.fill(); g.fillStyle = '#c98a5a'; g.beginPath(); g.arc(132, 206, 17, 0, 7); g.fill(); g.fillStyle = '#1d8f8a'; g.beginPath(); g.moveTo(110, 228); g.lineTo(156, 228); g.lineTo(166, 300); g.lineTo(100, 300); g.fill(); g.fillStyle = '#c98a5a'; g.fillRect(150, 226, 26, 7); g.fillRect(110, 300, 9, 26); g.fillRect(140, 300, 9, 26); };
function touristExtras(scene) { seeded(9901, () => buildTourist(scene)); }
function buildTourist(scene) {
  G.souv = G.souv || []; G.hat = G.hat || 0; G.monk = G.monk || 0; G.selfie = G.selfie || 0;
  /* Lebuh Armenian: the back lane of the block at 200, 200 */
  const [ax, az] = ARMEN;
  if (0) for (const [x, e] of [[ax - 29.6, -1], [ax + 29.6, 1]]) { cyl('plain', x, 0, az + 11.6, .07, 3.6, '#58626a', 'cyl8'); solid(x, az + 11.6, .2, .2, 3.6); sign('LEBUH ARMENIAN', x + e * .06, 3.2, az + 11.6, 2.6, .5, e * Math.PI / 2, '#f4f1e6', '#1f3b57'); sign('ARMENIAN STREET', x + e * .06, 2.66, az + 11.6, 2.6, .36, e * Math.PI / 2, '#1f3b57', '#f4f1e6'); }
  muralMesh(scene, KITEGIRL, ax + 5.5, 2.5, az - 9.7, 5, 2.86, -Math.PI / 2);
  placed(ax + 5.1, az - 9.2, Math.PI / 2, () => { const X = 0, Z = 0; beam(B('gloss'), [X - .55, .36, Z], [X + .55, .36, Z], .03, .03, '#2b3a4c'); for (const e of [-1, 1]) add(B('gloss'), wheelGeo, mat(X + e * .6, .34, Z, .1, .34, .34, 0, Math.PI / 2), null); beam(B('gloss'), [X - .6, .34, Z], [X - .1, .82, Z], .03, .03, '#2b3a4c'); beam(B('gloss'), [X + .6, .34, Z], [X + .2, .82, Z], .03, .03, '#2b3a4c'); beam(B('gloss'), [X - .1, .82, Z], [X + .25, .82, Z], .03, .03, '#2b3a4c'); box('plain', X - .15, .86, Z, .22, .05, .1, '#222'); beam(B('gloss'), [X + .3, .9, Z - .25], [X + .3, .9, Z + .25], .02, .02, '#888'); solid(X, Z, 1.4, .4, 1.1); });
  { const g = carGeos('beca', '#a63a30'), M = mat(ax - 20, 0, az - 4.7, 1, 1, 1, 0, Math.PI / 2 + .06); for (const k of ['body', 'trim', 'glass', 'light']) if (g[k] && g[k].attributes) add(B('gloss'), g[k], M, null); for (const q of g.wheels) add(B('gloss'), wheelGeo, M.clone().multiply(mat(q[0], q[1], q[2], q[4], q[3], q[3])), null); solid(ax - 20, az - 4.7, 2.4, 1.3, 1.6); }
  /* souvenir stalls: a pushcart under a parasol */
  for (const [x, z, h, c, label] of STALLS.concat([[-102, -37.5, 0, '#2f6f3a', 'NUTMEG JUICE']])) placed(x, z, h, () => {
    box('plain', 0, 0, 0, 2.4, .95, 1.1, '#8a5d3a'); box('plain', 0, .95, 0, 2.6, .06, 1.25, '#e8dcc0'); for (let i = 0; i < 6; i++) box('gloss', -1 + i * .4, 1.01, -.15 + (i % 2) * .3, .3, .06 + (i % 3) * .05, .22, pick2(['#d8412f', '#1d6f8a', '#e0a21c', '#7a2e6e', '#2f6f3a', '#f3e7cf']));
    if (z > -30) { cyl('plain', 0, 1, -.2, .03, 1.7, '#ccc', 'cyl8'); add(B('roof'), GEO.cone, mat(0, 2.95, -.2, 1.7, .5, 1.7), c); } sign(label, 0, .55, .56, 2.2, .5, 0, c, '#fff3d6'); solid(0, 0, 2.6, 1.25, 1.6);
  });
  /* the famous carts */
  for (const [x, z, h, label, c] of CARTS) placed(x, z, h, () => foodCart(0, 0, label, c), Math.max(0, groundAt(x, z)));
  for (const [x, z] of [[-724, 170], [-732, 170], [-195, -46], [-181, -46], [-194, -33], [-108, -20], [-108, -27], [117, 30.6], [120, 29.6]]) { const y = Math.max(0, groundAt(x, z)); placed(x, z, 0, () => { table(0, 0, '#e8e3d6'); for (let i = 0; i < 4; i++) stool(Math.sin(i * 1.57) * .85, Math.cos(i * 1.57) * .85, pick2(['#c0392b', '#2b6cb0', '#e0a21c'])); }, y); }
  sign('LORONG SELAMAT', SELAMAT[0] + 29.7, 3, SELAMAT[1] + 11.6, 2.6, .5, Math.PI / 2, '#14623a', '#ffffff'); cyl('plain', SELAMAT[0] + 29.6, 0, SELAMAT[1] + 11.6, .07, 3.4, '#58626a', 'cyl8');
  cyl('plain', -11.7, 0, -122.2, .06, 3.4, '#58626a', 'cyl8'); solid(-11.7, -122.2, .2, .2, 3.4); sign('FAMOUS TEOCHEW CENDOL', -11.62, 3.05, -122.2, 3.2, .5, Math.PI / 2, '#1d6f5c', '#fff3d6');
  { const y = Math.max(0, groundAt(-731, 167)); cyl('plain', -731.6, y, 167.4, .06, 3.4, '#58626a', 'cyl8'); solid(-731.6, 167.4, .2, .2, y + 3.4, y - 1); sign('ASAM LAKSA AIR ITAM', -731.6, y + 3.05, 167.3, 3.2, .5, Math.PI, '#c9502a', '#fff3d6'); }
  /* petrol stations and bus stops */
  for (const s of PUMPS) buildStation(s);
  for (const s of BUSTOPS) placeStop(s); for (const [x, z] of SHELTERS) { const s = { n: '', x, z }; placeStop(s); if (BUSTOPS.some(o => hyp(o.sx - s.sx, o.sz - s.sz) < 26)) continue; s.n = roadName(s.bx, s.bz) || 'Bus stop'; BUSTOPS.push(s); } for (const s of BUSTOPS) buildStop(s);
  solid(-9.55, -46, .9, 4.6, 2.5);   // the narrow gap between the Komtar shelter and the wall behind it
  /* monkey trees */
  { let keep; TROOPS.forEach((tr, i) => { if (i === 2) keep = seed; for (const [x, z, s] of tr.trees) tree(x, z, Math.max(0, groundAt(x, z)), s); }); seed = keep; }   // the gate's trees leave the random row as it was
  /* stall keepers and a queue for the cendol */
  const look = () => LOOKS[Math.floor(Math.random() * (LOOKS.length - 1))];
  for (const [x, z, h] of STALLS) LOCALS.push({ x: x - Math.sin(h) * 1.15, z: z - Math.cos(h) * 1.15, h, st: 'stand', look: look(), kind: 'sell' });
  for (const [x, z, h] of CARTS) LOCALS.push({ x: x - Math.sin(h) * 1.2, z: z - Math.cos(h) * 1.2, h, st: 'stand', look: LOOKS[LOOKS.length - 1], kind: 'sell' });
  for (let i = 0; i < 3; i++) LOCALS.push({ x: -7.6, z: -122.3 - i * 1.1, h: Math.PI, st: 'stand', look: look(), kind: 'queue' });
  LOCALS.push({ x: -101.5, z: -37.5 - 1.15, h: 0, st: 'stand', look: look(), kind: 'sell' });
}
/* Hin Bus Depot takes the place of the houses beside Komtar. The houses still run, unseen, so the random city after them stays the same. */
{ const R0 = BUILD.R; BUILD.R = (x, z) => {
  if (x !== HINBUS[0] || z !== HINBUS[1]) return R0(x, z);
  const at = {}, s0 = signs.length, l0 = lamps.length, sv = solid; for (const k in batches) at[k] = batches[k].n; solid = () => { }; try { R0(x, z); } finally { solid = sv; }
  for (const k in batches) batches[k].n = at[k] || 0; signs.length = s0; lamps.length = l0;
  seeded(7731, () => hinBus(x, z));
}; }
function hinBus(x, z) {
  const wall = '#ece0c4', deco = '#2f6f6a';
  flat('ground', x, z, 62, 62, .17, '#8e897e'); for (let i = -2; i <= 2; i++) flat('ground', x + i * 9, z - 21, .18, 14, .19, '#d9b441'); flat('ground', x, z - 7, 40, 26, .175, '#9a958a');
  /* the depot shed: open to the yard */
  box('plain', x, 0, z - 29, 51, 7, .5, wall); solid(x, z - 29, 51, .7, 8); for (const e of [-1, 1]) { box('plain', x + e * 25.25, 0, z - 21, .5, 7, 16.5, wall); solid(x + e * 25.25, z - 21, .7, 16.5, 8); }
  box('plain', x, 7, z - 21, 51.4, .4, 17, '#9aa0a0'); box('plain', x, 4.4, z - 13, 51, 2.8, .55, '#f1e7cf'); box('plain', x, 4.1, z - 12.66, 51, .18, .1, deco); box('plain', x, 6.8, z - 12.66, 51, .18, .1, deco);
  box('plain', x, 7.2, z - 13, 20, 2.4, .55, '#f1e7cf'); box('plain', x, 9.6, z - 13, 11, 1.4, .55, '#f1e7cf'); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) box('plain', x + e * (7.7 + i * .9), 7.2, z - 12.7, .3, 2.4 - i * .6, .2, deco);
  sign('HIN BUS DEPOT', x, 8.3, z - 12.68, 14, 1.5, 0, deco, '#fff3dc');
  for (let i = -5; i <= 5; i++) { if (Math.abs(i) === 0) continue; box('plain', x + i * 5, 0, z - 13, .7, 4.4, .7, wall); solid(x + i * 5, z - 13, .8, .8, 4.6); }
  /* the old blue bus inside, and art on the walls */
  { const g = carGeos('bus', '#3d7d9a'), M = mat(x - 8, 0, z - 21, 1, 1, 1, 0, Math.PI / 2); for (const k of ['body', 'trim', 'glass', 'light']) if (g[k] && g[k].attributes) add(B('gloss'), g[k], M, null); for (const q of g.wheels) add(B('gloss'), wheelGeo, M.clone().multiply(mat(q[0], q[1], q[2], q[4], q[3], q[3])), null); solid(x - 8, z - 21, 11.2, 2.6, 3.2); }
  for (const [u, m] of [[8, 1], [15.5, 3], [21.5, 0]]) quad('mural', [x + u - 3, .6, z - 28.72], [x + u + 3, .6, z - 28.72], [x + u + 3, 5.6, z - 28.72], [x + u - 3, 5.6, z - 28.72], [m / 5, 0, (m + 1) / 5, 1]);
  for (const [u, m] of [[-24, 4], [-16, 2]]) quad('mural', [x + u - 3, .6, z - 28.72], [x + u + 3, .6, z - 28.72], [x + u + 3, 5.6, z - 28.72], [x + u - 3, 5.6, z - 28.72], [m / 5, 0, (m + 1) / 5, 1]);
  /* the yard: tents, string lights, trees, a low wall to the road and the gate */
  for (const [u, c] of [[-18, '#d8412f'], [-6, '#1d6f8a'], [6, '#e0a21c'], [18, '#2f6f3a']]) { const X = x + u, Z = z + 2.5; for (const a of [-2.6, 2.6]) for (const b of [-2, 2]) cyl('plain', X + a, 0, Z + b, .05, 2.6, '#ddd', 'cyl8'); pavilionRoof(X, 2.6, Z, 3.4, 1.3, c); for (const a of [-2.6, 2.6]) solid(X + a, Z - 2, .15, .15, 2.6); }
  for (let i = 0; i < 2; i++) { const Z = z - 6 + i * 16; wire([x - 25, 5.4, Z], [x + 25, 5.4, Z], .8, 10, .02); for (let k = 1; k < 20; k++) { const t = k / 20; ball('lantern', x - 25 + 50 * t, 5.4 - .8 * 4 * t * (1 - t) - .12, Z, .09, '#fff0c0'); } }
  tree(x - 27, z - 6, 0, 4.2); tree(x + 27, z + 12, 0, 3.8); tree(x - 27, z + 16, 0, 3.6);
  for (const e of [-1, 1]) { box('plain', x + e * 18.5, 0, z + 29.3, 23, 1.2, .45, wall); solid(x + e * 18.5, z + 29.3, 23, .6, 1.4); box('plain', x + e * 6.8, 0, z + 29.3, .9, 4.6, .9, wall); solid(x + e * 6.8, z + 29.3, 1, 1, 4.6); }
  box('plain', x, 4.6, z + 29.3, 14.6, .9, .7, deco); sign('HIN BUS ART MARKET', x, 5.05, z + 29.68, 12.5, .8, 0, deco, '#fff3dc'); sign('HIN BUS ART MARKET', x, 5.05, z + 28.92, 12.5, .8, Math.PI, deco, '#fff3dc');
  for (const [u, v] of [[-22, 22], [-12, 22], [10, 22]]) bench(x + u, z + v, 0);
}
{ const ex = penangExtras; penangExtras = scene => { ex(scene); later(() => touristExtras(scene)); later(() => muralMesh(scene, LANGURS, HINBUS[0] + 25.53, 3.4, HINBUS[1] - 21, 12, 5.4, Math.PI / 2)); }; }

/* ---------- names on the map and arrival cards ---------- */
Object.assign(PLACE, { hinbus: ['Hin Bus Depot', -120, -40, 1], selamat: ['Lorong Selamat', -200, -40, 1] });
ARRIVE.push(...[['HIN BUS DEPOT', 'Art market, murals and food in an old bus garage', -120, -40, 30], ['LORONG SELAMAT', 'Famous for Hokkien mee', -200, -40, 27]].map(a => ({ n: a[0], s: a[1], x: a[2], z: a[3], r: a[4], seen: 0 })));
{ const an = areaName; areaName = (x, z) => Math.abs(x - HINBUS[0]) < 33 && Math.abs(z - HINBUS[1]) < 33 ? 'Hin Bus Depot' : Math.abs(x - SELAMAT[0]) < 30 && Math.abs(z - SELAMAT[1]) < 14 ? 'Lorong Selamat' : an(x, z); }

/* ---------- what E does, what the hint says, and the map dots ---------- */
function touristNear() {   // on foot
  if (P.car || P.trip || ASK.on || P.sit || P.pray || P.pet) return null;   const m = nearMonkey(); if (m) return { t: `Photograph the ${m.baby ? 'baby ' : ''}dusky leaf monkey`, go: () => photoMonkey(m) }; return null;
}
function touristTip(E) {
  if (P.trip && P.trip.bus) { const T = P.trip; return T.bell ? 'Stopping…' : `Bus to ${T.to.n}. ${coarse ? 'Hold Jump' : 'Space'}: skip ahead. ${E}get off`; }
  const c = P.car; if (c) { if (fill) return `Filling up… ${Math.round(fill.c.fuel * 100)}%`; const s = atPump(); if (s) { if (c.fuel !== undefined && c.fuel > .97) return 'Full tank'; return speed(c) > 1.5 ? 'Stop at the pump to fill up' : `${E}Fill up, RM ${Math.max(1, Math.ceil((1 - (c.fuel ?? .6)) * TANKRM(c)))}`; } if (c.fuel === 0 && !c.T.pedal) return 'Out of petrol'; return ''; }
  return '';
}
const touristBlips = b => { for (const t of TROOPS) if (G.mode === 'map' || hyp(t.x - P.x, t.z - P.z) < 420) b(t.x, t.z, '#ff6fae', 'M'); for (const s of PUMPS) if (G.mode === 'map' || hyp(s.x - P.x, s.z - P.z) < 420) b(s.x, s.z, '#ff9a3c', 'P'); for (const s of BUSTOPS) if (hyp(s.sx - P.x, s.sz - P.z) < 140 || G.mode === 'map') b(s.sx, s.sz, '#4b8bff', 'B'); };
function touristStep(dt) {
  if (G.mode === 'title') return; fuelStep(dt); busStep(dt); stepMonkeys(dt); dressHat();
  const c = P.car, f = $('fuel'); if (c && f) { const v = c.T.pedal ? 0 : clamp(c.fuel ?? 1, 0, 1); $('gas').hidden = !!c.T.pedal; f.style.width = v * 100 + '%'; f.style.background = v < .15 ? '#ff4b3e' : '#f7b52c'; }
}
{ const ps = penangStep; penangStep = dt => { ps(dt); touristStep(dt); }; }
