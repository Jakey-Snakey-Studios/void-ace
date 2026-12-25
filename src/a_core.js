// economy: everything you earn is 10x bigger (it should feel like a fortune), and what you buy is 30x bigger, so gear costs three times more work than before
const CR = 10, PR = 30;
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { createParts } from './lib/jss-look.js';
// Sun glare cap (Jacob, Dec 13: "same extra shine in the same places" in the capital battle). Measured: the white sheets on warship decks
// and on the player's wing are the sun's highlight on flat panels, which the glow then spreads; the sun alone accounts for all of it,
// hull colour and reflections barely matter. So every lit surface's direct highlight is capped: it still reads as a sheen, never a white-out.
const SPEC_CAP = +(new URLSearchParams(location.search).get('spec') || .35);
THREE.ShaderChunk.lights_fragment_end += `\n reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(${SPEC_CAP.toFixed(3)}));\n#ifdef USE_CLEARCOAT\n clearcoatSpecularDirect = min(clearcoatSpecularDirect, vec3(${SPEC_CAP.toFixed(3)}));\n#endif`; // the clear coat has its own sharper highlight: the white strip on the Striker's wing

// ================= basics =================
const M = Math, $ = id => document.getElementById(id), TAU = M.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 0, b = 1) => a + M.random() * (b - a), pick = a => a[M.floor(M.random() * a.length)];
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _v1 = V3(), _v2 = V3(), _v3 = V3(), _v4 = V3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e1 = new THREE.Euler(), _m1 = new THREE.Matrix4();
const FWD = V3(0, 0, 1), UP = V3(0, 1, 0), RIGHT = V3(-1, 0, 0);
const fmt = n => M.round(n).toLocaleString('en-US');
const fmtD = d => d >= 1000 ? (d / 1000).toFixed(d >= 10000 ? 0 : 1) + ' km' : M.round(d) + ' m';
const IS_TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const IS_PC = !IS_TOUCH;
const WEAK = IS_TOUCH && M.min(screen.width, screen.height) < 500;
const QS = new URLSearchParams(location.search);

// ================= save =================
const SKEY = 'novalanes1';
const DEF_SAVE = () => ({ v: 1, rep: { coal: 15, trd: 10, pir: -50, dom: -70 }, name: 'Ace', cash: 1500, ship: 'striker', owned: ['striker'], upg: { gun: 0, shd: 0, hull: 0, eng: 0, mis: 0, cargo: 0 }, nano: 2, bat: 2, sys: 'haven', st: 'haven_st', mission: null, done: 0, kills: 0, set: { diff: 1, music: .7, sfx: .9, invert: 0, shake: 1, glow: 1, aim: 1, sens: 1, auto: 1, view: 0, copilot: 1, chat: 1, assist: 1 } });
let SAVE;
try { SAVE = JSON.parse(localStorage.getItem(SKEY)) || DEF_SAVE() } catch (e) { SAVE = DEF_SAVE() }
SAVE = Object.assign(DEF_SAVE(), SAVE); SAVE.set = Object.assign(DEF_SAVE().set, SAVE.set || {}); SAVE.upg = Object.assign(DEF_SAVE().upg, SAVE.upg || {});
function save() { if (/showcase/.test(location.hash)) return; try { localStorage.setItem(SKEY, JSON.stringify(SAVE)) } catch (e) { } }

// ================= renderer =================
const cv = $('cv'), ov = $('ov'), oc = ov.getContext('2d');
let renderer;
const LOCK = !!(window.JSS_DEV && JSS_DEV.lock), LOCK_AA = LOCK && !WEAK && !/[?&]aa=0/.test(location.search) ? (JSS_DEV.msaa || 0) : 0; // ?aa=0 turns the smoothing off for a side-by-side check
// (Dec 11) Graphics memory. On iPads the edge smoothing lives on the off-screen buffer the scene is drawn into (LOCK_AA, below), so the screen's own
// smoothing was paid for twice: about 45 MB on an iPad mini for a buffer that only ever received one finished full-screen picture. It is off there now.
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !WEAK && !LOCK_AA, depth: !LOCK_AA, powerPreference: 'high-performance' }) } // iPads always draw the scene into the buffers below, so the screen itself needs no depth buffer (6 MB on an iPad mini)
catch (e) { $('ldT').textContent = 'This game needs 3D graphics (WebGL), and this device or browser has it turned off.'; throw e }
renderer.outputColorSpace = THREE.SRGBColorSpace;
// A device can take the graphics context away: iPads do it when memory runs tight or the game sits in the background. Baked planets, the sky and
// reflections exist only on the graphics card, so they cannot be redrawn in place. Save and reload rather than leave a black or frozen picture.
{
  let lostT = 0;
  const mayReload = () => { try { const n = Date.now(), a = (sessionStorage.getItem('va.gfx') || '').split(',').filter(t => t && n - t < 60000); if (a.length >= 2) return false; a.push(n); sessionStorage.setItem('va.gfx', a.join(',')) } catch (e) { } return true };
  const recover = () => {
    clearTimeout(lostT); if (document.hidden || !window.GFX_LOST) return; try { save() } catch (e) { }
    if (mayReload()) { location.reload(); return }
    if ($('gfxLost')) return; const d = document.createElement('div'); d.id = 'gfxLost'; // twice in a minute: stop reloading and say so
    d.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#05070cf2;color:#e8ecf2;font:500 17px 'VA Body',system-ui;text-align:center;padding:24px;cursor:pointer";
    d.innerHTML = "<div><div style=\"font:700 22px 'VA Head',system-ui;margin-bottom:10px;letter-spacing:.04em\">Graphics Reset</div>This device took the graphics away twice in a minute. Your progress is saved.<br>Close other apps, then tap here to reload.</div>";
    d.onclick = () => location.reload(); document.body.appendChild(d);
  };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); window.GFX_LOST = true; clearTimeout(lostT); lostT = setTimeout(recover, 2500) });
  cv.addEventListener('webglcontextrestored', recover);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && window.GFX_LOST) { clearTimeout(lostT); lostT = setTimeout(recover, 600) } });
}
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(68, 1, .5, 120000);
scene.add(cam);
/* Studio device profile (set in the page head, the same one Scrap Dome and Storm Talon follow). On the family's iPads and
   iPhones the sharpness is chosen once at launch and never changes during play: resolution steps showed as a shaky picture.
   The iPad mini draws at 1.4x; before this it drew at 2x (twice the pixels) with no edge smoothing on the glow path, then
   stepped the resolution down mid-fight when frames ran slow. Tablets get the profile's edge smoothing on the glow buffer instead. */
/* The shared studio look (lib/jss-look.js, the same specs as Steel Badge and Hollis Street): contact shadows, worn paint and grime, sharpening, smoother edges.
   Gaming PCs only: a mouse or controller, and not Intel or software graphics. The game keeps its own glow, tone curve and colours. ?look=0 draws the old picture. */
const GPU_NAME = (() => { try { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' } catch (e) { return '' } })();
const LOOK = createParts({ cam, lite: LOCK || WEAK || !matchMedia('(pointer:fine)').matches || !GPU_NAME || /intel|swiftshader|llvmpipe|basic render/i.test(GPU_NAME),
  mood: { scale: 2, ao: { radius: .8, power: 1.6, strength: .85, far: 300 }, wear: { photos: true, rough: .3, dirt: .35, size: 1.4 }, sharpen: .2 } });
function lookRT() { const t = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }); t.depthTexture = new THREE.DepthTexture(2, 2, THREE.UnsignedIntType); return t }
const composer = LOOK.on ? new EffectComposer(renderer, lookRT()) : LOCK_AA ? new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: LOCK_AA })) : new EffectComposer(renderer);
renderer.info.autoReset = false; // the frame loop resets the counters once a frame, so draw calls and triangles add up over every pass
const rpass = new RenderPass(scene, cam); composer.addPass(rpass);
// The scene is always drawn into the composer's second buffer (the passes swap twice a frame); the first only ever takes full-screen passes,
// so it does not need edge-smoothing samples. On an iPad mini that is about 33 MB of graphics memory back.
if (LOCK_AA || LOOK.on) composer.renderTarget1.samples = 0;
if (LOOK.on) composer.renderTarget1.depthTexture = null; /* only the scene's own buffer needs depth */
if (LOOK.contact) { Object.defineProperty(LOOK.contact, 'cam', { get: () => rpass.camera }); composer.addPass(LOOK.contact) } /* the hangar draws through the same passes with its own camera */
composer.renderTarget1.depthBuffer = false; // full-screen passes need no depth buffer either (about 7 MB on an iPad mini)
// (Dec 13, Jacob: "broken squares of light" by the engines) the cap was 40: a laser or muzzle light on a glossy hull panel came out
// 45 times over the glow threshold and the glow blur spread it into hard squares. Capped at 8, still well over every glow colour the game draws (6 at most)
// guard before the glow: a light touching a hull can overflow the half-float buffer (Inf), and the bloom blur turns one
// bad pixel into a fully black frame. Clamp it and zero any NaN/Inf.
const guard = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tAO: { value: null }, jssPx: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse,tAO;uniform vec2 jssPx;varying vec2 vUv;vec4 cap8(vec2 u){vec4 t=texture2D(tDiffuse,u);t.rgb=min(max(t.rgb,vec3(0.)),vec3(8.));return t;}void main(){vec4 c=' + (LOOK.on ? 'cap8(vUv);' + LOOK.sharpen('tDiffuse', 'vUv', 'c').replaceAll('texture2D(tDiffuse, ', 'cap8(') /* the four neighbours are capped the same as the middle, or hot highlights get dark specks */ : 'texture2D(tDiffuse,vUv);') + (LOOK.contact ? 'c.rgb*=mix(texture2D(tAO,vUv).r,1.,smoothstep(.8,2.,max(c.r,max(c.g,c.b))));' : '') + 'bvec3 bad=bvec3(isnan(c.r)||isinf(c.r),isnan(c.g)||isinf(c.g),isnan(c.b)||isinf(c.b));if(any(bad))c.rgb=vec3(0.);/* written as min(max(x,0),8): where a graphics driver drops the test above, a not-a-number still comes out as 0 here and not as 40 */gl_FragColor=vec4(min(max(c.rgb,vec3(0.)),vec3(8.)),c.a);}' });
if (LOOK.contact) guard.uniforms.tAO.value = LOOK.contact.out.texture; /* set on the pass itself: a pass copies its settings, and a copy drops this picture */
composer.addPass(guard);
// shader warm-up must compile for the buffer the game really draws into: with glow on that is the composer's
// linear off-screen buffer, with glow off it is the screen. Programs built for the wrong one get rebuilt mid-fight (a hitch)
// glowOn: the player's Glow setting, unless the automatic quality steps have switched it off for this session.
// viaBuffers: whether the frame is drawn through the off-screen buffers. Always with glow; on iPads always, glow or not,
// because that is where their edge smoothing and their only depth buffer live (the glow pass is simply skipped).
const glowOn = () => !!(typeof SAVE !== 'undefined' && SAVE.set && SAVE.set.glow && !(typeof GAME !== 'undefined' && GAME.autoGlowOff));
const viaBuffers = () => glowOn() || LOCK_AA > 0; // iPads: always (their screen has no depth buffer of its own, and edge smoothing lives in the scene buffer)
function warmCompile(S, C, both) {
  S = S || scene; C = C || cam; const prev = renderer.getRenderTarget();
  const glow = viaBuffers();
  /* (speed pass, Dec 21) a stand-in missile rides along in every warm-up of the flight scene: missiles only exist once fired, so the
     first launch of each fight built its shader on the spot and froze the game for 0.1-0.2 s. It then stays in the scene for 3 s, far out of
     sight, so it is really drawn a few times: the graphics driver finishes a shader only on its first real draw (that was another 0.05-0.1 s) */
  const wm = S === scene ? warmMis() : null; if (wm) { wm.position.set(0, -1e6, 0); S.add(wm) }
  try { if (both || glow) { renderer.setRenderTarget(composer.readBuffer); renderer.compile(S, C) } if ((both && !LOCK_AA) || !glow) { renderer.setRenderTarget(null); renderer.compile(S, C) } } finally { renderer.setRenderTarget(prev); if (wm) { clearTimeout(warmMis.t); warmMis.t = setTimeout(() => wm.removeFromParent(), 3000) } }
}
function warmMis() { if (!warmMis.m) { warmMis.m = new THREE.Mesh(misGeo, misMat); warmMis.m.frustumCulled = false } return warmMis.m } /* the stand-in missile (misGeo and misMat live in c_ships.js; this only runs once the whole game has loaded) */
/* (speed pass, Dec 21) the same warm-up for things that load during play (the cockpit), done in the background: the graphics driver
   builds the shaders on its own threads while the game keeps drawing. The blocking version froze a fight for about 0.7 s */
function warmCompileAsync(S, C) {
  S = S || scene; C = C || cam; const prev = renderer.getRenderTarget(); let p = null;
  try { renderer.setRenderTarget(viaBuffers() ? composer.readBuffer : null); p = renderer.compileAsync(S, C) } finally { renderer.setRenderTarget(prev) }
  return p;
}
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .75, .4, .88); composer.addPass(bloom);
for (const t of [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical]) t.depthBuffer = false; // blur buffers: no depth buffer (about 6 MB on an iPad mini)
composer.addPass(new OutputPass());
let W = 1, H = 1, ROT = false, DPR = 1, dprScale = 1;
function vpSize() { const vv = window.visualViewport, ws = [innerWidth, document.documentElement.clientWidth], hs = [innerHeight, document.documentElement.clientHeight]; if (vv && M.abs((vv.scale || 1) - 1) < .01) { ws.push(vv.width); hs.push(vv.height) } return [M.round(M.min(...ws.filter(v => v > 50))), M.round(M.min(...hs.filter(v => v > 50)))] }
// ---- tablet UI scale (Dec 11) ----
// The menus and the HUD were laid out for a phone, so on an iPad they sat small in a corner of a big screen. On tablets the title, the HUD, the station and the
// dialogs are drawn larger with CSS zoom (text stays sharp, which a transform does not promise). UIZ is 1 on phones and computers.
const IS_TAB = !!(window.JSS_DEV && JSS_DEV.tab) || (matchMedia('(pointer:coarse)').matches && M.min(screen.width, screen.height) >= 600);
const ZOOM_OK = IS_TAB && !!(window.CSS && window.CSS.supports && window.CSS.supports('zoom', '2'));
let UIZ = 1;
// Browsers disagree on the box a zoomed element reports: screen pixels (newer) or its own unzoomed pixels (older). Measured once, so nothing here guesses.
const ZRECT = (() => { if (!ZOOM_OK) return 1; const p = document.createElement('div'); p.style.cssText = 'position:fixed;left:0;top:0;width:10px;height:10px;zoom:2;visibility:hidden;pointer-events:none'; (document.body || document.documentElement).appendChild(p); const r = p.getBoundingClientRect(); p.remove(); return M.max(r.width, r.height) > 15 ? 1 : 0 })();
const ZSEL = '#title,#credits,#hud,#station,#pause,#dlg,.hgZ';
// an element's box on the screen, in real pixels, whatever the browser reports for zoomed parts
function scrRect(el) { const r = el.getBoundingClientRect(), k = ZRECT || UIZ === 1 || !el.closest(ZSEL) ? 1 : UIZ; return { left: r.left * k, top: r.top * k, right: r.right * k, bottom: r.bottom * k, width: r.width * k, height: r.height * k } }
// the same box in app coordinates [left, top, right, bottom] (the app is turned a quarter when a phone is held upright)
function appRect(el) { const r = scrRect(el); if (!ROT) return [r.left, r.top, r.right, r.bottom]; const [iw] = vpSize(); return [r.top, iw - r.right, r.bottom, iw - r.left] }
function resize() {
  const [iw, ih] = vpSize(), a = $('app'); ROT = ih > iw; W = ROT ? ih : iw; H = ROT ? iw : ih;
  { const z = ZOOM_OK && W >= 900 ? M.round(clamp(M.min(W / 880, H / 520), 1, 1.3) * 100) / 100 : 1; if (z !== UIZ) { UIZ = z; a.style.setProperty('--tz', z); a.classList.toggle('uiz', z > 1) } }
  a.style.width = W + 'px'; a.style.height = H + 'px'; a.style.transform = ROT ? `translateX(${iw}px) rotate(90deg)` : '';
  a.classList.toggle('rot', ROT); a.classList.toggle('short', H < 520); a.classList.toggle('touch', IS_TOUCH);
  { const rs = document.documentElement.style; if (ROT) { rs.setProperty('--vw', W / 100 + 'px'); rs.setProperty('--vh', H / 100 + 'px'); rs.setProperty('--k', W >= 900 && H >= 600 ? '1.2' : '1') } else { rs.removeProperty('--vw'); rs.removeProperty('--vh'); rs.removeProperty('--k') } } // held upright the app is turned a quarter, so the style sheet's screen units must follow the app, not the screen
  DPR = M.min(window.devicePixelRatio || 1, IS_PC ? 2 : WEAK ? 1.5 : 2, LOCK ? JSS_DEV.dpr : 9) * dprScale; // dprScale stays 1 on profile devices
  const rk = W + 'x' + H + '@' + DPR; if (rk !== resize.k) { resize.k = rk;   // setting a canvas size blanks it: only when it really changes
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false); composer.setPixelRatio(DPR); composer.setSize(W, H); guard.uniforms.jssPx.value.set(1 / (W * DPR), 1 / (H * DPR));
  bloom.resolution.set(W * DPR / 2, H * DPR / 2); if (resize.lean) bloom.setSize(W * DPR / 2, H * DPR / 2) } // lean glow (a quality step, see i_loop.js): the glow is blurred at half its usual size
  cam.aspect = W / H; cam.updateProjectionMatrix();
  const od = M.min(window.devicePixelRatio || 1, 3); if (ov.width !== M.floor(W * od) || ov.height !== M.floor(H * od)) { ov.width = W * od; ov.height = H * od } oc.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200)); window.visualViewport && visualViewport.addEventListener('resize', resize);
resize();
// screen point (client) -> app coords
function toApp(cx, cy) { if (!ROT) return [cx, cy]; const [iw] = vpSize(); return [cy, iw - cx] }

// ================= loaders =================
const gltfL = new GLTFLoader(), texL = new THREE.TextureLoader();
{ const dr = new DRACOLoader(); dr.setDecoderPath('lib/draco/'); dr.setDecoderConfig({ type: 'wasm' }); gltfL.setDRACOLoader(dr) } // NASA models ship Draco-compressed
async function loadGlb(k) { const g = await gltfL.loadAsync('models/' + k + '.glb'); g.scene.userData.anims = g.animations; MODELS[k] = capModelTex(g.scene, k === 'ship_Resolute' && !WEAK ? 1024 : TEXCAP, DETCAP); return g.scene } // stations and their guns: surface-detail maps at the small size
const MODELS = {}, TEX = {};
// models ship as JSON-wrapped GLB (decoded here, no data: URL fetches)
// (Dec 13) art made for 0.12.3 sits in its own folders, because the test page reads the live game's files: the live build keeps the old art
// until this build ships. When it ships, these can move back over the old files and the two lists can go
const NEW_MODELS = new Set(), NEW_TEX = new Set(); /* (Dec 21) the v123 art was folded back over the originals; tex/v123 and models/v123 are removed once 1.0 is public */
async function loadModel(k) { const j = await (await fetch('models/' + (NEW_MODELS.has(k) ? 'v123/' : '') + k + '.json')).json(); const b = atob(j.glb), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Promise((res, rej) => gltfL.parse(u.buffer, '', g => { capModelTex(g.scene, k === 'hangar_kit' && !WEAK ? 1024 : TEXCAP, k === 'hangar_props' ? DETCAP : TEXCAP); res(g) }, rej)) }
// Graphics memory: the device profile gives a largest texture size (512 on iPhones and iPads, 1024 on computers). Files are 1024, so on those
// devices each one is scaled down once at load: a quarter of the graphics memory (5.6 MB down to 1.4 MB each, and there are about 25).
const TEXCAP = (window.JSS_DEV && JSS_DEV.tex) || 1024;
// (Dec 11) Surface-detail maps (bumps, shine) on station models and hangar props take half the size again on phones and tablets: 256 px.
// A station module or a crate fills a small part of the screen, and its colour picture keeps the full 512. Ships keep 512 throughout.
const DETCAP = TEXCAP > 512 ? TEXCAP : 256;
function capTex(t, cap = TEXCAP) { const im = t.image; if (!im || M.max(im.width, im.height) <= cap) return t; const k = cap / M.max(im.width, im.height), c = document.createElement('canvas'); c.width = M.max(1, M.round(im.width * k)); c.height = M.max(1, M.round(im.height * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; return t }
// Models carry their own textures as well (the hangar kit alone has 14 at 2048 px and 20 at 1024 px: about 430 MB once uploaded, far past an iPad mini).
// On phones and tablets every one of them comes down to the profile's size at load, and the full-size decoded picture is released straight away.
// The hangar's wall and floor sheets cover whole walls, so on tablets their colour pictures keep 1024 px (surface-detail maps still drop to 512):
// about 50 MB for the kit instead of 335 MB. Phones take 512 throughout.
function capModelTex(root, colCap = TEXCAP, detCap = TEXCAP) {
  if (TEXCAP > 512) return root; const seen = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m) continue;
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'clearcoatNormalMap']) {
        const t = m[k]; if (!t || !t.isTexture || t.isCompressedTexture || seen.has(t)) continue; seen.add(t);
        const im = t.image; capTex(t, k === 'map' || k === 'emissiveMap' ? colCap : detCap); if (im && t.image !== im && im.close) im.close();
      }
    }
  });
  return root;
}
async function loadTex(n, srgb = true, rep = false) { const t = capTex(await texL.loadAsync('tex/' + (NEW_TEX.has(n) ? 'v123/' : '') + n + '.webp')); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping } TEX[n] = t; return t }

// ================= input =================
const KEY = {}, IN = { pitch: 0, yaw: 0, roll: 0, fire: false, boost: false, slow: false, thr: null, mx: 0, my: 0, mouse: false };
const PRESS = new Set(); // one-shot actions
addEventListener('keydown', e => {
  if (e.repeat) return; KEY[e.code] = true; if (DEV === 'pad' || DEV === 'touch') DEV = IS_PC ? 'mouse' : DEV;
  const map = { KeyE: 'mis', KeyQ: 'mis', KeyX: 'evade', KeyR: 'rep', KeyH: 'hero', KeyT: 'tgt', KeyB: 'sub', Tab: 'tgt', KeyZ: 'cruise', KeyF: 'ctx', KeyM: 'map', KeyV: 'view', Escape: 'pause', KeyP: 'pause', Enter: 'ctx', KeyC: 'evade' };
  if (map[e.code]) { PRESS.add(map[e.code]); e.preventDefault() }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => { KEY[e.code] = false });
addEventListener('blur', () => { for (const k in KEY) KEY[k] = false; IN.fire = false });
let mouseDown = [false, false, false], mouseOn = false;
cv.addEventListener('mousemove', e => { const [x, y] = toApp(e.clientX, e.clientY); if (M.abs(e.movementX) + M.abs(e.movementY) > 1) DEV = 'mouse'; IN.px = x; IN.py = y; IN.mx = clamp((x - W / 2) / MR(), -1.2, 1.2); IN.my = clamp((y - H / 2) / MR(), -1.2, 1.2); mouseOn = true; IN.mouse = true });
cv.addEventListener('mousedown', e => { mouseDown[e.button] = true; if (e.button === 2) PRESS.add('mis'); unlockAudio() });
addEventListener('mouseup', e => { mouseDown[e.button] = false });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mouseleave', () => { mouseOn = false });

// touch stick
const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
const stickZ = $('stickZ'), stickEl = $('stick');
stickZ.addEventListener('pointerdown', e => { if (stick.id !== null) return; const [x, y] = toApp(e.clientX, e.clientY); stick.id = e.pointerId; stick.ox = x; stick.oy = y; stick.x = stick.y = 0; stickEl.style.left = x + 'px'; stickEl.style.top = y + 'px'; stickEl.classList.add('act'); stickZ.setPointerCapture(e.pointerId); unlockAudio(); e.preventDefault() });
stickZ.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const [x, y] = toApp(e.clientX, e.clientY); let dx = x - stick.ox, dy = y - stick.oy; const r = 56, l = M.hypot(dx, dy); if (l > r) { dx *= r / l; dy *= r / l } stick.x = dx / r; stick.y = dy / r; stickEl.firstElementChild.style.transform = `translate(${dx}px,${dy}px)` });
const stickUp = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; stickEl.firstElementChild.style.transform = ''; stickEl.classList.remove('act') };
stickZ.addEventListener('pointerup', stickUp); stickZ.addEventListener('pointercancel', stickUp);
function setStickHome() { if (stick.id === null) { stickEl.style.left = (W * .14 + 20) + 'px'; stickEl.style.top = (H * .68) + 'px' } }
const TB = {};
function holdBtn(id, key) { const el = $(id); el.addEventListener('pointerdown', e => { TB[key] = true; el.classList.add('on'); el.setPointerCapture(e.pointerId); unlockAudio(); e.preventDefault() }); const up = () => { TB[key] = false; el.classList.remove('on') }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up) }
function tapBtn(id, act) { const el = $(id); el.addEventListener('pointerdown', e => { PRESS.add(act); el.classList.add('on'); unlockAudio(); e.preventDefault(); setTimeout(() => el.classList.remove('on'), 140) }) }
holdBtn('bBoost', 'boost'); holdBtn('bBrake', 'slow');
tapBtn('bMis', 'mis'); tapBtn('bEvade', 'evade'); tapBtn('bRep', 'rep'); tapBtn('bCruise', 'cruise'); tapBtn('heroBtn', 'hero');
// tap an enemy on screen to target it
let tapAt = null;
// (Dec 12) Auto Fire is gone: on touch, tapping the picture fires a short burst (and targets the ship you tapped); keep the finger down to keep firing
let tapFire = 0; const tapIds = new Set();
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; const [x, y] = toApp(e.clientX, e.clientY); tapAt = [x, y]; tapFire = .32; tapIds.add(e.pointerId); TB.fire = true; unlockAudio() });
const tapUp = e => { tapIds.delete(e.pointerId); if (!tapIds.size) TB.fire = false };
cv.addEventListener('pointerup', tapUp); cv.addEventListener('pointercancel', tapUp);

// gamepad
let GP = null, gpPrev = {};
function readPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; GP = null;
  for (const p of pads) if (p && p.connected && (!GP || (p.mapping === 'standard') > (GP.mapping === 'standard') || p.mapping === GP.mapping && p.timestamp > GP.timestamp)) GP = p; /* the pad in use, not the first one listed */
  if (!GP) return null;
  const b = i => !!(GP.buttons[i] && GP.buttons[i].pressed), st = (i, d) => { const x = GP.axes[i] || 0, y = GP.axes[i + 1] || 0, l = M.hypot(x, y); if (l < d) return [0, 0]; const n = M.min(1, (l - d) / (.96 - d)), k = (n * .55 + n * n * .45) / l; return [x * k, y * k] }, L = st(0, .14), R = st(2, .16); /* round dead zone, no jump at its edge, fine aim near the centre */
  const edge = (i, act) => { const p = b(i); if (p && !gpPrev[i]) PRESS.add(act); gpPrev[i] = p };
  edge(0, 'ctx'); edge(1, 'evade'); edge(2, 'rep'); edge(3, 'map'); edge(4, 'tgt'); edge(5, 'mis'); edge(8, 'map'); edge(9, 'pause'); edge(10, 'cruise'); edge(11, 'view'); edge(12, 'ctx'); edge(13, 'rep'); edge(14, 'sub'); edge(15, 'hero'); // (Dec 20) the drone swarm and subsystem targeting had no pad button
  for (let i = 0; i < 16; i++) if (b(i)) DEV = 'pad';
  return { x: L[0], y: L[1], rx: R[0], ry: R[1], fire: b(7) || (GP.buttons[7] && GP.buttons[7].value > .3), boost: b(6) || (GP.buttons[6] && GP.buttons[6].value > .3) };
}

// whichever device you touched last is in charge, so mouse, keys, stick and pad never fight
let DEV = IS_TOUCH ? 'touch' : 'mouse';
// mouse flight radius: smaller = snappier. (Dec 13, Jacob: the mouse in Chrome did not match the browser pane) it was 30% of the window's
// short side, so a big window needed a much longer mouse move to turn as hard. Now capped at 245 px, the feel Jacob picked in the pane
const MR = () => M.min(245, M.min(W, H) * .3);
function gatherInput(dt) {
  const s = SAVE.set, inv = s.invert ? -1 : 1, sens = s.sens;
  let p = 0, y = 0, r = 0, fire = false, boost = false, slow = false;
  const arrows = KEY.ArrowUp || KEY.ArrowDown || KEY.ArrowLeft || KEY.ArrowRight;
  if (arrows) DEV = 'keys';
  if (stick.id !== null) DEV = 'touch';
  const g = readPad();
  if (g && (M.abs(g.x) + M.abs(g.y) + M.abs(g.rx) > .35 || g.fire || g.boost)) DEV = 'pad';
  // keyboard
  if (KEY.ArrowUp) p -= 1 * inv; if (KEY.ArrowDown) p += 1 * inv;
  if (KEY.ArrowLeft) y -= 1; if (KEY.ArrowRight) y += 1;
  if (KEY.KeyA) r -= 1; if (KEY.KeyD) r += 1;
  if (KEY.Space || mouseDown[0]) fire = true;
  if (KEY.ShiftLeft || KEY.ShiftRight) boost = true;
  if (KEY.KeyX || KEY.ControlLeft || KEY.KeyC) slow = true;
  // mouse flight (Freelancer style: the cursor steers), only while the mouse is in charge
  if (DEV === 'mouse' && mouseOn) {
    const dz = .04, f = v => { const a = M.abs(v); if (a < dz) return 0; const n = M.min(1, (a - dz) / (1 - dz)); return M.sign(v) * (n * .55 + n * n * .45) };
    y += f(IN.mx) * 1.25; p += f(IN.my) * 1.25 * inv;
  }
  // touch stick
  if (DEV === 'touch' && stick.id !== null) { y += stick.x * M.abs(stick.x) * .4 + stick.x * .6; p += (stick.y * M.abs(stick.y) * .4 + stick.y * .6) * inv }
  if (tapFire > 0) { tapFire -= dt; fire = true }
  if (TB.fire) fire = true; if (TB.boost) boost = true; if (TB.slow) slow = true;
  // controller: left stick steers, right stick rolls, RT fires, LT boosts
  if (g) { if (DEV === 'pad') { y += g.x; p += g.y * inv; r += g.rx } if (g.fire) fire = true; if (g.boost) boost = true }
  // nose up = negative screen y
  IN.pitch = clamp(-p, -1, 1) * sens; IN.yaw = clamp(y, -1, 1) * sens; IN.roll = clamp(r, -1, 1); IN.fire = fire; IN.boost = boost; IN.slow = slow;
  IN.thrUp = KEY.KeyW; IN.thrDn = KEY.KeyS;
}

// evade (Jacob, Dec 13: "make the spin animation longer, a couple of spins to look like an actual evade"): two full barrel rolls over 1.3 s, about a 70 m sidestep
const EVADE_T = 1.3, EVADE_ROLLS = 2;
// ================= audio =================
let AC = null, SFXG = null, MUSG = null; const BUF = {};
const SFX_V = { hull: 'v126/', thunder1: 'v130/', thunder2: 'v130/', thunder3: 'v130/', thunder4: 'v130/' }; // Jacob's picks, Dec 13: armour block clang for hull hits; shields keep the old sound, now at its natural pitch // 0.12.6: new laser hit sounds in their own folder, so the public build keeps its own until this one ships
const SFX_LIST = ['bcharge', 'beamfire', 'capboom', 'breakup', 'flak', 'laser', 'elaser', 'cannon', 'missile', 'boom', 'bigboom', 'crash', 'flyby', 'plasmaby', 'boost', 'vortex', 'lane', 'whoosh', 'shield', 'hull', 'alarm', 'click', 'beep', 'alert', 'beam', 'v_hostile', 'v_territory', 'v_target', 'v_denied', 'v_repair', 'v_await', 'caphit', 'kill', 'engloop', 'humloop', 'cruiseon', 'uiswoosh', 'pickup', 'tractor', 'droidui', 'zoom', 'thunder1', 'thunder2', 'thunder3', 'thunder4'];
// storm lightning (Dec 19, Jacob: "a repeating sound when I was flying through the nebula"): every strike in an ion storm or a Tarn storm cell
// played the same explosion sample, pitched down, about once a second, more often with several cells near. Now four recorded thunder
// strikes (field recordings by Gregor Quendel and InspectorJ, CC BY, see CREDITS), never the same one twice running, and at most one
// thunderclap every 2.5 s whatever is striking.
let thunderAt = 0, thunderLast = 0;
function thunder(vol) { const now = performance.now(); if (now - thunderAt < 2500) return; thunderAt = now; let k = 1 + M.floor(M.random() * (thunderLast ? 3 : 4)); if (thunderLast && k >= thunderLast) k++; thunderLast = k; sfx('thunder' + k, vol, rnd(.85, 1.05)) }
async function loadSfx(onp) {
  let n = 0; const raw = {};
  await Promise.all(SFX_LIST.map(async k => { try { raw[k] = await (await fetch('sfx/' + (SFX_V[k] || '') + k + '.mp3')).arrayBuffer() } catch (e) { } onp && onp(++n / SFX_LIST.length) }));
  return raw;
}
let RAW = null;
function unlockAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return }
  try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  try { navigator.audioSession && (navigator.audioSession.type = 'playback') } catch (e) { }
  const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
  SFXG = AC.createGain(); SFXG.gain.value = SAVE.set.sfx; SFXG.connect(AC.destination);
  MUSG = AC.createGain(); MUSG.gain.value = SAVE.set.music * .55; MUSG.connect(AC.destination);
  if (RAW) for (const k in RAW) AC.decodeAudioData(RAW[k].slice(0)).then(b => BUF[k] = b).catch(() => { });
  Music.init();
}
addEventListener('touchend', unlockAudio, { passive: true }); addEventListener('click', unlockAudio); addEventListener('keydown', unlockAudio);
const lastPlay = {};
const SND_FAR = { beamfire: 9000, bcharge: 5000, capboom: 20000, breakup: 12000, bigboom: 6000, flak: 3000 };
function sfx(k, vol = 1, rate = 1, pos = null, minGap = 0) {
  if (!AC || !BUF[k] || AC.state !== 'running') return;
  if (pos && GAME.docked) return; // inside the hangar: the fight outside is silent
  const now = AC.currentTime; if (minGap && lastPlay[k] && now - lastPlay[k] < minGap) return; lastPlay[k] = now;
  let v = vol;
  if (pos) { const d = pos.distanceTo(cam.position), far = SND_FAR[k] || 2600; v *= clamp(1 - d / far, 0, 1) ** 1.6; if (v < .02) return } // big events carry: you hear a beam or a dying warship from kilometres away
  const s = AC.createBufferSource(); s.buffer = BUF[k]; s.playbackRate.value = rate * rnd(.96, 1.04);
  const g = AC.createGain(); g.gain.value = v; s.connect(g);
  if (pos && AC.createStereoPanner) { const p = AC.createStereoPanner(); _v1.copy(pos).applyMatrix4(cam.matrixWorldInverse); p.pan.value = clamp(_v1.x / (M.abs(_v1.z) + 80), -.8, .8); g.connect(p); p.connect(SFXG) } else g.connect(SFXG);
  s.start(); return s;
}
let voiceBusy = 0;
function voice(k) { if (performance.now() < voiceBusy) return; voiceBusy = performance.now() + 4500; sfx(k, 1.1) }
// engine: recorded sci-fi engine loop + electromagnetic hum, pitched and filtered by speed; boost opens it up
let eng = null;
function engineHum(on, level, boost) {
  if (!AC || !BUF.engloop || !BUF.humloop) return;
  if (!eng) {
    const mk = (b, g0) => { const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const g = AC.createGain(); g.gain.value = g0; s.connect(g); s.start(); return { s, g } };
    const e = mk(BUF.engloop, 0), h = mk(BUF.humloop, 0);
    const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = .7;
    e.g.connect(f); h.g.connect(f); f.connect(SFXG); eng = { e, h, f };
  }
  const t = AC.currentTime, L = clamp(level, 0, 1.6);
  eng.e.g.gain.setTargetAtTime(on ? .16 + L * .12 + (boost ? .1 : 0) : 0, t, .25);
  eng.h.g.gain.setTargetAtTime(on ? .05 + (boost ? .06 : 0) : 0, t, .3);
  eng.e.s.playbackRate.setTargetAtTime(.78 + L * .22 + (boost ? .18 : 0), t, .35);
  eng.h.s.playbackRate.setTargetAtTime(.9 + L * .1 + (boost ? .25 : 0), t, .35);
  eng.f.frequency.setTargetAtTime(700 + L * 1400 + (boost ? 2600 : 0), t, .25);
}
// fly-bys: a whoosh when a ship screams past close
const FLYBY = new Map();
function flybys() {
  if (!PLAYER || !PLAYER.alive || !AC) return; const now = performance.now();
  for (const s of SHIPS_LIVE) { if (s.player) continue; const d = s.pos.distanceTo(PLAYER.pos); if (d > 90) continue; const rel = _v1.copy(s.vel).sub(PLAYER.vel).length(); if (rel < 70) continue; if (now - (FLYBY.get(s.id) || 0) < 4000) continue; FLYBY.set(s.id, now); sfx(M.random() < .5 ? 'flyby' : 'plasmaby', .55, rnd(.9, 1.15), s.pos) }
}

// ================= music: follows what you're doing =================
// calm while cruising and docked, action in combat, epic on trade lanes and jumps
const MUS = {
  // real orchestral recordings: Holst, The Planets, US Air Force Band (public domain, Wikimedia Commons)
  calm: [['music/holst-venus.mp3', 0]],
  combat: [['music/holst-mars.mp3', 0]],
  hangar: [['music/hangar-ambience.mp3', 0]], // recorded bay ambience (hum, drone, distant machinery) from the pro SFX libraries
  epic: [['music/holst-jupiter.mp3', 0]],
};
const Music = {
  ch: {}, mood: null, want: 'calm', ready: false,
  init() {
    if (this.ready || !AC) return; this.ready = true;
    for (const m of ['calm', 'combat', 'epic', 'hangar']) {
      const el = new Audio(); el.preload = 'none'; el.crossOrigin = 'anonymous'; el.playsInline = true; el.setAttribute('playsinline', '');
      let g = null; try { const src = AC.createMediaElementSource(el); g = AC.createGain(); g.gain.value = 0; src.connect(g); g.connect(MUSG) } catch (e) { }
      const c = { el, g, i: M.floor(M.random() * MUS[m].length), on: false, loaded: false };
      if (m === 'hangar') el.loop = true;
      el.addEventListener('ended', () => { c.i = (c.i + 1) % MUS[m].length; c.loaded = false; if (c.on) this.start(m, c, true) });
      this.ch[m] = c;
    }
    this.set(this.want, true);
  },
  start(m, c, next) {
    const [url, off] = MUS[m][c.i];
    if (!c.loaded || m === 'epic' || next) { c.el.src = url; c.loaded = true; const seek = () => { try { c.el.currentTime = off } catch (e) { } }; if (off) c.el.addEventListener('loadedmetadata', seek, { once: true }) }
    const p = c.el.play(); p && p.catch(() => { });
  },
  set(m, now) {
    this.want = m; if (!this.ready) return; if (this.mood === m && !now) return;
    const t = AC.currentTime, fadeIn = m === 'epic' ? .35 : m === 'combat' ? .9 : 3, fadeOut = m === 'epic' ? .5 : m === 'combat' ? .8 : 2.6;
    for (const k in this.ch) {
      const c = this.ch[k];
      if (k === m) {
        if (m === 'epic') c.i = (c.i + 1) % MUS.epic.length;
        if (!c.on || m === 'epic') this.start(k, c, m === 'epic');
        c.on = true; if (c.g) { c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(k === 'epic' ? 1.1 : 1, t + fadeIn) }
      } else if (c.on) {
        c.on = false; if (c.g) { c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + fadeOut) }
        const el = c.el; clearTimeout(c.tm); c.tm = setTimeout(() => { if (!c.on) el.pause() }, fadeOut * 1000 + 100);
      }
    }
    this.mood = m;
  },
  vol() { if (MUSG) MUSG.gain.value = SAVE.set.music * .55; if (SFXG) SFXG.gain.value = SAVE.set.sfx },
};
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) { AC.suspend(); for (const k in Music.ch) Music.ch[k].el.pause() } else { AC.resume(); const c = Music.ch[Music.mood]; c && c.on && c.el.play().catch(() => { }) } });

// haptics (App Store build bridges this; browsers that support vibrate get a tick)
function buzz(ms = 12) { try { if (DEV === 'pad' && GP) { const v = GP.vibrationActuator; if (v && v.playEffect) v.playEffect('dual-rumble', { duration: M.min(320, ms * 3), strongMagnitude: ms > 40 ? .9 : .4, weakMagnitude: .5 }).catch(() => {}); return } if (window.APP_NATIVE && APP_NATIVE.haptic) APP_NATIVE.haptic(ms); else if (navigator.vibrate && IS_TOUCH) navigator.vibrate(ms) } catch (e) { } }
