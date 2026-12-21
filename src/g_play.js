
// ================= player control =================
let apHold = 0, fireCd = 0, evadeSide = 1;
function updPlayer(dt) {
  const P = PLAYER; if (!P || !P.alive) return;
  P.hitT = M.max(0, P.hitT - dt);
  // shields recharge after a pause
  // Halo / Gears of War style (Jacob, Dec 10): no bars on screen, the screen itself tells you how hurt you are, and both layers grow back.
  // Shields refill about 3 s after the last hit and take ~3.5 s to fill; the hull starts mending after 6 s clear and takes ~9 s,
  // so breaking off to recover is a real choice and a fight still leaves you exposed for a while
  P.shT -= dt; if (P.shT <= 0 && P.sh < P.shMax) { if (P.sh <= 0 && !P.shUp) { P.shUp = 1; sfx('shield', .4, .7) } P.sh = M.min(P.shMax, P.sh + P.shMax * .29 * DIFF().regen * dt) }
  if (P.sh > 0) P.shUp = 0;
  P.hullT = (P.hullT || 0) - dt; if (P.hullT <= 0 && P.hp < P.hpMax) P.hp = M.min(P.hpMax, P.hp + P.hpMax * .11 * DIFF().regen * dt);
  updRepair(P, dt);
  // missiles recharge (Battlefront-style cooldown)
  if (P.misN < P.misMax) { P.misRe += dt; if (P.misRe > 7) { P.misRe = 0; P.misN++ } } else P.misRe = 0;
  P.evadeT -= dt; P.evadeCd -= dt;
  if (GAME.lane) { readPad(); updLane(dt); return } /* (Jacob, Dec 20: "cant exit lane with A on controller") the pad is read in gatherInput below, which a lane skipped, so A never reached Exit Lane */
  if (GAME.jump) return;
  if (GAME.dock) { updDock(dt); return }
  if (GAME.intro) { fly(P, 0, 0, 0, .85, false, dt); return } // the intro film flies the ship straight
  gatherInput(dt);
  const manual = M.abs(IN.pitch) + M.abs(IN.yaw) + M.abs(IN.roll) > .3;
  straightT = M.abs(IN.pitch) + M.abs(IN.yaw) < .15 && !IN.fire ? straightT + dt : 0; if (GAME.launchT > 0) GAME.launchT -= dt;
  // throttle
  if (IN.thrUp) P.thr = M.min(1, P.thr + dt * .8); if (IN.thrDn) P.thr = M.max(.15, P.thr - dt * .8);
  let thr = IN.slow ? .1 : P.thr;
  // autopilot
  let pitch = IN.pitch, yaw = IN.yaw;
  if (window.__bot && GAME.tgt) { steer(PLAYER, leadPoint(GAME.tgt), ST); pitch = ST.pitch; yaw = ST.yaw; IN.fire = ST.dot > .97 && ST.dist < 1500; if (ST.dist < 150) { pitch = 1 } }
  if (GAME.ap) {
    if (manual) { apHold += dt; if (apHold > .35) { GAME.ap = null; banner('Autopilot Off', ''); P.cruise = 0 } } else apHold = 0;
    if (GAME.ap) {
      const n = apNext();
      if (!n) GAME.ap = null; else {
        steer(P, skirt(P.pos, n.pos, _vSk), ST); ST.dist = n.pos.distanceTo(P.pos); pitch = ST.pitch; yaw = ST.yaw; thr = 1; // goes round a planet that is in the way
        GAME.apLabel = n.label;
        if (!n.gate && !n.lane && n.pos.distanceTo(P.pos) < (GAME.wp.kind === 'st' ? 500 : 350)) { GAME.ap = null; P.cruise = 0; banner('Arrived', GAME.wp.label); if (GAME.wp.kind === 'st') { const s = nearStation(); s && (GAME.ctxHint = 1) } }
        else if (ST.dist > 2500 && ST.dot > .9 && !P.cruise && !hostileNear(1500)) startCruise();
        if (n.lane && ST.dist < 600) P.cruise = 0;
      }
    }
  }
  // cruise engine (Freelancer): charges, then 450+ m/s until you fight
  if (PRESS.has('cruise')) { if (P.cruise) { P.cruise = 0; banner('Cruise Off', '') } else startCruise() }
  if (P.cruise === 1) { P.cruiseCh += dt; if (P.cruiseCh > 1.4) { P.cruise = 2; say('cruise'); P.cruiseSpd = 480 + SAVE.upg.eng * 25; sfx('whoosh', .55, .8) } }
  // (Jacob, Dec 12 14:15) guns are locked while the cruise engine charges or runs: fire does nothing and never drops you out of cruise. A short hint shows when you try
  P.gunLockT = M.max(0, (P.gunLockT || 0) - dt);
  if (P.cruise && IN.fire) { IN.fire = false; P.gunLockT = 1.6 }
  if (FEAT.cold && (IN.fire || PRESS.has('mis'))) { IN.fire = false; PRESS.delete('mis'); P.gunLockT = 1.6 } // Solace: weapons stay cold inside the sanctuary buoys
  if (P.cruise && (P.hitT > 0 || IN.boost)) { P.cruise = 0; if (P.hitT > 0) banner('Cruise Disrupted', '') }
  P.cruiseSpdUse = P.cruise === 2;
  // aim help: when the target's lead point is near the crosshair, the nose drifts onto it and slows a little (sticky aim)
  if (SAVE.set.aim && GAME.tgt && !GAME.ap && !window.__bot && !GAME.tgt.isRock && P.cruise !== 2) {
    const lp = leadPoint(GAME.tgt); _v1.copy(lp).sub(P.pos); const d = _v1.length();
    if (d < 1700) {
      _v1.divideScalar(d); const ang = M.acos(M.min(1, fwdOf(P, _v4).dot(_v1)));
      const AW = SAVE.set.auto ? .26 : .2; // Auto Aim pulls the nose on from a little further out
      if (ang < AW) {
        _v2.copy(_v1).applyQuaternion(_q1.copy(P.q).invert());
        const k = (DEV === 'mouse' ? .55 : 1) * (1 - ang / AW) * (SAVE.set.auto ? 2.6 : 2.2), sticky = 1 - .3 * (1 - ang / AW);
        pitch = clamp(pitch * sticky + _v2.y * k * 3, -1, 1); yaw = clamp(yaw * sticky - _v2.x * k * 3, -1, 1);
      }
    }
  }
  // flight assist (subtle): eases off the throttle when something is about to fill the windscreen,
  // nudges the nose around an obstacle you're about to clip, and stops you overshooting a close target
  P.assistT = 0;
  if (SAVE.set.assist !== 0 && !GAME.ap && !GAME.lane && P.cruise !== 2 && !IN.boost) {
    const fw = fwdOf(P, _v4), look = P.spd * 1.3 + 60; let danger = 0, from = null;
    for (const o of OBST) {
      if (!o.r || o.ring || o.gate) continue; _v1.copy(o.pos).sub(P.pos); const along = _v1.dot(fw); if (along < 0 || along > look + o.r) continue;
      const side = _v1.addScaledVector(fw, -along).length(), clear = o.r + P.r + 18;
      if (side < clear) { const dgr = (1 - M.max(0, along - o.r) / look) * (1 - side / clear * .5); if (dgr > danger) { danger = dgr; from = o } }
    }
    if (danger > 0) {
      thr = M.min(thr, 1 - .7 * danger); P.assistT = danger;
      if (M.abs(pitch) + M.abs(yaw) < .6) { // only steer when you aren't already steering hard
        _v2.copy(P.pos).sub(from.pos); _v2.addScaledVector(fw, -_v2.dot(fw)); if (_v2.lengthSq() < 1) _v2.set(0, 1, 0);
        _v2.normalize().applyQuaternion(_q1.copy(P.q).invert());
        pitch = clamp(pitch - _v2.y * .55 * danger, -1, 1); yaw = clamp(yaw + _v2.x * .55 * danger, -1, 1);
      }
    }
    const tg = GAME.tgt;
    if (tg && tg.alive !== false && !tg.isRock && tg.pos) {
      _v1.copy(tg.pos).sub(P.pos); const d = _v1.length(), ahead = _v1.dot(fw) / (d || 1);
      if (d < 260 && ahead > .6) { const tv = tg.spd || (tg.vel ? tg.vel.length() : 0), top = P.def.spd * PACE.spd; thr = M.min(thr, clamp(tv / top + .12 + (d - 120) / 400, .25, 1)); P.assistT = M.max(P.assistT, .3) }
    }
  }
  const saved = P.cruise; if (P.cruise !== 2) P.cruise = 0;
  fly(P, pitch, yaw, IN.roll, thr, IN.boost && !P.cruiseSpdUse, dt);
  P.cruise = saved;
  if (IN.boost && P.boosting && !P.wasBoost) { sfx('boost', .62); addTrauma(.22) } P.wasBoost = P.boosting;
  // targeting
  if (PRESS.has('tgt')) cycleTarget();
  if (PRESS.has('sub')) cycleSub();
  if (GAME.tgt && (GAME.tgt.alive === false || (GAME.tgt.pos || GAME.tgt.wpos).distanceTo(P.pos) > 5000)) GAME.tgt = null;
  // a warship part that has gone behind the hull stops being your target after 0.4 s out of sight (Jacob, Dec 13: "I only want to take shots
  // and have locks on targets available to me from my angle, not have to shoot through the ship"); the reticle then picks one you can see
  { const t = GAME.tgt; if (t && t.cap && t.off) { capWorld(t.cap, t.off, t.wpos); if (partVisible(t.cap, t, P.pos)) t.hidT = 0; else if ((t.hidT = (t.hidT || 0) + dt) > .4) { t.hidT = 0; GAME.tgt = null; P.lockT = 0 } } }
  if (!GAME.tgt || (GAME.tgtAuto && !GAME.tgt.isRock)) autoTarget();
  // tap to target
  if (tapAt) { let best = null, bd = 70; for (const t of targetables(true)) { const [x, y, on] = proj(t.pos || t.wpos); if (!on) continue; const d = M.hypot(x - tapAt[0], y - tapAt[1]); if (d < bd) { bd = d; best = t } } if (best) { GAME.tgt = best; GAME.tgtAuto = false; sfx('click', .45) } tapAt = null }
  // Auto Aim (Jacob, Dec 12: Auto Fire was too much). You fire: a tap, the fire button or a trigger. The guns bend every shot onto the
  // lead point of the enemy under the gun reticle, and when your aim is close enough on that lead point they fire by themselves,
  // so a near miss still lands. Nothing fires at empty space on its own; asteroids get the Drilling Laser (drillTick) instead.
  P.autoF = false;
  updPip(dt);
  if (SAVE.set.auto && PIP.t && !IN.fire && PIP.d < GUN_RANGE + 40 && PIP.near && !P.cruise && !FEAT.cold && !GAME.lane && !GAME.ap) { IN.fire = true; P.autoF = true }
  // guns
  fireCd -= dt;
  if (IN.fire && fireCd <= 0 && !GAME.dock) {
    fireCd = P.def.rof * gunW().rof; let aim = null;
    if (PIP.t) { // the gun reticle has a target: shots go to its lead point
      aim = leadPoint(PIP.t).clone();
      /* (Jacob, Dec 20: "weapon fire doesn't feel like it aligns with the aiming") the Dec 12 deliberate misses, one shot in five streaking
         past the hull, are gone: every shot now goes where the reticle is. */
    }
    else if (mAim()) aim = aimPoint(P, new THREE.Vector3());
    shoot(P, aim);
  }
  drillTick(P, dt, IN.fire || !!PIP.t || !!P.cruise || !!GAME.lane || !!GAME.ap || !!GAME.dock || !!FEAT.cold);
  // missiles: lock on by keeping the target near the crosshair
  const t = GAME.tgt; let lockable = false;
  if (t && P.misN > 0) { const tp = t.pos || t.wpos; _v1.copy(tp).sub(P.pos); const d = _v1.length(); if (d < 1200 + (t.r || 0) && aimFwd(P, _v4).dot(_v1.divideScalar(d)) > M.cos(.36) && (!t.cap || partVisible(t.cap, t, P.pos))) lockable = true } // no lock through the hull
  // missile lock reach 1.2 km plus the target's size (1 km until Dec 16's +200 m) (Jacob, Dec 13: "Missiles lock from too far away"; was 2.1 km). Still 2.5x gun range
  if (lockable) { const was = P.lockT; P.lockT = M.min(1.5, P.lockT + dt * 2.4); P.lockGr = .6; if (was < 1 && P.lockT >= 1) { say('lock'); sfx('click', .5) } } else if ((P.lockGr = (P.lockGr || 0) - dt) <= 0 || !t) P.lockT = 0;
  if (PRESS.has('mis')) {
    if (P.misN > 0) { P.misN--; fireMissile(P, P.lockT >= 1 ? t : null); P.lockT = 0; if (!P.misN) setTimeout(() => say('mis_out'), 1500) } else sfx('click', .4);
  }
  if (PRESS.has('evade') && P.evadeCd <= 0) { P.evadeT = EVADE_T; P.evadeCd = 3.5; P.evRoll = 0; P.evadeDir = evadeSide = -evadeSide; P.boost = M.min(1, P.boost + .2); sfx('whoosh', .6, 1.3); for (const k of MISSILES) if (k.tgt === P) k.lost = true }
  if (PRESS.has('rep')) useRepair();
  if (PRESS.has('hero')) heroCall();
  if (PRESS.has('view')) toggleView();
  // context: dock / exit lane
  const st = nearStation();
  GAME.ctx = st && !GAME.dock && !hostileNear(1500) ? 'dock' : null;
  if (!GAME.ctx && !GAME.dock && GAME.mode === 'camp' && !hostileNear(1500)) { const v = nearVendor(); if (v) { GAME.ctx = 'sell'; GAME.ctxV = v } } // a junk dealer alongside
  if (PRESS.has('ctx') && GAME.ctx === 'dock') startDock(st);
  if (PRESS.has('ctx') && GAME.ctx === 'sell') openVendor(GAME.ctxV);
  laneCheck(); gateCheck();
  // collisions with stations and rocks
  for (const o of OBST) {
    const rr = o.r + P.r; if (M.abs(o.pos.x - P.pos.x) > rr + 300 || M.abs(o.pos.z - P.pos.z) > rr + 300) continue;
    if (o.ring) { // the station ring is a torus: collide with the tube
      _v1.copy(P.pos).sub(o.pos); const flat = M.hypot(_v1.x, _v1.z); if (flat < 1) continue; _v2.set(_v1.x / flat * 300, 0, _v1.z / flat * 300).add(o.pos);
      const d = P.pos.distanceTo(_v2); if (d < 26 + P.r) bump(P, _v2, 26 + P.r, d); continue;
    }
    if (o.gate || (o.rock && o.rock.gone)) continue;
    const d = P.pos.distanceTo(o.pos); if (d < rr) bump(P, o.pos, rr, d, o);
  }
  capCollide(P); ramShips(P);
}
// Ramming (Jacob, Dec 12): a hard enough hit damages what you hit. Asteroids crack or break and you bounce off;
// your own ship takes only a scrape (shields first), never the big hit it used to (up to 50).
function bump(P, c, rr, d, o) {
  _v1.copy(P.pos).sub(c).divideScalar(d || 1); P.pos.copy(c).addScaledVector(_v1, rr);
  const vn = P.vel.dot(_v1); if (vn < 0) {
    P.vel.addScaledVector(_v1, -vn * 1.7); P.spd *= .5;
    if (-vn > 30) {
      const at = _v2.copy(P.pos).addScaledVector(_v1, -P.r);
      if (o && o.rock && !o.rock.gone) rockHit(o, -vn * 1.8, P, at.clone()); else sparks(at, [1, .8, .5], 14);
      damageShip(P, M.min(10, -vn * .06), null, P.pos); sfx('crash', .5, 1.2, null, .5); addTrauma(.35); buzz(25);
    }
  }
  P.cruise = 0;
}
// fly into another fighter or freighter and it takes the hit: both bounce apart, it takes damage by the closing speed, you take a scrape
function ramShips(P) {
  for (const s of SHIPS_LIVE) {
    if (s === P || !s.alive) continue; const rr = P.r * .8 + s.r * .8;
    if (M.abs(s.pos.x - P.pos.x) > rr || M.abs(s.pos.z - P.pos.z) > rr) continue;
    const d = s.pos.distanceTo(P.pos); if (d >= rr || d < .01) continue;
    _v1.copy(P.pos).sub(s.pos).divideScalar(d); const close = -_v2.copy(P.vel).sub(s.vel).dot(_v1); // closing speed along the line between us
    P.pos.addScaledVector(_v1, (rr - d) * .6); s.pos.addScaledVector(_v1, -(rr - d) * .4);
    if (close <= 0) continue;
    P.vel.addScaledVector(_v1, close * .9); s.vel.addScaledVector(_v1, -close * .9); P.spd *= .7;
    if (close > 18) {
      const at = _v3.copy(s.pos).addScaledVector(_v1, s.r * .7).clone();
      damageShip(s, close * 1.4 * (s.team === 2 ? .5 : 1), P, at); damageShip(P, M.min(8, close * .04), null, P.pos);
      sparks(at, [1, .75, .4], 18); sfx('crash', .55, 1.1, null, .4); addTrauma(.3); buzz(25);
      _q1.setFromEuler(_e1.set(rnd(-.3, .3), rnd(-.3, .3), rnd(-.5, .5))); s.q.multiply(_q1); // the hit knocks it off its line
    }
    P.cruise = 0;
  }
}
function startCruise() { const P = PLAYER; if (hostileNear(1200)) { banner('Cruise Blocked', 'Hostiles nearby'); return } P.cruise = 1; P.cruiseCh = 0; sfx('cruiseon', .6) }
function hostileNear(r) { for (const s of SHIPS_LIVE) if (s.team === 1 && s.pos.distanceTo(PLAYER.pos) < r) return true; return false }
// Emergency Repair is a built-in ability, not an item: it fires on its own when the hull gets low (or press R),
// snaps the shields back to full, knits the hull back over a few seconds, then recharges
const RPR_CD = 45, RPR_T = 3, RPR_AMT = .45, RPR_AUTO = .3;
function repCdMax() { return RPR_CD * (1 - perk('arm') * .04) * (buff('rep') ? .75 : 1) }
function useRepair(auto) {
  const P = PLAYER; if (!P || !P.alive) return;
  if (P.repCd > 0) { if (!auto) { sfx('click', .4); feed(`Repair recharging · ${M.ceil(P.repCd)}s`) } return }
  if (!auto && P.hp >= P.hpMax * .98 && P.sh >= P.shMax * .95) { sfx('click', .4); return }
  P.repCd = repCdMax(); P.repT = RPR_T; P.sh = P.shMax; P.shT = 0;
  say(auto ? 'repair_auto' : 'repair', !!auto); sfx('shield', .7, .7); banner(auto ? 'Auto Repair' : 'Emergency Repair', 'Shields restored · hull repairing');
  emit(P.pos, null, .5, P.r * 2.2, P.r * 3.5, [.4, 1.2, 1.8], .9);
}
function updRepair(P, dt) {
  const cd0 = P.repCd || 0; P.repCd = M.max(0, cd0 - dt); if (cd0 > 0 && P.repCd <= 0 && P.hp < P.hpMax * .6) say('repair_ready');
  if (P.repT > 0) { const k = M.min(dt, P.repT); P.repT -= dt; P.hp = M.min(P.hpMax, P.hp + P.hpMax * RPR_AMT * k / RPR_T); if (M.random() < dt * 14) sparks(_v1.set(rnd(-1, 1), rnd(-.5, .5), rnd(-1, 1)).multiplyScalar(P.r * .6).add(P.pos), [.5, 1.3, 2], 3) }
  if (P.repCd <= 0 && P.hp < P.hpMax * RPR_AUTO && !GAME.dock && !GAME.lane) useRepair(true);
}
// mouse aiming (Freelancer style): the crosshair sits on the pointer and the guns fire where it points,
// while the ship still turns toward it. Touch and gamepad keep the crosshair on the nose.
function mAim() { return DEV === 'mouse' && mouseOn && !GAME.ap && !GAME.lane && IN.px != null }
const _ar = new THREE.Vector3();
function aimRay(out) { return out.set(IN.px / W * 2 - 1, -(IN.py / H) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize() }
function aimFwd(P, out) { return mAim() ? aimRay(out) : fwdOf(P, out) }
function aimPoint(P, out, dist = GUN_RANGE - 60) { /* (Dec 20) was 650 m, past the 600 m the bolts live, so they never reached the pointer */ aimRay(_ar); return out.copy(cam.position).addScaledVector(_ar, cam.position.distanceTo(P.pos) + dist) }
function rockInSights(P, range) {
  const fw = aimFwd(P, _v4);
  for (const o of OBST) {
    const rk = o.rock; if (!rk || rk.gone) continue;
    _v1.copy(o.pos).sub(P.pos); const along = _v1.dot(fw); if (along < 0 || along > range + rk.s) continue;
    const off2 = _v1.lengthSq() - along * along, rr = rk.s * .8 + 4; if (off2 < rr * rr) return true;
  }
  return false;
}
/* Lead point: where a shot fired now meets the target. (Dec 20, from the open-source mining report: the intercept-time idea from
   Endless Sky's RendezvousTime, rebuilt here, nothing copied.) Solves |r + v t| = S t for the first t > 0, with r the target's offset,
   v its velocity and S the bolt speed of the fitted gun (bolts fly at that speed in world space; they don't carry the ship's sideways
   motion). The old guess, flight time = distance / speed, was right for targets flying straight at you but fell behind crossing ones,
   and ignored the gun's own speed (up to 1.35x), so it over-led with the fast guns. */
function leadPoint(t) {
  const tp = t.pos || t.wpos, tv = t.vel || _v3.set(0, 0, 0), P = PLAYER, w = gunW(), S = (BOLT_V + P.spd) * ((w && w.v) || 1);
  const rx = tp.x - P.pos.x, ry = tp.y - P.pos.y, rz = tp.z - P.pos.z;
  const a = tv.lengthSq() - S * S, b = 2 * (rx * tv.x + ry * tv.y + rz * tv.z), c = rx * rx + ry * ry + rz * rz;
  let tof;
  if (M.abs(a) < 1e-6) tof = b < 0 ? -c / b : M.sqrt(c) / S; // target as fast as the bolt
  else { const disc = b * b - 4 * a * c; if (disc < 0) tof = M.sqrt(c) / S; else { const q = M.sqrt(disc), t1 = (-b - q) / (2 * a), t2 = (-b + q) / (2 * a); tof = M.min(t1 > 0 ? t1 : 1e9, t2 > 0 ? t2 : 1e9); if (tof === 1e9) tof = M.sqrt(c) / S } }
  tof = M.min(tof, 3); /* never lead more than 3 s ahead (far past gun range anyway) */
  return _v2.copy(tp).addScaledVector(tv, tof).clone();
}
function targetables(rocks) {
  const out = SHIPS_LIVE.filter(s => s.team === 1 && s.alive);
  if (rocks && CUR) for (const F of CUR.fields) { for (const rk of F.rocks) if ((rk.rich || rk.vol) && !rk.gone && rk.p.distanceToSquared(PLAYER.pos) < 1600 * 1600) out.push(rk); }
  if (rocks) for (const rk of CHUNKS) if (!rk.gone && rk.p.distanceToSquared(PLAYER.pos) < 1200 * 1200) out.push(rk);
  baseTargets(out);
  for (const c of CAPS) if (c.team === 1 && c.alive && !c.dying) for (const p of c.parts) if (partOpen(c, p)) { capWorld(c, p.off, p.wpos); if (p.wpos.distanceToSquared(PLAYER.pos) < 2200 * 2200 && partVisible(c, p, PLAYER.pos)) out.push(p) } // shields first, then the rest; only parts in gun range that the hull isn't hiding
  return out;
}
// FreeSpace-style subsystem targeting: B steps through the parts of the capital ship you're facing
function cycleSub() {
  let c = GAME.tgt && GAME.tgt.cap;
  if (!c) { let bd = 1e12; for (const o of CAPS) if (o.team === 1 && o.alive && !o.dying) { const d = o.pos.distanceToSquared(PLAYER.pos); if (d < bd) { bd = d; c = o } } }
  if (!c) return;
  const order = ['beam', 'flak', 'turret', 'shield', 'reactor'], parts = c.parts.filter(p => partOpen(c, p) && (capWorld(c, p.off, p.wpos), partVisible(c, p, PLAYER.pos))).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.big - a.big);
  if (!parts.length) return;
  const i = parts.indexOf(GAME.tgt); GAME.tgt = parts[(i + 1) % parts.length]; GAME.tgtAuto = false; capWorld(c, GAME.tgt.off, GAME.tgt.wpos); sfx('click', .45);
}
function cycleTarget() {
  const fw = fwdOf(PLAYER, _v4).clone(), list = targetables(true).map(t => { const tp = t.pos || t.wpos; _v1.copy(tp).sub(PLAYER.pos); const d = _v1.length(); return { t, a: M.acos(clamp(fw.dot(_v1.divideScalar(d)), -1, 1)) + d / 8000 } }).sort((a, b) => a.a - b.a);
  if (!list.length) { GAME.tgt = null; return }
  const i = list.findIndex(o => o.t === GAME.tgt); GAME.tgt = list[(i + 1) % list.length].t; GAME.tgtAuto = false; sfx('click', .45);
}
// ================= gun reticle (Freelancer-style gimbal) =================
// The big crosshair follows the mouse (or sits on the nose on touch). A small gun reticle slides inside a circle
// around it and locks onto the lead point of the enemy nearest the crosshair; the guns fire at the reticle.
const PIP = { x: 0, y: 0, t: null, d: 0, hold: 0, hT: null, on: false };
function pipR() { return M.min(W, H) * (SAVE.set.auto ? .14 : .11) } // Auto Aim catches from a wider circle
function pipCenter() { if (mAim()) return [IN.px, IN.py]; const P = PLAYER; const [x, y] = proj(_v3.copy(fwdOf(P, _v4)).multiplyScalar(500).add(P.pos)); return [x, y] }
function updPip(dt) {
  const P = PLAYER, [cx, cy] = pipCenter(), R = pipR(); let best = null, bd = R, bx = cx, by = cy;
  if (SAVE.set.aim !== 0 && !P.cruise && !GAME.lane && !GAME.ap) for (const t of targetables()) {
    if (t.isRock) continue; const lp = leadPoint(t); const dist = lp.distanceTo(P.pos); if (dist > GUN_RANGE + 40 + (t.r || 0)) continue; // only lock what your guns can reach (Jacob, Dec 13: it locked and fired at 1.3 km; guns reach 400 m)
    const [x, y, on] = proj(lp); if (!on) continue; let d = M.hypot(x - cx, y - cy); if (t === GAME.tgt) d -= R * .35; if (t === PIP.t) d -= R * .2; // stick to what you're already on
    if (d < bd) { bd = d; best = t; bx = x; by = y }
  }
  PIP.t = best; PIP.d = best ? (best.pos || best.wpos).distanceTo(P.pos) : 0; PIP.near = !!best && M.hypot(bx - cx, by - cy) < R * .3; // aim close enough: the guns take the shot
  if (!PIP.on) { PIP.x = cx; PIP.y = cy; PIP.on = true }
  const k = 1 - M.exp(-dt * 22); PIP.x += (bx - PIP.x) * k; PIP.y += (by - PIP.y) * k;
  // holding the reticle on a different enemy for half a second makes it the target (missiles follow it)
  if (best && best !== GAME.tgt) { if (PIP.hT === best) PIP.hold += dt; else { PIP.hT = best; PIP.hold = 0 } if (PIP.hold > .5 || !GAME.tgt) { GAME.tgt = best; GAME.tgtAuto = true; PIP.hold = 0 } } else PIP.hold = 0;
}
function autoTarget() {
  // keep the current target while it's alive, in range and roughly ahead: no flipping between ships every frame
  const cur = GAME.tgt; if (cur && GAME.tgtAuto && cur.alive !== false && !(cur.cap && cur.hidT > 0)) { const tp = cur.pos || cur.wpos; _v1.copy(tp).sub(PLAYER.pos); const d = _v1.length(); if (d < 2600 && fwdOf(PLAYER, _v4).dot(_v1.divideScalar(d)) > M.cos(1.1)) return }
  const fw = fwdOf(PLAYER, _v4); let best = null, ba = .45;
  for (const t of targetables()) { const tp = t.pos || t.wpos; _v1.copy(tp).sub(PLAYER.pos); const d = _v1.length(); if (d > 2400) continue; const a = M.acos(clamp(fw.dot(_v1.divideScalar(d)), -1, 1)) + d / 12000; if (a < ba) { ba = a; best = t } }
  if (best && best !== GAME.tgt) { GAME.tgt = best; GAME.tgtAuto = true }
}

// ================= camera =================
const _cq3 = new THREE.Quaternion(), _cq4 = new THREE.Quaternion();
function updCam(dt) {
  const P = PLAYER; if (!P) return;
  const lane = !!GAME.lane, sp = P.vel.length();
  // A wide lens stretches round things near the screen edges (planets turned into eggs), so the chase camera uses a narrower lens (58 degrees, was 68) from 22% further back: the ship stays the same size on screen.
  const back = (P.l * 1.25 + 6) * 1.22 + (lane ? 12 : 0) + clamp(sp / 400, 0, 1) * 4, upO = P.h * .95 + 2.4;
  // during an evade the camera follows the ship minus its barrel roll, so the ship rolls in front of a level view
  if (P.evadeT > 0 && P.evRoll) _cq3.setFromAxisAngle(FWD, -P.evRoll), _cq4.copy(P.q).multiply(_cq3); else { _cq4.copy(P.q); P.evRoll = 0 }
  camQ.slerp(_cq4, 1 - M.exp(-dt * (lane ? 2.5 : 3.8)));
  _v1.set(0, upO, -back).applyQuaternion(camQ).add(P.pos);
  // critically damped spring
  const k = 28, dmp = 2 * M.sqrt(k);
  _v2.copy(_v1).sub(camPos).multiplyScalar(k * dt); camVel.add(_v2).multiplyScalar(M.max(0, 1 - dmp * dt));
  camPos.addScaledVector(camVel, dt); camPos.addScaledVector(P.vel, dt);
  // (Jacob, Dec 13: "evade seems to be broken") the sidestep outran the spring, so the snap below fired every frame and the camera jumped.
  // The camera now carries 80% of the sidestep: the ship slides a little in frame and the spring eases after it
  if (P.evStep) { camPos.addScaledVector(P.evStep, .8); P.evStep.set(0, 0, 0) }
  // never let the camera lag too far behind at lane speeds
  if (lane || GAME.jump || camPos.distanceTo(_v1) > back * 1.6) { camPos.copy(_v1); camVel.set(0, 0, 0) }
  cam.position.copy(camPos);
  // On screens wider than 16:9 (phones) the lens is narrower top to bottom, which pushed the ship down into the hint bar. Aiming the camera a little lower there puts the ship back where it sits on a 16:9 screen.
  _v3.set(0, upO * (.55 - .33 * clamp((W / H - 16 / 9) / .4, 0, 1)), 30).applyQuaternion(camQ).add(P.pos);
  cam.up.copy(UP).applyQuaternion(camQ); cam.lookAt(_v3);
  const fovT = fovFit(58 + (P.boosting ? 13 : 0) + (lane ? 18 : 0) + (P.cruise === 2 ? 8 : 0) + (GAME.jump ? M.min(30, GAME.jump.t * 20) : 0));
  camFov += (fovT - camFov) * (1 - M.exp(-dt * (P.boosting && fovT > camFov ? 6 : 2.2))); cam.fov = camFov; cam.updateProjectionMatrix();
  if (lane) addTrauma(dt * .2);
  shakeCam(dt);
}
// title / demo camera: follows an allied fighter in the battle
let demoT = 0, demoS = null;
function updDemoCam(dt) {
  demoT -= dt;
  /* (Dec 21) the title shot opened pressed against a capital ship's hull (huge stretched plating: the "blocky close-up ships" on the laptop) and then
     drifted off into empty space. Now it follows a fighter that is clear of every capital hull and has another ship near it, and cuts away when the
     camera gets within 60 m of a hull */
  const capNear = p => CAPS.some(c => c.alive && capPush(c, p, 60, _v2) > 0);
  if (!demoS || !demoS.alive || demoT <= 0 || capNear(camPos)) { const c = SHIPS_LIVE.filter(s => s.alive && s.team !== 2 && !s.player), ok = c.filter(s => s.def.model !== 'Spitfire' && !capNear(s.pos) && s !== demoS), busy = ok.filter(s => c.some(o => o !== s && o.team !== s.team && o.pos.distanceToSquared(s.pos) < 600 * 600));
    demoS = pick(busy.length ? busy : ok.length ? ok : c) || null; /* the Spitfire's plain hull looks soft and boxy this close, so the title camera follows the other ships while any are flying */ demoT = rnd(7, 11);
    if (demoS) { camQ.copy(demoS.q); camPos.set(12, demoS.h * 1.3 + 4, -(demoS.l * 1.9 + 10)).applyQuaternion(camQ).add(demoS.pos) } }
  if (!demoS) { cam.position.set(0, 400, -3800); cam.lookAt(0, 0, 0); return }
  camQ.slerp(demoS.q, 1 - M.exp(-dt * 2));
  _v1.set(12, demoS.h * 1.3 + 4, -(demoS.l * 1.9 + 10)).applyQuaternion(camQ).add(demoS.pos);
  camPos.lerp(_v1, 1 - M.exp(-dt * 3)); cam.position.copy(camPos);
  _v3.set(0, 0, 60).applyQuaternion(camQ).add(demoS.pos); cam.up.copy(UP).applyQuaternion(camQ); cam.lookAt(_v3);
  cam.fov = 56; cam.updateProjectionMatrix();
}

// ================= HUD =================
const elSh = $('shB').firstElementChild, elHp = $('hpB').firstElementChild, elBs = $('bsB').firstElementChild;
let hudT = 0;
function updHud(dt) {
  heroHud(); droneTick(dt);
  const P = PLAYER; if (!P) return;
  hudT -= dt; msgT -= dt; if (msgT <= 0) $('msg').classList.remove('on');
  HUDS.misWarn = MISSILES.some(k => k.tgt === P && !k.lost) ? 1 : 0;
  $('lock').classList.toggle('hide', !HUDS.misWarn);
  elSh.style.transform = `scaleX(${P.sh / P.shMax})`; elHp.style.transform = `scaleX(${M.max(0, P.hp) / P.hpMax})`; elBs.style.transform = `scaleX(${P.boost})`; elBs.classList.toggle('lock', !!P.boostLock);
  const lowHp = P.hp < P.hpMax * .3; $('hpB').classList.toggle('low', lowHp); $('hpB').parentNode.classList.toggle('low', lowHp);
  $('shV').textContent = M.round(100 * P.sh / P.shMax); $('hpV').textContent = M.max(0, M.round(100 * P.hp / P.hpMax));
  if (hudT <= 0) {
    hudT = .15;
    $('cash').textContent = fmt(SAVE.cash) + ' cr';
    $('kMis').textContent = P.misN; $('kCar').textContent = M.round(cargoUsed()) + '/' + cargoCap() + 't'; { const cs = $('kCar').parentNode, cd = GAME.mode === 'camp' ? '' : 'none'; if (cs.style.display !== cd) cs.style.display = cd } /* no cargo to carry in a Fleet Battle, so the figure is hidden there */ const rp = P.repCd > 0 ? M.ceil(P.repCd) + 's' : 'Ready'; $('kRep').textContent = rp;
    $('bMisN').textContent = P.misN; $('bRepN').textContent = P.repCd > 0 ? M.ceil(P.repCd) : '✓'; $('bRep').classList.toggle('cd', P.repCd > 0);
    const sp = $('spd'); sp.innerHTML = `${M.round(P.vel.length())}<small>M/S${GAME.lane ? ' · LANE' : P.cruise === 2 ? ' · CRUISE' : P.cruise === 1 ? ' · CHARGING' : ''}</small>`; sp.classList.toggle('cruise', P.cruise > 0 || !!GAME.lane);
    { const sb = appRect($('stat')), cb = $('bCruise'), top = M.round(sb[3] + 10) + 'px'; if (sb[3] > sb[1] && cb.style.top !== top) cb.style.top = top } // sit just under the status panel, never on it
    $('bCruise').classList.toggle('on', P.cruise > 0); $('bEvade').classList.toggle('cd', P.evadeCd > 0); $('bMis').classList.toggle('cd', P.misN <= 0); $('bMis').classList.toggle('lock', P.lockT >= 1); $('afire').classList.toggle('on', !!P.autoF); $('crTip').classList.toggle('on', (P.cruise > 0 || FEAT.cold) && P.gunLockT > 0); $('crTip').textContent = FEAT.cold ? 'Weapons Cold: Solace Sanctuary' : 'Guns Locked In Cruise';
    const cb = $('ctxB'), h = $('hint');
    if (GAME.lane) { cb.textContent = 'Exit Lane'; cb.classList.remove('hide') } else if (GAME.ctx === 'dock') { cb.textContent = 'Dock'; cb.classList.remove('hide') } else if (GAME.ctx === 'sell') { cb.textContent = 'Sell Junk'; cb.classList.remove('hide') } else cb.classList.add('hide');
    const [hint, pulse] = hintFor(P); h.innerHTML = hint; h.classList.toggle('hide', !hint || !!GAME.jump); h.classList.toggle('pulse', !!pulse); cb.classList.toggle('low', !hint);
  }
  HUDS.dmgFlash = M.max(0, HUDS.dmgFlash - dt * 2); HUDS.shHit = M.max(0, (HUDS.shHit || 0) - dt * 4); if (RM()) HUDS.dmgFlash = M.min(HUDS.dmgFlash, .3); HUDS.hitMark = M.max(0, HUDS.hitMark - dt); HUDS.shielded = M.max(0, HUDS.shielded - dt); HUDS.beamWarn = M.max(0, (HUDS.beamWarn || 0) - dt); HUDS.white = M.max(0, (HUDS.white || 0) - dt * .7);
}
$('ctxB').addEventListener('click', () => PRESS.add('ctx'));
// button hints along the bottom, in the words of whatever you're holding
const GLY = {
  pad: { fire: 'RT', mis: 'RB', boost: 'LT', cruise: 'L3', evade: 'B', rep: 'X', tgt: 'LB', ctx: 'A', view: 'R3', map: 'Y' },
  mouse: { fire: 'Click', mis: 'Right Click', boost: 'Shift', cruise: 'Z', evade: 'X', rep: 'R', tgt: 'T', ctx: 'F', view: 'V', map: 'M' },
  keys: { fire: 'Space', mis: 'E', boost: 'Shift', cruise: 'Z', evade: 'X', rep: 'R', tgt: 'T', ctx: 'F', view: 'V', map: 'M' },
  touch: { fire: 'Tap', mis: 'Missile', boost: 'Boost', cruise: 'Cruise', evade: 'Evade', rep: 'Repair', tgt: 'Tap', ctx: 'Dock', view: 'Eye', map: 'Map' },
};
const chip = (a, t, am) => `<span class="hk${am ? ' am' : ''}"><b>${GLY[DEV][a]}</b>${t}</span>`;
let straightT = 0;
function hintFor(P) {
  if (GAME.jump) return ['', 0];
  if (GAME.lane) return [chip('ctx', 'Exit Lane'), 0];
  if (P.plWarn > 0) return ['<span class="tx">Too close to the planet. Pull up.</span>', 0];
  if (GAME.ctx === 'dock') return [DEV === 'touch' ? '' : chip('ctx', 'Dock', 1), 0];
  if (GAME.ctx === 'sell') return [DEV === 'touch' ? '' : chip('ctx', 'Sell Junk', 1) + `<span class="tx">${GAME.ctxV.name}</span>`, 0];
  if (GAME.ap) return [`<span class="tx">Autopilot: ${GAME.apLabel || ''}</span>${P.cruise === 0 && !hostileNear(1500) ? chip('cruise', 'Cruise') : ''}<span class="tx">Steer to take over</span>`, 0];
  if (HUDS.shielded > 0) return ['<span class="tx">Shields up. Keep firing to overload them, or take out the generators.</span>', 0];
  if (P.lockT >= 1 && P.misN > 0) return [chip('mis', 'Fire Missile', 1), 0];
  if (P.cruise === 1) return [`<span class="tx">Cruise engine charging…</span>${chip('cruise', 'Cancel')}`, 0];
  if (P.cruise === 2) return [`<span class="tx">Cruising</span>${chip('cruise', 'Stop')}`, 0];
  const hostile = hostileNear(2200) || (GAME.battle && !GAME.battle.won && !GAME.battle.quiet && P.pos.length() < 5500);
  if (!hostile) { const far = GAME.wp && GAME.wp.sys === CUR.id && GAME.wp.pos.distanceTo(P.pos) > 2500; if (far || straightT > 5) return [chip('cruise', 'Cruise Engine', 1) + '<span class="tx">Travel 4× faster</span>', 1] }
  if ((GAME.launchT || 0) > 0 && DEV !== 'touch') return [chip('fire', 'Fire') + chip('mis', 'Missile') + chip('boost', 'Boost') + chip('evade', 'Evade') + chip('cruise', 'Cruise') + chip('tgt', 'Target'), 0];
  return ['', 0];
}

// The flight camera's field of view was set for a 16:9 screen. A phone is wider than that, and the extra width stretched planets near the screen edges into egg shapes,
// so screens wider than 16:9 keep the 16:9 view across and see a little less up and down instead. An iPad or a monitor is unchanged.
function fovFit(f) { const a = W / H; return a > 16 / 9 ? 2 * M.atan(M.tan(f * M.PI / 360) * (16 / 9) / a) * 180 / M.PI : f }
// projection helper: returns [x,y,onScreen,behind]
const _pj = V3();
function proj(p) { _pj.copy(p).project(cam); const behind = _pj.z > 1; let x = (_pj.x * .5 + .5) * W, y = (-_pj.y * .5 + .5) * H; if (behind) { x = W - x; y = H - y } return [x, y, !behind && x > 0 && x < W && y > 0 && y < H, behind] }
function edgeArrow(x, y, behind, col, label, sz = 1, al = 1) {
  const cx = W / 2, cy = H / 2; let dx = x - cx, dy = y - cy; if (behind && M.abs(dx) + M.abs(dy) < 1) dy = 1;
  // arrows ride an ellipse inside the screen so they stay clear of the corner HUD (status, radar, buttons)
  const pad = 40 + 6 * sz, a = M.atan2(dy, dx), mx = W / 2 - pad, my = H / 2 - pad - H * .04;
  const ex = cx + M.cos(a) * mx * .94, ey = cy + M.sin(a) * my * .9;
  oc.globalAlpha = al; oc.save(); oc.translate(ex, ey); oc.rotate(a); oc.scale(sz, sz); oc.fillStyle = col; oc.beginPath(); oc.moveTo(14, 0); oc.lineTo(-6, -9); oc.lineTo(-2, 0); oc.lineTo(-6, 9); oc.closePath(); oc.fill(); oc.strokeStyle = '#000a'; oc.lineWidth = 1.2 / sz; oc.stroke(); oc.restore();
  if (label) { oc.fillStyle = col; oc.font = ofn(13); oc.textAlign = 'center'; const lx = ex - M.cos(a) * (22 + 8 * sz), ly = ey - M.sin(a) * (22 + 8 * sz) + 4; if (labFree(label, lx, ly)) inkText(label, lx, ly) }
  oc.globalAlpha = 1; return a;
}
const arrowAngs = [], LABS = [];
// HUD panels in app coordinates, measured a couple of times a second: world labels are not drawn where they would sit on a panel, and markers pass behind it
const HUDZ = [], LABZ = []; let hudzT = -1e9;
function hudZones() { const now = performance.now(); if (now - hudzT < 500) return; hudzT = now; HUDZ.length = 0; LABZ.length = 0;
  { const o = $('obj'), h = $('hud'); if (o && h) h.style.setProperty('--ob', (o.offsetParent !== null ? M.round(appRect(o)[3] / UIZ) : 0) + 'px') } // phones hang the co-pilot's line and story comms under the objective, however tall it is
  if (IS_TOUCH) for (const e of document.querySelectorAll('#ctl .cbtn')) { if (e.offsetParent === null) continue; const r = appRect(e); if (r[2] - r[0] > 4) LABZ.push(r) } // labels also stay out from under the thumb buttons
  for (const id of ['stat', 'obj', 'topR', 'radar', 'spd', 'comms', 'feed', 'sub', 'hint', 'ctxB', 'heroBtn', 'msg']) { const e = $(id); if (!e || e.offsetParent === null || ((id === 'comms' || id === 'sub' || id === 'msg') && !e.classList.contains('on'))) continue; const r = appRect(e); if (r[2] - r[0] > 4 && r[3] - r[1] > 4) HUDZ.push([r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4]) } }
function hudClip() { oc.beginPath(); oc.rect(0, 0, W, H); for (const [l, t, r, b] of HUDZ) oc.rect(l, t, r - l, b - t); oc.clip('evenodd') }
const ofn = (px, orb) => (orb ? '400 ' : '600 ') + M.round(px * UIZ) + (orb ? 'px "VA Head"' : 'px "VA Body"'); // overlay text grows with the tablet UI scale
// text with a dark outline: a soft shadow vanished against bright skies (Lumen, Tarsis, Tarn)
function inkText(txt, x, y) { const st = oc.strokeStyle, lw = oc.lineWidth, lj = oc.lineJoin; oc.lineJoin = 'round'; oc.lineWidth = 3.2 * UIZ; oc.strokeStyle = 'rgba(3,8,16,.78)'; oc.strokeText(txt, x, y); oc.fillText(txt, x, y); oc.strokeStyle = st; oc.lineWidth = lw; oc.lineJoin = lj }
function labFree(txt, x, y) { const w = (txt.length * 3.4 + 4) * UIZ, hh = 14 * UIZ; for (const [l, t, r, b] of HUDZ) if (x + w > l && x - w < r && y + 4 > t && y - hh < b) return false; for (const [l, t, r, b] of LABZ) if (x + w > l && x - w < r && y + 4 > t && y - hh < b) return false; for (const [a, b, c] of LABS) if (M.abs(a - x) < w + c && M.abs(b - y) < hh) return false; LABS.push([x, y, w]); return true }
function arrowFree(x, y, behind, min) { const a = M.atan2((behind && M.abs(x - W / 2) + M.abs(y - H / 2) < 1) ? 1 : y - H / 2, x - W / 2); for (const b of arrowAngs) { let d = M.abs(a - b); if (d > M.PI) d = TAU - d; if (d < min) return false } arrowAngs.push(a); return true }
function tagText(txt, x, y, col, al = 1) { if (!labFree(txt, x, y)) return; oc.globalAlpha = al; oc.fillStyle = col; inkText(txt, x, y); oc.globalAlpha = 1 }
// labels only show for things near the crosshair (or close by), so the screen stays clear
const inFocus = (x, y) => M.hypot(x - W / 2, y - H / 2) < M.min(W, H) * .2;
function podLabel(o) { return o.kind === 'wpn' ? WPN[o.data.k].n : o.kind === 'cash' ? `${o.data.v} cr` : o.kind === 'mod' ? o.data.name : o.kind === 'box' ? `${o.data.name} · ${o.data.items.length} items` : COM[o.data.k].n }
// points of interest, loot and rocks worth shooting
function drawMarks(P) {
  oc.font = ofn(13); oc.textAlign = 'center';
  if (EV && EV.label && EV.kind !== 'storm' || (EV && EV.kind === 'storm' && EV.pos.distanceTo(P.pos) > EV.storm.R)) { // random event marker: always labelled
    const d = EV.pos.distanceTo(P.pos), [x, y, on, bh] = proj(EV.pos), lab = `${EV.label || 'Signal'} · ${fmtD(d)}`, pul = .6 + .4 * M.sin(performance.now() / 200);
    if (on) { oc.strokeStyle = '#62dcff'; oc.lineWidth = 2; oc.globalAlpha = pul; oc.beginPath(); oc.moveTo(x, y - 11); oc.lineTo(x + 11, y); oc.lineTo(x, y + 11); oc.lineTo(x - 11, y); oc.closePath(); oc.stroke(); oc.globalAlpha = 1; tagText(lab, x, y - 17, '#62dcff') }
    else { arrowAngs.push(M.atan2(y - H / 2, x - W / 2)); edgeArrow(x, y, bh, '#62dcff', lab, .8) }
  }
  const wp = GAME.wp && GAME.wp.sys === CUR.id ? GAME.wp.pos : null;
  // stations, gates, lane entries, fields
  const pois = [];
  for (const st of CUR.stations) pois.push([st.st.pos, st.st.name, 'st']);
  for (const g of CUR.gates) if (!g.gt.hole || holeFound(g.gt)) pois.push([g.gt.pos, g.gt.name, 'gate']);
  for (const L of CUR.lanes) { pois.push([L.ln.a, L.ln.name, 'lane']); pois.push([L.ln.b, L.ln.name, 'lane']) }
  for (const F of CUR.fields) pois.push([F.f.pos, F.f.name, 'field']);
  for (const v of VENDORS) pois.push([v.pos, 'Junk Dealer', 'jv']);
  let nearLane = null, nl = 1e9; for (const p of pois) if (p[2] === 'lane') { const d = p[0].distanceTo(P.pos); if (d < nl) { nl = d; nearLane = p } }
  for (const [pos, name, kind] of pois) {
    if (wp && pos.distanceTo(wp) < 400) continue; const d = pos.distanceTo(P.pos); if (d < (kind === 'field' ? 2600 : 350)) continue;
    const [x, y, on, bh] = proj(pos); const col = kind === 'field' ? '#c9b48a' : kind === 'jv' ? '#ffb040' : '#7fd8ff';
    if (on) {
      oc.strokeStyle = col; oc.globalAlpha = .7; oc.lineWidth = 1.4;
      if (kind === 'st' || kind === 'jv') { oc.strokeRect(x - 6, y - 6, 12, 12) } else if (kind === 'gate') { oc.beginPath(); oc.arc(x, y, 7, 0, TAU); oc.stroke() } else if (kind === 'lane') { oc.beginPath(); oc.moveTo(x - 7, y + 4); oc.lineTo(x, y - 5); oc.lineTo(x + 7, y + 4); oc.stroke() } else { oc.setLineDash([3, 3]); oc.beginPath(); oc.arc(x, y, 9, 0, TAU); oc.stroke(); oc.setLineDash([]) }
      if (inFocus(x, y) || ((kind === 'st' || kind === 'jv') && d < 2500)) tagText(`${name} · ${fmtD(d)}`, x, y - 12, col, .85);
    } else if ((kind === 'st' || kind === 'gate' || (kind === 'lane' && nearLane && pos === nearLane[0])) && d < 9000 && arrowFree(x, y, bh, .14)) edgeArrow(x, y, bh, col, null, .55, .55);
  }
  // pirate bases
  if (CUR.bases) for (const B of CUR.bases) { if (!B.alive) continue; const d = B.b.pos.distanceTo(P.pos); if (d > 12000 || d < B.R * 3) continue; const [x, y, on, bh] = proj(B.b.pos);
    if (on) { oc.strokeStyle = '#ff5a4a'; oc.lineWidth = 2; oc.strokeRect(x - 9, y - 9, 18, 18); oc.beginPath(); oc.moveTo(x - 5, y - 5); oc.lineTo(x + 5, y + 5); oc.moveTo(x + 5, y - 5); oc.lineTo(x - 5, y + 5); oc.stroke(); tagText(`${B.b.name} · ${fmtD(d)}`, x, y - 15, '#ff7a6a') }
    else if (d < 7000 && arrowFree(x, y, bh, .12)) edgeArrow(x, y, bh, '#ff5a4a', B.b.big ? 'Fortress' : 'Outpost', .7) }
  // salvage and loot pods
  let nearPod = null, np = 1e9, nearC = null, nc = 1e9; const labs = [];
  for (const o of PODS) {
    const pp = o.m.position, d = pp.distanceTo(P.pos); if (d > (o.cache ? 6000 : 1600)) continue;
    const col = o.kind === 'wpn' ? '#ffbf3c' : o.kind === 'mod' ? RAR[o.data.tier].c : o.kind === 'cash' ? '#ffd34a' : '#9ff2c0';
    const [x, y, on, bh] = proj(pp);
    if (on) {
      const r = o.kind === 'mod' ? 8 : 6; oc.strokeStyle = col; oc.lineWidth = 1.8; oc.globalAlpha = .95;
      oc.beginPath(); oc.moveTo(x, y - r); oc.lineTo(x + r, y); oc.lineTo(x, y + r); oc.lineTo(x - r, y); oc.closePath(); oc.stroke(); oc.globalAlpha = 1;
      if ((d < 350 || inFocus(x, y)) && !labs.some(([a, b]) => M.abs(a - x) < 70 && M.abs(b - y) < 16) && labs.push([x, y])) tagText(d < 500 ? podLabel(o) : `${o.cache ? 'Salvage' : o.kind === 'mod' ? podLabel(o) : 'Loot'} · ${fmtD(d)}`, x, y - r - 6, col, .9);
    } else if (o.cache) { if (d < nc && d < 4500) { nc = d; nearC = [x, y, bh] } } else if (d < np) { np = d; nearPod = [x, y, bh, col, o] }
  }
  if (nearC && !nearPod && arrowFree(nearC[0], nearC[1], nearC[2], .12)) edgeArrow(nearC[0], nearC[1], nearC[2], '#9ff2c0', null, .55, .65);
  if (nearPod && arrowFree(nearPod[0], nearPod[1], nearPod[2], .12)) edgeArrow(nearPod[0], nearPod[1], nearPod[2], nearPod[3], null, .6);
  // ore-rich, volatile and broken rocks nearby
  if (CUR.fields.length || CHUNKS.length) {
    const check = rk => {
      if (rk.gone || !(rk.rich || rk.vol)) return; const d = rk.p.distanceTo(P.pos); if (d > 1300 || rk === GAME.tgt) return;
      const [x, y, on] = proj(rk.p); if (!on) return;
      const col = rk.vol ? '#ff8a3a' : `rgb(${rk.richC.map(v => M.min(255, v * 255 + 60) | 0)})`, r = clamp(2400 / d * rk.s * .5, 10, 46);
      oc.strokeStyle = col; oc.lineWidth = 1.5; oc.globalAlpha = .8; oc.setLineDash(rk.vol ? [] : [4, 4]);
      oc.beginPath(); oc.arc(x, y, r, 0, TAU); oc.stroke(); oc.setLineDash([]); oc.globalAlpha = 1;
      if (d < 800 && inFocus(x, y)) tagText(rk.vol ? 'Volatile' : 'Ore', x, y - r - 5, col, .9);
    };
    for (const F of CUR.fields) { if (F.f.pos.distanceTo(P.pos) > F.f.r + 1500) continue; for (const rk of F.rocks) check(rk) }
    for (const rk of CHUNKS) check(rk);
  }
}
function drawOverlay() {
  oc.clearRect(0, 0, W, H);
  const P = PLAYER; if (!P || GAME.mode === 'title') return;
  drawFlare(1 / 60);
  if (HUDS.white > 0) { oc.fillStyle = `rgba(255,246,230,${M.min(1, HUDS.white) * (RM() ? .35 : .9)})`; oc.fillRect(0, 0, W, H) } // a capital ship's reactor going up
  if (HUDS.beamWarn > 0 && HUDS.beamFrom) { const [bx, by, bon, bbh] = proj(HUDS.beamFrom); if (bon) { oc.save(); oc.strokeStyle = '#ff4a3a'; oc.lineWidth = 2.5; oc.beginPath(); oc.arc(bx, by, 22 + 6 * M.sin(performance.now() / 60), 0, TAU); oc.stroke(); oc.font = ofn(12, 1); oc.textAlign = 'center'; oc.fillStyle = '#ff4a3a'; oc.fillText('BEAM', bx, by - 30); oc.restore() } else edgeArrow(bx, by, bbh, '#ff4a3a', 'BEAM') }
  if (HUDS.plWarn > 0 && PLAYER && PLAYER.alive) { const fl = GAME.plFall ? 1 : HUDS.plWarn, on = performance.now() % (700 - 420 * fl) < (420 - 230 * fl); if (on || GAME.plFall) { oc.save(); oc.font = ofn(GAME.plFall ? 26 : 20, 1); oc.textAlign = 'center'; oc.fillStyle = '#ff4a3a'; oc.globalAlpha = GAME.plFall ? .9 : .6 + .4 * fl; oc.fillText(GAME.plFall ? '⚠ CAUGHT IN THE GRAVITY WELL' : '⚠ PLANET PROXIMITY · PULL AWAY', W / 2, H * .22); oc.restore() } } /* (Dec 20) planet re-entry warning */
  if (HUDS.beamWarn > 0 && (performance.now() % 400 < 260)) { oc.save(); oc.font = ofn(18, 1); oc.textAlign = 'center'; oc.fillStyle = '#ff4a3a'; oc.fillText('⚠ BEAM LOCK · MOVE OFF THE RED LINE', W / 2, H * .28); oc.restore() }
  // damage you can feel instead of read: a crimson ring that closes in as the hull goes (Gears' crimson omen), a heartbeat pulse when it's
  // low, a cold blue rim when the shields are down, and a quick blue flicker when they take a hit
  if (P.alive && !GAME.intro) {
    const hf = P.hp / P.hpMax, d = clamp((.85 - hf) / .7, 0, 1), now = performance.now() / 1000;
    if (d > 0) { const beat = hf < .35 && !RM() ? .82 + .18 * M.max(0, M.sin(now * 7.5)) ** 8 : 1, R0 = M.hypot(W, H) / 2, g = oc.createRadialGradient(W / 2, H / 2, R0 * (.55 - .3 * d), W / 2, H / 2, R0); g.addColorStop(0, 'rgba(170,0,8,0)'); g.addColorStop(.45, `rgba(170,0,8,${.38 * d * beat})`); g.addColorStop(1, `rgba(90,0,0,${.92 * d * beat})`); oc.fillStyle = g; oc.fillRect(0, 0, W, H) }
    if (P.sh <= 0) { const g = oc.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(60,180,255,0)'); g.addColorStop(1, `rgba(60,180,255,${(.13 + (RM() ? 0 : .05 * M.sin(now * 14))) * (1 - d * .7)})`); oc.fillStyle = g; oc.fillRect(0, 0, W, H) }
    if (HUDS.shHit > 0) { const g = oc.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, H * .9); g.addColorStop(0, 'rgba(120,210,255,0)'); g.addColorStop(1, `rgba(120,210,255,${HUDS.shHit * .5})`); oc.fillStyle = g; oc.fillRect(0, 0, W, H) }
  }
  if (HUDS.dmgFlash > 0) { const g = oc.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .8); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(1, `rgba(255,40,30,${HUDS.dmgFlash * .45})`); oc.fillStyle = g; oc.fillRect(0, 0, W, H) }
  if (!P.alive || GAME.jump || GAME.dock || GAME.launchCam || GAME.intro) return;
  oc.lineWidth = 1.6; oc.font = ofn(12); oc.textAlign = 'center';
  arrowAngs.length = 0; LABS.length = 0;
  hudZones(); oc.save(); hudClip(); // markers and labels stay off the HUD panels until the restore just before the crosshair
  // Labels that must always show claim their spots first: the waypoint, then far-off warships (below their spot if the waypoint has it).
  // Place names are drawn after and step aside. Before this, these two kinds skipped the overlap check and were drawn over other labels.
  if (GAME.wp) { const n = apNext() || { pos: GAME.wp.pos, label: GAME.wp.label }, [x, y, on] = proj(n.pos); if (on) labFree(`${n.label} · ${fmtD(n.pos.distanceTo(P.pos))}`, x, y - 14) }
  // The locked target's name is drawn unconditionally further down, so its spot is claimed here too: a warship behind your target moves its own label below (or drops it) instead of printing through it.
  if (GAME.tgt) { const t = GAME.tgt, tp = t.pos || t.wpos, d = tp.distanceTo(P.pos), [x, y, on] = proj(tp); if (on) { const rr = clamp(2600 / d * (t.r || 10) * .6, 14, 70); labFree(`${t.isRock ? t.name : t.pos ? t.name : partName(t)} · ${fmtD(d)}`, x, y - rr - 18);
    // Its corner brackets, lock ring and the LOCKED and Hull lines under it are claimed as well (rows of the label grid down the whole box).
    // Before, a warship's label ran through the lock ring and a gate's name ran into LOCKED when they sat behind the target.
    const ring = rr + (P.lockT > 0 ? 14 : 4); for (let yy = y - ring + 6; yy <= y + rr + 40 * UIZ; yy += 16) LABS.push([x, yy, ring]) } }
  for (const c of CAPS) { c.labY = null; if (!c.alive || c.dying || c.team !== 1) continue; const [x, y, on] = proj(c.pos); if (!on) continue; const tx = `${c.name} · Hull 100% · 9.9 km`; c.labY = labFree(tx, x, y - 20) ? -20 : labFree(tx, x, y + 34 * UIZ) ? 34 * UIZ : null }
  drawMarks(P);
  // other ships; hostiles off screen get edge arrows, nearest one labelled
  let offN = 0, nearOff = null, no = 1e9;
  for (const s of SHIPS_LIVE) if (s.team === 1 && s.alive && s !== GAME.tgt) { const d = s.pos.distanceTo(P.pos); if (d < no && d < 3000 && !proj(s.pos)[2]) { no = d; nearOff = s } }
  for (const s of SHIPS_LIVE) {
    if (s.player || !s.alive) continue; const d = s.pos.distanceTo(P.pos); if (d > 3500) continue;
    const [x, y, on, bh] = proj(s.pos);
    if (!on) { if (s.team === 1 && s !== GAME.tgt && d < 3000) { if (offN < 10 && (s === nearOff || arrowFree(x, y, bh, .09))) { offN++; edgeArrow(x, y, bh, '#ff5a4a', s === nearOff ? fmtD(d) : null, s === nearOff ? .75 : .55, .9) } } else if (s.tag === 'convoy' && s !== GAME.tgt) edgeArrow(x, y, bh, '#5fe0ff', 'Convoy', .7); continue }
    const col = s.team === 1 ? '#ff5a4a' : s.team === 2 ? '#d8dee6' : '#5fe0ff';
    const r = clamp(2400 / d * s.r * .5, 6, 40);
    oc.strokeStyle = col; oc.globalAlpha = .85;
    if (s.team === 1) { oc.beginPath(); oc.moveTo(x, y - r - 4); oc.lineTo(x + 5, y - r - 11); oc.lineTo(x - 5, y - r - 11); oc.closePath(); oc.fillStyle = col; oc.fill() }
    else { oc.beginPath(); oc.arc(x, y - r - 7, 3, 0, TAU); oc.stroke() }
    oc.globalAlpha = 1;
  }
  // capital ship markers: from afar, one marker for the whole ship so you can see it; hardpoint markers only appear once you're in gun range
  const arrowed = new Set(), HP_RANGE = 1900;
  for (const c of CAPS) {
    if (!c.alive || c.dying || c.team !== 1) continue;
    const cd = c.pos.distanceTo(P.pos);
    if (cd - c.L * .5 > HP_RANGE) {
      const [x, y, on, bh] = proj(c.pos);
      if (!on) { edgeArrow(x, y, bh, '#ff7a6a', c.name.replace('Dominion Warship ', '')); continue }
      oc.fillStyle = '#ff7a6a'; if (c.labY != null) oc.fillText(`${c.name} · Hull ${M.ceil(c.hull / c.hullMax * 100)}% · ${fmtD(cd)}`, x, y + c.labY); // its spot was reserved before the place names were drawn
      continue;
    }
    for (const p of c.parts) {
      if (!p.alive) continue; capWorld(c, p.off, p.wpos);
      const [x, y, on, bh] = proj(p.wpos); const d = p.wpos.distanceTo(P.pos);
      if (!partOpen(c, p)) continue; // shields up: only the generators are marked
      if (!on && p.kind === 'shield' && !arrowed.has('shield') && arrowed.add('shield')) { edgeArrow(x, y, bh, '#7fd8ff', 'Shield Gen'); continue }
      if (d > HP_RANGE || !partVisible(c, p, P.pos)) continue; // hidden behind the hull: no marker
      const col = p.kind === 'reactor' || p.kind === 'shield' ? '#62dcff' : '#ff7a6a';
      if (!on) { if (p.kind !== 'turret' && !arrowed.has(p.kind) && arrowed.add(p.kind)) edgeArrow(x, y, bh, col, partName(p)); continue }
      oc.strokeStyle = col; oc.fillStyle = col;
      const s = p.kind === 'turret' || p.kind === 'flak' ? 7 : 11;
      oc.beginPath(); oc.moveTo(x, y - s); oc.lineTo(x + s, y); oc.lineTo(x, y + s); oc.lineTo(x - s, y); oc.closePath(); oc.stroke();
      oc.fillStyle = '#0008'; oc.fillRect(x - 18, y + s + 4, 36, 4); oc.fillStyle = col; oc.fillRect(x - 18, y + s + 4, 36 * p.hp / p.hpMax, 4);
      if (p.kind !== 'turret' && p.kind !== 'flak' && p !== GAME.tgt) { oc.fillStyle = col; oc.fillText(partName(p) + ' · ' + fmtD(d), x, y - s - 6) }
    }
  }
  // pirate base markers (Dec 15): the generators were never marked, so all you saw was a red bubble. Within 2.5 km: the generators
  // while the shield is up (an edge arrow when off screen), then the core, turrets and hangars once it is down. Same look as the warships.
  if (CUR && CUR.bases) for (const B of CUR.bases) {
    if (!B.alive || B.b.pos.distanceTo(P.pos) > 2500) continue;
    const up = baseSealed(B);
    for (const p of B.parts) {
      if (!p.alive || (up && p.kind !== 'gen')) continue;
      const [x, y, on, bh] = proj(p.pos); const d = p.pos.distanceTo(P.pos), key = 'b' + p.kind;
      const col = p.kind === 'gen' || p.kind === 'core' ? '#62dcff' : '#ff7a6a', nm = p.kind === 'gen' ? 'Shield Generator' : p.kind === 'core' ? 'Base Core' : p.kind === 'hangar' ? 'Fighter Hangar' : 'Turret';
      if (!on) { if (p.kind !== 'tur' && !arrowed.has(key) && arrowed.add(key)) edgeArrow(x, y, bh, col, nm); continue }
      oc.strokeStyle = col; oc.fillStyle = col; const s = p.kind === 'tur' ? 7 : 11;
      oc.beginPath(); oc.moveTo(x, y - s); oc.lineTo(x + s, y); oc.lineTo(x, y + s); oc.lineTo(x - s, y); oc.closePath(); oc.stroke();
      oc.fillStyle = '#0008'; oc.fillRect(x - 18, y + s + 4, 36, 4); oc.fillStyle = col; oc.fillRect(x - 18, y + s + 4, 36 * M.max(0, p.hp) / p.hpMax, 4);
      if (p.kind !== 'tur' && p !== GAME.tgt) { oc.fillStyle = col; oc.fillText(nm + ' · ' + fmtD(d), x, y - s - 6) }
    }
  }
  // waypoint
  const W8 = GAME.wp;
  if (W8) {
    const n = apNext() || { pos: W8.pos, label: W8.label };
    const [x, y, on, bh] = proj(n.pos); const d = n.pos.distanceTo(P.pos);
    const col = '#62dcff';
    if (on) { oc.strokeStyle = col; oc.beginPath(); oc.moveTo(x, y - 9); oc.lineTo(x + 9, y); oc.lineTo(x, y + 9); oc.lineTo(x - 9, y); oc.closePath(); oc.stroke(); oc.fillStyle = col; oc.fillText(`${n.label} · ${fmtD(d)}`, x, y - 14) } // its spot was reserved before the place names were drawn
    else edgeArrow(x, y, bh, col, fmtD(d));
  }
  // target
  const t = GAME.tgt;
  if (t) {
    const tp = t.pos || t.wpos, d = tp.distanceTo(P.pos);
    const [x, y, on, bh] = proj(tp);
    const col = '#ff5a4a';
    if (on) {
      const r = clamp(2600 / d * (t.r || 10) * .6, 14, 70);
      oc.strokeStyle = col; oc.lineWidth = 2;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { oc.beginPath(); oc.moveTo(x + sx * r, y + sy * (r - 7)); oc.lineTo(x + sx * r, y + sy * r); oc.lineTo(x + sx * (r - 7), y + sy * r); oc.stroke() }
      // lock ring
      if (P.lockT > 0) { const lk = M.min(1, P.lockT); oc.strokeStyle = lk >= 1 ? '#ff2a2a' : '#62dcff'; oc.beginPath(); oc.arc(x, y, r + 26 * (1 - lk) + 6, 0, TAU); oc.stroke(); if (lk >= 1) { oc.fillStyle = '#ff2a2a'; oc.font = ofn(12, 1); oc.fillText('LOCKED', x, y + r + 34) } }
      // name and bars
      oc.font = ofn(12); oc.fillStyle = '#fff';
      const nm = t.isRock ? t.name : t.pos ? t.name : partName(t);
      oc.fillText(`${nm} · ${fmtD(d)}`, x, y - r - 18);
      if (t.cap && t.cap.hullMax < 1e8) { const c = t.cap; oc.fillStyle = '#0009'; oc.fillRect(x - 40, y + r + 8, 80, 12); oc.fillStyle = '#62dcff'; oc.fillRect(x - 40, y + r + 8, 80 * c.hull / c.hullMax, 4); oc.fillStyle = '#ff7a6a'; oc.fillRect(x - 40, y + r + 14, 80 * M.max(0, t.hp) / t.hpMax, 3); oc.font = ofn(10); oc.fillStyle = '#dff6ff'; oc.fillText(`Hull ${M.ceil(c.hull / c.hullMax * 100)}%${capShieldsUp(c) ? ' · shielded' : ''}`, x, y + r + 30); oc.font = ofn(12) }
      if (t.shMax) { oc.fillStyle = '#0009'; oc.fillRect(x - 30, y - r - 13, 60, 7); oc.fillStyle = '#5fe0ff'; oc.fillRect(x - 30, y - r - 13, 60 * t.sh / t.shMax, 3); oc.fillStyle = '#8ff0b0'; oc.fillRect(x - 30, y - r - 9, 60 * M.max(0, t.hp) / t.hpMax, 3) }
      // lead pip: aim here
      const lp = leadPoint(t), [lx, ly, lon] = proj(lp);
      if (lon && d < 2200) { oc.strokeStyle = '#62dcff'; oc.lineWidth = 1.6; oc.beginPath(); oc.arc(lx, ly, 7, 0, TAU); oc.moveTo(lx - 11, ly); oc.lineTo(lx - 4, ly); oc.moveTo(lx + 4, ly); oc.lineTo(lx + 11, ly); oc.stroke(); oc.setLineDash([3, 4]); oc.beginPath(); oc.moveTo(x, y); oc.lineTo(lx, ly); oc.stroke(); oc.setLineDash([]) }
    } else edgeArrow(x, y, bh, col, fmtD(d));
  }
  oc.restore();
  // shield overload meter (Dec 16): the nearest shielded warship or pirate base within about 2.5 km. Deck yellow while you build heat,
  // cyan counting down while its shields are down
  { let o = null, od = 2500; for (const c of CAPS) if (c.alive && !c.dying && c.team === 1 && capGensUp(c)) { const d = c.pos.distanceTo(P.pos) - c.L * .5; if (d < od) { od = d; o = c } }
    if (CUR && CUR.bases) for (const B of CUR.bases) if (B.alive && B.aware && genAlive(B)) { const d = B.b.pos.distanceTo(P.pos); if (d < od) { od = d; o = B } }
    const bc = !P.cruise && !GAME.lane ? bossBar(P) : null; if (bc) breakCalls();
    if (o && o !== bc && !P.cruise && !GAME.lane) ovMeter(o) } // the boss bar carries the overload meter for the warship it shows
  // crosshair: where your guns point
  const fp = _v1.copy(fwdOf(P, _v4)).multiplyScalar(500).add(P.pos), [nx, ny] = proj(fp), ma = mAim();
  const cx = ma ? IN.px : nx, cy = ma ? IN.py : ny;
  if (ma) { oc.strokeStyle = '#bff0ff66'; oc.lineWidth = 1.4; oc.beginPath(); oc.moveTo(nx - 6, ny); oc.lineTo(nx + 6, ny); oc.moveTo(nx, ny - 6); oc.lineTo(nx, ny + 6); oc.stroke() } // small mark where the nose points
  cv.style.cursor = ma ? 'none' : '';
  if (P.tail && (P.tail.tgt || (P.tail.mis && P.tail.mis.life > 0))) { // tail gun engaged: a small cue under the reticle, brighter while it's firing
    const k = P.tail.fireT > 0 ? 1 : .55, ty = H * .5 + M.min(H * .22, 150); oc.save(); oc.globalAlpha = k; oc.fillStyle = '#7fe0ff'; oc.font = ofn(12); oc.textAlign = 'center';
    oc.beginPath(); oc.moveTo(W / 2 - 7, ty + 6); oc.lineTo(W / 2 + 7, ty + 6); oc.lineTo(W / 2, ty + 13); oc.closePath(); oc.fill(); oc.fillText(P.tail.tgt ? 'Tail Flak · ' + fmtD(P.tail.tgt.pos.distanceTo(P.pos)) : 'Tail Flak · Missile', W / 2, ty); oc.restore() }
  if (SAVE.set.aim !== 0 && !P.cruise && !GAME.lane && !GAME.ap) { // capture circle (faint) and the gun reticle
    oc.save(); oc.globalAlpha = .3; oc.strokeStyle = '#bff0ff'; oc.lineWidth = 1; oc.setLineDash([3, 6]); oc.beginPath(); oc.arc(cx, cy, pipR(), 0, TAU); oc.stroke(); oc.restore();
    const lk = !!PIP.t; oc.strokeStyle = lk ? '#ff5a4a' : '#e8fbff'; oc.fillStyle = oc.strokeStyle; oc.lineWidth = 2; oc.globalAlpha = .95;
    oc.beginPath(); oc.arc(PIP.x, PIP.y, lk ? 6 : 4.5, 0, TAU); oc.stroke(); oc.beginPath(); oc.arc(PIP.x, PIP.y, 1.6, 0, TAU); oc.fill();
    if (lk) { /* (Dec 20) a clear lead marker: this is where every shot goes, so it has to read at a glance. Four ticks around the dot, and a
         brighter line from the crosshair that stops short of both ends so neither mark gets covered */
      const r = 12 * UIZ, t = 8 * UIZ; oc.lineWidth = 2.5; oc.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * M.PI / 2 + M.PI / 4, ca = M.cos(a), sa = M.sin(a); oc.moveTo(PIP.x + ca * r, PIP.y + sa * r); oc.lineTo(PIP.x + ca * (r + t), PIP.y + sa * (r + t)) }
      oc.stroke();
      const dx = PIP.x - cx, dy = PIP.y - cy, L = M.hypot(dx, dy), g0 = 14 * UIZ, g1 = r + t + 3;
      if (L > g0 + g1 + 4) { const ux = dx / L, uy = dy / L; oc.globalAlpha = .8; oc.lineWidth = 1.5; oc.beginPath(); oc.moveTo(cx + ux * g0, cy + uy * g0); oc.lineTo(PIP.x - ux * g1, PIP.y - uy * g1); oc.stroke() }
    }
  }
  const onT = t && (() => { _v2.copy(leadPoint(t)).sub(P.pos).normalize(); return aimFwd(P, _v4).dot(_v2) > M.cos(.06) })();
  oc.strokeStyle = onT ? '#ff5a4a' : '#bff0ff'; oc.lineWidth = 1.8; oc.globalAlpha = .9;
  oc.beginPath(); oc.arc(cx, cy, 13, 0, TAU); oc.stroke();
  for (const a of [0, M.PI / 2, M.PI, M.PI * 1.5]) { oc.beginPath(); oc.moveTo(cx + M.cos(a) * 17, cy + M.sin(a) * 17); oc.lineTo(cx + M.cos(a) * 25, cy + M.sin(a) * 25); oc.stroke() }
  oc.fillStyle = oc.strokeStyle; oc.beginPath(); oc.arc(cx, cy, 1.8, 0, TAU); oc.fill();
  if (HUDS.killMark > 0) { oc.strokeStyle = '#ff5a4a'; oc.lineWidth = 3; const k = 10 + (1 - HUDS.killMark * 2) * 6; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { oc.beginPath(); oc.moveTo(cx + sx * k, cy + sy * k); oc.lineTo(cx + sx * (k + 10), cy + sy * (k + 10)); oc.stroke() } HUDS.killMark -= 1 / 60 }
  if (HUDS.hitMark > 0) { oc.strokeStyle = '#fff'; oc.lineWidth = 2.4; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { oc.beginPath(); oc.moveTo(cx + sx * 7, cy + sy * 7); oc.lineTo(cx + sx * 14, cy + sy * 14); oc.stroke() } }
  // mouse flight cursor
  if (DEV === 'mouse' && mouseOn && !GAME.ap) { oc.strokeStyle = '#ffffff99'; oc.lineWidth = 1.4; oc.globalAlpha = .25; oc.beginPath(); oc.arc(W / 2, H / 2, MR() * .04, 0, TAU); oc.stroke(); oc.beginPath(); oc.arc(W / 2, H / 2, MR(), 0, TAU); oc.globalAlpha = .07; oc.stroke() }
  oc.globalAlpha = 1;
}

// ----- boss bar (Dec 19, Jacob: "take some cues from Japanese arcade shooters with giant bosses like Armored Core") -----
// The warship you're fighting gets a full-width life bar under the objective: its name, the hull with a white damage trail that catches
// up half a second after each hit, the 50% mark where the reactor opens, and a line for its shields and the guns still standing.
function bossBar(P) {
  let c = null, cd = 3500; const t = GAME.tgt; if (t && t.cap && t.cap.team === 1 && t.cap.hullMax < 1e8 && t.cap.alive) { c = t.cap; cd = 0 }
  if (!c) for (const o of CAPS) if (o.alive && o.team === 1 && o.hullMax < 1e8) { const d = o.pos.distanceTo(P.pos) - o.L * .5; if (d < cd) { cd = d; c = o } }
  if (!c) return null;
  const now = performance.now(), k = M.max(0, c.hull / c.hullMax);
  if (c.trail === undefined || c.trail < k) c.trail = k; if (now - (c.hitT || 0) > 550) c.trail = M.max(k, c.trail - .0045);
  const ob = scrRect($('obj')), sb = $('sub'), sr0 = sb && sb.textContent && sb.offsetParent ? scrRect(sb) : null, sr = sr0 && sr0.top < H * .4 ? sr0 : null; // the captions sit up top on phones, at the bottom on wide screens
  const w = W < 600 ? W * .86 : W < 900 ? W * .37 : M.min(W * .46, 460 * UIZ), h = 8 * UIZ, x = (W - w) / 2, y = M.max(ob.bottom, sr ? sr.bottom : 0) + 24 * UIZ;
  const dying = c.dying > 0, open = c.rOpen && !dying;
  oc.save(); oc.textBaseline = 'alphabetic'; oc.lineJoin = 'round'; oc.lineWidth = 3 * UIZ; oc.strokeStyle = '#000c';
  oc.font = ofn(14, 1); oc.textAlign = 'left'; oc.fillStyle = dying ? '#ff8a5a' : '#dff6ff'; const nm = dying ? `${c.short || c.name} · Reactor Critical` : c.name; oc.strokeText(nm, x, y - 5 * UIZ); oc.fillText(nm, x, y - 5 * UIZ);
  oc.textAlign = 'right'; oc.fillStyle = '#fff'; const pc = `Hull ${M.ceil(k * 100)}%`; oc.strokeText(pc, x + w, y - 5 * UIZ); oc.fillText(pc, x + w, y - 5 * UIZ);
  oc.fillStyle = '#000b'; oc.fillRect(x - 2, y - 2, w + 4, h + 4);
  oc.fillStyle = '#fff'; oc.fillRect(x + w * k, y, w * (c.trail - k), h); // the damage trail
  const gr = oc.createLinearGradient(x, 0, x + w, 0); if (open || dying) { gr.addColorStop(0, '#ff3a2a'); gr.addColorStop(1, '#ff8a3a') } else { gr.addColorStop(0, '#f08a18'); gr.addColorStop(1, '#ffc93c') }
  oc.fillStyle = gr; oc.fillRect(x, y, w * k, h);
  if (c.flash > 0) { oc.globalAlpha = c.flash; oc.fillStyle = '#fff'; oc.fillRect(x, y, w * k, h); oc.globalAlpha = 1 }
  if (c.reactor) { oc.fillStyle = c.rOpen ? '#ff5a4a' : '#ffffffcc'; oc.fillRect(x + w * .5 - 1, y - 3 * UIZ, 2, h + 6 * UIZ) } // the reactor opens here
  const gens = c.parts.filter(p => p.kind === 'shield'), gl = gens.filter(p => p.alive).length, guns = c.parts.filter(p => p.kind === 'turret' || p.kind === 'flak' || p.kind === 'beam'), gu = guns.filter(p => p.alive).length;
  const up = gl && !(c.ovT > 0), heat = up ? c.heat || 0 : 0;
  if (gl && !dying && (c.ovT > 0 || heat > 0)) { const kk = c.ovT > 0 ? c.ovT / (c.ovTMax || OV_T) : heat; oc.fillStyle = c.ovT > 0 ? '#6fd3e6' : kk > .75 ? '#ff9f43' : '#dff6ff'; oc.fillRect(x, y + h + 2 * UIZ, w * kk, 3 * UIZ) } // shield overload: heat building, or the time the shields stay down
  const st = dying ? `Get ${fmtD(capBlastR(c))} clear` : open ? 'Reactor Exposed · Hit The Stern' : !gens.length ? '' : !gl ? 'Shields Down · Every Hit Counts' : c.ovT > 0 ? `Shields Down · Every Hit Counts · ${M.ceil(c.ovT)} s` : heat > 0 ? `Shield Overload ${M.floor(heat * 100)}%${c.closeT > 0 ? ' · Close Range ×2' : ''}` : `Shields Up · ${gl} Generator${gl > 1 ? 's' : ''}`;
  oc.font = ofn(11); oc.textAlign = 'left'; oc.fillStyle = open || dying ? '#ff8a6a' : c.ovT > 0 || !gl ? '#8ff0ff' : '#9fd8ff'; oc.strokeText(st, x, y + h + 14 * UIZ); oc.fillText(st, x, y + h + 14 * UIZ);
  if (guns.length && !dying) { oc.textAlign = 'right'; oc.fillStyle = '#dff6ff'; const g = `Guns ${gu}/${guns.length}`; oc.strokeText(g, x + w, y + h + 14 * UIZ); oc.fillText(g, x + w, y + h + 14 * UIZ) }
  oc.restore(); return c;
}
// "Break" over each part you shoot off, rising and fading, with the bite it took out of the hull
function breakCalls() {
  const now = performance.now();
  for (let i = BREAKS.length - 1; i >= 0; i--) {
    const b = BREAKS[i], a = (now - b.t0) / 1300; if (a >= 1) { BREAKS.splice(i, 1); continue }
    const [x, y0, on] = proj(b.p); if (!on) continue; const y = y0 - 40 * UIZ * M.sqrt(a), s = 1 + .5 * M.max(0, 1 - a * 6);
    oc.save(); oc.globalAlpha = a < .7 ? 1 : 1 - (a - .7) / .3; oc.textAlign = 'center'; oc.lineJoin = 'round'; oc.strokeStyle = '#000d';
    oc.font = ofn(32 * s, 1); oc.lineWidth = 5 * UIZ; oc.fillStyle = '#9ff0ff'; oc.strokeText('Break', x, y); oc.fillText('Break', x, y);
    oc.font = ofn(12); oc.lineWidth = 3 * UIZ; oc.fillStyle = '#fff'; const t = `${b.n} · Hull −${b.k}%`; oc.strokeText(t, x, y + 18 * UIZ); oc.fillText(t, x, y + 18 * UIZ); oc.restore();
  }
}
function ovMeter(o) {
  const down = o.ovT > 0, k = down ? o.ovT / (o.ovTMax || OV_T) : (o.heat || 0), w = 150 * UIZ, h = 6 * UIZ, x = W / 2 - w / 2, y = H * .5 - M.min(H * .2, 140), col = down ? '#6fd3e6' : k > .75 ? '#ff9f43' : '#dff6ff'; // above the reticle: below it sits on your own ship in the chase view
  oc.save(); oc.globalAlpha = down || k > 0 ? .95 : .55; oc.fillStyle = '#000a'; oc.fillRect(x - 2, y - 2, w + 4, h + 4); oc.fillStyle = col; oc.fillRect(x, y, w * k, h);
  oc.font = ofn(13); oc.textAlign = 'center'; oc.lineWidth = 3 * UIZ; oc.strokeStyle = '#000c'; oc.lineJoin = 'round'; const tx = down ? `Shields Down \u00b7 ${M.ceil(o.ovT)} s` : `Shield Overload ${M.floor(k * 100)}%${o.closeT > 0 ? ' \u00b7 Close Range \u00d72' : ''}`; oc.strokeText(tx, W / 2, y - 6 * UIZ); oc.fillText(tx, W / 2, y - 6 * UIZ); oc.restore();
}

// ================= radar =================
const rc = $('radar'), rx = rc.getContext('2d');
function drawRadar() {
  const P = PLAYER; if (!P) return;
  const s = UIZ > 1 ? M.round(scrRect(rc).width / UIZ) : rc.clientWidth, bw = M.round(s * M.min(3, window.devicePixelRatio || 1) * UIZ), pr = bw / s; if (s < 20) return; if (rc.width !== bw) { rc.width = rc.height = bw } rx.setTransform(pr, 0, 0, pr, 0, 0); // on a tablet the radar is drawn larger, so it gets the pixels to match
  const R = s / 2, RANGE = 3000;
  rx.clearRect(0, 0, s, s);
  /* (Dec 21) Flight Deck look, second pass: painted steel plate, an off-white rim with deck-yellow tick marks, the player in off-white
     (was a navy glass disc with cyan rings, from before the Dec 15 makeover) */
  rx.fillStyle = 'rgba(6,16,26,.86)'; rx.beginPath(); rx.arc(R, R, R - 1, 0, TAU); rx.fill();
  rx.strokeStyle = 'rgba(98,220,255,.42)'; rx.lineWidth = 2; rx.beginPath(); rx.arc(R, R, R - 1.5, 0, TAU); rx.stroke();
  rx.strokeStyle = 'rgba(98,220,255,.14)'; rx.lineWidth = 1; rx.beginPath(); rx.arc(R, R, R * .5, 0, TAU); rx.stroke(); rx.beginPath(); rx.moveTo(R, 6); rx.lineTo(R, s - 6); rx.moveTo(6, R); rx.lineTo(s - 6, R); rx.stroke();
  rx.strokeStyle = '#62dcff'; rx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 - TAU / 4; rx.beginPath(); rx.moveTo(R + M.cos(a) * (R - 2), R + M.sin(a) * (R - 2)); rx.lineTo(R + M.cos(a) * (R - 9), R + M.sin(a) * (R - 9)); rx.stroke() }
  rx.beginPath(); rx.moveTo(R, R - 8); rx.lineTo(R + 5, R + 5); rx.lineTo(R - 5, R + 5); rx.closePath(); rx.fillStyle = '#dff6ff'; rx.fill();
  // (Jacob, Dec 16: "Remove the radar jam and replace it with periodic radar static that lasts a few seconds. Still provide radar, this is more of a graphics effect.")
  // in an ion storm or a Tarn storm cell the radar keeps working; every 6-10 s a burst of static washes over it for 2-3 s, contacts flickering faintly underneath
  const now = performance.now() / 1000; let burst = 0;
  if (GAME.jam) { if (!RSTAT.next) RSTAT.next = now + rnd(1, 3); if (now >= RSTAT.next) { RSTAT.end = now + rnd(2, 3); RSTAT.next = RSTAT.end + rnd(6, 10) } if (now < RSTAT.end) burst = M.min(1, (RSTAT.end - now) * 3, (now - RSTAT.end + 3) * 4) }
  else RSTAT.next = RSTAT.end = 0;
  _q2.copy(P.q).invert();
  const dot = (p, col, sz) => {
    _v1.copy(p).sub(P.pos).applyQuaternion(_q2); const d = _v1.length(); let k = d / RANGE; if (k > 1) { _v1.multiplyScalar(1 / k); k = 1 }
    const x = R - _v1.x / RANGE * (R - 6), y = R - _v1.z / RANGE * (R - 6);
    rx.fillStyle = col; rx.globalAlpha = _v1.y > 40 ? 1 : _v1.y < -40 ? .55 : .85;
    rx.beginPath(); if (_v1.y > 40) { rx.moveTo(x, y - sz - 1); rx.lineTo(x + sz, y + sz); rx.lineTo(x - sz, y + sz) } else rx.arc(x, y, sz, 0, TAU); rx.fill(); rx.globalAlpha = 1;
  };
  for (const st of CUR.stations) dot(st.st.pos, '#62dcff', 4);
  for (const g of CUR.gates) if (!g.gt.hole || holeFound(g.gt)) dot(g.gt.pos, g.gt.hole ? '#c08cff' : '#62dcff', 3);
  for (const c of CAPS) if (c.alive) dot(c.pos, c.team === 1 ? '#ff5a4a' : '#5fe0ff', 6);
  for (const s of SHIPS_LIVE) if (!s.player) dot(s.pos, s.team === 1 ? '#ff5a4a' : s.team === 2 ? '#d8dee6' : '#5fe0ff', s === GAME.tgt ? 3.6 : 2.4);
  for (const k of MISSILES) if (k.tgt === P) dot(k.m.position, '#ffffff', 2);
  if (GAME.jam) radarStatic(R, burst);
}
const RSTAT = { next: 0, end: 0 };
function radarStatic(R, k) { // a few specks all the time inside the storm; a full wash of snow and rolling bands during a burst
  rx.save(); rx.beginPath(); rx.arc(R, R, R - 2, 0, TAU); rx.clip();
  if (k > 0) { rx.fillStyle = `rgba(6,12,24,${.55 * k})`; rx.fillRect(0, 0, R * 2, R * 2) } // dims the contacts so they flicker through
  const n = 14 + k * 260;
  for (let i = 0; i < n; i++) { rx.fillStyle = `rgba(${170 + M.random() * 80 | 0},${190 + M.random() * 60 | 0},255,${M.random() * (.25 + .5 * k)})`; rx.fillRect(M.random() * R * 2, M.random() * R * 2, 1 + M.random() * 2, 1 + M.random() * 1.5) }
  if (k > 0) { const t = performance.now() / 1000; for (let j = 0; j < 3; j++) { const y = ((t * (40 + j * 23) + j * 37) % (R * 2.4)) - R * .2; rx.fillStyle = `rgba(190,210,255,${.18 * k})`; rx.fillRect(0, y, R * 2, 2 + j * 2) } }
  rx.restore();
}

// ================= cockpit view =================
// (Dec 19, Jacob: "Cockpit needs a hard overhaul. I want more detail and I want it to be as nice as the rest of this game") The cockpit was a
// handful of boxes drawn in code. It is now "Spacefighter Cockpit (Wasp Interdictor)" by Comrade1280 (Sketchfab, CC BY 4.0, see CREDITS):
// a modelled and painted fighter tub with canopy frame, side consoles, cabling, throttle, stick and three screens. It loads the first time
// the cockpit view is used, so it costs nothing to pilots who fly in chase view. The three screens are live (shields and hull, speed and
// drive state, a radar and the target), the stick follows your steering and the throttle lever your throttle.
let cockPre = 0, COCK = null, cockCtx = null, cockTex = null, cockT = 0, cockLoad = null, CKP = null;
const CK_S = 3.4, CK_EYE = V3(0, 2.7, -1.3); // model scale (its tub is about a metre wide; scaled up so nothing sits inside the camera's near plane) and the pilot's eye in model space
const CK_LAMPS = [new THREE.PointLight(0x9fd0ff, 0, 9, 2), new THREE.PointLight(0x6fd3e6, 0, 5, 2)]; /* cabin lamp, screen spill */
CK_LAMPS[0].position.set(0, 1.2, 1.6); CK_LAMPS[1].position.set(0, -1.1, -2.6); for (const l of CK_LAMPS) cam.add(l);
function buildCockpit() {
  if (cockLoad) return; cockLoad = loadGlb('ck_wasp').then(sc => {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.add(sc);
    // the model faces +z; the camera looks down its own -z. Turn it round, scale it, and put the pilot's eye on the camera
    sc.rotation.y = M.PI; sc.scale.setScalar(CK_S); sc.position.set(0, -CK_EYE.y * CK_S, CK_EYE.z * CK_S);
    tilt.rotation.x = .1; // tipped up a touch so the three screens sit in full view above the bottom controls
    const parts = {};
    sc.traverse(o => {
      if (!o.isMesh) return; o.frustumCulled = false; o.renderOrder = 10;
      const m = o.material;
      if (/glass/.test(o.name)) { o.material = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, metalness: 0, roughness: .05, transparent: true, opacity: .06, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide }); o.renderOrder = 11 }
      else if (m) { m.envMapIntensity = .9; if (m.emissiveMap) m.emissiveIntensity = 1.6 }
      if (/monitors/.test(o.name)) parts.mon = o;
      if (/steering/.test(o.name)) parts.stick = o;
      if (/throttle/.test(o.name)) parts.thr = o;
    });
    // pivots at the base of the stick and the throttle lever, so they tilt the way a hand would move them
    const pivot = (o, base) => { if (!o) return null; o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o); const pv = new THREE.Group(); o.parent.add(pv);
      const w = V3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2); o.parent.worldToLocal(w); pv.position.copy(w); o.position.sub(w); pv.add(o); return pv };
    sc.updateMatrixWorld(true); parts.stickP = pivot(parts.stick); parts.thrP = pivot(parts.thr);
    // live screens: one canvas laid out to the screens' own texture layout (see drawCockScreen)
    const c = document.createElement('canvas'); c.width = c.height = 512; cockCtx = c.getContext('2d');
    cockTex = new THREE.CanvasTexture(c); cockTex.colorSpace = THREE.SRGBColorSpace; cockTex.flipY = false; cockTex.anisotropy = 4;
    if (parts.mon) parts.mon.material = new THREE.MeshBasicMaterial({ map: cockTex, toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
    // a dim cabin lamp so the tub reads even with the sun behind you
    /* the cabin lamp and screen spill (CK_LAMPS) live on the camera from the start, at zero when the cockpit is off: adding or hiding a
       light changes the scene's light count, which rebuilds every material in the scene, and that was the pause on switching views */
    CKP = parts; cam.add(g); COCK = g; drawCockScreen();
    /* compile its shaders and upload its textures now, while it is hidden from view, so the first switch does not stall */
    sc.traverse(o => { if (o.isMesh) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (o.material[k]) renderer.initTexture(o.material[k]) });
    const was = g.visible; g.visible = true; try { warmCompileAsync() } finally { g.visible = was && cockpitOn() } /* in the background (speed pass, Dec 21) */
  }).catch(e => { console.warn('cockpit', e); cockLoad = null });
}
// The screens' texture layout (v runs upward on the model, so each panel is drawn upside down here): left screen u .002-.394,
// right screen u .41-.80, both v 0-.575; the wide centre screen u .003-.592, v .59-.834.
function ckPanel(x, u0, u1, v0, v1, fn) { const S = 512, X = u0 * S, Y = v0 * S, W = (u1 - u0) * S, H = (v1 - v0) * S; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.translate(X, Y + H); x.scale(1, -1); fn(W, H); x.restore() }
function drawCockScreen() {
  const x = cockCtx, P = PLAYER; if (!x || !P) return;
  const CY = '#6fd3e6', AM = '#dff6ff', RD = '#ff5a4a', MU = '#7f93a6', BG = '#06101a';
  x.fillStyle = BG; x.fillRect(0, 0, 512, 512);
  const frame = (W, H) => { x.fillStyle = BG; x.fillRect(0, 0, W, H); x.strokeStyle = '#6fd3e640'; x.lineWidth = 3; x.strokeRect(5, 5, W - 10, H - 10); for (let y = 0; y < H; y += 4) { x.fillStyle = '#ffffff06'; x.fillRect(0, y, W, 1) } };
  // left: shields, hull, boost, missiles
  ckPanel(x, .002, .394, .002, .575, (W, H) => { frame(W, H);
    x.font = '400 22px "VA Head"'; x.fillStyle = MU; x.textAlign = 'left'; x.fillText('SHIP', 16, 36);
    const bar = (i, lbl, v, col) => { const bx = 18 + i * 62, top = 58, bh = H - 140; x.fillStyle = '#ffffff12'; x.fillRect(bx, top, 40, bh); const f = clamp(v, 0, 1); x.fillStyle = col; x.fillRect(bx, top + bh * (1 - f), 40, bh * f); for (let k = 1; k < 10; k++) { x.fillStyle = BG; x.fillRect(bx, top + bh * k / 10 - 1, 40, 3) } x.fillStyle = MU; x.font = '600 17px "VA Body"'; x.textAlign = 'center'; x.fillText(lbl, bx + 20, top + bh + 24) };
    const hp = P.hp / P.hpMax; bar(0, 'SHD', P.sh / P.shMax, CY); bar(1, 'HULL', hp, hp < .3 ? RD : '#7fd49a'); bar(2, 'BST', P.boost, AM);
    x.textAlign = 'left'; x.font = '400 26px "VA Head"'; x.fillStyle = P.misN ? '#eef0ea' : RD; x.fillText('MSL ' + P.misN, 16, H - 34);
    if (hp < .3 && (performance.now() / 300 | 0) % 2) { x.fillStyle = RD; x.font = '400 22px "VA Head"'; x.textAlign = 'right'; x.fillText('HULL', W - 14, 36) } });
  // right: radar and target
  ckPanel(x, .41, .80, .002, .575, (W, H) => { frame(W, H);
    const R = W / 2 - 22, cx = W / 2, cy = 26 + R, RANGE = 3000;
    x.strokeStyle = '#6fd3e655'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx, cy, R / 2, 0, TAU); x.stroke();
    const sw = (performance.now() / 1000 * 1.6) % TAU; x.strokeStyle = '#6fd3e6aa'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + M.cos(sw) * R, cy + M.sin(sw) * R); x.stroke();
    _q2.copy(P.q).invert();
    const dot = (p, col, sz) => { _v1.copy(p).sub(P.pos).applyQuaternion(_q2); let k = _v1.length() / RANGE; if (k > 1) { _v1.multiplyScalar(1 / k) } x.fillStyle = col; x.beginPath(); x.arc(cx - _v1.x / RANGE * R, cy - _v1.z / RANGE * R, sz, 0, TAU); x.fill() };
    for (const st of CUR.stations) dot(st.st.pos, AM, 6);
    for (const c of CAPS) if (c.alive) dot(c.pos, c.team === 1 ? RD : CY, 8);
    for (const s of SHIPS_LIVE) if (!s.player) dot(s.pos, s.team === 1 ? RD : s.team === 2 ? '#d8dee6' : CY, s === GAME.tgt ? 6 : 4);
    if (GAME.jam) for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(200,220,255,${M.random() * .5})`; x.fillRect(cx - R + M.random() * R * 2, cy - R + M.random() * R * 2, 2, 2) }
    const t = GAME.tgt, ty = cy + R + 34; x.textAlign = 'left';
    if (t) { const nm = t.pos ? t.name : partName(t); x.font = '400 20px "VA Head"'; x.fillStyle = P.lockT >= 1 ? RD : AM; x.fillText(P.lockT >= 1 ? 'LOCKED' : 'TARGET', 16, ty); x.font = '600 18px "VA Body"'; x.fillStyle = '#eef0ea'; x.fillText(String(nm).slice(0, 15), 16, ty + 26); x.fillStyle = MU; x.fillText(fmtD((t.pos || t.wpos).distanceTo(P.pos)), 16, ty + 50) }
    else { x.font = '600 18px "VA Body"'; x.fillStyle = MU; x.fillText('NO TARGET', 16, ty + 20) } });
  // centre: speed and drive
  ckPanel(x, .003, .592, .59, .834, (W, H) => { frame(W, H);
    const v = M.round(P.vel.length()); x.textAlign = 'left'; x.font = '400 70px "VA Head"'; x.fillStyle = '#eef0ea'; x.fillText(v, 22, H - 40); const vw = x.measureText(String(v)).width;
    x.font = '600 20px "VA Body"'; x.fillStyle = MU; x.fillText('M/S', 30 + vw, H - 42);
    const st = GAME.lane ? ['LANE', CY] : P.cruise === 2 ? ['CRUISE', CY] : P.cruise ? ['SPOOLING', AM] : P.boosting ? ['BOOST', AM] : ['THRUST ' + M.round(P.thr * 100) + '%', MU];
    x.textAlign = 'right'; x.font = '400 28px "VA Head"'; x.fillStyle = st[1]; x.fillText(st[0], W - 20, 48);
    x.font = '600 18px "VA Body"'; x.fillStyle = MU; x.fillText(CUR ? CUR.sys.name.toUpperCase() : '', W - 20, H - 42);
    x.fillStyle = '#ffffff12'; x.fillRect(20, H - 26, W - 40, 8); x.fillStyle = AM; x.fillRect(20, H - 26, (W - 40) * clamp(P.thr, 0, 1), 8) });
  cockTex.needsUpdate = true;
}
function cockpitOn() { return SAVE.set.view === 1 && GAME.mode !== 'title' && PLAYER && PLAYER.alive && !GAME.dock }
function updCockpit(dt) {
  const on = cockpitOn();
  if (!COCK && (on || GAME.mode !== 'title' && (cockPre += dt) > 6)) buildCockpit(); /* loaded quietly 6 s into play, so the first switch is instant */
  if (COCK) COCK.visible = on;
  CK_LAMPS[0].intensity = on && COCK ? 6 : 0; CK_LAMPS[1].intensity = on && COCK ? 3 : 0;
  if (PLAYER) PLAYER.m.visible = !on;
  if (!on) return;
  const P = PLAYER;
  // the head lags the ship a touch for a fluid feel
  camQ.slerp(P.q, 1 - M.exp(-dt * 9));
  cam.position.copy(_v1.set(0, P.h * .32, P.l * .12).applyQuaternion(P.q).add(P.pos));
  _v3.set(0, 0, 100).applyQuaternion(camQ).add(cam.position); cam.up.copy(UP).applyQuaternion(camQ); cam.lookAt(_v3);
  camPos.copy(cam.position); camVel.set(0, 0, 0);
  const fovT = fovFit(68 + (P.boosting ? 8 : 0) + (GAME.lane ? 16 : 0) + (GAME.jump ? M.min(30, GAME.jump.t * 20) : 0));
  camFov += (fovT - camFov) * (1 - M.exp(-dt * 2.2)); cam.fov = camFov; cam.updateProjectionMatrix();
  shakeCam(dt);
  if (CKP) { const k = 1 - M.exp(-dt * 10);
    if (CKP.stickP) { CKP.stickP.rotation.x += (-(IN.pitch || 0) * .32 - CKP.stickP.rotation.x) * k; CKP.stickP.rotation.z += ((IN.roll || 0) * .3 + (IN.yaw || 0) * .22 - CKP.stickP.rotation.z) * k }
    if (CKP.thrP) CKP.thrP.rotation.x += (((P.boosting ? 1.15 : P.thr) - .5) * .6 - CKP.thrP.rotation.x) * k }
  cockT -= dt; if (cockT <= 0) { cockT = .12; drawCockScreen() }
}
function toggleView() { SAVE.set.view = SAVE.set.view === 1 ? 0 : 1; save(); sfx('click', .5); banner(SAVE.set.view ? 'Cockpit View' : 'Chase View', ''); if (!SAVE.set.view) snapCam() }

// ================= Drilling Laser =================
// (Jacob, Dec 13: "Autofire didn't feel like working on the asteroids. Change the asteroid autofire to a drilling laser that shoots a yellow beam,
// make it have a range of 1000 meters, works only on asteroids.") Point the nose at an asteroid or chunk within 1 km and a yellow beam
// locks on by itself and cuts it apart. It never touches ships, and it holds off while your guns are firing or an enemy is under the reticle.
// The Mining Laser utility makes it cut faster, the same way it made the guns hit rocks harder.
// (Jacob, Dec 16: "needs to blow up asteroids a little quicker, it's not attached to the ship when it fires, make the beam wavy like the capital ship beams, but instant fire")
// cuts 50% faster (80 -> 120 a second); the beam now comes out of the nose with a flare on it, and it is drawn by the capital beams' rippling strip, snaking side to side
const DRILL_RANGE = 1200, DRILL_DPS = 120, DRILL_TICK = .12;
let DRILL = null;
function drillFx() {
  if (DRILL) return DRILL;
  const fl = new THREE.Sprite(chargeMat.clone()); fl.material.color.setRGB(1, .62, .12); fl.visible = false; fl.renderOrder = 3; scene.add(fl);
  const g = DRILLFX.g, core = DRILLFX.core, glow = DRILLFX.glow; core.material.uniforms.uC.value.setRGB(1, .72, .16);
  return DRILL = { g, core, glow, fl, tk: 0, snd: null, rk: null };
}
function drillSound(on) {
  if (!AC || !BUF.tractor || AC.state !== 'running') return; const D = DRILL;
  if (!D.snd) { const s = AC.createBufferSource(); s.buffer = BUF.tractor; s.loop = true; s.playbackRate.value = 1.35; const g = AC.createGain(); g.gain.value = 0; s.connect(g); g.connect(SFXG); s.start(); D.snd = { s, g } }
  D.snd.g.gain.setTargetAtTime(on ? .16 : 0, AC.currentTime, on ? .05 : .12);
}
function drillTick(P, dt, busy) {
  const D = drillFx(); D.live = 1; let best = null, bt = 1e9;
  if (!busy && P.alive) {
    const fw = aimFwd(P, _v4);
    for (const o of OBST) {
      const rk = o.rock; if (!rk || rk.gone || !o.r) continue;
      _v1.copy(o.pos).sub(P.pos); const along = _v1.dot(fw), R = o.r * .9; if (along <= 0 || along - R > DRILL_RANGE) continue;
      const perp = M.sqrt(M.max(0, _v1.lengthSq() - along * along));
      if (perp > R + M.min(30, along * .05)) continue; // a little help: the beam takes a rock just off the crosshair
      const t = along - R; if (t < bt) { bt = t; best = o }
    }
  }
  const on = !!best; D.g.visible = D.fl.visible = on; drillSound(on);
  if (!on) { D.tk = 0; D.rk = null; return }
  // from the tip of the nose (it runs after the ship has moved this frame, so it stays on the ship) to the near face of the rock
  const cock = cockpitOn(), from = _v2.set(0, -P.h * .04, P.l * .47).applyQuaternion(P.q).add(P.pos);
  if (cock) from.addScaledVector(fwdOf(P, _v3), 22);
  const to = _v3.copy(from).sub(best.pos).normalize().multiplyScalar(best.r * .82).add(best.pos), len = from.distanceTo(to);
  D.g.position.copy(from); D.g.lookAt(to);
  const fl = .85 + M.random() * .3;
  D.core.scale.z = len; D.glow.scale.x = (cock ? .9 : 1.5) * fl; D.core.material.uniforms.uA.value = .7 + .2 * fl; // the strip's half-width in metres; it never thins below about 3 px far off
  D.fl.position.copy(from); D.fl.scale.setScalar((cock ? 2.5 : 4) * fl);
  // hot yellow sparks and grit where it bites
  if (M.random() < dt * 40) { _v1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(10, 30)).addScaledVector(_v2.copy(from).sub(to).normalize(), 12); emit(to, _v1, rnd(.2, .4), rnd(1, 2), .3, [1.5, 1.15, .35], 1, .5) }
  if (D.rk !== best) { D.rk = best; D.tk = 0 }
  if ((D.tk -= dt) <= 0) {
    D.tk = DRILL_TICK;
    const mine = fitted('util') === 'mlaser' ? 2 + wmk('mlaser') : 1;
    rockHit(best, DRILL_DPS * DRILL_TICK * mine * (1 + SAVE.upg.gun * .1), P, to.clone());
  }
}
function drillOff() { if (DRILL) { DRILL.g.visible = DRILL.fl.visible = false; DRILL.rk = null; drillSound(false) } }
