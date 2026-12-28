'use strict';
/* City detail: shophouses, foliage, surface shading and the measured landmarks.
   Real sizes used (metres): Komtar 249 tall, Penang Bridge main span 225, pylons 101.5 above water, clearance 33,
   Kek Lok Si pagoda 30, Kuan Yin statue 30.2 under a 60.9 pavilion on 16 columns, fort lighthouse 21, clock tower 18.3 (60 ft). */

/* ---------- shophouses ---------- */
// wall, name, signboard, shutters: limewash tones
const SHOP = [['#d9bd85', 'KEDAI KOPI SENG', '#6e2a22', '#5a7466'], ['#a9c2b6', '興隆 HIN LOONG', '#21404f', '#3f5f5c'], ['#d5a791', 'NASI KANDAR SALAM', '#1f5a48', '#6b4a3a'], ['#e6dcc6', 'BATIK NYONYA', '#7d3441', '#4f6f7c'],
  ['#9fb3c4', 'AH HUAT HARDWARE', '#8a3a30', '#e2dccb'], ['#c48a72', '茶室 TEA HOUSE', '#d8b765', '#5b3b30'], ['#bcc5a0', 'KACANG PUTIH', '#5c3d22', '#66785a'], ['#dcc3c4', 'AIS KACANG LIM', '#2b5560', '#7f5560']];
const LAMPLIT = '#ffcf8a';
function shopAtlas(glow) {
  const K = coarse ? 1 : 2;
  return canvas(2048 * K, 512 * K, g => {
    g.scale(K, K); g.fillStyle = glow ? '#000' : '#fff'; g.fillRect(0, 0, 2048, 512); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    SHOP.forEach(([c, name, sc, sh], i) => {
      const x = i * 256; g.save(); g.beginPath(); g.rect(x, 0, 256, 512); g.clip();
      if (!glow) {
        g.fillStyle = c; g.fillRect(x, 0, 256, 512);
        for (let k = 0; k < 70; k++) { g.fillStyle = r() < .5 ? 'rgba(255,250,235,.07)' : 'rgba(70,55,40,.06)'; g.beginPath(); g.ellipse(x + r() * 256, r() * 256, 8 + r() * 34, 5 + r() * 20, 0, 0, 7); g.fill(); }
        for (let k = 0; k < 16; k++) { const w = 3 + r() * 9, X = x + r() * 250, h = 20 + r() * 80, q = g.createLinearGradient(0, 22, 0, 22 + h); q.addColorStop(0, 'rgba(50,45,38,.26)'); q.addColorStop(1, 'rgba(50,45,38,0)'); g.fillStyle = q; g.fillRect(X, 22, w, h); }
        g.fillStyle = shade(c, 1.14); g.fillRect(x, 0, 256, 14); g.fillRect(x, 226, 256, 12); g.fillStyle = shade(c, .7); g.fillRect(x, 14, 256, 4); g.fillRect(x, 238, 256, 5);
        for (let k = 0; k < 8; k++) { g.fillStyle = shade(c, .9); g.fillRect(x + 6 + k * 32, 243, 20, 9); }
      }
      for (let k = 0; k < 3; k++) {
        const wx = x + 25 + k * 73, lit = (i * 3 + k * 5) % 4 < 2;
        if (glow) { if (lit) { g.fillStyle = LAMPLIT; g.globalAlpha = .85; for (let y = 90; y < 200; y += 8) g.fillRect(wx + 7, y, 46, 4); g.beginPath(); g.arc(wx + 30, 76, 21, Math.PI, 0); g.fill(); g.globalAlpha = 1; } continue; }
        g.fillStyle = 'rgba(40,30,22,.3)'; g.beginPath(); g.arc(wx + 33, 81, 34, Math.PI, 0); g.rect(wx - 1, 81, 68, 133); g.fill();
        g.fillStyle = shade(c, 1.22); g.beginPath(); g.arc(wx + 30, 78, 34, Math.PI, 0); g.rect(wx - 4, 78, 68, 130); g.fill(); g.fillRect(wx - 9, 206, 78, 8);
        g.fillStyle = '#2b3438'; g.beginPath(); g.arc(wx + 30, 76, 26, Math.PI, 0); g.fill(); g.strokeStyle = shade(c, 1.22); g.lineWidth = 2.5; for (const a of [.8, 1.57, 2.35]) { g.beginPath(); g.moveTo(wx + 30, 76); g.lineTo(wx + 30 - Math.cos(a) * 26, 76 - Math.sin(a) * 26); g.stroke(); }
        for (const o of [4, 31]) { g.fillStyle = shade(sh, .8); g.fillRect(wx + o, 80, 25, 124); g.fillStyle = sh; g.fillRect(wx + o + 2, 82, 21, 120); for (let y = 88; y < 196; y += 5) { if (Math.abs(y - 143) < 5) continue; g.fillStyle = shade(sh, .58); g.fillRect(wx + o + 5, y, 15, 2.4); g.fillStyle = shade(sh, 1.25); g.fillRect(wx + o + 5, y + 2.4, 15, 1); } }
      }
      if (!glow) { g.fillStyle = shade(c, .82); g.fillRect(x, 256, 256, 256); g.fillStyle = '#1e1a17'; g.fillRect(x + 20, 326, 216, 186); }
      g.fillStyle = glow ? shade(sc, .8) : sc; g.fillRect(x + 12, 268, 232, 46); if (!glow) { g.strokeStyle = '#c9a866'; g.lineWidth = 2; g.strokeRect(x + 15, 271, 226, 40); }
      g.fillStyle = sc === '#d8b765' ? '#4c1a14' : '#f4e6c4'; g.font = '700 25px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + 128, 293, 212);
      if (i % 3 !== 1) {
        const q = g.createLinearGradient(0, 330, 0, 512); q.addColorStop(0, glow ? '#ffd79a' : '#8d6b48'); q.addColorStop(1, glow ? '#8a5526' : '#33241a'); g.fillStyle = q; g.fillRect(x + 28, 334, 200, 178);
        for (let k = 0; k < 3; k++) { g.fillStyle = glow ? '#c98a48' : '#5d4632'; g.fillRect(x + 36, 366 + k * 26, 78, 3); if (!glow) for (let n = 0; n < 9; n++) { g.fillStyle = ['#a5503f', '#c79a4a', '#4f7a68', '#ddd3bb', '#50708a'][Math.floor(r() * 5)]; g.fillRect(x + 38 + n * 8.4, 351 + k * 26 + r() * 4, 6, 14); } }
        g.fillStyle = glow ? '#4a2a10' : '#241a14'; g.fillRect(x + 128, 436, 88, 6); g.fillRect(x + 138, 442, 4, 70); g.fillRect(x + 202, 442, 4, 70); g.beginPath(); g.ellipse(x + 62, 462, 24, 5, 0, 0, 7); g.fill(); g.fillRect(x + 60, 462, 4, 50); g.fillStyle = shade(sh, .8); if (!glow) { g.fillRect(x + 22, 330, 13, 182); g.fillRect(x + 221, 330, 13, 182); }
      } else if (!glow) { g.fillStyle = '#87908f'; g.fillRect(x + 26, 332, 204, 180); for (let y = 336; y < 512; y += 7) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x + 26, y, 204, 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 26, y + 2, 204, 1.5); } }
      g.restore();
    });
  });
}
function towerTex(kind, glow) {
  const K = coarse ? 1 : 2;
  return canvas(512 * K, 512 * K, g => {
    g.scale(K, K); const gl = kind === 'glass'; g.fillStyle = glow ? '#000' : gl ? '#5b6b72' : '#ebe7dd'; g.fillRect(0, 0, 512, 512); let s = gl ? 3 : 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const x = i * 64, y = j * 64, lit = r() < .34;
      if (glow) { if (lit) { g.fillStyle = r() < .75 ? '#ffd296' : '#dbe8f5'; g.globalAlpha = .4 + r() * .5; g.fillRect(x + 9, y + 14, 46, gl ? 40 : 32); g.globalAlpha = 1; } continue; }
      if (gl) { const q = g.createLinearGradient(0, y, 0, y + 64), c = ['#7f9ba6', '#728f9b', '#8ba6ae', '#69868f'][Math.floor(r() * 4)]; q.addColorStop(0, c); q.addColorStop(1, shade(c, .72)); g.fillStyle = q; g.fillRect(x + 2, y + 2, 60, 48); g.fillStyle = '#55646a'; g.fillRect(x + 2, y + 52, 60, 10); g.fillStyle = 'rgba(20,28,32,.45)'; g.fillRect(x + 31, y + 2, 2, 48); }
      else {
        g.fillStyle = 'rgba(60,55,48,.35)'; g.fillRect(x + 8, y + 11, 48, 4); const q = g.createLinearGradient(x, y + 14, x + 46, y + 48); q.addColorStop(0, '#6f838c'); q.addColorStop(.5, '#3e4d55'); q.addColorStop(1, '#2c383f'); g.fillStyle = q; g.fillRect(x + 9, y + 14, 46, 33); g.fillStyle = '#d5d1c6'; g.fillRect(x + 31, y + 14, 2, 33); if (r() < .45) { g.fillStyle = ['#d9d0bc', '#b9c3c0', '#cdb99b'][Math.floor(r() * 3)]; g.globalAlpha = .75; g.fillRect(x + 10, y + 15, 8 + r() * 14, 31); g.globalAlpha = 1; }
        g.fillStyle = '#f6f3ea'; g.fillRect(x + 6, y + 47, 52, 4); g.fillStyle = 'rgba(60,55,48,.2)'; g.fillRect(x + 6, y + 51, 52, 2);
        if (kind === 'flat') { g.fillStyle = '#d6cdb9'; g.fillRect(x, y + 48, 64, 14); g.fillStyle = 'rgba(50,45,38,.3)'; for (let k = 0; k < 10; k++) g.fillRect(x + 3 + k * 6.2, y + 50, 1.6, 11); if (r() < .4) { g.fillStyle = ['#a5665a', '#5f8296', '#c9a865', '#ece7da'][Math.floor(r() * 4)]; g.fillRect(x + 12 + r() * 22, y + 35, 11, 14); } if (r() < .4) { g.fillStyle = '#dfe1de'; g.fillRect(x + 44, y + 52, 12, 8); } }
        const w = g.createLinearGradient(0, y + 50, 0, y + 64); w.addColorStop(0, 'rgba(80,72,60,.16)'); w.addColorStop(1, 'rgba(80,72,60,0)'); g.fillStyle = w; g.fillRect(x + 10 + r() * 30, y + 50, 7, 14);
      }
    }
  });
}
/* ---------- plants ---------- */
function card(k, cx, cy, cz, ux, uy, uz, vx, vy, vz, n, c) {     // a textured leaf card with a chosen normal
  const q = B(k), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const i of [0, 1, 2, 0, 2, 3]) { const [a, b] = P[i]; q.p.push(cx + ux * a + vx * b, cy + uy * a + vy * b, cz + uz * a + vz * b); q.n.push(...n); q.u.push(a / 2 + .5, b / 2 + .5); q.c.push(c.r, c.g, c.b); }
}
function tree(x, z, y = 0, s = rr(2.4, 3.6), block = true) {
  const far = x < -250 || OFF, N = far ? 9 : 26, tall = s * (far ? 1.2 : 1.35), base = lin(pick2(['#6d8a4c', '#61804a', '#7b9656', '#587548'])), c = new THREE.Color();
  cyl('plain', x, y - .5, z, .075 * s, tall + .7, '#6d5a49', 'taper');
  if (!far) for (let i = 0; i < 4; i++) { const a = i * 1.57 + rr(0, 1), q = s * .75; beam(B('plain'), [x, y + tall * .72, z], [x + Math.sin(a) * q, y + tall + s * .35, z + Math.cos(a) * q], .05 * s, .05 * s, '#6d5a49'); }
  for (let i = 0; i < N; i++) {                   // cards spread over an umbrella-shaped crown
    const t = (i + .5) / N, py = 1 - 1.45 * t, r = Math.sqrt(Math.max(.04, 1 - py * py)), a = i * 2.4 + x, dx = Math.cos(a) * r, dz = Math.sin(a) * r, g = s * (far ? .72 : .5) * rr(.85, 1.2), q = rr(0, 6.28), e = rr(-.5, .5);
    c.copy(base).multiplyScalar(lerp(.55, 1.2, clamp(py * .5 + .5, 0, 1)) * rr(.88, 1.12)); const l = hyp(dx, py + .5, dz);
    card('foliage', x + dx * s * .86, y + tall + s * .42 + py * s * .5, z + dz * s * .86, Math.cos(q) * g, e * g * .5, Math.sin(q) * g, -Math.sin(q) * g * e, g * .85, Math.cos(q) * g * e, [dx / l, (py + .5) / l, dz / l], c);
  }
  if (block) solid(x, z, .2 * s, .2 * s, y + 6, y - 1);
}
function palm(x, z, y = 0, h = rr(7, 10.5)) {
  const a = rr(0, 6.28), k = rr(.4, 1.2), P = t => [x + Math.cos(a) * k * t * t, y + h * t, z + Math.sin(a) * k * t * t], top = P(1);
  for (let i = 0; i < 4; i++) beam(B('plain'), P(i / 4), P((i + 1.04) / 4), .34 - i * .035, .34 - i * .035, i % 2 ? '#8b7c67' : '#94846d');
  for (let i = 0; i < 15; i++) {
    const b = i * 2.4 + a, up = lerp(.95, -.35, i / 14), L = rr(2.9, 3.6), dx = Math.cos(b), dz = Math.sin(b), c = lin(pick2(['#7d9a52', '#6c8b49', '#88a45c'])).multiplyScalar(lerp(1.15, .75, i / 14)), F = t => { const r = L * t * (1 - .12 * t); return [top[0] + dx * r, top[1] + up * L * t * .75 - L * .52 * t * t, top[2] + dz * r]; }, q = B('frond'), W = .62;
    for (let j = 0; j < 4; j++) { const p0 = F(j / 4), p1 = F((j + 1) / 4), V = [[p0, -1, j / 4], [p0, 1, j / 4], [p1, 1, (j + 1) / 4], [p1, -1, (j + 1) / 4]]; for (const m of [0, 1, 2, 0, 2, 3]) { const [p, e, t] = V[m]; q.p.push(p[0] - dz * e * W, p[1] - .16, p[2] + dx * e * W); q.n.push(dx * .3, .95, dz * .3); q.u.push(e / 2 + .5, t); q.c.push(c.r, c.g, c.b); } }
  }
  for (let i = 0; i < 5; i++) ball('plain', top[0] + Math.cos(i * 1.3) * .28, top[1] - .28, top[2] + Math.sin(i * 1.3) * .28, .15, i % 2 ? '#8a9a52' : '#a58a4c');
  solid(x, z, .45, .45, y + h, y);
}
const leafTex = () => canvas(256, 256, g => { let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 330; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * .92, v = 150 + r() * 105 | 0; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.fillStyle = `rgb(${v},${v},${v * .86 | 0})`; g.beginPath(); g.ellipse(0, 0, 13, 5.5, 0, 0, 7); g.fill(); g.restore(); } });
const frondTex = () => canvas(128, 512, g => { g.strokeStyle = '#d8d6b0'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 6); g.stroke(); for (let y = 500; y > 8; y -= 9) for (const s of [-1, 1]) { const l = 60 * Math.sin(clamp((512 - y) / 512 * .9 + .12, 0, 1) * Math.PI) ** .6, v = 170 + (y * 7 % 80); g.fillStyle = `rgb(${v},${v},${v * .85 | 0})`; g.beginPath(); g.moveTo(64, y); g.lineTo(64 + s * l, y - 22); g.lineTo(64, y - 7); g.fill(); } });

/* ---------- surfaces: plaster grain, damp wall bases, paving and asphalt drawn in the shader ---------- */
const NOISE = `float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const WALLS = `float w1=ns(vec2((vW.x+vW.z)*1.7,vW.y*.22)),w2=ns(vec2(vW.x+vW.z,vW.y)*.45);diffuseColor.rgb*=.86+.1*w1+.14*w2;diffuseColor.rgb*=mix(vec3(.6,.58,.55),vec3(1.),smoothstep(-.1,2.2,vW.y+w1*.6));`;
const FLOOR = `vec3 k0=diffuseColor.rgb;float n1=ns(vW.xz*.23),n2=ns(vW.xz*2.1),n3=ns(vW.xz*17.);vec2 fw=fwidth(vW.xz);float nearF=1.-smoothstep(.02,.16,max(fw.x,fw.y));
 if(k0.r<.12&&k0.g<.12){diffuseColor.rgb*=.8+.34*n1+.16*n2;diffuseColor.rgb*=1.+(n3-.5)*.5*nearF;}
 else if(k0.g>k0.r*1.12){diffuseColor.rgb*=.62+.42*n1+.3*n2;diffuseColor.rgb*=1.+(n3-.5)*.7*nearF;}
 else if(k0.r<.68){vec2 q=abs(fract(vW.xz/.9)-.5);float cell=hs(floor(vW.xz/.9));float ln=smoothstep(.465,.49,max(q.x,q.y));diffuseColor.rgb*=.84+.2*n1+.1*n2+(cell-.5)*.12*nearF;diffuseColor.rgb*=1.-ln*.3*nearF;}`;
const TERRA = `float n1=ns(vW.xz*.05),n2=ns(vW.xz*.6),n3=ns(vW.xz*9.);float nr=1.-smoothstep(.02,.2,max(fwidth(vW.x),fwidth(vW.z)));diffuseColor.rgb*=.66+.38*n1+.28*n2;diffuseColor.rgb*=1.+(n3-.5)*.5*nr;`;   // open ground
function weather(m, code) {
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vW;\n' + NOISE + '\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + code).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (code === FLOOR || code === TERRA ? RELIEF.replace('vec2(vW.x+vW.z,vW.y)', 'vW.xz') : RELIEF)); };
  m.customProgramCacheKey = () => code.length + ''; return m;
}
function leafMat(map) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map, alphaTest: .45, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/gl_FrontFacing/g, 'true'); }; m.customProgramCacheKey = () => 'leafcard'; return m;
}

/* ---------- soft sky reflections for paint, glass and skin ---------- */
let envScene, envGen, envRT, envHour = -9;
function skyLight(r, scene, hour) {
  if (Math.abs(hour - envHour) < .6) return; envHour = hour; const u = sky.material.uniforms;
  if (!envScene) { envGen = new THREE.PMREMGenerator(r); envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { top: u.top, hor: u.hor, sunD: u.sunD, sunC: u.sunC, night: u.night }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunD,sunC;uniform float night;void main(){vec3 v=normalize(d);vec3 c=mix(hor,top,smoothstep(0.,.7,v.y));c=c*c;c+=sunC*pow(max(dot(v,sunD),0.),24.)*1.6*(1.-night);float city=step(.0,-v.y+.16)*step(.5,fract(atan(v.x,v.z)*3.));c=mix(c,c*.45,city*.6);c=mix(c,vec3(.13,.12,.11)*(1.-night*.7),smoothstep(.02,-.12,v.y));gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}` }))); }
  const n = envGen.fromScene(envScene, 0, .1, 100); scene.environment = n.texture; if (envRT) envRT.dispose(); envRT = n;
}

/* ---------- landmarks at their real heights ---------- */
const ring = (n, f) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; f(Math.sin(a), Math.cos(a), a, i); } };
BUILD.T = (x, z) => {                                                     // Komtar: twelve-sided, three tiers, 249 m
  const c = '#ece6d8'; sides('tower', x, 0, z, 60, 17.5, 60, '#ddd6c8', 28, 28); flat('plain', x, z, 60, 60, 17.5, '#b3ada0'); solid(x, z, 60, 60, 17.5);
  for (const [y, h] of [[0, 1], [5.2, .8], [11, .7], [17, 1.2]]) box('plain', x, y, z, 61.4, h, 61.4, '#d3cbbb'); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { box('plain', x + i * 7.2, 0, z + s * 30.4, .9, 17.5, .9, c); box('plain', x + s * 30.4, 0, z + i * 7.2, .9, 17.5, .9, c); }
  const shaft = (y, h, r) => { add(B('tower'), new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), mat(x, y + h / 2, z, r, h, r), c, Math.round(r * 6.28 / 28), h / 28); ring(12, (s, k, a) => box('plain', x + s * r, y, z + k * r, 1.5, h, 1.5, '#e4dccb', a)); ring(48, (s, k, a, i) => { if (i % 4) { const e = (i % 4 - 2) / 4, A = (Math.floor(i / 4) + .5) / 12 * 6.283, R0 = r * .9665, W = r * .5176; box('plain', x + Math.sin(A) * R0 + Math.cos(A) * e * W, y, z + Math.cos(A) * R0 - Math.sin(A) * e * W, .5, h, .5, '#e4dccb', A); } }); };
  const neck = (y, h, r) => { add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 12), mat(x, y + h / 2, z, r, h, r), '#4c5252'); for (const Y of [y - .3, y + h - .5]) add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 12), mat(x, Y + .4, z, 21.8, .8, 21.8), '#d8d0c0'); };
  shaft(17.5, 66, 21); neck(83.5, 5, 18.5); shaft(88.5, 66, 21); neck(154.5, 5, 18.5); shaft(159.5, 66, 21); neck(225.5, 4, 19);
  add(B('glass'), new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), mat(x, 236, z, 21.5, 13, 21.5), '#fff', 5, .46); add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 12), mat(x, 243, z, 22.3, 1, 22.3), '#d8d0c0'); add(B('glass'), new THREE.CylinderGeometry(.8, 1, 1, 12, 1, true), mat(x, 246, z, 15, 5, 15), '#fff', 4, .2); cyl('plain', x, 248.4, z, 12, .6, '#c9c4b8'); ball('lantern', x, 249, z, .5, '#ff5544');
  sign('KOMTAR', x, 14, z + 31, 20, 3.4, 0, '#20404f', '#ecd9a8'); sign('KOMTAR', x + 31, 14, z, 20, 3.4, Math.PI / 2, '#20404f', '#ecd9a8');
};
BUILD.K = (x, z) => {                                                     // Kek Lok Si
  flat('ground', x, z, 62, 62, .17, '#b5aa95'); const X = x - 18, Z = z - 14; box('plain', X, 0, Z, 21, 2.6, 21, '#c9bda3'); box('plain', X, 2.6, Z, 21.6, .3, 21.6, '#e2d9c4'); solid(X, Z, 21, 21, 4);
  for (let i = 0; i < 7; i++) {                                            // pagoda: seven tiers, 30 m to the tip
    const r = 6.7 - i * .62, y = 2.9 + i * 3.1, thai = i > 1; add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 8), mat(X, y + 1.35, Z, r, 2.7, r, 0, Math.PI / 8), i % 2 ? '#eadfc4' : '#f1ead8');
    add(B('roof'), new THREE.ConeGeometry(1, 1, 8), mat(X, y + 3, Z, r + 1.5, .95, r + 1.5, 0, Math.PI / 8), thai ? '#c08a3c' : '#9d5a3e'); add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 8), mat(X, y + 2.6, Z, r + 1.2, .16, r + 1.2, 0, Math.PI / 8), '#f3ecda');
    ring(8, (s, k, a) => { add(B('glow'), GEO.box, mat(X + s * r * .925, y + 1.2, Z + k * r * .925, r * .22, 1.7, .12, 0, a), '#f0c078'); const A = a + Math.PI / 8; cyl('plain', X + Math.sin(A) * (r + .1), y, Z + Math.cos(A) * (r + .1), .16, 2.7, '#a8503c', 'cyl8'); });
  }
  add(B('plain'), loft([[24.6, 2.1, 2.1, 0, '#d9b45c'], [25.6, 1.9, 1.9, 0], [26.3, 1.1, 1.1, 0], [27.4, .55, .55, 0], [28.6, .3, .3, 0], [30, .04, .04, 0]], { seg: 12 }), mat(X, 0, Z), null);
  // Kuan Yin: 30.2 m bronze under a 60.9 m pavilion on 16 columns
  const U = x + 16, V = z - 15; add(B('plain'), new THREE.CylinderGeometry(1, 1.06, 1, 16), mat(U, .6, V, 14.4, 1.2, 14.4), '#cfc6b3'); solid(U, V, 10, 10, 31);
  ring(16, (s, k) => { const a = U + s * 12.6, b = V + k * 12.6; cyl('plain', a, 1.2, b, .62, 43, '#9b8f7b'); cyl('plain', a, 1.2, b, .95, 1.6, '#b9ae99'); cyl('plain', a, 42.6, b, .9, 1.4, '#c3a766'); solid(a, b, 1.4, 1.4, 44); });
  for (const [r, y, h] of [[15.4, 44, 5.2], [11.4, 49.6, 4.6], [7.6, 54.4, 5]]) { add(B('roof'), new THREE.ConeGeometry(1, 1, 8), mat(U, y + h / 2, V, r, h, r, 0, Math.PI / 8), '#5d8272'); add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 8), mat(U, y - .3, V, r * .93, .7, r * .93, 0, Math.PI / 8), '#a8503c'); add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 8), mat(U, y - 1, V, r * .7, 2, r * .7, 0, Math.PI / 8), '#e2d5b8'); } cyl('plain', U, 59.2, V, .5, 1.7, '#d9b45c', 'cone');
  const br = '#8b7a5a', S = loft([[1.2, 5.2, 5.2, 0, '#a08d68'], [2.4, 5.6, 5.6, 0], [3.4, 4.2, 4.2, 0], [3.5, 3.5, 3, 0, br], [8, 3.1, 2.6, 0], [13, 3, 2.4, .1], [18, 3.2, 2.3, .2], [22, 3.5, 2.1, .2], [24.4, 3, 1.7, .1], [25.6, 1.3, 1.1, 0], [26.2, .8, .8, 0]], { seg: 20 }); add(B('plain'), S, mat(U, 0, V), null);
  add(B('plain'), loft([[26, .7, .7, 0, '#a08f6c'], [27, 1.15, 1.2, .1], [28.2, 1.25, 1.3, 0], [29.4, .95, 1, -.2], [30.6, .5, .5, -.3], [31.2, .1, .1, -.3]], { seg: 16 }), mat(U, 0, V), null); add(B('plain'), loft([[25, 1.7, .5, -.9, '#76674a'], [28, 1.7, .7, -.7], [30.2, .9, .6, -.5]], { seg: 14 }), mat(U, 0, V), null);
  for (const s of [-1, 1]) { beam(B('plain'), [U + s * 3, 22.5, V + .3], [U + s * 3.3, 16.5, V + 1.6], 1.5, 1.6, br); beam(B('plain'), [U + s * 3.3, 16.8, V + 1.5], [U + s * .7, 18.6, V + 3], 1, 1, br); for (let i = 0; i < 4; i++) beam(B('plain'), [U + s * (.6 + i * .7), 17 - i * .8, V + 2.3], [U + s * (.4 + i * .75), 4, V + 2.9 - i * .25], .22, .3, '#7b6b4d'); }
  for (const a of [-15, 14]) { box('plain', x + a, 0, z + 18, 19, .8, 13, '#b9ae99'); box('plain', x + a, .8, z + 17, 17, 4.6, 9, '#a5503f'); solid(x + a, z + 18, 19, 12, 7); gable('roof', x + a, 5.4, z + 17, 21, 3.4, 13, '#b3813f'); box('plain', x + a, 8.6, z + 17, 21.4, .4, .5, '#6f8f7d'); for (const s of [-1, 1]) add(B('plain'), GEO.sph, mat(x + a + s * 10.4, 9.1, z + 17, .5, .9, .3, 0, 0, s * .6), '#6f8f7d'); for (let i = -2; i <= 2; i++) box('glow', x + a + i * 3.3, 1, z + 21.55, 1.7, 3.2, .1, '#f0c078'); for (let i = -3; i <= 3; i++) cyl('plain', x + a + i * 3 , .8, z + 23.2, .2, 4.7, '#9b3f33', 'cyl8'); }
  for (let i = -6; i <= 6; i++) ball('lantern', x + i * 4.6, 4.6, z + 29, .4, '#d9553f', .8); box('plain', x, 5, z + 29, 58, .05, .05, '#333'); for (const a of [-29, 29]) cyl('plain', x + a, 0, z + 29, .14, 5.2, '#8c3a30', 'cyl8');
};
BUILD.F = (x, z) => {                                                     // Fort Cornwallis and its 21 m steel lighthouse
  flat('ground', x, z, 62, 62, .17, '#83996a'); const br = '#9c6f57';
  for (const [a, b, w, d] of [[0, -20, 32, 2.4], [-11, 20, 12, 2.4], [11, 20, 12, 2.4], [-20, 0, 2.4, 32], [20, 0, 2.4, 32]]) { box('plain', x + a, 0, z + b, w, 3.4, d, br); box('plain', x + a, 3.4, z + b, w + .4, .35, d + .4, '#c4b397'); solid(x + a, z + b, w, d, 4); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const g = new THREE.CylinderGeometry(1, 1.06, 1, 5); add(B('plain'), g, mat(x + a * 21, 1.9, z + b * 21, 5.6, 3.8, 5.6, 0, Math.atan2(a, b)), '#93664f'); add(B('plain'), g, mat(x + a * 21, 3.95, z + b * 21, 5.8, .35, 5.8, 0, Math.atan2(a, b)), '#c4b397'); solid(x + a * 21, z + b * 21, 9, 9, 4); }
  for (let i = 0; i < 4; i++) { const X = x - 11 + i * 7; box('plain', X, .2, z - 15.4, 1, .7, 1.8, '#5d4c3a'); add(B('plain'), GEO.taper, mat(X, 1.25, z - 16.4, .24, 3, .24, -Math.PI / 2 + .13), '#33393b'); for (const s of [-.6, .6]) add(B('plain'), GEO.cyl, mat(X + s, .55, z - 15, .5, .12, .5, 0, 0, Math.PI / 2), '#4a3b2d'); }
  const X = x + 28, Z = z - 28, w = '#e9e7e0', leg = (y, k) => 2.6 * (1 - y / 26) * k; for (let i = 0; i < 5; i++) { const y = i * 3.4, y2 = y + 3.4; for (const a of [-1, 1]) for (const b of [-1, 1]) { beam(B('plain'), [X + leg(y, a), y, Z + leg(y, b)], [X + leg(y2, a), y2, Z + leg(y2, b)], .2, .2, w); } for (const a of [-1, 1]) { for (const e of [-1, 1]) { beam(B('plain'), [X + leg(y, a), y, Z + leg(y, e)], [X + leg(y2, a), y2, Z + leg(y2, -e)], .08, .08, w); beam(B('plain'), [X + leg(y, e), y, Z + leg(y, a)], [X + leg(y2, -e), y2, Z + leg(y2, a)], .08, .08, w); } box('plain', X, y2, Z + leg(y2, a), leg(y2, 2), .12, .12, w); box('plain', X + leg(y2, a), y2, Z, .12, .12, leg(y2, 2), w); } } cyl('plain', X, 0, Z, .5, 17, w, 'cyl8');
  cyl('plain', X, 17, Z, 1.9, .3, w); ring(8, (s, k) => cyl('plain', X + s * 1.8, 17.3, Z + k * 1.8, .04, 1, w, 'cyl8')); cyl('glow', X, 17.3, Z, 1, 2, '#fff0c4'); cyl('plain', X, 19.3, Z, 1.35, 1.7, '#8f4a3c', 'cone'); solid(X, Z, 5, 5, 20); tree(x - 8, z + 5, 0, 4.4); tree(x + 9, z + 8, 0, 4); tree(x + 2, z - 6, 0, 3.4);
};
function clockTower(x, z) {                                                // Queen Victoria Memorial Clock Tower, 60 ft
  const o = (y, r, h, c, r2 = 1) => add(B('plain'), new THREE.CylinderGeometry(r2, 1, 1, 8), mat(x, y + h / 2, z, r, h, r, 0, Math.PI / 8), c), w = '#ece6d8'; o(0, 3.2, .7, '#b9b1a2'); o(.7, 2.7, 4.3, w); o(5, 3, .3, '#d3c9b5'); o(5.3, 2.4, 4, w); o(9.3, 2.75, .3, '#d3c9b5'); o(9.6, 2.2, 3.6, w); o(13.2, 2.7, .35, '#d3c9b5'); o(13.55, 1.6, 1.5, w); o(15.05, 1.95, .2, '#d3c9b5');
  ring(8, (s, k, a, i) => { for (const y of [1.6, 6.1]) add(B('plain'), GEO.box, mat(x + s * (y > 5 ? 2.2 : 2.48), y + 1.2, z + k * (y > 5 ? 2.2 : 2.48), .8, 2.3, .1, 0, a), '#59625f'); const A = a + Math.PI / 8; cyl('plain', x + Math.sin(A) * 2.3, 9.6, z + Math.cos(A) * 2.3, .16, 3.6, '#d9cfbb', 'cyl8'); });
  for (const [a, b, r] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) { const disc = (R0, o, c) => add(B('plain'), new THREE.CylinderGeometry(1, 1, 1, 28), mat(x + a * (2.05 + o), 11.5, z + b * (2.05 + o), R0, .12, R0, r ? 0 : Math.PI / 2, 0, r ? Math.PI / 2 : 0), c), hand = (l, t) => { const e = Math.sin(t) * l, v = Math.cos(t) * l, X = x + a * 2.19, Z = z + b * 2.19; beam(B('plain'), [X, 11.5, Z], [X + (r ? 0 : e), 11.5 + v, Z + (r ? e : 0)], .07, .07, '#2b2f30'); }; disc(1, 0, '#6d6a60'); disc(.9, .04, '#f5f0e2'); hand(.5, -.9); hand(.76, 1.2); }
  add(B('plain'), new THREE.SphereGeometry(1, 16, 10), mat(x, 15.2, z, 1.7, 2.1, 1.7), '#c9b27a'); cyl('plain', x, 17.1, z, .12, 1.2, '#c9b27a', 'cone'); solid(x, z, 5.4, 5.4, 17);
}
const SPAN = [668.5, 893.5];                                               // Penang Bridge pylons, 225 m apart
function penangBridge(scene, road, line) {
  const E = 905 + BX, conc = '#c6c2b8';
  for (let x = 258; x < E - 1; x += 9.5) {
    const a = deck0(x), X2 = x + 9.5, b = deck0(X2); quad('ground', [x, a, 168.6], [X2, b, 168.6], [X2, b, 151.4], [x, a, 151.4], undefined, road);
    for (const s of [-1, 1]) { const e = 160 + s * 8.6, lo = [[x, a - 1.6, e], [X2, b - 1.6, e], [X2, b + .9, e], [x, a + .9, e]], inn = lo.map(p => [p[0], p[1], p[2] - s * .3]), f = q => [q[1], q[0], q[3], q[2]]; quad('plain', ...(s > 0 ? lo : f(lo)), undefined, conc); quad('plain', ...(s < 0 ? inn : f(inn)), undefined, '#b8b4a9'); quad('plain', ...(s > 0 ? [lo[3], lo[2], inn[2], inn[3]].reverse() : [lo[3], lo[2], inn[2], inn[3]]), undefined, '#d6d2c7'); quad('ground', [x, a + .03, e - s * 1.1 + .08], [X2, b + .03, e - s * 1.1 + .08], [X2, b + .03, e - s * 1.1 - .08], [x, a + .03, e - s * 1.1 - .08], undefined, line); }
    quad('plain', [x, a - 1.6, 151.4], [X2, b - 1.6, 151.4], [X2, b - 1.6, 168.6], [x, a - 1.6, 168.6], undefined, '#8f8c84');
    const h1 = lerp(a, b, 2 / 9.5) + .04, h2 = lerp(a, b, 6 / 9.5) + .04; for (const o of [-3.75, 0, 3.75]) quad('ground', [x + 2, h1, 160.09 + o], [x + 6, h2, 160.09 + o], [x + 6, h2, 159.91 + o], [x + 2, h1, 159.91 + o], undefined, line);
    solid(x + 4.75, 151, 9.5, .7, a + 3, a - 2); solid(x + 4.75, 169, 9.5, .7, a + 3, a - 2);
  }
  for (let x = 290; x < E - 15; x += 38) { const y = deck0(x); if (Math.abs(x - 781) > 122) { for (const s of [-5, 5]) cyl('plain', x, -6, 160 + s, 1.1, y + 3.4, conc); box('plain', x, y - 3.1, 160, 2.6, 1.6, 15, conc); } lamp(x, 151.8, 0, 1, y); lamp(x + 19, 168.2, 0, -1, deck0(x + 19)); }
  const cab = [], top = WATER + 101.5;
  for (const x of SPAN) {
    for (const s of [-1, 1]) { const z = 160 + s * 10.4; box('plain', x, -6, z, 5.4, 12, 4.4, conc); box('plain', x, 5, z, 3.8, top - 5, 2.6, '#dedace'); box('plain', x, top - 1, z, 4.4, 1, 3.2, '#ece8dd'); ball('lantern', x, top + .5, z, .5, '#ff5544'); for (let k = 1; k <= 9; k++) for (const e of [-1, 1]) { const X = x + e * k * 11.9; cab.push([x, deck0(x) + 4 + k * 6.6, z], [X, deck0(X) + .8, 160 + s * 8.9]); } }
    for (const y of [27, 62, top - 9]) box('plain', x, y, 160, 3, 3.4, 20, '#dedace');
  }
  for (let i = 0; i < cab.length; i += 2) beam(B('plain'), cab[i], cab[i + 1], .16, .16, '#e6e3da');       // harp pattern: parallel stays
}