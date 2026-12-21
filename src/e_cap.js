
// ================= capital ships (fleet battle) =================
const CAPS = [];
// ----- weak points moved into the open (Dec 19, Jacob: "Make sure the soft points that need to be destroyed are all exposed and not hidden
// behind something") -----
// Every hardpoint was scanned from 400 directions around each hull (tools: a headless scan with the game's own line-of-sight test). Most
// could be seen from 90-100% of the directions on their open side; these few sat in trenches or behind the engines (the rear deck flak
// on every hull, a pirate deck gun, the Ash warship's reactor and guns: 46-78%). Each was moved to the best open spot a search over
// the real hull found, kept clear of the others; then the same for anything under 90% (the Ash warship's narrow spine, the
// Dreadnought's belly). Every weak point on every hull is now in the open: 94-100% of its open side. Keyed by hull and part slot: [mount spot (fractions of width, height,
// length), the direction it faces].
const CAP_HP_FIX = {
  PirCarrier: { 0: [[.32, -.5, .38], [0, -1, 0]], 1: [[-.24, -.5, .33], [0, -1, 0]], 17: [[-.36, .5, -.32], [0, 1, 0]] },
  Imperial: { 16: [[0, .5, -.17], [0, 1, 0]], 17: [[-.4, .5, -.32], [0, 1, 0]] },
  AshWar: { 0: [[.2, .5, -.37], [0, 1, 0]], 1: [[-.32, .5, .23], [0, 1, 0]], 2: [[0, .5, .08], [0, 1, 0]], 3: [[0, .5, -.32], [0, 1, 0]], 4: [[-.12, .5, -.22], [0, 1, 0]], 5: [[.04, .5, -.07], [0, 1, 0]], 8: [[.1, 0, -.5], [0, 0, -1]], 11: [[.32, .5, .13], [0, 1, 0]], 12: [[-.2, .5, -.37], [0, 1, 0]], 14: [[0, -.5, .33], [0, -1, 0]], 15: [[0, -.5, .23], [0, -1, 0]], 16: [[.04, -.5, -.37], [0, -1, 0]], 17: [[0, -.5, -.27], [0, -1, 0]] },
  Requiem: { 3: [[-.28, -.5, -.17], [0, -1, 0]], 8: [[-.1, -.16, -.5], [0, 0, -1]], 10: [[0, -.5, .28], [0, -1, 0]], 14: [[0, -.5, .38], [0, -1, 0]], 15: [[0, -.5, -.07], [0, -1, 0]], 16: [[0, -.5, -.32], [0, -1, 0]], 17: [[-.28, -.5, -.27], [0, -1, 0]] },
};
function capHpFix(c) { const t = c.team === 1 && CAP_HP_FIX[c.model], f = t && t[c.parts.length]; return f ? [V3(f[0][0] * c.w, f[0][1] * c.h, f[0][2] * c.L), V3(...f[1])] : null }
const capPartMat = () => new THREE.MeshStandardMaterial({ color: 0x8090a0, metalness: .8, roughness: .35, emissive: 0x47d7ff, emissiveIntensity: .0 });
function buildCap(o) {
  const def = o.model && MODELS['ship_' + o.model] ? { model: o.model, keep: 1, len: o.len || 800 } /* (Dec 13) Meshy warship hulls with their own textures: Requiem, Ash drone warship, pirate carrier */ : o.style === 'pir' && MODELS.ship_Resolute ? { model: 'Resolute', own: 1, len: o.len || 480 } : o.team === 1 ? { model: 'Imperial', tex: 'imperial_red', len: o.len || 900 /* (Jacob, Dec 13: "make the capital ship larger") was 560; parts are placed by the hull's size so they follow */ } : MODELS.ship_Resolute ? { model: 'Resolute', own: 1, len: 480 } : { model: 'Insurgent', tex: 'insurgent_blue', len: 470 }; // the Coalition flies a real cruiser hull (Meshy, Dec 12); the old stretched gunship is the fallback
  const p = PROTO[def.model + def.len] || prepModel(def.model, def.len);
  const L0 = def.len / p.g.children[0].scale.z, m = p.g.clone(true); let mat = def.keep ? null : def.own ? capOwnMat(p.g) : shipMat(def.tex, def.len / 22 / L0, 1); // one plating tile per ~22 m of hull
  if (def.keep) capKeepMat(p.g); else if (o.tint) { const k = 'tint' + o.tint.join(); mat = CAP_TINT[k] || (CAP_TINT[k] = mat.clone()); mat.color.setRGB(o.tint[0], o.tint[1], o.tint[2]) } // (Dec 13) warship styles: pirate rust, Ash Fleet black
  if (mat) m.traverse(c => { if (c.isMesh) c.material = mat });
  const g = new THREE.Group(); g.add(m); g.position.copy(o.pos); g.lookAt(o.look); scene.add(g);
  const w = p.w, h = p.h, L = p.l;
  const c = { g, pos: g.position, q: g.quaternion, team: o.team, name: o.name, w, h, L, alive: true, parts: [], spheres: [], beamT: rnd(1, 3), dying: 0, vel: V3(), r: L * .5, hullObj: m, short: o.short };
  for (let i = 0; i < 5; i++) { const z = -L * .4 + i * L * .2; c.spheres.push({ off: V3(0, 0, z), r: (i === 4 ? .32 : .46) * w }) } // (AI steering still uses these)
  c.slabs = capSlabs(c, def.model + def.len);
  c.model = def.model;
  const add = (kind, off, hp, obj, r, dir, own) => { const fx = !own && capHpFix(c); if (fx) { off = fx[0]; dir = fx[1] } const pt = { kind, off, wpos: V3(), hp, hpMax: hp, r, obj, cap: c, team: o.team, alive: true, cd: rnd(0, 1), name: o.name }; if (obj) { const mg = mountPart(c, obj, off, dir); pt.mount = mg; pt.off = mg.position.clone().add(V3(0, r * .5, 0).applyQuaternion(mg.quaternion)) } c.parts.push(pt); return pt };
  // turrets along the deck
  const tg = MODELS.turret_Laser_Quad;
  const tPos = o.team === 1 ? [[.36, .44, .3], [-.36, .44, .3], [.38, .36, -.12], [-.38, .36, -.12]] : [[.3, .42, .26], [-.3, .42, .26], [.32, .4, -.18], [-.32, .4, -.18]];
  // (Dec 19, Jacob: "The turrets are ugly, are you using the weapon assets we have") the deck guns are the Sketchfab railgun the stations
  // mount (animated, it recoils when it fires), not the blocky Quaternius quad; the old one stays as the fallback
  for (const [x, y, z] of tPos) {
    let t = MODELS.sf_railgun ? sfModel('sf_railgun', o.team === 1 ? 44 : 36) : null, muz = null;
    if (t) muz = sfTip(t); else { t = tg.clone(); t.scale.setScalar(o.team === 1 ? 12 : 10); hpTint(t, .8); t.userData.turret = 1 }
    add('turret', V3(x * w, y * h, z * L), 380, t, 22).muz = muz;
  }
  if (o.team === 1) {
    // four shield generators (two on the deck, two on the belly), kitbashed from real sci-fi kit pieces
    for (const [x, y, z] of [[-.2, .55, -.08], [.2, .55, -.08], [-.18, -.55, .02], [.18, -.55, .02]]) add('shield', V3(x * w, y * h, z * L), 450, sfShieldGen(52) || (() => { const g = shieldGenObj(); g.scale.setScalar(1.45); return g })(), 34, V3(0, M.sign(y), 0)) /* 1.45x (was 1x, r 24) to keep their size on the bigger hull */;
    // reactor: a glowing core at the stern, sealed until the shields drop
    /* (Dec 20) the reactor is "Sci-Fi Nuclear Reactor | Industrial Energy Core" (Sketchfab, CC BY 4.0, see CREDITS), its core recoloured
       from green to reactor orange; the glowing sphere in a cage below is the fallback */
    let rc = sfModel('sf_reactor', 30);
    if (rc) { rc.children[0].position.y -= 20; rc.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.setRGB(1, 1, 1); o.material.emissiveIntensity = 1; (c.rMats || (c.rMats = [])).push(o.material) } }) }
    else { rc = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(22, 20, 14), new THREE.MeshStandardMaterial({ color: 0x331a10, emissive: 0xff7a2a, emissiveIntensity: 2.2 })); rc.add(core);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(28, 4, 8, 24), MAT.hullDark); rc.add(cage); const cage2 = cage.clone(); cage2.rotation.y = M.PI / 2; rc.add(cage2) }
    const rs = CAP_REACTOR[c.model]; c.reactor = rs ? add('reactor', V3(rs[0][0] * w, rs[0][1] * h, rs[0][2] * L), 1400, rc, 30, V3(...rs[1]), 1) : add('reactor', V3(0, h * .05, -L * .5), 1400, rc, 30, V3(0, 0, -1));
  }
  // hangar glow (fighters launch from here)
  const hang = new THREE.Mesh(new THREE.PlaneGeometry(w * .3, h * .22), o.team === 1 ? MAT.glowR : MAT.glowC); hang.position.set(0, -h * .2, L * .1); hang.rotation.x = M.PI / 2; g.add(hang);
  c.hangar = V3(0, -h * .45, L * .1);
  if (o.team === 1) { /* (Dec 20) an armoured blast door, "Blastdoor Export" by ttorion (Sketchfab, CC BY 4.0), laid flat over the bay */
    const door = sfModel('sf_blastdoor', w * .26, 0, 0, M.PI / 2); const hp = add('hangar', V3(0, -h * .42, L * .1), 900, door, 34, door ? V3(0, -1, 0) : undefined); if (!door) hp.obj = hang } // (Dec 13) knock out the hangar and the warship stops launching fighters
  fsDress(c, o);
  capEngines(c, def.model); capNavLights(c);
  capBake(c); capBreakPrep(c);
  CAPS.push(c);
  return c;
}
// ----- warship lighting: engine cores and exhaust plumes, nav lights and strobes on the hull -----
// engine bays measured from straight-on stern renders: [x, y, z] as fractions of width, height, length, bay radius as a fraction of width
// a warship model with its own painted textures: its paint, lifted a little so the dark plating reads against space, one material shared by every copy
let _capOwn = null;
const CAP_TINT = {};
// a hull that keeps its own Meshy paint: lifted a little like the Resolute's so the dark plating reads against space (once per model)
// (Dec 19, Jacob: "the ship texture looked really bad up close") a 600 m hull wears one 1024 px paint sheet, a metre or more per pixel,
// so up close it smeared. Over the paint now go the station panel set's seams (pnl_r: mixed panel sizes, about 2 m each), projected from
// three sides in metres at two sizes (about 2 m and 8 m panels), cut into the lighting as a bump, each fading out before it gets small
// enough to shimmer, plus a slow 240 m
// tone drift from pnl_c. The paint still carries the colour and the big shapes; the panels carry the scale.
function capDetail(m) {
  if (!m || m.userData.capDet) return m; m.userData.capDet = 1;
  m.onBeforeCompile = sh => {
    sh.uniforms.pnlR = { value: TEX.pnl_r }; sh.uniforms.pnlC = { value: TEX.pnl_c };
    sh.vertexShader = 'varying vec3 vCP; varying vec3 vCN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCP = position * length(modelMatrix[0].xyz); vCN = normal;');
    sh.fragmentShader = 'uniform sampler2D pnlR, pnlC; varying vec3 vCP; varying vec3 vCN;\nfloat capTri(sampler2D t, vec3 q, vec3 w) { return texture2D(t, q.zy).r * w.x + texture2D(t, q.xz).r * w.y + texture2D(t, q.xy).r * w.z; }\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
 vec3 cW = pow(abs(normalize(vCN)), vec3(6.)); cW /= cW.x + cW.y + cW.z;
 vec3 cq = vCP / 22., cq2 = vCP / 85. + .19, cqB = vCP / 240. + .31;
 float cF = 1. - smoothstep(.006, .02, length(fwidth(cq))), cF2 = 1. - smoothstep(.006, .02, length(fwidth(cq2)));
 float cR = capTri(pnlR, cq, cW), cR2 = capTri(pnlR, cq2, cW), cS = smoothstep(.42, .62, cR) * cF, cS2 = smoothstep(.42, .62, cR2) * cF2, cT = mix(.5, cR2, cF2), cB = capTri(pnlC, cqB, cW);
 float cH = -cS * .6 - cS2;
 diffuseColor.rgb *= (1. - cS * .35) * (1. - cS2 * .5) * mix(.88, 1.1, smoothstep(.2, .35, cT)) * mix(.9, 1.06, cB);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * mix(.85, 1.2, cT) + (cS + cS2) * .12, .1, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition), R1 = cross(sY, normal), R2 = cross(normal, sX); float fd = dot(sX, R1);
   vec3 gr = sign(fd) * (dFdx(cH) * R1 + dFdy(cH) * R2); normal = normalize(abs(fd) * normal - gr * .7); }`);
  };
  const k = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null; m.customProgramCacheKey = () => (k ? k() : '') + '|capdet'; m.needsUpdate = true; return m;
}
function capKeepMat(g) { g.traverse(o => { if (!o.isMesh || o.material.userData.kept) return; const m = o.material; m.userData.kept = 1; capDetail(m); if (m.map) m.map.anisotropy = 8; m.envMapIntensity = 1.4; m.metalness = M.min(m.metalness, .7); m.roughness = M.max(m.roughness, .45); m.side = THREE.FrontSide; m.color.multiplyScalar(1.5) }) }
function capOwnMat(g) {
  if (_capOwn) return _capOwn; let src = null; g.traverse(o => { if (o.isMesh && !src) src = o.material });
  const m = _capOwn = capDetail(src.clone()); m.color.setScalar(1.75); m.envMapIntensity = 1.6; m.metalness = M.min(m.metalness, .7); m.side = THREE.FrontSide; return m;
}
/* (Dec 20, Jacob: "these engines seem out of alignment with the models") re-measured from a depth map cast at each stern: every glow
   is now centred on its nozzle and set at the nozzle mouth (before, all sat at one depth: the Requiem's were about 10 m behind its
   nozzles and the Imperial's 10 to 40 m behind its hull, so from the side they floated loose). The pirate carrier's two lower pods
   were missing their glows; the Imperial has no nozzles, so it now wears engine collars from the ship kit (see capEngines), three a side on the flat
   face of each stern block, between its raised bars (Jacob: "those bars should not be over the engines") */
const CAP_ENG = { Resolute: [[0, -.043, -.475, .072], [.167, -.047, -.483, .068], [-.168, -.051, -.481, .068], [.31, -.176, -.474, .075], [-.311, -.176, -.474, .075], [0, -.29, -.478, .065], [.161, -.262, -.481, .06], [-.163, -.262, -.481, .06]], Requiem: [[.086, -.168, -.488, .075], [-.089, -.168, -.488, .075], [.129, -.366, -.488, .075], [-.129, -.367, -.488, .075]], AshWar: [[.055, .02, -.479, .034], [-.055, .024, -.478, .034]], PirCarrier: [[-.305, .257, -.491, .09], [.287, .181, -.491, .11], [0, -.04, -.444, .075], [.389, -.105, -.485, .074], [-.387, -.104, -.485, .074], [-.381, -.379, -.413, .085], [.381, -.378, -.413, .085]], Imperial: [[.4, .17, -.474, .04], [.4, -.08, -.474, .04], [.4, -.33, -.474, .04], [-.4, .17, -.474, .04], [-.4, -.08, -.474, .04], [-.4, -.33, -.474, .04], [0, .02, -.447, .07]], Insurgent: [[.15, -.08, -.47, .085], [-.15, -.08, -.47, .085], [.41, -.27, -.43, .06], [-.41, -.27, -.43, .06]] };
/* the reactor's spot on each hull, clear of the engines (the Dec 19 open-spot search had put it in a nozzle mouth on the Requiem
   and AshWar, and over or beside an engine on the others): [mount spot, the way it faces] */
const CAP_REACTOR = { Imperial: [[0, -.3, -.5], [0, 0, -1]], Requiem: [[0, .03, -.5], [0, 0, -1]], AshWar: [[0, .5, -.42], [0, 1, 0]], PirCarrier: [[0, .18, -.5], [0, 0, -1]], Resolute: [[0, .2, -.5], [0, 0, -1]] };
const CAPFX_U = { t: { value: 0 } };
const CAP_PLUME_GEO = (() => { const g = new THREE.CylinderGeometry(1, .18, 1, 24, 6, true); g.translate(0, -.5, 0); g.rotateX(M.PI / 2); return g })(); // unit plume: starts at z=0 and runs to z=-1
const CAP_CORE_GEO = new THREE.CircleGeometry(1, 32);
function capPlumeMat(col) {
  return new THREE.ShaderMaterial({
    uniforms: { t: CAPFX_U.t, col: { value: new THREE.Color(...col) }, seed: { value: M.random() * 10 } },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float t, seed; uniform vec3 col; varying vec2 vU; varying vec3 vN, vV;\n' +
      'void main(){ float along = 1. - vU.y; float edge = abs(dot(normalize(vN), normalize(vV))); edge = pow(edge, 1.6);' +
      ' float bands = .72 + .28 * sin(along * 26. - t * 34. + seed) * sin(along * 9. - t * 13. + seed * 2.);' +
      ' float fl = .88 + .12 * sin(t * 47. + seed * 5.) * sin(t * 23. + seed);' +
      ' float al = clamp(1. - along, 0., 1.); float a = pow(al, 1.7) * edge * bands * fl; vec3 c = mix(col, vec3(1.), pow(al, 6.) * .7);' +
      ' gl_FragColor = vec4(c * a * 1.3, 1.); }',
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
}
function capCoreMat(col) {
  return new THREE.ShaderMaterial({
    uniforms: { t: CAPFX_U.t, col: { value: new THREE.Color(...col) } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float t; uniform vec3 col; varying vec2 vP; void main(){ float r = length(vP); float a = smoothstep(1., .55, r); float hot = smoothstep(.7, 0., r);' +
      ' float ring = smoothstep(.12, 0., abs(r - .62 - .05 * sin(t * 6.))) * .5; vec3 c = col * (a * .9 + ring) + vec3(1., .95, .9) * hot * 1.3; gl_FragColor = vec4(c * (.92 + .08 * sin(t * 31.)), 1.); }',
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
}
function capEngines(c, model) {
  const list = CAP_ENG[model]; if (!list) return;
  const col = c.team === 1 ? [1.6, .55, .18] : [.35, .85, 1.7];
  c.engFx = [];
  for (const [x, y, z, r] of list) {
    const R = r * c.w, at = V3(x * c.w, y * c.h, z * c.L);
    const core = new THREE.Mesh(CAP_CORE_GEO, capCoreMat(col)); core.scale.setScalar(R); core.position.copy(at); core.rotation.y = M.PI; core.userData.capFx = 1; c.g.add(core);
    const pl = new THREE.Mesh(CAP_PLUME_GEO, capPlumeMat(col)); pl.position.copy(at); pl.scale.set(R * .82, R * .82, c.L * .32 * (R / (.1 * c.w))); pl.userData.capFx = 1; c.g.add(pl);
    c.engFx.push({ core, pl, at, R, len: pl.scale.z });
    if (model === 'Imperial') { const k = kitPart('eng_ring'); if (k) { hpTint(k, .7); k.scale.setScalar(R * 1.08); k.position.copy(at).add(V3(0, 0, R * .05)); c.g.add(k) } } /* a flat stern: give each glow a real nozzle collar */
  }
}
// nav lights: red to port, green to starboard, white strobes up top and at the stern, each sat on the real hull surface.
// All of a ship's lights (and its engine halos) are one point cloud: a single draw call, blinking worked out on the GPU
const _nrc = new THREE.Raycaster();
function capHullPoint(c, from, dir) { // cast in from outside along dir (group space) and return the first hull hit, or null
  c.g.updateMatrixWorld(true); const o = from.clone().applyMatrix4(c.g.matrixWorld), d = dir.clone().transformDirection(c.g.matrixWorld);
  _nrc.set(o, d); _nrc.far = c.L * 3; const hit = _nrc.intersectObject(c.hullObj, true)[0];
  return hit ? c.g.worldToLocal(hit.point.clone()).addScaledVector(dir, -2.5) : null;
}
const CAP_LIGHT_MAT = new THREE.ShaderMaterial({
  uniforms: { t: CAPFX_U.t, vh: { value: 720 } },
  vertexShader: 'attribute vec3 col; attribute vec3 kp; uniform float t, vh; uniform float live; varying vec3 vC; varying float vA;\n' +
    'void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float a = 1.; float f = fract(t * .9 + kp.z);' +
    ' if (kp.y > 1.5) a = fract(t * .5 + kp.z) < .35 ? 1. : .05; else if (kp.y > .5) a = f < .06 ? 1. : f < .12 ? .25 : f < .17 ? .9 : 0.; else a = .85 + .15 * sin(t * 2. + kp.z * 6.);' +
    ' vA = a; vC = col; gl_PointSize = a < .02 ? 0. : max(2.5, kp.x * projectionMatrix[1][1] * vh * .5 / -mv.z); }',
  fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; float g = smoothstep(1., 0., r); g = g * g * .5 + smoothstep(.3, 0., r) * .9; gl_FragColor = vec4(vC * g * vA, 1.); }',
  blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false,
});
function capNavLights(c) {
  const { w, h, L } = c, P = [], C = [], K = [];
  const add = (p, col, size, kind, ph) => { if (!p) return; const k = new THREE.Color(col); P.push(p.x, p.y, p.z); C.push(k.r, k.g, k.b); K.push(size, kind, ph) };
  const put = (col, size, from, dir, kind, ph) => add(capHullPoint(c, from, dir), col, size, kind, ph);
  for (const z of [.25, -.1, -.38]) { put(0xff2a20, 26, V3(-w * 2, 0, z * L), V3(1, 0, 0), 0, z); put(0x30ff60, 26, V3(w * 2, 0, z * L), V3(-1, 0, 0), 0, z) }
  for (const [x, z, ph] of [[0, .45, 0], [.3, -.2, .5], [-.3, -.2, .5], [0, -.45, .25]]) put(0xffffff, 34, V3(x * w, h * 2, z * L), V3(0, -1, 0), 1, ph);
  for (const [x, ph] of [[.42, .12], [-.42, .12]]) put(0xffffff, 30, V3(x * w, 0, -L * 2), V3(0, 0, 1), 1, ph);
  put(0xff3a30, 30, V3(0, 0, L * 2), V3(0, 0, -1), 2, .7); // bow beacon
  if (c.engFx) for (const e of c.engFx) add(e.at.clone().add(V3(0, 0, -e.R * .4)), c.team === 1 ? 0x8a3a12 : 0x1e5a8a, e.R * 5, 0, 0); // soft halo around each nozzle
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('kp', new THREE.Float32BufferAttribute(K, 3));
  c.lights = new THREE.Points(g, CAP_LIGHT_MAT); c.lights.frustumCulled = false; c.lights.userData.capFx = 1; c.g.add(c.lights);
}
function updCapFx(dt) {
  CAPFX_U.t.value += dt; const t = CAPFX_U.t.value; CAP_LIGHT_MAT.uniforms.vh.value = renderer.domElement.height;
  for (const c of CAPS) {
    capLod(c); capFlash(c, dt);
    const dead = c.dying > 0, k = dead ? M.max(0, c.dying / (c.dyingMax || 7)) : 1, el = dead ? (c.dyingMax || 7) - c.dying : 0;
    // (Jacob, Dec 13: "the engines are still firing during the sequence, they have to die") they cough for about 2.5 s, then go dark for good
    if (c.engFx) for (const e of c.engFx) { // engines sputter and die as the ship breaks up
      const f = M.max(0, 1 - el / 2.5), on = dead ? (M.random() < f * .7 ? f : 0) : 1; e.pl.scale.z = e.len * (.94 + .06 * M.sin(t * 9 + e.len)) * on; e.pl.visible = on > 0; e.core.visible = on > 0;
    }
    if (c.lights) c.lights.visible = !dead || M.random() < M.max(0, 1 - el / 6); // the running lights flicker out over 6 s
  }
}
// ----- XCOM tricks for warships (Dec 12): baked meshes and far stand-ins -----
// The hull model is many small meshes that all wear one material: it is baked into one mesh (one draw instead of dozens).
// Every turret, shield generator and the reactor is also baked, once, into a plain stand-in (one lit mesh plus one glow mesh)
// that takes their place when the ship is far away, where their detail is a few pixels. Close up the real parts come back.
// A part that is shot off is collapsed out of the stand-in, so near and far always agree.
const _bkM = new THREE.Matrix4(), _bkI = new THREE.Matrix4(), _bkC = new THREE.Color(), _bkN = new THREE.Matrix3();
function bakeMerge(list, withUv, withCol) { // list: [{ g: geometry, m: matrix into ship space, c: colour, tag }]
  let nv = 0; for (const it of list) nv += it.g.attributes.position.count;
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = withUv ? new Float32Array(nv * 2) : null, C = withCol ? new Float32Array(nv * 3) : null, I = [], ranges = [];
  const small = withCol === 'u8'; // the lit stand-in keeps its normals and colours in bytes (a third of the memory)
  let o = 0; const v = V3();
  for (const it of list) {
    const g = it.g, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, n = pa.count; _bkN.getNormalMatrix(it.m);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pa, i).applyMatrix4(it.m); P.set([v.x, v.y, v.z], (o + i) * 3);
      if (na) { v.fromBufferAttribute(na, i).applyMatrix3(_bkN).normalize(); N.set([v.x, v.y, v.z], (o + i) * 3) }
      if (U && ua) { U[(o + i) * 2] = ua.getX(i); U[(o + i) * 2 + 1] = ua.getY(i) }
      if (C) C.set([it.c.r, it.c.g, it.c.b], (o + i) * 3);
    }
    if (g.index) { const ix = g.index; for (let i = 0; i < ix.count; i++) I.push(ix.getX(i) + o) } else for (let i = 0; i < n; i++) I.push(i + o);
    ranges.push({ tag: it.tag, s: o, n }); o += n;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3));
  out.setAttribute('normal', small ? new THREE.BufferAttribute(Int8Array.from(N, x => M.round(x * 127)), 3, true) : new THREE.BufferAttribute(N, 3));
  if (U) out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  if (C) out.setAttribute('color', small ? new THREE.BufferAttribute(Uint8Array.from(C, x => M.round(M.min(1, x) * 255)), 3, true) : new THREE.BufferAttribute(C, 3));
  out.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); out.computeBoundingSphere();
  return { geo: out, ranges };
}
const capFarMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .75, roughness: .32, envMapIntensity: 1.4 }); // same finish hpTint gives the real parts
const _avgT = new Map();
function texAvg(t) { // the average colour of a picture (linear), so a stand-in part keeps the colour its texture gave it
  if (!t || !t.image || !t.image.width) return null; let c = _avgT.get(t.uuid); if (c) return c;
  try { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] }
    c = new THREE.Color().setRGB(r / 64 / 255, g / 64 / 255, b / 64 / 255, t.colorSpace === THREE.SRGBColorSpace ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace) } catch (e) { c = new THREE.Color(.5, .5, .5) }
  _avgT.set(t.uuid, c); return c;
}
const capFarGlowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
function capBake(c) {
  c.g.updateMatrixWorld(true); _bkI.copy(c.g.matrixWorld).invert();
  const rel = o => new THREE.Matrix4().multiplyMatrices(_bkI, o.matrixWorld);
  // the hull: one mesh, same material (scorch, paint and plating all still work)
  const hl = []; let hullMat = null; c.hullObj.traverse(o => { if (o.isMesh && o.geometry.attributes.position) { hl.push({ g: o.geometry, m: rel(o) }); hullMat = o.material } });
  if (hl.length > 1 && hullMat) {
    const b = bakeMerge(hl, true, false); const hm = new THREE.Mesh(b.geo, hullMat); hm.userData.capBake = 1; c.g.add(hm);
    c.hullObj.visible = false; c.hullBake = hm; // the real hull stays for the hit and mounting ray casts
  }
  // the fittings stand-in
  const lit = [], glow = [];
  c.parts.forEach((pt, k) => { if (!pt.mount) return; pt.mount.traverse(o => {
    if (!(o.isMesh && o.geometry.attributes.position)) return; const mt = o.material, m = rel(o);
    if (mt.isShaderMaterial) glow.push({ g: o.geometry, m, c: new THREE.Color(.4, 1.1, 2), tag: k });
    else if (mt.isMeshBasicMaterial) glow.push({ g: o.geometry, m, c: mt.color.clone(), tag: k });
    else if (mt.emissive && mt.emissiveIntensity > 1) glow.push({ g: o.geometry, m, c: mt.emissive.clone().multiplyScalar(mt.emissiveIntensity), tag: k });
    else if (mt.color) { const c2 = mt.color.clone(), a = texAvg(mt.map); if (a) c2.multiply(a); lit.push({ g: o.geometry, m, c: c2, tag: k }) }
  }) });
  const far = new THREE.Group(); far.visible = false; far.userData.capFx = 1; c.g.add(far); c.far = far; c.farR = [];
  for (const [list, mat] of [[lit, capFarMat], [glow, capFarGlowMat]]) { if (!list.length) continue; const b = bakeMerge(list, false, mat === capFarMat ? 'u8' : true); far.add(new THREE.Mesh(b.geo, mat)); c.farR.push(b) }
  c.isFar = false;
}
function capFarPartGone(c, pt) { // collapse a destroyed part out of the stand-in
  const k = c.parts.indexOf(pt); if (k < 0 || !c.farR) return; let i = 0;
  for (const b of c.farR) { const pa = b.geo.attributes.position; let hit = 0; for (const r of b.ranges) if (r.tag === k) { pa.array.fill(0, r.s * 3, (r.s + r.n) * 3); hit = 1 } if (hit) pa.needsUpdate = true; i++ }
}
function capLod(c) { // swap real fittings and the stand-in by distance, with a gap so it never flickers at the edge
  if (!c.far) return; const d = c.pos.distanceTo(cam.position), edge = window.__capFarEdge || M.max(2400, c.L * 4.5); // __capFarEdge: test hook to compare the stand-in close up
  const want = c.isFar ? d > edge * .85 : d > edge; if (want === c.isFar) return; c.isFar = want;
  c.far.visible = want; for (const pt of c.parts) if (pt.mount) pt.mount.visible = !want;
}
// a hardpoint shot off: the part is swapped for pre-made plating chunks from the pooled debris field (no live physics)
function capChunks(c, at, n, s0, s1, out) {
  for (let i = 0; i < n; i++) { if (DEBS.length >= DEB_N) DEBS.shift();
    const v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(20, 60)); if (out) v.addScaledVector(out, rnd(30, 70));
    DEBS.push({ p: at.clone().add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(s1)), v, q: new THREE.Quaternion().random(), w: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(rnd(.5, 2.5)), s: rnd(s0, s1), burn: M.random() < .5 ? rnd(3, 9) : 0, t: 0 }) }
}
function capWorld(c, off, out) { return out.copy(off).applyQuaternion(c.q).add(c.pos) }
function capGensUp(c) { return c.parts.some(p => p.kind === 'shield' && p.alive) }
function capShieldsUp(c) { return !(c.ovT > 0) && capGensUp(c) } // an overload (e_fs.js) drops the shields for a while with generators still standing
// turret suppression: your hits near a turret or flak gun rattle its crew for 2.5 s (fires half as often, much wilder)
function capSuppress(c, at) { for (const p of c.parts) if (p.alive && (p.kind === 'turret' || p.kind === 'flak') && p.wpos.distanceToSquared(at) < 110 * 110) p.sup = 2.5 }
function hitPart(pt, dmg, by, at) {
  if (!pt.alive) return;
  const c = pt.cap;
  if (pt.kind !== 'shield' && capShieldsUp(c)) { shellHit(c, at, by, dmg * .5); return }
  if (pt.kind === 'shield' && by && by.player && by.pos.distanceToSquared(at) < OV_CLOSE * OV_CLOSE) dmg *= 1.5; // strafing runs: generators take 50% more from close in
  // (Jacob, Dec 13: "should weak points be weaker and the hull the bullet sponge?") the reactor stays sealed until the hull is broken to half
  if (pt.kind === 'reactor' && c.hullMax && c.hull > c.hullMax * .5) { sparks(at, [1, .8, .5], 4); if (by && by.player && performance.now() - (c.sealMsg || 0) > 6000) { c.sealMsg = performance.now(); feed('<b>Reactor sealed</b>: break the hull below half to open it') } return }
  if (by && by.player) capSuppress(c, at);
  hullHit(c, M.min(dmg, pt.hp) * (capShieldsUp(c) ? PART_BLEED : 1), by, at, true); if (!capShieldsUp(c)) c.flash = M.max(c.flash || 0, .45); /* (Dec 19, Jacob: "When the shields drop make the entire ship take damage to the hull") shields down: all of it */ pt.hp -= dmg; sparks(at, [1, .7, .3], 6); // (Dec 19) every hit on a gun or generator also wears the hull down, like a boss's parts feeding its life bar
  if (by && by.player) { HUDS.hitMark = .15; sfx('caphit', .55, 1, at, .08) }
  const IL = BLIGHTS[bli = (bli + 1) % BLIGHTS.length]; if (IL.t <= 0) { IL.l.position.copy(at); IL.l.color.set(0xffa050); IL.l.intensity = 1400; IL.l.distance = 220; IL.t = .15 }
  if (pt.hp <= 0) {
    pt.alive = false; capWorld(c, pt.off, _v1); const kAt = _v1.clone(); // the scratch vector is reused by the calls below
    boom(_v1, pt.kind === 'reactor' ? 5 : 2.6, true);
    if (pt.obj) { pt.obj.visible = false } capFarPartGone(c, pt); capChunks(c, _v1, pt.kind === 'reactor' ? 10 : 6, 3, pt.kind === 'shield' ? 12 : 8, pt.mount ? V3(0, 1, 0).applyQuaternion(pt.mount.quaternion).applyQuaternion(c.q) : null);
    if (by && by.player) onPartKill(pt);
    if (pt.kind !== 'reactor') partBreak(c, pt, kAt, by);
    if (pt.team === 1 && GAME.mode !== 'title') capLoot(pt);
    if (pt.kind === 'shield' && !capGensUp(c)) { if (!(c.ovT > 0)) shellDown(c); c.ovT = 0; c.heat = 0; GAME.onShieldsDown && GAME.onShieldsDown(c) }
    else if (pt.kind === 'shield' && (c.genDead = c.parts.filter(p => p.kind === 'shield' && !p.alive).length) && c.team === 1 && PLAYER && PLAYER.alive) feed(`<b>Shield generator</b> down: the shields overload ${M.round((ovGain(c) - 1) * 100)}% faster and stay down longer`)
    if (pt.kind === 'beam' || pt.kind === 'flak') { if (!(by && by.player)) feed(`<b>${partName(pt)}</b> destroyed`); /* yours already got a line with the reward */ if (pt.fx) { pt.fx.busy = false; pt.fx.g.visible = false; pt.fx = null } if (pt.spr) scene.remove(pt.spr); for (let i = 0; i < 3; i++) c.fires.push({ off: pt.off.clone(), t: rnd(20, 40) }) }
    if (pt.kind === 'reactor') capDie(c, by);
  }
}
// ----- part breaks (Dec 19, Jacob: "take some cues from Japanese arcade shooters with giant bosses like Armored Core") -----
// Shooting a part off a warship now takes a set bite out of its hull, so every gun you break visibly moves the boss bar: a white flash
// over the hull, a split second of slow motion, a shake and a "Break" call over the wreck
const PART_BLEED = .25, BREAK_K = { turret: .03, flak: .02, beam: .03, shield: .04, hangar: .05 }; // all of a carrier's parts: about 56% of its hull in breaks and 30% in bleed
function partBreak(c, pt, at, by) {
  if (!c.hullMax || c.hullMax > 1e8 || c.dying > 0) return;
  const k = pt.kind === 'beam' && pt.big ? .06 : BREAK_K[pt.kind] || .03;
  hullHit(c, c.hullMax * k, by, at, true); c.flash = 1;
  if (by && by.player) { GAME.slowT = M.max(GAME.slowT || 0, .16); addTrauma(.3); buzz(25); BREAKS.push({ p: at.clone(), t0: performance.now(), k: M.round(k * 100), n: partName(pt) }); if (BREAKS.length > 6) BREAKS.shift() }
  sfx('capboom', .55, 1.25, at);
}
// the hull flashes white for a moment on a break; the open reactor throbs
function capFlash(c, dt) {
  const m = c.hullMat || (c.hullMat = (() => { let r = null; (c.hullBake || c.hullObj).traverse(o => { if (o.isMesh && !r) r = o.material }); return r })());
  if (m && m.emissive && (c.flash > 0 || c.flashOn)) { const n = performance.now(); c.flash = M.max(0, (c.flash || 0) - M.min(.05, (n - (c.flashN || n)) / 1000) * 6); c.flashN = n; const k = c.flash * c.flash * .16; /* real time, so the slow motion doesn't hold it */ m.emissive.setRGB(k, k * .92, k * .85); c.flashOn = c.flash > 0 }
  const r = c.reactor; if (r && r.alive && c.rOpen && r.obj) { const k = 3 + 2.5 * M.sin(performance.now() / 120); if (c.rMats) for (const m of c.rMats) m.emissiveIntensity = k; else if (r.obj.children[0] && r.obj.children[0].material) r.obj.children[0].material.emissiveIntensity = k }
}
// ----- shield collapse (Dec 19, Jacob: "make it flashy") -----
// When the shields go down (overloaded or every generator shot off) the bubble bursts in a cyan shockwave, a chain of explosions
// runs the length of the hull, the hull flashes and loses 5%, and from then until they come back every hit anywhere goes to the hull
function capShieldBurst(c) {
  if (!c.hullMax || c.hullMax > 1e8 || c.dying > 0) return;
  const near = PLAYER && PLAYER.alive ? PLAYER.pos.distanceTo(c.pos) : 1e9;
  shockwave(c.pos.clone(), c.L * .06, [.35, .8, 1.25]); /* the ring grows to 20x this */ flash(c.pos.clone(), [.5, 1, 1.5], c.L * .07); sfx('bigboom', .9, .7, c.pos); addTrauma(near < c.L * 3 ? .45 : .15); c.flash = 1;
  c.burstT = performance.now(); c.burstQ = [];
  for (let i = 0; i < 12; i++) { const dir = V3(rnd(-1, 1), rnd(-.7, .9), rnd(-1, 1)).normalize(), p = capHullPoint(c, dir.clone().multiplyScalar(c.L), dir.clone().negate()); if (p) c.burstQ.push({ t: 120 + i * 110 + rnd(-40, 40), off: p }) }
  c.burstQ.sort((a, b) => a.t - b.t);
  hullHit(c, c.hullMax * .05, null, c.pos, true);
}
function capBurstTick(c) {
  if (!c.burstQ || !c.burstQ.length) return; const el = performance.now() - c.burstT;
  while (c.burstQ.length && el >= c.burstQ[0].t) { const q = c.burstQ.shift(), p = capWorld(c, q.off, V3()); boom(p, rnd(2, 3), true); if (cam.position.distanceToSquared(p) > 400 * 400) shockwave(p, rnd(5, 8), [1.4, .8, .35]); c.flash = M.max(c.flash || 0, .5); if (M.random() < .5) sfx('capboom', .5, rnd(1.1, 1.5), p); c.fires.push({ off: q.off.clone(), t: rnd(8, 16) }) }
}
const BREAKS = []; // on-screen "Break" calls (drawn in g_play.js)
const CAP_DIE_T = 18; // seconds of cascading failure before the reactor goes
function capBlastR(c) { return c.L * 1.5 } // the final blast: fighters inside it are destroyed
function capDie(c, by) {
  if (c.dying > 0) return;
  // (Jacob, Dec 13: "make their death sequence long, several small explosions all over like a cascading systems failure ... 15-20 seconds
  // or enough time to fly away ... a huge explosion that breaks the ship, destroys all other small ships in the vicinity, viewable at a good angle")
  for (const o of CAPS) if (o !== c) for (const pt of o.parts) if (pt.tc === c && pt.state !== 'idle') { pt.state = 'idle'; pt.cd = 4; pt.tc = null; if (pt.fx) { pt.fx.busy = false; pt.fx.g.visible = false; pt.fx = null } if (pt.spr) scene.remove(pt.spr) } // no beams into a ship that's already going
  for (const pt of c.parts) { if (pt.fx) { pt.fx.busy = false; pt.fx.g.visible = false; pt.fx = null } if (pt.spr) scene.remove(pt.spr); pt.state = 'idle' } // its own guns fall silent: a beam mid-shot used to freeze on screen
  c.dying = c.dyingMax = CAP_DIE_T; c.callT = [10, 5]; capRadioLoad(); c.radioQ = [[.4, 'r1'], [4, 'r2'], [7.2, M.random() < .5 ? 'r3' : 'r5'], [10.4, 'r4'], [CAP_DIE_T - RAD_CUT, 'r6']]; c.radEnd = 0; sfx('breakup', .9, .7, c.pos);
  if (c.team === 1 && PLAYER && PLAYER.alive) banner('Reactor Critical', `Cascade failure: about ${CAP_DIE_T} s until she blows. Get ${fmtD(capBlastR(c))} clear`); for (let i = 0; i < 8; i++) c.fires.push({ off: V3(rnd(-.4, .4) * c.w, rnd(-.3, .4) * c.h, rnd(-.5, .5) * c.L), t: 30 }); GAME.onCapDie && GAME.onCapDie(c, by);
}
// (Jacob, Dec 13: "capital ship shields are behind shields? how do I hit them?") the bubble only opened within 85 m of a generator,
// so a shot coming in at an angle met it further out and splashed off. Worse, the hull's collision spheres are wider than the hull and the
// generators sit inside them, so only shots from almost straight overhead ever reached one (turrets had the same problem once shields dropped).
// Now a bolt whose line runs into an open weak point passes the bubble and the collision spheres and reaches it.
// a bolt heading for a weak point flies on past the hull, but only your own bolts and only at a part you can actually see from where you are
// (Jacob, Dec 19: "the hull wouldn't go down"): it used to let any bolt aimed near any part, seen or not, slip through the plating, so about
// half the shots at a warship's hull did nothing to it
function aimsAtPart(c, b, up) { const o = b.owner; if (!o || !o.player) return false; for (const p of c.parts) if (p.alive && (!up || p.kind === 'shield') && !(p.kind === 'reactor' && c.hull > c.hullMax * .5) && segSphere(b.p, b.d, 700, p.wpos, p.r * 1.25) >= 0 && partVisible(c, p, o.pos)) return true; return false }
// ----- the cascade: systems failing one after another across the hull for CAP_DIE_T seconds, then the reactor -----
// 0-35%: scattered secondary blasts and the surviving guns and generators cooking off one by one; 35-75%: chains of blasts racing
// along the hull and fires everywhere; last 25%: near-constant detonations, the hull lists and sinks. 2 s before the end a cinematic
// camera cuts to a side-on view from outside the blast, holds through the break-up and pulls back for the shockwave.
function capCascade(c, dt) {
  const D = c.dyingMax || 7, k = 1 - c.dying / D; c.dying -= dt;
  if (c.radioQ && c.radioQ.length && D - c.dying >= c.radioQ[0][0]) { // one call at a time, after Denise finishes; the last is always on time (the blast cuts it off)
    const [, k] = c.radioQ[0], el2 = D - c.dying, last = c.radioQ.length === 1;
    if (last || (el2 >= c.radEnd && (performance.now() / 1000 >= denBusy || denBusy <= radBusy))) { c.radioQ.shift(); if (last || el2 + RAD_D[k] < D - RAD_CUT - .15) { capRadio(k, c); c.radEnd = el2 + RAD_D[k] + .2 } }
  }
  c.g.rotateZ(dt * .03 * (1 + 2 * k * k)); c.g.rotateX(dt * .012 * (1 + k)); c.pos.y -= dt * (2 + 10 * k * k);
  // (Jacob, Dec 13: "too many tiny little ugly explosions, I want epic space explosions") a dozen big section blasts, spaced out and
  // speeding up, each blowing out a chunk of hull with burning debris and leaving a jet of fire venting from the wound
  if (!c.blasts) { c.blasts = [1.2, 3.6, 5.8, 7.6, 9.2, 10.6, 11.8, 12.9, 13.9, 14.8, 15.6, 16.3, 16.9]; c.vents = [] }
  const el = D - c.dying;
  while (c.blasts.length && el >= c.blasts[0]) { c.blasts.shift(); capSectionBlast(c, k) }
  for (let i = c.vents.length - 1; i >= 0; i--) { const v = c.vents[i]; v.t -= dt; if (v.t <= 0) { c.vents.splice(i, 1); continue }
    if (M.random() < dt * 22) { capWorld(c, v.off, _v1); _v3.copy(v.dir).applyQuaternion(c.q); const f = M.min(1, v.t / 1.5);
      emit(_v1, _pv.copy(_v3).multiplyScalar(rnd(90, 170)).add(_pv2.set(rnd(-15, 15), rnd(-15, 15), rnd(-15, 15))), rnd(.8, 1.3), rnd(28, 44) * v.s, rnd(100, 160) * v.s * f, [1.2, .62, .26], 1, .6, FIRE()) } }
  if (PLAYER && PLAYER.alive) { const d = PLAYER.pos.distanceTo(c.pos); if (d < c.L * 3) addTrauma(dt * (.04 + .25 * k * k) * (1 - d / (c.L * 3))) }
  // countdown calls
  if (c.team === 1 && c.callT && c.callT.length && c.dying <= c.callT[0]) { const s = c.callT.shift(), inside = PLAYER && PLAYER.alive && PLAYER.pos.distanceTo(c.pos) < capBlastR(c); banner(`${s} Seconds`, inside ? `You're inside the blast. Get ${fmtD(capBlastR(c))} clear` : 'You are clear of the blast'); }
  // the cinematic: 2 s before the reactor goes, if you're alive and nothing else is playing
  if (c.team === 1 && !c.cine && c.dying <= 2 && PLAYER && PLAYER.alive && !GAME.intro && GAME.mode !== 'title') { c.cine = 1; capDeathCine(c) }
}
function capSectionBlast(c, k) {
  // aim at a surviving gun or generator first, so they go up one by one; otherwise a random section of hull
  const p = c.parts.find(p => p.alive && p.kind !== 'reactor'), off = p ? p.off.clone() : V3(rnd(-.4, .4) * c.w, rnd(-.25, .45) * c.h, rnd(-.48, .48) * c.L);
  if (p) { p.alive = false; if (p.obj) p.obj.visible = false }
  capWorld(c, off, _v1); const at = _v1.clone(), sz = 9 + 7 * k;
  bigBlast(at, c.L * (.1 + .08 * k), { ej: 3 + (k * 4 | 0), shock: 1.7 }); /* (Dec 20) layered warship blast (d_fx.js) in place of a scaled fighter boom */
  sfx('bigboom', .8, rnd(.7, .9), at, .08); if (M.random() < .5) setTimeout(() => sfx('breakup', .5, rnd(.8, 1.1), at), 300);
  const out = off.clone(); out.z *= .3; out.normalize(); // vent roughly out of the hull's side
  c.vents.push({ off, dir: out, t: rnd(4.5, 7), s: 1.3 + 1.3 * k }); /* (Dec 20) wounds vent bigger and longer */
  // burning hull plating thrown clear
  for (let i = 0; i < 8; i++) { const v = _v2.copy(out).applyQuaternion(c.q).multiplyScalar(rnd(40, 120)).add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(40)); if (DEBS.length >= DEB_N) DEBS.shift(); DEBS.push({ p: at.clone(), v: v.clone(), q: new THREE.Quaternion().random(), w: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(rnd(.5, 2)), s: rnd(3, 10), burn: rnd(3, 7), t: 0 }) }
  const L = BLIGHTS[bli = (bli + 1) % BLIGHTS.length]; L.l.position.copy(at); L.l.intensity = 9000; L.l.distance = 2500; L.t = 1.2;
}
function capDeathCine(c) {
  const P = PLAYER, C = c.pos.clone(), fw = V3(0, 0, 1).applyQuaternion(c.q), up = V3(0, 1, 0);
  // side-on to the hull, on the player's side, from well outside the blast
  const side = P.pos.clone().sub(C); side.addScaledVector(fw, -side.dot(fw)); side.y = 0; if (side.lengthSq() < 1) side.set(1, 0, 0).applyQuaternion(c.q); side.normalize();
  const near = C.clone().addScaledVector(side, c.L * 2.6).addScaledVector(up, c.L * .55).addScaledVector(fw, c.L * .5);
  const far = C.clone().addScaledVector(side, c.L * 4.4).addScaledVector(up, c.L * 1.1).addScaledVector(fw, c.L * .9);
  startIntro([
    { d: 2.1, f: k => ({ p: near.clone().lerp(C, .06 * k), l: C, fov: 34 }) }, // hold on the dying ship until the reactor goes
    { d: 2.4, f: k => ({ p: near.clone().lerp(C, .06).lerp(far, ease(k) * .35), l: C, fov: 34 + 10 * ease(k) }) }, // the break-up
    { d: 3.2, f: k => ({ p: near.clone().lerp(far, .35 + .65 * ease(k)), l: C, fov: 44 + 8 * ease(k) }) }, // pull back as the shockwave spreads
  ], '', '', null);
}
// bolts vs capital ships
function capHit(b, step) {
  for (const c of CAPS) {
    if (!c.alive || c.team === b.team) continue;
    if (b.p.distanceTo(c.pos) > c.L * .7 + step) continue;
    const up = capShieldsUp(c), pl = b.owner && b.owner.player;
    for (const pt of c.parts) {
      if (!pt.alive || (up && pt.kind !== 'shield')) continue; capWorld(c, pt.off, pt.wpos);
      const t = segSphere(b.p, b.d, step, pt.wpos, pt.r * (pl ? 1.25 : 1));
      if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); hitPart(pt, b.dmg * 2, b.owner, _v2); return true } // weak points: guns and subsystems take double damage, the hull is the sponge
    }
    if (up && c.shell) { // the shield shell sits a little outside the hull: bolts splash off it
      const t = segEllip(b.p, b.d, step, c); if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); if (!nearGen(c, _v2) && !aimsAtPart(c, b, true)) { shellHit(c, _v2, b.owner, b.dmg); return true } } // the shield is open right around each generator, so you can reach them
    }
    if (aimsAtPart(c, b, up)) return false; // on its way to a weak point: let it fly on
    {
      const t = capSegHull(c, b.p, b.d, step); // the hull as measured from the model (was five spheres)
      if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); if (up) { shellHit(c, _v2, b.owner, b.dmg); return true } if (pl) { microBoom(_v2); if (M.random() < .35) { emit(_v2, null, .09, 6, 12, [2.4, 1.5, .7], 1); sparks(_v2, [1.2, .7, .3], 8) } c.flash = M.max(c.flash || 0, .35) } else sparks(_v2, b.c, b.big > 2 ? 14 : 5); /* shields down: every hit flares on the plating */ if (b.big > 2) { puff(_v2, [1, .5, .15], 18, .9, 8) } hullHit(c, b.dmg, b.owner, _v2); return true }
    }
  }
  return false;
}
// ----- hull collision measured from the model (Jacob, Dec 13: "I was able to clip through some of the capital ship") -----
// Five spheres along the spine used to stand in for the hull: on the 900 m Tyrant they left 40-50 m gaps between them and missed the
// superstructure entirely. Now the hull is cut into 32 slices along its length and each slice is the box around the model's own
// vertices in it (worked out once per model), so ships and bolts meet the hull where it really is.
const CAP_SLABS = 32, PROTO_SLABS = {}, _cs1 = V3(), _cs2 = V3(), _csq = new THREE.Quaternion();
function capSlabs(c, key) {
  if (PROTO_SLABS[key]) return PROTO_SLABS[key];
  // every triangle of the hull is clipped to each slice it crosses (a low-poly hull has long faces with no corner inside a slice)
  c.g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(c.g.matrixWorld).invert(), m = new THREE.Matrix4(), tris = []; let z0 = 1e9, z1 = -1e9;
  c.hullObj.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; m.multiplyMatrices(inv, o.matrixWorld); const pa = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : pa.count;
    const P = []; for (let i = 0; i < pa.count; i++) { const v = V3().fromBufferAttribute(pa, i).applyMatrix4(m); P.push(v); if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z }
    for (let i = 0; i + 2 < n; i += 3) tris.push([P[ix ? ix.getX(i) : i], P[ix ? ix.getX(i + 1) : i + 1], P[ix ? ix.getX(i + 2) : i + 2]]) });
  if (!tris.length) return null;
  const dz = (z1 - z0) / CAP_SLABS, B = []; for (let i = 0; i < CAP_SLABS; i++) B.push([1e9, -1e9, 1e9, -1e9]);
  const clip = (poly, zc, keepAbove) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a.z >= zc : a.z <= zc, ib = keepAbove ? b.z >= zc : b.z <= zc;
      if (ia) out.push(a); if (ia !== ib) { const t = (zc - a.z) / (b.z - a.z); out.push(V3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, zc)) } } return out };
  for (const t of tris) {
    const tz0 = M.min(t[0].z, t[1].z, t[2].z), tz1 = M.max(t[0].z, t[1].z, t[2].z);
    const k0 = M.max(0, M.floor((tz0 - z0) / dz)), k1 = M.min(CAP_SLABS - 1, M.floor((tz1 - z0) / dz));
    for (let k = k0; k <= k1; k++) { const zl = z0 + k * dz, zh = zl + dz; let poly = k0 === k1 ? t : clip(clip(t, zl, true), zh, false); const b = B[k];
      for (const v of poly) { if (v.x < b[0]) b[0] = v.x; if (v.x > b[1]) b[1] = v.x; if (v.y < b[2]) b[2] = v.y; if (v.y > b[3]) b[3] = v.y } }
  }
  return PROTO_SLABS[key] = { z0, z1, dz, B };
}
// a sphere (world point p, radius r) inside the hull? returns how far to push it out, and the way out in `out` (world); 0 when clear
function capPush(c, p, r, out) {
  const S = c.slabs; if (!S) return 0;
  _csq.copy(c.q).invert(); const l = _cs1.copy(p).sub(c.pos).applyQuaternion(_csq);
  if (l.z < S.z0 - r || l.z > S.z1 + r) return 0;
  const k0 = M.max(0, M.floor((l.z - r - S.z0) / S.dz)), k1 = M.min(CAP_SLABS - 1, M.floor((l.z + r - S.z0) / S.dz));
  let px = -1e9, nx = -1e9, py = -1e9, ny = -1e9, hit = false;
  for (let k = k0; k <= k1; k++) { const b = S.B[k]; if (b[0] > b[1]) continue;
    if (l.x < b[0] - r || l.x > b[1] + r || l.y < b[2] - r || l.y > b[3] + r) continue; hit = true;
    px = M.max(px, b[1] + r - l.x); nx = M.max(nx, l.x - (b[0] - r)); py = M.max(py, b[3] + r - l.y); ny = M.max(ny, l.y - (b[2] - r)) }
  if (!hit) return 0;
  const pz = S.z1 + r - l.z, nz = l.z - (S.z0 - r), d = M.min(px, nx, py, ny, pz, nz);
  out.set(d === px ? 1 : d === nx ? -1 : 0, d === py ? 1 : d === ny ? -1 : 0, d === pz ? 1 : d === nz ? -1 : 0);
  if (out.x && (out.y || out.z)) out.y = out.z = 0; else if (out.y && out.z) out.z = 0;
  out.applyQuaternion(c.q); return d;
}
// a bolt's path (world p, unit d, length len) against the hull slices: distance along it to the first hull it meets, or -1
function capSegHull(c, p, d, len) {
  const S = c.slabs; if (!S) return -1;
  _csq.copy(c.q).invert(); const o = _cs1.copy(p).sub(c.pos).applyQuaternion(_csq), u = _cs2.copy(d).applyQuaternion(_csq);
  const za = M.min(o.z, o.z + u.z * len), zb = M.max(o.z, o.z + u.z * len); if (zb < S.z0 || za > S.z1) return -1;
  const k0 = M.max(0, M.floor((za - S.z0) / S.dz)), k1 = M.min(CAP_SLABS - 1, M.floor((zb - S.z0) / S.dz)); let best = -1;
  for (let k = k0; k <= k1; k++) { const b = S.B[k]; if (b[0] > b[1]) continue; const lo = [b[0], b[2], S.z0 + k * S.dz], hi = [b[1], b[3], S.z0 + (k + 1) * S.dz], O = [o.x, o.y, o.z], U = [u.x, u.y, u.z];
    let t0 = 0, t1 = len, ok = true;
    for (let a = 0; a < 3 && ok; a++) { if (M.abs(U[a]) < 1e-9) { if (O[a] < lo[a] || O[a] > hi[a]) ok = false; continue } let ta = (lo[a] - O[a]) / U[a], tb = (hi[a] - O[a]) / U[a]; if (ta > tb) { const t = ta; ta = tb; tb = t } t0 = M.max(t0, ta); t1 = M.min(t1, tb); if (t0 > t1) ok = false }
    if (ok && (best < 0 || t0 < best)) best = t0 }
  return best;
}
// keep fighters from flying through hulls
function capCollide(s) {
  for (const c of CAPS) {
    if (!c.alive && c.dying <= 0) continue;
    if (s.pos.distanceTo(c.pos) > c.L * .7) continue;
    { // (was: five spheres along the spine)
      const dd = capPush(c, s.pos, s.r, _v2);
      if (dd > 0) {
        s.pos.addScaledVector(_v2, dd); const vn = s.vel.dot(_v2); if (vn < 0) s.vel.addScaledVector(_v2, -vn * 1.6);
        if (s.player && -vn > 25) { // ramming a warship: you bounce off with a scrape (Dec 12)
          const at = _v1.copy(s.pos).addScaledVector(_v2, -s.r).clone();
          damageShip(s, M.min(14, -vn * .08), null, s.pos); sfx('crash', .6); sparks(at, [1, .8, .5], 14); addTrauma(.35);
          // ...and an enemy warship takes a hull hit by the impact speed, through the same path as a bolt on the hull (0.12.2):
          // 3 per m/s, at most 900 (a 150 m/s ram is about three seconds of gunfire); shields up still soak 80% and flash the shell
          if (c.team !== s.team && c.alive) { if (capShieldsUp(c) && c.shell) shellHit(c, at, s); puff(at, [1, .5, .15], 14, .8, 6); hullHit(c, M.min(900, -vn * 3), s, at) }
        }
      }
    }
  }
}
function capAvoid(s, fw) {
  for (const c of CAPS) {
    if (!c.alive) continue; if (s.pos.distanceTo(c.pos) > c.L + 500) continue;
    for (const sp of c.spheres) {
      capWorld(c, sp.off, _v1); _v2.copy(_v1).sub(s.pos); const along = _v2.dot(fw); if (along < 0 || along > 380 + sp.r) continue;
      if (_v2.addScaledVector(fw, -along).length() < sp.r + 60) return { pos: _v1.clone() };
    }
  }
  return null;
}
function updCaps(dt) {
  updCapFx(dt);
  for (let ci = CAPS.length - 1; ci >= 0; ci--) {
    const c = CAPS[ci];
    if (c.dying > 0) {
      // death throes: explosions race along the hull faster and faster, fires pour out, the ship lists and sinks
      capCascade(c, dt);
      if (c.dying <= 0) { capBreak(c); c.alive = false; scene.remove(c.g); CAPS.splice(ci, 1) }
      continue;
    }
    updShell(c, dt); capBurstTick(c);
    // turrets
    for (const pt of c.parts) {
      if (!pt.alive) continue; capWorld(c, pt.off, pt.wpos);
      if (pt.kind === 'shield' && pt.obj) animGen(pt.obj, dt);
      if (pt.obj && pt.obj.userData.mixer && !c.isFar) pt.obj.userData.mixer.update(dt); // railgun recoil
      if (pt.sup > 0) pt.sup -= dt;
      if (pt.kind !== 'turret') continue;
      pt.cd -= dt; if (pt.cd > 0) continue;
      let best = null, bd = 1700 * 1700;
      for (const s of SHIPS_LIVE) { if (s.team === c.team || s.team === 2) continue; const d = s.pos.distanceToSquared(pt.wpos); if (d < bd) { bd = d; best = s } }
      if (!best) { pt.cd = .5; continue }
      const sup = pt.sup > 0; pt.cd = (c.team === 1 ? rnd(.55, .9) / DIFF().acc : rnd(.5, .8)) * (sup ? 2.2 : 1) * (c.rOpen ? .65 : 1); // reactor open: the desperation phase, what's left fires a third faster // suppressed: under your fire it shoots half as often and wild
      const tof = M.sqrt(bd) / 600; _v1.copy(best.pos).addScaledVector(best.vel, tof * .85).add(_v2.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar((best.player ? 14 : 8) * (sup ? 3.5 : 1)));
      _v2.copy(_v1).sub(pt.wpos).normalize();
      if (pt.obj) { const lp = _v3.copy(_v1); pt.obj.parent.worldToLocal(lp); pt.obj.rotation.y = M.atan2(lp.x, lp.z) + (pt.yawOff || 0) }
      const dmg = c.team === 1 ? 12 * DIFF().dmg : 14;
      if (pt.muz) { pt.obj.updateWorldMatrix(true, false); pt.obj.localToWorld(_v3.copy(pt.muz)); _v2.copy(_v1).sub(_v3).normalize(); sfPlay(pt.obj, 'Recoil', true); if (cam.position.distanceToSquared(_v3) < 2500 * 2500) flash(_v3, c.team === 1 ? [1.4, .5, .3] : [.5, 1.2, .7], 9) } // out of the real barrel, with a kick and a muzzle flash
      else _v3.copy(pt.wpos).addScaledVector(_v2, 16);
      fireBolt(_v3, _v2, 600, c.team, dmg, null, c.team === 1 ? [1, .3, .2] : [.35, 1, .55], 2.2);
      sfx('cannon', .35, 1.1, pt.wpos, .1);
    }
  }
}
function clearCaps() { for (const c of CAPS) { scene.remove(c.g); for (const p of c.parts) if (p.spr) scene.remove(p.spr) } CAPS.length = 0; clearFS() }
