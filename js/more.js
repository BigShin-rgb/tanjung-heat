'use strict';
/* Places and work added after the shrines: Cecil Street market, the Transfer Road roti stall and its hidden quest,
   the Queensbay promenade with joggers, sightseeing flights, the Penang Bridge toll and the job board.
   Where things stand (checked December 2026):
   Cecil Street (七条路) market and its hawker centre, 5.4076 N 100.3290 E; roti canai on Jalan Transfer, in front of the Dato Koyah shrine, 5.42065 N 100.3306 E;
   Queensbay promenade, 5.3335 N 100.3083 E (all penang-traveltips.com). Toll plaza on the Perai side, collected only when
   entering the island, car RM 5.74, motorcycles free since 2019 (Wikipedia, Penang Bridge). Shops, brands and people are made up. */

const ringgit = n => Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cents = () => { G.money = Math.round(G.money * 100) / 100; };
const stepNow = () => G.mission && G.mission.steps[G.step];
const COOKLOOK = LOOKS[LOOKS.length - 1], lookOf = (k, i = 0) => LOOKS.filter(l => l.k === k)[i];

/* ---------- 七条路: Cecil Street market, wet market in front and hawker hall behind ---------- */
const CECIL = [200, 200];
//            sign, Chinese, menu name, price, boost, colour, food colours
const PASAR = [
  ['KOAY TEOW TH’NG', '鸭肉粿条汤', 'Koay teow th’ng', 8, 'heal', '#1d6f5c', '#e8dcb8', '#f4efe0'], ['WANTAN MEE', '云吞面', 'Wantan mee', 7, 'run', '#b3261e', '#d9a648', '#7a3a1a'], ['CURRY MEE', '咖喱面', 'Curry mee', 7, 'power', '#c05a12', '#d8662a', '#e9d9a8'], ['CHAR KOAY KAK', '炒粿角', 'Char koay kak', 6, 'tough', '#5a3d8a', '#7a4a24', '#efe6cf'], ['LOR BAK', '五香卤肉', 'Lor bak', 9, 'power', '#8c1f17', '#a8501c', '#c9762e'],
  ['BAN CHIEN KOAY', '曼煎糕', 'Ban chien koay', 2, 'jump', '#2b6cb0', '#d9a552', '#f0c860'], ['CHEE CHEONG FUN', '猪肠粉', 'Chee cheong fun', 5, 'cool', '#7a2e6e', '#f4f0e4', '#5a2418'], ['POPIAH', '薄饼', 'Popiah', 4, 'run', '#1f6b4a', '#efe3c6', '#c0502c'], ['MUAH CHEE', '麻糍', 'Muah chee', 3, 'jump', '#8c5a00', '#e8d2a0', '#c99a5a'], ['NYONYA KUEH', '娘惹糕', 'Nyonya kueh', 2, 'tips', '#0f7173', '#4f9a6a', '#d86a8a']
];
const pasarAt = i => [CECIL[0] - 23 + (i % 5) * 11.5, i < 5 ? CECIL[1] - 1.2 : CECIL[1] + 26, i < 5 ? 1 : -1];
PASAR.forEach((d, i) => { const [x, z, f] = pasarAt(i); DISH.push([d[2], x, z + f * 2.1, d[3], d[4], 'Cecil Street market', f > 0 ? Math.PI : 0]); });
const pasarTables = () => { const o = []; for (let i = 0; i < 7; i++) for (const b of [8, 12.6, 17.2]) o.push([CECIL[0] - 24 + i * 8, CECIL[1] + b]); return o; };
BUILD[7] = (x, z) => calmSeed(() => {
  flat('ground', x, z, 62, 62, .17, '#9c968a'); const pale = '#ecdfb8', green = '#2f7d5b';
  /* wet market: open to the street, plain back wall because a mural hangs on it */
  tiles(x, z - 21.5, 56, 17, .185, '#c9d0c6'); box('plain', x, 0, z - 13.2, 56, 6.2, .5, pale); solid(x, z - 13.2, 56, .6, 7);
  for (let i = -4; i <= 4; i++) for (const b of [-30, -21.6]) { box('plain', x + i * 6.9, 0, z + b, .5, 5.4, .5, pale); box('plain', x + i * 6.9, 0, z + b, .56, 1.1, .56, green); solid(x + i * 6.9, z + b, .5, .5, 5.4); }
  box('plain', x, 5.3, z - 30, 56.4, .9, .6, pale); box('plain', x, 5.2, z - 30.36, 56.4, .16, .1, green); gable('roof', x, 6.1, z - 21.6, 58, 3.4, 18.4, '#8f5a43'); for (const a of [-20, -7, 7, 20]) box('glow', x + a, 5, z - 22, 2, .07, .16, '#f4fbff');
  sign('PASAR CECIL  七条路巴刹', x, 7.3, z - 31.2, 25, 2.3, Math.PI, green, '#fff3c8'); for (const s of [-8, 8]) box('plain', x + s, 6, z - 30.9, .2, 1.2, .2, '#777');
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {                       // fish, vegetables, fruit, meat
    const X = x - 22.5 + i * 9, Z = z - 26.2 + r * 8.6, t = (i + r * 2) % 4; box('gloss', X, .17, Z, 5, .75, 1.6, '#cfd6d4'); box('gloss', X, .92, Z, 5.2, .06, 1.8, '#eef0ee'); solid(X, Z, 5.2, 1.8, 1.4);
    if (t === 0) { box('plain', X, .98, Z, 4.6, .1, 1.4, '#e6f2f6'); for (let k = 0; k < 14; k++) add(B('gloss'), GEO.sph, mat(X - 2 + (k % 7) * .66, 1.12, Z - .35 + (k > 6) * .7, .09, .06, .28, 0, .3), k % 3 ? '#a9b8bf' : '#d98a6a'); }
    else if (t === 1) for (let k = 0; k < 24; k++) add(B('plain'), GEO.cone4, mat(X - 2.1 + (k % 8) * .6, 1.12, Z - .5 + (k >> 3) * .5, .2, .28, .2, .5, k), k % 3 ? '#4f8a3a' : '#79a84a'); else if (t === 2) for (let k = 0; k < 24; k++) ball('gloss', X - 2.1 + (k % 8) * .6, 1.11, Z - .5 + (k >> 3) * .5, .15, ['#e8942a', '#c0392b', '#d9c04a', '#6f9a3a'][(k >> 1) % 4]);
    else { beam(B('plain'), [X - 2.5, 2.4, Z], [X + 2.5, 2.4, Z], .05, .05, '#8d9294'); for (const s of [-2.5, 2.5]) cyl('plain', X + s, .9, Z, .03, 1.5, '#8d9294', 'cyl8'); for (let k = 0; k < 6; k++) box('gloss', X - 2 + k * .8, 1.75, Z, .28, .6, .16, k % 2 ? '#c4685c' : '#d9b08a'); }
  }
  /* hawker hall */
  tiles(x, z + 12.4, 56, 32, .185, '#d8d2c0'); for (let i = -2; i <= 2; i++) for (const b of [5, 20]) { const X = x + i * 11.5 + (i > 0 ? 5.75 : i < 0 ? -5.75 : 5.75); cyl('plain', X, 0, z + b, .22, 5.6, pale); cyl('plain', X, 0, z + b, .26, 1.1, green); solid(X, z + b, .5, .5, 5.6); }
  for (const s of [-1, 1]) quad('roof', ...(s > 0 ? [[x - 29, 5.5, z + 29.4], [x + 29, 5.5, z + 29.4], [x + 29, 7.6, z + 12.5], [x - 29, 7.6, z + 12.5]] : [[x + 29, 5.5, z - 4.4], [x - 29, 5.5, z - 4.4], [x - 29, 7.6, z + 12.5], [x + 29, 7.6, z + 12.5]]), [0, 0, 18, 6], '#7d8f8a'); for (const b of [-4.3, 29.3]) box('plain', x, 5.3, z + b, 58, .4, .2, green);
  for (let i = -3; i <= 3; i++) for (const b of [8, 17]) { box('glow', x + i * 8, 5.2, z + b, 2, .07, .16, '#f4fbff'); if (i % 2) { cyl('plain', x + i * 8, 5.2, z + 12.6, .03, .9, '#777', 'cyl8'); for (let k = 0; k < 3; k++) box('plain', x + i * 8 + Math.sin(k * 2.094) * .55, 5.15, z + 12.6 + Math.cos(k * 2.094) * .55, .2, .03, 1.05, '#e6e0d0', k * 2.094); } }
  PASAR.forEach(([en, zh, , , , c, f1, f2], i) => { const [X, Z, f] = pasarAt(i); placed(X, Z, f > 0 ? 0 : Math.PI, () => {
    box('gloss', 0, .17, 0, 7, .86, 1.1, '#d3d9d8'); box('gloss', 0, 1.03, 0, 7.2, .06, 1.3, '#f0f1ee'); box('gloss', 0, .3, .57, 6.8, .6, .03, c); solid(0, 0, 7.2, 1.3, 2); box('plain', 0, .17, -2.3, 7.6, 3.3, .16, '#e4e8e4'); solid(0, -2.3, 7.6, .3, 4); for (const s of [-3.7, 3.7]) cyl('plain', s, .17, .5, .05, 3.4, '#8d9294', 'cyl8');
    box('plain', 0, 3.3, -.8, 7.8, .1, 3.2, c); sign(en, -.9, 3.92, .72, 5.6, .95, 0, c, '#fff3d6'); sign(zh, 2.95, 3.92, .72, 2, .95, 0, '#fff3d6', c); box('glow', 0, 3.2, 0, 4, .05, .12, '#fff3cf');
    box('glass', -2.3, 1.09, -.1, 1.9, .7, .7, '#e6f2f4'); for (let k = 0; k < 6; k++) ball('gloss', -3 + k * .27, 1.24, .1, .12, k % 2 ? f1 : f2); for (let k = 0; k < 5; k++) { const a = -.7 + k * .5, b = .28 - (k % 2) * .5; cyl('gloss', a, 1.09, b, .19, .07, '#f4f6f4'); cyl('plain', a, 1.14, b, .15, .04, f1, 'cyl8'); ball('gloss', a + .05, 1.19, b, .06, f2); } cyl('gloss', 2.6, 1.09, -.1, .42, .5, '#b9bfbf'); cyl('plain', 2.6, 1.56, -.1, .36, .04, f1); cyl('gloss', 1.75, 1.09, 0, .24, .3, '#8d9596');
  }); });
  pasarTables().forEach(([a, b], i) => { cyl('gloss', a, .76, b, .6, .05, ['#d24d3a', '#e8e2d2', '#3d87a6'][i % 3]); cyl('plain', a, .17, b, .06, .6, '#666', 'cyl8'); cyl('plain', a, .17, b, .32, .04, '#666', 'cyl8'); for (let k = 0; k < 4; k++) { const q = k * 1.571 + .4; cyl('gloss', a + Math.sin(q), .17, b + Math.cos(q), .19, .44, i % 2 ? '#c8442f' : '#2f6a8c', 'cyl8'); } if (i % 3 !== 1) for (let k = 0; k < 2; k++) { cyl('gloss', a + (k - .5) * .5, .81, b + .1, .15, .06, '#f4f6f4', 'cyl8'); cyl('plain', a + (k - .5) * .5, .86, b + .1, .12, .02, k ? '#d8662a' : '#e8dcb8', 'cyl8'); } });
  sign('PUSAT PENJAJA CECIL', x - 29.3, 4.5, z + 12.5, 15, 1.4, -Math.PI / 2, green, '#fff3c8'); sign('PUSAT PENJAJA CECIL', x + 29.3, 4.5, z + 12.5, 15, 1.4, Math.PI / 2, green, '#fff3c8'); for (let i = 0; i < 8; i++) scooter(x - 27.6, z - 9.5 + i * 1.05, Math.PI / 2 + rr(-.12, .12));
});

/* ---------- roti canai on Jalan Transfer ---------- */
const ROTI = [-90.6, -121];                                     // roadside, against the wall of the Dato Koyah shrine
TAKEN.push([-90, -124, 10], [-90, -106, 12], [-90, -96, 8]);
function rotiCanopy(z, w, c) { const x = ROTI[0]; for (const s of [-1, 1]) for (const e of [-1.9, 1]) cyl('plain', x + e, .17, z + s * w / 2, .04, 2.5 - e * .12, '#8d9294', 'cyl8'); quad('gloss', [x + 1.3, 2.5, z + w / 2 + .3], [x + 1.3, 2.5, z - w / 2 - .3], [x - 2.2, 2.95, z - w / 2 - .3], [x - 2.2, 2.95, z + w / 2 + .3], undefined, c); quad('gloss', [x + 1.3, 2.46, z - w / 2 - .3], [x + 1.3, 2.46, z + w / 2 + .3], [x - 2.2, 2.91, z + w / 2 + .3], [x - 2.2, 2.91, z - w / 2 - .3], undefined, shade(c, .7)); box('glow', x - .4, 2.6, z, .1, .06, 1.2, '#fff3cf'); }
function rotiStall() {
  const [x, z] = ROTI; rotiCanopy(z, 4.4, '#4d6f8c'); placed(x, z, Math.PI / 2, () => {                       // faces the road, no signboard: the queue is the sign
    box('gloss', 0, .17, 0, 4.4, .85, 1, '#c9d0d0'); box('gloss', 0, 1.02, 0, 4.6, .06, 1.2, '#e9ecea'); solid(0, 0, 4.6, 1.2, 1.6);
    cyl('gloss', -1.35, 1.08, 0, .52, .07, '#26282a'); for (const [a, b] of [[-1.55, .12], [-1.18, -.12]]) cyl('plain', a, 1.15, b, .16, .02, '#d9a552'); for (let i = 0; i < 9; i++) ball('plain', 1.35 + (i % 3) * .26, 1.17, -.28 + Math.floor(i / 3) * .26, .1, '#efe3c6'); for (let i = 0; i < 3; i++) cyl('gloss', .75, 1.08 + i * .03, .3, .17, .025, '#d8dcdc'); cyl('gloss', 2, 1.08, .3, .2, .4, '#b9bfbf'); cyl('plain', 2, 1.47, .3, .17, .02, '#c07a1e');
  });
  /* the drinks stall and the toast stall next door */
  rotiCanopy(z - 4.9, 3.4, '#8a9490'); box('gloss', x, .17, z - 4.9, 1, .85, 3.2, '#b9c2c0'); box('gloss', x, 1.02, z - 4.9, 1.2, .06, 3.4, '#e6e9e8'); solid(x, z - 4.9, 1.2, 3.4, 1.5); cyl('gloss', x, 1.08, z - 6, .28, .7, '#c9cdcc'); for (let i = 0; i < 8; i++) { cyl('gloss', x - .15 + (i % 2) * .3, 1.08, z - 5.2 + (i >> 1) * .3, .06, .16, '#c98a52', 'cyl8'); cyl('gloss', x - .15 + (i % 2) * .3, 1.24, z - 5.2 + (i >> 1) * .3, .06, .03, '#efe0c4', 'cyl8'); }
  rotiCanopy(z - 8.8, 3, '#7b6a55'); box('gloss', x, .17, z - 8.8, 1, .85, 2.8, '#8a5d3a'); box('gloss', x, 1.02, z - 8.8, 1.2, .06, 3, '#d9d2c2'); solid(x, z - 8.8, 1.2, 3, 1.5); box('gloss', x, 1.08, z - 9.6, .7, .22, .9, '#3a3c3d'); for (let i = 0; i < 4; i++) box('plain', x, 1.3, z - 9.9 + i * .2, .3, .14, .05, '#d9a552'); for (let i = 0; i < 3; i++) box('plain', x, 1.08, z - 8.4 + i * .36, .35, .2, .28, '#c98f4a');
  /* one long row of narrow tables: benches against the wall, everybody faces the traffic */
  rotiTables().forEach((Z, i) => { box('gloss', x - .55, .84, Z, .5, .05, 2.6, i % 2 ? '#cfd6d8' : '#d9d2c2'); for (const s of [-1.1, 1.1]) box('plain', x - .55, .17, Z + s, .4, .67, .05, '#6f7577'); box('plain', x - 1.45, .58, Z, .34, .05, 2.6, '#8a5d3a'); for (const s of [-1, 1]) box('plain', x - 1.45, .17, Z + s, .3, .41, .06, '#5e4028'); solid(x - .55, Z, .5, 2.6, .9);
    for (const s of [-.7, .5]) { cyl('gloss', x - .55, .89, Z + s, .15, .02, '#e8e4da'); cyl('plain', x - .55, .91, Z + s, .12, .025, '#d9a552'); cyl('gloss', x - .5, .89, Z + s + .3, .08, .05, '#c07a1e', 'cyl8'); cyl('gloss', x - .42, .89, Z + s - .28, .05, .14, '#c98a52', 'cyl8'); } });
}
const rotiTables = () => [-113.6, -110.7, -107.8, -104.9, -102, -99.1, -96.2];
const R_Q = { on: 0, stage: 0, n: 0, t: 0, m: 0, d: 1, pts: 0, mesh: null };
const ROTISTAGE = [['Knead the dough', 'Press fast'], ['Spin it thin', 'Press when the mark is in the green'], ['Cook it golden', 'Press when the mark reaches the green'], ['Clap it fluffy', 'Press fast']];
function rotiTalk() {
  if (P.cook) return; const u = byKind('roti', 8), eatOne = () => { if (!pay(2)) return; treat(45, 'jump', 'Crispy outside, soft inside, dhal on top'); G.roti = Math.max(G.roti || 0, 1); setTimeout(() => u && shout(u, G.roti > 1 ? 'My best student! Eat, eat.' : 'Forty years I spin roti. Nobody young wants to learn.', 1), 1400); save(); };
  const opts = [['One roti canai, RM 2', eatOne]]; if (G.roti) opts.push([G.roti > 1 ? 'Need help today, uncle?' : 'Uncle, can teach me?', startRoti]); opts.push(['Just looking', () => u && shout(u, 'Looking is free. Smelling also free.', 1)]); ask('Roti uncle', G.roti > 1 ? 'Chef! Eat or work?' : 'Roti kosong, roti telur, all fresh. How many?', opts);
}
function startRoti() {
  if (G.mission) return toast('Finish your job first'); if (G.stars) return toast('Uncle does not want trouble with the police'); Object.assign(R_Q, { on: 1, stage: 0, n: 0, t: 7, m: 0, d: 1, pts: 0, wait: 0, hits: 0 }); P.cook = R_Q; P.vx = P.vz = P.vy = 0; me.swing = 0; cam.yaw = -Math.PI / 2; cam.pitch = .16; cam.idle = 0;
  if (!R_Q.mesh) { const b = newBatch(); add(b, GEO.sph, mat(0, 0, 0, 1, 1, 1), '#f3e6c6'); R_Q.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); R_Q.mesh = new THREE.Mesh(toGeo(b), R_Q.mat); R_Q.mesh.castShadow = true; } R_Q.mat.color.set('#ffffff'); scene.add(R_Q.mesh); talk([['Roti uncle', 'Wash hands first! Then push, fold, push, fold.']]);
}
function rotiTap() {
  const q = R_Q; if (q.wait > 0) return; me.swing = .6; me.sling = 0;
  if (q.stage === 0 || q.stage === 3) { q.n++; sfx.noise(.06, q.stage ? 2600 : 500, .35); if (q.n >= (q.stage ? 8 : 14)) rotiNext(q.t > 2 ? 2 : 1); }
  else if (q.stage === 1) { const ok = Math.abs(q.m - .5) < .13; sfx[ok ? 'coin' : 'bad'](); if (ok) q.hits++; else q.miss = .5; q.n++; if (q.n >= 3) rotiNext(q.hits >= 3 ? 3 : q.hits); }
  else { const e = q.m - .74; rotiNext(Math.abs(e) < .08 ? 3 : Math.abs(e) < .17 ? 1 : 0); if (e < -.08) toast('A bit pale. Uncle says nothing'); else if (e > .08) toast('Crispy. Very crispy. Black, actually'); }
}
function rotiNext(p) { const q = R_Q; q.pts += p; if (p > 1) sfx.blip(); q.stage++; q.n = 0; q.m = 0; q.t = q.stage === 3 ? 5 : 12; q.wait = .7; if (q.stage > 3) endRoti(true); else talk([['Roti uncle', ['', 'Now spin! Wrist, not arm. Don’t throw at customer.', 'On the pan. Listen to the sound.', 'Clap it! Like your favourite singer.'][q.stage]]]); }
function endRoti(done) {
  const q = R_Q, s = q.pts; q.on = 0; P.cook = null; scene.remove(q.mesh); $('game').hidden = true; Object.assign(P, { x: ROTI[0] + 2, z: ROTI[1], y: 0, h: -Math.PI / 2, vx: 0, vz: 0, vy: 0 }); G.say.length = 0; if (!done) return toast('You left the dough. Uncle finishes it for you');
  const first = (G.roti || 0) < 2, won = s >= 5, n = Math.min(5, 1 + Math.round(s / 2.5)); if (!won) { sfx.bad(); toast('Uncle eats it himself, slowly. Try again when you are ready'); talk([['Roti uncle', 'My first one also like this. Looked like a map of Perak.']]); return; }
  G.money += first ? 300 : 20 + n * 6; if (first) G.roti = 2; sfx.win(); banner(first ? 'Secret found' : `Roti ${n} of 5`, first ? 'You can make roti canai. +RM 300' : `Uncle pays you RM ${20 + n * 6}`, 5); if (first) { G.party = 5; talk([['Roti uncle', 'Forty years I wait for a student. Come any time, I pay you.']]); } G.boost = { k: 'tips', t: 90 }; save();
}
function cookStep(dt, leave_) {
  const q = R_Q; if (!q.on) return false; if (P.down > 0 || G.mode !== 'play' || leave_) { endRoti(false); return true; }
  const X = ROTI[0] - 1.15, Z = ROTI[1] + .5; P.x = X; P.z = Z; P.y = 0; P.h = Math.PI / 2; q.wait -= dt; me.g.visible = true; me.g.position.set(X, .17, Z); me.g.rotation.set(0, P.h, 0); pose(me, q.stage === 0 ? 'pray' : '', 0, dt);
  if (q.wait <= 0) { q.t -= dt; if (q.stage === 1) { q.m += q.d * dt * (.85 + q.n * .22); if (q.m > 1 || q.m < 0) { q.m = clamp(q.m, 0, 1); q.d *= -1; } } else if (q.stage === 2) { q.m += dt * .24; if (q.m >= 1) rotiTap(); } else q.m = q.n / (q.stage ? 8 : 14); if (q.on && q.t <= 0) rotiNext(0); } if (!q.on) return true;
  /* the dough itself */
  const m = q.mesh, a = G.t * 9; if (q.stage === 0) { const k = 1 + Math.sin(q.n * 1.7) * .14; m.position.set(ROTI[0] + .05, 1.18, Z); m.scale.set(.19 * k, .1, .19 / k); m.rotation.set(0, q.n, 0); } else if (q.stage === 1) { const r = .22 + q.hits * .13; m.position.set(ROTI[0] - .1, 1.42 + Math.abs(Math.sin(G.t * 3.2)) * .3, Z - .1); m.scale.set(r, .02, r); m.rotation.set(Math.sin(a) * .35, a, Math.cos(a) * .35); } else { m.position.set(ROTI[0] + .02, q.stage === 2 ? 1.19 : 1.2 + (q.n % 2) * .08, q.stage === 2 ? ROTI[1] + 1.35 : Z); m.scale.set(.3, q.stage === 2 ? .03 : .05 + q.n * .012, .3); m.rotation.set(0, q.n * .8, 0); if (q.stage === 2) { R_Q.mat.color.setRGB(1 - q.m * .25, 1 - q.m * .5, 1 - q.m * .85); if (Math.random() < dt * 14) puff(m.position.x, 1.3, m.position.z, '#eee8da', .2, 1, 0, .6, 0, 0, 1); } }
  const g = $('game'); g.hidden = false; put('gameT', `${q.stage + 1} of 4  ${ROTISTAGE[q.stage][0]}`); put('gameH', `${ROTISTAGE[q.stage][1]}: ${coarse ? 'tap Enter' : 'E'}`); const z = $('gameZ').style; z.display = q.stage === 1 || q.stage === 2 ? '' : 'none'; z.left = q.stage === 1 ? '37%' : '66%'; z.width = q.stage === 1 ? '26%' : '16%'; $('gameM').style.left = clamp(q.m, 0, 1) * 100 + '%'; return true;
}
FUN.push([ROTI[0] + 2, ROTI[1], 2.4, 'Talk to the roti uncle', rotiTalk, 'roti']);

/* ---------- Queensbay promenade ---------- */
const PROM = { x: -249, z: 975, w: 7, d: 78 };
DECKS.push([PROM.x, PROM.z, PROM.w, PROM.d]); TAKEN.push([-249, 920, 9], [-252, 950, 9], [-252, 1020, 9]);
function promenade() {
  const { x, z, w, d } = PROM; box('ground', x, -.6, z, w * 2, .62, d * 2, '#c4b8a2'); flat('ground', x + 3.4, z, 2.8, d * 2 - 2, .035, '#a8583f'); for (const o of [2, 4.8]) flat('ground', x + o, z, .1, d * 2 - 2, .042, '#efe9dc'); for (let i = -9; i <= 9; i++) flat('ground', x - 2.4, z + i * 8, 9, .12, .03, '#9d917c'); for (let i = -7; i <= 7; i++) for (const o of [-5, 5]) cyl('plain', x + o, -7, z + i * 10.5, .4, 6.4, '#a9a498', 'cyl8');
  for (const [a, b, W, D] of [[w - .3, 0, .08, d * 2], [0, -d + .2, w * 2, .08], [0, d - .2, w * 2, .08]]) { for (const y of [.45, .8, 1.12]) box('gloss', x + a, y, z + b, W, .06, D, '#dfe4e4'); solid(x + a, z + b, Math.max(W, .2), Math.max(D, .2), 1.3); } for (let i = 0; i <= 52; i++) box('gloss', x + w - .3, 0, z - d + i * 3, .08, 1.15, .08, '#dfe4e4');
  for (let i = -3; i <= 3; i++) { const Z = z + i * 21; lamp(x + 6, Z, -1, 0); if (i) bench(x + .2, Z + 7, Math.PI / 2); box('plain', x - 4.6, 0, Z - 7, 2, .55, 2, '#b3a78f'); palm(x - 4.6, Z - 7, .4); for (let k = 0; k < 5; k++) ball('foliage', x - 5.2 + k * .3, .7, Z - 7.5 + (k % 2) * .9, .35, ['#5f7d48', '#b0566a', '#c98a3a'][k % 3]); }
  sign('QUEENSBAY', x - 6.7, 3.2, 985, 7, 1.2, -Math.PI / 2, '#0f7173', '#ffffff'); for (const s of [-3, 3]) cyl('plain', x - 6.6, 0, 985 + s, .09, 2.7, '#8d9294', 'cyl8');
}
const joggers = []; let jogT = 0;
function stockJoggers() {
  for (let i = joggers.length; i--;) if (!peds.includes(joggers[i])) joggers.splice(i, 1); const dx = Math.abs(P.x - PROM.x), dz = Math.max(0, Math.abs(P.z - PROM.z) - PROM.d); if (dx > 105 || dz > 90 || G.hour < 5.4 || G.hour > 22.5) return;
  const busy = G.hour < 10 || G.hour > 16.5, n = Math.round((quality > 2 ? 4 : coarse ? 6 : 11) * (busy ? 1 : .6)); for (let k = 0; k < 3 && joggers.length < n; k++) {
    const walk_ = joggers.length % 4 === 3, up = Math.random() < .5, x = PROM.x + (walk_ ? rand(-2.6, 1) : up ? 2.7 : 4.1), z = clamp(P.z + rand(-75, 75), PROM.z - 72, PROM.z + 72), d = hyp(x - P.x, z - P.z); if (d < 9 || (d < 80 && G.t - (G.jogIn || 0) > 3 && inView(x, z, 80))) continue; G.jogIn = G.jogIn || G.t;
    const p = makePed(x, z, { look: pick(LOOKS.filter(l => walk_ || ['sporty', 'track', 'shorts', 'suet'].includes(l.k))), state: 'cross', kind: walk_ ? 'stroll' : 'jog', ends: [[x, PROM.z - 73], [x, PROM.z + 73]], to: up ? 0 : 1, t: 0, run: walk_ ? 1.45 : rand(2.9, 3.7) }); p.h = up ? Math.PI : 0; joggers.push(p);
  }
}
Object.assign(SAY, {
  jog: ['Morning! ...evening! Whatever!', 'Five kilometres, then nasi lemak.', 'On your right, boss!', 'Coach say no teh tarik. Coach not here.', 'Can see both bridges from here.', 'Last round! I said that last round.'], stroll: ['Ten thousand steps. Now six hundred.', 'The breeze here very shiok.', 'That one is Pulau Jerejak.', 'After this we go mall. Aircon.'],
  roti: ['Roti canai! Roti telur! Hot, hot!', 'Dhal or curry? Both? Good answer.', 'The secret is in the wrist.'], pasar: ['Leng chai, eat what?', 'Seven Streets, all the best food here.', 'My father sold here also. Same recipe.', 'Extra chilli free. Extra egg not free.', 'Finish by noon. Come early next time.'], fish: ['Fresh from the boat this morning!', 'Pick lah, pick lah. Don’t poke the eye.'], toll: ['Entering the island pay. Leaving, free.', 'Card ready, please!', 'Motorcycle free. Yes, still free.'], pilot: ['Window seat? All also window seat.', 'Weather good. See everything.']
});

/* ---------- sightseeing flight from Bayan Lepas ---------- */
const PLANE = { x: -868, z: 1494, y: 0, h: Math.PI / 2, g: null, fee: 50 }, FV = 62;
const LEG = [[-420, 95, 1420], [-150, 135, 1130, 'On your left, Queensbay. That small island on the right is Pulau Jerejak.'], [230, 140, 780, 'Below us, Penang Bridge. Thirteen and a half kilometres in real life.'], [400, 150, 330], [380, 165, -60, 'George Town on your left. The tall one is Komtar, 249 metres.'], [200, 175, -480], [-330, 185, -760, 'Straits Quay, then Tanjung Bungah and the floating mosque.'], [-960, 190, -800, 'Batu Ferringhi. You can almost smell the satay.'], [-1040, 215, -330], [-960, 225, 60, 'Penang Hill on your left. Kek Lok Si is just behind it.'], [-1240, 175, 560, 'Balik Pulau. Durian trees everywhere down there.'], [-1660, 125, 1080], [-1700, 95, 1390, 'Cabin crew, prepare for landing.'], [-1540, 74, 1494]];
const flying = () => P.trip && P.trip.fly;
function planeMesh(scene) { return carrier(scene, (B_, b) => {
  const w = '#f4f5f6', c = '#1e5f8a', c2 = '#f0b429', tube = (z, r, l, k) => add(b, new THREE.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2), mat(0, 3.4, z, r, r, l), k); tube(0, 1.9, 25, w); add(b, GEO.sph, mat(0, 3.4, 12.4, 1.9, 1.9, 4), w); add(b, new THREE.ConeGeometry(1, 1, 18).rotateX(-Math.PI / 2), mat(0, 3.8, -16, 1.9, 1.6, 7.4), w); B_(0, 2.9, 14.6, 2.3, .62, 1, '#22303a');
  for (const s of [-1, 1]) { beam(b, [s * 1.4, 2.8, 1.5], [s * 15.5, 3.9, -5], 4.2, .3, '#d9dde0'); beam(b, [s * 15.4, 3.9, -5], [s * 16, 5.4, -5.8], 1.8, .2, c2); beam(b, [s * .4, 4.6, -16.2], [s * 6, 5, -19], 2.2, .2, '#d9dde0'); add(b, new THREE.CylinderGeometry(1, .8, 1, 14).rotateX(Math.PI / 2), mat(s * 5.4, 1.95, 1.4, 1, 1, 3.4), c); add(b, new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2), mat(s * 5.4, 1.95, 3.14, .82, .82, .06), '#1a1f22'); for (let i = -8; i <= 8; i++) if (i !== 7) B_(s * 1.84, 3.65, i * 1.25, .12, .42, .46, '#22303a'); B_(s * 1.86, 2.95, 0, .06, .3, 24, c); B_(s * 1.86, 2.72, 0, .06, .12, 24, c2); B_(s * 2.2, 0, -1.6, .3, 2, .3, '#8d9294'); add(b, GEO.cyl, mat(s * 2.2, .45, -1.6, .45, .36, .45, 0, 0, Math.PI / 2), '#22262a'); }
  B_(1.87, 2.5, 8.7, .06, 1.7, .9, '#c9ced0'); beam(b, [0, 5, -14.6], [0, 10.6, -19.2], .3, 4.4, c); beam(b, [0, 8.6, -17.6], [0, 10.7, -19.25], .34, 4.2, c2); B_(0, 0, 9.8, .24, 2, .24, '#8d9294'); add(b, GEO.cyl, mat(0, .38, 9.8, .38, .3, .38, 0, 0, Math.PI / 2), '#22262a');
}); }
function airport(scene) {
  PLANE.g = planeMesh(scene); PLANE.solid = solid(PLANE.x, PLANE.z, 32, 4, 6); parkPlane();
  placed(PLANE.x + 8.7, PLANE.z + 3.9, 0, () => { for (let i = 0; i < 7; i++) box('gloss', 0, 0, 3 - i * .55, 1.5, .34 + i * .34, .55, i % 2 ? '#d9dde0' : '#c3c9cb'); for (const s of [-.8, .8]) beam(B('gloss'), [s, 1.2, 3.2], [s, 3.4, -.3], .06, .06, '#f0b429'); solid(0, 1.35, 1.6, 4, 2.6); });
  placed(-845, 1432.4, Math.PI, () => { box('gloss', 5.3, .17, 0, 3.4, 1, .9, '#1e5f8a'); box('gloss', 5.3, 1.17, 0, 3.6, .06, 1.1, '#f0f1ee'); solid(5.3, 0, 3.6, 1.1, 1.4); for (const s of [-1.6, 1.6]) cyl('plain', 5.3 + s, .17, -.3, .05, 2.7, '#8d9294', 'cyl8'); sign('FLY PENANG  RM 50', 5.3, 2.65, -.2, 4.4, .9, 0, '#1e5f8a', '#ffe28a'); });
}
function parkPlane() { Object.assign(PLANE, { x: -868, z: 1494, y: 0, h: Math.PI / 2 }); PLANE.solid.y1 = 6; PLANE.g.position.set(PLANE.x, 0, PLANE.z); PLANE.g.rotation.set(0, PLANE.h, 0, 'YXZ'); }
function boardPlane() {
  if (P.car) return; if (G.mission) return toast('Finish your job first'); if (G.stars) return toast('Security will not let you through with police outside'); if (!pay(PLANE.fee)) return; G.fade = 1; PLANE.solid.y1 = -99; Object.assign(PLANE, { x: -896, y: 0, h: Math.PI / 2 }); P.trip = { fly: 'roll', v: 0, i: 0, hand: 0, bank: 0, tilt: 0, vy: 0 }; P.vx = P.vz = P.vy = 0; me.swing = 0; cam.yaw = Math.PI / 2; cam.pitch = .16; cam.idle = 9; cam.d = 30; talk([['Captain', 'Welcome aboard. One round of Penang, about two minutes.']]);
}
const flyFloor = (x, z) => hyp(x + 40, z + 40) < 95 ? 275 : inTown(x, z, 30) ? 105 : Math.abs(z - 690) < 45 && x > -210 && x < 850 ? 122 : x > -60 && x < 360 && Math.abs(z - z2(x)) < 45 ? 110 : x > 830 && x < 1010 && z > 30 && z < 820 ? 70 : hillH(x, z) > WATER ? Math.max(0, hillH(x, z)) + 58 : 16;
function flyKey() { const T = P.trip; if (T.fly !== 'air') return toast(T.fly === 'roll' ? 'Sit tight, taking off' : 'Sit tight, landing now'); T.hand ^= 1; sfx.blip(); if (T.hand) { banner('You have control', coarse ? 'Stick left and right to turn, up to climb' : 'A and D turn, W climbs, S dives', 4); } else { T.i = LEG.length - 3; talk([['Captain', 'I have control. Taking us home. ...Nice flying, by the way.']]); } }
function flyStep(dt, ix, iy) {
  const T = P.trip, A = PLANE; let turn = 0, climb = 0; if (G.mode !== 'play') ix = iy = 0;
  if (T.fly === 'roll') { T.v = Math.min(FV, T.v + 9.5 * dt); if (A.x > -735) { T.fly = 'air'; T.i = 0; } }
  else if (T.fly === 'air') {
    T.v = Math.min(FV, T.v + 8 * dt); if (T.hand) { turn = -ix * .62; climb = iy * 24; const out = Math.max(-1880 - A.x, A.x - 960, -900 - A.z, A.z - 1850); if (out > 0) turn = clamp(wrap(Math.atan2(-500 - A.x, 400 - A.z) - A.h) * 1.2, -.7, .7); }
    else { const [tx, ty, tz, say] = LEG[T.i], a = wrap(Math.atan2(tx - A.x, tz - A.z) - A.h), d = hyp(tx - A.x, tz - A.z); turn = clamp(a * .9, -.48, .48); climb = clamp((ty - A.y) * .35, -17, 17); if (d < 85 || (d < 170 && Math.abs(a) > 1.4)) { if (say) talk([['Captain', say]]); if (++T.i >= LEG.length) T.fly = 'final'; } }
    let low = -1e9; if (A.x > -640 || A.z < 1440 || A.z > 1545 || T.i > 1 || T.hand) for (let s = 0; s <= 300; s += 30) low = Math.max(low, flyFloor(A.x + Math.sin(A.h) * s, A.z + Math.cos(A.h) * s) - s * .62); if (A.y < low) climb = Math.max(climb, Math.min(42, (low - A.y) * 2 + 6)); if (A.y > 330) climb = Math.min(climb, -4);
  } else { const X = Math.min(A.x + 140, -600), a = wrap(Math.atan2(X - A.x, 1494 - A.z) - A.h); turn = A.y > .1 ? clamp(a * 1.5, -.5, .5) : 0; const want = Math.max(0, (-893 - A.x) * .112); climb = clamp((want - A.y) * 1.6, -13, 13); if (A.x > -1250) T.v = Math.max(A.y > .3 ? 40 : 0, T.v - (A.y > .3 ? 4 : 5.2) * dt); if (A.y < .3 && !T.down) { T.down = 1; G.shake = .5; sfx.noise(.6, 1400, .5); talk([['Captain', 'Selamat datang to Penang. Again.']]); } if (T.down) { A.z = lerp(A.z, 1494, dt * 2); A.h += wrap(Math.PI / 2 - A.h) * Math.min(1, dt * 2); } if (T.down && T.v < 2) { landPlane(); return true; } }
  T.vy += (climb - T.vy) * Math.min(1, dt * 1.6); T.turn = lerp(T.turn || 0, turn, Math.min(1, dt * 2)); A.h = wrap(A.h + T.turn * dt); A.x += Math.sin(A.h) * T.v * dt; A.z += Math.cos(A.h) * T.v * dt; A.y = Math.max(0, A.y + T.vy * dt); if (T.fly === 'final' && T.down) A.y = 0;
  T.bank = lerp(T.bank, -T.turn * 1.1, Math.min(1, dt * 3)); T.tilt = lerp(T.tilt, -Math.atan2(T.vy, Math.max(20, T.v)) * .8, Math.min(1, dt * 2)); A.g.position.set(A.x, A.y, A.z); A.g.rotation.set(T.tilt, A.h, T.bank, 'YXZ'); P.x = A.x; P.y = A.y; P.z = A.z; P.h = A.h; P.vx = P.vz = 0; P.air = false; me.g.visible = false;
  if (cam.idle > 1.6) { cam.yaw += wrap(A.h - cam.yaw) * Math.min(1, dt * 1.5); cam.pitch = lerp(cam.pitch, .2, Math.min(1, dt)); } if ((T.hum = (T.hum || 0) - dt) < 0) { T.hum = .22; sfx.noise(.45, 190 + T.v * 5, .16); } return true;
}
function landPlane() { P.trip = null; G.fade = 1; parkPlane(); Object.assign(P, { x: -859.3, z: 1502.4, y: 0, h: 0, vx: 0, vz: 0, vy: 0, air: false }); cam.yaw = 0; cam.d = 4; me.g.visible = true; banner('Landed', 'You have seen the whole island', 4); sfx.win(); if (!G.flown) { G.flown = 1; save(); } }
{ const ts = tripStep; tripStep = (dt, ix, iy) => flying() ? flyStep(dt, ix, iy) : ts(dt, ix, iy); }
FUN.push([-859.3, 1502.2, 3, 'Fly around Penang, RM 50', boardPlane], [-850.3, 1430.4, 3, 'Fly around Penang, RM 50', boardPlane]); PADS.push([-763, 1461, 20, 18]);

/* ---------- Penang Bridge toll ---------- */
const TOLL = { x: 872, z: 690, fare: 5.74, arms: [], paid: null, t: 0 }, ARMLANE = [[.5, 5.6], [6.8, 11]];
const tollSlow = c => !c.T.bike && c.z > 690 && c.z < 702 && c.x > TOLL.x - 6 && c.x < TOLL.x + 24 && Math.sin(c.h) < 0 && !racing();
function tollPlaza(scene) {
  const { x, z } = TOLL, conc = '#c9c5ba'; flat('ground', x + 1, z, 54, 38, .007, '#4d4e4f'); for (const s of [-1, 1]) for (const o of [6.2, 11.6, 16.9]) flat('ground', x + 21, z + s * o, 9, .16, .03, '#e8e6dc');
  for (const s of [-1, 1]) {
    for (const [o, w] of [[0, .9], [6.2, 1.2], [11.6, 1.2], [16.9, 1.1]]) { if (!o && s < 0) continue; const Z = z + s * o; box('plain', x, 0, Z, 16, .26, w, conc); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) box('gloss', x + e * (8.02 - i * .01), .06 + i * .26, Z, .5 - i * .02, .26, w * .96, i % 2 ? '#1c1e20' : '#f0c000'); solid(x, Z, 16.4, w, 5); for (const e of [-5, 5]) cyl('plain', x + e, .2, Z, .2, 5.4, '#e6e4dc');
      if (o > 6 && o < 16) { box('gloss', x + .4, .26, Z, 2.6, 1.1, 1.05, s > 0 ? '#1e4f8a' : '#7d8a8c'); box('glass', x + .4, 1.36, Z, 2.5, 1.05, 1, '#cfe4ea'); box('gloss', x + .4, 2.4, Z, 2.9, .16, 1.25, '#f0f1ee'); } }
    const lanes = s > 0 ? [[3, 'KERETA  RM 5.74', '#1e4f8a'], [9, 'KERETA  RM 5.74', '#1e4f8a'], [14.3, 'MOTOSIKAL PERCUMA', '#14623a']] : [[3, 'KELUAR PERCUMA', '#14623a'], [9, 'KELUAR PERCUMA', '#14623a'], [14.3, 'MOTOSIKAL', '#14623a']]; for (const [o, t, c] of lanes) { sign(t, x + s * 6.2, 4.9, z + s * o, 4.6, .8, s * Math.PI / 2, c, '#ffffff'); ball('lantern', x + s * 6.3, 4.2, z + s * (o + 1.9), .17, '#3fe07a'); }
  }
  box('plain', x, 5.6, z, 14, .7, 37, '#eef0ee'); box('gloss', x, 5.75, z, 14.2, .35, 37.2, '#1e4f8a'); box('plain', x, 6.3, z, 9, .5, 30, '#dfe2e0'); for (let i = -4; i <= 4; i++) box('glow', x, 5.52, z + i * 4, 6, .07, .3, '#f4fbff'); for (const s of [-1, 1]) sign('PLAZA TOL JAMBATAN PULAU PINANG', x + s * 4.7, 7.7, z, 26, 1.9, s * Math.PI / 2, '#14623a', '#ffffff');
  ARMLANE.forEach(([a, b], i) => { const g = new THREE.Group(), n = Math.round((b - a) / .6); for (let k = 0; k < n; k++) { const m = new THREE.Mesh(GEO.box, k % 2 ? TOLLRED : TOLLWHITE); m.scale.set(.09, .12, .6); m.position.z = -.3 - k * .6; g.add(m); } g.position.set(x - 1.6, 1.05, z + b + .1); scene.add(g); box('gloss', x - 1.6, .2, z + b + .3, .4, .95, .4, '#f0c000'); TOLL.arms.push({ g, a, b, k: 0, gone: 0 }); });
}
const TOLLRED = new THREE.MeshLambertMaterial({ color: '#d8322f' }), TOLLWHITE = new THREE.MeshLambertMaterial({ color: '#f4f4f0' });
function tollStep(dt) {
  const near_ = Math.abs(P.x - TOLL.x) < 300 && Math.abs(P.z - 690) < 300; for (const a of TOLL.arms) a.g.visible = near_ && a.gone <= 0; if (!near_) return; const c = P.car, all = racing();
  for (const a of TOLL.arms) {
    a.gone -= dt; let open = all; for (const o of cars) if (o !== c && o.x > TOLL.x - 9 && o.x < TOLL.x + 6 && o.z > 690 + a.a && o.z < 690 + a.b) open = true;
    if (c && c.x > TOLL.x - 8 && c.x < TOLL.x + 13 && c.z > 690 + a.a - .3 && c.z < 690 + a.b + .3) {
      const v = -c.vx; if (TOLL.paid === c || c.T.bike) open = true; else if (c.x < TOLL.x + 9 && c.x > TOLL.x - 1 && speed(c) < 8 && !all) { TOLL.paid = c; open = true; const u = byKind('toll', 12); if (G.money >= TOLL.fare) { G.money -= TOLL.fare; cents(); sfx.tone(1400, .12, 'square', .12); toast('Toll paid: RM 5.74. Welcome to Penang'); } else { toast('Not enough for the toll. They let you go, this time'); if (u) shout(u, 'No money? Aiyo. Go, go, people waiting!', 1); } save(); }
      else if (!open && a.k < .5 && a.gone <= 0 && v > 2 && c.x - c.T.L / 2 < TOLL.x - 1.4 && c.x > TOLL.x - 5) { a.gone = 12; TOLL.paid = c; sparks(TOLL.x - 1.6, c.y + 1, c.z, 14); sfx.noise(.3, 1500, .8); G.shake = .5; c.hp -= 8; crime(1); toast('You broke the toll barrier'); }
    }
    a.k = lerp(a.k, open ? 1 : 0, Math.min(1, dt * (open ? 6 : 2.5))); a.g.rotation.x = a.k * 1.45;
  }
  if (TOLL.paid && (TOLL.paid !== c || c.x < TOLL.x - 30 || c.x > TOLL.x + 40)) TOLL.paid = null;
}

/* ---------- the job board ---------- */
const NPC = { p: null, s: null }, side = (c, r, u = -5) => { const [x, z] = bc(c, r); return [x + u, z + 31.3]; };
const homes = () => { const o = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) for (const u of [-5, 6]) { const [x, z] = side(c, r, u); if (!inSolid(x, 1, z) && z < 236) o.push([x, z]); } return o; };
const person = (name, x, z, look, t, go, o = {}) => ({ talk: 1, spot: [x, z], name, look, t, go_: go, foot: 1, r: 3, ...o });
function jobPeople() {                                         // keeps the person you must talk to standing at their spot
  const s = stepNow(); if (NPC.p && (!s || NPC.s !== s || !peds.includes(NPC.p))) { if (peds.includes(NPC.p)) NPC.p.fix = 0, NPC.p.kind = null, NPC.p.state = 'walk', NPC.p.keep_ = 0; NPC.p = null; }
  if (!s || !s.talk || s.stall || NPC.p) return; if (hyp(P.x - s.spot[0], P.z - s.spot[1]) < 110) { const h = rand(0, 6); NPC.s = s; NPC.p = makePed(s.spot[0], s.spot[1], { look: s.look, state: 'stand', fix: 1, kind: 'job', h, h0: h, phone: s.phone }); }
}
{ const nf = nearFun; nearFun = () => { const s = stepNow(); if (s && s.talk && !P.car && !P.trip && !ASK.on && !P.sit && !P.pray && !P.cook && P.y < 3) { const at = s.stall || !NPC.p ? s.spot : [NPC.p.x, NPC.p.z]; if (hyp(P.x - at[0], P.z - at[1]) < 2.9) return { t: s.verb || `Talk to ${s.name}`, go: () => s.go_(NPC.p) }; } return P.cook || flying() ? null : nf(); }; }
SAY.job = ['Hello? Over here!', 'You are the one, right?'];
function startJob(title, steps, o) { G.mission = { job: 1, title, pay: 0, steps, ...o }; G.step = -1; G.left = true; banner(title, 'Job started', 2.4); sfx.blip(); nextStep(); }
const paid = n => { const m = G.mission; if (!m) return; m.pay = Math.max(0, Math.round(m.pay + n)); nextStep(); };

/* job 1: food delivery. Collect from the hawker, keep the bag upright, hand it over in person */
const CUSTOMER = [
  ['Eh, I ordered less spicy.', ['Say it is less spicy', 1, 'Hmm. Okay lah. *cough* Okay.'], ['Offer to swap it', 2, 'No need, no need. You are too kind!'], ['Say spicy is good for you', 0, 'My stomach will call you later.']],
  ['Can you say happy birthday to my mother?', ['Sing loudly', 2, 'She is crying! Good crying!'], ['Say it politely', 1, 'She says you are very handsome. She says that to everybody.'], ['You have another order', 0, 'She heard that, you know.']],
  ['Wah, so fast! You fly here ah?', ['Yes, with wings', 1, 'Haha! Take the change.'], ['Traffic was kind today', 2, 'Humble some more. Here, extra for you.'], ['You are the slow one', 0, 'Excuse me?!']],
  ['I am on a diet. Can you eat half?', ['Take one bite', 1, 'That was a big bite.'], ['Say calories don’t count today', 2, 'My favourite rider!'], ['Agree they need the diet', 0, 'One star. ONE.']],
  ['My son says you are a robot. Are you?', ['Beep boop', 2, 'He is so happy! Take, take!'], ['No, I am from Jelutong', 1, 'Ah, almost the same.'], ['Stare silently', 0, 'Okay. We are closing the door now.']],
  ['Oh no. I ordered to the wrong address. I live in Ipoh.', ['Then you must eat it here', 2, 'You are right. It smells amazing.'], ['Offer to post it', 1, 'Curry mee by post? Brave.'], ['Laugh', 0, 'It is not funny. ...It is a bit funny.']]
];
function rider() {
  const near_ = DISH.map((d, i) => i).filter(i => i !== 11 && ISLE.town(DISH[i][1], DISH[i][2])), i = pick(near_), d = DISH[i], H = homes().filter(h => { const q = hyp(h[0] - d[1], h[1] - d[2]); return q > 110 && q < 330; }), home = pick(H), L = hyp(home[0] - d[1], home[1] - d[2]), look = pick(LOOKS.filter(l => l.k !== 'hawker')), T = Math.round(48 + L / 4.2), who = pick(['Mei Ling', 'Farid', 'Kavitha', 'Uncle Tan', 'Aina', 'Jason', 'Puan Rohani', 'Ravi']); G.bag = 100;
  startJob('LajuFood rider', [
    { talk: 1, stall: 1, spot: [d[1], d[2]], verb: `Collect ${d[0].toLowerCase()}`, foot: 1, r: 3, t: `Collect ${d[0].toLowerCase()} at ${d[5] === 'Hawker centre' ? 'the hawker centre' : d[5].replace(/^The/, 'the')}`, go_: () => { me.wave = .8; talk([['Hawker', pick(['LajuFood? Here. Don’t shake, the soup is alive.', 'Two packets, one chilli. Go, go, still hot!', 'You again! Tell them I gave extra.'])]]); G.bag = 100; nextStep(); }, on() { G.bag = 100; } },
    person(who, home[0], home[1], look, `Deliver to ${who}, ${AREA(home[0], home[1])}`, () => {
      const [q, ...o] = pick(CUSTOMER), late = G.timer < T * .25; ask(who, q, o.map(([t, tip, back]) => [t, () => { const stars = clamp(5 - (G.bag < 80) - (G.bag < 45) - (late ? 1 : 0) - (tip === 0 ? 1 : 0), 1, 5); if (NPC.p) shout(NPC.p, back, 1); G.rides = (G.rides || 0) + 1; G.stars_ = (G.stars_ || 0) + stars; G.mission.doneT = '★'.repeat(stars) + '☆'.repeat(5 - stars); paid(25 + L * .2 + (stars - 3) * 10 + tip * 8); }]));
    }, { time: T, phone: 1, hint: () => `Food in the bag: ${Math.max(0, Math.round(G.bag))}%${P.car && hyp(P.x - home[0], P.z - home[1]) < 30 ? '. Get off to hand it over' : ''}` })
  ], { food: 1, after: () => setTimeout(() => { if (!G.mission && !P.car && !ASK.on && !G.stars && G.mode === 'play') ask('LajuFood app', `Average ${(G.stars_ / G.rides).toFixed(1)} stars after ${G.rides} order${G.rides > 1 ? 's' : ''}. Another one?`, [['Next order', rider], ['Go offline', () => { }]]); }, 3200) });
}
{ const fc = funCrash; funCrash = (o, v) => { fc(o, v); if (G.mission && G.mission.food && G.step > 0 && v > 2) { const was = G.bag; G.bag = Math.max(0, G.bag - v * 2.6); if (was >= 45 && G.bag < 45) toast('Something is leaking from the bag'); } }; }

/* job 2: show a tourist what to eat */
const CLUE = { 'Char koay teow': 'flat noodles with wok smoke and prawns', 'Asam laksa': 'sour fish soup with thick noodles', 'Cendol': 'green jelly worms on ice', 'Hokkien mee': 'prawn soup noodles, bright red', 'Pasembur': 'fritters under sweet potato sauce', 'Satay': 'meat on sticks', 'Nasi kandar': 'rice flooded with many curries', 'Roti canai': 'bread that has been thrown around', 'Teh tarik': 'tea poured from a great height', 'Nasi lemak': 'coconut rice in a leaf', 'Apam balik': 'a folded peanut pancake', 'Koay teow th’ng': 'clear soup with duck', 'Wantan mee': 'noodles with dumplings', 'Curry mee': 'curry noodles, white or red', 'Char koay kak': 'fried rice cake cubes', 'Lor bak': 'five-spice meat rolls', 'Ban chien koay': 'a thin crispy peanut pancake', 'Chee cheong fun': 'slippery rice rolls with prawn paste', 'Popiah': 'a soft fresh spring roll', 'Muah chee': 'sticky dough in peanut dust', 'Nyonya kueh': 'colourful layered cakes' };
function guide() {
  const all = DISH.map((d, i) => i).filter(i => CLUE[DISH[i][0]]), fresh = all.filter(i => !G.ate.includes(i)), pool = (fresh.length >= 3 ? fresh : all).slice(), L = []; while (L.length < 3) L.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); const [hx, hz] = side(2, 3, -14);
  startJob('Makan guide', [person('Sam the tourist', hx, hz, lookOf('sporty', 1), 'Meet Sam outside the hawker centre', () => { talk([['Sam', 'I have one day and three stomachs. Taste it first, then tell me if it is worth it.']]); nextStep(); }),
    ...L.map((i, n) => ({ eat: i, spot: [DISH[i][1], DISH[i][2]], foot: 1, r: 3, t: `Taste ${n + 1} of 3: ${CLUE[DISH[i][0]]}`, hint: () => DISH[i][5], end: [['Sam', pick(['Adding that to the list!', 'You are making me hungry by phone.', 'Is it spicy? Your face says it is spicy.'])]] })),
    person('Sam the tourist', hx, hz, lookOf('sporty', 1), 'Tell Sam which one was best', () => ask('Sam', 'So, which one do I eat first?', L.map(i => [DISH[i][0], () => { talk([['Sam', `${DISH[i][0]} it is. If I like it, I am moving here.`]]); paid(140 + L.reduce((s, k) => s + DISH[k][3], 0)); }])))], { doneT: 'Sam is hungry' });
}
{ const et = eat; eat = i => { const n = G.money; et(i); const s = stepNow(); if (G.money !== n && s && s.eat === i) nextStep(); }; }

/* job 3: who took the parking chair? */
function mystery() {
  const S = [['the barber', 'smelled of hair tonic'], ['the durian uncle', 'smelled of durian'], ['the parking uncle', 'wore a yellow shirt']], bad = Math.floor(Math.random() * 3), clean = [0, 1, 2].filter(i => i !== bad), W = [side(1, 3, -5), side(4, 5, 6), side(5, 3, -5), side(3, 4, 6)], alibi = ['The barber? Cannot be. All morning he was cutting my hair. Same style as everybody.', 'The durian uncle? He was with me, arguing about the price of Musang King.', 'The parking uncle? He was shouting “left, left” at me for an hour.'];
  const wit = (n, k, x, look, line) => person(n, W[k][0], W[k][1], look, x, p => { talk([[n, line]]); if (p) p.wave = 1; nextStep(); }), end = (n, l) => person(n, W[3][0], W[3][1], lookOf('tudung', 1), 'Tell Puan Siti who took the chair', p => ask('Puan Siti', 'So? Who took my chair?', S.map(([w], i) => [w[0].toUpperCase() + w.slice(1), () => { if (i === bad) { talk([['Puan Siti', `I knew it! He ${S[i][1]}. Take this, and a bag of keropok.`]]); paid(180); } else { G.mission.doneT = 'Wrong person'; if (p) { p.auntie = true; angry(p, 1); shout(p, 'Cannot be! That one is my cousin!', 1); } paid(20); } }])));
  startJob('The missing chair', [person('Puan Siti', W[3][0], W[3][1], lookOf('tudung', 1), 'Meet Puan Siti', () => { talk([['Puan Siti', 'Somebody took the chair I put to keep my parking space! The barber, the durian uncle or the parking uncle. Ask around.']]); nextStep(); }),
    wit('Uncle Lim', 0, 'Ask Uncle Lim what he saw', lookOf('uncle', 0), alibi[clean[0]]), wit('Mak Cik Zah', 1, 'Ask Mak Cik Zah', lookOf('tudung', 2), alibi[clean[1]]), wit('Ah Boy', 2, 'Ask Ah Boy', lookOf('hoodie', 1), 'I saw nothing. I was on my phone. But the chair looked happy.'), end('Puan Siti')], { doneT: 'Case closed' });
}

/* job 4: airport run with a passenger who has opinions */
function airportRun() {
  const [x, z] = side(1, 0, 6), who = pick(['Datin Rose', 'Mr Wong', 'Priya']); startJob('Airport run', [person(who, x, z, who === 'Mr Wong' ? lookOf('uncle', 2) : lookOf('blazer', 1), `Pick up ${who} at Gurney Drive`, () => { talk([[who, 'My flight is boarding! Get a car with four wheels, and take the highway.']]); nextStep(); }),
    { go: [-845, 1396], car: 1, r: 9, time: 230, t: `Drive ${who} to the airport`, on() { G.bag = 100; }, hint: () => P.car ? P.car.T.bike ? `${who} wants four wheels, but okay` : `${who} is ${G.bag > 70 ? 'relaxed' : G.bag > 35 ? 'holding the handle' : 'praying loudly'}` : 'Find something to drive', end: [[who, 'Made it! Next time, slower on the corners.']] }], { food: 1, pay: 260, doneT: 'Flight caught' });
}
const LINES = { 'Food delivery': rider, 'Show a tourist what to eat': guide, 'Find a missing chair': mystery, 'Rush to the airport': airportRun };
function jobBoard() {
  G.left = true; if (P.car) return toast('Get out to read the job board'); const o = Object.keys(LINES).slice(1).sort(() => Math.random() - .5).slice(0, 2); ask('Job board', 'Work available today', ['Food delivery', ...o].map(k => [k, LINES[k]]));
}

/* ---------- join the rest of the game ---------- */
Object.assign(TOWNAREA, { 7: 'Cecil Street Market', 8: 'Jalan Transfer', 9: 'Armenian Street' });
PLACE.cecil = ['Cecil Street market', 200, 206, 1]; PLACE.roti = ['Roti canai', -104, -120, 1]; PLACE.prom = ['Promenade', -210, 1040]; PLACE.toll = ['Toll plaza', 872, 735];
for (const [n, s, x, z, r] of [['CECIL STREET MARKET', '七条路巴刹. Come hungry', 200, 204, 36], ['QUEENSBAY PROMENADE', 'Sea breeze, joggers and two bridges', -249, 975, 24], ['PENANG BRIDGE TOLL', 'RM 5.74 to enter the island, free to leave', 872, 690, 24], ['JALAN TRANSFER', 'Roti canai by the Dato Koyah shrine', -88, -112, 17], ['ARMENIAN STREET', 'Clan temples, old shophouses and street art', 120, 40, 20]]) ARRIVE.unshift({ n, s, x, z, r, seen: 0 });
{ const ex = penangExtras; penangExtras = s => { ex(s); seeded(7373, () => { rotiStall(); promenade(); airport(s); tollPlaza(s); }); };
  const st = penangStep; penangStep = dt => { st(dt); tollStep(dt); if ((jogT -= dt) < 0) { jogT = .4; stockJoggers(); jobPeople(); } if (!P.cook && R_Q.on) endRoti(false); };
  const pl = planLocals; planLocals = () => { pl(); const st_ = (x, z, h, kind, look, o = {}) => LOCALS.push({ x, z, h, st: 'stand', kind, look, o }), U = i => lookOf('uncle', i % 4), F = i => lookOf('tudung', i % 5);
    PASAR.forEach((d, i) => { const [x, z, f] = pasarAt(i); st_(x + .6, z - f * 1.25, f > 0 ? 0 : Math.PI, 'pasar', i % 3 === 1 ? COOKLOOK : i % 3 ? U(i) : lookOf('suet', i % 3)); }); pasarTables().forEach(([a, b], i) => { if (i % 2) return; for (const k of i % 4 ? [0] : [1, 3]) { const q = k * 1.571 + .4; LOCALS.push({ x: a + Math.sin(q), z: b + Math.cos(q), h: q + Math.PI, st: 'seat', kind: 'eat' }); } });
    for (const i of [0, 2, 4]) st_(CECIL[0] - 22.5 + i * 9, CECIL[1] - 24.6, Math.PI, 'fish', i % 4 ? U(i) : F(i)); st_(ROTI[0] - 1.25, ROTI[1] - .9, Math.PI / 2, 'roti', U(2)); st_(ROTI[0] - 1.2, ROTI[1] - 4.6, Math.PI / 2, 'eat', U(1)); st_(ROTI[0] - 1.2, ROTI[1] - 8.6, Math.PI / 2, 'eat', F(3)); rotiTables().forEach((Z, i) => { for (const s of i % 3 === 2 ? [-.7] : [-.7, .5]) LOCALS.push({ x: ROTI[0] - 1.45, z: Z + s, h: Math.PI / 2, st: 'seat', kind: 'eat' }); }); st_(TOLL.x + 2.6, 690 + 6.2, 0, 'toll', lookOf('blazer', 0)); st_(-850.3, 1433.8, Math.PI, 'pilot', lookOf('blazer', 1)); st_(-862.4, 1501.4, 0, 'pilot', lookOf('blazer', 2)); }; }
