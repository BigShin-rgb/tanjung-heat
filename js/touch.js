'use strict';
/* Things you can bump into, sit on and wait at: solid furniture everywhere, seats on every chair and bench,
   buses that come when you wait at a stop, angry dogs, careless road crossing and the hill train's cabin. */

/* ---------- every waist-high object becomes solid, and every chair a seat ---------- */
const SEATLIST = [], SOLIDLOG = { n: 0, parts: 0, ms: 0 };
const onRoad = (x, z) => { if (x > -248 && x < 248 && Math.abs(z) < 248) return Math.abs(((x + 280) % 80) - 40) < 6.6 || Math.abs(((z + 280) % 80) - 40) < 6.6; for (const q of RS) if (Math.abs(q.x - x) < 14 && Math.abs(q.z - z) < 14 && hyp(q.x - x, q.z - z) < q.r.w - .3) return true; return false; };
function touchables() {
  const t0 = performance.now(), found = [], tables = [], stools = [], benches = [];
  for (const k of ['plain', 'gloss', 'glass', 'glow', 'lantern']) for (let from = 0, b = batches[k]; b && from < b.n; from += 8000) later(() => {
    for (let e = from; e < Math.min(b.n, from + 8000); e++) {
      if (!b.g[e]) continue; const lo = shapeBox(b.f, b.g, e); if ((lo[0] >= -260 && lo[1] <= 700 && lo[2] > 9) || lo[3] < WATER) continue; const P = shapePoints(b, e), s = 0, f = P.length; let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const hill = P[s] < -260 || P[s] > 700; if (!hill && P[s + 1] > 9) continue;
      for (let i = s; i < f; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      if (Math.max(x1 - x0, z1 - z0) > 14) continue; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (cx > -925 && cx < -850 && cz > -250 && cz < -100) continue;   // the canopy walk has its own rails
      if (cx > -218 && cx < -136 && cz < -556 && Math.abs((cx + 216) * 63 - (cz + 623) * 78) < 270) continue;   // the path on top of the Straits Quay breakwater
      const g = Math.max(-1.2, groundAt(cx, cz, y0 + 1.6)); if (g < WATER + .2 || y1 < g + .38 || y0 > g + 1.15) continue;
      let w = x1 - x0, d = z1 - z0, a = 0; const flatTop = y1 - y0 < .12;
      if (f - s === 108) {                                       // a box: find which way it is turned
        let best = 0, dx = 1, dz = 0; for (const [i, j] of [[0, 3], [3, 6], [0, 6], [54, 57], [57, 60], [18, 21], [21, 24]]) { const ux = P[s + j] - P[s + i], uz = P[s + j + 2] - P[s + i + 2], uy = P[s + j + 1] - P[s + i + 1], l = hyp(ux, uz); if (Math.abs(uy) < .004 && l > best && l > .01) { best = l; dx = ux / l; dz = uz / l; } }
        const r = Math.atan2(-dz, dx), q = Math.round(r / (Math.PI / 2)) * Math.PI / 2;
        if (Math.abs(r - q) > .03) { let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = s; i < f; i += 3) { const X = P[i] - cx, Z = P[i + 2] - cz, u = X * dx + Z * dz, v = -X * dz + Z * dx; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } if ((u1 - u0) * (v1 - v0) < w * d * .97) { w = u1 - u0; d = v1 - v0; a = r; } }
      } else { w *= .92; d *= .92; }
      const big = Math.max(w, d), small = Math.min(w, d), top = y1 - g, it = { x: cx, z: cz, w, d, a, y0, y1, g, big, small, top };
      if (flatTop && top > .64 && top < .95 && small > .4 && big < 4.4) tables.push(it);
      if (small > .26 && big < .56 && top > .4 && top < .68 && (flatTop || f - s !== 108)) stools.push(it);
      else if (flatTop && top > .38 && top < .68 && big > 1.1 && big < 4.4 && small > .1 && small < .62) benches.push(it);
      if (w * d < .02 && top < 1.3) continue; if (big < .07) continue; if (top < .62 && small > 2.2) continue;   // a floor, not furniture
      if (small > 7) continue; found.push(it);
    }
  });
  later(() => {
  found.sort((p, q) => q.w * q.d - p.w * p.d); SOLIDLOG.parts = found.length;
  for (const o of found) {
    const y = clamp(o.g + .55, o.y0 + .01, o.y1 - .01); if (inSolid(o.x, y, o.z) || onRoad(o.x, o.z)) continue; const was = OFF; if (o.a) { OFF = { x: o.x, z: o.z, ry: o.a, y: 0 }; solid(0, 0, o.w, o.d, o.y1, Math.min(o.y0, o.g) - .5).auto = 1; } else { OFF = null; solid(o.x, o.z, o.w, o.d, o.y1, Math.min(o.y0, o.g) - .5).auto = 1; } OFF = was; SOLIDLOG.n++;
  }
  /* chairs and stools turn towards their table */
  const grid = new Map(), key_ = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4); for (const t of tables) { const k = key_(t.x, t.z); grid.has(k) || grid.set(k, []); grid.get(k).push(t); }
  const tableBy = (x, z, r) => { let b = null, bd = r; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of grid.get(key_(x + i * 4, z + j * 4)) || []) { const S = Math.sin(t.a), K = Math.cos(t.a), X = x - t.x, Z = z - t.z, u = X * K - Z * S, v = X * S + Z * K, cu = clamp(u, -t.w / 2, t.w / 2), cv = clamp(v, -t.d / 2, t.d / 2), d = hyp(u - cu, v - cv); if (d < bd) { bd = d; b = [t.x + cu * K + cv * S, t.z - cu * S + cv * K, d]; } } return b; };
  const put = (x, z, h, o) => { if (!SEATLIST.some(s => Math.abs(s.x - x) < .4 && Math.abs(s.z - z) < .4)) SEATLIST.push({ x, z, h, a: h, y: o.top, g: o.g }); };
  for (const s of stools) { const t = tableBy(s.x, s.z, 1.25); if (!t || t[2] < .02) continue; const h = Math.atan2(t[0] - s.x, t[1] - s.z); put(s.x, s.z, h, s); }
  for (const s of benches) {
    const along = s.w >= s.d ? s.a : s.a + Math.PI / 2, ux = Math.cos(along), uz = -Math.sin(along), nx = -uz, nz = ux, t = tableBy(s.x, s.z, 1); let h;
    if (t && t[2] > .02) h = Math.atan2(t[0] - s.x, t[1] - s.z); else { const f = e => { let n = 0; for (const r of [.35, .6, .9]) if (inSolid(s.x + nx * e * r, s.g + .9, s.z + nz * e * r)) n++; return n; }, A = f(1), C = f(-1); const road = onRoad(s.x + nx * 5, s.z + nz * 5) ? 1 : 0; h = Math.atan2(nx, nz) + (A > C || (A === C && !road && onRoad(s.x - nx * 5, s.z - nz * 5)) ? Math.PI : 0); }
    const n = Math.max(1, Math.floor(s.big / .72)); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * s.big / n; put(s.x + ux * o, s.z + uz * o, h, s); }
  }
  SOLIDLOG.ms = Math.round(performance.now() - t0);
  });
}
{ const ex = penangExtras; penangExtras = scene => { ex(scene); later(touchables); }; }

/* ---------- sitting ---------- */
nearSeat = () => { if (P.y > 60) return null; let b = null, bd = 1.45; for (const s of SEATLIST) { if (Math.abs(s.x - P.x) > 1.5 || Math.abs(s.z - P.z) > 1.5 || Math.abs(s.g - P.y) > 1.2) continue; const d = hyp(P.x - s.x, P.z - s.z); if (d < bd && !peds.some(p => p.state !== 'walk' && hyp(p.x - s.x, p.z - s.z) < .55)) { bd = d; b = s; } } return b; };
const atKopi = () => hyp(P.x - KOPI[0], P.z - KOPI[1]) < 42;
sitDown = s => { P.sit = { ...s, t: 0, from: [P.x, P.z] }; P.vx = P.vz = P.vy = 0; me.swing = 0; sfx.noise(.1, 500, .3); if (nearStop()) return toast('You sit down and wait for the bus'); if (atKopi()) say3('kopi', pick(['Sit, sit! Plenty of space.', 'New face! Come, sit.', 'Wah, finally you sit down.'])); toast('Ahh. Sit and rest: your health comes back slowly'); };
function standUp() {
  const s = P.sit; P.sit = null; if (ASK.on) closeAsk(); const free = (x, z) => ![[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([a, b]) => inSolid(x + a, s.g + .5, z + b));
  for (const [x, z] of [s.from]) if (hyp(x - s.x, z - s.z) < 2.2 && free(x, z)) return Object.assign(P, { x, z, h: Math.atan2(x - s.x, z - s.z) });
  for (const r of [.75, 1, 1.3]) for (const o of [Math.PI, Math.PI / 2, -Math.PI / 2, 0]) { const a = s.h + o, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (free(x, z)) return Object.assign(P, { x, z, h: a }); }
}
sitStep = (dt, moving) => {
  const s = P.sit; s.t += dt; if ((s.t > .4 && moving) || P.down > 0 || G.mode !== 'play') { standUp(); return false; }
  const k = Math.min(1, dt * 7); P.x = lerp(P.x, s.x, k); P.z = lerp(P.z, s.z, k); P.h += wrap(s.h - P.h) * k; P.hp = Math.min(100, P.hp + dt * 3); me.g.position.set(P.x, s.g + s.y - .56, P.z); me.g.rotation.set(0, P.h, 0); pose(me, 'sit', 0, dt); return true;
};
const sitUse = () => { if (CALL && CALL.here && nearStop() === CALL.s) { standUp(); return busMenu(CALL.s); } if (atKopi()) return orderKopi(); standUp(); };
const sitTip = E => { const s = nearStop(); if (s) return CALL && CALL.here && CALL.s === s ? `${E}Get on the bus` : G.stars ? 'No bus will stop while the police want you' : `The bus to ${s.main ? 'town and the island' : 'the main stops'} is coming. Walk to stand up`; return atKopi() ? `${E}Order a drink, RM 2. Walk to stand up` : `Resting. ${E}Stand up`; };

/* ---------- waiting at a bus stop calls the next bus ---------- */
let CALL = null, waitT = 0;
function callBus(s) {
  let best = null; const tryAt = (a, b, t, path) => { const [x, z] = lane(a, b, t, 3.6), [dx, dz] = DIRS(a, b), d = hyp(x - s.bx, z - s.bz), q = (inView(x, z, 150) ? 100 : 0) + Math.abs(d - 60) + path.length * 14; if (!best || q < best.q) best = { q, a, b, x, z, path, h: Math.atan2(dx, dz) }; };
  for (const back of [70, 52, 38]) if (s.t - back > 3) tryAt(s.a, s.b, s.t - back, []);
  for (const p of nodes[s.a].nb) { if (p === s.b || nodes[p].hill || nodes[p].bridge) continue; const len = DIRS(p, s.a)[2]; for (const f of [.15, .45]) if (len > 30) tryAt(p, s.a, Math.max(4, len * f, len - 90), [s.b]); }
  if (!best) tryAt(s.a, s.b, Math.max(2, s.t - 25), []); for (const c of [...cars]) if (c !== P.car && !c.keep && hyp(c.x - best.x, c.z - best.z) < 10) dropCar(c);
  const c = makeCar('bus', best.x, best.z, best.h, 'tour'); Object.assign(c, { a: best.a, b: best.b, n: undefined, lo: 3.6, cruise: 9.5, keep: 1, tag: 'bus', driver: true, tour: best.path, fuel: 1, vx: Math.sin(best.h) * 6, vz: Math.cos(best.h) * 6 }); CALL = { s, c, t: 0, here: 0 }; G.buses = (G.buses || 0) + 1;
}
function endCall() { const c = CALL && CALL.c; CALL = null; if (!c || c.gone) return; if (G.busGone && G.busGone !== c) Object.assign(G.busGone, { mode: 'traffic', keep: 0, tag: null, tour: null }); c.mode = 'stand'; c.leaveT = .1; c.cruise = 9; G.busGone = c; }
function callStep(dt) {
  const s = !P.car && !P.trip && G.mode === 'play' && !G.stars && P.y < 60 ? nearStop() : null; waitT = s ? waitT + dt : 0; if (!CALL) { if (s && waitT > 1.2 && !racing()) callBus(s); return; }
  const { c, s: d } = CALL, away = hyp(P.x - d.sx, P.z - d.sz); if (c.gone || c.hp <= 0 || c.sunk) { CALL = null; return; } CALL.t += dt; if (away > 45 || G.stars || P.car) return endCall();
  if (CALL.here) { c.vx = c.vz = 0; if (!ASK.on && s !== d) CALL.out = (CALL.out || 0) + dt; if (CALL.out > 14 || CALL.t - CALL.here > 90) endCall(); return; }
  const stop = () => { c.mode = 'stand'; c.vx = c.vz = 0; CALL.here = CALL.t; sfx.noise(.5, 2600, .35, c.x, c.z); sfx.tone(720, .12, 'triangle', .1); toast(`The bus is here. Press ${coarse ? 'Enter' : 'E'} to get on`); };
  if (CALL.t > 24 && !CALL.jump) { CALL.jump = 1; for (const o of [...cars]) if (o !== c && !o.keep && o !== P.car && hyp(o.x - d.bx, o.z - d.bz) < 24) dropCar(o); const [x, z] = lane(d.a, d.b, Math.max(3, d.t - 16), 3.6); Object.assign(c, { x, z, y: Math.max(0, groundAt(x, z)), h: d.h, a: d.a, b: d.b, n: undefined, tour: [], vx: Math.sin(d.h) * 4, vz: Math.cos(d.h) * 4, turning: 0, stun: 0, spin: 0 }); }
  if (CALL.t > 34) { Object.assign(c, { x: d.bx, z: d.bz, h: d.h, y: Math.max(0, groundAt(d.bx, d.bz)) }); return stop(); }
  if (c.a === d.a && c.b === d.b) { const [dx, dz] = DIRS(c.a, c.b), A = nodes[c.a], left = d.t - ((c.x - A.x) * dx + (c.z - A.z) * dz); if (left < 30) c.cruise = clamp(left * .42, 1.3, 9.5); if (left < 1 || (left < 5 && speed(c) < .4)) stop(); } else if (CALL.jump && CALL.t > 40) endCall();
}
{ const bs = busStep; busStep = dt => { bs(dt); callStep(dt); }; }
{ const nf = nearFun; nearFun = () => { if (CALL && CALL.here && !P.car && !P.trip && !ASK.on && !P.sit && nearStop() === CALL.s) return { t: 'Get on the bus', go: () => busMenu(CALL.s) }; const f = nf(); if (f && f.t === 'Sit down' && nearStop()) f.t = CALL ? 'Sit down. The bus is on its way' : 'Sit down and wait for the bus'; return f; }; }

/* ---------- slap a dog and it chases you; the dog itself is never hurt ---------- */
function slapAnimal() {
  const f = [Math.sin(cam.yaw), Math.cos(cam.yaw)]; let b = null, bd = 2.4; for (const a of animals) { const dx = a.x - P.x, dz = a.z - P.z, d = hyp(dx, dz); if (d < bd && Math.abs(a.y - P.y) < 1 && (dx * f[0] + dz * f[1]) / (d + .01) > .1) { bd = d; b = a; } } if (!b) return null;
  P.h = Math.atan2(b.x - P.x, b.z - P.z); me.swing = 1; me.sling = false; sfx.noise(.07, 900, .5); if (b.kind === 'cat') { meow(b); toast(`${b.c.n} hisses and runs off`); return b; }
  let n = 0; for (const a of animals.filter(a => a.kind === 'dog').sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z))) if (a === b || (n < 3 && hyp(a.x - b.x, a.z - b.z) < 16)) { if (a === P.pet) endPet(); Object.assign(a, { state: 'angry', T: a === b ? 14 : 9, bite: a === b ? .7 : 1.4, follow: 0, to: null, joy: 0, bk2: 0 }); n++; } bark(b, 3);
  toast(n > 1 ? `You slapped ${b.c.n}. Now ${n} dogs are after you! Run, or get in a car` : `You slapped ${b.c.n}. Now ${b.c.n} is chasing you! Run, or get in a car`); return b;
}
function angryDog(a, dt, d) {                                       // returns how fast it wants to go
  if (a.T < 0 || P.car || P.trip || d > 40 || G.mode !== 'play' || Math.abs(P.y - a.y) > 2) { a.state = 'walk'; a.T = 5; a.to = null; return 0; }
  if ((a.bk2 -= dt) < 0) { a.bk2 = rand(.5, 1.1); bark(a, 1); } a.bite -= dt;
  if (d < 1.25) { if (a.bite <= 0) { a.bite = 1.25; if (P.sit) standUp(); hurt(a.S.small ? 5 : 9); G.shake = Math.max(G.shake, .45); sfx.noise(.08, 700, .6); toast(`${a.c.n} bites! Run, or get in a car`); } return 0; }
  return Math.max(4.9, a.S.run * .93);
}

/* ---------- crossing the road ---------- */
const onZebra = (x, z) => { if (x < -248 || x > 248 || Math.abs(z) > 248) return false; const a = Math.abs(((x + 280) % 80) - 40), b = Math.abs(((z + 280) % 80) - 40); return (a < 8.5 && Math.abs(b - 9) < 2.3) || (b < 8.5 && Math.abs(a - 9) < 2.3); };
let roadT = 0, hornT = 0;
function roadStep(dt) { roadT = !P.car && !P.trip && onRoad(P.x, P.z) ? roadT + dt : 0; hornT -= dt; }
/* drivers wait at a zebra crossing and for somebody they have just hit, or who has been standing there for a while. Anybody else has to look first. */
const seesPlayer = () => onZebra(P.x, P.z) || G.t - (P.hitAt ?? -99) < 7 || P.down > 0 || roadT > 5 || !onRoad(P.x, P.z);
function hitByCar(c, v) { P.hitAt = G.t; hurt(v * 3); sfx.horn(c); G.shake = 1; toast(onZebra(P.x, P.z) ? 'Hit by a car!' : 'Hit by a car! Look both ways, or use the zebra crossing'); }
function honkAt(c) { if (hornT > 0 || G.mode !== 'play') return; const s = Math.sin(c.h), k = Math.cos(c.h), dx = P.x - c.x, dz = P.z - c.z, f = dx * s + dz * k, l = Math.abs(dx * k - dz * s); if (f > 3 && f < 20 && l < 1.9 && speed(c) > 5) { hornT = 2; sfx.horn(c); } }
{ const ps = penangStep; penangStep = dt => { ps(dt); roadStep(dt); trainFolk(dt); }; }

/* ---------- health on screen ---------- */
let hpWas = 100, hpPop = 0;
function healthHud(dt) { const e = $('hpN'), w = $('health'), v = Math.ceil(P.hp); if (!e) return; e.textContent = v; const up = P.hp - hpWas; if (up > 4) { const p = $('hpUp'); p.textContent = `+${Math.round(up)}`; hpPop = 1.6; } hpWas = P.hp; hpPop -= dt; w.classList.toggle('up', hpPop > 0); w.classList.toggle('low', P.hp < 30); }

/* ---------- the hill train's cabin ---------- */
const TSEATS = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (const o of [.52, .98]) TSEATS.push([-3.35 + i * 1.3, s * o]);
const cabinGlass = new THREE.MeshStandardMaterial({ color: '#bfe3ea', transparent: true, opacity: .2, roughness: .05, metalness: .1, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
function hillCar(scene, w) {
  const c = w ? '#b3261e' : '#1f5f94', c2 = w ? '#e8b23a' : '#7fc0dc', W = '#f3f0e6';
  const g = carrier(scene, (B_, b) => {
    B_(0, -.55, 0, 9.4, .45, 2.4, '#2b3033'); for (const x of [-3.4, 3.4]) for (const s of [-1, 1]) add(b, GEO.cyl, mat(x, -.62, s * .8, .34, .16, .34, Math.PI / 2), '#4a4f52');
    B_(0, -.1, 0, 9.6, .1, 2.7, '#6c6a64'); B_(0, .001, 0, 9.4, .012, .5, '#a39c8c');
    for (const s of [-1, 1]) { B_(0, -.1, s * 1.33, 9.6, .78, .06, W); B_(0, .12, s * 1.366, 9.6, .3, .02, c); B_(0, .46, s * 1.366, 9.6, .06, .02, c2); B_(0, .68, s * 1.33, 9.6, .07, .1, '#3a4044'); for (let i = 0; i <= 5; i++) B_(-4.72 + i * 1.888, .7, s * 1.33, .1, 1.6, .08, W); B_(0, 2.28, s * 1.33, 9.6, .16, .1, W); B_(0, 2.06, s * .3, 8.8, .035, .035, '#e0b12a'); for (let i = -3; i <= 3; i++) { B_(i * 1.25, 1.86, s * .3, .025, .2, .025, '#333'); B_(i * 1.25, 1.76, s * .3, .03, .1, .13, '#e0b12a'); } }
    for (const e of [-1, 1]) { B_(e * 4.77, -.1, 0, .08, .95, 2.7, W); B_(e * 4.82, .1, 0, .02, .45, 2.6, c); B_(e * 4.77, 2.28, 0, .1, .16, 2.7, W); for (const s of [-1.3, 0, 1.3]) B_(e * 4.77, .8, s, .08, 1.5, .08, W); for (const s of [-.9, .9]) B_(e * 4.84, .28, s, .04, .17, .34, '#fff6d8'); B_(e * 4.35, 0, .75, .45, .95, .9, '#394247'); B_(e * 4.35, .95, .75, .35, .04, .8, '#7fd0c8'); }
    B_(0, 2.42, 0, 9.8, .1, 2.86, W); B_(0, 2.52, 0, 9.2, .1, 2.3, c); B_(0, 2.38, 0, 8.6, .04, .2, '#fff8e0'); for (const x of [-2.4, 2.4]) B_(x, 2.62, 0, 1.7, .24, 1.3, '#c9cdcc');
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = -3.35 + i * 1.3; for (const o of [.52, .98]) { B_(x, .38, s * o, .46, .1, .42, c); B_(x - .24, .5, s * o, .09, .62, .42, c, 0, 0, .1); B_(x - .27, 1.1, s * o, .08, .2, .3, c2, 0, 0, .1); } B_(x, 0, s * .75, .1, .38, .5, '#555b5e'); B_(x - .24, .62, s * .28, .05, .6, .04, '#e0b12a'); }
    for (const x of [-1.95, 1.95]) for (const s of [-.3, .3]) add(b, GEO.cyl8, mat(x, 1.05, s, .022, 2.1, .022), '#e0b12a');
  });
  const pane = (x, y, z, w_, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w_, h), cabinGlass); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); }; for (const s of [-1, 1]) { pane(0, 1.5, s * 1.33, 9.4, 1.5, 0); pane(s * 4.77, 1.55, 0, 2.6, 1.4, Math.PI / 2); }
  g.folk = []; g.inner = 1; return g;
}
const TFOLK = [[0, 3], [2, 1], [5, 0], [9, 2], [14, 4], [19, 5], [22, 6]];
function trainFolk(dt) {
  TRAIN.cars.forEach((g, w) => {
    const near_ = hyp(g.position.x - cam.x, g.position.y - (cam.y || 0), g.position.z - cam.z) < 95 && quality < 3; if (near_ && !g.folk.length) for (const [i, l] of TFOLK) { if ((i + w) % 2 && coarse) continue; const p = makePerson(LOOKS[(l * 3 + w * 5) % (LOOKS.length - 1)]); p.seat_ = TSEATS[(i + w * 4) % 24]; if (p.seat_ === TSEATS[8]) continue; g.add(p.g); g.folk.push(p); }
    if (!near_ && g.folk.length) { for (const p of g.folk) { g.remove(p.g); p.sk.dispose(); } g.folk = []; } for (const p of g.folk) { p.g.position.set(p.seat_[0], -.1, p.seat_[1]); p.g.rotation.set(0, Math.PI / 2, 0); pose(p, 'sit', 0, dt); near45(p, 10); }
  });
}
{ const _yaw = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0), ts = tripStep; tripStep = (dt, ix, iy) => {
  const T = P.trip, r = ts(dt, ix, iy); if (!r || !P.trip || T.o !== TRAIN) return r; if (!T.cam) { T.cam = 1; cam.yaw = Math.PI + .25; cam.pitch = .1; } if (ix || iy) T.up = 1; const g = TRAIN.cars[T.who]; if (T.up) { me.g.position.y -= .05; return r; }
  const v = new THREE.Vector3(TSEATS[8][0], -.1, TSEATS[8][1]).applyQuaternion(g.quaternion).add(g.position); T.lx = TSEATS[8][0]; T.lz = .1; P.x = v.x; P.z = v.z; P.y = v.y; P.h = Math.PI / 2; me.g.position.copy(v); me.g.quaternion.copy(g.quaternion).multiply(_yaw.setFromAxisAngle(_up, Math.PI / 2)); pose(me, 'sit', 0, dt); return r;
}; }
