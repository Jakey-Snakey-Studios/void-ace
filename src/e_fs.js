// ================= FreeSpace-style capital ships =================
// Beam cannons that charge, fire and sweep across their target; flak guns that fill the air with bursts;
// subsystems you can shoot off one by one; a hull that wears down; and deaths that burn, break the ship
// in two, send out a shockwave and leave a debris field behind.
renderer.localClippingEnabled = true;

// ----- beam visuals: a white-hot core inside a coloured glow, with energy rippling along it -----
const BEAM_VS = `varying vec3 vN, vV; varying vec2 vUv;
  void main(){ vec4 wp = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); vUv = uv; gl_Position = projectionMatrix * viewMatrix * wp; }`;
// Beams as glowing strips (XCOM trick, Dec 12): every beam on screen is one camera-facing strip in a single instanced draw.
// The strip paints the same white-hot core inside a coloured glow that the two see-through cylinders used to (2 draws per beam).
// BEAMFX keeps its old shape (g, core, glow with scale and uniforms) so the beam code drives it exactly as before.
const BEAM_N = 11, BEAMFX = []; // 10 cannon beams and the Drilling Laser
const beamStrip = (() => {
  const q = new THREE.InstancedBufferGeometry(), P = [], I = [];
  for (let j = 0; j <= 24; j++) { const v = j / 24; P.push(-1, v, 0, 1, v, 0); if (j) { const k = j * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k) } }
  q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I);
  const iA = new THREE.InstancedBufferAttribute(new Float32Array(BEAM_N * 4), 4).setUsage(THREE.DynamicDrawUsage), iB = new THREE.InstancedBufferAttribute(new Float32Array(BEAM_N * 4), 4).setUsage(THREE.DynamicDrawUsage), iC = new THREE.InstancedBufferAttribute(new Float32Array(BEAM_N * 4), 4).setUsage(THREE.DynamicDrawUsage);
  q.setAttribute('iA', iA); q.setAttribute('iB', iB); q.setAttribute('iC', iC); q.instanceCount = 0;
  // (Jacob, Dec 13: "beams are having trouble rendering smoothly at a distance", "really shiny when you enter the fleet battle")
  // far away a beam is thinner than a pixel and breaks up: it now keeps at least about 3 px of glow, dimmed so it carries the same light.
  // Up close it fades out within about 250 m of the camera, so a beam passing your cockpit no longer whites out the screen
  const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uPx: { value: .001 } },
    vertexShader: `attribute vec4 iA, iB, iC; uniform float uPx, uT; varying vec2 vQ; varying vec4 vC; varying float vL, vK, vD;
      void main(){ vec3 P = iA.xyz + iB.xyz * iB.w * position.y; vec3 s = cross(iB.xyz, cameraPosition - P); float sl = length(s); s = sl > 1e-4 ? s / sl : vec3(0., 1., 0.);
        float d = length(cameraPosition - P), w = max(iA.w, d * uPx * 3.); vK = iA.w / w;
        // a negative alpha marks the player's Drilling Laser: it starts right at your ship, so it skips the near fade, and it snakes from side to side
        if (iC.w < 0.) { float v = position.y, sw = sin(v * iB.w * .045 - uT * 26.) * .7 + sin(v * iB.w * .011 + uT * 9.) * .5; P += s * sw * iA.w * 1.1 * smoothstep(0., .12, v) * smoothstep(1., .85, v); }
        else vK *= smoothstep(30., 260., d);
        vD = step(iC.w, 0.); vQ = position.xy; vC = vec4(iC.rgb, abs(iC.w)); vL = iB.w; gl_Position = projectionMatrix * viewMatrix * vec4(P + s * position.x * w, 1.); }`,
    fragmentShader: `uniform float uT; varying vec2 vQ; varying vec4 vC; varying float vL, vK, vD;
      void main(){ float x = abs(vQ.x), v = vQ.y; float ends = smoothstep(0., .015, v) * smoothstep(1., .9, v);
        float ripple = .75 + .25 * sin(v * vL * .05 - uT * 38.) * sin(v * vL * .013 + uT * 11.);
        float fg = sqrt(max(0., 1. - x * x)), ag = pow(fg, 1.6) * ends * ripple * .8 * vC.a; vec3 c = vC.rgb * 1.6 * ag * ag;
        float xc = x * 3.4; if (xc < 1.) { float ac = smoothstep(.15, .95, sqrt(1. - xc * xc)) * ends * vC.a; c += mix(vC.rgb, vec3(2.6), .5 - .3 * vD) * ac * ac; }
        gl_FragColor = vec4(c * 1.5 * vK, 1.); }`, // a little less white-hot (core .7 -> .5 white, gain 2 -> 1.5)
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.renderOrder = 2; scene.add(m);
  return { m, q, iA, iB, iC, mat };
})();
const beamU = () => ({ uC: { value: new THREE.Color() }, uA: { value: 0 }, uT: { value: 0 }, uL: { value: 1 } });
for (let i = 0; i < BEAM_N - 1; i++) {
  const g = new THREE.Object3D(); g.visible = false; // not in the scene: only its position and facing are read
  const core = { scale: V3(1, 1, 1), material: { uniforms: beamU() } }, glow = { scale: V3(1, 1, 1), material: { uniforms: beamU() } };
  BEAMFX.push({ g, core, glow, busy: false });
}
// one more strip, kept apart from the cannons' pool, for the player's Drilling Laser (g_play.js)
const DRILLFX = { g: new THREE.Object3D(), core: { scale: V3(1, 1, 1), material: { uniforms: beamU() } }, glow: { scale: V3(1, 1, 1) } }; DRILLFX.g.visible = false;
const _bsD = V3();
function updBeamStrips() { // copy the live beams into the strip buffers, once per frame before drawing
  const S = beamStrip; let n = 0;
  const put = (b, a) => { _bsD.set(0, 0, 1).applyQuaternion(b.g.quaternion); const p = b.g.position, u = b.core.material.uniforms;
    S.iA.setXYZW(n, p.x, p.y, p.z, b.glow.scale.x); S.iB.setXYZW(n, _bsD.x, _bsD.y, _bsD.z, b.core.scale.z); S.iC.setXYZW(n, u.uC.value.r, u.uC.value.g, u.uC.value.b, a); n++ };
  for (const b of BEAMFX) { if (!b.busy || !b.g.visible) continue; const a = b.core.material.uniforms.uA.value; if (a > 0) put(b, a) }
  if (DRILLFX.g.visible) put(DRILLFX, -DRILLFX.core.material.uniforms.uA.value); // the Drilling Laser rides in the same draw
  S.q.instanceCount = n; S.m.visible = n > 0; S.mat.uniforms.uT.value = performance.now() / 1000; S.mat.uniforms.uPx.value = 2 * M.tan(cam.fov * M.PI / 360) / M.max(1, innerHeight);
  if (n) { S.iA.needsUpdate = S.iB.needsUpdate = S.iC.needsUpdate = true }
}
// charge-up glow at a beam cannon's muzzle
const chargeMat = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, '#ffffffaa'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });

// ----- hardpoints sit on the real hull: cast a ray at the model from outside and bolt the mount to the surface it hits -----
const _rc = new THREE.Raycaster();
function mountPoint(c, off, dir) {
  c.g.updateMatrixWorld(true);
  const start = c.g.localToWorld(off.clone().addScaledVector(dir, c.L)), wd = dir.clone().negate().applyQuaternion(c.g.quaternion);
  _rc.set(start, wd); _rc.far = c.L * 2.5;
  const hit = _rc.intersectObject(c.hullObj, true)[0]; if (!hit) return null;
  const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).applyQuaternion(c.g.quaternion.clone().invert());
  return { p: c.g.worldToLocal(hit.point.clone()), n, hit };
}
function mountPart(c, obj, off, dir) {
  dir = dir || V3(0, off.y >= 0 ? 1 : -1, 0);
  let mp = null; for (const k of [1, .8, .6, .4, .2, 0]) { mp = mountPoint(c, V3(off.x * k, off.y, off.z * (dir.z ? 1 : (k + 1) / 2)), dir); if (mp) break } // walk inward until the ray finds hull
  const mg = new THREE.Group();
  if (mp) { const n = mp.n.dot(dir) < .6 ? dir.clone() : mp.n.clone().lerp(dir, .5).normalize(); mg.position.copy(mp.p); mg.quaternion.setFromUnitVectors(V3(0, 1, 0), n); mg.translateY(-.6) } // seat it a little into the plating
  else { mg.position.copy(off).multiplyScalar(.3); mg.quaternion.setFromUnitVectors(V3(0, 1, 0), dir) } // no hull found: tuck it in close to the centre rather than leave it floating
  if (obj.userData.turret) paintTurret(obj, shipPaint(c.hullObj) || (mp && hullCol(mp.hit))); // turrets wear the ship's main paint
  obj.position.set(0, 0, 0); mg.add(obj); c.g.add(mg); return mg;
}
// ----- dressing a capital ship with FreeSpace weapons and subsystems (real turret models, mounted on the hull) -----
function hpTint(obj, v) { obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(v * 1.6); o.material.metalness = .75; o.material.roughness = .5; o.material.envMapIntensity = 1.05 /* rougher (was .32 / 1.4): thin rails and pipes sparkled as single bright pixels */ } }) }
function fsDress(c, o) {
  const { w, h, L } = c, red = c.team === 1;
  const col = red ? [1, .22, .15] : [.3, .85, 1];
  const mk = (kind, off, hp, r, big) => {
    let obj, tip = null;
    // (Dec 19) the Sketchfab guns from the station kit: beam cannons are the railgun emplacement (glowing at the barrel tip), flak is the
    // rotary point-defence gun; the Quaternius turrets stay as the fallback
    if (kind === 'beam' && MODELS.sf_emplacement) {
      obj = sfModel('sf_emplacement', big ? 62 : 34); tip = sfHeadTip(obj);
      const em = new THREE.Mesh(new THREE.SphereGeometry(big ? 4 : 2.4, 12, 8), red ? MAT.glowR : MAT.glowC); em.position.copy(tip); obj.add(em);
    } else if (kind === 'beam') { // a twin-barrel laser turret with a glowing emitter at the barrels' tips
      obj = MODELS.turret_Laser_Doble.clone(); obj.scale.setScalar(big ? 30 : 15); hpTint(obj, big ? .95 : .85); obj.userData.turret = 1;
      tip = V3(0, 1.55, 2.25); const em = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 8), red ? MAT.glowR : MAT.glowC); em.position.copy(tip); obj.add(em);
    } else if ((obj = MODELS.sf_pdc ? sfPdc(24) : null)) { /* flak: the rotary point-defence gun */ }
    else { obj = MODELS.turret_Laser_Quad.clone(); obj.scale.setScalar(11); hpTint(obj, .7); obj.userData.turret = 1 } // flak: a quad battery
    const pt = { kind, off, wpos: V3(), hp, hpMax: hp, r, obj, cap: c, team: c.team, alive: true, cd: big ? rnd(10, 16) : rnd(3, 7), name: o.name, big: !!big, state: 'idle', st: 0, col, tip };
    const fx = capHpFix(c); if (fx) off = fx[0];
    pt.mount = mountPart(c, obj, off, fx ? fx[1] : undefined); pt.off = pt.mount.position.clone().add(V3(0, r * .4, 0).applyQuaternion(pt.mount.quaternion));
    c.parts.push(pt); return pt;
  };
  mk('beam', V3(0, h * .5, L * (red ? .3 : .25)), red ? 900 : 1e9, 26, true);
  const aaa = red ? [[.22, .5, .05], [-.22, .5, .05], [0, -.5, -.15]] : [[.2, .5, -.05], [-.2, .5, -.05]];
  for (const [x, y, z] of aaa) mk('beam', V3(x * w, y * h, z * L), red ? 450 : 1e9, 18, false);
  if (red) for (const [x, y, z] of [[.2, -.5, .2], [-.2, -.5, .2], [.18, .5, -.3], [-.18, .5, -.3]]) mk('flak', V3(x * w, y * h, z * L), 300, 14);
  c.beacons = [];
  if (red) { makeShell(c); c.shellOn = true }
  c.hull = c.hullMax = red ? 12000 : 1e9; // (Dec 13) was 16,000: the hull is the sponge, but half of it now has to go before the reactor opens
  c.fires = []; c.scorch = 0;
}
// the targeting line a beam draws on you while it charges: watch for it and move off the line
const aimLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: new THREE.Color(1, .25, .2).multiplyScalar(2.5), transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
aimLines.frustumCulled = false; scene.add(aimLines); const aimBuf = new Float32Array(12 * 6); aimLines.geometry.setAttribute('position', new THREE.BufferAttribute(aimBuf, 3).setUsage(THREE.DynamicDrawUsage)); let aimN = 0;
// ----- shield generators: built from Quaternius sci-fi kit pieces (a ringed platform, four emitter pylons, cable runs)
// around a pulsing energy core held in two spinning rings, with arcs crackling from the pylon tips into the core -----
function kitPiece(name, size, axis) { // a kit piece scaled so its longest side (or the given axis) is `size` metres
  const src = MODELS.hangar_kit.getObjectByName(name); if (!src) return new THREE.Group();
  const o = src.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(V3()), k = size / (axis ? sz[axis] : M.max(sz.x, sz.y, sz.z));
  if (TRIM) o.traverse(m => { // in space these pieces sit far off: they take half-size copies of the hangar's wall sheets (6 MB on the card instead of 24) and leave the hangar's own off it
    if (!m.isMesh) return; const one = q => { q = q.clone(); for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (q[key]) q[key] = texSmall(q[key], key === 'map' || key === 'emissiveMap' ? 512 : 256); return q };
    m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
  });
  o.scale.setScalar(k); const w = new THREE.Group(); o.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k); w.add(o); return w;
}
// a smaller copy of a picture, made once and shared (the original is left as it is)
const _texSmall = new Map();
function texSmall(t, cap) {
  const im = t.image; if (!im || !im.width || M.max(im.width, im.height) <= cap) return t;
  const key = t.uuid + ':' + cap; let s = _texSmall.get(key); if (s) return s;
  const f = cap / M.max(im.width, im.height), c = document.createElement('canvas'); c.width = M.max(1, M.round(im.width * f)); c.height = M.max(1, M.round(im.height * f));
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  s = t.clone(); s.source = new THREE.Source(c); s.needsUpdate = true; _texSmall.set(key, s); return s;
}
const genCoreMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 1 } }, vertexShader: BEAM_VS,
  fragmentShader: `uniform float uT, uK; varying vec3 vN, vV; varying vec2 vUv;
    void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float sw = .6 + .4 * sin(vUv.y * 30. + uT * 6.) * sin(vUv.x * 40. - uT * 4.);
      vec3 c = mix(vec3(.12, .45, .95), vec3(.7, 1.15, 1.5), pow(f, 3.)) * (.75 + .35 * sw) * uK; /* (Jacob, Dec 13: bright pixels on the shield generators) was up to 3x white, which far off shrank to a few blown-out specks */ gl_FragColor = vec4(c, 1.); }`, toneMapped: false });
const genArcMat = new THREE.LineBasicMaterial({ color: new THREE.Color(.5, 1.2, 2.2), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
/* (Dec 20, Jacob: "make sure the soft points are all real assets, not the low poly ones we placed") the generator is now
   "Sci-Fi Shield Generator" by rivetech (Sketchfab, CC BY 4.0, see CREDITS), turning slowly with a pulsing core over its coil;
   the kitbash below stays as the fallback */
function sfShieldGen(size) {
  const w = sfModel('sf_shieldgen', size, 0, -M.PI / 2); if (!w) return null;
  w.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMapIntensity = 1.1 } });
  const bb = new THREE.Box3().setFromObject(w), ht = bb.max.y;
  const glow = new THREE.Mesh(new THREE.SphereGeometry(size * .09, 20, 14), genCoreMat); glow.position.y = ht * .72; w.add(glow);
  w.userData.spin = w.children[0]; w.userData.glow = glow; w.userData.t = rnd(0, 9); return w;
}
function shieldGenObj() {
  const g = new THREE.Group();
  const base = kitPiece('Platform_Round1', 44); hpTint(base, .75); g.add(base);
  const ring = kitPiece('Platform_Rails_4Wide', 12); // a railing skirt broken up around the platform edge
  for (let i = 0; i < 4; i++) { const r = ring.clone(true); const a = i * M.PI / 2 + M.PI / 4; r.position.set(M.sin(a) * 15, 1.2, M.cos(a) * 15); r.rotation.y = a; hpTint(r, .6); g.add(r) }
  const tips = [];
  for (let i = 0; i < 4; i++) { // emitter pylons leaning in toward the core
    const a = i * M.PI / 2, py = kitPiece('Column_Pipes', 24, 'y'); hpTint(py, .9);
    const piv = new THREE.Group(); piv.position.set(M.sin(a) * 15, 1.5, M.cos(a) * 15); piv.rotation.y = a; piv.add(py); py.rotation.x = -.32; g.add(piv);
    const tip = new THREE.Object3D(); tip.position.set(0, 23, 0); py.add(tip); tips.push(tip);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), MAT.glowC); tip.add(cap);
  }
  const vent = kitPiece('Prop_Vent_Big', 14); vent.position.y = 2; hpTint(vent, .7); g.add(vent);
  const core = new THREE.Mesh(new THREE.SphereGeometry(7.5, 28, 18), genCoreMat); core.position.y = 17; g.add(core);
  const rm = new THREE.MeshStandardMaterial({ color: 0x5a6470, metalness: .85, roughness: .5, envMapIntensity: 1.05 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(11, .9, 10, 48), rm), r2 = new THREE.Mesh(new THREE.TorusGeometry(9.5, .7, 10, 48), rm);
  r1.position.y = r2.position.y = 17; g.add(r1); g.add(r2);
  const arcs = new THREE.LineSegments(new THREE.BufferGeometry(), genArcMat); arcs.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 6 * 6), 3).setUsage(THREE.DynamicDrawUsage)); arcs.frustumCulled = false; g.add(arcs);
  g.userData = { core, r1, r2, arcs, tips, t: rnd(0, 9) };
  return g;
}
const _ga = V3(), _gb = V3();
function animGen(g, dt) {
  const u = g.userData; if (u.spin) { u.t = (u.t || 0) + dt; u.spin.rotation.y = u.t * .35; if (u.glow) u.glow.scale.setScalar(.9 + .2 * M.sin(u.t * 5)); genCoreMat.uniforms.uT.value = u.t; return } u.t += dt; u.r1.rotation.set(u.t * .9, u.t * .4, 0); u.r2.rotation.set(-u.t * .5, 0, u.t * 1.1);
  const k = .9 + .25 * M.sin(u.t * 5); u.core.scale.setScalar(k); genCoreMat.uniforms.uT.value = u.t;
  if (M.random() < dt * 12) { // re-strike the arcs: jagged lines from each pylon tip into the core
    const a = u.arcs.geometry.attributes.position, arr = a.array; let n = 0; g.updateMatrixWorld(true);
    for (const tp of u.tips) {
      tp.getWorldPosition(_ga); g.worldToLocal(_ga); _gb.set(0, 17, 0);
      let px = _ga.x, py = _ga.y, pz = _ga.z;
      for (let j = 1; j <= 6; j++) { const f = j / 6, j2 = j < 6 ? 2.2 : 0; const nx = _ga.x + (_gb.x - _ga.x) * f + rnd(-j2, j2), ny = _ga.y + (_gb.y - _ga.y) * f + rnd(-j2, j2), nz = _ga.z + (_gb.z - _ga.z) * f + rnd(-j2, j2);
        arr[n++] = px; arr[n++] = py; arr[n++] = pz; arr[n++] = nx; arr[n++] = ny; arr[n++] = nz; px = nx; py = ny; pz = nz }
    }
    a.needsUpdate = true; genArcMat.opacity = rnd(.5, 1);
  }
}

// ----- the shield shell: a faint FreeSpace-style bubble over the whole warship that lights up where shots splash off it -----
const SHELL_VS = `varying vec3 vN, vV, vL; void main(){ vL = position; vec4 wp = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`;
function capShellMat() {
  const hits = []; for (let i = 0; i < 6; i++) hits.push(new THREE.Vector4(0, 0, 0, 0));
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: .05 }, uH: { value: hits }, uW: { value: 0 } }, vertexShader: SHELL_VS,
    fragmentShader: `uniform float uT, uA, uW; uniform vec4 uH[6]; varying vec3 vN, vV, vL;
      void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV)));
        vec3 p = normalize(vL); float hex = abs(sin(p.x * 60. + uT) * sin(p.y * 60.) * sin(p.z * 60. - uT * .5));
        float a = pow(f, 3.) * uA * (.6 + .4 * hex);
        if (uW > 0.) for (int i = 0; i < 6; i++) { if (uH[i].w <= 0.) continue; float d = distance(p, uH[i].xyz); a += uH[i].w * (smoothstep(.22, 0., d) * (.5 + .8 * hex) + smoothstep(.03, 0., abs(d - (1. - uH[i].w) * .35)) * .8); }
        if (a < .004) discard; gl_FragColor = vec4(vec3(.3, .75, 1.5) * a, a); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, toneMapped: false });
}
function makeShell(c) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), capShellMat()); m.scale.set(c.w * .72, c.h * .95, c.L * .6); m.renderOrder = 3;
  c.g.add(m); c.shell = m; c.shellHit = 0; c.hitI = 0; c.shellK = 1;
}
function updShell(c, dt) {
  if (ovTick(c, dt)) capShieldBack(c);
  if (!c.shell) return; const u = c.shell.material.uniforms; u.uT.value += dt;
  if (!c.shellOn) { c.shellK = M.max(0, c.shellK - dt * 1.4); u.uA.value = c.shellK * 1.8; if (c.shellS0) c.shell.scale.copy(c.shellS0).multiplyScalar(1 + (1 - c.shellK) ** .5 * .45); if (c.shellK <= 0) c.shell.visible = false } // (Dec 19) the bubble bursts outward as it fades else u.uA.value = .14 + .05 * M.sin(u.uT.value * 2);
  let w = 0; for (const h of u.uH.value) { h.w = M.max(0, h.w - dt * 1.6); w += h.w } u.uW.value = w;
  /* speed near warships (Jacob, Dec 10): draw only the side of the shell you can see. Outside it that's the front faces;
     inside it (close passes) the back faces. Drawing both doubled the cost of a screen-filling additive shader */
  c.shell.material.side = c.shell.worldToLocal(_ga.copy(cam.position)).lengthSq() < 1 ? THREE.BackSide : THREE.FrontSide;
}
// ----- shield overload (Jacob, Dec 16: "Shield generators are hard to kill, can you suggest other ways to disable the ship that is fun and keeps the
// player moving but lands hits faster?" He picked: overload the shield, with a bit of strafing runs) -----
// Every hit on the bubble builds heat; fill it and the shield collapses for a while: everything on the hull is open and the hull takes full damage.
// Each generator destroyed makes it fill 50% faster and stay down 3 s longer; all of them gone drops it for good. Hits from within 350 m count
// double (and generators take 50% more from there), so close passes beat sitting back. Heat bleeds off when you stop shooting.
// Warships and pirate bases both use this (o.ovMax is the heat that overloads it).
const OV_CLOSE = 350, OV_T = 12;
function ovGain(o) { return 1 + .5 * (o.genDead || 0) }
function ovHeat(o, dmg, by, at) { // true when this hit overloads it
  if (!(dmg > 0) || !by || o.ovT > 0 || !(by.player || by.team === 0)) return false;
  const close = !!by.pos && by.pos.distanceToSquared(at) < OV_CLOSE * OV_CLOSE; if (by.player && close) o.closeT = 1.2;
  o.heat = (o.heat || 0) + dmg * (by.player ? 1 : .3) * (close ? 2 : 1) * ovGain(o) / o.ovMax; o.heatT = 2;
  if (o.heat >= 1) { o.heat = 0; o.ovT = o.ovTMax = OV_T + 3 * (o.genDead || 0); return true } return false;
}
function ovTick(o, dt) { // true on the frame the shield comes back up
  o.closeT = M.max(0, (o.closeT || 0) - dt);
  if (o.ovT > 0) { o.ovT -= dt; if (o.ovT <= 0) { o.ovT = 0; return true } return false }
  if (o.heatT > 0) o.heatT -= dt; else if (o.heat > 0) o.heat = M.max(0, o.heat - dt * .1);
  return false;
}
function capOverload(c) {
  shellDown(c); sfx('shield', .8, .6, c.pos); addTrauma(c.pos.distanceTo(cam.position) < 2500 ? .2 : 0);
  if (c.team === 1 && PLAYER && PLAYER.alive) { banner('Shields Overloaded', `Down for ${M.round(c.ovT)} s: every hit goes to the hull`); say('shields_down', true) }
  if (GAME.battle) setObj();
}
function capShieldBack(c) {
  if (!capGensUp(c)) return; c.shellOn = true; c.shellK = 1; if (c.shell) { c.shell.visible = true; if (c.shellS0) c.shell.scale.copy(c.shellS0) } c.heat = 0;
  if (c.team === 1 && PLAYER && PLAYER.alive) { banner('Shields Back Up', 'Overload them again, or take out the generators'); sfx('shield', .6, 1.1, c.pos) }
  if (GAME.battle) setObj();
}
function shellHit(c, at, by, dmg) {
  sparks(at, [.4, .85, 1.3], 7);
  if (!c.ovMax) { c.ovMax = M.max(450, (c.hullMax || 8000) * .065); c.genDead = 0 }
  c.genDead = c.parts.filter(p => p.kind === 'shield' && !p.alive).length;
  if (ovHeat(c, dmg, by, at)) { capOverload(c); return }
  if (c.shell) { const h = c.shell.material.uniforms.uH.value[c.hitI = (c.hitI + 1) % 6]; c.shell.worldToLocal(_ga.copy(at)); h.set(..._ga.normalize().toArray(), 1) }
  if (by && by.player) { HUDS.shielded = 1.2; sfx('shield', .25, 1.4, at, .12); say('cap_shielded') }
}
function shellDown(c) { if (c.shell && !c.shellS0) c.shellS0 = c.shell.scale.clone(); c.shellOn = false; c.shellK = 1; if (c.shell) for (const h of c.shell.material.uniforms.uH.value) h.set(0, 1, 0, 0); sfx('capboom', .6, 1.6, c.pos); capShieldBurst(c) }
const _el1 = V3(), _el2 = V3(), _qel = new THREE.Quaternion();
function segEllip(p, d, len, c) { // segment vs the shell ellipsoid: work in the shell's unit-sphere space
  const s = c.shell.scale; _qel.copy(c.q).invert();
  _el1.copy(p).sub(c.pos).applyQuaternion(_qel).divide(s); _el2.copy(d).applyQuaternion(_qel).divide(s);
  const a = _el2.lengthSq(), b = _el1.dot(_el2), cc = _el1.lengthSq() - 1; if (cc < 0) return -1; // already inside: let it through
  const disc = b * b - a * cc; if (disc < 0) return -1; const t = (-b - M.sqrt(disc)) / a; return t >= 0 && t <= len ? t : -1;
}
function nearGen(c, at) { for (const p of c.parts) if (p.kind === 'shield' && p.alive) { capWorld(c, p.off, _gb); if (_gb.distanceToSquared(at) < 85 * 85) return true } return false }

const PART_NAME = { turret: 'Turret', shield: 'Shield Generator', reactor: 'Reactor', beam: 'Beam Cannon', flak: 'Flak Gun', hangar: 'Hangar' };
// can you actually hit this hardpoint from where you are, or is the hull in the way?
const _ls1 = V3(), _ls2 = V3(), _vrc = new THREE.Raycaster();
function partVisible(c, p, from) {
  _ls1.copy(p.wpos).sub(from); const len = _ls1.length() - p.r * 1.3; if (len <= 0) return true; _ls1.normalize();
  // a part mounted on the far face of the hull points away from you: you can't see it, even through a gap in the plating
  if (p.mount) { _ls2.set(0, 1, 0).applyQuaternion(p.mount.quaternion).applyQuaternion(c.q); if (_ls2.dot(_ls1) > .2) return false }
  // quick test against the rough collision spheres, skipping any sphere the part itself sits in: on the tall Ash hull those spheres
  // swallowed the deck guns, so nothing on it could be targeted from any side. The real hull ray below has the last word.
  for (const sp of c.spheres) { capWorld(c, sp.off, _ls2); const rr = sp.r * .6; if (_ls2.distanceToSquared(p.wpos) < (rr + p.r) * (rr + p.r)) continue; if (segSphere(from, _ls1, len, _ls2, rr) >= 0) return false }
  // then ask the real hull: cast a ray at the hardpoint and see if plating gets there first (cached for a moment, it's not cheap)
  const now = performance.now();
  if (p.visT && now - p.visT < 280 && p.visFrom && p.visFrom.distanceToSquared(from) < 900) return p.vis;
  _vrc.set(from, _ls1); _vrc.far = len; _vrc.firstHitOnly = true;
  p.vis = _vrc.intersectObject(c.hullObj, true).length === 0; p.visT = now; (p.visFrom || (p.visFrom = V3())).copy(from);
  return p.vis;
}
// can this part be shot right now? while the shields are up only the generators can
function partOpen(c, p) { return p.alive && (capShieldsUp(c) ? p.kind === 'shield' : p.kind !== 'shield' || c.ovT > 0) } // overloaded: the generators stay open too
function partName(p) { return p.kind === 'beam' ? (p.big ? 'Main Beam Cannon' : 'Anti-Fighter Beam') : PART_NAME[p.kind] || 'Subsystem' }

// ----- hull damage -----
const _rOp = V3();
function hullHit(c, dmg, by, at, raw) { // raw: damage from parts (bleed and breaks) that the shields don't soften
  if (!c.alive || c.dying > 0 || !c.hullMax || c.hullMax > 1e8) return;
  c.hull -= dmg * (raw || !capShieldsUp(c) ? 1 : .2); c.hitT = performance.now();
  if (by && by.player) { HUDS.hitMark = .12; capSuppress(c, at) }
  { const pc = M.floor(c.hull / c.hullMax * 20); if (pc !== c.objPc) { c.objPc = pc; if (c.team === 1 && GAME.battle) setObj() } } // keep the hull % in the objective current
  if (!c.rOpen && c.reactor && c.hull <= c.hullMax * .5) { c.rOpen = 1; c.flash = 1; capWorld(c, c.reactor.off, _rOp); capSection(c, _rOp); GAME.onReactorOpen && GAME.onReactorOpen(c) } // the stern armour blows open over the reactor
  if (M.random() < .08) c.fires.push({ off: V3().copy(at).sub(c.pos).applyQuaternion(_q1.copy(c.q).invert()), t: rnd(6, 14) }); // hits start fires on the hull
  if (c.secQ === undefined) c.secQ = 4; const q4 = M.max(0, M.floor(c.hull / c.hullMax * 4)); if (q4 < c.secQ && c.hull > 0) { c.secQ = q4; capSection(c, at) }
  if (c.hull <= 0) { c.hull = 0; capDie(c, by) }
}
// each quarter of hull lost blows a pre-made section of plating off where the ship was hit: big pooled chunks, a burst and a fire
function capSection(c, at) {
  const out = V3().copy(at).sub(c.pos).normalize(); boom(at, 3.2, true); sfx('capboom', .5, 1.3, at);
  capChunks(c, at, 12, 6, 18, out); c.fires.push({ off: V3().copy(at).sub(c.pos).applyQuaternion(_q1.copy(c.q).invert()), t: 40 });
}

// ----- flak: invisible shells that burst near fighters -----
const FLAK = [];
function flakBurst(p, team) {
  emit(p, null, .08, 6, 16, [2.2, 1.4, .7], 1);
  for (let i = 0; i < 5; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(6); emit(p, _pv, rnd(1, 1.8), rnd(6, 9), rnd(16, 24), [.16, .14, .13], .7, .8) }
  for (let i = 0; i < 8; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(40, 110)); emit(p, _pv, rnd(.2, .4), 1, .1, [1.6, 1, .5], 1, 2) }
  sfx('flak', .32, rnd(.85, 1.15), p, .05);
  for (const s of SHIPS_LIVE) {
    if (s.team === team || s.team === 2 || !s.alive) continue; const d = s.pos.distanceTo(p); if (d > 40) continue;
    damageShip(s, (s.player ? 6 * DIFF().dmg : 18) * (1 - d / 60), null, p); if (s.player) addTrauma(.08);
  }
}

// ----- beams -----
const _bA = V3(), _bB = V3(), _bD = V3(), _bP = V3(), _sd1 = V3(), _sd2 = V3();
function segDist(p, a, b) { _sd1.copy(b).sub(a); const l2 = _sd1.lengthSq(); let t = l2 ? _sd2.copy(p).sub(a).dot(_sd1) / l2 : 0; t = clamp(t, 0, 1); return _sd2.copy(a).addScaledVector(_sd1, t).distanceTo(p) }
function beamFoeFighter(c, pt, range) {
  let best = null, bd = range * range;
  for (const s of SHIPS_LIVE) { if (s.team === c.team || s.team === 2 || !s.alive) continue; let d = s.pos.distanceToSquared(pt.wpos); if (s.player) d *= .6; if (d < bd) { bd = d; best = s } }
  return best;
}
function updBeamPart(c, pt, dt) {
  const aimAt = pt.state === 'fire' && pt.s0 ? _bB.copy(pt.s0).lerp(pt.s1, 1 - pt.st / pt.dur) : pt.tc ? pt.tc.pos : pt.tgt ? pt.tgt.pos : null;
  if (aimAt) { const lp = pt.mount.worldToLocal(_bP.copy(aimAt)); const want = M.atan2(lp.x, lp.z); pt.obj.rotation.y += M.atan2(M.sin(want - pt.obj.rotation.y), M.cos(want - pt.obj.rotation.y)) * M.min(1, dt * 3) }
  pt.obj.updateWorldMatrix(true, false);
  const muz = pt.obj.localToWorld(_bA.copy(pt.tip));
  pt.mz = pt.mz || V3(); pt.mz.copy(muz);
  if (pt.state === 'idle') {
    pt.cd -= dt; if (pt.cd > 0) return;
    if (pt.big) { const foe = CAPS.find(o => o.team !== c.team && o.alive && !o.dying); if (!foe || foe.pos.distanceTo(c.pos) > 7000) { pt.cd = 2; return } pt.tc = foe; pt.tgt = null }
    else { const f = beamFoeFighter(c, pt, pt.stn ? 2600 : 1500); if (!f) { pt.cd = 1; return } pt.tgt = f; pt.tc = null }
    pt.state = 'charge'; pt.st = pt.big ? 2.4 : 1.3;
    pt.spr = pt.spr || new THREE.Sprite(chargeMat.clone()); pt.spr.material.color.setRGB(...pt.col); scene.add(pt.spr);
    sfx('bcharge', pt.big ? .7 : .4, pt.big ? .85 : 1.15, muz);
    if (pt.tgt && pt.tgt.player) { HUDS.beamWarn = 1.6; sfx('alarm', .35, 1.3) }
    return;
  }
  if (pt.state === 'charge') {
    pt.st -= dt; const k = 1 - pt.st / (pt.big ? 2.4 : 1.3);
    pt.spr.position.copy(muz); { /* (Jacob, Dec 20: "so many light effects going off that don't look right on the items in the distance") the charge glow
      used to grow with distance (3% of it, so a gun 3 km off lit a 90 m ball) and flicker at random every frame. Now it keeps its real size and a
      steady shimmer, and fades past 1.2 km; only a gun charging at you keeps the old big, close-up glow, since that one is your warning. */
      const dc = muz.distanceTo(cam.position), atMe = pt.tgt && pt.tgt.player, base = pt.big ? 70 : 26;
      pt.spr.scale.setScalar((atMe ? M.max(base, dc * .03) : base) * (.3 + k) * (.94 + .06 * M.sin(performance.now() / 70)));
      pt.spr.material.opacity = (.6 + .4 * k) * (atMe ? 1 : 1 - .8 * clamp((dc - 1200) / 2800, 0, 1)) }
    if (pt.tgt && pt.tgt.player && aimN < 12) { const T = pt.tgt.pos; aimBuf.set([muz.x, muz.y, muz.z, T.x, T.y, T.z], aimN * 6); aimN++; pt.lockAt = muz.clone() }
    if (M.random() < dt * 25) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(-(pt.big ? 40 : 18)); emit(_bB.copy(muz).addScaledVector(_pv, -1), _pv, .5, pt.big ? 3 : 1.5, .2, [pt.col[0] * 2, pt.col[1] * 2, pt.col[2] * 2], 1) }
    if (pt.tgt && pt.tgt.player) { HUDS.beamWarn = M.max(HUDS.beamWarn || 0, .3); HUDS.beamFrom = muz.clone() }
    if (pt.st <= 0) {
      const fx = BEAMFX.find(b => !b.busy); if (!fx) { pt.state = 'idle'; pt.cd = 1; scene.remove(pt.spr); return }
      fx.busy = true; pt.fx = fx; fx.g.visible = true; pt.state = 'fire'; pt.st = pt.big ? 3.2 : 1.5; pt.dur = pt.st; scene.remove(pt.spr);
      for (const m of [fx.core, fx.glow]) m.material.uniforms.uC.value.setRGB(...pt.col);
      // the slash: the beam sweeps across the target from one side to the other
      if (pt.tc) { capWorld(pt.tc, _bB.set(rnd(-.3, .3) * pt.tc.w, rnd(0, .35) * pt.tc.h, -.4 * pt.tc.L), V3()); pt.s0 = capWorld(pt.tc, V3(rnd(-.25, .25) * pt.tc.w, rnd(0, .3) * pt.tc.h, rnd(-.45, -.1) * pt.tc.L), V3()); pt.s1 = capWorld(pt.tc, V3(rnd(-.25, .25) * pt.tc.w, rnd(0, .3) * pt.tc.h, rnd(.1, .45) * pt.tc.L), V3()) }
      else { const t = pt.tgt.pos, side = _bB.copy(t).sub(muz).cross(_bD.set(0, 1, 0)).normalize().multiplyScalar(60); pt.s0 = t.clone().sub(side); pt.s1 = t.clone().add(side) }
      sfx('beamfire', pt.big ? 1 : .55, pt.big ? .8 : 1.15, muz); addTrauma(pt.big && muz.distanceTo(cam.position) < 1500 ? .25 : 0);
    }
    return;
  }
  if (pt.state === 'fire') {
    pt.st -= dt; const k = 1 - pt.st / pt.dur, fx = pt.fx;
    // anti-fighter beams track their target a little as they sweep
    if (pt.tgt && pt.tgt.alive && !pt.tgt.player) { const lag = 1 - M.exp(-dt * 1.6); pt.s0.lerp(pt.tgt.pos, lag * .5); pt.s1.lerp(pt.tgt.pos, lag * .5) } // AI pilots get tracked a little; you can always dodge
    const aim = _bB.copy(pt.s0).lerp(pt.s1, k), dir = (pt.dir = pt.dir || V3()).copy(aim).sub(muz); const dist = dir.length(); dir.divideScalar(dist);
    const len = M.min(pt.big ? 8000 : 3000, dist + (pt.big ? 700 : 500)), R = pt.big ? 7 : pt.stn ? 4.5 : 2.2;
    const fade = M.min(1, k * 8, (1 - k) * 6);
    fx.g.position.copy(muz); fx.g.lookAt(_bD.copy(muz).add(dir)); fx.core.scale.set(R, R, len); fx.glow.scale.set(R * 3.4, R * 3.4, len);
    for (const m of [fx.core, fx.glow]) { const u = m.material.uniforms; u.uA.value = fade * (.9 + .1 * M.random()); u.uT.value = performance.now() / 1000; u.uL.value = len }
    const end = _bP.copy(muz).addScaledVector(dir, len), a = V3().copy(muz), b = end.clone();
    // muzzle and impact flares
    emit(muz, null, .06, R * 4, R * 6, [pt.col[0] * 2, pt.col[1] * 2, pt.col[2] * 2], 1);
    // damage: fighters caught in the beam
    for (const s of SHIPS_LIVE) {
      if (s.team === c.team || s.team === 2 || !s.alive) continue;
      if (segDist(s.pos, a, b) < R * 2 + s.r) damageShip(s, (s.player ? (pt.big ? 130 : 45 * DIFF().dmg) : (pt.big ? 450 : pt.stn ? 420 : 70)) * dt, null, s.pos);
    }
    // capital hulls the beam is cutting into
    for (const o of CAPS) {
      if (o === c || !o.alive || o.dying > 0 || o.team === c.team) continue;
      if (segDist(o.pos, a, b) > o.L * .6) continue;
      let hit = null, hd = 1e9;
      for (const sp of o.spheres) { capWorld(o, sp.off, _v3); const t = segSphere(a, dir, len, _v3, sp.r * .8); if (t >= 0 && t < hd) { hd = t; hit = 1 } }
      if (hit) {
        const hp = V3().copy(a).addScaledVector(dir, hd);
        if (M.random() < dt * 14) { sparks(hp, [1, .7, .3], 14); puff(hp, [1, .5, .15], R * 4, .7, 10) }
        if (M.random() < dt * 4) boom(hp, pt.big ? 1.6 : .7, M.random() < .4);
        emit(hp, null, .06, R * 5, R * 8, [2, 1.6, 1.2], 1);
        if (pt.big) { hullHit(o, (c.team === 1 ? 0 : 220) * dt, null, hp); for (const p of o.parts) if (partOpen(o, p) && p.kind !== 'reactor') { capWorld(o, p.off, p.wpos); if (p.wpos.distanceTo(hp) < 60) hitPart(p, 300 * dt, null, p.wpos) } }
        o.scorch = M.min(1, o.scorch + dt * .2);
      }
    }
    const IL = BLIGHTS[bli = (bli + 1) % BLIGHTS.length]; IL.l.position.copy(muz).addScaledVector(dir, M.min(len, 300)); IL.l.color.setRGB(...pt.col); IL.l.intensity = pt.big ? 9000 : 2500; IL.l.distance = pt.big ? 900 : 400; IL.t = .1;
    if (pt.st <= 0) { pt.state = 'idle'; pt.cd = (pt.big ? rnd(8, 13) : rnd(3.5, 6.5) / (c.team === 1 ? DIFF().acc : 1)) * (c.rOpen ? .7 : 1); fx.busy = false; fx.g.visible = false; pt.fx = null }
  }
}
function updFlakPart(c, pt, dt) {
  pt.cd -= dt; if (pt.cd > 0) return;
  const f = beamFoeFighter(c, pt, 1100); if (!f) { pt.cd = .8; return }
  const sup = pt.sup > 0; pt.cd = rnd(.7, 1.1) / DIFF().acc * (sup ? 2.2 : 1) * (c.rOpen ? .65 : 1);
  const d = f.pos.distanceTo(pt.wpos), tof = d / 900;
  const p = f.pos.clone().addScaledVector(f.vel, tof).add(_bB.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar((f.player ? 60 : 35) * (sup ? 2.2 : 1)));
  FLAK.push({ p, t: tof, team: c.team }); fireBolt(_bA.copy(pt.wpos), _bD.copy(p).sub(pt.wpos).normalize(), 900, c.team, 0, null, [1, .7, .35], 1.2); { const tb = BOLTS[BOLTS.length - 1]; tb.life = tof; tb.ghost = 1 } // a visible tracer shell; the burst does the damage
  if (M.random() < .3) { emit(pt.wpos, null, .05, 4, 7, [2, 1.4, .8], 1); sfx('cannon', .18, 1.6, pt.wpos, .1) }
}
function updFS(dt) {
  aimN = 0;
  for (let i = FLAK.length - 1; i >= 0; i--) { const f = FLAK[i]; f.t -= dt; if (f.t <= 0) { flakBurst(f.p, f.team); FLAK.splice(i, 1) } }
  for (const c of CAPS) {
    if (!c.alive || c.dying > 0) continue;
    for (const pt of c.parts) {
      if (!pt.alive) { if (pt.fx) { pt.fx.busy = false; pt.fx.g.visible = false; pt.fx = null } if (pt.spr) scene.remove(pt.spr); continue }
      capWorld(c, pt.off, pt.wpos); if (pt.sup > 0 && pt.kind === 'flak') pt.sup -= dt;
      if (pt.kind === 'beam') updBeamPart(c, pt, dt); else if (pt.kind === 'flak') updFlakPart(c, pt, dt);
    }
    // hull fires: flames and smoke pouring out of damage
    for (let i = c.fires.length - 1; i >= 0; i--) { const f = c.fires[i]; f.t -= dt; if (f.t <= 0) { c.fires.splice(i, 1); continue } if (M.random() < dt * 14) { capWorld(c, f.off, _v1); emit(_v1, _pv.set(rnd(-4, 4), rnd(2, 8), rnd(-4, 4)), rnd(.4, .8), 4, 12, [1.4, .55, .15], .9, .6); if (M.random() < .4) emit(_v1, _pv.set(rnd(-3, 3), rnd(4, 10), rnd(-3, 3)), rnd(1.5, 3), 6, 20, [.12, .1, .1], .5, .4) } }
    if (c.fires.length > 14) c.fires.splice(0, c.fires.length - 14);
  }
  aimLines.geometry.setDrawRange(0, aimN * 2); aimLines.geometry.attributes.position.needsUpdate = true; aimLines.material.opacity = .5 + .4 * M.sin(performance.now() / 40);
  const blink = (performance.now() / 1000) % 2 < .25; for (const c of CAPS) if (c.beacons) for (const b of c.beacons) b.visible = blink && c.alive && !(c.dying > 0);
  updWrecks(dt);
}
function clearFS() { FLAK.length = 0; for (const b of BEAMFX) { b.busy = false; b.g.visible = false } for (const w of WRECKS) { for (const h of w.halves) scene.remove(h.g); if (w.shell) scene.remove(w.shell) } WRECKS.length = 0; for (const m of DEBK) m.count = 0; DEBS.length = 0 }

// ----- the death of a capital ship -----
// 7 seconds of chain explosions and fires, then a blinding flash, a shockwave, the hull breaking in two and a debris field
const WRECKS = [];
const fsShellMat = new THREE.ShaderMaterial({
  uniforms: { uA: { value: 1 }, uC: { value: new THREE.Color(1, .7, .4) } }, vertexShader: BEAM_VS,
  fragmentShader: `uniform float uA; uniform vec3 uC; varying vec3 vN, vV; varying vec2 vUv; void main(){ float f = max(1. - abs(dot(normalize(vN), normalize(vV))), 0.); float a = pow(f, 3.) * uA; gl_FragColor = vec4(uC * 2. * a, a); }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
});
// the warship blast's flat ring: one shader, compiled when a warship is built (each break-up uses a copy, which shares it)
const CAP_RING_GEO = new THREE.CircleGeometry(1, 128), CAP_RING_MAT = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform float uA; varying vec2 vU; void main(){ float r = length(vU - .5) * 2.; float edge = smoothstep(.8, .985, r) * (1. - smoothstep(.985, 1., r)); float inner = .12 * r * r * r; vec3 c = mix(vec3(1.4, .8, .45), vec3(1.6, 1.7, 2.2), edge); gl_FragColor = vec4(c * (edge * 1.6 + inner) * uA, 1.); }' });
const DEB_N = 140, DEBS = [];
/* (Jacob, Dec 13: "I noticed rocks coming off the damaged ship, can we make that ship debris instead") the chunks were squashed
   12-sided stones. Now they're wreckage in three shapes: a torn, bent hull plate, an I-beam girder and a wedge of armour, in hull
   red, gunmetal and scorched black. Three instanced meshes, so still three draws for the whole debris field. */
function debMerge(list) { // join non-indexed geometries into one
  const gs = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of gs) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
  for (const g of gs) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return out;
}
const DEB_GEO = (() => {
  // a hull plate, bent along its middle, with a torn, ragged edge
  const plate = new THREE.BoxGeometry(2.4, .1, 1.6, 6, 1, 4), pp = plate.attributes.position;
  for (let i = 0; i < pp.count; i++) { let x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); if (x > 0) { const a = .55; const nx = x * M.cos(a) - y * M.sin(a), ny = x * M.sin(a) + y * M.cos(a); x = nx; y = ny }
    if (M.abs(z) > .7 || x > 1) { x += (M.random() - .5) * .35; z *= .75 + M.random() * .35 } pp.setXYZ(i, x, y, z) }
  plate.computeVertexNormals();
  // an I-beam girder: web and two flanges, its end sheared off at an angle
  const web = new THREE.BoxGeometry(.07, .5, 3.2), f1 = new THREE.BoxGeometry(.42, .07, 3.2), f2 = f1.clone(); f1.translate(0, .25, 0); f2.translate(0, -.25, 0);
  const girder = debMerge([web, f1, f2]), gp = girder.attributes.position; for (let i = 0; i < gp.count; i++) if (gp.getZ(i) > 0) gp.setZ(i, gp.getZ(i) - gp.getY(i) * .9);
  // a wedge of armour: a thick triangular slab with a bevelled face
  const wedge = new THREE.CylinderGeometry(1, 1.1, .45, 3, 1); wedge.rotateZ(.12); wedge.scale(1.3, 1, .9);
  return [plate, girder, wedge.toNonIndexed()];
})();
const DEB_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .5, roughness: .68, envMapIntensity: .55 });
const DEB_TINT = [[.42, .1, .08], [.3, .31, .33], [.07, .065, .06], [.5, .14, .1]]; // hull red, gunmetal, scorched black, bright red plating
const DEBK = DEB_GEO.map(g => { const m = new THREE.InstancedMesh(g, DEB_MAT, DEB_N); m.count = 0; m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DEB_N * 3), 3); scene.add(m); return m });
const DEBF = DEBK[0]; // (older code clears this one)
// (Dec 15, Jacob: "hard freezes and stutters during capital ship fight") the two halves need cut-away (clipped, two-sided) copies of the
// hull's materials. Made at the moment of the break, every one was a brand-new shader for the GPU to compile in the middle of the biggest
// explosion in the game. Now they are made when the warship is built and drawn once, unseen, so the break-up only swaps materials.
const brkMat = (bk, m) => { let x = bk.map.get(m); if (!x) { x = m.clone(); x.clippingPlanes = [bk.plane]; x.side = THREE.DoubleSide; bk.map.set(m, x) } return x };
function brkWarmShow(c) { // drawn (as nothing) until every shader has been built at least twice, so they exist before they are needed
  const warm = c.brkWarm; if (!warm || warm.parent) return; let drawn = 0; for (const w of warm.children) w.onAfterRender = () => { drawn++ };
  scene.add(warm); const tick = () => { if (drawn >= warm.children.length * 2 || !c.alive) scene.remove(warm); else requestAnimationFrame(tick) }; requestAnimationFrame(tick);
}
function capBreakPrep(c) {
  if (c.brk) return c.brk;
  c.brk = [{ plane: new THREE.Plane(), map: new Map() }, { plane: new THREE.Plane(), map: new Map() }];
  const src = []; if (c.hullBake) { src.push(c.hullBake); if (c.far) src.push(...c.far.children) } else c.g.traverse(o => { if (o.isMesh && !o.userData.capFx) src.push(o) });
  const warm = new THREE.Group(), seen = new Set();
  for (const o of src) { const key = o.material.uuid + '|' + Object.keys(o.geometry.attributes).sort().join(); if (seen.has(key)) continue; seen.add(key)
    const g = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]); if (o.geometry.index) g.setIndex(o.geometry.index); g.setDrawRange(0, 0); // the real mesh's data, drawing nothing
    for (const bk of c.brk) { const w = new THREE.Mesh(g, brkMat(bk, o.material)); w.frustumCulled = false; warm.add(w) } }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', CAP_RING_GEO.attributes.position); g.setAttribute('normal', CAP_RING_GEO.attributes.normal); g.setAttribute('uv', CAP_RING_GEO.attributes.uv); g.setIndex(CAP_RING_GEO.index); g.setDrawRange(0, 0); const w = new THREE.Mesh(g, CAP_RING_MAT); w.frustumCulled = false; warm.add(w) }
  c.brkWarm = warm; brkWarmShow(c);
  return c.brk;
}
function capBreak(c) {
  if (c.team === 1) GAME.slowT = 1.4; // a moment of slow motion as the warship goes
  const p = c.pos.clone(), fw = V3(0, 0, 1).applyQuaternion(c.q), up = V3(0, 1, 0).applyQuaternion(c.q), cut = rnd(-.15, .2) * c.L;
  // flash, shockwave shell, sound
  boom(p, 14, false); emit(p, null, .7, c.L * .7, c.L * 2.4, [3, 2.6, 2.2], 1); emit(p, null, 1.6, c.L * .4, c.L * 1.4, [2.4, 1.1, .4], 1);
  sfx('capboom', 1, 1); HUDS.white = M.max(HUDS.white || 0, clamp(.75 - p.distanceTo(cam.position) / 9000, .12, .5)); /* (Dec 20) was up to a full white-out for half a second, hiding the blast itself */
  addTrauma(clamp(1.2 - p.distanceTo(cam.position) / 6000, .3, 1));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), fsShellMat.clone()); shell.position.copy(p); shell.visible = false; scene.add(shell); // (Jacob, Dec 13: "I thought I saw the shield over the broken pieces") the sphere still sizes the shockwave's reach; the flat ring is what you see
  // two burning halves, cut where the hull gave way, drifting apart and tumbling
  const halves = [];
  for (const s of [1, -1]) {
    // pre-broken swap: each half is the baked hull plus the baked fittings (a few draws), not a copy of every part
    let g; if (c.hullBake) { g = new THREE.Group(); g.add(new THREE.Mesh(c.hullBake.geometry, c.hullBake.material)); if (c.far) for (const m of c.far.children) g.add(new THREE.Mesh(m.geometry, m.material)) } else g = c.g.clone(true);
    g.position.copy(p); g.quaternion.copy(c.q); scene.add(g);
    const bk = capBreakPrep(c)[s > 0 ? 0 : 1], plane = bk.plane;
    g.traverse(o => { if (o.userData.capFx) { o.visible = false; return } if (o.isMesh) o.material = brkMat(bk, o.material); if (o.isSprite) o.visible = false });
    halves.push({ g, s, plane, v: fw.clone().multiplyScalar(s * rnd(14, 24)).addScaledVector(up, rnd(-6, 6)), w: V3(rnd(-.08, .08), rnd(-.05, .05), rnd(-.12, .12)), cut });
  }
  // debris: hundreds of tonnes of hull plating thrown out in every direction
  for (let i = 0; i < 90; i++) {
    capWorld(c, _v2.set(rnd(-.45, .45) * c.w, rnd(-.4, .4) * c.h, rnd(-.5, .5) * c.L), _v1);
    const v = _v1.clone().sub(p).normalize().multiplyScalar(rnd(25, 140)).add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(30));
    if (DEBS.length >= DEB_N) DEBS.shift();
    DEBS.push({ p: _v1.clone(), v, q: new THREE.Quaternion().random(), w: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(rnd(.3, 2)), s: rnd(2.5, 16), burn: M.random() < .35 ? rnd(4, 12) : 0, t: 0 });
  }
  // salvage in the wreckage
  if (c.team === 1 && GAME.mode !== 'title') for (let i = 0; i < 5; i++) { const o = dropPod(_v1.copy(p).add(V3(rnd(-1, 1) * c.w, rnd(-1, 1) * c.h, rnd(-1, 1) * c.L * .4)), 'box', { name: 'Warship Salvage', items: rollBox('cap', 6 + M.floor(M.random() * 5)) }); o.life = 240; o.v.multiplyScalar(.3) }
  WRECKS.push({ halves, shell, p, t: 0, hitSet: new Set(), L: c.L, team: c.team, fw, R: capBlastR(c), pops: [.5, .9, 1.4, 1.8, 2.4, 2.9, 3.6, 4.4].map(t => [t, M.random() < .5 ? 0 : 1, V3(rnd(-.3, .3) * c.w, rnd(-.3, .3) * c.h, rnd(-.25, .25) * c.L)]) }); /* (Dec 20) aftershocks on the halves */
  // the reactor blast: every fighter inside it is destroyed outright (either side); you take a beating scaled by how close you were
  for (const s of [...SHIPS_LIVE]) { if (!s.alive || s.vcap) continue; const d = s.pos.distanceTo(p); if (d > capBlastR(c)) continue; if (s.player) { damageShip(s, (s.shMax + s.hpMax) * (1.15 - .75 * d / capBlastR(c)), null, s.pos); addTrauma(1) } else killShip(s, null) }
  // the epic part: one huge rolling fireball from a handful of giant puffs (not hundreds of little ones), a white-hot core, and a flat ring
  const BR = capBlastR(c);
  /* (Dec 20) it used to be one even orange cloud. Now: a white-hot core, fire in mixed colours that cools as it rolls, dark soot rolling out
     behind, spark streaks, dozens of burning streamers, the shock shell, then the two halves keep blowing apart for a few seconds */
  for (let i = 0; i < 14; i++) { _ws.set(rnd(-1, 1), rnd(-.6, .6), rnd(-1, 1)).normalize(); _v1.copy(p).addScaledVector(_ws, BR * rnd(.05, .25)); const h = M.random(); emit(_v1, _ws.multiplyScalar(BR * rnd(.06, .16)), rnd(2.6, 4), BR * rnd(.45, .7), BR * rnd(1.3, 1.8), h < .25 ? [1.3, .8, .38] : h < .65 ? [1.1, .46, .16] : [.78, .2, .07], 1, .45, FIRE()) }
  for (let i = 0; i < 12; i++) { _ws.set(rnd(-1, 1), rnd(-.6, .6), rnd(-1, 1)).normalize(); _v1.copy(p).addScaledVector(_ws, BR * rnd(.3, .6)); emit(_v1, _ws.multiplyScalar(BR * rnd(.08, .2)), rnd(5, 8), BR * rnd(.4, .6), BR * rnd(1.6, 2.4), [.055, .048, .045], .75, .3, SMOKE()) }
  for (let i = 0; i < 2; i++) emit(p, null, .7 + i * .5, BR * (.45 + i * .25), BR * (1.1 + i * .4), [2.4, 1.9, 1.4], .75 - i * .25);
  bigBlast(p, BR * .35, { n: 2, ej: 36, shock: 3.6 });
  { const rg = new THREE.Mesh(CAP_RING_GEO, CAP_RING_MAT.clone()); // a copy shares the compiled shader
    rg.position.copy(p); rg.quaternion.setFromUnitVectors(V3(0, 0, 1), up.clone().applyAxisAngle(fw, rnd(-.25, .25))); rg.frustumCulled = false; scene.add(rg); WRECKS[WRECKS.length - 1].ring = rg }
  setTimeout(() => sfx('breakup', .8, .8, p), 900);
}
const _wq = new THREE.Quaternion(), _wm = new THREE.Matrix4(), _ws = V3();
function updWrecks(dt) {
  for (let i = WRECKS.length - 1; i >= 0; i--) {
    const W = WRECKS[i]; W.t += dt;
    while (W.pops && W.pops.length && W.t >= W.pops[0][0]) { const [, hi, o] = W.pops.shift(), h = W.halves[hi]; if (h) { const at = h.g.position.clone().add(o); bigBlast(at, W.L * rnd(.06, .1), { ej: 3, vel: h.v, shock: 1.3 }); sfx('bigboom', .55, rnd(.75, .95), at, .1) } }
    // shockwave: a glowing shell racing outward; ships it passes are battered and thrown
    if (W.shell) {
      const R = (W.R || W.L * 1.9) * 1.25 * (1 - M.exp(-W.t * 1.1)); W.shell.scale.setScalar(R); W.shell.material.uniforms.uA.value = M.max(0, 1 - W.t / 3.2);
      for (const s of SHIPS_LIVE) { if (!s.alive || W.hitSet.has(s)) continue; const d = s.pos.distanceTo(W.p); if (d < R) { W.hitSet.add(s); const f = clamp(1 - d / (W.L * 1.9), 0, 1); damageShip(s, (s.player ? 140 : 260) * f, null, s.pos); s.vel.addScaledVector(_v1.copy(s.pos).sub(W.p).normalize(), 160 * f); if (s.player) addTrauma(.6 * f + .2) } }
      if (W.t > 3.4) { scene.remove(W.shell); W.shell = null }
    }
    // the reactor fireball (big warships only): a white-hot core that swells for about 2.5 s, rolling fire around it, then a towering smoke cloud
    // the shockwave ring racing out flat in the ship's plane
    if (W.ring) { const t = W.t; W.ring.scale.setScalar(W.R * 3.4 * (1 - M.exp(-t * .8)) + 1); W.ring.material.uniforms.uA.value = M.max(0, 1 - t / 4.5) * M.min(1, t * 6); if (t > 4.5) { scene.remove(W.ring); W.ring.material.dispose(); W.ring = null } }
    // a few extra giant fire puffs in the first second keep the fireball rolling
    if (W.R && W.t < 1 && M.random() < .35) { _ws.set(rnd(-1, 1), rnd(-.6, .6), rnd(-1, 1)).normalize(); _v1.copy(W.p).addScaledVector(_ws, W.R * rnd(.1, .3)); emit(_v1, _ws.multiplyScalar(W.R * .08), rnd(2.4, 3.2), W.R * .7, W.R * 1.6, [1.3, .75, .35], 1, .5, FIRE()) }
    for (const h of W.halves) {
      h.g.position.addScaledVector(h.v, dt); h.v.multiplyScalar(M.exp(-dt * .05));
      _wq.setFromEuler(_e1.set(h.w.x * dt, h.w.y * dt, h.w.z * dt)); h.g.quaternion.multiply(_wq);
      // keep the cut on each half: the plane moves and turns with it
      const n = _v1.set(0, 0, h.s).applyQuaternion(h.g.quaternion), at = _v2.set(0, 0, h.cut).applyQuaternion(h.g.quaternion).add(h.g.position);
      h.plane.setFromNormalAndCoplanarPoint(n, at);
      // the cut burns and vents
      if (W.t < 50 && M.random() < dt * 20) { _v3.copy(at).add(_v4.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(W.L * .08)); emit(_v3, _pv.copy(n).multiplyScalar(-rnd(5, 20)), rnd(.6, 1.2), 8, 26, W.t < 12 ? [1.5, .6, .15] : [.15, .12, .12], .8, .5) }
      if (W.t < 12 && M.random() < dt * 1.5) boom(_v3.copy(at).add(_v4.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(W.L * .1)), rnd(1, 2.4), M.random() < .3);
    }
    if (W.t > 150) { for (const h of W.halves) scene.remove(h.g); WRECKS.splice(i, 1) }
  }
  // debris field
  let n = 0; const nk = [0, 0, 0];
  for (let i = DEBS.length - 1; i >= 0; i--) {
    const d = DEBS[i]; d.t += dt; d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(M.exp(-dt * .12));
    _wq.setFromEuler(_e1.set(d.w.x * dt, d.w.y * dt, d.w.z * dt)); d.q.multiply(_wq);
    if (d.burn > d.t && M.random() < dt * 10) emit(d.p, null, rnd(.4, .9), d.s * .5, d.s * 1.4, d.t < 4 ? [1.4, .6, .2] : [.14, .12, .11], .7, .5);
    if (d.t > 160) { DEBS.splice(i, 1); continue }
    if (d.k === undefined) { d.k = M.random() < .55 ? 0 : M.random() < .5 ? 1 : 2; d.col = DEB_TINT[M.floor(M.random() * DEB_TINT.length)] }
    const im = DEBK[d.k], j = nk[d.k]++; _wm.compose(d.p, d.q, _ws.setScalar(d.s * (d.k === 1 ? .8 : 1))); im.setMatrixAt(j, _wm);
    const ch = d.burn > d.t ? 1 - .7 * (1 - (d.t / d.burn)) : 1; im.instanceColor.setXYZ(j, d.col[0] * ch + (1 - ch) * .9, d.col[1] * ch + (1 - ch) * .35, d.col[2] * ch + (1 - ch) * .1); // glowing hot while it burns
    n++;
  }
  for (let k = 0; k < 3; k++) { DEBK[k].count = nk[k]; DEBK[k].instanceMatrix.needsUpdate = true; DEBK[k].instanceColor.needsUpdate = true }
  // fighters bounce off the big chunks of debris
  if (PLAYER && PLAYER.alive) for (const d of DEBS) { if (d.s < 7) continue; const dd = d.p.distanceTo(PLAYER.pos); if (dd < d.s + PLAYER.r) { _v1.copy(PLAYER.pos).sub(d.p).normalize(); PLAYER.pos.copy(d.p).addScaledVector(_v1, d.s + PLAYER.r); const vn = PLAYER.vel.dot(_v1); if (vn < 0) { PLAYER.vel.addScaledVector(_v1, -vn * 1.5); if (-vn > 30) { damageShip(PLAYER, M.min(40, -vn * .3), null, PLAYER.pos); sfx('crash', .5) } } } }
}
