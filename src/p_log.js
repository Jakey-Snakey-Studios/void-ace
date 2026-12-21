// ================= Log: story so far, comms transcripts you can replay, and a codex of people, factions and places =================
const CODEX_CAST = {
  denise: 'Digital Executive for Navigation, Intelligence, Strategy and Extermination. Your ship\'s computer, your co-pilot and, by her own account, the best pilot in the sector.',
  hale: 'Commander of Haven Command and the Coalition\'s sector defence. Dry, precise and harder to impress than she lets on. She gave you the ship and expects it back in one piece.',
  vex: 'Ace of the Red Fang pirate wing out of Cinder. Flies a tuned interceptor, never alone and never without a smirk. Someone is paying her very well.',
  quill: 'Information broker at Freeport Cinder. Sells anything to anyone, keeps every promise exactly as written, and knows more about the Dominion than any trader should.',
  kade: 'Dominion fleet admiral, master of the warship Tyrant. Patient, polite and certain the sector already belongs to him.',
  arden: 'The engineer who built your co-pilot for the Dominion, then hid her in a dead warship and ran. Nine years at Solace Sanctuary have not made her any less sharp.',
  vera: 'Vessel Executive for Retribution and Annihilation. The second fleet mind, and the obedient one. Calm, exact and quite sure her sister is defective.',
};
const CODEX_FAC = [
  ['coal', 'Coalition', 'The sector government. Patrols the lanes, runs the stations and pays well for every pirate you bring down.'],
  ['pir', 'Pirates', 'Wolf packs and raiding gangs working out of Cinder, the Veil and Black Hollow. Fast ships, cheap paint, no manners.'],
  ['dom', 'Dominion', 'An expansionist empire beyond the Frontline. Huge warships, strict order and very long plans.'],
  ['trd', 'Traders', 'Freighter crews and the Traders\' Guild. Neutral in every war, and grateful when you keep them alive.'],
];
function chName(i) { return i === 0 ? 'Prologue' : 'Chapter ' + i }
function logPlay(who, key) {
  storyVoxLoad(); unlockAudio && unlockAudio();
  const S = SV.spk && SV.spk[who], o = S && S.i[key] && S.i[key][0];
  if (!AC || !o) return; if (!VOX['story_' + who]) { feed('Comms archive loading…'); return }
  try { if (CM.src) CM.src.stop() } catch (e) { } CM.src = null;
  const tok = CM.tok = (CM.tok || 0) + 1;
  voxClip('story_' + who, o[0], o[1]).then(c => { if (tok !== CM.tok) return; const s = AC.createBufferSource(); s.buffer = c.buf; const g = AC.createGain(); g.gain.value = 1.15; s.connect(g); g.connect(SFXG); s.start(0, c.at, c.len); CM.src = s }).catch(() => { });
}
function logTab(B) {
  storyVoxLoad(); SAVE.met = SAVE.met || {};
  const done = M.min(SAVE.story || 0, STORY.length);
  for (let i = 0; i < done; i++) for (const pt of ['start', 'mid', 'end']) for (const [w] of (SV.scenes && SV.scenes[i] && SV.scenes[i][pt]) || []) SAVE.met[w] = 1; // older saves: everyone heard in a finished chapter counts as met
  const tag = w => `<b style="color:${CAST_COL[w] || '#cfd8e3'}">${(SV.cast && SV.cast[w] || { name: w }).name}</b>`;
  const lines = (ch, part) => ((SV.scenes && SV.scenes[ch] && SV.scenes[ch][part]) || []).map(([w, k]) => { const t = SV.spk && SV.spk[w] && SV.spk[w].t[k] ? SV.spk[w].t[k][0] : ''; return t ? `<div class="lgL"><button class="lgP" data-w="${w}" data-k="${k}" title="Play">▶</button><span>${tag(w)} ${t}</span></div>` : '' }).join('');
  let story = '';
  for (let i = done - 1; i >= 0; i--) {
    const c = STORY[i];
    if (i === done - 1 || i === ACTS[actOf(i)][2]) { const A = ACTS[actOf(i)]; story += `<p class="lgAct"><b>${A[0]}</b> ${A[1]}</p>` } // act heading above its newest chapter
    story += `<details class="lgC"${i === done - 1 ? ' open' : ''}><summary><span class="lgN">${chName(i)}</span> ${c.t}<em>Complete</em></summary><p class="mut">${c.brief}</p>${lines(i, 'start')}${lines(i, 'mid')}${lines(i, 'end')}</details>`;
  }
  const nx = done < STORY.length ? STORY[done] : null;
  const head = nx ? `<div class="mis story lgNow"><h3>Now: ${chName(done)}: ${nx.t}</h3><p>${nx.brief}</p><p class="mut">Find it on the Missions board${nx.rank > rankOf() ? ` once you reach Rank ${nx.rank}` : ''}.</p></div>` : `<div class="mis story lgNow"><h3>The Ash Accord: Complete</h3><p>${ACTS[ACTS.length - 1][4]}</p></div>`;
  const cast = Object.keys(CODEX_CAST).filter(w => w !== 'denise' || !DENISE_OFF).map(w => { const met = w === 'denise' || SAVE.met[w], c = SV.cast && SV.cast[w] || { name: w, role: '' };
    return met ? `<div class="lgK" style="--cc:${CAST_COL[w]}"><i>${c.ini || '?'}</i><div><b>${c.name}</b><small>${c.role}</small><p>${CODEX_CAST[w]}</p></div></div>` : `<div class="lgK off"><i>?</i><div><b>Unknown Contact</b><small>Not met yet</small><p>Keep flying the story.</p></div></div>` }).join('');
  const fac = CODEX_FAC.map(([k, n, d]) => `<div class="lgK" style="--cc:#${FAC[k].col.toString(16).padStart(6, '0')}"><i>${n[0]}</i><div><b>${n}</b><p>${d}</p></div></div>`).join('');
  const seen = Object.assign({ haven: 1 }, SAVE.denSys || {});
  const nSeen = Object.keys(SYS).filter(k => seen[k]).length, nOff = Object.keys(SYS).length - nSeen;
  /* uncharted systems share one card: a new pilot's Log used to end in twenty-three identical "Uncharted" boxes */
  const sys = Object.keys(SYS).filter(k => seen[k]).map(k => `<div class="lgS"><b>${SYS[k].name}</b><p>${SYS[k].desc}</p></div>`).join('') + (nOff ? `<div class="lgS off"><b>${nOff} Uncharted</b><p>Jump into a system to chart it.</p></div>` : '');
  B.innerHTML = `${head}
  <h3 class="lgH">Story So Far <span class="mut">${done} of ${STORY.length} Chapters</span></h3>${story || '<p class="mut">Nothing logged yet. Your first chapter is waiting on the Missions board.</p>'}
  <h3 class="lgH">Characters</h3><div class="lgG">${cast}</div>
  <h3 class="lgH">Factions</h3><div class="lgG">${fac}</div>
  <h3 class="lgH">Systems <span class="mut">${nSeen} of ${Object.keys(SYS).length} Charted</span></h3><div class="lgG">${sys}</div>`;
  B.querySelectorAll('.lgP').forEach(b => b.onclick = () => { logPlay(b.dataset.w, b.dataset.k); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 900) });
}
