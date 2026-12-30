'use strict';
/* World: helpers, textures, terrain, roads, landmarks, sky and sea.
   Units are metres. +x is east, +z is south. A heading h faces (sin h, cos h). */

const coarse = matchMedia('(pointer:coarse)').matches;
/* phones: the same shape with nearby corners joined, for things too far away to tell. Only the list of triangles is new, so it costs little memory */
function thin(g, cell, soft) {
  const { position: P, normal: N, uv: U, tint: T, color: C } = g.attributes, seen = new Map(), to = new Uint32Array(P.count), I = g.index ? g.index.array : null, n = I ? I.length : P.count, out = [], r = v => Math.round(v / cell), unit = a => a && a.normalized ? (a.array instanceof Int8Array ? 127 : a.array instanceof Uint16Array ? 65535 : 255) : 1, nu = unit(N), uu = unit(U);
  for (let i = 0; i < P.count; i++) { const k = [r(P.getX(i)), r(P.getY(i)), r(P.getZ(i)), ...(soft ? [] : [Math.round(N.getX(i) / nu * .8), Math.round(N.getY(i) / nu * .8), Math.round(N.getZ(i) / nu * .8)]), U ? Math.round(U.getX(i) / uu * 6) + '/' + Math.round(U.getY(i) / uu * 6) : 0, T ? T.getX(i) : 0, C ? Math.round(C.getX(i) * 12) + '/' + Math.round(C.getY(i) * 12) + '/' + Math.round(C.getZ(i) * 12) : 0].join(); let q = seen.get(k); if (q === undefined) seen.set(k, q = i); to[i] = q; }
  for (let i = 0; i < n; i += 3) { const a = to[I ? I[i] : i], b = to[I ? I[i + 1] : i + 1], c = to[I ? I[i + 2] : i + 2]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const o = new THREE.BufferGeometry(); for (const a in g.attributes) o.setAttribute(a, g.attributes[a]); o.setIndex(out); if (g.morphAttributes.position) { o.morphAttributes.position = g.morphAttributes.position; o.morphTargetsRelative = g.morphTargetsRelative; } o.boundingSphere = g.boundingSphere; return o;
}
const smallCanvas = (w, h, f) => coarse ? canvas(w / 2, h / 2, g => { g.scale(.5, .5); f(g, w, h); }) : canvas(w, h, f);   // a picture at half size on phones
{ const C = THREE.ShaderChunk; C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('bvec4 inFrustumVec = bvec4 ( shadowCoord.x >= 0.0, shadowCoord.x <= 1.0, shadowCoord.y >= 0.0, shadowCoord.y <= 1.0 );', 'bvec4 inFrustumVec = bvec4 ( shadowCoord.x >= 0.004, shadowCoord.x <= 0.996, shadowCoord.y >= 0.004, shadowCoord.y <= 0.996 );'); }   // drop the unreliable rim of the shadow map
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const hyp = Math.hypot;
let seed = 4242;
const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;   // repeatable, so the city is always the same
const rr = (a, b) => a + R() * (b - a);
const lin = c => new THREE.Color(c).convertSRGBToLinear();

/* ---------- geometry batching: everything static becomes a few big meshes ---------- */
const newBatch = () => ({ p: [], n: [], u: [], c: [] });
const batches = {};
/* The city is first written down as a list of shapes, which is quick and small. js/areas.js turns the shapes near the player into
   real geometry and lets go of the ones left behind. One shape is SHAPE_N numbers:
   kind 0, four corners: 12 for the corners, 3 colour, 4 picture corners, 3 normal (all zero: work it out)
   kind n, a copy of SHAPES[n]: 12 for the top three rows of its matrix, 3 colour (first one -1: use the shape's own), 2 picture scale */
const SHAPE_N = 22, SHAPES = [null], shapeId = new Map(), idOf = geo => { let i = shapeId.get(geo); if (!i) { i = SHAPES.length; SHAPES.push(geo); shapeId.set(geo, i); } return i; };
class ShapeList {
  constructor() { this.n = 0; this.f = new Float64Array(SHAPE_N * 64); this.g = new Uint16Array(64); }
  next(id) { if (this.n === this.g.length) { const f = new Float64Array(this.f.length * 2), g = new Uint16Array(this.g.length * 2); f.set(this.f); g.set(this.g); this.f = f; this.g = g; } this.g[this.n] = id; return this.n++ * SHAPE_N; }
  corners(a, b, c, d, col, u0, v0, u1, v1, nx = 0, ny = 0, nz = 0) { const o = this.next(0); this.f.set([a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], col.r, col.g, col.b, u0, v0, u1, v1, nx, ny, nz], o); }
  copy(geo, m, color, us, vs) { const o = this.next(idOf(geo)), e = m.elements, c = color && lin(color); this.f.set([e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14], c ? c.r : geo.attributes.color ? -1 : 1, c ? c.g : 1, c ? c.b : 1, us, vs], o); }
  /* moves every shape from number i on: scaled by k, turned by ry, then shifted */
  move(i, x, y, z, ry = 0, k = 1) {
    const S = Math.sin(ry) * k, K = Math.cos(ry) * k, f = this.f; for (; i < this.n; i++) { const o = i * SHAPE_N;
      if (this.g[i]) { for (let e = 0; e < 4; e++) { const a = f[o + e], c = f[o + 8 + e]; f[o + e] = a * K + c * S; f[o + 4 + e] *= k; f[o + 8 + e] = -a * S + c * K; } f[o + 3] += x; f[o + 7] += y; f[o + 11] += z; }
      else { for (let e = 0; e < 12; e += 3) { const a = f[o + e], c = f[o + e + 2]; f[o + e] = x + a * K + c * S; f[o + e + 1] = f[o + e + 1] * k + y; f[o + e + 2] = z - a * S + c * K; } const a = f[o + 19], c = f[o + 21]; f[o + 19] = a * K + c * S; f[o + 21] = -a * S + c * K; } }
  }
}
const B = k => batches[k] || (batches[k] = new ShapeList());
const _v = new THREE.Vector3(), _nm = new THREE.Matrix3();
function add(b, geo, m, color, us = 1, vs = 1) {
  if (b.corners) { b.copy(geo, m, color, us, vs); return; }
  const g = geo.index ? (geo._flat || (geo._flat = geo.toNonIndexed())) : geo;
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = color ? null : g.attributes.color, c = lin(color || '#fff');
  _nm.getNormalMatrix(m);
  for (let i = 0; i < P.count; i++) {
    _v.fromBufferAttribute(P, i).applyMatrix4(m); b.p.push(_v.x, _v.y, _v.z);
    _v.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); b.n.push(_v.x, _v.y, _v.z);
    b.u.push(U ? U.getX(i) * us : 0, U ? U.getY(i) * vs : 0); C ? b.c.push(C.getX(i), C.getY(i), C.getZ(i)) : b.c.push(c.r, c.g, c.b);
  }
}
const blocks = [], wide = [];
function toGeo(b) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
  return g;
}
/* the same shape in far less memory: shared corners, small number formats, and nothing kept in memory once the graphics card has it */
const packed = [];
function dropCopy() { this.array = null; }
const free = a => (a.onUpload(dropCopy), a);      // outside packGeo, or every mesh would keep its raw lists alive
function packGeo(b, m) {
  const N = b.p.length / 3, uv = !!(m && m.map), P = new Float32Array(b.p), ix = new Uint32Array(N), keep = []; let n = 0; const same = (i, j) => { for (let e = 0; e < 3; e++) if (P[i * 3 + e] !== P[j * 3 + e] || b.n[i * 3 + e] !== b.n[j * 3 + e] || b.c[i * 3 + e] !== b.c[j * 3 + e]) return false; return !uv || (b.u[i * 2] === b.u[j * 2] && b.u[i * 2 + 1] === b.u[j * 2 + 1]); };
  for (let i = 0; i < N; i++) { let f = -1; for (let k = n - 1, e = Math.max(0, n - 10); k >= e; k--) if (same(i, keep[k])) { f = k; break; } if (f < 0) { f = n++; keep.push(i); } ix[i] = f; }
  const p = new Float32Array(n * 3), o = new Int8Array(n * 4), c = new Uint16Array(n * 4), u = uv && new Float32Array(n * 2); for (let k = 0; k < n; k++) { const i = keep[k]; for (let e = 0; e < 3; e++) { p[k * 3 + e] = P[i * 3 + e]; o[k * 4 + e] = Math.round(clamp(b.n[i * 3 + e], -1, 1) * 127); c[k * 4 + e] = Math.round(clamp(b.c[i * 3 + e], 0, 1) * 65535); } if (uv) { u[k * 2] = b.u[i * 2]; u[k * 2 + 1] = b.u[i * 2 + 1]; } }
  const g = new THREE.BufferGeometry(), cb = free(new THREE.InterleavedBuffer(c, 4)); g.setAttribute('position', free(new THREE.BufferAttribute(p, 3))); g.setAttribute('normal', free(new THREE.BufferAttribute(o, 4, true))); g.setAttribute('color', new THREE.InterleavedBufferAttribute(cb, 3, 0, true)); if (uv) g.setAttribute('uv', free(new THREE.BufferAttribute(u, 2))); g.setIndex(free(new THREE.BufferAttribute(n > 65535 ? ix : new Uint16Array(ix), 1))); packed.push(g); return g;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const mat = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone().setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  cone: new THREE.ConeGeometry(1, 1, 8), cone4: new THREE.ConeGeometry(1, 1, 4), sph: new THREE.SphereGeometry(1, 12, 9),
  ico: new THREE.IcosahedronGeometry(1, 1), taper: new THREE.CylinderGeometry(.7, 1, 1, 8)
};
// y is the bottom of the shape
const box = (k, x, y, z, w, h, d, c, ry = 0) => add(B(k), GEO.box, mat(x, y + h / 2, z, w, h, d, 0, ry), c);
const cyl = (k, x, y, z, r, h, c, g = 'cyl') => add(B(k), GEO[g], mat(x, y + h / 2, z, r, h, r), c);
const ball = (k, x, y, z, r, c, sy = 1) => add(B(k), GEO.sph, mat(x, y, z, r, r * sy, r), c);
function quad(k, a, b, c, d, uv = [0, 0, 1, 1], col = '#fff') {
  B(k).corners(a, b, c, d, lin(col), uv[0], uv[1], uv[2], uv[3]);
}
const flat = (k, x, z, w, d, y, c) => quad(k, [x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], undefined, c);
function sides(k, x, y, z, w, h, d, c, us, vs) {
  const X = w / 2, Z = d / 2, t = y + h, u = w / us, u2 = d / us, v = h / vs;
  quad(k, [x - X, y, z + Z], [x + X, y, z + Z], [x + X, t, z + Z], [x - X, t, z + Z], [0, 0, u, v], c);
  quad(k, [x + X, y, z - Z], [x - X, y, z - Z], [x - X, t, z - Z], [x + X, t, z - Z], [0, 0, u, v], c);
  quad(k, [x + X, y, z + Z], [x + X, y, z - Z], [x + X, t, z - Z], [x + X, t, z + Z], [0, 0, u2, v], c);
  quad(k, [x - X, y, z - Z], [x - X, y, z + Z], [x - X, t, z + Z], [x - X, t, z - Z], [0, 0, u2, v], c);
}
// gable roof, ridge along x (or along z if turn)
let gableEnd = '#d6ccb8';
function gable(k, x, y, z, w, h, d, c, turn) {
  const f = (a, b, e) => turn ? [x + e, b, z - a] : [x + a, b, z + e], X = (turn ? d : w) / 2, Z = (turn ? w : d) / 2, t = y + h;
  const uv = [0, 0, X / 1.5, hyp(Z, h) / 2.4], end = gableEnd;
  quad(k, f(-X, y, Z), f(X, y, Z), f(X, t, 0), f(-X, t, 0), uv, c); quad(k, f(X, y, -Z), f(-X, y, -Z), f(-X, t, 0), f(X, t, 0), uv, c);
  quad('plain', f(X, y, Z), f(X, y, -Z), f(X, t, 0), f(X, t, 0), undefined, end); quad('plain', f(-X, y, -Z), f(-X, y, Z), f(-X, t, 0), f(-X, t, 0), undefined, end);
}

/* ---------- solid things ---------- */
const CELL = 20, hash = new Map();
let OFF = null;                                              // set while a building is being placed somewhere else, at any angle
function solid(x, z, w, d, h = 60, y = -5) {
  let a = 0; if (OFF) { if (OFF.k) { x *= OFF.k; z = z * OFF.k + OFF.kz; w *= OFF.k; d *= OFF.k; h *= OFF.k; } const S = Math.sin(OFF.ry), K = Math.cos(OFF.ry); [x, z] = [OFF.x + x * K + z * S, OFF.z - x * S + z * K]; h += OFF.y; y += OFF.y; const q = Math.round(OFF.ry / (Math.PI / 2)); if (Math.abs(OFF.ry - q * Math.PI / 2) < .02) { if (q % 2) [w, d] = [d, w]; } else a = OFF.ry; }
  const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: h }; let ex = w / 2, ez = d / 2; if (a) { const S = Math.sin(a), K = Math.cos(a); ex = Math.abs(K) * w / 2 + Math.abs(S) * d / 2; ez = Math.abs(S) * w / 2 + Math.abs(K) * d / 2; Object.assign(s, { a, cx: x, cz: z, S, K, x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2 }); }
  for (let i = Math.floor((x - ex - 3) / CELL); i <= Math.floor((x + ex + 3) / CELL); i++)
    for (let j = Math.floor((z - ez - 3) / CELL); j <= Math.floor((z + ez + 3) / CELL); j++) {
      const k = i * 1000 + j; hash.has(k) || hash.set(k, []); hash.get(k).push(s);
    }
  return s;
}
const near = (x, z) => hash.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) || [];
const inSolid = (x, y, z) => near(x, z).some(s => { let a = x, b = z; if (s.a) { const X = x - s.cx, Z = z - s.cz; a = X * s.K - Z * s.S; b = X * s.S + Z * s.K; } return a > s.x0 && a < s.x1 && b > s.z0 && b < s.z1 && y > s.y0 && y < s.y1; });
// pushes point p out of solids, returns the last contact normal
function pushOut(p0, r, y) {
  let hit = null;
  for (const s of near(p0.x, p0.z)) {
    if (y > s.y1 || y + 1.4 < s.y0) continue;
    let p = p0; if (s.a) { const X = p0.x - s.cx, Z = p0.z - s.cz; p = { x: X * s.K - Z * s.S, z: X * s.S + Z * s.K }; }
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1); let dx = p.x - cx, dz = p.z - cz, d = hyp(dx, dz);
    if (d >= r) continue;
    if (d > 1e-4) { dx /= d; dz /= d; p.x = cx + dx * r; p.z = cz + dz * r; }
    else {
      const a = p.x - s.x0, b = s.x1 - p.x, c = p.z - s.z0, e = s.z1 - p.z, m = Math.min(a, b, c, e);
      dx = dz = 0;
      if (m === a) { dx = -1; p.x = s.x0 - r; } else if (m === b) { dx = 1; p.x = s.x1 + r; }
      else if (m === c) { dz = -1; p.z = s.z0 - r; } else { dz = 1; p.z = s.z1 + r; }
    }
    hit = { x: dx, z: dz }; if (s.a) { p0.x = s.cx + p.x * s.K + p.z * s.S; p0.z = s.cz - p.x * s.S + p.z * s.K; hit = { x: dx * s.K + dz * s.S, z: -dx * s.S + dz * s.K }; }
  }
  return hit;
}

/* ---------- the shape of the land ---------- */
const GRID = [-240, -160, -80, 0, 80, 160, 240], RW = 7, WATER = -1.3;
const bc = (c, r) => [-200 + 80 * c, -200 + 80 * r];
const SUMMIT = { x: HX - 240, z: HZ + 80 * Math.cos(4.8) };
raiseIsland(); const hillH = (x, z) => ISLE.h(x, z);
const BX = 400;                                             // extra length that lets the bridge climb gently to its real 33 m clearance
const BDX = -460, BDZ = 530;                                // the bridge is drawn from x 258, z 160, then moved here, to Gelugor
const deck0 = x => 33 * smooth(262, 645, x) * (1 - smooth(917, 1300, x)), deckY = x => deck0(x - BDX);
/* the second bridge: from Batu Maung to Batu Kawan, low over the water on many piers, in a double bend, rising only for its cable-stayed span */
const B2A = -498, B2B = 800, B2M = 150, b2u = x => clamp((x - B2A) / (B2B - B2A), 0, 1), z2 = x => { const u = b2u(x); return 1606 + 94 * smooth(0, 1, u) + 62 * Math.sin(u * 6.283) * Math.sin(u * 3.1416) ** 2; };
const y2 = x => 6 * smooth(B2A, B2A + 90, x) * (1 - smooth(B2B - 90, B2B, x)) + 24 * smooth(-210, 95, x) * (1 - smooth(205, 510, x));
const SPANS = [], spanY = (s, t) => lerp(s.a[1], s.b[1], t) - s.sag * 4 * t * (1 - t);              // hanging walkways: two ends, half width, sag
const DECKS = [];                                           // boardwalks over the sea: x, z, half width, half depth
const PIERS = [20, 40, 60];
function groundAt(x, z, y = 999) {
  if (Math.abs(z - 160 - BDZ) < 8.6 && x > 258 + BDX && x < 905 + BX + BDX) { const d = deckY(x); if (y > d - 3) return d; }
  if (x > B2A - 1 && x < B2B + 1 && Math.abs(z - z2(x)) < 8.7) { const d = y2(x); if (y > d - 3) return d; }
  if (x > -925 && x < -850 && z < -100 && z > -250) for (const s of SPANS) { const dx = s.b[0] - s.a[0], dz = s.b[2] - s.a[2], l = dx * dx + dz * dz, t = ((x - s.a[0]) * dx + (z - s.a[2]) * dz) / l; if (t < -.02 || t > 1.02 || Math.abs((x - s.a[0]) * dz - (z - s.a[2]) * dx) / Math.sqrt(l) > s.w) continue; const d = spanY(s, clamp(t, 0, 1)); if (y > d - 1.2) return d; }
  if (onPier(x, z)) return 0;
  if (x >= -247 && x <= 262 && Math.abs(z) <= 262) return 0;
  if (x > 834 && x < 1010 && z > 40 && z < 810) return 0;
  for (const d of DECKS) if (Math.abs(x - d[0]) < d[2] && Math.abs(z - d[1]) < d[3]) return 0;
  if (x < 300 || x > 700) { const h = ISLE.h(x, z); if (h >= WATER - .25) return h; }
  if (x > 260 && x < 345) for (const p of PIERS) if (Math.abs(z - p) < 2.6) return 0;
  return -99;
}
// raised pavements are visual only
const KERBS = [];                                           // paved sites outside town: x, z, half width, half depth
const curb = (x, z) => x > -240 && x < 240 && Math.abs(z) < 240 ? Math.abs(((x + 240) % 80) - 40) < 33 && Math.abs(((z + 240) % 80) - 40) < 33 ? .16 : 0 : KERBS.some(k => Math.abs(x - k[0]) < k[2] && Math.abs(z - k[1]) < k[3]) ? .16 : 0;

/* ---------- road graph for traffic, police and GPS ---------- */
const nodes = [];
const node = (x, z, o) => nodes.push({ x, z, nb: [], i: nodes.length, ...o }) - 1;
const link = (a, b) => { nodes[a].nb.push(b); nodes[b].nb.push(a); };
for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) node(GRID[i], GRID[j]);
for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { if (i < 6) link(j * 7 + i, j * 7 + i + 1); if (j < 6) link(j * 7 + i, j * 7 + i + 7); }
const ROADAT = islandGraph(node, link);
{ let p = nodes.findIndex(n => hyp(n.x + 202, n.z - 690) < 1); nodes[p].bridge = 1; for (let x = 345; x <= 1001 + BX; x += 105.5) { const n = node(x + BDX, 160 + BDZ, { bridge: 1, road: 'Penang Bridge' }); link(p, n); p = n; } for (const [x, z] of [[930, 640], [930, 560], [930, 480], [930, 400], [930, 320], [930, 240], [930, 160], [930, 90], [870, 76]]) { const n = node(x, z, { out: 1, road: 'Jalan Bagan Dalam' }); link(p, n); p = n; } }
{ const by = (x, z) => nodes.filter(n => n.x > 600 && hyp(n.x - x, n.z - z) < 1)[0].i, tie = (x, z, L) => { const n = nodes.findIndex(q => q.out && !q.tied && hyp(q.x - x, q.z - z) < 1 && q.road !== 'Jalan Bagan Dalam'); for (const [a, b] of L) link(n, nodes.findIndex(q => q.i !== n && hyp(q.x - a, q.z - b) < 3)); };
  tie(930, 90, [[930, 90]]); nodes.filter(n => n.road === 'Jalan Raja Uda' && hyp(n.x - 930, n.z - 90) < 1).forEach(n => { n.z -= 12; }); tie(930, 129, [[930, 90], [930, 160]]); tie(930, 361, [[930, 320], [930, 400]]); tie(962, 690, [[940, 690]]); void by;
  let p = nodes.findIndex(n => hyp(n.x + 498, n.z - 1606) < 1); for (let x = B2A + 59; x < B2B - 20; x += 59) { const n = node(x, z2(x), { bridge: 1, road: 'Jambatan Kedua' }); link(p, n); p = n; } link(p, nodes.findIndex(n => hyp(n.x - 800, n.z - 1700) < 1)); }
function nearestNode(x, z) { let b = 0, bd = 1e9; for (const n of nodes) { const d = hyp(n.x - x, n.z - z); if (d < bd) { bd = d; b = n.i; } } return b; }
function route(a, b) {
  const N = nodes.length, D = new Float64Array(N).fill(1e9), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N), q = [[0, a]]; D[a] = 0;
  while (q.length) {
    const [, c] = q[0], e = q.pop(); if (q.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= q.length) break; if (k + 1 < q.length && q[k + 1][0] < q[k][0]) k++; if (q[k][0] >= e[0]) break; q[i] = q[k]; i = k; } q[i] = e; }
    if (done[c]) continue; if (c === b) break; done[c] = 1;
    for (const n of nodes[c].nb) { const d = D[c] + hyp(nodes[n].x - nodes[c].x, nodes[n].z - nodes[c].z); if (d < D[n]) { D[n] = d; prev[n] = c; let i = q.length; const o = [d, n]; while (i) { const k = (i - 1) >> 1; if (q[k][0] <= d) break; q[i] = q[k]; i = k; } q[i] = o; } }
  }
  const out = []; for (let c = b; c >= 0; c = prev[c]) out.unshift(c); return out;
}

/* ---------- painted textures ---------- */
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, rep) {
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const shade = (c, k) => { const a = new THREE.Color(c); a.setRGB(Math.min(1, a.r * k), Math.min(1, a.g * k), Math.min(1, a.b * k)); return '#' + a.getHexString(); };
// five original wall paintings for the back lanes
const MURALS = [
  g => { g.fillStyle = '#f4d9a8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e07a2f'; g.beginPath(); g.ellipse(128, 176, 74, 62, 0, 0, 7); g.arc(128, 98, 50, 0, 7); g.fill(); g.beginPath(); g.moveTo(82, 82); g.lineTo(88, 28); g.lineTo(122, 56); g.moveTo(174, 82); g.lineTo(168, 28); g.lineTo(134, 56); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(108, 96, 13, 0, 7); g.arc(148, 96, 13, 0, 7); g.fill(); g.fillStyle = '#1d3b2a'; g.beginPath(); g.arc(110, 97, 7, 0, 7); g.arc(150, 97, 7, 0, 7); g.fill(); g.strokeStyle = '#7a3208'; g.lineWidth = 7; for (const y of [150, 172, 194]) { g.beginPath(); g.arc(128, y - 40, 52, .9, 2.2); g.stroke(); } },
  g => { g.fillStyle = '#2f6f8f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f6c945'; g.beginPath(); g.moveTo(150, 24); g.lineTo(224, 84); g.lineTo(156, 152); g.lineTo(100, 78); g.fill(); g.fillStyle = '#d8412f'; g.beginPath(); g.moveTo(150, 24); g.lineTo(156, 152); g.lineTo(100, 78); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(156, 152); g.bezierCurveTo(110, 180, 130, 210, 66, 236); g.stroke(); g.fillStyle = '#f3e7cf'; g.beginPath(); g.arc(56, 196, 16, 0, 7); g.rect(42, 212, 28, 44); g.fill(); },
  g => { g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6f8f2f'; for (let a = 0; a < 26; a++) { const t = a / 26 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(t) * 108, 136 + Math.sin(t) * 100); g.lineTo(128 + Math.cos(t + .16) * 84, 136 + Math.sin(t + .16) * 78); g.lineTo(128 + Math.cos(t - .16) * 84, 136 + Math.sin(t - .16) * 78); g.fill(); } g.beginPath(); g.ellipse(128, 136, 88, 82, 0, 0, 7); g.fill(); g.fillStyle = '#f7d44c'; g.beginPath(); g.ellipse(106, 138, 26, 48, .2, 0, 7); g.ellipse(154, 138, 26, 48, -.2, 0, 7); g.fill(); g.fillStyle = '#fff3a8'; g.beginPath(); g.ellipse(100, 122, 9, 18, .2, 0, 7); g.ellipse(148, 122, 9, 18, -.2, 0, 7); g.fill(); },
  g => { g.fillStyle = '#b3261e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.fill(); g.fillStyle = '#d8332a'; g.beginPath(); g.arc(128, 124, 74, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(94, 104, 25, 20, 0, 0, 7); g.ellipse(162, 104, 25, 20, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(96, 106, 11, 0, 7); g.arc(160, 106, 11, 0, 7); g.fill(); g.fillStyle = '#fff3d6'; g.fillRect(74, 158, 108, 22); g.fillStyle = '#2a8f6d'; g.beginPath(); g.arc(128, 58, 17, 0, 7); g.fill(); },
  g => { g.fillStyle = '#f1b7a0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2b2a4c'; g.lineWidth = 9; for (const x of [66, 186]) { g.beginPath(); g.arc(x, 190, 38, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(66, 190); g.lineTo(104, 122); g.lineTo(170, 122); g.lineTo(186, 190); g.moveTo(104, 122); g.lineTo(128, 190); g.lineTo(170, 122); g.stroke(); g.fillStyle = '#e24e42'; g.beginPath(); g.arc(120, 46, 21, 0, 7); g.rect(100, 66, 42, 54); g.fill(); g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(212, 44, 24, 0, 7); g.fill(); }
];
const muralSpots = [];

/* ---------- street furniture and plants ---------- */
/* builds something at the origin, then moves and turns everything it made: shapes, signs, lamps and solid walls */
function placed(x, z, ry, f, y = 0) {
  const at = {}, s0 = signs.length, l0 = lamps.length, was = OFF, S = Math.sin(ry), K = Math.cos(ry); for (const k in batches) at[k] = batches[k].n; OFF = { x, z, ry, y };
  if (was) { const k = was.k || 1, X = x * k, Z = z * k + (was.kz || 0), s = Math.sin(was.ry), c = Math.cos(was.ry); OFF = { x: was.x + X * c + Z * s, z: was.z - X * s + Z * c, ry: ry + was.ry, y: y * k + was.y, k: was.k, kz: 0 }; }   // a part of something that is itself being placed
  f(); OFF = was;
  for (const k in batches) batches[k].move(at[k] || 0, x, y, z, ry);
  for (let i = s0; i < signs.length; i++) { const q = signs[i].position, a = q.x, c = q.z; q.set(x + a * K + c * S, q.y + y, z - a * S + c * K); signs[i].rotation.y += ry; }
  for (let i = l0; i < lamps.length; i++) { const q = lamps[i], a = q[0], c = q[2]; q[0] = x + a * K + c * S; q[2] = z - a * S + c * K; q[1] += y; q[3] += y; }
}
const lamps = [];
function lamp(x, z, dx, dz, y = 0) {
  cyl('plain', x, y, z, .09, 7, '#58626a', 'cyl8'); box('plain', x + dx * 1.1, y + 6.9, z + dz * 1.1, Math.abs(dx) * 2.2 + .18, .12, Math.abs(dz) * 2.2 + .18, '#58626a');
  lamps.push([x + dx * 2.1, y + 6.8, z + dz * 2.1, y]);
}
const pick2 = a => a[Math.floor(R() * a.length)];
const signs = [];
function sign(text, x, y, z, w, h, ry, bg, fg, glow = .9) {
  const c = canvas(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(H * .56)}px Bungee, Impact, sans-serif`; g.fillText(text, W / 2, H * .54, W - 40); });
  const t = tex(c), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1 }));
  m.position.set(x, y, z); m.rotation.y = ry; m.userData.glow = glow; signs.push(m); return m;
}

/* ---------- buildings ---------- */
function tower(kind, x, z, w, d, h, c, y = 0) {
  sides(kind, x, y, z, w, h, d, c, 28, 28); flat('plain', x, z, w, d, y + h, '#a9a59b');
  box('plain', x, y + h, z, w * .3, 3, d * .3, '#c9c4b8'); box('plain', x + w * .3, y + h, z, 2, 1.6, 2, '#8d9aa0');
  solid(x, z, w, d, y + h);
}
function house(x, z, c) {
  const w = rr(9, 11), d = rr(8, 10); box('plain', x, 0, z, w, 3.6, d, c); gable('roof', x, 3.6, z, w + 1.4, 2.4, d + 1.4, pick2(['#a5462f', '#7f8b8f', '#94532f', '#4f7a72']));
  box('plain', x, 0, z + d / 2, 1.2, 2.3, .15, '#5b3a26'); for (const s of [-1, 1]) for (const e of [-1, 1]) { box('glow', x + s * w * .3, 1.2, z + e * d / 2, 1.6, 1.2, .12, '#ffd9a0'); box('plain', x + s * w * .3, 1.02, z + e * d / 2, 1.9, .14, .3, '#efe9db'); box('plain', x + s * w * .3, 1.2, z + e * d / 2, .08, 1.2, .18, '#efe9db'); box('glow', x + e * w / 2, 1.2, z + s * d * .25, .12, 1.2, 1.4, '#ffd9a0'); box('plain', x + e * w / 2, 1.02, z + s * d * .25, .3, .14, 1.7, '#efe9db'); } solid(x, z, w, d, 5);
}
function pavilionRoof(x, y, z, r, h, c) { add(B('roof'), GEO.cone4, mat(x, y + h / 2, z, r * 1.41, h, r * 1.41, 0, Math.PI / 4), c); }

const ZONES = ['GMGG4F', 'R8HB36', 'HRT2Q5', 'RZ1W9J', 'AISVCY', 'RXANE7'];
// map labels: name, x, z, and 1 when it only shows on the George Town map, 2 when it shows on both
const PLACE = {
  komtar: ['Komtar', -40, -40, 1], first: ['1st Avenue', -40, 40, 1], prangin: ['Prangin Mall', 40, -40, 1], goddess: ['Goddess of Mercy Temple', 120, -122, 1], padang: ['Padang, City Hall', 120, -200, 1], gurney: ['Gurney Plaza', -120, -200, 1], fort: ['Fort Cornwallis', 200, -200, 1], blue: ['Blue Mansion', 40, -120, 1],
  mosque: ['Kapitan Keling Mosque', 120, -40, 1], jetty: ['Clan Jetties', 306, 42, 1], hawker: ['Hawker centre', 40, 40, 1], spray: ['Ah Seng Motor', -40, 120, 1], police: ['Balai Polis', 120, 120, 1], hospital: ['Hospital', -120, 40, 1],
  kongsi: ['Khoo Kongsi', 200, 120, 1], street: ['Armenian Street', 120, 40, 1], mamak: ['Mamak', 40, 120, 1], kopi: ['Kopitiam', -120, 120, 1], pagi: ['Pasar Pagi', 120, 200, 1], malam: ['Pasar Malam', 40, 200, 1], ferry: ['Ferry', 296, 112, 1],
  town: ['George Town', 0, 0], hill: ['Penang Hill', SUMMIT.x, SUMMIT.z], kek: ['Kek Lok Si', -740, 82], train: ['Hill train', -600, -128], garden: ['Botanic Gardens', -555, -306], straits: ['Straits Quay', -200, -500], float: ['Floating Mosque', -470, -690], ferringhi: ['Batu Ferringhi', -1090, -740], bahang: ['Teluk Bahang', -1500, -500], escape: ['Escape', -1380, -430], kampung: ['Balik Pulau', -1180, 700], bridge: ['Penang Bridge', 320, 664], usm: ['USM', -390, 610], queens: ['Queensbay Mall', -240, 985], snake: ['Snake Temple', -620, 1180], airport: ['Airport', -770, 1465], butter: ['Butterworth', 922, 500], ferry2: ['Ferry', 806, 40]
};
const BUILD = {
  H(x, z) {
    shopRow(x - 28, z - 28, 8, -1); shopRow(x - 28, z + 28, 8, 1);
    flat('ground', x, z, 60, 26, .17, '#8d8172');
    for (const s of [-1, 1]) {                       // paintings on end walls and lane walls
      if (R() < .5) continue; const m = Math.floor(R() * 5), Z = z + s * 19, X = x + 28.12; if (x === 120 && z === 40) continue;   // Lorong Warisan has its own paintings
      quad('mural', [X, .5, Z + 3.5], [X, .5, Z - 3.5], [X, 7, Z - 3.5], [X, 7, Z + 3.5], [m / 5, 0, (m + 1) / 5, 1]);
    }
    for (let i = 0; i < 3; i++) { const X = x - 18 + i * 18 + rr(-3, 3); box('plain', X, 0, z + rr(-3, 3), 1.2, 1.1, 1.2, pick2(['#7a5b3a', '#3a6b7a', '#5e6a3c'])); }
    // lanterns strung over the lane
    for (let i = -3; i <= 3; i++) { ball('lantern', x + i * 8, 6.2 + Math.abs(i) * .12, z, .42, '#e2402f', .8); box('plain', x + i * 8, 6.6, z, .05, .3, .05, '#e8b84a'); } box('plain', x, 6.95, z, 52, .03, .03, '#333');
  },
  G(x, z) {
    const c = pick2(['#fff', '#f7ead6', '#e6eef0', '#f3ddd0']);
    tower(R() < .4 ? 'glass' : 'tower', x - 14, z + 4, 20, 22, rr(52, 88), c); tower(R() < .3 ? 'glass' : 'tower', x + 15, z + 6, 18, 20, rr(38, 72), c);
    box('plain', x, 0, z - 15, 52, 5, 9, '#ece5d6'); solid(x, z - 15, 52, 9, 5); box('glow', x, 1, z - 19.6, 48, 2.6, .1, '#ffe2ae');
    for (let i = -3; i <= 3; i++) palm(x + i * 9, z - 26);
  },
  M(x, z) {
    sides('glass', x, 0, z, 54, 20, 46, '#fff', 28, 28); flat('plain', x, z, 54, 46, 20, '#b8b2a5'); solid(x, z, 54, 46, 20); box('plain', x, 18.5, z, 55, 2, 47, '#d95d39');
    tower('tower', x + 12, z + 6, 22, 22, 46, '#f6efe0', 20); sign('GURNEY PLAZA', x, 13, z - 23.3, 26, 5, Math.PI, '#b3261e', '#fff3d6');
    for (let i = -2; i <= 2; i++) palm(x + i * 12, z - 28);
  },
  R(x, z) {
    flat('ground', x, z, 60, 60, .17, '#6f7f54');
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) house(x + i * 19, z + s * 17, pick2(['#f2e3c2', '#bfd8d2', '#eec6a8', '#d4dfb4', '#e8e4da']));
    for (let i = 0; i < 5; i++) palm(x - 24 + i * 12, z + rr(-4, 4));
  },
  P(x, z) {
    flat('ground', x, z, 64, 64, .17, '#66784c'); flat('ground', x, z, 60, 3, .2, '#d8c7a2'); flat('ground', x, z, 3, 60, .2, '#d8c7a2');
    add(B('ground'), GEO.cyl, mat(x + 16, .15, z + 16, 10, .16, 8), '#3f8f9c');
    for (let i = 0; i < 20; i++) { const X = x + rr(-28, 28), Z = z + rr(-28, 28); if (Math.abs(X - x) > 4 && Math.abs(Z - z) > 4 && hyp(X - x - 16, Z - z - 16) > 11) tree(X, Z); }
    pavilionRoof(x, 3.4, z, 4, 2.6, '#a5462f'); for (const a of [-3, 3]) for (const b of [-3, 3]) cyl('plain', x + a, 0, z + b, .15, 3.5, '#f3ead6', 'cyl8');
  },
  B(x, z) {                                            // the indigo mansion
    flat('ground', x, z, 62, 62, .17, '#6c7d52'); const c = '#566f95';
    box('plain', x, 0, z, 34, 8.5, 18, c); solid(x, z, 34, 18, 9); gable('roof', x, 8.5, z, 36, 3.6, 20, '#8f4532');
    for (const s of [-1, 1]) { box('plain', x + s * 20, 0, z + 3, 9, 7.5, 24, c); solid(x + s * 20, z + 3, 9, 24, 8); gable('roof', x + s * 20, 7.5, z + 3, 10.4, 3, 25.4, '#8f4532', 1); }
    for (let i = -4; i <= 4; i++) { box('plain', x + i * 3.6, 0, z + 11, .4, 7.6, .4, '#f3ecd9'); for (const y of [1, 5]) box('glow', x + i * 3.2, y, z + 9.05, 1.5, 2.3, .1, '#ffd592'); }
    box('plain', x, 3.8, z + 10.2, 32, .4, 2.6, '#f3ecd9'); box('plain', x, 7.6, z + 10.2, 32, .5, 2.8, '#f3ecd9');
    for (const s of [-1, 1]) { tree(x + s * 24, z + 24); box('plain', x + s * 18, 0, z + 31, 26, 1.6, .5, '#e9e0cb'); solid(x + s * 18, z + 31, 26, .5, 2); }
  },
  Q(x, z) {                                            // mosque with dark domes
    flat('ground', x, z, 62, 62, .17, '#cfc4a8'); const w = '#dcc79c';
    box('plain', x, 0, z, 34, 8, 28, w); solid(x, z, 34, 28, 9); box('plain', x, 8, z, 35, .8, 29, '#fff6e0');
    for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { box('glow', x + i * 3.6, 1, z + s * 14.05, 1.7, 4.2, .1, '#ffe0a0'); box('plain', x + i * 3.6 + 1.8, 0, z + s * 14.1, .5, 8, .4, '#fff6e0'); }
    const dome = (a, y, b, r) => { cyl('plain', x + a, y, z + b, r * .95, r * .5, '#fff6e0'); ball('plain', x + a, y + r * .75, z + b, r, '#3a3f45', 1.05); cyl('plain', x + a, y + r * 1.7, z + b, r * .16, r * .9, '#e9bd4b', 'cone'); };
    dome(0, 8.8, 0, 6.5); for (const a of [-13, 13]) for (const b of [-10, 10]) dome(a, 8.8, b, 2.4);
    box('plain', x + 23, 0, z + 18, 5, 22, 5, w); box('plain', x + 23, 15, z + 18, 6, .6, 6, '#fff6e0'); solid(x + 23, z + 18, 5, 5, 22); dome(23, 22, 18, 2.6); for (let i = 0; i < 4; i++) palm(x - 27, z - 20 + i * 13);
  },
  Z(x, z) { tower('tower', x, z - 4, 46, 24, 26, '#fff'); sign('HOSPITAL', x, 21, z + 8.2, 16, 4, 0, '#ffffff', '#c8102e'); box('plain', x, 0, z + 15, 20, .4, 12, '#ddd'); box('plain', x, 4.4, z + 14, 20, .5, 12, '#c8102e'); for (const s of [-9, 9]) cyl('plain', x + s, 0, z + 19, .25, 4.4, '#fff', 'cyl8'); },
  W(x, z) {                                            // open-air hawker centre
    flat('ground', x, z, 62, 62, .17, '#b9ab93');
    const N = ['CHAR KOAY TEOW', 'ASAM LAKSA', 'CENDOL', 'HOKKIEN MEE', 'PASEMBUR', 'SATAY'], C = ['#b3261e', '#1d6f5c', '#2b6cb0', '#c05a12', '#7a2e6e', '#8c5a00'];
    N.forEach((n, i) => { const X = x - 20 + (i % 3) * 20, Z = z + (i < 3 ? -20 : 14), f = i < 3 ? 1 : 1; box('plain', X, 0, Z, 8, 1.1, 2.4, '#dfe3e4'); box('plain', X, 1.1, Z - 1.6 * f, 8, 2.6, .3, '#e9ddc4'); box('plain', X, 3.5, Z, 9, .22, 4.6, C[i]); box('glow', X, 3.1, Z, 6, .14, .2, '#fff3cf'); for (const s of [-3.9, 3.9]) cyl('plain', X + s, 0, Z + 1.9, .08, 3.5, '#888', 'cyl8'); sign(n, X, 4.6, Z + 2.2, 8.4, 1.7, 0, C[i], '#fff3d6'); solid(X, Z, 8.4, 2.6, 4); });
    for (let i = 0; i < 12; i++) { const X = x - 22 + (i % 6) * 9, Z = z - 8 + Math.floor(i / 6) * 10; cyl('plain', X, .72, Z, 1, .08, pick2(['#e8e2d2', '#d24d3a', '#3d87a6'])); cyl('plain', X, 0, Z, .1, .75, '#666', 'cyl8'); for (let k = 0; k < 4; k++) { const a = k * 1.57 + .4; cyl('plain', X + Math.sin(a) * 1.5, 0, Z + Math.cos(a) * 1.5, .24, .46, '#c8442f', 'cyl8'); } }
    for (let i = -6; i <= 6; i++) for (const s of [-3, 23]) ball('lantern', x + i * 4.4, 5 - Math.cos(i * .52) * .3, z + s, .16, '#ffe1a0'); tree(x - 28, z + 2); tree(x + 28, z + 4);
  },
  J(x, z) { for (const [a, b] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) { box('plain', x + a, 0, z + b, 25, 7, 24, pick2(['#c9b79a', '#a9b9b4', '#c99a7e'])); gable('roof', x + a, 7, z + b, 26, 3, 25, '#8c9498'); solid(x + a, z + b, 25, 24, 9); for (const s of [-1, 1]) { box('plain', x + a, 0, z + b + s * 12, 6, 4.4, .3, '#57686c'); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const X = x + a + q * (5 + i * 4); box('glow', X, 3.4, z + b + s * 12.05, 1.7, 1.5, .1, '#ffe0ae'); box('plain', X, 3.2, z + b + s * 12.1, 2, .16, .3, '#e2dac8'); } for (let i = -3; i <= 3; i++) { box('plain', x + a + i * 4, 0, z + b + s * 12.1, .35, 7, .3, '#c4baa5'); box('plain', x + a + s * 12.6, 0, z + b + i * 3.9, .3, 7, .35, '#c4baa5'); if (i < 3) { box('glow', x + a + s * 12.55, 3.4, z + b + i * 3.9 + 1.95, .1, 1.5, 1.7, '#ffe0ae'); box('plain', x + a + s * 12.62, 3.2, z + b + i * 3.9 + 1.95, .3, .16, 2, '#e2dac8'); } } } } },
  A(x, z) {
    const h = rr(28, 46), c = pick2(['#f6e6cf', '#dfe9ea', '#f3d9cf', '#e6ecd2']);
    tower('flat', x, z - 16, 52, 13, h, c); if (R() < .75) tower('flat', x, z + 17, 52, 13, h * rr(.6, 1), c); else { flat('ground', x, z + 16, 40, 20, .19, '#4c7f6a'); for (const s of [-1, 1]) cyl('plain', x + s * 18, 0, z + 16, .1, 3.2, '#ddd', 'cyl8'); }
    flat('ground', x, z, 60, 18, .18, '#5c6063'); for (let i = 0; i < 4; i++) tree(x - 24 + i * 16, z + rr(-1, 1), 0, 2.2);
  },
  S(x, z) {                                            // motor workshop: drive in to respray
    flat('ground', x, z, 62, 62, .17, '#74736d'); box('plain', x, 0, z - 8, 40, 7, 14, '#d9d2c0'); solid(x, z - 8, 40, 14, 8); box('plain', x, 7, z - 6, 43, .7, 20, '#1d6f5c');
    for (const i of [-12, 0, 12]) box('plain', x + i, 0, z - .8, 8, 5, .2, i ? '#53616a' : '#25201c'); sign('AH SENG MOTOR', x, 9.4, z + 4, 26, 3.6, 0, '#f4b41a', '#8c1c13');
    box('plain', x + 22, 4.6, z + 18, 14, .6, 10, '#d8412f'); for (const s of [-5, 5]) { cyl('plain', x + 22 + s, 0, z + 18, .25, 4.7, '#eee', 'cyl8'); box('plain', x + 22 + s * .4, 0, z + 18, .9, 1.7, .6, '#f3efe6'); } for (const s of [-5, 5]) { solid(x + 22 + s, z + 18, .5, .5, 5); solid(x + 22 + s * .4, z + 18, .9, .7, 1.7); }
    for (let i = 0; i < 5; i++) add(B('plain'), GEO.cyl, mat(x - 24, .25 + i * .3, z + 6, .5, .28, .5), '#222');
  },
  C(x, z) { tower('tower', x, z - 6, 44, 24, 18, '#dfe8f2'); box('plain', x, 13, z + 6.2, 44, 2, .3, '#1e4fa3'); sign('POLIS', x, 9, z + 6.4, 14, 4, 0, '#1e3f8a', '#ffffff'); flat('ground', x, z + 18, 58, 18, .19, '#5c6063'); },
  X(x, z) { flat('ground', x, z, 62, 62, .17, '#617649'); for (let i = -2; i <= 2; i += 2) flat('ground', x + i * 10, z, 10, 56, .2, '#6b8150'); for (const [w, d, a, b] of [[54, .3, 0, -27], [54, .3, 0, 27], [.3, 54, -27, 0], [.3, 54, 27, 0], [54, .3, 0, 0]]) flat('ground', x + a, z + b, w, d, .22, '#f4f4ec'); for (const s of [-1, 1]) { for (const a of [-3.6, 3.6]) cyl('plain', x + a, 0, z + s * 27, .08, 2.4, '#fff', 'cyl8'); box('plain', x, 2.4, z + s * 27, 7.4, .14, .14, '#fff'); } },
  N(x, z) {                                            // pasar malam
    flat('ground', x, z, 62, 62, .17, '#6a6861');
    for (let r = -1; r <= 1; r++) for (let i = -3; i <= 3; i++) { const X = x + i * 8, Z = z + r * 17; box('plain', X, 0, Z, 5, 1, 2.4, '#d8cbb0'); pavilionRoof(X, 2.6, Z, 2.9, 1.5, ['#d8412f', '#2b6cb0', '#f0b429', '#1d8f6a'][(i + r + 8) % 4]); for (const a of [-2.4, 2.4]) cyl('plain', X + a, 0, Z + 1.8, .06, 2.7, '#ccc', 'cyl8'); ball('lantern', X, 2.5, Z + 1.2, .18, '#fff0c0'); for (let k = 0; k < 4; k++) ball('plain', X - 1.6 + k, 1.15, Z + .2, .26, pick2(['#e0a030', '#c0392b', '#6f8f2f', '#e8dcc0'])); solid(X, Z, 5, 2.4, 3); }
    sign('PASAR MALAM', x, 6, z + 30, 18, 3, 0, '#8c1c6a', '#ffe28a'); for (const s of [-8, 8]) cyl('plain', x + s, 0, z + 29.8, .15, 5.5, '#777', 'cyl8');
  },
  L(x, z) { sides('glass', x, 0, z, 56, 16, 50, '#e8fff8', 28, 28); flat('plain', x, z, 56, 50, 16, '#b8b2a5'); solid(x, z, 56, 50, 16); box('plain', x, 14, z, 57, 2.4, 51, '#0f7173'); sign('QUEENSBAY MALL', x + 28.6, 9, z, 24, 4, Math.PI / 2, '#0f7173', '#ffffff'); tower('glass', x - 14, z, 20, 26, 34, '#fff', 16); }
};

/* ---------- put the island together ---------- */
let sky, sea, sun, hemi, lampGlow, lampPool, cityMats = {}, stars;
/* Penang is built in many small steps with a pause between them, so the browser never sees a frozen page.
   later(f) adds a step; one added while another step runs comes straight after it, so the building order never changes.
   steps(n, list) shares one row of random numbers across several steps, as seeded(n, f) does within one. */
let STEPS = [], inner = null, stepsAll = 0, stepsRun = 0; const stepLog = [];
const later = f => { (inner || STEPS).push(f); stepsAll++; };
const steps = (n, list) => { let own = n; for (const f of list) later(() => { const s = seed; seed = own; f(); own = seed; seed = s; }); };
const airway = new MessageChannel(), waiting = []; airway.port1.onmessage = () => waiting.shift()(); const breathe = () => new Promise(r => { waiting.push(r); airway.port2.postMessage(0); });   // lets the browser react and redraw; unlike a timer it is not slowed down in a background tab
async function runSteps(say) {
  let t = performance.now(); while (STEPS.length) { const f = STEPS.shift(), a = performance.now(); inner = []; f(); STEPS = inner.concat(STEPS); inner = null; stepsRun++; const b = performance.now(); if (b - a > 90) stepLog.push([Math.round(b - a), String(f).slice(0, 90)]); if (b - t > 24) { say && say(stepsRun / stepsAll); await breathe(); t = performance.now(); } }
}
function buildWorld(scene) {
  const road = '#4a4b4c', line = '#d9d5c8', yellow = '#c9a548';
  flat('ground', 7.5, 0, 509, 524, -.03, '#a99d86');                              // island base and promenades
  for (const g of GRID) { flat('ground', g, 0, RW * 2, 494, 0, road); }
  for (const g of GRID) for (let i = 0; i < 6; i++) flat('ground', bc(i, 0)[0], g, 66, RW * 2, 0, road);
  for (const g of GRID) for (let i = 0; i < 6; i++) {
    const m = bc(i, 0)[0];
    for (let k = -3; k <= 3; k++) { flat('ground', g, m + k * 8, .18, 3.4, .02, line); flat('ground', m + k * 8, g, 3.4, .18, .02, line); }
    for (const s of [-1, 1]) for (let k = -2; k <= 2; k++) { flat('ground', g + k * 2.4, m + s * 31, 1.1, 2.6, .02, line); flat('ground', m + s * 31, g + k * 2.4, 2.6, 1.1, .02, line); }
  }
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) later(() => {
    const [x, z] = bc(c, r); box('ground', x, -.1, z, 66, .26, 66, '#b3a78f');
    for (const [a, b, w, d] of [[0, -32.8, 66, .4], [0, 32.8, 66, .4], [-32.8, 0, .4, 66], [32.8, 0, .4, 66]]) flat('ground', x + a, z + b, w, d, .165, '#e6ded0');
    for (const s of [-1, 1]) for (const o of [33.7, 34]) { flat('ground', x, z + s * o, 50, .11, .021, yellow); flat('ground', x + s * o, z, .11, 50, .021, yellow); }
    for (const s of [-1, 1]) for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const q = e * (32.4 - i), k = i % 2 ? '#2f3132' : '#dedbd1'; box('ground', x + q, 0, z + s * 33.05, 1, .165, .14, k); box('ground', x + s * 33.05, 0, z + q, .14, .165, 1, k); }
    BUILD[ZONES[r][c]](x, z);
    for (const s of [-1, 1]) { lamp(x + s * 16, z - 32, 0, -1); lamp(x - s * 16, z + 32, 0, 1); lamp(x - 32, z + s * 16, -1, 0); lamp(x + 32, z - s * 16, 1, 0); }
  });
  later(() => {   // seafronts
  for (let x = -232; x <= 236; x += 13) { palm(x, -256); box('plain', x + 6, 0, -260.6, 12.6, .9, .4, '#e9e0cb'); }
  for (let z = -240; z < 250; z += 14) { if (Math.abs(z - 110) > 13) box('plain', 261, 0, z, .3, .9, PIERS.some(p => Math.abs(p - z) < 10) ? 5 : 13.6, '#e9e0cb'); if (Math.abs(z) > 70 && Math.abs(z + 150) > 9) palm(257, z + 5); }
  for (let x = -232; x <= 236; x += 17) if (Math.abs(x + 80) > 13 && x < 205) palm(x, 255);
  clockTower(255, -150);
  });
  later(() => {   // clan jetties: timber walkways with houses on stilts
  for (const p of PIERS) {
    box('plain', 303, -.16, p, 86, .16, 5, '#8a6a4b'); for (let x = 264; x < 346; x += 6) for (const s of [-2.2, 2.2]) cyl('plain', x, -4, p + s, .16, 4, '#5f4936', 'cyl8');
    for (let i = 0; i < 7; i++) { const x = 270 + i * 10, z = p + 6.3; if (i === 6 && p === 60) continue; box('plain', x, -.1, z, 9, 3.4, 7, pick2(['#7fa7a0', '#c98d63', '#d6b26a', '#9db3bd', '#b8705a'])); gable('roof', x, 3.3, z, 9.8, 1.8, 8.2, pick2(['#8c9498', '#9b5b43', '#76848a'])); box('glow', x - 2, 1, z - 3.55, 1.4, 1.2, .1, '#ffd592'); box('plain', x + 2, 0, z - 3.55, 1.1, 2.2, .1, '#8c1c13'); ball('lantern', x + 3.6, 2.6, z - 3.9, .28, '#e2402f'); solid(x, z, 9, 7, 5); for (const s of [-3, 3]) cyl('plain', x + s, -4, z + 2, .14, 4, '#5f4936', 'cyl8'); }
  }
  for (const [x, z] of [[352, 30], [330, 82], [300, -20], [372, 60], [420, -60]]) { add(B('plain'), GEO.box, mat(x, -.9, z, 7, 1, 2, 0, rr(-1, 1)), pick2(['#2b6cb0', '#c8442f', '#1d8f6a'])); box('plain', x, -.4, z, 1.8, 1.5, 1.4, '#f3ead6'); }
  placed(BDX, BDZ, 0, () => { penangBridge(scene, road, line);
  // Butterworth side
  flat('ground', 982 + BX, 160, 176, 240, -.03, '#a59a84'); flat('ground', 962 + BX, 160, 120, 17, 0, road); add(B('ground'), GEO.cyl, mat(1000 + BX, -.1, 160, 26, .2, 26), road); cyl('ground', 1000 + BX, -.1, 160, 7, .4, '#66784c');
  flat('ground', 982 + BX, -225, 176, 530, -.03, '#a59a84'); flat('ground', 990 + BX, -190, 13, 640, .01, road); flat('ground', 962 + BX, -454, 62, 13, .012, road);

  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { if (s < 0 && i === 2) continue; const x = 920 + BX + i * 36, z = 160 + s * 52; box('plain', x, 0, z, 28, 9, 26, pick2(['#b8c4c4', '#c99a7e', '#c9b79a'])); gable('roof', x, 9, z, 29, 4, 27, '#7f8b8f'); solid(x, z, 28, 26, 12); }
  for (const z of [-110, -40]) { for (const a of [-6, 6]) for (const b of [-5, 5]) box('plain', 904 + BX + a, 0, z + b, 1, 32, 1, '#d8412f'); box('plain', 896 + BX, 32, z, 44, 2, 3, '#d8412f'); }
  sign('SELAMAT DATANG KE BUTTERWORTH', 966 + BX, 11, 160, 20, 3, -Math.PI / 2, '#14623a', '#ffffff'); for (const s of [-1, 1]) box('plain', 966.3 + BX, 0, 160 + s * 10.2, .5, 12, .5, '#777');
  sign('PENANG BRIDGE', 263, 9, 160, 17, 3, -Math.PI / 2, '#14623a', '#ffffff'); for (const s of [-1, 1]) box('plain', 263.3, 0, 160 + s * 9.6, .5, 10, .5, '#777'); });
  });

  later(() => buildIsland(scene));
  later(() => { const X = SUMMIT.x - 14, Z = SUMMIT.z, y = groundAt(X, Z + 6); box('plain', X, y - 5, Z + 14, 22, 10, 10, '#fff3dc'); gable('roof', X, y + 5, Z + 14, 25, 3.6, 13, '#a5462f'); solid(X, Z + 14, 22, 10, y + 9, y - 6); for (let i = -4; i <= 4; i++) box('glow', X + i * 2.3, y + 1.4, Z + 8.95, 1.2, 2, .1, '#ffd592'); sign('PENANG HILL', X, y + 6.2, Z + 7.3, 12, 2.2, Math.PI, '#14623a', '#ffffff'); });
  later(() => landmarks(scene));
  later(() => penangExtras(scene));
  later(() => dressWorld(scene));
}
function dressWorld(scene) {
  /* materials */
  const T = (k, m, code, rough = .9, env = .5, metal = 0) => { const o = coarse ? new THREE.MeshLambertMaterial({ vertexColors: true, ...m }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMapIntensity: env, ...m }); if (code) weather(o, code); cityMats[k] = o; return o; };
  const em = (c, g) => ({ map: tex(c, 1), emissive: new THREE.Color('#fff'), emissiveMap: tex(g, 1), emissiveIntensity: 0 });
  const bump = (o, h) => coarse ? o : { ...o, bumpMap: o.map, bumpScale: h }, win = () => { const t = new THREE.CanvasTexture(sheen('tower')); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return coarse ? {} : { roughnessMap: t, metalnessMap: t }; };
  T('shop', bump(em(shopAtlas(0), shopAtlas(1)), .02), WALLS); for (const k of ['tower', 'flat']) T(k, { ...em(towerTex(k, 0), towerTex(k, 1)), ...win() }, WALLS, 1, .9, 1); T('gloss', {}, null, .36, .8, .04); T('wire', {}, null, .7, .3); T('tile', bump({ map: tex(tileTex(), 1) }, .003), null, .42, .7); T('glass', em(towerTex('glass', 0), towerTex('glass', 1)), null, .16, 1.1, .55);
  T('mural', { map: tex(canvas(1280, 256, g => MURALS.forEach((f, i) => { g.save(); g.translate(i * 256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); f(g); g.restore(); }))) });
  T('plain', {}, WALLS); T('ground', {}, FLOOR, .95, .35); cityMats.foliage = leafMat(tex(leafTex())); cityMats.frond = leafMat(tex(frondTex())); T('road2', { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); T('leaf', { side: THREE.DoubleSide }); T('names', { map: tex(drawNames()), side: THREE.DoubleSide });
  T('roof', { side: THREE.DoubleSide, ...bump({ map: tex(canvas(256, 256, g => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = 205 + (i * 37 + j * 53) % 45, q = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); q.addColorStop(0, `rgb(${v * .62},${v * .62},${v * .62})`); q.addColorStop(.45, `rgb(${v},${v},${v})`); q.addColorStop(1, `rgb(${v * .7},${v * .7},${v * .7})`); g.fillStyle = q; g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * 32, j * 32, 32, 3); } }), 1) }, .045) });
  cityMats.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); cityMats.lantern = new THREE.MeshBasicMaterial({ vertexColors: true });
  divideWorld(scene);
  later(() => plantForest(scene));
  later(() => lightWorld(scene));
}
function lightWorld(scene) {
  signs.forEach(s => scene.add(s));

  /* street light glow */
  const glowTex = tex(canvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,225,170,.55)'); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap(l => l.slice(0, 3)), 3));
  lampGlow = new THREE.Points(lg, new THREE.PointsMaterial({ map: glowTex, size: 3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffc978', opacity: 0 })); scene.add(lampGlow);
  const pb = newBatch(), pg = new THREE.PlaneGeometry(15, 15); pg.rotateX(-Math.PI / 2); for (const l of lamps) add(pb, pg, mat(l[0], l[3] + .2, l[2]), '#fff');
  lampPool = new THREE.Mesh(toGeo(pb), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#c98a45', opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 })); scene.add(lampPool);

  /* sky and sea write display colours directly, to match how three.js applies fog */
  const N = `float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*8.7)*.08;}`;
  sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() }, t: { value: 0 }, night: { value: 0 }, cloud: { value: .5 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunD,sunC;uniform float t,night,cloud;${N}
      void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,h),.62));float s=max(dot(v,sunD),0.);
      c+=sunC*(pow(s,7.)*.28+pow(s,60.)*.35)*(1.-night*.8);c=mix(c,mix(vec3(1.,.97,.86),vec3(.93,.95,1.),night),smoothstep(.9991,.9995,s));
      if(v.y>0.){vec2 q=v.xz/(v.y+.18);float k=smoothstep(1.-cloud,1.25-cloud*.5,fb(q*1.6+t*.006)+.12);k*=smoothstep(.0,.16,v.y);vec3 cc=mix(hor*1.02+.06,vec3(1.),.35*(1.-night))+sunC*pow(s,4.)*.3;c=mix(c,mix(cc,top*1.3+.03,night),k*.8);
      float st=step(.9985,hs(floor(v.xz/(v.y+.4)*420.)));c+=st*night*(1.-k)*h*.9;}
      gl_FragColor=vec4(c,1.);}`
  })); sky.renderOrder = -1; scene.add(sky);
  sea = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, deep: { value: new THREE.Color() }, hor: sky.material.uniforms.hor, sunD: sky.material.uniforms.sunD, sunC: sky.material.uniforms.sunC, fogC: { value: new THREE.Color() }, far: { value: 900 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t,far;uniform vec3 deep,hor,sunD,sunC,fogC;${N}
      void main(){vec2 p=w.xz*.3;float dist=length(cameraPosition-w);float amp=.32*exp(-dist*.004)+.03;float a=ns(p+t*.35),b=ns(p*1.9-t*.5),e=ns(p*.9+vec2(-t*.3,t*.2));
      vec3 n=normalize(vec3((a-.5+b-.5)*amp,1.,(e-.5+b-.5)*amp));vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),3.);
      vec3 c=mix(deep,hor,clamp(f,0.,.85));float s=pow(max(dot(reflect(-v,n),sunD),0.),90.);c+=sunC*s*.45;
      c=mix(c,fogC,smoothstep(150.,far*1.25,dist));gl_FragColor=vec4(c,1.);}`
  })); sea.position.y = WATER; scene.add(sea);

  hemi = new THREE.HemisphereLight('#cfe4ff', '#9a8a68', .7); scene.add(hemi);
  sun = new THREE.DirectionalLight('#fff', 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const S = 95; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 10, far: 520 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = coarse ? .14 : .06; scene.add(sun, sun.target);
}

/* ---------- time of day ---------- */
//            hour  top        horizon    sunlight   sun  hemi  sea
const DAY = [[0, '#141c33', '#2d3a55', '#a3b4d6', .36, .46, '#14263a'], [5.5, '#1f2c49', '#54607a', '#a3b4d6', .36, .46, '#1a3046'], [7, '#6f96b8', '#ead0b0', '#ffd9b0', 1.15, .4, '#3d6f7c'], [10, '#5a90ba', '#cfdfe2', '#fff1dc', 1.55, .42, '#3a7d8a'], [16, '#5b8db6', '#d8dfd8', '#ffeed4', 1.5, .4, '#3a7886'],
  [18, '#6484a8', '#ecc9a2', '#ffcb96', 1.45, .38, '#42687a'], [19.2, '#4a5377', '#d79a86', '#f5b08c', .9, .45, '#39506a'], [20.2, '#1d2744', '#4b4d6c', '#a3b4d6', .36, .46, '#1b2f48'], [24, '#141c33', '#2d3a55', '#a3b4d6', .36, .46, '#14263a']];
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
let nightness = 0;
function setTime(hour, rain, scene, focus, t) {
  let i = 0; while (DAY[i + 1][0] < hour) i++; const a = DAY[i], b = DAY[i + 1], k = (hour - a[0]) / (b[0] - a[0]), mix = n => _c1.set(a[n]).lerp(_c2.set(b[n]), k), u = sky.material.uniforms;
  const grey = _c2.clone();
  u.top.value.copy(mix(1)); u.hor.value.copy(mix(2)); if (rain) { grey.setRGB(.42, .47, .52).multiplyScalar(lerp(1, .35, nightness)); u.top.value.lerp(grey, rain * .75); u.hor.value.lerp(grey, rain * .7); }
  sun.color.copy(mix(3)).convertSRGBToLinear(); u.sunC.value.copy(mix(3)); sun.intensity = lerp(a[4], b[4], k) * (1 - rain * .6); hemi.intensity = lerp(a[5], b[5], k); hemi.color.copy(u.top.value).lerp(u.hor.value, .55).lerp(_c1.set('#fff'), .35);
  sea.material.uniforms.deep.value.copy(mix(6)); nightness = hour > 12 ? smooth(18.4, 20, hour) : 1 - smooth(5.6, 7, hour);
  const day = hour > 6.2 && hour < 19.6, ang = day ? (hour - 6.2) / 13.4 * Math.PI : ((hour + 24 - 19.6) % 24) / 10.6 * Math.PI, d = u.sunD.value.set(Math.cos(ang), Math.max(Math.sin(ang), .02) * .95 + .035, .36).normalize();
  sun.position.set(focus.x, 0, focus.z).addScaledVector(_v.set(d.x, Math.max(d.y, .2), d.z).normalize(), 260); sun.target.position.set(focus.x, 0, focus.z); sun.position.y += focus.y; sun.target.position.y = focus.y;
  u.night.value = nightness; u.cloud.value = lerp(.52, .95, rain); u.t.value = t; sea.material.uniforms.t.value = t;
  scene.fog.color.copy(u.hor.value); scene.fog.near = lerp(210, 50, rain); scene.fog.far = lerp(1050, 480, rain) * G.far; if (G.far < 1) scene.fog.near *= .5; sea.material.uniforms.fogC.value.copy(scene.fog.color); sea.material.uniforms.far.value = scene.fog.far;
  for (const m of ['shop', 'tower', 'glass', 'flat']) cityMats[m].emissiveIntensity = nightness * .85; cityMats.glow.color.setRGB(lerp(.1, 1.15, nightness), lerp(.13, 1.15, nightness), lerp(.17, 1.15, nightness)); cityMats.lantern.color.setScalar(lerp(.6, 1.3, nightness)); for (const s of signs) s.material.emissiveIntensity = lerp(.12, s.userData.glow, nightness);
  lampGlow.material.opacity = nightness; lampPool.material.opacity = nightness * .5; lampGlow.visible = lampPool.visible = nightness > .02;
}

/* ---------- paper map used by the minimap and the big map ---------- */
const MAP = { x0: -1960, z0: -930, s: coarse ? .42 : .6, w: 3650, h: 3500 };
const drawMap = () => islandMap(), AREA = (x, z) => areaName(x, z);