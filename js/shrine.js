'use strict';
/* Datuk Kong shrines, only where one is recorded in the real Penang. Positions follow the same one-ninth map as the rest of the island.
   Noordin Street Ghaut: Datuk Ali Shrine, a six-sided pavilion topped by a lotus and orb, where the ghaut meets the expressway (penang-traveltips.com).
   New Jetty: a corner shrine to Dato' Kong at the end of the jetty (George Town World Heritage Inc., The Clan Jetties of George Town).
   Farlim Block 4A, Lorong Semarak Api 1 (trfc.tw temple list) and Tingkat Sungai Ara 1 (Waze place listing): placed on the nearest road the game has.
   Jalan Tun Sardon, Jalan Mayang Pasir 3 and Lintang Bayan Lepas: mapped on OpenStreetMap, each on the nearest road the game has.
   The small shrine follows the player's photo. The couplet is ours, because the photo's is not readable. */

const SHRINES = [];
const SHRINETEXT = { name: [0, 0, 512, 176], left: [0, 176, 96, 336], right: [96, 176, 96, 336], fu: [192, 176, 160, 160], he: [352, 176, 160, 96], ping: [352, 272, 160, 96] };
const drawShrineText = () => canvas(512, 512, g => {
  const red = '#b3201a', gold = '#ffd66b', put = (s, x, y, size) => { g.fillStyle = gold; g.font = `700 ${size}px "Noto Serif TC","Songti TC",PMingLiU,"Noto Sans CJK TC","Microsoft JhengHei","PingFang TC",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  g.fillStyle = red; g.fillRect(0, 0, 512, 512); g.strokeStyle = gold; g.lineWidth = 7; for (const k in SHRINETEXT) { const [x, y, w, h] = SHRINETEXT[k]; g.strokeRect(x + 7, y + 7, w - 14, h - 14); }
  [...'拿督公'].forEach((c, i) => put(c, 112 + i * 144, 92, 126)); [...'神恩庇四方'].forEach((c, i) => put(c, 144, 216 + i * 64, 58)); [...'威靈佑此地'].forEach((c, i) => put(c, 48, 216 + i * 64, 58));
  g.fillStyle = red; g.fillRect(192, 176, 160, 160); put('福', 272, 260, 118); put('合境', 432, 226, 62); put('平安', 432, 322, 62);
});

/* curved hip roof: ridge along x, corners swept up, ribs of tile down every slope */
function shrineRoof(y0, y1, rx, ex, ez, lift) {
  const red = '#c0332c', dark = '#8f1f1b', gold = '#d9a62e', N = 8, Q = [0, .3, .62, 1], h = (e, q) => y0 + (y1 - y0) * (1 - q) ** 1.5 + lift * Math.abs(e) ** 3 * q * q;
  for (const s of [-1, 1]) {
    const F = (t, q) => [s * t * lerp(rx, ex, q), h(t, q), s * ez * q], E = (t, q) => [s * lerp(rx, ex, q), h(t, q), -s * t * ez * q];
    for (const [P, n] of [[F, N], [E, 6]]) {
      for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, b = (i + 1) / n * 2 - 1; for (let k = 0; k < 3; k++) { quad('gloss', P(a, Q[k + 1]), P(b, Q[k + 1]), P(b, Q[k]), P(a, Q[k]), undefined, red); quad('gloss', P(b, Q[k + 1]), P(a, Q[k + 1]), P(a, Q[k]), P(b, Q[k]), undefined, dark); } beam(B('gloss'), P(a, 1), P(b, 1), .055, .07, gold); }
      if (!coarse) for (let i = 0; i <= n * 2; i++) { const t = i / n - 1; for (let k = 0; k < 3; k++) beam(B('gloss'), P(t, Q[k]), P(t, Q[k + 1]), .04, .04, dark); }
    }
    for (const e of [-1, 1]) { const c = F(e, 1), d = [c[0] + s * e * .14, c[1] + .07, c[2] + s * .1], u = [d[0] + s * e * .05, d[1] + .13, d[2] + s * .03]; beam(B('gloss'), F(e, 0), c, .06, .07, gold); beam(B('gloss'), c, d, .05, .06, gold); beam(B('gloss'), d, u, .04, .05, gold); ball('gloss', u[0], u[1] + .02, u[2], .035, gold); }
  }
  const R_ = 6, f = t => [t * rx * 1.22, y1 + .1 + .16 * Math.abs(t) ** 2.4, 0]; for (let i = 0; i < R_; i++) { const a = f(i / R_ * 2 - 1), b = f((i + 1) / R_ * 2 - 1); beam(B('gloss'), a, b, .1, .24, red); for (const o of [-.13, .13]) beam(B('gloss'), [a[0], a[1] + o, 0], [b[0], b[1] + o, 0], .13, .035, gold); if (!coarse) for (const z of [-.06, .06]) ball('gloss', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, .035, gold); }
}

/* Real roadside shrines are small: one sold in Malaysia is 27 by 27 inches, about 69 cm (sintok.com.my). The model below is drawn large and then shrunk,
   so the housing ends up 78 cm wide and the whole shrine, plinth included, about 1.5 m tall: chest to eye height. */
const SMALL = .52, PAVK = .78;
function shrunk(k, dz, f) { const at = {}, was = OFF; for (const q in batches) at[q] = batches[q].p.length; OFF = { ...OFF, k, kz: dz }; f(); OFF = was; for (const q in batches) { const p = batches[q].p; for (let i = at[q] || 0; i < p.length; i += 3) { p[i] *= k; p[i + 1] *= k; p[i + 2] = p[i + 2] * k + dz; } } }
/* the shrine itself, facing +z, drawn about 2.9 m to the ridge */
function shrineBody(z0) {
  const yel = '#d9a032', deep = '#b57f22', gold = '#e6bd55', red = '#b3201a', w = '#ddd9cd', y = .95, box_ = (k, x, a, z, W, H, D, c) => box(k, x, a, z0 + z, W, H, D, c);
  box_('plain', 0, -.6, 0, 2, .6 + y - .1, 1.6, w); box_('plain', 0, y - .1, 0, 2.1, .1, 1.7, '#ebe7dc'); box_('plain', 0, 0, 0, 2.03, .16, 1.63, '#7f7b6c');
  for (let i = 0; i < 5; i++) box_('gloss', 0, .5 + i * .055, 0, 2.05 + (i % 2) * .012, .05, 1.65 + (i % 2) * .012, i % 2 ? '#d8a21f' : '#e9b832'); box_('gloss', .32, .5, .84, .17, .24, .06, '#e9b832'); box_('gloss', .28, .16, .835, .1, .36, .03, '#e2ad28'); box_('gloss', .39, .24, .835, .09, .28, .03, '#eec04a');   // the yellow cloth and its knot
  box_('gloss', 0, y, 0, 1.5, .3, 1.2, yel); box_('gloss', 0, y + .28, 0, 1.58, .06, 1.28, gold); const b = y + .34, H = 1.05;
  for (const s of [-1, 1]) { box_('gloss', s * .69, b, 0, .06, H, 1.05, yel); for (const e of [-1, 1]) { box_('gloss', s * .63, b, e * .5, .17, H, .14, yel); box_('gloss', s * .63, b, e * .5, .2, .07, .17, gold); box_('gloss', s * .63, b + H - .07, e * .5, .2, .07, .17, gold); } for (const Y of [.12, H - .16]) box_('gloss', s * .725, b + Y, 0, .02, .03, .74, deep); for (const e of [-1, 1]) box_('gloss', s * .725, b + .12, e * .36, .02, H - .28, .03, deep); }
  box_('gloss', 0, b, -.5, 1.34, H, .06, yel); box_('glow', 0, b, -.45, 1.2, H, .04, '#a82a1c'); box_('plain', 0, b, .02, 1.2, .02, .95, '#8e1d17'); box_('gloss', 0, b + H - .27, .5, 1.12, .27, .1, yel);
  for (let i = -5; i <= 5; i++) { const q = 1 - Math.abs(i) / 5.5, d = .05 + .15 * (1 - q) ** 1.4; box_('gloss', i * .1, b + H - .27 - d, .53, .1, d + .01, .05, gold); }                    // scalloped arch
  box_('gloss', 0, b + H, 0, 1.56, .07, 1.22, gold); shrineRoofAt(z0, () => shrineRoof(b + H + .07, b + H + .62, .55, 1.08, .86, .16));
  box_('gloss', 0, b + H - .2, .575, .68, .25, .05, gold);
  /* tablet, incense and offerings */
  box_('gloss', 0, b, -.36, .34, .62, .06, gold); box_('gloss', 0, b + .04, -.325, .26, .54, .02, red); box_('gloss', 0, b + .13, -.31, .05, .36, .01, '#ffd66b'); box_('glow', 0, b + .8, -.42, .8, .03, .02, '#ffb14a');
  const P = (g, x, a, z, r, h, c) => cyl(g, x, a, z0 + z, r, h, c, 'cyl8'); P('gloss', 0, b, .3, .1, .13, red); P('plain', 0, b + .12, .3, .085, .02, '#b8ab94'); for (let i = 0; i < 5; i++) { P('plain', (i - 2) * .025, b + .13, .3 + (i % 2) * .03, .006, .3, '#c8505a'); ball('lantern', (i - 2) * .025, b + .44, z0 + .3 + (i % 2) * .03, .012, '#ff7a3a'); }
  for (const x of [-.2, -.33]) { P('gloss', x, b, .4, .045, .07, '#8a4a2a'); } P('gloss', .22, b, .28, .05, .24, '#1d6b34'); P('gloss', .22, b + .24, .28, .02, .1, '#1d6b34'); P('gloss', .22, b + .07, .28, .053, .09, '#f0ead8'); for (const [x, z, c] of [[.36, .4, '#e08a2a'], [.44, .36, '#e08a2a'], [.4, .3, '#d8412f']]) ball('gloss', x, b + .05, z0 + z, .05, c);
  for (const s of [-1, 1]) { P('gloss', s * .5, b, .4, .025, .16, red); ball('lantern', s * .5, b + .19, z0 + .4, .022, '#ffc65a', 1.6); }
  { const A = [-.45, b - .02, z0 + .62]; for (const s of [-.11, .11]) beam(B('gloss'), [A[0] + s, A[1] + .06, A[2] - .06], [A[0] + s - .08, .52, z0 + 1.12], .035, .045, red); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; box('gloss', A[0] - .08 * t, lerp(A[1] + .06, .52, t), lerp(A[2] - .06, z0 + 1.12, t), .24, .03, .07, '#c8382f'); } }   // the little red ladder
  box_('gloss', -.82, y, .5, .2, .05, .1, '#e9b832'); solid(0, z0, 2.1, 1.7, 3.2); return b;
}
function shrineRoofAt(z0, f) { if (!z0) return f(); const at = {}; for (const k in batches) at[k] = batches[k].p.length; f(); for (const k in batches) { const p = batches[k].p; for (let i = (at[k] || 0) + 2; i < p.length; i += 3) p[i] += z0; } }
function hexPavilion() {
  const r = 2.75, red = '#a5281f', gold = '#d9a62e', V = i => [Math.sin(i * Math.PI / 3 + Math.PI / 6), Math.cos(i * Math.PI / 3 + Math.PI / 6)], up = 3.75;
  add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 6), mat(0, .04, 0, r + .5, .1, r + .5, 0, Math.PI / 6), '#c9bfae');
  for (let i = 0; i < 6; i++) {
    const a = V(i), b = V(i + 1), A = [a[0] * r, a[1] * r], Bq = [b[0] * r, b[1] * r]; cyl('gloss', A[0], 0, A[1], .14, up, red); cyl('plain', A[0], 0, A[1], .22, .3, '#a9a294'); cyl('gloss', A[0], up - .2, A[1], .19, .14, gold); solid(A[0], A[1], .32, .32, 4);
    beam(B('gloss'), [A[0], up, A[1]], [Bq[0], up, Bq[1]], .16, .26, red); beam(B('gloss'), [A[0], up - .2, A[1]], [Bq[0], up - .2, Bq[1]], .06, .06, gold);
    const e = 1.28, g = (q, v, k) => [q[0] * r * k, v, q[1] * r * k], L = [[e, up + .1], [.72, up + .62], [.2, up + 1.45]]; for (let k = 0; k < 2; k++) { quad('gloss', g(a, L[k][1], L[k][0]), g(b, L[k][1], L[k][0]), g(b, L[k + 1][1], L[k + 1][0]), g(a, L[k + 1][1], L[k + 1][0]), undefined, '#c98a2c'); quad('gloss', g(b, L[k][1], L[k][0]), g(a, L[k][1], L[k][0]), g(a, L[k + 1][1], L[k + 1][0]), g(b, L[k + 1][1], L[k + 1][0]), undefined, '#7a2a1c'); beam(B('gloss'), g(a, L[k][1] + .03, L[k][0]), g(a, L[k + 1][1] + .03, L[k + 1][0]), .1, .1, red); }
    beam(B('gloss'), g(a, up + .1, e), g(b, up + .1, e), .08, .1, red); beam(B('gloss'), g(a, up + .1, e), [a[0] * r * 1.4, up + .36, a[1] * r * 1.4], .07, .08, gold); ball('lantern', a[0] * r * 1.02, up - .55, a[1] * r * 1.02 , .17, '#e2402f', 1.1);
  }
  const T = up + 1.45; cyl('gloss', 0, T - .05, 0, .5, .2, red); for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = i * .698 + k * .349, q = k ? .3 : .44; add(B('gloss'), GEO.sph, mat(Math.sin(a) * q, T + .28 + k * .1, Math.cos(a) * q, .16, .3, .07, .5 - k * .25, a, 0), k ? '#f2b8bf' : '#e58d9b'); } ball('gloss', 0, T + .72, 0, .3, '#f0c040');   // the lotus and the orb
}

let shrineMat = null;
function shrine(scene, x, z, ry, y, o = {}) {
  const z0 = o.pavilion ? -.5 : 0, sm = v => v * SMALL, S = Math.sin(ry), K = Math.cos(ry), at = (a, b) => [x + a * K + b * S, z - a * S + b * K]; let b = 0; placed(x, z, ry, () => { if (o.pavilion) shrunk(PAVK, 0, hexPavilion); shrunk(SMALL, z0, () => { b = shrineBody(0); }); if (o.extra) o.extra(); }, y);
  if (!shrineMat) { const t = tex(drawShrineText()); shrineMat = new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .12 }); }
  const p = [], n = [], u = [], face = (k, c, r, w, h, ax, nx) => { const [a, d, W, H] = SHRINETEXT[k], uv = [[a, d + H], [a + W, d + H], [a + W, d], [a, d]].map(q => [q[0] / 512, 1 - q[1] / 512]), P = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([i, j]) => { const e = r ? [(i - j) * .707, (i + j) * .707] : [i, j]; return [sm(c[0] + ax[0] * e[0]), sm(c[1] + e[1]), sm(c[2] + ax[2] * e[0]) + z0]; }); for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...P[i]); n.push(...nx); u.push(...uv[i]); } }, X = [1, 0, 0], F = [0, 0, 1], H = 1.05;
  face('name', [0, b + H - .075, .604], 0, .31, .106, X, F); face('left', [-.63, b + .52, .572], 0, .066, .4, X, F); face('right', [.63, b + .52, .572], 0, .066, .4, X, F); face('he', [-.45, .95 + .14, .604], 0, .19, .1, X, F); face('ping', [.45, .95 + .14, .604], 0, .19, .1, X, F);
  for (const s of [-1, 1]) face('fu', [s * .728, b + .52, 0], 1, .15, .15, [0, 0, -s], [s, 0, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.applyMatrix4(mat(x, y, z, 1, 1, 1, 0, ry)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, shrineMat); m.receiveShadow = true; m.userData.far = 130; wide.push(m); scene.add(m);
  const [ux, uz] = at(0, z0), [fx, fz] = at(0, z0 + 1.3), pot = at(0, z0 + sm(.3)); SHRINES.push({ x: ux, z: uz, px: pot[0], pz: pot[1], y, who: 'Datuk Kong', jy: y + sm(b) + .02, d: 1.25, n: o.n, t: 0 }); const q = SHRINES[SHRINES.length - 1];
  FUN.push([fx, fz, 1.5, 'Light joss sticks for Datuk Kong', () => startPray(q)]); HOLY.push([x, z, 5]); ARRIVE.push({ n: o.n, s: o.s, x, z, r: 15, seen: 0 }); PLACE['datuk' + SHRINES.length] = [o.map, x, z + (o.dz || 12), o.town ? 1 : undefined];
}
function plantShrines(scene) {
  seeded(6868, () => {
    shrine(scene, 252.2, 220, -Math.PI / 2, 0, { pavilion: 1, town: 1, map: 'Datuk Ali Shrine', n: 'DATUK ALI SHRINE', s: 'Noordin Street Ghaut, beside the expressway' });
    /* a small deck off the last jetty, where the row of houses stops */
    box('plain', 339, -.16, 64.6, 5, .16, 4.4, '#8a6a4b'); for (const a of [-2.2, 2.2]) cyl('plain', 339 + a, -4, 66.4, .16, 4, '#5f4936', 'cyl8'); shrine(scene, 339, 64.9, Math.PI, 0, { town: 1, map: 'New Jetty shrine', n: 'NEW JETTY', s: 'Datuk Kong’s corner, at the end of the jetty' });
    const by = (x, z, e, o) => { const { q } = nearRoad(x, z), w = (q.r.w + 5.6) * e, X = q.x - q.tz * w, Z = q.z + q.tx * w, y = Math.max(0, hillH(X, Z)), ry = Math.atan2(q.tz * e, -q.tx * e); shrine(scene, X, Z, ry, y, { ...o, extra: () => { flat('ground', 0, .5, 2.6, 3, .06, '#a59c8a'); tree(-1.9, -1.3, 0, 3.2); } }); };
    by(-722, 266, -1, { map: 'Datuk Kong, Farlim', n: 'FARLIM', s: 'The Datuk Kong of the Block 4A flats' });
    by(-766, 1099, -1, { dz: -50, map: 'Datuk Kong, Sungai Ara', n: 'SUNGAI ARA', s: 'Datuk Kong by Tingkat Sungai Ara 1' });
    by(-859, 774, 1, { map: 'Datuk Kong, Tun Sardon', n: 'JALAN TUN SARDON', s: 'The Datuk Kong on the hill road to Balik Pulau' });
    by(-635, 1130, -1, { map: 'Datuk Kong, Bayan Baru', n: 'BAYAN BARU', s: 'Datuk Kong by Jalan Mayang Pasir 3' });
    by(-547, 1445, 1, { map: 'Datuk Kong, Bayan Lepas', n: 'LINTANG BAYAN LEPAS', s: 'The Datuk Kong of the factory zone' });
  });
}
let shrineT = 0;
{ const ex = penangExtras; penangExtras = s => { ex(s); later(() => plantShrines(s)); }; const st = penangStep; penangStep = dt => { st(dt); if ((shrineT -= dt) < 0) { shrineT = .5; for (const u of SHRINES) if (hyp(P.x - u.x, P.z - u.z) < 40) puff(u.px, u.jy + .24, u.pz, '#d6d2ca', .07, 2.2, rand(-.05, .05), .35, rand(-.05, .05), -.1, .35); } }; }
