// Dumps SYS data + sky seeds from the game source, and checks gates/markets/planet kinds.
const fs = require('fs');
const root = process.argv[2];
const src = fs.readFileSync(root + '/src/b_world.js', 'utf8');
const V3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
const a = src.indexOf('const SYS = {'), b = src.indexOf('for (const k in SYS)');
const SYS = new Function('V3', src.slice(a, b) + '; return SYS;')(V3);
const seedExpr = (src.match(/const sd = (.*); buildSky\(sys, sd\)/) || src.match(/buildSky\(sys, (.*)\);\n/))[1]; // 0.19.6: the seed is kept in sd for the far worlds too
const seedOf = new Function('id', 'return ' + seedExpr);
const plk = new Function('return ' + src.match(/const PL_KIND = (\{[^}]*\})/)[1])();
const loot = fs.readFileSync(root + '/src/e_loot.js', 'utf8');
const mk = loot.slice(loot.indexOf('const MARKET = {'), loot.indexOf('const SHIP_CARGO'));
const MARKET = new Function(mk + '; return MARKET;')();
const com = loot.match(/const COM = \{[\s\S]*?\n\};/);
let COM = null; try { COM = new Function(com[0] + '; return COM;')() } catch (e) {}
const ORE = new Function(loot.match(/const ORE = \{[\s\S]*?\};/)[0] + '; return ORE;')();
const out = {}, problems = [];
const segD = (p, a, b) => { const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }, t = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y + (p.z - a.z) * ab.z) / (ab.x ** 2 + ab.y ** 2 + ab.z ** 2))); return Math.hypot(p.x - a.x - ab.x * t, p.y - a.y - ab.y * t, p.z - a.z - ab.z * t) };
const ids = Object.keys(SYS);
for (const id of ids) {
  const s = SYS[id], seed = seedOf(id);
  if (!(typeof seed === 'number' && isFinite(seed))) problems.push(`${id}: bad sky seed ${seed}`);
  if (!(id in plk)) problems.push(`${id}: no PL_KIND`);
  for (const g of s.gates) {
    if (!SYS[g.to]) { problems.push(`${id}: gate to unknown ${g.to}`); continue }
    const back = SYS[g.to].gates.filter(x => x.to === id);
    if (back.length !== 1) problems.push(`${id} -> ${g.to}: ${back.length} return gates`);
    else if (!!back[0].hole !== !!g.hole) problems.push(`${id} <-> ${g.to}: hole flag mismatch`);
  }
  const dup = s.gates.map(g => g.to).filter((t, i, a) => a.indexOf(t) !== i); if (dup.length) problems.push(`${id}: duplicate gates to ${dup}`);
  // gate spacing: no two gates / stations in a system closer than 2500
  const pts = [...s.gates.map(g => ['gate ' + g.to, g.pos]), ...s.stations.map(t => ['stn ' + t.id, t.pos]), ...(s.bases || []).map(t => ['base ' + t.id, t.pos])];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const p = pts[i][1], q = pts[j][1], d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); if (d < 2500) problems.push(`${id}: ${pts[i][0]} and ${pts[j][0]} only ${d | 0} m apart`) }
  // planet vs gates/stations: nothing inside the planet
  for (const [n, p] of pts) { const q = s.planet.pos, d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); if (d < s.planet.r * 1.15) problems.push(`${id}: ${n} is inside/too near the planet (${d | 0} m, r ${s.planet.r})`) }
  for (const f of s.fields) { if (!ORE[f.name]) problems.push(`${id}: field ${f.name} has no ore table`); else for (const c of ORE[f.name]) if (COM && !COM[c]) problems.push(`${id}: field ${f.name} unknown ore ${c}`); const q = s.planet.pos, d = Math.hypot(f.pos.x - q.x, f.pos.y - q.y, f.pos.z - q.z); if (d < s.planet.r * 1.1 + f.r) problems.push(`${id}: field ${f.name} overlaps the planet`) }
  for (const l of s.lanes) { if (segD(s.planet.pos, l.a, l.b) < s.planet.r * 1.15) problems.push(`${id}: lane ${l.name} passes through the planet`); for (const f of s.fields) if (segD(f.pos, l.a, l.b) < f.r * .8) problems.push(`${id}: lane ${l.name} cuts through field ${f.name}`) }
  for (const t of s.stations) { if (!MARKET[t.id]) problems.push(`${id}: station ${t.id} has no market`); }
  out[id] = { name: s.name, neb: s.neb, sunCol: s.sun[0], sunDir: s.sun[1], seed, gal: s.gal, hidden: !!s.hidden, gates: s.gates.map(g => g.to), stations: s.stations.map(t => t.id + ':' + t.kind) };
}
if (COM) for (const k in MARKET) for (const side of ['pay', 'sell']) for (const c in MARKET[k][side]) if (!COM[c]) problems.push(`market ${k}: unknown commodity ${c}`);
// reachability from haven
const seen = new Set(['haven']); const q = ['haven']; while (q.length) { for (const g of SYS[q.shift()].gates) if (!seen.has(g.to)) { seen.add(g.to); q.push(g.to) } }
for (const id of ids) if (!seen.has(id)) problems.push(`${id}: unreachable from haven`);
// galaxy map overlap
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const p = SYS[ids[i]].gal, r = SYS[ids[j]].gal, d = Math.hypot(p[0] - r[0], p[1] - r[1]); if (d < .7) problems.push(`map: ${ids[i]} and ${ids[j]} only ${d.toFixed(2)} apart`) }
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out)); // optional dump for other tools
console.log(ids.length, 'systems;', COM ? Object.keys(COM).length + ' commodities' : 'COM not parsed');
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'No problems found');
for (const id of ids) console.log(id.padEnd(9), 'seed', String(out[id].seed).padEnd(5), 'gal', JSON.stringify(out[id].gal).padEnd(12), 'gates:', out[id].gates.join(','), '| stn:', out[id].stations.join(','));
