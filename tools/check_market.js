// Market check: trade runs must pay, and no station may be a money machine.
// Usage: node tools/check_market.js .
// The price rule here mirrors the Trade tab in src/h_ui.js (ask, price). Change both together.
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.'), rd = f => fs.readFileSync(root + '/' + f, 'utf8');
const M = Math, l = rd('src/e_loot.js'), a = l.indexOf('const COM = {'), b = l.indexOf('const SHIP_CARGO');
const { COM, MARKET, ASKF } = new Function('M', 'CR', 'perk', l.slice(a, b) + '; return { COM, MARKET, ASKF };')(Math, 10, () => 0);
const w = rd('src/b_world.js'), kindOf = id => { const m = new RegExp("id: '" + id + "'[^}]*?kind: '(\\w+)'").exec(w); return m && m[1] };
const ui = rd("src/h_ui.js");
const bad = [], P = s => bad.push(s);
const ask = (mk, k, rep) => M.max(2, M.round(COM[k].p * (mk.sell[k] ? mk.sell[k] * ASKF : 1.25) * (1 + rep)));
const bid = (mk, k, lawless, bar, rep) => { const cm = COM[k].cat === 'Contraband' ? (lawless ? 1.7 : .55) : 1, v = M.max(1, M.round(COM[k].p * (mk.sell[k] || mk.pay[k] || 1) * cm * (.25 + .06 * bar) * (1 - rep))); return mk.sell[k] ? M.max(1, M.min(v, M.floor(ask(mk, k, rep) * .85))) : v };
const ids = Object.keys(MARKET);
for (const id of ids) {
  const mk = MARKET[id], kind = kindOf(id); if (!kind) P(`${id}: no such station in the galaxy`);
  for (const k of [...Object.keys(mk.pay), ...Object.keys(mk.sell)]) if (!COM[k]) P(`${id}: unknown good ${k}`);
  for (const k in mk.sell) if (mk.pay[k]) P(`${id}: sells ${k} and also pays extra for it`);
  // no profit at one counter, at any Barter level or Trade Guild standing
  for (const bar of [0, 4]) for (const rep of [-.1, 0, .15]) for (const k in COM) if (mk.sell[k] && bid(mk, k, kind === 'free', bar, rep) >= ask(mk, k, rep)) P(`${id}: ${k} sells back for as much as it costs (Barter ${bar}, standing ${rep})`);
}
// every good on sale makes money somewhere, with no Barter perk and neutral standing
let best = null, n = 0, good = 0;
for (const id of ids) for (const k in MARKET[id].sell) {
  if (!COM[k]) continue; const cost = ask(MARKET[id], k, 0); let wins = 0, top = 0;
  for (const to of ids) { if (to === id) continue; const g = bid(MARKET[to], k, kindOf(to) === 'free', 0, 0) - cost; n++; if (g > 0) { wins++; good++ } top = M.max(top, g) }
  if (wins < (COM[k].cat === 'Contraband' ? 2 : 3)) P(`${id}: ${k} makes money at only ${wins} other stations`); // contraband only sells at lawless stations, by design
  const perT = top / COM[k].w; if (!best || perT > best.perT) best = { id, k, perT, top };
}
console.log(`${ids.length} markets. ${good} of ${n} runs make money with no Barter perk.`);
console.log(`Richest good by weight: ${COM[best.k].n} from ${best.id}, ${best.top} cr a unit.`);
if (bad.length) { console.log(bad.map(s => '  PROBLEM ' + s).join('\n')); process.exit(1) }
console.log('No problems found');
