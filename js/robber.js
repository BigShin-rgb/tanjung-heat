'use strict';
/* The clumsy snatch thief. Now and then in George Town, never in a job or in the first minutes, he rides up on a kapcai, takes a little money and runs.
   Catch him and slap him to get it back with a bit extra. His engine coughs, so he can also be caught on foot, and Slipper Auntie may help. */
const ROB = { mode: '', wait: 300, c: null, p: null, loot: 0, t: 0, air: null, fell: -99 }, ROBGAP = 600, ROBLOOK = () => lookOf('hoodie', 0) || LOOKS[0];
const ROBSAY = ['Thank you for shopping!', 'Bye bye, boss!', 'Eh, which way is the ferry?!', 'Why is this bike so slow?!', 'Don’t tell my mother!'], ROBSORRY = ['Okay, okay! Take it back! Don’t tell my mother!', 'Sorry boss! It is my first day!', 'Aduh! I quit! I will sell cendol instead!'];
ROB.live = () => ROB.mode === 'ride' || ROB.mode === 'foot';
ROB.who = () => ROB.mode === 'foot' ? ROB.p : ROB.c;
ROB.at = () => { if (!ROB.live()) return null; const o = ROB.who(); return o ? [o.x, o.z] : null; };
ROB.step = () => ROB.live() ? { t: ROB.mode === 'ride' ? `Catch the thief! He has your RM ${ringgit(ROB.loot)}` : 'Slap the thief to get your money back' } : null;
const robFree = () => G.mode === 'play' && !G.mission && !G.stars && !P.trip && !P.cook && !P.pray && !P.pet && !P.sit && !P.down && !ASK.on && P.y < 40 && !(FIGHT.t > 0);
const robKerb = () => { for (let r = 0; r < 15; r += 1.5) for (let k = 0; k < 12; k++) { const s = Math.sin(k * Math.PI / 6), c = Math.cos(k * Math.PI / 6); if (onRoad(P.x + s * r, P.z + c * r)) return [P.x + s * (r + 2.5), P.z + c * (r + 2.5)]; } return null; };   // the nearest bit of road
const robExit = o => o.nb.filter(n => !nodes[n].hill && !nodes[n].bridge && !nodes[n].out);

function robStart() {                                              // he sets off from a junction the player is not looking at
  const R = robKerb(); if (!R) return false; const L = [], clear = (x, z) => { const n = Math.ceil(hyp(R[0] - x, R[1] - z) / 3); for (let i = 0; i < n; i++) if (!onRoad(lerp(x, R[0], i / n), lerp(z, R[1], i / n))) return false; return true; };
  for (const a of nodes) if (!a.hill && !a.bridge && !a.out && hyp(a.x - P.x, a.z - P.z) < 700) for (const b of robExit(a)) { const B = nodes[b], l = hyp(B.x - a.x, B.z - a.z), n = Math.max(1, Math.round(l / 20)); for (let i = 0; i < n; i++) { const x = lerp(a.x, B.x, i / n), z = lerp(a.z, B.z, i / n), d = hyp(x - P.x, z - P.z); if (d > 28 && d < 95 && !inView(x, z, 100) && !cars.some(c => hyp(c.x - x, c.z - z) < 6) && clear(x, z)) L.push({ x, z, a: a.i, b }); } }
  if (!L.length) return false;
  const q = pick(L), c = makeCar('kapcai', q.x, q.z, Math.atan2(P.x - q.x, P.z - q.z), 'robber', '#26282b'); if (c.rider) { c.body.remove(c.rider.g); c.rider.sk.dispose(); } seatRider(c, makePerson(ROBLOOK())); c.keep = 1; c.driver = true; c.tag = 'thief'; c.a = q.a; c.b = q.b; ROB.via = R; Object.assign(ROB, { mode: 'come', c, t: 0, p: null, loot: 0, say: 3, stall: 0, next: 7, auntie: 0, far: 0 }); return true;
}
function robSnatch() {
  const c = ROB.c; ROB.loot = Math.min(Math.floor(G.money), clamp(Math.round(G.money * .2), 10, 60)); G.money -= ROB.loot; cents(); c.a = nearestNode(c.x, c.z); const o = robExit(nodes[c.a]); o.sort((a, b) => hyp(nodes[b].x - P.x, nodes[b].z - P.z) - hyp(nodes[a].x - P.x, nodes[a].z - P.z)); c.b = o[0] ?? c.a; c.rev = 0;
  Object.assign(ROB, { mode: 'ride', t: 0, next: 9, stall: 0, dash: 0, hits: 0 }); sfx.bad(); sfx.horn(c); G.shake = Math.max(G.shake, .4); banner('Snatch thief!', `He took RM ${ringgit(ROB.loot)}. Get him!`, 3); ROB.say = 3.4; if (ROB.tut !== 1) { ROB.tut = 1; toast(coarse ? 'Chase him in a car or on foot, then tap Slap' : 'Chase him in a car or on foot, then click to slap'); }
}
function robFall(slapped, why) {                                    // off the bike he comes
  const c = ROB.c, k = speed(c), v = Math.min(7, k * .7 + 1.5), r = c.rider; if (r) { c.body.remove(r.g); r.sk.dispose(); c.rider = null; } const p = ROB.p = makePed(c.x + Math.cos(c.h) * .9, c.z - Math.sin(c.h) * .9, { look: ROBLOOK(), kind: 'thief' }); p.auntie = false; p.y = c.y + .6;
  knock(p, Math.sin(c.h) * v, Math.cos(c.h) * v, 3.4); p.t = 2.6; c.mode = 'parked'; c.driver = false; c.keep = 0; c.settled = 0; c.hp = Math.max(c.hp, 30); ROB.mode = 'foot'; ROB.t = 0; ROB.far = 0; ROB.fell = G.t; sparks(c.x, c.y + .4, c.z, 8); sfx.noise(.25, 900, .7, c.x, c.z); if (why) why(); if (slapped) robCaught(); else toast('He fell off! Go and slap him');
}
function robCaught() {
  const p = ROB.p, won = 30; if (ROB.mode !== 'foot') return; G.money += ROB.loot + won; cents(); ROB.fell = G.t; ROB.mode = 'done'; ROB.t = 0; ROB.wait = ROBGAP * rand(.85, 1.2); sfx.win(); banner('Got him!', `RM ${ringgit(ROB.loot)} back, plus RM ${won} he dropped`, 3.6); ROB.sorry = 2; save();
}
function robEnd(back, msg) {                                        // stops the chase. If something else got in the way, the money comes back
  if (ROB.live() && back) { G.money += ROB.loot; cents(); } if (msg) toast(msg); if (ROB.air) { scene.remove(ROB.air.m); ROB.air = null; } ROB.wait = ROB.mode === 'come' ? 60 : ROBGAP * rand(.85, 1.2); ROB.mode = 'done'; ROB.t = 0; if (G.hint === ROB.hint) G.hint = '';
}
function robRide(c, dt, want) {                                     // along the roads, away from the player
  const nd = nodes[c.b]; if (hyp(nd.x - c.x, nd.z - c.z) < 9) { let q = robExit(nd).filter(n => n !== c.a); if (!q.length) q = robExit(nd); q.sort((a, b) => hyp(nodes[b].x - P.x, nodes[b].z - P.z) - hyp(nodes[a].x - P.x, nodes[a].z - P.z)); c.a = c.b; c.b = (Math.random() < .7 ? q[0] : pick(q)) ?? c.a; } chaseTo(c, dt, nodes[c.b].x, nodes[c.b].z, want);
}
function robAuntie(c) {                                             // she does not miss
  if (ROB.air || ROB.auntie > 2 || ROB.t < 5 || hyp(c.x - P.x, c.z - P.z) > 75) return; const p = peds.find(q => q !== ROB.p && !q.cop && q.state !== 'down' && isAuntie(q) && hyp(q.x - c.x, q.z - c.z) < 11 && q !== ROB.last); if (!p) return; ROB.last = p; ROB.auntie++; if (Math.random() > .55) return;
  const m = slipperMesh(); m.scale.setScalar(2); m.position.set(p.x, p.y + 1.6, p.z); scene.add(m); ROB.air = { m, t: 0, x: p.x, y: p.y + 1.6, z: p.z }; p.h = Math.atan2(c.x - p.x, c.z - p.z); p.wave = .5; shout(p, 'Oi! Thief! Eat my slipper!', 1); sfx.tone(300, .5, 'sine', .12, 900);
}
function robStep(dt) {
  const c = ROB.c; ROB.t += dt;
  if (ROB.mode === '') { if (robFree() && G.money >= 20) ROB.wait -= dt; if (ROB.wait <= 0) { if (robFree() && !P.car && !holyGround() && !racing() && robStart()) return; ROB.wait = 4; } return; }
  if (ROB.mode === 'done') { if (ROB.sorry > 0 && (ROB.sorry -= dt) <= 0 && ROB.p && peds.includes(ROB.p)) shout(ROB.p, pick(ROBSORRY), 1);                                        // the leftovers go once nobody is looking
    if (c && !c.gone && c.mode === 'robber') { robRide(c, dt, 14); c.hp = c.T.hp; if (hyp(c.x - P.x, c.z - P.z) > 60 && !inView(c.x, c.z, 200)) dropCar(c); } else ROB.c = null; const p = ROB.p; if (p && peds.includes(p)) { if (p.state !== 'down' && p.state !== 'ouch') { p.state = 'flee'; p.t = 5; } if (hyp(p.x - P.x, p.z - P.z) > 45) dropPed(p); } else ROB.p = null; if (!ROB.c && !ROB.p || ROB.t > 90) { if (ROB.c && !ROB.c.gone) dropCar(ROB.c); if (ROB.p && peds.includes(ROB.p)) dropPed(ROB.p); ROB.c = ROB.p = null; ROB.mode = ''; } return;
  }
  if (ROB.mode !== 'foot' && (!c || c.gone || c.hp <= 0 || c.sunk)) return robEnd(true, ROB.loot ? 'He dropped your money and ran' : '');
  if (ROB.mode === 'come') {
    if (!robFree() || P.car || ROB.t > 25) return robEnd(false); c.hp = c.T.hp; const d = hyp(P.x - c.x, P.z - c.z); const v = ROB.via; if (v && (hyp(v[0] - c.x, v[1] - c.z) < 7 || d < 7)) ROB.via = null; chaseTo(c, dt, ...(ROB.via || [P.x, P.z]), d < 20 ? 9 : 13); if (d < 2.4 && Math.abs(P.y - c.y) < 1.5) robSnatch(); return;
  }
  if (G.mode !== 'play' || G.mission || P.trip || G.stars > 1) return robEnd(true, 'The thief dropped your money and ran');
  const o = ROB.who(), d = hyp(o.x - P.x, o.z - P.z); ROB.far = d > 150 ? ROB.far + dt : 0; if (ROB.far > 5) return robEnd(false, 'The thief got away. He will be back');
  if (ROB.mode === 'ride') {
    c.hp = c.T.hp; ROB.dash -= dt; ROB.next -= dt; if (ROB.stall > 0) { ROB.stall -= dt; if (Math.random() < dt * 14) puff(c.x - Math.sin(c.h) * .9, c.y + .5, c.z - Math.cos(c.h) * .9, '#3a3a38', .5, .9); } else if (ROB.next < 0) { ROB.stall = P.car ? 1.5 : 2.4; ROB.next = rand(6, 9); sfx.noise(.2, 260, .7, c.x, c.z); shout(c, pick(['Aiyo! Start lah!', 'Not now, not now!', 'Cheap petrol!']), 1); } else if ((ROB.say -= dt) < 0) { ROB.say = rand(5, 9); if (d < 45) shout(c, pick(ROBSAY), 1); }
    robRide(c, dt, ROB.t < 5 || ROB.dash > 0 ? 15 : ROB.stall > 0 ? 1.6 : P.car ? d < 12 ? 14.5 : d < 30 ? 12 : d < 60 ? 8.5 : 4 : d < 8 ? 8.4 : d < 25 ? 6.8 : 3.4); robAuntie(c); G.hint = ROB.hint = P.car ? 'Bump him off his bike' : ROB.stall > 0 ? 'His engine is coughing. Run!' : 'Take a car, or run when his engine coughs';
    if (ROB.t > 75) { robFall(false); toast('Out of petrol! Go and slap him'); return; }
    if (ROB.slap > 0 && (ROB.slap -= dt) <= 0 && d < 3) { sfx.noise(.045, 6500, 1); sfx.noise(.1, 1700, .8); return robFall(true); }
    const a = ROB.air; if (a) { a.t += dt / .6; const k = Math.min(1, a.t); a.m.position.set(lerp(a.x, c.x, k), lerp(a.y, c.y + 1.5, k) + Math.sin(k * Math.PI) * .35, lerp(a.z, c.z, k)); a.m.rotation.set(a.t * 17, a.t * 6, 0); if (k === 1) { scene.remove(a.m); ROB.air = null; robFall(false, () => { sfx.noise(.08, 3400, .9); sfx.tone(1500, .06, 'square', .12, 500); banner('PIAK!', 'Slipper Auntie got him', 2.2); }); } }
  } else { const p = ROB.p; if (ROB.air) { scene.remove(ROB.air.m); ROB.air = null; } if (!peds.includes(p)) return robEnd(true, 'He dropped your money'); if (p.state !== 'down' && p.state !== 'ouch') { p.state = 'flee'; p.t = 3; } G.hint = ROB.hint = P.car ? coarse ? 'Tap Enter to get out' : 'Press E to get out' : p.state === 'down' ? 'Quick, before he gets up!' : coarse ? 'Get close and tap Slap' : 'Get close and click to slap'; if (ROB.t > 60) return robEnd(true, 'He got tired and threw your money back'); }
}
{ const r = runMission; runMission = dt => { r(dt); robStep(dt); }; }
/* slapping him while he rides, or once he is on the ground. It is not a crime to stop a thief */
{ const a = attack; attack = () => { const s = me.swing; a(); if (ROB.mode === 'ride' && me.swing === 1 && !(s > 0) && !SLAP.b) { const c = ROB.c, d = hyp(c.x - P.x, c.z - P.z); if (d < 2.8) { P.h = Math.atan2(c.x - P.x, c.z - P.z); if (ROB.t > 5) ROB.slap = .2; else shout(c, 'Missed me! Bye bye!', 1); } } }; }
{ const f = funAttack; funAttack = b => { if (b && b === ROB.p) { ROB.fell = G.t; if (ROB.mode === 'foot') robCaught(); return; } f(b); }; }
{ const o = onCrash; onCrash = (a, b, v) => { const c = ROB.c; if (ROB.mode === 'ride' && (a === c || b === c)) { if ((a === P.car || b === P.car) && v > 1.5) { if (ROB.t > 9 && ROB.hits > 0 && !(ROB.dash > 0)) robFall(false, () => sfx.noise(.16, 380, .7, c.x, c.z)); else if (!(ROB.dash > 0)) { ROB.hits++; ROB.dash = 2.2; sfx.noise(.16, 380, .7, c.x, c.z); shout(c, pick(['Wah! Nearly!', 'Eh! My bike is not paid yet!', 'You drive like my uncle!']), 1); toast('He is wobbling! Hit him again'); } } return; } o(a, b, v); }; }
{ const k = crime; crime = n => { if (n <= 1 && G.t - ROB.fell < 1.5) return; if (n <= 1 && ROB.mode === 'foot' && ROB.p && hyp(ROB.p.x - P.x, ROB.p.z - P.z) < 5) return; k(n); }; }
