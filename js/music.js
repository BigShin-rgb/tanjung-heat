'use strict';
/* Background music: one original tune, looped without a gap. It fetches itself after the game starts, so it never slows loading.
   A second, faster tune takes over while somebody is after the player, also from the radio.
   The background tune steps aside for the car radio and goes soft at places of worship. Volume is its own slider in the pause menu. */
const BGM = { T: 32 * 240 / 126, lead: .5, vol: .5, buf: null, src: null, g: null, asked: 0 };
{ let v = null; try { v = localStorage.getItem('tanjung-music'); } catch (e) { } if (v !== null && v !== '' && isFinite(v)) BGM.vol = clamp(+v, 0, 1); }
function bgmTune(s) { const c = sfx.ctx; if (!c) return; c.decodeAudioData(unpack(s, Uint8Array).buffer, b => { BGM.buf = b; }, () => console.warn('music could not be read')); }
const CHASE = { T: 24 * 240 / 168, buf: null, src: null, g: null, asked: 0, on: false, hold: 0 };
function chaseTune(s) { const c = sfx.ctx; if (!c) return; c.decodeAudioData(unpack(s, Uint8Array).buffer, b => { CHASE.buf = b; }, () => console.warn('chase music could not be read')); }
const chased = () => G.mode === 'play' && (G.stars > 0 || ROB.live() || animals.some(a => a.state === 'angry'));
/* call once a frame. True while the chase tune is playing: it comes in at once, and stays a moment after the danger has passed */
function stepChase() {
  if (!sfx.on || !CHASE.buf || BGM.vol <= 0) { if (!CHASE.on) return false; } const c = sfx.ctx, t = c.currentTime; if (chased() && BGM.vol > 0) CHASE.hold = t + 1.6; const on = !!CHASE.buf && BGM.vol > 0 && t < CHASE.hold && G.mode !== 'down';
  if (on && !CHASE.on) { if (!CHASE.src) { const s = CHASE.src = c.createBufferSource(), g = CHASE.g = c.createGain(); s.buffer = CHASE.buf; s.loop = true; s.loopStart = BGM.lead; s.loopEnd = BGM.lead + CHASE.T; g.gain.value = 0; s.connect(g); g.connect(sfx.out); s.start(0, BGM.lead); } CHASE.to = -1; }
  if (!on && CHASE.on) { const s = CHASE.src; CHASE.g.gain.setTargetAtTime(0, t, .35); s.stop(t + 2.2); CHASE.src = null; }   // the next chase starts from the top again
  CHASE.on = on; if (on && CHASE.to !== BGM.vol) { CHASE.to = BGM.vol; CHASE.g.gain.setTargetAtTime(BGM.vol * .72, t, .04); } return on;
}
function stepMusic(radio) {
  const run = stepChase();
  if (!sfx.on) return; const c = sfx.ctx;
  if (!BGM.asked && BGM.vol > 0) { BGM.asked = 1; const s = document.createElement('script'); s.src = 'js/music-tune.js'; s.async = true; document.head.append(s); }
  if (!BGM.buf) return; if (!CHASE.asked) { CHASE.asked = 1; const s = document.createElement('script'); s.src = 'js/music-chase.js'; s.async = true; document.head.append(s); }
  if (!BGM.src) { const s = BGM.src = c.createBufferSource(), g = BGM.g = c.createGain(); s.buffer = BGM.buf; s.loop = true; s.loopStart = BGM.lead; s.loopEnd = BGM.lead + BGM.T; g.gain.value = 0; s.connect(g); g.connect(sfx.out); s.start(0, BGM.lead); }
  const to = radio || run ? 0 : BGM.vol * .7 * (P.pray || holyGround() ? .3 : 1); if (to !== BGM.to) { BGM.to = to; BGM.g.gain.setTargetAtTime(to, c.currentTime, run ? .08 : radio ? .25 : .8); }
}
function setMusic(v) { BGM.vol = clamp(v, 0, 1); try { localStorage.setItem('tanjung-music', BGM.vol); } catch (e) { } }
