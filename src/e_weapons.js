
// ================= weapons and hardpoints =================
// Every ship has hardpoints by size: light ships carry Guns + Launcher, medium ships add a Turret,
// heavy ships add a Utility slot. Weapons are bought once and fit any ship; each has Mk I, II and III.
const SLOT_N = { gun: 'Guns', mis: 'Launcher', tur: 'Turret', util: 'Utility' };
const SLOT_D = { gun: 'Your main guns. Fire button.', mis: 'Missile button. Lock on for homing.', tur: 'Fires on its own. Medium and heavy ships.', util: 'Works on its own. Heavy ships only.' };
const SHIP_SLOTS = { striker: 2, bob: 2, dispatcher: 2, zenith: 2, challenger: 3, spitfire: 3, executioner: 3, omen: 4, pancake: 4, insurgent: 4, corsair: 2, delta: 2, reaper: 3, wraith: 3, northstar: 4, lancer: 4 };
const slotsOf = k => ['gun', 'mis', 'tur', 'util'].slice(0, SHIP_SLOTS[k] || 2);
const WPN = {
  pulse: { s: 'gun', n: 'Pulse Laser', d: 'Balanced twin lasers. Reliable at any range.', p: 0, rof: 1, dmg: 1, v: 1 },
  rapid: { s: 'gun', n: 'Rapid Blaster', d: 'Sprays fast green bolts. Weak alone, deadly in a stream.', p: 6000, rof: .5, dmg: .6, v: 1.1, col: [.4, 1.25, .5], snd: 1.35 },
  ion: { s: 'gun', n: 'Ion Cannon', d: 'Tears through shields (x2.2) but barely scratches hull.', p: 9000, rof: 1.1, dmg: 1, v: 1, col: [.45, .6, 1.6], ion: [2.2, .45], snd: .75 },
  mass: { s: 'gun', n: 'Mass Driver', d: 'Slow, heavy slugs. Huge damage and knocks ships off course.', p: 12000, rof: 2.3, dmg: 2.8, v: 1.35, col: [1.25, .85, .4], big: 1.45, knock: 1, snd: .55 },
  homing: { s: 'mis', n: 'Homing Missiles', d: 'Lock on, fire, forget.', p: 0 },
  swarm: { s: 'mis', n: 'Swarm Pod', d: 'Four mini rockets per shot that fan out and chase.', p: 9000 },
  torp: { s: 'mis', n: 'Torpedo', d: 'Slow and huge: triple damage, wide blast, double vs capital ships.', p: 14000 },
  auto: { s: 'tur', n: 'Auto-Turret', d: 'A dorsal gun that shoots the nearest hostile by itself.', p: 10000 },
  pd: { s: 'tur', n: 'Point Defense', d: 'Shoots down missiles fired at you.', p: 8000 },
  mlaser: { s: 'util', n: 'Mining Laser', d: 'Your guns hit asteroids three times as hard.', p: 5000 },
  mines: { s: 'util', n: 'Mine Layer', d: 'Drops a proximity mine when someone sits on your tail.', p: 11000 },
  flares: { s: 'util', n: 'Countermeasures', d: 'Missiles fired at you often chase a flare instead.', p: 7000 },
};
for (const k in WPN) if (WPN[k].p) WPN[k].p *= PR;
const MK = ['Mk I', 'Mk II', 'Mk III'], MK_MUL = [1, 1.3, 1.65], MK_RANK = [1, 3, 6]; // Mk II needs Rank 3, Mk III needs Rank 6
const mkCost = (k, l) => M.round((WPN[k].p || 5000 * PR) * [.6, 1.1][l - 1] / 100) * 100; /* the two starter weapons have no price of their own: theirs counts as 5,000 at the same price scale as the rest (it was left unscaled, so their Mk II cost 3,000 cr beside 108,000 for a bought gun) */ // price to go from Mk l to Mk l+1
function WS() {
  if (!SAVE.wpn) SAVE.wpn = { own: { pulse: 1, homing: 1 }, fit: { gun: 'pulse', mis: 'homing' } };
  return SAVE.wpn;
}
function fitted(slot) { const w = WS(), k = w.fit[slot]; return k && w.own[k] && slotsOf(SAVE.ship).includes(slot) ? k : null }
const wmk = k => MK_MUL[(WS().own[k] || 1) - 1];
function gunW() { return WPN[fitted('gun') || 'pulse'] }

// ---- turret, point defense, mines, flares (player only) ----
const MINES = [];
let turT = 0, mineT = 0;
const mineGeo = new THREE.IcosahedronGeometry(1.6, 0), mineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .35, .2).multiplyScalar(2.5), toneMapped: false });
function updWeapons(dt) {
  const P = PLAYER;
  for (let i = MINES.length - 1; i >= 0; i--) {
    const mn = MINES[i]; mn.life -= dt; mn.m.rotation.x += dt * 2; mn.m.rotation.y += dt * 1.5; mn.m.scale.setScalar(1 + .25 * M.sin(mn.life * 8));
    let hit = mn.life <= 0;
    for (const s of SHIPS_LIVE) if (s.alive && s.team === 1 && s.pos.distanceTo(mn.m.position) < 45 + s.r) { hit = true; break }
    if (hit) {
      scene.remove(mn.m); MINES.splice(i, 1);
      if (mn.life > 0) { boom(mn.m.position, 1.8, true); for (const s of [...SHIPS_LIVE]) if (s.alive && s.team === 1) { const d = s.pos.distanceTo(mn.m.position); if (d < 110) damageShip(s, mn.dmg * (1 - d / 140), P, s.pos) } rockSplash(mn.m.position, 80, mn.dmg, P) }
    }
  }
  if (!P || !P.alive || GAME.dock) return;
  const tur = fitted('tur'), util = fitted('util');
  if (tur === 'auto' && (turT -= dt) <= 0) {
    let best = null, bd = GUN_RANGE; for (const s of SHIPS_LIVE) if (s.alive && s.team === 1) { const d = s.pos.distanceTo(P.pos); if (d < bd) { bd = d; best = s } }
    if (best) {
      turT = .42 / (1 + (WS().own.auto - 1) * .2);
      const from = _v1.copy(UP).applyQuaternion(P.q).multiplyScalar(P.h * .6).add(P.pos);
      const tof = bd / BOLT_V, aim = _v2.copy(best.pos).addScaledVector(best.vel, tof); const dir = _v3.copy(aim).sub(from).normalize();
      dir.x += rnd(-.015, .015); dir.y += rnd(-.015, .015); dir.normalize();
      fireBolt(from, dir, BOLT_V, P.team, 6 * wmk('auto') * (1 + SAVE.upg.gun * .1), P, [2, 1.3, .4], .9); sfx('laser', .2, 1.45, null, .05);
    } else turT = .3;
  }
  if (tur === 'pd' && (turT -= dt) <= 0) {
    turT = .25;
    const k = MISSILES.find(k => k.tgt === P && k.m.position.distanceTo(P.pos) < 330 + 60 * WS().own.pd);
    if (k) { turT = .6 / (1 + (WS().own.pd - 1) * .25); boom(k.m.position, .7, false); sparks(k.m.position, [2, 1.3, .4], 10); flash(k.m.position, [2, 1.3, .4], 2); k.life = 0; sfx('laser', .3, 1.6); feed('<b>Missile</b> shot down') }
  }
  if (util === 'mines' && (mineT -= dt) <= 0) {
    const bk = fwdOf(P, _v4).negate();
    const tail = SHIPS_LIVE.find(s => s.alive && s.team === 1 && s.pos.distanceTo(P.pos) < 300 && _v1.copy(s.pos).sub(P.pos).normalize().dot(bk) > .7);
    if (tail) { mineT = 7 / (1 + (WS().own.mines - 1) * .25); const m = new THREE.Mesh(mineGeo, mineMat); m.position.copy(P.pos).addScaledVector(bk, P.l * .8 + 6); scene.add(m); MINES.push({ m, life: 25, dmg: 130 * wmk('mines') }); sfx('click', .5, .6); feed('<b>Mine</b> dropped') } else mineT = .4;
  }
}
function clearMines() { for (const mn of MINES) scene.remove(mn.m); MINES.length = 0 }
// flares: called when a missile is fired at the player
function flareCheck(k) {
  if (fitted('util') !== 'flares' || M.random() > .35 + .12 * WS().own.flares) return;
  setTimeout(() => { if (k.life > 0 && PLAYER) { k.lost = true; for (let i = 0; i < 6; i++) { _v2.set(rnd(-1, 1), rnd(-.2, .6), rnd(-1, 1)).normalize().multiplyScalar(rnd(20, 50)); emit(PLAYER.pos, _v2, rnd(1, 1.6), rnd(2, 3), 1, [2.5, 1.6, .6], 1, .4) } sfx('whoosh', .35, 1.6); feed('<b>Flares</b> decoyed a missile') } }, 450);
}

// ---- loot: weapon crates from aces, capital ships and the odd salvage cache ----
function rollWeapon() {
  const ks = Object.keys(WPN).filter(k => WPN[k].p > 0); const w = WS();
  const up = ks.filter(k => w.own[k] && w.own[k] < 3);
  if (up.length && M.random() < .4) return { k: pick(up), up: true };
  const fresh = ks.filter(k => !w.own[k]); return fresh.length ? { k: pick(fresh) } : (up.length ? { k: pick(up), up: true } : null);
}
function collectWeapon(d) {
  const w = WS(), cur = w.own[d.k] || 0;
  if (cur >= 3) { const v = 1500 * CR; SAVE.cash += v; feed(`<b>+${v} cr</b> Sold spare ${WPN[d.k].n}`); return }
  w.own[d.k] = cur + 1; save();
  banner(`${WPN[d.k].n} ${MK[cur]}`, cur ? 'Weapon upgraded. Fit it in the Workshop.' : `New weapon! Fit it in the Workshop (${SLOT_N[WPN[d.k].s]}).`); sfx('alert', .6); say('mod');
}
// ================= tail gun: a belly turret on every ship that guards your six =================
// It only covers what the nose guns can't: fighters behind or below you, and only up close.
const TAIL_R = 550;
let tailT = 0;
function mountTail(P) {
  // a small ball gun port: just the dome and twin barrels of the Quaternius twin laser (no big base),
  // set into the real belly plating where a ray finds it, and painted in the ship's own main colour
  const t = MODELS.turret_Laser_Doble.clone(); t.userData.turret = 1;
  t.traverse(o => { if (o.name === 'Laser_Doble_Base') o.visible = false });
  t.updateMatrixWorld(true);
  t.traverse(o => { if (o.isMesh && o.visible) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (b.max.x - b.min.x < .2 && b.max.z - b.min.z < .2) o.visible = false } }); // the thin antenna spike
  const bb = new THREE.Box3(); t.traverseVisible(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)) } });
  const k = P.w * .075 / M.max(.01, bb.max.x - bb.min.x); t.scale.setScalar(k); t.position.y = -bb.min.y * k; // dome base at the mount
  const hull = P.m.children[0] || P.m; P.m.updateMatrixWorld(true);
  const z = -P.l * .18, from = P.m.localToWorld(V3(0, -P.h * 2, z)), dn = V3(0, 1, 0).applyQuaternion(P.m.quaternion);
  _rc.set(from, dn); _rc.far = P.h * 4; const hit = _rc.intersectObject(hull, true).find(h => h.object.isMesh && h.object.visible);
  const mg = new THREE.Group(); mg.rotation.x = M.PI; // hung upside down under the belly
  paintTurret(t, shipPaint(hull) || hullCol(hit)); if (hit) mg.position.copy(P.m.worldToLocal(hit.point.clone())); else mg.position.set(0, -P.h * .3, z);
  mg.translateY(-(bb.max.y - bb.min.y) * k * .35); // sink the dome into the plating so it reads as a port, never a gap
  mg.add(t); P.m.add(mg);
  P.tail = { mg, obj: t, tgt: null, fireT: 0 };
}
const _tw = V3(), _tf = V3(), _td = V3(), _tu = V3();
function updTail(dt) {
  const P = PLAYER; if (!P || !P.alive || !P.tail || GAME.lane || GAME.dock || GAME.jump || P.cruise === 2 || GAME.mode === 'title') return;
  const T = P.tail; T.fireT = M.max(0, T.fireT - dt);
  if (T.last && !T.last.alive) { if (performance.now() / 1000 - T.lastT < .7) say('tail_kill'); T.last = null }
  T.mg.getWorldPosition(_tw); fwdOf(P, _tf); _tu.set(0, 1, 0).applyQuaternion(P.q);
  // shells in flight: each bursts where it was aimed (Jacob, Dec 13: "a laser flak canon that shoots away pursuers but also has a good chance of shooting down pursuing enemy missiles")
  for (let i = TFLAK.length - 1; i >= 0; i--) { const f = TFLAK[i]; f.t -= dt; if (f.t <= 0) { tailBurst(f, P); TFLAK.splice(i, 1) } }
  if ((tailT -= dt) > 0) return;
  // 1) missiles chasing you come first: anything but dead ahead, inside TAIL_MIS
  let mis = null, md = TAIL_MIS;
  for (const k of MISSILES) {
    if (k.tgt !== P || k.lost || k.life <= 0 || !k.owner || k.owner.player || TFLAK.some(f => f.k === k && f.t > .05)) continue;
    const d = k.m.position.distanceTo(_tw); if (d > md) continue;
    if (_td.copy(k.m.position).sub(_tw).divideScalar(d).dot(_tf) > .6) continue;
    mis = k; md = d;
  }
  // 2) otherwise fighters behind or below you
  let best = null, bd = TAIL_R;
  if (!mis) for (const s of SHIPS_LIVE) {
    if (!s.alive || s.team !== 1) continue;
    const d = s.pos.distanceTo(_tw); if (d > bd) continue;
    _td.copy(s.pos).sub(_tw).divideScalar(d);
    const fwd = _td.dot(_tf), up = _td.dot(_tu);
    if (fwd > .15) continue; // never forward: anything ahead of the wings is the main guns' job
    if (!(fwd < -.25 || up < -.35)) continue; // only behind you, or below you
    best = s; bd = d;
  }
  T.tgt = best; T.mis = mis;
  if (!mis && !best) { tailT = .2; return }
  const tp = mis ? mis.m.position : best.pos, d = mis ? md : bd, tof = d / TAIL_V;
  if (mis) _td.copy(tp).addScaledVector(_v1.copy(FWD).applyQuaternion(mis.m.quaternion), mis.v * tof);
  else _td.copy(best.pos).addScaledVector(best.vel, tof).addScaledVector(P.vel, -tof * .5); // lead it, allowing for our own speed
  tailT = mis ? .4 : .32;
  const lp = T.mg.worldToLocal(_v1.copy(_td)); T.obj.rotation.y = M.atan2(lp.x, lp.z);
  const dir = _v3.copy(_td).sub(_tw).normalize();
  const from = _v2.copy(_tw).addScaledVector(dir, P.w * .2);
  fireBolt(from, dir, TAIL_V, P.team, 0, P, [.6, 1.7, 2.6], 1.6); { const tb = BOLTS[BOLTS.length - 1]; tb.life = tof; tb.ghost = 1 } // a tracer shell; the burst does the work
  TFLAK.push({ p: _td.clone(), t: tof, k: mis, s: best });
  flash(from, [.6, 1.7, 2.6], 2.4); sfx('flak', .22, 1.35, null, .08); T.fireT = .35; if (best) { T.last = best; T.lastT = performance.now() / 1000 }
}
// the tail flak burst: shreds a missile now and then, and slaps fighters around it off your six
const TFLAK = [], TAIL_V = 900, TAIL_MIS = 450;
function tailBurst(f, P) {
  const at = f.k && f.k.life > 0 ? f.k.m.position : f.p;
  sparks(at, [.7, 1.6, 2.4], 9); flash(at, [.6, 1.5, 2.4], 3.2); puff(at, [.5, 1.1, 1.8], 16, .25, 0);
  if (f.k && f.k.life > 0 && M.random() < .2) { boom(f.k.m.position, .8, false); f.k.life = 0; feed('<b>Missile</b> shot down by your tail gun'); return } // about a 2 in 3 chance across a missile's run in
  const dmg = 18 * (1 + SAVE.upg.gun * .1) * (1 + perk('gun') * .06);
  for (const s of [...SHIPS_LIVE]) {
    if (!s.alive || s.team !== 1) continue;
    const dd = s.pos.distanceTo(at); if (dd > 45 + s.r) continue;
    damageShip(s, dmg * (1 - .35 * dd / (45 + s.r)), P, at);
    if (!s.alive) continue;
    _v1.copy(s.pos).sub(P.pos).normalize(); s.vel.addScaledVector(_v1, 35); // shoved back off your tail
    if (s.ai && s.tgt === P && s.breakT <= 0 && M.random() < .35) { s.breakT = rnd(1.4, 2.4); s.breakDir.copy(_v1).add(_v2.set(rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6))).normalize() } // and often breaks off its run
  }
}

// ================= visible upgrades =================
/* (Jacob, Dec 20: "just a bunch of blocks and floating gun assets that don't look good") the home-made Blender kit and its ray-cast
   placement are gone. Upgrades now show as real Sketchfab models (models/ship_parts.glb, credited in CREDITS.md, all CC BY), each seated at a spot picked by hand for that ship in Blender. Jacob approved the Lancer
   style frame on Dec 20 and the rollout to every player ship the same day.
   Spots are in the ship model's own file units (measured on the model in Blender, glTF axes: +z toward the nose), mirrored left/right,
   and the parts are hung on the model itself so they keep any turn the model carries. len is the model's nose-to-tail length. */
/* the old kit file stays loaded only for the Imperial capital ship's engine collars (e_cap.js) */
function kitPart(name) { const src = MODELS.ship_kit && MODELS.ship_kit.getObjectByName(name); return src ? src.clone(true) : null }
/* Dec 20 rollout: the other 16 ships' spots were found by a Blender script (widest wing station, hull surface under and over it,
   spine and belly), checked in renders and fixed by hand where needed (Wraith plates, Reaper missiles). cx: hull centre for mirroring.
   eng: [x, y, z, nozzle diameter as a fraction of len]. */
/* (Jacob, Dec 20, on the Striker: "what are all these chunky things on this ship?") the automatic spots made oversized, chunky parts on other
   ships, so only ships checked one by one in the game show parts; the rest keep their spots below, switched off until each is checked. */
/* (Jacob, Dec 21: "Ship upgrades ... need to be finished") every player ship shows its parts again. Spots re-found Dec 21 by seating each
   part against the hull in the game itself: a ray from below finds the underside of the wing, and a spot is only kept where the hull runs
   flat over the whole part and on both sides of it, so nothing floats. Gun pods at 22-45% of the half span, missiles at 55-85% (the
   Zenith's under the hull, not on its ring). Engine nozzles sit at the engine glow, set three quarters into the engine so only the lip shows.
   Each ship was checked in renders from four sides. The Wraith keeps its flat stealth vents (no nozzles). */
const PARTS_ON = ['Lancer', 'Striker', 'Bob', 'Dispatcher', 'Challenger', 'Spitfire', 'Executioner', 'Omen', 'Pancake', 'Zenith', 'Corsair', 'Delta', 'Reaper', 'Wraith', 'Northstar', 'Insurgent'];
const PART_MOUNTS = {
  Lancer: { len: .2536, gun: [.0186, -.006, .0427], mis: [.0406, -.0059, .0453], eng: [[.0098, -.0012, -.0891, .04], [-.0098, -.0012, -.0891, .04]],
    arm: [.022, .0038, .0375], armN: [.31, .92, -.235], shd: [0, .0039, -.0181], cargo: [0, -.0036, -.008] },
  Bob: { len: 5.6123, cx: 0, gun: [1.6804, -0.62998, -0.27643], mis: [3.6758, -0.33189, -0.70483], eng: [[1.0502, -0.16185, -1.225, 0.1871], [-1.0502, -0.16185, -1.225, 0.1871]] },
  Challenger: { len: 10.18, cx: 0, gun: [1.1552, -0.66912, 2.0077], mis: [3.0194, -0.16695, -1.8235], eng: [[0, 0.53847, -2.7143, 0.1444]] },
  Corsair: { len: 11.874, cx: 0.00511, gun: [1.0207, -0.14524, 0.62524], mis: [1.9922, 0.14975, -0.38013], eng: [[0.29949, 0.57881, -5.5622, 0.0248], [-0.28927, 0.57881, -5.5504, 0.0248], [0.29949, -0.53464, -5.5622, 0.0248], [-0.28927, -0.53464, -5.5504, 0.0248]] },
  Delta: { len: 3.0498, cx: 0, gun: [0.25359, 0.12033, 0.16552], mis: [0.65746, 0.24925, -0.52475], eng: [[0.18785, 0.42332, -1.2462, 0.0554], [-0.18785, 0.42332, -1.2462, 0.0554], [0.61989, 0.49258, -1.196, 0.0493], [-0.61989, 0.49258, -1.196, 0.0493], [0.7326, 0.31942, -1.199, 0.0493], [-0.7326, 0.31942, -1.199, 0.0493]] },
  Dispatcher: { len: 10.263, cx: 0, gun: [1.0911, -0.41405, -0.67655], mis: [1.5325, -1.0433, 2.3887], eng: [[0.29423, -0.12566, -1.8674, 0.043], [-0.29423, -0.12566, -1.8674, 0.043]] },
  Executioner: { len: 9.2022, cx: 0, gun: [1.353, -0.38679, 1.5722], mis: [3.5077, -0.51721, -1.6608], eng: [[1.0022, 0.14883, -2.6531, 0.1089], [-1.0022, 0.14883, -2.6531, 0.1089], [4.6102, 0.20424, -2.8556, 0.098], [-4.6102, 0.20424, -2.8556, 0.098]] },
  Insurgent: { len: 10.95, cx: 0, gun: [0.96005, -0.44315, 1.5213], mis: [1.5305, -0.31342, 1.5067], eng: [[0.72352, 0.30257, -2.3582, 0.0712], [-0.72352, 0.30257, -2.3582, 0.0712], [2.5601, -0.21412, -2.0428, 0.0457], [-2.5601, -0.21412, -2.0428, 0.0457]] },
  Marauder: { len: 0.95801, cx: -0.00171, gun: [0.10829, -0.17564, -0.00312], mis: [0.22173, -0.14178, -0.09221], eng: [[0.10829, 0.08095, -0.43614, 0.1435], [-0.11171, 0.08095, -0.43614, 0.1435], [0.16329, -0.03191, -0.42656, 0.1005], [-0.16671, -0.03191, -0.42656, 0.1005]] },
  Northstar: { len: 5.0784, cx: 0.02223, gun: [0.55514, -0.05036, 0.16084], mis: [1.2712, 0.10606, -0.35378], eng: [[0.02223, 0.18685, -2.4055, 0.0656]] },
  Omen: { len: 12.581, cx: 0, gun: [1.8857, -0.32071, 2.3301], mis: [4.1549, -0.88478, -1.7757], eng: [[0, -0.27726, -2.8442, 0.1219]] },
  Pancake: { len: 8.2328, cx: 0, gun: [1.8116, -0.93531, 1.3195], mis: [3.6758, -0.33081, 0.89691], eng: [[0.52511, 0.0646, -2.5677, 0.1021], [-0.52511, 0.0646, -2.5677, 0.1021]] },
  Reaper: { len: 32.377, cx: 0, gun: [5.9526, 0.50386, -0.31718], mis: [12.078, -0.83878, -2.249], eng: [[3.7959, 1.2618, -15.497, 0.0853], [-3.7959, 1.2618, -15.497, 0.0853]] },
  Spitfire: { len: 7.5333, cx: 0, gun: [1.5522, -0.56719, -0.27425], mis: [3.6833, -0.61819, -0.97484], eng: [[4.42, 0.32713, -2.1057, 0.1676], [-4.42, 0.32713, -2.1057, 0.1676], [4.42, -1.3227, -2.0681, 0.1676], [-4.42, -1.3227, -2.0681, 0.1676]] },
  Striker: { len: 8.4262, cx: 0, gun: [1.12, -0.58621, 1.2205], mis: [1.7618, -0.79704, 0.6475], eng: [[0, 0.178, -3.1068, 0.0597], [1.3591, -0.35893, -2.118, 0.0478], [-1.3591, -0.35893, -2.118, 0.0478]] },
  Wraith: { len: 5.7969, cx: 0, gun: [1.1032, 1.0804, -0.60414], mis: [2.4132, 0.9289, -1.1916], eng: [] },
  Zenith: { len: 12.069, cx: 0, gun: [0.97081, -1.3413, 2.1616], mis: [1.0552, -1.2887, 1.9444], eng: [[0.95674, -0.15049, -3.0258, 0.0513], [-0.95674, -0.15049, -3.0258, 0.0513]] },
};
function fitKit(m, def, u, fin) {
  const hull = m.children[0];
  for (const par of [m, hull]) { const old = par && par.children.find(c => c.userData.kit); if (old) par.remove(old) }
  const mt = def && PARTS_ON.includes(def.model) && PART_MOUNTS[def.model]; if (!MODELS.ship_parts || !mt || !u || !hull) return;
  const g = new THREE.Group(); g.userData.kit = 1; const L = mt.len;
  /* n: the hull's surface normal at the spot, for parts laid flat on a sloped panel (part's up turned onto it) */
  const put = (name, p, len, n) => { const src = MODELS.ship_parts.getObjectByName(name); if (!src) return; const o = src.clone(true); o.position.set(p[0], p[1], p[2]); o.scale.setScalar(len);
    if (n) o.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(n[0], n[1], n[2]).normalize()); g.add(o); return o };
  const pair = (name, p, len, n) => { put(name, p, len, n); put(name, [2 * (mt.cx || 0) - p[0], p[1], p[2]], len, n && [-n[0], n[1], n[2]]) };
  /* (Jacob, Dec 20: "they need to be more subtle, not giant objects added to the ship to make it look weird"; he approved the subtle
     style frame) small parts tucked under the wings and on the engines only. Armour, Shield and Cargo show no object on the hull. */
  /* Laser Cannons: a small laser pod tucked under each wing root, a touch longer at levels 3 and 5 */
  if (u.gun > 0 && mt.gun) pair('gun_pod', mt.gun, L * (u.gun >= 5 ? .14 : u.gun >= 3 ? .13 : .12));
  /* Missile Rack: a missile under each wingtip, bigger at levels 3 and 5 */
  if (u.mis > 0 && mt.mis) pair('missile', mt.mis, L * (u.mis >= 5 ? .11 : u.mis >= 3 ? .1 : .09));
  /* Engines: a gunmetal thrust nozzle on every engine */
  if (u.eng > 0 && mt.eng) for (const e of mt.eng) { const o = put('eng_nozzle', e, L * e[3]); if (o) o.scale.z = L * M.min(e[3], .05) } /* wide engines: as wide as the engine, never a long can */
  if (!g.children.length) return;
  g.traverse(o => { o.userData.kit = 1 }); hull.add(g); if (fin) applyFinish(g, fin); return g;
}
