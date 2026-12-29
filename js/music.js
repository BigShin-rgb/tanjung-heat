'use strict';
/* Background music: one original tune, looped without a gap. It fetches itself after the game starts, so it never slows loading.
   It steps aside for the car radio and goes soft at places of worship. Volume is its own slider in the pause menu. */
const BGM = { T: 32 * 240 / 126, lead: .5, vol: .5, buf: null, src: null, g: null, asked: 0 };
{ let v = null; try { v = localStorage.getItem('tanjung-music'); } catch (e) { } if (v !== null && v !== '' && isFinite(v)) BGM.vol = clamp(+v, 0, 1); }
function bgmTune(s) { const c = sfx.ctx; if (!c) return; c.decodeAudioData(unpack(s, Uint8Array).buffer, b => { BGM.buf = b; }, () => console.warn('music could not be read')); }
function stepMusic(radio) {
  if (!sfx.on) return; const c = sfx.ctx;
  if (!BGM.asked && BGM.vol > 0) { BGM.asked = 1; const s = document.createElement('script'); s.src = 'js/music-tune.js'; s.async = true; document.head.append(s); }
  if (!BGM.buf) return;
  if (!BGM.src) { const s = BGM.src = c.createBufferSource(), g = BGM.g = c.createGain(); s.buffer = BGM.buf; s.loop = true; s.loopStart = BGM.lead; s.loopEnd = BGM.lead + BGM.T; g.gain.value = 0; s.connect(g); g.connect(sfx.out); s.start(0, BGM.lead); }
  const to = radio ? 0 : BGM.vol * .7 * (P.pray || holyGround() ? .3 : 1); if (to !== BGM.to) { BGM.to = to; BGM.g.gain.setTargetAtTime(to, c.currentTime, radio ? .25 : .8); }
}
function setMusic(v) { BGM.vol = clamp(v, 0, 1); try { localStorage.setItem('tanjung-music', BGM.vol); } catch (e) { } }
