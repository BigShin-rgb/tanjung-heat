'use strict';
/* Loads Penang one area at a time. The city is a list of shapes (see ShapeList in world.js), sorted here into square areas.
   Every area has two layers. "big" holds what can be seen from far away and is made as far as the eye can see; "small" holds
   little things near the ground, which are only ever drawn close up, and is made just before the player gets there.
   Areas left behind are taken off the graphics card and made again when the player comes back. */

/* ---------- reading shapes ---------- */
let _map = new Int32Array(3000); const FLAT = [], tight = id => {                               // a shape with every shared corner stored once
  if (FLAT[id]) return FLAT[id]; const geo = SHAPES[id], s = geo.index ? geo._flat || (geo._flat = geo.toNonIndexed()) : geo, A = s.attributes, n = A.position.count, P = A.position.array, N = A.normal.array, U = A.uv && A.uv.array, C = A.color && A.color.array, seen = new Map(), keep = [], ix = new Uint16Array(n);
  for (let i = 0; i < n; i++) { const k = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U ? U[i * 2] : 0, U ? U[i * 2 + 1] : 0, C ? C[i * 3] + '/' + C[i * 3 + 1] + '/' + C[i * 3 + 2] : 0].join(); let q = seen.get(k); if (q === undefined) { seen.set(k, q = keep.length); keep.push(i); } ix[i] = q; }
  const pick3 = a => { const o = new Float32Array(keep.length * 3); keep.forEach((i, j) => { for (let e = 0; e < 3; e++) o[j * 3 + e] = a[i * 3 + e]; }); return o; }, u = new Float32Array(keep.length * 2); if (U) keep.forEach((i, j) => { u[j * 2] = U[i * 2]; u[j * 2 + 1] = U[i * 2 + 1]; });
  if (keep.length > V_.p.length / 3) { const m = keep.length + 500; V_.p = new Float32Array(m * 3); V_.q = new Float32Array(m * 3); V_.u = new Float32Array(m * 2); V_.c = new Float32Array(m * 3); _map = new Int32Array(m); }
  const p = pick3(P), b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < p.length; i++) { const e = i % 3 * 2; b[e] = Math.min(b[e], p[i]); b[e + 1] = Math.max(b[e + 1], p[i]); } return FLAT[id] = { n: keep.length, p, nrm: pick3(N), u, c: C ? pick3(C) : null, ix, raw: P, b };
};
const _box = new Float64Array(6);                              // x0 x1 y0 y1 z0 z1
function shapeBox(f, g, i) {
  const o = i * SHAPE_N, B_ = _box; if (!g[i]) { for (let a = 0; a < 3; a++) { const q = [f[o + a], f[o + 3 + a], f[o + 6 + a], f[o + 9 + a]]; B_[a * 2] = Math.min(...q); B_[a * 2 + 1] = Math.max(...q); } return B_; }
  const b = tight(g[i]).b; for (let a = 0; a < 3; a++) { let lo = f[o + a * 4 + 3], hi = lo; for (let e = 0; e < 3; e++) { const m = f[o + a * 4 + e], s = m * b[e * 2], t = m * b[e * 2 + 1]; lo += Math.min(s, t); hi += Math.max(s, t); } B_[a * 2] = lo; B_[a * 2 + 1] = hi; } return B_;
}
function shapePoints(b, i) { const P = tight(b.g[i]).raw, f = b.f, o = i * SHAPE_N, out = new Float64Array(P.length); for (let v = 0; v < P.length; v += 3) for (let a = 0; a < 3; a++) out[v + a] = f[o + a * 4] * P[v] + f[o + a * 4 + 1] * P[v + 1] + f[o + a * 4 + 2] * P[v + 2] + f[o + a * 4 + 3]; return out; }

/* ---------- shapes to corners ---------- */
const V_ = { n: 0, p: new Float32Array(9000), q: new Float32Array(9000), u: new Float32Array(6000), c: new Float32Array(9000), ix: null }, QUADIX = new Uint16Array([0, 1, 2, 0, 2, 3]);
function openShape(f, g, i) {
  const o = i * SHAPE_N; if (g[i]) tight(g[i]); const { p, q, u, c } = V_;
  if (!g[i]) {
    let x = f[o + 19], y = f[o + 20], z = f[o + 21]; if (!x && !y && !z) { const ax = f[o + 3] - f[o], ay = f[o + 4] - f[o + 1], az = f[o + 5] - f[o + 2], bx = f[o + 9] - f[o], by = f[o + 10] - f[o + 1], bz = f[o + 11] - f[o + 2]; x = ay * bz - az * by; y = az * bx - ax * bz; z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; }
    for (let v = 0; v < 4; v++) { for (let e = 0; e < 3; e++) { p[v * 3 + e] = f[o + v * 3 + e]; c[v * 3 + e] = f[o + 12 + e]; } q[v * 3] = x; q[v * 3 + 1] = y; q[v * 3 + 2] = z; }
    u[0] = u[6] = f[o + 15]; u[1] = u[3] = f[o + 16]; u[2] = u[4] = f[o + 17]; u[5] = u[7] = f[o + 18]; V_.n = 4; V_.ix = QUADIX; return;
  }
  const s = tight(g[i]), P = s.p, N = s.nrm, a = f[o], b = f[o + 1], d = f[o + 2], h = f[o + 4], j = f[o + 5], k = f[o + 6], l = f[o + 8], m = f[o + 9], r = f[o + 10], own = f[o + 12] < 0 && s.c, us = f[o + 15], vs = f[o + 16];
  let A = j * r - k * m, B1 = k * l - h * r, C1 = h * m - j * l, D = d * m - b * r, E = a * r - d * l, F_ = b * l - a * m, H = b * k - d * j, I = d * h - a * k, J = a * j - b * h; if (a * A + b * B1 + d * C1 < 0) { A = -A; B1 = -B1; C1 = -C1; D = -D; E = -E; F_ = -F_; H = -H; I = -I; J = -J; }
  for (let v = 0; v < s.n; v++) {
    const e = v * 3, X = P[e], Y = P[e + 1], Z = P[e + 2], x = N[e], y = N[e + 1], z = N[e + 2]; p[e] = a * X + b * Y + d * Z + f[o + 3]; p[e + 1] = h * X + j * Y + k * Z + f[o + 7]; p[e + 2] = l * X + m * Y + r * Z + f[o + 11];
    const nx = A * x + B1 * y + C1 * z, ny = D * x + E * y + F_ * z, nz = H * x + I * y + J * z, w = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; q[e] = nx / w; q[e + 1] = ny / w; q[e + 2] = nz / w; u[v * 2] = s.u[v * 2] * us; u[v * 2 + 1] = s.u[v * 2 + 1] * vs;
    if (own) { c[e] = s.c[e]; c[e + 1] = s.c[e + 1]; c[e + 2] = s.c[e + 2]; } else { c[e] = Math.max(0, f[o + 12]); c[e + 1] = f[o + 13]; c[e + 2] = f[o + 14]; }
  } V_.n = s.n; V_.ix = s.ix;
}
function rawShapes(b) { const o = newBatch(), g = b.g, f = b.f; for (let i = 0; i < b.n; i++) { openShape(f, g, i); const { p, q, u, c, ix } = V_; for (const v of ix) { o.p.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); o.n.push(q[v * 3], q[v * 3 + 1], q[v * 3 + 2]); o.u.push(u[v * 2], u[v * 2 + 1]); o.c.push(c[v * 3], c[v * 3 + 1], c[v * 3 + 2]); } } return o; }

/* ---------- one mesh being filled ---------- */
class Pile {
  constructor(uv) { this.v = 0; this.i = 0; this.P = new Float32Array(3072); this.N = new Int8Array(4096); this.C = new Uint16Array(4096); this.U = uv ? new Float32Array(2048) : null; this.I = new Uint32Array(2048); this.b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; }
  room(v, i) { const big = (a, n) => { const o = new a.constructor(n); o.set(a); return o; }; let c = this.P.length / 3; if (this.v + v > c) { while (this.v + v > c) c *= 2; this.P = big(this.P, c * 3); this.N = big(this.N, c * 4); this.C = big(this.C, c * 4); if (this.U) this.U = big(this.U, c * 2); } let d = this.I.length; if (this.i + i > d) { while (this.i + i > d) d *= 2; this.I = big(this.I, d); } }
  geometry() {
    const n = this.v, g = new THREE.BufferGeometry(), cb = free(new THREE.InterleavedBuffer(this.C.slice(0, n * 4), 4)), I = this.I.subarray(0, this.i); g.setAttribute('position', free(new THREE.BufferAttribute(this.P.slice(0, n * 3), 3))); g.setAttribute('normal', free(new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true))); g.setAttribute('color', new THREE.InterleavedBufferAttribute(cb, 3, 0, true)); if (this.U) g.setAttribute('uv', free(new THREE.BufferAttribute(this.U.slice(0, n * 2), 2))); g.setIndex(free(new THREE.BufferAttribute(n > 65535 ? I.slice() : new Uint16Array(I), 1)));
    const b = this.b, P = this.P, c = new THREE.Vector3((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); let r = 0; for (let i = 0; i < n * 3; i += 3) r = Math.max(r, (P[i] - c.x) ** 2 + (P[i + 1] - c.y) ** 2 + (P[i + 2] - c.z) ** 2); g.boundingSphere = new THREE.Sphere(c, Math.sqrt(r)); return g;
  }
}
const byte = v => Math.round(clamp(v, -1, 1) * 127), deep = v => Math.round(clamp(v, 0, 1) * 65535);
/* which: 0 every triangle, 1 only little ones near the ground, 2 all but those */
function pour(to, which) {
  const { n, p, q, u, c, ix } = V_, e2 = (a, b) => (p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2; to.room(n, ix.length); _map.fill(-1, 0, n); const { P, N, C, U, I, b } = to;
  for (let t = 0; t < ix.length; t += 3) {
    if (which) { const i = ix[t] * 3, j = ix[t + 1] * 3, k = ix[t + 2] * 3, little = p[i + 1] < 6 && p[j + 1] < 6 && p[k + 1] < 6 && e2(i, j) < 1.69 && e2(j, k) < 1.69 && e2(i, k) < 1.69; if (little !== (which === 1)) continue; }
    for (let e = 0; e < 3; e++) { const v = ix[t + e]; let w = _map[v]; if (w < 0) { w = _map[v] = to.v++; for (let a = 0; a < 3; a++) { const x = p[v * 3 + a]; P[w * 3 + a] = x; if (x < b[a * 2]) b[a * 2] = x; if (x > b[a * 2 + 1]) b[a * 2 + 1] = x; N[w * 4 + a] = byte(q[v * 3 + a]); C[w * 4 + a] = deep(c[v * 3 + a]); } if (U) { U[w * 2] = u[v * 2]; U[w * 2 + 1] = u[v * 2 + 1]; } } I[to.i++] = w; }
  }
}

/* ---------- dividing the world ---------- */
const AREA_SIZE = 220, AREAS = new Map(), LITTLE = ['plain', 'gloss'], stream = { log: [], made: 0, gone: 0, ms: 0, waits: 0, worst: 0 };
function divideWorld(scene) {
  stream.scene = scene;
  later(() => { for (const k in batches) { const b = batches[k], step = 24000; for (let s = 0; s < b.n; s += step) later(() => {                       // first find where every shape belongs
    for (let i = s; i < Math.min(b.n, s + step); i++) { const q = shapeBox(b.f, b.g, i), wide_ = Math.max(q[1] - q[0], q[5] - q[4]) > 260, id = wide_ ? 'all' : Math.floor((q[0] + q[1]) / 2 / AREA_SIZE) + ',' + Math.floor((q[4] + q[5]) / 2 / AREA_SIZE); let a = AREAS.get(id); if (!a) AREAS.set(id, a = { id, k: {}, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, big: null, small: null }); (a.k[k] || (a.k[k] = [])).push(i); a.x0 = Math.min(a.x0, q[0]); a.x1 = Math.max(a.x1, q[1]); a.z0 = Math.min(a.z0, q[4]); a.z1 = Math.max(a.z1, q[5]); }
  }); } });
  later(() => { for (const a of AREAS.values()) later(() => { for (const k in a.k) { const L = a.k[k], b = batches[k], f = new Float32Array(L.length * SHAPE_N), g = new Uint16Array(L.length); L.forEach((i, j) => { f.set(b.f.subarray(i * SHAPE_N, (i + 1) * SHAPE_N), j * SHAPE_N); g[j] = b.g[i]; }); a.k[k] = { f, g, n: L.length }; } }); });
  later(() => { for (const k in batches) delete batches[k]; });
}
const LEAFSHADE = {}, leafShade = k => LEAFSHADE[k] || (LEAFSHADE[k] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: cityMats[k].map, alphaTest: .45, side: THREE.DoubleSide }));
const NEARER = { gloss: 330, lantern: 240, wire: 260, names: 330, board: 600, mural: 400, glow: 760 };   // phones: how far away each of these is still worth drawing, before the picture level shortens it
function cityMesh(k, geo, small) {
  const m = new THREE.Mesh(geo, cityMats[k]); m.matrixAutoUpdate = false; m.visible = false;
  if (small) { m.userData.far = coarse ? 55 : 105; m.userData.shade = !coarse; m.receiveShadow = true; m.castShadow = false; blocks.push(m); }
  else { if (coarse && NEARER[k]) m.userData.far = NEARER[k]; wide.push(m); m.castShadow = !['ground', 'tile', 'wire', 'mural', 'lantern'].includes(k) && !(coarse && k === 'gloss'); m.receiveShadow = k !== 'glow'; if (k === 'foliage' || k === 'frond') m.customDepthMaterial = leafShade(k); }
  stream.scene.add(m); return m;
}
/* makes one layer of one area, pausing wherever the caller likes */
function* makeLayer(a, layer) {
  const small = layer === 'small', out = [];
  for (const k in a.k) {
    const little = LITTLE.includes(k); if (small && !little) continue; const { f, g, n } = a.k[k], piles = new Map(), cell = small ? 44 : ['plain', 'gloss', 'foliage', 'frond', 'lantern', 'glow'].includes(k) ? 110 : 220;
    for (let i = 0; i < n; i++) {
      const q = shapeBox(f, g, i); if (little) { const dx = q[1] - q[0], dy = q[3] - q[2], dz = q[5] - q[4]; if (!small && q[3] < 6 && dx * dx + dy * dy + dz * dz < 1.68) continue; if (small && q[2] >= 6) continue; }
      let mid = 0; if (coarse && little && !small) { const dx = q[1] - q[0], dy = q[3] - q[2], dz = q[5] - q[4]; mid = dx * dx + dy * dy + dz * dz < 30; }   /* phones: middling things get their own mesh, which is left out from afar */
      const id = (mid ? 'm' : '') + Math.floor((q[0] + q[1]) / 2 / cell) + ',' + Math.floor((q[4] + q[5]) / 2 / cell); let p = piles.get(id); if (!p) { piles.set(id, p = new Pile(!!cityMats[k].map)); p.mid = mid; } openShape(f, g, i); pour(p, little ? (small ? 1 : 2) : 0);
      if (p.v > 30000) { piles.delete(id); out.push([k, p.geometry(), p.mid]); yield; } else if (i % 24 === 23) yield;
    }
    for (const p of piles.values()) if (p.i) { out.push([k, p.geometry(), p.mid]); yield; }
  }
  a[layer] = out.map(([k, geo, mid]) => { const m = cityMesh(k, geo, small); if (mid) m.userData.far = 210; return m; }); stream.made++;
}
function dropLayer(a, layer) { const L = new Set(a[layer]), from = layer === 'small' ? blocks : wide; for (const m of L) { stream.scene.remove(m); m.geometry.dispose(); } let j = 0; for (const m of from) if (!L.has(m)) from[j++] = m; from.length = j; a[layer] = null; stream.gone++; }

/* ---------- keeping up with the player ---------- */
const areaGap = (a, x, z) => a.id === 'all' ? 0 : Math.hypot(Math.max(a.x0 - x, 0, x - a.x1), Math.max(a.z0 - z, 0, z - a.z1));
const reach = layer => layer === 'small' ? (coarse ? 55 : 105) * G.far + 75 : 1080 * G.far + 60;
let job = null, areaT = 0, wants = [];
function lookAround(x, z) {
  wants = []; for (const a of AREAS.values()) { const d = areaGap(a, x, z); for (const l of ['big', 'small']) { const r = reach(l); if (a[l]) { if (d > r + (l === 'small' ? 60 : 160)) dropLayer(a, l); } else if (d < r && !(job && job.a === a && job.l === l)) wants.push([d + (l === 'small' ? 0 : 30), a, l]); } } wants.sort((p, q) => q[0] - p[0]);
}
const nextJob = () => { const w = wants.pop(); return w ? { a: w[1], l: w[2], d: w[0], it: makeLayer(w[1], w[2]) } : null; };
function finish(a, l) { if (job && job.a === a && job.l === l) { while (!job.it.next().done); job = null; } else if (!a[l]) for (const _ of makeLayer(a, l)) void _; }
function streamAreas(budget) {
  if (!AREAS.size || stream.hold) return; const x = camera.position.x, z = camera.position.z, now = performance.now(), jumped = hyp(x - (stream.x || 0), z - (stream.z || 0)) > 40; stream.x = x; stream.z = z;
  if (jumped || now - areaT > 250) { areaT = now; lookAround(x, z); }
  if (jumped) for (const a of AREAS.values()) if (areaGap(a, x, z) < 70) for (const l of ['big', 'small']) if (!a[l]) { finish(a, l); stream.waits++; }   // a ride, a respawn: what is right here must be there at once
  if (!job) { while (wants.length && wants[wants.length - 1][1][wants[wants.length - 1][2]]) wants.pop(); job = nextJob(); } if (!job) return;
  const ms = budget || (wants.length > 12 ? 7 : 4); while (job && performance.now() - now < ms) if (job.it.next().done) { do job = nextJob(); while (job && job.a[job.l]); }
  const t = performance.now() - now; stream.ms += t; stream.worst = Math.max(stream.worst, t);
}
/* start-up: everything within r metres, in small steps */
async function firstAreas(x, z, r, say) {
  stream.hold = 1; const list = []; for (const a of AREAS.values()) { const d = areaGap(a, x, z); for (const l of ['big', 'small']) if (d < Math.min(r, reach(l))) list.push([a, l]); }
  let t = performance.now(), n = 0; for (const [a, l] of list) { for (const _ of makeLayer(a, l)) { void _; if (performance.now() - t > 90) { say(n / list.length); await breathe(); t = performance.now(); } } n++; }
  const have = new Set(blocks.concat(wide).map(m => m.material)); for (const k in cityMats) if (!have.has(cityMats[k]) && cityMats[k].isMaterial) { const p = new Pile(!!cityMats[k].map); p.room(3, 3); p.v = p.i = 3; p.b = [0, 0, -50, -50, 0, 0]; p.P.fill(-50, 0, 9); const m = cityMesh(k, p.geometry(), false); wide.splice(wide.indexOf(m), 1); }   // one speck of every surface not seen yet, so its paint is ready before it is
  stream.x = x; stream.z = z; stream.hold = 0;
}
