// The shared look against the old picture: the same drives to the same moments, once with ?look=0 and once with the look. Saves pictures and prints ms a frame for drawing only.
// node tools/look.mjs <out dir>   Waits for a free card and an empty chair by itself (card.mjs).
import { chromium } from './card.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.resolve(process.argv[2] || 'shots'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d) }) });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] }), errs = [];
/* 60 frames a second at most while a game plays itself in here: uncapped, the card passes 85 C (Jacob's rule) */
const CAP60 = () => { const raf = window.requestAnimationFrame.bind(window); let q = new Map(), on = false, last = 0, id = 0;
  const pump = t => { if (t - last < 15.5) return raf(pump); last = t; on = false; const l = q; q = new Map(); for (const f of l.values()) { try { f(t) } catch (e) { setTimeout(() => { throw e }) } } };
  window.requestAnimationFrame = f => { q.set(++id, f); if (!on) { on = true; raf(pump) } return id }; window.cancelAnimationFrame = i => q.delete(i) };
const mid = l => { const s = [...l].sort((a, b) => a - b); return +s[s.length >> 1].toFixed(2) };
const SHOTS = [['hangar', 9], ['battle', 12]];   /* place, seconds in */
let bad = 0;
try {
  for (const mode of ['old', 'new']) {
    const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
    pg.on('pageerror', e => errs.push(mode + ' ' + e.message)); pg.on('console', m => /error|warning/.test(m.type()) && !/404/.test(m.text()) && errs.push(mode + ' ' + m.text().slice(0, 400)));
    await pg.addInitScript(() => { let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } });
  await pg.addInitScript(CAP60);
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html${mode === 'old' ? '?look=0' : ''}`);
    await pg.waitForFunction(() => window.__nl && __nl.CUR, null, { timeout: 90000 }); await pg.waitForTimeout(5000);
    for (const [name, secs] of SHOTS) {
      await pg.evaluate(n => { if (window.__raf) { window.requestAnimationFrame = window.__raf; window.__raf(window.__frame) } __nl.SAVE.started = 1; document.getElementById('title').style.display = 'none';
        if (n === 'battle') __nl.startMode('battle'); else if (n === 'hangar') { __nl.SAVE.sys = 'ashgate'; __nl.startMode('campaign') }   /* a system with no station, on purpose: Continue Campaign must still open the last station */
        else __nl.jumpNow(n) }, name);
      await pg.waitForTimeout(secs * 1000);
      await pg.screenshot({ path: `${OUT}/${name}_${mode}_live.jpg`, type: 'jpeg', quality: 92 });   /* the game's own frame: the hangar and menus are only in this one */
      const got = await pg.evaluate(async () => { window.__raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__frame = f; return 0 }; await new Promise(r => setTimeout(r, 80));
        const R = __nl.renderer, g = R.getContext(), px = new Uint8Array(4), one = () => { __nl.drawNow(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px) }, T = [];
        { const t = performance.now(); let k = 0; while (performance.now() - t < 1200) { one(); if (++k % 20 === 0) await new Promise(r => setTimeout(r, 0)) } }   /* an idle card runs at a low clock: wake it first, then measure without long gaps */
        for (let n = 0; n < 7; n++) { const a = performance.now(); for (let i = 0; i < 15; i++) one(); T.push((performance.now() - a) / 15); await new Promise(r => setTimeout(r, 5)) }
        const w = g.drawingBufferWidth, h = g.drawingBufferHeight; __nl.drawNow(); let s = 0; for (let y = 1; y < 12; y++) for (let x = 1; x < 20; x++) { g.readPixels(w * x / 20 | 0, h * y / 12 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); s += px[0] + px[1] + px[2] }
        return { T, lum: +(s / 209 / 3).toFixed(1), look: !!__nl.LOOK, gpu: (() => { const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' })() } });
      await pg.evaluate(() => new Promise(r => window.__raf(() => { __nl.drawNow(); window.__raf(r) }))); await pg.screenshot({ path: `${OUT}/${name}_${mode}.jpg`, type: 'jpeg', quality: 92 });
      if (got.lum < 6) { bad = 1; console.log('PICTURE IS BLACK', name, mode) }
      if (got.look !== (mode === 'new')) { bad = 1; console.log('LOOK IS ' + (got.look ? 'ON' : 'OFF'), name, mode) }
      console.log(JSON.stringify({ mode, name, gpu: got.gpu.slice(0, 60), brightness: got.lum, ms: mid(got.T), best: +Math.min(...got.T).toFixed(2) })) }
    await pg.close(); await new Promise(r => setTimeout(r, 15000)) }
} catch (e) { bad = 1; console.log('FAILED', e.message.slice(0, 600)) }
finally { console.log('messages', JSON.stringify([...new Set(errs)].slice(0, 8))); await br.close(); srv.close() }
process.exit(bad);
