// ================= story comms: voiced scenes with portraits (Act 1 "Salvage", Act 2 "The Recall", Act 3 "Requiem") =================
// Script source: tools/voice/story_acts23.json -> tools/voice/story_build.py -> one Kokoro sprite per speaker (sfx/story_<who>.mp3; new lines are added at the end of each sprite)
// and an index (src/story_vox.json, injected below by build.sh). A scene plays when a story chapter starts,
// when you first make contact, and when it ends. D.E.N.I.S.E.'s chatter waits while a scene plays.
const SV = /*STORYVOX*/{};
const CM = { q: [], cur: 0, src: null, log: [] };
const CAST_COL = { hale: '#7fd3e6', vex: '#ff6b5a', quill: '#ffc24a', kade: '#b9a4ff', denise: '#9ff0c8', arden: '#f2a8d8', vera: '#e8ecf4' };
let cmReq = 0;
function storyVoxLoad() {
  if (cmReq || !SV.cast) return; cmReq = 1;
  for (const k in SV.cast) fetch('sfx/story_' + k + '.mp3').then(r => r.arrayBuffer()).then(ab => voxAdd('story_' + k, ab)).catch(() => { }); // kept as MP3; one line is decoded at a time (see voxClip)
}
function storyScene(ch, part) {
  const sc = SV.scenes && SV.scenes[ch] && SV.scenes[ch][part]; if (!sc) return;
  storyVoxLoad(); CM.q.push(...sc); if (!CM.cur) commsNext();
}
function commsNext() {
  clearTimeout(CM.cur); CM.cur = 0;
  // (Dec 11) a story line never talks over the co-pilot. If she is mid-line when a scene starts, the scene waits for her to finish; a line with more than 6 s still to run is cut short instead.
  // Before, both spoke at once, and on touch screens the comms box was drawn on top of her line (they share the spot under the objective).
  if (CM.q.length) {
    const left = denCurPri === 9 ? 0 : denBusy - .3 - performance.now() / 1000;
    if (left > .05 && left <= 6) { denCurPri = 9; CM.cur = setTimeout(commsNext, (left + .05) * 1000); return } // priority 9 keeps her from starting another line while the scene waits
    if (left > 6) { try { if (DEN.src) DEN.src.stop() } catch (e) { } DEN.src = null; DEN.tok = (DEN.tok || 0) + 1 }
    clearTimeout(say.t); clearTimeout(subShow.t); $('sub').classList.remove('on');
  }
  let it = CM.q.shift(); while (it && !it.raw && it[0] === 'denise' && DENISE_OFF) it = CM.q.shift(); /* her story lines are skipped; the rest of the scene plays */
  const el = $('comms');
  if (!it) { el.classList.remove('on'); return }
  if (it.raw) { // an NPC on the radio (Dec 12): text only, no portrait voice, shorter hold
    const dur = 1.6 + it.text.length * .05; CM.log.push({ who: it.name, txt: it.text, ch: SAVE.story }); if (CM.log.length > 80) CM.log.shift();
    el.style.setProperty('--cc', it.col || '#cfd8e3');
    el.innerHTML = `<div class="cmP"><canvas width="112" height="112"></canvas><span>${it.name.split(' ').map(w => w[0]).join('').replace(/[^A-Z]/g, '').slice(0, 2) || '?'}</span></div><div class="cmT"><b>${it.name}</b><i>${it.role}</i><p>${it.text}</p></div>`;
    el.classList.add('on'); denBusy = M.max(denBusy, performance.now() / 1000 + dur + .3); CM.until = 0;
    CM.cur = setTimeout(commsNext, (dur + .35) * 1000); cmDraw(); return;
  }
  const [who, key] = it, S = SV.spk && SV.spk[who], txt = S && S.t[key] ? S.t[key][0] : '', o = S && S.i[key] ? S.i[key][0] : null;
  const dur = o ? o[1] : 1.4 + txt.length * .055, c = SV.cast[who] || { name: who, role: '' };
  SAVE.met = SAVE.met || {}; if (!SAVE.met[who]) { SAVE.met[who] = 1; save() }
  CM.log.push({ who, txt, ch: SAVE.story }); if (CM.log.length > 80) CM.log.shift();
  el.style.setProperty('--cc', CAST_COL[who] || '#cfd8e3');
  el.innerHTML = `<div class="cmP"><canvas width="112" height="112"></canvas><span>${c.ini || '?'}</span></div><div class="cmT"><b>${c.name}</b><i>${c.role}</i><p>${txt}</p></div>`;
  el.classList.add('on');
  if (AC && VOX['story_' + who] && AC.state === 'running' && o && SAVE.set.copilot !== false) {
    try { if (CM.src) CM.src.stop() } catch (e) { } CM.src = null;
    const tok = CM.tok = (CM.tok || 0) + 1;
    voxClip('story_' + who, o[0], o[1]).then(c => {
      if (tok !== CM.tok || AC.state !== 'running') return;
      const s = AC.createBufferSource(); s.buffer = c.buf; const g = AC.createGain(); g.gain.value = 1.15; s.connect(g); g.connect(SFXG); if (!CM.an) { CM.an = AC.createAnalyser(); CM.an.fftSize = 256; CM.an.smoothingTimeConstant = .6; CM.ad = new Uint8Array(CM.an.frequencyBinCount) } g.connect(CM.an); s.start(0, c.at, c.len); CM.src = s;
    }).catch(() => { });
    if (MUSG) { const t = AC.currentTime; MUSG.gain.cancelScheduledValues(t); MUSG.gain.setTargetAtTime(SAVE.set.music * .55 * .4, t, .08); MUSG.gain.setTargetAtTime(SAVE.set.music * .55, t + dur + .3, .5) }
  }
  // D.E.N.I.S.E.'s own chatter stays quiet until the scene is over
  denBusy = performance.now() / 1000 + dur + .5 + CM.q.length * 3; denCurPri = 9;
  CM.cur = setTimeout(commsNext, (dur + .45) * 1000); CM.until = performance.now() + (dur + .3) * 1000; cmDraw();
}
/* the speaker's 'portrait' is a hologram: a ring of voice bars driven by the real line as it plays (AnalyserNode), a slow
   scan sweep and a soft core in the speaker's colour. It reads as a live channel rather than a placeholder face. */
function cmDraw() {
  const cv = document.querySelector('#comms canvas'); if (!cv || !$('comms').classList.contains('on')) return;
  const x = cv.getContext('2d'), w = 112, c = getComputedStyle($('comms')).getPropertyValue('--cc').trim() || '#7fd3e6', t = performance.now() / 1000, live = performance.now() < CM.until;
  x.clearRect(0, 0, w, w); x.save(); x.translate(w / 2, w / 2);
  let lv = 0; if (CM.an && live) { CM.an.getByteFrequencyData(CM.ad); for (let i = 2; i < 40; i++) lv += CM.ad[i]; lv /= 38 * 255 }
  const g = x.createRadialGradient(0, 0, 4, 0, 0, 40); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .25 + lv * .9; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 40, 0, TAU); x.fill(); x.globalAlpha = 1;
  x.strokeStyle = c; x.lineWidth = 2; x.lineCap = 'round';
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU - M.PI / 2, v = CM.an && live ? CM.ad[2 + (i < 18 ? i : 35 - i) * 2] / 255 : .08 + .04 * M.sin(t * 3 + i), r0 = 30, r1 = r0 + 4 + v * 20; x.globalAlpha = .45 + v * .55; x.beginPath(); x.moveTo(M.cos(a) * r0, M.sin(a) * r0); x.lineTo(M.cos(a) * r1, M.sin(a) * r1); x.stroke() }
  x.globalAlpha = .35; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, 27, 0, TAU); x.stroke();
  x.rotate(t * 1.4); x.globalAlpha = .5; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 53, 0, .7); x.stroke(); x.restore();
  requestAnimationFrame(cmDraw);
}
function commsSkip() { CM.q.length = 0; CM.tok = (CM.tok || 0) + 1; try { if (CM.src) CM.src.stop() } catch (e) { } commsNext() }
// contact trigger: the first time a story mission's enemies appear, or you get close to its marker
function commsTick() {
  const m = SAVE.mission; if (!m || m.story === undefined || m.midDone || !PLAYER || !PLAYER.alive || GAME.mode !== 'camp') return;
  let near = false; try { if (mineSys(m) === CUR.id) near = missionPos(m).distanceTo(PLAYER.pos) < 2600 } catch (e) { } // mineSys: a courier chapter has no system of its own, only a station to reach
  if (m.spawned || (near && m.kind !== 'patrol')) { m.midDone = 1; storyScene(m.story, 'mid') }
}
