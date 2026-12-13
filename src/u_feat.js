// ================= system signatures (World expansion, batch 1, Dec 13 2026) =================
// Jacob: "expand the feel of the game now that gameplay and graphics are good". Most systems were a sky, a station and a market, and
// their one-line descriptions promised things you never met. Each feature here makes one description real, data-driven by system id:
//   Ashgate: "No station, no law, just mines": Dominion proximity mines round both gates. They arm when a ship comes close, can be
//            shot from range, and never trip for Dominion ships.
//   Corona:  "A giant white star that fills half the sky": solar flares. Ten seconds' warning, then five seconds that strip shields
//            and hull from anything in the open. Rock or the station between you and the star keeps you safe.
//   Solace:  "weapons stay cold here": a ring of buoys round the sanctuary. Inside it your guns and missiles are locked and hostile
//            ships break off.
const FEAT = { id: null, mines: null, flare: null, cold: false, sanct: null };
const _fv1 = V3(), _fv2 = V3();
// a soft round glow that stays a few pixels wide at any range, so a 4 m mine or a buoy 4 km off can be seen (one draw call per set).
// Round, never square: square sprites under the glow read as the "squares of light" Jacob flagged before
let _glowTex = null;
function glowTex() { if (_glowTex) return _glowTex; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return _glowTex = new THREE.CanvasTexture(c) }
function glowPoints(ps, col, px) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(ps.flatMap(p => [p.x, p.y, p.z]), 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: px, sizeAttenuation: false, map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false; scene.add(pts); return pts }
const FEAT_SYS = { ashgate: 'mines', corona: 'flare', solace: 'sanct' };

function featClear() {
  if (FEAT.mines) { scene.remove(FEAT.mines.im, FEAT.mines.pts); FEAT.mines.im.geometry.dispose(); FEAT.mines.im.material.dispose(); FEAT.mines.pts.geometry.dispose(); FEAT.mines.pts.material.dispose() }
  if (FEAT.sanct) { scene.remove(FEAT.sanct.im, FEAT.sanct.pts); FEAT.sanct.im.geometry.dispose(); FEAT.sanct.im.material.dispose(); FEAT.sanct.pts.geometry.dispose(); FEAT.sanct.pts.material.dispose() }
  if (FEAT.flare && FEAT.flare.tint) FEAT.flare.tint.style.opacity = 0;
  if (SUN && FEAT.flare) SUN.intensity = 3.2;
  FEAT.id = null; FEAT.mines = null; FEAT.flare = null; FEAT.sanct = null; FEAT.cold = false;
}

function featBuild(id) {
  featClear(); FEAT.id = id; const kind = FEAT_SYS[id]; if (!kind || !CUR) return;
  if (kind === 'mines') buildMines();
  else if (kind === 'flare') FEAT.flare = { t: 35, phase: 'calm', tint: flareTint(), warned: 0, hint: 0 };
  else if (kind === 'sanct') buildSanct();
}

// ---------- Ashgate minefield ----------
function buildMines() {
  const list = [];
  for (const g of CUR.gates) for (let i = 0; i < 36; i++) { // a loose shell round each gate: you fly through it on the way in and out
    _fv1.set(rnd(-1, 1), rnd(-.35, .35), rnd(-1, 1)).normalize().multiplyScalar(rnd(450, 2300)); list.push({ p: (g.gt ? g.gt.pos : g.pos).clone().add(_fv1), alive: true, arm: 0 });
  }
  const geo = new THREE.IcosahedronGeometry(4.5, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x2b2a30, metalness: .7, roughness: .45, emissive: new THREE.Color(1, .12, .08), emissiveIntensity: .7 });
  const im = new THREE.InstancedMesh(geo, mat, list.length); im.frustumCulled = false; // one draw call for the whole field
  const m4 = new THREE.Matrix4(); list.forEach((mn, i) => im.setMatrixAt(i, m4.makeTranslation(mn.p.x, mn.p.y, mn.p.z)));
  scene.add(im); FEAT.mines = { list, im, pts: glowPoints(list.map(m => m.p), new THREE.Color(1, .18, .1).multiplyScalar(1.4), 9), near: [], nearT: 0, warned: false, spin: 0 };
}
function mineGone(i) {
  const F = FEAT.mines, mn = F.list[i]; mn.alive = false;
  F.im.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); F.im.instanceMatrix.needsUpdate = true;
  const pa = F.pts.geometry.attributes.position; pa.setXYZ(i, 0, -1e7, 0); pa.needsUpdate = true; // its glow goes with it
}
function mineBlow(i, byPlayer) {
  const mn = FEAT.mines.list[i]; if (!mn.alive) return; mineGone(i);
  boom(mn.p, 1.5, true);
  for (const s of SHIPS_LIVE) { if (!s.alive) continue; const d = s.pos.distanceTo(mn.p); if (d < 95) damageShip(s, (s.player ? 90 : 160) * (1 - d / 95) + 30, byPlayer ? PLAYER : null, mn.p.clone()) }
  if (byPlayer) feed('<b>Mine</b> cleared');
}
function updMines(dt) {
  const F = FEAT.mines, P = PLAYER; if (!P) return;
  // only mines within 1.5 km are checked each frame; the list is refreshed twice a second
  if ((F.nearT -= dt) <= 0) { F.nearT = .5; F.near = []; for (let i = 0; i < F.list.length; i++) if (F.list[i].alive && F.list[i].p.distanceToSquared(P.pos) < 1500 * 1500) F.near.push(i) }
  if (!F.warned && F.near.length) { F.warned = true; banner('Minefield', 'Dominion proximity mines. Shoot them from range or fly wide'); sfx('alarm', .4) }
  let arming = false;
  for (const i of F.near) {
    const mn = F.list[i]; if (!mn.alive) continue;
    // a ship close by arms it; too close sets it off at once. Dominion ships carry the picket's codes
    let close = 1e9; for (const s of SHIPS_LIVE) { if (!s.alive || s.fac === 'dom') continue; const d = s.pos.distanceTo(mn.p); if (d < close) close = d }
    if (close < 24) { mineBlow(i, false); continue }
    if (close < 75) { mn.arm += dt; arming = true; if (mn.arm > .8) { mineBlow(i, false); continue } } else mn.arm = M.max(0, mn.arm - dt);
    // your bolts set them off from range
    // checked along the whole path the bolt flew this frame: at 30 m a frame it would skip clean past a 3 m mine
    for (const b of BOLTS) if (b.owner && b.owner.player && b.life > 0) { const st = b.v * dt; _fv2.copy(b.p).addScaledVector(b.d, -st); if (segSphere(_fv2, b.d, st, mn.p, 10) >= 0) { b.life = 0; mineBlow(i, true); break } }
  }
  // the whole field breathes red; it blinks fast while one near you is arming
  F.spin += dt; F.im.material.emissiveIntensity = arming ? (M.sin(F.spin * 30) > 0 ? 2.2 : .3) : .55 + .35 * M.sin(F.spin * 2.5); F.pts.material.opacity = arming ? (M.sin(F.spin * 30) > 0 ? 1 : .25) : .55 + .3 * M.sin(F.spin * 2.5);
  if (arming && (F.beepT = (F.beepT || 0) - dt) <= 0) { F.beepT = .18; sfx('click', .45, 1.6) }
}

// ---------- Corona solar flares ----------
function flareTint() {
  let d = $('flareTint');
  if (!d) { d = document.createElement('div'); d.id = 'flareTint'; d.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:4;background:radial-gradient(circle at 50% 40%,rgba(255,250,230,.75),rgba(255,190,110,.45) 60%,rgba(255,140,60,.35))'; document.body.appendChild(d) }
  return d;
}
// is there rock, a station or the planet between this point and the star?
function inShade(p) {
  const dir = _fv1.copy(SUN.position).normalize(), L = 5000;
  for (const o of OBST) { _fv2.copy(o.pos).sub(p); const t = _fv2.dot(dir); if (t < 0 || t > L) continue; if (_fv2.lengthSq() - t * t < (o.r * .9) ** 2) return true }
  const pl = CUR.planet; if (pl && pl.pos) { _fv2.copy(pl.pos).sub(p); const t = _fv2.dot(dir); if (t > 0 && _fv2.lengthSq() - t * t < pl.r * pl.r) return true }
  return false;
}
function updFlare(dt) {
  const F = FEAT.flare, P = PLAYER; if (!P || !SUN || GAME.docked) return;
  F.t -= dt;
  if (F.phase === 'calm') {
    if (F.t <= 0) { F.phase = 'warn'; F.t = 10; F.sec = 11; sfx('alarm', .55) }
  } else if (F.phase === 'warn') {
    const s = M.ceil(F.t); if (s !== F.sec) { F.sec = s; banner(`Solar Flare In ${s}`, inShade(P.pos) ? 'In cover. Stay behind it' : 'Exposed. Get rock or the station between you and the star') }
    SUN.intensity = 3.2 + (1 - F.t / 10) * 1.2;
    if (F.t <= 0) { F.phase = 'flare'; F.t = 5; F.sec = 0; sfx('bigboom', .5, .6); addTrauma(.35) }
  } else if (F.phase === 'flare') {
    const k = M.min(1, (5 - F.t) * 3) * M.min(1, F.t * 1.5); SUN.intensity = 3.2 + 4.5 * k; F.tint.style.opacity = (.55 * k).toFixed(3);
    const shade = inShade(P.pos), s = M.ceil(F.t);
    if (s !== F.sec) { F.sec = s; banner(shade ? 'In Cover' : 'Exposed To The Flare', shade ? 'Hold position until it passes' : 'Shields failing. Find cover') }
    if (!shade) {
      // shields go first, fast; then the hull. A fresh ship caught in the open for the whole flare loses most of its shields and about a fifth of its hull
      const d = (P.shMax * .45 + P.hpMax * .05) * dt; P.shT = 3; P.hullT = 3; if (P.sh > 0) P.sh -= M.min(P.sh, d); else P.hp = M.max(1, P.hp - P.hpMax * .05 * dt); // counts as a hit: shield and hull repair wait
      addTrauma(dt * .25); P.hitT = .2;
    }
    for (const sh of SHIPS_LIVE) if (!sh.player && sh.alive && sh.sh > 0 && !inShadeCheap(sh)) sh.sh = M.max(0, sh.sh - sh.shMax * .3 * dt);
    if (F.t <= 0) { F.phase = 'calm'; F.t = rnd(70, 110); SUN.intensity = 3.2; F.tint.style.opacity = 0; banner('Flare Passed', 'Shields recharging') }
  }
}
function inShadeCheap(s) { return (s._shc = (s._shc || 0) + 1) % 4 ? s._sh : (s._sh = inShade(s.pos)) } // NPCs re-check every fourth frame

// ---------- Solace sanctuary ----------
function buildSanct() {
  const st = CUR.stations[0]; if (!st) return; const c = (st.st ? st.st.pos : st.pos).clone(), R = 4500, n = 32;
  const geo = new THREE.OctahedronGeometry(6, 0), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.55, 1, .8).multiplyScalar(1.6), toneMapped: false });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const a = i / n * M.PI * 2; im.setMatrixAt(i, m4.makeTranslation(c.x + M.cos(a) * R, c.y + M.sin(a * 3) * 120, c.z + M.sin(a) * R)) }
  const ps = []; for (let i = 0; i < n; i++) { const a = i / n * M.PI * 2; ps.push(V3(c.x + M.cos(a) * R, c.y + M.sin(a * 3) * 120, c.z + M.sin(a) * R)) }
  scene.add(im); FEAT.sanct = { c, R, im, pts: glowPoints(ps, new THREE.Color(.5, 1, .75), 11), t: 0, inside: null };
}
function updSanct(dt) {
  const F = FEAT.sanct, P = PLAYER; if (!P) return;
  F.t += dt; F.im.material.color.setRGB(.55, 1, .8).multiplyScalar(1.1 + .6 * (.5 + .5 * M.sin(F.t * 2))); F.pts.material.opacity = .55 + .35 * (.5 + .5 * M.sin(F.t * 2));
  const inside = P.pos.distanceTo(F.c) < F.R;
  if (inside !== F.inside) { if (F.inside !== null) { banner(inside ? 'Solace Sanctuary' : 'Leaving The Sanctuary', inside ? 'Weapons cold inside the buoys' : 'Weapons free'); sfx('click', .5, inside ? .8 : 1.2) } F.inside = inside }
  FEAT.cold = inside;
  // hostile ships inside the ring break off: the wardens' word is law here
  for (const s of SHIPS_LIVE) if (!s.player && s.alive && s.ai && s.pos.distanceToSquared(F.c) < F.R * F.R && s.tgt === PLAYER) { s.tgt = null; if (s.state === 'attack') s.state = 'patrol' }
}

function updFeat(dt) {
  if (!FEAT.id || GAME.mode === 'title') return;
  if (FEAT.mines) updMines(dt);
  if (FEAT.flare) updFlare(dt);
  if (FEAT.sanct) updSanct(dt); else FEAT.cold = false;
}
