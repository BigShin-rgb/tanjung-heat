'use strict';
const tiles = (x, z, w, d, y, c) => quad('tile', [x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [0, 0, Math.round(w / 1.2), Math.round(d / 1.2)], c);
/* Penang humour: the kopitiam, the morning market, the barber, the durian uncle, the kampung goat,
   aunties with flying slippers, scolding drivers (strong words are drowned by a horn) and everyday habits. */
const KOPI = [-120, 120], PAGI = [120, 200], KAMP = [-1160, 690], PARKBAY = [KOPI[0] + 16, KOPI[1] + 25];

/* ---------- what people say ---------- */
const RUDE = {
  crash: ['Alamak! My car!', 'Kepala hotak kau!', 'Lesen kopi ke?!', 'Walao eh! Got eyes or not?', 'Oi, you *HOOONK*!', 'Your *HOOONK* brake is for decoration ah?', 'Mangkuk! New paint, you know!', 'Lu siao ah?!', '*HOOONK*! And your car also *HOOONK*!'],
  block: ['Oi! Move lah!', 'Gila ke stop here?', 'Your grandfather’s road ah?', 'Green already! Sleeping ah?', 'What the *HOOONK* are you doing?'],
  near: ['Siao ah?!', 'Oi! Buta ke?', 'Aiyo! Nearly die!', 'Slow down, you *HOOONK*!', 'Want to go hospital, go yourself!'],
  horn: ['Horn what horn!', 'Horn some more lah!', 'Ya, ya, I am not deaf!', 'You *HOOONK*, I also can *HOOONK*!'],
  park: ['Five minutes only? Everybody says five minutes!', 'Wah, park like this. Your father’s road?', 'Walao, double park some more!']
};
Object.assign(SAY, {
  kopi: ['Petrol up again. This country ah...', 'Last time, five sen can eat until full.', 'If I am minister, one week settle everything.', 'Same seat, thirty years.', 'Doctor say no kopi. I change doctor.', 'My time, no aircon. Also can live.', 'You young people, always phone, phone, phone.'],
  auntie: ['Eat already or not? So thin!', 'Wah, you put on weight ah?', 'My neighbour’s son, doctor you know.', 'Yesterday two ringgit, today three?!', 'Fresh or not? Don’t bluff me.', 'Girl, wear jacket. Later rain.'],
  durian: ['This one confirm good.', 'I knock already. Hear? Creamy.', 'Not nice, no need pay. But all nice.', 'Musang King, promise. Almost.'],
  barber: ['Short, medium, long, all same price. All same hair.', 'Sit, sit. Next one is you. Since morning.'],
  phone: ['On the way, on the way! ...let me bath first.', 'Two minutes! ...where is my other shoe?', 'Jam lah, jam! ...pass me the remote.', 'Reaching already! ...reaching the lift.'],
  gawk: ['Plate number what? Plate number!', 'Buy 4D! Confirm strike!', 'Aiyo, so kesian. ...what number is it?', 'Slow down, slow down, let me see!'],
  dp: ['Five minutes only, five minutes!', 'I just buy one thing.', 'Hazard light on already mah.'],
  chope: ['Tissue there already. Taken.', 'Eh, that table got people.']
});
const isAuntie = p => p.auntie ?? (p.auntie = !!(CAST[p.look.k] && CAST[p.look.k].f && (p.look.k === 'tudung' || p.look.k === 'blazer')));
let shoutT = -9;
function shout(e, kind, force) {
  if (!e || G.mode !== 'play' || (!force && G.t - shoutT < 2.2) || hyp(e.x - P.x, e.z - P.z) > 32) return false; shoutT = G.t;
  const s = RUDE[kind] ? pick(RUDE[kind].filter(q => q !== bub.last)) : kind; Object.assign(bub, { p: e, t: 2 + s.length * .05, cd: 5, last: s }); $('bub').textContent = s;
  const n = s.split('*HOOONK*').length - 1, now = sfx.on ? sfx.ctx.currentTime : 0, v = .16 * sfx.at(e.x, e.z); sfx.tone(rand(230, 330), .16, 'sawtooth', v * .5, 180);
  for (let i = 0; i < n; i++) for (const f of [392, 494]) sfx.tone(f, .7, 'square', v, f, now + .35 + i * .95); return true;
}
const nearestPed = (r, x = P.x, z = P.z) => { let b = null, bd = r; for (const p of peds) { const d = hyp(p.x - x, p.z - z); if (d < bd && !p.cop && p.state !== 'down') { bd = d; b = p; } } return b; };

/* ---------- small moving models ---------- */
const FG = {}, funGeo = (k, f) => FG[k] || (FG[k] = (() => { const b = newBatch(); f((x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => add(b, GEO.box, mat(x, y, z, w, h, d, rx, ry, rz), c), (x, y, z, a, h, d, c) => add(b, GEO.sph, mat(x, y, z, a, h, d), c), b); return toGeo(b); })());
const funMesh = (k, f) => { const m = new THREE.Mesh(funGeo(k, f), carMat); m.castShadow = true; return m; };
const slipperMesh = () => funMesh('slipper', (B_, S) => { S(0, 0, 0, .065, .018, .15, '#2b6cb0'); S(0, .012, 0, .055, .014, .135, '#f0efe6'); B_(-.028, .035, .045, .014, .014, .11, '#2b6cb0', .3, .5); B_(.028, .035, .045, .014, .014, .11, '#2b6cb0', .3, -.5); });
const trolleyMesh = () => funMesh('trolley', (B_, S) => { B_(0, .42, .5, .36, .55, .28, '#b3402f'); B_(0, .52, .645, .36, .06, .01, '#f0d27a'); B_(0, .36, .645, .36, .06, .01, '#f0d27a'); for (const s of [-1, 1]) { S(s * .19, .09, .42, .025, .09, .09, '#222'); B_(s * .13, .78, .37, .025, .5, .025, '#9aa0a2', -.35); } B_(0, 1, .28, .3, .03, .03, '#333'); for (let i = 0; i < 6; i++) B_(-.12 + i * .05, .84, .5 + (i % 2) * .06, .03, .36, .02, i % 3 ? '#4f8a3a' : '#7fae4a', .15, i, (i - 3) * .09); });
const chickenMesh = k => funMesh('chick' + k, (B_, S, b) => { const c = ['#a8552a', '#efe9dc', '#3a2c26'][k]; S(0, .27, 0, .11, .11, .16, c); S(0, .38, .12, .055, .1, .06, c); S(0, .47, .15, .05, .05, .055, c); add(b, GEO.cone4, mat(0, .465, .22, .025, .06, .025, Math.PI / 2), '#e0a02e'); for (let i = 0; i < 3; i++) S(0, .53 - i * .012, .17 - i * .035, .012, .03, .02, '#d22f26'); S(0, .42, .19, .012, .025, .012, '#d22f26'); for (const s of [-1, 1]) { S(s * .1, .28, -.01, .03, .075, .12, k === 1 ? '#d9d1c0' : '#7a3a1c'); S(s * .042, .485, .175, .009, .009, .009, '#111'); B_(s * .045, .1, 0, .015, .2, .015, '#e0a02e'); B_(s * .045, .008, .03, .06, .015, .08, '#e0a02e'); } for (let i = 0; i < 4; i++) B_((i - 1.5) * .03, .4, -.17, .02, .22, .07, k ? '#22303a' : '#1f3b34', -.6); });
const goatBody = () => funMesh('goat', (B_, S) => { const c = '#e9e2d2', d = '#6b4a32'; S(0, .62, -.05, .2, .22, .42, c); S(0, .66, .2, .16, .2, .2, d); S(0, .6, -.3, .19, .21, .2, c); S(0, .8, .34, .1, .18, .11, d); for (const s of [-1, 1]) for (const e of [-.3, .2]) { S(s * .1, .4, e, .055, .16, .065, c); B_(s * .1, .2, e, .05, .32, .05, c); B_(s * .1, .035, e, .06, .07, .07, '#2a221c'); } B_(0, .82, -.47, .05, .13, .04, c, -.5); });
const goatHead = () => funMesh('goath', (B_, S, b) => { const d = '#6b4a32', c = '#efe8d8'; S(0, .02, .04, .085, .1, .12, d); S(0, -.03, .15, .055, .06, .1, c); S(0, -.045, .235, .035, .03, .025, '#3a2c28'); add(b, GEO.cone4, mat(0, -.15, .15, .03, .16, .03, Math.PI), c); for (const s of [-1, 1]) { S(s * .12, .02, 0, .07, .03, .04, d); beam(b, [s * .04, .1, 0], [s * .06, .2, -.05], .03, .03, '#8c8270'); beam(b, [s * .06, .2, -.05], [s * .08, .25, -.14], .022, .022, '#8c8270'); S(s * .072, .035, .085, .02, .02, .024, '#d9a83a'); B_(s * .09, .035, .088, .006, .008, .024, '#111'); B_(s * .07, .062, .09, .05, .012, .06, '#3a281c', 0, 0, s * .15); } });

/* ---------- three new blocks ---------- */
function durianHeap(x, y, z, n, w) { for (let i = 0; i < n; i++) { const X = x + rr(-w, w), Z = z + rr(-.32, .32), Y = y + .15 + (i % 3) * .1, c = pick2(['#7c8a34', '#8f9440', '#6a7a2c']); ball('plain', X, Y, Z, .19, c, 1.15); for (let k = 0; k < 30; k++) { const a = k * 2.4, e = -.5 + k / 29 * 1.95, q = Math.cos(e); add(B('plain'), GEO.cone4, mat(X + Math.sin(a) * q * .19, Y + Math.sin(e) * .21, Z + Math.cos(a) * q * .19, .045, .085, .045, Math.cos(a) * (1.57 - e), 0, -Math.sin(a) * (1.57 - e)), '#a5a552'); } } }
function kopiTable(a, b, o = {}) { cyl('gloss', a, .77, b, .52, .05, '#ece8df'); cyl('plain', a, .17, b, .045, .6, '#2a211b', 'cyl8'); cyl('plain', a, .17, b, .3, .05, '#2a211b', 'cyl8'); for (let k = 0; k < 4; k++) { const q = k * 1.571 + .4, s = Math.sin(q), c = Math.cos(q); cyl('gloss', a + s * .95, .56, b + c * .95, .21, .05, '#5b3420', 'cyl8'); for (const e of [-.13, .13]) { beam(B('gloss'), [a + s * .82 + c * e, .17, b + c * .82 - s * e], [a + s * .86 + c * e, .57, b + c * .86 - s * e], .035, .035, '#4a2a19'); beam(B('gloss'), [a + s * 1.12 + c * e, .17, b + c * 1.12 - s * e], [a + s * 1.17 + c * e, 1.06, b + c * 1.17 - s * e], .035, .035, '#4a2a19'); } beam(B('gloss'), [a + s * 1.17 + c * .16, 1.05, b + c * 1.17 - s * .16], [a + s * 1.17 - c * .16, 1.05, b + c * 1.17 + s * .16], .05, .06, '#4a2a19'); } if (o.tissue) { box('gloss', a, .82, b, .14, .035, .09, '#4f9bd0', .4); box('plain', a, .85, b, .07, .012, .05, '#fff', .4); } else for (let k = 0; k < 3; k++) { const s = Math.sin(k * 2.1 + a) * .28, c = Math.cos(k * 2.1 + a) * .28; cyl('gloss', a + s, .82, b + c, .085, .015, '#f4f1e8', 'cyl8'); cyl('gloss', a + s, .835, b + c, .045, .07, '#f4f1e8', 'cyl8'); cyl('gloss', a + s, .9, b + c, .038, .006, '#3a2114', 'cyl8'); } }
const kopiTables = () => { const o = []; for (let i = 0; i < 4; i++) for (const b of [-22, -17]) o.push([KOPI[0] - 23 + i * 5.6, KOPI[1] + b]); return o; };
BUILD.I = (x, z) => calmSeed(() => {
  flat('ground', x, z, 62, 62, .17, '#8f8a80'); tower('flat', x, z + 8, 52, 13, 30, '#efe2cc'); const wood = '#5a3a26', cx = x - 14.5;
  /* kopitiam */
  tiles(cx, z - 17, 25, 21, .185, '#cfd8cf'); box('plain', cx, 0, z - 6.4, 25.4, 5, .4, '#dfe8d8'); solid(cx, z - 5.4, 25.4, 2.4, 6); for (const s of [-1, 1]) { box('plain', cx + s * 12.6, 0, z - 14.5, .35, 4.6, 16.6, '#dfe8d8'); solid(cx + s * 12.6, z - 14.5, .4, 16.6, 5); }
  for (const a of [-12.4, -4.1, 4.1, 12.4]) { cyl('plain', cx + a, 0, z - 27, .24, 4.4, '#f0ead8'); box('plain', cx + a, 0, z - 27, .7, .5, .7, '#b7afa0'); solid(cx + a, z - 27, .6, .6, 4.4); } box('plain', cx, 4.3, z - 27, 25.6, .5, .5, '#f0ead8'); box('plain', cx, 4.75, z - 16.8, 25.6, .2, 21, '#e9e4d4'); gable('roof', cx, 4.9, z - 16.8, 27, 2.6, 22.5, '#a4583f');
  box('gloss', cx, .17, z - 8.6, 13, 1, .8, wood); box('gloss', cx, 1.17, z - 8.6, 13.4, .06, 1, '#ece8df'); solid(cx, z - 8.6, 13.4, 1, 1.4); for (let i = 0; i < 4; i++) { cyl('gloss', cx - 5 + i * .7, 1.23, z - 8.6, .2, .42, '#b9bdbb'); cyl('gloss', cx - 5 + i * .7, 1.65, z - 8.6, .06, .16, '#8d9190', 'cyl8'); } for (let r = 0; r < 3; r++) { box('gloss', cx, 1.9 + r * .6, z - 6.75, 11, .05, .35, wood); for (let i = 0; i < 20; i++) cyl('gloss', cx - 5.2 + i * .55, 1.95 + r * .6, z - 6.75, .09, .32, ['#c0392b', '#e0b545', '#3f7d6b', '#e8e2d2', '#2b6cb0'][(i * 3 + r) % 5], 'cyl8'); }
  for (const a of [-7, 0, 7]) { cyl('plain', cx + a, 3.9, z - 17, .03, .85, '#777', 'cyl8'); for (let k = 0; k < 3; k++) box('plain', cx + a + Math.sin(k * 2.094) * .5, 3.86, z - 17 + Math.cos(k * 2.094) * .5, .2, .03, .95, '#d8d2c0', k * 2.094); } for (const a of [-9, 9]) { box('plain', cx + a, 2.4, z - 6.62, 1.5, 2, .06, '#e8d9a8'); box('plain', cx + a, 3.1, z - 6.66, 1.1, .9, .05, '#b3402f'); }
  kopiTables().forEach(([a, b], i) => kopiTable(a, b, { tissue: i === 6 || i === 3 })); sign('茶室 AH HUAT KOPITIAM', cx, 4.75, z - 27.5, 19, 1.7, Math.PI, '#8c1f17', '#ffe28a'); for (const s of [-1, 1]) ball('lantern', cx + s * 11, 3.7, z - 27.6, .34, '#e2402f', .85);
  /* barber */
  const bx = x + 15; box('plain', bx, 0, z - 6.4, 18, 4.6, .4, '#bfd6dc'); solid(bx, z - 5.4, 18, 2.4, 5); for (const s of [-1, 1]) { box('plain', bx + s * 9, 0, z - 13, .35, 4.6, 13.6, '#bfd6dc'); solid(bx + s * 9, z - 13, .4, 13.6, 5); } tiles(bx, z - 13, 17.6, 13.4, .185, '#d8d2c4'); box('plain', bx, 4.4, z - 13.3, 18.6, .3, 14.6, '#e9ecec');
  for (let i = -1; i <= 1; i++) { const X = bx + i * 5; box('gloss', X, 1.2, z - 6.66, 2.6, 1.9, .06, '#9fc0c8'); box('gloss', X, 1.05, z - 6.9, 2.8, .06, .5, '#f0eee6'); for (let k = 0; k < 4; k++) cyl('gloss', X - .8 + k * .5, 1.11, z - 6.9, .05, .2, ['#c0392b', '#2b6cb0', '#e0b545', '#efeee8'][k], 'cyl8'); cyl('gloss', X, .17, z - 8.6, .3, .08, '#a9b0b2'); cyl('gloss', X, .2, z - 8.6, .09, .4, '#a9b0b2', 'cyl8'); box('gloss', X, .55, z - 8.6, .62, .14, .6, '#a3271c'); box('gloss', X, .7, z - 8.9 + .02, .6, .75, .12, '#a3271c'); for (const s of [-1, 1]) box('gloss', X + s * .36, .85, z - 8.55, .08, .07, .5, '#e8e6de'); box('glow', X, 4.3, z - 12, 1.6, .06, .14, '#f4fbff'); solid(X, z - 8.6, .7, .8, 1.4); }
  { const X = bx + 8, Z = z - 20.3; cyl('gloss', X, 1.2, Z, .19, 1.7, '#f4f1ea'); for (let k = 0; k < 40; k++) box('gloss', X + Math.sin(k * .42) * .17, 1.25 + k * .04, Z + Math.cos(k * .42) * .17, .1, .09, .1, k % 40 < 20 ? '#c0281e' : '#2350a0', k * .42); cyl('gloss', X, 1.05, Z, .24, .16, '#c9ccc9'); cyl('gloss', X, 2.9, Z, .24, .16, '#c9ccc9'); cyl('plain', X, .17, Z, .05, .9, '#888', 'cyl8'); }
  sign('KEDAI GUNTING RAMBUT LAWA', bx, 4.35, z - 20.7, 17, 1.4, Math.PI, '#1f4f7a', '#ffffff'); sign('SATU STAIL SAHAJA', bx - 4.4, 1.1, z - 20.4, 3.6, .8, Math.PI, '#f3e6c0', '#8c1f17'); for (const s of [-1, 1]) cyl('plain', bx - 4.4 + s * 1.5, 0, z - 20.3, .04, 1.2, '#777', 'cyl8'); for (let i = 0; i < 6; i++) scooter(bx - 2 + i * 1.1, z - 25.4, Math.PI + rr(-.15, .15));
  /* durian uncle, on the south side */
  const dx = x - 14, dz = z + 24; box('plain', dx, .17, dz, 6, .8, 1.3, '#7a5b3a'); box('plain', dx, .97, dz, 6.3, .07, 1.5, '#8f6d48'); solid(dx, dz, 6.3, 1.5, 1.4); durianHeap(dx, 1.03, dz, 34, 2.7); for (const s of [-1, 1]) for (const e of [-1, 1]) cyl('plain', dx + s * 3.4, 0, dz + e * 1.6, .06, 3, '#8a8a84', 'cyl8'); pavilionRoof(dx, 2.95, dz, 4.1, 1.1, '#3f7a3a'); for (const s of [-1.6, 1.6]) ball('glow', dx + s, 2.7, dz, .13, '#ffe6a8'); sign('DURIAN CONFIRM GOOD', dx, 3.1, dz + 4.3, 6.6, 1, 0, '#e7c62e', '#22421c'); for (let i = 0; i < 9; i++) box('plain', dx + 4.3 + (i % 3) * .5, .17 + Math.floor(i / 3) * .06, dz + rr(-.3, .3), .3, .1, .2, '#b5a45a', i); tree(x - 25, z + 26); tree(x + 1, z + 24);
  /* the parking bay */
  for (const s of [-1, 0, 1, 2]) flat('ground', PARKBAY[0] - 1.6 + s * 3.2, PARKBAY[1], .14, 5.2, .2, '#f4f2ea'); flat('ground', PARKBAY[0], PARKBAY[1] - 2.7, 9.6, .14, .2, '#f4f2ea'); box('plain', PARKBAY[0], .17, PARKBAY[1] - 4, 9.8, .7, .3, '#e0b22a'); for (let i = -4; i <= 4; i += 2) box('plain', PARKBAY[0] + i, .2, PARKBAY[1] - 3.83, .9, .6, .02, '#222'); solid(PARKBAY[0], PARKBAY[1] - 4, 9.8, .3, 1); sign('PARKING RM 1. UNCLE JAGA', PARKBAY[0] + 6.6, 2, PARKBAY[1] - 3.6, 4, 1, 0, '#1e4f8a', '#fff'); cyl('plain', PARKBAY[0] + 6.6, 0, PARKBAY[1] - 3.7, .06, 2, '#777', 'cyl8');
});
const pagiStalls = () => { const o = []; for (const b of [-19, -4]) for (let i = -3; i <= 3; i++) o.push([PAGI[0] + i * 7.6, PAGI[1] + b]); return o; };
BUILD.E = (x, z) => calmSeed(() => {
  flat('ground', x, z, 62, 62, .17, '#85827a'); tower('flat', x, z + 20, 52, 13, 34, '#e4ecd6'); const C = ['#d8412f', '#2b6cb0', '#f0b429', '#1d8f6a', '#c4568a'];
  pagiStalls().forEach(([X, Z], i) => {
    box('plain', X, .17, Z, 5, .72, 1.7, '#8a7458'); solid(X, Z, 5, 1.7, 1.4); cyl('plain', X, .17, Z + .3, .04, 2.6, '#ddd', 'cyl8'); add(B('roof'), GEO.cone, mat(X, 2.95, Z + .3, 2.7, .8, 2.7), C[i % 5]);
    for (let k = 0; k < 4; k++) { const u = X - 1.85 + k * 1.23, t = (i + k) % 5; box('plain', u, .89, Z, 1.1, .1, 1.4, ['#c9a86a', '#3f7a9a', '#b3402f', '#4f8a5f'][k]); for (let n = 0; n < 9; n++) { const a = u - .36 + (n % 3) * .36, b = Z - .45 + Math.floor(n / 3) * .45; if (t === 0) for (let q = 0; q < 6; q++) add(B('plain'), GEO.cone4, mat(a + (q - 2.5) * .045, 1.02 + (q % 2) * .04, b + (q % 3) * .04, .045, .42, .02, 1.45, 0, (q - 2.5) * .16), ['#3f7a2e', '#62a03e', '#4f8f36'][q % 3]); else if (t === 1) ball('gloss', a, 1.08, b, .11, '#d8412f'); else if (t === 2) ball('gloss', a, 1.08, b, .12, '#e8942a'); else if (t === 3) add(B('gloss'), GEO.sph, mat(a, 1.03, b, .06, .045, .2, 0, .4), '#a9b8bf'); else { add(B('gloss'), GEO.cone4, mat(a, 1.06, b, .035, .3, .035, 1.4, n), n % 3 ? '#c8281c' : '#3f8a34'); } } }
  });
  sign('PASAR PAGI', x, 5, z - 29, 15, 2.4, Math.PI, '#14623a', '#ffe28a'); for (const s of [-6.5, 6.5]) cyl('plain', x + s, 0, z - 28.9, .13, 5, '#777', 'cyl8'); for (const s of [-28, 28]) { tree(x + s, z - 12); tree(x + s, z + 6); }
  for (let i = 0; i < 9; i++) scooter(x - 27 + i * 1.1, z - 26.6, Math.PI + rr(-.15, .15));
});
BUILD.U = (x, z) => calmSeed(() => {
  flat('ground', x, z, 62, 62, .17, '#6d8048'); flat('ground', x, z, 6, 62, .19, '#b09468'); flat('ground', x, z - 2, 60, 4, .19, '#b09468');
  for (const [a, b, c, r] of [[-17, -17, '#8a5d3a', '#8f4a36'], [18, 15, '#4f7f86', '#7d8a8c'], [-18, 15, '#c9a86a', '#a4583f']]) {   // timber houses raised on stilts
    const X = x + a, Z = z + b; for (const p of [-4.4, 0, 4.4]) for (const q of [-3.2, 3.2]) { cyl('plain', X + p, 0, Z + q, .16, 1.5, '#8d8678', 'cyl8'); } box('plain', X, 1.5, Z, 10, .2, 7.6, '#6b4a32'); box('plain', X, 1.7, Z - .6, 9.4, 2.9, 6, c); for (let k = -4; k <= 4; k++) box('plain', X + k * 1.05, 1.7, Z + 2.42, .06, 2.9, .05, '#00000033'.slice(0, 7)); solid(X, Z, 10, 7.6, 5); gable('roof', X, 4.55, Z, 11.6, 2.5, 9, r); for (const p of [-4.6, 4.6]) box('plain', X + p, 1.7, Z + 3.5, .14, 2.9, .14, '#f1ead8'); for (let k = 0; k < 5; k++) box('plain', X, 0, Z + 3.9 + k * .32, 1.8, 1.6 - k * .32, .32, '#8a6a4a'); box('gloss', X, 1.7, Z + 2.45, 1.1, 2.1, .08, '#4a2f1e'); for (const p of [-2.9, 2.9]) { box('glow', X + p, 2.4, Z + 2.45, 1.1, 1.1, .06, '#e8b46a'); for (const e of [-1, 1]) box('gloss', X + p + e * .85, 2.35, Z + 2.47, .5, 1.2, .06, '#e8e2d2'); } pot(X - 3.4, Z + 5, 1.1); pot(X + 3.4, Z + 5, 1.1);
  }
  for (const [a, b] of [[-6, -26], [8, -24], [26, -6], [-27, 0], [6, 25], [-5, 14]]) palm(x + a, z + b); for (const [a, b] of [[26, -25], [-28, -28], [28, 27], [-28, 27]]) tree(x + a, z + b);
  const fx = x + 16, fz = z - 16; for (let i = -4; i <= 4; i++) for (const [p, q] of [[i * 1.1, -4.4], [i * 1.1, 4.4], [-4.4, i * 1.1]]) box('plain', fx + p, .17, fz + q, .12, .95, .12, '#9a7a52'); for (const [p, q, w, d] of [[0, -4.4, 8.9, .06], [0, 4.4, 8.9, .06], [-4.4, 0, .06, 8.9]]) for (const h of [.5, .9]) box('plain', fx + p, h, fz + q, w, .08, d, '#a98a60'); box('plain', fx, .17, fz + 3, 1.4, .35, .5, '#7a5b3a'); for (let i = 0; i < 6; i++) add(B('plain'), GEO.cone4, mat(fx - .5 + i * .2, .56, fz + 3, .06, .22, .06, 0, i), '#7fae4a');
  sign('KAMPUNG BALIK PULAU', x + 14, 2.2, z - 29, 10, 1.4, Math.PI, '#6b4a32', '#ffe9b8'); for (const s of [-4.4, 4.4]) cyl('plain', x + 14 + s, 0, z - 28.9, .1, 2.2, '#5a3a26', 'cyl8'); sign('AWAS AYAM', x + 30.6, 1.7, z - 10, 2.6, .9, Math.PI / 2, '#f0c000', '#1a1a1a'); cyl('plain', x + 30.5, 0, z - 10, .05, 1.7, '#777', 'cyl8');
});

/* ---------- questions with three answers ---------- */
const ASK = { on: null };
function ask(who, text, opts, x = P.x, z = P.z) { ASK.on = { opts: opts.map(o => ({ o, r: Math.random() })).sort((a, b) => a.r - b.r).map(q => q.o), x, z }; $('askQ').innerHTML = ''; const w = document.createElement('b'); w.textContent = who + ' '; $('askQ').append(w, text); $('askA').innerHTML = ''; ASK.on.opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}  ${o[0]}`; b.onclick = e => { e.stopPropagation(); answer(i); }; $('askA').append(b); }); $('ask').hidden = false; sfx.blip(); }
function closeAsk() { ASK.on = null; $('ask').hidden = true; }
function answer(i) { const q = ASK.on; if (!q || !q.opts[i] || G.mode !== 'play') return; closeAsk(); q.opts[i][1](); }
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-3])$/.exec(e.code); if (m && ASK.on && !e.repeat) answer(m[1] - 1); });
const pay = n => { if (G.money < n) { toast('Not enough money'); return false; } G.money -= n; if (n) sfx.coin(); return true; };
const treat = (hp, k, s) => { const was = P.hp; P.hp = Math.min(100, P.hp + hp); if (P.hp > was + .5) s += `. Health +${Math.round(P.hp - was)}`; if (k) G.boost = { k, t: 90 }; me.eat = 1; toast(s + (k ? `. ${BOOST[k]} for 90 seconds` : '')); };

const KOPICODE = [['black coffee with sugar, iced', 'Kopi O peng', 'Kopi C', 'Teh peng'], ['black coffee, no sugar, iced', 'Kopi O kosong peng', 'Kopi peng', 'Teh C peng'], ['coffee with evaporated milk', 'Kopi C', 'Kopi O', 'Kopi poh'], ['extra strong coffee', 'Kopi gau', 'Kopi poh', 'Teh O'], ['hot tea, no milk, no sugar', 'Teh O kosong', 'Teh C', 'Teh peng'], ['weak coffee', 'Kopi poh', 'Kopi gau', 'Kopi O kosong']];
const WRONGCUP = ['hot Milo with a raw egg inside', 'kopi with nine spoons of sugar', 'warm barley from yesterday', 'soup. Nobody knows why'];
function orderKopi() { const [q, a, b, c] = pick(KOPICODE), no = () => pay(2) && treat(20, pick(Object.keys(BOOST)), `Wrong code. You get ${pick(WRONGCUP)}`); ask('Kopi uncle', `You want ${q}. What do you shout?`, [[a, () => { if (!pay(2)) return; say3('kopi', 'Wah, this one local!'); treat(50, 'run', `${a}! Uncle is impressed`); }], [b, no], [c, no]]); }
const FIGHT = { t: 0, n: 0, cd: 0 };
function billFight() { if (FIGHT.cd > 0) return toast('They already paid. Twice'); FIGHT.t = 4; FIGHT.n = 0; for (const p of peds) if (p.bill) p.wave = 4; shout(peds.find(p => p.bill), 'I pay! I pay! Don’t shy!', 1); }
function endFight() { FIGHT.cd = 40; if (FIGHT.n >= 16) { const c = Math.min(24, G.money); G.money -= c; G.boost = { k: 'tips', t: 90 }; sfx.win(); banner('You won', `Congratulations. You pay RM ${c}`, 4); } else { treat(60, null, 'Too slow. The uncle paid, and he will mention it for years'); const p = peds.find(q => q.bill); if (p) shout(p, 'My treat! Next time also my treat!', 1); } }
function haircut() { const done = () => { if (!pay(12)) return; me.eat = 0; sfx.noise(.5, 5200, .3, undefined, undefined, 0, undefined, 'highpass'); const hid = G.stars && G.hide > 0; if (hid) clearHeat(); toast(hid ? 'Same haircut as everybody. The police cannot find you' : 'Finished. Same haircut as everybody'); }; ask('Barber', 'So, what style today?', [['Short at the sides', done], ['Like a Korean star', done], ['Something different', done]]); }
function durian() { ask('Durian uncle', 'Knock, knock. Sniff. This one confirm good. RM 25.', [['Buy it', () => { if (!pay(25)) return; Math.random() < .8 ? treat(100, 'power', 'Creamy, bitter, perfect') : treat(15, null, 'Hmm. “This one for cooking,” says uncle'); }], ['Are you sure?', () => { shout(peds.find(p => p.kind === 'durian'), 'Thirty years I sell durian!', 1); toast('Uncle is offended. The price is now RM 30'); }], ['It smells', () => { shout(peds.find(p => p.kind === 'durian'), 'You also smell! I never say!', 1); }]]); }
const say3 = (kind, s) => { const p = peds.filter(q => q.kind === kind).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z))[0]; if (p) shout(p, s, 1); };
const NOSY = [['So old already, when getting married?', 'When you find me someone, auntie', 'Maybe next year', 'Not your business'], ['How much is your salary?', 'Enough to belanja you, auntie', 'Not so much', 'How much is yours?'], ['Wah, you put on weight ah?', 'Your cooking too good, auntie', 'A little bit', 'You also what'], ['My son is a doctor. You?', 'Wah, auntie so lucky!', 'I drive around', 'So what?']];
let nosyT = 0;
function nosy(p) { if (nosyT > 0) return shout(p, 'Go, go. Auntie is busy.', 1); const [q, good, meh, bad] = pick(NOSY); ask('Auntie', q, [[good, () => { nosyT = 45; G.money += 20; P.hp = Math.min(100, P.hp + 30); sfx.coin(); shout(p, 'Aiyo, so sweet mouth! Take, take!', 1); toast('Auntie gives you an ang pow: RM 20'); }], [meh, () => { nosyT = 12; hurt(6); shout(p, 'My neighbour’s son already got two children!', 1); toast('Emotional damage'); }], [bad, () => { nosyT = 12; shout(p, 'Wah, answer back ah?!', 1); angry(p, .5); }]]); }
function haggle(p) { ask('Market auntie', 'Kangkung, fresh this morning. RM 10!', [['RM 8 can?', () => { if (pay(8)) treat(40, null, 'You paid RM 8. Everybody else pays RM 4'); }], ['RM 4 lah, I buy here always', () => { if (!pay(4)) return; shout(p, 'Aiyo, you kill me! Okay, okay, take!', 1); treat(60, 'heal', 'Deal, with free chillies'); }], ['RM 1', () => { shout(p, 'One ringgit?! ONE RINGGIT?!', 1); angry(p, .7); }]]); }
const GOATSAY = () => G.stars ? 'Mehhh. (It heard the sirens. It is not surprised.)' : G.money > 5000 ? 'Mehhh. (New money.)' : G.done > 5 ? 'Mehhh. (All that for some durians.)' : pick(['Mehhh. (It has seen you drive.)', 'Mehhh. (It expected more.)', 'Mehhh. (Nice shirt. Not really.)', 'Mehhh. (It knows what you did.)']);
function bleat() { const n = sfx.on ? sfx.ctx.currentTime : 0; for (let i = 0; i < 6; i++) sfx.tone(i % 2 ? 330 : 390, .11, 'sawtooth', .07, 310, n + i * .09); shout(goat, GOATSAY(), 1); goat.nod = 1.4; }

/* ---------- 4D: note the plate of a wreck, then wait ---------- */
const LOTTO = { n: 0, t: 0 }; const wreckNear = () => cars.find(c => c.mode === 'wreck' && !c.sunk && !c.noted && hyp(c.x - P.x, c.z - P.z) < 7);
function buy4D(c) { if (LOTTO.t > 0) return toast('One number at a time'); if (!pay(2)) return; c.noted = 1; LOTTO.n = 1000 + Math.floor(Math.random() * 9000); LOTTO.t = 25; toast(`You bought ${LOTTO.n} for tonight’s draw`); }
function draw4D() { if (Math.random() < .12) { G.money += 500; sfx.win(); banner(String(LOTTO.n), 'Strike! +RM 500. The whole street wants a treat', 5); } else toast(`Result: ${LOTTO.n + 1}. You bought ${LOTTO.n}. So near!`); }

/* ---------- everything you can press E on ---------- */
const byKind = (k, r = 4) => peds.find(p => p.kind === k && p.state !== 'down' && p.state !== 'flee' && hyp(p.x - P.x, p.z - P.z) < r);
const FUN = [
  [KOPI[0] - 14.5, KOPI[1] - 9.9, 2.4, 'Order a drink, RM 2', orderKopi, 'kopiman'], [KOPI[0] - 23 + 5.6, KOPI[1] - 22, 2.1, 'Fight for the bill', billFight, 'kopi'],
  [KOPI[0] - 23 + 3 * 5.6, KOPI[1] - 22, 1.9, 'Sit at the empty table', () => { say3('kopi', 'Tissue there already. Taken.'); toast('There is a tissue packet on it. That is the law'); }],
  [KOPI[0] + 15, KOPI[1] - 9.9, 2.6, 'Haircut, RM 12', haircut, 'barber'], [KOPI[0] - 14, KOPI[1] + 26, 2.6, 'Ask about durian', durian, 'durian'], [PAGI[0], PAGI[1] - 20.8, 2.4, 'Bargain for vegetables', () => haggle(byKind('auntie', 5)), 'auntie'], [PAGI[0] + 15.2, PAGI[1] - 23.4, 2.4, 'Talk to auntie', () => nosy(byKind('auntie', 4)), 'auntie'],
  [KAMP[0] + 18.6, KAMP[1] - 16, 3, 'Ask the goat for advice', bleat]
];
function nearFun() { if (P.car || P.trip || ASK.on || P.y > 2 || P.sit || P.pray) return null; const w = wreckNear(); if (w && LOTTO.t <= 0) return { t: 'Buy the number plate for 4D, RM 2', go: () => buy4D(w) }; let b = null, bd = 9; for (const f of FUN) { const d = hyp(P.x - f[0], P.z - f[1]); if (d < f[2] && d < bd && (!f[5] || byKind(f[5], 7))) { bd = d; b = f; } } if (!b) { const s = nearSeat(); if (s) return { t: 'Sit down', go: () => sitDown(s) }; } return b && { t: b[3], go: b[4] }; }

/* ---------- the flying slipper never misses ---------- */
const PIAK = [], AIR = [];
function angry(p, t = .6) { if (!p || PIAK.some(q => q.p === p)) return; PIAK.push({ p, t }); }
function throwSlipper(p) { const m = slipperMesh(); m.scale.setScalar(2); m.position.set(p.x, p.y + 1.6, p.z); scene.add(m); AIR.push({ m, t: 0, x: p.x, y: p.y + 1.6, z: p.z }); p.h = Math.atan2(P.x - p.x, P.z - p.z); p.wave = .5; sfx.tone(300, .5, 'sine', .12, 900); }
function stepSlippers(dt) {
  for (let i = PIAK.length; i--;) { const q = PIAK[i]; if ((q.t -= dt) > 0) continue; if (!peds.includes(q.p) || hyp(q.p.x - P.x, q.p.z - P.z) > 45) { PIAK.splice(i, 1); continue; } if (q.p.state === 'down') continue; PIAK.splice(i, 1); throwSlipper(q.p); }
  for (let i = AIR.length; i--;) { const a = AIR[i]; if (a.hit !== undefined) { a.vy -= 16 * dt; a.m.position.y = Math.max(a.f, a.m.position.y + a.vy * dt); if ((a.hit += dt) > 4) { scene.remove(a.m); AIR.splice(i, 1); } continue; } a.t += dt / .75; const k = Math.min(1, a.t), ty = P.y + (P.car ? 1 : 1.55); a.m.position.set(lerp(a.x, P.x, k), lerp(a.y, ty, k) + Math.sin(k * Math.PI) * .35, lerp(a.z, P.z, k)); a.m.rotation.set(a.t * 17, a.t * 6, 0); if (k === 1) { a.hit = 0; a.vy = 2; a.f = P.y + .05; sfx.noise(.08, 3400, .9); sfx.tone(1500, .06, 'square', .12, 500); if (P.car) { P.car.hp = Math.max(1, P.car.hp - 5); } else hurt(8); G.shake = Math.max(G.shake, .5); if (G.mode === 'play') banner('PIAK!', 'The slipper never misses', 1.6); } }
}

/* ---------- chickens, goat, trolley aunties, onlookers ---------- */
const flock = []; let goat = null;
function funExtras(scene) {
  goat = { x: KAMP[0] + 16.6, z: KAMP[1] - 16, y: .17, g: new THREE.Group(), goat: 1, nod: 0 }; goat.head = new THREE.Group(); goat.g.add(goatBody()); goat.head.add(goatHead()); goat.head.position.set(0, .98, .4); goat.g.add(goat.head); goat.g.position.set(goat.x, .17, goat.z); goat.g.rotation.y = Math.PI / 2; goat.g.scale.setScalar(1.15); scene.add(goat.g);
  for (let i = 0; i < 9; i++) { const g = chickenMesh(i % 3), c = { g, x: KAMP[0] + rand(4, 36), z: KAMP[1] + rand(-36, -4), h: rand(0, 6), t: 0, run: 0, tx: 0, tz: 0 }; c.tx = c.x; c.tz = c.z; g.scale.setScalar(rand(1.1, 1.35)); scene.add(g); flock.push(c); }
  calmSeed(() => mamakTables().forEach(([a, b], i) => { if (i % 5 === 2) box('gloss', a + .1, .82, b - .1, .15, .04, .1, '#e58fb0', .5); }));
}
function stepFlock(dt) {
  const far = hyp(P.x - KAMP[0], P.z - KAMP[1]) > 130; goat.g.visible = !far; for (const c of flock) c.g.visible = !far; if (far) return;
  goat.nod -= dt; const a = wrap(Math.atan2(P.x - goat.x, P.z - goat.z) - Math.PI / 2); goat.head.rotation.y += (clamp(a, -1.5, 1.5) - goat.head.rotation.y) * Math.min(1, dt * 1.6); goat.head.rotation.x = goat.nod > 0 ? Math.sin(goat.nod * 14) * .18 : Math.sin(G.t * .7) * .05;
  for (const c of flock) {
    let ex = 0, ez = 0; const away = (x, z, r) => { const d = hyp(c.x - x, c.z - z); if (d < r) { ex += (c.x - x) / (d + .1); ez += (c.z - z) / (d + .1); } }; if (!P.car) away(P.x, P.z, 2.6); for (const o of cars) if (Math.abs(o.x - c.x) < 11 && Math.abs(o.z - c.z) < 11 && speed(o) > 1.5) away(o.x, o.z, 5 + speed(o) * .28);
    if (ex || ez) { if (c.run <= 0 && hyp(c.x - P.x, c.z - P.z) < 30) for (let i = 0; i < 3; i++) sfx.tone(rand(700, 950), .07, 'square', .035 * sfx.at(c.x, c.z), 480, sfx.on ? sfx.ctx.currentTime + i * .11 : 0); c.run = 1; c.tx = c.x + ex * 7; c.tz = c.z + ez * 7; } c.run -= dt; c.t -= dt;
    const d = hyp(c.tx - c.x, c.tz - c.z); if (d < .3 && c.t <= 0) { c.t = rand(1, 5); c.tx = KAMP[0] + rand(3, 41); c.tz = KAMP[1] + rand(-41, 0); } const v = c.run > 0 ? 7.5 : c.t > 0 && d < .3 ? 0 : .8; if (v && d > .1) { c.h += wrap(Math.atan2(c.tx - c.x, c.tz - c.z) - c.h) * Math.min(1, dt * 10); c.x += Math.sin(c.h) * v * dt; c.z += Math.cos(c.h) * v * dt; } const p = { x: c.x, z: c.z }; pushOut(p, .2, .2); c.x = p.x; c.z = p.z;
    const w = Math.sin(G.t * (c.run > 0 ? 26 : 9) + c.h * 3); c.g.position.set(c.x, curb(c.x, c.z) + (c.run > 0 ? Math.abs(w) * .28 : 0), c.z); c.g.rotation.set(v ? w * .07 : Math.max(0, Math.sin(G.t * 1.7 + c.tx)) * .75, c.h, c.run > 0 ? w * .25 : 0, 'YXZ');
  }
}
const crossers = []; let markT = 0, honk = 0, wasCar = null, parkT = 0, parkSaid = 0, parkPaid = null, hitT = -9;
function stockAunties() {
  for (let i = crossers.length; i--;) if (!peds.includes(crossers[i])) crossers.splice(i, 1); const d = hyp(P.x - 160, P.z - 200); if (crossers.length < (coarse ? 2 : 4) && d < 105 && (d > 40 || !inView(160, 200, 90) || G.t < 4) && G.hour > 6 && G.hour < 19.5 && !racing()) { const i = crossers.length, a = [151.3, 187 + i * 7.5], b = [168.7, 189 + i * 7.5], p = makePed(...a, { look: pick(LOOKS.filter(l => l.k === 'tudung' || l.k === 'blazer')), state: 'cross', kind: 'auntie', auntie: true, ends: [a, b], to: 1, t: rand(0, 6) }); p.g.add(trolleyMesh()); crossers.push(p); }
  const w = cars.filter(c => c.mode === 'wreck' && !c.sunk && c.wreckT > 3 && hyp(c.x - P.x, c.z - P.z) < 60)[0]; if (w) { let n = peds.filter(p => p.gawk === w).length; for (const p of peds) if (n < 4 && !p.fix && !p.cop && !p.gawk && p.state === 'walk' && hyp(p.x - w.x, p.z - w.z) < 45) { p.gawk = w; p.state = 'gawk'; p.kind = 'gawk'; p.ga = n * 1.3 + rand(-.3, .3); n++; } }
  for (const p of peds) if (p.gawk && (!cars.includes(p.gawk) || !(p.gawk.wreckT > 1))) { p.gawk = null; p.kind = null; if (p.state === 'gawk') p.state = 'walk'; }
}
const gawkSlow = c => cars.some(o => o.mode === 'wreck' && Math.abs(o.x - c.x) < 26 && Math.abs(o.z - c.z) < 26);
function funStep(dt) {
  stepSlippers(dt); stepFlock(dt); nosyT -= dt; FIGHT.cd -= dt; if (LOTTO.t > 0 && G.mode === 'play' && (LOTTO.t -= dt) <= 0) draw4D(); if (FIGHT.t > 0 && (FIGHT.t -= dt) <= 0) endFight();
  if (ASK.on && (P.car || P.down || hyp(P.x - ASK.on.x, P.z - ASK.on.z) > 3.5)) closeAsk();
  for (const p of peds) if (p.wave > 0) p.wave -= dt;
  const c = P.car; if (G.mode !== 'play') return;
  if (c && key.KeyH) { if ((honk += dt) > 2) { honk = -3; shout(nearestPed(18) || cars.find(o => o.mode === 'traffic' && hyp(o.x - P.x, o.z - P.z) < 20), 'horn'); } } else honk = Math.max(0, honk - dt * .5);
  if (!c && wasCar && !wasCar.T.bike && wasCar.hp > 0) { const o = wasCar, off = Math.min(...GRID.map(g => Math.min(Math.abs(o.x - g), Math.abs(o.z - g)))); if (off < 4.7 && Math.abs(o.x) < 247 && Math.abs(o.z) < 247) shout(nearestPed(24), 'park'); } wasCar = c;
  /* the parking uncle helps, a little late */
  if (c && !c.T.bike) { const d = hyp(c.x - PARKBAY[0], c.z - PARKBAY[1]), u = peds.find(p => p.kind === 'jaga'), v = speed(c); if (u && d < 17) { parkT -= dt; if (v > .4) { u.wave = .4; if (parkT <= 0 && G.t - hitT > 3) { parkT = 1.7; shout(u, ['Come, come, come...', 'Left! Left! Other left!', 'Still can, still can!', 'Come, come, plenty of space!'][parkSaid++ % 4], 1); } } else if (d < 4 && parkPaid !== c && G.t - hitT > 3) { parkPaid = c; if (G.money) G.money--; sfx.coin(); shout(u, 'Perfect! Like a professional. One ringgit.', 1); } } else if (d > 30) parkPaid = null; }
  if ((markT -= dt) > 0) return; markT = .3; stockAunties();
}
function funCrash(o, v) {                                       // called when the player's vehicle hits something
  if (o && o.mode === 'traffic' && v > 3) shout(o, 'crash'); const c = P.car; if (c && v > 2.2 && G.t - hitT > 3 && hyp(c.x - PARKBAY[0], c.z - PARKBAY[1]) < 15) { const u = peds.find(p => p.kind === 'jaga'); if (u) { hitT = G.t; shout(u, 'STOP! ...I said stop what.', 1); } }
}
function funAttack(b) { if (b && isAuntie(b)) { shout(b, 'You hit auntie?!', 1); angry(b, 1.2); } else { const p = peds.filter(q => q !== b && isAuntie(q) && !q.cop && q.state !== 'down' && hyp(q.x - P.x, q.z - P.z) < 9)[0]; if (p) { shout(p, 'Oi! Fighting ah? No manners!'); angry(p, .8); } } }

/* ---------- join the rest of the game ---------- */
{ const a = penangExtras; penangExtras = s => { a(s); later(() => funExtras(s)); }; const b = penangStep; penangStep = dt => { b(dt); funStep(dt); }; const d = planLocals; planLocals = () => {
  d(); const seat = ([tx, tz], k, o) => { const q = k * 1.571 + .4; LOCALS.push({ x: tx + Math.sin(q) * .95, z: tz + Math.cos(q) * .95, h: q + Math.PI, st: 'seat', kind: 'kopi', look: o.look, o }); }, T = kopiTables(), U = LOOKS.filter(l => l.k === 'uncle').map(l => ({ ...l, top: '#ece8dd' })), F = LOOKS.filter(l => l.k === 'tudung' || l.k === 'blazer');
  seat(T[0], 0, { look: U[0], legup: 1 }); seat(T[0], 2, { look: U[1] }); seat(T[1], 1, { look: U[2], legup: 1 }); seat(T[1], 3, { look: U[3] }); seat(T[4], 1, { look: U[1], legup: 1 }); seat(T[5], 0, { look: U[2] }); seat(T[7], 2, { look: U[0], legup: 1 });
  const st = (x, z, h, kind, look, o = {}) => LOCALS.push({ x, z, h, st: 'stand', kind, look, o }); st(T[2][0] - .75, T[2][1] - .8, .8, 'kopi', U[3], { bill: 1 }); st(T[2][0] + .75, T[2][1] - .8, -.8, 'kopi', U[0], { bill: 1 }); st(KOPI[0] - 14.5, KOPI[1] - 7.6, Math.PI, 'kopiman', U[2]); st(KOPI[0] + 16.3, KOPI[1] - 9, Math.PI, 'barber', LOOKS.find(l => l.k === 'uncle')); st(KOPI[0] - 14, KOPI[1] + 22.7, 0, 'durian', U[1]); st(PARKBAY[0] - 6.4, PARKBAY[1] - 1.5, .6, 'jaga', { ...U[3], top: '#e2a52e' }); st(KOPI[0] + 1.5, KOPI[1] - 28.4, Math.PI, 'phone', LOOKS.find(l => l.k === 'hoodie'), { phone: 1 });
  pagiStalls().forEach(([X, Z], i) => { if (i === 3 || i % 3 === 1) st(X, Z + 1.6, Math.PI, 'auntie', F[i % F.length], { auntie: true }); }); st(PAGI[0] + 15.2, PAGI[1] - 24.9, 0, 'auntie', F[2], { auntie: true }); st(PAGI[0] - 9, PAGI[1] - 23, .2, 'auntie', F[5], { auntie: true });
}; }
