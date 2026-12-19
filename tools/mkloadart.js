/* Loading screen art (Dec 19): shoots every system from inside the game, from beside its station (or pirate base, or gate) looking at
   its planet, with the HUD, the player's ship and the lane markers hidden, at 1280x720. Convert the shots to tex/load/<id>.webp
   (WebP quality 72, about 40 KB each). Re-run it when a system's sky, planet or station changes.
   Usage: serve the repo folder (python3 -m http.server 8765), stage the build (tools/stage.sh), then
   node tools/mkloadart.js [ids, comma separated]       (OUT=folder for the JPEGs, URL=page to shoot)
   Needs Playwright with Chromium; it renders with SwiftShader, so no graphics card is needed. */
const { chromium } = require('playwright');
const OUT = (process.env.OUT || '/tmp/loadart') + '/', URL = process.env.URL || 'http://localhost:8765/next/index.html';
const only = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('console', m => { if (m.type()==='error') console.log('ERR', m.text().slice(0,200)) });
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0,200)));
  await p.goto(URL + '?q=0#qa-hold-mute', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__qa && /holding/.test(document.body.innerText), null, { timeout: 240000 }).catch(()=>{});
  await p.waitForTimeout(1500);
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas.capme{visibility:visible!important}' });
  await p.evaluate(() => window.__nl.renderer.domElement.classList.add('capme'));
  const ids = only || await p.evaluate(() => Object.keys(window.__nl.SYS));
  for (const k of ids) {
    const info = await p.evaluate(async (k) => {
      const n = window.__nl, T = n.THREE; n.GAME.paused = false; n.jumpNow(k);
      for (let i = 0; i < 40; i++) n.step(1/60);
      const S = n.SYS[k], cur = n.CUR();
      let st = S.stations[0] ? S.stations[0].pos.clone() : (S.bases && S.bases[0]) ? S.bases[0].pos.clone() : S.gates[0].pos.clone();
      if (k === 'drift' || k === 'rift') { const pp = S.planet.pos.clone(); st = pp.clone().add(S.gates[0].pos.clone().sub(pp).normalize().multiplyScalar(S.planet.r * 2.3)) }
      let tgt = S.planet ? S.planet.pos.clone() : st.clone().add(S.sun[1].clone().normalize().multiplyScalar(20000));
      const d = tgt.clone().sub(st).normalize(), up = new T.Vector3(0,1,0), side = new T.Vector3().crossVectors(d, up).normalize();
      const c = st.clone().addScaledVector(d, -900).addScaledVector(side, 520).addScaledVector(up, 160);
      // hide the player's ship and anything near the camera
      const P = n.P(); if (P) P.m.visible = false;
      n.scene.traverse(o => { if ((o.isInstancedMesh && o.geometry && o.geometry.type === 'TorusGeometry') || (o.isLine && o.material && o.material.opacity < .2)) o.visible = false });
      n.GAME.paused = true;
      const cam = n.cam; cam.position.copy(c); cam.up.set(0,1,0); cam.lookAt(tgt.clone().lerp(st, .4)); cam.updateMatrixWorld();
      n.drawNow(); await new Promise(r => setTimeout(r, 50)); n.drawNow();
      return { name: S.name, planet: !!S.planet, st: !!S.stations[0] };
    }, k);
    await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + k + '.jpg', type: 'jpeg', quality: 92 });
    console.log(k, JSON.stringify(info));
  }
  await b.close();
})();
