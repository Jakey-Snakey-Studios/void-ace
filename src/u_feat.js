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
  featClear2();
  FEAT.id = null; FEAT.mines = null; FEAT.flare = null; FEAT.sanct = null; FEAT.cold = false;
}

function featBuild(id) {
  featClear(); FEAT.id = id; const kind = FEAT_SYS[id]; if (!kind || !CUR) return;
  if (kind === 'mines') buildMines();
  else if (kind === 'flare') FEAT.flare = { t: 35, phase: 'calm', tint: flareTint(), warned: 0, hint: 0 };
  else if (kind === 'sanct') buildSanct();
  else if (kind === 'salv') buildSalv();
  else if (kind === 'storm') buildStorm();
  else if (kind === 'ice') buildIce();
  else if (kind === 'slips') buildSlips();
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
  if (FEAT.salv) updSalv(dt);
  if (FEAT.storm) updStorm(dt);
  if (FEAT.ice) updIce(dt);
  if (FEAT.slips) updSlips(dt);
}

// ================= World expansion, batch 2 (Dec 13 2026): five more systems that play the way they read =================
//   The Pale:  the lost survey fleet's hulks can be stripped (slow down beside one and hold). Each gives salvage and one entry of
//              the fleet's last survey log, eight in all, kept in your save.
//   Scorch:    Scrapjaw salvage gangs cut up wrecks in the Cinderslag. Come close and they fight for their claim; drive them off and strip it.
//   Tarn:      fuel skimmers dive into the gas giant, and storm cells hang along their route: lightning, no shield recharge, radar
//              static, and strikes that leave ion crystals behind.
//   Lumen:     the Hailstone Ring and the Rime Shoal are ice, glittering in the pale sun.
//   Meridian:  two Resolute-class cruisers in dry docks off the shipyard, one finished, one half built, welders at work on both.
Object.assign(FEAT_SYS, { pale: 'salv', scorch: 'salv', tarn: 'storm', lumen: 'ice', meridian: 'slips' });
function featGroup() { if (!FEAT.grp) { FEAT.grp = new THREE.Group(); scene.add(FEAT.grp) } return FEAT.grp }
function featOwn(o) { o.userData.featOwn = true; return o } // made here, so disposed here (shared ship and station materials are left alone)
function featClear2() {
  if (FEAT.grp) { FEAT.grp.traverse(o => { if (!o.userData.featOwn) return; if (o.geometry && !o.userData.keepGeo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); /* keepGeo: a loaded model's geometry, shared, never disposed here */ if (o.material && !o.userData.keepMat) o.material.dispose() }); scene.remove(FEAT.grp) }
  if (FEAT.ice) FEAT.ice.mat.dispose();
  if (FEAT._slipMat) { FEAT._slipMat.dispose(); FEAT._slipMat = null }
  if (FEAT.storm && FEAT.storm.jam) GAME.jam = false;
  FEAT.grp = null; FEAT.salv = null; FEAT.storm = null; FEAT.ice = null; FEAT.slips = null;
}

// ---------- salvage: the Pale's survey hulks, Scorch's claimed wrecks ----------
const SURVEY_SHIPS = ['SV Long Quiet', 'SV Thessaly', 'SV Cartographer', 'SV Ondine Vale'];
const SURVEY_LOG = [
  "Day 3. The white dust blinds the long scopes, so we're charting by hand. Captain Varga says that's how the old crews did it.",
  "Day 9. A signal under the dust. Not a beacon. It repeats every forty-one seconds, and it isn't coming from any star.",
  "Day 14. The Thessaly's drive went cold overnight. No fault on the boards. Engineering says the fuel is simply gone.",
  "Day 20. We followed the signal to a rock the size of a moon. It's hollow. Somebody built rooms in it before there were people out here.",
  "Day 22. The Captain has sealed the find. Coalition eyes only. Half the crew want to go home. Half want to go inside.",
  "Day 23. The second team went in at oh-four-hundred. Their suit cameras show white, then nothing. Their beacons still read alive.",
  "Day 27. Every drive in the fleet is cold now. The signal has changed. It answers when we talk.",
  "Final entry. The charts are in the nav cores and the cores are in the hulls. If you're reading this, don't go looking for the rock. Go home.",
];
const GANG_HAIL = ["This hulk's claimed, Coalition. Turn round or join it.", 'Scrapjaw salvage. Paid in full, signed in blood. Back off.', "You want the wreck? You'll have to make another one first.", 'Cutters down, boys. We got a tourist.'];
const SALV_SHIPS = [['pancake', 'pancake_orange'], ['omen', 'omen_orange'], ['bob', 'bob_orange'], ['dispatcher', 'dispatcher_purple']];
function wreckInfo(m, gangN = 0) { const s = new THREE.Box3().setFromObject(m).getBoundingSphere(new THREE.Sphere()); return { m, pos: s.center.clone(), r: s.radius * .6, done: false, prog: 0, gangN, gang: null, cutT: 0 } }
function buildSalv() {
  const pale = CUR.id === 'pale', list = (CUR.wrecks || []).map(m => wreckInfo(m));
  if (!pale) { // Scorch: five fresh wrecks in and round the Cinderslag, three of them being cut up by a gang
    const f = CUR.fields[0].f, lane = CUR.lanes[0];
    for (let i = 0; i < 5; i++) {
      const [t, tx] = pick(SALV_SHIPS), { m } = shipMesh(SHIPS[t], tx); m.traverse(o => { if (o.isMesh) o.material = DERELICT_MAT });
      const at = i < 3 ? f.pos.clone().add(V3(rnd(-1, 1), rnd(-.15, .15), rnd(-1, 1)).normalize().multiplyScalar(f.r * rnd(.35, .8))) : lane.ln.a.clone().lerp(lane.ln.b, i === 3 ? .35 : .7).add(V3(rnd(-900, 900), rnd(-120, 120), rnd(-900, 900)));
      m.position.copy(at); m.scale.multiplyScalar(rnd(3, 4.5)); m.rotation.set(rnd(-.6, .6), rnd(0, TAU), rnd(-1, 1)); featGroup().add(m);
      list.push(wreckInfo(m, i < 3 ? 2 + (i === 0 ? 1 : 0) : 0));
    }
  }
  // an amber beacon on every hulk not yet stripped, seen at any range
  const pts = featOwn(glowPoints(list.map(w => w.pos), new THREE.Color(1, .6, .2).multiplyScalar(1.3), 10)); scene.remove(pts); featGroup().add(pts);
  FEAT.salv = { list, pale, pts, t: 0, bT: 0, warnT: 0, cur: null };
}
function spawnGang(w) {
  w.gang = [];
  for (let i = 0; i < w.gangN; i++) {
    const [t, tx] = pick(FAC.pir.ships), at = w.pos.clone().add(V3(rnd(-1, 1), rnd(-.3, .3), rnd(-1, 1)).normalize().multiplyScalar(w.r + rnd(50, 110)));
    const s = spawnShip({ mul: aiMul('pir'), type: t, tex: tx, fac: 'pir', pos: at, look: w.pos, skill: rnd(.35, .6), home: w.pos.clone(), bounty: 220, name: 'Scrapjaw ' + SHIPS[t].cls, tag: 'gang' });
    s.vel.set(0, 0, 0); w.gang.push(s);
  }
  radio('Scrapjaw Crew', 'Salvage Gang', '#ff8a50', pick(GANG_HAIL));
}
function salvDone(w) {
  const F = FEAT.salv, P = PLAYER; w.done = true; w.prog = 0; F.cur = null;
  const i = F.list.indexOf(w), pa = F.pts.geometry.attributes.position; pa.setXYZ(i, 0, -1e7, 0); pa.needsUpdate = true;
  const at = w.pos.clone().lerp(P.pos, .5);
  const o = dropPod(at, 'box', { name: F.pale ? 'Survey Hulk Salvage' : 'Scrapjaw Salvage', items: F.pale ? rollBox('cap', 4 + M.floor(M.random() * 3)) : [...rollBox('pir', 5), ['parts', 1]] }); o.v.multiplyScalar(.2);
  sfx('tractor', .5); sparks(at, [1, .8, .4], 18);
  if (F.pale) {
    const n = SAVE.paleLog || 0;
    if (n < SURVEY_LOG.length) { radio(`Survey Log, ${n + 1} Of ${SURVEY_LOG.length}`, SURVEY_SHIPS[n % SURVEY_SHIPS.length], '#cfd8ff', SURVEY_LOG[n]); SAVE.paleLog = n + 1; save() }
    else feed('<b>Survey hulk</b> stripped. Its nav core is blank');
  } else feed('<b>Wreck</b> stripped');
}
function updSalv(dt) {
  const F = FEAT.salv, P = PLAYER; if (!P || !P.alive || GAME.docked) return;
  F.t += dt; F.pts.material.opacity = .45 + .4 * (.5 + .5 * M.sin(F.t * 3));
  for (const w of F.list) {
    if (w.gangN && !w.gang && w.pos.distanceTo(P.pos) < 2600 && GAME.mode === 'camp') spawnGang(w);
    if (!w.gang) continue;
    const alive = w.gang.filter(s => s.alive);
    if (!alive.length) { if (!w.freed) { w.freed = true; feed('<b>Scrapjaw crew</b> driven off. The wreck is yours'); sfx('click', .5, 1.2) } continue }
    // cutting torches: crew not yet fighting throw sparks off the hull
    if ((w.cutT -= dt) <= 0) { w.cutT = .3; for (const s of alive) if (!s.tgt && s.pos.distanceTo(w.pos) < w.r + 300) sparks(_fv1.copy(s.pos).sub(w.pos).setLength(w.r * .7).add(w.pos), [1, .75, .35], 6) }
  }
  let best = null, bd = 1e9; for (const w of F.list) { if (w.done) continue; const d = w.pos.distanceTo(P.pos) - w.r; if (d < bd) { bd = d; best = w } }
  if (!best || bd > 110) { if (F.cur) { F.cur.prog = 0; F.cur = null } return }
  if (best.gang && best.gang.some(s => s.alive)) { if ((F.warnT -= dt) <= 0) { F.warnT = 4; banner('Wreck Claimed', 'Drive off the Scrapjaw crew before you strip it') } return }
  if (P.vel.length() > 45) { if ((F.warnT -= dt) <= 0) { F.warnT = 3; banner(F.pale ? 'Survey Hulk' : 'Wreck', 'Slow down beside it to strip it') } return }
  F.cur = best; best.prog += dt / 4;
  if ((F.bT -= dt) <= 0) { F.bT = .3; banner(`Salvaging ${M.min(99, M.floor(best.prog * 100))}%`, 'Hold position'); sparks(_fv1.copy(P.pos).sub(best.pos).setLength(best.r * .7).add(best.pos), [1, .8, .45], 5) }
  if (best.prog >= 1) salvDone(best);
}

// ---------- Tarn: skimmers and the storm lanes ----------
/* (Dec 21, from the Dec 16 clip-reel note) lightning was a 1 px line: from inside a cell only the whiteout showed, from outside the bolt
   was lost. Now each bolt is a glowing ribbon (a hot white core inside a wide blue glow, the way the capital ship beams are drawn), turned
   to face the camera every frame, jagged in nine steps with a fork off the middle, and it flickers twice as it fades. */
const BOLT_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { op: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform float op; varying vec2 vU; void main(){ float d = abs(vU.y * 2. - 1.), e = smoothstep(0., .06, vU.x) * smoothstep(1., .9, vU.x);' +
    ' vec3 c = vec3(1.6, 1.7, 2.4) * exp(-d * d * 90.) * 2.2 + vec3(.35, .45, 1.2) * exp(-d * d * 5.) * .55; gl_FragColor = vec4(c * op * e, 1.); }' });
function boltRibbon(n) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = [];
  for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, BOLT_MAT.clone()); m.frustumCulled = false; m.visible = false; m.userData.pts = []; m.userData.n = n; return m;
}
const _bt = V3(), _bv = V3(), _bs = V3();
function boltFace(m, w) { // turn the ribbon to the camera: each point gets two corners across the view
  const P = m.userData.pts, n = m.userData.n, a = m.geometry.attributes.position;
  for (let i = 0; i < n; i++) { const p = P[i]; _bt.copy(P[M.min(n - 1, i + 1)]).sub(P[M.max(0, i - 1)]); _bv.copy(cam.position).sub(p);
    const wd = w * M.max(1, _bv.length() / 1800) * (1 - .55 * i / (n - 1)); _bs.crossVectors(_bt, _bv).normalize().multiplyScalar(wd);
    a.setXYZ(i * 2, p.x + _bs.x, p.y + _bs.y, p.z + _bs.z); a.setXYZ(i * 2 + 1, p.x - _bs.x, p.y - _bs.y, p.z - _bs.z) }
  a.needsUpdate = true;
}
function boltPath(a, b, n, jag) { const j = a.distanceTo(b) * jag, pts = [a.clone()]; for (let k = 1; k < n - 1; k++) pts.push(a.clone().lerp(b, k / (n - 1)).add(V3(rnd(-j, j), rnd(-j, j), rnd(-j, j)))); pts.push(b.clone()); return pts }
function buildStorm() {
  const g = featGroup(), pl = SYS.tarn.planet, st = CUR.stations[0], home = (st.st ? st.st.pos : st.pos).clone();
  const toSt = home.clone().sub(pl.pos).normalize(), cells = [];
  // the storm lanes: a band of cells hanging just off the cloud tops, on the skimmers' way down
  for (let i = 0; i < 4; i++) {
    const d = toSt.clone().applyAxisAngle(UP, (i - 1.5) * .22).add(V3(0, rnd(-.08, .08), 0)).normalize(), c = pl.pos.clone().addScaledVector(d, pl.r + 2600 + rnd(-400, 400)), R = rnd(1200, 1500);
    const N = 260, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let k = 0; k < N; k++) { const r = R * M.cbrt(M.random()), a = rnd(0, TAU), b = M.acos(rnd(-1, 1)); pos.set([r * M.sin(b) * M.cos(a), r * M.cos(b) * .5, r * M.sin(b) * M.sin(a)], k * 3); const q = M.random(); col.set([.5 + q * .25, .3 + q * .14, .16 + q * .14], k * 3) }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cloud = featOwn(new THREE.Points(geo, new THREE.PointsMaterial({ size: 900, map: glowTex(), vertexColors: true, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
    cloud.position.copy(c); cloud.frustumCulled = false; g.add(cloud);
    const bolt = featOwn(boltRibbon(9)), fork = featOwn(boltRibbon(5)); g.add(bolt); g.add(fork);
    cells.push({ c, R, cloud, bolt, fork, zap: rnd(.5, 2), bt: 0 });
  }
  // three fuel skimmers on the run between the Skimworks and the cloud tops
  const sk = [];
  for (let i = 0; i < 3; i++) {
    /* (Dec 21: a purpose-built skimmer, not a Halo stand-in) the Sketchfab "Helios Class Cargo Ship" (Planetrix23, CC BY), a tanker hull
       with its gas tanks along the flanks, 60 m long. Falls back to the old stand-in if the file failed to load. */
    let m, gl = 9 * 1.6;
    if (MODELS.sf_tanker) { m = new THREE.Group(); const hull = MODELS.sf_tanker.clone(true); hull.rotation.y = M.PI / 2; hull.scale.setScalar(30); m.add(hull); gl = 33 }
    else { m = shipMesh(SHIPS.pancake, 'pancake_orange').m; m.scale.multiplyScalar(1.6) }
    g.add(m);
    const down = toSt.clone().applyAxisAngle(UP, (i - 1) * .3).normalize(), a = home.clone().add(V3(rnd(-400, 400), rnd(-80, 80), rnd(-400, 400))), b = pl.pos.clone().addScaledVector(down, pl.r * .97);
    sk.push({ m, a, b, t: i / 3, dir: i % 2 ? 1 : -1, hold: 0, gl });
  }
  const eng = featOwn(glowPoints(sk.map(() => V3()), new THREE.Color(1, .7, .35).multiplyScalar(1.4), 8)); scene.remove(eng); g.add(eng);
  FEAT.storm = { cells, sk, eng, inside: false, jam: false };
}
function updStorm(dt) {
  const F = FEAT.storm, P = PLAYER;
  // skimmers: down into the clouds, a few seconds out of sight filling up, then back up
  const ep = F.eng.geometry.attributes.position;
  F.sk.forEach((s, i) => {
    if (s.hold > 0) { s.hold -= dt; s.m.visible = false; ep.setXYZ(i, 0, -1e7, 0); return }
    const L = s.a.distanceTo(s.b); s.t += s.dir * dt * 240 / L;
    if (s.t >= 1 || s.t <= 0) { s.t = clamp(s.t, 0, 1); s.dir *= -1; s.hold = s.t >= 1 ? 8 : 3; return }
    s.m.visible = true; s.m.position.copy(s.a).lerp(s.b, s.t); _fv1.copy(s.dir > 0 ? s.b : s.a); s.m.lookAt(_fv1);
    _fv2.copy(_fv1).sub(s.m.position).setLength(-s.gl).add(s.m.position); ep.setXYZ(i, _fv2.x, _fv2.y, _fv2.z);
  });
  ep.needsUpdate = true;
  if (!P || !P.alive) return;
  let inside = false;
  for (const C of F.cells) {
    const d = P.pos.distanceTo(C.c); if (d < C.R + (F.inside ? 250 : 0)) inside = true; // a little give at the edge, so skimming it doesn't flip the banner and click over and over
    /* the cloud lights up with a strike; from inside it only glows softly (it used to white out the whole screen) */
    C.cloud.rotation.y += dt * .02; C.lit = M.max(0, (C.lit || 0) - dt * 4); C.cloud.material.opacity = .1 + (d < C.R + 300 ? .06 : .22) * C.lit;
    C.bt = M.max(0, C.bt - dt); const op = C.bt > 0 ? (C.bt > .3 ? 1 : C.bt > .22 ? .25 : C.bt > .14 ? .9 : C.bt / .14 * .6) : 0; /* on, a flicker, back on, fade */
    for (const r of [C.bolt, C.fork]) { r.visible = op > 0; r.material.uniforms.op.value = op * (r === C.fork ? .7 : 1); if (r.visible) boltFace(r, r === C.fork ? 5 : 9) }
    if ((C.zap -= dt) > 0 || d > C.R + 4000) continue;
    C.zap = rnd(.6, 2.2);
    const a = V3(rnd(-1, 1), rnd(-.4, .4), rnd(-1, 1)).multiplyScalar(C.R * .75).add(C.c), strike = d < C.R && M.random() < .3;
    const b = strike ? P.pos.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(30)) : a.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(300, 700)));
    const pts = boltPath(a, b, 9, .13); C.bolt.userData.pts = pts; const fa = pts[4], fb = fa.clone().add(b.clone().sub(a).applyAxisAngle(UP, rnd(-.9, .9)).multiplyScalar(rnd(.25, .4)));
    C.fork.userData.pts = boltPath(fa, fb, 5, .16); C.bt = .45; C.lit = 1; flash(b, [.8, .85, 2.5], 5);
    thunder(.55 * (1 - M.min(1, b.distanceTo(P.pos) / 4000)) + .12);
    for (const s of SHIPS_LIVE) if (s.alive && s.pos.distanceTo(b) < 70) { damageShip(s, s.player ? 40 : 60, null, b.clone()); if (s.player) addTrauma(.3) }
    if (M.random() < .3) { const o = dropPod(b.clone(), 'com', { k: 'ion', q: 1 }); o.v.multiplyScalar(.2) } // charged by the strike: ion crystals
  }
  if (inside) P.shT = M.max(P.shT, .5); // no shield recharge in the storm
  if (inside !== F.inside) { F.inside = inside; banner(inside ? 'Storm Lane' : 'Clear Of The Storm', inside ? 'No shield recharge, radar static. Strikes leave ion crystals' : 'Shields recharging'); sfx('click', .45, inside ? .7 : 1.2) }
  if (inside) { GAME.jam = true; F.jam = true } else if (F.jam) { GAME.jam = false; F.jam = false }
}

// ---------- Lumen: ice fields ----------
function buildIce() {
  rockAssets(); const mat = rockShade(ROCK_MAT.clone()); mat.color.set(0xe2f2ff); mat.roughness = .3; mat.metalness = .05; mat.emissive = new THREE.Color(0x0a1822); mat.envMapIntensity = 1.6; 
  const ims = new Set(), ps = [];
  for (const F of CUR.fields) {
    if (!/Hailstone|Rime/.test(F.f.name)) continue;
    for (const rk of F.rocks) { ims.add(rk.im); if (!rk.vol && !rk.rich) rk.name = 'Ice Asteroid'; if (M.random() < .6) ps.push(rk.p.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rk.s * 1.02))) }
  }
  for (const im of ims) im.material = mat;
  const g = featGroup(), col = new THREE.Color(.75, .9, 1).multiplyScalar(1.5), mk = l => { const p = featOwn(glowPoints(l, col, 4)); scene.remove(p); g.add(p); return p };
  FEAT.ice = { mat, a: mk(ps.filter((_, i) => i % 2)), b: mk(ps.filter((_, i) => !(i % 2))), t: 0 };
}
function updIce(dt) { const F = FEAT.ice; F.t += dt; F.a.material.opacity = .3 + .5 * (.5 + .5 * M.sin(F.t * 5.3)); F.b.material.opacity = .3 + .5 * (.5 + .5 * M.sin(F.t * 4.1 + 2)) }

// ---------- Meridian: warships on the slips ----------
function buildSlips() {
  if (!MODELS.ship_Resolute) return;
  const g = featGroup(), proto = PROTO['Resolute480'] || prepModel('Resolute', 480), base = capOwnMat(proto.g), S = stMats('coalition');
  const beamGeo = featOwn(new THREE.BoxGeometry(1, 1, 1)), list = [], lights = [], reds = [];
  [{ p: V3(2100, 260, 2500), built: 1 }, { p: V3(-600, 260, 3100), built: .55 }].forEach(sp => {
    const m = proto.g.clone(true); let mat = base;
    if (sp.built < 1) { mat = FEAT._slipMat = base.clone(); mat.side = THREE.DoubleSide } // its own copy: cut off where the build has got to
    m.traverse(o => { if (o.isMesh) { o.material = mat; o.userData.keepGeo = true } });
    m.position.copy(sp.p); m.lookAt(sp.p.clone().add(V3(1, 0, 0))); g.add(m); m.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(V3()), sz = bb.getSize(V3());
    let cut = bb.max.x; if (sp.built < 1) { cut = bb.min.x + sz.x * sp.built; mat.clippingPlanes = [new THREE.Plane(V3(-1, 0, 0), cut)] }
    // the dock: pylons both sides, cross beams over and under, rails along the top
    // pale station plating for the pylons and rails, gunmetal for the cross beams: it reads as part of the yard
    const z0 = bb.min.z - 40, z1 = bb.max.z + 40, y0 = bb.min.y - 45, y1 = bb.max.y + 45;
    /* (Dec 21: real assets, not code-drawn boxes) the dock is the Sketchfab "Truss Structure" (JanoschR, CC BY): steel portal frames, one
       set standing over the hull and one hung upside down under it, so each section closes round the ship like a ring. The model's span
       (x) goes across the hull, its legs (y) reach the hull's middle, and sections repeat along its length. Drawn as instances: one draw
       call per part of the model per dock. Falls back to plain beams if the file failed to load. */
    const TR = MODELS.sf_truss;
    if (TR) {
      TR.updateMatrixWorld(true); const tb = new THREE.Box3().setFromObject(TR), ts = tb.getSize(V3()), tc = tb.getCenter(V3());
      const span = (z1 - z0) / ts.x, legs = ((y1 - y0) / 2) / ts.y, depth = span, secL = ts.z * depth, n = M.max(2, M.ceil((sz.x + 40) / secL));
      const parts = []; TR.traverse(o => { if (o.isMesh) parts.push(o) });
      const ims = parts.map(o => { const mt = S.hull; const im = featOwn(new THREE.InstancedMesh(o.geometry, mt, n * 2)); im.userData.keepMat = true; im.userData.keepGeo = true; im.frustumCulled = false; g.add(im); return im });
      const m4 = new THREE.Matrix4(), sec = new THREE.Matrix4(), q = new THREE.Quaternion(), qf = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), M.PI), qy = new THREE.Quaternion().setFromAxisAngle(UP, M.PI / 2);
      let k = 0;
      for (let i = 0; i < n; i++) {
        const x = bb.min.x - 20 + secL * (i + .5) * ((sz.x + 40) / (secL * n));
        for (const up of [1, -1]) {
          // centre the model on its own box, turn its depth onto the hull's length, flip the lower set
          q.copy(qy); if (up < 0) q.premultiply(qf);
          sec.compose(V3(x, up > 0 ? y1 : y0, c.z), q, V3(span, legs, depth)) /* the model's top sits on the dock's top (or bottom, flipped) and its legs reach the hull's middle */.multiply(new THREE.Matrix4().makeTranslation(-tc.x, -tb.max.y, -tc.z));
          parts.forEach((o, j) => { m4.multiplyMatrices(sec, o.matrixWorld); ims[j].setMatrixAt(k, m4) }); k++;
        }
        reds.push(V3(x, y1 + 6, z0), V3(x, y1 + 6, z1));
      }
      ims.forEach(im => { im.count = k; im.instanceMatrix.needsUpdate = true });
    } else {
      const ims = [S.hull, S.dark].map(mt => { const im = featOwn(new THREE.InstancedMesh(beamGeo, mt, 48)); im.userData.keepMat = true; im.count = 0; im.frustumCulled = false; g.add(im); return im });
      const m4 = new THREE.Matrix4(), put = (x, y, z, sx, sy, sz2, k = 0) => { const im = ims[k]; m4.compose(V3(x, y, z), new THREE.Quaternion(), V3(sx, sy, sz2)); im.setMatrixAt(im.count++, m4); im.instanceMatrix.needsUpdate = true };
      const steps = M.max(4, M.round(sz.x / 85));
      for (let k = 0; k <= steps; k++) { const x = bb.min.x - 20 + (sz.x + 40) * k / steps; put(x, (y0 + y1) / 2, z0, 18, y1 - y0, 18); put(x, (y0 + y1) / 2, z1, 18, y1 - y0, 18); put(x, y1, (z0 + z1) / 2, 12, 12, z1 - z0, 1); put(x, y0, (z0 + z1) / 2, 12, 12, z1 - z0, 1); reds.push(V3(x, y1 + 6, z0), V3(x, y1 + 6, z1)) }
    }
    for (let x = bb.min.x; x <= bb.max.x; x += 40) lights.push(V3(x, y1 - 8, z0 + 8), V3(x, y1 - 8, z1 - 8));
    // you can't fly through a hull
    const rr = M.min(sz.y, sz.z) * .45; for (let x = bb.min.x + rr; x <= cut - rr * .5; x += rr) OBST.push({ pos: V3(x, c.y, c.z), r: rr });
    list.push({ bb, c, sz, cut, built: sp.built, weldT: 0 });
  });
  const wl = featOwn(glowPoints(lights, new THREE.Color(1, .9, .7).multiplyScalar(1.3), 6)), rd = featOwn(glowPoints(reds, new THREE.Color(1, .2, .15).multiplyScalar(1.5), 7));
  scene.remove(wl, rd); g.add(wl, rd);
  FEAT.slips = { list, rd, t: 0 };
}
function updSlips(dt) {
  const F = FEAT.slips, P = PLAYER; F.t += dt; F.rd.material.opacity = M.sin(F.t * 2.2) > 0 ? .95 : .15;
  if (!P || P.pos.distanceTo(F.list[0].c) > 6000) return;
  for (const s of F.list) {
    if ((s.weldT -= dt) > 0) continue; s.weldT = rnd(.12, .4);
    // welders: along the open end of the half-built hull, anywhere on the finished one
    const pt = s.built < 1 ? V3(s.cut - 3, s.c.y + rnd(-.4, .4) * s.sz.y, s.c.z + rnd(-.4, .4) * s.sz.z) : V3(rnd(s.bb.min.x, s.bb.max.x), s.bb.max.y - s.sz.y * .1, s.c.z + rnd(-.3, .3) * s.sz.z);
    sparks(pt, [1, .85, .55], 7); if (M.random() < .35) flash(pt, [1, .8, .5], 1.2);
  }
}
