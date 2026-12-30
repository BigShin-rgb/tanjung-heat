'use strict';
/* People: twelve realistic bodies on one skeleton (cast.js), motion-captured idle, walk and run,
   and hand-made poses for riding, swimming, slapping and falling blended on top. */

const matC = {}, pm = c => matC[c] || (matC[c] = new THREE.MeshLambertMaterial({ color: lin(c) }));
const S1 = mat(0, 0, 0);
function loft(rings, o = {}) {                                // rings: [y, half width, half depth, z shift, colour, x shift]
  const seg = o.seg || 14, open = o.open || 0, e = o.box || 1, p = [], c = [], u = [], ix = [], n = rings.length, W = seg + 1;
  const start = open || Math.PI, span = open ? Math.PI * 2 - open * 2 : Math.PI * 2, pw = v => Math.sign(v) * Math.abs(v) ** e; let col = lin('#fff');
  rings.forEach(([y, rx, rz, dz = 0, cc, dx = 0]) => { if (cc) col = lin(cc); for (let i = 0; i <= seg; i++) { const a = start + i / seg * span; p.push(pw(Math.sin(a)) * rx + dx, y, pw(Math.cos(a)) * rz + dz); c.push(col.r, col.g, col.b); u.push(i / seg * 2, y * 2.2); } });
  const up = rings[0][0] < rings[n - 1][0]; const tri = (a, b, d) => up ? ix.push(a, b, d) : ix.push(a, d, b);
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * W + i, b = a + 1, d = a + W, f = d + 1; tri(a, b, d); tri(b, f, d); }
  if (!open && o.cap !== 0) for (const j of [0, n - 1]) { const [y, , , dz = 0, , dx = 0] = rings[j], k = p.length / 3, s = j * W; p.push(dx, y, dz); c.push(c[s * 3], c[s * 3 + 1], c[s * 3 + 2]); u.push(0, 0); for (let i = 0; i < seg; i++) j ? tri(s + i, s + i + 1, k) : tri(s + i + 1, s + i, k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (!open) { const N = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j * W, b = a + seg; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hyp(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}

/* ---------- the cast ---------- */
const unpack = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const [ROOT, PELV, SPI, SP1, SP2, NECK, HEAD, CLL, UAL, FAL, HNL, CLR, UAR, FAR, HNR, THL, CAL, FTL, THR, CAR, FTR] = Array.from({ length: 21 }, (_, i) => i), NB = 21;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion();
for (const k in CLIPS) CLIPS[k].q = Float32Array.from(unpack(CLIPS[k].q, Int16Array), v => v / 32767);
const pixel = (r, g, b, a = 255) => { const t = new THREE.Texture(canvas(1, 1, c => { c.fillStyle = `rgba(${r},${g},${b},${a / 255})`; c.fillRect(0, 0, 1, 1); })); t.flipY = false; t.needsUpdate = true; t.anisotropy = 4; return t; };
for (const k in CAST) {
  const c = CAST[k], P = Float32Array.from(unpack(c.p, Int16Array), v => v / 16000), n = P.length / 3, at = (a, s, z) => new THREE.BufferAttribute(a, s, z);
  const A = { position: at(P, 3), normal: at(unpack(c.n, Int8Array), 3, true), uv: at(unpack(c.u, Uint16Array), 2, true), skinIndex: at(unpack(c.i, Uint8Array), 4), skinWeight: at(unpack(c.w, Uint8Array), 4, true), tint: at(unpack(c.t, Uint8Array), 1) };
  const morph = c.m.map(s => { const d = unpack(s, Int16Array), f = new Float32Array(n * 3); for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) f[(d[i] & 65535) * 3 + j] = d[i + 1 + j] / 16000; return at(f, 3); });
  c.geo = c.ix.map(s => { const g = new THREE.BufferGeometry(), I = unpack(s, Uint16Array); if (!I.length) return null; for (const a in A) g.setAttribute(a, A[a]); g.setIndex(at(I, 1)); g.morphAttributes.position = morph; g.morphTargetsRelative = true; g.boundingSphere = new THREE.Sphere(V3(0, .9, 0), 1.7); return g; });
  // the skeleton at rest, and a second pose standing straight with arms down that hand-made poses turn from
  const W = []; c.rest.forEach((r, i) => { const m = new THREE.Matrix4().compose(V3(r[1], r[2], r[3]), Q4().set(r[4], r[5], r[6], r[7]), V3(1, 1, 1)); W.push(i ? W[r[0]].clone().multiply(m) : m); });
  c.inv = W.map(m => m.clone().invert()); const pos = W.map(m => V3().setFromMatrixPosition(m)), quat = W.map(m => Q4().setFromRotationMatrix(m)); c.ref = quat.map(q => q.clone()); c.rootY = pos[0].y;
  const turn = (a, b, to, list) => { const q = Q4().setFromUnitVectors(pos[b].clone().sub(pos[a]).normalize(), to.normalize()); for (const i of list) c.ref[i] = q.clone().multiply(quat[i]); };
  for (const [s, U, F, H] of [[1, UAL, FAL, HNL], [-1, UAR, FAR, HNR]]) { turn(U, F, V3(s * .1, -1, 0), [U]); turn(F, H, V3(s * .02, -1, .04), [F, H]); } turn(THL, CAL, V3(.02, -1, 0), [THL]); turn(THR, CAR, V3(-.02, -1, 0), [THR]); turn(CAL, FTL, V3(0, -1, -.03), [CAL]); turn(CAR, FTR, V3(0, -1, -.03), [CAR]);
  let hi = -9, lo = 9, bk = 9, fr = -9; for (let i = 0; i < n; i++) if (A.skinIndex.array[i * 4] === HEAD) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; hi = Math.max(hi, y); if (y > pos[HEAD].y + .1) { bk = Math.min(bk, z); fr = Math.max(fr, z); } } c.head = [hi, bk, fr]; c.headInv = c.inv[HEAD];
  c.tex = [pixel(120, 104, 92), pixel(128, 128, 40), pixel(20, 16, 14, 0)]; c.tex[0].encoding = c.tex[2].encoding = THREE.sRGBEncoding; for (const q of ['p', 'n', 'u', 'i', 'w', 't', 'm', 'ix']) delete c[q];
}
const castLoad = { n: 0, of: Object.keys(CAST).length, wait: [] };
async function castTex(k, L, small) {                                 // called by each js/cast-*.js as it arrives
  try { await Promise.all(L.map(async (s, i) => { if (!s) return; const b = new Blob([unpack(s, Uint8Array)], { type: 'image/webp' }), O = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let im; try { im = await createImageBitmap(b, O); } catch (e) { im = await new Promise((r, no) => { const q = new Image(); q.onload = () => r(q); q.onerror = no; q.src = URL.createObjectURL(b); }); }   /* older iPhones */
    if (coarse && !small && im.close) { const w = im.width >> 1, h = im.height >> 1; im.close(); im = await createImageBitmap(b, { ...O, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }); } const t = CAST[k].tex[i]; t.dispose(); t.image = im; t.needsUpdate = true; })); } catch (e) { console.warn('people texture', k, e); }
  castLoad.n++; if (castLoad.n >= castLoad.of) castLoad.wait.splice(0).forEach(f => f());
}
{ const first = ['aiman', 'suet']; for (const k of [...first, ...Object.keys(CAST).filter(q => !first.includes(q))]) { const s = document.createElement('script'); s.src = `js/${coarse ? 'small' : 'cast'}-${k}.js`; s.async = true; s.onerror = () => castTex(k, []); document.head.append(s); } }

/* ---------- skin and cloth ---------- */
const WHITE = new THREE.Vector4(1, 1, 1, 0);
const SKINLIGHT = `
#if NUM_DIR_LIGHTS > 0
{float nl=dot(geometry.normal,directionalLights[0].direction);float bd=smoothstep(-.42,.02,nl)*(1.-smoothstep(.02,.5,nl));reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.17,.055,.03)*bd*fSkin;float rm=pow(1.-clamp(dot(geometry.normal,geometry.viewDir),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.22,.14,.11)*rm*mix(.35,.7,fSkin)*max(directionalLights[0].color.r*.5,.15);}
#endif`;
function personMat(o, alpha) {
  const c = CAST[o.k], T = v => v ? (q => new THREE.Vector4(q.r, q.g, q.b, 1))(lin(v)) : WHITE, sk = lin(o.skin || '#fff'), mean = c.mean.map(v => Math.pow(v, 2.2));
  const m = new THREE.MeshStandardMaterial({ map: c.tex[alpha ? 2 : 0], normalMap: alpha ? null : c.tex[1], roughness: .85, metalness: 0, envMapIntensity: .5, skinning: true, morphTargets: true, side: alpha ? THREE.DoubleSide : THREE.FrontSide, alphaTest: alpha ? .38 : 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: { value: T(o.top) }, uL: { value: T(o.leg) }, uS: { value: V3(sk.r, sk.g, sk.b) }, uM: { value: new THREE.Vector2(...mean) }, uCap: { value: o.k === 'cop' ? 1 : 0 } });
    s.vertexShader = 'attribute float tint;varying float vT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tint;');
    s.fragmentShader = 'varying float vT;uniform vec4 uT,uL;uniform vec3 uS;uniform vec2 uM;uniform float uCap;float fSkin=0.;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (alpha ? '' : `{vec3 c=diffuseColor.rgb;float rg=c.r/max(c.g,.002),rb=c.r/max(c.b,.002),lm=dot(c,vec3(.2126,.7152,.0722));
      fSkin=smoothstep(1.2,1.4,rg)*(1.-smoothstep(2.9,3.6,rg))*smoothstep(1.7,2.2,rb)*smoothstep(.025,.06,lm);
      vec4 q=vT>1.5?uL:vT>.5?uT:vec4(0.);if(uCap>.5&&vUv.x>.5&&c.b>c.r*1.2){q=uT;fSkin=0.;lm*=.55;}float me=vT>1.5?uM.y:uM.x;c=mix(c,q.rgb*clamp(lm/me,0.,2.4),q.a*(1.-fSkin));c*=1.-.3*smoothstep(.35,1.,dot(c,vec3(.33)));diffuseColor.rgb=c*mix(vec3(1.),uS,fSkin);}`))
      .replace('#include <roughnessmap_fragment>', alpha ? 'float roughnessFactor=.7;' : 'float gl=texture2D(normalMap,vUv).b;float roughnessFactor=clamp(mix(.9,.62,fSkin)-gl*.55,.3,1.);')
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;', 'vec3 mapN=vec3(texture2D(normalMap,vUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + SKINLIGHT);
  }; m.customProgramCacheKey = () => 'person' + (alpha ? 1 : 0); return m;
}
const helmets = {}, HELM = (() => { const g = new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, 1.95).toNonIndexed(), P = g.attributes.position, p = [], n = []; for (let i = 0; i < P.count; i += 3) { const z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3; if (z > .25 && y < .24) continue; for (let j = i; j < i + 3; j++) { p.push(P.getX(j), P.getY(j), P.getZ(j)); n.push(P.getX(j), P.getY(j), P.getZ(j)); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return q; })();
const helmetMat = c => helmets[c] || (helmets[c] = new THREE.MeshStandardMaterial({ color: lin(c), roughness: .22, metalness: .05, envMapIntensity: .8, side: THREE.DoubleSide }));

/* ---------- who is who ---------- */
const LEADS = { aiman: { k: 'aiman', tall: .97 }, suet: { k: 'suet', tall: .95 } }, COP = { k: 'cop', top: '#18223c', leg: '#121a2e', skin: '#ddd0c4', tall: .97 };
const DUN = ['#f0e4da', '#dccec2', '#c6b5a7', '#ab9b8e'];
const mk = (k, tops, legs, skins, n) => Array.from({ length: n }, (_, i) => ({ k, top: tops[i % tops.length], leg: legs[i % legs.length], skin: skins[i % skins.length], tall: (CAST[k].f ? .94 : .955) * rand(.97, 1.03) }));
const LOOKS = [
  ...mk('track', [0, '#23483f', '#2c3c5c', '#d8d2c4'], [0, '#23262c', '#3b3a38'], [0, DUN[0], DUN[1]], 4), ...mk('hoodie', [0, '#6c2f33', '#4b5a45', '#d2a64c'], [0, 0, '#2d2b2a'], [0, DUN[0], 0], 4),
  ...mk('kopiah', [0, '#7f9c8f', '#8a93a8', '#a58e6a'], [0, '#6f8a7e', '#77809a', '#8d7a5b'], [0, DUN[0]], 4), ...mk('shorts', [0, '#4f7f86', '#b95f4b', '#c9b26a'], [0, '#3e4654', '#5b5f4a'], [DUN[1], DUN[2], DUN[0]], 4),
  ...mk('uncle', [0, '#e4ddcc', '#5f7f95', '#7e5a44'], [0, '#3a3d44', '#4a4238'], [DUN[1], DUN[2], DUN[3]], 4), ...mk('tudung', [0, '#8d4a5d', '#3d6a78', '#6b5a94', '#b5784f'], [0, '#7d4052', '#345c69', '#5d4e83', '#a06a45'], [DUN[0], 0, DUN[1]], 5),
  ...mk('blazer', [0, '#3f6d68', '#d8cfbe'], [0, '#2a2c33'], [0, DUN[0]], 3), ...mk('sporty', [0, '#8c3f45', '#c2b8a6'], [0, '#38404e'], [0, DUN[0], DUN[1]], 3), ...mk('suet', ['#3f7f79', '#c9784f', '#d8cfc0'], ['#33415a', '#4a4338'], [DUN[0], DUN[1]], 3), ...mk('hawker', [0], [0], [0], 1)
];
const RIDERS = ['track', 'hoodie', 'shorts', 'uncle', 'aiman', 'sporty'].map((k, i) => ({ ...mk(k, [k === 'aiman' ? 0 : ['#2f3f5c', 0, '#c9b26a', '#5f7f95', 0, 0][i]], [0], [DUN[i % 3]], 1)[0], helmet: ['#d8322f', '#23272c', '#f0ece2', '#2b5fa8', '#e2a52e', '#c04f86'][i] }));
const randomLook = h => pick(h ? RIDERS : LOOKS);

const kits = new Map(), FACE = [0, 0, 0];
function makePerson(o) {
  const c = CAST[o.k]; let K = kits.get(o); if (!K) kits.set(o, K = [personMat(o, 0), personMat(o, 1)]);
  const g = new THREE.Group(), r = new THREE.Group(); g.add(r); r.scale.setScalar(o.tall || 1);
  const B = c.rest.map(q => { const b = new THREE.Bone(); b.position.set(q[1], q[2], q[3]); b.quaternion.set(q[4], q[5], q[6], q[7]); return b; }); c.rest.forEach((q, i) => (i ? B[q[0]] : r).add(B[i]));
  const sk = new THREE.Skeleton(B, c.inv), parts = [], fine = [], face = FACE.slice(); c.geo.forEach((geo, i) => { if (!geo) return; const m = new THREE.SkinnedMesh(geo, K[i]); m.bind(sk, new THREE.Matrix4()); m.morphTargetInfluences = face; m.receiveShadow = true; m.castShadow = !i; r.add(m); (i && o.k !== 'cop' ? fine : parts).push(m); });
  if (o.helmet) { const [hi, bk, fr] = c.head, h = new THREE.Mesh(HELM, helmetMat(o.helmet)), rz = (fr - bk) / 2 + .012; h.matrixAutoUpdate = false; h.matrix.copy(c.headInv).multiply(mat(0, hi - .118, (fr + bk) / 2 - .012, .108, .142, rz)); h.castShadow = true; B[HEAD].add(h); parts.push(h); }
  const J = () => new THREE.Object3D();                      // joints that hand-made poses write to
  return { g, r, B, sk, c, look: o, face, parts, fine, up: J(), hd: J(), aL: J(), aR: J(), eL: J(), eR: J(), lL: J(), lR: J(), kL: J(), kR: J(), ph: Math.random(), it: rand(0, 9), wU: 0, wL: 0, near: true, bk: rand(1, 5), g_: c.f ? 'f' : 'm' };
}

/* ---------- movement ---------- */
const STRIDE = { mwalk: 1.41, mrun: 2.27, fwalk: 1.4, frun: 1.94 }, LQ = new Float32Array(NB * 4), WQ = Array.from({ length: NB }, Q4), TQ = Array.from({ length: NB }, () => null), _a = Q4(), _b = Q4(), _i = Q4(), H1 = Q4(), aLq = Q4(), aRq = Q4(), eLq = Q4(), eRq = Q4(), kLq = Q4(), kRq = Q4(), hdq = Q4(), ID = Q4();
let rootY = 0;
function mixClip(name, t, w) {                                // adds one clip, sampled at t in 0..1, into LQ
  if (w < .002) return; const C = CLIPS[name], f = (t - Math.floor(t)) * C.n, a = Math.floor(f) % C.n, b = (a + 1) % C.n, k = f - Math.floor(f), q = C.q, A = a * NB * 4, Z = b * NB * 4;
  for (let i = 0; i < NB * 4; i += 4) { let d = q[A + i] * q[Z + i] + q[A + i + 1] * q[Z + i + 1] + q[A + i + 2] * q[Z + i + 2] + q[A + i + 3] * q[Z + i + 3], s = d < 0 ? -k : k, x = q[A + i] * (1 - k) + q[Z + i] * s, y = q[A + i + 1] * (1 - k) + q[Z + i + 1] * s, z = q[A + i + 2] * (1 - k) + q[Z + i + 2] * s, v = q[A + i + 3] * (1 - k) + q[Z + i + 3] * s; d = LQ[i] * x + LQ[i + 1] * y + LQ[i + 2] * z + LQ[i + 3] * v; s = d < 0 ? -w : w; LQ[i] += x * s; LQ[i + 1] += y * s; LQ[i + 2] += z * s; LQ[i + 3] += v * s; }
  rootY += lerp(C.p[a * 3 + 1], C.p[b * 3 + 1], k) / CLIPS[name[0] + 'idle'].p[1] * w;
}
function pose(p, m, sp, dt) {
  const G = p.g_, c = p.c, down = p.state === 'down';
  /* face */
  const F = p.face, scared = p.state === 'flee' || p.state === 'ouch' || down, calm = Math.min(1, dt * 6); if ((p.bk -= dt) < 0) p.bk = rand(2, 6); F[0] = p.bk < .16 ? Math.sin(p.bk / .16 * Math.PI) : down ? .9 : 0; F[1] = lerp(F[1], p.cheer ? 1 : p.smile || 0, calm); F[2] = lerp(F[2], p.cheer ? .3 : scared ? .55 : m === 'ride' || sp > 5 ? .1 : 0, calm);
  /* motion capture */
  const go = smooth(.05, .9, sp), run = smooth(2.5, 4.4, sp), st = lerp(STRIDE[G + 'walk'], Math.max(STRIDE[G + 'run'], sp / 1.75), run) * (p.look.tall || 1); p.ph = (p.ph + sp * dt / st) % 1; p.it += dt; LQ.fill(0); rootY = 0;
  mixClip(G + 'idle', p.it / CLIPS[G + 'idle'].d, 1 - go); mixClip(G + 'walk', p.ph, go * (1 - run)); mixClip(G + 'run', p.ph, go * run);
  /* hand-made poses */
  const full = m === 'ride' || m === 'air' || m === 'swim' || m === 'pet' || m === 'sit', U = full || m === 'pray' || p.swing > 0 || p.eat > 0 || p.cheer || down || p.state === 'ouch' ? 1 : 0, L = full ? 1 : 0, e = dt ? Math.min(1, dt * 14) : 1; p.wU = lerp(p.wU, U, e); p.wL = lerp(p.wL, L, e); if (p.wU < .01) p.wU = 0; if (p.wL < .01) p.wL = 0; p.kn = lerp(p.kn || 0, m === 'pet' ? 1 : 0, e * .7); p.r.position.y = p.kn > .01 ? -.445 * p.kn * (p.look.tall || 1) : 0; p.r.rotation.x = 0;
  if (U) {
    const s = Math.sin(p.it * 5), b = Math.sin(p.it * 1.5) * .012; p.up.rotation.set(0, 0, 0); p.hd.rotation.set(0, 0, 0); p.aL.rotation.set(0, 0, .1); p.aR.rotation.set(0, 0, -.1); p.eL.rotation.set(-.2, 0, 0); p.eR.rotation.set(-.2, 0, 0); p.lL.rotation.set(0, 0, 0); p.lR.rotation.set(0, 0, 0); p.kL.rotation.x = p.kR.rotation.x = .05;
    if (down) { p.aL.rotation.set(-.3, 0, 1.3); p.aR.rotation.set(-.2, 0, -1.1); }
    if (m === 'ride') { p.up.rotation.set(.3, 0, 0); p.hd.rotation.set(-.26, 0, 0); p.lL.rotation.set(-1.18, 0, .2); p.lR.rotation.set(-1.18, 0, -.2); p.kL.rotation.x = p.kR.rotation.x = 1.25; p.aL.rotation.set(-1.2, 0, .2); p.aR.rotation.set(-1.2, 0, -.2); p.eL.rotation.x = p.eR.rotation.x = -.28; }
    if (m === 'pet') { const s = Math.sin(p.it * 3.4), k = p.cat; p.up.rotation.set(k ? .92 : .3, 0, 0); p.hd.rotation.set(k ? -.25 : .1, -.15, 0); p.lL.rotation.set(-1.5, 0, .12); p.kL.rotation.x = 1.5; p.lR.rotation.set(-.05, 0, -.05); p.kR.rotation.x = 1.55; p.aL.rotation.set(k ? -1 : -.75, 0, .12); p.eL.rotation.x = -.5; p.aR.rotation.set((k ? -1.32 : -1.36) + s * .1, 0, -.02); p.eR.rotation.x = -.22 - s * .14; }
    if (m === 'sit') { p.r.position.y = .56 - c.rootY * (p.look.tall || 1); p.up.rotation.set(.1 + b, 0, 0); p.hd.rotation.set(Math.sin(p.it * .37) * .06, Math.sin(p.it * .5) * .45, 0); p.lL.rotation.set(-1.5, 0, .13); p.lR.rotation.set(-1.5, 0, -.13); p.kL.rotation.x = p.kR.rotation.x = 1.5; if (p.legup) { p.lL.rotation.set(-2.3, 0, .42); p.kL.rotation.x = 2.25; } p.aL.rotation.set(-.62, 0, .1); p.eL.rotation.x = -.75; const q = smooth(.75, .95, Math.sin(p.it * .8 + p.bk)); p.aR.rotation.set(-.6 - q * .35, 0, -.08); p.eR.rotation.x = -.8 - q * 1.35; }
    if (p.eat > 0) { p.eat -= dt * .5; const q = Math.sin(clamp(p.eat, 0, 1) * Math.PI); p.aR.rotation.set(-.85 * q, 0, .1 * q); p.eR.rotation.x = -.2 - 1.95 * q + Math.sin(p.it * 9) * .1 * q; p.hd.rotation.x = .12 * q; }
    if (p.wave > 0) { const q = Math.sin(p.it * 9) * .35; p.aR.rotation.set(-1.5 + q, 0, -.25); p.eR.rotation.x = -.7 + q; } else if (p.phone && p.state === 'stand') { p.aR.rotation.set(-.75, 0, -.35); p.eR.rotation.x = -2.15; p.hd.rotation.z = .1; }
    if (m === 'pray') { const q = Math.max(0, Math.sin(p.it * 1.9)) ** 2; p.up.rotation.set(.06 + q * .34, 0, 0); p.hd.rotation.set(.16, 0, 0); p.aL.rotation.set(-.72, 0, -.3); p.aR.rotation.set(-.72, 0, .3); p.eL.rotation.x = p.eR.rotation.x = -1.35; }
    if (m === 'air') { p.aL.rotation.set(-.5, 0, .7); p.aR.rotation.set(-.5, 0, -.7); p.eL.rotation.x = p.eR.rotation.x = -.7; p.lL.rotation.x = -.8; p.kL.rotation.x = 1.1; p.lR.rotation.x = .25; p.kR.rotation.x = .5; }
    if (m === 'swim') { p.r.rotation.x = 1.25; p.hd.rotation.x = -.7; p.aL.rotation.set(-2.5 + s * .9, 0, .3); p.aR.rotation.set(-2.5 - s * .9, 0, -.3); p.lL.rotation.x = s * .4; p.lR.rotation.x = -s * .4; p.kL.rotation.x = p.kR.rotation.x = .3; }
    if (p.swing > 0) { p.swing -= dt * (p.slap ? 2 : 2.9); const k = Math.sin(clamp(1 - p.swing, 0, 1) * Math.PI); if (p.slap) { const u = 1 - p.swing, w = smooth(0, .28, u), a = smooth(.3, .62, u), o = 1 - smooth(.72, 1, u), low = p.slap === 2; p.up.rotation.set(low ? .55 * w * o : .06 * w, (-.42 * w + .9 * a) * o, 0); p.hd.rotation.y = -p.up.rotation.y * .8; p.aR.rotation.set(0, (-.55 * w + 2.3 * a) * o, (low ? -.95 : -1.72) * w * o - .1); p.eR.rotation.set(-.55 * w * (1 - a) - .12, 1.45 * w * o, 0); p.aL.rotation.set(-.25 * w * o, 0, .3); p.eL.rotation.x = -.6; } else { p.aL.rotation.set(-1, 0, .2); p.eL.rotation.x = -1.8; p.aR.rotation.set(-.7 - .85 * k, 0, -.12); p.eR.rotation.x = -1.7 * (1 - k); p.up.rotation.y = .38 * k; p.aR.rotation.y = -.3 * k; p.hd.rotation.y = -.36 * k; } }
    if (p.state === 'ouch') { const q = smooth(1.3, 1.2, p.t), h = smooth(1.2, .95, p.t); p.hd.rotation.set(.12 * q, -.85 * q * (1 - .6 * h), -.16 * q); p.up.rotation.set(.1 * h, -.32 * q * (1 - .5 * h), 0); p.aL.rotation.set(-.58 * h, 0, .1 + .3 * h); p.eL.rotation.set(-.2 - 2.28 * h, 0, -.12 * h); }
    if (p.cheer) { p.aL.rotation.set(-2.8, 0, .25 + b * 6); p.aR.rotation.set(-2.8, 0, -.25 - b * 6); p.eL.rotation.x = p.eR.rotation.x = -.35; p.hd.rotation.x = -.2; }
  }
  const pU = p.wU, pL = p.wL, up = p.up.quaternion, any = pU || pL;
  if (any) {
    const R = c.ref, mul = (o, a, b) => o.multiplyQuaternions(a, b); H1.copy(ID).slerp(up, .5); mul(hdq, up, p.hd.quaternion); mul(aLq, up, p.aL.quaternion); mul(aRq, up, p.aR.quaternion); mul(eLq, aLq, p.eL.quaternion); mul(eRq, aRq, p.eR.quaternion); mul(kLq, p.lL.quaternion, p.kL.quaternion); mul(kRq, p.lR.quaternion, p.kR.quaternion);
    TQ[ROOT] = TQ[PELV] = TQ[SPI] = ID; TQ[SP1] = H1; TQ[SP2] = TQ[NECK] = TQ[CLL] = TQ[CLR] = up; TQ[HEAD] = hdq; TQ[UAL] = aLq; TQ[UAR] = aRq; TQ[FAL] = TQ[HNL] = eLq; TQ[FAR] = TQ[HNR] = eRq; TQ[THL] = p.lL.quaternion; TQ[THR] = p.lR.quaternion; TQ[CAL] = TQ[FTL] = kLq; TQ[CAR] = TQ[FTR] = kRq;
  }
  for (let i = 0; i < NB; i++) {
    const b = p.B[i], q = b.quaternion.set(LQ[i * 4], LQ[i * 4 + 1], LQ[i * 4 + 2], LQ[i * 4 + 3]).normalize(); if (!any) continue; const pr = i ? WQ[c.rest[i][0]] : ID, w = i < SP1 || i >= THL ? pL : pU;
    if (w) { _a.multiplyQuaternions(TQ[i], c.ref[i]); _b.copy(_i.copy(pr).conjugate()).multiply(_a); q.slerp(_b, w); } WQ[i].multiplyQuaternions(pr, q);
  }
  p.B[ROOT].position.y = c.rootY * lerp(rootY, 1, pL);
}
const near45 = (p, d) => { const n = d < (coarse ? 25 : 45); if (n !== p.near) { p.near = n; for (const q of p.parts) q.castShadow = n; for (const q of p.fine) q.visible = n; } if (coarse) { const f = d > 13 ? 2 : d > 5 ? 1 : 0; if (f !== p.thin) { p.thin = f; const q = p.r.children.find(o => o.isSkinnedMesh), c = p.c; if (q) q.geometry = f === 2 ? c.thin2 || (c.thin2 = thin(c.geo[0], .06, 1)) : f ? c.thin1 || (c.thin1 = thin(c.geo[0], .02, 1)) : c.geo[0]; } } };