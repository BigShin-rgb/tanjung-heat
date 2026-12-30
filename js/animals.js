'use strict';
/* Street cats and dogs: bodies sculpted from blended shapes, skinned to a skeleton, with fur shells up close.
   They stroll the pavements, sit, nap, run from traffic, and can be petted. Nothing in the game can hurt them, but a dog that gets slapped will chase you. */

/* bones: pelvis, chest, neck, head, four tail joints, two ears, then four legs of three (front left, front right, back left, back right) */
const A_PEL = 0, A_CHE = 1, A_NEK = 2, A_HED = 3, A_TL = 4, A_EAR = 8, A_LEG = 10, A_NB = 22;
const KIND = {
  cat: {
    H: .25, k: .016, tau: .006, cell: [.0062, .013], fur: .0085, dens: 330, walk: .55, run: 5.6, amp: .07, seat: [.105, -.78], lie: .078, gap: .56,
    b: [[0, .225, -.11], [0, .23, 0], [0, .245, .115], [0, .3, .165]], tail: [[0, .24, -.17], .068, [.014, .0135, .0125, .0115, .009]], ear: [.027, .336, .163, .021, .043],
    F: [[.036, .2, .095], [.04, .125, .06], [.038, .036, .083], [.038, .013, .1]], R: [[.036, .21, -.12], [.046, .13, -.075], [.04, .065, -.145], [.04, .013, -.122]], rF: [.023, .015, .0135, .0105, .0145], rR: [.036, .02, .018, .0115, .0145],
    body: [[0, [0, .221, -.135], [0, .216, -.03], .05, .053, .92], [1, [0, .214, -.02], [0, .218, .085], .053, .05, .88], [2, [0, .236, .1], [0, .284, .15], .04, .035, 1], [3, [0, .304, .172], [0, .303, .18], .043, .04, 1.08], [3, [0, .29, .203], [0, .289, .21], .019, .016, 1.1], [3, [.012, .286, .207], [.013, .286, .211], .012, .011, 1], [3, [-.012, .286, .207], [-.013, .286, .211], .012, .011, 1], [3, [0, .275, .2], [0, .276, .204], .011, .01, 1]],
    eye: [.0195, .31, .0112], nose: [.294, .0052]
  },
  dog: {
    H: .5, k: .034, tau: .012, cell: [.0115, .025], fur: .011, dens: 230, walk: .95, run: 7, amp: .14, seat: [.2, -.78], lie: .165, gap: .84,
    b: [[0, .47, -.22], [0, .48, 0], [0, .52, .18], [0, .625, .33]], tail: [[0, .525, -.31], .078, [.027, .025, .022, .019, .012]], ear: [.052, .69, .326, .033, .08],
    F: [[.07, .42, .16], [.08, .27, .09], [.077, .078, .135], [.077, .024, .16]], R: [[.068, .45, -.23], [.086, .285, -.14], [.078, .138, -.29], [.078, .024, -.25]], rF: [.05, .031, .027, .0195, .027], rR: [.076, .038, .033, .02, .027],
    body: [[0, [0, .468, -.25], [0, .478, -.06], .088, .084, .88], [1, [0, .458, 0], [0, .452, .14], .104, .108, .8], [2, [0, .5, .15], [0, .605, .31], .092, .068, .9], [3, [0, .645, .345], [0, .642, .365], .071, .066, 1], [3, [0, .622, .4], [0, .609, .5], .046, .031, .95], [3, [0, .592, .39], [0, .588, .482], .029, .02, 1]],
    eye: [.037, .652, .0128], nose: [.621, .0145]
  },
  shih: {                                                       // Cookie
    label: 'Shih Tzu', small: 1, face: .62, shag: 1, tongue: [.281, .238], mouth: .29, low: .55, wrap: [-.095, -.015],
    H: .27, k: .022, tau: .009, cell: [.0098, .018], fur: .04, dens: 400, walk: .6, run: 4.8, amp: .065, seat: [.115, -.62], lie: .085, gap: .62,
    b: [[0, .2, -.13], [0, .205, 0], [0, .23, .1], [0, .315, .155]], tail: [[0, .25, -.18], .042, [.02, .025, .028, .027, .018]], ear: [.062, .362, .155, .002, .004],
    F: [[.046, .17, .085], [.051, .11, .06], [.05, .045, .076], [.05, .024, .09]], R: [[.046, .18, -.13], [.056, .115, -.1], [.052, .055, -.14], [.052, .024, -.125]], rF: [.036, .031, .029, .027, .028], rR: [.045, .035, .03, .027, .028],
    body: [[0, [0, .2, -.15], [0, .205, -.03], .07, .072, 1], [1, [0, .2, 0], [0, .207, .085], .075, .08, .98], [2, [0, .225, .1], [0, .285, .148], .063, .058, 1], [3, [0, .328, .163], [0, .325, .175], .066, .064, 1.08], [3, [0, .304, .212], [0, .299, .23], .034, .032, 1.25], [3, [0, .28, .2], [0, .274, .216], .03, .027, 1.2], [3, [.018, .301, .222], [.04, .262, .216], .019, .015, 1], [3, [-.018, .301, .222], [-.04, .262, .216], .019, .015, 1], [3, [0, .378, .158], [0, .386, .163], .034, .028, 1.15], [8, [.064, .362, .155], [.083, .283, .16], .021, .029, 1], [9, [-.064, .362, .155], [-.083, .283, .16], .021, .029, 1]],
    eye: [.031, .328, .0135], nose: [.314, .0115]
  },
  peke: {                                                       // Barley
    label: 'Pekingese', small: 1, face: .55, shag: 1, tongue: [.279, .23], mouth: .288, low: .62, wrap: [-.095, -.015],
    H: .28, k: .024, tau: .009, cell: [.0098, .018], fur: .042, dens: 390, walk: .55, run: 4.4, amp: .06, seat: [.12, -.6], lie: .09, gap: .64,
    b: [[0, .205, -.13], [0, .21, 0], [0, .235, .1], [0, .322, .15]], tail: [[0, .258, -.18], .042, [.022, .029, .033, .031, .02]], ear: [.072, .372, .148, .002, .004],
    F: [[.05, .17, .085], [.056, .11, .06], [.055, .045, .076], [.055, .025, .09]], R: [[.05, .18, -.13], [.06, .115, -.1], [.056, .055, -.14], [.056, .025, -.125]], rF: [.039, .034, .031, .028, .03], rR: [.049, .038, .032, .028, .03],
    body: [[0, [0, .206, -.15], [0, .21, -.03], .075, .077, 1], [1, [0, .206, 0], [0, .216, .08], .082, .09, 1], [2, [0, .235, .095], [0, .292, .14], .078, .072, 1.05], [3, [0, .334, .156], [0, .33, .168], .076, .073, 1.14], [3, [0, .306, .208], [0, .302, .22], .034, .032, 1.4], [3, [0, .282, .195], [0, .278, .206], .034, .03, 1.3], [3, [.02, .303, .212], [.044, .27, .205], .021, .017, 1], [3, [-.02, .303, .212], [-.044, .27, .205], .021, .017, 1], [3, [0, .385, .15], [0, .389, .155], .036, .032, 1.4], [8, [.078, .37, .148], [.103, .288, .15], .024, .033, 1], [9, [-.078, .37, .148], [-.103, .288, .15], .024, .033, 1]],
    eye: [.036, .332, .0148], nose: [.314, .0125]
  }
};
const _hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise3 = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b) => lerp(_hs(X, a, b), _hs(X + 1, a, b), u); return lerp(lerp(l(Y, Z), l(Y + 1, Z), v), lerp(l(Y, Z + 1), l(Y + 1, Z + 1), v), w); };

function sculpt(name) {
  const S = KIND[name], prims = S.body.map(q => q.slice()), bones = S.b.map((p, i) => ({ p, up: i - 1 })), T = S.tail;
  for (let i = 0; i < 4; i++) { const z = T[0][2] - i * T[1]; bones.push({ p: [0, T[0][1], z], up: i ? A_TL + i - 1 : A_PEL }); prims.push([A_TL + i, [0, T[0][1], z + (i ? 0 : T[1] * .4)], [0, T[0][1], z - T[1]], T[2][i], T[2][i + 1], 1]); }
  for (const s of [1, -1]) bones.push({ p: [s * S.ear[0], S.ear[1], S.ear[2]], up: A_HED });
  [[S.F, S.rF, A_CHE, 1], [S.F, S.rF, A_CHE, -1], [S.R, S.rR, A_PEL, 1], [S.R, S.rR, A_PEL, -1]].forEach(([q, r, up, s], l) => {
    const m = p => [p[0] * s, p[1], p[2]], b = A_LEG + l * 3; for (let j = 0; j < 3; j++) { bones.push({ p: m(q[j]), up: j ? b + j - 1 : up }); prims.push([b + j, m(q[j]), m(q[j + 1]), r[j], r[j + 1] * (j === 2 ? .85 : 1), 1]); }
    const d = m(q[3]); prims.push([b + 2, d, [d[0], d[1], d[2] + r[4] * .75], r[4] * .92, r[4], 1.08]);
  });
  const dist = (q, x, y, z) => { const [, a, b, r0, r1, sx] = q; x = a[0] + (x - a[0]) / sx; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), u = x - a[0] - dx * t, v = y - a[1] - dy * t, w = z - a[2] - dz * t; return Math.sqrt(u * u + v * v + w * w) - r0 - (r1 - r0) * t; };
  const F1 = new Float64Array(prims.length * 13); prims.forEach((q, i) => { const [n, a, b, r0, r1, sx] = q, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; F1.set([a[0], a[1], a[2], dx, dy, dz, dx * dx + dy * dy + dz * dz, r0, r1 - r0, sx, n === A_HED ? S.k * .55 : n === A_EAR || n === A_EAR + 1 ? S.k * .25 : S.k, n, 0], i * 13); }); const F1n = F1.length;
  const f = (X, y, z) => { let d = 9; for (let i = 0; i < F1n; i += 13) { const ax = F1[i], ay = F1[i + 1], az = F1[i + 2], dx = F1[i + 3], dy = F1[i + 4], dz = F1[i + 5], x = ax + (X - ax) / F1[i + 9]; let t = ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / F1[i + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = x - ax - dx * t, v = y - ay - dy * t, w = z - az - dz * t, e = Math.sqrt(u * u + v * v + w * w) - F1[i + 7] - F1[i + 8] * t, k = F1[i + 10], g = d - e, m = k - (g < 0 ? -g : g), h = m > 0 ? m / k : 0; d = (d < e ? d : e) - h * h * k * .25; } return d; };
  const lo = [-.16, -.01, S.tail[0][2] - T[1] * 4 - .04], hi = [.16, S.ear[1] + .06, S.body[4][2][2] + .06];
  const grad = (x, y, z, e) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hyp(a, b, c) || 1; return [a / l, b / l, c / l]; };
  const front = (x, y) => { let z = hi[2]; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .0003) break; z -= d * .8; } return z; };

  const mesh = c => {                                          // surface nets over a grid, skipping empty blocks
    const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / c / 4) * 4 + 1), [X, Y, Z] = N, V = new Float32Array(X * Y * Z).fill(1), id = (i, j, k) => i + X * (j + Y * k), at = (i, j, k) => f(lo[0] + i * c, lo[1] + j * c, lo[2] + k * c);
    for (let k = 0; k < Z; k += 4) for (let j = 0; j < Y; j += 4) for (let i = 0; i < X; i += 4) { const d = at(i + 1.5, j + 1.5, k + 1.5), skip = Math.abs(d) > c * 4.5 + S.k * .5; for (let n = k; n < Math.min(Z, k + 4); n++) for (let m = j; m < Math.min(Y, j + 4); m++) for (let l = i; l < Math.min(X, i + 4); l++) V[id(l, m, n)] = skip ? d : at(l, m, n); }
    const P = [], IX = [], vid = new Int32Array(X * Y * Z).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
      const o0 = id(i, j, k), n0_ = V[o0] < 0; if (n0_ === V[o0 + 1] < 0 && n0_ === V[o0 + X] < 0 && n0_ === V[o0 + X + 1] < 0 && n0_ === V[o0 + X * Y] < 0 && n0_ === V[o0 + X * Y + 1] < 0 && n0_ === V[o0 + X * Y + X] < 0 && n0_ === V[o0 + X * Y + X + 1] < 0) continue; const v = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
      let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); n++; }
      vid[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / n) * c, lo[1] + (j + y / n) * c, lo[2] + (k + z / n) * c);
    }
    const n0 = P.length / 3, NO = []; for (let i = 0; i < n0; i++) { let [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let r = 0; r < 2; r++) { const g = grad(x, y, z, c * .3), d = f(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; NO.push(...grad(x, y, z, c * .5)); }
    const tri = (a, b, d) => { const e = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [A, B, C] = [e(a), e(b), e(d)], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], o = (u[1] * v[2] - u[2] * v[1]) * NO[a * 3] + (u[2] * v[0] - u[0] * v[2]) * NO[a * 3 + 1] + (u[0] * v[1] - u[1] * v[0]) * NO[a * 3 + 2]; o > 0 ? IX.push(a, b, d) : IX.push(a, d, b); };
    const J = [1, X, X * Y]; for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = id(i, j, k), s = V[o] < 0; for (let a = 0; a < 3; a++) if (s !== (V[o + J[a]] < 0)) { const u = J[(a + 1) % 3], v = J[(a + 2) % 3], q = [vid[o], vid[o - u], vid[o - u - v], vid[o - v]]; if (q.some(e => e < 0)) continue; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } }
    const SI = [], SW = [], FL = [], W1 = new Float32Array(A_NB); for (let i = 0; i < n0; i++) {
      const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], w = W1.fill(0); for (let i = 0; i < F1n; i += 13) { const ax = F1[i], ay = F1[i + 1], az = F1[i + 2], dx = F1[i + 3], dy = F1[i + 4], dz = F1[i + 5], x = ax + (p[0] - ax) / F1[i + 9]; let t = ((x - ax) * dx + (p[1] - ay) * dy + (p[2] - az) * dz) / F1[i + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = x - ax - dx * t, v = p[1] - ay - dy * t, z = p[2] - az - dz * t, e = Math.sqrt(u * u + v * v + z * z) - F1[i + 7] - F1[i + 8] * t; w[F1[i + 11]] += Math.exp(-(e > 0 ? e : 0) / S.tau); } const o = []; for (let r = 0; r < 4; r++) { let m = -1; for (let b = 0; b < A_NB; b++) if (!o.includes(b) && (m < 0 || w[b] > w[m])) m = b; o.push(m); } const t = o.reduce((s, b) => s + w[b], 0); SI.push(...o); SW.push(...o.map(b => w[b] / t));
      const b = o[0]; FL.push(S.fur * (b === A_HED ? lerp(1, S.face || .22, smooth(S.b[3][2] + S.H * .04, S.b[3][2] + S.H * .15, p[2])) * (S.shag ? smooth(S.eye[2] * .9, S.eye[2] * 2.4, hyp(Math.abs(p[0]) - S.eye[0], p[1] - S.eye[1], p[2] < S.b[3][2] ? 9 : 0)) * smooth(.008, .026, hyp(p[0], p[1] - S.nose[0], p[2] < S.b[3][2] ? 9 : 0)) : 1) : b === A_NEK || b === A_CHE ? 1.25 : b >= A_TL && b < A_EAR ? 1.6 : b >= A_LEG ? ((b - A_LEG) % 3 ? (S.shag ? .62 : .4) : .9) : S.wrap && p[2] > S.wrap[0] && p[2] < S.wrap[1] ? .3 : 1));
    }
    const [ex, ey, ez, W, HH] = S.ear, nu = 8, nv = 7; for (const s of [1, -1]) { const base = P.length / 3; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const V = v / nv, U = u / nu * 2 - 1, w = W * Math.pow(1 - V, .72) + .0012; P.push(s * ex + U * w + s * V * HH * .2, ey + V * HH - HH * .12, ez - (1 - U * U) * w * .75 + .3 * W - V * HH * .08); const l = hyp(U * .9, .2, 1); NO.push(-U * .9 / l, .2 / l, 1 / l); SI.push(A_EAR + (s < 0 ? 1 : 0), A_HED, 0, 0); SW.push(1, 0, 0, 0); FL.push(S.fur * .12); } for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = base + v * (nu + 1) + u; IX.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const G = new THREE.BufferGeometry(), F = (n, a, s) => G.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', P, 3); F('normal', NO, 3); F('skinWeight', SW, 4); F('fl', FL, 1); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); G.setIndex(IX); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, S.H * .7, 0), S.H * 2.2); G.earAt = n0; return G;
  };
  if (S.wrap) {                                                 // a soft cloth band round the tummy
    const nu = 28, nv = 6, P = [], N = [], U = [], SI = [], SW = [], I = [], cy = .205, own = S.body.slice(0, 2), rad = (a, z) => { for (let r = .16; r > .02; r -= .002) if (own.some(q => dist(q, Math.sin(a) * r, cy + Math.cos(a) * r, z) < 0)) return r; return .05; };
    for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const a = u / nu * Math.PI * 2, t = v / nv, z = lerp(S.wrap[0], S.wrap[1], t), r = rad(a, z) + .023 + Math.sin(t * Math.PI) * .005 + Math.sin(a * 9 + t * 3) * .0009; P.push(Math.sin(a) * r, cy + Math.cos(a) * r, z); N.push(Math.sin(a), Math.cos(a), 0); U.push(u / nu * 9, t * 2.2); const k = smooth(-.09, .02, z); SI.push(A_PEL, A_CHE, 0, 0); SW.push(1 - k, k, 0, 0); if (u < nu && v < nv) { const q = v * (nu + 1) + u; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
    const g = S.band = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .2, 0), .6);
  }
  S.bones = bones; if (coarse) { const m = mesh(S.cell[1]); S.geo = [m, m]; } else S.geo = S.cell.map(mesh); S.front = front; S.inv = bones.map(b => new THREE.Matrix4().makeTranslation(-b.p[0], -b.p[1], -b.p[2]));
  S.leg = [S.F, S.F, S.R, S.R].map(q => { const a = (p, r) => Math.atan2(p[2] - r[2], p[1] - r[1]), l = (p, r) => hyp(p[1] - r[1], p[2] - r[2]); return { A: q[0], C: q[2], l1: l(q[1], q[0]), l2: l(q[2], q[1]), a1: a(q[1], q[0]), a2: a(q[2], q[1]), bend: Math.sign(wrap(a(q[1], q[0]) - a(q[2], q[0]))) }; });
}

/* ---------- coats ---------- */
const COATS = {
  cat: [{ n: 'Oyen', a: '#d98a42', b: '#a9541c', w: '#f4e2c8', eye: '#c9962e', tabby: 1 }, { n: 'Belang', a: '#8f8475', b: '#3a332c', w: '#ded5c6', eye: '#9aa83c', tabby: 1 }, { n: 'Tompok', a: '#f1ece2', b: '#26221f', w: '#f6f2ea', eye: '#b9a23a', patch: .56 }, { n: 'Comel', a: '#f3ede2', b: '#c8752f', b2: '#2b2522', w: '#f6f1e8', eye: '#a8a03a', patch: .47 }, { n: 'Arang', a: '#24211f', b: '#1a1817', w: '#2b2826', eye: '#d0a52c' }, { n: 'Stokin', a: '#2a2726', b: '#211e1d', w: '#f3efe8', eye: '#8fae4a', tux: 1 }],
  dog: [{ n: 'Biskut', a: '#bd8a55', b: '#8f6238', w: '#e6cfa9', eye: '#3c2413', mask: 1 }, { n: 'Kopi', a: '#2b2320', b: '#1d1816', w: '#a96b36', eye: '#3c2413' }, { n: 'Bobby', a: '#efe7d8', b: '#94603a', w: '#f5efe4', eye: '#3c2413', patch: .54 }, { n: 'Kaya', a: '#7b5133', b: '#4b2f1f', w: '#b98d62', eye: '#4a2c16', mask: 1, tabby: 1 }, { n: 'Santan', a: '#e6d5b6', b: '#cfb58c', w: '#f3e8d2', eye: '#3a2414' }]
};
/* the family's own two dogs: always near the starting point */
const HOMEDOGS = [{ n: 'Cookie', k: 'shih', a: '#9a8b7d', b: '#5d5148', w: '#fbf3e6', eye: '#2a1a10', shade: 1, ears: '#665950' }, { n: 'Barley', k: 'peke', a: '#fffaf0', b: '#f0e2c8', w: '#fffdf6', eye: '#17100c', ears: '#f1e0c4' }], HOME = [[250.6, 16.2], [250.8, 18.2]];
const bandMat = (() => { let m = null; return () => m || (m = new THREE.MeshStandardMaterial({ skinning: true, side: THREE.DoubleSide, roughness: .9, map: tex(canvas(64, 64, g => { g.fillStyle = '#f5f8fa'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(120,170,215,.5)'; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32); }), 1) })); })();
function paint(name, c, G) {
  const S = KIND[name], cat = name === 'cat', H = S.H, P = G.attributes.position, N = G.attributes.normal, SI = G.attributes.skinIndex, out = new Float32Array(P.count * 3), L = {}, col = k => L[k] || (L[k] = lin(k)), q = new THREE.Color(), [ex, ey, er] = S.eye, ez = S.front(ex, ey), hz = S.b[3][2], my = S.body[4][1][1], sd = c.n.length * 3.7;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), b = SI.getX(i), ax = Math.abs(x), head = b === A_HED, tail = b >= A_TL && b < A_EAR, ear = i >= G.earAt, leg = b >= A_LEG, j = (b - A_LEG) % 3, u = y / H, fz = noise3(x * 24 / H, y * 24 / H, z * 24 / H) - .5; q.copy(col(c.a)).multiplyScalar(1 + fz * .16);
    if (c.tabby) { let s = head ? Math.sin(ax * 95 / H + (z - hz) * 14 / H) * smooth(.02, .16, (y - S.b[3][1]) / H + .06) : tail ? Math.sin(z * 34 / H) : leg ? Math.sin(y * 42 / H + z * 8) * .8 : Math.sin(z * 26 / H + Math.sin(y * 11 / H + 1) * 1.4 + fz * 2); s = smooth(.1, .7, s) * (leg || tail || head ? 1 : smooth(.68, .86, u)); if (!leg && !head && !tail) s = Math.max(s, smooth(.05, .02, ax / H) * smooth(.98, 1.05, u)); q.lerp(col(c.b), s * (cat ? .85 : .55)); }
    if (c.patch) { const n = noise3(x * 5.5 / H + sd, y * 5.5 / H + sd, z * 4.2 / H) + (tail ? .2 : 0) + (head && y > ey - .01 * H && ax > .03 * H ? .16 : 0); q.lerp(col(c.b2 && noise3(x * 4 / H + 9, y * 4 / H, z * 3.6 / H + sd) > .5 ? c.b2 : c.b), smooth(c.patch, c.patch + .05, n)); }
    const belly = tail || leg ? 0 : smooth(-.35, -.8, N.getY(i)) * (head ? 0 : 1), chest = !leg && !tail && !head ? smooth(.45, .8, N.getZ(i)) * smooth(.12, .3, z / H) : 0, sock = leg && j === 2 ? 1 : leg && j === 1 ? smooth(.3, .2, u) : 0, muz = head ? smooth(.07, .12, (z - hz) / H) * smooth(.03, -.02, (y - my) / H) : 0;
    const white = c.tux ? Math.max(belly, chest, sock, muz) : Math.max(belly * .8, chest * .6, sock * (cat && c.tabby ? .55 : cat ? 0 : .5), muz * .85); q.lerp(col(c.w), clamp(white, 0, 1));
    if (c.k) {
      if (c.shade) { const back = tail ? .5 : leg ? 0 : smooth(.5, .82, u) * .85; q.lerp(col(c.b), clamp(back * (.55 + fz * 1.6), 0, 1)); if (leg) q.lerp(col(c.w), smooth(.62, .4, u) * .85); if (head) { q.lerp(col(c.b), smooth(ey + .012, ey + .04, y) * .6); q.lerp(col(c.w), smooth(ey + .004, ey - .012, y) * smooth(hz - .01, hz + .03, z) * .92); q.lerp(col(c.w), smooth(.011, .005, ax) * smooth(hz + .02, hz + .05, z) * .7); } if (!leg && !tail && !head) q.lerp(col(c.w), Math.max(chest, smooth(.62, .42, u)) * .85); }
      if (b === A_EAR || b === A_EAR + 1) q.copy(col(c.ears)).multiplyScalar(1 + fz * .25); if (head && y < S.mouth + .004) q.lerp(col('#3a2620'), smooth(.0026, .0008, Math.abs(y - S.mouth - ax * .1)) * smooth(hz + .05, hz + .07, z) * smooth(.034, .026, ax) * .75);
    }
    if (c.mask && head) q.lerp(col('#2c211b'), smooth(.13, .24, (z - hz) / H) * .72);
    if (ear) { const v = clamp((y - S.ear[1]) / S.ear[4] + .12, 0, 1), U = Math.abs(ax - S.ear[0] - v * S.ear[4] * .2) / S.ear[3]; q.copy(col(c.patch || c.tux ? c.b : c.a)).lerp(col(c.b), .35); q.lerp(col('#c78f80'), smooth(.55, .2, U + v * .45) * .75); }
    if (head) { const d = hyp(ax - ex, y - ey, (z - ez) * .7); q.lerp(col('#1d1613'), smooth(er * (c.k ? 1.35 : 1.75), er * (c.k ? .95 : 1.1), d) * .9); if (!cat && !c.k && z > S.b[3][2] + .06) q.lerp(col('#1b1311'), smooth(.006, .002, Math.abs(y - (.595 + (z - .47) * -.03 + ax * .12))) * .8); if (cat && z > .205) q.lerp(col('#4a2f29'), smooth(.0035, .001, ax) * smooth(.293, .288, y) * smooth(.276, .281, y) * .8); }
    out[i * 3] = q.r; out[i * 3 + 1] = q.g; out[i * 3 + 2] = q.b;
  }
  return new THREE.BufferAttribute(out, 3);
}
const FURN = coarse ? 4 : 9, furN = S => S.shag ? FURN * 2 : FURN, furMats = {};
const SHAG_V = '#include <begin_vertex>\nvR=position;vS=sh;float cl=sin(position.x*190.+position.y*90.)*sin(position.z*170.-position.y*60.)*sin(position.y*150.+position.x*40.);vC=cl;transformed+=(objectNormal*(sh-.35*sh*sh)+vec3(cl*.35,-1.05+cl*.3,-.35)*sh*sh)*fl*(.86+.4*cl);', SHAG_F = '#include <color_fragment>\n{vec3 q=vR*DENS,c=floor(q);float h=h3(c);if(vS>0.){float r=length(fract(q)-.5);if(h<vS*.8-.12||r>.86*(1.-vS*.6))discard;}diffuseColor.rgb*=mix(LOW,1.14,sqrt(vS))*(.96+.08*h+.1*vC);}';
const furMat = name => furMats[name] || (furMats[name] = (() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, envMapIntensity: .45, skinning: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float fl;attribute float sh;varying vec3 vR;varying float vS;\n' + s.vertexShader.replace('#include <begin_vertex>', KIND[name].shag ? SHAG_V : '#include <begin_vertex>\nvR=position;vS=sh;transformed+=(objectNormal*sh+vec3(0.,-.55,-.8)*sh*sh*.75)*fl;');
    s.vertexShader = 'varying float vC;\n' + s.vertexShader; s.fragmentShader = 'varying float vC;\n' + s.fragmentShader;
    s.fragmentShader = `varying vec3 vR;varying float vS;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n` + s.fragmentShader.replace('#include <color_fragment>', KIND[name].shag ? SHAG_F.replace('DENS', KIND[name].dens.toFixed(1)).replace('LOW', name === 'peke' ? '.92' : '.74') : `#include <color_fragment>\n{vec3 q=vR*${KIND[name].dens.toFixed(1)},c=floor(q);float h=h3(c);if(vS>0.){float r=length(fract(q)-.5-(vec3(h,fract(h*7.),fract(h*13.))-.5)*.3);if(h<vS*.75-.1||r>.78*(1.-vS*.72))discard;}diffuseColor.rgb*=mix(.62,1.18,vS)*(.86+.28*h);}`);
  }; m.customProgramCacheKey = () => 'fur' + name; return m;
})());
function coatGeo(name, c) {                                    // each coat shares its shape and only owns its colours
  if (c.geo) return c.geo; const S = KIND[name]; if (!S.geo) sculpt(name); return c.geo = S.geo.map((G, i) => { const g = new THREE.BufferGeometry(); for (const a in G.attributes) g.setAttribute(a, G.attributes[a]); g.setIndex(G.index); g.setAttribute('color', paint(name, c, G)); g.boundingSphere = G.boundingSphere; if (i !== (coarse ? 1 : 0)) return [g]; const f = new THREE.InstancedBufferGeometry(); for (const a in g.attributes) f.setAttribute(a, g.attributes[a]); f.setIndex(g.index); const fn = furN(S); f.instanceCount = fn; f.setAttribute('sh', new THREE.InstancedBufferAttribute(Float32Array.from({ length: fn }, (_, k) => (k + 1) / fn), 1)); f.boundingSphere = G.boundingSphere; return [g, f]; });
}
const glossy = c => glossy[c] || (glossy[c] = new THREE.MeshStandardMaterial({ color: lin(c), roughness: .18, envMapIntensity: 1 }));
const eyeGeos = {}, eyeGeo = (c, cat) => eyeGeos[c + cat] || (eyeGeos[c + cat] = (() => { const g = new THREE.SphereGeometry(1, 20, 20).rotateX(Math.PI / 2), p = g.attributes.position, o = [], I = lin(c).multiplyScalar(cat ? .62 : 1), K = lin('#0b0908'), D = lin('#1b120e'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = hyp(x, y), z = p.getZ(i), q = z < 0 || r > .86 ? D : (cat ? hyp(x * 1.7, y) : r) < (cat ? .66 : .5) ? K : I; o.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(o, 3)); return g; })()), eyeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, envMapIntensity: 1.2 });
const TONGUE = new THREE.SphereGeometry(1, 12, 8), whiskMat = new THREE.LineBasicMaterial({ color: '#efe9de', transparent: true, opacity: .55 });

/* ---------- one animal ---------- */
const animals = [], FRIENDS = new Set();
function makeAnimal(kind, x, z, coat) {
  const c = coat || pick(COATS[kind]), form = c.k || kind, S = KIND[form], geo = coatGeo(form, c), g = new THREE.Group(), r = new THREE.Group(); g.add(r); const B = S.bones.map(b => { const o = new THREE.Bone(), u = b.up >= 0 ? S.bones[b.up].p : [0, 0, 0]; o.position.set(b.p[0] - u[0], b.p[1] - u[1], b.p[2] - u[2]); return o; }); S.bones.forEach((b, i) => (b.up >= 0 ? B[b.up] : r).add(B[i]));
  const sk = new THREE.Skeleton(B, S.inv), M = furMat(form), skin = (G, cast) => { const m = new THREE.SkinnedMesh(G, M); m.bind(sk, new THREE.Matrix4()); m.castShadow = cast; m.receiveShadow = true; r.add(m); return m; }, near = skin(geo[0][0], true), far = skin(geo[1][0], true), fur = skin(geo[coarse ? 1 : 0][1], false), H = S.b[3], put = (m, x, y, z, a, b, d) => { m.position.set(x - H[0], y - H[1], z - H[2]); m.scale.set(a, b, d); B[A_HED].add(m); return m; }, [ex, ey, er] = S.eye, eyes = [1, -1].map(s => { const m = put(new THREE.Mesh(eyeGeo(c.eye, kind === 'cat'), eyeMat), s * ex, ey, S.front(ex, ey) - er * .74, er, er, er); m.rotation.y = s * (kind === 'cat' ? .3 : .5); return m; });
  const nz = S.front(0, S.nose[0]); put(new THREE.Mesh(TONGUE, glossy(kind === 'cat' ? (c.tabby || c.patch ? '#b9705f' : '#3a2826') : '#15110f')), 0, S.nose[0], nz - S.nose[1] * .35, S.nose[1] * 1.15, S.nose[1] * .8, S.nose[1] * .8);
  let tongue = null, wh = null; if (kind === 'dog') { tongue = put(new THREE.Mesh(TONGUE, glossy('#cf6a70')), 0, ...(S.tongue || [.575, .492]), ...(S.small ? [.009, .016, .004] : [.015, .03, .006])); tongue.rotation.x = -.25; tongue.visible = false; } else { const p = []; for (const s of [1, -1]) for (let i = 0; i < 4; i++) p.push(s * .016, .287 + i * .0025 - H[1], .214 - H[2], s * (.062 + i % 2 * .008), .272 + i * .011 - H[1], .207 - H[2]); wh = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), whiskMat); B[A_HED].add(wh); }
  if (S.band) { const m = new THREE.SkinnedMesh(S.band, bandMat()); m.bind(sk, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; r.add(m); }
  const size = c.k ? 1.12 : rand(.94, 1.08); r.scale.setScalar(size); const short = kind === 'cat' && Math.random() < .3; if (short) B[A_TL + 1].scale.setScalar(.5);
  const a = { kind, S, c, g, r, B, sk, near, far, fur, eyes, tongue, wh, size, x, z, y: 0, h: rand(-3, 3), v: 0, ph: Math.random(), t: rand(0, 9), state: 'sit', T: rand(3, 9), to: null, sit: 1, lie: 0, joy: 0, look: 0, nod: 0, bk: rand(1, 5), hop: 0, flop: kind === 'dog' && !c.k ? pick([0, 0, 1]) : 0, voice: rand(4, 14), follow: 0 };
  scene_.add(g); animals.push(a); return a;
}
function dropAnimal(a) { scene_.remove(a.g); a.sk.dispose(); if (a.wh) a.wh.geometry.dispose(); const i = animals.indexOf(a); if (i >= 0) animals.splice(i, 1); }

const _rx = (y, z, t) => { const c = Math.cos(t), s = Math.sin(t); return [y * c - z * s, y * s + z * c]; };
function poseAnimal(a, dt) {
  const { S, B, kind } = a, cat = kind === 'cat', H = S.H, e = Math.min(1, dt * 5), v = a.v; a.t += dt; const sitting = a.state === 'sit' || a.state === 'pet' ? 1 : 0, lying = a.state === 'nap' ? 1 : 0; a.sit = lerp(a.sit, v > .15 ? 0 : sitting, e); a.lie = lerp(a.lie, v > .15 ? 0 : lying, e * .7); const si = smooth(0, 1, a.sit) * (1 - a.lie), li = smooth(0, 1, a.lie), st = Math.max(0, 1 - si - li);
  const run = smooth(S.walk * 1.9, S.run * .7, v), trot = smooth(S.walk * .9, S.walk * 1.7, v), amp = Math.min(S.amp * (1 + run * .75), v * .5), duty = lerp(.62, .36, run), stride = Math.max(H * .3, 2 * amp / duty); a.ph = (a.ph + v * dt / stride) % 1; const go = smooth(.03, .2, v), W = Math.PI * 2;
  const bob = Math.sin(a.ph * W * 2) * H * .018 * go * (1 - run) + Math.max(0, Math.sin(a.ph * W)) * H * .16 * run, breath = Math.sin(a.t * (lying ? 1.6 : 2.6)) * H * .006, pitch = Math.sin(a.ph * W + .8) * .16 * run + si * S.seat[1];
  const py = lerp(lerp(S.b[0][1], S.seat[0], si), S.lie, li) + bob + breath, pz = S.b[0][2] + si * H * .1, cp = lerp(-Math.sin(a.ph * W + .8) * .26 * run, .3, si), ct = pitch + cp; B[A_PEL].position.set(0, py, pz); B[A_PEL].rotation.set(pitch, Math.sin(a.ph * W) * .07 * go, 0); B[A_CHE].rotation.set(cp, -Math.sin(a.ph * W) * .1 * go, 0);
  const jp = [0, 0], off = (p, q) => [p[1] - q[1], p[2] - q[2]], c0 = _rx(...off(S.b[1], S.b[0]), pitch), OFF = [[.5, 0, .25, .75], [.5, 0, 0, .5], [.52, .64, 0, .12]];
  for (let l = 0; l < 4; l++) {
    const L = S.leg[l], fr = l < 2, i = A_LEG + l * 3, par = fr ? ct : pitch, o = fr ? _rx(...off(L.A, S.b[1]), ct) : _rx(...off(L.A, S.b[0]), pitch), hy = py + (fr ? c0[0] : 0) + o[0], hz = pz + (fr ? c0[1] : 0) + o[1];
    const f0 = lerp(OFF[0][l], OFF[1][l], trot), ph = (a.ph + lerp(f0, OFF[2][l], run)) % 1, sw = ph > duty ? (ph - duty) / (1 - duty) : -1, fz = sw < 0 ? lerp(amp, -amp, ph / duty) : lerp(-amp, amp, smooth(0, 1, sw)), fy = sw < 0 ? 0 : Math.sin(sw * Math.PI) * H * lerp(.13, .24, run);
    let ty = L.C[1] + fy * go, tz = L.C[2] + fz * go, t3 = sw < 0 ? 0 : Math.sin(sw * Math.PI) * lerp(.7, 1.2, run) * go;
    if (fr) { tz = lerp(lerp(tz, hz + H * .03, si), hz + H * .3, li); ty = lerp(ty, H * .055, li); t3 = lerp(t3, -.9, li); } else { tz = lerp(lerp(tz, hz + H * .02, si), hz + H * .06, li); ty = lerp(ty, H * .06, si + li); t3 = lerp(t3, -1.35, si + li); }
    let dy = ty - hy, dz = tz - hz, d = hyp(dy, dz), mx = (L.l1 + L.l2) * .997, mn = Math.abs(L.l1 - L.l2) * 1.05; if (d > mx) { dy *= mx / d; dz *= mx / d; d = mx; } d = Math.max(d, mn);
    const w1 = Math.atan2(dz, dy) + L.bend * Math.acos(clamp((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1)), kz = L.l1 * Math.sin(w1), ky = L.l1 * Math.cos(w1), w2 = Math.atan2(dz - kz, dy - ky), r1 = wrap(w1 - L.a1), r2 = wrap(w2 - L.a2);
    B[i].rotation.set(r1 - par, 0, (l % 2 ? -1 : 1) * (fr ? .02 : .1) * (si + li)); B[i + 1].rotation.x = wrap(r2 - r1); B[i + 2].rotation.x = wrap(t3 - r2);
  }
  /* head, ears, eyes and tail carry the mood */
  const joy = a.joy, pet = a.state === 'pet' ? 1 : 0, sleepy = li * (a.look ? .2 : 1), nk = lerp(lerp(0, .22, run), -ct * .55, si) + sleepy * (cat ? .55 : .75), wob = Math.sin(a.t * 2.3); B[A_NEK].rotation.set(nk + (st ? Math.sin(a.ph * W * 2) * .04 * go : 0), a.look * .45, 0); B[A_HED].rotation.set(-ct * si * .45 - nk * .25 * sleepy - a.nod + joy * (cat ? -.16 + wob * .09 : -.12), a.look * .55 + pet * wob * .1, pet * Math.sin(a.t * 1.7) * (cat ? .3 : .16));
  for (const s of [0, 1]) { const k = s ? -1 : 1, tw = Math.sin(a.t * 1.3 + s * 2) > .97 ? .25 : 0; B[A_EAR + s].rotation.set(a.flop ? .75 : -joy * (cat ? .15 : .35) - run * .5, k * tw, -k * (a.flop ? .95 : joy * (cat ? .22 : .3))); }
  if ((a.bk -= dt) < 0) a.bk = rand(2, 6); const lid = sleepy > .7 ? .1 : a.bk < .16 ? .15 : cat && joy > .4 ? lerp(1, .3, joy) : 1; for (const q of a.eyes) q.scale.y = S.eye[2] * lid;
  if (a.tongue) { a.tongue.visible = joy > .3 || run > .5 || a.follow > 0; a.tongue.scale.y = (.026 + Math.sin(a.t * 17) * .004) * (S.small ? .55 : 1); }
  for (let i = 0; i < 4; i++) { const b = B[A_TL + i].rotation; if (cat) { const up = lerp(lerp(.12, .95, Math.max(joy, go * (1 - run) * .8)), .1, Math.max(li, run)) * [1.25, .35, .15, -.35][i]; b.set(lerp(up, i ? .1 : si * .75 - .1, si * (1 - joy * .8)), Math.sin(a.t * 1.5 - i * .8) * (.16 + si * .22) + li * .55, 0); } else b.set(lerp([.75, .55, .55, .5][i], [-.35, .1, .1, .1][i], Math.max(li, run * .6)) + (i ? 0 : si * .55), Math.sin(a.t * lerp(5, 17, joy) - i * .5) * lerp(.06, .42, Math.max(joy, a.follow > 0 ? .6 : 0)) * (i ? .5 : 1), 0); }
  a.r.position.y = a.hop > 0 ? Math.sin(a.hop * Math.PI) * H * .9 : 0; a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = a.h;
}

/* ---------- how they live ---------- */
const ringPt = (x, z) => { const c = clamp(Math.round((x + 200) / 80), 0, 5), r = clamp(Math.round((z + 200) / 80), 0, 5), [X, Z] = bc(c, r), q = rand(29.5, 31.8), dx = x - X, dz = z - Z, t = rand(5, 16) * (Math.random() < .5 ? -1 : 1); return Math.abs(dx) > Math.abs(dz) ? [X + Math.sign(dx) * q, clamp(z + t, Z - q, Z + q)] : [clamp(x + t, X - q, X + q), Z + (Math.sign(dz) || 1) * q]; };
const meow = (a, happy) => { const v = .1 * sfx.at(a.x, a.z), n = sfx.on ? sfx.ctx.currentTime : 0, f = 560 / a.size * rand(.9, 1.15); if (v < .003) return; sfx.tone(f * .8, .16, 'sawtooth', v * .5, f * 1.35, n); sfx.tone(f * 1.35, happy ? .22 : .42, 'sawtooth', v * .5, f * (happy ? 1.1 : .7), n + .14); sfx.tone(f * 2.7, .3, 'triangle', v * .3, f * 1.6, n + .14); };
const bark = (a, n = 1) => { const v = .22 * sfx.at(a.x, a.z), t = sfx.on ? sfx.ctx.currentTime : 0; if (v < .004) return; for (let i = 0; i < n; i++) { sfx.tone(330 / a.size / (a.S.low || 1), .11, 'sawtooth', v * .7, 150 / (a.S.low || 1), t + i * .26); sfx.noise(.1, 900, .3, a.x, a.z, t + i * .26); } a.nodT = .3; };
const purr = a => sfx.noise(.05, 190, .55, a.x, a.z);
function animalBrain(a, dt, cam) {
  const S = a.S, cat = a.kind === 'cat', dx = P.x - a.x, dz = P.z - a.z, d = hyp(dx, dz), walk = S.walk * (cat ? 1 : 1.15); a.T -= dt; a.follow = Math.max(0, a.follow - dt); let want = 0, to = a.to, turn = 5;
  /* traffic: they always jump clear in time */
  if (a.hop <= 0) for (const c of cars) { const ex = a.x - c.x, ez = a.z - c.z; if (Math.abs(ex) > 13 || Math.abs(ez) > 13) continue; const v = speed(c), s = Math.sin(c.h), q = Math.cos(c.h), f = ex * s + ez * q, b = ex * q - ez * s, k = c.vx * s + c.vz * q >= 0 ? 1 : -1; if (v > 2 && f * k > -1 && f * k < c.T.L / 2 + v * .7 + 1 && Math.abs(b) < c.T.W / 2 + .9) { const e = b < 0 ? -1 : 1; if (a === P.pet) endPet(); a.state = 'flee'; a.T = 2.2; a.hop = 1; a.dodge = [q * e, -s * e]; a.to = [a.x + q * e * 7, a.z - s * e * 7]; to = a.to; if (c === P.car) cat ? meow(a) : bark(a); break; } }
  if (a.state === 'pet') { a.joy = Math.min(1, a.joy + dt * 1.6); a.h += wrap(P.h + Math.PI - a.h) * Math.min(1, dt * 6); a.v = 0; a.look = lerp(a.look, 0, dt * 5); }
  else {
    a.joy = lerp(a.joy, a.follow > 0 ? .55 : 0, dt * .8);
    if (a.state === 'angry') { want = angryDog(a, dt, d); to = [P.x, P.z]; turn = 10; }
    else if (a.state === 'flee') { want = S.run; turn = 9; if (a.T < 0) { a.state = 'walk'; a.T = 5; a.to = null; } }
    else if (a.follow > 0 && !P.car && d < 40) { const g = cat ? 1.5 : 1.7; if (d > g + (a.v > .2 ? 0 : 1)) { a.state = 'walk'; to = [P.x, P.z]; want = clamp((d - g) * 1.6, walk, S.run); } else { a.state = 'sit'; a.h += wrap(Math.atan2(dx, dz) - a.h) * dt * 4; } }
    else if (a.state === 'walk') { if (!to) to = a.to = ringPt(a.x, a.z); want = walk; if (hyp(to[0] - a.x, to[1] - a.z) < .5 || a.T < -14) { a.to = null; a.state = Math.random() < (cat ? .35 : .2) ? 'nap' : Math.random() < .75 ? 'sit' : 'walk'; a.T = a.state === 'nap' ? rand(14, 30) : rand(4, 11); } }
    else if (a.T < 0) { a.state = 'walk'; a.T = 0; a.to = null; }
    if (want && to) { const A = Math.atan2(to[0] - a.x, to[1] - a.z), k = wrap(A - a.h); a.h += clamp(k, -dt * turn, dt * turn); want *= Math.max(.25, Math.cos(k)); }
    a.v = lerp(a.v, want, Math.min(1, dt * 4)); if (a.v < .02) a.v = 0;
    const L = d < 7 ? clamp(wrap(Math.atan2(dx, dz) - a.h), -1.2, 1.2) : 0; a.look = lerp(a.look, L, Math.min(1, dt * 3)); if ((a.voice -= dt) < 0) { a.voice = rand(9, 24); if (d < 14 && a.state !== 'nap') cat ? meow(a) : Math.random() < .5 && bark(a, 2); }
  }
  a.nodT = Math.max(0, (a.nodT || 0) - dt); a.nod = a.nodT > 0 ? Math.sin(a.nodT / .3 * Math.PI) * .3 : lerp(a.nod, d < 3 && a.state !== 'nap' ? (cat ? .4 : .22) : 0, Math.min(1, dt * 4));
  if (a.hop > 0) { a.hop = Math.max(0, a.hop - dt * 2.4); a.x += a.dodge[0] * dt * 6.5; a.z += a.dodge[1] * dt * 6.5; } a.x += Math.sin(a.h) * a.v * dt; a.z += Math.cos(a.h) * a.v * dt; pushOut(a, a.kind === 'cat' ? .2 : .38, .3); if (a !== P.pet && d < S.gap * .7 && d > .01 && !P.car) { a.x -= dx / d * dt * 1.5; a.z -= dz / d * dt * 1.5; } for (const o of animals) if (o !== a) { const ex = a.x - o.x, ez = a.z - o.z, q = hyp(ex, ez); if (q < .7 && q > .01) { a.x += ex / q * dt; a.z += ez / q * dt; } }
  a.y = lerp(a.y, Math.max(0, groundAt(a.x, a.z, 2)) + curb(a.x, a.z), Math.min(1, dt * 14));
  const cd = hyp(a.x - cam.x, a.y - cam.y, a.z - cam.z); a.g.visible = cd < 95; if (!a.g.visible) return; const nr = cd < (coarse ? 0 : 13); a.near.visible = nr; a.far.visible = !nr; a.fur.visible = cd < (coarse ? 6 : 9) && (quality < 2 || a.S.shag); if (a.wh) a.wh.visible = cd < 5; a.near.castShadow = a.far.castShadow = cd < 30; poseAnimal(a, dt);
}
const scareAnimals = r => { for (const a of animals) { const dx = a.x - P.x, dz = a.z - P.z, d = hyp(dx, dz); if (d < r && a.state !== 'flee' && a.state !== 'angry') { if (a === P.pet) endPet(); a.state = 'flee'; a.follow = 0; a.T = rand(2, 3.5); a.to = [a.x + dx / (d + .1) * 20, a.z + dz / (d + .1) * 20]; } } };
function stockAnimals(first, cap = 99) {
  for (const a of [...animals]) if (hyp(a.x - P.x, a.z - P.z) > 115 && a !== P.pet) dropAnimal(a); const max = coarse || quality > 1 ? 6 : 12; let cats = animals.filter(a => a.kind === 'cat').length;
  const add = (k, x, z) => { const have = animals.map(a => a.c), free = COATS[k].filter(c => !have.includes(c)), a = makeAnimal(k, x, z, pick(free.length ? free : COATS[k])); a.y = Math.max(0, groundAt(x, z)) + curb(x, z); if (Math.random() < .4) { a.state = 'walk'; a.sit = 0; } return a; };
  if (first && !animals.length) for (const [k, x, z] of [['cat', 249.6, 11.6], ['dog', 249.4, 14.4]]) if (hyp(x - P.x, z - P.z) < 95 && !inSolid(x, .5, z)) { const a = add(k, x, z); a.state = 'sit'; a.T = 40; a.h = 1.2; if (k === 'cat') cats++; }
  HOMEDOGS.forEach((c, i) => { const [x, z] = HOME[i], d = hyp(x - P.x, z - P.z); if (d > 100 || animals.some(a => a.c === c) || (!first && d > 9 && inView(x, z, 60))) return; const a = makeAnimal('dog', x, z, c); a.y = groundAt(x, z) + curb(x, z); a.state = 'sit'; a.T = 60; a.h = -1.4; a.near.castShadow = true; });
  for (let i = 0; i < (first ? 90 : 3) && animals.length < Math.min(max + 2, cap); i++) { const [X, Z] = bc(Math.floor(rand(0, 6)), Math.floor(rand(0, 6))), e = Math.floor(rand(0, 4)), q = rand(29.5, 31.8), t = rand(-q, q), x = X + (e < 2 ? t : e === 2 ? q : -q), z = Z + (e === 0 ? q : e === 1 ? -q : t), d = hyp(x - P.x, z - P.z); if (d > 95 || d < 9 || (!first && inView(x, z, 80)) || inSolid(x, .5, z)) continue; const k = cats * 5 <= animals.length * 3 ? 'cat' : 'dog'; if (k === 'cat') cats++; add(k, x, z); }
}

/* ---------- petting ---------- */
const hearts = [], heartMat = new THREE.SpriteMaterial({ map: tex(canvas(64, 64, g => { g.fillStyle = '#ff5f7e'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-6, 30, 8, 4, 32, 20); g.bezierCurveTo(56, 4, 70, 30, 32, 56); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(20, 22, 5, 7, .6, 0, 7); g.fill(); })), transparent: true, depthWrite: false, fog: false });
function nearAnimal() { let b = null, bd = 2.1; for (const a of animals) { const d = hyp(a.x - P.x, a.z - P.z); if (d < bd && a.state !== 'flee' && a.state !== 'angry' && Math.abs(a.y - P.y) < 1) { bd = d; b = a; } } return b; }
function startPet(a) { P.pet = a; P.petT = 0; P.vx = P.vz = 0; a.state = 'pet'; a.to = null; me.cat = a.kind === 'cat' || a.S.small ? 1 : 0; a.kind === 'cat' ? meow(a, 1) : bark(a); }
function endPet() { const a = P.pet; if (!a) return; P.pet = null; if (a.state === 'pet') { a.state = 'sit'; a.T = rand(4, 8); if (P.petT > 1.5) a.follow = a.c.k ? 150 : a.kind === 'dog' ? 45 : 14; } }
function petStep(dt, moving) {
  const a = P.pet, t = P.petT += dt, dx = a.x - P.x, dz = a.z - P.z, d = hyp(dx, dz) || .01, gap = a.S.gap; if (t > 5 || (t > .5 && moving) || P.down > 0 || G.mode !== 'play') { endPet(); return false; }
  const k = Math.min(1, dt * 6), side = -.25, A = Math.atan2(dx, dz); P.h += wrap(A - P.h) * k; const tx = P.x + Math.sin(P.h) * gap + Math.cos(P.h) * side, tz = P.z + Math.cos(P.h) * gap - Math.sin(P.h) * side, m = Math.min(1, dt * 5); a.x += (tx - a.x) * m; a.z += (tz - a.z) * m;
  me.g.position.set(P.x, P.y + curb(P.x, P.z), P.z); me.g.rotation.set(0, P.h, 0); me.smile = 1; pose(me, 'pet', 0, dt); if (a.kind === 'cat' && t > .6 && (a.pr = (a.pr || 0) - dt) < 0) { a.pr = .043; purr(a); }
  if (t > .8 && (a.ht = (a.ht || 0) - dt) < 0) { a.ht = .55; const s = new THREE.Sprite(heartMat.clone()); s.position.set(a.x + rand(-.18, .18), a.y + a.S.H * 1.55, a.z + rand(-.18, .18)); scene_.add(s); hearts.push({ s, t: 0, w: rand(0, 6) }); }
  if (t > 1.5 && !a.petted) { a.petted = 1; G.pets = (G.pets || 0) + 1; P.hp = Math.min(100, P.hp + 15); FRIENDS.add(a.c.n); toast(`${a.c.n} likes you! Animals petted: ${G.pets}`); sfx.coin(); save(); } return true;
}
function stepAnimals(dt, cam) {
  if ((stepAnimals.T = (stepAnimals.T || 0) - dt) < 0) { stepAnimals.T = .5; stockAnimals(); } for (const a of [...animals]) animalBrain(a, dt, cam); if (me && !P.pet && G.mode !== 'title' && me.smile) me.smile = Math.max(0, me.smile - dt);
  for (const h of [...hearts]) { h.t += dt; h.s.position.y += dt * .42; h.s.position.x += Math.sin(h.t * 4 + h.w) * dt * .12; h.s.scale.setScalar(.13 * smooth(0, .25, h.t)); h.s.material.opacity = 1 - smooth(.8, 1.5, h.t); if (h.t > 1.5) { scene_.remove(h.s); h.s.material.dispose(); hearts.splice(hearts.indexOf(h), 1); } }
}
