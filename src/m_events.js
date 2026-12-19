
// ================= random events: things happen while you fly =================
// Every minute or two out in open space something turns up ahead of you:
//  distress call (a real freighter under attack, or a pirate trap), a derelict to salvage,
//  a convoy under attack, or an ion storm (radar static and drains shields, but holds rich crystals).
let EV = null, evT = 45;
const EV_NAMES = ['Kestrel-7', 'Lucky Mabel', 'Orrin\'s Hope', 'Copper Wren', 'Saint Agnes', 'Big Tuesday', 'Halcyon Drift', 'Marrow Line'];
const DERELICT_MAT = new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: .85, metalness: .4 });
function evClear() {
  if (!EV) return;
  if (GAME.mode === 'camp') GAME.quietT = M.max(GAME.quietT || 0, ENC_GAP * .6); // a breather after every event, however it ended
  for (const s of EV.ships || []) if (s.alive && s.tag !== 'enc') { if (s.team === 1 && s.pos.distanceTo(PLAYER ? PLAYER.pos : s.pos) < 3000) s.tag = 'enc'; else removeShip(s) }
  if (EV.obj) scene.remove(EV.obj); if (EV.storm) scene.remove(EV.storm.g);
  if (EV.cap && EV.cap.alive && !(EV.cap.dying > 0) && !(EV.cap.ws && EV.cap.ws.winT > 0)) wsRemove(EV.cap); // flown away from: it moves on
  GAME.jam = false; EV = null;
}
function evLater(ms) { const e = EV; if (e) { e.label = null; setTimeout(() => { if (EV === e) evClear() }, ms) } }
function evStart(kind) {
  evClear();
  const P = PLAYER, fw = fwdOf(P, _v4).clone(); fw.y *= .3; fw.normalize();
  const side = V3(-fw.z, 0, fw.x).multiplyScalar(rnd(-.7, .7)); const pos = P.pos.clone().addScaledVector(fw.add(side).normalize(), rnd(1700, 2500)); pos.y = P.pos.y + rnd(-120, 120);
  EV = { kind, pos, t: 0, stage: 0, ships: [] };
  if (kind === 'distress') { EV.name = pick(EV_NAMES); EV.trap = M.random() < .33; EV.label = 'Distress Signal'; banner('Distress Signal', `Freighter ${EV.name} · ${fmtD(pos.distanceTo(P.pos))}`); say('ev_distress', true) }
  if (kind === 'derelict') { EV.label = 'Derelict'; evDerelict(); banner('Derelict Detected', `Drifting wreck · ${fmtD(pos.distanceTo(P.pos))}`); say('ev_derelict', true) }
  if (kind === 'convoy') { EV.label = 'Convoy Under Attack'; banner('Convoy Under Attack', `Traders calling for help · ${fmtD(pos.distanceTo(P.pos))}`); say('ev_convoy', true) }
  if (kind === 'warship') { const k = wsFor(CUR.id) || 'dom'; EV.pos.addScaledVector(fwdOf(P, _v1), 900); EV.cap = spawnWarship(k, EV.pos.clone(), P.pos.clone(), { tag: 'ev' }); EV.label = EV.cap.name; banner('Warship Detected', `${EV.cap.name} · ${fmtD(EV.pos.distanceTo(P.pos))} · fight it or fly clear`); say('hostile', true) }
  if (kind === 'storm') { EV.label = 'Ion Storm'; EV.pos.addScaledVector(fwdOf(P, _v1), 400); evStorm(); banner('Ion Storm Ahead', 'Radar static inside. Ion crystals inside.'); say('ev_storm', true) }
  sfx('alert', .45, .9);
}
function evDerelict() {
  const [t, tx] = pick([['pancake', 'pancake_orange'], ['omen', 'omen_orange'], ['challenger', 'challenger_green'], ['insurgent', 'insurgent_blue']]);
  const { m } = shipMesh(SHIPS[t], tx); m.traverse(o => { if (o.isMesh) o.material = DERELICT_MAT }); m.scale.multiplyScalar(1.6);
  m.position.copy(EV.pos); m.rotation.set(rnd(-.8, .8), rnd(0, TAU), rnd(-1.2, 1.2)); scene.add(m); EV.obj = m; EV.scan = 0;
}
function evStorm() {
  const g = new THREE.Group(); g.position.copy(EV.pos); scene.add(g);
  const N = 700, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 900 * M.cbrt(M.random()), a = rnd(0, TAU), b = M.acos(rnd(-1, 1)); pos.set([r * M.sin(b) * M.cos(a), r * M.cos(b) * .45, r * M.sin(b) * M.sin(a)], i * 3); const k = M.random(); col.set([.55 + k * .5, .25 + k * .15, 1.2], i * 3) }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cloud = new THREE.Points(geo, new THREE.PointsMaterial({ size: 120, map: volGlowTex, vertexColors: true, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  cloud.frustumCulled = false; g.add(cloud);
  const bolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3()]), new THREE.LineBasicMaterial({ color: new THREE.Color(.8, .85, 2.5), toneMapped: false, transparent: true }));
  bolt.frustumCulled = false; bolt.visible = false; g.add(bolt);
  EV.storm = { g, cloud, bolt, zap: 1, R: 900 };
  for (let i = 0; i < 9; i++) { const o = dropPod(EV.pos.clone().add(V3(rnd(-500, 500), rnd(-150, 150), rnd(-500, 500))), 'com', { k: 'ion', q: 1 + M.floor(M.random() * 2) }); o.cache = true; o.life = 1e9; o.v.set(0, 0, 0) }
}
function evReward(cash, xp, txt) {
  cash *= CR; SAVE.cash += cash; gainXP(xp); save(); banner(txt, `+${fmt(cash)} credits`); sfx('alert', .55);
  for (let i = 0; i < 3; i++) dropPod(EV.pos, 'com', { k: pick(['parts', 'data', 'med', 'alloy']), q: 2 })
}
function updEvents(dt) {
  if (GAME.mode !== 'camp' || !PLAYER || !PLAYER.alive || GAME.dock || GAME.tut || !CUR || SYS[CUR.id].battle) return;
  const P = PLAYER;
  if (!EV) {
    if (GAME.lane || GAME.jump || P.cruise === 2) return;
    evT -= dt; if (evT > 0) return; evT = rnd(150, 240);
    if (CUR.stations.some(s => s.st.pos.distanceTo(P.pos) < 3000) || encBusy()) { evT = rnd(25, 40); return } encMark();
    const r = M.random(), wk = wsFor(CUR.id); evStart(wk && M.random() < .3 ? 'warship' : r < .3 ? 'distress' : r < .58 ? 'derelict' : r < .8 ? 'convoy' : 'storm'); return;
  }
  EV.t += dt; const d = EV.pos.distanceTo(P.pos);
  if (EV.kind === 'warship') { if (!WSH.includes(EV.cap)) { EV.cap = null; evClear(); evT = rnd(150, 240); encMark() } else if (d > 7500 && !(EV.cap.dying > 0)) { banner('Clear Of The Warship', 'It has lost you'); evClear() } return }
  if ((d > 7000 && EV.t > 20) || (EV.stage === 0 && EV.t > 240) || EV.t > 420) { evClear(); return }
  if (EV.kind === 'distress') {
    if (EV.stage === 0 && !EV.trap && d < 1600) { // the freighter is under attack when you arrive
      EV.stage = 1; const f = spawnShip({ type: 'pancake', tex: 'pancake_orange', fac: 'trd', team: 0, pos: EV.pos.clone(), look: P.pos, skill: .3, name: 'Freighter ' + EV.name, mul: 2 });
      f.ai = false; f.noFight = true; f.vel.set(0, 0, 0); f.tag = 'evf'; EV.ships.push(f); EV.frt = f;
      const pk = spawnPack(EV.pos.clone().add(V3(150, 40, 150)), 3, 'pir', 'evp', .55); for (const s of pk) { s.tgt = f; EV.ships.push(s) }
      say('hostile', true);
    }
    if (EV.stage === 0 && EV.trap && d < 380) { EV.stage = 2; EV.label = null; const pk = spawnPack(P.pos.clone().add(V3(rnd(-400, 400), 60, rnd(-400, 400))), 4, 'pir', 'evp', .65); EV.ships.push(...pk); banner("It's A Trap", 'The signal was bait'); say('ev_trap', true) }
    if (EV.stage === 1 && !EV.ships.some(s => s.tag === 'evp' && s.alive)) {
      if (EV.frt.alive) { evReward(M.round(rnd(1500, 2600) / 100) * 100, 150, `${EV.name} Saved`); say('ev_thanks', true); repAdd({ trd: 6, coal: 2 }) } else banner('Too Late', `The ${EV.name} is lost`);
      if (EV.frt.alive) { EV.frt.ai = true; EV.frt.state = 'trade' } EV.ships = EV.ships.filter(s => s !== EV.frt); EV.stage = 3; evLater(8000)
    }
    if (EV.stage === 2 && !EV.ships.some(s => s.tag === 'evp' && s.alive)) { EV.stage = 3; evReward(600, 120, 'Ambush Survived'); evLater(6000) }
  } else if (EV.kind === 'convoy') {
    if (EV.stage === 0 && d < 1800) {
      EV.stage = 1; const to = EV.pos.clone().addScaledVector(fwdOf(P, _v1).negate(), -3000);
      for (let i = 0; i < 2; i++) { const s = spawnShip({ type: i ? 'bob' : 'pancake', tex: i ? 'bob_orange' : 'pancake_orange', fac: 'trd', team: 0, pos: EV.pos.clone().add(V3(i * 70, 0, i * 40)), look: to, skill: .3, name: 'Trader ' + pick(EV_NAMES), mul: 1.8 }); s.noFight = true; s.wp = to.clone(); s.vcap = 60; s.tag = 'evf'; EV.ships.push(s) }
      const pk = spawnPack(EV.pos.clone().add(V3(-200, 60, 200)), 3 + (M.random() < .5 ? 1 : 0), 'pir', 'evp', .55); for (const s of pk) { s.tgt = pick(EV.ships); EV.ships.push(s) }
    }
    if (EV.stage === 1) { const tr = EV.ships.filter(s => s.tag === 'evf' && s.alive); if (tr.length) EV.pos.copy(tr[0].pos)
      if (!EV.ships.some(s => s.tag === 'evp' && s.alive)) { EV.stage = 3; if (tr.length) { evReward(1200 + 700 * tr.length, 140, 'Convoy Saved'); say('ev_thanks', true); repAdd({ trd: 6, coal: 2 }) } else banner('Convoy Lost', 'Nobody made it'); evLater(8000) }
    }
  } else if (EV.kind === 'derelict') {
    if (EV.obj) EV.obj.rotation.y += dt * .05;
    if (M.random() < dt * .8 && d < 2500) sparks(EV.pos.clone().add(V3(rnd(-12, 12), rnd(-6, 6), rnd(-12, 12))), [1.2, .8, .4], 6);
    if (EV.stage === 0 && d < 180) { EV.scan += dt; EV.label = `Salvaging ${M.min(100, M.round(EV.scan / 2.5 * 100))}%`;
      if (EV.scan >= 2.5) { EV.stage = 3; EV.label = null; sfx('caphit', .5, .8); boom(EV.pos, .8, false);
        for (let i = 0; i < 4; i++) dropPod(EV.pos, 'com', { k: pick(['scrap', 'scrap', 'alloy', 'parts', 'arms', 'data']), q: 2 + M.floor(M.random() * 3) });
        dropPod(EV.pos, 'cash', { v: M.round(rnd(200, 600) / 10) * 10 }); if (M.random() < .35) dropPod(EV.pos, 'mod', rollMod(.2)); if (M.random() < .15) { const r = rollWeapon(); r && dropPod(EV.pos, 'wpn', r) }
        if (M.random() < .3) { const pk = spawnPack(EV.pos.clone().add(V3(0, 60, 0)), 2, 'pir', 'evp', .4); EV.ships.push(...pk); banner('Security Drones Active', 'The wreck had company'); say('hostile', true) }
        else banner('Salvage Recovered', 'Grab what floated out'); gainXP(60);
        evLater(30000) }
    } else if (EV.stage === 0) { EV.scan = M.max(0, EV.scan - dt); EV.label = 'Derelict' }
  } else if (EV.kind === 'storm') {
    const S = EV.storm, inside = d < S.R; GAME.jam = inside;
    S.cloud.rotation.y += dt * .03; S.bolt.material.opacity = M.max(0, S.bolt.material.opacity - dt * 4); S.bolt.visible = S.bolt.material.opacity > 0;
    if ((S.zap -= dt) <= 0 && d < S.R * 1.8) {
      S.zap = rnd(.5, 1.6); const a = V3(rnd(-1, 1), rnd(-.4, .4), rnd(-1, 1)).multiplyScalar(S.R * .8), b = a.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(300));
      const strike = inside && M.random() < .25; if (strike) b.copy(P.pos).sub(EV.pos);
      S.bolt.geometry.setFromPoints([a, a.clone().lerp(b, .3).add(V3(rnd(-40, 40), rnd(-40, 40), rnd(-40, 40))), a.clone().lerp(b, .65).add(V3(rnd(-40, 40), rnd(-40, 40), rnd(-40, 40))), b]);
      S.bolt.material.opacity = 1; S.bolt.visible = true; flash(b.clone().add(EV.pos), [.8, .85, 2.5], 4); thunder(.55 * (1 - M.min(1, d / 3000)) + .14);
      if (strike) { damageShip(P, 18, null, P.pos); addTrauma(.25) }
    }
    if (inside) { P.sh = M.max(0, P.sh - dt * 7); if (!EV.inSaid) { EV.inSaid = true; banner('Inside The Storm', 'Shields draining · radar static') } }
    if (EV.t > 160 && !inside) evClear();
  }
}

// ================= warship encounters (Dec 13) =================
// Jacob: "do we have them set up as encounters in campaign? both on story and random?" Warships only ever fought at the Frontline.
// Now one can turn up anywhere: a Dominion patrol on the border, an Ash Fleet drone warship once the fleet is awake, or a pirate
// carrier near a pirate base. Same fight as the fleet battle (shields, hull, reactor, hangar, the long death), but no Resolute to
// help: fight it with your wingmen, or fly away. Story chapters that talk about warships now put one in front of you.
const WS_KIND = {
  dom: { hull: 8000, name: 'Dominion Warship', shorts: ['Vigilant', 'Inquisitor', 'Harrier', 'Sentinel', 'Castigator'], fac: 'dom', len: 700, cash: 9000, xp: 600, fighters: 4 },
  ash: { hull: 8000, name: 'Ash Fleet Drone Warship', shorts: ['AF-117', 'AF-203', 'AF-341', 'AF-58'], fac: 'dom', model: 'AshWar', len: 640, tint: [.3, .27, .27], cash: 11000, xp: 700, fighters: 4 },
  flag: { hull: 10000, name: 'Dominion Dreadnought', shorts: ['Dirge', 'Lament', 'Penitent', 'Sovereign'], fac: 'dom', model: 'Requiem', len: 950, cash: 14000, xp: 900, fighters: 5 }, // (Dec 13) the Requiem-class hull: a long crimson dagger
  pir: { hull: 6500, name: 'Pirate Carrier', shorts: ['Bloodmoon', 'Gutter Queen', 'Black Tithe', 'Last Laugh'], fac: 'pir', model: 'PirCarrier', len: 560, style: 'pir', tint: [1.35, .72, .5], cash: 8000, xp: 500, fighters: 5 },
};
const WS_SYS = { ashgate: 'dom', drift: 'dom', vigil: 'dom', brink: 'dom', rift: 'ash', pale: 'ash', hollow: 'pir', cinder: 'pir', scorch: 'pir', harrow: 'pir', gloam: 'pir' };
const WSH = [];
function wsFor(sysId) { let k = WS_SYS[sysId]; if (!k) return null; if (k === 'ash' && (SAVE.story || 0) < 15) k = 'dom'; else if (k === 'dom' && (SAVE.story || 0) >= 15 && M.random() < .5) k = 'ash'; if (k === 'dom' && M.random() < .25) k = 'flag'; return k }
function spawnWarship(kind, pos, look, o = {}) {
  const S = WS_KIND[kind], short = o.short || pick(S.shorts), name = (o.name || S.name) + ' ' + short;
  const c = buildCap({ team: 1, pos, look, name, short, style: S.style, len: S.len, tint: S.tint, model: S.model });
  c.hull = c.hullMax = S.hull * (o.tough || 1); // (Dec 19) sized per kind: the 12,000 of the fleet battle (where the Resolute's beams help) took minutes of solo fire
  if (o.tough) for (const pt of c.parts) { pt.hp *= o.tough; pt.hpMax *= o.tough }
  c.ws = { kind, fac: S.fac, launchT: 5, cash: o.cash ?? S.cash, xp: S.xp, max: S.fighters, tag: o.tag || 'ws', winT: 0 };
  WSH.push(c); wsHooks(); return c;
}
function wsHooks() {
  if (GAME.battle) return; // the fleet battle has its own
  GAME.onShieldsDown = c => { if (c.ws) { banner('Shields Down', 'Break its hull to half to open the reactor. Hit the hangar to stop its fighters'); say('shields_down', true) } };
  GAME.onReactorOpen = c => { if (c.ws) banner('Reactor Exposed', 'Its guns are firing faster. Go for the reactor at the stern') };
  GAME.onCapDie = c => {
    if (!c.ws) return; c.ws.winT = CAP_DIE_T + 3.5;
    for (const s of SHIPS_LIVE) if (s.wsOf === c) { s.tgt = null; s.wp = c.pos.clone().add(V3(rnd(-1, 1), 0, 1).multiplyScalar(8000)); s.vcap = 160 }
  };
}
function wsRemove(c) { scene.remove(c.g); for (const p of c.parts) if (p.spr) scene.remove(p.spr); const i = CAPS.indexOf(c); if (i >= 0) CAPS.splice(i, 1); const j = WSH.indexOf(c); if (j >= 0) WSH.splice(j, 1); for (const s of [...SHIPS_LIVE]) if (s.wsOf === c) removeShip(s) }
function wsClear() { WSH.length = 0 }
const wsLeft = tag => WSH.some(c => c.ws.tag === tag); // still alive, or still dying
function updWarships(dt) {
  for (let i = WSH.length - 1; i >= 0; i--) {
    const c = WSH[i], w = c.ws;
    if (w.winT > 0) {
      if ((w.winT -= dt) <= 0) { // after the cascade and the blast
        const pay = M.round(w.cash * CR); SAVE.cash += pay; gainXP(w.xp); repAdd(w.fac === 'pir' ? { coal: 4, trd: 4 } : { coal: 8 }); save();
        banner(`${c.short} Destroyed`, `+${fmt(pay)} credits`); say('cruiser_kill', true);
        for (const s of [...SHIPS_LIVE]) if (s.wsOf === c) removeShip(s);
        WSH.splice(i, 1); if (w.tag === 'mis') checkMission(); // a patrol chapter's last target
      }
      continue;
    }
    if (!c.alive) { WSH.splice(i, 1); continue }
    if (c.dying > 0 || !PLAYER || !PLAYER.alive) continue;
    const d = c.pos.distanceTo(PLAYER.pos), hangar = c.parts.some(p => p.kind === 'hangar' && p.alive);
    if (d > 6000 || !hangar) continue;
    if ((w.launchT -= dt) > 0) continue; w.launchT = 7;
    if (SHIPS_LIVE.filter(s => s.wsOf === c).length >= w.max + SAVE.set.diff) continue;
    const [t, tx] = pick(FAC[w.fac].ships); capWorld(c, c.hangar, _v1);
    const s = spawnShip({ mul: aiMul(w.fac), type: t, tex: tx, fac: w.fac, pos: _v1.clone().add(V3(rnd(-40, 40), -20, rnd(-40, 40))), look: PLAYER.pos, skill: rnd(.45, .8), bounty: w.fac === 'pir' ? 200 : 250, name: FAC[w.fac].name + ' ' + SHIPS[t].cls });
    s.state = 'attack'; s.tgt = PLAYER; s.wsOf = c; s.tag = w.tag === 'mis' ? 'mis' : 'enc';
  }
}
