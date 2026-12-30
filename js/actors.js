'use strict';
/* Actors: vehicles, people, their driving and walking brains, particles, sound. */

/* ---------- vehicles ---------- */
const cars = [];
let scene_;
function makeCar(type, x, z, h, mode = 'traffic', col) {
  const T = TYPES[type]; col = col || pick(T.col || PAINT); const G = carGeos(type, col), g = new THREE.Group(), body = new THREE.Group();
  const m = new THREE.Mesh(G.body, carMat); m.castShadow = true; m.receiveShadow = true; const gm = new THREE.Mesh(G.glass, glassMat), tm = new THREE.Mesh(G.trim, trimMat), bl = new THREE.Mesh(blobGeo, blobMat); bl.scale.set(T.W * 1.35, 1, T.L * 1.16); bl.position.y = .05; body.add(m, new THREE.Mesh(G.light, lightMat), gm, tm); g.add(body, bl);
  const wheels = G.wheels.map(([a, b, c, s, w = 1], i) => { const p = new THREE.Group(), q = new THREE.Mesh(wheelGeo, trimMat); q.scale.set(w * s, s, s); p.position.set(a, b, c); p.add(q); g.add(p); return { p, q, front: i < 2 && c > 0 }; });
  const c = { type, T, col, g, body, wheels, G_: G, x, z, y: Math.max(0, groundAt(x, z)), h, vx: 0, vz: 0, vy: 0, steer: 0, hp: T.hp, mode, r: T.W * .56 + .1, off: T.L * .27, pitch: 0, roll: 0, spin: 0, slope: 0, slip: 0, fspeed: 0, settled: 0, stun: 0, blocked: 0, ghost: 0, curb: 0, driver: mode !== 'parked' };
  if (T.bus) c.off = 3.6;
  if (type === 'police') { c.beacon = [['#ff2a2a', -.32], ['#2a62ff', .32]].map(([k, a]) => { const q = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: k })); q.scale.set(.6, .14, .26); q.position.set(a, T.H + .08, -.3); body.add(q); return q; }); }
  if (T.bike && c.driver) seatRider(c, makePerson(T.pedal ? pick(LOOKS.filter(l => l.k === 'uncle')) : randomLook(1)));
  scene_.add(g); cars.push(c); return c;
}
function seatRider(c, p) { c.rider = p; c.body.add(p.g); p.g.position.set(0, -.13, c.T.pedal ? -.62 : -.3); p.g.rotation.set(0, 0, 0); p.g.visible = true; pose(p, 'ride', 0, 0); }
function dropCar(c) { scene_.remove(c.g); const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); c.gone = 1; }
const fwd = c => c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h), speed = c => hyp(c.vx, c.vz);

function drive(c, dt, th, st, hb) {
  const T = c.T, s = Math.sin(c.h), k = Math.cos(c.h); let f = c.vx * s + c.vz * k, l = c.vx * k - c.vz * s; const air = c.air;
  if (c.stun > 0) { c.stun -= dt; th = 0; }
  if (!air) {
    const boost = c.boost || 1;
    if (th > 0) f += (f < -1 ? 22 : T.acc * Math.max(0, 1 - f / (T.max * boost))) * th * dt; else if (th < 0) f += (f > 1 ? 24 : T.acc * .6 * Math.max(0, 1 + f / 11)) * th * dt; else f *= Math.exp(-.55 * dt);
    if (hb) f *= Math.exp(-1.5 * dt); l *= Math.exp(-(hb ? 1.5 : T.bike ? 11 : 7) * dt); f -= c.slope * 7 * dt;
    if (c.stun > 0) { f *= Math.exp(-1.6 * dt); l *= Math.exp(-2 * dt); }
    c.steer += (st - c.steer) * Math.min(1, dt * 7); const yaw = c.steer * clamp(f / 7, -1, 1) * T.turn / (1 + Math.abs(f) / 30) * (hb ? 1.45 : 1);
    c.h += (yaw + c.spin) * dt; c.spin *= Math.exp(-4 * dt); c.slip = Math.abs(l); c.roll = lerp(c.roll, (T.bike ? -1 : 1) * yaw * f * (T.bike ? .022 : .0045), Math.min(1, dt * 6));
    // re-project so the car carries its grip through the turn
    c.vx = Math.sin(c.h) * f + Math.cos(c.h) * l; c.vz = Math.cos(c.h) * f - Math.sin(c.h) * l;
    if (hb) { c.vx -= Math.cos(c.h) * yaw * f * dt * .55; c.vz += Math.sin(c.h) * yaw * f * dt * .55; }
  }
  moveCar(c, dt); c.fspeed = f;
}
function moveCar(c, dt) {
  c.x += c.vx * dt; c.z += c.vz * dt;
  for (const e of [1, -1]) {
    const p = { x: c.x + Math.sin(c.h) * c.off * e, z: c.z + Math.cos(c.h) * c.off * e }, ox = p.x, oz = p.z, n = pushOut(p, c.r, c.y + .4); if (!n) continue;
    c.x += p.x - ox; c.z += p.z - oz; const vn = c.vx * n.x + c.vz * n.z;
    if (vn < 0) { c.vx -= n.x * vn * 1.25; c.vz -= n.z * vn * 1.25; const side = n.x * Math.cos(c.h) - n.z * Math.sin(c.h); c.spin += clamp(side * e * -vn * .12, -1.5, 1.5); if (-vn > 4) bump(c, -vn, c.x + Math.sin(c.h) * c.off * e, c.z + Math.cos(c.h) * c.off * e); }
  }
  const g = groundAt(c.x, c.z, c.y + 1.5), s = Math.sin(c.h) * c.T.L * .32, k = Math.cos(c.h) * c.T.L * .32, gf = groundAt(c.x + s, c.z + k, c.y + 2), gb = groundAt(c.x - s, c.z - k, c.y + 2);
  c.vy -= 19 * dt; const ny = c.y + c.vy * dt;
  if (g < WATER - .2) { c.y = ny; c.air = true; if (c.y < WATER - .3) { c.y = Math.max(c.y, WATER - 3.5); c.vx *= .9; c.vz *= .9; c.vy = Math.max(c.vy, -1.2); if (!c.sunk) { c.sunk = 1; splash(c.x, c.z); } } }
  else if (ny <= g) { const rise = clamp((g - c.y) / dt, -12, 9); if (c.vy < -9) { bump(c, -c.vy * .6, c.x, c.z); } c.y = g; c.vy = rise; c.air = false; }
  else { c.y = ny; c.air = ny - g > .12; }
  c.slope = gf > -50 && gb > -50 && !c.air ? (gf - gb) / (c.T.L * .64) : 0; c.pitch = lerp(c.pitch, -Math.atan(c.slope), Math.min(1, dt * 9)); c.curb = lerp(c.curb, curb(c.x, c.z), Math.min(1, dt * 14));
}
/* phones: a car some way off is one simple shape instead of eight or more detailed ones */
const liteMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function carLite(G) {
  if (G.lite) return G.lite; const p = [], n = [], k = [], v = V3(), put = (g, M, col) => { const { position: P, normal: N, color: C } = g.attributes, I = g.index, L = I ? I.count : P.count; for (let i = 0; i < L; i++) { const j = I ? I.getX(i) : i; v.set(P.getX(j), P.getY(j), P.getZ(j)); if (M) v.applyMatrix4(M); p.push(v.x, v.y, v.z); v.set(N.getX(j), N.getY(j), N.getZ(j)); if (M) v.transformDirection(M); n.push(v.x, v.y, v.z); col ? k.push(col.r, col.g, col.b) : k.push(C.getX(j), C.getY(j), C.getZ(j)); } };
  for (const q of ['body', 'trim', 'glass', 'light']) if (G[q] && G[q].attributes && G[q].attributes.position) put(G[q]); const o = new THREE.BufferGeometry(), F = (a, l) => o.setAttribute(a, new THREE.Float32BufferAttribute(l, 3)), W = new THREE.CylinderGeometry(1, 1, 1, 10), dark = lin('#1d1f20'); for (const [x, y, z, s, w = 1] of G.wheels) put(W, mat(x, y, z, .335 * s, .22 * w * s, .335 * s, 0, 0, Math.PI / 2), dark);
  F('position', p); F('normal', n); F('color', k); const g = thin(o, .13), seen = new Map(), I = g.index.array, ix = [], P = [], N = [], C = []; for (const i of I) { let q = seen.get(i); if (q === undefined) { seen.set(i, q = seen.size); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); N.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); C.push(k[i * 3], k[i * 3 + 1], k[i * 3 + 2]); } ix.push(q); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); r.setIndex(ix); return G.lite = r;
}
function liteCar(c, d) {
  const f = d > (c.lite_ ? 22 : 26) && c !== P.car && !c.boomed; if (f === !!c.lite_) return; c.lite_ = f; if (f && !c.liteM) { c.liteM = new THREE.Mesh(carLite(c.G_), liteMat); c.liteM.castShadow = true; c.body.add(c.liteM); }
  for (let i = 0; i < 4; i++) c.body.children[i].visible = !f && !(i === 1 && c.boomed); if (c.liteM) c.liteM.visible = f; for (const w of c.wheels) w.p.visible = !f; c.farW = undefined;
}
function drawCar(c, dt, t, cam) {
  const d = hyp(c.x - cam.x, c.z - cam.z); c.g.visible = d < (coarse ? 200 : 330); if (!c.g.visible) return;
  c.g.position.set(c.x, c.y + c.curb, c.z); c.g.rotation.set(0, c.h, 0); c.g.rotation.order = 'YXZ'; c.g.rotation.x = c.pitch; c.body.rotation.z = c.roll;
  c.roll2 = (c.roll2 || 0) + (c.fspeed || 0) * dt / .33; for (const w of c.wheels) { w.q.rotation.x = c.roll2; if (w.front) w.p.rotation.y = c.steer * .45; }
  if (c.rider && c.rider.state === undefined && c.rider !== me) near45(c.rider, d); if (coarse) liteCar(c, d); if (!c.lite_ && c.wheels.length && c.farW !== (d > 130)) { c.farW = d > 130; for (const w of c.wheels) w.p.visible = !c.farW; }
  if (c.beacon) { const on = c.siren; c.beacon[0].visible = !on || Math.sin(t * 16) > 0; c.beacon[1].visible = !on || Math.sin(t * 16) <= 0; }
  if (c.hp < c.T.hp * .4 && Math.random() < dt * 14) puff(c.x + Math.sin(c.h) * c.T.L * .4, c.y + 1, c.z + Math.cos(c.h) * c.T.L * .4, c.hp < c.T.hp * .15 ? '#ff8a2a' : '#4a4a4a', 1.1, 1.6);
}
function hitCars() {                                    // vehicle against vehicle
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const a = cars[i], b = cars[j], R0 = a.T.L / 2 + b.T.L / 2 + .5; if (Math.abs(a.x - b.x) > R0 || Math.abs(a.z - b.z) > R0 || Math.abs(a.y - b.y) > 2.2) continue;
    for (const e of [1, -1]) for (const q of [1, -1]) {
      const ax = a.x + Math.sin(a.h) * a.off * e, az = a.z + Math.cos(a.h) * a.off * e, bx = b.x + Math.sin(b.h) * b.off * q, bz = b.z + Math.cos(b.h) * b.off * q; let nx = bx - ax, nz = bz - az, d = hyp(nx, nz) || .01; const o = a.r + b.r - d; if (o <= 0) continue;
      nx /= d; nz /= d; const M = a.T.mass + b.T.mass, wa = b.T.mass / M, wb = a.T.mass / M; a.x -= nx * o * wa; a.z -= nz * o * wa; b.x += nx * o * wb; b.z += nz * o * wb;
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v <= 0) continue; const J = v * 1.3;
      a.vx -= nx * J * wa; a.vz -= nz * J * wa; b.vx += nx * J * wb; b.vz += nz * J * wb;
      if (v > 3.5) { a.spin += clamp((nx * Math.cos(a.h) - nz * Math.sin(a.h)) * -e * v * wa * .16, -2, 2); b.spin += clamp((nx * Math.cos(b.h) - nz * Math.sin(b.h)) * q * v * wb * .16, -2, 2); for (const c of [a, b]) if (c.mode === 'traffic') c.stun = Math.max(c.stun, 1.4); onCrash(a, b, v); bump(a, v * wa * 1.5, (ax + bx) / 2, (az + bz) / 2, b); bump(b, v * wb * 1.5, (ax + bx) / 2, (az + bz) / 2, a); }
    }
  }
}

/* ---------- driving brain ---------- */
const DIRS = (a, b) => { const A = nodes[a], C = nodes[b], l = hyp(C.x - A.x, C.z - A.z); return [(C.x - A.x) / l, (C.z - A.z) / l, l]; };
const lane = (a, b, t, off = 3.3) => { const [dx, dz] = DIRS(a, b); return [nodes[a].x + dx * t + dz * off, nodes[a].z + dz * t - dx * off]; };
function pickNext(from, at) { const o = nodes[at].nb.filter(n => n !== from && !nodes[n].hill); return o.length ? pick(o) : from; }
function steerTo(c, tx, tz) { return clamp(wrap(Math.atan2(tx - c.x, tz - c.z) - c.h) * 2.4, -1, 1); }
function trafficBrain(c, dt, player) {
  if (c.stun > 0) return drive(c, dt, 0, 0, 0);
  const [dx, dz, len] = DIRS(c.a, c.b), A = nodes[c.a], t = (c.x - A.x) * dx + (c.z - A.z) * dz, nb = nodes[c.b], pass = (nb.bridge || nb.out) && nb.nb.length === 2, nx = pass && nodes[nb.nb[0] === c.a ? nb.nb[1] : nb.nb[0]], thru = pass && ((nx.x - nb.x) * dx + (nx.z - nb.z) * dz) / (hyp(nx.x - nb.x, nx.z - nb.z) || 1) > .8; let tx, tz, want = c.cruise * (nb.bridge && A.bridge ? 1.7 : nb.out ? 1.2 : 1);
  const bike = c.T.bike, J = !bike && c.tag !== 'bus' && jamAt(c.a, c.b); if (J) want = Math.min(want, jamSpeed(t)); const works = inWorks(c, t); let slim = works; if (works) want = Math.min(want, 5);
  const stop = thru ? 0 : nb.nb.length === 1 ? 14 : 8;
  if (t > len - stop) { c.n = c.n ?? nextNode(c, c.a, c.b); c.a = c.b; c.b = c.n; c.n = nextNode(c, c.a, c.b); c.turning = thru ? 0 : 1; return drive(c, dt, 0, c.steer, 0); }
  if (c.turning && t < 9) { [tx, tz] = lane(c.a, c.b, 11, c.lo); want = Math.min(want, 5.5); } else { c.turning = 0;[tx, tz] = lane(c.a, c.b, Math.min(t + 9, len + 2), c.lo); if (!thru && len - t < 26) want = Math.min(want, 6.5); }
  let gap = 99; const s = Math.sin(c.h), k = Math.cos(c.h), look = 6 + speed(c) * .95;
  const see = (x, z, w, hl) => { const rx = x - c.x, rz = z - c.z, f = rx * s + rz * k, l = rx * k - rz * s; if (f > 0 && f < look + hl + c.T.L / 2 && Math.abs(l) < w) gap = Math.min(gap, f - hl - c.T.L / 2); };
  for (const o of cars) if (o !== c && Math.abs(o.x - c.x) < 24 && Math.abs(o.z - c.z) < 24) { if (c.ghost > 0 && !o.player) continue; if (o.dp && !o.player) { const f = (o.x - c.x) * s + (o.z - c.z) * k, l = (o.x - c.x) * k - (o.z - c.z) * s; if (f > -7 && f < 22 && Math.abs(l) < 4.5) { slim = true; want = Math.min(want, 5.5); } continue; } const par = Math.abs(Math.sin(o.h - c.h)); see(o.x, o.z, (c.T.W + o.T.W) / 2 * .95 + par * (o.T.L - o.T.W) * .32, lerp(o.T.L, o.T.W, par) / 2); }
  c.lo = lerp(c.lo ?? 3.3, c.loT || (bike ? (c.T.pedal && c.legs === 1 && t < 45 ? 3 : 1.35) : slim ? (c.T.bus ? .35 : 1.45) : c.T.bus ? 3.6 : 3.3), Math.min(1, dt * 2.2));
  if (!player.car && !player.trip) { if (seesPlayer()) see(player.x, player.z, onZebra(player.x, player.z) ? 4.6 : 1.6, .4); else honkAt(c); } for (const p of crossers) if (p.state === 'cross' && p.t <= 0) see(p.x, p.z, 2, .8); if (gawkSlow(c)) want = Math.min(want, 2.6); if (tollSlow(c)) want = Math.min(want, 4.5);
  c.ghost -= dt; if (gap < 90) want = Math.min(want, Math.max(0, (gap - 1.6) * 1.1));
  if (speed(c) < .6 && want < 1) { c.blocked += dt; if (J && Math.random() < dt * .012) sfx.horn(c); if (c.blocked > (J ? 16 : 5)) { c.ghost = 2.5; c.blocked = 0; } if (c.blocked > 2 && player.car && hyp(player.x - c.x, player.z - c.z) < 12 && Math.random() < dt * .7) { sfx.horn(c); shout(c, 'block'); } } else c.blocked = 0;
  if (c.panic > 0) { c.panic -= dt; want = c.cruise * 1.9; }
  const f = fwd(c); drive(c, dt, clamp((want - f) * .7, -1, 1), steerTo(c, tx, tz) * (f < -.3 ? -1 : 1), 0);
}
// used by police, racers and runaways: head for a point fast, slow for corners, reverse when stuck
function chaseTo(c, dt, tx, tz, max, stopAt = 0) {
  const d = hyp(tx - c.x, tz - c.z), a = wrap(Math.atan2(tx - c.x, tz - c.z) - c.h), f = fwd(c); c.stuck = c.stuck || 0;
  if (c.rev > 0) { c.rev -= dt; return drive(c, dt, -1, -Math.sign(a || 1), 0); }
  if (Math.abs(f) < 1.2 && d > stopAt + 2) { c.stuck += dt; if (c.stuck > 1.1) { c.rev = 1.1; c.stuck = 0; } } else c.stuck = 0;
  let want = max / (1 + Math.abs(a) * 2.4); if (stopAt) want = Math.min(want, Math.max(0, d - stopAt) * 1.5);
  drive(c, dt, clamp((want - f) * .4, -1, 1), clamp(a * 2.4, -1, 1), Math.abs(a) > 1.2 && f > 12);
}
function followRoute(c, dt, gx, gz, max) {               // drives the road graph towards a goal
  const d = hyp(gx - c.x, gz - c.z); c.rt = (c.rt || 0) - dt;
  if (c.rt <= 0 || !c.path) { c.rt = 1.6; c.path = route(nearestNode(c.x, c.z), nearestNode(gx, gz)); if (c.path.length > 1) { const A = nodes[c.path[0]], C = nodes[c.path[1]]; if (hyp(C.x - c.x, C.z - c.z) < hyp(C.x - A.x, C.z - A.z) + 3) c.path.shift(); } }
  while (c.path.length && hyp(nodes[c.path[0]].x - c.x, nodes[c.path[0]].z - c.z) < 11) c.path.shift();
  if (!c.path.length || d < 45) return chaseTo(c, dt, gx, gz, max);
  const n0 = nodes[c.path[0]], n = n0.bridge && n0.x > 800 ? { x: n0.x, z: n0.z + (c.x < n0.x ? -3.3 : 3.3) } : n0, n2 = nodes[c.path[1]], dn = hyp(n.x - c.x, n.z - c.z); let m = max;
  if (n2) { const turn = Math.abs(wrap(Math.atan2(n2.x - n.x, n2.z - n.z) - Math.atan2(n.x - c.x, n.z - c.z))); if (turn > .6) m = Math.min(max, 11 + dn * .42); }
  chaseTo(c, dt, n.x, n.z, m);
}

/* ---------- people ---------- */
const peds = [];
function makePed(x, z, o = {}) { const p = makePerson(o.look || randomLook()); Object.assign(p, { x, z, y: Math.max(0, groundAt(x, z)), h: rand(0, 6), vx: 0, vz: 0, vy: 0, state: 'walk', t: 0, sp: rand(1.1, 1.7), cr: Math.random() < .5 ? 1 : -1 }, o); scene_.add(p.g); peds.push(p); return p; }
function dropPed(p) { scene_.remove(p.g); p.sk.dispose(); const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); }
function knock(p, vx, vz, up = 3) { p.state = 'down'; p.t = rand(3.5, 5.5); p.vx = vx; p.vz = vz; p.vy = up; p.fall = 0; }
function pedBrain(p, dt, player, cam) {
  p.t -= dt; let sp = 0, mode = '';
  if (p.state === 'down') {
    p.vy -= 16 * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt; const g = Math.max(WATER, groundAt(p.x, p.z, p.y + 2)); if (p.y <= g) { p.y = g; p.vy = 0; p.vx *= Math.exp(-6 * dt); p.vz *= Math.exp(-6 * dt); } pushOut(p, .35, p.y);
    p.fall = Math.min(1, p.fall + dt * 4); if (p.t <= 0) { p.state = p.cop ? 'chase' : 'flee'; p.t = 7; p.fall = 0; }
  } else {
    let tx, tz;
    if (p.state === 'ouch') { p.h += wrap(Math.atan2(player.x - p.x, player.z - p.z) - p.h) * Math.min(1, dt * 14); p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= Math.exp(-5 * dt); p.vz *= Math.exp(-5 * dt); pushOut(p, .35, p.y); if (p.t <= 0) { p.state = p.cop ? 'chase' : 'flee'; p.t = 7; } }
    else if (p.state === 'flee') { const a = Math.atan2(p.x - player.x, p.z - player.z); tx = p.x + Math.sin(a + (p.zig || 0)) * 8; tz = p.z + Math.cos(a + (p.zig || 0)) * 8; sp = 5; if (Math.random() < dt) p.zig = rand(-.7, .7); if (p.t <= 0) { p.state = p.ends ? 'cross' : 'walk'; p.fix = 0; } }
    else if (p.state === 'chase') { tx = player.x; tz = player.z; sp = 6.3; if (hyp(tx - p.x, tz - p.z) < 1.1) sp = 0; }
    else if (p.state === 'seat') sp = 0;
    else if (p.state === 'cross') {[tx, tz] = p.ends[p.to]; if (hyp(tx - p.x, tz - p.z) < .5) { p.to ^= 1; p.t = p.run ? 0 : rand(2, 7); } sp = p.t > 0 ? 0 : p.run || .95; }
    else if (p.state === 'gawk') { const w = p.gawk || p; tx = w.x + Math.sin(p.ga) * 6; tz = w.z + Math.cos(p.ga) * 6; sp = hyp(tx - p.x, tz - p.z) < 1 ? 0 : 2.2; if (!sp) p.h = Math.atan2(w.x - p.x, w.z - p.z); }
    else if (p.state === 'stand') { sp = 0; if (!p.fix) p.h = Math.atan2(player.x - p.x, player.z - p.z); else p.h += wrap((hyp(player.x - p.x, player.z - p.z) < 7 ? Math.atan2(player.x - p.x, player.z - p.z) : p.h0) - p.h) * Math.min(1, dt * 5); }
    else {                                              // stroll round the block
      const bx = Math.round((p.x + 200) / 80) * 80 - 200, bz = Math.round((p.z + 200) / 80) * 80 - 200, q = 31.3; if (p.k === undefined || p.bx !== bx || p.bz !== bz) { p.bx = bx; p.bz = bz; let b = 1e9;[[-q, -q], [q, -q], [q, q], [-q, q]].forEach((c, i) => { const d = hyp(bx + c[0] - p.x, bz + c[1] - p.z); if (d < b) { b = d; p.k = i; } }); }
      const c = [[-q, -q], [q, -q], [q, q], [-q, q]][p.k]; tx = bx + c[0]; tz = bz + c[1]; if (hyp(tx - p.x, tz - p.z) < 1.2) p.k = (p.k + p.cr + 4) % 4; sp = p.t > 0 && p.pause ? 0 : p.sp; if (Math.random() < dt * .04) { p.pause = 1; p.t = rand(1, 4); } if (p.t <= 0) p.pause = 0;
    }
    if (sp) { if (p.dodge > 0) p.dodge -= dt; const a = Math.atan2(tx - p.x, tz - p.z) + (p.dodge > 0 ? p.dodgeS : 0); p.h += wrap(a - p.h) * Math.min(1, dt * 8); p.x += Math.sin(p.h) * sp * dt; p.z += Math.cos(p.h) * sp * dt; }
    if (!p.fix || p.state === 'flee') { const n = pushOut(p, .35, p.y); if (n && sp && !(p.dodge > 0) && n.x * Math.sin(p.h) + n.z * Math.cos(p.h) < -.6) { p.dodge = 1; p.dodgeS = (p.dodgeN = (p.dodgeN || 0) + 1) % 4 < 2 ? 1.25 : -1.25; } } const g = groundAt(p.x, p.z, p.y + 1.5); p.y = g < WATER ? WATER - 1 : lerp(p.y, g + curb(p.x, p.z), Math.min(1, dt * 12)); if (g < WATER) mode = 'swim'; if (p.state === 'seat') mode = 'sit';
  }
  const d = hyp(p.x - cam.x, p.z - cam.z); p.g.visible = d < 125; if (!p.g.visible) return; near45(p, d);
  p.g.position.set(p.x, p.y, p.z); p.g.rotation.set(0, p.h, 0); pose(p, mode, sp, dt); if (p.state === 'down') { p.r.rotation.x = -1.5 * p.fall; p.r.position.y = .16 * p.fall; }
}

/* ---------- particles ---------- */
const PN = 420, fx = { i: 0, p: new Float32Array(PN * 3), c: new Float32Array(PN * 4), s: new Float32Array(PN), d: Array.from({ length: PN }, () => ({ l: 0 })) };
const fxGeo = new THREE.BufferGeometry(); fxGeo.setAttribute('position', new THREE.BufferAttribute(fx.p, 3)); fxGeo.setAttribute('col', new THREE.BufferAttribute(fx.c, 4)); fxGeo.setAttribute('sz', new THREE.BufferAttribute(fx.s, 1));
const fxPts = new THREE.Points(fxGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 col;attribute float sz;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*520./max(1.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.1,d));}' })); fxPts.frustumCulled = false;
const _fc = new THREE.Color();
function puff(x, y, z, col, size = 1, life = 1, vx = rand(-.6, .6), vy = rand(1, 2), vz = rand(-.6, .6), grav = 0, grow = 1.4) { const i = fx.i = (fx.i + 1) % PN; _fc.set(col); fx.p.set([x, y, z], i * 3); fx.c.set([_fc.r, _fc.g, _fc.b, .8], i * 4); fx.s[i] = size; Object.assign(fx.d[i], { l: life, m: life, vx, vy, vz, grav, grow, s: size }); }
function stepFx(dt) { for (let i = 0; i < PN; i++) { const d = fx.d[i]; if (d.l <= 0) { fx.c[i * 4 + 3] = 0; continue; } d.l -= dt; d.vy -= d.grav * dt; fx.p[i * 3] += d.vx * dt; fx.p[i * 3 + 1] += d.vy * dt; fx.p[i * 3 + 2] += d.vz * dt; const k = d.l / d.m; fx.c[i * 4 + 3] = Math.max(0, k) * .8; fx.s[i] = d.s * (1 + (1 - k) * d.grow); } for (const a of ['position', 'col', 'sz']) fxGeo.attributes[a].needsUpdate = true; }
const sparks = (x, y, z, n) => { for (let i = 0; i < n; i++) puff(x, y, z, pick(['#ffd36b', '#ff9a3c', '#fff2c0']), .16, rand(.25, .6), rand(-6, 6), rand(1, 6), rand(-6, 6), 14, 0); };
const splash = (x, z) => { for (let i = 0; i < 40; i++) puff(x + rand(-1.5, 1.5), WATER, z + rand(-1.5, 1.5), '#dff4f6', rand(.4, 1), rand(.6, 1.3), rand(-4, 4), rand(3, 9), rand(-4, 4), 14, .8); sfx.noise(.6, 900, .35, x, z); };
function boom(x, y, z) { for (let i = 0; i < 46; i++) { const a = rand(0, 6.28), v = rand(1, 9); puff(x, y + 1, z, pick(['#ffdf7a', '#ff9a2e', '#ff5a1f', '#ff7a2a']), rand(1.2, 2.8), rand(.4, 1), Math.sin(a) * v, rand(2, 9), Math.cos(a) * v, 2, 1.2); } for (let i = 0; i < 26; i++) puff(x + rand(-1, 1), y + 1.5, z + rand(-1, 1), pick(['#2b2b2b', '#444', '#5a5550']), rand(1.6, 3), rand(1.6, 3.4), rand(-2, 2), rand(2, 6), rand(-2, 2), 0, 1.8); sparks(x, y + 1, z, 30); sfx.noise(1.4, 260, 1, x, z); }

/* ---------- sound: everything is synthesised ---------- */
const sfx = {
  on: false, ear: { x: 0, z: 0 }, station: 1, vol: .8,
  start() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      const c = this.ctx = new C(), o = this.out = c.createGain(); o.gain.value = this.vol; const cp = c.createDynamicsCompressor(); o.connect(cp); cp.connect(c.destination);
      const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const eng = (t, m) => { const s = c.createOscillator(), g = c.createGain(); s.type = t; g.gain.value = m; s.connect(g); g.connect(this.ef); s.start(); return s; }; this.ef = c.createBiquadFilter(); this.ef.type = 'lowpass'; this.ef.frequency.value = 500; this.eg = c.createGain(); this.eg.gain.value = 0; this.ef.connect(this.eg); this.eg.connect(o); this.e1 = eng('sawtooth', .5); this.e2 = eng('square', .28);
      const loop = (type, f) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(o); s.start(); return g; }; this.skid = loop('bandpass', 1500); this.amb = loop('lowpass', 420); this.rainG = loop('highpass', 2600);
      this.si = c.createOscillator(); this.si.type = 'triangle'; this.sg = c.createGain(); this.sg.gain.value = 0; this.si.connect(this.sg); this.sg.connect(o); this.si.start(); this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(o); this.on = true; this.next = c.currentTime + .1; this.step = 0;
    } catch (e) { this.ctx = null; }
  },
  at(x, z) { return x === undefined ? 1 : clamp(1 - hyp(x - this.ear.x, z - this.ear.z) / 90, 0, 1) ** 2; },
  tone(f, d, type = 'sine', v = .2, to = f, when = 0, dest) { if (!this.on) return; const c = this.ctx, t = Math.max(when, c.currentTime), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + d + .02); },
  noise(d, f, v, x, z, when = 0, dest, type = 'lowpass') { if (!this.on) return; v *= this.at(x, z); if (!(v >= .005)) return; const c = this.ctx, t = Math.max(when, c.currentTime), s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(dest || this.out); s.start(t, Math.random()); s.stop(t + d + .02); },
  horn(c) { if ((c.ht || 0) > performance.now()) return; c.ht = performance.now() + 450; const v = .13 * this.at(c.x, c.z), f = c.T.bike ? 520 : c.T.bus ? 230 : 390; if (v > .004) { this.tone(f, .38, 'square', v, f); this.tone(f * 1.25, .38, 'square', v * .7, f * 1.25); } },
  coin() { this.tone(880, .1, 'triangle', .22); this.tone(1320, .28, 'triangle', .22, 1320, this.on ? this.ctx.currentTime + .08 : 0); }, blip() { this.tone(520, .09, 'triangle', .16, 700); }, bad() { this.tone(300, .5, 'sawtooth', .14, 90); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .35, 'triangle', .2, f, this.on ? this.ctx.currentTime + i * .11 : 0)); },
  engine(car, th) { if (!this.on) return; if (car && (car.T.pedal || P.trip)) car = null; const t = this.ctx.currentTime; if (!car) { this.eg.gain.setTargetAtTime(0, t, .1); this.skid.gain.setTargetAtTime(0, t, .05); return; } const v = Math.abs(car.fspeed || 0), gear = Math.floor(v / 9), r = (v - gear * 9) / 9, f = (car.T.bike ? 82 : car.T.bus ? 34 : 46) * (1 + r * .85 + gear * .16); this.e1.frequency.setTargetAtTime(f, t, .05); this.e2.frequency.setTargetAtTime(f * .5, t, .05); this.ef.frequency.setTargetAtTime(300 + v * 26 + th * 500, t, .08); this.eg.gain.setTargetAtTime(.055 + th * .05, t, .08); this.skid.gain.setTargetAtTime(car.air ? 0 : clamp((car.slip - 3.2) * .03, 0, .16), t, .04); },
  siren(d, t) { if (!this.on) return; this.sg.gain.setTargetAtTime(d < 140 ? .075 * (1 - d / 140) : 0, this.ctx.currentTime, .1); this.si.frequency.value = 760 + 260 * Math.sin(t * 3.4); },
  // four radio stations, sequenced sixteen steps at a time
  radio(inCar) {
    if (!this.on) return; const c = this.ctx, m = this.music; m.gain.setTargetAtTime(inCar && this.station ? .5 : 0, c.currentTime, .15); if (this.next < c.currentTime - .5) this.next = c.currentTime + .05; const S = STATIONS[this.station]; if (!S.seq) { this.next = c.currentTime; return; }
    while (this.next < c.currentTime + .2) { S.seq(this.step++, this.next, (n, d, ty, v, to) => { const f = 440 * 2 ** ((n - 69) / 12); this.tone(f, d, ty, v, to ? 440 * 2 ** ((to - 69) / 12) : f, this.next, m); }, (d, f, v, ty) => this.noise(d, f, v, undefined, undefined, this.next, m, ty)); this.next += 60 / S.bpm / 4; }
  }
};
const STATIONS = [{ name: 'Radio off' },
  { name: 'Cuti-Cuti FM 98.8', bpm: 104, seq(i, t, n, z) { const s = i % 16, r = [45, 41, 48, 43][Math.floor(i / 16) % 4], q = [0, 7, 12, 15, 19, 15, 12, 7]; if (s % 8 === 0) n(38, .22, 'sine', .8, 20); if (s % 8 === 4) z(.16, 1800, .3, 'highpass'); if (s % 2 === 0) z(.04, 7000, .1, 'highpass'); n(r - 12 + (s % 4 === 2 ? 12 : 0), .13, 'sawtooth', .16); if (s % 2 === 0) n(r + 12 + q[(s / 2 + Math.floor(i / 32)) % 8], .24, 'square', .05); if (s === 0) for (const k of [12, 15 + (r === 45 ? 0 : 1), 19]) n(r + k, 1.9, 'sawtooth', .035); } },
  { name: 'Kopi O Lo-fi', bpm: 74, seq(i, t, n, z) { const s = i % 16, C = [[50, 60, 65, 69, 72], [43, 59, 65, 69, 71], [48, 59, 64, 67, 71], [45, 60, 64, 67, 72]][Math.floor(i / 16) % 4]; if (s === 0 || s === 7 || s === 10) n(36, .25, 'sine', .7, 22); if (s === 4 || s === 12) z(.14, 1300, .22, 'bandpass'); if (s % 2 === 0) z(.03, 6000, .05, 'highpass'); if (s === 0 || s === 6) C.forEach((k, j) => n(k, 1.5, 'triangle', j ? .07 : .22)); if ((i * 7) % 11 < 3) n(C[1 + i % 4] + 12, .5, 'sine', .08); } },
  { name: 'Joget Klasik', bpm: 118, seq(i, t, n, z) { const s = i % 12, b = Math.floor(i / 12), r = [50, 50, 55, 57][b % 4], M = [74, 0, 76, 77, 0, 81, 79, 0, 77, 76, 0, 74, 77, 0, 79, 81, 0, 84, 82, 0, 81, 79, 0, 77]; if (s === 0 || s === 6) n(40, .16, 'sine', .6, 26); if (s === 3 || s === 5 || s === 9 || s === 10) z(.07, 900, .3, 'bandpass'); if (s % 4 === 0) n(r - 12, .2, 'triangle', .3); if (s % 4 === 2) for (const k of [12, 16, 19]) n(r + k, .12, 'square', .025); const m = M[i % 24]; if (m) n(m + (b % 8 > 3 ? 2 : 0), .24, 'sawtooth', .06); } }];
