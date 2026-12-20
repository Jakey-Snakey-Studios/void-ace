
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
// (Jacob, Dec 13: "can blender enhance the upgrades") every upgrade level now shows on the ship. The parts are a small kit built in Blender
// (models/ship_kit.glb): barrel shrouds and a twin heavy cannon (Laser Cannons), pylons and missiles (Missile Rack), bolted armour plates
// (Armour Plating), nozzle collars and booster pods (Engines), glowing emitters (Shield Generator) and belly pods (Cargo Hold).
// Each part is seated where a ray finds the real hull, so it fits all 17 ships, and the painted parts take the ship's own main colour.
/* (Jacob, Dec 20: "just a bunch of blocks and floating gun assets that don't look good") the home-made kit is off on every ship while the
   upgrades are reworked with real models, one ship first as a style frame. Upgrades still work; they just don't show on the hull. */
const KIT_ON = false;
const _krc = new THREE.Raycaster(), _kInv = new THREE.Matrix4();
function kitPart(name) { const src = MODELS.ship_kit && MODELS.ship_kit.getObjectByName(name); return src ? src.clone(true) : null }
function fitKit(m, def, u, fin) {
  const old = m.children.find(c => c.userData.kit); if (old) m.remove(old);
  if (!KIT_ON || !MODELS.ship_kit || !def || !u) return;
  const hull = m.children[0]; if (!hull) return;
  const bb = new THREE.Box3(); m.updateMatrixWorld(true); _kInv.copy(m.matrixWorld).invert();
  hull.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(_kInv)) } });
  const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, l = bb.max.z - bb.min.z, cx = (bb.max.x + bb.min.x) / 2, cy = (bb.max.y + bb.min.y) / 2, cz = (bb.max.z + bb.min.z) / 2;
  // cast in the ship's own frame: from a local point along a local direction; returns the local hit point
  const cast = (fx, fy, fz, dx, dy, dz) => {
    const from = m.localToWorld(V3(fx, fy, fz)), dir = V3(dx, dy, dz).transformDirection(m.matrixWorld);
    _krc.set(from, dir); _krc.far = 1e4; const hit = _krc.intersectObject(hull, true).find(x => x.object.isMesh && x.object.visible);
    if (!hit) return null; const p = m.worldToLocal(hit.point.clone());
    p.n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).transformDirection(_kInv) : V3(-dx, -dy, -dz); if (p.n.dot(V3(dx, dy, dz)) > 0) p.n.negate(); return p;
  };
  // narrow hulls have gaps (prongs, split wings): try a few nearby spots, nearest the ideal one first
  const scan = (xs, ys, zs, d, ok) => { for (const z of zs) for (const x of xs) for (const y of ys) { const p = cast(x, y, z, d[0], d[1], d[2]); if (p && (!ok || ok(p))) return p } return null };
  const sideOk = p => M.abs(p.n.x) > .6 && M.abs(p.y - cy) < h * .3, topOk = p => p.n.y > .6; // plates only on panels that really face out, never on a fin edge
  const fr = a => a.map(f => cz + f * l), xr = a => a.map(f => cx + f * w), yr = a => a.map(f => cy + f * h);
  const paint = shipPaint(hull), pm = {};
  const dress = (o, glow) => { o.traverse(c => { if (!c.isMesh) return; const n = c.material.name; if (n === 'kit_paint' && paint) { c.material = pm.p || (pm.p = c.material.clone()); pm.p.color.copy(paint).multiplyScalar(.78); pm.p.metalness = .55; pm.p.roughness = .62; fleetFinish(pm.p); pm.p.envMapIntensity = .9 /* the ship colour, a shade darker and duller, so bolt-on parts read as fitted, not plastic */ } else if (glow && /glow/.test(n)) { c.material = c.material.clone(); c.material.emissiveIntensity *= glow } }); return o };
  const g = new THREE.Group(); g.userData.kit = 1; const S = l; // parts are sized from the hull length
  const put = (name, p, sc, ry = 0, rz = 0, glow) => { const o = kitPart(name); if (!o || !p) return null; dress(o, glow); o.position.copy(p); o.rotation.set(0, ry, rz); o.scale.setScalar(sc); g.add(o); return o };
  // seat a part on the hull: its local +Y along the surface normal (or against it, for parts that hang), its nose kept pointing forward.
  // The tilt is halved toward the cast axis so a part on a sharply sloped panel still reads as level with the ship.
  const seat = (name, p, sc, axis, hang, glow) => { const o = put(name, p, sc, 0, 0, glow); if (!o) return null;
    const n = p.n.clone().lerp(axis, .5).normalize(); if (hang) n.negate();
    const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n), f = V3(0, 0, 1).applyQuaternion(q), want = V3(0, 0, 1).projectOnPlane(n);
    if (want.lengthSq() > 1e-4) { want.normalize(); const a = M.atan2(V3().crossVectors(f, want).dot(n), f.dot(want)); q.premultiply(new THREE.Quaternion().setFromAxisAngle(n, a)) }
    o.quaternion.copy(q); return o };
  // Laser Cannons: shrouds over the wing guns (levels 1-4, bigger from 3), a twin heavy cannon at 5
  if (u.gun > 0) for (const sx of [1, -1]) {
    const p = scan([cx + sx * w], yr([-.08, .05, -.2, .15, -.3]), fr([.3, .22, .14, .06]), [-sx, 0, 0]); if (!p) continue; p.x += sx * S * .012;
    if (u.gun >= 5) put('gun_heavy', p, S * .13); else put('gun_shroud', p, S * (u.gun >= 3 ? .16 : .12));
  }
  // Missile Rack: a pylon under each side, one missile on it, two from level 3, three at 5
  if (u.mis > 0) for (const sx of [1, -1]) {
    const p = scan(xr([.28, .22, .34, .16, .1].map(f => f * sx)), [bb.min.y - h], fr([.04, -.06, .12, -.14]), [0, 1, 0]); if (!p) continue; const sc = S * .13; p.y += sc * .02;
    const rk = seat('mis_rack', p, sc, V3(0, 1, 0), true); if (!rk) continue; const n = u.mis >= 5 ? 3 : u.mis >= 3 ? 2 : 1;
    for (let i = 0; i < n; i++) { const ms = kitPart('missile'); if (!ms) break; dress(ms); ms.position.set((i - (n - 1) / 2) * .15, -.35, 0); ms.scale.setScalar(.95); rk.add(ms) }
  }
  // Armour Plating: flank plates from level 2, a nose plate from 4, a spine plate at 5
  if (u.hull >= 2) for (const sx of [1, -1]) { const p = scan([cx + sx * w], yr([0, .1, -.1, .2, -.2]), fr([.1, .02, .18, -.06, -.14]), [-sx, 0, 0], sideOk); if (p) seat('armor_plate', p, S * .12, V3(sx, 0, 0)) }
  if (u.hull >= 4) { const p = scan([cx], [bb.max.y + h], fr([.22, .15, .08, .02]), [0, -1, 0], topOk); if (p) seat('armor_plate', p, S * .12, V3(0, 1, 0)) }
  if (u.hull >= 5) { const p = scan([cx], [bb.max.y + h], fr([-.12, -.2, -.05]), [0, -1, 0], topOk); if (p) seat('armor_plate', p, S * .11, V3(0, 1, 0)) }
  // Engines: a glowing nozzle collar on every engine from level 1, booster pods on the flanks from 4
  if (u.eng > 0) {
    const en = ENG[def.model], ex = ['Spitfire', 'Executioner', 'Omen', 'Bob', 'Challenger'].includes(def.model) ? w * .3 : w * .16;
    const pts = en ? en.map(e => [V3(e[0] * w, e[1] * h, e[2] * l), M.max(.35, e[3] * w)]) : [[V3(ex, 0, -l * .5), M.max(.55, w * .085)], [V3(-ex, 0, -l * .5), M.max(.55, w * .085)]];
    for (const [p, r] of pts) put('eng_ring', p, r * 1.05, 0, 0, .6 + u.eng * .25);
    if (u.eng >= 4) for (const sx of [1, -1]) { const p = cast(cx + sx * w, cy, cz - l * .3, -sx, 0, 0); if (p) put('eng_booster', p.add(V3(sx * S * .02, 0, 0)), S * .2, 0, 0, 1) }
  }
  // Shield Generator: an emitter on the spine, more on the wings from level 3, brighter every level
  if (u.shd > 0) {
    const gl = .5 + u.shd * .3, sc = S * .085;
    { const p = scan([cx], [bb.max.y + h], fr([-.05, -.15, .05]), [0, -1, 0]); if (p) seat('shd_emitter', p, sc, V3(0, 1, 0), false, gl) }
    if (u.shd >= 3) for (const sx of [1, -1]) { const p = scan(xr([.4, .3, .22].map(f => f * sx)), [bb.max.y + h], fr([-.08, -.18, .02]), [0, -1, 0]); if (p) seat('shd_emitter', p, sc * .8, V3(0, 1, 0), false, gl) }
  }
  // Cargo Hold: a belly pod from level 2, two side by side from 4
  if (u.cargo >= 2) { const xs = u.cargo >= 4 ? [-.14, .14] : [0]; for (const fx of xs) { const p = scan([cx + fx * w, cx + fx * w * .5], [bb.min.y - h], fr([.12, .04, .2, -.04, -.12]), [0, 1, 0]); if (p) seat('cargo_pod', p, S * .15, V3(0, 1, 0), true) } }
  g.traverse(o => { o.userData.kit = 1 }); m.add(g); if (fin) applyFinish(g, fin); return g;
}
