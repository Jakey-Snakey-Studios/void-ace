
// ================= music follows the action =================
function updMood(dt) {
  if (!Music.ready) return;
  let want = 'calm';
  if (GAME.mode === 'title') want = 'calm';
  else if (GAME.docked) want = GAME.hangar ? 'hangar' : 'calm';
  else {
    const P = PLAYER;
    let fight = false;
    if (P && P.alive) {
      for (const s of SHIPS_LIVE) if (s.team === 1 && (s.pos.distanceTo(P.pos) < 2300 || s.tgt === P)) { fight = true; break }
      if (MISSILES.some(k => k.tgt === P)) fight = true;
      const B = GAME.battle; if (B && !B.won && !B.quiet && P.pos.length() < 5500) fight = true;
    } else if (GAME.deadT > 0) fight = true;
    if (fight) GAME.combatT = 7; else GAME.combatT -= dt;
    GAME.moodHold = M.max(0, (GAME.moodHold || 0) - dt);
    if (GAME.lane || GAME.jump) want = 'epic';
    else if (GAME.combatT > 0) want = 'combat';
    else if (GAME.moodHold > 0) want = 'epic';
  }
  if (want !== GAME.mood || Music.mood !== want) { GAME.mood = want; Music.set(want) }
}

// ================= random encounters and pirate nests =================
// (Dec 15, Jacob: "spread out random encounters more") pirate packs, events (distress calls, convoys, derelicts, storms, warships) and station
// raids each ran on their own clock and could land on top of each other. Now they share one rule: nothing new starts while another one is
// going on or hostiles are close, and after one starts the next waits at least ENC_GAP seconds. Each clock also runs about half as fast.
// (Dec 19, Jacob: "events keep happening too close together or overlap... let events end, add a timer") The quiet timer used to start when an
// encounter began, so a long fight used it up and the next one could land the moment the last fighter died. A freighter's job hail only looked for
// fighters within 2.5 km, so it could pop up mid-fight with a warship. Now encActive() is one test for "something is going on" (an event, a raid,
// hostiles or missiles on you, a warship within 7 km, the fleet battle), the quiet timer is held full while it is true and only counts down once
// everything has ended, and job hails wait for it too.
const ENC_GAP = 90;
function encActive() {
  const P = PLAYER; if (!P) return false;
  if (GAME.raid || EV || hostileNear(3000) || MISSILES.some(k => k.tgt === P)) return true;
  for (const c of WSH) if (c.pos.distanceTo(P.pos) < 7000) return true; // still fighting, or still going down
  const B = GAME.battle; return !!(B && !B.won && !B.quiet && P.pos.length() < 5500);
}
function encBusy() { return (GAME.quietT || 0) > 0 || encActive() }
function encMark() { GAME.quietT = M.max(GAME.quietT || 0, ENC_GAP) }
function updEncounters(dt) {
  if (GAME.mode === 'camp' && !GAME.docked && PLAYER && PLAYER.alive) { if (encActive()) GAME.quietT = M.max(GAME.quietT || 0, ENC_GAP); else if (GAME.quietT > 0) GAME.quietT -= dt }
  if (GAME.mode !== 'camp' || !PLAYER || !PLAYER.alive || GAME.lane || GAME.jump || GAME.dock || GAME.tut) return;
  const S = SYS[CUR.id]; if (S.battle) return;
  const nearSt = CUR.stations.some(s => s.st.pos.distanceTo(PLAYER.pos) < 3200);
  GAME.encT -= dt;
  if (GAME.encT <= 0) {
    GAME.encT = rnd(110, 180);
    if (encBusy()) GAME.encT = rnd(25, 40); // something else is going on: try again a little later
    else if (!nearSt && M.random() < S.hostile && SHIPS_LIVE.filter(s => s.team === 1).length < 3) { encMark();
      const fw = fwdOf(PLAYER, _v4); const c = PLAYER.pos.clone().addScaledVector(fw, 1700).add(V3(rnd(-500, 500), rnd(-150, 150), rnd(-500, 500)));
      const cw = crewOf(CUR.id); spawnPack(c, 2 + (M.random() < S.hostile * .6 ? 1 : 0), S.ghosts ? 'dom' : 'pir', 'enc', undefined, cw); say('hostile'); cw ? banner(...CREWS[cw].banner) : S.ghosts ? banner('Dominion Patrol Inbound', 'They shoot on sight') : banner('Pirates Inbound', 'They want your cargo');
    }
  }
  for (const F of CUR.fields) {
    const f = F.f; if (!f.pirates || GAME.fieldsDone.has(f.name) || encBusy()) continue; /* a nest waits until the last fight is over and the quiet has passed */
    if (PLAYER.pos.distanceTo(f.pos) < f.r + 1200) { GAME.fieldsDone.add(f.name); const n = 2 + (M.random() < S.hostile ? 1 : 0); const pk = spawnPack(f.pos.clone().add(V3(rnd(-f.r, f.r) * .4, 0, rnd(-f.r, f.r) * .4)), n, 'pir', 'nest', undefined, CUR.id === 'harrow' ? 'fang' : null); for (const s of pk) { s.state = 'patrol'; s.tgt = null; s.wp = f.pos.clone() } }
  }
  // tidy up far-away stragglers
  for (const s of [...SHIPS_LIVE]) if (s.team === 1 && s.tag !== 'mis' && s.pos.distanceTo(PLAYER.pos) > 9000) removeShip(s);
}
function updTurrets(dt) {
  if (!CUR) return;
  for (const st of CUR.stations) if (st.beams && st.st.pos.distanceToSquared(cam.position) < 9000 * 9000) for (const pt of st.beams) { pt.mount.getWorldPosition(pt.wpos); updBeamPart(st.stc, pt, dt); if (pt.state !== pt._ps) { if (pt.state === 'charge' && PLAYER && PLAYER.pos.distanceTo(pt.wpos) < 3500) say('stn_beam'); pt._ps = pt.state } }
  // far-away stations: past 9.5 km a gun is under 5 pixels and a parked freighter under 6, so they are not drawn (about 170 of a station's 230 draw calls
  // and most of its triangles). They come back inside 9 km; the gap between the two distances stops them flickering at the edge.
  for (const st of CUR.stations) { const d2 = st.st.pos.distanceToSquared(cam.position), far = st.isFar ? d2 > 81e6 : d2 > 9500 * 9500; if (far !== !!st.isFar) { st.isFar = far; for (const t of st.tur) t.obj.visible = !far && t.alive !== false; for (const pt of st.beams || []) pt.mount.visible = !far; for (const m of st.parked || []) m.visible = !far } }
  for (const st of CUR.stations) if (st.st.pos.distanceToSquared(cam.position) < 6000 * 6000) { for (const t of st.tur) { const mx = t.obj.userData.mixer; if (mx) mx.update(dt) } for (const pt of st.beams || []) { const mx = pt.obj.userData.mixer; if (mx) mx.update(dt) } } // Sketchfab gun animations
  for (const st of CUR.stations) for (const t of st.tur) {
    t.obj.getWorldPosition(t.wpos);
    if (t.stnGun && !t.alive) { // knocked out: smoke, then the crew gets it back online once the raid is over
      if (M.random() < dt * 5) emit(_v1.copy(t.wpos).add(_v2.set(0, 20, 0)), _pv.set(rnd(-3, 3), rnd(6, 12), rnd(-3, 3)), rnd(1.5, 2.5), 10, 30, [.12, .11, .1], .7, .4);
      if ((t.downT -= dt) <= 0 && !(GAME.raid && GAME.raid.st === st)) { t.alive = true; t.hp = t.hpMax; t.obj.visible = true; t.ring2.visible = true; feed(`<b>${st.st.name}</b> defence cannon back online`) }
      continue;
    }
    if (t.tgt && (!t.tgt.alive || t.tgt.pos.distanceToSquared(t.wpos) > t.range * t.range)) t.tgt = null;
    if (t.tgt) { // swing the gun round to face its target (model faces +Z)
      const lp = t.obj.parent.worldToLocal(_v4.copy(t.tgt.pos)).sub(t.obj.position), want = M.atan2(lp.x, lp.z), cur = t.obj.rotation.y, d = M.atan2(M.sin(want - cur), M.cos(want - cur));
      t.obj.rotation.y = cur + (t.big ? M.sign(d) * M.min(M.abs(d) * 3 * dt + .02 * dt, .9 * dt, M.abs(d)) : d * M.min(1, dt * 5)); // heavy guns traverse at ~50 deg/s and ease into the last few degrees
    }
    t.cd -= dt; if (t.cd > 0) continue;
    let best = null, bd = t.range * t.range;
    for (const s of SHIPS_LIVE) { if (s.team !== 1 || !s.alive || (GAME.tut === 1 && s.tag === 'tut')) continue; const d = s.pos.distanceToSquared(t.wpos); if (d < bd) { bd = d; best = s } } // the first-flight raid is yours to fight
    t.tgt = best;
    if (!best) { t.cd = .6; continue }
    if (t.big) { const lp = t.obj.parent.worldToLocal(_v4.copy(best.pos)).sub(t.obj.position), want = M.atan2(lp.x, lp.z); if (M.abs(M.atan2(M.sin(want - t.obj.rotation.y), M.cos(want - t.obj.rotation.y))) > .25) { t.cd = .1; continue } } // still slewing
    t.cd = rnd(...(t.rof || [.45, .8])); const V = t.big ? 1500 : t.heavy ? 1300 : 1100, tof = M.sqrt(bd) / V;
    _v1.copy(best.pos).addScaledVector(best.vel, tof).add(_v2.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(t.big ? 10 : 4)); // full lead, tight spread: station guns rarely miss
    const from = _v3.copy(t.wpos);
    if (t.muz) { t.obj.localToWorld(from.copy(t.muz)); _v2.copy(_v1).sub(from).normalize() } // straight out of the real barrel tip
    else { if (t.big) from.y += 40; _v2.copy(_v1).sub(from).normalize(); from.addScaledVector(_v2, t.big ? 50 : t.heavy ? 22 : 14) }
    if (t.big) sfPlay(t.obj, 'Recoil', true);
    fireBolt(from, _v2, V, 0, t.dmg, null, t.big ? [1.4, .9, .35] : t.heavy ? [1, .85, .3] : [.35, 1, .55], t.big ? 4.2 : t.heavy ? 2.6 : 1.8); { const b = BOLTS[BOLTS.length - 1]; b.stn = 1; b.life = 2.6 }
    if (t.big) { flash(from, [1.4, .9, .35], 14); puff(from, [1, .6, .25], 20, .5, 10); sfx('cannon', .7, .55, t.wpos, .1) } else sfx('cannon', t.heavy ? .4 : .3, t.heavy ? .8 : 1.2, t.wpos, .12);
  }
}
// raiders' bolts against the station's defence cannons
const _sg = V3();
function stnGunHit(b, step) {
  if (!CUR || b.team !== 1) return false;
  for (const st of CUR.stations) {
    if (st.st.pos.distanceToSquared(b.p) > 600 * 600) continue;
    for (const t of st.tur) {
      if (!t.stnGun || !t.alive) continue; _sg.copy(t.wpos); _sg.y += 24;
      const tt = segSphere(b.p, b.d, step, _sg, t.r); if (tt < 0) continue;
      _v2.copy(b.p).addScaledVector(b.d, tt); sparks(_v2, [1, .7, .3], 6); t.hp -= b.dmg;
      if (t.hp <= 0) { t.alive = false; t.downT = 150; t.obj.visible = false; t.ring2.visible = false; boom(_sg, 3, true); feed(`<b>${st.st.name}</b> lost a defence cannon`); if (PLAYER && PLAYER.pos.distanceTo(_sg) < 4000) say('stn_gun_down') }
      return true;
    }
  }
  return false;
}
// station raids: every few minutes, pirates come for the nearest station and go after its cannons
let raidT = 260;
function siegeTarget(s) { const g = s.siege.tur.filter(t => t.stnGun && t.alive); if (!g.length) return null; const t = g[s.id % g.length]; return { wpos: t.wpos, r: t.r, get alive() { return t.alive }, gun: t } }
function updRaids(dt) {
  if (GAME.mode !== 'camp' || !PLAYER || !PLAYER.alive || GAME.tut || GAME.docked || !CUR) return;
  const R = GAME.raid;
  if (R) {
    const n0 = R.ships.length; R.ships = R.ships.filter(s => s.alive); if (R.ships.length !== n0) setObj();
    if (!R.ships.length) {
      GAME.raid = null; raidT = rnd(320, 480); encMark(); setObj();
      if (PLAYER.pos.distanceTo(R.st.st.pos) < 4500) { const pay = 2500 * CR; SAVE.cash += pay; gainXP(120); repAdd({ coal: 3, pir: -3 }); save(); banner('Raid Repelled', `${R.st.st.name} pays you ${fmt(pay)} credits`); say('raid_win', true) }
      else feed(`<b>${R.st.st.name}</b> drove off a pirate raid`);
    }
    return;
  }
  if (GAME.lane || GAME.jump || GAME.dock || SYS[CUR.id].battle) return;
  let st = null; for (const o of CUR.stations) if (o.st.pos.distanceTo(PLAYER.pos) < 6000) st = o;
  if (!st || (raidT -= dt) > 0) return;
  if (encBusy()) { raidT = rnd(25, 40); return } encMark();
  const n = M.min(6, 3 + M.floor(rankOf() / 8) + (M.random() < .4 ? 1 : 0)), a = rnd(0, TAU);
  const pk = spawnPack(st.st.pos.clone().add(V3(M.cos(a) * 2800, rnd(80, 300), M.sin(a) * 2800)), n, 'pir', 'raid', .55);
  for (const s of pk) { s.siege = st; s.provoked = true; s.tgt = siegeTarget(s); s.hp = s.hpMax = s.hpMax * 2.5; s.sh = s.shMax = s.shMax * 2.5 } // armoured raiders: the fight should last long enough to see the station's guns work
  GAME.raid = { st, ships: pk }; setObj();
  banner('Station Under Attack', `Pirates are raiding ${st.st.name}. Defend it for a bounty`); sfx('alarm', .5); say('raid_start', true);
}

// ================= step =================
let gateT = 0;
function step(dt) {
  gateT += dt; updPorts(gateT); if (CUR) for (const g of CUR.gates) g.disc.material.uniforms.t.value = gateT;
  if (DRILL) DRILL.live = 0; if (GAME.mode !== 'title') updPlayer(dt); if (DRILL && !DRILL.live && DRILL.g.visible) drillOff(); // the drilling laser shuts off whenever the flying controls are not running (dead, docking, a lane, the title)
  for (let i = SHIPS_LIVE.length - 1; i >= 0; i--) { const s = SHIPS_LIVE[i]; if (!s.player && s.ai) { aiThink(s, dt); if (GAME.battle) capCollide(s) } s.hitT && (s.hitT = M.max(0, s.hitT - dt)); if (!s.player && s.shT !== undefined) { s.shT -= dt; if (s.shT <= 0 && s.sh < s.shMax) s.sh = M.min(s.shMax, s.sh + s.shMax * .08 * dt) } }
  flameBegin(); for (const s of SHIPS_LIVE) { engineFx(s, dt); damageFx(s, dt) } flameEnd(dt); trailsDraw();
  updBattle(dt); updWarships(dt); updCaps(dt); updFS(dt); updTail(dt); updRaids(dt); updTurrets(dt);
  updBolts(dt); updMissiles(dt); updWeapons(dt); updBases(dt); updFx(dt); updPods(dt); updRocks(dt); updTraffic(dt); updVendors(dt); updFeat(dt);
  if (GAME.mode === 'camp') { updChatter(dt); updMission(dt); commsTick(); updMission2(dt); updEncounters(dt); updEvents(dt); updRep(dt) }
  if (GAME.mode !== 'title') updWaypoint(dt); else beacon.visible = false;
  if (GAME.jump) updJump(dt);
  updCruiseFx(dt); updPlanet(dt);
  // tutorial raid
  // first flight: the first raider sits 5 km out and leaves you alone for 20 s of flying, so you can get used to the controls.
  // It comes for you sooner if you fly within 1.2 km of it or hit it
  if (GAME.tut === 1 && !GAME.intro && PLAYER && PLAYER.alive) { GAME.tutT = (GAME.tutT || 0) + dt; for (const s of SHIPS_LIVE) if (s.tag === 'tut' && s.alive && s.noFight && (GAME.tutT > 20 || s.pos.distanceTo(PLAYER.pos) < 1200 || s.lastHit)) { s.noFight = false; s.tgt = PLAYER } }
  if (GAME.tut === 1 && GAME.tutWave === 1 && !GAME.intro && !SHIPS_LIVE.some(s => s.tag === 'tut') && PLAYER && PLAYER.alive) { // first raider down: two more come in from ahead
    GAME.tutWave = 2; const f = fwdOf(PLAYER, V3()), c = PLAYER.pos.clone().addScaledVector(f, 4000).add(V3(rnd(-300, 300), rnd(-80, 120), 0)); tutRaid(c, 2);
    banner('Two More Raiders', 'Coming in ahead. Same again'); say('hostile', true) }
  if (GAME.tut === 1 && GAME.tutWave !== 1 && !SHIPS_LIVE.some(s => s.tag === 'tut')) { GAME.tut = 2; SAVE.cash += 1000 * CR; save(); banner('Raid Repelled', '+10,000 credits. Now dock at Haven Station'); say('raid_win', true); GAME.wp = { sys: CUR.id, pos: CUR.stations[0].dock.clone(), label: 'Haven Station', kind: 'st' }; setObj() }
  // death
  if (GAME.deadT > 0) { GAME.deadT -= dt; if (GAME.deadT <= 0) afterDeath() }
  if (GAME.mode === 'title') { updDemoCam(dt); if (COCK) COCK.visible = false } else if (GAME.dock && PLAYER && PLAYER.alive) { updDockCam(dt); if (COCK) COCK.visible = false } else if (GAME.intro && PLAYER && PLAYER.alive) { updIntroCam(dt); if (COCK) COCK.visible = false } else if (GAME.launchCam && PLAYER && PLAYER.alive) { updLaunchCam(dt); if (COCK) COCK.visible = false } else if (GAME.plFall && PLAYER && PLAYER.alive) { updFallCam(dt); if (COCK) COCK.visible = false } else if (PLAYER && PLAYER.alive) { if (cockpitOn()) updCockpit(dt); else { updCockpit(dt); updCam(dt) } }
  updDust(PLAYER && PLAYER.alive ? PLAYER.vel : (demoS ? demoS.vel : _v1.set(0, 0, 0)), dt);
  if (GAME.mode !== 'title' && PLAYER) { updHud(dt); drawRadar() }
  updMood(dt); denTick(dt);
  flybys();
  if (PLAYER && PLAYER.alive) engineHum(GAME.mode !== 'title' && !GAME.docked, PLAYER.spd / 200, PLAYER.boosting || !!GAME.lane); else engineHum(false, 0, false);
}

// ================= main loop =================
let last = performance.now(), slowT = 0, frameAvg = 16, frames = 0, frozenDrawn = false;
// ---- automatic quality steps (Dec 11) ----
// When frames run slow for 2.5 s the game gives up one thing at a time, least visible first, and never climbs back during a session
// (a picture that keeps changing reads as shaky). Before this the first and only step on an iPad was to switch the glow off.
//   lean : the glow is blurred at half its usual size (about a quarter of the glow's fill cost), tightened so it keeps its width
//   aa   : profile tablets only: edge smoothing on the glow buffer off
//   r9/r8: computers and unknown phones only: resolution to 90%, then 80%. Profile devices (LOCK) never change resolution during play
//   glow : glow off, with a note on screen
// ?q=N in the address starts at step N and holds it there, for a side-by-side look.
const QSTEPS = ['lean', ...(LOCK ? (LOCK_AA ? ['aa'] : []) : ['r9', 'r8']), 'glow'];
let QL = 0; const Q_FIXED = /[?&]q=\d/.test(location.search);
function qDown() {
  while (QL < QSTEPS.length) {
    const s = QSTEPS[QL++], glow = SAVE.set.glow && !GAME.autoGlowOff;
    if (s === 'lean') { if (!glow) continue; resize.lean = true; bloom.radius = .15; bloom.setSize(W * DPR / 2, H * DPR / 2) }
    else if (s === 'aa') { const rt = composer.renderTarget2; if (!rt.samples) continue; rt.samples = 0; rt.dispose() } // the buffer is rebuilt without samples the next time it is drawn into
    else if (s === 'r9' || s === 'r8') { dprScale = s === 'r9' ? .9 : .8; resize() }
    else { if (!glow) continue;
      /* (Dec 21, PC first) on a computer the glow never goes off in the middle of a fight: every shader is rebuilt when it does, a visible
         hitch at the worst moment. The step waits until the fight, its quiet period and any warship are over, then runs behind no action. */
      if (!LOCK && (GAME.mode === 'battle' || encActive() || CAPS.some(c => c.alive))) { QL--; return false }
      GAME.autoGlowOff = true; window.JSS_NOTE && JSS_NOTE('Glow Off (Slow Frames)'); warmCompile(); for (const c of CAPS) if (c.alive) brkWarmShow(c) } // drawing straight to the screen needs its own shaders: build them all now, in one go
    return true;
  }
  return false;
}
let jcpOn = false;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now; if (dt > .25) dt = 1 / 60; dt = M.min(dt, 1 / 24);
  if (GAME.slowT > 0) { GAME.slowT -= dt; dt *= .3 }
  frameAvg = frameAvg * .95 + dt * 1000 * .05;
  try { padUI(dt) } catch (e) { }
  const station = !$('station').classList.contains('hide');
  const paused = GAME.paused || !$('map').classList.contains('hide') || !$('dlg').classList.contains('hide') && GAME.mode !== 'title';
  { const jcp = GAME.mode !== 'title' && !paused && !station && !LDS_ON && !GAME.hangar; if (jcp !== jcpOn) { jcpOn = jcp; window.jssCursor && jssCursor.play(jcp) } }
  if (PRESS.has('pause') && GAME.mode !== 'title') { GAME.paused ? closePause() : (!anyPanel() && openPause()) }
  if (PRESS.has('map') && GAME.mode !== 'title' && !GAME.docked) { $('map').classList.contains('hide') ? (!anyPanel() && openMap()) : show('map', false) }
  if (station && !GAME.hangar) {
    if (!frozenDrawn) { draw(); frozenDrawn = true; drillOff() } // render once behind the station menu
    PRESS.clear(); return;
  }
  frozenDrawn = false;
  if (!paused && !LDS_ON) step(dt); else if (DRILL && DRILL.snd) drillOff(); // nothing moves behind a loading screen (h_ui.js): no shots land while you cannot see // no drill hum under the pause menu or the map
  if (GAME.hangar) hangarTick(dt); // the hangar keeps moving while its panels are open
  PRESS.clear();
  // keep it smooth: lower the resolution if frames run slow (before drawing, so a resize never shows a blank frame)
  if (frameAvg > 26 && !Q_FIXED && !LDS_ON) { slowT += dt; if (slowT > 2.5) { slowT = 0; qDown() } } else slowT = 0;
  if (TRIM && !GAME.hangar && (trimT += dt) > 20) { trimT = 0; if (gfxMB() > GFX_BUDGET - 10) texTrim(scene) } // in flight: let go of what this system does not use, but only when the count nears the budget
  if (!paused || !frames || GAME.hangar) draw();
  if (!paused) drawOverlay();
  frames++;
}
// what the game is doing, for the Crash Notes screen (three-finger tap): it is saved every 2 s, so it survives a crash
window.JSS_DIAG = () => ({ sys: CUR && CUR.id, mode: GAME.mode, ms: +frameAvg.toFixed(1), dpr: +DPR.toFixed(2), q: QL, glow: glowOn(), aa: viaBuffers() ? composer.renderTarget2.samples : 0, gfx: gfxMB(), tex: renderer.info.memory.textures, geo: renderer.info.memory.geometries, draws: renderer.info.render.calls, tris: renderer.info.render.triangles, ships: SHIPS_LIVE.length });
// ================= graphics memory: hold only what the place on screen draws =================
// three.js sends a picture to the graphics card the first time something drawn uses it and keeps it there until told to let go. Left
// alone, the hangar's wall sheets stayed on the card for the whole flight, and every station and ship ever met stayed through the next
// docking: about 420 MB on an iPad mini by tools/mem_budget.py, against the studio's 250. So on phones and tablets (TRIM):
//   * going into the hangar lets go of everything only space draws (stations, guns, other ships, hull reflections of the sky, the planet);
//   * launching lets go of everything only the hangar draws, and puts the reflections and the planet back (under the launch fade);
//   * changing the ship on the pad lets go of the one before;
//   * in flight nothing is let go until the count nears the budget; then whatever the system on screen does not use goes.
// Letting go frees the copy on the card only. The picture stays in ordinary memory and goes back up the next time it is drawn.
const TRIM = TEXCAP <= 512, GFX_BUDGET = 250;
let drawHg = false, GFX_OUT = false, trimT = 0;
function matTex(m, set) {
  if (!m) return; for (const k in m) { const v = m[k]; if (v && v.isTexture && !v.isRenderTargetTexture) set.add(v) }
  const u = m.uniforms; if (u) for (const k in u) { const v = u[k] && u[k].value; if (v && v.isTexture && !v.isRenderTargetTexture) set.add(v) }
}
function texIn(root, set) {
  if (!root) return set; if (root.isScene) for (const k of ['background', 'environment']) { const v = root[k]; if (v && v.isTexture && !v.isRenderTargetTexture) set.add(v) }
  root.traverse(o => { const ms = o.material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) matTex(m, set) }); return set;
}
function texAll() { // every file or painted picture the game holds, on the card or not
  const all = new Set(); for (const r of [scene, HG && HG.S, ...Object.values(MODELS), ...Object.values(PROTO).map(p => p.g)]) texIn(r, all);
  for (const k in TEX) all.add(TEX[k]); for (const k in SHIPMAT) matTex(SHIPMAT[k], all); for (const k in MAT) matTex(MAT[k], all); if (HG_BD) all.add(HG_BD); return all;
}
const texUp = t => !!renderer.properties.get(t).__webglTexture; // is it on the card now?
function texTrim(...keep) {
  const src = new Set(); for (const r of keep) for (const t of texIn(r, new Set())) src.add(t.source); // pictures that share one source share one copy on the card
  let n = 0; for (const t of texAll()) if (!src.has(t.source) && texUp(t)) { t.dispose(); n++ } return n;
}
// megabytes on the card right now, counted the way tools/mem_budget.py counts them (JSS_DIAG().gfx)
function gfxMB() {
  const P = renderer.properties, seen = new Set(); let b = 0;
  for (const t of texAll()) { if (seen.has(t.source) || !texUp(t)) continue; seen.add(t.source); const im = t.image; if (im && im.width) b += im.width * im.height * 4 * (t.generateMipmaps && t.minFilter !== THREE.LinearFilter && t.minFilter !== THREE.NearestFilter ? 4 / 3 : 1) }
  const rt = (r, bpp, faces = 1) => { if (r && P.get(r).__webglFramebuffer) b += r.width * r.height * bpp * faces * (r.texture.generateMipmaps ? 4 / 3 : 1) };
  rt(skyRT, SKY8 ? 4 : 8, 6); rt(envSrcRT, 8, 6); rt(envRT, 8); if (HG_ENV && HG_ENV.image) b += HG_ENV.image.width * HG_ENV.image.height * 8;
  if (PL_RT) for (const r of PL_RT) rt(r, 4);
  rt(composer.renderTarget1, 8); { const r = composer.renderTarget2, s = r.samples || 0; rt(r, 8 * (1 + s) + 4 * M.max(1, s)) }
  for (const r of [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical]) rt(r, 8);
  return M.round((b + renderer.domElement.width * renderer.domElement.height * (LOCK_AA ? 8 : 12)) / 1048576);
}
function gfxToHangar() {
  texTrim(HG.S);
  if (HG_ENV) { if (envRT) envRT.dispose(); if (PL_RT) for (const r of PL_RT) r.dispose(); GFX_OUT = true } // the hangar has its own reflections and shows no planet. The sky stays: it is seen through the hangar mouth
}
function gfxToSpace() {
  if (GFX_OUT) {
    GFX_OUT = false; const prev = renderer.getRenderTarget();
    envCam.update(renderer, skyScene); envRT = pmrem.fromCubemap(envSrcRT.texture); scene.environment = envRT.texture; pmremTrim(); envSrcRT.dispose();
    if (PL_LAST) bakePlanet(...PL_LAST); renderer.setRenderTarget(prev);
  }
  texTrim(scene);
}
function draw() {
  renderer.info.reset(); // counted by hand (see a_core.js) so the numbers cover the whole frame, not only the last full-screen pass
  const hg = !!(GAME.hangar && HG);
  if (TRIM && hg !== drawHg) { drawHg = hg; try { hg ? gfxToHangar() : gfxToSpace() } catch (e) { console.warn('gfx', e) } }
  if (hg) { hangarDraw(); return }
  updBeamStrips();
  if (viaBuffers()) { bloom.enabled = glowOn(); composer.render() } else renderer.render(scene, cam);
}

// ================= boot =================
async function boot() {
  const bar = $('ldBar').firstElementChild, T = $('ldT');
  let prog = 0; const setP = p => { prog = M.max(prog, p); bar.style.width = (prog * 100) + '%' };
  try {
    T.textContent = 'Loading hull textures…';
    const tex = ['striker_blue', 'bob_orange', 'dispatcher_purple', 'challenger_green', 'spitfire_red', 'executioner_blue', 'omen_orange', 'pancake_orange', 'zenith_red', 'insurgent_blue', 'insurgent_red', 'imperial_red', 'imperial_orange'];
    let n = 0; await Promise.all(tex.map(k => loadTex(k).then(t => { t.flipY = false; t.needsUpdate = true; setP(.05 + ++n / tex.length * .3) })));
    await Promise.all([loadTex('plates_c', true, true), loadTex('plates_n', false, true), loadTex('plates_r', false, true), loadTex('metal_c', true, true), loadTex('metal_n', false, true), loadTex('rock_c', true, true), loadTex('rock_h', false, true), loadTex('rock_k', false, true), loadTex('pnl_c', true, true), loadTex('pnl_n', false, true), loadTex('pnl_r', false, true), loadTex('hex_c', true, true), loadTex('hex_n', false, true), loadTex('fleet_detail', false, true)]); FLEET.tex.value = TEX.fleet_detail;
    for (const k of ['plates_c', 'plates_n', 'plates_r']) TEX[k].repeat.set(6, 3);
    T.textContent = 'Loading ships…';
    const mods = ['Striker', 'Bob', 'Dispatcher', 'Challenger', 'Spitfire', 'Executioner', 'Omen', 'Pancake', 'Zenith', 'Insurgent', 'Imperial', 'Reaper', 'Northstar', 'Delta', 'Lancer', 'Wraith', 'Corsair'].map(k => 'ship_' + k).concat(['turret_Laser_Quad', 'turret_Laser_Doble', 'turret_Gun_8', 'turret_Gun_9', 'turret_Long_1', 'hangar_kit', 'hangar_props']);
    n = 0; await Promise.all(mods.map(k => loadModel(k).then(g => { MODELS[k] = g.scene; setP(.35 + ++n / mods.length * .3) })));
    try { await loadGlb('gateway') } catch (e) { console.warn('gateway', e) } // NASA Lunar Gateway: the station model
    await Promise.all(['sf_railgun', 'sf_emplacement', 'sf_pdc', 'sf_pirhub', 'sf_reactor', 'sf_shieldgen', 'sf_blastdoor', 'sf_truss', 'sf_tanker'].map(k => loadGlb(k).catch(e => console.warn(k, e)))); // Sketchfab station guns and the pirate hub (CC-BY, see CREDITS)
    await Promise.all(['ship_Marauder', 'ship_Resolute', 'st_module', 'ship_kit', 'ship_parts'].map(k => loadGlb(k).catch(e => console.warn(k, e)))); // Meshy models (Dec 12): pirate Marauder, the Coalition cruiser Resolute, a station module
    for (const k of ['ship_Requiem', 'ship_AshWar', 'ship_PirCarrier']) loadGlb(k).catch(e => console.warn(k, e)); // (Dec 13) Meshy warship hulls load in the background; a warship spawned before they arrive uses the old hull
    if (!MODELS.ship_Marauder) FAC.pir.ships = FAC.pir.ships.filter(x => x[0] !== 'marauder'); // the file failed: pirates fly what they flew before
    { const rg = MODELS.sf_railgun, sh = rg && rg.userData.anims.find(a => a.name === 'Shooting'); if (sh) { const r = THREE.AnimationUtils.subclip(sh, 'Recoil', 15, 25, 24); r.tracks = r.tracks.filter(t => !/UGN_17|UVN_1/.test(t.name)); rg.userData.anims.push(r) } } // the model's 'Shooting' is a 6 s showreel (the head swings 100 degrees and fires 3 times); cut out one barrel kick
    for (const k of ['turret_Laser_Quad', 'turret_Laser_Doble']) MODELS[k].traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.metalness = .7; o.material.roughness = .4; o.material.opacity = 1; o.material.transparent = false } });
    T.textContent = 'Loading sound…';
    RAW = await loadSfx(p => setP(.65 + p * .2)); denLoad();
    if (AC) for (const k in RAW) AC.decodeAudioData(RAW[k].slice(0)).then(b => BUF[k] = b).catch(() => { });
    makeMats();
    T.textContent = 'Detailing hulls…'; for (const k of tex) { shipMat(k); await new Promise(r => setTimeout(r, 0)) }
    T.textContent = 'Building the sector…';
    await new Promise(r => setTimeout(r, 30));
    enterSystem('front'); clearShips(); clearCaps(); startBattle(true); GAME.battle.demo = true; GAME.mode = 'title'; // enterSystem already started a battle: without the clear the title drew two full fleets on top of each other
    for (let i = 0; i < 30; i++) step(1 / 60);
    // warm up effect shaders so the first hit and kill don't hitch
    for (const e of SHB) { e.m.visible = true; e.m.position.copy(cam.position).add(V3(0, 0, -50)); e.m.scale.setScalar(.01) } shockwave(cam.position.clone().add(V3(0, 0, -60)), .01, [1, 1, 1]);
    { const ws = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), fsShellMat); ws.position.copy(cam.position).add(V3(0, 0, -70)); ws.frustumCulled = false; scene.add(ws); warmCompile(scene, cam, true); scene.remove(ws) } for (const e of SHB) e.m.visible = false;
    try { const fa = capTex(await texL.loadAsync('tex/fx_atlas.webp') /* (Jacob, Dec 13: explosions looked low quality) fire and smoke puffs rendered as real volumes in Blender, replacing Kenney's flat cartoon puffs */); fa.flipY = false; fa.generateMipmaps = true; fa.minFilter = THREE.LinearMipmapLinearFilter; pMat.uniforms.map.value = fa; pMat.uniforms.atlas.value = 1 } catch (e) { console.warn('fx atlas', e) }
    try { // hangar image-based lighting: the CC0 'warehouse' HDRI (pmndrs/assets)
      const et = await texL.loadAsync('tex/env_warehouse.png'); et.colorSpace = THREE.SRGBColorSpace; et.mapping = THREE.EquirectangularReflectionMapping; HG_ENV = pmrem.fromEquirectangular(et).texture; et.dispose(); pmremTrim(); // 8-bit copy (scaled 1/4) so iPhones light it the same as desktop
    } catch (e) { console.warn('hangar env', e) }
    try { HG_BD = await texL.loadAsync('tex/hangar_haven.webp'); HG_BD.colorSpace = THREE.SRGBColorSpace } catch (e) { HG_BD = null } // pre-rendered hangar backdrop
    try { buildHangar(); hgSetShip(SAVE.ship); HG.S.environment = HG_ENV || scene.environment; warmCompile(HG.S, HG.C, true) } catch (e) { console.warn(e) }
    /* (speed pass, Dec 21) the cockpit loads here, behind the loading screen, instead of 6 s into play: sending its textures to the graphics
       card froze a fight for 0.1 s. Waits at most 4 s for it; if it is slower, it finishes in the background as before */
    try { buildCockpit(); await Promise.race([cockLoad, new Promise(r => setTimeout(r, 4000))]) } catch (e) { console.warn('cockpit', e) }
    { const m = /[?&]q=(\d)/.exec(location.search); if (m) for (let i = +m[1]; i-- > 0;) qDown() }
    setP(1); rmApply(); if (/watch/.test(location.hash) || window.FORCE_WATCH) setTimeout(startWatch, 400); else if (/showcase/.test(location.hash)) setTimeout(startShowcase, 400);
  } catch (e) { console.error(e); T.textContent = 'Something failed to load. Check your connection and reload. (' + (e && e.message || e) + ')'; return }
  requestAnimationFrame(t => { last = t; frame(t) });
  setTimeout(() => { $('load').classList.add('off'); show('title', true); show('credits', true); $('tCamp').textContent = SAVE.started ? 'Continue Campaign' : 'Campaign' }, 250);
  if (QS.has('auto')) setTimeout(() => startMode(QS.get('auto')), 600);
}
// test hook
window.__nl = { LOOK: LOOK.on, raidNow: () => { raidT = 0 }, THREE, MODELS, PIP: () => PIP, tgts: () => targetables(), hitP: (p, d) => hitPart(p, d, PLAYER, p.wpos), fireBolt, useRepair, xpFor: r => xpFor(r), partVis: (c, p, f) => (capWorld(c, p.off, p.wpos), partVisible(c, p, f)), capDieT: c => capDie(c, PLAYER), spawnTest: k => spawnShip({ type: k, fac: 'dom', team: 1, pos: PLAYER.pos.clone() }), GAME, SAVE, SHIPS_LIVE, CAPS, P: () => PLAYER, step, startMode, enterSystem, spawnPack, renderer, scene, cam, KEY, PRESS, IN, CUR: () => CUR, openMap, openStation, toTitle, save, hitPart, FEAT, SHIP_ORDER, WPN, BOLTS, fireBolt, OBST, inShade, IN, drawNow: () => { if (viaBuffers()) { bloom.enabled = glowOn(); composer.render() } else renderer.render(scene, cam); return { glow: glowOn(), buf: viaBuffers() } }, damageShip, fitKit, shipMesh, SHIPS, TB, killShip, startJump, OBST, CHUNKS, baseHit, SYS, jumpNow: k => { const from = CUR.id; enterSystem(k); const g = CUR.gates.find(x => x.gt.to === from) || CUR.gates[0]; spawnPlayer(g.gt.pos.clone().addScaledVector(g.n, 160), g.gt.pos.clone().addScaledVector(g.n, 2000), 100) }, evStart, EV: () => EV, PODS, BOLTS, MINES, MISSILES, WS, HG: () => HG, startDock, openStation, rockHit, fireMissile, say, stTab: t => stTabSet(t), boom: (p, s, sh) => boom(p, s, sh), shockwave, storyMission: () => storyMission(), acceptMission: m => acceptMission(m), completeMission: () => completeMission(), commsSkip: () => commsSkip(), CM, gainXP: n => gainXP(n), grantRewards: () => grantRewards(), applyFinish: (o, k) => applyFinish(o, k), info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, progs: renderer.info.programs.length }) };
Object.assign(window, { extraMissions, acceptMission, rankOf });
Object.assign(window.__nl, { FT, VENDORS, radio, hail, openVendor, nearVendor, cargoUsed, cargoCap, dropPod, COM, CM, updCruiseFx }); // Dec 12 test hooks: far traffic, junk dealers, radio
Object.assign(window.__nl, { shipMesh, shipMat, SHIPS, SHIP_ORDER, TEX, PROTO }); // Dec 13 test hooks: ship lineup for the shading pass
Object.assign(window.__nl, { DRILL: () => DRILL, drillTick, OBST }); // Dec 13 test hook: the drilling laser
Object.assign(window.__nl, { mountPart, BREAKS, spawnWarship, WSH, WS_KIND, heroCall, wingAlive, wsFor, SV: () => SAVE, STORY }); // Dec 13 test hooks: warship encounters, wingmen
Object.assign(window.__nl, { FARM, RK_SUN }); // 0.19.6 test hook: the far gas giant and moon, the rocks' rim light
// ================= preview: watch mode (#watch) =================
// Opens straight into a Fleet Battle flown by the computer, with a short list of what's new in this build.
const CHANGES = [
  'Pointer stays visible on menus; it hides only in flight once a controller or light gun is used',
  'Upgrade parts on every ship: laser pods, missiles and engine nozzles now sit on each hull instead of floating off it',
  'Finer hull plating on every ship, so the older hulls match the newer models under lights',
  'Tarn storms throw real forked lightning you can see from inside the clouds, without whiting out the screen',
  'Meridian\'s shipyard slips are built from real truss frames, and Tarn\'s fuel skimmers are real tankers',
  'Red Fang mercenaries in Harrow and Dominion scouts in Vigil fly their own ships and colours',
  'Radar redrawn in the Flight Deck colours',
  'Shipyard and Hangar arrows drawn sharp instead of cut off',
  'The title screen follows the dogfight instead of sitting against a warship\'s hull',
  'Launching from the hangar before opening a station no longer gets stuck',
  'On a computer the glow no longer switches off in the middle of a fight',
  'Deeper nebula skies: folded gas clouds, bright filaments, dust lanes and real star colours in every system',
  'A huge gas giant with a glowing rim on the skyline for scale (an ice world where the system already has a gas giant), with a moon',
  'Asteroids catch a rim of sunlight along their edges',
  'Warship engine glows now sit inside their nozzles; the Imperial battleship has real engine collars',
  'Warship reactors, shield generators and hangar doors are now detailed models instead of simple shapes',
  'Controller: D-pad right releases the nanite drone swarm and D-pad left targets warship subsystems (neither had a button before)',
  'Boost hits harder: faster top speed, kicks in almost at once and lasts longer on a full tank',
  'Switching to cockpit view no longer pauses the game',
  'Station job boards ask for what each station needs: Lumen wants medicine, Fort Bastion buys weapons, Tarn needs engine spares, and the board says where to buy it cheap',
  'Hauling jobs fill your hold with someone else\'s freight for a station up to four jumps away',
  'Rare-goods runs at five stations: Glacier Honey, Storm Glass, Promenade Silk, Lantern Pearls and a prototype drive core, against the clock, with cargo hunters on the way',
  'Mining contracts ask for an ore found in that system\'s own asteroid fields',
  'Events no longer pile up: nothing new starts while a fight or event is on, and 90 seconds of quiet follow the end of each one. Job offers wait until the shooting stops',
  'Warship weak points moved into the open: no gun, generator or reactor hides in a trench or behind the engines any more',
  'Warship shields down: every hit anywhere goes to the hull, and the collapse bursts the bubble with a shockwave and a chain of explosions down the hull',
  'Warships mount real railgun cannons, beam emplacements and point-defence guns (the station guns) instead of the old blocky turrets',
  'Warship fights play like arcade boss fights: a boss bar, parts that take chunks off the hull when you break them, a Break call and a moment of slow motion, and a desperation phase once the reactor opens',
  'Fixed: a warship\'s hull barely moved. Shots at the hull no longer slip through to the guns, and pirate carriers are half as tough',
  'Warship hulls show panel seams up close instead of blurry paint',
  'New cockpit view: a fully modelled fighter cockpit with live screens (shields and hull, radar and target, speed), and a stick and throttle that move with you',
  'Long co-pilot lines are split into captions timed to her voice, so nothing is cut off',
  'Storm lightning plays real thunder, varied and less often, instead of one sound repeating',
  'Loading screens: jumps, docking, launching and starting a mode show where you are going, with the system\'s picture, what it is, and a pilot tip or local intel',
  'Shield overload: keep shooting a warship or pirate base shield to fill the meter and knock it down for 12 seconds. Close passes fill it twice as fast',
  'Every weapon reaches 200 m further: guns 600 m, missile lock 1.2 km, Drilling Laser 1.2 km',
  'Storms no longer black out your radar: it keeps working, with bursts of static every few seconds',
  'Drilling Laser: cuts asteroids faster, fires from the nose of your ship, and the beam ripples and snakes like a warship beam',
  'New look for every menu: flight deck stencil type, painted steel panels and hazard striping',
  'Smoother capital ship fights: fixed a freeze after a warship dies, and no more shader stalls when ships blow up or break apart',
  'Pirate bases: their shield generators are marked on screen, and shots aimed at them get through the bubble',
  'Sell All and Sell Everything sell everything in one go; random encounters are spread further apart',
  'Faster download: the 3D ships and stations take 60% less space, with the same look',
  'Drilling Laser: point at an asteroid within 1 km and a yellow beam cuts it apart by itself (asteroids only). Your engines glow softer, and a ship turned on the hangar pad launches nose first',
  'Evade is two full barrel rolls again, with the camera held level',
  'A dying warship\'s crew screams over the radio as the ship comes apart',
  'You can no longer fly through parts of a warship, and its debris is hull plating and girders instead of rocks',
  'Asteroids look like real rock: stone surface, cracks and broken faces',
  'Pale survey hulks to strip, Scrapjaw gangs in Scorch, Tarn storm lanes, Lumen ice, Meridian dry docks',
  'Ashgate minefields, Corona solar flares and the Solace weapons-cold sanctuary',
  'Targets and missile locks only on warship parts you can see, never through the hull',
  'Glare fixed: sunlight no longer blows warship decks and fighter wings out to white',
  'One finish for the whole fleet: shared panel detail and balanced brightness on all 17 ships',
  'Upgrades show on your ship: cannons, missile racks, armour plates, engine collars and boosters, shield emitters and cargo pods',
  'New warship hulls: the Dominion dreadnought Requiem, the Ash Fleet drone warship and the pirate carrier',
  'Hits light your shield up as a hex energy barrier and knock the ship back; with the shields down the barrier flickers broken and amber',
  'Fleet Battle: the Hero Ship is now a nanite drone swarm. D.E.N.I.S.E. builds six attack drones that repair themselves and re-form when shot down',
  'Warships now turn up outside the Frontline: Dominion patrols, Ash Fleet drone warships and pirate carriers, in random encounters, at pirate bases and in five story chapters',
  'Warships die in an 18-second cascade of big blasts, then a huge reactor explosion with a cinematic camera. Get clear: it destroys every fighter nearby',
  'Evade fixed: the camera no longer jumps during the sidestep',
  'Tail gun is now a laser flak cannon: it shoots down missiles chasing you and knocks fighters off your six',
  'Shield generators can now be hit from any angle (shots used to splash off unless you came from straight above)',
  'Missile lock reach is 1 km (was 2.1 km), and enemies launch from closer in',
  'Evade is now a quick sidestep with a gentle roll, ready every 3 seconds',
  'Enemy missiles: only one chases you at a time, with a pause between launches',
  'New explosions: fire and smoke rendered as real volumes',
  'New laser hit sounds, and warship beams draw smoothly far away and stop glaring up close',
  'The Tyrant is bigger, and its shield generators no longer sparkle',
  'D.E.N.I.S.E. has nine re-recorded lines, from the studio head\'s review',
  'Warship fights reworked: guns and subsystems take double damage, the hull is the sponge, and the reactor only opens once the hull is broken to half',
  'Warships have a hangar: destroy it and they stop launching fighters',
  'Your wingmen now make attack runs on the enemy warship',
  'Shooting near a turret or flak gun rattles its crew: it fires less often and much wilder',
  'A warning to get clear when a warship\'s reactor goes critical, and a moment of slow motion as it blows',
  'Auto Aim only locks on inside gun range',
  'A gentler first flight: the first raider waits far out while you get used to flying, then two more come once it is down. Haven\'s guns leave the raid to you, and no missiles yet',
  'Guns reach about 400 m now (they reached 1.5 km), so fights happen up close, for you and the enemy alike',
  'Slimmer, softer laser bolts',
  'Station solar wings are dark blue cells with a soft sheen, no longer bright copper-red',
  'D.E.N.I.S.E. talks less and stops repeating herself: more space between lines, and no line again within a few minutes',
  'Mouse steering feels the same in any window size',
  'New hail job: a freighter may ask you to recover a lost cargo pod or a crew pod drifting near an asteroid field. Clear any raiders, fly in close to haul it aboard, then dock at the nearest station to hand it over',
  'The older ships have clean paint now, with no weathering blotches, and no blue glow around their edges',
  'The Spitfire heavy fighter has a cleaner hull: bevelled edges catch the light and flat plates stay crisp instead of smearing dark up close',
  'Phones: station screen text is a little larger and easier to read',
  'Ramming a warship now hurts it: hit an enemy capital ship hard and its hull takes damage by how fast you were going (a fast ram is worth a few seconds of gunfire), and enough of it blows plating off like gunfire does. You still bounce off with a scrape',
  'New hail job: a freighter may ask you to escort its two-ship convoy to the nearest station. Keep one alive until it reaches the dock',
  'Auto Fire is now Auto Aim: tap the screen (or press fire) to shoot, and your guns bend onto the enemy nearest your crosshair and take the shot when you are close enough. Aiming is a little easier',
  'Not every shot lands: about one in five streaks just past the hull, like a real dogfight',
  'Ramming: fly hard into an asteroid and it cracks or breaks while you bounce off; hit another ship and it takes the damage. You only get a scrape',
  'Cruise engine: faint speed streaks at full cruise speed. Guns are locked while cruising, so a stray tap no longer drops you out (Guns Locked In Cruise shows when you try)',
  'Busier systems: more freighters and patrols fly the lanes. Far ones are cheap stand-ins that turn into real ships as you get close',
  'Ships talk: freighters and patrols call out as they pass, and now and then one hails you with a job',
  'Junk dealers: scrap barges near most stations, a couple out in the empty zones and one by the gate you came in by. Fly alongside and Sell Junk',
  'Fixed: with a full hold the tractor beam kept pulling crates that then stuck to the hull. Now it lets go and nudges them clear',
  'The station habitat module and floodlights are softer, so the station no longer glares',
  'New pirate ship: the Marauder, a rust-red heavy raider with rocket pods on both flanks, now flies with pirate packs',
  'Fleet Battle: the Coalition flagship Resolute is a real heavy cruiser hull with eight blue engine bays, in place of the stretched gunship',
  'Stations have a habitat module holding station off one side, solar wings out',
  'iPad mini speed: a far-off warship swaps its turrets, shield generators and reactor for one baked stand-in, and swaps the real parts back as you close in. Fleet Battle draws about 60% less',
  'Beams are glowing strips: every beam on screen is drawn in one go, with the same white-hot core and coloured glow',
  'A turret or generator shot off a warship throws off chunks of plating, and every quarter of hull lost blows a section of plating off where it was hit. A destroyed warship breaks in two far more cheaply',
  'Title screen: the fleet behind the menu was built twice, one copy on top of the other. Now there is one',
  'The story is complete. Act 2, The Long Way Round: the Dominion turns on its hired pirates, Vex changes sides and the trail leads to Dr. Lys Arden at Solace. Act 3, The Mind: V.E.R.A., the Dominion fleet\'s guiding mind, and the system that is on no chart. Fourteen new chapters, 120 new spoken lines and two new voices',
  'The Log groups the story by act. Story chapters no longer need faction standing',
  'Planets are solid: fly at one and your ship levels off above its air instead of passing through. The autopilot goes round. Planets show fine ground detail close up',
  'Offline play: after the first visit the game keeps itself on your device and opens with no connection. The title screen says when it is ready',
  'Engine trails are the same length at every frame rate and fade out before they reach the camera, instead of flaring into wide white columns on fast screens',
  'iPad and iPhone: the game uses far less graphics memory. Station tabs sit in two rows on iPad so none is cut off, and the status panel is wider',
  'The loot list no longer covers the radar, the speed readout reads on bright skies, and the Hero Ship meter is a slim meter until it is ready',
  'The waypoint and warship labels no longer sit on top of place names. Planet night lights are small towns. Six systems have retuned skies so no two look alike',
  'iPad: the hangar uses far less graphics memory, memory no longer grows with each jump, and the Shipyard shows all seven stat bars at once',
  'Planet night lights are separate points of light: cities with bright centres and towns around them',
  'When frames run slow the game now gives up a lighter glow first, then edge smoothing, and only last the glow itself. Far-off stations skip their guns and parked ships',
  'If an iPad takes the graphics away to free memory, the game saves and reloads instead of flying on with a black sky',
  'iPad: the hangar and flight no longer hold each other\'s textures, and the sky takes half the memory. Counted from the files the game now fits the iPad mini with room to spare',
  'Shipyard: the Cargo bar reads in tonnes like the side panel. Fleet Battle: labels step aside from your locked target\'s ring',
  'Station screens on iPad: Loadout buttons no longer squeeze a weapon\'s description, Rank Rewards are one card a row in the hangar, the Log counts uncharted systems on one card, and Standing says what each faction\'s standing means for you now',
  'Mk II and Mk III for the Pulse Laser and Homing Missiles are priced like every other weapon. Cargo Hold says what it adds: 80 t a level',
  'The hangar\'s Menu button works while a station screen is open. On phones the ship\'s stats no longer wrap',
  'Maps: names stay readable where a gate line or trade lane runs behind them. Fleet Battle no longer shows a cargo figure',
  'Fleet Battle: being shot down relaunches you into the fight. It no longer shows the Campaign\'s Ship Destroyed box, charges a fee or sends you to a station',
  'Trading pays: goods bought cheap at one station now sell for more at another. Before, every trade run lost money',
  'iPad and iPhone: Trade, mission and filter buttons are larger tap targets',
  'Eight more systems, twenty-four in all. Halcyon, a garden world with a rich Promenade; Corona and its giant white star; The Brink, the last charted system to the west; lawless Gloam and its Lowlight Bazaar; Harrow, home of the Red Fang keep; Vigil, the Coalition listening post; Lantern, the last light before the Void; and one more system that is on no chart. Seven new stations, nine new asteroid fields, three new pirate bases, and D.E.N.I.S.E. has a line for each arrival',
  'Built for the iPad mini: voices now load one line at a time instead of all at once, which frees a large amount of memory, and the picture keeps one steady sharpness during play instead of changing resolution',
  'Sector Map redrawn: it uses the whole panel, and labels move out of each other\'s way so all 24 systems read clearly on a phone',
  'Courier jobs pay more the further they go, Dominion patrols are announced as Dominion instead of pirates, and Ashgate now has drifting wrecks',
  'iPad: menus, the HUD and station screens are drawn larger so they fill the screen. World labels have a dark outline and stay off the HUD',
  'Planets at night show towns along the coasts, the glow of air around a planet fades out smoothly, and phones no longer stretch planets near the screen edges',
  'The Dock button no longer covers the ship on touch screens, Settings show the Motion choice in effect, and every panel closes with Close',
  'Eight systems have new skies so no two look alike: Tarsis, Tarn, The Drift, Bastion, Scorch, Ashgate, The Rift and The Brink. The flight camera uses a narrower lens from a little further back, so planets keep their round shape near the screen edges',
  'The galaxy doubles: eight new systems to chart, sixteen in all. Meridian, the Coalition capital and its shipyards; the ice farms of Lumen; the fleet anchorage at Bastion; the fuel skimmers of Tarn; lawless Scorch and its Rustmarket; the Dominion pickets at Ashgate; neutral Solace; and one system that is on no chart. Six new stations to trade at, nine new asteroid fields to mine, and D.E.N.I.S.E. has something to say the first time you arrive in each',
  'Fixed: the Black Hollow jump gate in Cinder and Slagpit Outpost in Tarsis were hidden inside their planets. Both now sit in open space',
  'New Log at every station: the story so far with every comms line written out (tap ▶ to hear it again), plus a codex of the characters you\'ve met, the four factions and every system you\'ve charted',
  'Play it all on a controller: every menu, the hangar, stations, the map and settings now work with an Xbox, PlayStation or MFi controller. A glowing highlight shows where you are, with button hints that match your controller',
  'Smoother big moments: every effect is now prepared at load for the exact way the game draws it, so shield hits, warship deaths and break-ups no longer stutter the first time they happen',
  'Fixed: dying in a fleet battle after your carrier was lost could leave you stuck with no respawn. You now warp back in nearby',
  'Warships come alive: burning engine cores with long flickering exhaust trails, rows of lit deck windows along the hulls, and red, green and white nav lights and strobes. Engines sputter out as a warship breaks apart',
  'Comms hologram: each caller shows as a glowing holo badge with a ring that pulses with their actual voice',
  'New explosions: textured fireballs that swell and cool from white-hot to deep red, then leave dark smoke hanging in space. Damaged ships trail real smoke and fire',
  'Sun lens flare: a hot core, slow starburst rays, a light streak and coloured ghosts when you look toward a star. It fades behind planets, warships and stations',
  'Eclipses: fly behind a planet and its air lights up as a blazing ring against the sun',
  'Act 1 is now a voiced story: a new Prologue plus seven chapters, with Commander Hale, the pirate ace Vex Marrow, Broker Quill and Admiral Kade talking to you and D.E.N.I.S.E. on a new comms panel at the start, first contact and end of every chapter',
  'New planets: real worlds with oceans, continents, drifting clouds, ice caps, a day and night side lit by each system\'s sun, city lights after dark, banded gas giants, a cracked lava world and dusty dead rocks',
  'Save Backup in Settings: Export your pilot to a file and Import it again on any device',
  'Smoother near capital ships: the warship shield bubble now draws only the side you can see and skips empty pixels, and fewer flash lights light the hull, so frame rate holds up when a warship fills the screen',
  'D.E.N.I.S.E. talks less: a real breather between remarks, longer gaps per call, and casual quips only some of the time (warnings still come through). 45 lines rewritten so they no longer repeat words for effect',
  'Rank Rewards: Ranks 14 to 50 now pay out on their own. Four legendary guns (Cinder Lance, Stormcaller, Grave Driver, Void Needle) arrive at Mk III, four metal hull finishes (Gunmetal, Mirror Chrome, Burnished Gold, Void Black), big bounties, bonus perk points, faster repairs and cheaper hero call-ins. See the new Rewards tab at any station',
  'No more greyed-out buttons that look maxed: locked upgrades say what rank they need and what rank you are, short-on-cash items say how much more you need, and finished ones get a gold check',
  'Void Ace has its own address now: jakey-snakey-studios.github.io/void-ace (old links forward, saves carry over)',
  'D.E.N.I.S.E. grows with you: she starts out contemptuous, warms up (grudgingly) from Rank 5 and secretly respects you from Rank 15. She reacts to your rank-ups, has something to say the first time you reach each system, remembers the ace who killed you, and insists on her full title: Digital Executive for Navigation, Intelligence, Strategy and Extermination',
  'New touch controls from the studio Control Kit: cut-corner glass buttons with cyan edge light and proper icons, a gold Missile button, and a segmented flight stick',
  'D.E.N.I.S.E. is now a real costar: a new, more expressive voice, 149 rewritten lines with a calm-then-snap delivery, and useful calls first: enemies on your six, swarms, finish-him, what to shoot on shielded capital ships and pirate hubs, station raids and beam shots, tail-gun kills, auto-repair, hero ship ready, sky clear. New Co-Pilot Chatter setting: Quiet, Normal or Chatty',
  'Halo / Gears style health: no shield or hull bars. A crimson ring closes in as your hull goes (with a heartbeat pulse when it is low), a cold blue rim shows your shields are down, and both grow back: shields about 3 s after the last hit, the hull after 6 s clear',
  'Mission intros: Fleet Battle and your first flight open on a short film (your warship, the enemy, a fly-by, then the camera settles behind you) instead of dropping you straight into a dogfight. Tap to skip',
  'Tail gun is now a small ball gun port set into the belly, and every turret wears its ship\'s own paint',
  'Docking recut from a frame-by-frame review: a shot down the approach lane with the station ahead, a low side angle as you cross, then a close over-the-shoulder chase into the port. The ship now flies into the hangar through the bay door instead of appearing behind the camera',
  'Gun motion pass: the railguns kick back hard on each shot and settle (no more swinging off target), heavy guns now traverse at a believable ~50 degrees a second, shots leave from the real barrel tips, and every gun sits on solid plating',
  'Real modelled guns from Sketchfab: stations now carry big animated railguns that recoil when they fire, twin-gatling point-defence guns in metal plating, and railgun emplacements that fire the beams',
  'Pirate outposts are now the Gangut space hub, a gritty ringed station, with point-defence guns and shield generators around it',
  'Hangar freight is gunmetal: the red-and-white crates and coloured blocks are gone',
  'Stations are now NASA\'s Lunar Gateway, a real, fully modelled station (public domain), scaled up with its solar wings, robotic arm and docking ports. Guns are mounted on the actual hull, freighters park alongside, and docking ends at the front port',
  'Pirate outposts are built from salvaged Gateway modules in rusty paint, jammed into an asteroid. The hand-built tubes, girders and tanks are gone',
  'Stations redesigned in a Starfield-style NASA-punk look: off-white painted panels with real panel detail, an octagonal core, sixteen hab modules round the ring joined by gunmetal collars, radiator fins, solar wings and freighters docked to the ring',
  'New station guns from the Quaternius Turret Pack in station livery: twin-barrel naval cannons on armoured barbettes, rotary point-defence guns, and big lens-barrel beam emitters on the hub. Pirate bases get the twin guns in rusty plating',
  'Tail gun fixed: it had come loose from the ship. It now fires only at fighters behind or below you (never forward or to the sides), up to 550 m, with brighter tracers',
  'Tail gun turret is smaller, darker and tucked up into the belly so it blends into the ship',
  'Station lights (runway beacons, nav lights, the mast beacon) are soft round glows now, not bright squares',
  'Station beam cannons: two giant FreeSpace-style beam turrets on every station hub (top and bottom) charge up and slash a white-blue beam through attacking pirates. They never target you or traders',
  'Raiders are armoured (2.5x shields and hull) so station fights last long enough to watch the guns work',
  'Giant defence cannons replace the cargo boxes on every station ring. They swing round, track raiders and fire heavy shells',
  'Station raids: every few minutes pirates attack the nearest station and go for its cannons. Help drive them off for a 25,000 cr bounty. Knocked-out cannons come back online after the raid',
  'Docking bay housing and spokes rebuilt with plating, ribs, vents and antennas instead of flat slabs',
  'Touch buttons redone: one matching set laid out on a grid, with small badges (Repair shows a check when ready, or the seconds left)',
  'Top bar fits on phones: the objective no longer runs under your credits',
  'Station menus on phones: no repeated header, all tabs fit, ship stats stay clear of the panel, locked weapon upgrades say which rank unlocks them',
  'Junk sells for less (40% of before), and common salvage for 70%',
];
function startWatch() {
  const p = document.createElement('div'); p.id = 'newPanel';
  p.innerHTML = `<b>New In This Build</b><ul>${CHANGES.map(c => `<li>${c}</li>`).join('')}</ul><div class="np-row"><button class="btn sm" id="npPlay">Take Over</button><button class="btn sm alt" id="npHide">Hide</button></div>`;
  document.body.appendChild(p);
  const takeOver = () => { window.__bot = 0; window.__watch = 0; p.remove(); unlockAudio(); removeEventListener('keydown', onKey, true); cv.removeEventListener('pointerdown', takeOver) };
  const onKey = e => { if (!/^(F\d+|Tab|Alt|Control|Meta|Shift)$/.test(e.key)) takeOver() };
  $('npHide').onclick = takeOver; $('npPlay').onclick = takeOver; // hiding the panel also hands you the controls
  addEventListener('keydown', onKey, true); cv.addEventListener('pointerdown', takeOver); // so does pressing a key or clicking the game
  addEventListener('pointerdown', unlockAudio, { once: true });
  window.__watch = 1; startMode('battle'); window.__bot = 1;
  setInterval(() => { if (window.__watch && GAME.battle && GAME.battle.won && !GAME.wr) { GAME.wr = 1; setTimeout(() => { GAME.wr = 0; show('dlg', false); startMode('battle'); window.__bot = 1 }, 6000) } }, 1000);
}
// Showcase mode (#showcase): used by the studio's Game Showcase page. Same computer-flown Fleet Battle as #watch, without the build notes.
function startShowcase() {
  document.documentElement.classList.add('showcase');
  const st = document.createElement('style'); st.textContent = '#hint{display:none!important}'; document.head.appendChild(st);
  // arcade-style attract demo: the computer flies a Fleet Battle and works through every move, with a caption for each
  const cap = (t, s = '') => { try { if (parent !== window) parent.postMessage({ jssCap: { t, s } }, '*') } catch (e) { } };
  window.__watch = 1; startMode('battle'); window.__bot = 1;
  let t0 = performance.now(), i = 0, misT = 4, boostT = 0;
  const SCRIPT = [
    [1, () => cap('Fleet Battle', 'Capital ships trade broadsides while fighters dogfight')],
    [6, () => { PRESS.add('tgt'); cap('Target Lock', 'Cycle targets, lead the shot') }],
    [11, () => { boostT = 2.5; cap('Afterburner', 'Burn in to close the gap') }],
    [16, () => { PRESS.add('evade'); cap('Evasive Roll', 'Shakes off locked missiles') }],
    [22, () => { PRESS.add('view'); cap('Cockpit View', 'Fly it from the pilot’s seat') }],
    [29, () => { PRESS.add('view'); if (PLAYER) PLAYER.hp = M.min(PLAYER.hp, PLAYER.hpMax * .6); }],
    [30, () => { if (PLAYER) PLAYER.repCd = 0; PRESS.add('rep'); cap('Emergency Repair', 'Recharges on its own. Fires by itself when the hull runs low') }],
    [36, () => { if (GAME.battle) GAME.battle.bp = 1e6; PRESS.add('hero'); cap('Drone Swarm', 'Fill the meter and release the nanite drones') }],
    [44, () => { PRESS.add('evade'); boostT = 2 }],
  ];
  setInterval(() => {
    const t = (performance.now() - t0) / 1000;
    if (GAME.battle && GAME.battle.won && !GAME.wr) { GAME.wr = 1; cap('Battle Won', 'The fleet holds the line'); setTimeout(() => { GAME.wr = 0; show('dlg', false); startMode('battle'); window.__bot = 1; t0 = performance.now(); i = 0 }, 6000) }
    while (i < SCRIPT.length && t >= SCRIPT[i][0]) SCRIPT[i++][1]();
    if (PLAYER) { if (PLAYER.hp < PLAYER.hpMax * .3) PLAYER.hp = PLAYER.hpMax * .5; // the demo pilot never goes down
      misT -= .25; if (misT <= 0 && PLAYER.lockT >= 1) { if (PLAYER.misN <= 0) PLAYER.misN = 2; PRESS.add('mis'); misT = 7; if (!startShowcase.mis) { startShowcase.mis = 1; cap('Missiles', 'Hold the target to lock, then fire') } } }
    boostT -= .25; IN.boost = boostT > 0;
  }, 250);
}
boot();
