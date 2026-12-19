
// ================= loot, cargo and mining (Freelancer cargo pods + tractor beam) =================
// Every item: n name, p base price, w weight (tonnes), cat category, r rarity (0 common, 1 uncommon, 2 rare, 3 legendary), c pod glow, d flavour text.
// Like a Fallout pack: lots of named junk worth a little, with the odd prize mixed in. Weight, not slots, fills the hold.
const COM = {
  // trade goods (bought and sold between stations)
  food: { n: 'Food Rations', p: 60, w: 1, cat: 'Trade', r: 0, c: [.6, .9, .5], d: 'Sealed crates of protein bars. Frontier stations always want more.' },
  med: { n: 'Medical Supplies', p: 140, w: .5, cat: 'Trade', r: 0, c: [.9, .95, 1], d: 'Stim packs, bandage foam and antibiotics.' },
  lux: { n: 'Luxury Goods', p: 300, w: .5, cat: 'Trade', r: 1, c: [1, .5, .8], d: 'Silk, real coffee and Earth wine.' },
  arms: { n: 'Light Arms', p: 170, w: 1, cat: 'Trade', r: 0, c: [1, .55, .3], d: 'Crated sidearms and rifles.' },
  // ore (mined from asteroids)
  iron: { n: 'Iron Ore', p: 30, w: 1, cat: 'Ore', r: 0, c: [.7, .55, .45], d: 'Raw iron. Heavy and cheap.' },
  nio: { n: 'Niobium', p: 115, w: 1, cat: 'Ore', r: 0, c: [.5, .85, .95], d: 'Superconductor ore for jump drives.' },
  gold: { n: 'Gold', p: 260, w: 1, cat: 'Ore', r: 1, c: [1, .85, .3], d: 'Still worth its weight, even out here.' },
  crys: { n: 'Void Crystals', p: 480, w: .5, cat: 'Ore', r: 2, c: [.7, .4, 1], d: 'Hum faintly when you hold them.' },
  ion: { n: 'Ion Crystals', p: 210, w: .5, cat: 'Ore', r: 1, c: [.6, .65, 1.6], d: 'Charged lattice crystals from ion storms.' },
  // salvage components (the useful bits of wrecks)
  scrap: { n: 'Salvaged Scrap', p: 45, w: 1, cat: 'Salvage', r: 0, c: [.75, .7, .62], d: 'Twisted hull plate. Somebody will melt it down.' },
  alloy: { n: 'Hull Alloys', p: 95, w: 1, cat: 'Salvage', r: 0, c: [.6, .75, .9], d: 'Clean armour panels, barely scorched.' },
  parts: { n: 'Engine Parts', p: 230, w: 1.5, cat: 'Salvage', r: 1, c: [1, .75, .3], d: 'Turbine blades and injector rings.' },
  wire: { n: 'Copper Wiring', p: 22, w: .2, cat: 'Salvage', r: 0, c: [1, .6, .35], d: 'A tangled loom of ship wiring.' },
  board: { n: 'Circuit Boards', p: 38, w: .1, cat: 'Salvage', r: 0, c: [.4, 1, .5], d: 'Scorched but the chips look fine.' },
  cell: { n: 'Fusion Cell', p: 120, w: .3, cat: 'Salvage', r: 1, c: [.4, 1, .9], d: 'Still holds a charge. Handle carefully.' },
  cool: { n: 'Coolant Canister', p: 55, w: .5, cat: 'Salvage', r: 0, c: [.5, .8, 1], d: 'Blue coolant sloshes inside.' },
  gyro: { n: 'Gyroscope', p: 85, w: .3, cat: 'Salvage', r: 0, c: [.8, .8, .9], d: 'Still spinning.' },
  optic: { n: 'Fibre Optics', p: 70, w: .1, cat: 'Salvage', r: 0, c: [.6, .9, 1], d: 'Glass threads that glow at the tips.' },
  servo: { n: 'Servo Motor', p: 95, w: .6, cat: 'Salvage', r: 0, c: [.85, .75, .6], d: 'From a gun turret or a landing leg.' },
  lens: { n: 'Laser Focus Lens', p: 160, w: .1, cat: 'Salvage', r: 1, c: [1, .4, .4], d: 'A cracked lens from a laser cannon.' },
  plas: { n: 'Plasma Coil', p: 210, w: .8, cat: 'Salvage', r: 1, c: [.8, .5, 1], d: 'Warm to the touch, even in vacuum.' },
  nav: { n: 'Nav Computer', p: 260, w: .4, cat: 'Salvage', r: 1, c: [.5, .9, 1], d: 'Holds star charts of somewhere.' },
  thr: { n: 'Thruster Nozzle', p: 140, w: 2, cat: 'Salvage', r: 0, c: [.9, .6, .3], d: 'Blackened bell from a fighter engine.' },
  shgen: { n: 'Shield Emitter', p: 340, w: 1, cat: 'Salvage', r: 2, c: [.4, .8, 1.2], d: 'Projects a bubble of force when powered.' },
  // junk (worth a little; sell it all)
  bolts: { n: 'Bent Hull Bolts', p: 6, w: .2, cat: 'Junk', r: 0, c: [.6, .6, .6], d: 'A bag of bent bolts.' },
  tins: { n: 'Empty Ration Tins', p: 3, w: .1, cat: 'Junk', r: 0, c: [.7, .7, .6], d: 'Licked clean.' },
  mug: { n: 'Pilot Mug', p: 8, w: .1, cat: 'Junk', r: 0, c: [.9, .9, .9], d: '"World\'s Okayest Pilot".' },
  pad: { n: 'Cracked Holo-Pad', p: 18, w: .1, cat: 'Junk', r: 0, c: [.5, .7, 1], d: 'The screen flickers with someone\'s grocery list.' },
  boot: { n: 'Mag Boot', p: 12, w: .5, cat: 'Junk', r: 0, c: [.5, .45, .4], d: 'Just the left one.' },
  helm: { n: 'Dented Flight Helmet', p: 25, w: .5, cat: 'Junk', r: 0, c: [.8, .8, .7], d: 'Somebody\'s name is scratched off.' },
  tape: { n: 'Duct Tape', p: 10, w: .1, cat: 'Junk', r: 0, c: [.7, .7, .7], d: 'Holds the galaxy together.' },
  dice: { n: 'Fuzzy Dice', p: 9, w: .1, cat: 'Junk', r: 0, c: [1, .6, .9], d: 'Hung from a cockpit canopy.' },
  toy: { n: 'Toy Spaceship', p: 14, w: .1, cat: 'Junk', r: 0, c: [.6, .8, 1], d: 'Plastic, with working lights.' },
  cards: { n: 'Deck Of Cards', p: 5, w: .1, cat: 'Junk', r: 0, c: [.9, .3, .3], d: 'Two aces of spades.' },
  pipe: { n: 'Lead Pipe', p: 7, w: .8, cat: 'Junk', r: 0, c: [.5, .5, .55], d: 'Why was this on a starship?' },
  // tech (valuable electronics)
  data: { n: 'Encrypted Data', p: 420, w: .1, cat: 'Tech', r: 2, c: [.75, .5, 1], d: 'Military-grade encryption. Haven Command pays well.' },
  core: { n: 'AI Core Fragment', p: 650, w: .2, cat: 'Tech', r: 2, c: [.4, 1, 1], d: 'It whispers numbers when you aren\'t listening.' },
  blk: { n: 'Flight Recorder', p: 380, w: .5, cat: 'Tech', r: 1, c: [1, .5, .2], d: 'The black box. Bounty offices buy these.' },
  holo: { n: 'Holo Projector', p: 190, w: .3, cat: 'Tech', r: 1, c: [.5, .8, 1], d: 'Projects a dancing hologram of a cat.' },
  chip: { n: 'Quantum Chip', p: 520, w: .05, cat: 'Tech', r: 2, c: [.9, .5, 1], d: 'Tiny, cold and very valuable.' },
  // contraband (pirate stations pay most, lawful ones pay little)
  stim: { n: 'Combat Stims', p: 240, w: .1, cat: 'Contraband', r: 1, c: [1, .3, .3], d: 'Banned in Coalition space. Pirates love them.' },
  spice: { n: 'Nebula Spice', p: 360, w: .3, cat: 'Contraband', r: 1, c: [1, .7, .2], d: 'Smells like cinnamon and trouble.' },
  slugs: { n: 'Illegal Railgun Slugs', p: 180, w: 1, cat: 'Contraband', r: 0, c: [.7, .7, .8], d: 'Armour-piercing. Very not legal.' },
  // relics (rare collectibles worth a fortune)
  badge: { n: 'Old Navy Badge', p: 700, w: .05, cat: 'Relic', r: 2, c: [1, .85, .4], d: 'From the first Coalition fleet.' },
  idol: { n: 'Alien Idol', p: 1400, w: .5, cat: 'Relic', r: 3, c: [.4, 1, .6], d: 'Nobody knows who carved it. It is warm.' },
  map: { n: 'Lost Star Map', p: 1100, w: .1, cat: 'Relic', r: 3, c: [.6, .7, 1.4], d: 'Shows jump holes nobody has charted.' },
  gem: { n: 'Singing Geode', p: 950, w: 1, cat: 'Relic', r: 3, c: [.9, .4, 1], d: 'Rings like a bell when the hull shakes.' },
  medal: { n: 'Ace Medal', p: 600, w: .05, cat: 'Relic', r: 2, c: [1, .75, .2], d: 'Awarded for twenty kills. Now it\'s yours.' },
};
// loot is light: a wreck crate weighs about a tonne, so you can loot for a long time before the hold fills (ore and trade goods stay at their full weight)
for (const k in COM) if (!['Ore', 'Trade'].includes(COM[k].cat)) COM[k].w = M.max(.02, M.round(COM[k].w * 20) / 100);
for (const k in COM) COM[k].p = M.max(1, M.round(COM[k].p * CR * (COM[k].cat === 'Junk' ? .4 : COM[k].cat === 'Salvage' && COM[k].r < 2 ? .7 : 1))) /* junk is junk: worth a few credits a piece */; // inflated prices: a junk bolt bag is 60 cr, an Alien Idol 14,000
const CATS = ['Junk', 'Salvage', 'Tech', 'Ore', 'Trade', 'Contraband', 'Relic'];
const RCOL = ['#d8dee6', '#6fe08a', '#47a8ff', '#ffbf3c'];
// loot tables: what each kind of wreck tends to carry
const LOOT_T = {
  pir: [['bolts', 6], ['tins', 5], ['tape', 4], ['dice', 3], ['cards', 3], ['pipe', 3], ['boot', 3], ['mug', 3], ['scrap', 6], ['wire', 6], ['board', 4], ['cool', 3], ['servo', 3], ['thr', 2], ['arms', 3], ['stim', 2], ['spice', 2], ['slugs', 2], ['lens', 2], ['cell', 2], ['blk', 1], ['holo', 1], ['medal', .4], ['idol', .15], ['map', .15]],
  dom: [['bolts', 3], ['helm', 3], ['pad', 3], ['alloy', 6], ['wire', 5], ['board', 5], ['optic', 4], ['gyro', 4], ['servo', 3], ['cell', 3], ['lens', 3], ['plas', 3], ['nav', 2], ['parts', 3], ['data', 2], ['chip', 1.5], ['core', 1], ['shgen', 1], ['blk', 1.5], ['badge', .5], ['medal', .5], ['gem', .15]],
  cap: [['alloy', 6], ['parts', 5], ['plas', 4], ['nav', 3], ['shgen', 3], ['cell', 4], ['optic', 3], ['data', 4], ['chip', 3], ['core', 2], ['blk', 2], ['arms', 3], ['badge', 1], ['medal', 1], ['idol', .4], ['map', .4], ['gem', .4]],
  cache: [['scrap', 5], ['bolts', 4], ['toy', 3], ['helm', 3], ['pad', 3], ['mug', 2], ['wire', 4], ['board', 4], ['cool', 3], ['gyro', 3], ['thr', 3], ['cell', 2], ['holo', 2], ['nav', 2], ['blk', 2], ['lux', 2], ['med', 2], ['food', 2], ['spice', 1.5], ['badge', .7], ['idol', .3], ['map', .3], ['gem', .3]],
};
function rollTbl(t) { const T = (LOOT_T[t] || LOOT_T.pir).map(([k, w]) => [k, COM[k].r >= 2 ? w * (1 + perk('luk') * .5) : w]); let s = 0; for (const [, w] of T) s += w; let r = M.random() * s; for (const [k, w] of T) { r -= w; if (r <= 0) return k } return T[0][0] }
function rollBox(t, n) { const o = {}; for (let i = 0; i < n; i++) { const k = rollTbl(t), q = COM[k].r >= 2 ? 1 : 1 + M.floor(M.random() * (COM[k].w <= .2 ? 4 : 2)); o[k] = (o[k] || 0) + q } return Object.entries(o) }

// what each station pays (multiplier) and sells cheap: trade runs between systems pay off
// A station never both sells a good and pays extra for it (tools/check_market.js). ASKF sets what a station asks for its surplus: on the same scale as what stations pay, so every run to another system makes money.
const ASKF = .27;
const MARKET = {
  haven_st: { pay: { data: 1.35, crys: 1.2, iron: 1.15, arms: .8 }, sell: { food: .7, med: .85 } },
  freeport: { pay: { arms: 1.45, parts: 1.3, food: 1.5, med: 1.4 }, sell: { gold: .75, scrap: .6, lux: .8 } },
  veil_obs: { pay: { crys: 1.6, nio: 1.4, lux: 1.4, med: 1.2 }, sell: { data: .75, food: .8 } },
  tarsis_ref: { pay: { food: 1.6, med: 1.5, parts: 1.4, iron: 1.3, nio: 1.25, gold: 1.2 }, sell: { alloy: .6, cool: .7 } }, // the refinery buys ore and sells what it makes of it
  aurora_ex: { pay: { lux: 1.6, data: 1.5, gold: 1.45, crys: 1.4, ion: 1.6 }, sell: { food: .7, med: .75, parts: .85 } },
  meridian_yd: { pay: { iron: 1.45, nio: 1.4, alloy: 1.3 }, sell: { arms: .75, parts: .8, data: .85 } },
  lumen_port: { pay: { parts: 1.6, med: 1.6, ion: 1.3, lux: 1.25 }, sell: { food: .55, crys: .8 } },
  fort_bastion: { pay: { arms: 1.6, med: 1.35, data: 1.3, ion: 1.3 }, sell: { iron: .8, food: .75 } },
  tarn_skim: { pay: { food: 1.55, parts: 1.5, med: 1.3 }, sell: { ion: .6, nio: .75, gold: .85 } },
  rustmarket: { pay: { scrap: 1.6, arms: 1.5, data: 1.4, lux: 1.3 }, sell: { parts: .6, gold: .7 } },
  solace_st: { pay: { med: 1.65, food: 1.4, crys: 1.4, data: 1.3 }, sell: { lux: .75 } },
  // second expansion: the rich inner worlds pay for luxuries and rare finds, the frontier pays for supplies, the lawless south pays for guns and contraband
  halcyon_prom: { pay: { lux: 1.75, gold: 1.5, crys: 1.5, spice: 1.4 }, sell: { food: .85, med: .8 } },
  sunwell: { pay: { ion: 1.7, crys: 1.5, parts: 1.3 }, sell: { data: .8, med: .8 } },
  farpoint: { pay: { food: 1.7, med: 1.6, parts: 1.55, arms: 1.4, lux: 1.2 }, sell: { iron: .5, nio: .65, gold: .75 } },
  lowlight: { pay: { slugs: 1.6, spice: 1.5, data: 1.45, scrap: 1.4 }, sell: { arms: .7, stim: .8, parts: .75 } },
  harrow_deep: { pay: { arms: 1.7, slugs: 1.5, med: 1.5, parts: 1.4, alloy: 1.4 }, sell: { scrap: .6, gold: .7, stim: .85 } },
  vigil_post: { pay: { data: 1.6, parts: 1.4, arms: 1.35, med: 1.3 }, sell: { food: .7 } },
  lantern_deep: { pay: { crys: 1.75, core: 1.5, ion: 1.4, food: 1.3 }, sell: { data: .7, med: .8 } },
};
const SHIP_CARGO = { striker: 20, bob: 15, dispatcher: 15, challenger: 30, spitfire: 25, executioner: 25, omen: 40, pancake: 60, zenith: 25, insurgent: 50, corsair: 25, delta: 15, reaper: 30, wraith: 20, northstar: 35, lancer: 45 };
const RAR = [{ n: 'Common', c: '#d8dee6', v: [.82, .86, .9], k: 4 }, { n: 'Rare', c: '#47a8ff', v: [.28, .6, 1], k: 8 }, { n: 'Epic', c: '#b78bff', v: [.7, .45, 1], k: 13 }, { n: 'Legendary', c: '#ffbf3c', v: [1, .75, .2], k: 20 }];
const MODS = { gun: 'Gun Coupler', shd: 'Shield Cell', hull: 'Armour Weave', eng: 'Thruster Tuning', mis: 'Warhead Core' };
const MOD_TXT = { gun: 'damage', shd: 'shields', hull: 'hull', eng: 'speed', mis: 'missile damage' };
if (!SAVE.cargo) SAVE.cargo = {}; if (!SAVE.mods) SAVE.mods = {};
const modPct = k => SAVE.mods[k] ? SAVE.mods[k].pct / 100 : 0;
for (const k in SAVE.cargo) if (!COM[k]) delete SAVE.cargo[k];
const cargoUsed = () => M.round((Object.entries(SAVE.cargo).reduce((a, [k, q]) => a + q * (COM[k] ? COM[k].w : 1), 0) + ((SAVE.mission && SAVE.mission.load) || 0)) * 100) / 100; // tonnes, with a hauling job's freight (Batch 3)
const cargoCap = () => (SHIP_CARGO[SAVE.ship] || 20) * 8 + 80 * (SAVE.upg.cargo || 0) + 40 * perk('bak'); // tonnes: a big hold, and each Cargo Hold level adds 80 t
const fmtT = t => (t < 10 ? M.round(t * 100) / 100 : M.round(t * 10) / 10).toLocaleString() + ' t';
// add as much of an item as fits; returns how many went in
function addCargo(k, q) { const room = cargoCap() - cargoUsed(), n = M.max(0, M.min(q, M.floor((room + 1e-6) / COM[k].w))); if (n > 0) SAVE.cargo[k] = (SAVE.cargo[k] || 0) + n; return n }

// ----- pods -----
const PODS = [];
const podGeo = new THREE.CylinderGeometry(1.1, 1.1, 2.6, 10); const bandGeo = new THREE.TorusGeometry(1.15, .18, 6, 16);
const podMat = new THREE.MeshStandardMaterial({ color: 0x8a96a8, metalness: .8, roughness: .35 });
const bandMats = {};
function bandMat(c) { const k = c.join(); return bandMats[k] || (bandMats[k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]).multiplyScalar(2), toneMapped: false })) }
function dropPod(p, kind, data) {
  if (kind === 'cash' && !data.scaled) { data.v *= CR; data.scaled = 1 }
  if (PODS.length > 60) { const i = PODS.findIndex(o => !o.cache); if (i >= 0) { scene.remove(PODS[i].m); PODS.splice(i, 1) } }
  const c = kind === 'wpn' ? [1.6, .9, .2] : kind === 'mod' ? RAR[data.tier].v : kind === 'cash' ? [1, .85, .25] : kind === 'box' ? (data.items.some(([k]) => COM[k].r >= 2) ? [.5, .7, 1.6] : [.5, 1.2, .9]) : COM[data.k].c;
  const g = new THREE.Group(); const body = new THREE.Mesh(podGeo, podMat); g.add(body);
  for (const y of [-.7, .7]) { const b = new THREE.Mesh(bandGeo, bandMat(c)); b.rotation.x = M.PI / 2; b.position.y = y; g.add(b) }
  g.scale.setScalar(kind === 'wpn' ? 1.8 : kind === 'mod' ? 1.5 : kind === 'box' ? 1.6 : 1.1); g.position.copy(p).add(_v1.set(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)));
  scene.add(g);
  const o = { m: g, kind, data, c, v: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(rnd(4, 14)), spin: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), life: 120, pull: false };
  PODS.push(o); return o;
}
function lootFor(s) {
  const fac = s.fac === 'dom' ? 'dom' : 'pir';
  if (M.random() < .55) dropPod(s.pos, 'cash', { v: M.round(rnd(60, 160) / 10) * 10 });
  dropPod(s.pos, 'box', { name: `${s.def.name} Wreck`, items: rollBox(fac, (fac === 'dom' ? 4 : 3) + M.floor(M.random() * 3) + perk('scr')) }); // a wreck: a crate of mixed salvage
  if (M.random() < (fac === 'dom' ? .14 : .09)) dropPod(s.pos, 'mod', rollMod(0));
}
function rollMod(boost) {
  const r = M.random() + boost; const tier = r > 1.12 ? 3 : r > .93 ? 2 : r > .65 ? 1 : 0;
  const k = pick(Object.keys(MODS)); const pct = RAR[tier].k + M.floor(rnd(0, 3));
  return { k, tier, pct, name: `${RAR[tier].n} ${MODS[k]}` };
}
function capLoot(pt) {
  capWorld(pt.cap, pt.off, _v2);
  const n = pt.kind === 'reactor' ? 10 : pt.kind === 'shield' ? 5 : 3;
  for (let i = 0; i < M.ceil(n / 2); i++) dropPod(_v2, 'box', { name: 'Capital Ship Salvage', items: rollBox('cap', 5 + M.floor(M.random() * 4)) });
  if (pt.kind !== 'turret') dropPod(_v2, 'mod', rollMod(pt.kind === 'reactor' ? .55 : .3));
  if (pt.kind === 'reactor') { const r = rollWeapon(); if (r) dropPod(_v2, 'wpn', r) }
  dropPod(_v2, 'cash', { v: pt.kind === 'reactor' ? 2500 : pt.kind === 'shield' ? 800 : 300 });
}
const tractorLine = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: new THREE.Color(.3, 1, .85).multiplyScalar(1.6), transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
tractorLine.frustumCulled = false; scene.add(tractorLine);
const trBuf = new Float32Array(16 * 6); tractorLine.geometry.setAttribute('position', new THREE.BufferAttribute(trBuf, 3).setUsage(THREE.DynamicDrawUsage));
let tractorSndT = 0;
// can anything in this pod go into a hold with this much room?
function podFits(o, room) {
  if (o.kind === 'com') return room + 1e-6 >= COM[o.data.k].w;
  if (o.kind === 'box') return o.data.items.some(([k]) => room + 1e-6 >= COM[k].w);
  return true; // credits, weapons and mods take no hold space
}
function updPods(dt) {
  const P = PLAYER && PLAYER.alive ? PLAYER : null; let lines = 0; const room = P ? cargoCap() - cargoUsed() : 0;
  for (let i = PODS.length - 1; i >= 0; i--) {
    const o = PODS[i]; o.life -= dt;
    o.m.rotation.x += o.spin.x * dt; o.m.rotation.y += o.spin.y * dt;
    if (P) {
      const d = o.m.position.distanceTo(P.pos);
      // a hold that can't take anything in this pod (not only a hold at 0 t: a 0.4 t gap can't take a 1 t crate) leaves the pod alone:
      // the beam lets go and gently pushes it clear, so it never bounces off the hull and sticks there (Jacob, Dec 12)
      const full = !podFits(o, room);
      if (full && o.pull) { o.pull = false; o.v.multiplyScalar(.2) }
      if (!o.pull && d < 260 + SAVE.upg.eng * 20 && !full) { o.pull = true; if (tractorSndT <= 0) { sfx('tractor', .35); tractorSndT = 1.2; say('loot') } }
      if (full && d < 140) { _v1.copy(o.m.position).sub(P.pos); const k = M.max(1, _v1.length()); o.v.lerp(_v1.multiplyScalar((22 + P.spd * .25) / k).add(P.vel), 1 - M.exp(-dt * 1.5)) } // drift it off at an easy pace, matching our speed so it never hits the hull
      if (o.pull) {
        _v1.copy(P.pos).sub(o.m.position).normalize(); o.v.lerp(_v1.multiplyScalar(60 + (260 - M.min(260, d)) * 1.2 + P.spd), 1 - M.exp(-dt * 4));
        if (lines < 16) { trBuf.set([P.pos.x, P.pos.y - P.h * .3, P.pos.z, o.m.position.x, o.m.position.y, o.m.position.z], lines * 6); lines++ }
        if (d < P.r + 3) { if (collect(o)) { scene.remove(o.m); PODS.splice(i, 1); continue } o.pull = false; o.v.copy(o.m.position).sub(P.pos).normalize().multiplyScalar(25).add(P.vel) } // what didn't fit floats off, clear of the hull
      } else o.v.multiplyScalar(M.exp(-dt * .4));
      if (full && d < 200 && !o.warned) { o.warned = true; banner('Cargo Hold Full', 'Sell at a station or upgrade your ship'); say('full') }
    }
    o.m.position.addScaledVector(o.v, dt);
    if (M.random() < dt * 3) emit(o.m.position, null, .5, 3.5, 5, [o.c[0] * .9, o.c[1] * .9, o.c[2] * .9], .5);
    if (o.life <= 0) { scene.remove(o.m); PODS.splice(i, 1) }
  }
  // ore-rich rocks glint with their ore colour so you can spot them
  if (P && CUR) for (const F of CUR.fields) { if (F.f.pos.distanceToSquared(P.pos) > (F.f.r + 1800) ** 2) continue; for (const rk of F.rocks) { if (!rk.rich || rk.gone || M.random() > dt * 5) continue; if (rk.p.distanceToSquared(P.pos) > 1500 * 1500) continue; _v2.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rk.s * .95).add(rk.p); emit(_v2, null, rnd(.4, .9), rk.s * .12, rk.s * .2, [rk.richC[0] * 2, rk.richC[1] * 2, rk.richC[2] * 2], 1) } }
  tractorSndT -= dt;
  tractorLine.geometry.setDrawRange(0, lines * 2); tractorLine.geometry.attributes.position.needsUpdate = true; tractorLine.material.opacity = .45 + .25 * M.sin(performance.now() / 70);
}
function collect(o) {
  sfx('pickup', .5, rnd(.95, 1.08));
  if (o.kind === 'cash') { SAVE.cash += o.data.v; feed(`<b>+${fmt(o.data.v)} cr</b> Credit chip`) }
  else if (o.kind === 'com') { const q = addCargo(o.data.k, o.data.q); if (q > 0) feed(`<b>+${q}</b> <span style="color:${RCOL[COM[o.data.k].r]}">${COM[o.data.k].n}</span>`); if (q < o.data.q) { o.data.q -= q; save(); return false } }
  else if (o.kind === 'box') { // a wreck crate: take everything that fits, leave the rest floating
    const got = [], left = [];
    for (const [k, q] of o.data.items) { const n = addCargo(k, q); if (n) got.push([k, n]); if (n < q) left.push([k, q - n]) }
    got.sort((a, b) => COM[b[0]].r - COM[a[0]].r).slice(0, 4).reverse().forEach(([k, n]) => feed(`<b>+${n}</b> <span style="color:${RCOL[COM[k].r]}">${COM[k].n}</span>`));
    if (got.some(([k]) => COM[k].r >= 3)) { banner('Legendary Find', got.filter(([k]) => COM[k].r >= 3).map(([k]) => COM[k].n).join(', ')); sfx('alert', .6) }
    if (left.length) { o.data.items = left; save(); if (!o.warned) { o.warned = true; banner('Cargo Hold Full', 'Sell at a station or upgrade your hold'); say('full') } return false }
  }
  else if (o.kind === 'wpn') collectWeapon(o.data);
  else if (o.kind === 'mod') {
    const m = o.data, cur = SAVE.mods[m.k];
    if (!cur || m.pct > cur.pct) { SAVE.mods[m.k] = m; banner(`${m.name}`, `Equipped: +${m.pct}% ${MOD_TXT[m.k]}`); sfx('alert', .55); say('mod'); applyMods() }
    else { const v = 150 * (m.tier + 1) * CR; SAVE.cash += v; feed(`<b>+${v} cr</b> Sold spare ${m.name}`) }
  }
  save(); return true;
}
function applyMods() { if (!PLAYER) return; const st = playerStats(); const f = PLAYER.hp / PLAYER.hpMax; PLAYER.shMax = st.sh; PLAYER.hpMax = st.hp; PLAYER.hp = M.min(st.hp, st.hp * f) }
// salvage caches: wreckage left drifting around each system, worth a detour
function spawnCaches(id) {
  const pts = [];
  for (const F of CUR.fields) for (let i = 0; i < 2; i++) { const a = rnd(0, TAU); pts.push(F.f.pos.clone().add(V3(M.cos(a) * F.f.r * rnd(.3, .9), rnd(-80, 80), M.sin(a) * F.f.r * rnd(.3, .9)))) }
  for (const L of CUR.lanes) { const p = L.ln.a.clone().lerp(L.ln.b, rnd(.3, .7)); pts.push(p.add(V3(rnd(-1, 1), 0, rnd(-1, 1)).normalize().multiplyScalar(rnd(700, 1400)))) }
  for (const g of CUR.gates) pts.push(g.exit.clone().add(V3(rnd(-900, 900), rnd(-120, 120), rnd(-900, 900))));
  const tbl = ['scrap', 'scrap', 'alloy', 'parts', 'arms', 'data'];
  for (const p of pts.sort(() => M.random() - .5).slice(0, 4)) {
    const n = 2 + (M.random() < .5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const roll = M.random(), wr = roll < .05 ? rollWeapon() : null, o = wr ? dropPod(p, 'wpn', wr) : roll < .14 ? dropPod(p, 'mod', rollMod(.2)) : roll < .4 ? dropPod(p, 'cash', { v: M.round(rnd(150, 400) / 10) * 10 }) : dropPod(p, 'box', { name: 'Salvage Cache', items: rollBox('cache', 4 + M.floor(M.random() * 4)) });
      o.cache = true; o.life = 1e9; o.v.multiplyScalar(.15); o.m.scale.multiplyScalar(1.4);
    }
  }
}
function clearPods() { for (const o of PODS) scene.remove(o.m); PODS.length = 0 }

// ----- mining: shoot asteroids; ore-rich rocks glow and drop the good stuff -----
const ORE = { 'Mother Lode': ['iron', 'nio', 'gold', 'gold'], 'Glitter Belt': ['nio', 'gold', 'crys'], "Jeweller's Ring": ['gold', 'crys', 'crys'], 'Hollow Rocks': ['iron', 'gold'], 'Warship Graveyard': ['scrap', 'alloy', 'parts', 'data'], 'Kessler Belt': ['iron', 'iron', 'nio'], 'Ember Field': ['nio', 'gold', 'iron'], 'Slag Drift': ['iron', 'gold'], 'Shroud Rocks': ['nio', 'crys', 'crys'], 'Debris Field': ['scrap', 'alloy'],
  // Dec 11 expansion fields: ship-breaking and battle debris give salvage, ice gives ion crystals, the far systems give the rare stuff
  'Breaker Yards': ['scrap', 'alloy', 'parts'], 'Hailstone Ring': ['iron', 'ion', 'ion'], 'Rime Shoal': ['iron', 'nio', 'ion'], 'Gunnery Range': ['scrap', 'iron', 'alloy'], 'Skimmer Debris': ['scrap', 'alloy', 'parts'],
  'Cinderslag': ['iron', 'nio', 'gold'], 'Picket Wreckage': ['scrap', 'alloy', 'data'], 'Prayer Stones': ['nio', 'crys', 'crys'], 'The Shattered Reach': ['nio', 'crys', 'core'],
  // second expansion fields
  'Pearl Shoals': ['nio', 'gold', 'gold'], 'Flare Shards': ['nio', 'ion', 'ion'], 'First Strike': ['iron', 'iron', 'nio', 'gold'], "Jumper's Reef": ['iron', 'nio', 'gold'], 'The Lost Survey': ['scrap', 'data', 'core'],
  'Dimshoal': ['iron', 'nio', 'ion'], 'The Teeth': ['iron', 'alloy', 'gold'], 'Static Belt': ['iron', 'nio', 'data'], 'Glass Reef': ['ion', 'crys', 'crys'] };
function markRich(F) { // ~15% of rocks carry glowing ore veins
  const tbl = ORE[F.f.name] || ['iron'], rc = COM[tbl[tbl.length - 1]].c;
  for (const rk of F.rocks) { rk.field = F.f.name; if (M.random() < .15) { rk.rich = true; rk.richC = rc; rk.im.setColorAt(rk.i, new THREE.Color(rc[0] * 1.6 + .4, rc[1] * 1.6 + .4, rc[2] * 1.6 + .4)) } else rk.im.setColorAt(rk.i, new THREE.Color(1, 1, 1)) }
  for (const rk of F.rocks) if (rk.im.instanceColor) rk.im.instanceColor.needsUpdate = true;
}
