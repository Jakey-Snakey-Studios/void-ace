/* Void Ace offline cache. Made by tools/mksw.py from tools/sw_template.js: change the template, not this file.
   It keeps the game page and every game file on the device, so the game opens and plays with no connection.
   - Each file is stored under its address plus a fingerprint of its contents (FILES). A new build ships a new copy of this
     file with new fingerprints; it fetches only the files that changed, then takes over, so the page and its files always match.
   - A file is stored only if its contents match the fingerprint, so a half-finished upload on the site can never be kept.
   - Music is played by the browser in slices (Range requests); slices are cut from the stored copy.
   - Anything that goes wrong falls back to a plain network request. */
const NAME = 'void-ace-next', OLD = [], PAGE_HASH = '5ac5de4cc899', FILES = {"../apple-touch-icon.png":"a0f9844bf08a","../icon-192.png":"3a84dd44cf97","../icon-512.png":"527d1e69c305","../jss-cursor.js":"247e3229a455","../jss-cursor2.js":"8978f460cc7c","../jss-dev.js":"8965b2b77dc2","../lib/draco/draco_decoder.wasm":"11866a8962e6","../lib/draco/draco_wasm_wrapper.js":"94c57ad1f8ec","../lib/jsm/environments/RoomEnvironment.js":"a41e91981bed","../lib/jsm/libs/fflate.module.js":"634a59693a60","../lib/jsm/libs/meshopt_decoder.module.js":"56d88825d199","../lib/jsm/loaders/DRACOLoader.js":"32b9f37bea0b","../lib/jsm/loaders/EXRLoader.js":"568f73eeecf4","../lib/jsm/loaders/GLTFLoader.js":"72125f26c5de","../lib/jsm/postprocessing/EffectComposer.js":"4fb2e598b5e6","../lib/jsm/postprocessing/MaskPass.js":"073ba17b3f57","../lib/jsm/postprocessing/OutputPass.js":"de15d70efd8c","../lib/jsm/postprocessing/Pass.js":"7d7a080e24e1","../lib/jsm/postprocessing/RenderPass.js":"3977ba9369ec","../lib/jsm/postprocessing/ShaderPass.js":"5e27d49c3017","../lib/jsm/postprocessing/UnrealBloomPass.js":"aa8e3d1e2d3d","../lib/jsm/shaders/CopyShader.js":"4a948e9acb0f","../lib/jsm/shaders/LuminosityHighPassShader.js":"c641db1eaba0","../lib/jsm/shaders/OutputShader.js":"2ff40bb60e9b","../lib/jsm/utils/BufferGeometryUtils.js":"1fbbb6214482","../lib/jsm/utils/SkeletonUtils.js":"24ebe3b49ae2","../lib/jss-look.js":"83244414af24","../lib/three.module.min.js":"512c8b83df15","../manifest.json":"8bcafaea1428","../models/ck_wasp.glb":"1c8781474e06","../models/env_warehouse.json":"4d4855cc95c1","../models/gateway.glb":"a61c13fe3208","../models/hangar_kit.json":"5ba318ed3cc4","../models/hangar_props.json":"d239551419e5","../models/sf_blastdoor.glb":"f0bfa1e8646b","../models/sf_emplacement.glb":"898b45f31f02","../models/sf_pdc.glb":"b0c4c939d7ce","../models/sf_pirhub.glb":"9dbb39a586e3","../models/sf_railgun.glb":"3b5e965890b4","../models/sf_reactor.glb":"3685f933476a","../models/sf_shieldgen.glb":"2c889a95ec5e","../models/sf_tanker.glb":"e72b6c923e2a","../models/sf_truss.glb":"61be9334b453","../models/ship_AshWar.glb":"12b77f5697fb","../models/ship_Bob.json":"cc79072086a5","../models/ship_Challenger.json":"a1d6411bf523","../models/ship_Corsair.json":"65d1c2cd3e73","../models/ship_Delta.json":"866eb2e4ab91","../models/ship_Dispatcher.json":"cf7e0eee9b62","../models/ship_Executioner.json":"304aa7da0fd7","../models/ship_Imperial.json":"2bb45a6f6156","../models/ship_Insurgent.json":"5274bad79c14","../models/ship_Lancer.json":"d1fc58586c5c","../models/ship_Marauder.glb":"c170281a3284","../models/ship_Northstar.json":"35a56ff8a9a4","../models/ship_Omen.json":"992e9f8b3056","../models/ship_Pancake.json":"9df5afcfb635","../models/ship_PirCarrier.glb":"84e4aee6b7bb","../models/ship_Reaper.json":"29efe9be7326","../models/ship_Requiem.glb":"5f6de70232a7","../models/ship_Resolute.glb":"064234b8be77","../models/ship_Spitfire.json":"c5749fab6810","../models/ship_Striker.json":"3dbca0c7fcb5","../models/ship_Wraith.json":"125677c73d66","../models/ship_Zenith.json":"c12a45e488a9","../models/ship_kit.glb":"9fd3c5c78514","../models/ship_parts.glb":"3f1f3fc28dce","../models/st_module.glb":"aeb19f8c3c25","../models/turret_Gun_8.json":"778724a0fdf5","../models/turret_Gun_9.json":"e5356d5f87ba","../models/turret_Laser_Doble.json":"1cfd89ebb002","../models/turret_Laser_Quad.json":"944367572e60","../models/turret_Long_1.json":"ded78eddb7b4","../models/v123/ship_Spitfire.json":"c5749fab6810","../music/hangar-ambience.mp3":"eb333b1c6bb7","../music/holst-jupiter.mp3":"48bd13593a40","../music/holst-mars.mp3":"495c8de24c9f","../music/holst-venus.mp3":"86e88db6e594","../sfx/alarm.mp3":"e72ecbf50630","../sfx/alert.mp3":"cf670641c0a6","../sfx/bcharge.mp3":"e59b692b15e8","../sfx/beam.mp3":"b3b7291b86ef","../sfx/beamfire.mp3":"7463737fede8","../sfx/beep.mp3":"c58b2e1e6bf5","../sfx/bigboom.mp3":"24517730da96","../sfx/boom.mp3":"796b6840e835","../sfx/boost.mp3":"38b2390f6cc5","../sfx/breakup.mp3":"bb02e5da684b","../sfx/cannon.mp3":"f1f1a889e8b1","../sfx/capboom.mp3":"c9867492857e","../sfx/caphit.mp3":"6cc1cd10be8b","../sfx/click.mp3":"e6a7ad018e30","../sfx/crash.mp3":"fc996dcd1dae","../sfx/cruiseon.mp3":"2f90f3fe1ddd","../sfx/denise.mp3":"983bf10543b6","../sfx/droidui.mp3":"e166fd9c728d","../sfx/elaser.mp3":"43aba2a3fcda","../sfx/engloop.mp3":"7684e0b10c15","../sfx/flak.mp3":"5ccefb447334","../sfx/flyby.mp3":"8c788f83a65c","../sfx/hull.mp3":"46f1cc28ffc3","../sfx/humloop.mp3":"155582a758d3","../sfx/kill.mp3":"be6ea008eaa0","../sfx/lane.mp3":"97a2052a5638","../sfx/laser.mp3":"ce12fb65ca0b","../sfx/missile.mp3":"f46d7cbc7be0","../sfx/pickup.mp3":"517e0103dda7","../sfx/plasmaby.mp3":"bf5c28023eb4","../sfx/shield.mp3":"9fb93d41ee5a","../sfx/story_arden.mp3":"bae8076297f5","../sfx/story_denise.mp3":"35f4dbe6b619","../sfx/story_hale.mp3":"61b1ce2c6e0a","../sfx/story_kade.mp3":"ff5d6f75bca0","../sfx/story_quill.mp3":"1e702ea31f04","../sfx/story_vera.mp3":"3ed0e357ea4c","../sfx/story_vex.mp3":"d1b3e2abed45","../sfx/tractor.mp3":"28599f5e9517","../sfx/uiswoosh.mp3":"567f0fa2df88","../sfx/v126/denise.mp3":"534783ab2c7a","../sfx/v126/hull.mp3":"0640afa280d0","../sfx/v128/d_drone_call.mp3":"810a8db9834b","../sfx/v128/d_drone_down.mp3":"f777af12b1b4","../sfx/v128/d_drone_end.mp3":"7ceead72c1cf","../sfx/v128/d_drone_ready.mp3":"84bc3b44f9d2","../sfx/v128/rad_r1.mp3":"800ee07a4c32","../sfx/v128/rad_r2.mp3":"314144956a14","../sfx/v128/rad_r3.mp3":"5e43ad45fa53","../sfx/v128/rad_r4.mp3":"e84a0da8bbb2","../sfx/v128/rad_r5.mp3":"47956541f139","../sfx/v128/rad_r6.mp3":"ebc467cbba92","../sfx/v130/thunder1.mp3":"b5baae9aa9a9","../sfx/v130/thunder2.mp3":"95d624902cd3","../sfx/v130/thunder3.mp3":"d060ec4be412","../sfx/v130/thunder4.mp3":"d764848bac79","../sfx/v_await.mp3":"c822af0490ee","../sfx/v_denied.mp3":"a6191ca648ad","../sfx/v_hostile.mp3":"8bd1c010897d","../sfx/v_repair.mp3":"666289b4e70d","../sfx/v_target.mp3":"461636740231","../sfx/v_territory.mp3":"1d0010dc535c","../sfx/vortex.mp3":"98c7e3d6c9c5","../sfx/whoosh.mp3":"c760d103bcaa","../sfx/zoom.mp3":"d2e967a8d01f","../tex/bob_orange.webp":"111e0e4961cf","../tex/challenger_green.webp":"09cf7089d398","../tex/dispatcher_purple.webp":"6a40f90b391c","../tex/env_warehouse.png":"ef5f98b1c9e9","../tex/executioner_blue.webp":"c34eddae7536","../tex/fleet_detail.webp":"374f1104043c","../tex/fx_atlas.webp":"3aab6fb478d0","../tex/hangar_haven.webp":"0bd5909ce782","../tex/hex_c.webp":"742af8771bc8","../tex/hex_n.webp":"f5de671b4793","../tex/imperial_orange.webp":"06351b1b110c","../tex/imperial_red.webp":"00f62052e72e","../tex/insurgent_blue.webp":"42bff2855ac3","../tex/insurgent_purple.webp":"4dc026243ab2","../tex/insurgent_red.webp":"6bd797b22973","../tex/load/ashgate.webp":"173db4cff27e","../tex/load/aurora.webp":"6f29d6eb1803","../tex/load/bastion.webp":"0e0bf4ca21a5","../tex/load/brink.webp":"ace99ecc242d","../tex/load/cinder.webp":"1d5dd2f93611","../tex/load/corona.webp":"bb065584d62e","../tex/load/drift.webp":"e26a912b524b","../tex/load/front.webp":"2defb38df496","../tex/load/gloam.webp":"33938348e8a4","../tex/load/halcyon.webp":"679ffe2e5f58","../tex/load/harrow.webp":"eb902c763941","../tex/load/haven.webp":"536324ff4a48","../tex/load/hollow.webp":"e549e41e42b9","../tex/load/lantern.webp":"f55835ea7755","../tex/load/lumen.webp":"6fbc9695cc60","../tex/load/meridian.webp":"0cd6e4428bf8","../tex/load/pale.webp":"f4b80b0f86bf","../tex/load/rift.webp":"0e66babec8b8","../tex/load/scorch.webp":"38fd128eec60","../tex/load/solace.webp":"f4669a3f2e45","../tex/load/tarn.webp":"346025bf9575","../tex/load/tarsis.webp":"0a85b7c7fb56","../tex/load/veil.webp":"1e6435fba4d9","../tex/load/vigil.webp":"5e00ffcb4ca7","../tex/metal_c.webp":"040fc8e65097","../tex/metal_n.webp":"b0066bfb6d69","../tex/omen_orange.webp":"580d611c6234","../tex/pancake_orange.webp":"ac43f9444632","../tex/plates_c.webp":"885082624b7f","../tex/plates_n.webp":"635f41f69ce9","../tex/plates_r.webp":"66c165239498","../tex/pnl_c.webp":"f3e8eac2abfb","../tex/pnl_n.webp":"5c9fba7a0286","../tex/pnl_r.webp":"5147ab4923e9","../tex/rock_c.webp":"6fd0451cdbf1","../tex/rock_h.webp":"9c804fe1c7f3","../tex/rock_k.webp":"8666259f65af","../tex/spitfire_red.webp":"7a2506a2eea2","../tex/striker_blue.webp":"61a43b3eaccc","../tex/v123/bob_orange.webp":"111e0e4961cf","../tex/v123/challenger_green.webp":"09cf7089d398","../tex/v123/dispatcher_purple.webp":"6a40f90b391c","../tex/v123/executioner_blue.webp":"c34eddae7536","../tex/v123/fx_atlas.webp":"3aab6fb478d0","../tex/v123/imperial_orange.webp":"06351b1b110c","../tex/v123/imperial_red.webp":"00f62052e72e","../tex/v123/insurgent_blue.webp":"42bff2855ac3","../tex/v123/insurgent_purple.webp":"4dc026243ab2","../tex/v123/insurgent_red.webp":"6bd797b22973","../tex/v123/omen_orange.webp":"580d611c6234","../tex/v123/pancake_orange.webp":"ac43f9444632","../tex/v123/spitfire_red.webp":"7a2506a2eea2","../tex/v123/striker_blue.webp":"61a43b3eaccc","../tex/v123/zenith_red.webp":"92f48f43c964","../tex/zenith_red.webp":"92f48f43c964"};
const BASE = new URL('./', self.location).href, PAGE_PATH = new URL(BASE).pathname, PAGE_URL = BASE + 'index.html';
const ABS = new Map(); for (const k in FILES) ABS.set(new URL(k, BASE).href, FILES[k]);
ABS.set(PAGE_URL, PAGE_HASH);
const keyOf = (u, h) => u + '?h=' + h;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

// fetch one file fresh from the site and store it, but only if it is the file this build expects
async function put(c, u) {
  const res = await fetch(u, { cache: 'no-cache' }); if (!res.ok || res.status !== 200) throw new Error(u + ' ' + res.status);
  const buf = await res.clone().arrayBuffer(), h = hex(await crypto.subtle.digest('SHA-1', buf)).slice(0, 12);
  if (h === ABS.get(u)) await c.put(keyOf(u, h), new Response(buf, { status: 200, headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(buf.byteLength) } }));
  return { res, ok: h === ABS.get(u) };
}
let filling = null;
async function tell(done, total) { for (const cl of await self.clients.matchAll({ includeUncontrolled: true })) cl.postMessage({ t: 'offline', done, total }) }
// store every file that is not stored yet, three at a time; tells the page how far along it is
function fill() {
  return filling || (filling = (async () => {
    const c = await caches.open(NAME), have = new Set((await c.keys()).map(r => r.url)), all = [...ABS.keys()];
    const need = all.filter(u => !have.has(keyOf(u, ABS.get(u)))); let done = all.length - need.length, bad = 0;
    await tell(done, all.length);
    const work = async () => { for (let u; (u = need.pop());) { try { const r = await put(c, u); if (r.ok) done++; else bad++ } catch (e) { bad++ } if (done % 4 === 0 || !need.length) await tell(done, all.length) } };
    await Promise.all([work(), work(), work()]);
    await tell(done, all.length);
    return !bad;
  })().finally(() => { filling = null }));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), first = !(await c.keys()).length;
  if (first) { const r = await put(c, PAGE_URL); if (!r.ok) throw new Error('page does not match this build yet') } // first visit: just the page; the files follow in the background
  else if (!(await fill())) throw new Error('could not fetch every changed file'); // an update: everything that changed, or the old build stays
  if (first) await self.skipWaiting(); // an update waits until the page says the player is not in flight
})()));
// taking over: the older build's copies of changed files go now (an update only gets here once its full set is stored)
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of OLD) await caches.delete(n);
  const c = await caches.open(NAME); for (const r of await c.keys()) { const u = r.url.split('?h=')[0]; if (keyOf(u, ABS.get(u)) !== r.url) await c.delete(r) }
  await self.clients.claim();
})()));
self.addEventListener('message', e => { const m = e.data || {}; if (m.t === 'fill') e.waitUntil(fill()); if (m.t === 'takeover') self.skipWaiting() });

async function slice(res, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim()); if (!m || (m[1] === '' && m[2] === '')) return res;
  const buf = await res.arrayBuffer(), n = buf.byteLength;
  let s = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], en = m[1] === '' || m[2] === '' ? n - 1 : Math.min(+m[2], n - 1);
  if (s >= n || s > en) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(buf.slice(s, en + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': 'bytes ' + s + '-' + en + '/' + n, 'Content-Length': String(en - s + 1), 'Accept-Ranges': 'bytes' } });
}
async function serve(req, u) {
  try {
    const c = await caches.open(NAME); let res = await c.match(keyOf(u, ABS.get(u)));
    if (!res) { const r = await put(c, u); res = r.res } // not stored yet: straight from the site, and kept if it is the right file
    const range = req.headers.get('range');
    return range ? await slice(res, range) : res;
  } catch (e) { return fetch(req) }
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.cache === 'no-store') return;
  const url = new URL(r.url); if (url.origin !== self.location.origin) return;
  let u = url.origin + url.pathname;
  if (r.mode === 'navigate') { if (url.pathname !== PAGE_PATH && u !== PAGE_URL) return; u = PAGE_URL }
  if (!ABS.has(u)) return;
  e.respondWith(serve(r, u));
});
