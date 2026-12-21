
// ================= game state =================
const GAME = { mode: 'title', lane: null, jump: null, dock: null, ap: null, wp: null, combatT: 0, mood: 'calm', god: false, aggro: 1, misRate: 1, leash: null, capPartsFor: null, capAvoid, frontWon: 0, encT: 40, battle: null, paused: false, frozen: false, spawnT: 0, deadT: 0, lastSt: null, tut: 0 };
const HUDS = { misWarn: 0, dmgFlash: 0, hitMark: 0, shielded: 0, shHit: 0 };
let camPos = V3(), camVel = V3(), camQ = new THREE.Quaternion(), camFov = 58;

function playerStats() {
  const d = SHIPS[SAVE.ship], u = SAVE.upg;
  return { sh: d.sh * (1 + u.shd * .15 + modPct('shd') + perk('shd') * .06), hp: d.hp * (1 + u.hull * .15 + modPct('hull') + perk('arm') * .06), mis: d.mis + (u.mis >= 3 ? 1 : 0) + (u.mis >= 5 ? 1 : 0) + perk('mis') };
}
function spawnPlayer(pos, look, spd) {
  if (PLAYER && PLAYER.alive) removeShip(PLAYER);
  const st = playerStats();
  PLAYER = spawnShip({ type: SAVE.ship, player: true, ai: false, team: 0, fac: 'coal', pos, look, name: SAVE.name });
  PLAYER.shMax = PLAYER.sh = st.sh; PLAYER.hpMax = PLAYER.hp = st.hp; PLAYER.misN = PLAYER.misMax = st.mis; PLAYER.thr = .75;
  PLAYER.spd = spd || 40; PLAYER.vel.copy(FWD).applyQuaternion(PLAYER.q).multiplyScalar(PLAYER.spd);
  PLAYER.cruise = 0; PLAYER.cruiseSpd = 0; PLAYER.cruiseCh = 0; PLAYER.misRe = 0; PLAYER.repCd = 0; PLAYER.repT = 0; fitKit(PLAYER.m, PLAYER.def, SAVE.upg); if (SAVE.fin) applyFinish(PLAYER.m, SAVE.fin); mountTail(PLAYER);
  GAME.tgt = null; GAME.launchT = 25; snapCam();
  $('shipNm').textContent = SHIPS[SAVE.ship].name; if (GAME.mode === 'camp') rankHud();
  return PLAYER;
}
function snapCam() { if (!PLAYER) return; camQ.copy(PLAYER.q); camPos.copy(_v1.set(0, PLAYER.h * 1.2 + 3, -(PLAYER.l * 1.9 + 8)).applyQuaternion(PLAYER.q).add(PLAYER.pos)); camVel.set(0, 0, 0) }

function clearShips() { clearPods(); podDrop(); clearMines(); for (const s of [...SHIPS_LIVE]) removeShip(s); for (const m of MISSILES) scene.remove(m.m); MISSILES.length = 0; BOLTS.length = 0; clearCaps(); PLAYER = null }

// ================= systems: enter, spawn life =================
function enterSystem(id, how) {
  if (GAME.mode === 'camp') { SAVE.denSys = SAVE.denSys || {}; if (!SAVE.denSys[id]) { SAVE.denSys[id] = 1; if (id !== 'haven') setTimeout(() => say('sys_' + id, true), 4500) } } // Denise's first look at a new system
  GAME.mineXP = 0; GAME.raid = null; // a fresh system: mining pays a little XP again
  evClear(); evT = 75;
  clearShips();
  buildSystem(id);
  SAVE.sys = id; save();
  GAME.leash = null; GAME.capPartsFor = null; GAME.battle = null; wsClear(); GAME.swarm = null; GAME.onShieldsDown = GAME.onReactorOpen = GAME.onCapDie = null; /* (Dec 13) the last fleet battle's hooks no longer fire for warships elsewhere */ GAME.encT = rnd(70, 110); GAME.quietT = 45; GAME.fieldsDone = new Set();
  const sys = SYS[id];
  $('sysNm').textContent = sys.name;
  if (sys.battle) startBattle(false);
  // traders and patrols bring the lanes to life
  if (sys.battle) { ftClear(); VENDORS.length = 0 }
  if (!sys.battle) {
    spawnCaches(id);
    ftSpawn(id); spawnVendors(id); // far traffic (instanced stand-ins that turn into real ships near you) and junk dealers (Dec 12)
  }
  if (TRIM && !GAME.hangar && gfxMB() > GFX_BUDGET - 40) texTrim(scene); // a new system near the budget: let go of what the last one drew and this one does not
  return CUR;
}
function aiMul(fac) { return (fac === 'pir' ? .55 : fac === 'dom' ? .7 : .8) * [.8, 1, 1.15][SAVE.set.diff] }
// First flight raid (Dec 13, Jacob: "we come straight out and everyone is dead. it needs to be a smoother first fight"): Haven's guns
// used to shoot the weakened raiders down during the opening film. Now the raid comes in two parts that only you fight: one raider
// to learn on, then two more once it is down. Station guns hold fire at them (see i_loop.js)
function tutRaid(center, n) { const raid = spawnPack(center, n, 'pir', 'tut', .25); for (const r of raid) { r.def = Object.assign({}, r.def); r.hp = r.hpMax = r.hp * .9; r.sh = r.shMax = r.sh * .8; r.misN = 0 } return raid } // no missiles on the first flight; nearly full strength so each one is a real dogfight (was 60% hull, 50% shields)
/* Batch 4 (Dec 21), factions you can read at a glance: a crew is a named outfit inside a faction, with its own ships and livery. It fights,
   pays and counts for standing exactly as its faction does; only the hulls, paint and name change. Promised by the system notes:
   Harrow is Red Fang country, and Dominion scouts keep probing the Vigil Array. */
const CREWS = {
  fang: { name: 'Red Fang', ships: [['spitfire', 'spitfire_red'], ['zenith', 'zenith_red'], ['insurgent', 'insurgent_red'], ['reaper']], banner: ['Red Fang Mercenaries Inbound', 'Hired guns. They do not take prisoners'] },
  scout: { name: 'Dominion Scout', ships: [['wraith'], ['wraith'], ['zenith', 'zenith_red']], banner: ['Dominion Scouts Inbound', 'They are mapping the Array. Stop them reporting home'] },
};
const crewOf = id => id === 'harrow' ? 'fang' : id === 'vigil' ? 'scout' : null;
function spawnPack(center, n, fac, tag, skill, crew) {
  const out = [], C = crew && CREWS[crew];
  for (let i = 0; i < n; i++) {
    const [t, tx] = pick(C ? C.ships : FAC[fac].ships);
    const s = spawnShip({ mul: aiMul(fac), type: t, tex: tx, fac, pos: center.clone().add(V3(rnd(-250, 250), rnd(-80, 80), rnd(-250, 250))), look: PLAYER ? PLAYER.pos : center, skill: skill ?? rnd(.35, .7), tag, bounty: fac === 'pir' ? 200 : 300, name: (C ? C.name : FAC[fac].name) + ' ' + SHIPS[t].cls }); if (C) s.crew = crew;
    s.home = center.clone(); s.state = 'attack'; out.push(s);
  }
  return out;
}

// ================= fleet battle (Battlefront style) =================
// the Tyrant holds the Frontline until the story sinks it; after that another Dominion warship takes its place each time
const capShort = () => (SAVE.story || 0) <= 7 || GAME.mode !== 'camp' ? 'Tyrant' : ['Despot', 'Overseer', 'Zealot', 'Warden'][(SAVE.done || 0) % 4];
function startBattle(solo) {
  const B = GAME.battle = { solo, phase: 0, ally: null, foe: null, kills: 0, deaths: 0, score: 0, won: false, t: 0, waveT: 0, foeShort: 'Tyrant' };
  const sm = !solo && SAVE.mission && SAVE.mission.kind === 'assault' ? SAVE.mission : null; // a contract or story chapter always gets its battle, even right after a win
  const foeName = sm && sm.foe ? sm.foe : 'Dominion Warship ' + capShort(), foeShort = sm && sm.short ? sm.short : capShort();
  B.foeShort = foeShort;
  if (!solo && !sm && GAME.frontWon && performance.now() - GAME.frontWon < 600000) { B.won = true; B.quiet = true; B.ally = buildCap({ team: 0, pos: V3(0, 0, -2600), look: V3(0, 0, 0), name: 'Resolute' }); return }
  B.ally = buildCap({ team: 0, pos: V3(-300, -150, -2700), look: V3(0, -150, 2700), name: 'CNS Resolute' });
  B.foe = buildCap({ team: 1, pos: V3(300, 150, 2700), look: V3(-300, 150, -2700), name: foeName, short: foeShort, model: foeShort === 'Requiem' ? 'Requiem' : null, len: foeShort === 'Requiem' ? 1100 : 0 }); // (Dec 13) the flagship Requiem is its own Meshy hull
  if (sm && sm.tough) for (const pt of B.foe.parts) { pt.hp *= sm.tough; pt.hpMax *= sm.tough } // a flagship takes more killing
  if (sm && sm.wing) for (let i = 0; i < 3; i++) { const s = spawnShip({ mul: aiMul('coal'), type: 'corsair', fac: 'coal', pos: V3(-700 + i * 90, -60, -2300 - i * 60), look: V3(0, 0, 2000), skill: .7, bounty: 0, name: sm.wing }); s.state = 'attack'; s.spd = 80 } // old enemies on your side for one fight
  GAME.leash = { c: V3(0, 0, 0), r: 4800 };
  for (let i = 0; i < 6; i++) spawnFighter(0); for (let i = 0; i < 8; i++) spawnFighter(1);
  GAME.onShieldsDown = c => { if (c.team === 1) { B.phase = 1; banner('Shields Down', 'Break its hull to half to open the reactor. Hit the hangar to stop its fighters'); say('shields_down', true); setObj() } };
  GAME.onReactorOpen = c => { if (c.team === 1) { banner('Reactor Exposed', 'Its guns are firing faster. Go for the reactor at the stern'); setObj() } };
  GAME.onCapDie = (c, by) => {
    if (c.team === 1) {
      B.won = true; GAME.frontWon = performance.now(); setObj();
      B.winT = CAP_DIE_T + 7; // after the cascade, the blast and its aftershocks (Reactor Critical shows first; was + 3.5, which cut the blast off)
      for (const s of SHIPS_LIVE) if (s.fac === 'dom') { s.tgt = null; s.wp = c.pos.clone().add(V3(0, 0, 8000)); s.vcap = 160 }
      setTimeout(() => { for (const s of [...SHIPS_LIVE]) if (s.fac === 'dom') killShip(s, null) }, 7000);
      const pay = B.solo ? 0 : 15000 * CR; if (pay) { SAVE.cash += pay; feed(`<b>+${fmt(pay)} cr</b> Fleet victory`) }
      if (SAVE.mission && SAVE.mission.kind === 'assault') completeMission();
      save();
      if (B.solo) setTimeout(() => battleResults(true), (CAP_DIE_T + 9) * 1000); // let the death throes, the break-up and the shockwave play out first
    }
  };
}
function spawnFighter(team) {
  const B = GAME.battle, cap = team === 0 ? B.ally : B.foe; if (!cap || !cap.alive || cap.dying) return;
  const fac = team === 0 ? 'coal' : 'dom', [t, tx] = pick(FAC[fac].ships);
  capWorld(cap, cap.hangar, _v1);
  const s = spawnShip({ mul: aiMul(fac), type: t, tex: tx, fac, pos: _v1.clone().add(V3(rnd(-40, 40), -20, rnd(-40, 40))), look: V3(rnd(-500, 500), rnd(-300, 300), 0), skill: team === 1 ? rnd(.4, .8) : rnd(.45, .75), bounty: team === 1 ? 250 : 0, name: FAC[fac].name + ' ' + SHIPS[t].cls });
  s.state = 'attack'; s.spd = 80;
  return s;
}
function updBattle(dt) {
  const B = GAME.battle; if (!B || B.quiet) return;
  B.t += dt; B.waveT -= dt;
  if (B.winT > 0 && (B.winT -= dt) <= 0) { banner(`${B.foeShort} Destroyed`, 'The Dominion fleet is falling back'); say('cruiser_kill', true) } // on game time, after the cascade and the blast
  if (B.waveT <= 0) {
    B.waveT = 3.5;
    const a = SHIPS_LIVE.filter(s => s.team === 0 && !s.player).length, f = SHIPS_LIVE.filter(s => s.fac === 'dom').length;
    if (a < 6) spawnFighter(0); if (f < (B.won ? 0 : B.foe && B.foe.parts.some(p => p.kind === 'hangar' && !p.alive) ? 2 : 8 + SAVE.set.diff)) spawnFighter(1); // hangar gone: only stragglers
  }
}
function battleResults(won) {
  const B = GAME.battle;
  dialog(won ? 'Victory' : 'Battle Over', `<div class="kv"><span>Fighters destroyed</span><b>${B.kills}</b></div><div class="kv"><span>Ship parts destroyed</span><b>${B.parts || 0}</b></div><div class="kv"><span>Times shot down</span><b>${B.deaths}</b></div><div class="kv"><span>Score</span><b class="am">${fmt(B.score)}</b></div>`,
    [['Fight Again', 'am', () => startMode('battle')], ['Title', 'alt', () => toTitle()]]);
}

// ================= kills and rewards =================
function onKill(s) {
  const B = GAME.battle; let pay = (s.bounty || 150) * CR;
  if (GAME.mode === 'battle') { pay = 0; B.kills++; B.score += 100 }
  else if (B) { B.kills++ }
  SAVE.kills++;
  if (pay) { SAVE.cash += pay; feed(`<b>+${pay} cr</b> ${s.name} destroyed`) } else feed(`<b>+100</b> ${s.name} destroyed`);
  repKill(s); heroPts(s.isAce ? 250 : 100);
  denKill(); gainXP(s.isAce ? 150 : s.fac === 'dom' ? 40 : 25);
  if (s.tag === 'mis') checkMission();
  if (GAME.tgt === s) GAME.tgt = null;
  save();
}
function onPartKill(pt) {
  if (pt.kind !== 'shield' && pt.kind !== 'reactor') say('sub_kill');
  const B = GAME.battle; const nm = partName(pt); // (Dec 19) flak guns and beams read "undefined destroyed"
  const pts = pt.kind === 'reactor' ? 2000 : pt.kind === 'shield' ? 600 : 300;
  if (B) { B.parts = (B.parts || 0) + 1; B.score += pts; heroPts(pts / 2) } gainXP(pts / 5);
  if (GAME.mode === 'camp') { SAVE.cash += pts * CR; feed(`<b>+${fmt(pts * CR)} cr</b> ${nm} destroyed`) } else feed(`<b>+${pts}</b> ${nm} destroyed`);
  setObj();
}
function playerDied(by) {
  boom(PLAYER.pos, 3, true); addTrauma(1); buzz(60);
  if (GAME.plFall) { GAME.plFall = null; banner('Burned Up', 'Pulled into the planet') }
  GAME.deadT = 2.4; HUDS.dmgFlash = 1; say('death', true); if (by && by.isAce) SAVE.nem = 1;
  if (GAME.battle) GAME.battle.deaths++;
  PLAYER.cruise = 0; GAME.lane = null; GAME.ap = null;
}
/* ================= planet re-entry (Jacob, Dec 20: "play a warning when getting to close to planets, and then when you get to close make the
   planet destroy you by pulling you into it. make the cinematic look like the ship is being pulled down to the planet and destroyed in the atmosphere")
   Inside PL_WARN planet radii the alarm sounds and the HUD flashes, faster the closer you get. Inside PL_GRAB gravity takes the ship: the
   controls go, the nose drops, the camera pulls up and back to watch it fall, the hull heats into a plasma sheath with a fire trail, it starts
   breaking up in the air, and it is gone before it reaches the ground. AI ships still level off above the air (the ship motion step). */
const PL_WARN = 1.28, PL_GRAB = 1.12; /* the Aurora side of the Solace gate was moved out from 1.15 to 1.46 radii for this */
let plAlarmT = 0;
const _pfA = V3(), _pfB = V3(), _pfC = V3(), _pfQ = new THREE.Quaternion(), _pfQ2 = new THREE.Quaternion(), _pfM = new THREE.Matrix4();
function updPlanet(dt) {
  const P = PLAYER, pl = CUR && CUR.sys && CUR.sys.planet;
  if (!P || !P.alive || !pl || GAME.mode === 'title' || GAME.dock || GAME.docked || GAME.jump) { HUDS.plWarn = 0; return }
  if (GAME.plFall) { HUDS.plWarn = 1; return }
  const d = P.pos.distanceTo(pl.pos), w = clamp((pl.r * PL_WARN - d) / (pl.r * (PL_WARN - PL_GRAB)), 0, 1);
  HUDS.plWarn = w; P.plWarn = w;
  if (w > 0) { plAlarmT -= dt; if (plAlarmT <= 0) { sfx('alarm', .3 + .35 * w, 1 + .25 * w); plAlarmT = 1.5 - 1.05 * w } } else plAlarmT = 0;
  if (d < pl.r * PL_GRAB) startPlanetFall(P, pl);
}
function startPlanetFall(P, pl) {
  GAME.plFall = { t: 0, pl, roll: 0, spin: rnd(.7, 1.1) * (M.random() < .5 ? -1 : 1), boomT: 0, cp: cam.position.clone(), mats: [] };
  P.cruise = 0; P.boosting = false; GAME.lane = null; GAME.ap = null; buzz(120);
  /* the hull heats: its own copies of the materials, so other ships of the same model stay cold */
  P.m.traverse(o => { if (o.isMesh && o.material && o.material.emissive && !o.userData.kit) { o.material = o.material.clone(); GAME.plFall.mats.push({ m: o.material, e: o.material.emissive.clone(), ei: o.material.emissiveIntensity }) } });
  sfx('whoosh', .8, .6); sfx('alarm', .7, .8); addTrauma(.3);
}
/* the ship motion step hands a falling player ship over to this: gravity, not the stick, moves it now */
function planetFallStep(s, dt) {
  const F = GAME.plFall, pl = F.pl; F.t += dt;
  const down = _pfA.copy(pl.pos).sub(s.pos), d = down.length(); down.divideScalar(d);
  s.vel.addScaledVector(down, (26 + 17 * F.t * F.t) * dt);
  const vn = s.vel.dot(down); _pfB.copy(s.vel).addScaledVector(down, -vn).multiplyScalar(M.exp(-dt * .5)); s.vel.copy(_pfB).addScaledVector(down, vn);
  s.spd = s.vel.length();
  /* the nose drops along the fall and the ship tumbles, slowly at first */
  const vd = _pfC.copy(s.vel).normalize(); F.roll += dt * F.spin * (.6 + F.t * .5);
  _pfQ.setFromUnitVectors(FWD, vd).multiply(_pfQ2.setFromAxisAngle(FWD, F.roll)); s.q.slerp(_pfQ, 1 - M.exp(-dt * 1.6));
  s.pos.addScaledVector(s.vel, dt);
  /* heat: from the moment it is caught, full once it is in the air */
  const air = clamp((pl.r * 1.09 - d) / (pl.r * .05), 0, 1), k = M.max(clamp((F.t - .3) / 2.4, 0, 1), air), L = s.l;
  for (const h of F.mats) { h.m.emissive.copy(h.e).lerp(_pfB.set(1, .42, .14), k * .85); h.m.emissiveIntensity = (h.ei || 1) + k * 2.2 }
  if (k > .02) {
    const lead = _pfB.copy(s.pos).addScaledVector(vd, L * .45), n = M.ceil(k * 4);
    for (let i = 0; i < n; i++) {
      /* plasma sheath: hot white-orange glow riding the leading face */
      emit(_pfA.copy(lead).add(V3(rnd(-.3, .3) * L, rnd(-.3, .3) * L, rnd(-.3, .3) * L)), V3().copy(s.vel), .09, L * (.35 + .5 * k), L * (.6 + .8 * k), [1.7, 1.15 + .3 * k, .7], .7 * k, 0);
      /* fire trail: textured flame puffs left behind as the ship falls through them */
      emit(_pfA.copy(s.pos).add(V3(rnd(-.4, .4) * L, rnd(-.4, .4) * L, rnd(-.4, .4) * L)), V3().copy(s.vel).multiplyScalar(rnd(.35, .7)), rnd(.35, .8), L * .3 * k, L * (1 + 1.4 * k), [1, rnd(.45, .65), .25], 1, 1.2, FIRE());
    }
    if (M.random() < k * dt * 6) emit(s.pos, V3().copy(s.vel).multiplyScalar(.2), rnd(2, 3.2), L * .6, L * 2.4, [.22, .2, .19], .45 * k, .8, SMOKE());
    if (M.random() < k * dt * 10) sparks(lead, [1, .62, .3], 4);
    addTrauma(dt * .9 * k);
  }
  /* breaking up: hull pieces blow off in the air, then it goes */
  if (air > .3 || F.t > 3.6) {
    if (!F.brk) { F.brk = 1; sfx('breakup', .9, 1); sfx('hull', .7, .8) }
    F.boomT -= dt; if (F.boomT <= 0) { F.boomT = rnd(.22, .42); boom(_pfA.copy(s.pos).add(V3(rnd(-.4, .4) * L, rnd(-.4, .4) * L, rnd(-.4, .4) * L)), .5, false); debris(s.pos, s.vel, s.m); sfx('boom', .5, rnd(.8, 1.1), s.pos) }
  }
  if (d < pl.r * 1.03 || F.t > 6.2) { for (let i = 0; i < 6; i++) debris(s.pos, s.vel, s.m); s.hp = 0; s.sh = 0; killShip(s, { planet: 1 }) }
}
/* the fall camera: pulls up and back from the ship, looking down past it at the planet */
function updFallCam(dt) {
  const F = GAME.plFall, P = PLAYER, pl = F.pl;
  const up = _pfA.copy(P.pos).sub(pl.pos).normalize(), vd = _pfB.copy(P.vel).addScaledVector(up, -P.vel.dot(up));
  if (vd.lengthSq() < 1) vd.set(1, 0, 0).addScaledVector(up, -up.x); vd.normalize();
  const L = P.l, pull = 1 + M.min(F.t, 4) * .55;
  _pfC.copy(P.pos).addScaledVector(up, L * 2.6 * pull).addScaledVector(vd, -L * 3.2 * pull);
  F.cp.lerp(_pfC, 1 - M.exp(-dt * 2.2)); F.cp.addScaledVector(P.vel, dt);
  cam.position.copy(F.cp);
  _pfC.copy(P.pos).addScaledVector(up, -L * 1.5);
  _pfM.lookAt(cam.position, _pfC, up); cam.quaternion.setFromRotationMatrix(_pfM);
}
function afterDeath() {
  if (GAME.mode === 'battle') {
    if (GAME.battle && GAME.battle.won) return;
    const c = GAME.battle && GAME.battle.ally;
    if (c && c.alive && !(c.dying > 0)) { capWorld(c, V3(0, -c.h * .5 - 220, c.L * .2), _v1); spawnPlayer(_v1.clone(), _v1.clone().add(V3(0, 0, 3000)), 60); banner('Back In The Fight', 'Launching from the Resolute') } // well clear of the hull
    else { _v1.copy(PLAYER.pos).add(V3(rnd(-400, 400), 600, -2200)); spawnPlayer(_v1.clone(), PLAYER.pos.clone(), 60); banner('Back In The Fight', 'A fresh ship, warped in') } // no carrier left to launch from
    setTimeout(() => say('respawn', true), 800); return;
  }
  const lost = SAVE.set.diff === 0 ? 0 : M.round(SAVE.cash * .05);
  dialog('Ship Destroyed', `<p>Your escape pod made it back to <b>${stationName(SAVE.st)}</b>.</p>${lost ? `<p class="mut">Ship recovery fee: <span class="am">${fmt(lost)} cr</span></p>` : '<p class="mut">Easy mode: no recovery fee.</p>'}`,
    [['Respawn', 'am', () => { SAVE.cash -= lost; save(); respawnAtStation() }]]);
}
function stationName(id) { for (const k in SYS) for (const s of SYS[k].stations) if (s.id === id) return s.name; return 'Haven Station' }
function stationSys(id) { for (const k in SYS) for (const s of SYS[k].stations) if (s.id === id) return k; return 'haven' }
function respawnAtStation() {
  const sid = SAVE.st, sys = stationSys(sid);
  loadScreen({ k: 'Escape Pod Recovered', sys, s: stationName(sid), min: 1.6 }, () => { enterSystem(sys); openStation(CUR.stations.find(s => s.st.id === sid) || CUR.stations[0]) });
}

// ================= missions =================
function genMissions(stId) {
  const sys = stationSys(stId), list = [];
  const near = [sys, ...SYS[sys].gates.map(g => g.to)].filter(k => !SYS[k].battle);
  const seed = (SAVE.done * 7 + stId.length) | 0;
  const r = (i) => { const x = M.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - M.floor(x) };
  for (let i = 0; i < 2; i++) {
    const k = near[M.floor(r(i) * near.length)], S = SYS[k], f = S.fields.length && r(i + 5) < .6 ? S.fields[M.floor(r(i + 9) * S.fields.length)] : null;
    const pos = f ? f.pos.clone().add(V3(f.r * .6, 0, 0)) : V3((r(i + 2) - .5) * 18000, (r(i + 3) - .5) * 1200, (r(i + 4) - .5) * 18000);
    const n = 2 + M.floor(r(i + 7) * 3) + (SAVE.done > 4 ? 1 : 0), risk = n <= 2 ? 'Low' : n <= 3 ? 'Medium' : 'High';
    const who = pick(['Red Fang', 'Ash Riders', 'Void Jackals', 'Black Comet Gang', 'The Rust Kings']);
    list.push({ id: 'b' + SAVE.done + i, kind: 'bounty', sys: k, pos: { x: pos.x, y: pos.y, z: pos.z }, n, reward: CR * (1200 + n * 700 + (k !== sys ? 1500 : 0)), risk, title: `Bounty: ${who}`, desc: `${n} ${who} fighters are hiding ${f ? 'in the ' + f.name : 'in deep space'} of the ${S.name} system. Wipe them out.` });
  }
  const story = storyMission(); const extra = extraMissions(stId, r);
  list.length = 1; // keep one bounty
  list.push({ id: 'pat' + SAVE.done, kind: 'patrol', sys, pts: [0, 1, 2].map(i => { const a = r(i + 20) * TAU, d = 4000 + r(i + 30) * 6000; return { x: M.cos(a) * d, y: (r(i + 40) - .5) * 600, z: M.sin(a) * d } }), n: 3, reward: CR * (2600), risk: 'Medium', title: 'Patrol Run', desc: `Fly three nav points in the ${SYS[sys].name} system and deal with anything waiting there.` });
  list.push({ id: 'as' + SAVE.done, kind: 'assault', sys: 'front', reward: CR * (15000), risk: 'Extreme', title: `Fleet Assault: ${capShort()}`, desc: `Join the battle in the Frontline system. Destroy the ${capShort()}'s four shield generators, break its hull to half, then destroy its reactor.` });
  // (Batch 3) the station's own supply run and any rare run always show; the rest are drawn from the pool
  const pins = extra.filter(m => m.pin), pool = [...list.slice(1), ...extra.filter(m => !m.pin)].sort((a, b) => r(a.id.length + b.reward) - .5); const out = [list[0], ...pins, ...pool.slice(0, pins.length > 1 ? 2 : 3)];
  return story ? [story, ...out] : out;
}
function missionPos(m) { const q = mpos(m); if (q) return q; if (m.kind === 'patrol') { const p = m.pts[M.min(m.step || 0, 2)]; return V3(p.x, p.y, p.z) } if (m.kind === 'assault') return V3(0, 150, 2400); return V3(m.pos.x, m.pos.y, m.pos.z) }
function acceptMission(m) {
  if (m.load && cargoCap() - cargoUsed() < m.load) { banner('Not Enough Room', `This job needs ${fmtT(m.load)} free in your hold. Sell or drop some cargo first`); sfx('alert', .4, .7); return false }
  SAVE.mission = Object.assign({}, m, { step: 0, spawned: false });
  // the story charts its own jump holes, and its fortress is always standing
  if (m.story !== undefined) { storyFind(m.story); if (m.kind === 'raid' && SAVE.bases) delete SAVE.bases[m.base] }
  if (m.kind === 'deliver') banner('Package Loaded', 'Deliver it by docking at ' + stationName(m.to));
  if (m.kind === 'haul') banner('Freight Loaded', `${fmtT(m.load)} of ${COM[m.k].n} for ${stationName(m.to)}`);
  if (m.kind === 'rare') banner('Rare Cargo Aboard', `${m.item} for ${stationName(m.to)}. The clock is running`); save(); setObj(); sfx('alert', .5); if (m.story !== undefined) storyScene(m.story, 'start'); else say('mission', true) }
// a story chapter's warship (m.ws): it must be sunk before the chapter is done
const misLeft = () => SHIPS_LIVE.some(s => s.tag === 'mis') || wsLeft('mis');
function misWarship(m, pos) { if (!m.ws || m.wsUp) return; m.wsUp = 1; const k = m.ws; spawnWarship(k.k, pos, PLAYER.pos.clone(), { tag: 'mis', short: k.short, tough: k.tough }); setTimeout(() => banner('Warship Inbound', `${WS_KIND[k.k].name} ${k.short}`), 2600) }
function checkMission() {
  const m = SAVE.mission; if (!m) return;
  if (m.kind === 'bounty' || (m.kind === 'patrol' && m.step >= 2)) { if (!misLeft()) completeMission() }
}
function completeMission() {
  const m = SAVE.mission; if (!m) return; repAdd(m.kind === 'escort' || m.kind === 'deliver' || m.kind === 'pod' || m.kind === 'supply' || m.kind === 'haul' || m.kind === 'rare' ? { trd: 6, coal: 2 } : { coal: 5, trd: 1 }); SAVE.cash += m.reward; SAVE.done++; SAVE.mission = null; gainXP(m.reward / 5 / CR);
  if (m.story !== undefined) setTimeout(() => storyScene(m.story, 'end'), 1400);
  if (m.story !== undefined && m.story === SAVE.story) { SAVE.story++; storyFind(SAVE.story); const A = ACTS[actOf(m.story)], actEnd = m.story === A[2], last = SAVE.story >= STORY.length;
    setTimeout(() => banner(actEnd ? `${A[0]} Complete` : m.story === 0 ? 'Prologue Complete' : `Chapter ${m.story} Complete`, actEnd || last ? A[3] : `Next: ${STORY[SAVE.story].t}`), 3200) }
  save();
  banner('Mission Complete', `+${fmt(m.reward)} credits`); sfx('alert', .6); setObj(); if (m.story === undefined) say('mission_done', true);
  GAME.ap = null; if (GAME.wp && GAME.wp.kind === 'mis') GAME.wp = null;
}
function updMission(dt) {
  const m = SAVE.mission; if (!m || !PLAYER || !PLAYER.alive || m.sys !== CUR.id) return;
  const p = missionPos(m), d = p.distanceTo(PLAYER.pos);
  if (m.kind === 'bounty' && !m.spawned && d < 2600) { m.spawned = true; spawnPack(p, m.n, m.fac || 'pir', 'mis'); say('hostile', true); banner('Targets Located', m.title.replace('Bounty: ', '')) }
  if (m.kind === 'bounty' && m.spawned && !SHIPS_LIVE.some(s => s.tag === 'mis')) completeMission();
  if (m.kind === 'patrol' && d < 800) {
    if (m.step < 2) { m.step++; sfx('click', .5); banner('Nav Point Clear', `Nav point ${m.step + 1} of 3`); setObj(); say('nav') }
    else if (!m.spawned) { m.spawned = true; spawnPack(p.clone().add(V3(500, 0, 500)), m.n, m.fac || 'pir', 'mis'); say('ambush', true); banner('Ambush!', 'Clear the area'); misWarship(m, p.clone().add(V3(-1400, 300, 1800))) }
  }
}

// ================= lanes and gates =================
function laneCheck() {
  const p = PLAYER.pos, fw = fwdOf(PLAYER, _v4);
  for (const L of CUR.lanes) {
    for (const dir of [1, -1]) {
      const n = L.rings.length;
      for (let i = 0; i < n - 1; i++) {
        const ring = dir > 0 ? L.rings[i] : L.rings[n - 1 - i];
        if (p.distanceToSquared(ring) > 60 * 60) continue;
        const ld = _v2.copy(L.dir).multiplyScalar(dir); if (fw.dot(ld) < .4) continue;
        const along = dir > 0 ? i / (n - 1) * L.len : (1 - (n - 1 - i) / (n - 1)) * L.len;
        GAME.lane = { L, dir, s: dir > 0 ? along : L.len - along, v: PLAYER.spd, t: 0 };
        sfx('lane', .9); say('lane'); Music.set('epic'); GAME.mood = 'epic'; addTrauma(.35); buzz(25);
        PLAYER.cruise = 0; banner(L.ln.name, 'Trade lane engaged'); return;
      }
    }
  }
}
function updLane(dt) {
  const G = GAME.lane, L = G.L, P = PLAYER;
  G.t += dt; G.v = M.min(2600, G.v + dt * 1500); G.s += G.v * dt;
  const ld = _v2.copy(L.dir).multiplyScalar(G.dir), start = G.dir > 0 ? L.ln.a : L.ln.b;
  P.pos.copy(start).addScaledVector(ld, G.s);
  _q1.setFromUnitVectors(FWD, ld); P.q.slerp(_q1, 1 - M.exp(-dt * 4));
  P.vel.copy(ld).multiplyScalar(G.v); P.spd = G.v;
  if (PRESS.has('ctx') || G.s > L.len - 200) exitLane(G.s > L.len - 200);
}
function exitLane(end) {
  const P = PLAYER, ld = _v2.copy(GAME.lane.L.dir).multiplyScalar(GAME.lane.dir);
  P.spd = P.def.spd; P.vel.copy(ld).multiplyScalar(P.spd); GAME.lane = null; GAME.moodHold = 3;
  sfx('whoosh', .6); banner(end ? 'Lane Exit' : 'Lane Disengaged', ''); addTrauma(.2); say('lane_exit');
}
function gateCheck() {
  for (const G of CUR.gates) {
    if (G.gt.hole && !holeFound(G.gt) && PLAYER.pos.distanceTo(G.gt.pos) < 1800) { SAVE.found = SAVE.found || {}; SAVE.found[G.gt.from + '>' + G.gt.to] = 1; save(); banner('Jump Hole Discovered', `It leads to ${SYS[G.gt.to].hidden && !SAVE.found[G.gt.to] ? 'somewhere uncharted' : SYS[G.gt.to].name}`); say('ev_hole', true); sfx('vortex', .5, 1.4) }
    if (PLAYER.pos.distanceToSquared(G.gt.pos) < 140 * 140) {
      const v = _v1.copy(PLAYER.vel).normalize(); if (M.abs(v.dot(G.n)) < .3) continue;
      startJump(G.gt.to, G.gt.name); return;
    }
  }
}
function startJump(to, name) {
  SAVE.found = SAVE.found || {}; SAVE.found[to] = 1; const back = SYS[to].gates.find(g => g.to === CUR.id); if (back && back.hole) SAVE.found[to + '>' + CUR.id] = 1; const fw = SYS[CUR.id].gates.find(g => g.to === to); if (fw && fw.hole) SAVE.found[CUR.id + '>' + to] = 1;
  GAME.jump = { to, t: 0, built: false }; GAME.ap && GAME.ap.sys === CUR.id && (GAME.ap = null);
  sfx('vortex', 1); Music.set('epic'); GAME.mood = 'epic'; buzz(40); say('jump', true);
  $('hyS').textContent = 'Jumping To'; $('hyB').textContent = SYS[to].name; ldsPre(to);
}
function updJump(dt) {
  const J = GAME.jump; J.t += dt; const P = PLAYER;
  tunnel.visible = true; tunnel.material.uniforms.a.value = M.min(1, J.t / 1.2) * (J.built ? M.max(0, 1 - (J.t - 2.2) / 1.4) : 1);
  tunnel.material.uniforms.t.value += dt * (2 + J.t * 2);
  if (!J.built && !J.ld) { P.spd += dt * 900; P.vel.copy(fwdOf(P, _v1)).multiplyScalar(P.spd); P.pos.addScaledVector(P.vel, dt); $('hyper').classList.toggle('on', J.t > .6) }
  if (!J.built && J.t > 1.4 && !J.ld) { // the loading screen covers the build (Dec 19); the tunnel's tail plays out once it lifts
    J.ld = true; const from = CUR.id, fw = SYS[from].gates.find(g => g.to === J.to), first = !(SAVE.denSys && SAVE.denSys[J.to]);
    loadScreen({ k: fw && fw.hole ? 'Through The Jump Hole To' : 'Jumping To', sys: J.to, s: first && GAME.mode === 'camp' ? 'First Visit' : '', min: 1.6 }, () => {
      enterSystem(J.to); const g = CUR.gates.find(x => x.gt.to === from) || CUR.gates[0];
      spawnPlayer(g.gt.pos.clone().addScaledVector(g.n, 160), g.gt.pos.clone().addScaledVector(g.n, 2000), 420); vendorAtGate(g);
      $('hyper').classList.remove('on');
    }, () => {
      if (GAME.jump !== J) return;
      J.built = true; J.t = 2.2;
      if (SYS[J.to].battle && GAME.battle && !GAME.battle.quiet) { setTimeout(() => say('hostile', true), 1800) }
      setObj();
    });
  }
  if (J.ld && !J.built) { P.vel.set(0, 0, 0); return } // hold still behind the loading screen
  if (J.built) { P.spd = M.max(P.def.spd, P.spd - dt * 200); P.vel.copy(fwdOf(P, _v1)).multiplyScalar(P.spd); P.pos.addScaledVector(P.vel, dt) }
  if (J.built && J.t > 3.6) { GAME.jump = null; tunnel.visible = false; $('hyper').classList.remove('on'); GAME.moodHold = 6; banner(SYS[CUR.id].name + ' System', SYS[CUR.id].desc.split('.')[0]) }
}
// hyperspace tunnel around the camera
const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 1600, 32, 1, true), new THREE.ShaderMaterial({
  side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  uniforms: { t: { value: 0 }, a: { value: 0 } },
  vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float t,a;float h(float x){return fract(sin(x*91.3)*437.5);}void main(){float c=floor(vU.x*220.);float fx=fract(vU.x*220.);float sp=.6+h(c)*1.6;float y=fract(vU.y*2.+t*sp+h(c+3.));float s=smoothstep(.0,.04,y)*smoothstep(.22,.02,y)*step(.55,h(c+7.))*smoothstep(.5,.1,abs(fx-.5));vec3 col=mix(vec3(.35,.65,1.),vec3(1.,.7,.35),h(c+11.))*s*2.6+vec3(.04,.08,.2)*.5;gl_FragColor=vec4(col*a,a*.55*s+a*.08);}`,
}));
tunnel.rotation.x = M.PI / 2; tunnel.visible = false; tunnel.frustumCulled = false; cam.add(tunnel);
// cruise engine streaks (Jacob, Dec 12): a wider, fainter cousin of the jump tunnel, so cruise reads as real speed. One draw while cruising, none otherwise
const cruiseFx = new THREE.Mesh(new THREE.CylinderGeometry(52, 34, 1400, 24, 1, true), tunnel.material.clone());
cruiseFx.material.uniforms = { t: { value: 0 }, a: { value: 0 } }; cruiseFx.rotation.x = M.PI / 2; cruiseFx.position.z = -300; cruiseFx.visible = false; cruiseFx.frustumCulled = false; cam.add(cruiseFx);
let cruiseA = 0;
function updCruiseFx(dt) {
  const P = PLAYER, on = P && P.alive && !GAME.jump && !GAME.lane && GAME.mode !== 'title' ? (P.cruise === 2 && P.spd > P.cruiseSpd * .85 ? 1 : 0) : 0; // only at full cruise speed (toned down Dec 12)
  cruiseA += (on - cruiseA) * (1 - M.exp(-dt * (on > cruiseA ? 2.5 : 5)));
  cruiseFx.visible = cruiseA > .01; if (!cruiseFx.visible) return;
  const u = cruiseFx.material.uniforms; u.a.value = cruiseA * .14; u.t.value += dt * (.6 + cruiseA * 1.6);
}

// ================= docking =================
function nearStation() { if (!CUR) return null; let best = null, bd = 1100; for (const s of CUR.stations) { const d = s.dock.distanceTo(PLAYER.pos); if (d < bd) { bd = d; best = s } } return best }
function startDock(st) {
  if (repDockBlocked(st)) { say('denied', true); banner('Docking Refused', 'The Coalition Navy has marked you Hostile'); return }
  if (SHIPS_LIVE.some(s => s.team === 1 && s.pos.distanceTo(PLAYER.pos) < 1500)) { say('denied', true); banner('Docking Denied', 'Clear the hostiles first'); return }
  GAME.dock = { st, t: 0, stage: 0 }; GAME.ap = null; PLAYER.cruise = 0; sfx('click', .5); banner('Docking', st.st.name);
}
const DOCK_Q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(0, 0, -1));
function updDock(dt) {
  const D = GAME.dock, P = PLAYER, st = D.st; D.t += dt;
  if (D.stage === 0) { // quick cut: fade, then you're lined up on the runway with the tractor beam locked
    if (!D.cut) { D.cut = true; $('veil').classList.add('on'); setTimeout(() => {
      P.pos.copy(st.st.pos).add(V3(0, 80, 900)); P.q.copy(DOCK_Q); P.m.position.copy(P.pos); P.m.quaternion.copy(P.q); P.vel.set(0, 0, -120);
      D.stage = 2; D.v = 120; D.snap = true; st.beam.visible = true; sfx('tractor', .55, .8); sfx('cruiseon', .3, .6);
      $('veil').classList.remove('on') }, 260) }
  } else { // tractor beam: glides you down the centre line and into the tunnel
    const lz0 = P.pos.z - st.st.pos.z; D.v += ((lz0 > 290 ? 120 : clamp((lz0 - 60) * .5, 55, 120)) - D.v) * (1 - M.exp(-dt * 2.5));
    P.q.slerp(DOCK_Q, 1 - M.exp(-dt * 2.2)); // turn to face straight down the tunnel (-z)
    P.pos.x += (st.st.pos.x - P.pos.x) * (1 - M.exp(-dt * 1.6)); P.pos.y += (st.axisY - P.pos.y) * (1 - M.exp(-dt * 1.6));
    P.pos.z -= D.v * dt; P.vel.set(0, 0, -D.v); P.spd = D.v;
    P.m.position.copy(P.pos); P.m.quaternion.copy(P.q);
    // beam stretches from the mouth to the ship
    const lz = P.pos.z - st.st.pos.z, mz = 180; const len = M.max(1, lz - mz);
    st.beam.scale.set(1, len, 1); st.beam.position.set(0, 80, mz + len / 2); st.beam.material.uniforms.uT.value = D.t; st.beam.material.uniforms.uA.value = .38 + .06 * M.sin(D.t * 5);
    if (lz < 150) { if (!D.inT) { D.inT = true; sfx('whoosh', .45, .6) } }
    if ((lz < ST_MZ + 45 || D.skip) && !D.closing) { D.closing = true; loadScreen({ k: 'Docking At', sys: CUR.id, n: st.st.name, s: CUR.sys.name + ' System', min: 1.1, local: false }, () => { st.beam.visible = false; GAME.dock = null; openStation(st, true) }) } // the fade lifts after the hangar's first frame (its pictures go up to the graphics card in that frame)
  }
}
// docking port lights: chevrons chase inward, runway beacons ripple toward the mouth
function updPorts(t) {
  if (!CUR) return;
  for (const st of CUR.stations) {
    if (!st.chase || st.dock.distanceToSquared(cam.position) > 6000 * 6000) continue;
    const n = st.chase.length / 2;
    for (let i = 0; i < st.chase.length; i++) { const k = M.floor(i / 2), on = ((n - k + M.floor(t * 8)) % 6) === 0; st.chase[i].material.color.setRGB(on ? 2.6 : .5, on ? 1.9 : .35, on ? .6 : .1) }
    if (st.nav) for (const n of st.nav) n.m.visible = ((M.floor(t * 2) + n.i) % 4) !== 0 || n.i % 4 === 0 && M.floor(t * 2) % 2 === 0;
    for (const r of st.runway) { const on = ((7 - r.i + M.floor(t * 6)) % 8) < 2; r.m.material.color.setRGB(on ? .35 : .05, on ? 1.2 : .2, on ? 1.4 : .25) }
  }
}
// docking cinematic, three shots cut together like a film:
// 1) wide: the whole station with your ship small on the approach lane, 2) from the bay mouth, looking back down the runway as you come in,
// 3) tight behind you as you slide into the lit bay. Tap, click or press a key to skip.
function updDockCam(dt) {
  const D = GAME.dock, P = PLAYER, st = D.st, O = st.st.pos;
  if (!D.init) { D.init = 1; D.look = V3(); D.shot = -1; cineBars(true); show('hud', false); $('ctl').classList.add('off'); banner('Docking Clearance Granted', st.st.name + ' · tap to skip'); setTimeout(() => cv.addEventListener('pointerdown', () => { if (GAME.dock) GAME.dock.skip = 1 }, { once: true }), 400) }
  if (PRESS.has('ctx') || PRESS.has('pause') || PRESS.has('fire')) D.skip = 1;
  if (D.stage < 2) return; // the screen is fading; keep the last frame
  const lz = P.pos.z - O.z, shot = lz > 650 ? 0 : lz > 380 ? 1 : 2, R = (x, y, z, o = _v1) => o.set(x, y, z).add(O);
  const cut = shot !== D.shot; D.shot = shot;
  let fov;
  if (shot === 0) { // wide establishing shot, drifting slowly
    const k = (900 - lz) / 250; R(-150 + 40 * k, 150 - 20 * k, 1060 - 60 * k); _v2.copy(P.pos).lerp(R(0, 70, 60, _v3), .6); fov = 48; // over the lane: your ship heading in with the whole station ahead
  } else if (shot === 1) { // low beside the runway: the ship sweeps past the camera
    R(-300, 55, 600 - (650 - lz) * .35); _v2.copy(P.pos).lerp(R(0, 80, 100, _v3), .5); fov = 42; // low side angle: the ship crosses the frame with the station waiting in the background
  } else { // tight chase into the bay
    _v1.set(P.w * .3, P.h * 1.2 + 2, -(P.l * .75 + 5)).applyQuaternion(P.q).add(P.pos); _v2.copy(P.pos).lerp(st.bayPos, .35); fov = 56 + 14 * clamp((380 - lz) / 155, 0, 1); // close over the shoulder: the ship fills the lower frame as the bay swallows it
  }
  if (cut) { cam.position.copy(_v1); D.look.copy(_v2); cam.fov = fov } else { if (shot === 2) cam.position.copy(_v1); else cam.position.lerp(_v1, 1 - M.exp(-dt * 2)) /* the chase camera is locked to the ship so it never falls behind */; D.look.lerp(_v2, 1 - M.exp(-dt * (shot === 1 ? 9 : 4))) }
  cam.up.set(0, 1, 0); cam.lookAt(D.look); cam.fov += (fov - cam.fov) * (1 - M.exp(-dt * 3)); cam.updateProjectionMatrix();
}
// ----- mission intros: a few seconds of film before you take the stick (Jacob, Dec 10: "Void Ace starts literally in a dogfight") -----
// A shot list: each shot is { d: seconds, f: k => ({ p, l, fov }) } giving the camera position and look point for k = 0..1 through the shot.
// Cuts between shots are hard cuts, moves inside a shot are smoothed. The last shot ends on the chase camera's own spot, so the hand-off
// to flying is seamless. Your ship flies itself straight, nothing can damage you, and a tap, click or key skips it.
const ease = k => k * k * (3 - 2 * k);
function chaseSpot(P, o = V3()) { return o.set(0, P.h * 1.2 + 3, -(P.l * 1.9 + 8)).applyQuaternion(P.q).add(P.pos) }
function startIntro(shots, title, sub, done) {
  GAME.intro = { shots, t: 0, i: -1, look: V3(), done }; cineBars(true); show('hud', false); $('ctl').classList.add('off');
  if (title) setTimeout(() => { if (GAME.intro) banner(title, sub) }, 350);
  setTimeout(() => cv.addEventListener('pointerdown', () => { if (GAME.intro) GAME.intro.skip = 1 }, { once: true }), 500);
}
function updIntroCam(dt) {
  const I = GAME.intro; I.t += dt; if (PRESS.has('ctx') || PRESS.has('pause') || PRESS.has('fire')) I.skip = 1;
  let T = I.t, i = 0; while (i < I.shots.length && T > I.shots[i].d) { T -= I.shots[i].d; i++ }
  if (i >= I.shots.length || I.skip) return endIntro();
  const S = I.shots[i], r = S.f(clamp(T / S.d, 0, 1)), cut = i !== I.i; I.i = i;
  if (cut) { cam.position.copy(r.p); I.look.copy(r.l); cam.fov = r.fov } else { cam.position.lerp(r.p, 1 - M.exp(-dt * (S.lock ? 40 : 4))); I.look.lerp(r.l, 1 - M.exp(-dt * (S.lock ? 40 : 7))) }
  cam.up.set(0, 1, 0); cam.lookAt(I.look); cam.fov += (r.fov - cam.fov) * (1 - M.exp(-dt * 4)); cam.updateProjectionMatrix();
}
function endIntro() {
  const I = GAME.intro; GAME.intro = null; cineBars(false); show('hud', true); $('ctl').classList.toggle('off', !IS_TOUCH);
  snapCam(); // the last shot already sits on the chase spot, so this is invisible when the film plays out
  if (I && I.done) I.done();
}
// Fleet Battle: 1) close along your own warship, the Tyrant waiting far down the battle line, 2) push in on the Tyrant,
// 3) a fixed camera your fighter sweeps past, 4) settle in behind your ship and hand over
function battleIntro() {
  const B = GAME.battle, P = PLAYER, A = B.ally.pos.clone(), F = B.foe ? B.foe.pos.clone() : P.pos.clone().add(V3(0, 0, 5000));
  const dir = F.clone().sub(A).normalize(), side = V3(0, 1, 0).cross(dir).normalize(), up = V3(0, 1, 0), AL = B.ally.L || 470, FL = B.foe ? B.foe.L : 900;
  const fw = () => fwdOf(P, V3()); let fb = null;
  startIntro([
    { d: 2.3, f: k => ({ p: A.clone().addScaledVector(side, AL * .55).addScaledVector(up, AL * .12).addScaledVector(dir, -AL * .7 + AL * .5 * ease(k)), l: A.clone().addScaledVector(dir, AL * 1.6).lerp(F, .25), fov: 46 }) },
    { d: 2.0, f: k => ({ p: F.clone().addScaledVector(dir, -FL * (2.4 - .5 * ease(k))).addScaledVector(side, -FL * .7).addScaledVector(up, FL * .25), l: F, fov: 38 }) },
    { d: 2.0, lock: 1, f: k => { if (!fb) { const f = fw(); fb = P.pos.clone().addScaledVector(f, P.spd * 1.1 + 40).addScaledVector(V3(0, 1, 0).cross(f).normalize(), P.l * 1.6).add(V3(0, -P.h * .6, 0)) } return { p: fb, l: P.pos.clone().addScaledVector(fw(), P.l * .5), fov: 40 } } },
    { d: 1.6, lock: 1, f: k => { const e = ease(k), from = P.pos.clone().addScaledVector(fw(), -P.l * 3.5).add(V3(P.w * 1.2, -P.h * 1.2, 0)); return { p: from.lerp(chaseSpot(P), e), l: P.pos.clone().addScaledVector(fw(), 200 * e + 40), fov: 52 + 6 * e } } },
  ], 'Fleet Assault', 'Overload the Tyrant\'s shields, or take down its generators', () => say('hostile', true));
}
// First flight: Haven Station under attack, then pick you up on the pad as the raiders close in
function raidIntro(st, raid) {
  const P = PLAYER, S = st.st.pos, R = raid[0] ? raid[0].pos : P.pos.clone().add(V3(0, 0, 1500)), fw = () => fwdOf(P, V3());
  startIntro([
    { d: 2.4, f: k => ({ p: S.clone().add(V3(-700 + 120 * ease(k), 260, 1400)), l: S.clone().lerp(R, .45), fov: 44 }) },
    { d: 1.8, f: k => ({ p: R.clone().add(V3(160, 40, -260 + 60 * k)), l: R.clone().lerp(P.pos, .2), fov: 40 }) },
    { d: 1.7, lock: 1, f: k => { const e = ease(k), from = P.pos.clone().addScaledVector(fw(), P.l * 3).add(V3(P.w * 1.4, P.h, 0)); return { p: from.lerp(chaseSpot(P), e), l: P.pos.clone().addScaledVector(fw(), 160 * e), fov: 50 + 8 * e } } },
  ], 'Pirate Raid', IS_TOUCH ? 'Steer with your left thumb. Tap the screen to fire' : 'Steer with the mouse, click to fire', () => say('hostile', true));
}
// launch cinematic: a camera parked outside the bay watches you shoot out past it, then hands back to the chase camera
function updLaunchCam(dt) {
  const L = GAME.launchCam, P = PLAYER; L.t += dt;
  if (!L.init) { L.init = 1; L.pos = L.st.st.pos.clone().add(V3(-64, 128, 430)); L.look = P.pos.clone(); cam.position.copy(L.pos); cam.fov = 50; cineBars(true); show('hud', false) }
  L.look.lerp(P.pos, 1 - M.exp(-dt * 10)); cam.position.copy(L.pos); cam.up.set(0, 1, 0); cam.lookAt(L.look); cam.updateProjectionMatrix();
  if (L.t > 2.6 || P.pos.distanceTo(L.pos) > 700) { GAME.launchCam = null; cineBars(false); show('hud', true); snapCam() }
}
// ================= autopilot (Freelancer "Goto") =================
function sysPath(from, to) { // BFS over gates
  const prev = { [from]: null }, q = [from];
  while (q.length) { const k = q.shift(); if (k === to) break; for (const g of SYS[k].gates) if (!(g.to in prev) && (!g.hole || holeFound(g))) { prev[g.to] = k; q.push(g.to) } }
  if (!(to in prev)) return null; const path = []; let k = to; while (k) { path.unshift(k); k = prev[k] } return path;
}
function apNext() {
  const A = GAME.wp; if (!A) return null;
  if (A.sys !== CUR.id) { const path = sysPath(CUR.id, A.sys); if (!path) return null; const g = CUR.gates.find(x => x.gt.to === path[1]); return { pos: g.gt.pos, gate: g, label: g.gt.name } }
  const dest = A.pos, direct = PLAYER.pos.distanceTo(dest);
  if (direct > 4500) {
    let best = null, bc = direct;
    for (const L of CUR.lanes) for (const dir of [1, -1]) {
      const en = dir > 0 ? L.rings[0] : L.rings[L.rings.length - 1], ex = dir > 0 ? L.rings[L.rings.length - 1] : L.rings[0];
      const c = PLAYER.pos.distanceTo(en) + ex.distanceTo(dest) * 1 + L.len * .08;
      if (c < bc - 2500) { bc = c; best = { L, dir, en } }
    }
    if (best) { const ld = _v2.copy(best.L.dir).multiplyScalar(best.dir); const pre = best.en.clone().addScaledVector(ld, -260); const dPre = PLAYER.pos.distanceTo(pre); return { pos: dPre > 120 && PLAYER.pos.distanceTo(best.en) > 200 ? pre : best.en.clone().addScaledVector(ld, 100), lane: best, label: best.L.ln.name } }
  }
  return { pos: dest, label: A.label };
}

// ================= banners, feed, objective =================
let msgT = 0;
function banner(t, s) { const m = $('msg'); m.innerHTML = `${t}${s ? `<small>${s}</small>` : ''}`; m.classList.add('on'); msgT = 1.9 }
function feed(html) { const f = $('feed'), d = document.createElement('div'); d.innerHTML = html; f.prepend(d); while (f.children.length > 5) f.lastChild.remove(); setTimeout(() => d.remove(), 4200) }
function setObj() {
  const t = $('objT'), s = $('objS'), B = GAME.battle;
  if (GAME.mode === 'battle' || (B && !B.quiet && CUR && CUR.id === 'front')) {
    if (B.won) { t.textContent = 'Victory'; s.textContent = B.quiet ? 'The Dominion line is broken' : `The ${B.foeShort} is destroyed` }
    else if (B.phase === 0) { const n = B.foe.parts.filter(p => p.kind === 'shield' && p.alive).length; t.textContent = 'Fleet Assault'; s.textContent = B.foe.ovT > 0 ? 'Shields overloaded: hit the hull, the guns, the reactor' : `Overload the shields with fire, or destroy the generators (${n} left)` }
    else if (B.foe && !B.foe.rOpen) { t.textContent = 'Fleet Assault'; s.textContent = `Break the hull to open the reactor (hull ${M.round(B.foe.hull / B.foe.hullMax * 100)}%)` }
    else { t.textContent = 'Fleet Assault'; s.textContent = 'Destroy the reactor at the stern' }
    return;
  }
  const m = SAVE.mission;
  if (GAME.raid) { t.textContent = 'Station Under Attack'; s.textContent = `Defend ${GAME.raid.st.st.name}: ${GAME.raid.ships.filter(x => x.alive).length} raiders`; return }
  if (GAME.tut === 1) { t.textContent = 'Station Under Attack'; s.textContent = 'Shoot down the pirate raiders'; return }
  if (GAME.tut === 2) { t.textContent = 'Head Inside'; s.textContent = 'Fly to Haven Station and dock'; return }
  if (m) { const ms = mineSys(m); t.textContent = m.title; s.textContent = ms !== CUR.id ? `Travel to ${/^The /.test(SYS[ms].name) ? "" : "the "}${SYS[ms].name} system` : m.kind === 'patrol' ? `Nav point ${M.min(3, (m.step || 0) + 1)} of 3` : m.kind === 'assault' ? `Destroy the ${m.short || capShort()}` : m.kind === 'escort' ? (m.spawned ? 'Protect the convoy' : 'Meet the convoy') : m.kind === 'defend' ? (m.spawned ? `Hold out: wave ${m.wave || 1} of ${m.waves}` : 'Get to the station') : m.kind === 'ace' ? `Hunt down ${m.name}` : m.kind === 'deliver' ? 'Dock to deliver the package' : m.kind === 'pod' ? podHint() : m.kind === 'mine' ? ((SAVE.cargo[m.k] || 0) >= m.q ? 'Dock to deliver the ore' : `Mine ${COM[m.k].n}: ${SAVE.cargo[m.k] || 0} of ${m.q}`) : m.kind === 'supply' ? ((SAVE.cargo[m.k] || 0) >= m.q ? `Dock at ${stationName(m.st)} to deliver` : `Buy ${COM[m.k].n}${m.buy ? ' at ' + stationName(m.buy) : ''}: ${SAVE.cargo[m.k] || 0} of ${m.q}`) : m.kind === 'haul' ? `Dock at ${stationName(m.to)} to unload` : m.kind === 'rare' ? `Dock at ${stationName(m.to)}${m.left > 0 ? ` · ${M.floor(m.left / 60)}:${String(M.floor(m.left % 60)).padStart(2, '0')} left` : ' · late, half pay'}` : 'Destroy the targets'; return }
  t.textContent = SYS[CUR.id].name + ' System'; s.textContent = 'Free flight. Open the map to set a course.';
}
// nav beacon: a glowing ring and light pillar at the current waypoint
const beacon = new THREE.Group();
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(60, 2.4, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffbf3c).multiplyScalar(1.15), toneMapped: false, transparent: true, opacity: .75 })); beacon.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(44, 1.2, 6, 48), ring.material); beacon.add(ring2);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 900, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffbf3c).multiplyScalar(1.4), transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); beacon.add(beam);
  beacon.userData = { ring, ring2, beam }; beacon.visible = false; scene.add(beacon) }
function updWaypoint(dt) {
  const m = SAVE.mission;
  if (m && GAME.mode === 'camp' && (!GAME.wp || GAME.wp.kind === 'mis')) { const p = missionPos(m); if (!GAME.wp) GAME.wp = { sys: mineSys(m), pos: p, label: m.title, kind: 'mis' }; else { GAME.wp.pos.copy(p); GAME.wp.sys = mineSys(m); GAME.wp.label = m.kind === 'patrol' ? `Nav Point ${M.min(3, (m.step || 0) + 1)}` : m.title } }
  const w = GAME.wp, P = PLAYER;
  beacon.visible = !!(w && CUR && w.sys === CUR.id && P && P.alive && !GAME.jump && w.kind !== 'st' && w.kind !== 'gate' && w.kind !== 'lane');
  if (beacon.visible) {
    beacon.position.copy(w.pos); beacon.lookAt(P.pos);
    const t = performance.now() / 1000, u = beacon.userData; u.ring.rotation.z = t * .6; u.ring2.rotation.z = -t * .9; u.beam.rotation.x = 0; u.beam.quaternion.copy(beacon.quaternion).invert();
    const d = w.pos.distanceTo(P.pos); beacon.scale.setScalar(clamp(d / 3000, .6, 5));
  }
  if (w && P && P.alive && CUR && w.sys === CUR.id && w.kind !== 'mis' && !GAME.ap && w.pos.distanceTo(P.pos) < 380) { banner('Waypoint Reached', w.label); sfx('click', .5); GAME.wp = null }
}
function setWaypointToMission() { const m = SAVE.mission; if (!m) return; GAME.wp = { sys: mineSys(m), pos: missionPos(m), label: m.title, kind: 'mis' } }
