'use strict';
/* Two real George Town streets, rebuilt after their real layout.
   Jalan Transfer: the Dato Koyah shrine (South Indian style: corner towers, one large dome with a ring of small ones),
   the roti canai stalls and their row of tables in front of it, an old empty warehouse next door.
   Armenian Street: runs from the Acheen Street side to Beach Street. Clan temples at the west end, two-storey shophouses, wall art. */
function onionDome(x, y, z, r, c) { cyl('plain', x, y, z, r * .94, r * .4, '#efe9da'); ball('plain', x, y + r * .7, z, r, c, 1.05); cyl('plain', x, y + r * 1.65, z, r * .12, r * .7, '#d8b04a', 'cone'); }
BUILD[8] = (x, z) => calmSeed(() => {
  const W = '#ece5d2', G = '#4f7f5e', T = '#d9ceb2';
  flat('ground', x, z, 62, 62, .17, '#a59c8b'); shopRow(x - 28, z - 28, 8, -1); shopRow(x - 28, z + 28, 5.59, 1);
  /* the shrine */
  const X = x + 13, Z = z; box('plain', X, .17, Z, 14, .6, 14, '#c3bbab'); box('plain', X, .77, Z, 11, 5, 11, W); solid(X, Z, 14, 14, 7); box('plain', X, 5.6, Z, 11.8, .4, 11.8, T); box('plain', X, 6, Z, 11, .7, 11, W);
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const u = i * 3.1; box('glow', X + s * 5.52, 1.3, Z + u, .06, 2.4, 1.5, i || s < 0 ? '#5a4632' : '#c98f52'); add(B('glow'), GEO.cyl, mat(X + s * 5.52, 3.7, Z + u, .75, .06, .75, 0, 0, Math.PI / 2), i || s < 0 ? '#5a4632' : '#c98f52'); box('plain', X + s * 5.6, 1.1, Z + u - .95, .2, 3.6, .18, G); box('plain', X + s * 5.6, 1.1, Z + u + .95, .2, 3.6, .18, G); box('plain', X + s * 5.6, 4.7, Z + u, .24, .16, 2.2, G); box('glow', X + u, 1.3, Z + s * 5.52, 1.5, 2.6, .06, '#5a4632'); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const p = X + a * 5.4, q = Z + b * 5.4; box('plain', p, .77, q, 1.5, 7.4, 1.5, W); for (const h of [3.2, 5.7, 7.6]) box('plain', p, h, q, 1.8, .2, 1.8, G); onionDome(p, 8.1, q, .85, G); }
  cyl('plain', X, 6.7, Z, 3.4, 1.5, W); cyl('plain', X, 8.1, Z, 3.6, .2, T); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; onionDome(X + Math.sin(a) * 4.2, 6.7, Z + Math.cos(a) * 4.2, .42, G); } onionDome(X, 8.2, Z, 3.1, G);
  for (let i = 0; i < 3; i++) box('plain', X + 7.3 + i * .4, 0, Z, .4, .72 - i * .2, 4, '#b3ab9b');
  /* wall along the road, with the gate */
  const L = x + 27.1, gate = -117.3; for (const [a, b] of [[-131.6, gate - 1.7], [gate + 1.7, -107.2]]) { const m = (a + b) / 2, w = b - a; box('plain', L, 0, m, .3, 2, w, W); box('plain', L, 2, m, .46, .16, w, G); solid(L, m, .3, w, 2.3); for (let i = 0; i < w - .5; i += .8) box('plain', L + .16, 1.35, a + .5 + i, .02, .4, .34, T); }
  for (const s of [-1, 1]) { const q = gate + s * 1.7; box('plain', L, 0, q, .7, 3.2, .7, W); box('plain', L, 3.2, q, .9, .2, .9, G); onionDome(L, 3.4, q, .3, G); solid(L, q, .7, .7, 3); } box('plain', L, 3, gate, .3, .5, 3, G); sign('MAKAM DATO KOYAH', L + .2, 3.95, gate, 4, .75, Math.PI / 2, '#f3ecd9', '#1f5a3c');
  tree(x + 23, z - 9.5, 0, 3.4); tree(x + 3, z + 10, 0, 3); for (let i = 0; i < 4; i++) pot(x + 24, z + 6 + i * 1.3);
  /* the concrete block built right behind it */
  box('plain', x - 13, 0, z, 22, 7.6, 22, '#c9c1b0'); solid(x - 13, z, 22, 22, 8); box('plain', x - 13, 7.6, z, 22.6, .4, 22.6, '#a9a292'); for (let i = -2; i <= 2; i++) for (const y of [1.2, 4.6]) { box('glass', x - 1.95, y, z + i * 4, .08, 1.5, 2.2, '#7f9296'); box('plain', x - 1.8, y - .12, z + i * 4, .3, .12, 2.5, '#e2dac8'); }
  /* the empty warehouse next door */
  const Q = x + 19.8, S = z + 20.5, old = '#a8977c'; box('plain', Q, 0, S, 15.6, 6.6, 15, old); solid(Q, S, 15.6, 15, 9); gableEnd = old; gable('roof', Q, 6.6, S, 16.4, 2.8, 15.6, '#7d5a48');
  const F = Q + 7.84; for (let i = 0; i < 9; i++) box('plain', F, rr(0, 5), S + rr(-6.8, 6.8), .03, rr(.5, 1.6), rr(.6, 2), pick2(['#8f7f68', '#b9a98c', '#94694f'])); box('plain', F, .1, S, .1, 3.6, 3.6, '#5b4a3a'); for (let i = 0; i < 5; i++) box('plain', F + .08, .5 + i * .68, S, .06, .24, 3.8, '#8a6f52'); for (const s of [-1, 1]) { box('plain', F, 1.8, S + s * 4.9, .1, 1.6, 1.7, '#3a3029'); for (let i = 0; i < 3; i++) box('plain', F + .08, 1.95 + i * .5, S + s * 4.9, .05, .18, 1.9, '#8a6f52'); } for (let i = 0; i < 16; i++) ball('foliage', F + .1, rr(3.8, 6.6), S + rr(-7, 7), rr(.25, .6), pick2(['#5f7d48', '#4f6f42', '#6f8a4a']));
});
BUILD[9] = (x, z) => calmSeed(() => {
  shopRow(x - 28, z - 28, 8, -1); shopRow(x - 28, z + 28, 8, 1); flat('ground', x, z, 60, 26, .17, '#a39a8b');
  /* both sides of the street; the gap is a small court, so the wall painting behind stays in view */
  shopRow(x - 28, z - 7, 3.19, 1, 6); shopRow(x + 5.6, z - 7, 3.19, 1, 6); shopRow(x - 16.8, z + 7, 6.39, -1, 6);
  flat('ground', x, z, 64, 7.4, .185, '#5f6163'); for (const s of [-1, 1]) flat('ground', x, z + s * 3.8, 64, .3, .195, '#b8b0a0'); flat('ground', x, z - 9.8, 11, 5.4, .19, '#b98f6c');
  /* the clan temple at the Acheen Street end */
  const T = x - 22.4, Z = z + 10.2; box('plain', T, .17, Z, 10.8, .4, 6.4, '#a59d8e'); box('gloss', T, .57, Z + 1, 10.4, 4.8, 4, '#8a2f24'); solid(T, Z + 1, 10.8, 4.4, 7); for (const s of [-1, 1]) { box('plain', T + s * 5.2, .57, Z, .5, 5, 6, '#e4d8be'); solid(T + s * 5.2, Z, .5, 6, 6); cyl('gloss', T + s * 2.2, .57, Z - 2.6, .24, 4.6, '#b3261e'); ball('lantern', T + s * 3.4, 4, Z - 2.7, .38, '#e2402f', .85); } box('gloss', T, .6, Z - 1.05, 2.4, 3.2, .1, '#2a1a14'); for (const s of [-.6, .6]) box('gloss', T + s, .6, Z - 1.12, 1.1, 3.1, .08, '#c23a2a'); box('gloss', T, 4.9, Z - 2.7, 10.2, .5, .3, '#2b4a42'); for (let i = -5; i <= 5; i++) box('gloss', T + i * .9, 5, Z - 2.88, .5, .3, .05, i % 2 ? '#d8b04a' : '#a03a2a');
  const R_ = sweepRoof(T, 5.5, Z, 11.4, 2.3, 7.4, 1.1, '#b46a35'); dragon(R_, -.7, -.12, Z, '#3f7d6b'); dragon(R_, .7, .12, Z, '#3f7d6b'); sign('慈濟宮', T, 4.35, Z - 2.95, 2.8, .7, Math.PI, '#1a1a1a', '#e2b850'); sign('CHOO CHAY KEONG', T, 3.75, Z - 2.95, 3.4, .4, Math.PI, '#1a1a1a', '#e2b850'); cyl('gloss', T, .57, Z - 2.2, .32, .7, '#7a6234');
  /* boards that stick out over the five-foot way, readable as you walk */
  for (const [t, u, s, c, f] of [['葉公司  YAP KONGSI', -14, 1, '#1f4f3c', '#f0d9a0'], ['BATIK', 2, 1, '#6b3a5c', '#f6e6cf'], ['GALLERY', 13, 1, '#26343a', '#ffffff'], ['SUN YAT SEN MUSEUM', -25, -1, '#5e1f18', '#f0d9a0'], ['KOPI', -12, -1, '#7a4a2c', '#fff3d6'], ['POSTCARDS', 11, -1, '#2f6a8c', '#ffffff'], ['ANTIQUES', 22, -1, '#4a3a2a', '#f0d9a0']]) for (const r of [-1, 1]) sign(t, x + u + r * .05, 4.1, z + s * 6.1, 1.9, .75, r * Math.PI / 2, c, f);
  for (const s of [-1, 1]) { cyl('plain', x + s * 29.6, 0, z - 5.4, .05, 2.9, '#8d9294', 'cyl8'); for (const r of [-1, 1]) sign('LEBUH ARMENIAN', x + s * 29.6 + r * .05, 2.75, z - 5.4, 2.6, .55, r * Math.PI / 2, '#14623a', '#ffffff'); }
  /* a line drawing in steel rod on the side wall of the court: a trishaw */
  { const X = x - 5.52, P = (u, y) => [X, y, z - 9.4 + u], rod = (a, b) => beam(B('gloss'), P(...a), P(...b), .035, .035, '#1c1e20'), ring_ = (u, y, r) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6; rod([u + Math.sin(a) * r, y + Math.cos(a) * r], [u + Math.sin(b) * r, y + Math.cos(b) * r]); } }; ring_(-1.1, 1.7, .42); ring_(1.1, 1.7, .42); ring_(1.05, 3.3, .22); for (const [a, b] of [[[-1.1, 1.7], [-.2, 2.1]], [[-.2, 2.1], [1.1, 1.7]], [[-1.5, 2.1], [-.4, 2.1]], [[-1.5, 2.1], [-1.6, 3]], [[-1.6, 3], [-.5, 3.1]], [[1.05, 3.08], [.95, 2.4]], [[.95, 2.4], [.5, 1.7]], [[1, 2.8], [.2, 2.6]], [[.2, 2.6], [.1, 2.1]]]) rod(a, b); }
  /* street life */
  for (const [u, s, c] of [[-7.5, 1, '#c0392b'], [8, 1, '#2f6a8c'], [17, -1, '#d9a53c']]) { const X = x + u, q = z + s * 5; box('plain', X, .17, q, 2, .8, .8, '#8a5d3a'); for (let i = 0; i < 10; i++) box('gloss', X - .8 + (i % 5) * .4, .97, q - .2 + (i >> 1 > 2 ? .4 : 0), .3, .05 + (i % 3) * .06, .26, pick2(['#b8543a', '#d8b35a', '#5d7f6b', '#e4dcc8', '#7a4a5c', '#2f6a8c'])); cyl('plain', X, .17, q + s * .5, .04, 2.3, '#e8e2d2', 'cyl8'); add(B('roof'), GEO.cone, mat(X, 2.6, q, 1.4, .5, 1.4), c); solid(X, q, 2, .8, 1.2); }
  for (const u of [-18, 4, 24]) scooter(x + u, z + (u > 0 ? -4.9 : 4.9), Math.PI / 2 + rr(-.2, .2)); for (const u of [-4, -2.6, 2.8, 4.2]) pot(x + u, z - 7.6, 1.2);
  for (let i = -5; i <= 5; i++) { const X = x + i * 5; if (i < 5) wire([X, 6.6, z + (i % 2 ? 6.8 : -6.8)], [X + 5, 6.6, z + (i % 2 ? -6.8 : 6.8)], .5, 6, .015); ball('lantern', X + 2.5, 5.9, z, .3, i % 2 ? '#e2402f' : '#f0b44a', .85); }
});
