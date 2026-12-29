'use strict';
/* Street-level building detail: walls with real window openings, louvred shutters that stand open, shops you can see into,
   plaster mouldings, air conditioners, pipes, cables and the clutter of a George Town five-foot way.
   Facade types follow the usual Penang groups: arched Straits Eclectic, tall louvred windows with a balustrade, and Art Deco. */

const UW = 5.6, FH = 3.65;                                   // unit width; height of the modelled part of the upper floor
const faceGeo = (() => {
  const make = holes => { const s = new THREE.Shape(); s.moveTo(-UW / 2, 0); s.lineTo(UW / 2, 0); s.lineTo(UW / 2, FH); s.lineTo(-UW / 2, FH); s.lineTo(-UW / 2, 0); for (const [x, y, w, h, arch] of holes) { const p = new THREE.Path(), r = w / 2; p.moveTo(x - r, y); p.lineTo(x - r, y + h); if (arch) p.absarc(x, y + h, r, Math.PI, 0, true); else p.lineTo(x + r, y + h); p.lineTo(x + r, y); p.lineTo(x - r, y); s.holes.push(p); } const g = new THREE.ExtrudeGeometry(s, { depth: .24, bevelEnabled: false, curveSegments: 7 }); return g; };
  return { arch: make([-1.6, 0, 1.6].map(x => [x, .62, 1.14, 2.05, 1])), tall: make([-1.62, 0, 1.62].map(x => [x, .22, 1.2, 2.7])), deco: make([[-1.35, 1.05, 2.1, 1.5], [1.35, 1.05, 2.1, 1.5]]) };
})();
const HALF = new THREE.TorusGeometry(1, .1, 5, 9, Math.PI), POST = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), VASE = new THREE.LatheGeometry([[.5, 0], [.62, .08], [.4, .18], [.95, .42], [.45, .78], [.6, .92], [.5, 1]].map(p => new THREE.Vector2(...p)), 6);
const BUD = new THREE.SphereGeometry(1, 6, 4);
const SU = (k, px, py) => [k / 8 + px / 2048, 1 - py / 512];
const patch = (k, x0, y0, x1, y1) => [...SU(k, x0, y1), ...SU(k, x1, y0)];        // atlas pixels to texture coordinates

function face(dir, m, z) {                                   // helpers working in the plane of one facade: u along it, o outwards
  const X = u => m + u * dir, Z = o => z + dir * o;
  return {
    X, Z, box: (k, u, y, o, w, h, d, c) => box(k, X(u), y, Z(o), w, h, d, c),
    quad: (k, u0, y0, u1, y1, o, uv, c) => quad(k, [X(u0), y0, Z(o)], [X(u1), y0, Z(o)], [X(u1), y1, Z(o)], [X(u0), y1, Z(o)], uv, c),
    put: (k, g, u, y, o, sx, sy, sz, c, rx = 0, rz = 0) => (coarse && g === VASE) || add(B(k), g, mat(X(u), y, Z(o), sx, sy, sz, rx, dir > 0 ? 0 : Math.PI, rz), c),
    leaf: (u, y0, y1, w, o, ang, side, uv) => {              // a shutter leaf hinged at u, opened by ang
      const du = side * Math.cos(ang) * w, dz = Math.sin(ang) * w, a = [X(u), Z(o)], b = [X(u + du), Z(o + dz)];
      const P = (p, y) => [p[0], y, p[1]], f = (p, q, t) => quad('shop', P(p, y0), P(q, y0), P(q, y1), P(p, y1), t); f(a, b, uv); f(b, a, uv);
    }
  };
}
function acUnit(x, y, z, dz, dx = 0) {
  const w = dx ? .38 : .92, d = dx ? .92 : .38; box('gloss', x + dx * .24, y, z + dz * .24, w, .66, d, '#d9dad4'); box('plain', x + dx * .24, y - .07, z + dz * .24, w * .9, .07, d * .9, '#6d6f6c');
  add(B('plain'), GEO.cyl, mat(x + dx * .44 + (dx ? 0 : -.14), y + .33, z + dz * .44 + (dx ? -.14 : 0), .25, .03, .25, dx ? 0 : Math.PI / 2, 0, dx ? Math.PI / 2 : 0), '#3c4142'); cyl('plain', x + (dx ? 0 : .4), y - 1.1, z + (dx ? .4 : 0), .025, 1.2, '#cfcabd', 'cyl8');
}
const wire = (a, b, sag, n = 6, r = .03) => { let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; beam(B('wire'), p, q, r, r, '#26282a'); p = q; } };
function stool(x, z, c) { add(B('gloss'), GEO.taper, mat(x, .22, z, .17, .44, .17), c); cyl('gloss', x, .43, z, .16, .03, shade(c, 1.12), 'cyl8'); }
function table(x, z, c) { cyl('gloss', x, .7, z, .42, .035, c); cyl('plain', x, 0, z, .035, .7, '#5b5d5c', 'cyl8'); cyl('plain', x, 0, z, .24, .04, '#5b5d5c', 'cyl8'); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; cyl('gloss', x + Math.sin(a) * .2, .735, z + Math.cos(a) * .2, .04, i ? .13 : .05, ['#a9432f', '#e8e3d6', '#6b4a2a'][i], 'cyl8'); } }
function pot(x, z, s = 1) { const c = pick2(['#a4573c', '#365a7c', '#d9d2c0', '#55614c']); add(B('gloss'), GEO.taper, mat(x, .24 * s, z, .23 * s, .48 * s, .23 * s, Math.PI), c); const g = lin(pick2(['#5f7d48', '#4f6f42', '#7a9152'])); for (let i = 0; i < 7; i++) { const a = i * 2.4, e = .32 * s; card('foliage', x + Math.sin(a) * .16 * s, (.68 + (i % 3) * .14) * s, z + Math.cos(a) * .16 * s, Math.cos(a) * e, 0, -Math.sin(a) * e, Math.sin(a) * .1, e, Math.cos(a) * .1, [Math.sin(a) * .6, .8, Math.cos(a) * .6], g); } }
function scooter(x, z, ry) { const g = carGeos('kapcai', pick2(['#a5322c', '#2c4a78', '#23272b', '#3f6b52', '#d8d4c8'])), M = mat(x, 0, z, 1, 1, 1, 0, ry); for (const k of coarse ? ['body', 'trim'] : ['body', 'trim', 'glass', 'light']) if (g[k] && g[k].attributes) add(B('gloss'), g[k], M, null); for (const q of g.wheels) coarse ? add(B('gloss'), GEO.cyl, M.clone().multiply(mat(q[0], q[1], q[2], .29, .1, .29, 0, 0, Math.PI / 2)), '#24272a') : add(B('gloss'), wheelGeo, M.clone().multiply(mat(q[0], q[1], q[2], q[4], q[3], q[3])), null); }

function shopRow(x0, z, n, dir, D = 15, bare = 0) {                            // dir +1 faces south, -1 faces north; z is the street face
  const w = UW, N = n * 7 / w, zi = z - dir * 1.9, zb = z - dir * D, lo = Math.min(zi, zb), hi = Math.max(zi, zb), mz = (z + zb) / 2; let last = -1;
  for (let i = 0; i < N; i++) {
    const a = x0 + i * w, b = a + w, m = (a + b) / 2, F = face(dir, m, z); let k = Math.floor(R() * 8); if (k === last) k = (k + 3) % 8; last = k;
    const style = pick2(['arch', 'arch', 'tall', 'tall', 'deco']), h = rr(7.9, 9.1), c = SHOP[k][0], trim = shade(c, 1.18), wall = shade(c, .86), sh = SHOP[k][3], top = 3.6 + FH;
    /* upper wall, with openings cut through it */
    add(B('plain'), faceGeo[style], mat(m, 3.6, z - dir * .24, 1, 1, 1, 0, dir > 0 ? 0 : Math.PI), c); F.box('plain', 0, top, -.12, w, h - top, .24, c); F.box('plain', 0, 3.42, -.95, w, .18, 1.9, shade(c, .7));
    for (const s of [-1, 1]) F.box('plain', s * w / 2, 3.6, -1, .14, h - 3.6, 1.8, wall);
    quad('plain', [b, 0, hi], [b, 0, lo], [b, h, lo], [b, h, hi], undefined, wall); quad('plain', [a, 0, lo], [a, 0, hi], [a, h, hi], [a, h, lo], undefined, wall);
    const open = (u, y, W, H) => F.quad('glow', u - W / 2, y, u + W / 2, y + H, -.75, undefined, R() < .5 ? '#c98f52' : '#2c2219');
    if (style === 'arch') for (const u of [-1.6, 0, 1.6]) {
      const y = 4.22, q = Math.floor(R() * 3), X0 = 29 + q * 73;
      if (R() < .45) { open(u, y, 1.14, 2.05); F.quad('shop', u - .57, y + 2.05, u + .57, y + 2.62, -.12, patch(k, X0, 50, X0 + 52, 78)); const g = rr(.35, 1.25); F.leaf(u - .57, y + .02, y + 2.03, .56, .01, g, 1, patch(k, X0, 81, X0 + 26, 203)); F.leaf(u + .57, y + .02, y + 2.03, .56, .01, g * rr(.7, 1), -1, patch(k, X0 + 26, 81, X0 + 52, 203)); }
      else F.quad('shop', u - .57, y, u + .57, y + 2.62, -.13, patch(k, X0, 50, X0 + 52, 204));
      F.put('plain', HALF, u, y + 2.05, .02, .64, .64, .9, trim); F.box('plain', u, y + 2.56, .06, .16, .28, .16, trim); F.box('plain', u, y - .12, .1, 1.42, .12, .3, trim); for (const s of [-1, 1]) { F.box('plain', u + s * .64, y, .03, .11, 2.05, .09, trim); F.box('plain', u + s * .64, y + 1.98, .05, .17, .1, .15, trim); F.box('plain', u + s * .5, y - .32, .07, .1, .2, .2, trim); }
      F.box('plain', u, 3.72, .02, 1.1, .26, .05, shade(c, 1.08));
    }
    if (style === 'tall') for (const u of [-1.62, 0, 1.62]) {
      const y = 3.82, q = Math.floor(R() * 3), X0 = 29 + q * 73;
      if (R() < .55) { open(u, y, 1.2, 2.7); const g = rr(.5, 1.4); F.leaf(u - .6, y + .02, y + 2.1, .58, .02, g, 1, patch(k, X0, 81, X0 + 26, 203)); F.leaf(u + .6, y + .02, y + 2.1, .58, .02, g * rr(.8, 1), -1, patch(k, X0 + 26, 81, X0 + 52, 203)); F.box('plain', u, y + 2.1, -.1, 1.2, .07, .1, sh); F.quad('shop', u - .6, y + 2.16, u + .6, y + 2.7, -.12, patch(k, X0, 81, X0 + 52, 108)); }
      else { F.quad('shop', u - .6, y, u + .6, y + 2.7, -.13, patch(k, X0, 81, X0 + 52, 203)); F.box('plain', u, y + 2.1, -.08, 1.2, .07, .1, shade(sh, .8)); }
      for (let e = 0; e < 5; e++) F.put('gloss', VASE, u - .46 + e * .23, y, -.02, .085, .72, .085, k % 3 ? '#4f7d6d' : '#d8d2c2'); F.box('plain', u, y + .72, -.02, 1.2, .08, .16, trim);
      F.box('plain', u, y + 2.7, .05, 1.46, .16, .2, trim); F.box('plain', u, y + 2.86, .1, 1.6, .07, .3, trim); for (let e = -2; e <= 2; e++) F.put('plain', BUD, u + e * .22, y + 3.06, .01, .08, .08, .04, trim);
    }
    if (style === 'deco') {
      for (const u of [-1.35, 1.35]) { F.quad('glow', u - 1.05, 4.65, u + 1.05, 6.15, -.4, undefined, R() < .5 ? '#d8a868' : '#33302a'); F.quad('glass', u - 1.05, 4.65, u + 1.05, 6.15, -.17, [.02, .3, .1, .36], '#8fa3a8'); for (let e = -2; e <= 2; e++) F.box('plain', u + e * .52, 4.65, -.14, .05, 1.5, .07, '#e4dfd2'); F.box('plain', u, 5.62, -.13, 2.1, .05, .07, '#e4dfd2'); F.box('plain', u, 6.22, .3, 2.4, .1, .72, trim); F.box('plain', u, 4.5, .08, 2.3, .12, .26, trim); }
      for (const y of [3.85, 4.05, 4.25, 6.62, 6.8]) F.box('plain', 0, y, .03, w - .3, .07, .1, trim); F.box('plain', 0, 3.7, .1, .34, h - 2.7, .3, trim); for (const s of [-1, 1]) F.box('plain', s * .34, 3.7, .06, .2, h - 3.2, .2, shade(c, 1.08)); F.box('plain', 0, h, -.12, 2.6, .5, .28, c); F.box('plain', 0, h + .5, -.12, 1.5, .35, .28, trim);
    }
    /* cornice, pilasters, parapet */
    if (style !== 'deco') { F.box('plain', 0, h - .52, .06, w, .12, .2, trim); F.box('plain', 0, h - .3, .16, w, .16, .42, trim); F.box('plain', 0, h - .12, .26, w, .12, .62, trim); for (let e = 0; e < 14; e++) F.box('plain', -w / 2 + (e + .5) * w / 14, h - .44, .16, .14, .14, .3, trim); if (R() < .4) { for (let e = 0; e < 11; e++) F.put('plain', VASE, -w / 2 + .5 + e * (w - 1) / 10, h, .1, .12, .62, .12, trim); F.box('plain', 0, h + .62, .1, w, .13, .3, trim); for (const s of [-1, 1]) F.box('plain', s * (w / 2 - .2), h, .1, .36, .95, .36, trim); } }
    F.box('plain', 0, 3.6, .08, w, .1, .26, trim); F.box('plain', 0, 3.42, .03, w, .1, .14, trim);
    for (const s of i ? [1] : [-1, 1]) { const u = dir * s * w / 2; F.box('plain', u, 3.6, .04, .36, h - 4.1, .18, trim); F.box('plain', u, 3.62, .08, .46, .34, .26, trim); F.box('plain', u, h - .86, .08, .46, .2, .26, trim); F.box('plain', u, 0, -.22, .42, 3.42, .42, '#ded6c4'); F.box('plain', u, 0, -.22, .56, .5, .56, '#9b9385'); F.box('plain', u, .5, -.22, .5, .08, .5, '#c9c1af'); F.box('plain', u, 3.02, -.22, .5, .08, .5, '#efe9db'); F.box('plain', u, 3.16, -.22, .58, .26, .58, '#efe9db'); }
    /* five-foot way and shop */
    quad('tile', [F.X(-w / 2), .185, F.Z(.05)], [F.X(w / 2), .185, F.Z(.05)], [F.X(w / 2), .185, F.Z(-1.9)], [F.X(-w / 2), .185, F.Z(-1.9)], [0, 0, 7, 2.4], ['#e6ddcb', '#d7c7ae', '#cfd6cf'][k % 3]);
    const W2 = 2.3, o = -1.9; F.box('plain', 0, 2.72, o, w, .72, .2, wall); for (const s of [-1, 1]) F.box('plain', s * (w / 2 + W2) / 2, 0, o, w / 2 - W2, 2.74, .2, wall);
    F.box('gloss', 0, 2.78, o + .15, 4.9, .6, .09, SHOP[k][2]); F.quad('shop', -2.4, 2.81, 2.4, 3.35, o + .205, patch(k, 14, 270, 242, 312));
    if (k % 3 !== 1) {
      const d = 3.4; quad('tile', [F.X(-W2), .19, F.Z(o)], [F.X(W2), .19, F.Z(o)], [F.X(W2), .19, F.Z(o - d)], [F.X(-W2), .19, F.Z(o - d)], [0, 0, 5, 4], '#b9a98f'); F.quad('shop', -W2, .15, W2, 2.75, o - d, patch(k, 30, 336, 226, 510));
      for (const s of [-1, 1]) { const A = [F.X(s * W2), 0, F.Z(o)], Q = [F.X(s * W2), 0, F.Z(o - d)], P = (p, y) => [p[0], y, p[2]], uv = patch(k, 34, 338, 120, 510); s < 0 ? quad('shop', P(A, .15), P(Q, .15), P(Q, 2.75), P(A, 2.75), uv) : quad('shop', P(Q, .15), P(A, .15), P(A, 2.75), P(Q, 2.75), uv); for (let e = 0; e < 3; e++) F.box('plain', s * (W2 - .04 - e * .07), .16, o + .1 + e * .02, .05, 2.5, .5, sh); }
      quad('plain', [F.X(-W2), 2.74, F.Z(o - d)], [F.X(W2), 2.74, F.Z(o - d)], [F.X(W2), 2.74, F.Z(o)], [F.X(-W2), 2.74, F.Z(o)], undefined, '#b8ad98'); F.box('glow', 0, 2.62, o - 1.2, 1.3, .05, .1, '#fff1d0'); F.box('glow', 0, 2.62, o - 2.6, 1.3, .05, .1, '#fff1d0');
      F.box('plain', -1.1, .15, o - 1, 1.5, .85, .55, '#6b4a33'); F.box('gloss', -1.1, 1, o - 1, 1.6, .06, .65, '#cfc8b8'); for (let e = 0; e < 5; e++) F.put('gloss', GEO.cyl8, -1.65 + e * .27, 1.17, o - 1, .08, .24, .08, ['#b8543a', '#d8b35a', '#5d7f6b', '#e4dcc8', '#7a4a5c'][e]);
      table(F.X(1), F.Z(o - 1.5), '#d9d2c2'); stool(F.X(1.6), F.Z(o - 1.4), '#b8402f'); stool(F.X(.5), F.Z(o - 1.8), '#b8402f');
      if (R() < .5) { const u = rr(-1.4, 1.4); table(F.X(u), F.Z(-1), pick2(['#d9d2c2', '#b9c6c6'])); const s = pick2(['#b8402f', '#2f6a8c', '#d9a53c']); stool(F.X(u + .62), F.Z(-.95), s); stool(F.X(u - .62), F.Z(-1.1), s); }
    } else { F.quad('shop', -W2, .15, W2, 2.75, o - .06, patch(k, 28, 334, 228, 510)); F.box('gloss', 0, 2.5, o + .1, W2 * 2, .26, .3, '#8d9492'); }
    F.box('glow', 0, 3.33, -1, .9, .05, .1, '#fff1d0');
    /* things people hang on and leave outside */
    if (R() < .5) { const u = pick2([-1, 1]) * (w / 2 - .45), H = rr(1.5, 2.3); F.box('gloss', u, 4, .75, .13, H, .85, shade(SHOP[k][2], .9)); F.box('plain', u, 4 + H - .1, .42, .05, .05, .7, '#33373a'); F.box('gloss', u, 4.12, .75, .15, H - .24, .7, '#d9b765'); F.box('gloss', u, 4.18, .75, .16, H - .36, .6, SHOP[k][2]); }
    if (R() < .3) { const C = pick2(['#8a3d33', '#3d6656', '#3f5873', '#b08a4c']); for (let e = 0; e < 8; e++) { const u0 = -w / 2 + .3 + e * (w - .6) / 8, u1 = u0 + (w - .6) / 8, q = e % 2 ? C : '#ded6c4', P = (u, y, o) => [F.X(u), y, F.Z(o)]; quad('road2', P(u0, 2.75, 1.05), P(u1, 2.75, 1.05), P(u1, 3.38, .05), P(u0, 3.38, .05), undefined, q); quad('road2', P(u0, 2.55, 1.05), P(u1, 2.55, 1.05), P(u1, 2.75, 1.05), P(u0, 2.75, 1.05), undefined, q); } }
    if (R() < .45) { const u = rr(-1.8, 1.8); pot(F.X(u), F.Z(.35)); if (R() < .6) pot(F.X(u + .55), F.Z(.3), .75); } if (R() < .3) F.box('gloss', rr(-2, 2), .16, .45, .5, .8, .06, '#2b2f2c');
    if (R() < .3) { const u = rr(-1.6, 1.6); for (let e = 0; e < 3; e++) F.box('gloss', u, .17 + e * .3, -1.45, .55, .28, .4, pick2(['#a83f32', '#2f5f86', '#6f7a3c'])); }
    if (R() < .38) scooter(F.X(rr(-1.8, 1.8)), F.Z(2.6), rr(-.35, .35) + (R() < .5 ? 0 : Math.PI)); if (R() < .4) acUnit(F.X(rr(-.9, .9) > 0 ? .8 : -.8), 3.72, F.Z(.02), dir);
    { const u = dir * (w / 2 - .32); add(B('plain'), POST, mat(F.X(u), 1.9 + h / 2 - .2, F.Z(.1), .05, h - 3.9, .05), '#b9b2a2'); }
    /* back lane side */
    quad('plain', [F.X(w / 2), 0, zb], [F.X(-w / 2), 0, zb], [F.X(-w / 2), h, zb], [F.X(w / 2), h, zb], undefined, shade(c, .74)); const K = face(-dir, m, zb); K.box('plain', -1.2, 0, .03, .95, 2.1, .1, sh); K.box('plain', -1.2, 2.1, .3, 1.5, .08, .7, '#7f8a86');
    for (const u of [-1.3, 1.3]) { K.box('glow', u, 4.8, .01, 1, 1.3, .08, '#d8a868'); K.box('plain', u, 4.68, .08, 1.24, .1, .24, '#cfc7b5'); K.box('plain', u, 6.1, .12, 1.24, .08, .36, '#cfc7b5'); for (let e = -2; e <= 2; e++) K.box('plain', u + e * .24, 4.8, .08, .03, 1.3, .03, '#4a4d4c'); }
    add(B('plain'), POST, mat(K.X(2.4), h / 2, K.Z(.09), .07, h, .07), '#a9a294'); add(B('plain'), POST, mat(K.X(2.2), h / 2, K.Z(.09), .04, h, .04), '#8c8578'); if (R() < .7) acUnit(K.X(.1), 3.5, K.Z(.02), -dir); if (R() < .5) acUnit(K.X(1.4), 3.4, K.Z(.02), -dir); if (R() < .4) K.box('gloss', .6, 0, .5, .6, 1.05, .6, pick2(['#3f6b52', '#2f4f6d', '#55585a']));
    /* roof */
    const rc = pick2(['#a4644c', '#96593f', '#ab7055', '#86523f']); gableEnd = wall; gable('roof', m, h, mz - dir * .2, w, 2.5, D + .6, rc); box('plain', m, h + 2.42, mz - dir * .2, w, .16, .34, shade(rc, .8)); if (R() < .6) { box('plain', m, h + 1.6, mz, w * .46, 1.25, 3, wall); box('glow', m, h + 1.85, mz + dir * 1.51, w * .36, .7, .06, '#a87a48'); gable('roof', m, h + 2.85, mz, w * .56, .8, 3.8, rc); }
    box('plain', b, h + .1, mz, .22, .7, D - 1, wall); if (R() < .35) { const X = m + rr(-1.5, 1.5), Z = mz - dir * 4.5; beam(B('plain'), [X, h, Z], [X, h + 4.2, Z], .05, .05, '#6f7476'); for (let e = 0; e < 4; e++) box('plain', X, h + 3 + e * .32, Z, 1.2 - e * .2, .03, .03, '#8d9294'); } if (R() < .3) { cyl('gloss', m + 1.2, h + 1.2, mz - dir * 5, .62, 1.3, '#3d5876'); cyl('gloss', m + 1.2, h + 2.5, mz - dir * 5, .5, .12, '#34506c'); }
  }
  gableEnd = '#d6ccb8'; solid(x0 + n * 3.5, (zi + zb) / 2, n * 7, Math.abs(zi - zb), 9);
  const L = n * 7, Y = 7.6, zp = z + dir * 3.6;              // utility poles and overhead lines
  if (!bare) for (const e of [0, .5, 1]) { const X = x0 + .4 + e * (L - .8); cyl('plain', X, 0, zp, .13, 8.4, '#7b6b58', 'taper'); box('plain', X, 7.5, zp, .12, .12, 1.5, '#6b5d4c'); box('plain', X, 6.9, zp, .12, .12, 1.1, '#6b5d4c'); for (const q of [-.6, -.2, .2, .6]) cyl('gloss', X, 7.62, zp + q, .05, .14, '#c9cfc9', 'cyl8'); if (e === .5) { cyl('gloss', X + .32, 5.7, zp, .24, .75, '#8c9391'); } solid(X, zp, .3, .3, 8.4); if (e < 1) for (const q of [-.6, -.2, .2, .6]) wire([X, Y + .15, zp + q], [X + (L - .8) / 2, Y + .15, zp + q], .34 + q * .1); wire([X, 6.7, zp], [X + (e < 1 ? 1.6 : -1.6), 4, z + dir * .1], .3, 4, .018); if (e < 1) wire([X, 6.5, zp], [X + (L - .8) / 2, 6.5, zp], .5, 6, .035); }
}

/* ---------- taller buildings: slabs, balconies, fins, plant on the roof ---------- */
tower = function (kind, x, z, w, d, h, c, y = 0) {
  sides(kind, x, y, z, w, h, d, c, 28, 28); flat('plain', x, z, w, d, y + h, '#a19b8f'); solid(x, z, w, d, y + h); const t = y + h, tr = shade(c, .93), F = 3.5;
  const rim = (Y, o, hh, col) => { box('plain', x, Y, z + d / 2 + o / 2, w + o * 2, hh, o, col); box('plain', x, Y, z - d / 2 - o / 2, w + o * 2, hh, o, col); box('plain', x + w / 2 + o / 2, Y, z, o, hh, d, col); box('plain', x - w / 2 - o / 2, Y, z, o, hh, d, col); };
  rim(t - .2, .22, 1.2, tr); for (const a of [-1, 1]) for (const b of [-1, 1]) box('plain', x + a * w / 2, y, z + b * d / 2, .7, h, .7, tr);
  if (kind === 'tower') {
    for (let Y = y + F; Y < t - 1; Y += F) rim(Y - .32, .28, .22, tr); const n = Math.max(2, Math.round(w / 7)), nd = Math.max(2, Math.round(d / 7));
    for (let i = 1; i < n; i++) for (const s of [-1, 1]) box('plain', x - w / 2 + i * w / n, y, z + s * (d / 2 + .12), .5, h, .34, tr); for (let i = 1; i < nd; i++) for (const s of [-1, 1]) box('plain', x + s * (w / 2 + .12), y, z - d / 2 + i * d / nd, .34, h, .5, tr);
    for (let i = 0; i < h / 3; i++) { const s = pick2([-1, 1]), Y = y + Math.floor(rr(1, h / F - 1)) * F + .05; if (Y < 60) acUnit(x + rr(-.42, .42) * w, Y, z + s * (d / 2 + .05), s); }
  } else if (kind === 'flat') {
    const cols = ['#a5665a', '#5f8296', '#c9a865', '#ece7da', '#6d7f5c', '#8a5a72'];
    for (let Y = y + F; Y < t - 1; Y += F) for (const s of [-1, 1]) {
      const Z = z + s * (d / 2 + .6); box('plain', x, Y - .5, Z, w, .18, 1.3, '#cfc7b6'); box('plain', x, Y - .34, z + s * (d / 2 + 1.2), w, .95, .12, c); box('plain', x, Y + .62, z + s * (d / 2 + 1.2), w, .07, .18, '#d8d1c2');
      for (let i = 0; i < 4; i++) if (R() < .5) { const X = x + rr(-.46, .46) * w; beam(B('plain'), [X, Y + .5, z + s * (d / 2 + 1.2)], [X, Y + .8, z + s * (d / 2 + 2.9)], .04, .04, '#b9ab8a'); for (let e = 0; e < 3; e++) { const q = d / 2 + 1.6 + e * .45, H = rr(.5, .85), P = [X, Y + .62 + e * .08, z + s * q]; box('road2', P[0], P[1] - H, P[2], .02, H, .38, pick2(cols)); } } if (R() < .8) acUnit(x + rr(-.45, .45) * w, Y + .75, z + s * (d / 2 + .02), s);
    }
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) box('plain', x - w / 2 + i * w / 6, y, z + s * (d / 2 + .62), .22, h, 1.25, tr);
  } else { for (let i = 0; i <= Math.round(w / 1.75); i++) for (const s of [-1, 1]) box('gloss', x - w / 2 + i * w / Math.round(w / 1.75), y, z + s * (d / 2 + .07), .1, h, .2, '#737f84'); for (let i = 0; i <= Math.round(d / 1.75); i++) for (const s of [-1, 1]) box('gloss', x + s * (w / 2 + .07), y, z - d / 2 + i * d / Math.round(d / 1.75), .2, h, .1, '#737f84'); for (let Y = y + F; Y < t; Y += F) rim(Y - .5, .1, .4, '#5d686d'); }
  box('plain', x, t, z, w * .3, 3.2, d * .34, tr); box('plain', x, t + 3.2, z, w * .33, .25, d * .38, '#bdb6a7'); box('plain', x + w * .15 + .03, t, z, .1, 2.1, 1, '#54605f');
  for (let i = 0; i < 3; i++) { cyl('gloss', x - w * .36 + i * 1.9, t + .5, z - d * .3, .8, 1.7, '#d3d4ce'); cyl('gloss', x - w * .36 + i * 1.9, t + 2.2, z - d * .3, .6, .16, '#bfc1bb'); } for (let i = 0; i < 4; i++) box('gloss', x + w * .24 + (i % 2) * 1.8, t, z + d * .1 + (i >> 1) * 1.7, 1.4, 1.1, 1.2, '#a9b0ae');
  beam(B('plain'), [x - w * .1, t + 3.2, z], [x - w * .1, t + 9, z], .09, .09, '#8a9092'); for (let i = 0; i < 3; i++) box('plain', x - w * .1, t + 6 + i, z, 1.1 - i * .25, .05, .05, '#8a9092');
};

/* ---------- landmark close-up detail ---------- */
{
  const wrapB = (k, f) => { const o = BUILD[k]; BUILD[k] = (x, z) => { o(x, z); f(x, z); }; };
  wrapB('B', (x, z) => {                                     // Blue Mansion: louvred windows, eaves brackets, courtyard paving
    const F = face(1, x, z + 9), w = '#f3ecd9'; for (let i = -4; i <= 4; i++) for (const y of [1, 5]) { const u = i * 3.2; for (const s of [-1, 1]) { const g = rr(.5, 1.3); F.leaf(u + s * .75, y, y + 2.3, .7, .1, g, -s, patch(3, 29, 81, 55, 203)); F.box('plain', u + s * .82, y, .1, .12, 2.4, .16, w); } F.box('plain', u, y + 2.35, .14, 1.9, .16, .28, w); F.box('plain', u, y - .14, .16, 1.9, .14, .32, w); F.put('plain', HALF, u, y + 2.5, .08, .8, .42, .8, w); }
    for (let i = -14; i <= 14; i++) F.box('plain', i * 1.18, 7.9, .5, .16, .5, 1, '#c8b88c'); for (let i = -4; i <= 4; i++) { F.box('plain', i * 3.6, 7.15, 2, .7, .28, .7, w); F.box('plain', i * 3.6, 0, 2, .66, .4, .66, '#a89f8e'); for (let e = 0; e < 6 && i < 4; e++) F.put('gloss', VASE, i * 3.6 + .55 + e * .5, 4.2, 2.2, .11, .75, .11, '#4f7d6d'); if (i < 4) F.box('plain', i * 3.6 + 1.8, 4.95, 2.2, 3.4, .1, .22, w); }
    for (const s of [-1, 1]) { const S = face(1, x + s * 20, z + 15); for (const u of [-2.4, 0, 2.4]) for (const y of [.9, 4.4]) { S.quad('shop', u - .6, y, u + .6, y + 2.2, .06, patch(3, 29, 81, 81, 203)); S.box('plain', u, y + 2.2, .1, 1.5, .14, .26, w); S.box('plain', u, y - .12, .1, 1.5, .12, .26, w); } S.box('plain', 0, 3.7, .06, 9.2, .2, .2, w); S.box('plain', 0, 7.2, .1, 9.4, .24, .3, w); } quad('tile', [x - 15, .19, z + 29], [x + 15, .19, z + 29], [x + 15, .19, z + 12.5], [x - 15, .19, z + 12.5], [0, 0, 22, 12], '#c9b293'); for (const s of [-6, 6]) for (let i = 0; i < 3; i++) pot(x + s, z + 15 + i * 5, 1.5);
  });
  wrapB('Q', (x, z) => {                                     // mosque: arches, parapet battlements, minaret bands
    const w = '#fff6e0'; for (const s of [-1, 1]) { const F = face(s, x, z + s * 14.1); for (let i = -4; i <= 4; i++) { F.put('plain', HALF, i * 3.6, 5.2, .06, 1, 1.25, 1.4, w); for (const e of [-1, 1]) F.box('plain', i * 3.6 + e, 1, .08, .18, 4.2, .2, w); F.box('plain', i * 3.6, 6.8, .06, .3, .3, .16, '#d2b06a'); } for (let i = -17; i <= 17; i++) { F.box('plain', i, 8.8, .2, .55, .7, .3, w); F.put('plain', GEO.cone4, i, 9.66, .2, .4, .34, .24, w); } F.box('plain', 0, 7.5, .2, 35, .2, .4, w); }
    for (const Y of [3, 6.5, 10, 13, 18, 20.5]) box('plain', x + 23, Y, z + 18, 5.35, .22, 5.35, w); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const Y of [7.6, 16.4, 18.8]) { box('glow', x + 23 + a * 2.52, Y, z + 18 + b * 2.52, a ? .06 : .9, 1.5, a ? .9 : .06, '#d9b070'); add(B('plain'), HALF, mat(x + 23 + a * 2.54, Y + 1.5, z + 18 + b * 2.54, .5, .55, .8, 0, a ? Math.PI / 2 : 0), w); }
  });
  wrapB('R', (x, z) => { for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) { const X = x + i * 19, Z = z + s * 17; acUnit(X + 3.4, 2.4, Z + s * 5.1, s); cyl('gloss', X - 3, 5.2, Z - 2, .6, 1.2, '#3d5876'); pot(X - 1.6, Z + 6, 1.3); pot(X + 1.7, Z + 6.1, 1); for (const e of [-1, 1]) { box('plain', X + e * 3.4, 0, Z + s * 12.2, 4, 1.1, .2, '#d8cfbd'); for (let q = 0; q < 8; q++) box('plain', X + e * 3.4 - 1.8 + q * .5, 1.1, Z + s * 12.2, .05, .6, .05, '#3c4442'); } if (R() < .5) scooter(X + rr(-2, 2), Z + s * 8, rr(0, 6)); } });
  wrapB('W', (x, z) => { for (let i = 0; i < 6; i++) { const X = x - 20 + (i % 3) * 20, Z = z + (i < 3 ? -20 : 14); cyl('gloss', X - 4.6, 0, Z - .4, .22, .85, '#4c7a62'); cyl('gloss', X - 4.6, 0, Z + .2, .22, .85, '#b0a23c'); add(B('plain'), GEO.sph, mat(X - 2, 1.24, Z + .3, .48, .16, .48), '#2a2c2d'); box('gloss', X, 1.1, Z + .95, 7.6, .04, .4, '#aeb4b4'); box('gloss', X + 2, 1.14, Z + .9, 2.4, .5, .5, '#c9d2d2'); for (let e = 0; e < 6; e++) cyl('gloss', X - .6 + e * .28, 1.14, Z + .9, .09, .2, pick2(['#b8543a', '#d8b35a', '#5d7f6b', '#e4dcc8']), 'cyl8'); for (let e = 0; e < 5; e++) box('gloss', X - 3 + e * 1.5, 2.3, Z - 1.42, 1.2, .7, .05, pick2(['#a83f32', '#d9b04a', '#2f5f86', '#e8e2d2'])); } for (let i = 0; i < 12; i++) { const X = x - 22 + (i % 6) * 9, Z = z - 8 + Math.floor(i / 6) * 10; for (let e = 0; e < 3; e++) { const a = e * 2 + i; cyl('gloss', X + Math.sin(a) * .5, .8, Z + Math.cos(a) * .5, e ? .15 : .05, e ? .03 : .2, e ? '#e9e4d8' : '#8a4a2a', 'cyl8'); } if (i % 4 === 1) { cyl('plain', X, .8, Z, .035, 1.9, '#d8d4ca', 'cyl8'); add(B('roof'), GEO.cone, mat(X, 2.85, Z, 1.7, .55, 1.7), pick2(['#b8503f', '#3f6f86', '#4f7d5c'])); } } });
}

/* ---------- surface data: which parts are glass, and a tile pattern ---------- */
function sheen(kind) {                                       // green = roughness, blue = metalness
  return canvas(kind === 'shop' ? 1024 : 512, kind === 'shop' ? 256 : 512, (g, W, H) => { g.fillStyle = 'rgb(0,228,0)'; g.fillRect(0, 0, W, H); if (kind === 'shop') return; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgb(0,28,150)'; g.fillRect(i * 64 + 9, j * 64 + 14, 46, 33); } });
}
const tileTex = () => canvas(256, 256, g => { g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, 256, 256); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(x * 128 + 64, y * 128 + 64); g.fillStyle = (x + y) % 2 ? '#c9b79a' : '#e2d8c3'; g.fillRect(-62, -62, 124, 124); g.fillStyle = '#7d5a4a'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, 14, 50, 50); g.quadraticCurveTo(14, 26, 0, 0); g.fill(); g.beginPath(); g.arc(62, 62, 20, Math.PI, Math.PI * 1.5); g.lineTo(62, 62); g.fill(); } g.fillStyle = '#4f6f6c'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -30, 7, 18, 0, 0, 7); g.fill(); } g.fillStyle = '#b98a4a'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore(); } g.strokeStyle = 'rgba(70,60,48,.55)'; g.lineWidth = 3; for (const q of [0, 128, 256]) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q, 256); g.moveTo(0, q); g.lineTo(256, q); g.stroke(); } });
const RELIEF = `{float dn=length(vViewPosition);float fd=1.-smoothstep(9.,34.,dn);float hb=0.;if(fd>0.){vec2 q=vec2(vW.x+vW.z,vW.y);hb=ns(q*5.)*.010+ns(q*19.+vW.x)*.004+ns(q*61.)*.0014*(1.-smoothstep(4.,12.,dn));}vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),qa=cross(sy,normal),qb=cross(normal,sx);float dt=dot(sx,qa);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hb)*qa+dFdy(hb)*qb)*fd);}`;
