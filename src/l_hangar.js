
// ================= hangar: the animated dock screen =================
// A real 3D bay inside the station: your ship hovers on a turntable pad, drones weld and fuss around it,
// a gantry crane drifts overhead, and space shows through the force field at the bay mouth.
// Docking flies you in through that mouth; launching flies you back out of it.
let HG = null, HG_ENV = null, HG_BD = null; // HG_BD: the pre-rendered Blender backdrop (2D/3D hybrid)
const HG_FIXP = V3(0, 10, -44), HG_FIXL = V3(0, 4, 12), HG_BDA = 2100 / 900;
function hgTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } return t }
function buildHangar() {
  if (HG) return HG;
  // Built from the Quaternius Modular Sci-Fi MegaKit (CC0): real PBR trim-sheet walls, columns, floor plates and props,
  // scaled x3 into a fighter bay, lit by a real warehouse HDRI plus a few practical lights.
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(46, W / H, .3, 2000);
  S.fog = new THREE.Fog(0x04060b, 45, 170);
  const K = 3, CELL = 4 * K, NX = 6, NZ = 8, HX = NX * CELL / 2, HZ = NZ * CELL / 2, HT = 5 * K, fz = HZ, OPEN = 3 * CELL, OPH = HT;
  const kit = MODELS.hangar_kit;
  const piece = (name, x, y, z, ry = 0, sc = K) => { const src = kit.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(sc); S.add(o); return o };
  // floor: dark plates, metal plates around the pad, decal lines out to the bay door
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = -HX + CELL * (i + .5), z = -HZ + CELL * (j + .5); piece(M.abs(x) < CELL && M.abs(z) < CELL ? 'Platform_Metal' : (i + j) % 3 ? 'Platform_DarkPlates' : 'Platform_Squares', x, 0, z) }
  const pad = piece('Platform_Round1', 0, .08, 0, 0, K * 1.35);
  for (let z = 14; z < HZ; z += CELL) { piece('Decal_Dashes', -7, .12, z, M.PI / 2); piece('Decal_Dashes', 7, .12, z, M.PI / 2) }
  piece('Decal_XSign', 22, .12, 30); piece('Decal_XSign', -22, .12, 30);
  // walls: side and back walls with windowed top bands; the front has the open bay mouth
  const wallRow = (along, fixed, ry, top) => { for (let k = 0; k < along.n; k++) { const v = -along.h + CELL * (k + .5); const [x, z] = along.axis === 'z' ? [fixed, v] : [v, fixed]; if (along.skip && along.skip(v)) continue; piece(k % 3 === 1 ? 'WallAstra_Straight_Window' : 'WallAstra_Straight', x, 0, z, ry); piece(top, x, 0, z, ry); piece('BottomMetal_Straight', x, 0, z, ry) } };
  wallRow({ axis: 'z', n: NZ, h: HZ }, -HX + 2 * K, 0, 'TopWindow_Straight');
  wallRow({ axis: 'z', n: NZ, h: HZ }, HX - 2 * K, M.PI, 'TopWindow_Straight');
  wallRow({ axis: 'x', n: NX, h: HX }, -HZ + 2 * K, -M.PI / 2, 'TopCables_Straight');
  wallRow({ axis: 'x', n: NX, h: HX, skip: v => M.abs(v) < OPEN / 2 }, HZ - 2 * K, M.PI / 2, 'TopCables_Straight');
  // columns at the wall seams and either side of the bay mouth
  for (let j = 0; j <= NZ; j += 2) { const z = -HZ + CELL * j; piece('Column_Pipes', -HX + 1.2, 0, z, 0, K); piece('Column_Pipes', HX - 1.2, 0, z, M.PI, K) }
  for (const x of [-OPEN / 2, OPEN / 2]) { const c = piece('Column_Large_Straight', x, 0, HZ - 1, 0, K * .5); if (c) c.scale.y = K * .5 * (HT / (10 * K * .5)) }
  // header over the mouth and overhead support beams with hanging lights
  for (let i = -1; i <= 1; i++) piece('TopSimple_Straight', i * CELL, 0, HZ - 2 * K, M.PI / 2);
  for (let j = 1; j < NZ; j += 2) { const z = -HZ + CELL * j; for (let i = 0; i < NX; i++) { const b = piece('Column_MetalSupport', -HX + CELL * (i + .5), HT - .2, z, M.PI / 2, K); if (b) b.rotation.z = M.PI } piece('Prop_Light_Wide', -10, HT - 1, z, 0, K); piece('Prop_Light_Wide', 14, HT - 1, z, 0, K) }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(NX * CELL, NZ * CELL), new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: .9, metalness: .3 })); ceil.rotation.x = M.PI / 2; ceil.position.y = HT; S.add(ceil);
  // floor lights around the pad, vents and cable runs on the walls
  for (let j = 0; j < NZ; j += 3) { piece('Prop_Vent_Big', -HX + 1.6, 3.5, -HZ + CELL * (j + .5), M.PI / 2, K * .8); piece('Prop_Vent_Big', HX - 1.6, 3.5, -HZ + CELL * (j + .5), -M.PI / 2, K * .8) }
  // force field across the bay mouth
  const field = new THREE.Mesh(new THREE.PlaneGeometry(OPEN, OPH), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vU;uniform float t;void main(){float e=min(min(vU.x,1.-vU.x)*8.,min(vU.y,1.-vU.y)*5.);float w=.5+.5*sin(vU.y*50.+t*2.5)*sin(vU.x*20.-t*1.5);float a=.025+.025*w+.22*(1.-clamp(e,0.,1.));gl_FragColor=vec4(vec3(.3,.75,1.)*a,a);}' }));
  field.position.set(0, OPH / 2, HZ - 1); S.add(field);
  // ---- the bay's stations, TIE Fighter concourse style ----
  const HOT = {};
  // set dressing (Quaternius Sci-Fi Essentials + KayKit Space Base, CC0): every station reads at a glance from the concourse
  const PR = MODELS.hangar_props;
  const prop = (g, name, x, y, z, ry = 0, sc = K) => { const src = PR && PR.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(sc); g.add(o); return o };
  { // briefing room: a ring of desks and chairs around the hologram table, consoles behind
    const g = new THREE.Group(); g.position.set(-22, 0, -3); S.add(g);
    for (let i = 0; i < 4; i++) { const a = -1.2 + i * .8; prop(g, 'Prop_Desk_Medium', M.sin(a) * 8.5, 0, M.cos(a) * 8.5, a); prop(g, 'Prop_Chair', M.sin(a) * 11, 0, M.cos(a) * 11, a + M.PI) }
    for (let i = 0; i < 3; i++) { const c = kit.getObjectByName('Prop_Computer').clone(true); c.position.set(-9, 0, -4 + i * 5); c.rotation.y = M.PI / 2; c.scale.setScalar(K); g.add(c) }
    const base = kit.getObjectByName('Platform_Round1').clone(true); base.scale.setScalar(K * .45); base.position.y = .1; g.add(base);
    const holoW = new THREE.MeshBasicMaterial({ color: 0x5fd8ff, wireframe: true, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const planet = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 2), holoW); planet.position.y = 5.5; g.add(planet);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.6, .04, 4, 64), holoW); orbit.position.y = 5.5; orbit.rotation.x = 1.2; g.add(orbit);
    HOT.mis = { g, spin: [planet, orbit], at: V3(-22, 10, -3), cam: [V3(-6, 7, -22), V3(-22, 4, -1)] };
  }
  { // workshop: a second ship up on stands under repair, tool shelves, a workbench, parts crates, the welding arm
    const g = new THREE.Group(); g.position.set(22, 0, -3); S.add(g);
    const d = SHIPS.omen, sm = shipMesh(d, d.tex); { const mt = sm.m.getObjectByProperty('isMesh', true).material.clone(); mt.envMapIntensity = .45; mt.clearcoat = .12; sm.m.traverse(o => { if (o.isMesh) o.material = mt }) } sm.m.position.set(0, 2.55, 0); sm.m.rotation.set(0, -2.6, 0); g.add(sm.m); // a bomber in for repairs
    // two low cradles under the hull (crosswise to the ship), so it reads as up on stands rather than parked
    for (const k of [-.3, .32]) { const ax = -2.6; prop(g, 'Prop_Crate_Large', M.sin(ax) * sm.l * k, 0, M.cos(ax) * sm.l * k, ax + M.PI / 2, K * .5) }
    prop(g, 'Prop_Shelves_WideTall', 10, 0, -6, -M.PI / 2); prop(g, 'Prop_Shelves_WideTall', 10, 0, 0, -M.PI / 2); prop(g, 'Prop_Shelves_ThinTall', 10, 0, 6, -M.PI / 2);
    prop(g, 'Prop_Desk_L', 6, 0, -9.5, M.PI); prop(g, 'Prop_Crate_Tarp_Large', 7, 0, 9, -1.4);
    prop(g, 'Prop_Ammo', 5.6, 2.85, -9.9, .2); prop(g, 'Prop_Ammo', 7, 2.85, -9.1, -.3);
    for (const [x, z] of [[-7, -6], [-8.2, -4.8]]) prop(g, 'Prop_Barrel1', x, 0, z, 0, K * .8);
    // welding point on the hull: an invisible pivot that sweeps a short arc, so the sparks walk along a seam
    const arm2 = new THREE.Group(); arm2.position.set(-1.5, 3.6, 1.2); g.add(arm2);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .75, .35).multiplyScalar(3), toneMapped: false })); tip.position.x = 1.4; arm2.add(tip);
    const weld = new THREE.PointLight(0xffb060, 5, 10, 2); weld.position.x = 1.4; arm2.add(weld);
    HOT.load = HOT.upg = { g, arm: arm2, at: V3(22, 10, -3), cam: [V3(6, 7, -22), V3(22, 4, -1)] };
  }
  { // cargo hold: stacked freight containers and a cargo hauler
    const g = new THREE.Group(); g.position.set(24, 0, 26); S.add(g);
    for (const [n, x, y, z, r] of [['cargo_A_stacked', 8, 0, 0, 0], ['cargo_B_stacked', 8, 0, 5.2, 0], ['cargo_A_stacked', 8, 5, 2.6, .05], ['cargo_B_stacked', 3, 0, 9, .1], ['cargo_A_stacked', 8, 0, 10.4, 0]]) prop(g, n, x, y, z, r, 5);
    prop(g, 'spacetruck', 0, .55, 2, .4, 7);
    for (const [n, x, z] of [['containers_A', -3, 8], ['containers_C', -5, 10], ['containers_B', 2, -5]]) prop(g, n, x, 0, z, 0, 7);
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); const m = o.material, c = m.color, l = (c.r + c.g + c.b) / 3 * .5 + .12; c.setRGB(l * .93, l * .98, l * 1.06); m.metalness = .8; m.roughness = .42; m.envMapIntensity = 1.4; if (TEX.metal_n) { m.normalMap = TEX.metal_n; m.normalScale = new THREE.Vector2(.6, .6) } m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(.299, .587, .114)));') }; m.customProgramCacheKey = () => 'gunmetal' } }); // gunmetal freight: the painted colours greyed out of the texture
    HOT.trade = { g, at: V3(24, 10, 26), cam: [V3(6, 7, 8), V3(24, 3, 28)] };
  }
  { // supply locker: a bank of lockers, supply shelves, ammo and med kits
    const g = new THREE.Group(); g.position.set(-24, 0, 26); S.add(g);
    for (let i = 0; i < 6; i++) prop(g, 'Prop_Locker', -10, 0, -10 + i * 3.6, M.PI / 2, K * 1.25);
    prop(g, 'Prop_Shelves_WideTall', -10, 0, 11, M.PI / 2); prop(g, 'Prop_Shelves_WideTall', -4, 0, 14, M.PI);
    for (let i = 0; i < 3; i++) { prop(g, 'Prop_HealthPack', -9.8, 3.2 + (i % 2) * 2.3, 9 + i * 1.6, M.PI / 2); prop(g, 'Prop_Ammo', -5.5 + i * 1.8, 2.9, 13.6, 0) }
    for (const [x, z] of [[1, 6], [2.5, 7.5], [0, 9]]) prop(g, 'Prop_Barrel2_Closed', x, 0, z, 0, K * 1.2);
    prop(g, 'Prop_Crate_Large', 2, 0, -6, -.3); prop(g, 'Prop_Ammo', 2, 4.5, -6, .4);
    HOT.sup = { g, at: V3(-24, 10, 26), cam: [V3(-6, 7, 8), V3(-24, 3, 28)] };
  }
  HOT.yard = { at: V3(0, 11, 0) };
  // drones and their weld sparks
  const darkM = new THREE.MeshStandardMaterial({ color: 0x232a36, roughness: .5, metalness: .7 });
  const glow = (c, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const drones = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 8), new THREE.MeshStandardMaterial({ color: 0xc8d2e0, roughness: .3, metalness: .7 })));
    const r = new THREE.Mesh(new THREE.TorusGeometry(.85, .1, 6, 20), darkM); r.rotation.x = M.PI / 2; g.add(r);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), glow(i ? 0xff7a3a : 0x47d7ff, 2)); eye.position.z = .55; g.add(eye);
    S.add(g); drones.push({ g, a: i * 3, r: rnd(9, 11), y: rnd(5, 9), sp: rnd(.22, .32) * (i % 2 ? 1 : -1), weld: 0 });
  }
  const NS = 120, sparkG = new THREE.BufferGeometry(), sparkP = new Float32Array(NS * 3), sparkV = new Float32Array(NS * 3), sparkL = new Float32Array(NS);
  sparkG.setAttribute('position', new THREE.BufferAttribute(sparkP, 3));
  const sparks = new THREE.Points(sparkG, new THREE.PointsMaterial({ color: 0xffc070, size: .22, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sparks.frustumCulled = false; S.add(sparks);
  const ND = 220, dustG = new THREE.BufferGeometry(), dustP = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { dustP[i * 3] = rnd(-30, 30); dustP[i * 3 + 1] = rnd(1, HT - 1); dustP[i * 3 + 2] = rnd(-40, 40) }
  dustG.setAttribute('position', new THREE.BufferAttribute(dustP, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: 0x9fb8d0, size: .08, transparent: true, opacity: .35, depthWrite: false })); S.add(dust);
  const holoM = new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const holo = [new THREE.Mesh(new THREE.TorusGeometry(12.5, .05, 4, 96), holoM), new THREE.Mesh(new THREE.TorusGeometry(13.5, .04, 4, 96), holoM)];
  for (const h of holo) { h.position.y = 5; S.add(h) }
  const turn = new THREE.Group(); S.add(turn);
  const padGlow = new THREE.Mesh(new THREE.TorusGeometry(10.6, .12, 6, 64), glow(0x47d7ff, 1)); padGlow.rotation.x = M.PI / 2; padGlow.position.y = .35; S.add(padGlow);
  // lights: the HDRI does most of the work; a key light over the pad and a warm practical at the bay
  S.add(new THREE.HemisphereLight(0x8fb0d0, 0x14110e, .18));
  const key = new THREE.SpotLight(0xfff2e0, 140, 60, .55, .8, 1.5); key.position.set(-6, HT - 1, -8); key.target.position.set(0, 3, 0); S.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x7fd8ff, .1); rim.position.set(0, 8, 60); S.add(rim);
  const amber = new THREE.PointLight(0xffa040, 0, 40, 1.6); amber.position.set(0, HT - 2, HZ - 4); S.add(amber);
  const eng = new THREE.PointLight(0x5fc8ff, 0, 20, 1.8); S.add(eng);
  const engTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(120,210,255,.6)'); g.addColorStop(1, 'rgba(40,120,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
  const engMat = new THREE.SpriteMaterial({ map: engTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .8 });
  { const an = renderer.capabilities.getMaxAnisotropy(); S.traverse(o => { const m = o.material; if (!m) return; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]) { m[k].anisotropy = an; m[k].needsUpdate = true } }) }
  { // static set pieces: in backdrop mode they draw depth only, so live ships and drones still pass behind them
    const live = new Set(); const mark = o => o && o.traverse && o.traverse(c => live.add(c));
    [turn, sparks, dust, field, padGlow, ...holo, ...drones.map(d => d.g), ...(HOT.mis.spin || []), HOT.upg && HOT.upg.arm].forEach(mark);
    S.traverse(o => { if (o.isMesh && o.material && o.material.blending === THREE.AdditiveBlending) mark(o) });
    var stat = []; S.traverse(o => { if (o.isMesh && !live.has(o)) stat.push(o) });
  }
  // the backdrop: a full-screen layer over the live sky (the bay stays see-through), behind every live object.
  // Its shader undoes the game's ACES tone mapping so the Blender render shows exactly as rendered.
  const bdQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, uvT: { value: new THREE.Vector4(1, 1, 0, 0) }, ex: { value: .95 } }, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec4 uvT; uniform float ex; varying vec2 vU;
      const mat3 AI = mat3(vec3(0.59719,0.07600,0.02840), vec3(0.35458,0.90834,0.13383), vec3(0.04823,0.01566,0.83777));
      const mat3 AO = mat3(vec3(1.60475,-0.10208,-0.00327), vec3(-0.53108,1.10813,-0.07276), vec3(-0.07367,-0.00605,1.07602));
      vec3 unfit(vec3 y){ y = clamp(y, 0.0, 0.985); vec3 a = 1.0 - 0.983729 * y, b = 0.0245786 - 0.4329510 * y, c = -(0.000090537 + 0.238081 * y); return (-b + sqrt(b * b - 4.0 * a * c)) / (2.0 * a); }
      void main(){ vec4 t = texture2D(map, vU * uvT.xy + uvT.zw); vec3 v = inverse(AI) * unfit(inverse(AO) * t.rgb); gl_FragColor = vec4(max(v, 0.0) * 0.6 / ex, t.a); }`
  }));
  bdQ.frustumCulled = false; bdQ.renderOrder = -1000; bdQ.visible = false; S.add(bdQ);
  HG = { bdQ, stat, bdOn: false, S, C, LEN: NZ * CELL, HT, fz, turn, padGlow, holo, drones, field, sparks, sparkP, sparkV, sparkL, sparkG, dust, dustP, dustG, amber, eng, engMat, HOT, view: 'hub', hot: null, ship: null, shipK: null, flames: [], t: 0, mode: 'idle', mt: 0, off: 0, offT: 0, rotY: 0, drag: null, yaw: 0, PADY: 3.6 };
  return HG;
}

function hgSetShip(k) {
  const H0 = buildHangar(); if (H0.shipK === k && H0.ship) return;
  if (H0.ship) H0.turn.remove(H0.ship);
  const d = SHIPS[k], sm = shipMesh(d, d.tex), g = new THREE.Group(); fitKit(sm.m, d, SAVE.upg); g.add(sm.m);
  H0.flames = [];
  for (const sx of [-1, 1]) { const f = new THREE.Sprite(H0.engMat); f.position.set(sx * sm.w * .2, 0, -sm.l * .5); f.scale.setScalar(sm.w * .22); g.add(f); H0.flames.push(f) }
  if (SAVE.fin) applyFinish(g, SAVE.fin); g.position.y = 3.6; g.userData = sm; H0.turn.add(g); H0.ship = g; H0.shipK = k; H0.yaw = 0;
  if (TRIM && drawHg) texTrim(H0.S); // browsing the Shipyard: let go of the ship that was on the pad
}
function hgSpark(p, n) { const H0 = HG; for (let i = 0; i < n; i++) { let j = -1; for (let k = 0; k < H0.sparkL.length; k++) if (H0.sparkL[k] <= 0) { j = k; break } if (j < 0) return; H0.sparkP.set([p.x, p.y, p.z], j * 3); H0.sparkV.set([rnd(-8, 8), rnd(2, 12), rnd(-8, 8)], j * 3); H0.sparkL[j] = rnd(.3, .9) } }

// open the hangar. intro: fly in through the bay mouth first
function hangarOpen(intro) {
  const H0 = buildHangar(); hgSetShip(SAVE.ship);
  H0.S.background = scene.background; H0.S.backgroundIntensity = scene.backgroundIntensity; H0.S.environment = HG_ENV || scene.environment; H0.S.environmentIntensity = HG_ENV ? 2.6 : .3;
  H0.mode = intro ? 'in' : 'idle'; H0.view = 'hub'; H0.hot = null; H0.mt = 0; H0.off = 0; H0.offT = 0; H0.turn.rotation.y = intro ? M.PI : 0;
  if (intro) { H0.ship.position.set(0, 9, -(H0.fz + 40)); } else H0.ship.position.set(0, H0.PADY, 0);
  // note: during the fly-in the turntable faces backwards, so the ship's local -z is the hangar's +z mouth
  GAME.hangar = true; H0.C.aspect = W / H; H0.C.updateProjectionMatrix();
  if (intro) { cineBars(true); sfx('whoosh', .5, .7); setTimeout(() => sfx('hull', .6, .45), 1600) }
}
function hangarClose() { if (!HG) return; GAME.hangar = false; HG.C.clearViewOffset(); cineBars(false) }
function hangarLaunch(done) {
  const H0 = HG; if (!H0 || H0.mode === 'out') return; H0.mode = 'out'; H0.mt = 0; H0.offT = 0; cineBars(true); sfx('boost', .7, .7);
  setTimeout(() => sfx('whoosh', .6, .9), 500);
  setTimeout(() => { $('veil').classList.add('on'); setTimeout(() => { hangarClose(); done(); setTimeout(() => $('veil').classList.remove('on'), 120) }, 300) }, 1500);
}
function cineBars(on) { $('cine').classList.toggle('on', on) }

function hangarTick(dt) {
  const H0 = HG; if (!H0 || !GAME.hangar) return;
  const t = (H0.t += dt); H0.mt += dt;
  H0.field.material.uniforms.t.value = t;
  H0.padGlow.material.color.setRGB(.28, .84, 1).multiplyScalar(.8 + M.sin(t * 2) * .25);
  H0.holo[0].rotation.set(M.PI / 2 + M.sin(t * .4) * .15, 0, t * .3); H0.holo[1].rotation.set(M.PI / 2 + M.cos(t * .3) * .12, 0, -t * .22);
  for (const o of H0.HOT.mis.spin) o.rotation.y = t * .5; H0.HOT.upg.arm.rotation.z = M.sin(t * .8) * .35 - .2; H0.HOT.upg.arm.rotation.y = M.sin(t * .5) * .6;
  H0.amber.intensity = (M.sin(t * 2.4) > .7 ? 120 : 10);
  // dust drifts slowly upward and loops
  for (let i = 0; i < H0.dustP.length; i += 3) { H0.dustP[i + 1] += dt * .5; H0.dustP[i] += M.sin(t * .3 + i) * dt * .2; if (H0.dustP[i + 1] > H0.HT - 1) H0.dustP[i + 1] = 1 }
  H0.dustG.attributes.position.needsUpdate = true;
  const sh = H0.ship; if (!sh) return; const sm = sh.userData;
  // ship and turntable
  let flame = H0.mode === 'idle' ? .05 : .3, camP = null; let look = V3(0, 3.5, 0);
  if (H0.mode === 'in') {
    const k = M.min(1, H0.mt / 1.7), e = 1 - M.pow(1 - k, 3);
    sh.position.set(0, 9 - (9 - H0.PADY) * e, -(H0.fz + 40) * (1 - e)); flame = 1.6 - e; // the turntable is turned half round while landing, so local -z is the bay door: the ship comes in through it, nose first
    camP = V3(-22, 6, -20); look.set(0, 5, sh.position.z * -1 * .6);
    if (H0.mt > 1.7) { const r = M.min(1, (H0.mt - 1.7) / 1.1), er = r * r * (3 - 2 * r); H0.turn.rotation.y = M.PI * (1 - er); if (r >= 1) { H0.mode = 'idle'; H0.mt = 0; cineBars(false); hangarUI(true) } if (H0.mt - 1.7 < dt) sfx('zoom', .35, .5) }
  } else if (H0.mode === 'out') {
    // (Jacob, Dec 13: "the ship launched out of the dock sideways when it was turned") a ship you had turned on the pad swings back to face the bay door while it lifts, then flies out nose first
    if (H0.mt <= dt) H0.yaw = M.atan2(M.sin(H0.yaw), M.cos(H0.yaw)); H0.yaw *= M.exp(-dt * 9); if (M.abs(H0.yaw) < .002) H0.yaw = 0;
    const k = H0.mt; sh.position.y = H0.PADY + M.min(1, k / .4) * 2; const a = M.max(0, k - .4); sh.position.z = a * a * 70; flame = 1 + M.min(2, a * 2);
    look.set(0, 4, sh.position.z * .5);
  } else { sh.position.y = H0.PADY + M.sin(t * 1.1) * .25; sh.rotation.z = M.sin(t * .7) * .02; sh.rotation.x = M.sin(t * .5) * .015 }
  sh.rotation.y = H0.yaw;
  for (const f of H0.flames) { f.visible = flame > .05; f.scale.setScalar(sm.w * .22 * flame * (1 + M.random() * .08)) }
  const ep = sh.localToWorld(V3(0, 0, -sm.l * .55)); H0.eng.position.copy(ep); H0.eng.intensity = 25 * flame;
  // drones orbit the ship and weld now and then
  for (const d of H0.drones) {
    d.a += d.sp * dt; const p = V3(M.cos(d.a) * d.r, d.y + M.sin(t * 1.3 + d.a) * .8, M.sin(d.a) * d.r);
    if (H0.mode !== 'idle') p.y = H0.HT - 2;
    d.g.position.lerp(p, 1 - M.exp(-dt * 2)); d.g.lookAt(sh.position);
    d.weld -= dt; if (H0.mode === 'idle' && d.weld <= 0 && M.random() < dt * .6) d.weld = rnd(.6, 1.4);
    if (d.weld > 0) { const hit = d.g.position.clone().lerp(sh.position, .62); hgSpark(hit, 2) }
  }
  for (let j = 0; j < H0.sparkL.length; j++) { if (H0.sparkL[j] <= 0) { H0.sparkP[j * 3 + 1] = -99; continue } H0.sparkL[j] -= dt; H0.sparkV[j * 3 + 1] -= 30 * dt; for (let a = 0; a < 3; a++) H0.sparkP[j * 3 + a] += H0.sparkV[j * 3 + a] * dt; if (H0.sparkP[j * 3 + 1] < .2) { H0.sparkP[j * 3 + 1] = .2; H0.sparkV[j * 3 + 1] *= -.3 } }
  H0.sparkG.attributes.position.needsUpdate = true;
  // camera: a slow sweep around the ship; panels slide the ship to the left third
  const hs = H0.HOT[H0.view];
  if (!camP && H0.mode === 'idle' && hs && hs.cam) { camP = hs.cam[0].clone(); look.copy(hs.cam[1]) }
  else if (!camP && H0.mode === 'idle' && H0.view === 'hub') {
    // the concourse shot: the whole bay, ship on the pad, space beyond the bay door
    camP = V3(M.sin(t * .03) * 1.5, 10, -44); look.set(0, 4, 12);
    if (H0.hot && H0.HOT[H0.hot]) look.lerp(H0.HOT[H0.hot].at, .18); // glance toward what you're pointing at
  }
  if (!camP) {
    const a = -1.95 + .55 * M.sin(t * .06), R = 8 + sm.l * 1.05;
    camP = V3(M.sin(a) * R, 4.5 + sm.h * .6 + M.sin(t * .11) * .8, M.cos(a) * R);
    if (H0.mode === 'out') camP.set(-14 - sm.l * .4, 5, -6);
  }
  const useBd = !!HG_BD && (H0.view === 'hub' || H0.mode !== 'idle');
  if (useBd !== H0.bdOn) { if (H0.t > .5) hgFade(); H0.bdOn = useBd; for (const o of H0.stat) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) m.colorWrite = !useBd } H0.bdQ.visible = useBd; H0.bdQ.material.uniforms.map.value = HG_BD; if (H0.HOT.upg && H0.HOT.upg.arm) H0.HOT.upg.arm.visible = !useBd; H0.look = null; H0.camP = null }
  if (useBd) { camP = HG_FIXP.clone(); look = HG_FIXL.clone(); H0.offT = 0; H0.off = 0; const a = W / H, rx = M.min(1, a / HG_BDA), ry = M.min(1, HG_BDA / a); H0.bdQ.material.uniforms.uvT.value.set(rx, ry, (1 - rx) / 2, (1 - ry) / 2) }
  if (!H0.look) H0.look = look.clone(); H0.look.lerp(look, 1 - M.exp(-dt * 4)); look = H0.look;
  if (!H0.camP) H0.camP = camP.clone(); H0.camP.lerp(camP, 1 - M.exp(-dt * (H0.mode === 'in' ? 6 : 3.5)));
  if (useBd) { H0.camP.copy(camP); H0.look.copy(look) }
  H0.C.position.copy(H0.camP); H0.C.lookAt(look);
  H0.off += (H0.offT - H0.off) * (1 - M.exp(-dt * 4));
  if (M.abs(H0.off) > .002) H0.C.setViewOffset(W, H, W * H0.off, 0, W, H); else H0.C.clearViewOffset();
  H0.C.aspect = W / H; H0.C.updateProjectionMatrix();
  hgSigns();
}
// a quick dip to dark hides the switch between the rendered backdrop and the live 3D close-ups
function hgFade() { let f = $('hgFade'); if (!f) { f = document.createElement('div'); f.id = 'hgFade'; f.style.cssText = 'position:fixed;inset:0;background:#000;pointer-events:none;opacity:0;z-index:4'; document.body.appendChild(f) } f.style.transition = 'none'; f.style.opacity = '1'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity .35s ease-out'; f.style.opacity = '0' })) }
// signs over each station: positioned on screen every frame, hidden while a section is open
function hgSigns() {
  const H0 = HG, box = $('hgHot'); if (!H0 || !box) return;
  const show = GAME.hangar && H0.mode === 'idle' && H0.view === 'hub' && !$('hgUI').classList.contains('hide');
  box.classList.toggle('off', !show); if (!show) return;
  const placed = [];
  for (const b of box.children) {
    const hs = H0.HOT[b.dataset.t]; if (!hs) continue;
    const p = _v1.copy(hs.at).project(H0.C); const on = p.z < 1 && M.abs(p.x) < 1.1 && M.abs(p.y) < 1.1;
    b.style.visibility = on ? '' : 'hidden'; if (!on) continue;
    const bw = b.offsetWidth || 120, bh = b.offsetHeight || 44, hw = bw / 2 + 10;
    let sx = clamp((p.x + 1) / 2 * W, hw, W - hw), sy = clamp((1 - p.y) / 2 * H, 130, H - 90);
    // signs never overlap: nudge this one below any sign it would cover
    for (let k = 0; k < 4; k++) { const hit = placed.find(q => M.abs(q[0] - sx) < (q[2] + bw) / 2 + 6 && M.abs(q[1] - sy) < bh + 6); if (!hit) break; sy = hit[1] + bh + 8 }
    placed.push([sx, sy, bw]);
    b.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;
  }
}
function hangarDraw() {
  const H0 = HG;
  const ex = renderer.toneMappingExposure; renderer.toneMappingExposure = .95;
  if (viaBuffers()) { const bs = bloom.strength, bt = bloom.threshold; bloom.strength = .35; bloom.threshold = .95; bloom.enabled = glowOn(); rpass.scene = H0.S; rpass.camera = H0.C; composer.render(); rpass.scene = scene; rpass.camera = cam; bloom.strength = bs; bloom.threshold = bt } else renderer.render(H0.S, H0.C);
  renderer.toneMappingExposure = ex;
}
// drag on the hangar to turn the ship on the pad
{
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { if (GAME.hangar && HG && HG.mode === 'idle' && HG.view !== 'hub') HG.drag = toApp(e.clientX, e.clientY)[0] });
  addEventListener('pointermove', e => { if (HG && HG.drag !== null && GAME.hangar) { const x = toApp(e.clientX, e.clientY)[0]; HG.yaw += (x - HG.drag) * .01; HG.drag = x } });
  addEventListener('pointerup', () => { if (HG) HG.drag = null });
}
