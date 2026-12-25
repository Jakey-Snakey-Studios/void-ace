
// ================= star systems =================
// positions in metres; the plane of each system is roughly y = 0
const SYS = {
  haven: {
    name: 'Haven', desc: 'Coalition home system. Busy lanes, a blue world and the Kessler asteroid belt.', gal: [0, 0], col: [0x1b6fa8, 0x2ad1c0], neb: [[.06, .25, .45], [.1, .55, .55], [.5, .25, .6]], sun: [0xfff1d8, V3(-.6, .25, -.75)], amb: 0x335577,
    planet: { pos: V3(-9000, -1800, 16000), r: 5200, col: [[.12, .32, .62], [.25, .55, .75], [.9, .95, 1]], atm: 0x5ab8ff, ring: false },
    stations: [{ id: 'haven_st', name: 'Haven Station', pos: V3(0, 0, 0), kind: 'coalition' }],
    lanes: [{ a: V3(900, 0, 1400), b: V3(9500, 0, 13500), name: 'Haven–Kessler Lane' }, { a: V3(-1300, 0, 700), b: V3(-14000, 200, 6500), name: 'Haven–West Gate Lane' }],
    gates: [{ to: 'cinder', pos: V3(15500, 0, 15500), name: 'Cinder Jump Gate' }, { to: 'veil', pos: V3(-15800, 200, 7400), name: 'Veil Jump Gate' }, { to: 'tarsis', pos: V3(-9000, -200, -14000), name: 'Tarsis Jump Gate' }, { to: 'aurora', pos: V3(6000, 300, -16000), name: 'Aurora Jump Gate' }, { to: 'meridian', pos: V3(-15500, -300, -3500), name: 'Meridian Jump Gate' }],
    fields: [{ pos: V3(10500, 0, 9500), r: 2600, n: 150, name: 'Kessler Belt', pirates: true }],
    hostile: .3,
  },
  cinder: {
    name: 'Cinder', desc: 'Lawless red giant system. Freeport traders, thick asteroid fields and pirate wolf packs.', gal: [1, -.55], col: [0xc8501e, 0xffa040], neb: [[.45, .12, .04], [.85, .4, .1], [.3, .05, .15]], sun: [0xffb070, V3(.5, .2, -.85)], amb: 0x664433,
    planet: { pos: V3(14000, 2500, -15000), r: 6500, col: [[.55, .25, .1], [.85, .55, .3], [.35, .12, .06]], atm: 0xff8a40, ring: true },
    stations: [{ id: 'freeport', name: 'Freeport Cinder', pos: V3(2500, 0, -2500), kind: 'free' }],
    lanes: [{ a: V3(1800, 0, -1000), b: V3(-9800, 0, 9600), name: 'Cinder Run' }],
    gates: [{ to: 'haven', pos: V3(-11000, 0, 11000), name: 'Haven Jump Gate' }, { to: 'front', pos: V3(13500, -300, 6000), name: 'Frontline Jump Gate' }, { to: 'hollow', pos: V3(6500, 200, -12000), name: 'Black Hollow Jump Gate' }, { to: 'scorch', pos: V3(-5000, -200, -15000), name: 'Scorch Jump Gate' }],
    fields: [{ pos: V3(6500, 0, 2500), r: 3200, n: 200, name: 'Ember Field', pirates: true }, { pos: V3(-3500, 0, -6500), r: 2200, n: 110, name: 'Slag Drift', pirates: true }],
    bases: [{ id: 'ember_out', name: 'Ember Outpost', pos: V3(9800, 300, 4200), big: false }],
    hostile: .8,
  },
  front: {
    name: 'Frontline', desc: 'Warzone. The Coalition cruiser Resolute holds the line against the Dominion battle fleet.', gal: [2, .1], col: [0x6a1a5a, 0xff3a5a], neb: [[.3, .05, .2], [.7, .15, .3], [.12, .1, .35]], sun: [0xffd0e0, V3(-.3, .4, .85)], amb: 0x553355,
    planet: { pos: V3(-6000, -3500, -18000), r: 7000, col: [[.3, .12, .3], [.55, .3, .5], [.15, .05, .2]], atm: 0xd060ff, ring: false },
    stations: [],
    lanes: [],
    gates: [{ to: 'cinder', pos: V3(-9000, 0, 9000), name: 'Cinder Jump Gate' }, { to: 'veil', pos: V3(9000, 300, 10500), name: 'Veil Jump Gate' }, { to: 'ashgate', pos: V3(14000, 0, -6000), name: 'Ashgate Jump Gate' }, { to: 'vigil', pos: V3(2500, 0, 15500), name: 'Vigil Jump Gate' }],
    fields: [{ pos: V3(-3000, 0, -1500), r: 1400, n: 70, name: 'Debris Field' }],
    battle: true, hostile: 0,
  },
  veil: {
    name: 'Veil', desc: 'A quiet nebula system with a research observatory. Pirates hide in the gas.', gal: [1, .75], col: [0x5a2aa0, 0x40e0b0], neb: [[.2, .08, .4], [.1, .5, .45], [.45, .2, .6]], sun: [0xe0d8ff, V3(.2, .5, .8)], amb: 0x443366, sky: [0, 1, 0, 1, 0, 1, .55, .35, .15],
    planet: { pos: V3(12000, -2500, 9000), r: 4200, col: [[.35, .5, .45], [.6, .8, .7], [.2, .3, .35]], atm: 0x80ffd0, ring: true },
    stations: [{ id: 'veil_obs', name: 'Veil Observatory', pos: V3(-1500, 300, -1000), kind: 'research' }],
    lanes: [{ a: V3(-500, 300, -2000), b: V3(9000, 0, -12500), name: 'Observatory Lane' }],
    gates: [{ to: 'haven', pos: V3(10500, 0, -14000), name: 'Haven Jump Gate' }, { to: 'front', pos: V3(-13000, -200, 4500), name: 'Frontline Jump Gate' }, { to: 'aurora', pos: V3(-4000, 400, 14500), name: 'Aurora Jump Gate' }, { to: 'drift', pos: V3(-9300, -150, 3900), name: 'Unstable Jump Hole', hole: true }, { to: 'solace', pos: V3(5000, -300, 15000), name: 'Solace Jump Gate' }],
    fields: [{ pos: V3(-7500, -200, 2500), r: 2400, n: 120, name: 'Shroud Rocks', pirates: true }],
    hostile: .45,
  },
  tarsis: {
    name: 'Tarsis', desc: 'Mining frontier. The Tarsis Refinery buys ore by the tonne; the belts are rich and the claim jumpers are bold.', gal: [-1, -.5], col: [0x7a5a2a, 0xe0b050], neb: [[.3, .1, .05], [.78, .6, .38], [.1, .55, .5]], sky: [.35, .9, .2, 1.2, .02, .7, .8, .3], sun: [0xffe0a0, V3(.7, .3, .6)], amb: 0x554422,
    planet: { pos: V3(-15000, -2000, -9000), r: 6000, col: [[.45, .35, .25], [.7, .55, .35], [.3, .25, .2]], atm: 0xffc070, ring: true },
    stations: [{ id: 'tarsis_ref', name: 'Tarsis Refinery', pos: V3(0, 0, 0), kind: 'mining' }],
    lanes: [{ a: V3(1200, 0, 900), b: V3(11500, 0, 9000), name: 'Tarsis Haul Lane' }],
    gates: [{ to: 'haven', pos: V3(13000, 0, 10000), name: 'Haven Jump Gate' }, { to: 'hollow', pos: V3(-11000, 300, 9500), name: 'Smuggler\'s Jump Hole', hole: true }, { to: 'bastion', pos: V3(4000, 300, -15500), name: 'Bastion Jump Gate' }, { to: 'tarn', pos: V3(12500, -200, -9000), name: 'Tarn Jump Gate' }],
    fields: [{ pos: V3(-6000, 0, -3500), r: 3400, n: 230, name: 'Mother Lode', pirates: true }, { pos: V3(5500, -200, -7000), r: 2400, n: 140, name: 'Glitter Belt' }],
    bases: [{ id: 'slagpit', name: 'Slagpit Outpost', pos: V3(-7550, 200, -8350), big: false }],
    hostile: .55,
  },
  aurora: {
    name: 'Aurora', desc: 'The richest trade hub in the sector. Luxury buyers, data brokers and heavy patrols.', gal: [0, 1.15], col: [0x2a7a6a, 0x80ffb0], neb: [[.05, .3, .25], [.3, .9, .6], [.2, .2, .5]], sun: [0xd8fff0, V3(-.4, .5, -.7)], amb: 0x336655,
    planet: { pos: V3(10000, 3000, 15000), r: 5600, col: [[.2, .5, .45], [.5, .85, .7], [.9, 1, .95]], atm: 0x90ffd0, ring: false },
    stations: [{ id: 'aurora_ex', name: 'Aurora Exchange', pos: V3(0, 0, 0), kind: 'trade' }],
    lanes: [{ a: V3(1000, 0, -1000), b: V3(11000, 0, -9000), name: 'Exchange Lane' }, { a: V3(-1000, 0, 1000), b: V3(-10500, 0, 8500), name: 'Veil Run' }],
    gates: [{ to: 'haven', pos: V3(12500, 0, -10500), name: 'Haven Jump Gate' }, { to: 'veil', pos: V3(-12000, 0, 10000), name: 'Veil Jump Gate' }, { to: 'meridian', pos: V3(-14000, 300, -6000), name: 'Meridian Jump Gate' }, { to: 'solace', pos: V3(2400, 0, 15000), name: 'Solace Jump Gate' }, { to: 'halcyon', pos: V3(-3500, -300, 15000), name: 'Halcyon Jump Gate' }],
    fields: [{ pos: V3(-5000, -300, -6000), r: 1800, n: 90, name: 'Jeweller\'s Ring' }],
    hostile: .15,
  },
  hollow: {
    name: 'Black Hollow', desc: 'Pirate stronghold. Their fortress guards everything they have stolen. Bring friends. Or torpedoes.', gal: [2, -1.05], col: [0x5a1010, 0xff4020], neb: [[.25, .03, .03], [.6, .1, .06], [.1, .02, .08]], sun: [0xff9070, V3(.2, -.3, .9)], amb: 0x442222,
    planet: { pos: V3(-8000, -4000, 17000), r: 7500, col: [[.2, .06, .05], [.45, .12, .08], [.1, .03, .03]], atm: 0xff3020, ring: true },
    stations: [],
    lanes: [],
    gates: [{ to: 'cinder', pos: V3(-12000, 0, -9000), name: 'Cinder Jump Gate' }, { to: 'tarsis', pos: V3(-13500, 0, 6000), name: 'Smuggler\'s Jump Hole', hole: true }, { to: 'drift', pos: V3(12000, -400, 9000), name: 'Unstable Jump Hole', hole: true }, { to: 'scorch', pos: V3(-6000, 0, -14500), name: 'Scorch Jump Gate' }, { to: 'harrow', pos: V3(3500, 0, -15000), name: 'Harrow Jump Gate' }],
    fields: [{ pos: V3(3500, 0, 2500), r: 3000, n: 170, name: 'Hollow Rocks', pirates: true }],
    bases: [{ id: 'hollow_fort', name: 'Black Hollow Fortress', pos: V3(6500, 400, -3000), big: true }],
    hostile: 1,
  },
  drift: {
    name: 'The Drift', desc: 'A graveyard of the old war, found only through jump holes. Wrecks everywhere, and Dominion ghosts still patrol it.', gal: [3, .45], hidden: true, col: [0x2a2a4a, 0x9aa0ff], neb: [[.03, .07, .08], [.25, .45, .42], [.6, .7, 1]], sky: [-.3, .85, .4, .8, .14, .6, .85, .3], sun: [0xc8ccff, V3(-.5, .6, .3)], amb: 0x333355,
    planet: { pos: V3(14000, -3000, -12000), r: 5000, col: [[.15, .15, .25], [.35, .35, .55], [.08, .08, .12]], atm: 0x8080ff, ring: false },
    stations: [],
    lanes: [],
    gates: [{ to: 'veil', pos: V3(-11000, 0, 7000), name: 'Unstable Jump Hole', hole: true }, { to: 'hollow', pos: V3(-12500, 300, -6000), name: 'Unstable Jump Hole', hole: true }, { to: 'rift', pos: V3(13500, 500, 6000), name: 'Unstable Jump Hole', hole: true }],
    fields: [{ pos: V3(0, 0, 0), r: 4200, n: 170, name: 'Warship Graveyard', pirates: true }],
    wrecks: 9, ghosts: true,
    hostile: .7,
  },
  // ---------- Dec 11 expansion: Coalition core, pirate frontier, Dominion border, the Void ----------
  meridian: {
    name: 'Meridian', desc: 'Coalition capital and shipyard. Dry docks the size of moons, warships on the slips and the tightest patrols in the sector.', gal: [-1.1, .5], col: [0x1a4a8a, 0x6ab0ff], neb: [[.04, .12, .32], [.2, .45, .85], [.35, .3, .6]], sun: [0xf4f8ff, V3(.5, .35, -.8)], amb: 0x2f4a70,
    planet: { pos: V3(11000, -2600, 16500), r: 6400, col: [[.1, .3, .55], [.35, .6, .5], [.92, .95, 1]], atm: 0x6ab8ff, ring: true },
    stations: [{ id: 'meridian_yd', name: 'Meridian Shipyards', pos: V3(0, 0, 0), kind: 'coalition' }],
    lanes: [{ a: V3(1000, 0, -900), b: V3(10500, 0, -10500), name: 'Capital Lane' }, { a: V3(-1100, 0, 800), b: V3(-12000, 100, 6500), name: 'Lumen Lane' }],
    gates: [{ to: 'haven', pos: V3(13000, 0, -12500), name: 'Haven Jump Gate' }, { to: 'aurora', pos: V3(2500, 400, 15500), name: 'Aurora Jump Gate' }, { to: 'lumen', pos: V3(-14000, 100, 7500), name: 'Lumen Jump Gate' }, { to: 'bastion', pos: V3(-10500, -300, -12000), name: 'Bastion Jump Gate' }],
    fields: [{ pos: V3(-6000, -200, -5000), r: 1600, n: 70, name: 'Breaker Yards' }],
    hostile: .1,
  },
  lumen: {
    name: 'Lumen', desc: 'Ice-moon farm colonies around a pale star. Quiet, cold and hungry for spare parts and medicine.', gal: [-2.1, 1.05], col: [0x3a6a8a, 0xd0f0ff], neb: [[.06, .22, .26], [.6, .92, .95], [.25, .45, .5]], sky: [-.3, .6, .7, 1.6, .02, 1.8, .25, .3], sun: [0xe8f4ff, V3(-.3, .6, .7)], amb: 0x3a5060,
    planet: { pos: V3(-13000, 2500, -14000), r: 5400, col: [[.7, .78, .85], [.9, .95, 1], [.45, .55, .65]], atm: 0xbfe8ff, ring: false },
    stations: [{ id: 'lumen_port', name: 'Lumen Agri-Port', pos: V3(0, 0, 0), kind: 'trade' }],
    lanes: [{ a: V3(1100, 0, 800), b: V3(11500, 0, 8500), name: 'Frostline Lane' }],
    gates: [{ to: 'meridian', pos: V3(13500, 0, 9500), name: 'Meridian Jump Gate' }, { to: 'corona', pos: V3(4500, 300, 15000), name: 'Corona Jump Gate' }, { to: 'brink', pos: V3(-15000, -200, -3500), name: 'Brink Jump Gate' }],
    fields: [{ pos: V3(-5500, 300, 5000), r: 2600, n: 140, name: 'Hailstone Ring' }, { pos: V3(6500, -200, -6000), r: 1800, n: 80, name: 'Rime Shoal', pirates: true }],
    hostile: .25,
  },
  bastion: {
    name: 'Bastion', desc: 'The Coalition fleet anchorage. Fort Bastion trains new pilots and buys every weapon you can haul.', gal: [-2.2, -.35], col: [0x2a3a5a, 0x7fd3e6], neb: [[.04, .07, .16], [.35, .5, .75], [.75, .9, 1]], sky: [.1, .7, -.7, 2, 0, 1.4, .5, .12], sun: [0xfff0e0, V3(.6, .2, .75)], amb: 0x34404f,
    planet: { pos: V3(15000, -1500, -9000), r: 4800, col: [[.35, .32, .3], [.55, .5, .45], [.2, .18, .17]], atm: 0xa0c8ff, ring: false },
    stations: [{ id: 'fort_bastion', name: 'Fort Bastion', pos: V3(0, 0, 0), kind: 'coalition' }],
    lanes: [{ a: V3(900, 0, 1100), b: V3(9500, 0, 11500), name: 'Drill Lane' }],
    gates: [{ to: 'meridian', pos: V3(11500, 0, 12500), name: 'Meridian Jump Gate' }, { to: 'tarsis', pos: V3(-6000, 200, -15000), name: 'Tarsis Jump Gate' }, { to: 'brink', pos: V3(-13500, 0, 9000), name: 'Brink Jump Gate' }],
    fields: [{ pos: V3(-7500, 0, 3500), r: 2200, n: 110, name: 'Gunnery Range' }],
    hostile: .2,
  },
  tarn: {
    name: 'Tarn', desc: 'Fuel skimmers dive into a banded gas giant here. The Skimworks pays for food and parts, and the pirates know it.', gal: [-.3, -1.4], col: [0x6a4a2a, 0xffb060], neb: [[.03, .16, .16], [.85, .5, .15], [.9, .8, .5]], sky: [.7, .6, .3, 1.6, 0, 1.2, .5, .2], sun: [0xffe6c0, V3(-.6, .3, .7)], amb: 0x503a28,
    planet: { pos: V3(-12000, -1500, 14000), r: 8200, col: [[.7, .45, .2], [.95, .75, .45], [.45, .25, .12]], atm: 0xffb060, ring: true },
    stations: [{ id: 'tarn_skim', name: 'Tarn Skimworks', pos: V3(-1500, 0, 1500), kind: 'mining' }],
    lanes: [{ a: V3(-500, 0, 300), b: V3(10500, 0, -9000), name: 'Skimmer Lane' }],
    gates: [{ to: 'tarsis', pos: V3(-13000, 0, -9000), name: 'Tarsis Jump Gate' }, { to: 'scorch', pos: V3(12500, 200, -10500), name: 'Scorch Jump Gate' }, { to: 'gloam', pos: V3(5500, -200, -15000), name: 'Gloam Jump Gate' }],
    fields: [{ pos: V3(6000, 0, 6000), r: 2800, n: 160, name: 'Skimmer Debris', pirates: true }],
    hostile: .5,
  },
  scorch: {
    name: 'Scorch', desc: 'A burned-out system round a dying white star. Salvage gangs run the Rustmarket, and nobody asks where anything came from.', gal: [1.1, -1.6], col: [0x6a2a10, 0xffe0c0], neb: [[.25, .05, .02], [1, .85, .6], [.35, .1, .5]], sky: [.2, 1, .1, 1.8, .06, 2.4, 1, .2], sun: [0xffffff, V3(.3, .2, -.9)], amb: 0x4a2a22,
    planet: { pos: V3(9000, 1500, 15000), r: 5600, col: [[.25, .08, .04], [.55, .18, .06], [.12, .04, .03]], atm: 0xff6a30, ring: false },
    stations: [{ id: 'rustmarket', name: 'Rustmarket', pos: V3(1500, 0, -1500), kind: 'free' }],
    lanes: [{ a: V3(1000, 0, -500), b: V3(-9500, 0, 9000), name: 'Scrapper Run' }],
    gates: [{ to: 'tarn', pos: V3(-11000, 0, 10500), name: 'Tarn Jump Gate' }, { to: 'cinder', pos: V3(-3000, 300, -15000), name: 'Cinder Jump Gate' }, { to: 'hollow', pos: V3(14000, -200, -5000), name: 'Black Hollow Jump Gate' }, { to: 'gloam', pos: V3(-11000, 0, -11500), name: 'Gloam Jump Gate' }, { to: 'harrow', pos: V3(12500, 300, -12000), name: 'Harrow Jump Gate' }],
    fields: [{ pos: V3(7000, 0, 3500), r: 3200, n: 190, name: 'Cinderslag', pirates: true }],
    bases: [{ id: 'scorch_camp', name: 'Scrapjaw Camp', pos: V3(9500, 200, 7000), big: false }],
    hostile: .85,
  },
  ashgate: {
    name: 'Ashgate', desc: 'The Dominion border picket. No station, no law, just mines, wrecks and Dominion patrols watching the jump gate.', gal: [3.1, -.6], col: [0x4a0a2a, 0xff5070], neb: [[.13, .06, .06], [.52, .3, .26], [1, .15, .1]], sky: [-.5, .8, .3, 1.2, .05, .9, .8, .3], sun: [0xffc8d0, V3(-.4, .3, -.85)], amb: 0x40222e,
    planet: { pos: V3(-14000, -3000, 12000), r: 6000, col: [[.3, .08, .12], [.5, .15, .2], [.15, .04, .06]], atm: 0xff5070, ring: true },
    stations: [], lanes: [],
    gates: [{ to: 'front', pos: V3(-12000, 0, -8000), name: 'Frontline Jump Gate' }, { to: 'harrow', pos: V3(-2000, -900, -15000), name: "Deserter's Jump Hole", hole: true }],
    fields: [{ pos: V3(3500, 0, 3000), r: 2600, n: 140, name: 'Picket Wreckage', pirates: true }],
    wrecks: 5, ghosts: true, hostile: .9,
  },
  solace: {
    name: 'Solace', desc: 'A neutral sanctuary inside a glowing nebula. Pilgrims, healers and scholars; weapons stay cold here.', gal: [1.1, 1.75], col: [0x4a2a6a, 0xffc0e0], neb: [[.18, .08, .3], [.95, .6, .8], [.3, .45, .7]], sun: [0xfff0f8, V3(.4, .6, .65)], amb: 0x4a3a5a, sky: [0, 1, 0, 1, 0, 1, .55, .35, .15],
    planet: { pos: V3(-10000, 2000, -15000), r: 5000, col: [[.4, .55, .45], [.75, .85, .6], [.95, .95, 1]], atm: 0xffc8f0, ring: false },
    stations: [{ id: 'solace_st', name: 'Solace Sanctuary', pos: V3(0, 300, 0), kind: 'research' }],
    lanes: [{ a: V3(900, 300, 900), b: V3(10500, 0, 9500), name: 'Pilgrim Lane' }],
    gates: [{ to: 'aurora', pos: V3(12000, 0, 10500), name: 'Aurora Jump Gate' }, { to: 'veil', pos: V3(-6000, -200, 14000), name: 'Veil Jump Gate' }, { to: 'vigil', pos: V3(13500, 0, -8500), name: 'Vigil Jump Gate' }, { to: 'lantern', pos: V3(15500, 200, 2500), name: 'Lantern Jump Gate' }],
    fields: [{ pos: V3(-6000, 0, 4000), r: 1800, n: 80, name: 'Prayer Stones' }],
    hostile: .08,
  },
  rift: {
    name: 'The Rift', desc: 'Space itself is torn here. Strange lights move in the tear, the old charts call it the Void, and something answers when you ping it.', gal: [4.1, .9], hidden: true, col: [0x10102a, 0xb080ff], neb: [[.03, .02, .08], [.5, .3, 1], [.2, 1, .8]], sky: [.9, .3, .3, 3, -.08, 1.1, .4, .06], sun: [0xd8c8ff, V3(.1, .9, .2)], amb: 0x2a2440,
    planet: { pos: V3(12000, 1000, -14000), r: 4600, col: [[.12, .08, .2], [.3, .2, .45], [.05, .04, .1]], atm: 0xa070ff, ring: true },
    stations: [], lanes: [],
    gates: [{ to: 'drift', pos: V3(-12000, 0, -6000), name: 'Unstable Jump Hole', hole: true }, { to: 'lantern', pos: V3(-11500, 300, 9000), name: 'Unstable Jump Hole', hole: true }],
    fields: [{ pos: V3(2000, 500, 4000), r: 3600, n: 160, name: 'The Shattered Reach', pirates: true }],
    wrecks: 6, ghosts: true, hostile: .75,
  },
  // Dec 11, second expansion: 8 more systems (24 in all). Two rich inner worlds, the far west frontier, the lawless south, and the dark north-east on the way to the Rift.
  halcyon: {
    name: 'Halcyon', desc: 'A garden world of white beaches and old money. The Promenade pays well for anything rare and asks no questions about the price.', gal: [-.2, 2.15], col: [0x2a5a9a, 0xffb090], neb: [[.1, .2, .42], [1, .58, .48], [1, .9, .55]], sky: [.15, 1, -.3, .85, -.05, .85, .3, .45], sun: [0xfff6d8, V3(.5, .5, .7)], amb: 0x40506a,
    planet: { pos: V3(14000, -2500, -13000), r: 6200, col: [[.1, .4, .6], [.3, .7, .55], [.98, .96, .9]], atm: 0x8ad8ff, ring: false },
    stations: [{ id: 'halcyon_prom', name: 'Halcyon Promenade', pos: V3(0, 0, 0), kind: 'trade' }],
    lanes: [{ a: V3(300, 0, -1100), b: V3(2700, 0, -13800), name: 'Promenade Lane' }, { a: V3(-1100, 0, -300), b: V3(-13400, 150, -3100), name: 'Sunward Lane' }],
    gates: [{ to: 'aurora', pos: V3(3000, 0, -15500), name: 'Aurora Jump Gate' }, { to: 'corona', pos: V3(-15000, 200, -3500), name: 'Corona Jump Gate' }],
    fields: [{ pos: V3(-5500, 200, 6500), r: 2000, n: 90, name: 'Pearl Shoals' }],
    hostile: .05,
  },
  corona: {
    name: 'Corona', desc: 'A giant white star that fills half the sky. Sunwell Station studies it from behind heavy shields and buys every crystal you can carry.', gal: [-1.3, 1.9], col: [0x9a6a0a, 0xfff0a0], neb: [[.45, .28, .02], [1, .9, .35], [.6, .85, 1]], sun: [0xffffff, V3(-.2, .35, -.9)], amb: 0x5a5640,
    planet: { pos: V3(-11000, 1500, 15000), r: 7400, col: [[.3, .45, .8], [.7, .85, 1], [.15, .2, .5]], atm: 0x90b8ff, ring: true },
    stations: [{ id: 'sunwell', name: 'Sunwell Station', pos: V3(0, 0, 0), kind: 'research' }],
    lanes: [{ a: V3(1100, 0, 300), b: V3(13400, 0, 3100), name: 'Sunwell Lane' }, { a: V3(-800, 0, -800), b: V3(-9400, 150, -10300), name: 'Coldward Lane' }],
    gates: [{ to: 'halcyon', pos: V3(15000, 0, 3500), name: 'Halcyon Jump Gate' }, { to: 'lumen', pos: V3(-10500, 200, -11500), name: 'Lumen Jump Gate' }],
    fields: [{ pos: V3(5000, -300, -7500), r: 2400, n: 130, name: 'Flare Shards' }],
    hostile: .2,
  },
  brink: {
    name: 'The Brink', desc: 'The last charted system to the west. Farpoint Claim stakes every rock it can reach, and claim jumpers take the rest.', gal: [-3.2, .35], col: [0x4a5a3a, 0xd8e0a0], neb: [[.1, .12, .08], [.5, .56, .42], [.3, .5, .7]], sky: [.2, .9, -.4, 1, .1, .65, .6, .3], sun: [0xfff2c8, V3(.7, .25, -.65)], amb: 0x44482e,
    planet: { pos: V3(-9000, -2500, 16500), r: 5800, col: [[.4, .42, .28], [.62, .6, .4], [.22, .22, .16]], atm: 0xd8e0a0, ring: true },
    stations: [{ id: 'farpoint', name: 'Farpoint Claim', pos: V3(0, 0, 0), kind: 'mining' }],
    lanes: [{ a: V3(1000, 0, 700), b: V3(11200, 150, 7600), name: 'Claim Lane' }, { a: V3(1000, 0, -700), b: V3(11200, 0, -8100), name: 'Fleet Lane' }],
    gates: [{ to: 'lumen', pos: V3(12500, 200, 8500), name: 'Lumen Jump Gate' }, { to: 'bastion', pos: V3(12500, 0, -9000), name: 'Bastion Jump Gate' }, { to: 'pale', pos: V3(-10500, -600, -11500), name: 'Uncharted Jump Hole', hole: true }],
    fields: [{ pos: V3(-6500, 0, 3000), r: 2600, n: 150, name: 'First Strike' }, { pos: V3(2000, -400, -9500), r: 2000, n: 100, name: "Jumper's Reef", pirates: true }],
    bases: [{ id: 'brink_den', name: "Claim Jumpers' Den", pos: V3(4500, 300, -12500), big: false }],
    hostile: .5,
  },
  pale: {
    name: 'The Pale', desc: 'Off every chart. A survey fleet went in fifty years ago and its ships still hang in the white dust. Nobody has claimed what they found.', gal: [-4, -.5], hidden: true, col: [0x6a6a72, 0xf0f0ff], neb: [[.1, .1, .13], [.8, .82, .9], [.35, .4, .5]], sun: [0xf4f6ff, V3(-.5, .7, .5)], amb: 0x50525c,
    planet: { pos: V3(15000, -2000, -11000), r: 5000, col: [[.6, .6, .64], [.86, .86, .9], [.34, .35, .4]], atm: 0xe0e4ff, ring: true },
    stations: [], lanes: [],
    gates: [{ to: 'brink', pos: V3(11500, 0, 9500), name: 'Unstable Jump Hole', hole: true }],
    fields: [{ pos: V3(-1500, 300, -2500), r: 3800, n: 170, name: 'The Lost Survey', pirates: true }],
    wrecks: 8, hostile: .55,
  },
  gloam: {
    name: 'Gloam', desc: 'A failed star that never lit. Lowlight Bazaar sells whatever fell off a freighter, and nobody here has ever seen a patrol.', gal: [.4, -2.4], col: [0x3a1a4a, 0xff9a50], neb: [[.05, .04, .1], [.09, .12, .42], [1.5, .6, .1]] /* deep indigo cloud with ember light: the magenta cloud here read as a second Solace */, sky: [0, 1, .2, .55, -.08, .55, .75, .5], sun: [0xffb890, V3(.2, -.3, .93)], amb: 0x30222e,
    planet: { pos: V3(-13000, 3000, -13000), r: 8000, col: [[.22, .1, .2], [.5, .25, .22], [.1, .05, .1]], atm: 0xff8a60, ring: false },
    stations: [{ id: 'lowlight', name: 'Lowlight Bazaar', pos: V3(1200, 0, 1200), kind: 'free' }],
    lanes: [{ a: V3(700, 0, 2100), b: V3(-7600, 0, 11900), name: 'Smugglers Run' }, { a: V3(2100, 0, 1900), b: V3(10000, 150, 10500), name: 'Ember Lane' }],
    gates: [{ to: 'tarn', pos: V3(-8500, 0, 13000), name: 'Tarn Jump Gate' }, { to: 'scorch', pos: V3(11000, 200, 11500), name: 'Scorch Jump Gate' }],
    fields: [{ pos: V3(6500, 0, -5500), r: 3000, n: 170, name: 'Dimshoal', pirates: true }],
    bases: [{ id: 'gloam_nest', name: 'Nightjar Nest', pos: V3(9000, -300, -8500), big: false }],
    hostile: .75,
  },
  harrow: {
    name: 'Harrow', desc: 'Mercenary country. The Red Fang built their keep here, and Harrow Deep hires out guns to anyone who pays up front.', gal: [2.2, -2], col: [0x3a4a1a, 0xc8ff70], neb: [[.1, .14, .04], [.5, .7, .2], [.5, .2, .08]], sun: [0xf0ffd0, V3(-.7, .2, .68)], amb: 0x3a4428,
    planet: { pos: V3(16000, -3000, -9000), r: 6600, col: [[.3, .36, .16], [.55, .6, .3], [.16, .18, .1]], atm: 0xc8ff70, ring: false },
    stations: [{ id: 'harrow_deep', name: 'Harrow Deep', pos: V3(0, 0, 0), kind: 'free' }],
    lanes: [{ a: V3(-1100, 0, 400), b: V3(-13000, 0, 4500), name: 'Blood Money Lane' }, { a: V3(-300, 0, 1100), b: V3(-2700, 150, 13900), name: 'Hollow Road' }],
    gates: [{ to: 'scorch', pos: V3(-14500, 0, 5000), name: 'Scorch Jump Gate' }, { to: 'hollow', pos: V3(-3000, 200, 15500), name: 'Black Hollow Jump Gate' }, { to: 'ashgate', pos: V3(8000, -700, 12500), name: "Deserter's Jump Hole", hole: true }],
    fields: [{ pos: V3(5500, 0, -6000), r: 2800, n: 160, name: 'The Teeth', pirates: true }],
    bases: [{ id: 'harrow_keep', name: 'Red Fang Keep', pos: V3(7500, 400, -10500), big: true }],
    hostile: .9,
  },
  vigil: {
    name: 'Vigil', desc: 'The Coalition listens to the Dominion from here. The Array hears everything, and Dominion scouts keep coming to find out how.', gal: [2.15, 1.1], col: [0x3a0a1a, 0x40e8ff], neb: [[.3, .04, .1], [.15, .75, .9], [.9, .95, 1]], sun: [0xe8fbff, V3(.3, .8, -.5)], amb: 0x2c4048,
    planet: { pos: V3(14000, 2500, -12000), r: 7000, col: [[.1, .35, .45], [.4, .8, .9], [.05, .15, .25]], atm: 0x60e0ff, ring: true },
    stations: [{ id: 'vigil_post', name: 'Vigil Array', pos: V3(0, 0, 0), kind: 'coalition' }],
    lanes: [{ a: V3(-300, 0, -1100), b: V3(-2200, 0, -13900), name: 'Watch Lane' }, { a: V3(-1000, 0, 600), b: V3(-11600, 0, 7100), name: 'Pilgrim Spur' }],
    gates: [{ to: 'front', pos: V3(-2500, 0, -15500), name: 'Front Jump Gate' }, { to: 'solace', pos: V3(-13000, 0, 8000), name: 'Solace Jump Gate' }, { to: 'lantern', pos: V3(5000, 200, 14500), name: 'Lantern Jump Gate' }],
    fields: [{ pos: V3(7000, 0, 3500), r: 2200, n: 110, name: 'Static Belt' }],
    ghosts: true, hostile: .35,
  },
  lantern: {
    name: 'Lantern', desc: 'The last light before the Void. Scholars at Lantern Deep map the tear in space and pay for anything that came out of it.', gal: [2.5, 2.05], col: [0x0a2a30, 0xffd070], neb: [[.01, .05, .06], [.08, .5, .55], [1.6, 1.05, .35]], sky: [.5, .2, .8, 3, .14, 2.4, .25, .05], sun: [0xffe8b0, V3(-.4, .5, .75)], amb: 0x363654,
    planet: { pos: V3(-11000, -2500, 15000), r: 5400, col: [[.2, .18, .4], [.45, .4, .7], [.9, .75, .4]], atm: 0xb0a0ff, ring: true },
    stations: [{ id: 'lantern_deep', name: 'Lantern Deep', pos: V3(0, 0, 0), kind: 'research' }],
    lanes: [{ a: V3(-1100, 0, -300), b: V3(-13400, 150, -3100), name: 'Scholars Lane' }, { a: V3(-400, 0, -1100), b: V3(-4500, 0, -13000), name: 'Vigil Lane' }],
    gates: [{ to: 'vigil', pos: V3(-5000, 0, -14500), name: 'Vigil Jump Gate' }, { to: 'solace', pos: V3(-15000, 200, -3500), name: 'Solace Jump Gate' }, { to: 'rift', pos: V3(12000, -500, -8500), name: 'Unstable Jump Hole', hole: true }],
    fields: [{ pos: V3(5500, 300, 6000), r: 2400, n: 120, name: 'Glass Reef' }],
    hostile: .3,
  },
};
for (const k in SYS) { SYS[k].id = k; for (const g of SYS[k].gates) g.from = k }
// where a jump lands you: in front of the matching gate in the next system
function gateTo(fromSys, toSys) { return SYS[toSys].gates.find(g => g.to === fromSys) }

// ================= sky: nebula cube rendered once per system =================
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { vd: { value: .55 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, sunDir: { value: V3() }, sunCol: { value: new THREE.Color() }, seed: { value: 0 }, sc: { value: 1 }, up: { value: V3(0, 1, 0) }, sk: { value: new THREE.Vector4(1, 0, 1, .55) }, bs: { value: .35 } },
  vertexShader: `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  /* (0.19.6) Deep nebula, after the BinaryConstruct Skybox Editor (MIT, (c) 2026 BinaryConstruct; its layers follow Spacescape, MIT, (c) Alex Peterson):
     gradient (Perlin) noise summed as fBm and ridged fBm, a Quilez domain warp, shelf-and-power shaping, layered. Three layers: a broad glow cloud,
     bright ridged filaments that follow it, and dark ridged dust lanes across the band. Stars are soft round points with star colours
     (red dwarfs to blue giants), thicker along the band like a galaxy's disc. The old value-noise cloud read as soft blobs with no structure. */
  fragmentShader: `varying vec3 vD;uniform vec3 c1,c2,c3,sunCol,sunDir,up;uniform vec4 sk;uniform float seed,bs,sc,vd;
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  vec3 g3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
  float pn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(mix(dot(g3(i),f),dot(g3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(g3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(g3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(g3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(g3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(g3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(g3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
  float fbm(vec3 v,int o){float s=0.,a=1.,t=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=pn(v)*a;t+=a;a*=.5;v=v*2.03+vec3(1.7,9.2,3.1);}return s/t;}
  float rfbm(vec3 v,int o){float s=0.,a=1.,t=0.,pr=1.;for(int i=0;i<7;i++){if(i>=o)break;float n=1.-abs(pn(v));n*=n;s+=n*a*pr;pr=n;t+=a;a*=.5;v=v*2.03+vec3(4.1,2.3,7.7);}return s/t;}
  vec3 fbm3(vec3 p){return vec3(fbm(p,4),fbm(p+vec3(123.4,567.8,901.2),4),fbm(p+vec3(314.1,159.2,653.5),4));}
  vec3 bb(float t){return t<.5?mix(vec3(1.,.58,.34),vec3(1.,.93,.85),t*2.):mix(vec3(1.,.93,.85),vec3(.66,.79,1.),t*2.-1.);}
  /* one star layer: a candidate per cell of a 3D grid at a random spot in it; thr sets how many shine, w their size in cells */
  vec3 stars(vec3 d,float R,float thr,float w,float k){vec3 sp=d*R,i=floor(sp);float r=h(i+k);if(r<thr)return vec3(0.);
    vec3 f=fract(sp)-(.3+.4*(g3(i+k*1.7)*.5+.5));float e=exp(-dot(f,f)/(w*w));float br=pow(fract(r*91.7),3.);return bb(fract(r*13.37))*e*br;}
  void main(){vec3 d=normalize(vD);vec3 p=d*2.2*sk.z+seed;
    vec3 q=p+fbm3(p*.55)*.6; /* domain warp: the cloud twists and folds instead of sitting in round puffs */
    float n=fbm(q,7)*1.3+.5;float r=fbm(q*2.1+vec3(n*2.),5)*1.3+.5;
    float vm=1.-vd*(1.-smoothstep(-.08,.22,fbm(p*.4+3.,3))); /* wide empty reaches of deep space between the clouds */
    float lat=dot(d,up)*2.2*sk.x+(n-.5)*1.4;float band=exp(-lat*lat);
    float cl=smoothstep(.42+sk.y,.98+sk.y,n)*(bs+band*.9)*vm;
    float fil=pow(max(0.,rfbm(q*2.2+7.,6)-.55)*2.2,2.4)*smoothstep(.45+sk.y,.8+sk.y,n)*(.3+band)*vm; /* ridged filaments ride the brighter cloud */
    vec3 col=mix(c1,c2,smoothstep(.3,.8,r))*cl*1.6;
    col+=mix(c2,c3,.35+.4*r)*fil*1.6+mix(c2,vec3(1.,.95,.9),.45)*pow(cl,3.)*.3; /* hot cores go pale */
    col+=c3*smoothstep(.55,.9,fbm(p*3.3+5.,5)*1.3+.5)*.5*band*vm;col+=mix(c1,c2,.5)*.045;
    float dust=smoothstep(.55,.85,rfbm(q*1.5+19.,5));col*=1.-clamp(dust*(.3+band)*sk.w*1.3,0.,.92); /* dark lanes */
    col+=vec3(.9,.86,.8)*band*band*.03*vm; /* unresolved starlight along the band */
    vec3 sb=stars(d,420.,.9965-band*.0015,.3,0.)*2.8+stars(d,900.,.9972-band*.002,.34,3.)*.9;
    sb+=stars(d,160.,.9993,.13,7.)*3.5+stars(d,160.,.9993,.42,7.)*.45; /* a few bright ones: a pin-point plus a soft halo */
    col+=sb*(1.-clamp(dust*sk.w,0.,.7));
    float sd=max(dot(d,normalize(sunDir)),0.);col+=sunCol*(pow(sd,1400.)*8.+pow(sd,260.)*.25+pow(sd,40.)*.015);
    /* 8-bit sky (see SKY8): stored at a quarter brightness so stars and the sun keep their punch, with half a step of noise so smooth cloud cannot band */
    if(sc<1.){vec3 e=pow(max(col*sc,0.),vec3(1./2.2));e+=(h(vec3(gl_FragCoord.xy,seed))-.5)/255.;col=pow(max(e,0.),vec3(2.2));}
    gl_FragColor=vec4(col,1.);}`,
});
const skyBox = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), skyMat);
const skyScene = new THREE.Scene(); skyScene.add(skyBox);
const SKY_RES = WEAK ? 512 : 1024;
// The sky is only ever drawn larger than it is stored, so it keeps no smaller copies (mip levels): 50 MB at 1024 instead of 67.
// (Dec 11) It is painted by one inside-out ball, so it needs no depth buffer: six of those at 1024 were another 25 MB.
// (Dec 11) On phones and tablets the sky is stored in 8 bits a colour instead of 16: 24 MB at 1024 instead of 48, the largest single saving
// left. Eight bits stop at 1.0, and the sky holds stars up to 3.5 and a sun core of 8 that the glow feeds on. So it is painted at a quarter
// brightness into an sRGB buffer (fine steps in the dark, where the cloud is), with half a step of noise against banding, and drawn back at
// four times (backgroundIntensity). Only the sun's inner core, above 4, is clipped. Hull reflections are made from their own 16-bit copy.
// ?sky=hf in the address keeps the 16-bit sky, for a side-by-side look.
const SKY8 = TEXCAP <= 512 && !/[?&]sky=hf/.test(location.search);
const skyRT = new THREE.WebGLCubeRenderTarget(SKY_RES, SKY8 ? { type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter, depthBuffer: false } : { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, depthBuffer: false });
const skyCam = new THREE.CubeCamera(1, 100, skyRT); skyScene.add(skyCam);
// Reflections on hulls come from a small second copy of the sky (256). Built from the full-size sky, the reflection maps alone took
// about 200 MB of graphics memory; from this copy they take about 13 MB, and a hull cannot show the difference.
const envSrcRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
const envCam = new THREE.CubeCamera(1, 100, envSrcRT); skyScene.add(envCam);
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
// sky: [band axis x, y, z, band tightness, how sparse the cloud is, cloud size (under 1 = bigger shapes), dark dust, glow away from the band].
// (0.19.6) a ninth number, how deep the empty reaches between clouds go (default .55): the nebula systems Veil and Solace keep theirs low, so they stay full of gas.
// Colour alone left many systems looking alike, so the systems that shared a hue each get their own nebula shape as well.
const SKY_DEF = [0, 1, 0, 1, 0, 1, .55, .35];
function buildSky(sys, seed) {
  const u = skyMat.uniforms; u.c1.value.setRGB(...sys.neb[0]); u.c2.value.setRGB(...sys.neb[1]); u.c3.value.setRGB(...sys.neb[2]);
  u.sunDir.value.copy(sys.sun[1]).normalize(); u.sunCol.value.set(sys.sun[0]); u.seed.value = seed;
  const k = sys.sky || SKY_DEF; u.up.value.set(k[0], k[1], k[2]).normalize(); u.sk.value.set(k[3], k[4], k[5], k[6]); u.bs.value = k[7]; u.vd.value = k[8] ?? .55; // the shape of this system's nebula; k[8]: how much of the sky is left empty (0.19.6)
  u.sc.value = SKY8 ? .25 : 1; skyCam.update(renderer, skyScene); u.sc.value = 1;
  scene.background = skyRT.texture; scene.backgroundIntensity = SKY8 ? 4 : 1;
  envCam.update(renderer, skyScene);
  if (envRT) envRT.dispose(); envRT = pmrem.fromCubemap(envSrcRT.texture); scene.environment = envRT.texture; scene.environmentIntensity = 1.2; pmremTrim(); envSrcRT.dispose(); // the small sky copy has done its job once the reflections are made (4 MB)
  GFX_OUT = false; // fresh reflections: nothing left to put back after the hangar
}
// The reflection maker keeps a work buffer as large as its result (6 MB) between uses. It is only needed while it runs, so it goes after each use.
function pmremTrim() { const t = pmrem._pingPongRenderTarget; if (t) t.dispose() }

// ================= far worlds (0.19.6): a banded gas giant with rim glow on the skyline, for scale =================
// Jacob, Dec 20: "deep nebula backdrop with planets, a gas giant with rim glow for scale". Systems whose own planet is not a gas giant get a big
// one far off (about a quarter of the screen tall); the rest get a distant ice world. Each has a small moon beside it.
// They are drawn by the main camera at full screen sharpness (the sky cube is stored at 1024 a face and would blur them), held a fixed
// 90 km from the camera so flying never brings them closer, and drawn first with no depth, so everything in the system passes in front.
// The shape is worked out per pixel (a ray meets a ball), so the edge stays clean at any size; the glow outside the edge is lit on the sun's side
// and blazes where the sun is behind the limb. Noise as in the sky (Skybox Editor technique).
const FAR_D = 90000;
const FAR_GIANTS = [ // band colours (dark, light, storm) and air glow
  [[[.55, .38, .24], [.86, .74, .56], [.42, .2, .12]], 0xffc48a], [[[.7, .6, .38], [.93, .86, .64], [.5, .4, .24]], 0xffe2a0],
  [[[.16, .3, .6], [.42, .62, .88], [.1, .17, .42]], 0x6fb6ff], [[[.3, .56, .6], [.62, .86, .86], [.18, .4, .46]], 0x8cf2ff],
  [[[.4, .24, .5], [.72, .55, .78], [.24, .13, .34]], 0xc79cff], [[[.56, .26, .15], [.86, .56, .36], [.33, .13, .09]], 0xff9468]];
const FAR_ICE = [[[.62, .7, .76], [.86, .92, .96], [.44, .5, .58]], 0xa8dcff], FAR_MOON = [[[.36, .34, .32], [.6, .57, .53], [.22, .21, .2]], 0x000000];
const FARM = (() => {
  const mk = ro => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({
      uniforms: { sunDir: { value: V3() }, sunCol: { value: new THREE.Color() }, atm: { value: new THREE.Color() }, g0: { value: new THREE.Color() }, g1: { value: new THREE.Color() }, g2: { value: new THREE.Color() }, ax: { value: V3(0, 1, 0) }, kind: { value: 0 }, rimK: { value: 1 }, seed: { value: 0 }, t: { value: 0 } },
      vertexShader: `varying vec3 vW,vC;varying float vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vC=modelMatrix[3].xyz;vR=length(modelMatrix[0].xyz)/1.3;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `varying vec3 vW,vC;varying float vR;uniform vec3 sunDir,sunCol,atm,g0,g1,g2,ax;uniform float kind,rimK,seed,t;
      vec3 g3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
      float pn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(mix(dot(g3(i),f),dot(g3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(g3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(g3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
                   mix(mix(dot(g3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(g3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(g3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(g3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
      float fbm(vec3 v,int o){float s=0.,a=1.,tt=0.;for(int i=0;i<6;i++){if(i>=o)break;s+=pn(v)*a;tt+=a;a*=.5;v=v*2.03+vec3(1.7,9.2,3.1);}return s/tt;}
      void main(){
        /* the ball: centre and radius from the model matrix (it is a unit sphere scaled to 1.3 radii, the outer part is the glow) */
        vec3 C=vC;float R=vR;vec3 ro=cameraPosition,rd=normalize(vW-ro),oc=ro-C;
        float b=dot(oc,rd);vec3 cp=oc-rd*b;float dc=length(cp)/R,aa=max(fwidth(dc),1e-4)*1.2;
        float body=1.-smoothstep(1.-aa,1.,dc);vec3 L=normalize(sunDir);vec3 col=vec3(0.);
        if(dc<1.){vec3 N=normalize(cp-rd*sqrt(max(R*R-dot(cp,cp),0.)));
          vec3 e1=normalize(cross(ax,vec3(.31,.17,.93))),e2=cross(ax,e1);vec3 lc=vec3(dot(N,e1),dot(N,ax),dot(N,e2));vec3 sp=lc+seed;
          vec3 s;
          if(kind<.5){ /* gas giant: bands bent by turbulence, fine streaks along them, a few storm ovals */
            float w=fbm(sp*vec3(2.2,5.,2.2)+vec3(t,0.,0.),5);float la=lc.y+w*.09;
            float b1=sin(la*15.+fbm(sp*vec3(1.,3.,1.),3)*2.5)*.5+.5,b2=sin(la*41.+w*6.)*.5+.5;
            s=mix(g0*.85,g1*1.05,smoothstep(.25,.75,b1));s=mix(s,g2,smoothstep(.55,.95,b2)*.45);
            s*=.82+.36*(fbm(sp*vec3(9.,60.,9.),4)*1.3+.5);
            float st=smoothstep(.72,.8,fbm(sp*vec3(3.,7.,3.)+4.,4)*1.3+.5);s=mix(s,g1*1.2+.05,st*.6);
          }else{ /* ice world or moon: plains, darker basins, bright ridges */
            float hh=fbm(sp*2.4,6)*1.3+.5,rg=1.-abs(pn(sp*7.)*2.);s=mix(g2,g1,smoothstep(.25,.75,hh));s=mix(s,g0,smoothstep(.55,.7,fbm(sp*1.3+5.,4)*1.3+.5)*.5);s*=.8+.3*rg*rg;
          }
          float mu=max(dot(N,-rd),0.),ndl=dot(N,L);float dif=max(ndl,0.);
          col=s*sunCol*dif*(.6+.4*pow(mu,.4))*1.1+s*.012; /* limb darkening; the night side keeps a trace of nebula light */
          float fr=pow(1.-mu,2.4);col+=atm*fr*rimK*(.15+1.6*smoothstep(-.25,.45,ndl)); /* rim glow: the air lit along the edge */
          col+=mix(atm,vec3(1.,.5,.25),.5)*rimK*smoothstep(-.1,.03,ndl)*(1.-smoothstep(.03,.22,ndl))*.06; /* warm terminator */
        }
        /* glow outside the edge: falls off over a few hundredths of a radius, brightest on the lit side, blazing when backlit */
        float x=max(dc-1.,0.);vec3 Nl=normalize(cp);float lit=smoothstep(-.4,.5,dot(Nl,L)),fw=pow(max(dot(rd,L),0.),5.);
        vec3 halo=mix(atm,vec3(1.,.9,.8),fw*.4)*rimK*(exp(-x*22.)*1.+exp(-x*6.)*.3)*(.08+.85*lit+2.2*fw);
        gl_FragColor=vec4(col*body+halo*(1.-body),body);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    m.renderOrder = ro; m.frustumCulled = false; m.visible = false; m.userData.keepGeo = 1; m.userData.dir = V3(0, 0, 1);
    // held at FAR_D from wherever the camera is, so it sits at the edge of the sky like the stars
    m.onBeforeRender = (r, s, c) => { m.position.setFromMatrixPosition(c.matrixWorld).addScaledVector(m.userData.dir, FAR_D); m.updateMatrixWorld(); m.material.uniforms.t.value = performance.now() / 4e6 };
    scene.add(m); return m;
  };
  return [mk(-101), mk(-100)];
})();
function farRng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }
// Places one far body: a direction that keeps clear of the sun and of the system's own planet, near the system's plane,
// half lit if it can be (the rim glow shows best side-on to the sun). ang is its radius in degrees.
function farPlace(m, sys, rnd2, ang, near, nearAng) {
  const sun = _v1.copy(sys.sun[1]).normalize(), pl = sys.planet, pd = pl ? pl.pos.clone().normalize() : null, pa = pl ? M.asin(M.min(pl.r / pl.pos.length(), .99)) * 57.3 : 0;
  let best = null, bs = -1e9;
  for (let i = 0; i < 80; i++) {
    const d = near ? near.clone().applyAxisAngle(V3(rnd2() - .5, rnd2() - .5, rnd2() - .5).cross(near).normalize(), (nearAng + ang + 2 + rnd2() * 3) / 57.3) : V3(rnd2() * 2 - 1, (rnd2() * 2 - 1) * .4, rnd2() * 2 - 1).normalize();
    const sa = M.acos(clamp(d.dot(sun), -1, 1)) * 57.3; let sc = -M.abs(sa - 95) - M.abs(d.y) * 40;
    if (sa < ang + 30) sc -= 1000;
    if (pd) { const pa2 = M.acos(clamp(d.dot(pd), -1, 1)) * 57.3; if (pa2 < pa + ang + 12) sc -= 1000 }
    if (near) sc = -M.abs(d.y - near.y) * 50 + (sa < ang + 20 ? -1000 : 0) - (pd && M.acos(clamp(d.dot(pd), -1, 1)) * 57.3 < pa + ang + 6 ? 1000 : 0);
    if (sc > bs) { bs = sc; best = d }
  }
  m.userData.dir.copy(best); m.scale.setScalar(FAR_D * M.sin(ang / 57.3) * 1.3); return best;
}
function farPaint(m, pal, kind, rimK, sys, seed, ax) {
  const u = m.material.uniforms; u.g0.value.setRGB(...pal[0][0]); u.g1.value.setRGB(...pal[0][1]); u.g2.value.setRGB(...pal[0][2]); u.atm.value.set(pal[1]);
  u.kind.value = kind; u.rimK.value = rimK; u.seed.value = seed; u.sunDir.value.copy(sys.sun[1]).normalize(); u.sunCol.value.set(sys.sun[0]); u.ax.value.copy(ax).normalize(); m.visible = true;
}
function buildFar(sys, id, seed) {
  const r2 = farRng(M.floor(seed * 1000) + 7), giant = (PL_KIND[id] ?? 0) !== 0 && !!sys.planet || !sys.planet;
  const ang = giant ? 9 + r2() * 4 : 2.6 + r2() * 1.2, d0 = farPlace(FARM[0], sys, r2, ang, null);
  farPaint(FARM[0], giant ? FAR_GIANTS[M.floor(r2() * FAR_GIANTS.length)] : FAR_ICE, giant ? 0 : 1, giant ? 1 : .55, sys, seed * 3.1, V3(r2() * .5 - .25, 1, r2() * .5 - .25));
  farPlace(FARM[1], sys, r2, giant ? .7 + r2() * .5 : .5 + r2() * .3, d0.clone(), ang);
  farPaint(FARM[1], FAR_MOON, 1, .15, sys, seed * 5.7 + 2, V3(0, 1, 0));
}
function farHide() { for (const m of FARM) m.visible = false }

// ================= reusable materials =================
let MAT = {};
function makeMats() {
  const pc = TEX.plates_c, pn = TEX.plates_n, pr = TEX.plates_r;
  MAT.hull = new THREE.MeshStandardMaterial({ map: pc, normalMap: pn, roughnessMap: pr, metalness: .75, roughness: .55, color: 0xb8c4d0 });
  MAT.hullDark = new THREE.MeshStandardMaterial({ map: TEX.metal_c, normalMap: TEX.metal_n, metalness: .85, roughness: .45, color: 0x4a5566 });
  MAT.glowC = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x47d7ff).multiplyScalar(2.2), toneMapped: false });
  MAT.glowA = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffbf3c).multiplyScalar(2.2), toneMapped: false });
  MAT.glowR = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4a3a).multiplyScalar(2.4), toneMapped: false });
  MAT.win = new THREE.MeshStandardMaterial({ color: 0x223344, emissive: 0xffd9a0, emissiveIntensity: 1.6, emissiveMap: winTex(), metalness: .5, roughness: .6 });
}
function winTex() { // lit windows strip
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 260; i++) { if (M.random() < .55) { x.fillStyle = M.random() < .15 ? '#7fd8ff' : '#ffd9a0'; x.fillRect((i % 32) * 8 + 2, M.floor(i / 32) * 8 + 2, 4, 3) } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ================= world objects for the current system =================
const WORLD = new THREE.Group(); scene.add(WORLD);
let SUN = null, HEMI = null, FILL = null, CUR = null; // CUR = runtime data for current system
const OBST = []; // collision spheres {pos,r,obj}

// ----- station plating: real PBR plate textures mapped in metres, so panels stay the same size on every surface -----
function uvMul(geo, su, sv) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); uv.needsUpdate = true; return geo }
function boxUV(geo, s) { // box-project: each face takes the two axes it lies along
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = M.abs(n.getX(i)), ay = M.abs(n.getY(i)), az = M.abs(n.getZ(i)); if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) / s, p.getY(i) / s); else if (ay >= az) uv.setXY(i, p.getX(i) / s, p.getZ(i) / s); else uv.setXY(i, p.getX(i) / s, p.getY(i) / s) }
  uv.needsUpdate = true; return geo;
}
const ST_TILE = 26; // metres per plate texture tile
const ST_ACC = { coalition: 0x2f7fd8, free: 0xd88a2f, research: 0x8a5ad8, mining: 0xd86a2f, trade: 0x3fb87a };
function stMats(kind) {
  const key = 'st_' + kind; if (MAT[key]) return MAT[key];
  const tc = (k, r = 1) => { const t = TEX[k].clone(); t.repeat.set(r, r); t.needsUpdate = true; return t };
  // NASA-punk livery (Starfield): off-white painted panels (ambientCG MetalPlates008 seams and wear), gunmetal trim, a faction colour stripe
  const hull = new THREE.MeshStandardMaterial({ map: tc('pnl_c'), normalMap: tc('pnl_n'), roughnessMap: tc('pnl_r'), normalScale: new THREE.Vector2(1.3, 1.3), color: 0xb9b6b0, metalness: .2, roughness: .8, envMapIntensity: .85 });
  const dark = new THREE.MeshStandardMaterial({ map: tc('metal_c'), normalMap: tc('metal_n'), color: 0x3c424b, metalness: .75, roughness: .42, envMapIntensity: 1.4 });
  const acc = new THREE.MeshStandardMaterial({ normalMap: tc('pnl_n'), color: ST_ACC[kind] || ST_ACC.coalition, metalness: .25, roughness: .5, envMapIntensity: 1.1 });
  const hex = new THREE.MeshStandardMaterial({ map: tc('hex_c'), normalMap: tc('hex_n'), color: 0xb8bfc8, metalness: .65, roughness: .45, envMapIntensity: 1.3 }); // radiators and vents (ambientCG MetalPlates017A)
  const solar = new THREE.MeshStandardMaterial({ normalMap: tc('hex_n'), color: 0x16264a, metalness: .55, roughness: .22, envMapIntensity: 1.8 });
  const tw = new THREE.MeshStandardMaterial({ map: tc('pnl_c', .45), normalMap: tc('pnl_n', .45), roughnessMap: tc('pnl_r', .45), color: 0xb9b6b0, metalness: .25, roughness: .75, envMapIntensity: .9 }); // turret paint (model units)
  const wt = winTex(); const win = new THREE.MeshStandardMaterial({ color: 0x1a2230, emissive: 0xffe2b0, emissiveIntensity: 2.2, emissiveMap: wt, map: null, metalness: .6, roughness: .35, envMapIntensity: 1.5 });
  return MAT[key] = { hull, dark, acc, hex, solar, tw, win, wt };
}
// a Quaternius turret (Turret Pack) repainted in the station livery: its "Light" parts take the white panels, "Dark" parts gunmetal
function stTurret(name, S, scale) { const t = MODELS[name].clone(); t.traverse(o => { if (o.isMesh) o.material = o.material.name === 'Dark' ? S.dark : S.tw }); t.scale.setScalar(scale); return t }
// Sketchfab models (CC-BY, credited in CREDITS.md): cloned with their skeletons, turned so +Z is forward,
// sized to `size` metres across the footprint and sat on y=0. Animations come along in userData.anims.
function sfModel(k, size, ry = 0, rx = 0, rz = 0) { /* rx, rz: stand a model up that was saved lying down */
  const src = MODELS[k]; if (!src) return null;
  const o = SkeletonUtils.clone(src), inner = new THREE.Group(), w = new THREE.Group(); inner.add(o); inner.rotation.set(rx, ry, rz); w.add(inner);
  w.updateMatrixWorld(true); let bb = new THREE.Box3().setFromObject(w); const sz = bb.getSize(V3()); inner.scale.setScalar(size / M.max(sz.x, sz.z));
  w.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(w); const c = bb.getCenter(V3()); inner.position.set(-c.x, -bb.min.y, -c.z);
  w.userData.anims = src.userData.anims || []; w.userData.root = o; return w;
}
// the PDC gun ships untextured (flat blue plastic): give it UVs and brushed gunmetal plating so it matches the station's metals
function sfPdcMats() {
  if (MAT.sfPdc) return MAT.sfPdc; const src = MODELS.sf_pdc; if (!src) return null;
  src.traverse(o => { if (o.isMesh && !o.geometry.attributes.uv) { const n = o.geometry.attributes.position.count; o.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); boxUV(o.geometry, .45) } });
  const tc = (k, r = 1) => { const t = TEX[k].clone(); t.repeat.set(r, r); t.needsUpdate = true; return t };
  const body = new THREE.MeshStandardMaterial({ map: tc('pnl_c'), normalMap: tc('pnl_n'), roughnessMap: tc('pnl_r'), color: 0x8a9098, metalness: .7, roughness: .5, envMapIntensity: 1.3 });
  const dark = new THREE.MeshStandardMaterial({ map: tc('metal_c'), normalMap: tc('metal_n'), color: 0x3a3f47, metalness: .8, roughness: .4, envMapIntensity: 1.4 });
  const chrome = new THREE.MeshStandardMaterial({ map: tc('metal_c'), normalMap: tc('metal_n'), color: 0xc4c9d0, metalness: .95, roughness: .25, envMapIntensity: 1.6 });
  return MAT.sfPdc = { metal_body: body, darkmetal: dark, metal: chrome };
}
function sfPdc(size) { const P = sfPdcMats(); const w = sfModel('sf_pdc', size, -M.PI / 2); if (!w) return null; w.traverse(o => { if (o.isMesh) o.material = P[o.material.name] || P.metal_body }); return w }
// the muzzle: the vertex furthest along +Z (the barrel tip), in the model's own space
function sfTip(w) {
  w.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(w.matrixWorld).invert(), v = V3(), tip = V3(0, 0, 0); let best = -1e9;
  w.traverse(o => { if (!o.isMesh) return; const ps = o.geometry.attributes.position; for (let i = 0; i < ps.count; i += 2) { v.fromBufferAttribute(ps, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.z > best) { best = v.z; tip.copy(v) } } });
  return tip;
}
// the railgun emplacement's barrel tip: the highest point of its gun head (in the wrapper's space)
function sfHeadTip(obj) {
  obj.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), v = V3(), tip = V3(); let best = -1e9;
  obj.traverse(o => { if (!o.isMesh || !/Head/.test(o.name + (o.parent && o.parent.name))) return; const ps = o.geometry.attributes.position; for (let i = 0; i < ps.count; i += 3) { v.fromBufferAttribute(ps, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y > best) { best = v.y; tip.copy(v) } } });
  if (best < -1e8) tip.set(0, obj.userData.size || 30, 0); return tip;
}
// play a clip on a model made by sfModel: loop for idles, once for one-shots (a recoil)
function sfPlay(w, name, once) {
  const u = w.userData; if (!u.anims || !u.anims.length) return; u.mixer = u.mixer || new THREE.AnimationMixer(u.root);
  const clip = u.anims.find(a => a.name === name); if (!clip) return; const a = u.mixer.clipAction(clip);
  if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; a.reset() } a.play(); return a;
}
function stPiece(name, size, axis, model) { // a real kit model scaled to `size` metres, sitting on its base
  const src = (model || MODELS.hangar_kit).getObjectByName(name); if (!src) return new THREE.Group();
  const o = src.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(V3()), k = size / (axis ? sz[axis] : M.max(sz.x, sz.y, sz.z));
  o.scale.setScalar(k); const w = new THREE.Group(); o.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k); w.add(o); return w;
}
function stWeather(o, grey = .55, dim = .8) { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); const c = m.material.color, l = (c.r + c.g + c.b) / 3; c.lerp(new THREE.Color(l, l, l), grey).multiplyScalar(dim); m.material.metalness = M.max(m.material.metalness, .5); m.material.roughness = .55 } }); return o } // knock the toy-bright paint back to weathered station livery
// soft round light glows (sprites) for beacons and nav lights: small bright meshes bloomed into hard squares on phones
let GLOW_TEX = null;
function glowSprite(col, size) {
  if (!GLOW_TEX) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); GLOW_TEX = new THREE.CanvasTexture(c) }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: new THREE.Color(col), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  s.scale.setScalar(size); return s;
}
// Stations are NASA's Lunar Gateway (public domain, NASA 3D Resources), scaled up into a full-size station.
// Every visible part is a real model: the Gateway, Quaternius turrets in station paint, docked freighters.
const GW_K = 11;     // Gateway's modules run about 21 m with 43 m solar wings; this makes a 230 m station with 470 m wings
const ST_PY = 80, ST_MZ = 180; // the docking axis height and the docking port's z (runway, tractor beam and launch all key off these)
const _hrc = new THREE.Raycaster(), _rv = V3(), _rd = V3();
function buildStation(st) {
  const g = new THREE.Group(); g.position.copy(st.pos);
  const S = stMats(st.kind);
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m };
  let L0 = -200, L1 = ST_MZ, hull = null;
  if (MODELS.gateway) {
    const gw = MODELS.gateway.clone(true); const mv = gw.getObjectByName('mover'); if (mv) mv.rotation.set(0, 0, 0); // the file is posed at an angle for display: square it up
    gw.rotation.y = -M.PI / 2; gw.scale.setScalar(GW_K); g.add(gw);
    gw.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material.transparent && o.material.opacity > .95) o.material.transparent = false } });
    // (Jacob, Dec 13: "the solar sails on the station are very bright and reddish") the solar wing texture is a copper brown and the
    // material was fully metallic, so it mirrored the sun tinted red. Now dark blue cells, half metallic, a soft sheen
    gw.traverse(o => { const m = o.isMesh && o.material; if (m && m.name === 'PPE_aux' && !m.userData.cells) { m.userData.cells = 1; m.map = null; m.metalnessMap = null; m.roughnessMap = null; m.color.setHex(0x1c2c58); m.metalness = .5; m.roughness = .38; m.envMapIntensity = .9; m.needsUpdate = true } });
    g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(gw); bb.min.sub(st.pos); bb.max.sub(st.pos);
    gw.position.set(-(bb.min.x + bb.max.x) / 2, ST_PY - (bb.min.y + bb.max.y) / 2, ST_MZ - bb.max.z); // docking port (the airlock end) sits at the end of the runway
    g.updateMatrixWorld(true); L0 = bb.min.z + gw.position.z; L1 = ST_MZ;
    hull = []; gw.traverse(o => { if (o.isMesh && !/array|radiator|arm/i.test(o.name + ' ' + (o.parent && o.parent.name) + ' ' + o.material.name)) hull.push(o) }); // guns sit on the modules, never the solar wings, radiators or arms
  }
  // mount points found by raycasting onto the real hull, so every gun sits on the plating
  function onHull(x, z, dir, foot = 0) { // try a few spots across the module until a ray lands on plating facing the right way
    if (!hull) return null;
    for (const dz of [0, 12, -12, 24, -24, 40, -40, 60, -60, 80, -80]) for (const dx of [x, x * .5, 0, -x * .5, x + 20, x - 20]) {
      _rv.set(dx, ST_PY + dir * 400, z + dz).add(st.pos); _rd.set(0, -dir, 0); _hrc.set(_rv, _rd); _hrc.far = 800;
      const h = _hrc.intersectObjects(hull, false)[0];
      if (!(h && h.face && M.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .5)) continue;
      if (foot) { // the gun's whole base must rest on plating: rays round its footprint land within a few metres of the same height
        let ok = true; for (const [fx, fz] of [[foot, 0], [-foot, 0], [0, foot], [0, -foot]]) { _rv.set(dx + fx, ST_PY + dir * 400, z + dz + fz).add(st.pos); _hrc.set(_rv, _rd); const f = _hrc.intersectObjects(hull, false)[0]; if (!f || M.abs(f.point.y - h.point.y) > 7) { ok = false; break } }
        if (!ok) continue;
      }
      return h.point.clone().sub(st.pos);
    }
    return null;
  }
  // freighters parked alongside the station (real ship models)
  const parked = [];
  for (const [x, z, m, len, tx] of [[-150, L0 + (L1 - L0) * .45, 'Insurgent', 70, 'insurgent_blue'], [160, L0 + (L1 - L0) * .65, 'Pancake', 52, 'pancake_orange']]) {
    const sm = shipMesh({ model: m, len, tex: tx }, tx).m; sm.position.set(x, ST_PY + rnd(-10, 10), z); sm.rotation.y = x < 0 ? .08 : -.08; g.add(sm); parked.push(sm);
  }
  // a detached habitat module holding station off the far side, solar wings out (Meshy, Dec 12); it hides with the parked ships past 9.5 km
  if (MODELS.st_module) {
    const md = MODELS.st_module.clone(true), sx = rnd() < .5 ? -1 : 1; g.userData.mdx = sx; md.scale.setScalar(250); // about 115 m of module and 240 m of solar wing
    md.position.set(sx * 360, ST_PY + rnd(110, 170), L0 + (L1 - L0) * rnd(.2, .4)); md.rotation.set(rnd(-.12, .12), rnd(-.5, .5), rnd(-.1, .1));
    if (!MAT.stModule) md.traverse(o => { if (o.isMesh && !MAT.stModule) { const mt = MAT.stModule = o.material.clone(); mt.envMapIntensity = .75; mt.color.multiplyScalar(.82); mt.side = THREE.FrontSide } }); // toned down (Jacob, Dec 12: "looked great" but too bright)
    md.traverse(o => { if (o.isMesh) { o.material = MAT.stModule; o.castShadow = false } }); g.add(md); parked.push(md);
    OBST.push({ pos: st.pos.clone().add(md.position), r: 70, obj: g });
  }
  // floodlights so the white station reads against any sky
  // (Dec 12) the habitat module sat about 100 m from the main floodlight and blew out white: the lights are 40% softer and the main one always sits on the far side from the module
  const mdx = g.userData.mdx || 1;
  const fl1 = new THREE.PointLight(0xcfe4ff, 9.5e3, 1400, 1.6); fl1.position.set(-mdx * 380, 240, 300); g.add(fl1);
  const fl2 = new THREE.PointLight(0xffc890, 5.5e3, 1100, 1.6); fl2.position.set(mdx * 420, -160, 0); g.add(fl2);
  // navigation lights at the station's extremities, blinking in turn
  const nav = [];
  for (let i = 0; i < 10; i++) { const z = L0 + (L1 - L0) * (i >> 1) / 4, sx = i % 2 ? 1 : -1, m = glowSprite(new THREE.Color(i % 4 === 0 ? 0xffffff : sx > 0 ? 0x30ff70 : 0xff3a30).multiplyScalar(1.2), 14); m.position.set(sx * 60, ST_PY + 30, z); g.add(m); nav.push({ m, i }) }
  // runway beacons leading in to the docking port
  const runway = [];
  for (let i = 0; i < 10; i++) for (const sx of [-1, 1]) { const b = glowSprite(0x47d7ff, 10); b.position.set(sx * 40, ST_PY - 14, ST_MZ + 40 + i * 52); g.add(b); runway.push({ m: b, i }) }
  // tractor beam (shown while docking)
  // soft light shaft: bright down the middle, fading to nothing at its edges and ends, with bands drifting inward
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(6, 16, 1, 32, 1, true), new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: .5 }, uC: { value: new THREE.Color(0x5fd8ff) } },
    vertexShader: `varying vec2 vUv; varying float vF; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position,1.); vec3 n = normalize(mat3(modelMatrix) * normal); vec3 v = normalize(cameraPosition - wp.xyz); vF = abs(dot(n, v)); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform float uT, uA; uniform vec3 uC; varying vec2 vUv; varying float vF;
      void main(){ float core = pow(vF, 2.2); float ends = smoothstep(0., .12, vUv.y) * smoothstep(1., .8, vUv.y);
        float bands = .65 + .35 * sin(vUv.y * 60. + uT * 9.); float a = core * ends * bands * uA; gl_FragColor = vec4(uC * a * 1.6, a); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  beam.rotation.x = M.PI / 2; beam.visible = false; beam.frustumCulled = false; g.add(beam);
  WORLD.add(g);
  // collision: a chain of spheres down the station's spine
  for (let z = L0 + 25; z <= L1 - 10; z += 40) OBST.push({ pos: st.pos.clone().add(V3(0, ST_PY, z)), r: 48, obj: g });
  // turrets: Quaternius Turret Pack guns in station paint, seated on the hull
  const tur = [], beams = [], hasT = !!MODELS.turret_Gun_9, at = f => L0 + (L1 - L0) * f;
  const seat = (name, sc, x, z, dir, mk, foot) => { const p = onHull(x, z, dir, foot); if (!p) return null; const t = (mk && mk()) || stTurret(name, S, sc); t.position.copy(p); if (dir < 0) t.rotation.x = M.PI; g.add(t); return t };
  if (hasT) for (const [f, dir] of [[.18, 1], [.42, 1], [.66, -1], [.3, -1]]) { // giant twin-barrel cannons
    const t = seat('turret_Gun_8', 24, 0, at(f), dir, () => sfModel('sf_railgun', 62), 9); if (!t) continue; // a big animated railgun (recoils when it fires)
    const ring2 = new THREE.Object3D(); // (status marker hook; the gun itself shows when it's knocked out)
    tur.push({ obj: t, muz: t.userData.anims ? sfTip(t) : null, wpos: V3(), cd: rnd(0, 1), hp: 2400, hpMax: 2400, team: 0, range: 3400, dmg: 120, rof: [1.1, 1.6], col: 0, big: 1, heavy: 1, r: 34, alive: true, stnGun: true, name: 'Defence Cannon', ring2 });
  }
  if (hasT) for (const [f, x, dir] of [[.1, 14, 1], [.55, -14, 1], [.8, 14, -1], [.48, -14, -1]]) { // rotary point defence
    const t = seat('turret_Gun_9', 12, x, at(f), dir, () => sfPdc(26), 6); if (t) tur.push({ obj: t, muz: t.userData.anims ? sfTip(t) : null, wpos: V3(), cd: rnd(0, 1), hp: 1e9, team: 0, range: 2600, dmg: 55, rof: [.3, .45], col: 0, heavy: 1 });
  }
  if (hasT) for (const [f, dir] of [[.55, 1], [.12, -1]]) { // FreeSpace-style beam emitters
    const p = onHull(0, at(f), dir, 8); if (!p) continue;
    const mg = new THREE.Group(); mg.position.copy(p); if (dir < 0) mg.rotation.x = M.PI; g.add(mg);
    let obj = sfModel('sf_emplacement', 40), tip;
    if (obj) { // the railgun emplacement: its barrel tip is the highest point of the gun head
      // (its built-in 'Take 001' idle snaps the base round 180 degrees mid-loop, so it stays still)
      tip = sfHeadTip(obj);
    } else { obj = stTurret('turret_Long_1', S, 26); tip = V3(0, 1.25, 1.7) }
    mg.add(obj); const em = glowSprite(0x7fe0ff, 6); em.position.copy(tip); obj.add(em);
    beams.push({ kind: 'beam', stn: true, big: false, mount: mg, obj, tip, wpos: V3(), r: 30, alive: true, state: 'idle', st: 0, cd: rnd(2, 5), col: [.45, .95, 1.3], team: 0 });
  }
  const dock = st.pos.clone().add(V3(0, ST_PY, 470));
  return { st, g, dock, bayPos: st.pos.clone().add(V3(0, ST_PY, ST_MZ - 40)), mouth: st.pos.clone().add(V3(0, ST_PY, ST_MZ + 50)), axisY: st.pos.y + ST_PY, chase: [], runway, nav, beam, tur, beams, parked, stc: { team: 0, pos: st.pos }, rot: rnd(0, TAU) };
}


const holeFound = gt => !!(SAVE.found && SAVE.found[gt.from + '>' + gt.to]);
function buildGate(gt) {
  const g = new THREE.Group(); g.position.copy(gt.pos);
  g.lookAt(_v1.set(0, gt.pos.y, 0)); // gate faces the system centre
  if (gt.hole) { // a jump hole: no ring, just a slow purple whirlpool in space
    const disc = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { t: { value: 0 }, col: { value: new THREE.Color(0xb06cff) } },
      vertexShader: `varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform float t;uniform vec3 col;void main(){float r=length(vU),a=atan(vU.y,vU.x);float s=sin(a*3.+r*18.-t*2.)*.5+.5;float v=smoothstep(1.,.05,r)*(.15+.85*s*s)*(1.-smoothstep(.0,.15,r)*.3);gl_FragColor=vec4(col*v*1.4+vec3(.6,.8,1.)*smoothstep(.25,0.,r),v);}`
    })); g.add(disc);
    WORLD.add(g);
    const n = V3(0, 0, 1).applyQuaternion(g.quaternion);
    return { gt, g, disc, n, exit: gt.pos.clone().addScaledVector(n, 500) };
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(150, 16, 14, 48), MAT.hull); g.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(132, 3, 8, 64), MAT.glowA); g.add(inner);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(40, 70, 60), MAT.hullDark); const a = i * M.PI / 2 + M.PI / 4; p.position.set(M.cos(a) * 165, M.sin(a) * 165, 0); p.rotation.z = a; g.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(7, 8, 6), MAT.glowA); l.position.set(M.cos(a) * 200, M.sin(a) * 200, 0); g.add(l) }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(132, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { t: { value: 0 }, col: { value: new THREE.Color(0xffa83c) } },
    vertexShader: `varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;uniform float t;uniform vec3 col;void main(){float r=length(vU),a=atan(vU.y,vU.x);float s=sin(a*6.+r*14.-t*3.)*.5+.5;float v=smoothstep(1.,.2,r)*(.25+.75*s)*(.5+.5*sin(t*1.7));gl_FragColor=vec4(col*v*1.6+vec3(.6,.8,1.)*smoothstep(.25,0.,r)*.9,v);}`,
  })); g.add(disc);
  WORLD.add(g);
  const n = V3(0, 0, 1).applyQuaternion(g.quaternion);
  OBST.push({ pos: gt.pos.clone(), r: 60, obj: g, gate: true });
  return { gt, g, disc, n, exit: gt.pos.clone().addScaledVector(n, 500) };
}

function buildLane(ln) {
  const len = ln.a.distanceTo(ln.b), n = M.max(2, M.round(len / 1300)), rings = [];
  const dir = _v1.copy(ln.b).sub(ln.a).normalize().clone();
  const geo = new THREE.TorusGeometry(48, 4, 8, 32), inG = new THREE.TorusGeometry(40, 1.4, 6, 40);
  const im = new THREE.InstancedMesh(geo, MAT.hullDark, n + 1), ig = new THREE.InstancedMesh(inG, MAT.glowC, n + 1);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), dir);
  for (let i = 0; i <= n; i++) {
    const p = ln.a.clone().lerp(ln.b, i / n); rings.push(p);
    _m1.compose(p, q, V3(1, 1, 1)); im.setMatrixAt(i, _m1); ig.setMatrixAt(i, _m1);
  }
  WORLD.add(im, ig);
  // faint guide line
  const lg = new THREE.BufferGeometry().setFromPoints([ln.a, ln.b]);
  const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: .14 })); WORLD.add(line);
  return { ln, rings, dir, len, q };
}

// ----- asteroids (Dec 14 rock pass, Jacob: "asteroids, they need to look a little more rock like") -----
// Shapes: icospheres pushed out by layered 3D noise, with a few ridges, crater dents and broken-off flat faces, so each reads as a
// chunk of stone, not a smooth blob. Crevices are darkened in the vertex colours.
// Surface: real stone (ambientCG Gravel043, CC0) painted on three sides at once (triplanar), so there's no stretching or seam, at about
// 30 m a tile, with a bump from its height map. The old rocks wore a painted dot pattern and the metal plating's normal map, which is
// why they read as metal or gem.
let ROCK_GEOS = null, ROCK_MAT = null;
function rkHash(x, y, z) { const h = M.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - M.floor(h) }
function rkNoise(x, y, z) {
  const ix = M.floor(x), iy = M.floor(y), iz = M.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t, h = (a, b, c) => rkHash(ix + a, iy + b, iz + c);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
// (0.19.6) rim-lit asteroids (Jacob, Dec 20: "one key light plus edge highlight"): the sun stays the one key light, and a thin edge of its
// colour catches the rocks' outlines on the sun's side, running right round the edge when the sun is behind the rock, so the field reads as
// shapes against the nebula instead of dark blots. A faint touch of the nebula colour on the shadow side keeps those edges from vanishing.
const RK_SUN = { value: V3(0, 1, 0) }, RK_SUNC = { value: new THREE.Color(1, 1, 1) };
function rockShade(m) { // the triplanar stone surface; also used by Lumen's ice, which tints it
  m.onBeforeCompile = sh => {
    sh.uniforms.rkSun = RK_SUN; sh.uniforms.rkSunC = RK_SUNC; sh.uniforms.rkRim = RIM;
    sh.uniforms.rkC = { value: TEX.rock_c }; sh.uniforms.rkH = { value: TEX.rock_h }; sh.uniforms.rkK = { value: TEX.rock_k };
    sh.vertexShader = 'varying vec3 vRkP; varying vec3 vRkN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float rkS = 1.;
      #ifdef USE_INSTANCING
        rkS = length(instanceMatrix[0].xyz);
      #endif
      vRkP = position * rkS / 55.; vRkN = normal;`);
    sh.fragmentShader = 'uniform sampler2D rkC; uniform sampler2D rkH; uniform sampler2D rkK; uniform vec3 rkSun, rkSunC, rkRim; varying vec3 vRkP; varying vec3 vRkN;\n'
      + `vec3 rkBump(vec3 sp, vec3 sn, vec2 dH, float fd) { vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp)), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd; vec3 g = sign(det) * (dH.x * r1 + dH.y * r2); return normalize(abs(det) * sn - g); }\n`
      + sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 rkW = pow(abs(normalize(vRkN)), vec3(4.)); rkW /= rkW.x + rkW.y + rkW.z;
      vec3 rkCol = texture2D(rkC, vRkP.zy).rgb * rkW.x + texture2D(rkC, vRkP.xz).rgb * rkW.y + texture2D(rkC, vRkP.xy).rgb * rkW.z;
      vec3 rkQ = vRkP * .31 + .37;
      vec3 rkMac = texture2D(rkC, rkQ.zy).rgb * rkW.x + texture2D(rkC, rkQ.xz).rgb * rkW.y + texture2D(rkC, rkQ.xy).rgb * rkW.z;
      float rkHt = clamp(((texture2D(rkH, vRkP.zy).r * rkW.x + texture2D(rkH, vRkP.xz).r * rkW.y + texture2D(rkH, vRkP.xy).r * rkW.z) - .27) * 5., 0., 1.);
      // big fissures and broken plates (ambientCG Ground031's cracked height) at about 120 m a tile, over the stone grain
      vec3 rkF = vRkP * .45 + .11;
      float rkCk = texture2D(rkK, rkF.zy).r * rkW.x + texture2D(rkK, rkF.xz).r * rkW.y + texture2D(rkK, rkF.xy).r * rkW.z;
      float rkTone = smoothstep(.15, .55, dot(rkMac, vec3(.333)));
      diffuseColor.rgb *= rkCol * mix(.6, 1.5, rkTone) * mix(.62, 1.1, rkHt) * mix(.3, 1.1, smoothstep(.38, .6, rkCk)) * 2.7;
      diffuseColor.rgb *= mix(vec3(.92, .95, 1.), vec3(1.08, 1., .9), rkTone); // warmer and cooler patches
      rkHt = rkHt * .25 + smoothstep(.3, .75, rkCk) * .9;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 rkD = vec2(dFdx(rkHt), dFdy(rkHt)); rkD *= 1.3 / (1. + 18. * length(rkD)); /* soft at grazing angles: no sparkle on the edges */
      normal = rkBump(-vViewPosition, normal, rkD, faceDirection);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 rkV = normalize(vViewPosition); float rkE = pow(1. - clamp(dot(normal, rkV), 0., 1.), 3.);
        vec3 rkL = normalize((viewMatrix * vec4(rkSun, 0.)).xyz); float rkSide = smoothstep(-.15, .6, dot(normal, rkL)), rkBack = pow(clamp(dot(-rkV, rkL), 0., 1.), 2.);
        totalEmissiveRadiance += rkSunC * rkE * (rkSide * .75 + rkBack * 2.) * mix(vec3(1.), diffuseColor.rgb * 1.8, .35) + rkRim * rkE * (1. - rkSide) * .12; }`);
  };
  m.customProgramCacheKey = () => 'rock'; return m;
}
// the icosphere's corners are separate per face, so its shading came out in flat facets (a gem, not a rock): average them
function rkSmooth(g) {
  const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), key = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a) }
  for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = M.hypot(a[0], a[1], a[2]) || 1; _v3.set(a[0] / l, a[1] / l, a[2] / l).lerp(_v4.fromBufferAttribute(n, i), .45).normalize(); n.setXYZ(i, _v3.x, _v3.y, _v3.z) } // a little of each face's own slope stays: chiselled, not polished
}
function rockAssets() {
  if (ROCK_GEOS) return;
  ROCK_GEOS = [];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.IcosahedronGeometry(1, WEAK && k < 2 ? 2 : 3), p = g.attributes.position, s = rnd(0, 100), col = new Float32Array(p.count * 3);
    // a few broken-off faces and impact dents, different for each of the four shapes
    const cuts = [0, 1, 2, 3, 4].map(() => ({ n: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), d: rnd(.66, .88) })), dents = [0, 1, 2, 3].map(() => ({ c: V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), r: rnd(.25, .5), d: rnd(.06, .14) }));
    for (let i = 0; i < p.count; i++) {
      const d = _v1.fromBufferAttribute(p, i).normalize().clone();
      let n = 0, a = .6, f = 1.3; for (let o = 0; o < 5; o++) { n += a * rkNoise(d.x * f + s, d.y * f + s * .7, d.z * f + s * 1.3); a *= .5; f *= 2.1 }
      const ridge = 1 - M.abs(rkNoise(d.x * 3.2 - s, d.y * 3.2, d.z * 3.2 + s)); // sharp creases
      let r = 1 + n * .42 + ridge * ridge * .1;
      for (const t of dents) { const q = d.distanceTo(t.c) / t.r; if (q < 1) r -= t.d * (1 - q * q) * (1 - q * q) - (q > .75 ? t.d * .35 * (1 - (q - .75) * 4) : 0) } // a dent with a slight raised rim
      _v2.copy(d).multiplyScalar(r);
      for (const c of cuts) { const h = _v2.dot(c.n); if (h > c.d) _v2.addScaledVector(c.n, (c.d - h) * .95) } // knock the top off: flat broken faces
      _v2.y *= .8 + k * .05; _v2.x *= 1.1; p.setXYZ(i, _v2.x, _v2.y, _v2.z);
      const ao = clamp(.55 + (r - .85) * 1.6, .45, 1.05); col.set([ao, ao * .98, ao * .95], i * 3); // hollows darker
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); rkSmooth(g); ROCK_GEOS.push(g);
  }
  ROCK_MAT = rockShade(new THREE.MeshStandardMaterial({ color: 0xc8b8a8, roughness: .92, metalness: .02, vertexColors: true, envMapIntensity: .35 }));
  ROCK_MAT.defines.JSS_SOFT = ""; /* stone: uneven tone, no dust or bare metal */
}
function buildField(f, tint) {
  rockAssets();
  const per = M.ceil(f.n / 4), rocks = [];
  for (let k = 0; k < 4; k++) {
    const im = new THREE.InstancedMesh(ROCK_GEOS[k], ROCK_MAT, per); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < per; i++) {
      const a = rnd(0, TAU), r = M.sqrt(M.random()) * f.r, big = M.random() < .08;
      const p = V3(f.pos.x + M.cos(a) * r, f.pos.y + rnd(-1, 1) * f.r * .18, f.pos.z + M.sin(a) * r);
      const s = big ? rnd(90, 180) : rnd(10, 55);
      const rk = { im, i, p, s, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0, TAU), rnd(0, TAU), rnd(0, TAU))), spin: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-.15, .15), rnd(-.15, .15), rnd(-.15, .15))) };
      _m1.compose(p, rk.q, V3(s, s * .9, s)); im.setMatrixAt(i, _m1); rocks.push(rk);
      OBST.push({ pos: p, r: s * .95, rock: rk });
    }
    im.computeBoundingSphere(); WORLD.add(im);
  }
  const F = { f, rocks }; markRich(F); markVolatile(F);
  for (const o of OBST) if (o.rock && o.rock.vol) o.r = o.rock.s * .95;
  for (const rk of rocks) { rk.pos = rk.p; rk.r = rk.s; rk.alive = true; rk.isRock = true; rk.name = rk.vol ? 'Volatile Asteroid' : rk.rich ? 'Ore-Rich Asteroid' : 'Asteroid' }
  return F;
}

function planetTex(cols, seed) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, `rgb(${cols[2].map(v => v * 255 | 0)})`); g.addColorStop(.5, `rgb(${cols[0].map(v => v * 255 | 0)})`); g.addColorStop(1, `rgb(${cols[2].map(v => v * 255 | 0)})`); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 140; i++) { const y = rnd(0, 512), h = rnd(3, 28), c2 = M.random() < .5 ? cols[1] : cols[0]; x.fillStyle = `rgba(${c2.map(v => v * 255 | 0)},${rnd(.08, .3)})`; x.beginPath(); x.ellipse(rnd(0, 1024), y, rnd(80, 600), h, 0, 0, TAU); x.fill() }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${rnd(0, .05)})`; x.beginPath(); x.ellipse(rnd(0, 1024), rnd(0, 512), rnd(4, 60), rnd(1, 6), 0, 0, TAU); x.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
// ----- planets (Dec 10 graphics pass): real worlds instead of banded balls -----
// The surface is painted once per system by a noise shader into two textures (colour + ocean shine; clouds + night glow),
// then drawn with a cheap lit shader: a soft day/night line from the system's sun, drifting clouds, ocean glint,
// city lights or lava glow on the dark side, and air that lights up along the limb.
const PL_KIND = { haven: 1, cinder: 0, front: 0, veil: 0, tarsis: 2, aurora: 1, hollow: 3, drift: 2, meridian: 1, lumen: 2, bastion: 2, tarn: 0, scorch: 3, ashgate: 0, solace: 1, rift: 3, halcyon: 1, corona: 0, brink: 2, pale: 2, gloam: 0, harrow: 2, vigil: 0, lantern: 2 }; // 0 gas giant, 1 living world, 2 rock, 3 lava
const PL_NOISE = `float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec3(11.3,7.1,3.7);a*=.5;}return s;}`;
let PL_RT = null, PL_BAKE = null, PL_LAST = null;
function bakePlanet(p, kind, seed) {
  PL_LAST = [p, kind, seed]; // kept so the maps can be painted again after the hangar let them go
  const sz = WEAK || TEXCAP <= 512 ? 1024 : 2048; // phones and tablets bake planets at 1024 x 512
  if (!PL_RT) PL_RT = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(sz, sz / 2, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping }); t.texture.anisotropy = 4; return t });
  if (!PL_BAKE) {
    const m = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, seed: { value: 0 }, kind: { value: 0 }, pass: { value: 0 }, res: { value: sz / 2048 } },
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 vUv;uniform vec3 c0,c1,c2;uniform float seed,kind,pass,res;${PL_NOISE}
      vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
      /* round points of light: one candidate per grid cell at a random spot inside it, a share of them (keep) lit, each a soft dot of radius rad cells */
      float lights(vec3 p,float F,float rad,float keep){vec3 q=p*F,i=floor(q),f=fract(q);float s=0.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(float(x),float(y),float(z));float k=hash(i+o+17.3);if(k>keep)continue;
          vec3 c=o+.15+.7*h3(i+o)-f;s+=exp(-dot(c,c)/(rad*rad)*2.)*(.45+.55*fract(k*57.));}
        return s;}
      void main(){float ph=vUv.x*6.2831853,th=(1.-vUv.y)*3.14159265;vec3 n=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));vec3 sp=n+seed*vec3(3.1,1.7,5.3);
        vec3 c=c0;float spec=0.,cloud=0.,emis=0.;
        if(kind<.5){ /* gas giant: warped bands, storm ovals, fine streaks */
          float w=fbm(sp*vec3(2.,6.,2.));float lat=n.y+(fbm(sp*3.)-.5)*.2;float b=sin(lat*17.+w*3.2)*.5+.5,b2=sin(lat*43.+w*7.)*.5+.5;
          c=mix(c0,c1,smoothstep(.2,.8,b));c=mix(c,c2,b2*.4);float st=smoothstep(.7,.8,fbm(sp*vec3(3.,8.,3.)+4.));c=mix(c,c1*1.35,st*.55);c*=.8+.4*fbm(sp*vec3(12.,46.,12.));
        }else if(kind<1.5){ /* living world: oceans, continents, mountains, ice caps, clouds, city lights */
          float h=fbm(sp*1.7)+.3*fbm(sp*6.)-.15;float land=smoothstep(.5,.53,h);
          vec3 ocean=mix(c0*.35,c0*1.1,smoothstep(.28,.5,h));vec3 ld=mix(vec3(.13,.26,.1),vec3(.42,.38,.2),fbm(sp*8.));ld=mix(ld,vec3(.5,.46,.4),smoothstep(.62,.74,h));
          float ice=smoothstep(.8,.9,abs(n.y)+(fbm(sp*5.)-.5)*.16);c=mix(ocean,ld,land);c=mix(c,vec3(.9,.94,1.),ice);spec=(1.-land)*(1.-ice);
          cloud=smoothstep(.6,.8,fbm(sp*2.6+vec3(9.))+.22*fbm(sp*11.));/* night lights: built-up patches and bright centres along the coasts, with a street-level grain four texels wide (the old one-texel dots read as speckle noise) */
          /* (Dec 11) the first version drew broad bright patches that read as wildfires. Now: settled regions, and inside them small separate towns and a few larger cities, dimmer overall */
          /* (Dec 11, third pass) the second version thresholded smooth noise, which makes soft square-edged blobs: on a real screen they read as blurry gold rectangles.
             Now every light is its own round point: a few cities with a bright centre, small towns scattered through settled land and thickest around the cities and coasts.
             Point spacing follows the bake size (res), so a light is about two texels across on a tablet's smaller map as well.
             (Dec 11, fourth pass) seen from under two planet radii, a town narrower than one texel was stretched by the texture filter into a soft little square.
             Towns are now wider than a texel (about four across, fading smoothly) and spaced further apart, so they stay round when the planet fills the screen; they are dimmer to keep the same total glow. */
          vec3 lp=n+fract(seed*vec3(.31,.17,.53));float pop=smoothstep(.42,.6,fbm(sp*6.+3.)),coast=1.-smoothstep(.53,.64,h);
          float city=lights(lp,30.*res,.34,.32),halo=lights(lp,30.*res,1.05,.32),town=lights(lp+3.7,80.*res,.42,.5),dens=pop*(.35+.65*coast);
          emis=land*(1.-ice)*clamp(city*dens*1.1+town*(.12+.95*min(halo,1.))*dens*.5,0.,1.);
        }else if(kind<2.5){ /* dead rock: dusty plains, ridges, bright crater rays */
          float h=fbm(sp*2.6);float r=1.-abs(fbm(sp*5.)*2.-1.);float mare=smoothstep(.42,.58,fbm(sp*1.4+5.));c=mix(c0*.55,c1*.8,h);c=mix(c,c2*.7,mare*.6);c*=.5+.9*fbm(sp*15.);c=mix(c,c1*1.15,smoothstep(.9,.99,r)*.5);
        }else{ /* lava world: black crust split by glowing cracks */
          float h=fbm(sp*3.);float cr=1.-abs(fbm(sp*5.+2.)*2.-1.);float cr2=1.-abs(fbm(sp*11.+7.)*2.-1.);cr=smoothstep(.93,.995,cr)+smoothstep(.95,.995,cr2)*.6;c=mix(vec3(.05,.04,.04),c0*.35,h)*(.5+.8*fbm(sp*14.));emis=clamp(cr,0.,1.)*(.5+.5*fbm(sp*9.))+smoothstep(.7,.85,h)*.12;c*=1.-clamp(cr,0.,1.)*.6;
        }
        gl_FragColor=pass<.5?vec4(c,spec):vec4(cloud,emis,0.,1.);}`,
    });
    const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); PL_BAKE = { m, sc, cam: new THREE.Camera() };
  }
  const u = PL_BAKE.m.uniforms; u.c0.value.setRGB(...p.col[0]); u.c1.value.setRGB(...p.col[1]); u.c2.value.setRGB(...p.col[2]); u.seed.value = seed; u.kind.value = kind;
  const prev = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  for (let i = 0; i < 2; i++) { u.pass.value = i; renderer.setRenderTarget(PL_RT[i]); renderer.render(PL_BAKE.sc, PL_BAKE.cam) }
  renderer.setRenderTarget(prev); renderer.toneMapping = tm;
}
// Planets are solid (see the ship motion step): ships level off between PL_TOP and PL_FLOOR planet radii from the centre. The air shell is drawn out to 1.045.
const PL_TOP = 1.12, PL_FLOOR = 1.06;
// Autopilot help: if the straight line from a to b passes through or just over the planet, returns a point to steer for that clears it (out), otherwise b itself.
const _vSk = V3();
function skirt(a, b, out) {
  const pl = CUR && CUR.sys && CUR.sys.planet; if (!pl) return b;
  const ab = _v2.copy(b).sub(a), L2 = ab.lengthSq(); if (L2 < 1) return b;
  const t = _v1.copy(pl.pos).sub(a).dot(ab) / L2; if (t <= 0 || t >= 1) return b; // the closest point of the line to the planet is behind the ship or beyond the target
  out.copy(a).addScaledVector(ab, t).sub(pl.pos); const d = out.length(), clear = pl.r * 1.3; if (d >= clear) return b;
  if (d < 1) out.set(0, 1, 0); else out.divideScalar(d);
  return out.multiplyScalar(pl.r * 1.45).add(pl.pos);
}
function buildPlanet(p, sys, id) {
  const g = new THREE.Group(); g.position.copy(p.pos);
  const kind = PL_KIND[id] ?? 0, sun = sys.sun[1].clone().normalize(), sunCol = new THREE.Color(sys.sun[0]), atmC = new THREE.Color(p.atm);
  let seed = 0; for (const ch of id || 'x') seed = (seed * 31 + ch.charCodeAt(0)) % 97; bakePlanet(p, kind, seed * .37 + 1);
  const pm = new THREE.ShaderMaterial({
    uniforms: { tA: { value: PL_RT[0].texture }, tB: { value: PL_RT[1].texture }, sunDir: { value: sun }, sunCol: { value: sunCol }, atm: { value: atmC }, glow: { value: new THREE.Color(kind === 3 ? 0xff5a18 : 0xffc880) }, kind: { value: kind }, t: { value: 0 } },
    vertexShader: `varying vec2 vUv;varying vec3 vN,vW,vP;void main(){vUv=uv;vP=normal;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec2 vUv;varying vec3 vN,vW,vP;uniform sampler2D tA,tB;uniform vec3 sunDir,sunCol,atm,glow;uniform float kind,t;
    float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(sunDir);vec4 a=texture2D(tA,vUv);vec4 b=texture2D(tB,vUv);
      float cloud=texture2D(tB,vUv+vec2(t*.0005,0.)).r;
      /* (Dec 11) close-up grain. Some gates and asteroid fields sit within a fifth of a radius of their planet, where one texel of the painted map covers many screen pixels and the ground turned to smooth mush.
         Three layers of fine noise are drawn straight onto the surface there. Each layer fades in only once its grain is several pixels wide, so from normal distances the planet looks exactly as before and nothing shimmers. */
      vec3 q=normalize(vP);if(kind<.5)q*=vec3(1.,3.5,1.);float px=length(fwidth(q));
      float w1=1.-smoothstep(.12,.3,px*90.),w2=1.-smoothstep(.12,.3,px*210.),w3=1.-smoothstep(.12,.3,px*520.);
      if(w1>0.){float det=(vn(q*90.)-.5)*.5*w1+(vn(q*210.+7.)-.5)*.3*w2+(vn(q*520.+3.)-.5)*.2*w3;
        a.rgb*=1.+det*(kind<.5?.3:.55)*(1.-a.a*.6);cloud=clamp(cloud+det*.9*smoothstep(0.,.3,cloud)*(1.-smoothstep(.7,1.,cloud)),0.,1.);}
      float ndl=dot(N,L);float day=smoothstep(-.14,.32,ndl);float dif=max(ndl,0.)*.9+day*.1;
      vec3 col=mix(a.rgb,vec3(.86,.88,.92),cloud*.8);vec3 lit=col*sunCol*dif*.95;
      vec3 H=normalize(L+V);lit+=sunCol*pow(max(dot(N,H),0.),80.)*a.a*(1.-cloud)*1.5*day;
      float fr=pow(1.-max(dot(N,V),0.),3.);lit+=atm*fr*(kind<.5?.2+2.*day:.1+1.2*day); /* (0.19.6) gas giants: a stronger rim glow */
      float term=smoothstep(-.14,.04,ndl)*(1.-smoothstep(.04,.3,ndl));lit+=mix(atm,vec3(1.,.42,.18),.6)*term*.1;
      lit+=glow*b.g*(kind>2.5?1.25:(1.-day)*(1.-cloud*.85)*.8);lit+=col*.015;
      gl_FragColor=vec4(lit,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 96, 48), pm);
  m.rotation.z = .3; m.onBeforeRender = () => { pm.uniforms.t.value = performance.now() / 1000 }; g.add(m);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(p.r * 1.045, 64, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { col: { value: atmC }, sunDir: { value: sun } },
    vertexShader: `varying vec3 vN,vV,vNw,vWp;void main(){vN=normalize(normalMatrix*normal);vNw=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vec4 mv=viewMatrix*w;vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 vN,vV,vNw,vWp;uniform vec3 col,sunDir;void main(){/* the air is brightest against the planet's edge and fades to nothing at the top of the shell (it used to be brightest at the shell's own outer edge, which drew a hard, stair-stepped ring).
        On this shell the facing term runs from .29 at the planet's limb to 0 at the outer edge. */
      float h=clamp(abs(dot(normalize(vN),normalize(vV)))/.29,0.,1.);float f=h*h*(.7+.6*h);vec3 L=normalize(sunDir);f*=.12+.88*smoothstep(-.45,.35,dot(normalize(vNw),L));
      /* backlit: looking toward the sun through the air, the limb blazes (an eclipse ring) */ float fw=pow(max(dot(normalize(vWp-cameraPosition),L),0.),6.);f+=fw*h*h*2.2;gl_FragColor=vec4(mix(col,vec3(1.,.85,.7),fw*.5)*f,f);}`,
  })); g.add(atm);
  if (p.ring) {
    const rg = new THREE.RingGeometry(p.r * 1.35, p.r * 2.1, 96, 1), c = document.createElement('canvas'); c.width = 256; c.height = 4; const x = c.getContext('2d');
    for (let i = 0; i < 256; i++) { x.fillStyle = `rgba(${p.col[1].map(v => v * 255 | 0)},${(M.sin(i * .3) * .5 + .5) * rnd(.2, .7) * (i < 10 || i > 245 ? .2 : 1)})`; x.fillRect(i, 0, 1, 4) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.sys = 1; // painted for this system: clearWorld lets it go
    // map u along radius
    const uv = rg.attributes.uv, pos = rg.attributes.position; for (let i = 0; i < uv.count; i++) { const r = M.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - p.r * 1.35) / (p.r * .75), .5) }
    const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: .85 }));
    ring.rotation.x = M.PI / 2 - .25; ring.rotation.y = .2; g.add(ring);
  }
  WORLD.add(g); return g;
}

function clearWorld() {
  featClear();
  // Only textures painted for this one system (marked userData.sys) are let go. The old test let go of every canvas texture, which on tablets
  // (where shared textures are shrunk through a canvas) threw away the station plating on every jump and uploaded it again.
  // Each animated model copy owns a small bone texture, and each instanced mesh its own buffers: both stayed behind after every jump.
  WORLD.traverse(o => {
    if (o.geometry && !(ROCK_GEOS || []).includes(o.geometry) && !o.userData.keepGeo) o.geometry.dispose();
    if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose();
    if (o.isInstancedMesh) o.dispose();
    const mp = o.material && o.material.map; if (mp && mp.userData && mp.userData.sys) mp.dispose();
  });
  if (CUR) for (const o of CUR.stations) for (const p of o.beams || []) if (p.spr) scene.remove(p.spr);
  WORLD.clear(); OBST.length = 0; for (const b of BEAMFX) { b.busy = false; b.g.visible = false } // station beams of the last system let go of their effects clearChunks();
}

function buildSystem(id) {
  clearWorld();
  const sys = SYS[id];
  const sd = ({ haven: 1.3, cinder: 7.7, front: 3.1, veil: 12.4, tarsis: 4.6, aurora: 9.2, hollow: 15.8, drift: 21.3, meridian: 2.6, lumen: 18.4, bastion: 5.9, tarn: 10.7, scorch: 13.3, ashgate: 24.1, solace: 6.8, rift: 27.5, halcyon: 8.4, corona: 16.9, brink: 11.6, pale: 19.7, gloam: 22.6, harrow: 14.5, vigil: 25.8, lantern: 20.2 })[id] ?? ([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 29 + .5); buildSky(sys, sd); buildFar(sys, id, sd);
  if (!SUN) { SUN = new THREE.DirectionalLight(0xffffff, 3); scene.add(SUN, SUN.target); HEMI = new THREE.HemisphereLight(0xffffff, 0x000000, 1.35); scene.add(HEMI) }
  SUN.color.set(sys.sun[0]); SUN.position.copy(sys.sun[1]).normalize().multiplyScalar(1000); SUN.intensity = 3.2; RK_SUN.value.copy(sys.sun[1]).normalize(); RK_SUNC.value.set(sys.sun[0]);
  RIM.value.setRGB(...sys.neb[1]).lerp(new THREE.Color(.6, .8, 1), .4);
  HEMI.color.set(sys.amb).lerp(new THREE.Color(0xffffff), .35); HEMI.groundColor.set(sys.neb[1][0] * 80 << 16 | sys.neb[1][1] * 80 << 8 | sys.neb[1][2] * 80);
  if (!FILL) { FILL = new THREE.DirectionalLight(0xbfd8ff, 1.3); cam.add(FILL); FILL.position.set(0, 2, 1); FILL.target.position.set(0, 0, -10); cam.add(FILL.target) }
  CUR = { id, sys, stations: sys.stations.map(buildStation), gates: sys.gates.map(buildGate), lanes: sys.lanes.map(buildLane), fields: sys.fields.map(f => buildField(f)), planet: sys.planet ? buildPlanet(sys.planet, sys, id) : null };
  CUR.bases = (sys.bases || []).filter(b => !baseDead(b.id)).map(buildBase);
  if (sys.wrecks) for (let i = 0; i < sys.wrecks; i++) { const [t, tx] = pick([['pancake', 'pancake_orange'], ['omen', 'omen_orange'], ['insurgent', 'insurgent_red'], ['executioner', 'executioner_blue']]); const { m } = shipMesh(SHIPS[t], tx); m.traverse(o => { if (o.isMesh) o.material = DERELICT_MAT }); const f = sys.fields[0]; m.position.copy(f.pos).add(V3(rnd(-1, 1), rnd(-.2, .2), rnd(-1, 1)).multiplyScalar(f.r * .8)); m.scale.multiplyScalar(rnd(2.5, 5)); m.rotation.set(rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)); WORLD.add(m); (CUR.wrecks ||= []).push(m) } // kept: the Pale's hulks can be stripped (u_feat.js)
  featBuild(id); // the system's signature: mines, flares, sanctuary (u_feat.js)
  return CUR;
}
