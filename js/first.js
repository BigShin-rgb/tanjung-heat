'use strict';
/* The first few minutes for someone who has never played: a monkey steals a slipper and a motorbike. Only for a new game; can be skipped. */

/* ---------- the first mission: a monkey, a slipper and a motorbike ---------- */
const TUT = { m: null, bike: null, mode: '', i: 0, t: 0, v: 0, auntie: null }, HIDE = [[250.9, -1.2], [250.4, -15]], BIKEAT = [243.2, -14, 0];
const BIKEWAY = [[243.2, -3], [239, 3.2], [168, 3.2], [163.2, 8], [163.2, 76], [158, 83.2], [86, 83.2], [73, 75.4]], ENDS = [68.5, 70.4], MEET = [61.5, 70.8];
const ook = () => { for (let i = 0; i < 4; i++) sfx.tone(520 + (i % 2) * 260, .09, 'square', .07, 700, sfx.on ? sfx.ctx.currentTime + i * .12 : 0); };
function tutMonkey() {
  const m = makeMonkey({ x: HIDE[0][0], z: HIDE[0][1], r: 0, trees: [] }, false); monkeys.splice(monkeys.indexOf(m), 1); m.x = HIDE[0][0]; m.z = HIDE[0][1]; m.h = 1; m.g.scale.setScalar(2.2);
  const s = m.hat = slipperMesh(); s.scale.setScalar(1.05); s.position.set(0, .165, .02); m.head.add(s); return m;
}
function tutClear() { if (TUT.m) { scene.remove(TUT.m.g); TUT.m = null; } if (TUT.auntie) { if (peds.includes(TUT.auntie)) dropPed(TUT.auntie); TUT.auntie = null; } TUT.mode = ''; }
const speakUp = l => { G.say = []; G.sayT = 0; talk(l); };
const tutHop = (m, x, z, v, dt) => { const dx = x - m.x, dz = z - m.z, l = hyp(dx, dz); m.sp = v; if (l < .3) { m.sp = 0; return true; } m.h += wrap(Math.atan2(dx, dz) - m.h) * Math.min(1, dt * 12); m.x += dx / l * Math.min(l, v * dt); m.z += dz / l * Math.min(l, v * dt); m.y = Math.max(0, groundAt(m.x, m.z)); return false; };
function tutStep(dt) {
  const m = TUT.m; if (!m) return; const d = hyp(P.x - m.x, P.z - m.z); TUT.t += dt; if (!(G.mission && G.mission.first) && TUT.mode !== 'bye') return tutClear();
  if (TUT.mode === 'sit') { m.sp = 0; m.h += wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.h) * Math.min(1, dt * 5); if (d < 4.6 && G.step === 1) { ook(); if (TUT.i === 0) { TUT.i = 1; TUT.mode = 'hop'; toast('Ook ook! (It is laughing at you.)'); } else { TUT.mode = 'tobike'; toast('Wait. That monkey is not...'); } } }
  else if (TUT.mode === 'hop') { if (tutHop(m, ...HIDE[TUT.i], 7.5, dt)) TUT.mode = 'sit'; }
  else if (TUT.mode === 'tobike') { if (tutHop(m, BIKEAT[0] + .6, BIKEAT[1], 7.5, dt)) { TUT.mode = 'ride'; TUT.i = 0; TUT.v = 0; TUT.t = 0; banner('It can ride?!', 'The monkey stole a motorbike', 2.6); sfx.horn(TUT.bike); nextStep(); } }
  else if (TUT.mode === 'ride') {
    const c = TUT.bike; if (c.gone) { TUT.mode = 'off'; return; } const to = BIKEWAY[TUT.i], a = wrap(Math.atan2(to[0] - c.x, to[1] - c.z) - c.h), wait = G.step < 3 && TUT.i > 1;   // it shows off up the road until the player has a car
    const near_ = hyp(P.x - c.x, P.z - c.z), want = wait ? 0 : near_ < 14 ? 12.5 : near_ < 40 ? 9.5 : near_ < 75 ? 6 : 2.2; TUT.v += clamp(want / (1 + Math.abs(a) * .9) - TUT.v, -9 * dt, 7 * dt);
    c.h = wrap(c.h + a * Math.min(1, dt * (2 + TUT.v * .35))); c.vx = Math.sin(c.h) * TUT.v; c.vz = Math.cos(c.h) * TUT.v; c.x += c.vx * dt; c.z += c.vz * dt; c.y = Math.max(0, groundAt(c.x, c.z)); c.fspeed = TUT.v; c.hp = c.T.hp; c.settled = 0;
    if (hyp(to[0] - c.x, to[1] - c.z) < 3.2 && ++TUT.i >= BIKEWAY.length) { c.vx = c.vz = 0; c.mode = 'parked'; TUT.mode = 'off'; ook(); if (G.step === 3) { nextStep(); toast('Out of petrol! Now is your chance'); } }
    if ((TUT.say = (TUT.say || 4) - dt) < 0) { TUT.say = 7; if (near_ < 60) { ook(); sfx.horn(c); } }
    m.x = c.x - Math.sin(c.h) * .25; m.z = c.z - Math.cos(c.h) * .25; m.y = c.y + .72; m.h = c.h; m.sp = 0;
  } else if (TUT.mode === 'off') { if (tutHop(m, ...ENDS, 5, dt)) m.h += wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.h) * Math.min(1, dt * 5); }
  else if (TUT.mode === 'bye') { tutHop(m, 74, 40, 8, dt); if (d > 45 || TUT.t > 9) return tutClear(); }
  poseMonkey(m, dt); if (TUT.mode === 'ride') { m.legs[0].rotation.x = -.45; m.legs[1].rotation.x = -.45; } m.g.visible = d < 160;
}
const walkHint = () => coarse ? 'Push the left circle to walk' : 'Walk with W A S D. Move the mouse to look';
function firstMission() {
  tutClear(); const look = lookOf('tudung', 0), car = () => cars.find(c => c.keep && c.type === 'hatch' && !c.gone && c.hp > 0), at = [HIDE[0][0], HIDE[0][1]], follow = s => { s.spot[0] = TUT.m.x; s.spot[1] = TUT.m.z; };
  startJob('Stolen Slipper', [
    person('the auntie', 248.4, 8.6, look, 'Talk to the shouting auntie', p => { if (p) { p.auntie = false; p.wave = 1; p.kind = null; TUT.auntie = p; NPC.p = null; } speakUp([['Auntie', 'That monkey stole my lucky slipper! Get it back, and I give you RM 100!']]); nextStep(); }, { hint: walkHint }),
    { spot: at, r: 1.4, foot: 1, t: 'Catch the monkey!', hint: () => coarse ? 'Push the circle to its edge to run' : 'Hold Shift to run', on() { TUT.bike = spawnAt('kapcai', ...BIKEAT, '#d8262c', 'monkeybike'); TUT.bike.mode = 'monkey'; ook(); if (!P.car) { cam.yaw = Math.atan2(at[0] - P.x, at[1] - P.z); cam.idle = 0; } }, tick: follow },
    { spot: [246.1, -1], r: 2.6, t: 'Get in the pink car', hint: () => coarse ? 'Stand beside it and tap Enter' : 'Stand beside it and press E', tick(s) { const c = car(); if (c) { s.spot[0] = c.x; s.spot[1] = c.z; } if (P.car) nextStep(); } },
    { spot: [0, 0], r: 1.4, t: 'Follow that monkey!', hint: () => P.car ? coarse ? 'Left circle drives. Pull it back to reverse' : 'W to go, S to brake, A and D to turn' : 'Find something to drive', tick: follow },
    { talk: 1, stall: 1, spot: ENDS, r: 1.6, verb: 'Take the slipper back', t: 'Take the slipper back', hint: () => P.car ? coarse ? 'Tap Enter to get out' : 'Press E to get out' : '', go_() { const m = TUT.m; if (m) { m.head.remove(m.hat); ook(); TUT.mode = 'bye'; TUT.t = 0; } sfx.coin(); toast('Got it! It is a bit chewed'); if (TUT.auntie) { if (peds.includes(TUT.auntie)) dropPed(TUT.auntie); TUT.auntie = null; } nextStep(); } },
    person('the auntie', MEET[0], MEET[1], look, 'Give the slipper to the auntie', p => {
      if (p) { p.auntie = false; P.hp = Math.max(P.hp, 60); throwSlipper(p); } speakUp([['Auntie', 'My slipper! Wait, let me test it.'], ['Auntie', 'Still works. Good! Go and see Kak Long at the yellow light, she has a real job for you.']]); nextStep(); }, { verb: 'Give the slipper back', hint: () => 'How did she get here so fast?' })
  ], { first: 1, pay: 100, doneT: 'Slipper saved' });
  TUT.m = tutMonkey(); TUT.mode = 'sit'; TUT.i = 0; TUT.t = 0; speakUp([['Auntie', 'HELP! Hey, you! Come here, quick!']]);
}
function skipFirst() { if (!G.mission || !G.mission.first) return; G.mission = null; G.say = []; G.timer = 0; tutClear(); clearProps(); G.tut = 1; save(); toast('Follow the pink line on the map to Kak Long. She has work for you'); }

{ const b = begin; begin = () => { b(); if (!G.tut && !G.done) { $('toast').className = ''; G.toastT = 0; G.hour = 10; firstMission(); } }; }
{ const r = runMission; runMission = dt => { r(dt); tutStep(dt); const s = stepNow(); if (s && s.tick) s.tick(s, dt); }; }
{ const f = fail; fail = why => { if (G.mission && G.mission.first) { G.tut = 1; tutClear(); } f(why); }; }
{ const n = nextStep; nextStep = () => { const m = G.mission, last = m && m.first && G.step + 1 >= m.steps.length; n(); if (last && !G.mission) { G.tut = 1; save(); } }; }
addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat && G.mode === 'play') skipFirst(); });
$('skip').textContent = coarse ? 'Skip this mission' : 'N  Skip this mission'; $('skip').onclick = skipFirst;
setInterval(() => { if (G.mode !== 'title') $('skip').hidden = !(G.mission && G.mission.first) || G.mode !== 'play'; }, 200);
