'use strict';
/* The island outside George Town: ground, named roads, forest, houses and landmarks, plus sitting, praying and arrival cards. */

/* ---------- road names ---------- */
const VROAD = ['Jalan Cantonment', 'Jalan Larut', 'Jalan Transfer', 'Jalan Penang', 'Jalan Masjid Kapitan Keling', 'Lebuh Pantai', 'Pengkalan Weld'];
const HROADW = ['Persiaran Gurney', 'Jalan Sultan Ahmad Shah', 'Jalan Burma', 'Jalan Magazine', 'Jalan Dato Keramat', 'Jalan Perak', 'Jalan Sungai Pinang'], HROADE = ['Jalan Tun Syed Sheh Barakbah', 'Lebuh Light', 'Lebuh Chulia', 'Lebuh Acheh', 'Lebuh Cannon', 'Jalan C.Y. Choy', 'Lintang Macallum'];
const gridName = (flat, i, x) => flat ? (x < 0 ? HROADW : HROADE)[i] : VROAD[i];
const NAMEH = 2560, NAMES = [...new Set([...VROAD, ...HROADW, ...HROADE, ...ROADS.map(r => r.n)])];
const nameUV = n => { const i = Math.max(0, NAMES.indexOf(n)), x = i % 2 * 512, y = (i >> 1) * 80; return [(x + 2) / 1024, 1 - (y + 78) / NAMEH, (x + 510) / 1024, 1 - (y + 2) / NAMEH]; };
const drawNames = () => smallCanvas(1024, NAMEH, g => NAMES.forEach((n, i) => { const x = i % 2 * 512, y = (i >> 1) * 80; g.fillStyle = '#14623a'; g.fillRect(x, y, 512, 80); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, 500, 68); g.fillStyle = '#fff'; g.font = '700 46px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + 256, y + 43, 480); }));
const RS = []; for (const r of ROADS) r.s.forEach((q, i) => { const a = r.s[Math.max(0, i - 1)], b = r.s[Math.min(r.s.length - 1, i + 1)], l = hyp(b.x - a.x, b.z - a.z) || 1; q.tx = (b.x - a.x) / l; q.tz = (b.z - a.z) / l; q.r = r; q.i = i; RS.push(q); });
const RCELL = new Map(), rkey = (i, j) => i * 1000 + j; for (const q of RS) { const k = rkey(Math.floor(q.x / 40), Math.floor(q.z / 40)); if (!RCELL.has(k)) RCELL.set(k, []); RCELL.get(k).push(q); }
for (const r of RAILS) for (const q of r.s) { const k = rkey(Math.floor(q.x / 40), Math.floor(q.z / 40)); if (!RCELL.has(k)) RCELL.set(k, []); RCELL.get(k).push({ x: q.x, z: q.z, r }); }
const roadGap = (x, z) => { const a = Math.floor(x / 40), b = Math.floor(z / 40); let m = 40; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = RCELL.get(rkey(a + i, b + j)); if (L) for (const q of L) m = Math.min(m, hyp(q.x - x, q.z - z)); } return m; };      // distance to the nearest road, up to 40 m
const nearRoad = (x, z) => { let b = null, bd = 1e9; for (const q of RS) { const d = hyp(q.x - x, q.z - z); if (d < bd) { bd = d; b = q; } } return { q: b, d: bd }; };
const rn = { x: 1e9, z: 0, n: '' };
function roadName(x, z) {
  if (hyp(x - rn.x, z - rn.z) < 3) return rn.n; rn.x = x; rn.z = z;
  if (ISLE.town(x, z)) { let n = '', bd = 9; GRID.forEach((v, i) => { if (Math.abs(x - v) < bd) { bd = Math.abs(x - v); n = gridName(false, i, x); } }); GRID.forEach((v, i) => { if (Math.abs(z - v) < bd) { bd = Math.abs(z - v); n = gridName(true, i, x); } }); return rn.n = n; }
  if (Math.abs(z - 690) < 10 && x > -205 && x < 840) return rn.n = 'Penang Bridge'; if (x > B2A && x < B2B && Math.abs(z - z2(x)) < 10) return rn.n = 'Jambatan Kedua'; if (inSlab(x, z) && Math.abs(x - 930) < 9) return rn.n = 'Jalan Bagan Dalam';
  const { q, d } = nearRoad(x, z); return rn.n = q && d < q.r.w + 5 ? q.r.n : '';
}

/* ---------- districts ---------- */
const DISTRICTS = [['Pulau Tikus', -300, -230], ['Tanjung Tokong', -330, -480], ['Tanjung Bungah', -600, -660], ['Batu Ferringhi', -1090, -700], ['Teluk Bahang', -1430, -470], ['Penang Hill', -760, -110], ['Air Itam', -640, 120], ['Botanic Gardens', -555, -270], ['Paya Terubong', -735, 420], ['Relau', -780, 780], ['Balik Pulau', -1200, 720], ['Sungai Pinang', -1440, 330], ['Teluk Kumbar', -1200, 1480], ['Gertak Sanggul', -1390, 1040], ['Bayan Lepas', -820, 1310], ['Bayan Baru', -620, 990], ['Sungai Nibong', -470, 960], ['Jelutong', -100, 370], ['Gelugor', -300, 640], ['Green Lane', -400, 250], ['Queensbay', -310, 985], ['Batu Maung', -540, 1480], ['Teluk Bahang forest', -1200, -300], ['Pantai Acheh', -1420, -60]], MAINAREA = [['Butterworth', 930, 300], ['Butterworth', 960, 0], ['Bagan Ajam', 990, -260], ['Mak Mandin', 1130, 0], ['Permatang Pauh', 1230, 380], ['Perai', 1060, 700], ['Bukit Mertajam', 1400, 680], ['Bukit Mertajam', 1390, 880], ['St Anne’s', 1520, 790], ['Bukit Mertajam hill', 1570, 610], ['Juru', 1140, 1010], ['Batu Kawan', 1000, 1420], ['Bandar Cassia', 1030, 1700], ['Batu Kawan industrial park', 930, 1930], ['Simpang Ampat', 1200, 1420], ['Jawi', 1240, 1960], ['Nibong Tebal', 1270, 2270], ['Sungai Kerian', 1050, 2330]];
const TOWNAREA = { G: 'Gurney Drive', M: 'Gurney Drive', 4: 'Padang', F: 'Esplanade', B: 'Blue Mansion', 3: 'Goddess of Mercy Temple', T: 'Komtar', 2: 'Prangin Mall', Q: 'Kapitan Keling', Z: 'Jalan Residensi', 1: '1st Avenue', W: 'Hawker centre', J: 'Weld Quay', S: 'Ah Seng Motor', V: 'Mamak corner', C: 'Balai Polis', Y: 'Khoo Kongsi', I: 'Ah Huat Kopitiam', N: 'Pasar Malam', E: 'Pasar Pagi' };
function areaName(x, z) {
  if (x > B2A && x < B2B && Math.abs(z - z2(x)) < 12) return 'Second bridge'; if (x > 700 && (inSlab(x, z) || ISLE.h(x, z) > WATER - 1)) { let n = '', bd = 1e9; for (const [k, a, b] of MAINAREA) { const d = hyp(x - a, z - b); if (d < bd) { bd = d; n = k; } } return n; } if (ISLE.town(x, z)) { const c = clamp(Math.floor((x + 240) / 80), 0, 5), r = clamp(Math.floor((z + 240) / 80), 0, 5); return TOWNAREA[ZONES[r][c]] || (x < -160 ? 'Pulau Tikus' : z > 160 ? 'Jelutong Road' : 'George Town'); }
  if (Math.abs(z - 690) < 12 && x > -200) return 'Penang Bridge'; if (x > 262 && z > 0 && z < 80 && x < 350) return 'Clan Jetties'; if (ISLE.h(x, z) < WATER - 1) return 'Selat Pulau Pinang';
  let n = '', bd = 1e9; for (const [k, a, b] of DISTRICTS) { const d = hyp(x - a, z - b); if (d < bd) { bd = d; n = k; } } return n;
}
/* the first time you reach somewhere, say so */
const ARRIVE = [['KOMTAR', '249 metres tall, twelve sides', -40, -40, 46], ['1st AVENUE', 'The mall across the road from Komtar', -40, 40, 44], ['PRANGIN MALL', 'Right beside Komtar', 40, -40, 42], ['GURNEY DRIVE', 'Sea breeze, malls and hawker food', -120, -240, 48], ['FORT CORNWALLIS', 'Lighthouse and old cannons', 200, -200, 44], ['PADANG', 'City Hall faces the sea', 120, -200, 42], ['THE BLUE MANSION', 'Cheong Fatt Tze’s indigo house', 40, -120, 42], ['GODDESS OF MERCY TEMPLE', 'Go to the big urn to pray', 120, -120, 42], ['KHOO KONGSI', 'The grandest clan house in town', 200, 120, 42], ['KAPITAN KELING MOSQUE', 'Dark domes on Pitt Street', 120, -40, 42], ['CLAN JETTIES', 'Homes above the sea', 300, 40, 34],
  ['KEK LOK SI', 'Temple of Supreme Bliss, Air Itam', -740, 118, 52], ['PENANG HILL', 'Bukit Bendera. Feel that cool air', SUMMIT.x, SUMMIT.z, 34], ['BOTANIC GARDENS', 'Watch out for the monkeys', -555, -285, 44], ['STRAITS QUAY', 'Seafront marina at Seri Tanjung Pinang', -262, -566, 56], ['FLOATING MOSQUE', 'Tanjung Bungah', -470, -655, 40], ['BATU FERRINGHI', 'The beach road', -1090, -690, 90], ['TELUK BAHANG', 'Fishing village at the corner of the island', -1450, -500, 80], ['BALIK PULAU', 'The other side of the island', -1175, 720, 70], ['PENANG BRIDGE', 'First bridge to the mainland', -200, 690, 30], ['QUEENSBAY MALL', 'Bayan Lepas seaside', -310, 985, 52], ['PENANG AIRPORT', 'Bayan Lepas', -845, 1400, 60], ['SNAKE TEMPLE', 'Bayan Lepas, on the old main road', -600, 1150, 44], ['BUTTERWORTH', 'Welcome to the mainland', 920, 690, 60]].map(a => ({ n: a[0], s: a[1], x: a[2], z: a[3], r: a[4], seen: 0 }));
let arrT = 0;
function arrivals(dt) { if ((arrT -= dt) > 0) return; arrT = .4; if (G.mode !== 'play' || racing() || bT > 0 || G.stars) return; for (const a of ARRIVE) if (!a.seen && hyp(P.x - a.x, P.z - a.z) < a.r) { a.seen = 1; arrT = 7; banner(a.n, a.s, 3.4); return; } }

/* ---------- ground ---------- */
const TAKEN = [[-470, -655, 26], [-742, 152, 20], [-555, -245, 24], [-600, 1126, 24], [-328, 985, 18], [-845, 1398, 42], [-316, -566, 18], [-312, 620, 16], [-1165, 738, 18], [-1405, -438, 14], [-900, 1494, 24], [-860, 1494, 24], [-820, 1494, 24], [-780, 1494, 24], [-740, 1494, 24], [-700, 1494, 24]];                                             // x, z, radius of everything built out here
const taken = (x, z, r) => TAKEN.some(t => hyp(t[0] - x, t[1] - z) < t[2] + r) || PADS.some(p => Math.abs(x - p[0]) < p[2] + r && Math.abs(z - p[1]) < p[3] + r);
const inTown = (x, z, m = 14) => x > -251 - m && x < 270 && Math.abs(z) < 262 + m;
function buildIsland(scene) {
  const { S, X0, Z0, NX, NZ, H, D } = ISLE, C = 24, m = weather(new THREE.MeshLambertMaterial({ vertexColors: true }), TERRA), grass = lin('#76864f'), wood = lin('#36512f'), sand = lin('#dcc99c'), urban = lin('#9a957f'), paddy = lin('#93a34f'), t = new THREE.Color();
  for (let cj = 0; cj < NZ - 1; cj += C) for (let ci = 0; ci < NX - 1; ci += C) {
    const I = [], p = [], n = [], c = [], id = new Map(), v = (i, j) => {
      const k = j * NX + i; if (id.has(k)) return id.get(k); const x = X0 + i * S, z = Z0 + j * S, y = H[k], d = D[k], q = p.length / 3; id.set(k, q); p.push(x, y, z);
      const e = H[j * NX + Math.min(NX - 1, i + 1)] - H[j * NX + Math.max(0, i - 1)], f = H[Math.min(NZ - 1, j + 1) * NX + i] - H[Math.max(0, j - 1) * NX + i], l = hyp(e, 2 * S, f); n.push(-e / l, 2 * S / l, -f / l);
      t.copy(grass).lerp(wood, clamp(smooth(2, 14, y) + .25 * Math.sin(x * .05) * Math.cos(z * .043), 0, 1)); if (x < -1210 && z > 200 && z < 700 && y < 4) t.lerp(paddy, .75); else if (y < 7 && z > -700) t.lerp(urban, .85 * smooth(0, .5, ISLE.road(x, z)) * (x > -900 && x < 1000 ? 1 : .4)); t.lerp(sand, 1 - smooth(7, 17, d)); c.push(t.r, t.g, t.b); return q;
    };
    for (let j = cj; j < Math.min(NZ - 1, cj + C); j++) for (let i = ci; i < Math.min(NX - 1, ci + C); i++) {
      const k = j * NX + i, x = X0 + i * S, z = Z0 + j * S; if (Math.max(H[k], H[k + 1], H[k + NX], H[k + NX + 1]) < WATER - 1 || (x >= -245 && x + S <= 258 && z >= -258 && z + S <= 258) || (inSlab(x, z) && inSlab(x + S, z + S))) continue;
      const a = v(i, j), b = v(i + 1, j), e = v(i, j + 1), f = v(i + 1, j + 1); I.push(a, e, b, b, e, f);
    }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeBoundingSphere();
    const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.matrixAutoUpdate = false; q.userData.far = 1500; wide.push(q); scene.add(q);
  }
  later(layRoads); later(roadside); steps(808, [butterworth]);
}
const JP = RS.filter(q => q.j && !q.r.hill).map(q => [q.x, q.z]);
function pave(ax, az, bx, bz, w, c = '#a39a88') { const l = hyp(bx - ax, bz - az), n = Math.max(1, Math.round(l / 5)), ux = (bx - ax) / l, uz = (bz - az) / l, at = (t, o) => { const x = ax + (bx - ax) * t - uz * o, z = az + (bz - az) * t + ux * o; return [x, Math.max(0, hillH(x, z)) + .055, z]; }; for (let i = 0; i < n; i++) for (const [o, p] of [[-w / 2, 0], [0, w / 2]]) quad('ground', at(i / n, o), at(i / n, p), at((i + 1) / n, p), at((i + 1) / n, o), undefined, c); }
function layRoads() {
  for (const r of ROADS) {
    const L = r.hill ? .2 : .07, at = (q, o, y) => { const x = q.x - q.tz * o, z = q.z + q.tx * o; return [x, (ISLE.flat(x, z) ? 0 : hillH(x, z)) + y, z]; }, W = [-1, -.5, 0, .5, 1].map(k => k * r.w), c = r.hill ? '#55534e' : '#4b4c4d';
    r.s.forEach((q, i) => {
      if (i) { const o = r.s[i - 1]; for (let k = 0; k < 4; k++) quad('road2', at(o, W[k], L), at(o, W[k + 1], L), at(q, W[k + 1], L), at(q, W[k], L), undefined, (k === 0 || k === 3) && r.hill ? '#4a4843' : c); const strip = (u, w, k) => quad('road2', at(o, u - w, L + .045), at(o, u + w, L + .045), at(q, u + w, L + .045), at(q, u - w, L + .045), undefined, k); if (!r.hill && !JP.some(p => hyp(p[0] - q.x, p[1] - q.z) < 14)) { if (i % 2) strip(0, .09, '#e8e6dc'); for (const s of [-1, 1]) strip(s * (r.w - .5), .07, '#e8e6dc'); if (r.fast && i % 2) for (const s of [-1, 1]) strip(s * 3.9, .07, '#e8e6dc'); } }
      if (inTown(q.x, q.z, 4)) return;
      if (i % 9 === 4) { const s = i % 2 ? 1 : -1, p = at(q, s * (r.w + 1), 0); lamp(p[0], p[2], q.tz * s, -q.tx * s, p[1]); solid(p[0], p[2], .3, .3, p[1] + 7, p[1] - 1); }
      if (i % 34 === 12 && !r.hill) { const p = at(q, -(r.w + 1.8), 0), u = nameUV(r.n), f = (e, y) => [p[0] - q.tz * e, p[1] + y, p[2] + q.tx * e]; for (const e of [-1.2, 1.2]) { const a = f(e, 0); cyl('gloss', a[0], a[1], a[2], .05, 2.7, '#8d9294', 'cyl8'); } quad('names', f(-1.6, 2.2), f(1.6, 2.2), f(1.6, 2.7), f(-1.6, 2.7), u); const b = (e, y) => { const a = f(e, y); return [a[0] + q.tx * .06, a[1], a[2] + q.tz * .06]; }; quad('names', b(1.6, 2.2), b(-1.6, 2.2), b(-1.6, 2.7), b(1.6, 2.7), u); }
    });
  }
}
/* shop rows and flats out here are copies of a few designs, so the whole island stays light */
const STAMPS = [], FLATH = [24, 31, 38, 46], FLATC = ['#f6e6cf', '#dfe9ea', '#f3d9cf', '#e6ecd2'];
function stampShop(x, z, ry, y = 0) { STAMPS.push([Math.floor(R() * 3), x, y, z, ry]); placed(x, z, ry, () => solid(0, -1.95, 28, 13.1, 9), y); }
function stampFlat(x, z, ry, y = 0) { const i = Math.floor(R() * 4); STAMPS.push([3 + i, x, y, z, ry]); placed(x, z, ry, () => solid(0, -1.5, 30, 12, FLATH[i]), y); }
const flatDesign = i => { tower('flat', 0, -1.5, 30, 12, FLATH[i], FLATC[i]); const F = F4(0, 4.5, 0); for (const u of coarse ? [-6, 6] : [-11, -5.5, 5.5, 11]) shopfront(F, u, 5, .1, 3); F.box('plain', 0, 4.1, .8, 30, .25, 1.6, '#e6dfcf'); };
const OUTPARK = [];
function roadside() {                                         // homes, flats and shops along the outer roads
  const rural = { 'Jalan Teluk Bahang': .16, 'Jalan Sungai Pinang': .3, 'Jalan Tun Sardon': .16, 'Jalan Teluk Kumbar': .3, 'Jalan Kebun Bunga': .22, 'Jalan Bukit Bendera': .3, 'Jalan Batu Ferringhi': .34, 'Lintang Bayan Lepas': .06, 'Persiaran Cassia': .12, 'Jalan Batu Kawan': .3, 'Jalan Sungai Udang': .3 }, wall = ['#f2e3c2', '#bfd8d2', '#eec6a8', '#d4dfb4', '#e8e4da', '#e9c9c0', '#c9d5e0']; let shops = 0;
  steps(9071, ROADS.filter(r => !r.hill && !r.fast && r.n !== 'Penang Bridge').map(r => () => {
    for (let i = 3; i < r.s.length - 2; i += 4) for (const e of [-1, 1]) for (const row of coarse ? [0] : [0, 1]) {
      const q = r.s[i], dens = rural[r.n] || .72; if (R() > dens * (coarse ? .6 : 1)) continue; const ux = -q.tz * e, uz = q.tx * e, k = R(), type = dens < .4 || (row && k > .16) ? 'house' : k < .5 ? 'house' : k < .72 ? 'flat' : shops < 16 ? 'shop' : 'house';
      if (row && dens < .4) continue; const [hw, hd, off0] = type === 'house' ? [7, 6, 14] : type === 'flat' ? [16, 7.5, 16] : [14, 8, 14.5], off = off0 + row * 21, X = q.x + ux * (r.w + off), Z = q.z + uz * (r.w + off); if (inTown(X, Z, 20) || inSlab(X, Z, 8) || taken(X, Z, Math.max(hw, hd))) continue;
      let lo = 99, hi = -99, ok = true; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const x = X + q.tx * a * hw + ux * b * hd, z = Z + q.tz * a * hw + uz * b * hd, y = hillH(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); if (roadGap(x, z) < r.w + 4 || ISLE.shore(x, z) < 15) { ok = false; break; } } if (!ok || hi - lo > 2.6 || lo < -.5) continue;
      TAKEN.push([X, Z, Math.max(hw, hd) + 1]); if (type === 'shop') { shops++; stampShop(X, Z, Math.atan2(-ux, -uz), hi); } if (type === 'flat') stampFlat(X, Z, Math.atan2(-ux, -uz), hi);
      placed(X, Z, Math.atan2(-ux, -uz), () => {
        const gap = off - 1.5; if (hi - lo > .1) box('plain', 0, -(hi - lo) - 1, 0, hw * 2, hi - lo + 1.02, hd * 2, '#a39a88');
        if (type === 'house') { house(0, 0, pick2(wall)); flat('ground', 0, 0, 13.6, 11.6, .05, '#8b9068'); box('plain', -4.6, 0, 5.9, 4, 1.1, .16, '#e6dfcf'); box('plain', 4.6, 0, 5.9, 4, 1.1, .16, '#e6dfcf'); if (R() < .5) palm(5.6, -4.8); }
        else if (type === 'flat') { flat('ground', 0, 0, 32, 15, .04, '#a59c8a'); }
        else { flat('ground', 0, 0, 28, 16, .04, '#a59c8a'); } void gap;
      }, hi);
      if (i % 3 === 0 && !row) { const a = q.x + ux * (r.w - 1.2), b = q.z + uz * (r.w - 1.2); OUTPARK.push({ x: a, z: b, h: Math.atan2(q.tx * -e, q.tz * -e) }); }
    }
  }));
}
const site = (x, z, w, d, c) => { box('ground', x, -.1, z, w, .26, d, c); KERBS.push([x, z, w / 2, d / 2]); };

/* ---------- forest and beach palms, drawn as repeated copies ---------- */
function capture(f) { const keep = { ...batches }; for (const k in batches) delete batches[k]; const was = OFF; OFF = { x: 1e5, z: 1e5, ry: 0, y: 0 }; const s0 = signs.length, l0 = lamps.length; f(); signs.length = s0; lamps.length = l0; OFF = was; const o = {}; for (const k in batches) { o[k] = packGeo(rawShapes(batches[k]), cityMats[k]); delete batches[k]; } Object.assign(batches, keep); return o; }
function plantForest(scene) {
  seeded(3313, () => {
    const kinds = [0, 1, 2].map(() => capture(() => tree(0, 0, 0, 3.4, false))).concat([0, 1].map(() => capture(() => palm(0, 0, 0, 8.6))), [0, 1, 2].map(() => capture(() => shopRow(-14, 6.5, 4, 1))), [0, 1, 2, 3].map(i => capture(() => flatDesign(i)))), CH = new Map(), put = (k, x, z, y, s) => { const id = k + ',' + Math.floor(x / 360) + ',' + Math.floor(z / 360); if (!CH.has(id)) CH.set(id, []); CH.get(id).push([x, y, z, s, rr(0, 6.28)]); solid(x, z, .6, .6, y + 6, y - 1); };
    for (let i = 0, n = 0; i < 60000 && n < (coarse ? 1900 : 8200); i++) {
      const x = rr(-1500, -120), z = rr(-860, 1580), y = hillH(x, z); if (y < -.4 || inTown(x, z, 10)) continue; const d = ISLE.shore(x, z), w = ISLE.road(x, z); if (d < 16 || w > .8 || R() > (y > 7 ? 1 : y > 2 ? .6 : .2) * (x < -1210 && z > 200 && z < 700 && y < 4 ? .25 : 1)) continue;
      if ((Math.abs(z - TRACKZ) < 11 && x < HX + 4 && x > HX - 250) || hyp(x - SUMMIT.x, z - SUMMIT.z) < 32 || hyp(x - SUMMIT.x + 14, z - SUMMIT.z) < 34 || taken(x, z, 3)) continue; put(Math.floor(R() * 3), x, z, y - .2, rr(.8, 1.55)); n++;
    }
    for (let i = 0, n = 0; i < 26000 && n < (coarse ? 420 : 2300); i++) {        // mainland: forest on the hills, oil palm and scattered trees below
      const x = rr(850, 1690), z = rr(-620, 2590), y = hillH(x, z); if (y < -.4 || inSlab(x, z, 6)) continue; const d = ISLE.shore(x, z), w = ISLE.road(x, z); if (d < 14 || w > .6 || R() > (y > 7 ? 1 : .22) || taken(x, z, 4) || roadGap(x, z) < 12) continue; put(y > 5 || R() < .5 ? Math.floor(R() * 3) : 3 + Math.floor(R() * 2), x, z, y - .2, rr(.8, 1.5)); n++;
    }
    for (let k = 0, run = 0; k < COAST.length - 2; k += 2) { const ax = COAST[k], az = COAST[k + 1], bx = COAST[k + 2], bz = COAST[k + 3], l = hyp(bx - ax, bz - az); for (let t = 0; t < l; t += 9) { run += 9; if (run % 18) continue; for (const e of [-1, 1]) { const x = ax + (bx - ax) * t / l - (bz - az) / l * 13 * e + rr(-2, 2), z = az + (bz - az) * t / l + (bx - ax) / l * 13 * e + rr(-2, 2), y = hillH(x, z); if (y < -.5 || y > 3 || inTown(x, z) || ISLE.shore(x, z) < 8 || roadGap(x, z) < 11 || taken(x, z, 2)) continue; put(3 + Math.floor(R() * 2), x, z, y, rr(.8, 1.2)); } } }
    for (const [k, x, y, z, ry] of STAMPS) { const id = (k + 5) + ',' + Math.floor(x / 360) + ',' + Math.floor(z / 360); if (!CH.has(id)) CH.set(id, []); CH.get(id).push([x, y, z, 1, ry]); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [id, L] of CH) { const k = parseInt(id), big = k > 4, c = new THREE.Vector3(), b = new THREE.Box3(); for (const t of L) b.expandByPoint(c.set(t[0], t[1] + 4, t[2])); const sp = b.getBoundingSphere(new THREE.Sphere()); sp.radius += big ? 32 : 10;
      for (const part in kinds[k]) { const s = kinds[k][part], g = new THREE.BufferGeometry(); for (const a in s.attributes) g.setAttribute(a, s.attributes[a]); g.setIndex(s.index); g.boundingSphere = sp; const m = new THREE.InstancedMesh(g, cityMats[part], L.length); L.forEach((t, i) => m.setMatrixAt(i, M.compose(c.set(t[0], t[1], t[2]), q.setFromAxisAngle(up, t[4]), new THREE.Vector3(t[3], t[3], t[3])))); m.userData.far = big ? (/gloss|wire|board|foliage|lantern|shop|tile/.test(part) ? 230 : 1080) : part === 'plain' ? 260 : 900; m.castShadow = !coarse && (big ? /plain|roof|flat/.test(part) : part !== 'plain'); if (m.castShadow && !big) m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: cityMats[part].map, alphaTest: .45, side: THREE.DoubleSide }); m.receiveShadow = true; wide.push(m); scene.add(m); } }
  });
}

/* ---------- temples ---------- */
const URNS = [], HOLY = [[120, -120, 36], [120, -40, 36], [200, 120, 34], [-740, 108, 40], [-600, 1160, 30], [-470, -676, 26]];
const holyGround = () => HOLY.some(h => hyp(P.x - h[0], P.z - h[1]) < h[2] && Math.max(Math.abs(P.x - h[0]), Math.abs(P.z - h[1])) < 32);
function urn(x, z, who) {
  const br = '#8f7440'; add(B('gloss'), loft([[.17, .62, .62, 0, br], [.5, .5, .5, 0], [.7, .85, .85, 0], [1.15, 1.02, 1.02, 0], [1.45, .92, .92, 0], [1.5, 1.05, 1.05, 0], [1.62, 1.05, 1.05, 0]], { seg: 20 }), mat(x, 0, z), null); cyl('plain', x, 1.42, z, .92, .12, '#b8ab94');
  for (const s of [-1, 1]) { beam(B('gloss'), [x + s * .95, 1.2, z], [x + s * 1.35, 1.6, z], .12, .12, br); beam(B('gloss'), [x + s * 1.35, 1.55, z], [x + s * 1.3, 2.05, z], .12, .12, br); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26) * .75, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, h = rr(.35, .7); cyl('plain', X, 1.5, Z, .012, h, '#c8505a', 'cyl8'); ball('lantern', X, 1.5 + h, Z, .022, '#ff7a3a'); } solid(x, z, 1.9, 1.9, 2.2); URNS.push({ x, z, who, t: 0 });
}
function lion(x, z, f) { const c = '#d8d2c4'; box('plain', x, .17, z, 1.1, .8, 1.5, '#a9a294'); add(B('plain'), GEO.sph, mat(x, 1.45, z - .15 * f, .42, .55, .5), c); add(B('plain'), GEO.sph, mat(x, 2.05, z + .22 * f, .4, .4, .4), c); add(B('plain'), GEO.sph, mat(x, 1.95, z + .52 * f, .26, .2, .22), c); for (const s of [-1, 1]) { cyl('plain', x + s * .22, .97, z + .38 * f, .12, .75, c, 'cyl8'); ball('plain', x + s * .26, 2.38, z + .12 * f, .12, c); } for (let i = 0; i < 9; i++) ball('plain', x + Math.cos(i * .7) * .36, 2.05 + Math.sin(i * .7) * .36, z + .05 * f, .14, '#c6bfaf'); solid(x, z, 1.1, 1.5, 2.4); }
/* an open-fronted Hokkien temple you can walk into; it faces +z */
function temple(x, z, name, who) {
  const red = '#a5382c', gold = '#d9b04c', green = '#3f7d6b', H = z - 12; flat('ground', x, z, 56, 56, .17, '#b7ae9e'); for (let i = -4; i <= 4; i++) { flat('ground', x + i * 6, z + 8, .08, 38, .176, '#968e80'); flat('ground', x, z + 8 + i * 4.5, 54, .08, .176, '#968e80'); }
  box('plain', x, .17, H - 9, 34, 6, .6, red); solid(x, H - 9, 34, .8, 12); for (const s of [-1, 1]) { box('plain', x + s * 17, .17, H - 1, .6, 6, 16, '#c9bfae'); box('plain', x + s * 17, .17, H - 1, .7, 1.4, 16.1, '#8f8778'); solid(x + s * 17, H - 1, .8, 16.4, 12); box('plain', x + s * 13.6, .17, H + 6.8, 6.4, 6, .5, red); solid(x + s * 13.6, H + 6.8, 6.4, .6, 12); add(B('gloss'), GEO.cyl, mat(x + s * 13.6, 3.4, H + 7.1, 1.25, .16, 1.25, Math.PI / 2), green); for (let i = 0; i < 5; i++) box('gloss', x + s * 13.6 - .8 + i * .4, 2.4, H + 7.22, .09, 2, .07, gold); }
  for (const a of [-9.6, -3.4, 3.4, 9.6]) for (const b of [-2.6, 7.2]) { cyl('gloss', x + a, .17, H + b, .34, 6, '#8f2a20'); cyl('plain', x + a, .17, H + b, .5, .5, '#a9a294'); cyl('gloss', x + a, 5.3, H + b, .42, .3, gold); solid(x + a, H + b, .7, .7, 6); }
  for (let i = -8; i <= 8; i++) box('gloss', x + i * 1.95, 5.55, H + 7.5, 1.3, .55, .1, i % 2 ? gold : green); box('gloss', x, 6.1, H + 7.4, 34.6, .4, .5, '#7a231a'); sign(name, x, 4.75, H + 7.85, 11, 1.25, 0, '#1b1512', '#e8c45a');
  const T = sweepRoof(x, 6.4, H - 1, 39, 5, 22, 2.4, '#b46a35'); dragon(T, -.72, -.1, H - 1, green); dragon(T, .72, .1, H - 1, green); ball('gloss', x, 13, H - 1, .4, '#d8412f'); const E = sweepRoof(x, 5.4, H + 9.5, 22, 1.6, 5, 1, '#a95f30'); void E;
  /* altar */
  box('gloss', x, .17, H - 6.4, 15, 1.3, 2.4, '#7a1f16'); solid(x, H - 6.8, 15, 3.4, 3); for (let i = -3; i <= 3; i++) box('gloss', x + i * 2, .5, H - 5.16, 1.6, .7, .06, i % 2 ? gold : '#a03a2a'); box('glow', x, 1.5, H - 8.6, 15, 4.2, .1, '#d9964a'); for (const s of [-1, 1]) { box('gloss', x + s * 7.6, 1.4, H - 8, .5, 4.4, .9, gold); box('gloss', x + s * 2.6, 1.4, H - 8.2, .3, 4, .6, gold); } box('gloss', x, 5.4, H - 8, 15.6, .5, 1, gold);
  for (const [a, s, c] of [[0, 1.25, '#f0e8d6'], [-5, .85, gold], [5, .85, gold]]) { add(B('gloss'), loft([[0, .75, .6, 0, c], [.5, .8, .62, 0], [1.1, .52, .42, 0], [1.6, .56, .4, 0], [1.95, .2, .2, 0], [2.05, .24, .25, .02], [2.35, .27, .28, .02], [2.62, .14, .15, 0], [2.8, .03, .03, 0]], { seg: 16 }), mat(x + a, 1.47, H - 7.2, s, s, s), null); add(B('gloss'), GEO.cyl, mat(x + a, 1.47 + 2.3 * s, H - 7.7, .7 * s, .05, .7 * s, Math.PI / 2), '#e9c86a'); }
  for (let i = -5; i <= 5; i++) { ball('gloss', x + i * 1.2, 1.62, H - 5.5, .13, i % 2 ? '#e08a2a' : '#d8412f'); if (i % 2) { cyl('gloss', x + i * 1.2, 1.47, H - 6, .07, .4, '#d8412f', 'cyl8'); ball('lantern', x + i * 1.2, 1.95, H - 6, .06, '#ffd27a', 1.6); } } for (const s of [-1, 0, 1]) { box('plain', x + s * 2.4, .17, H - 3.6, 1.2, .28, .8, '#b3322a'); }
  /* courtyard */
  { const Z = z + 25; for (const a of [-8, -4.6, 4.6, 8]) { cyl('gloss', x + a, .17, Z, .34, Math.abs(a) > 5 ? 6 : 8, '#8f2a20'); box('plain', x + a, .17, Z, 1.1, .8, 1.1, '#c6bfaf'); solid(x + a, Z, .9, .9, 8); } box('gloss', x, 5.4, Z, 17.6, .5, .6, '#7a231a'); for (const s of [-1, 1]) { box('gloss', x + s * 6.3, 4.4, Z, 3.2, 1, .3, '#1f5f86'); sweepRoof(x + s * 6.6, 6, Z, 6, 1.1, 2.6, .7, '#b46a35'); } sweepRoof(x, 8.1, Z, 12, 1.6, 3.2, 1.1, '#b46a35'); for (const s of [0, 1]) sign(name, x, 6.95, Z + (s ? -.35 : .35), 9, 1.7, s * Math.PI, '#1b1512', '#e8c45a'); }
  urn(x, z + 6, who); lion(x - 6.4, H + 11, 1); lion(x + 6.4, H + 11, 1);
  for (const s of [-1, 1]) { const X = x + s * 21, Z = z + 8; for (let i = 0; i < 3; i++) { cyl('plain', X, .17 + i * 1.7, Z, 1.6 - i * .32, 1.6, i % 2 ? '#c0563f' : '#a94836'); add(B('roof'), new THREE.ConeGeometry(1, 1, 8), mat(X, 1.95 + i * 1.7, Z, 2.1 - i * .34, .5, 2.1 - i * .34), '#b4803c'); } ball('gloss', X, 5.8, Z, .3, gold); box('glow', X, .7, Z + 1.55, .7, .8, .16, '#ff9a4a'); solid(X, Z, 3, 3, 6); for (let i = 0; i < 4; i++) { cyl('plain', x + s * (9.5 + i * .9), .17, z + 10, .12, 3.4 + (i % 2) * .5, '#d2607a', 'cyl8'); ball('lantern', x + s * (9.5 + i * .9), 3.62 + (i % 2) * .5, z + 10, .13, '#ff7a3a'); } box('plain', x + s * 10.85, .17, z + 10, 4.2, .5, .7, '#8f8778'); solid(x + s * 10.85, z + 10, 4.2, .7, 3); }
  for (let r = 0; r < 3; r++) { for (let i = -7; i <= 7; i++) ball('lantern', x + i * 3.2, 5.2 + Math.abs(i) * .06, z + 3 + r * 7, .36, '#e2402f', 1.05); box('wire', x, 5.55, z + 3 + r * 7, 45, .02, .02, '#333'); } for (const s of [-1, 1]) for (const b of [3, 10, 17]) cyl('plain', x + s * 22.6, 0, z + b, .1, 5.7, '#7a231a', 'cyl8');
}

/* ---------- new blocks in George Town ---------- */
BUILD[1] = (x, z) => seeded(spot(x, z), () => {               // 1st Avenue: pale stacked floors, red name, right across from Komtar
  const red = '#c8102e', w = '#f1f0ea'; sides('glass', x, 0, z, 54, 36, 48, '#e6f0f4', 28, 28); flat('plain', x, z, 54, 48, 36, '#b8b2a5'); solid(x, z, 54, 48, 36);
  for (const y of [6.4, 12, 17.6, 23.2, 28.8, 34.6]) box('plain', x, y, z, 55.4, y > 30 ? 2.4 : 1.1, 49.4, w); for (const [a, b, W, D] of [[-15, -24.3, 15, .8], [17, -24.3, 11, .8], [15, 24.3, 15, .8], [-17, 24.3, 11, .8]]) box('plain', x + a, 6.4, z + b, W, 29, D, w); for (const s of [-1, 1]) for (const b of [-13, 13]) box('plain', x + s * 27.3, 6.4, z + b, .8, 29, 13, '#e4e2da');
  for (const s of [-1, 1]) { const X = x + s * 24.5; cyl('glass', X, 0, z - s * 21.5, 5.4, 42, '#e6f0f4'); for (let i = 0; i < 7; i++) cyl('plain', X, 5.6 + i * 6, z - s * 21.5, 5.75, .7, w); cyl('gloss', X, 42, z - s * 21.5, 4, 1, red); }
  sign('1st AVENUE', x + 1, 27, z - 25.1, 27, 5.4, Math.PI, '#ffffff', red); sign('1st AVENUE', x, 27, z + 25.1, 27, 5.4, 0, '#ffffff', red); sign('1st AVENUE', x + 28.1, 27, z, 25, 5, Math.PI / 2, '#ffffff', red); sign('1st AVENUE', x - 28.1, 27, z, 25, 5, -Math.PI / 2, '#ffffff', red);
  mallFace(F4(x, z - 24, 2), 26, 0, red); mallFace(F4(x, z + 24, 0), 26, 0, red); mallFace(F4(x + 27, z, 1), 22, 0, red); mallFace(F4(x - 27, z, 3), 22, 0, red);
});
BUILD[2] = (x, z) => seeded(spot(x, z), () => {               // Prangin Mall: broad, older, arched top windows
  const c = '#e6d3b6', b = '#2b5fa0'; sides('tower', x, 0, z, 56, 26, 50, c, 28, 28); flat('plain', x, z, 56, 50, 26, '#b8b2a5'); solid(x, z, 56, 50, 26); for (const y of [6.3, 25.2]) box('plain', x, y, z, 57, 1.3, 51, '#f3ead8'); box('plain', x, 26, z, 30, 6, 26, '#d9c4a4'); gable('roof', x, 32, z, 32, 4, 28, '#7f9aa6'); for (const e of [-1, 1]) for (const s of [-1, 1]) { box('plain', x + e * 25, 0, z + s * 22.4, 8, 31, 7, '#f0dfc4'); pavilionRoof(x + e * 25, 31, z + s * 22.4, 5, 3.6, '#a5462f'); }
  for (let a = 0; a < 4; a++) { const F = F4(x + [0, 28, 0, -28][a], z + [25, 0, -25, 0][a], a), h = a % 2 ? 18 : 21; for (let i = -2; i <= 2; i++) if (i) { F.box('gloss', i * 7.4, 13.5, .2, 4.6, 7, .2, '#4a6a82'); F.put('gloss', GEO.cyl, i * 7.4, 20.5, .2, 2.3, .2, 2.3, '#4a6a82', Math.PI / 2); F.box('plain', i * 7.4, 13.2, .4, 5.2, .3, .5, '#f3ead8'); } mallFace(F, h + 3, 0, b); sign('PRANGIN MALL', F.X(0, .9), 17, F.Z(0, .9), a % 2 ? 14 : 16, 3.4, a * Math.PI / 2, b, '#ffffff'); }
});
BUILD[3] = (x, z) => seeded(spot(x, z), () => { temple(x, z - 2, '觀音亭  GODDESS OF MERCY', 'Kuan Yin'); for (const s of [-1, 1]) { tree(x + s * 26, z + 24); tree(x + s * 26, z - 25); for (let i = 0; i < 3; i++) box('plain', x + s * (9 + i * 7.5), 0, z + 30.4, 6.6, .9, .4, '#c9bfae'); } });
BUILD[4] = (x, z) => seeded(spot(x, z), () => {               // the Padang, with City Hall looking out to sea
  flat('ground', x, z, 62, 62, .17, '#b9b0a0'); flat('ground', x, z - 11, 58, 36, .19, '#7a9a4c'); for (let i = -3; i <= 3; i++) flat('ground', x + i * 8, z - 11, 4, 36, .2, '#84a455'); const w = '#f4f0e4', Z = z + 18; box('plain', x, 0, Z, 46, 1, 15, '#cfc8b8'); box('plain', x, 1, Z, 44, 11.5, 13, w); solid(x, Z, 46, 15, 14); gable('roof', x, 12.5, Z, 46, 3.4, 15, '#a5563f'); box('plain', x, 12.1, Z, 46, .6, 15, '#e2dccb');
  const F = F4(x, Z - 6.5, 2); for (let i = -6; i <= 6; i++) for (const y of [1.2, 6.9]) { const u = i * 3.3; if (Math.abs(i) < 2 && y < 2) continue; F.box('glow', u, y, .06, 1.5, 3.4, .1, '#d9b070'); F.put('plain', GEO.cyl, u, y + 3.4, .08, .9, .2, .9, '#fffaf0', Math.PI / 2); for (const s of [-1, 1]) F.box('gloss', u + s * 1.05, y, .16, .5, 3.3, .08, '#6f8f88'); } F.box('plain', 0, 6.3, .3, 45, .4, .9, '#e2dccb');
  for (let i = 0; i < 6; i++) F.cyl('plain', -6 + i * 2.4, 1, 3, .38, 11, '#fffaf0', 'cyl'); F.box('plain', 0, 12, 1.7, 15.4, .9, 4.2, w); for (let i = 0; i < 8; i++) F.box('plain', 0, 12.9 + i * .38, 1.7, 14.6 - i * 1.8, .4, 3.4, w); { const Q = F4(x, Z + 6.5, 0); for (let i = -6; i <= 6; i++) for (const y of [1.2, 6.9]) { const u = i * 3.3; if (!i && y < 2) { Q.box('gloss', 0, 1, .1, 2.4, 4, .16, '#5a3a24'); continue; } Q.box('glow', u, y, .06, 1.5, 3.4, .1, '#d9b070'); Q.put('plain', GEO.cyl, u, y + 3.4, .08, .9, .2, .9, '#fffaf0', Math.PI / 2); for (const s of [-1, 1]) Q.box('gloss', u + s * 1.05, y, .16, .5, 3.3, .08, '#6f8f88'); } Q.box('plain', 0, 6.3, .3, 45, .4, .9, '#e2dccb'); for (let i = -7; i < 7; i++) Q.box('plain', (i + .5) * 3.3, 1, .2, .5, 11.1, .4, '#fffaf0'); sign('CITY HALL', x, 11.1, Z + 7.2, 9, 1.4, 0, '#f4f0e4', '#5a4a34'); }
  sign('CITY HALL', x, 11.2, Z - 11.2, 8, 1.2, Math.PI, '#f4f0e4', '#5a4a34'); for (let i = 0; i < 4; i++) F.box('plain', 0, 0, 4 + i * .5, 14, 1 - i * .25, .6, '#cfc8b8');
  cyl('plain', x, 0, z - 28, .12, 12, '#e8e6de', 'cyl8'); F4(x, z - 28, 2).poster(15, 1.6, 9.6, 0, 3, 1.8); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tree(x + s * 27, z - 26 + i * 13); for (const s of [-1, 1]) bench(x + s * 12, z + 5, Math.PI);
});
{ const T0 = BUILD.T; BUILD.T = (x, z) => { T0(x, z); for (let a = 0; a < 4; a++) { const F = F4(x + [0, 30, 0, -30][a], z + [30, 0, -30, 0][a], a); sign('KOMTAR', F.X(0, .8), 9.6, F.Z(0, .8), 17, 4, a * Math.PI / 2, '#1d3f77', '#ffffff', 1.1); } for (let a = 0; a < 4; a++) sign('KOMTAR', x + [0, 1, 0, -1][a] * 22.4, 236, z + [1, 0, -1, 0][a] * 22.4, 19, 6.4, a * Math.PI / 2, '#1d3f77', '#ffffff', 1.1); }; }

/* ---------- landmarks around the island ---------- */
function plane(x, z, ry, c) { placed(x, z, ry, () => { const w = '#f4f5f6'; add(B('gloss'), new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2), mat(0, 3.6, 0, 1.9, 1.9, 26), w); add(B('gloss'), GEO.sph, mat(0, 3.6, 13, 1.9, 1.9, 3.6), w); add(B('gloss'), new THREE.ConeGeometry(1, 1, 14).rotateX(-Math.PI / 2), mat(0, 4, -16.4, 1.9, 1.7, 7), w); for (const s of [-1, 1]) { beam(B('gloss'), [s * 1.4, 3, 1.5], [s * 16, 3.9, -6], 4.4, .3, '#d9dde0'); beam(B('gloss'), [s * .4, 4.6, -16.5], [s * 6, 5, -19.4], 2.2, .2, '#d9dde0'); add(B('gloss'), new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2), mat(s * 5.6, 2, 1, 1, 1, 3.4), c); for (let i = -8; i <= 8; i++) box('gloss', s * 1.86, 4, i * 1.3, .1, .4, .5, '#22303a'); cyl('plain', s * 2.4, 0, -1.5, .5, 1.8, '#2b2f31'); } beam(B('gloss'), [0, 5, -15], [0, 11, -19.5], .3, 4.4, c); box('gloss', 0, 3.2, 0, 3.86, .5, 24, c); box('gloss', 0, 4.2, 14.4, 2.2, .7, .9, '#22303a'); cyl('plain', 0, 0, 9.5, .4, 1.8, '#2b2f31'); solid(0, 0, 4, 34, 6); }); }
function welcome(text, x, z) { const { q } = nearRoad(x, z), w = q.r.w + 6; placed(q.x + q.tz * w, q.z - q.tx * w, Math.atan2(-q.tx, -q.tz), () => { for (const s of [-3.6, 3.6]) cyl('plain', s, 0, 0, .13, 4.6, '#8d9294', 'cyl8'); sign(text, 0, 3.7, .1, 8.4, 1.7, 0, '#14623a', '#ffffff'); sign(text, 0, 3.7, -.1, 8.4, 1.7, Math.PI, '#14623a', '#ffffff'); }, Math.max(0, hillH(q.x + q.tz * w, q.z - q.tx * w))); }
function parasol(x, z, y, c) { cyl('plain', x, y, z, .05, 2.4, '#e8e2d2', 'cyl8'); add(B('roof'), GEO.cone, mat(x, y + 2.5, z, 1.7, .6, 1.7), c); for (const s of [-1, 1]) { box('plain', x + s * 1.1, y + .3, z, .7, .1, 1.9, '#f2ede0'); box('plain', x + s * 1.1, y + .4, z - .8, .7, .5, .1, '#f2ede0'); } }
function landmarks(scene) {
  seeded(5150, () => {
    /* Air Itam */
    site(-740, 108, 66, 66, '#b3a78f'); BUILD.K(-740, 108); urn(-740, 117, 'Kuan Yin');
    /* Balik Pulau */
    site(KAMP[0], KAMP[1], 66, 66, '#8d9a62'); BUILD.U(KAMP[0], KAMP[1]);
    /* Queensbay */
    site(-290, 985, 64, 66, '#b3a78f'); placed(-290, 985, Math.PI, () => BUILD.L(0, 0));
    /* Snake Temple */
    site(-600, 1163, 52, 50, '#b3a78f'); placed(-600, 1163, Math.PI, () => temple(0, 0, '蛇廟  SNAKE TEMPLE', 'Chor Soo Kong')); URNS[URNS.length - 1].x = -600; URNS[URNS.length - 1].z = 1157;
    /* airport */
    site(-845, 1440, 84, 44, '#a7a59c'); placed(-845, 1446, Math.PI, () => { sides('glass', 0, 0, 0, 70, 11, 20, '#e6f2f4', 28, 14); flat('plain', 0, 0, 70, 20, 11, '#c9ccc9'); solid(0, 0, 70, 20, 12); for (let i = -4; i <= 4; i++) { beam(B('plain'), [i * 8, .1, 17], [i * 8, 12.6, 9.5], .5, .5, '#e8e8e2'); } add(B('gloss'), new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), mat(0, 11, 2, 76, 4.2, 17), '#cfd8da'); const F = F4(0, 10, 0); for (let i = -4; i <= 4; i++) if (i) shopfront(F, i * 7, 5.4, .1, 3); F.box('glow', 0, .1, .3, 6, 4, .1, '#e8d9b4'); sign('PENANG INTERNATIONAL AIRPORT', 0, 8.6, 10.6, 40, 2.6, 0, '#0f4c81', '#ffffff'); cyl('plain', 30, 0, -13, 2.4, 24, '#e8e6de'); cyl('glass', 30, 24, -13, 4, 3.6, '#cfe4ea'); cyl('plain', 30, 27.6, -13, 4.4, .6, '#c8442f'); solid(30, -13, 5, 5, 28); });
    runway();
    /* Straits Quay */
    straitsQuay();
    /* floating mosque at Tanjung Bungah */
    floatMosque(-470, -676);
    /* Batu Ferringhi and Teluk Bahang */
    for (const q of RS) if (q.r.n === 'Jalan Batu Ferringhi' && q.i % 5 === 0) for (const o of [22, 27, 32]) { const e = hillH(q.x + q.tz * 30, q.z - q.tx * 30) < hillH(q.x - q.tz * 30, q.z + q.tx * 30) ? 1 : -1, x = q.x + q.tz * o * e, z = q.z - q.tx * o * e, d = ISLE.shore(x, z), y = hillH(x, z); if (d > 4 && d < 15 && y < 1.5 && !taken(x, z, 3)) { parasol(x, z, y, pick2(['#d8412f', '#f0b429', '#2b8fb0', '#1d8f6a'])); break; } }
    hotel(-1062, -712, 'BATU FERRINGHI BEACH'); hotel(-912, -795, 'RASA PENANG RESORT');
    site(-1432, -438, 30, 30, '#8d9a62'); placed(-1432, -438, Math.PI / 2, () => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) box('plain', s * 6, i * 3, 8, 1.6 - i * .2, 3, 1.6 - i * .2, i % 2 ? '#f0b429' : '#c8442f'); solid(s * 6, 8, 1.6, 1.6, 9); } sign('ESCAPE PARK', 0, 8.4, 8, 14, 2.6, 0, '#1d8f6a', '#fff3c0'); for (let i = 0; i < 52; i++) { const a = i * .25, b = a + .25, f = (t, r, h = 0) => [Math.cos(t) * r, 11.4 - t * .82 + h, -4 + Math.sin(t) * r], c = i % 4 < 2 ? '#2b8fb0' : '#4fb0cc'; for (const [r0, h0, r1, h1] of [[3.4, 0, 5, 0], [5, 0, 5.2, .7], [3.4, 0, 3.2, .7]]) { quad('road2', f(a, r0, h0), f(a, r1, h1), f(b, r1, h1), f(b, r0, h0), undefined, c); quad('road2', f(b, r0, h0), f(b, r1, h1), f(a, r1, h1), f(a, r0, h0), undefined, c); } if (i % 6 === 0) { const p = f(a, 4.2); cyl('plain', p[0], 0, p[2], .12, p[1], '#8d9294', 'cyl8'); solid(p[0], p[2], .4, .4, p[1]); } } cyl('plain', 0, 0, -4, .5, 12, '#8a6a4b'); solid(0, -4, 1.2, 1.2, 12); });
    /* Botanic Gardens */
    site(-555, -298, 66, 64, '#7f9c55'); { const Z = -270; for (const s of [-1, 1]) { box('plain', -555 + s * 6, 0, Z, 2, 5, 2, '#efe6d2'); box('plain', -555 + s * 6, 5, Z, 2.6, .5, 2.6, '#c9bda3'); ball('plain', -555 + s * 6, 6, Z, .7, '#efe6d2'); box('plain', -555 + s * 17, 0, Z, 20, 1.4, .6, '#efe6d2'); solid(-555 + s * 6, Z, 2, 2, 6); solid(-555 + s * 17, Z, 20, .8, 2); } sign('PENANG BOTANIC GARDENS', -555, 4.4, Z + .2, 9.6, 1.1, 0, '#14623a', '#ffffff'); flat('ground', -555, -298, 6, 60, .18, '#cbbd9a'); add(B('ground'), GEO.cyl, mat(-538, .14, -304, 9, .1, 7), '#3f8f9c'); for (let i = 0; i < 14; i++) { const x = -555 + rr(-29, 29), z = rr(-326, -276); if (Math.abs(x + 555) > 5 && hyp(x + 538, z + 304) > 11) i % 3 ? tree(x, z, 0, rr(3, 4.6)) : palm(x, z); } for (let i = 0; i < 30; i++) ball('foliage', -555 + (i % 2 ? 1 : -1) * 4.4, .4, -273 - i * 1.7, .5, ['#b0566a', '#c98a3a', '#d8c84a'][i % 3]); bench(-549, -290, -Math.PI / 2); bench(-549, -310, -Math.PI / 2); }
    /* university */
    site(-345, 620, 46, 40, '#a9a48f'); placed(-345, 620, Math.PI / 2, () => { tower('flat', 0, -8, 38, 14, 20, '#efe2cc'); sign('USM', 0, 14.4, 1.4, 12, 4.4, 0, '#4a2a7a', '#f7b52c'); const F = F4(0, -1, 0); for (let i = -6; i <= 6; i++) F.cyl('plain', i * 2.8, 0, 2.4, .2, 4.4, '#f3ead8'); F.box('plain', 0, 4.4, 1.4, 37, .4, 3, '#d8cdb4'); sign('UNIVERSITI SAINS MALAYSIA', 0, 2, 13, 16, 1.6, 0, '#4a2a7a', '#ffffff'); box('plain', 0, 0, 12.7, 17, 3, .4, '#d8cdb4'); solid(0, 12.7, 17, .6, 3); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) tree(s * (11 + i * 6), 8); });
    pave(-740, 141, -742, 160, 26); pave(-555, -266, -555, -246, 9, '#cbbd9a'); pave(-600, 1138, -596, 1119, 22); pave(-322, 985, -345, 985, 30); pave(-845, 1418, -845, 1374, 36); pave(-292, -566, -330, -566, 22); pave(-322, 620, -306, 624, 12); pave(-1160, 723, -1162, 750, 7, '#c2a878'); pave(-470, -645, -470, -630, 9, '#d8d2c4'); pave(-1417, -438, -1388, -436, 12);
    for (const [t, x, z] of [['AIR ITAM', -500, 98], ['TANJUNG TOKONG', -350, -380], ['TANJUNG BUNGAH', -500, -638], ['BATU FERRINGHI', -960, -820], ['TELUK BAHANG', -1400, -590], ['BALIK PULAU', -1140, 756], ['PAYA TERUBONG', -724, 300], ['GELUGOR', -302, 580], ['BAYAN BARU', -640, 940], ['BAYAN LEPAS', -790, 1150], ['TELUK KUMBAR', -1220, 1500], ['BUKIT BENDERA', -556, -30], ['JAMBATAN PULAU PINANG', -246, 590], ['JELUTONG', -60, 304]]) welcome(t, x, z);
  });
  for (const [x, z, h] of [[-752, 149, 1.57], [-732, 163, -1.57], [-566, 60, 0], [-549, -200, 0], [-549, -120, 0], [-324, 965, 0], [-331, 1000, 0], [-850, 1408, 1.57], [-838, 1407, 1.57], [-600, 1130, 1.57], [-303, -540, 0], [-520, -640, 1.57], [-1166, 738, 1.57], [-1080, -700, .9]]) OUTPARK.push({ x, z, h });
}
/* the mainland side: a port road lined with shops, flats and trees (drawn in the bridge's own coordinates) */
function butterworth() {
  const X = 930; for (let z = 30; z < 620; z += 5.2) if (((z - 30) / 5.2 | 0) % 2) box('ground', X, .012, z, .18, .012, 2.6, '#e8e6dc');
  for (let i = 0; i < 9; i++) { const z = 100 + i * 58; for (const s of [-1, 1]) { const T = (i + (s > 0 ? 1 : 0)) % 3, x = X + s * (T === 1 ? 20 : 17); const ry = -s * Math.PI / 2; if (T === 0) stampShop(x, z, ry); else if (T === 1) stampFlat(x, z, ry); else placed(x, z, ry, () => { { house(-9, 0, '#f2e3c2'); house(9, 0, '#bfd8d2'); } }); if (roadGap(X, z + 29) > 14) { if (s > 0) tree(X + 10.5, z + 29); else palm(X - 11, z + 29); } if (s > 0 && roadGap(X - 8, z + 29) > 14) lamp(X - 8, z + 29, 1, 0, 0); } }
  for (let i = 0; i < 14; i++) { const x = X + 48 + rr(-6, 18), z = 90 + i * 38; if (roadGap(x, z) > 12 && !taken(x, z, 4)) tree(x, z); } flat('ground', 842, 76, 60, 26, .008, '#8f8a7e');
}
function runway() {
  /* flat strip south of the terminal, laid on the highest ground under it */
  const A = Math.PI / 2, X = -800, Z = 1494; let y = 0; for (let i = -9; i <= 9; i++) for (const o of [-11, 0, 11]) y = Math.max(y, hillH(X + i * 12, Z + o)); void A; DECKS.push([X, Z, 114, 14]);
  box('ground', X, -4, Z, 228, 4.02, 28, '#4b4c4d'); for (let i = -8; i <= 8; i++) flat('ground', X + i * 13, Z, 7, .5, .04, '#f0eee4'); for (const e of [-1, 1]) { flat('ground', X, Z + e * 12.6, 224, .3, .04, '#f0eee4'); for (let i = 0; i < 6; i++) flat('ground', X + e * 106, Z - 7.5 + i * 3, 9, 1.2, .04, '#f0eee4'); for (let i = -11; i <= 11; i++) ball('lantern', X + i * 10, .2, Z + e * 13.6, .14, '#fff0b8'); } plane(-763, 1461, -Math.PI / 2, '#c8442f');
}
function boat(x, z, ry, c) { placed(x, z, ry, () => { add(B('gloss'), GEO.box, mat(0, 0, 0, 2.6, 1.1, 7), c); add(B('gloss'), new THREE.ConeGeometry(1, 1, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4), mat(0, 0, 4.5, 1.8, .75, 2.4), c); box('gloss', 0, .5, -.6, 1.9, 1.1, 3, '#f4f5f6'); box('gloss', 0, .9, -.2, 1.96, .4, 2.4, '#22303a'); cyl('plain', 0, 1.6, -.4, .05, 7, '#d8dcdc', 'cyl8'); beam(B('plain'), [0, 2.4, -.4], [0, 2.3, -3.4], .1, .1, '#d8dcdc'); }, WATER + .3); }
function hotel(x, z, name) { const { q } = nearRoad(x, z), e = (x - q.x) * -q.tz + (z - q.z) * q.tx > 0 ? 1 : -1, X = q.x - q.tz * e * 26, Z = q.z + q.tx * e * 26; if (taken(X, Z, 12) || ISLE.shore(X, Z) < 14) return; TAKEN.push([X, Z, 20]); placed(X, Z, Math.atan2(q.tz * e, -q.tx * e), () => { tower('tower', 0, -2, 34, 13, 30, '#f7f0e2'); box('plain', 0, 0, 7, 20, .4, 6, '#d8cdb4'); box('plain', 0, 4.6, 7, 20, .5, 6.4, '#a5563f'); for (const s of [-8, 8]) cyl('plain', s, 0, 9.4, .3, 4.6, '#f3ead8'); sign(name, 0, 6.6, 7.6, 17, 2, 0, '#0f5e63', '#ffe9b8'); for (const s of [-1, 1]) palm(s * 13, 9); }, Math.max(0, hillH(X, Z))); }
function floatMosque(x, z) {
  const w = '#f6f3ea', g = '#d9b45c'; DECKS.push([x, z, 21, 17], [x, z + 23, 4, 11]); box('ground', x, -.5, z, 42, .5, 34, '#d8d2c4'); box('ground', x, -.5, z + 25, 8, .5, 18, '#d8d2c4'); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) cyl('plain', x + i * 6.4, -7, z + j * 7.4, .5, 6.6, '#a9a498', 'cyl8');
  box('plain', x, 0, z - 3, 26, 9, 20, w); solid(x, z - 3, 26, 20, 10); box('plain', x, 9, z - 3, 27, .7, 21, '#e4dcc6'); for (let i = -4; i <= 4; i++) { box('glow', x + i * 2.7, 1, z + 7.06, 1.4, 5, .1, '#8fd0c8'); for (const s of [-1, 1]) box('glow', x + s * 13.05, 1, z - 3 + i * 2, .1, 5, 1.1, '#8fd0c8'); cyl('plain', x + i * 3, 0, z + 10.6, .24, 6, w, 'cyl8'); } box('plain', x, 6, z + 9, 27, .5, 4.4, '#e4dcc6');
  const dome = (a, b, y, r) => { cyl('plain', a, y, b, r * .96, r * .5, w); ball('gloss', a, y + r * .8, b, r, '#7fb8b4', 1.08); cyl('gloss', a, y + r * 1.8, b, r * .12, r * .8, g, 'cone'); }; dome(x, z - 3, 9.6, 5.6); for (const s of [-1, 1]) for (const b of [-11, 5]) dome(x + s * 10.6, z + b, 9.6, 1.7); box('plain', x + 17, 0, z + 11, 4.2, 26, 4.2, w); for (const y of [9, 17, 25]) box('plain', x + 17, y, z + 11, 5.2, .5, 5.2, '#e4dcc6'); dome(x + 17, z + 11, 26, 2.1); solid(x + 17, z + 11, 4.2, 4.2, 30);
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) cyl('plain', x + s * 20.6, 0, z - 15.5 + i * 2.6, .05, 1, '#e8e6de', 'cyl8');
}
/* people walking beside the outer roads */
function roadsideWalker(first) { const q = pick(RS), d = hyp(q.x - P.x, q.z - P.z); if (d > 110 || d < 12 || q.r.hill || q.r.fast || inTown(q.x, q.z) || (!first && inView(q.x, q.z, 90))) return 0; const e = Math.random() < .5 ? 1 : -1, a = q.r.s[Math.max(1, q.i - 5)], b = q.r.s[Math.min(q.r.s.length - 2, q.i + 5)], o = (q.r.w + 2.4) * e, f = s => [s.x - s.tz * o, s.z + s.tx * o], [x, z] = f(q); if (inSolid(x, hillH(x, z) + .8, z)) return 0; makePed(x, z, { state: 'cross', ends: [f(a), f(b)], to: Math.random() < .5 ? 1 : 0, t: 0 }); return 1; }
const DROPS = [[-742, 156], [-554, -230], [-412, -627], [-1090, -688], [-338, 1010], [-870, 1371], [-590, 1122], [-717, 715], [-1197, 745], [-560, 100], [-305, 640], [-332, -486]];

/* ---------- sitting at the kopitiam ---------- */
const seatsOf = () => { const T = kopiTables(), o = []; for (const i of [3, 4, 5, 7, 0, 1]) for (let k = 0; k < 4; k++) { const a = k * 1.571 + .4; o.push({ x: T[i][0] + Math.sin(a) * .95, z: T[i][1] + Math.cos(a) * .95, h: a + Math.PI, a }); } return o; };
let SEATS = null;
function nearSeat() { if (hyp(P.x - KOPI[0], P.z - KOPI[1]) > 42) return null; SEATS = SEATS || seatsOf(); let b = null, bd = 1.7; for (const s of SEATS) { const d = hyp(P.x - s.x, P.z - s.z); if (d < bd && !peds.some(p => hyp(p.x - s.x, p.z - s.z) < .6)) { bd = d; b = s; } } return b; }
function sitDown(s) { P.sit = { ...s, t: 0, from: [P.x, P.z] }; P.vx = P.vz = P.vy = 0; me.swing = 0; sfx.noise(.1, 500, .3); say3('kopi', pick(['Sit, sit! Plenty of space.', 'New face! Come, sit.', 'Wah, finally you sit down.'])); toast('Ahh. Sit and rest: your health comes back slowly'); }
function sitStep(dt, moving) {
  const s = P.sit; s.t += dt; if ((s.t > .4 && moving) || P.down > 0 || G.mode !== 'play') { P.sit = null; if (ASK.on) closeAsk(); Object.assign(P, { x: s.x + Math.sin(s.a) * .75, z: s.z + Math.cos(s.a) * .75, h: s.a }); return false; }
  const k = Math.min(1, dt * 7); P.x = lerp(P.x, s.x, k); P.z = lerp(P.z, s.z, k); P.h += wrap(s.h - P.h) * k; P.hp = Math.min(100, P.hp + dt * 3); me.g.position.set(P.x, P.y + curb(P.x, P.z), P.z); me.g.rotation.set(0, P.h, 0); pose(me, 'sit', 0, dt); return true;
}

/* ---------- lighting joss sticks ---------- */
const josses = (() => { const b = newBatch(); for (const s of [-1, 0, 1]) { add(b, GEO.cyl8, mat(s * .02, .2, 0, .006, .4, .006, 0, 0, s * -.05), '#c8505a'); add(b, GEO.sph, mat(s * .04, .41, 0, .012, .014, .012), '#ff8a3a'); } return new THREE.Mesh(toGeo(b), new THREE.MeshBasicMaterial({ vertexColors: true })); })();
function startPray(u) { P.pray = { u, t: 0, bell: 0 }; P.vx = P.vz = P.vy = 0; me.swing = 0; josses.scale.setScalar(1); scene_.add(josses); toast('You light three joss sticks'); }
function prayStep(dt) {
  const q = P.pray, u = q.u, a = Math.atan2(P.x - u.x, P.z - u.z), k = Math.min(1, dt * 6); q.t += dt; if (P.down > 0 || G.mode !== 'play') { endPray(); return false; }
  P.x = lerp(P.x, u.x + Math.sin(a) * (u.d || 2), k); P.z = lerp(P.z, u.z + Math.cos(a) * (u.d || 2), k); P.h += wrap(a + Math.PI - P.h) * k; me.g.position.set(P.x, P.y + curb(P.x, P.z), P.z); me.g.rotation.set(0, P.h, 0); pose(me, 'pray', 0, dt);
  const s = Math.sin(P.h), c = Math.cos(P.h); if (q.t < 4.6) { me.g.updateMatrixWorld(true); const h = new THREE.Vector3().setFromMatrixPosition(me.B[HNL].matrixWorld), r = new THREE.Vector3().setFromMatrixPosition(me.B[HNR].matrixWorld); h.add(r).multiplyScalar(.5); josses.position.set(h.x + s * .07, h.y, h.z + c * .07); josses.rotation.set(.25, P.h, 0, 'YXZ'); } else { if (u.d) { josses.position.set(u.px, u.jy, u.pz); josses.scale.setScalar(.5); } else josses.position.set(u.x + s * -.3, 1.62, u.z + c * -.3); }
  if (Math.random() < dt * 7) puff(josses.position.x, josses.position.y + .42, josses.position.z, '#dcd8d0', .16, 2.2, rand(-.05, .05), .4, rand(-.05, .05), -.1, .3);
  if (q.t > q.bell) { q.bell += 2.1; const n = sfx.on ? sfx.ctx.currentTime : 0; for (const [f, v] of [[392, .1], [787, .05], [1181, .025]]) sfx.tone(f, 2.6, 'sine', v, f * .997, n); }
  if (q.t > 6.4) { P.hp = Math.min(100, P.hp + 40); G.boost = { k: 'heal', t: 90 }; toast(`You feel calm. ${u.who} watches over you`); endPray(); } return true;
}
function endPray() { P.pray = null; scene_.remove(josses); }

/* ---------- join the rest of the game ---------- */
let smokeT = 0;
function placesStep(dt) {
  arrivals(dt); if (!P.pray && josses.parent) scene_.remove(josses);
  if ((smokeT -= dt) < 0) { smokeT = .22; for (const u of URNS) if (hyp(P.x - u.x, P.z - u.z) < 60) puff(u.x + rand(-.5, .5), 2, u.z + rand(-.5, .5), '#d6d2ca', .3, 3.4, rand(-.1, .1), .7, rand(-.1, .1), -.1, .5); }
}
{ const st = penangStep; penangStep = dt => { st(dt); placesStep(dt); }; const ex = penangExtras; penangExtras = s => { ex(s); later(() => { for (const u of URNS) FUN.push([u.x, u.z, 3.4, 'Light joss sticks and pray', () => startPray(u)]); }); }; }

/* ---------- the paper map ---------- */
function islandMap() {
  const s = MAP.s; return canvas(MAP.w * s, MAP.h * s, g => {
    g.fillStyle = '#2f7f93'; g.fillRect(0, 0, MAP.w * s, MAP.h * s); g.scale(s, s); g.translate(-MAP.x0, -MAP.z0); const poly = () => { g.beginPath(); for (let k = 0; k < COAST.length; k += 2) g.lineTo(COAST[k], COAST[k + 1]); g.closePath(); };
    g.lineJoin = 'round'; g.save(); g.beginPath(); g.rect(-2000, -950, 1760, 2900); g.rect(-240, 262, 700, 1700); g.clip(); for (const C of [MAIN, PERAK]) { const f = () => { g.beginPath(); for (let k = 0; k < C.length; k += 2) g.lineTo(C[k], C[k + 1]); g.closePath(); }; g.restore(); g.save(); f(); g.strokeStyle = 'rgba(160,215,215,.55)'; g.lineWidth = 26; g.stroke(); f(); g.fillStyle = '#dfd5b4'; g.fill(); } g.restore(); g.save(); g.beginPath(); g.rect(-2000, -950, 1760, 2900); g.rect(-240, 262, 700, 1700); g.clip(); poly(); g.strokeStyle = 'rgba(160,215,215,.55)'; g.lineWidth = 26; g.stroke(); poly(); g.fillStyle = '#dfd5b4'; g.fill(); g.restore(); g.save();
    const { S, X0, Z0, NX, NZ, H } = ISLE; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const y = H[j * NX + i]; if (y < 2.5) continue; const k = Math.floor(clamp(y / 88, 0, 1) * 7) / 7; g.fillStyle = `rgb(${lerp(172, 74, k) | 0},${lerp(190, 118, k) | 0},${lerp(124, 74, k) | 0})`; g.fillRect(X0 + i * S - 5.2, Z0 + j * S - 5.2, 10.6, 10.6); } g.restore();
    g.fillStyle = '#e6d9bd'; g.fillRect(-251, -262, 513, 524); g.fillRect(834, 40, 176, 770); g.fillStyle = '#a5835e'; for (const p of PIERS) g.fillRect(262, p - 2.5, 84, 11); g.fillStyle = '#d8d2c4'; for (const d of DECKS) g.fillRect(d[0] - d[2], d[1] - d[3], d[2] * 2, d[3] * 2);
    const line = (w, c, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (const r of ROADS) if (f(r)) { g.beginPath(); r.s.forEach((q, i) => i ? g.lineTo(q.x, q.z) : g.moveTo(q.x, q.z)); g.stroke(); } };
    line(19, '#b9a67e', r => !r.hill); line(13, '#fffaf0', r => !r.hill && !r.fast); line(15, '#f3c869', r => r.fast); line(7, '#fffaf0', r => r.hill);
    g.strokeStyle = '#fffaf0'; g.lineWidth = 14; g.beginPath(); for (const v of GRID) { g.moveTo(v, -240); g.lineTo(v, 240); g.moveTo(-240, v); g.lineTo(240, v); } g.stroke(); g.strokeStyle = '#f3c869'; g.beginPath(); g.moveTo(-258, 686); g.lineTo(-202, 690); g.lineTo(940, 690); g.stroke(); g.beginPath(); for (let x = B2A; x <= B2B; x += 20) g.lineTo(x, z2(x)); g.stroke(); for (const r of RAILS) { g.strokeStyle = '#5b5f63'; g.lineWidth = 6; g.setLineDash([]); g.beginPath(); r.s.forEach(q => g.lineTo(q.x, q.z)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([10, 10]); g.stroke(); g.setLineDash([]); } g.strokeStyle = '#fffaf0'; g.lineWidth = 11; g.beginPath(); g.moveTo(930, 690); g.lineTo(930, 76); g.lineTo(840, 76); g.stroke();
    g.setLineDash([9, 9]); g.strokeStyle = 'rgba(255,250,240,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(291, 110); g.lineTo(806, 76); g.moveTo(HX - 15, TRACKZ); g.lineTo(HX - 231, TRACKZ); g.stroke(); g.setLineDash([]); g.fillStyle = '#e6d9bd'; g.fillRect(258, 103, 34, 14); g.fillRect(806, 69, 32, 14);
    const C = { 8: '#cbb79a', 9: '#cfa58c', H: '#cfa58c', G: '#c9c0ab', M: '#cbae84', F: '#a5b58a', R: '#c3c8a6', P: '#94aa7c', T: '#98a5b3', B: '#7d92b8', Q: '#d0bd92', Z: '#d9bab4', W: '#cf8f75', J: '#b7ab96', A: '#c8bfae', S: '#7fa396', C: '#94a4c4', X: '#94aa7c', N: '#ab93aa', I: '#d0a06a', E: '#8fb27a', Y: '#c98f6a', V: '#c9a07a', 1: '#d99a9a', 2: '#a3b6cf', 3: '#d98a6a', 4: '#94b06c', 7: '#d9a05a', 5: '#e0a03a', 6: '#8fc0a4' };
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const [x, z] = bc(c, r); g.fillStyle = C[ZONES[r][c]]; g.fillRect(x - 30, z - 30, 60, 60); }
  });
}
