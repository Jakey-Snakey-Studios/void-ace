
// ================= particles: one draw call for fire, smoke, sparks and trails =================
const PMAX = WEAK ? 2600 : 4200;
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 4), pSize = new Float32Array(PMAX), pKr = new Float32Array(PMAX * 2);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('col', new THREE.BufferAttribute(pCol, 4).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('size', new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('kr', new THREE.BufferAttribute(pKr, 2).setUsage(THREE.DynamicDrawUsage));
function blobTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${rnd(.05, .18)})`; x.beginPath(); x.arc(64 + rnd(-40, 40), 64 + rnd(-40, 40), rnd(6, 20), 0, TAU); x.fill() }
  const t = new THREE.CanvasTexture(c); return t;
}
/* Dec 10 graphics pass: particles draw from an atlas (tex/fx_atlas.webp, 4x4 cells: 0 soft glow, 1-9 Kenney fire puffs,
   10-15 Kenney smoke puffs, CC0), each sprite turned by its own angle. Glow and fire add light; smoke covers what is
   behind it (premultiplied blending: alpha 0 = add, alpha > 0 = cover). Until the atlas loads everything is a soft glow. */
const pMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  uniforms: { map: { value: blobTex() }, scale: { value: 600 }, atlas: { value: 0 } },
  vertexShader: `attribute float size;attribute vec4 col;attribute vec2 kr;varying vec4 vC;varying vec2 vK;uniform float scale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(size*scale/max(-mv.z,1.),900.);vC=col;vK=kr;}`,
  fragmentShader: `uniform sampler2D map;uniform float atlas;varying vec4 vC;varying vec2 vK;
  void main(){vec2 uv=gl_PointCoord;vec4 t;
    if(atlas>.5){float c=cos(vK.y),s=sin(vK.y);vec2 q=uv-.5;q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);if(max(abs(q.x),abs(q.y))>.5)discard;q+=.5;
      float k=floor(vK.x+.5);vec2 cell=vec2(mod(k,4.),floor(k/4.));t=texture2D(map,(cell+clamp(q,.004,.996))*.25);}
    else t=texture2D(map,uv);
    float a=t.a*vC.a;if(a<.004)discard;
    float smoke=step(9.5,vK.x)*atlas,fire=step(.5,vK.x)*(1.-smoke)*atlas;vec3 rgb=mix(vC.rgb*t.rgb,vC.rgb*(.55+.9*t.rgb),smoke);
    gl_FragColor=vec4(rgb*a,a*(smoke+fire*.6));}`,
});
const pts = new THREE.Points(pGeo, pMat); pts.frustumCulled = false; scene.add(pts);
// particle store (struct of arrays)
const P = { n: 0, x: new Float32Array(PMAX), y: new Float32Array(PMAX), z: new Float32Array(PMAX), vx: new Float32Array(PMAX), vy: new Float32Array(PMAX), vz: new Float32Array(PMAX), life: new Float32Array(PMAX), max: new Float32Array(PMAX), s0: new Float32Array(PMAX), s1: new Float32Array(PMAX), r: new Float32Array(PMAX), g: new Float32Array(PMAX), b: new Float32Array(PMAX), a: new Float32Array(PMAX), drag: new Float32Array(PMAX), k: new Float32Array(PMAX), rot: new Float32Array(PMAX), spin: new Float32Array(PMAX) };
const FIRE = () => 1 + (M.random() * 9 | 0), SMOKE = () => 10 + (M.random() * 6 | 0);
function emit(p, v, life, s0, s1, c, a = 1, drag = 0, kind = 0) {
  let i = P.n; if (i >= PMAX) { i = (M.random() * PMAX) | 0 } else P.n++;
  P.x[i] = p.x; P.y[i] = p.y; P.z[i] = p.z; P.vx[i] = v ? v.x : 0; P.vy[i] = v ? v.y : 0; P.vz[i] = v ? v.z : 0;
  P.life[i] = P.max[i] = life; P.s0[i] = s0; P.s1[i] = s1; P.r[i] = c[0]; P.g[i] = c[1]; P.b[i] = c[2]; P.a[i] = a; P.drag[i] = drag; P.k[i] = kind; P.rot[i] = kind ? M.random() * TAU : 0; P.spin[i] = kind ? rnd(-.5, .5) : 0;
}
function updParticles(dt) {
  updEjecta(dt);
  let i = 0;
  while (i < P.n) {
    P.life[i] -= dt;
    if (P.life[i] <= 0) { const j = --P.n; for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'life', 'max', 's0', 's1', 'r', 'g', 'b', 'a', 'drag', 'k', 'rot', 'spin']) P[k][i] = P[k][j]; continue }
    const dr = P.drag[i] ? M.exp(-P.drag[i] * dt) : 1;
    P.vx[i] *= dr; P.vy[i] *= dr; P.vz[i] *= dr;
    P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.z[i] += P.vz[i] * dt;
    const t = 1 - P.life[i] / P.max[i];
    pPos[i * 3] = P.x[i]; pPos[i * 3 + 1] = P.y[i]; pPos[i * 3 + 2] = P.z[i];
    pSize[i] = P.s0[i] + (P.s1[i] - P.s0[i]) * t;
    const sm = P.k[i] > 9.5, fade = sm ? M.min(1, t * 5) * (1 - t) ** 1.4 : t < .1 ? t * 10 : 1 - (t - .1) / .9;
    // fire cools from white-yellow toward its colour; smoke only ever shows its own colour
    const fr = P.k[i] > .5 && !sm, heat = sm ? 0 : M.max(0, 1 - t * 2.2) * (fr ? .3 : .6), cg = fr ? 1 - t * .75 : 1, cb = fr ? 1 - t * .95 : 1, dim = fr ? (1 - t) ** .6 : 1;
    pKr[i * 2] = P.k[i]; pKr[i * 2 + 1] = P.rot[i] += P.spin[i] * dt;
    pCol[i * 4] = M.min(2.5, P.r[i] * dim + heat); pCol[i * 4 + 1] = M.min(2.5, P.g[i] * cg + heat * .8); pCol[i * 4 + 2] = M.min(2.5, P.b[i] * cb + heat * .5); pCol[i * 4 + 3] = P.a[i] * fade;
    i++;
  }
  pGeo.setDrawRange(0, P.n);
  pGeo.attributes.position.needsUpdate = pGeo.attributes.col.needsUpdate = pGeo.attributes.size.needsUpdate = pGeo.attributes.kr.needsUpdate = true;
  pMat.uniforms.scale.value = H * DPR * .5 / M.tan(cam.fov * M.PI / 360) * .5;
}
const _pv = V3(), _pv2 = V3();
function sparks(p, c, n = 8) {
  for (let i = 0; i < n; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(20, 90)); emit(p, _pv, rnd(.15, .4), rnd(.6, 1.4), .1, [c[0] * 1.6, c[1] * 1.6, c[2] * 1.6], 1, 2) }
  emit(p, null, .12, 5, 9, [c[0] * 1.5, c[1] * 1.5, c[2] * 1.5], 1);
}
function flash(p, c, s) { emit(p, null, .06, s, s * 1.4, [c[0] * 2, c[1] * 2, c[2] * 2], 1) }
function puff(p, c, s, life, spread) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(spread || 0); emit(p, _pv, life, s, s * 1.8, c, .8, 1) }
// explosion lights: a small pool of point lights moved to the latest big blasts
/* fewer dynamic lights (Jacob, Dec 10: smoothness drops at the capital ship): every lit pixel pays for every point light, and a warship fills the screen */
const BLIGHTS = []; for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffa050, 0, 900, 1.6); scene.add(l); BLIGHTS.push({ l, t: 0 }) }
let bli = 0;
function boom(p, size = 1, ship = true) {
  const s = size;
  /* fireball: textured fire puffs that swell and cool, a tight white-hot core, fast sparks, then smoke that hangs and drifts */
  for (let i = 0; i < 16 * M.min(2.4, s); i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(4, 34) * s); emit(_pv2.copy(p).addScaledVector(_pv, .2), _pv, rnd(.45, .95), rnd(9, 16) * s, rnd(24, 40) * s, [.9, rnd(.5, .66), .3], 1, 1.7, FIRE()) }
  for (let i = 0; i < 6 * M.min(2, s); i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(2, 12) * s); emit(p, _pv, rnd(.2, .4), rnd(5, 9) * s, rnd(10, 16) * s, [1.3, 1.05, .7], .8, 2) }
  for (let i = 0; i < 16 * M.min(2, s); i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(60, 240) * M.sqrt(s)); emit(p, _pv, rnd(.4, 1.2), rnd(1, 2.2), .2, [1.4, .9, .5], 1, 1.2) }
  for (let i = 0; i < 9 * M.min(2, s); i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(4, 18) * s); emit(_pv2.copy(p).addScaledVector(_pv, .5), _pv, rnd(1.8, 3.4), rnd(14, 22) * s, rnd(40, 64) * s, [.24, .21, .19], .55, .7, SMOKE()) }
  emit(p, null, .14, 22 * s ** .75, 52 * s ** .75, [1.8, 1.45, 1.05], .9);
  const L = BLIGHTS[bli = (bli + 1) % BLIGHTS.length]; L.l.position.copy(p); L.l.color.set(0xffa050); L.l.intensity = 3200 * s; L.l.distance = 600 * s + 500; L.t = .8;
  const d = p.distanceTo(cam.position);
  if (ship) sfx(s > 3 ? 'bigboom' : 'boom', M.min(1, .45 + s * .15), s > 3 ? 1 : rnd(.9, 1.15), p);
  if (d < 600) addTrauma(clamp((600 - d) / 600 * .5 * M.min(2, s), 0, .6));
}
// a bullet striking rock or hull: a small hot pop, a few sparks and a wisp of smoke
function microBoom(p, c = [1, .55, .2]) {
  emit(p, null, .07, 3, 6, [2.2, 1.7, 1.2], 1);
  for (let i = 0; i < 6; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(3, 12)); emit(p, _pv, rnd(.22, .42), rnd(1.4, 2.4), rnd(3.5, 5.5), [c[0] * 1.6, c[1] * 1.4, c[2]], 1, 2) }
  for (let i = 0; i < 5; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(30, 90)); emit(p, _pv, rnd(.2, .45), rnd(.6, 1.1), .1, [1.6, 1.1, .6], 1, 2.5) }
  emit(p, _pv.set(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)), rnd(.7, 1.1), 2.5, 7, [.3, .26, .23], .4, .8, SMOKE());
}
const DEB = [];
const debGeo = new THREE.BoxGeometry(1, .5, 1.6);
function debris(p, vel, srcMesh) {
  let mat = MAT.hullDark; srcMesh && srcMesh.traverse(o => { if (o.isMesh) mat = o.material });
  const m = new THREE.Mesh(debGeo, mat); const s = rnd(.8, 2.4); m.scale.set(s, s * rnd(.3, 1), s); m.position.copy(p); scene.add(m);
  DEB.push({ m, v: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(20, 70)).add(_pv.copy(vel).multiplyScalar(.5)), w: V3(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)), life: rnd(2.5, 4), fire: M.random() < .6 });
  if (DEB.length > 60) { const o = DEB.shift(); scene.remove(o.m) }
}
function updFx(dt) {
  updParticles(dt);
  for (let i = DEB.length - 1; i >= 0; i--) { const d = DEB[i]; d.life -= dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt; if (d.fire && M.random() < .5) puff(d.m.position, [1, .45, .12], 2.4, .5, 1); if (d.life <= 0) { scene.remove(d.m); DEB.splice(i, 1) } }
  for (const L of BLIGHTS) { if (L.t > 0) { L.t -= dt; L.l.intensity *= M.exp(-dt * 4.5) * (.85 + M.random() * .3); if (L.t <= 0) L.l.intensity = 0 } }
  updLights(dt); updShields(dt); updShock(dt); updVol(dt);
}
// engine trails: called per ship per frame
function engineFx(s, dt) {
  const boost = s.boosting || s.cruise === 2 || (s.player && GAME.lane), thr = clamp(s.spd / (s.def.spd * .9), .25, 1.4);
  const c = s.player ? [.35, .7, 1.25] : s.team === 1 ? [1.25, .38, .22] : s.team === 2 ? [1.1, .75, .4] : [.4, .75, 1.25];
  if (boost) { c[0] *= 1.15; c[1] *= 1.15 }
  // (Jacob, Dec 13: "The engines are a bit too bright and distract on the screen") your own jets burn at about half the light, other ships a little softer
  { const k = s.player ? .5 : .85; c[0] *= k; c[1] *= k; c[2] *= k }
  if (s.player && cockpitOn()) return;
  const d = cam.position.distanceToSquared(s.pos); if (d > 4500 * 4500) return;
  const jit = .9 + M.random() * .2;
  for (let i = 0; i < s.eng.length; i++) { // one jet per real nozzle, sized to it
    const e = s.eng[i], r = s.engR[i] * (s.player ? .85 : 1), len = r * (2.6 + thr * 3.6 + (boost ? 5 : 0)) * jit * (s.player ? .75 : 1);
    _pv.copy(e).applyQuaternion(s.q).add(s.pos);
    flameAdd(_pv, s.q, r, len, c);
    emit(_pv, null, M.min(.03, dt * 1.5), r * .9 * (boost ? 1.3 : 1), r * .7, [c[0] * .5, c[1] * .5, c[2] * .5], .4); // one or two alive at any frame rate (a fixed 30 ms stacked five deep on a 165 Hz screen)
    if (d < 2600 * 2600) trailPush(s, i, _pv, s.player ? TRAIL_LIFE_P : TRAIL_LIFE);
  }
}

// ================= camera shake (trauma squared) =================
let trauma = 0;
// Reduce Motion: no shake, gentler damage flashes, no CSS motion. Follows the device setting until the player picks.
function RM() { const m = SAVE.set.motion; return m === 0 || (m === undefined && matchMedia('(prefers-reduced-motion:reduce)').matches) }
function rmApply() { document.body.classList.toggle('rm', RM()) }
function addTrauma(t) { if (!SAVE.set.shake || RM()) return; trauma = M.min(1, trauma + t) }
function shakeCam(dt) {
  if (trauma <= 0) return; const s = trauma * trauma, t = performance.now() / 1000;
  // (Jacob, Dec 13: "why so shaky") cutscene cameras use a long lens, which magnifies every wobble: there the shake is a slow, small rumble
  if (GAME.intro) { const r = .12 * s; cam.position.x += 6 * r * M.sin(t * 7.3); cam.position.y += 6 * r * M.sin(t * 5.9 + 1.3); cam.rotateZ(.004 * r * M.sin(t * 4.1)); trauma = M.max(0, trauma - 1.3 * dt); return }
  cam.position.x += 1.6 * s * M.sin(t * 37.1) ; cam.position.y += 1.6 * s * M.sin(t * 41.7 + 1.3);
  cam.rotateZ(.04 * s * M.sin(t * 29.3 + 2.1)); trauma = M.max(0, trauma - 1.3 * dt);
}

// ================= space dust around the camera (sense of speed) =================
const DUSTN = 260, dustPos = new Float32Array(DUSTN * 6), dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3).setUsage(THREE.DynamicDrawUsage));
const dustMat = new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false });
const dust = new THREE.LineSegments(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);
const DUST = []; for (let i = 0; i < DUSTN; i++) DUST.push(V3(rnd(-300, 300), rnd(-300, 300), rnd(-300, 300)));
function updDust(vel, dt) {
  const c = cam.position, sp = vel.length(), streak = clamp(sp / 1000, .012, GAME.lane ? .09 : PLAYER && PLAYER.cruise === 2 ? .065 : .045); // cruise stretches the dust a little (toned down Dec 12)
  for (let i = 0; i < DUSTN; i++) {
    const d = DUST[i];
    _pv.copy(d).sub(c);
    if (_pv.x > 300) d.x -= 600; else if (_pv.x < -300) d.x += 600;
    if (_pv.y > 300) d.y -= 600; else if (_pv.y < -300) d.y += 600;
    if (_pv.z > 300) d.z -= 600; else if (_pv.z < -300) d.z += 600;
    dustPos[i * 6] = d.x; dustPos[i * 6 + 1] = d.y; dustPos[i * 6 + 2] = d.z;
    dustPos[i * 6 + 3] = d.x - vel.x * streak; dustPos[i * 6 + 4] = d.y - vel.y * streak; dustPos[i * 6 + 5] = d.z - vel.z * streak;
  }
  dustGeo.attributes.position.needsUpdate = true; dustMat.opacity = clamp(.15 + sp / 600, .15, PLAYER && PLAYER.cruise === 2 && !GAME.lane ? .38 : .7); // fainter streaks in cruise
}

// ================= dynamic lighting for fights =================
// a fixed pool of point lights (fixed count so shaders never recompile mid-fight)
const BOLT_LIGHTS = []; for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffffff, 0, 140, 2); scene.add(l); BOLT_LIGHTS.push(l) }
const MUZZLE = new THREE.PointLight(0x66ccff, 0, 90, 2); scene.add(MUZZLE);
let muzzleT = 0;
function muzzleFlash(p, c) { MUZZLE.position.copy(p); MUZZLE.color.setRGB(c[0], c[1], c[2]); muzzleT = 1 }
const _bl = [];
function updLights(dt) {
  // muzzle light flickers and fades between shots
  muzzleT = M.max(0, muzzleT - dt * 14); MUZZLE.intensity = muzzleT * (GAME.mode !== 'title' && cockpitOn() ? 30 : 90) * (.8 + M.random() * .4);
  // light the bolts nearest the camera (big cannon bolts first), so lasers light up hulls as they pass
  _bl.length = 0; const c = cam.position;
  for (let i = 0; i < BOLTS.length; i++) { const b = BOLTS[i]; if (b.life > 1.62) continue; const d = b.p.distanceToSquared(c); if (d > 45 * 45 && d < 900 * 900) _bl.push([d / (b.big * b.big), b]) }
  _bl.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < BOLT_LIGHTS.length; i++) {
    const L = BOLT_LIGHTS[i], e = _bl[i];
    if (!e) { L.intensity = 0; continue }
    const b = e[1]; L.position.copy(b.p); L.color.setRGB(b.c[0], b.c[1], b.c[2]); L.intensity = 320 * b.big; L.distance = 70 + 40 * b.big;
  }
}

// ================= shield bubbles: flash around a ship when its shield takes a hit =================
const shMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  uniforms: { a: { value: 0 }, col: { value: new THREE.Color(.15, .5, 1) }, hit: { value: V3() }, t: { value: 0 }, rim: { value: 0 }, brk: { value: 0 } },
  vertexShader: `varying vec3 vN,vV,vP;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);vP=normalize(position);gl_Position=projectionMatrix*mv;}`,
  // (Jacob, Dec 13: "some kind of energy barrier effect to show our ship protecting itself") the hit lights a hex-cell barrier:
  // a hot spot where the bolt struck, a ripple running out across the cells, the cells it passed glowing and fading behind it,
  // and on your own ship a faint outline of the whole bubble. brk = the shield is down: only scattered cells flicker, amber, a broken barrier.
  fragmentShader: `varying vec3 vN,vV,vP;uniform float a,t,rim,brk;uniform vec3 col,hit;
  vec2 hx(vec2 p,out vec2 id){vec2 r=vec2(1.,1.732),hh=r*.5;vec2 q=mod(p,r)-hh,w=mod(p-hh,r)-hh;vec2 g=dot(q,q)<dot(w,w)?q:w;id=p-g;return g;}
  void main(){vec3 hn=normalize(hit);float h=max(dot(vP,hn),0.);float d=1.-h;float u=1.-a;
  vec2 id;vec2 g=hx(vec2(atan(vP.x,vP.z)*2.6,asin(clamp(vP.y,-1.,1.))*2.6),id);vec2 ag=abs(g);float hd=max(dot(ag,vec2(.5,.866)),ag.x);
  float edge=smoothstep(.36,.47,hd);float rnd=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
  float r=u*1.25;float ring=smoothstep(.1,0.,abs(d-r))*smoothstep(1.5,.2,d);
  float wake=max(smoothstep(r+.05,r-.35,d)*smoothstep(1.45,.1,d),smoothstep(.6,.02,d)*a);
  float cells=(edge*1.5+.06)*wake*(.55+.45*rnd)*a;
  if(brk>.5){float on=step(.55,fract(rnd*7.+t*11.));cells*=on*1.6;ring*=.35;}
  float spot=pow(h,14.)*1.5;float f=pow(max(1.-abs(dot(vN,vV)),0.),3.);
  float v=(spot+ring*.8+cells*.8)*(.5+f*.7)*a+f*rim*a*a;if(v<.004)discard;gl_FragColor=vec4(col*v,1.);}`,
});
const SHB = []; const shGeo = new THREE.SphereGeometry(1, 32, 20);
for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(shGeo, shMat()); m.visible = false; m.frustumCulled = false; scene.add(m); SHB.push({ m, s: null, t: 0 }) }
const SH_COL = new THREE.Color(.15, .55, 1.1), SH_BRK = new THREE.Color(1.3, .45, .12);
function shieldFlash(s, at, broken) {
  let e = SHB.find(x => x.s === s) || SHB.find(x => x.t <= 0) || SHB[0];
  e.s = s; e.t = 1; e.m.visible = true; e.m.scale.set(s.w * .58 + 1, s.h * 1.1 + 1, s.l * .56 + 1);
  const U = e.m.material.uniforms; U.col.value.copy(broken ? SH_BRK : SH_COL); U.brk.value = broken ? 1 : 0; U.rim.value = s.player ? (broken ? .12 : .35) : .06;
  e.k = s.player ? 2 : 2.8; // your own barrier lingers a little longer (about half a second)
  _pv.copy(at).sub(s.pos).applyQuaternion(_q2.copy(s.q).invert()); U.hit.value.copy(_pv);
}
function updShields(dt) {
  for (const e of SHB) {
    if (e.t <= 0) continue; e.t -= dt * (e.k || 3);
    if (e.t <= 0 || !e.s || !e.s.alive) { e.m.visible = false; e.t = 0; continue }
    e.m.position.copy(e.s.pos); e.m.quaternion.copy(e.s.q); e.m.material.uniforms.a.value = e.t; e.m.material.uniforms.t.value += dt;
  }
}
// shockwave rings for kills
const SW = []; const swGeo = new THREE.RingGeometry(.8, 1, 48);
// (Dec 15: a new material per ring, disposed half a second later, made the GPU drop and recompile its shader again and again in big fights:
// a hitch on the iPad every time. Now a fixed pool of rings, each with its own material, compiled once and reused.)
const SW_POOL = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(swGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.visible = false; m.frustumCulled = false; scene.add(m); SW_POOL.push(m) }
let swI = 0;
function shockwave(p, size, c) {
  let m = SW_POOL.find(x => !x.visible); if (!m) { m = SW_POOL[swI = (swI + 1) % SW_POOL.length]; const o = SW.findIndex(w => w.m === m); if (o >= 0) SW.splice(o, 1) }
  m.material.color.setRGB(c[0], c[1], c[2]).multiplyScalar(1.1); m.material.opacity = .55; m.position.copy(p); m.lookAt(cam.position); m.rotateX(rnd(-.6, .6)); m.scale.setScalar(size * 2); m.visible = true; SW.push({ m, t: 0, size });
}
function updShock(dt) { for (let i = SW.length - 1; i >= 0; i--) { const w = SW[i]; w.t += dt / .55; const k = 1 - (1 - w.t) ** 3; w.m.scale.setScalar(w.size * (2 + k * 18)); w.m.material.opacity = .55 * M.max(0, 1 - w.t) ** 2; if (w.t >= 1) { w.m.visible = false; SW.splice(i, 1) } } }
// volatile asteroid blast: a white-hot core that blooms, then a shock shell racing out to the blast edge.
// volTime() is shared with the hit logic, so ships and rocks get hit a beat after the ring reaches them.
const VOL_T = .5, VOL_K = 2.2;                                  // seconds for the ring to reach the edge; ease-out power
const volR = u => 1 - (1 - clamp(u, 0, 1)) ** VOL_K;             // share of the full radius at time share u
const volTime = f => VOL_T * (1 - (1 - clamp(f, 0, 1)) ** (1 / VOL_K)); // when the ring reaches share f of the radius
const VSW = [], vShellGeo = new THREE.SphereGeometry(1, 48, 28);
const vGlowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })();
function vShellMat(c, edge) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { a: { value: 1 }, c: { value: new THREE.Color(c[0], c[1], c[2]) } },
    vertexShader: `varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float a;uniform vec3 c;varying vec3 vN,vV;void main(){float f=max(1.-abs(dot(vN,vV)),0.);float rim=pow(f,${edge.toFixed(1)})*1.7+pow(f,2.)*.1;gl_FragColor=vec4(c*rim*a,rim*a);}` });
}
const VOL_POOL = []; // reused, never disposed: no shader recompiles mid-fight
function volMake() {
  const shell = new THREE.Mesh(vShellGeo, vShellMat([1.7, .85, .35], 6)); shell.frustumCulled = false; scene.add(shell);
  const heat = new THREE.Mesh(vShellGeo, vShellMat([1.4, .35, .1], 2.5)); heat.frustumCulled = false; scene.add(heat); // slower hot wave behind the shock
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: vGlowTex, color: new THREE.Color(6, 3.6, 2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); scene.add(core);
  const w = { shell, heat, core }; VOL_POOL.push(w); return w;
}
/* (Dec 20) the whole pool is built at load, parked far off and drawn at zero strength, so its shaders compile with the rest of the scene
   instead of stalling the frame of the first warship blast that uses one */
for (let i = 0; i < 4; i++) { const w = volMake(); w.shell.material.uniforms.a.value = 0; w.heat.material.uniforms.a.value = 0; w.core.material.opacity = 0; for (const o of [w.shell, w.heat, w.core]) o.position.set(0, -1e7, 0) }
function volShock(p, R) {
  let w = VOL_POOL.find(x => !x.on);
  if (!w) w = VOL_POOL.length >= 4 ? VSW.shift() : volMake();
  w.on = true; w.t = 0; w.R = R; for (const o of [w.shell, w.heat, w.core]) { o.position.copy(p); o.scale.setScalar(1); o.visible = true }
  VSW.push(w);
}
function updVol(dt) {
  for (let i = VSW.length - 1; i >= 0; i--) {
    const w = VSW[i]; w.t += dt; const u = w.t / VOL_T;
    w.shell.scale.setScalar(w.R * M.max(.02, volR(u)));
    w.shell.material.uniforms.a.value = u < 1 ? (1 - u * .55) : M.max(0, .45 - (u - 1) * 4);       // bright as it travels, snaps out at the edge
    const hu = w.t / (VOL_T * 1.6); w.heat.scale.setScalar(w.R * .62 * M.max(.02, volR(hu)));
    w.heat.material.uniforms.a.value = M.max(0, 1 - hu) ** 1.5 * .8;
    const ct = w.t, grow = M.min(1, ct / .05);                                                     // core: pops in 50 ms, then cools
    w.core.scale.setScalar(w.R * .5 * (.35 + .65 * grow) * (1 + ct * .8));
    w.core.material.opacity = ct < .05 ? 1 : M.exp(-(ct - .05) * 7);
    w.core.material.color.setRGB(6, 3.6 - M.min(2.4, ct * 6), 2 - M.min(1.8, ct * 5));
    if (u > 1.15 && hu > 1 && ct > .9) { w.shell.visible = w.heat.visible = w.core.visible = false; w.on = false; VSW.splice(i, 1) }
  }
}
/* ================= warship-scale blasts (Jacob, Dec 20: "more dynamic and epic space explosion. It was good at one point but it changed") =================
   A warship blast is built in layers instead of a scaled-up fighter boom (whose grey smoke puffs, blown up to warship size, read as flat
   grey discs): a white-hot core, fire in mixed oranges and deep reds that cools as it rolls out, dark soot that rolls out behind it and
   hangs, fast spark streaks, burning streamers flung clear, and the travelling shock shell. R is the fireball radius in metres. */
const EJ = [];
function bigBlast(p, R, opt = {}) {
  const n = opt.n || 1;
  for (let i = 0; i < 2; i++) emit(p, null, .22 + i * .2, R * (.3 + .25 * i), R * (1.1 + .5 * i), [3, 2.6, 2.1], 1);
  for (let i = 0; i < 14 * n; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); const hot = M.random(); const c = hot < .3 ? [1.35, .82, .4] : hot < .7 ? [1.15, .48, .17] : [.8, .22, .07];
    emit(_pv2.copy(p).addScaledVector(_pv, R * rnd(0, .35)), _pv.clone().multiplyScalar(R * rnd(.35, 1.1)), rnd(.9, 1.9), R * rnd(.22, .4), R * rnd(.75, 1.15), c, 1, 1.5, FIRE()) }
  for (let i = 0; i < 8 * n; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
    emit(_pv2.copy(p).addScaledVector(_pv, R * rnd(.2, .6)), _pv.clone().multiplyScalar(R * rnd(.15, .45)), rnd(2.6, 4.4), R * rnd(.3, .5), R * rnd(1.2, 1.8), [.06, .052, .048], .8, .7, SMOKE()) }
  for (let i = 0; i < 26 * n; i++) { _pv.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(R * rnd(1.8, 4.5)); emit(p, _pv, rnd(.45, 1.1), R * .035, R * .01, [1.9, 1.3, .7], 1, .35) }
  for (let i = 0; i < (opt.ej || 0); i++) { const v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(R * rnd(.9, 2.2)); if (opt.vel) v.add(opt.vel); EJ.push({ p: p.clone(), v, t: 0, T: rnd(1.4, 2.8), s: R * rnd(.08, .14), acc: 0 }) }
  if (EJ.length > 80) EJ.splice(0, EJ.length - 80);
  if (opt.shock !== false) volShock(p, R * (opt.shock || 1.5));
}
/* burning streamers: a chunk thrown out of the blast, leaving a fire trail that cools to smoke and dies out */
function updEjecta(dt) {
  for (let i = EJ.length - 1; i >= 0; i--) { const e = EJ[i]; e.t += dt; if (e.t >= e.T) { EJ.splice(i, 1); continue }
    e.v.multiplyScalar(M.exp(-dt * .35)); e.p.addScaledVector(e.v, dt); const k = 1 - e.t / e.T; e.acc += dt * 45;
    while (e.acc >= 1) { e.acc--; emit(e.p, _pv.copy(e.v).multiplyScalar(.08), rnd(.5, .9) * (.5 + k), e.s * (.5 + k), e.s * (1.4 + 1.6 * k), k > .45 ? [1.5, .75 + .3 * k, .3] : [.12, .1, .09], k > .45 ? 1 : .5, 1, k > .45 ? FIRE() : SMOKE()) } }
}
// damaged ships trail smoke and fire
function damageFx(s, dt) {
  if (s.hp > s.hpMax * .45 || cam.position.distanceToSquared(s.pos) > 2500 * 2500) return;
  const heavy = s.hp < s.hpMax * .2;
  if (M.random() < dt * (heavy ? 30 : 14)) { _pv.set(rnd(-.3, .3) * s.w, rnd(-.2, .3) * s.h, rnd(-.4, .2) * s.l).applyQuaternion(s.q).add(s.pos); if (heavy) emit(_pv, _pv2.set(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)), .5, 3, 6.5, [1.05, .7, .42], .9, 1, FIRE()); else emit(_pv, _pv2.set(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)), 1.5, 3.5, 10, [.3, .27, .25], .45, .6, SMOKE()) }
  if (heavy && M.random() < dt * 6) sparks(_pv, [1, .6, .25], 3);
}

// ================= engine flames: one instanced draw for every engine in the sky =================
const FLAME_MAX = 160;
const flameGeo = new THREE.ConeGeometry(1, 1, 16, 6, true); flameGeo.rotateX(-M.PI / 2); flameGeo.translate(0, 0, -.5); // base at origin, tip toward -Z
const flameMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  uniforms: { t: { value: 0 } },
  vertexShader: `attribute vec3 fcol;varying vec3 vC;varying float vL,vR;varying vec3 vN,vV;uniform float t;
    void main(){vC=fcol;vL=-position.z;vec3 p=position;float w=sin(t*40.+float(gl_InstanceID)*3.1+vL*9.)*.06;p.xy*=1.+w;
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `varying vec3 vC;varying float vL;varying vec3 vN,vV;void main(){float core=pow(abs(dot(vN,vV)),1.6);float along=clamp(1.-vL,0.,1.);float a=pow(along,1.6)*(.25+core*.95);
    vec3 col=mix(vC,vec3(1.,.97,.92),pow(along,8.)*core*.22)*1.;a*=smoothstep(0.,.12,vL);gl_FragColor=vec4(col*a,a);}`,
});
const flameIM = new THREE.InstancedMesh(flameGeo, flameMat, FLAME_MAX); flameIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); flameIM.frustumCulled = false;
const flameCol = new THREE.InstancedBufferAttribute(new Float32Array(FLAME_MAX * 3), 3); flameCol.setUsage(THREE.DynamicDrawUsage); flameGeo.setAttribute('fcol', flameCol); flameIM.count = 0; scene.add(flameIM);
let flameN = 0; const _fs = V3(), _fq = new THREE.Quaternion();
function flameBegin() { flameN = 0 }
function flameAdd(p, q, r, len, c) { if (flameN >= FLAME_MAX) return; _fs.set(r, r, len); _m1.compose(p, q, _fs); flameIM.setMatrixAt(flameN, _m1); flameCol.setXYZ(flameN, c[0], c[1], c[2]); flameN++ }
function flameEnd(dt) { flameIM.count = flameN; flameIM.instanceMatrix.needsUpdate = true; flameCol.needsUpdate = true; flameMat.uniforms.t.value += dt }

// ================= ribbon trails: smooth tapered exhaust strips, one draw for all ships =================
const TR_MAXV = 9000, trPos = new Float32Array(TR_MAXV * 3), trCol = new Float32Array(TR_MAXV * 4), trIdx = new Uint16Array(TR_MAXV * 3);
const trGeo = new THREE.BufferGeometry();
trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3).setUsage(THREE.DynamicDrawUsage));
trGeo.setAttribute('col', new THREE.BufferAttribute(trCol, 4).setUsage(THREE.DynamicDrawUsage));
trGeo.setIndex(new THREE.BufferAttribute(trIdx, 1).setUsage(THREE.DynamicDrawUsage));
const trMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  vertexShader: `attribute vec4 col;varying vec4 vC;varying float vS;void main(){vC=col;vS=float(gl_VertexID%2)*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec4 vC;varying float vS;void main(){float e=max(1.-abs(vS),0.);e=pow(e,.6);gl_FragColor=vec4(vC.rgb*vC.a*e,vC.a*e);}`,
});
const trMesh = new THREE.Mesh(trGeo, trMat); trMesh.frustumCulled = false; scene.add(trMesh);
const _tt = V3(), _tc = V3(), _ts = V3();
const TRAIL_LIFE_P = .7, TRAIL_LIFE = .45; // seconds of exhaust behind the player and behind everyone else
function trailPush(s, i, p, life) {
  const T = s.trails || (s.trails = [[], []]), a = T[i] || (T[i] = []), now = performance.now() / 1000;
  const last = a[a.length - 1];
  // one point every 1/40 of the trail's life, not one a frame: the trail is the same length on a 60 Hz iPad and a 165 Hz monitor
  // (before, a fast screen kept only the newest 48 frames, so trails were a third as long there as on an iPad)
  if (!last || (now - last.t >= life / 40 && (last.x - p.x) ** 2 + (last.y - p.y) ** 2 + (last.z - p.z) ** 2 > .25)) a.push({ x: p.x, y: p.y, z: p.z, t: now });
  while (a.length && now - a[0].t > life) a.shift();
  if (a.length > 48) a.shift();
}
function trailsDraw() {
  let v = 0, ix = 0; const now = performance.now() / 1000, cp = cam.position;
  for (const s of SHIPS_LIVE) {
    if (!s.trails || (s.player && cockpitOn())) continue;
    const c = s.player ? [.2, .4, .72] : s.team === 1 ? [1.06, .32, .19] : s.team === 2 ? [.94, .64, .34] : [.34, .64, 1.06]; // a touch dimmer than the old trails, your own about 40% dimmer (Dec 13)
    const bw = s.boosting || s.cruise === 2 ? 1.35 : 1, life = s.player ? TRAIL_LIFE_P : TRAIL_LIFE;
    // several nozzles side by side add up: share the light between them so a four-engine ship keeps its colour and does not burn to white
    const share = 1 / M.sqrt(M.max(1, s.eng.length));
    // the player's own trail runs straight back at the chase camera: it is gone well before it gets there (from 85% of the camera's distance down to 35%),
    // so it reads as thin streaks behind the ship and never as wide columns across the bottom of the screen. Other ships fade inside 22 m of the lens.
    const cdS = s.player ? M.sqrt(cp.distanceToSquared(s.pos)) : 0, nA = s.player ? M.max(6, cdS * .35) : 6, nB = s.player ? M.max(22, cdS * .85) : 22;
    for (let e = 0; e < s.trails.length; e++) {
      const a = s.trails[e]; if (!a || a.length < 2) continue; const w0 = M.max(.4, s.engR[e] * 1.15) * bw;
      // head point sits at the engine right now
      _v4.copy(s.eng[e]).applyQuaternion(s.q).add(s.pos);
      const n = a.length + 1; if (v + n * 2 > TR_MAXV) break;
      const base = v;
      for (let k = 0; k < n; k++) {
        const P = k < a.length ? a[k] : { x: _v4.x, y: _v4.y, z: _v4.z, t: now };
        const Pn = k + 1 < a.length ? a[k + 1] : k + 1 === a.length ? { x: _v4.x, y: _v4.y, z: _v4.z } : P, Pp = k > 0 ? a[k - 1] : P;
        _tt.set(Pn.x - Pp.x, Pn.y - Pp.y, Pn.z - Pp.z); if (_tt.lengthSq() < 1e-6) _tt.set(0, 0, 1);
        _tc.set(P.x - cp.x, P.y - cp.y, P.z - cp.z); _ts.crossVectors(_tt, _tc).normalize();
        const age = clamp((now - P.t) / life, 0, 1), f = 1 - age, w = w0 * (.25 + .75 * f);
        trPos.set([P.x + _ts.x * w, P.y + _ts.y * w, P.z + _ts.z * w, P.x - _ts.x * w, P.y - _ts.y * w, P.z - _ts.z * w], v * 3);
        const cd = M.sqrt(_tc.lengthSq()), near = clamp((cd - nA) / (nB - nA), 0, 1), far = 1 - clamp((cd - 900) / 1500, 0, 1), al = M.pow(f, 2) * 1.05 * near * near * far * share; /* ribbons fade out as they pass close to the camera, so a hard turn never paints the screen; far away they thin out to nothing instead of a hard bar */ trCol.set([c[0] * 1.3, c[1] * 1.3, c[2] * 1.3, al, c[0] * 1.3, c[1] * 1.3, c[2] * 1.3, al], v * 4);
        if (k > 0) { const q = v - 2; trIdx.set([q, q + 1, v, q + 1, v + 1, v], ix); ix += 6 }
        v += 2;
      }
    }
  }
  trGeo.setDrawRange(0, ix); trGeo.attributes.position.needsUpdate = trGeo.attributes.col.needsUpdate = true; trGeo.index.needsUpdate = true;
}
