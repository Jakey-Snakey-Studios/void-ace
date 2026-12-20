// ================= faction reputation (from Freelancer) =================
// Every kill, mission, raid and rescue moves your standing. Standing decides prices (Trade Guild),
// docking and top contracts (Coalition Navy) and whether pirates shoot on sight.
const REP_F = {
  coal: { n: 'Coalition Navy', d: 'Decides docking at Coalition stations and fleet contracts' },
  trd: { n: 'Trade Guild', d: 'Decides market prices' },
  pir: { n: 'Pirate Clans', d: 'Decides whether pirates shoot first' },
  dom: { n: 'Dominion', d: 'Sworn enemy of the Coalition' },
};
const REP0 = { coal: 15, trd: 10, pir: -50, dom: -70 };
const REP_T = [[-40, 'Hostile', '#ff5a4a'], [-10, 'Unfriendly', '#ff9a5a'], [25, 'Neutral', '#c8d2de'], [60, 'Friendly', '#7fe08a'], [999, 'Allied', '#47d7ff']];
function repOf(f) { SAVE.rep = SAVE.rep || Object.assign({}, REP0); return SAVE.rep[f] ?? REP0[f] }
function repTier(v) { for (const t of REP_T) if (v <= t[0] || t[0] === 999) return t; return REP_T[2] }
function repTierAt(v) { return v <= -40 ? REP_T[0] : v <= -10 ? REP_T[1] : v < 25 ? REP_T[2] : v < 60 ? REP_T[3] : REP_T[4] }
let repAcc = {}, repT = 0;
function repAdd(ch) {
  if (GAME.mode !== 'camp') return; SAVE.rep = SAVE.rep || Object.assign({}, REP0);
  for (const f in ch) {
    const before = repTierAt(repOf(f))[1];
    SAVE.rep[f] = clamp(repOf(f) + ch[f], -100, 100); repAcc[f] = (repAcc[f] || 0) + ch[f];
    const after = repTierAt(SAVE.rep[f])[1];
    if (after !== before) setTimeout(() => banner(`${REP_F[f].n}: ${after}`, ch[f] > 0 ? 'Your standing went up' : 'Your standing went down'), 900);
  }
  repT = .9;
}
function updRep(dt) { // gather changes for a moment, then show one line per faction in the kill feed
  if (repT <= 0) return; repT -= dt; if (repT > 0) return;
  for (const f in repAcc) { const v = M.round(repAcc[f]); if (v) feed(`<span style="color:${v > 0 ? '#7fe08a' : '#ff8a6a'}">${REP_F[f].n} ${v > 0 ? '+' : ''}${v}</span>`) }
  repAcc = {};
}
function repKill(s) {
  if (s.fac === 'pir') repAdd({ pir: -2, coal: 1, trd: .5 });
  else if (s.fac === 'dom') repAdd({ dom: -2, coal: 2 });
  else if (s.fac === 'trd') repAdd({ trd: -15, coal: -10, pir: 6 });
}
function repPrice(stationSells) { // Trade Guild standing moves every price at the market
  const v = repOf('trd'), t = v <= -40 ? .15 : v <= -10 ? .07 : v < 25 ? 0 : v < 60 ? -.05 : -.1;
  return stationSells ? 1 + t : 1 - t;
}
function repNeeds(m) { return m.story !== undefined ? null : m.kind === 'assault' ? ['coal', 25] : m.risk === 'High' && m.kind === 'bounty' ? ['coal', 0] : null }
function repOk(m) { const r = repNeeds(m); return !r || repOf(r[0]) >= r[1] }
function repDockBlocked(st) { return GAME.mode === 'camp' && repOf('coal') <= -40 && st.st.kind !== 'free' }
function pirFriendly() { return GAME.mode === 'camp' && repOf('pir') >= 25 }
function repHTML() {
  /* what a standing decides, then what it means right now on its own line (the two used to run together: "Friendly pirates leave you alone · Pirates attack on sight") */
  const now = (f, v) => f === 'trd' ? `Prices ${repPrice(true) > 1 ? '+' : ''}${M.round((repPrice(true) - 1) * 100)}%` : f === 'coal' ? (v <= -40 ? 'Docking refused' : v >= 25 ? 'Fleet Assault open' : 'Fleet Assault needs Friendly') : f === 'pir' ? (v >= 25 ? 'Pirates hold fire' : 'Pirates attack on sight') : '';
  return `<p class="mut" style="margin:0 0 10px;font-size:13.5px">Every kill, contract and rescue changes how the factions see you. Help the law and pirates hunt you. Raid traders and the Navy turns on you.</p>
  <div class="grid2">${Object.keys(REP_F).map(f => { const v = M.round(repOf(f)), t = repTierAt(v);
    return `<div class="mis"><h3>${REP_F[f].n} <span style="color:${t[2]};font-family:'VA Body';font-size:13px">${t[1]}</span></h3>
    <div class="repbar"><i style="left:${(v + 100) / 2}%;background:${t[2]}"></i></div>
    <p style="margin-top:8px">${REP_F[f].d}</p>${now(f, v) ? `<p style="margin-top:4px;color:#e8f2ff"><b style="color:${t[2]}">Now:</b> ${now(f, v)}</p>` : ''}</div>` }).join('')}</div>`;
}

// ================= nanite drone swarm (Dec 13; replaced the Battlefront-style hero ship) =================
// Jacob: "where did the hero ship concept come from? can we change that to something else?", then "make the wingman squadron a fleet
// of attack drones", "nanobot powered attack drones". In a fleet battle, kills and objectives earn Battle Points. When the meter fills,
// D.E.N.I.S.E. builds six attack drones out of a nanite swarm and flies them herself. They knit their own damage shut; a drone that is
// shot down dissolves into the cloud and re-forms a few seconds later while any of them survive. After 60 s the nanites burn out and
// the meter starts again. (Function names stay hero* / wing* so the rest of the game keeps calling them.)
const HERO_COST = 1500, DRONE_N = 6, SWARM_T = 60, DRONE_REBUILD = 6;
const WING_SLOT = [[-40, 6, -35], [40, 6, -35], [-80, 12, -70], [80, 12, -70], [-25, 30, -90], [25, 30, -90]];
const heroCost = () => M.round(HERO_COST * (typeof buff === 'function' && buff('hero') ? .75 : 1)); /* Squadron Leader reward (Rank 38) */
const wingAlive = () => !!GAME.swarm;
let DRONE_MAT = null;
function heroPts(n) { const B = GAME.battle; if (!B || B.won || wingAlive()) return; const was = (B.bp || 0) >= heroCost(); B.bp = M.min(heroCost(), (B.bp || 0) + n); if (!was && B.bp >= heroCost()) { banner('Drone Swarm Ready', IS_TOUCH ? 'Tap Drones to release the swarm' : 'Press H to release the drone swarm'); sfx('alert', .6); wingSay('d_drone_ready', true) } }
function droneMake(slot, pos, look) {
  const s = spawnShip({ mul: aiMul('coal') * .55, type: 'delta', fac: 'coal', pos, look, skill: .95, bounty: 0, name: 'Nanite Drone' });
  if (!DRONE_MAT) DRONE_MAT = new THREE.MeshStandardMaterial({ color: 0x1c232c, metalness: .9, roughness: .3, emissive: 0x2ad8ff, emissiveIntensity: .45, envMapIntensity: 1.3 });
  s.m.scale.multiplyScalar(.6); s.m.traverse(o => { if (o.isMesh && !o.material.transparent && !o.material.blending) o.material = DRONE_MAT });
  s.wing = slot + 1; s.drone = true; s.state = 'attack'; s.vcap = (s.vcap || 150) * 1.15; if (PLAYER) { s.vel.copy(PLAYER.vel); s.spd = M.max(90, PLAYER.spd || 0) }
  sparks(pos, [.3, .9, 1.4], 18); return s;
}
function heroCall() {
  const B = GAME.battle; if (!B || B.won || !PLAYER || !PLAYER.alive || wingAlive() || (B.bp || 0) < heroCost() || GAME.dock) return;
  B.bp = 0; const P = PLAYER, fw = fwdOf(P, V3()), up = V3(0, 1, 0).applyQuaternion(P.q), rt = V3().crossVectors(fw, up).normalize();
  GAME.swarm = { t: SWARM_T, q: [], downT: 0 };
  for (let i = 0; i < DRONE_N; i++) { const [x, y, z] = WING_SLOT[i], pos = P.pos.clone().addScaledVector(rt, x).addScaledVector(up, y).addScaledVector(fw, z + 30); droneMake(i, pos, pos.clone().addScaledVector(fw, 1000)) }
  addTrauma(.12); sfx('lane', .5, 1.6);
  banner('Drone Swarm Released', `${DRONE_N} nanite drones · ${SWARM_T} s`); wingSay('d_drone_call', true);
}
function droneTick(dt) {
  const W = GAME.swarm; if (!W) return;
  if (!GAME.battle || !PLAYER || !PLAYER.alive) W.t = 0;
  W.t -= dt; W.downT -= dt;
  const live = SHIPS_LIVE.filter(s => s.drone && s.alive);
  for (const s of live) { s.hp = M.min(s.hpMax, s.hp + s.hpMax * .05 * dt); s.sh = M.min(s.shMax, s.sh + s.shMax * .08 * dt) } // nanites patch the damage
  for (let i = W.q.length - 1; i >= 0; i--) { const r = W.q[i]; if ((r.t -= dt) > 0 || !live.length) continue; W.q.splice(i, 1); const from = pick(live); droneMake(r.slot, from.pos.clone().add(V3(rnd(-20, 20), rnd(-10, 10), rnd(-20, 20))), from.pos.clone().addScaledVector(fwdOf(from, _wv1), 500)) }
  if (W.t <= 0 || (!live.length && W.q.length)) { // burned out, or the whole swarm shot down at once
    for (const s of live) { sparks(s.pos, [.3, .9, 1.4], 14); removeShip(s) }
    GAME.swarm = null; if (PLAYER && PLAYER.alive && GAME.battle && !GAME.battle.won) { feed('The drone swarm has burned out'); wingSay('d_drone_end', true) }
  }
}
// called from aiThink for a drone: picks its target, or its slot in the formation
function wingThink(s, dt) {
  const P = PLAYER; if (!P || !P.alive) return;
  const fw = fwdOf(P, _wv1), d = s.pos.distanceTo(P.pos);
  if ((s.reWing = (s.reWing || 0) - dt) <= 0) {
    s.reWing = .5; let six = null, sd = 900 * 900, near = null, nd = 1800 * 1800;
    for (const o of SHIPS_LIVE) { if (!o.alive || o.team === s.team || o.team === 2 || o.player) continue; const od = o.pos.distanceToSquared(P.pos);
      if (od < sd && _wv2.copy(o.pos).sub(P.pos).dot(fw) < 0) { sd = od; six = o } if (od < nd) { nd = od; near = o } }
    const lt = GAME.tgt && GAME.tgt.alive && SHIPS_LIVE.includes(GAME.tgt) && GAME.tgt.team !== s.team ? GAME.tgt : null;
    s.tgt = d > 2600 ? null : (s.wing % 2 ? six || lt : lt || six) || near; // odd drones cover your six first, even ones go for your target
  }
  if (!s.tgt) { const up = _wv2.set(0, 1, 0).applyQuaternion(P.q), rt = _wv3.crossVectors(fw, up).normalize(), [x, y, z] = WING_SLOT[(s.wing - 1) % WING_SLOT.length];
    s.wp = (s.wp && s.wp.isVector3 ? s.wp : V3()).copy(P.pos).addScaledVector(rt, x).addScaledVector(up, y).addScaledVector(fw, z) }
}
const _wv1 = V3(), _wv2 = V3(), _wv3 = V3();
function wingDown(s) { // shot down: the nanites scatter and re-form
  if (!s.drone) return; sparks(s.pos, [.3, .9, 1.4], 30); const W = GAME.swarm; if (!W) return;
  W.q.push({ slot: s.wing - 1, t: DRONE_REBUILD }); if (W.downT <= 0) { W.downT = 15; wingSay('d_drone_down') }
}
function heroHud() {
  const b = $('heroBtn'), B = GAME.battle; if (!b) return;
  const show = !!B && !B.won && !!PLAYER && PLAYER.alive && !wingAlive() && GAME.mode !== 'title';
  b.classList.toggle('hide', !show); if (!show) return;
  const p = M.min(1, (B.bp || 0) / heroCost()); b.classList.toggle('ready', p >= 1);
  b.querySelector('i').style.width = (p * 100).toFixed(0) + '%'; b.querySelector('span').textContent = p >= 1 ? (DEV === 'touch' ? 'Release Drones' : DEV === 'pad' ? 'Release Drones (D-Pad \u25B6)' : 'Release Drones (H)') : `Drone Swarm ${M.floor(p * 100)}%`;
}
