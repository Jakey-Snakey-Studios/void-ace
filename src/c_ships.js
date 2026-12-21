
// ================= ship types =================
// spd m/s, trn rad/s, sh shields, hp hull, dmg per bolt, rof seconds between shots, mis missile charges
const SHIPS = {
  striker: { name: 'Striker', cls: 'Interceptor', model: 'Striker', tex: 'striker_blue', len: 13, spd: 120, trn: 1.9, sh: 100, hp: 120, dmg: 10, rof: .11, mis: 2, price: 0, blurb: 'Quick, forgiving starter fighter with twin wing cannons.' },
  bob: { name: 'Hornet', cls: 'Light Fighter', model: 'Bob', tex: 'bob_orange', len: 11, spd: 128, trn: 2.15, sh: 80, hp: 95, dmg: 9, rof: .09, mis: 2, price: 4500, blurb: 'Light and twitchy. Turns inside almost anything.' },
  dispatcher: { name: 'Dart', cls: 'Interceptor', model: 'Dispatcher', tex: 'dispatcher_purple', len: 14, spd: 148, trn: 2.2, sh: 90, hp: 100, dmg: 10, rof: .09, mis: 2, price: 9000, blurb: 'Fastest hull in the yard. Great for chasing bounties.' },
  challenger: { name: 'Challenger', cls: 'Fighter', model: 'Challenger', tex: 'challenger_green', len: 15, spd: 118, trn: 1.8, sh: 150, hp: 160, dmg: 12, rof: .11, mis: 3, price: 13000, blurb: 'Balanced line fighter with a heavier shield.' },
  spitfire: { name: 'Spitfire', cls: 'Heavy Fighter', model: 'Spitfire', tex: 'spitfire_red', len: 14, spd: 108, trn: 1.6, sh: 180, hp: 220, dmg: 14, rof: .12, mis: 3, price: 18000, blurb: 'Four engine pods and armour to soak up a dogfight.' },
  executioner: { name: 'Executioner', cls: 'Assault Fighter', model: 'Executioner', tex: 'executioner_blue', len: 15, spd: 114, trn: 1.7, sh: 170, hp: 190, dmg: 16, rof: .12, mis: 3, price: 23000, blurb: 'Long cannons with real punch. Built for fleet assaults.' },
  omen: { name: 'Omen', cls: 'Bomber', model: 'Omen', tex: 'omen_orange', len: 17, spd: 98, trn: 1.4, sh: 220, hp: 280, dmg: 20, rof: .17, mis: 5, price: 27000, blurb: 'Slow, tough and carries five missiles. Capital ship killer.' },
  pancake: { name: 'Halo', cls: 'Gunship', model: 'Pancake', tex: 'pancake_orange', len: 15, spd: 94, trn: 1.35, sh: 280, hp: 300, dmg: 15, rof: .1, mis: 3, price: 31000, blurb: 'A flying shield disc with a fast-firing gun.' },
  zenith: { name: 'Zenith', cls: 'Elite Interceptor', model: 'Zenith', tex: 'zenith_red', len: 15, spd: 152, trn: 2.25, sh: 160, hp: 160, dmg: 14, rof: .09, mis: 3, price: 39000, blurb: 'Ring-winged ace ship. Fast, agile and hits hard.' },
  corsair: { name: 'Corsair', cls: 'Raider', model: 'Corsair', own: 1, len: 15, spd: 132, trn: 1.95, sh: 120, hp: 140, dmg: 11, rof: .1, mis: 2, price: 11000, blurb: 'A long black raider hull. Pirates love its speed.' },
  delta: { name: 'Delta', cls: 'Racer', model: 'Delta', own: 1, len: 13, spd: 160, trn: 2.3, sh: 110, hp: 110, dmg: 11, rof: .085, mis: 2, price: 16000, blurb: 'A red racing hull with a flame-yellow nose. Nothing in the yard is quicker.' },
  reaper: { name: 'Reaper', cls: 'Heavy Fighter', model: 'Reaper', own: 1, len: 15, spd: 114, trn: 1.75, sh: 200, hp: 230, dmg: 16, rof: .12, mis: 3, price: 21000, blurb: 'Black and orange gunfighter with forward fins. Hits hard, takes a beating.' },
  wraith: { name: 'Wraith', cls: 'Stealth Fighter', model: 'Wraith', own: 1, len: 14, spd: 142, trn: 2.1, sh: 150, hp: 150, dmg: 14, rof: .1, mis: 3, price: 34000, blurb: 'A matte-black flying wing. Dominion aces fly these.' },
  northstar: { name: 'Northstar', cls: 'Elite Fighter', model: 'Northstar', own: 1, len: 16, spd: 138, trn: 2.0, sh: 230, hp: 220, dmg: 16, rof: .1, mis: 4, price: 44000, blurb: 'Coalition top-line fighter: twin wing pods and four cannons.' },
  insurgent: { name: 'Insurgent', cls: 'Heavy Gunship', model: 'Insurgent', tex: 'insurgent_blue', len: 18, spd: 102, trn: 1.45, sh: 320, hp: 360, dmg: 18, rof: .11, mis: 4, price: 49000, blurb: 'A flying fortress with heavy guns.' },
  marauder: { name: 'Marauder', cls: 'Heavy Raider', model: 'Marauder', own: 1, len: 16, spd: 112, trn: 1.65, sh: 190, hp: 250, dmg: 15, rof: .12, mis: 4, price: 24000, blurb: 'A rust-red pirate brawler with rocket pods on both flanks. Pirate-built, never sold.' }, // enemy only (Meshy model, Dec 12); not in SHIP_ORDER
  lancer: { name: 'Lancer', cls: 'Strike Fighter', model: 'Lancer', own: 1, len: 18, spd: 134, trn: 1.85, sh: 280, hp: 280, dmg: 19, rof: .1, mis: 4, price: 58000, blurb: 'Long white strike ship with twin prong cannons. The best fighter money can buy.' },
};
for (const k in SHIPS) SHIPS[k].price *= PR; // ships cost real money
const SHIP_ORDER = ['striker', 'bob', 'corsair', 'dispatcher', 'challenger', 'delta', 'spitfire', 'reaper', 'executioner', 'omen', 'pancake', 'wraith', 'zenith', 'northstar', 'insurgent', 'lancer'];
// AI factions
const FAC = {
  coal: { name: 'Coalition', team: 0, col: 0x47d7ff, laser: [.35, 1, .55], ships: [['striker', 'striker_blue'], ['executioner', 'executioner_blue'], ['challenger', 'challenger_green'], ['northstar'], ['delta']] },
  pir: { name: 'Pirate', team: 1, col: 0xff5a4a, laser: [1, .3, .2], ships: [['bob', 'bob_orange'], ['spitfire', 'spitfire_red'], ['omen', 'omen_orange'], ['dispatcher', 'dispatcher_purple'], ['reaper'], ['corsair'], ['corsair'], ['marauder']] },
  dom: { name: 'Dominion', team: 1, col: 0xff3a5a, laser: [1, .2, .25], ships: [['zenith', 'zenith_red'], ['insurgent', 'insurgent_red'], ['spitfire', 'spitfire_red'], ['wraith'], ['wraith']] },
  trd: { name: 'Trader', team: 2, col: 0xd0d8e0, laser: [1, 1, .5], ships: [['pancake', 'pancake_orange'], ['bob', 'bob_orange']] },
};
const PLAYER_LASER = [.2, .7, 1];
// combat pace: ship speed, turning and laser speed scale (slower, more readable dogfights)
const PACE = { spd: .8, trn: .85 }, BOLT_V = 760;
// (Jacob, Dec 13: "shorten the shooting range, I think it should be within hundreds of feet not kms") fighter guns reach 400 m (about
// 1,300 ft); they reached about 1.5 km. Station and warship guns, which fire with no owner ship, keep their long reach
// (Jacob, Dec 16: "Add 200m of range on all weapons") guns 400 -> 600 m for everyone (the Auto-Turret and Auto Aim follow); missiles and the Drilling Laser also reach 200 m further
const GUN_RANGE = 600;

// ----- model prep -----
const SHIPMAT = {};
// ----- one fleet finish (Jacob: "All the ships need a texture and shading pass to make sure they are all the same") -----
// Every fighter, from the flat-painted kit ships to the Sketchfab and Meshy hulls, gets the same detail layer: a tile baked in Blender
// (tex/fleet_detail: R panel seams, G per-panel tone, B per-panel roughness), projected from three sides in the ship's own frame at a
// fixed size in metres (one tile every 3.6 m), so the seams line up the same way on every hull. The seams fade out once they would be
// smaller than a pixel, so far ships never shimmer (the 0.12.3 plating rework did).
const FLEET = { tex: { value: null } };
function fleetGLSL(sh) {
  sh.uniforms.fleetTex = FLEET.tex;
  sh.vertexShader = 'varying vec3 vFP; varying vec3 vFN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFP = position * length(modelMatrix[0].xyz); vFN = normal;');
  sh.fragmentShader = 'uniform sampler2D fleetTex; varying vec3 vFP; varying vec3 vFN;\n' + sh.fragmentShader
    .replace('#include <map_fragment>', '#include <map_fragment>\n vec3 fW = pow(abs(normalize(vFN)), vec3(4.)); fW /= fW.x + fW.y + fW.z; vec3 fq = vFP * .28;\n vec3 fD = texture2D(fleetTex, fq.zy).rgb * fW.x + texture2D(fleetTex, fq.xz).rgb * fW.y + texture2D(fleetTex, fq.xy).rgb * fW.z;\n float fFade = 1. - smoothstep(.012, .04, length(fwidth(fq)));\n diffuseColor.rgb *= (1. - fD.r * .32 * fFade) * mix(.94, 1.06, fD.g);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * mix(.88, 1.12, fD.b), .1, 1.);');
}
function fleetFinish(m) { if (!m || m.userData.fleet) return m; m.userData.fleet = 1; const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); fleetGLSL(sh) }; const k = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null; m.customProgramCacheKey = () => (k ? k() : '') + '|fleet'; return m }
// panel detail from the paint itself: a normal map from the texture's brightness (panel lines and plates catch the light)
// and a roughness map (light paint is glossy, dark metal is rough)
function detailMaps(img) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
  const src = x.getImageData(0, 0, S, S).data, L = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) L[i] = (src[i * 4] * .3 + src[i * 4 + 1] * .59 + src[i * 4 + 2] * .11) / 255;
  const n = x.createImageData(S, S), r = x.createImageData(S, S), k = 2.6;
  for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) {
    const at = (a, b) => L[((y + b + S) % S) * S + ((X + a + S) % S)];
    const dx = (at(1, -1) + 2 * at(1, 0) + at(1, 1)) - (at(-1, -1) + 2 * at(-1, 0) + at(-1, 1)), dy = (at(-1, 1) + 2 * at(0, 1) + at(1, 1)) - (at(-1, -1) + 2 * at(0, -1) + at(1, -1));
    let nx = -dx * k, ny = dy * k, nz = 1; const l = M.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * S + X) * 4; n.data[i] = (nx * .5 + .5) * 255; n.data[i + 1] = (ny * .5 + .5) * 255; n.data[i + 2] = (nz * .5 + .5) * 255; n.data[i + 3] = 255;
    const lum = L[y * S + X], ro = clamp(.78 - lum * .55 + (M.abs(dx) + M.abs(dy)) * .4, .18, .95) * 255; r.data[i] = r.data[i + 1] = r.data[i + 2] = ro; r.data[i + 3] = 255;
  }
  const mk = (d, s2 = S) => { let cc = document.createElement('canvas'); cc.width = cc.height = S; cc.getContext('2d').putImageData(d, 0, 0); if (s2 < S) { const c2 = document.createElement('canvas'); c2.width = c2.height = s2; const x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(cc, 0, 0, s2, s2); cc = c2 } const t = new THREE.CanvasTexture(cc); t.flipY = false; t.anisotropy = 4; return t };
  return { n: mk(n), r: mk(r, DETCAP < S ? DETCAP : S) }; // the shine map changes slowly across a hull, so phones and tablets keep it at 256 (1 MB less per paint scheme); the bump map keeps 512
}
const RIM = { value: new THREE.Color(.4, .7, 1) };
function shipMat(tex, det = .16, cap = 0) {
  const key = tex + (cap ? '_cap' + det.toFixed(3) : ''); if (SHIPMAT[key]) return SHIPMAT[key];
  const t = TEX[tex], dm = t.image ? detailMaps(t.image) : null;
  const m = new THREE.MeshPhysicalMaterial({ map: t, metalness: .42, roughness: 1, roughnessMap: dm && dm.r, normalMap: dm && dm.n, normalScale: new THREE.Vector2(.9, .9), clearcoat: .35, clearcoatRoughness: .28, envMapIntensity: 1.05, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .02 });
  // rim light: a thin glow of nebula colour around the silhouette so ships pop off the background
  // hull detail: a tiled plating texture projected onto the model from three sides (no UVs needed), used as
  // fine bump, a little colour variation and roughness, so the flat palette paint reads as panelled metal
  m.onBeforeCompile = sh => {
    sh.uniforms.rimCol = RIM; sh.uniforms.detTex = { value: TEX.plates_c }; sh.uniforms.detScale = { value: det }; sh.uniforms.detAmp = { value: cap ? .1 : .35 }; sh.uniforms.rimK = { value: cap ? .1 : 0 }; // (Dec 13) fighters: no blue rim (it tinted every Quaternius ship blue; the Sketchfab ships never had it). The rest of 0.12.2's
    // shading is kept as it was: the 0.12.3 rework of gloss, bumps and plating made hulls shimmer in squares under lights and was taken back out
    sh.vertexShader = 'varying vec3 vOP; varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vON = normal;');
    sh.fragmentShader = 'uniform vec3 rimCol; uniform sampler2D detTex; uniform float detScale, detAmp, rimK; varying vec3 vOP; varying vec3 vON;\n' +
      'float detH(){ vec3 w = pow(abs(normalize(vON)), vec3(4.)); w /= (w.x + w.y + w.z); vec3 p = vOP * detScale;' +
      ' float a = dot(texture2D(detTex, p.yz).rgb, vec3(.33)), b = dot(texture2D(detTex, p.xz).rgb, vec3(.33)), c = dot(texture2D(detTex, p.xy).rgb, vec3(.33)); return a * w.x + b * w.y + c * w.z; }\n' +
      sh.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n float dH = detH(); diffuseColor.rgb *= mix(.9, 1.05, smoothstep(.25, .65, dH));')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * mix(1.1, .88, dH), .12, 1.);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(dH), hy = dFdy(dH); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 grad = sign(det) * (hx * r1 + hy * r2) * detAmp; normal = normalize(abs(det) * normal - grad); }')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rimF = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);\n totalEmissiveRadiance += rimCol * rimF * rimK;' + (cap ? `\n { vec3 an = abs(normalize(vON)); float sideF = smoothstep(.72, .9, an.x / (an.x + an.y + an.z) * 1.6);` +
          ` vec2 q = vOP.zy * detScale * vec2(6., 9.); vec2 cl = floor(q), fq = fract(q); float sgn = step(0., vON.x);` +
          ` float rs = fract(sin(dot(vec3(floor(cl.x / 7.), cl.y, sgn), vec3(12.9898, 78.233, 37.719))) * 43758.5453);` +
          ` float rw = fract(sin(dot(cl + sgn * 17., vec2(39.3468, 11.135))) * 43758.5453);` +
          ` float lit = step(.7, rs) * step(.16, rw) * step(fract(cl.y * .5), .1);` +
          ` float win = smoothstep(.26, .34, fq.x) * smoothstep(.74, .66, fq.x) * smoothstep(.28, .38, fq.y) * smoothstep(.72, .62, fq.y);` +
          ` float fw = max(fwidth(q.x), fwidth(q.y)); float pat = mix(win * lit, .3 * .84 * .4 * .3, smoothstep(.3, .9, fw));` +
          ` vec3 wc = mix(vec3(1., .76, .48), vec3(.5, .82, 1.), step(.92, rw));` +
          ` totalEmissiveRadiance += wc * pat * sideF * 1.7 * smoothstep(60., 260., length(vViewPosition)); }` /* windows fade out up close: low over a deck they grew into pale squares */ : ''));
  };
  if (!cap) fleetFinish(m);
  if (cap) { m.metalness = .5; m.envMapIntensity = 1.6; m.clearcoat = .25; m.clearcoatRoughness = .35; m.emissiveIntensity = .09; m.normalScale.set(.7, .7) } // big hulls: brighter, cleaner plating that still catches the light
  return SHIPMAT[key] = m;
}
// engine nozzles per model, measured from rear renders: [x, y, z] as fractions of width, height, length, and nozzle radius as a fraction of width
const ENG = {"Marauder":[[0.16,0.11,-0.48,0.1],[-0.16,0.11,-0.48,0.1],[0.24,-0.15,-0.47,0.07],[-0.24,-0.15,-0.47,0.07]],"Bob":[[0.1,-0.15,-0.283,0.05],[-0.1,-0.15,-0.283,0.05]],"Challenger":[[0,-0.05,-0.491,0.07]],"Corsair":[[0.05,0.1,-0.496,0.025],[-0.05,0.1,-0.495,0.025],[0.05,-0.4,-0.496,0.025],[-0.05,-0.4,-0.495,0.025]],"Delta":[[0.1,0.03,-0.463,0.045],[-0.1,0.03,-0.463,0.045],[0.33,0.13,-0.446,0.04],[-0.33,0.13,-0.446,0.04],[0.39,-0.12,-0.447,0.04],[-0.39,-0.12,-0.447,0.04]],"Dispatcher":[[0.06,-0.08,-0.437,0.045],[-0.06,-0.08,-0.437,0.045]],"Executioner":[[0.1,0.0,-0.478,0.05],[-0.1,0.0,-0.478,0.05],[0.46,0.03,-0.5,0.045],[-0.46,0.03,-0.5,0.045]],"Insurgent":[[0.13,-0.07,-0.442,0.07],[-0.13,-0.07,-0.442,0.07],[0.46,-0.25,-0.41,0.045],[-0.46,-0.25,-0.41,0.045]],"Lancer":[[0.09,-0.1,-0.439,0.045],[-0.09,-0.1,-0.437,0.045]],"Northstar":[[0,-0.05,-0.5,0.05]],"Omen":[[0,-0.25,-0.44,0.06]],"Pancake":[[0.05,-0.1,-0.441,0.04],[-0.05,-0.1,-0.441,0.04]],"Reaper":[[0.11,-0.02,-0.496,0.04],[-0.11,-0.02,-0.496,0.04]],"Spitfire":[[0.42,0.27,-0.386,0.06],[-0.42,0.27,-0.386,0.06],[0.42,-0.27,-0.381,0.06],[-0.42,-0.27,-0.381,0.06]],"Striker":[[0,0.1,-0.472,0.05],[0.27,-0.1,-0.353,0.04],[-0.27,-0.1,-0.353,0.04]],"Wraith":[[0.05,0,-0.375,0.03],[-0.05,0,-0.375,0.03]],"Zenith":[[0.17,-0.03,-0.482,0.055],[-0.17,-0.03,-0.482,0.055]]};
const SHIPS_BY_MODEL = {}; for (const k in SHIPS) SHIPS_BY_MODEL[SHIPS[k].model] = SHIPS[k];
const PROTO = {}; // per model: normalised group + geometry info
function prepModel(key, len) {
  const src = MODELS['ship_' + key]; const g = src.clone(true);
  const b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), s = b.getSize(V3());
  const k = len / s.z; g.position.sub(c).multiplyScalar(k); g.scale.setScalar(k);
  if (SHIPS_BY_MODEL[key] && SHIPS_BY_MODEL[key].own) g.traverse(o => { if (o.isMesh) { const mt = o.material = o.material.clone(); mt.envMapIntensity = 1.05; mt.roughness = clamp(mt.roughness, .3, .9); fleetFinish(mt); if (key === 'Marauder') { mt.roughness = 1.9; mt.envMapIntensity = .8 } /* Meshy paint: its gloss turned flat plates white under the sun */ if (mt.emissiveMap) mt.emissiveIntensity = M.max(mt.emissiveIntensity, 1.5) } }); // a model with its own painted materials (Sketchfab ships)
  const wrap = new THREE.Group(); wrap.add(g);
  PROTO[key + len] = { g: wrap, w: s.x * k, h: s.y * k, l: len };
  return PROTO[key + len];
}
// per-model brightness, measured from renders under the same light: each ship is pulled halfway to the fleet median, so a white hull
// no longer glares next to a near-black one, but paint colours still differ (Dec 13 2026 finish pass)
const FLEET_B = {Striker: 0.83, Bob: 0.96, Dispatcher: 1.06, Challenger: 0.92, Spitfire: 1.4, Executioner: 1.0, Omen: 0.94, Pancake: 1.1, Zenith: 1.27, Corsair: 0.65, Delta: 1.4, Reaper: 1.35, Wraith: 1.0, Northstar: 0.88, Insurgent: 0.97, Marauder: 1.31, Lancer: 0.65};
function fleetBright(m, model) { const f = FLEET_B[model]; if (!f) return; m.traverse(o => { if (!o.isMesh) return; for (const mt of [].concat(o.material)) if (mt && mt.userData.fleet && !mt.userData.fb) { mt.userData.fb = f; mt.color.multiplyScalar(f) } }) }
function shipMesh(def, tex) {
  const p = PROTO[def.model + def.len] || prepModel(def.model, def.len);
  const m = p.g.clone(true);
  if (!def.own) { const mat = shipMat(tex); m.traverse(o => { if (o.isMesh) { o.material = mat } }) }
  fleetBright(m, def.model);
  return { m, w: p.w, h: p.h, l: p.l };
}

// ----- turret paint: every turret wears the paint of the hull it sits on (Jacob, Dec 10: "it always needs to be the same colours as the ship") -----
// the colour is read from the ship's own texture at the exact spot the turret is bolted to; "Light" parts get it, "Dark" parts a deeper shade
const _pxc = {};
function texPx(t, u, v) {
  const im = t && t.image; if (!im || !im.width) return null;
  let c = _pxc[t.uuid];
  if (!c) { const cv = document.createElement('canvas'); cv.width = M.min(256, im.width); cv.height = M.min(256, im.height); const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, cv.width, cv.height); c = _pxc[t.uuid] = { w: cv.width, h: cv.height, d: x.getImageData(0, 0, cv.width, cv.height).data } }
  u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1; const X = M.min(c.w - 1, u * c.w | 0), Y = M.min(c.h - 1, (t.flipY ? 1 - v : v) * c.h | 0), i = (Y * c.w + X) * 4;
  return new THREE.Color().setRGB(c.d[i] / 255, c.d[i + 1] / 255, c.d[i + 2] / 255, THREE.SRGBColorSpace);
}
function hullCol(hit) {
  if (!hit) return null; let mt = hit.object.material; if (Array.isArray(mt)) mt = mt[hit.face && hit.face.materialIndex || 0];
  const col = (mt.color ? mt.color.clone() : new THREE.Color(1, 1, 1)), px = mt.map && hit.uv ? texPx(mt.map, hit.uv.x, hit.uv.y) : null; if (px) col.multiply(px); return col;
}
// the ship's main paint: the most common colour across the hull, read from many rays fired at it from all round
const _shipCol = new WeakMap(), _rc2 = new THREE.Raycaster();
function shipPaint(hull) {
  if (_shipCol.has(hull)) return _shipCol.get(hull);
  hull.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(hull), c = bb.getCenter(V3()), R = bb.getSize(V3()).length();
  const bins = new Map();
  for (let i = 0; i < 96; i++) {
    const z = 1 - 2 * (i + .5) / 96, r = M.sqrt(1 - z * z), a = i * 2.39996, d = V3(r * M.cos(a), z, r * M.sin(a));
    _rc2.set(c.clone().addScaledVector(d, R), d.clone().negate()); _rc2.far = R * 2;
    const h = _rc2.intersectObject(hull, true).find(h => h.object.isMesh && h.object.visible); const col = hullCol(h); if (!col) continue;
    const hsl = {}; col.getHSL(hsl); if (hsl.l < .06) continue;   // skip black vents and shadows
    const k = (hsl.h * 12 | 0) + '_' + (hsl.s * 4 | 0) + '_' + (hsl.l * 5 | 0), e = bins.get(k) || { n: 0, c: new THREE.Color(0, 0, 0) };
    e.n++; e.c.add(col); bins.set(k, e);
  }
  let best = null; for (const e of bins.values()) if (!best || e.n > best.n) best = e;
  const col = best ? best.c.multiplyScalar(1 / best.n) : null; _shipCol.set(hull, col); return col;
}
function paintTurret(obj, col) {
  if (!col) return;
  const light = new THREE.MeshPhysicalMaterial({ color: col, metalness: .45, roughness: .5, clearcoat: .3, clearcoatRoughness: .3, envMapIntensity: 1.1 });
  const dark = light.clone(); dark.color = col.clone().multiplyScalar(.42); dark.roughness = .6;
  obj.traverse(o => { if (o.isMesh) o.material = (o.material && o.material.name === 'Dark') ? dark : light });
}

// ================= ship entities =================
const SHIPS_LIVE = [];
let PLAYER = null;
let UID = 1;
function spawnShip(o) {
  const def = SHIPS[o.type], dm = o.mul || 1;
  const { m, w, h, l } = shipMesh(def, o.tex || def.tex);
  scene.add(m);
  const s = {
    id: UID++, def, type: o.type, fac: o.fac || 'coal', team: o.team ?? (FAC[o.fac || 'coal'].team), name: o.name || FAC[o.fac || 'coal'].name + ' ' + def.cls,
    m, pos: m.position, q: m.quaternion, vel: V3(), spd: 0, thr: .7, w, h, l, r: M.max(w, l) * .42 + 1,
    sh: def.sh * dm, shMax: def.sh * dm, hp: def.hp * dm, hpMax: def.hp * dm, shT: 0, boost: 1, boosting: false, cool: 0, gunSide: 0,
    misN: def.mis, misT: 0, evadeT: 0, evadeCd: 0, rollV: 0, alive: true, ai: o.ai !== false, player: !!o.player, hitT: 0, lastHitBy: null,
    state: 'patrol', tgt: null, tgtT: 0, wp: o.wp || null, home: o.home || null, breakT: 0, breakDir: V3(), aimErr: V3(), reTgt: 0, skill: o.skill ?? .5, vcap: o.vcap || null, bounty: o.bounty || 0, tag: o.tag || null, escort: o.escort || null, lockT: 0,
    eng: [], guns: [], pr: V3(), pitchV: 0, yawV: 0,
  };
  // engine and gun points (local, model faces +Z)
  const ex = def.model === 'Spitfire' || def.model === 'Executioner' || def.model === 'Omen' || def.model === 'Bob' || def.model === 'Challenger' ? w * .3 : w * .16;
  const en = ENG[def.model];
  if (en) { s.eng = en.map(e => V3(e[0] * w, e[1] * h, e[2] * l - .2)); s.engR = en.map(e => M.max(.35, e[3] * w)) }
  else { s.eng = [V3(ex, 0, -l * .5), V3(-ex, 0, -l * .5)]; s.engR = [M.max(.55, w * .085), M.max(.55, w * .085)] }
  s.guns = [V3(w * .32, -h * .08, l * .3), V3(-w * .32, -h * .08, l * .3)];
  if (o.pos) s.pos.copy(o.pos); if (o.look) m.lookAt(o.look);
  s.vel.copy(FWD).applyQuaternion(s.q).multiplyScalar(def.spd * .6);
  SHIPS_LIVE.push(s);
  return s;
}
function removeShip(s) { s.alive = false; scene.remove(s.m); const i = SHIPS_LIVE.indexOf(s); if (i >= 0) SHIPS_LIVE.splice(i, 1) }
function fwdOf(s, out = _v4) { return out.copy(FWD).applyQuaternion(s.q) }

// ----- flight model: arcade, a little drift, banks into turns -----
function fly(s, pitch, yaw, roll, thr, boost, dt, levelUp) {
  const d = s.def, t = d.trn * (s.player ? 1 : PACE.trn) * (1 + SAVE.upg.eng * .04 * (s.player ? 1 : 0)) * (s.boosting ? .82 : 1);
  // smoothed rates (gives weight to the controls)
  const k = 1 - M.exp(-dt * (s.player ? (DEV === 'mouse' ? 9 : 6) : 3.4)), kr = 1 - M.exp(-dt * (s.player ? 4 : 2.6));
  s.pitchV += (pitch * t - s.pitchV) * k; s.yawV += (yaw * t * .85 - s.yawV) * k;
  let rl = roll * 1.9;
  // bank into yaw and gently level out toward the system plane when not rolling by hand
  if (levelUp !== false && !roll) {
    const up = _v1.copy(UP).applyQuaternion(s.q), rt = _v2.copy(RIGHT).applyQuaternion(s.q), fw = _v3.copy(FWD).applyQuaternion(s.q);
    const bankNow = M.atan2(-rt.y, up.y), want = yaw * .65;
    const lv = M.abs(fw.y) < .85 ? 1 : 0;
    rl = clamp((want - bankNow) * 1.6 * lv, -1.5, 1.5);
  }
  s.rollV += (rl - s.rollV) * kr;
  // (Jacob, Dec 13: "make it less motion its making me sick") evade is a quick sidestep now, not a full barrel roll: the ship slides
  // about 70 m sideways in 0.6 s, banking up to about 28 degrees into the slide and back level (was a 380-degree roll in 1 s)
  // (Jacob, Dec 13: "I liked the roll, just not the jerky camera") a full 360 barrel roll again, easing in and out; the camera stays level (updCam)
  if (s.evadeT > 0) { const u = 1 - M.min(1, s.evadeT / EVADE_T), sd = s.evadeDir || 1; s.rollV = sd * (2 * M.PI * EVADE_ROLLS / EVADE_T) * (1 - M.cos(2 * M.PI * u)); if (s.player) s.evRoll = (s.evRoll || 0) + s.rollV * dt; _v4.copy(RIGHT).applyQuaternion(s.q).multiplyScalar(sd * M.sin(M.PI * u) * 85 * dt); s.pos.add(_v4); if (s.player) (s.evStep || (s.evStep = V3())).add(_v4) } // sidestep about 46 m
  _e1.set(-s.pitchV * dt, -s.yawV * dt, s.rollV * dt, 'XYZ'); _q1.setFromEuler(_e1); s.q.multiply(_q1).normalize();
  // speed
  let top = d.spd * PACE.spd * (1 + (s.player ? SAVE.upg.eng * .05 + modPct('eng') : 0));
  if (s.vcap) top = s.vcap;
  let want = top * thr;
  s.boosting = false;
  // run the tank dry and the booster locks until it has refilled a third AND you've let go: no stuttering on/off while the button is held
  if (s.boost <= .005) s.boostLock = true;
  if (s.boostLock && s.boost >= .33 && !boost) s.boostLock = false;
  if (boost && !s.boostLock) { want = top * (s.player ? 2.15 : 1.7); s.boosting = true; s.boost = M.max(0, s.boost - dt * (s.player ? .19 : .28) / (s.player ? 1 + perk('brn') * .15 : 1)) } else s.boost = M.min(1, s.boost + dt * (s.boostLock ? .16 : s.player ? .17 : .14));
  /* (Jacob, Dec 20: "increase the amount of boost and its speed, more punchy in combat") the player's boost now hits 2.15x top speed (was 1.7x), kicks in within about a quarter second (was about a second), lasts about 5.3 s on a full tank (was 3.6 s) and refills a little faster */
  if (s.cruise > 0) want = s.cruiseSpd;
  s.spd += (want - s.spd) * (1 - M.exp(-dt * (want > s.spd ? (s.cruise > 0 ? .9 : s.boosting && s.player ? 4.2 : 1.1) : s.player && s.spd > top * 1.05 && s.cruise <= 0 ? 2.2 : 1.4)));
  const fw = fwdOf(s, _v3);
  if (s.player && GAME.plFall) { planetFallStep(s, dt); return } /* caught by a planet: gravity owns the ship (f_game.js) */
  // drift: velocity chases the nose
  s.vel.lerp(_v2.copy(fw).multiplyScalar(s.spd), 1 - M.exp(-dt * 2.1));
  // (Dec 11) planets are solid. Nothing used to stop a ship flying into one and out the far side. In a band just above the air (1.06 to 1.12 planet radii from the centre)
  // the ship's speed toward the ground is bled away, all of it at the bottom of the band, so every ship levels off and skims along the top of the air instead.
  const pl = CUR && CUR.sys && CUR.sys.planet;
  if (pl && !s.player) { /* (Dec 20) the player is no longer held up: flying too low now ends in a fall (updPlanet in f_game.js) */
    const d = s.pos.distanceTo(pl.pos), top = pl.r * PL_TOP;
    if (d < top && d > 1) {
      const lo = pl.r * PL_FLOOR, k = M.min(1, (top - d) / (top - lo)); _v2.copy(s.pos).sub(pl.pos).divideScalar(d);
      const vn = s.vel.dot(_v2); if (vn < 0) s.vel.addScaledVector(_v2, -vn * k);
      if (d < lo) s.pos.copy(pl.pos).addScaledVector(_v2, lo);
      s.plWarn = k;
    } else s.plWarn = 0;
  }
  s.pos.addScaledVector(s.vel, dt);
}

// steer toward a world point; returns desired inputs
function steer(s, target, out) {
  _v1.copy(target).sub(s.pos); const dist = _v1.length(); _v1.divideScalar(dist || 1);
  _q2.copy(s.q).invert(); _v1.applyQuaternion(_q2); // local: +Z ahead, -X right, +Y up
  out.yaw = clamp(-M.atan2(_v1.x, _v1.z) * 2.2, -1, 1);
  out.pitch = clamp(M.atan2(_v1.y, M.hypot(_v1.x, _v1.z)) * 2.4, -1, 1);
  out.dot = _v1.z; out.dist = dist;
  return out;
}

// ================= bolts (lasers) =================
const BOLT_MAX = 700;
// (Jacob, Dec 13: "are those beams the best we can do? too chunky? too bright?") slimmer and a little dimmer: core .38 -> .24 m radius,
// glow sleeve 1.15 -> .75 m, brightness 5 -> 3.4 (yours) and 4.4 -> 3 (theirs), and far bolts swell at most 1.6x (was 3x; guns reach 400 m now)
const boltGeo = new THREE.CylinderGeometry(.24, .24, 26, 10, 1, true); boltGeo.rotateX(M.PI / 2);
// lasers: white-hot core, coloured rim, bright head and a tail that fades out (a tracer, not a stick)
const BOLT_VS = `varying vec3 vN, vV, vC; varying float vY;
  void main(){ mat4 mm = modelMatrix * instanceMatrix; vec4 wp = mm * vec4(position, 1.); vN = normalize(mat3(mm) * normal); vV = normalize(cameraPosition - wp.xyz); vY = uv.y;
    #ifdef USE_INSTANCING_COLOR
    vC = instanceColor;
    #else
    vC = vec3(1.);
    #endif
    gl_Position = projectionMatrix * viewMatrix * wp; }`;
const boltMat = new THREE.ShaderMaterial({ vertexShader: BOLT_VS, fragmentShader: `varying vec3 vN, vV, vC; varying float vY;
  void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float core = smoothstep(.72, .98, f); float along = smoothstep(0., .55, vY) * (.35 + .65 * vY);
    vec3 c = mix(vC * 1.6, vec3(2.), core * .4); float a = (.6 + .4 * core) * along; gl_FragColor = vec4(c * a, a); }`,
  toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const boltIM = new THREE.InstancedMesh(boltGeo, boltMat, BOLT_MAX); boltIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); boltIM.frustumCulled = false;
boltIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BOLT_MAX * 3), 3); boltIM.count = 0; scene.add(boltIM);
const haloGeo = new THREE.CylinderGeometry(.75, .75, 28, 12, 1, true); haloGeo.rotateX(M.PI / 2); // open-ended: closed caps read as glowing discs ("bubbles") on bolts flying away from you
const haloIM = new THREE.InstancedMesh(haloGeo, new THREE.ShaderMaterial({ vertexShader: BOLT_VS, fragmentShader: `varying vec3 vN, vV, vC; varying float vY;
  void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2) * smoothstep(0., .6, vY) * (.3 + .7 * vY) * .55; gl_FragColor = vec4(vC * a, a); }`,
  toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), BOLT_MAX);
haloIM.instanceMatrix = boltIM.instanceMatrix; haloIM.instanceColor = boltIM.instanceColor; haloIM.frustumCulled = false; haloIM.count = 0; scene.add(haloIM);
const BOLTS = [];
function fireBolt(pos, dir, spd, team, dmg, owner, col, big) {
  if (BOLTS.length >= BOLT_MAX) BOLTS.shift();
  const b = { p: pos.clone(), d: dir.clone().normalize(), v: spd, life: owner ? GUN_RANGE / spd : 1.7, team, dmg, owner, c: col, big: big || 1 }; BOLTS.push(b); return b;
}
const _seg = V3();
// returns t along segment of first hit with sphere, or -1
function segSphere(p, d, len, c, r) {
  _seg.copy(p).sub(c); const b = _seg.dot(d), cc = _seg.lengthSq() - r * r; if (cc > 0 && b > 0) return -1;
  const disc = b * b - cc; if (disc < 0) return -1; const t = -b - M.sqrt(disc); if (t > len) return -1; return t < 0 ? 0 : t;
}
function updBolts(dt) {
  let n = 0; const col = boltIM.instanceColor.array;
  for (let i = BOLTS.length - 1; i >= 0; i--) {
    const b = BOLTS[i]; b.life -= dt; const step = b.v * dt;
    let hit = false;
    if (b.life <= 0) { BOLTS.splice(i, 1); continue }
    // ships
    for (let j = 0; j < SHIPS_LIVE.length && !hit && !b.ghost; j++) {
      const s = SHIPS_LIVE[j]; if (s.team === b.team || s === b.owner || !s.alive) continue;
      if (b.team !== 0 && s.team === 2 && b.owner && !b.owner.hostileTrd) continue;
      const t = segSphere(b.p, b.d, step, s.pos, s.r * (s.player ? .8 : b.owner && b.owner.player ? 1.45 : 1.15));
      if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); damageShip(s, b.ion ? b.dmg * (s.sh > 0 ? b.ion[0] : b.ion[1]) : b.dmg, b.owner, _v2); if (b.knock && s.alive) { s.vel.addScaledVector(b.d, 40); _q1.setFromEuler(_e1.set(rnd(-.12, .12), rnd(-.12, .12), rnd(-.2, .2))); s.q.multiply(_q1) } hit = true }
    }
    // capital ship parts and station turrets
    if (!hit && !b.ghost) hit = capHit(b, step);
    if (!hit && !b.ghost) hit = stnGunHit(b, step);
    if (!hit) hit = baseBolt(b, step);
    // obstacles (stations, gates, big rocks)
    if (!hit) for (let j = 0; j < OBST.length; j++) {
      const o = OBST[j]; if (o.ring || (b.stn && !o.rock)) continue; // station guns fire clear of their own hull if (o.rock && (o.rock.gone || (o.r < 25 && !(b.owner && b.owner.player)))) continue;
      if (M.abs(o.pos.x - b.p.x) > o.r + step || M.abs(o.pos.z - b.p.z) > o.r + step) continue;
      const t = segSphere(b.p, b.d, step, o.pos, o.r * .9); if (t >= 0) { _v2.copy(b.p).addScaledVector(b.d, t); if (o.rock) rockHit(o, b.dmg * (b.mine || 1), b.owner, _v2); else sparks(_v2, b.c, 6); hit = true; break }
    }
    if (hit) { BOLTS.splice(i, 1); continue }
    b.p.addScaledVector(b.d, step);
  }
  for (const b of BOLTS) {
    if (n >= BOLT_MAX) break;
    // bolts thicken with distance so far shots still read as bright streaks (Battlefront-style), length stays
    const wd = b.big * M.min(1.6, M.max(1, M.sqrt(b.p.distanceTo(cam.position) / 320)));
    _q1.setFromUnitVectors(FWD, b.d); _m1.compose(b.p, _q1, _v1.set(wd, wd, b.big));
    boltIM.setMatrixAt(n, _m1); const g = b.owner && b.owner.player ? 3.4 : 3; col[n * 3] = b.c[0] * g; col[n * 3 + 1] = b.c[1] * g; col[n * 3 + 2] = b.c[2] * g; n++;
  }
  boltIM.count = haloIM.count = n; boltIM.instanceMatrix.needsUpdate = true; boltIM.instanceColor.needsUpdate = true;
}

function shoot(s, aimAt) {
  const d = s.def, dm = s.player ? d.dmg * (1 + SAVE.upg.gun * .15 + modPct('gun') + perk('gun') * .06) : d.dmg * (s.fac === 'dom' ? .75 : .6) * DIFF().dmg;
  const g = s.guns[s.gunSide = 1 - s.gunSide];
  const p = _v1.copy(g).applyQuaternion(s.q).add(s.pos);
  const dir = _v2;
  if (aimAt) dir.copy(aimAt).sub(p).normalize(); else fwdOf(s, dir);
  if (!s.player) { dir.x += rnd(-1, 1) * s.spread; dir.y += rnd(-1, 1) * s.spread; dir.z += rnd(-1, 1) * s.spread; dir.normalize() }
  const w = s.player ? gunW() : null, wk = s.player ? fitted('gun') || 'pulse' : null;
  const col = s.player ? (w.col || PLAYER_LASER) : FAC[s.fac].laser;
  const ck0 = s.player && cockpitOn(); if (ck0) p.addScaledVector(dir, 22);
  const b = fireBolt(p, dir, (BOLT_V + s.spd) * (w ? w.v : 1), s.team, w ? dm * w.dmg * wmk(wk) : dm, s, col, s.player ? (ck0 ? .8 : 1.25) * (w.big || 1) : 1);
  if (w) { if (w.ion) b.ion = w.ion; if (w.knock) b.knock = 1; if (fitted('util') === 'mlaser') b.mine = 2 + wmk('mlaser') }
  const ck = s.player && cockpitOn();
  if (ck) { flash(p, col, 1.1) } else { flash(p, col, s.player ? 1.6 : 1.5); if (s.player) emit(p, null, .035, .8, 1.3, [.9, .9, .9], .8) }
  if (s.player || p.distanceToSquared(cam.position) < 250000) muzzleFlash(_v3.copy(p).addScaledVector(dir, 4), col);
  if (s.player) { if (w.knock) sfx('cannon', .5, 1.1, null, .1); else sfx('laser', w.snd ? .32 : .42, w.snd || 1, null, .04) } else sfx('elaser', .5, 1, s.pos, .05);
}

// ================= missiles =================
const MISSILES = [];
const misGeo = new THREE.CylinderGeometry(.25, .35, 2.6, 6); misGeo.rotateX(M.PI / 2);
const misMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: .7, roughness: .4 });
function fireMissile(s, tgt) {
  const mt = s.player ? fitted('mis') || 'homing' : 'homing';
  if (mt === 'swarm') { // four mini rockets fan out, then chase
    const base = 90 * (1 + SAVE.upg.mis * .2 + modPct('mis')) * wmk('swarm') * .4;
    if (!tgt) tgt = SHIPS_LIVE.filter(e => e.alive && e.team === 1).sort((a, b) => a.pos.distanceToSquared(s.pos) - b.pos.distanceToSquared(s.pos))[0] || null;
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(misGeo, misMat); m.scale.setScalar(.65); m.position.copy(s.pos).addScaledVector(_v1.set(i % 2 ? 1 : -1, i < 2 ? .4 : -.4, 0).applyQuaternion(s.q), s.w * .35); m.quaternion.copy(s.q).multiply(_q1.setFromEuler(_e1.set(rnd(-.35, .35), rnd(-.5, .5), 0))); scene.add(m); MISSILES.push({ m, tgt, owner: s, team: s.team, v: s.spd + 90, life: 6, dmg: base, lost: false, turn: 3.2, puffS: .6 }) }
    sfx('missile', .5, 1.3); return;
  }
  const m = new THREE.Mesh(misGeo, misMat); m.position.copy(s.pos).addScaledVector(_v1.copy(UP).applyQuaternion(s.q), -s.h * .4); m.quaternion.copy(s.q); scene.add(m);
  const k = { m, tgt, owner: s, team: s.team, v: s.spd + 60, life: 8.5, dmg: s.player ? 90 * (1 + SAVE.upg.mis * .2 + modPct('mis')) * wmk(mt) : 45 * DIFF().dmg, lost: false };
  if (mt === 'torp') { k.torp = true; k.dmg *= 3; k.vmax = 170; k.v = s.spd + 20; k.life = 11.5; k.turn = 1.1; m.scale.setScalar(2.2); k.puffS = 2 }
  MISSILES.push(k);
  sfx('missile', s.player ? .55 : .5, mt === 'torp' ? .65 : 1, s.player ? null : s.pos);
  if (tgt && tgt.player) { sfx('alarm', .6); HUDS.misWarn = 2; say('missile_in'); flareCheck(k) }
}
function updMissiles(dt) {
  for (let i = MISSILES.length - 1; i >= 0; i--) {
    const k = MISSILES[i], m = k.m; k.life -= dt; k.v = M.min(k.vmax || 260, k.v + dt * 130);
    const fw = _v1.copy(FWD).applyQuaternion(m.quaternion);
    const t = k.tgt;
    if (t && t.alive !== false && !k.lost) {
      const tp = t.pos || t.wpos;
      if (t.evadeT > 0) k.lost = true; // evasive roll shakes the lock
      if (t.player && k.owner && !k.owner.player && fw.angleTo(_v2.copy(tp).sub(m.position)) > 1.25) k.lost = true; // a hard break turn past the missile shakes it too, so evade isn't the only answer
      _v2.copy(tp).sub(m.position).normalize();
      const ang = fw.angleTo(_v2), turn = M.min(1, (k.turn || 2.2) * dt / (ang || 1));
      _q1.setFromUnitVectors(fw, _v2); _q2.identity().slerp(_q1, turn); m.quaternion.premultiply(_q2);
      if (m.position.distanceTo(tp) < (t.r || 20) + 4) {
        if (t.isBase) baseHit(t, k.dmg * (k.torp ? 2 : 1), k.owner, m.position); else if (t.pos) damageShip(t, k.dmg, k.owner, m.position); else hitPart(t, k.dmg * (k.torp ? 2 : 1), k.owner, m.position);
        if (k.torp) { boom(m.position, 2.6, true); shockwave(m.position, 1.1, [1.4, .8, .4]); for (const e of [...SHIPS_LIVE]) if (e.alive && e !== t && e.team !== k.team && e.team !== 2 && e.pos.distanceTo(m.position) < 140) damageShip(e, k.dmg * .5, k.owner, e.pos) }
        boom(m.position, 1.2, false); rockSplash(m.position, 70, k.dmg, k.owner); k.life = 0;
      }
    }
    m.position.addScaledVector(fw, k.v * dt);
    if (k.life > 0 && k.owner && k.owner.player && missileRock(k)) { boom(m.position, 1.4, true); rockSplash(m.position, 90, k.dmg * 1.6, k.owner); k.life = 0 }
    puff(_v3.copy(m.position).addScaledVector(fw, -1.6), [1, .7, .35], 3.2 * (k.puffS || 1), .35, 0);
    if (k.life <= 0) { scene.remove(m); MISSILES.splice(i, 1) }
  }
}

// ================= damage =================
const DIFFS = [{ n: 'Easy', dmg: .45, acc: .55, regen: 1.6 }, { n: 'Normal', dmg: .8, acc: 1, regen: 1 }, { n: 'Hard', dmg: 1.15, acc: 1.35, regen: .8 }];
const DIFF = () => DIFFS[SAVE.set.diff];
function damageShip(s, dmg, by, at) {
  if (s.tag === 'tut' && GAME.tut === 1 && !(by && by.player)) return; // the first-flight raiders are yours alone: station guns, beams and patrols cannot take them (Dec 13)
  if (!s.alive) return;
  if (s.player && (GAME.god || GAME.intro)) return;
  if (s.evadeT > 0) dmg *= .5;
  s.hitT = .25; s.shT = s.player ? 2.4 : 2.8; s.lastHitBy = by;
  if (by && by !== s) { s.lastHit = performance.now(); if (by.player) s.provoked = true; if (!s.player && (!s.tgt || M.random() < .5) && by.team !== s.team) s.tgt = by }
  let left = dmg;
  if (s.sh > 0) { const a = M.min(s.sh, left); s.sh -= a; left -= a; sparks(at, [.4, .8, 1], 7); shieldFlash(s, at); sfx('shield', s.player ? .5 : .32, 1, s.player ? null : at, .08); if (s.player) addTrauma(.05) }
  // (Jacob, Dec 13: "show our ship protecting itself and bouncing a bit") every hit shoves the ship away from the impact: velocity chases the nose again
  // within about half a second, so it reads as a bounce. Bigger hits push harder; your own ship takes a bigger kick than the AI's.
  if (at) { _v2.copy(s.pos).sub(at); const L = _v2.length(); if (L > .01) { const kick = M.min(s.player ? 16 : 9, (s.player ? 5 : 3) + dmg / M.max(1, s.hpMax) * 60); s.vel.addScaledVector(_v2.divideScalar(L), kick) }
    if (s.player && left === dmg) { _q1.setFromEuler(_e1.set(rnd(-.03, .03), rnd(-.03, .03), rnd(-.05, .05))); s.q.multiply(_q1) } }
  if (left > 0) {
    s.hp -= left; sparks(at, [1, .7, .3], s.player ? 7 : 12); if (s.player) puff(at, [.6, .28, .08], 1.8, .3, 4); else puff(at, [1, .5, .15], 3.5, .35, 6); // smaller and dimmer on your own ship: it sits right in front of the camera puff(at, [.15, .13, .12], 4, 1, 4);
    // the hit knocks the ship a little
    _q1.setFromEuler(_e1.set(rnd(-.05, .05), rnd(-.05, .05), rnd(-.08, .08))); s.q.multiply(_q1);
    sfx('hull', s.player ? .55 : .3, 1, s.player ? null : at, .08); // (Jacob, Dec 13: "tin ping" on laser impact) recorded impacts at their own pitch; enemy hits were pitched up 25-30%
    if (s.player) { shieldFlash(s, at, true); addTrauma(.1); buzz(10); if (left > s.hpMax * .08 && M.random() < .3) say('hit') }
  }
  const IL = BLIGHTS[bli = (bli + 1) % BLIGHTS.length]; if (IL.t <= 0) { IL.l.position.copy(at); IL.l.color.set(s.sh > 0 ? 0x66ccff : 0xffa050); IL.l.intensity = 450; IL.l.distance = 140; IL.t = .12;
    // your own ship fills the screen, so a light touching its hull washed the whole ship white-gold (Jacob's screenshot, Dec 13): lift it off the hull and dim it
    if (s.player) { IL.l.position.sub(s.pos).setLength(s.l * .9).add(s.pos); IL.l.intensity = 60 } }
  if (s.player) { s.hullT = 6; if (left > 0) HUDS.dmgFlash = .4; else HUDS.shHit = .5 } // shields soak it: a blue flicker; hull hit: the red flash
  if (by && by.player) { HUDS.hitMark = .15 }
  if (s.hp <= 0) killShip(s, by);
}
function killShip(s, by) {
  if (!s.alive) return; s.alive = false;
  boom(s.pos, s.l / 9, true); shockwave(s.pos, s.l / 9, s.team === 1 ? [1, .6, .3] : [.4, .8, 1]);
  for (let i = 0; i < 8; i++) debris(s.pos, s.vel, s.m);
  if (by && by.player) { HUDS.killMark = .5; addTrauma(.12); sfx('kill', .6, rnd(.9, 1.1)) }
  scene.remove(s.m); const i = SHIPS_LIVE.indexOf(s); if (i >= 0) SHIPS_LIVE.splice(i, 1);
  if (s.player) { playerDied(by); return }
  if (s.wing) wingDown(s);
  if (s.team === 1 && PLAYER && PLAYER.alive && s.pos.distanceTo(PLAYER.pos) < 2500 && GAME.mode !== 'title') { lootFor(s); if (s.isAce || (s.fac === 'dom' && M.random() < .015)) { const r = rollWeapon(); if (r) dropPod(s.pos, 'wpn', r) } }
  if (by && by.player) onKill(s);
  if (GAME.onDeath) GAME.onDeath(s, by);
}

// ================= AI pilots =================
const ST = { pitch: 0, yaw: 0, dot: 0, dist: 0 };
function allyCapPart(s) { const c = GAME.battle.foe, up = capShieldsUp(c); let best = null, bd = Infinity; for (const p of c.parts) { if (!p.alive || (up && p.kind !== 'shield') || (p.kind === 'reactor' && !c.rOpen)) continue; const d = p.wpos.distanceToSquared(s.pos); if (d < bd) { bd = d; best = p } } return best }
function nearestFoe(s, range) {
  let best = null, bd = range * range;
  for (const o of SHIPS_LIVE) {
    if (o.team === s.team || !o.alive) continue; if (o.team === 2 && !s.hostileTrd) continue; if (s.team === 2) continue; if (o.player && s.fac === 'pir' && !s.provoked && pirFriendly()) continue;
    let d = o.pos.distanceToSquared(s.pos); if (o.player) d *= .55 / (GAME.aggro || 1); if (d < bd) { bd = d; best = o }
  }
  if (s.siege && (!best || !best.player || bd > 650 * 650)) { const g = siegeTarget(s); if (g) return g } // raiders go for the station's cannons unless you get in their face
  if (!best && s.team === 1 && GAME.capPartsFor) { const p = GAME.capPartsFor(s); if (p) return p }
  // (Dec 13) in a fleet battle about half your wingmen make attack runs on the enemy warship's open weak points, unless a fighter is right on them
  if (s.team === 0 && GAME.battle && GAME.battle.foe && GAME.battle.foe.alive && !GAME.battle.foe.dying) { if (s.capRun === undefined) s.capRun = M.random() < .5; if (s.capRun && (!best || bd > 500 * 500)) { const p = allyCapPart(s); if (p) return p } }
  return best;
}
function aiThink(s, dt) {
  const sk = s.skill * DIFF().acc;
  s.spread = .045 / (.6 + sk);
  s.reTgt -= dt;
  if (s.tgt && (s.tgt.alive === false || (s.tgt.pos ? s.tgt.pos : s.tgt.wpos).distanceTo(s.pos) > 4500)) s.tgt = null;
  if (s.wing) wingThink(s, dt);
  else if (s.reTgt <= 0 && !s.noFight) { s.reTgt = rnd(2.5, 5); const n = nearestFoe(s, s.state === 'patrol' ? 2200 : 3500); if (n && (!s.tgt || M.random() < .4)) s.tgt = n }
  let pitch = 0, yaw = 0, thr = .85, boost = false, fire = false;
  // avoid obstacles directly ahead
  const fw = fwdOf(s, _v4).clone();
  let avoid = null;
  for (const o of OBST) {
    if (o.rock && o.r < 30) continue;
    _v1.copy(o.pos).sub(s.pos); const along = _v1.dot(fw); if (along < 0 || along > 420 + o.r) continue;
    const side = _v1.addScaledVector(fw, -along).length(); if (side < o.r + s.r + 30) { avoid = o; break }
  }
  if (!avoid && GAME.capAvoid) avoid = GAME.capAvoid(s, fw);
  if (avoid) {
    _v2.copy(s.pos).sub(avoid.pos); _v2.addScaledVector(fw, -_v2.dot(fw)); if (_v2.lengthSq() < 1) _v2.set(0, 1, 0); _v2.normalize();
    steer(s, _v3.copy(s.pos).addScaledVector(_v2, 400).addScaledVector(fw, 200), ST); pitch = ST.pitch; yaw = ST.yaw; thr = 1;
  } else if (s.breakT > 0) {
    s.breakT -= dt; steer(s, _v3.copy(s.pos).addScaledVector(s.breakDir, 500), ST); pitch = ST.pitch; yaw = ST.yaw; thr = 1; boost = s.boost > .3;
  } else if (s.tgt) {
    const t = s.tgt, tp = t.pos || t.wpos, tv = t.vel || _v3.set(0, 0, 0);
    const dist = tp.distanceTo(s.pos), tof = dist / (BOLT_V + s.spd);
    _v2.copy(tp).addScaledVector(tv, tof * clamp(sk, .3, 1.1));
    if (s.aimJ === undefined || M.random() < dt * .35) s.aimJ = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(12 / (.5 + sk));
    _v2.add(s.aimJ);
    steer(s, _v2, ST); pitch = ST.pitch; yaw = ST.yaw;
    thr = dist > 900 ? 1 : dist < 250 ? .55 : .85; boost = dist > 1500 && s.boost > .5;
    const range = GUN_RANGE + (t.r && t.r > 40 ? t.r * .8 : 0); // open fire only where the bolts reach
    if (ST.dot > .985 && dist < range) fire = true;
    if (dist < (t.r || 10) + 130 && ST.dot > 0) { s.breakT = rnd(2.4, 3.8); s.breakDir.set(rnd(-1, 1), rnd(-.5, .5), rnd(-1, 1)).normalize() }
    // under fire from behind: jink
    if (s.lastHit && performance.now() - s.lastHit < 300 && M.random() < .08 * dt * 60 && s.breakT <= 0) { s.breakT = rnd(1.8, 2.8); s.breakDir.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize() }
    // missiles at the player now and then
    s.misT -= dt;
    // (Jacob, Dec 13: "I have to rely on it every second because of all the missile locks") one enemy missile chases you at a time, at least
    // 9 s apart across ALL enemies (each fighter had its own 10 s timer, so a big fight meant a launch every second or two), and the chance
    // no longer depends on frame rate (it was per frame, so 120 Hz screens saw twice the missiles)
    if (t.player && s.misT <= 0 && ST.dot > .95 && dist < 1100 && dist > 300 && s.misN > 0 /* (Dec 13) enemy launch reach was 1.4 km */ && performance.now() > (GAME.misNext || 0) && !MISSILES.some(k => k.tgt === t && !k.lost) && M.random() < 1.1 * dt * sk * (GAME.misRate || 1)) { s.misN--; s.misT = 10; GAME.misNext = performance.now() + 14000; fireMissile(s, t) }
  } else if (s.wp) {
    steer(s, s.wp, ST); pitch = ST.pitch; yaw = ST.yaw; thr = s.team === 2 ? .6 : .7;
    if (s.wing) { thr = clamp(ST.dist / 260, .45, 1); boost = ST.dist > 700 && s.boost > .3 } // wingmen hold their slot: faster when they fall behind
    if (ST.dist < 250 && !s.wing) { if (s.route) { s.route.i = (s.route.i + 1) % s.route.pts.length; s.wp = s.route.pts[s.route.i] } else s.wp = s.home ? V3(s.home.x + rnd(-900, 900), s.home.y + rnd(-200, 200), s.home.z + rnd(-900, 900)) : null }
  }
  // keep near the battle area
  if (GAME.leash && s.pos.distanceTo(GAME.leash.c) > GAME.leash.r) { steer(s, GAME.leash.c, ST); pitch = ST.pitch; yaw = ST.yaw; thr = 1 }
  s.cool -= dt; if (fire && s.cool <= 0) { s.cool = s.def.rof * (2 + rnd(0, 1)) / (.6 + sk * .5); shoot(s) }
  fly(s, pitch, yaw, 0, thr, boost, dt);
}
