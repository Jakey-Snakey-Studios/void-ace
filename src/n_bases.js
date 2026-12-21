
// ================= pirate bases: raid them =================
// Shield generators protect the core; turrets shoot back; hangars launch fighters while they stand.
// Knock out the generators, then crack the core for a big payout. Bases rebuild after a while.
const BASE_RESPAWN = 25 * 60 * 1000;
const baseDead = id => SAVE.bases && SAVE.bases[id] && Date.now() - SAVE.bases[id] < BASE_RESPAWN;
const shellMat = (c, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, toneMapped: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(c) }, a: { value: a } },
  vertexShader: 'varying vec3 vN,vV;void main(){vec4 w=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-w.xyz);gl_Position=projectionMatrix*w;}',
  fragmentShader: 'varying vec3 vN,vV;uniform float t,a;uniform vec3 c;void main(){float f=pow(max(1.-abs(dot(vN,vV)),0.),2.5);float s=.6+.4*sin(t*2.+vN.y*12.);gl_FragColor=vec4(c*f*s*a,f*a);}' });
function buildBase(b) {
  const big = b.big, R = big ? 110 : 70, g = new THREE.Group(); g.position.copy(b.pos); WORLD.add(g);
  const B = { b, g, R, parts: [], spawnT: 8, aware: false, dying: 0, alive: true, shield: null };
  // Crimson-Fleet-style pirate outpost: a hollowed asteroid with salvaged hab modules, scaffolding, container stacks,
  // red-painted plating and floodlights bolted all over it. Real ambientCG panels, the game's rock, kit and turret models.
  rockAssets();
  const rust = MAT.hull, dk = MAT.hullDark, T = 26;
  if (!MAT.pirRed) { const tc = k => { const t = TEX[k].clone(); t.repeat.set(1, 1); t.needsUpdate = true; return t }; MAT.pirRed = new THREE.MeshStandardMaterial({ map: tc('pnl_c'), normalMap: tc('pnl_n'), roughnessMap: tc('pnl_r'), color: 0x7c2a20, metalness: .3, roughness: .7, envMapIntensity: .9 }) }
  const red = MAT.pirRed, oct = (r1, r2, h, open) => new THREE.CylinderGeometry(r1, r2, h, 8, 1, !!open);
  const pirMat = new Map(), pirate = o => { o.traverse(m => { if (m.isMesh) { let pm = pirMat.get(m.material); if (!pm) { pm = m.material.clone(); pm.color = new THREE.Color(0x8a5242); pm.roughness = .85; pm.metalness = .35; pirMat.set(m.material, pm) } m.material = pm } }); return o };
  const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m };
  const hub = sfModel('sf_pirhub', R * 2.5);
  if (hub) { // Gangut space hub (Sketchfab, CC-BY): a gritty ringed station the pirates have taken over. Its own metal textures, lifted a touch so it reads against space
    if (!MAT.pirHub) MAT.pirHub = new Map();
    hub.traverse(o => { if (o.isMesh) { let pm = MAT.pirHub.get(o.material); if (!pm) { pm = o.material.clone(); pm.color = new THREE.Color(0xd8c4b4).multiplyScalar(1.7); pm.metalness = M.min(pm.metalness, .7); pm.envMapIntensity = 1.6; MAT.pirHub.set(o.material, pm) } o.material = pm } });
    hub.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(hub); hub.position.y = -(bb.max.y - bb.min.y) / 2; g.add(hub);
    for (let i = 0; i < (big ? 8 : 5); i++) { const a = i / (big ? 8 : 5) * TAU, lt = glowSprite(i % 2 ? 0xff4a3a : 0xffb060, R * .22); lt.position.set(M.cos(a) * R * 1.2, rnd(-.1, .15) * R, M.sin(a) * R * 1.2); g.add(lt) } // nav lamps round the ring
  } else { // fallback: the old asteroid outpost
    const rock = new THREE.Mesh(ROCK_GEOS[1], ROCK_MAT); rock.scale.set(R * .95, R * .8, R * .95); g.add(rock);
  }
  B.ring = new THREE.Group(); g.add(B.ring);
  const lamp = glowSprite(0xff3a2a, R * .45); lamp.position.y = R * 1.45; g.add(lamp); B.lamp = lamp;
  // the core: a caged reactor glowing out of the rock face
  const eye = new THREE.Mesh(new THREE.SphereGeometry(R * .1, 20, 14), MAT.glowR); eye.position.set(0, -R * .1, R * .78); g.add(eye);
  const halo = glowSprite(0xff4030, R * 1.1); halo.position.copy(eye.position); g.add(halo);
  const add = (kind, off, hp, r, name, obj) => { const pt = { kind, off, pos: b.pos.clone().add(off), wpos: null, hp, hpMax: hp, r, name, alive: true, team: 1, isBase: true, base: B, obj, cd: rnd(0, 1) }; pt.wpos = pt.pos; if (obj) { obj.position.copy(off); g.add(obj) } B.parts.push(pt); return pt };
  B.core = add('core', V3(0, -R * .1, R * .78), big ? 6000 : 2500, R * .35, b.name + ' Core', null);
  const nG = big ? 3 : 1, nT = big ? 6 : 3, nH = big ? 2 : 1;
  for (let i = 0; i < nG; i++) {
    const a = i / nG * TAU + .4, off = V3(M.cos(a) * R * 1.9, R * .35, M.sin(a) * R * 1.9), gg = new THREE.Group();
    const sg = shieldGenObj(); sg.scale.setScalar(.62); sg.position.y = -6; gg.add(sg); gg.userData.gen = sg; // the same kitbashed generator as the warships, pirate-mounted
    const pt = add('gen', off.clone().add(V3(0, 22, 0)), big ? 900 : 650, 22, 'Shield Generator', null); gg.position.copy(off); g.add(gg); pt.obj = gg;
  }
  if (MODELS.turret_Gun_8 || MODELS.sf_pdc) for (let i = 0; i < nT; i++) { const a = i / nT * TAU; let t = sfPdc(big ? 26 : 22); if (!t) { t = MODELS.turret_Gun_8.clone(); t.traverse(o => { if (o.isMesh) o.material = o.material.name === 'Dark' ? MAT.hullDark : MAT.hull }); t.scale.setScalar(big ? 19 : 16) } /* pirate-built: the same twin guns as the stations, in bare rusty plating */ add('tur', V3(M.cos(a) * R * 1.3, R * .12, M.sin(a) * R * 1.3), big ? 520 : 400, 16, 'Defence Turret', t) }
  for (let i = 0; i < nH; i++) {
    const a = M.PI + i * .9 - (nH - 1) * .45, hg = new THREE.Group();
    { const src = MODELS.gateway && MODELS.gateway.getObjectByName('ERMXL'); if (src) { const m = pirate(src.clone(true)); m.position.set(0, 0, 0); m.scale.multiplyScalar(9); const bb = new THREE.Box3().setFromObject(m); m.position.sub(bb.getCenter(V3())); hg.add(m) } }
    const mouth = glowSprite(0xffb060, 40); mouth.position.z = 30; hg.add(mouth);
    const off = V3(M.cos(a) * R * 2.1, -R * .3, M.sin(a) * R * 2.1); hg.lookAt(V3(M.cos(a), 0, M.sin(a)).multiplyScalar(-1)); hg.rotateY(M.PI);
    add('hangar', off, big ? 1200 : 800, 32, 'Fighter Hangar', hg);
  }
  B.shield = new THREE.Mesh(new THREE.SphereGeometry(R * 1.55, 32, 20), shellMat(0xff5a3a, 1)); g.add(B.shield);
  OBST.push({ pos: b.pos.clone(), r: R * .8, obj: g, base: B });
  return B;
}
const genAlive = B => B.parts.some(p => p.kind === 'gen' && p.alive);
const baseSealed = B => !(B.ovT > 0) && genAlive(B); // the core is sealed while the shield is up; an overload (e_fs.js) opens it for a while
function baseHeat(B, dmg, by, at) {
  if (!by || !by.player) return; if (!B.ovMax) B.ovMax = B.b.big ? 900 : 650; B.genDead = B.parts.filter(p => p.kind === 'gen' && !p.alive).length;
  if (ovHeat(B, dmg, by, at)) { B.shield.visible = false; banner('Base Shields Overloaded', `Down for ${M.round(B.ovT)} s: hit the core`); sfx('shield', .8, .6, B.b.pos); addTrauma(.2) }
}
function baseHit(pt, dmg, by, at) {
  const B = pt.base; if (!pt.alive || !B.alive) return;
  if (pt.kind === 'core' && baseSealed(B)) { baseHeat(B, dmg * .5, by, at); sparks(at, [1, .4, .3], 8); if (by && by.player) { HUDS.shielded = .8; say('cap_shielded') } return }
  if (!(by && by.player) && by) return;
  pt.hp -= dmg; sparks(at, [1, .7, .4], 6); if (by && by.player) { B.aware = true; HUDS.hitMark = .15 }
  if (pt.hp > 0) return;
  pt.alive = false; if (GAME.tgt === pt) GAME.tgt = null;
  boom(pt.pos, pt.kind === 'core' ? 4 : 2, true); shockwave(pt.pos, pt.kind === 'core' ? 2 : .8, [1.3, .6, .3]); addTrauma(.35); sfx('bigboom', .7, pt.kind === 'core' ? .7 : 1, pt.pos);
  if (pt.obj) pt.obj.visible = false;
  if (pt.kind === 'gen') { const left = B.parts.filter(p => p.kind === 'gen' && p.alive).length; if (left) feed(`<b>Shield generator</b> down · ${left} left`); else { banner('Base Shields Down', 'Hit the core'); say('shields_down', true); B.shield.visible = false } gainXP(80); dropPod(pt.pos, 'cash', { v: 300 }) }
  else if (pt.kind === 'tur') { feed('<b>Turret</b> destroyed'); gainXP(40) }
  else if (pt.kind === 'hangar') { feed('<b>Hangar</b> destroyed · no more fighters'); gainXP(80); for (let i = 0; i < 3; i++) dropPod(pt.pos, 'com', { k: pick(['arms', 'parts', 'alloy']), q: 3 }) }
  else if (pt.kind === 'core') baseDestroyed(B);
}
function baseDestroyed(B) {
  B.alive = false; B.dying = 3.2; SAVE.bases = SAVE.bases || {}; SAVE.bases[B.b.id] = Date.now();
  const big = B.b.big, cash = (big ? 9000 : 3500) * CR;
  SAVE.cash += cash; gainXP(big ? 1500 : 600); repAdd({ pir: big ? -15 : -10, coal: big ? 12 : 8 }); save();
  if (SAVE.mission && SAVE.mission.kind === 'raid' && SAVE.mission.base === B.b.id) setTimeout(completeMission, 2500);
  banner(`${B.b.name} Destroyed`, `+${fmt(cash)} credits · grab the loot`); say('base_kill', true);
  for (let i = 0; i < (big ? 4 : 2); i++) dropPod(B.b.pos, 'box', { name: 'Pirate Stash', items: rollBox(i ? 'pir' : 'cap', 6 + M.floor(M.random() * 4)) });
  dropPod(B.b.pos, 'mod', rollMod(big ? .6 : .35)); if (big) dropPod(B.b.pos, 'mod', rollMod(.5));
  if (big || M.random() < .5) { const r = rollWeapon(); r && dropPod(B.b.pos, 'wpn', r) }
  for (const s of SHIPS_LIVE) if (s.tag === 'base' && s.alive) s.tag = 'enc';
  for (const p of B.parts) p.alive = false; B.shield.visible = false;
  const o = OBST.find(o => o.base === B); if (o) o.r = 0;
}
function updBases(dt) {
  if (!CUR || !CUR.bases) return; const P = PLAYER;
  for (const B of CUR.bases) {
    if (B.dying > 0) { // chain of explosions, then the hulk breaks apart
      B.dying -= dt; if (M.random() < dt * 8) { const p = B.b.pos.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(B.R)); boom(p, rnd(1.5, 3), M.random() < .5); sfx('boom', .5, rnd(.6, .9), p) }
      if (B.dying <= 0) { boom(B.b.pos, 6, true); shockwave(B.b.pos, 3, [1.4, .7, .3]); sfx('bigboom', 1, .5); addTrauma(.6); B.g.visible = false }
      continue;
    }
    if (!B.alive) continue;
    if (ovTick(B, dt) && genAlive(B)) { B.shield.visible = true; B.heat = 0; if (B.b.pos.distanceTo(PLAYER ? PLAYER.pos : B.b.pos) < 4000) banner('Base Shields Back Up', 'Overload them again, or take out the generators') }
    B.ring.rotation.z += dt * .1; B.shield.material.uniforms.t.value += dt; B.lamp.visible = (performance.now() / 600 | 0) % 2 === 0; if (B.b.pos.distanceToSquared(cam.position) < 4000 * 4000) for (const p of B.parts) if (p.kind === 'gen' && p.alive && p.obj && p.obj.userData.gen) animGen(p.obj.userData.gen, dt);
    if (!P || !P.alive) continue;
    const d = P.pos.distanceTo(B.b.pos);
    if (!B.aware && d < 4200 && !B.carrierRoll) { B.carrierRoll = 1; const sm = SAVE.mission; if (M.random() < (B.b.big ? .5 : .3) && !(sm && sm.kind === 'raid' && sm.base === B.b.id)) { const cp = B.b.pos.clone().add(V3(B.R * 6, B.R * 2, -B.R * 5)); spawnWarship('pir', cp, P.pos.clone(), { tag: 'base' }); setTimeout(() => banner('Pirate Carrier', 'A carrier is guarding the base. Its hangar keeps the fighters coming'), 3500) } } // (Dec 13) a rare boss
    if (!B.aware && d < 4200) { B.aware = true; banner(B.b.name, 'Pirate base · knock out the shield generators'); say('base_near', true); const pk = spawnPack(B.b.pos.clone().add(V3(0, B.R * 1.5, B.R * 2.5)), B.b.big ? 4 : 3, 'pir', 'base', .6, CUR.id === 'harrow' ? 'fang' : null); for (const s of pk) s.tgt = P }
    if (!B.aware || d > 6000) continue;
    // turrets
    for (const t of B.parts) {
      if (t.kind !== 'tur' || !t.alive) continue; t.cd -= dt; if (t.cd > 0 || d > 1700) continue;
      t.cd = (B.b.big ? .85 : 1.15) * rnd(.85, 1.2);
      if (t.obj) t.obj.lookAt(P.pos);
      const tof = t.pos.distanceTo(P.pos) / BOLT_V, aim = _v2.copy(P.pos).addScaledVector(P.vel, tof), dir = _v3.copy(aim).sub(t.pos).normalize();
      dir.x += rnd(-.03, .03); dir.y += rnd(-.03, .03); dir.normalize();
      fireBolt(_v1.copy(t.pos).addScaledVector(dir, 20), dir, BOLT_V * .9, 1, 9 * DIFF().dmg, null, [1, .3, .2], 1.4); sfx('elaser', .4, .8, t.pos, .08);
    }
    // hangars launch fighters
    if (B.parts.some(p => p.kind === 'hangar' && p.alive) && (B.spawnT -= dt) <= 0) {
      B.spawnT = B.b.big ? 30 : 40;
      if (SHIPS_LIVE.filter(s => s.tag === 'base' && s.alive).length < (B.b.big ? 6 : 4)) { const h = B.parts.find(p => p.kind === 'hangar' && p.alive); const pk = spawnPack(h.pos.clone(), 2, 'pir', 'base', .55, CUR.id === 'harrow' ? 'fang' : null); for (const s of pk) s.tgt = P; feed('<b>Fighters</b> launching from the hangar') }
    }
  }
}
function baseBolt(b, step) { // bolts against base parts
  if (!CUR || !CUR.bases || b.team === 1) return false;
  for (const B of CUR.bases) {
    if (!B.alive || M.abs(B.b.pos.x - b.p.x) > B.R * 3 || M.abs(B.b.pos.z - b.p.z) > B.R * 3) continue;
    for (const pt of B.parts) { if (!pt.alive) continue; const t = segSphere(b.p, b.d, step, pt.pos, pt.r); if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); baseHit(pt, b.dmg, b.owner, _v2); return true } }
    // (Dec 15, Jacob: "couldn't get through shields of pirate station") the generators and turrets sit right at the bubble's edge, so shots
    // that grazed it on the way in splashed off (on the Black Hollow Fortress only 2 shots in 46 reached a turret). As on the warships,
    // a shot whose line runs into an open part now passes the bubble; only the core stays sealed until the generators are down.
    if (b.baseAim === undefined) b.baseAim = B.parts.some(pt => pt.alive && pt.kind !== 'core' && segSphere(b.p, b.d, 1200, pt.pos, pt.r * 1.25) >= 0);
    if (baseSealed(B) && !b.baseAim) { const t = segSphere(b.p, b.d, step, B.b.pos, B.R * 1.55); if (t >= 0 && b.p.distanceTo(B.b.pos) > B.R * 1.5) { _v2.copy(b.p).addScaledVector(b.d, t); sparks(_v2, [1, .45, .3], 5); baseHeat(B, b.dmg, b.owner, _v2); return true } }
  }
  return false;
}
function baseTargets(out) { if (CUR && CUR.bases) for (const B of CUR.bases) if (B.alive && B.aware) for (const p of B.parts) if (p.alive && !(p.kind === 'core' && baseSealed(B))) out.push(p) }
