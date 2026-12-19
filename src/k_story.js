
// ================= pilot rank (everything you do earns XP) =================
const RANK_CAP = 50;
const RANKS = ['Cadet', 'Ensign', 'Pilot', 'Flight Officer', 'Lieutenant', 'Wing Leader', 'Captain', 'Squadron Leader', 'Commander', 'Ace', 'Ace II', 'Ace III', 'Veteran', 'Veteran II', 'Veteran III', 'Elite', 'Elite II', 'Elite III', 'Hero', 'Legend'];
// a rank takes real work: about 500 XP for Rank 2, 3,800 for Rank 4, 29,000 for Rank 10. Combat and contracts are the main source.
const xpFor = r => r <= 1 ? 0 : M.round(500 * (r - 1) ** 1.85);
if (SAVE.xp === undefined) SAVE.xp = 0; if (SAVE.story === undefined) SAVE.story = 0;
if (!SAVE.storyV2) { if (SAVE.story > 0) SAVE.story++; if (SAVE.mission && SAVE.mission.story !== undefined) SAVE.mission.story++; SAVE.storyV2 = 1 } /* Dec 10: the Prologue became chapter 0, so saves already in the story move up one */
if (!SAVE.crV2) { SAVE.cash = M.round((SAVE.cash || 0) * CR); if (SAVE.mission && SAVE.mission.reward) SAVE.mission.reward *= CR; SAVE.crV2 = 1 }
if (!SAVE.supV2) { const v = ((SAVE.nano || 0) * 300 + (SAVE.bat || 0) * 250) * 15; if (v) SAVE.cash += v; SAVE.nano = SAVE.bat = 0; SAVE.supV2 = 1; SAVE.supRef = v } // supplies are abilities now: refund what was in the locker
if (!SAVE.xpV2) { const old = r => r <= 1 ? 0 : M.round(300 * (r - 1) ** 1.6); let r = 1; while (r < 20 && SAVE.xp >= old(r + 1)) r++; const f = r < 20 ? (SAVE.xp - old(r)) / (old(r + 1) - old(r)) : 0; SAVE.xp = M.round(xpFor(r) + f * (xpFor(r + 1) - xpFor(r))); SAVE.xpV2 = 1 } // keep your rank on the new curve
const rankOf = () => { let r = 1; while (r < RANK_CAP && SAVE.xp >= xpFor(r + 1)) r++; return r };
const rankName = r => r <= 20 ? RANKS[r - 1] : `Legend ${r - 19}`;
// ----- perks (Fallout style): every level after the first gives one point to spend in the Perks tab -----
const PERKS = [
  { k: 'gun', n: 'Gunner', d: '+6% gun damage per level', max: 5 },
  { k: 'shd', n: 'Shield Tech', d: '+6% shields per level', max: 5 },
  { k: 'arm', n: 'Armour Plating', d: '+6% hull per level', max: 5 },
  { k: 'mis', n: 'Missile Expert', d: '+1 missile per level', max: 2 },
  { k: 'brn', n: 'Afterburner', d: 'Boost lasts 15% longer per level', max: 3 },
  { k: 'bar', n: 'Barter', d: 'Stations pay 6% more of an item\'s value', max: 4 },
  { k: 'scr', n: 'Scrapper', d: 'Every wreck holds one more item per level', max: 3 },
  { k: 'luk', n: 'Lucky Find', d: 'Rare, epic and legendary loot turns up more often', max: 3 },
  { k: 'bak', n: 'Strong Back', d: '+40 t of cargo space per level', max: 3 },
  { k: 'pro', n: 'Prospector', d: '+25% ore from every asteroid per level', max: 3 },
];
// each perk level after the first needs a higher rank: level 2 at Rank 5, level 3 at Rank 10, then 15 and 20
const perkReq = l => l <= 1 ? 1 : (l - 1) * 5;
if (!SAVE.perks) SAVE.perks = {};
const perk = k => SAVE.perks[k] || 0;
const perkPts = () => rankOf() - 1 + (SAVE.perkB || 0) - Object.values(SAVE.perks).reduce((a, b) => a + b, 0);

// ================= rank rewards (Rank 14 and up, after the last ship unlock at 13) =================
// Granted automatically the moment you reach the rank: nothing to claim. Legendary guns arrive at Mk III and
// fit any ship; hull finishes are metal only (Jacob: metallic textures and colours, no flat paint).
Object.assign(WPN, {
  cinder: { s: 'gun', n: 'Cinder Lance', d: 'Legendary. Long molten-gold bolts that hit a third harder than any laser.', p: 0, leg: 1, rof: .85, dmg: 1.35, v: 1.25, col: [1.6, .95, .35], big: 1.15, snd: .9 },
  storm: { s: 'gun', n: 'Stormcaller', d: 'Legendary. An ion gun that strips shields and still bites hull.', p: 0, leg: 1, rof: .95, dmg: 1.05, v: 1.1, col: [.55, .8, 1.8], ion: [1.9, .85], snd: .8 },
  grave: { s: 'gun', n: 'Grave Driver', d: 'Legendary. Massive slugs that throw ships off course and crack capital armour.', p: 0, leg: 1, rof: 2, dmg: 3.7, v: 1.45, col: [1.5, .55, .3], big: 1.75, knock: 1, snd: .5 },
  needle: { s: 'gun', n: 'Void Needle', d: 'Legendary. A violet stream so fast it reads as one beam.', p: 0, leg: 1, rof: .3, dmg: .72, v: 1.35, col: [1.05, .45, 1.7], snd: 1.5 },
});
const FINISH = {
  gunmetal: { n: 'Gunmetal', d: 'Dark blued steel with a soft sheen.', c: 0x5d636c, m: .85, r: .38 },
  chrome: { n: 'Mirror Chrome', d: 'Polished chrome that throws back every star.', c: 0xdfe5ec, m: 1, r: .28 },
  gold: { n: 'Burnished Gold', d: 'Hand-rubbed gold plate. Pirates notice.', c: 0xdcb25a, m: .95, r: .3 },
  void: { n: 'Void Black', d: 'Near-black metal with a violet flash where the light hits.', c: 0x2b2640, m: .92, r: .18, e: 0x1a0d33 },
};
const RANK_REW = [
  { r: 14, k: 'gun', id: 'cinder' },
  { r: 16, k: 'fin', id: 'gunmetal' },
  { r: 18, k: 'gun', id: 'storm' },
  { r: 20, k: 'cash', v: 500000, n: 'Legend Bounty', d: '500,000 cr from the Ash Accord for reaching Legend.' },
  { r: 22, k: 'fin', id: 'chrome' },
  { r: 24, k: 'gun', id: 'grave' },
  { r: 26, k: 'perk', v: 1, n: 'Veteran Insight', d: 'A bonus Perk Point on top of your normal one.' },
  { r: 28, k: 'fin', id: 'gold' },
  { r: 30, k: 'gun', id: 'needle' },
  { r: 33, k: 'buff', id: 'rep', n: 'Field Engineer', d: 'Emergency Repair recharges 25% faster.' },
  { r: 35, k: 'cash', v: 1500000, n: 'Accord Honour', d: '1,500,000 cr and the thanks of every station you have saved.' },
  { r: 38, k: 'buff', id: 'hero', n: 'Squadron Leader', d: 'The drone swarm needs 25% fewer Battle Points.' },
  { r: 40, k: 'perk', v: 2, n: 'Master Pilot', d: 'Two bonus Perk Points.' },
  { r: 45, k: 'fin', id: 'void' },
  { r: 50, k: 'cash', v: 5000000, n: 'Void Ace', d: 'The title the game is named for, and 5,000,000 cr.' },
];
const rewName = w => w.k === 'gun' ? WPN[w.id].n : w.k === 'fin' ? FINISH[w.id].n + ' Hull Finish' : w.n;
const rewDesc = w => w.k === 'gun' ? WPN[w.id].d + ' Arrives at Mk III.' : w.k === 'fin' ? FINISH[w.id].d : w.d;
const buff = id => (SAVE.rew || []).some(r => RANK_REW.find(w => w.r === r && w.k === 'buff' && w.id === id));
function grantRewards(quiet) {
  if (!SAVE.rew) SAVE.rew = []; const got = [], r = rankOf();
  for (const w of RANK_REW) if (r >= w.r && !SAVE.rew.includes(w.r)) {
    SAVE.rew.push(w.r); got.push(rewName(w));
    if (w.k === 'gun') { const ws = WS(); ws.own[w.id] = 3 }
    else if (w.k === 'cash') SAVE.cash += w.v;
    else if (w.k === 'perk') SAVE.perkB = (SAVE.perkB || 0) + w.v;
    else if (w.k === 'fin') { if (!SAVE.fin) SAVE.fin = w.id }
  }
  if (got.length) save(); return got;
}
grantRewards(true); /* saves already past a reward rank get it on load */
// metal hull finishes: tint every lit hull material toward the finish and make it read as real metal
function applyFinish(obj, key) {
  const F = FINISH[key]; if (!F || !obj) return; const tc = new THREE.Color(F.c);
  obj.traverse(o => { if (!o.isMesh || !o.material || o.userData.turret || (o.userData.kit && !/kit_paint/.test(o.material.name))) return; /* upgrade parts: only their painted panels take the finish */ const mats = Array.isArray(o.material) ? o.material : [o.material];
    const out = mats.map(m => { if (!m.isMeshStandardMaterial) return m; const n = m.clone(); n.map = null; n.color.copy(tc); if (n.normalScale) n.normalScale.multiplyScalar(.18); n.metalness = F.m; /* the paint map goes; panel lines stay in the normal map */ n.roughness = F.r; n.envMapIntensity = M.max(n.envMapIntensity || 1, 1.3); if (F.e && n.emissive && !n.emissiveMap) n.emissive.setHex(F.e); return n });
    o.material = Array.isArray(o.material) ? out : out[0] });
}
const SHIP_RANK = { striker: 1, bob: 2, dispatcher: 3, challenger: 4, spitfire: 5, executioner: 6, omen: 7, pancake: 8, zenith: 10, insurgent: 12, corsair: 2, delta: 4, reaper: 6, wraith: 9, northstar: 11, lancer: 13 };
function gainXP(n) {
  if (GAME.mode !== 'camp' || !n) return; const r0 = rankOf(); SAVE.xp += M.round(n); const r1 = rankOf();
  if (r1 > r0) { setTimeout(() => say('rank_up_t' + denTier(r1), true), 2200); setTimeout(() => { banner(`Rank Up: ${rankName(r1)}`, [`+${r1 - r0} Perk Point${r1 - r0 > 1 ? 's' : ''}`, ...Object.entries(SHIP_RANK).filter(([, v]) => v === r1).map(([k]) => `${SHIPS[k].name} Unlocked`), ...(r1 === MK_RANK[1] ? ['Mk II Weapon Upgrades'] : []), ...(r1 === MK_RANK[2] ? ['Mk III Weapon Upgrades'] : []), ...grantRewards()].join(' · ')); sfx('alert', .7); say('upgrade', true) }, 600) }
  rankHud();
}
function rankHud() { const el = $('shipNm'); if (el && PLAYER) el.textContent = `${SHIPS[SAVE.ship].name} · R${rankOf()}` }

// ================= story: The Ash Accord =================
const STORY = [
  { t: 'Wake Up', rank: 1, brief: 'Haven Command: your new ship computer passed inspection. Fly the calibration course: three nav points off Haven Station, then deal with whatever turns up.', m: { kind: 'patrol', sys: 'haven', pts: [{ x: 1400, y: 120, z: 2600 }, { x: -1200, y: -80, z: 3600 }, { x: 600, y: 60, z: 4800 }], n: 2, fac: 'pir', reward: CR * (1500) } },
  { t: 'Cold Trail', rank: 1, brief: 'Haven Command: the raid on the station was no accident. Those pirates came out of the Kessler Belt. Sweep three nav points there and see what\'s hiding in the rocks.', m: { kind: 'patrol', sys: 'haven', pts: [{ x: 8800, y: 0, z: 8200 }, { x: 11200, y: 150, z: 9800 }, { x: 10200, y: -100, z: 11600 }], n: 3, fac: 'pir', reward: CR * (3000) } },
  { t: 'Convoy Duty', rank: 2, brief: 'A medical convoy is leaving Haven Station for the belt colonies. The same pirates have been hitting every shipment. Fly escort and keep at least one freighter alive.', m: { kind: 'escort', sys: 'haven', from: { x: 300, y: 0, z: 700 }, to: { x: 5200, y: 0, z: 7400 }, reward: CR * (4500) } },
  { t: 'Red Fang', rank: 3, brief: 'The raids lead back to one pilot: Vex Marrow of the Red Fang, hiding in Cinder\'s Ember Field. She flies a tuned interceptor and never fights alone. Bring her down.', m: { kind: 'ace', sys: 'cinder', pos: { x: 6500, y: 0, z: 2500 }, name: 'Vex Marrow', fac: 'pir', reward: CR * (7000) } },
  { t: 'Freeport Run', rank: 4, brief: 'Vex was carrying a Dominion data core. Our analysts can\'t crack it, but the brokers at Freeport Cinder can. Carry it there, and don\'t get shot on the way.', m: { kind: 'deliver', to: 'freeport', reward: CR * (5000) } },
  { t: 'Hold The Line', rank: 5, brief: 'The core was a Dominion supply list. Every pirate gang in the sector is on their payroll, and now they know we know. They\'re coming for Freeport. Hold the station through three waves.', m: { kind: 'defend', sys: 'cinder', pos: { x: 2500, y: 0, z: -2080 }, waves: 3, reward: CR * (9000) } },
  { t: 'Ghosts In The Veil', rank: 6, brief: 'Dominion scouts are mapping the Veil for an invasion route. They\'re cloaked in the Shroud Rocks. Find them and make sure no report gets home.', m: { kind: 'bounty', sys: 'veil', pos: { x: -7500, y: -200, z: 2500 }, n: 4, fac: 'dom', reward: CR * (10000) } },
  { t: 'The Tyrant', rank: 7, brief: 'This is it. The Dominion warship Tyrant is the hub of the whole operation. The Resolute is moving in. Take down its shields, hit the reactor, end this.', m: { kind: 'assault', sys: 'front', reward: CR * (25000) } },
  // ----- Act 2: The Recall. What the co-pilot was built for, and who else wants her -----
  { t: 'Second Opinion', rank: 7, risk: 'Low', brief: 'Admiral Kade said your co-pilot was built for something worse than him. Commander Hale wants the engineers at Fort Bastion to open her core and find out what. Fly her there. She will complain.', m: { kind: 'deliver', to: 'fort_bastion', reward: CR * (6000) } },
  { t: 'Burned Bridges', rank: 8, risk: 'Medium', brief: 'The Dominion is cutting its losses, and the pirates it hired are the losses. Vex Marrow knows where your co-pilot was found and will trade it for safe passage. Escort her freighters out of Freeport Cinder.', m: { kind: 'escort', sys: 'cinder', from: { x: 2700, y: 0, z: -1780 }, to: { x: -3200, y: 0, z: 3400 }, fac: 'dom', cv: 'Red Fang Freighter', reward: CR * (9000) } },
  { t: 'Graveyard Shift', rank: 8, risk: 'High', find: ['veil>drift', 'drift'], brief: 'Vex\'s course runs through a jump hole in the Veil, behind the Shroud Rocks, to the Drift: a graveyard from the old war. Somewhere in the wrecks is the ship your co-pilot was pulled from. Fly three nav points and find it. Something old is still under power out there.', m: { kind: 'patrol', sys: 'drift', pts: [{ x: -1800, y: 100, z: 1500 }, { x: 600, y: -150, z: -400 }, { x: 2200, y: 200, z: -1900 }], n: 4, fac: 'dom', ws: { k: 'dom', short: 'Revenant' }, reward: CR * (12000) } },
  { t: 'Sanctuary', rank: 9, risk: 'High', brief: 'Dr. Lys Arden built your co-pilot, then ran. She has hidden at Solace Sanctuary for nine years, and the Dominion has just worked out where. Reach her first and hold the station through three waves.', m: { kind: 'defend', sys: 'solace', pos: { x: 0, y: 300, z: 420 }, waves: 3, fac: 'dom', reward: CR * (14000) } },
  { t: 'The Other One', rank: 9, risk: 'Extreme', brief: 'Dr. Arden built two fleet minds, and the Dominion kept the obedient one. It is hunting through the Static Belt near Vigil Array in a Dominion interceptor, broadcasting the recall signal. Shut it up.', m: { kind: 'ace', sys: 'vigil', pos: { x: 7000, y: 0, z: 3500 }, name: 'V.E.R.A.', fac: 'dom', reward: CR * (16000) } },
  { t: 'Black Hollow', rank: 10, risk: 'Extreme', brief: 'The recall signal is being boosted through Black Hollow Fortress, and it is getting louder. Vex Marrow knows the fortress. Knock out its shield generators, then destroy the core. Bring torpedoes.', m: { kind: 'raid', sys: 'hollow', base: 'hollow_fort', pos: { x: 6500, y: 400, z: -3000 }, reward: CR * (22000) } },
  { t: 'First Words', rank: 10, risk: 'Extreme', find: ['lantern>rift', 'rift'], brief: 'Four hundred drone warships sleep in the Rift, and they will wake for the first fleet mind that speaks to them. Take the jump hole from Lantern, fly to the heart of the Shattered Reach and let your co-pilot say hello before her sister does.', m: { kind: 'patrol', sys: 'rift', pts: [{ x: 400, y: 300, z: 2600 }, { x: 2200, y: 600, z: 4300 }, { x: 3600, y: 500, z: 5600 }], n: 5, fac: 'dom', ws: { k: 'ash', short: 'AF-001' }, reward: CR * (26000) } },
  // ----- Act 3: Requiem. The Ash Fleet is awake -----
  { t: 'Home Fires', rank: 11, risk: 'High', brief: 'The first of the Ash Fleet has reached Haven. Two hundred drone warships answer to V.E.R.A. now, and their scouts are already at the station, with a drone warship behind them. Hold Haven Station through four waves and sink the warship.', m: { kind: 'defend', sys: 'haven', pos: { x: 0, y: 0, z: 420 }, waves: 4, fac: 'dom', ws: { k: 'ash', at: 3, short: 'AF-212' }, reward: CR * (24000) } },
  { t: 'The Lost Survey', rank: 11, risk: 'High', find: ['brink>pale', 'pale'], brief: 'Fifty years ago a survey fleet flew into the Pale and never came back. It was never a survey. It carried the seal that put the Ash Fleet to sleep. Vex has sold you the way in, through a jump hole in the Brink. Fly three nav points through the wrecks and find the flagship\'s recorder.', m: { kind: 'patrol', sys: 'pale', pts: [{ x: -200, y: 200, z: -900 }, { x: -1800, y: 400, z: -2600 }, { x: -3200, y: 300, z: -4100 }], n: 5, fac: 'dom', reward: CR * (26000) } },
  { t: 'The Lullaby', rank: 12, risk: 'Medium', brief: 'The recorder from the Pale holds the seal that silences a fleet mind. Dr. Arden is waiting at Meridian Shipyards to rebuild it. Carry it there. Your co-pilot has questions about what it does to her.', m: { kind: 'deliver', to: 'meridian_yd', reward: CR * (14000) } },
  { t: 'Red Fang Keep', rank: 12, risk: 'Extreme', brief: 'V.E.R.A.\'s drones are rearming at Red Fang Keep in Harrow, across the only road to Vigil Array. Vex Marrow built that keep and wants it gone. Knock out its shield generators, then destroy the core.', m: { kind: 'raid', sys: 'harrow', base: 'harrow_keep', pos: { x: 7500, y: 400, z: -10500 }, reward: CR * (28000) } },
  { t: 'The Admiral', rank: 13, risk: 'Extreme', brief: 'Admiral Kade built V.E.R.A. to obey, and she has stopped. He is waiting in the Picket Wreckage at Ashgate with his personal guard. He says he wants to talk. He has never once just talked, and his warship Castigator is with him.', m: { kind: 'ace', sys: 'ashgate', pos: { x: 3500, y: 0, z: 3000 }, name: 'Adm. Corvin Kade', fac: 'dom', ws: { k: 'flag', short: 'Castigator' }, reward: CR * (30000) } },
  { t: 'The Long Night', rank: 13, risk: 'Extreme', brief: 'Vigil Array is the only dish big enough to sing to two hundred warships at once. Dr. Arden needs time to send the seal, and V.E.R.A. knows it. Hold the Array through four waves. Your co-pilot will hear every note.', m: { kind: 'defend', sys: 'vigil', pos: { x: 0, y: 0, z: 420 }, waves: 4, fac: 'dom', ws: { k: 'ash', at: 4, short: 'AF-400', tough: 1.25 }, reward: CR * (32000) } },
  { t: 'Requiem', rank: 14, risk: 'Extreme', brief: 'The Ash Fleet is asleep, but V.E.R.A.\'s flagship Requiem was shielded from the seal, and it is crossing the Frontline for Haven. The Resolute is all that stands in the way. Drop its shield generators, hit the reactor and finish this.', m: { kind: 'assault', sys: 'front', foe: 'Dominion Flagship Requiem', short: 'Requiem', tough: 1.4, wing: 'Red Fang Wing', reward: CR * (50000) } },
];
// the three acts: [name, subtitle, last chapter index, banner line when the act ends, Log line once it is done]
const ACTS = [
  ['Act 1', 'Salvage', 7, 'The Ash Accord is broken. Act 2 is on the Missions board.', 'The Ash Accord is broken and the Tyrant is gone.'],
  ['Act 2', 'The Recall', 14, 'The Ash Fleet is awake. Act 3 is on the Missions board.', 'The Ash Fleet is awake, and half of it answers to V.E.R.A.'],
  ['Act 3', 'Requiem', 21, 'The Ash Fleet sleeps again. Free flight continues.', 'The Ash Fleet sleeps again and the Requiem is gone. The sector is yours to roam.'],
];
const actOf = i => { const k = ACTS.findIndex(a => i <= a[2]); return k < 0 ? ACTS.length - 1 : k };
// a chapter can chart jump holes and hidden systems for you: someone in the story hands over the course
function storyFind(i) {
  const c = STORY[i]; if (!c || !c.find) return; SAVE.found = SAVE.found || {}; let fresh = false;
  for (const k of c.find) { if (!SAVE.found[k]) fresh = true; SAVE.found[k] = 1; if (k.includes('>')) { const [a, b] = k.split('>'); SAVE.found[b + '>' + a] = 1 } }
  if (fresh) { const hid = c.find.find(k => !k.includes('>')); feed(`<b>Jump hole charted</b> · ${hid ? SYS[hid].name : 'new route'} is on your Sector Map`) }
}
function storyMission() {
  const i = SAVE.story; if (i >= STORY.length) return null; const c = STORY[i];
  return Object.assign({ id: 'story' + i, story: i, title: i ? `Chapter ${i}: ${c.t}` : `Prologue: ${c.t}`, desc: c.brief, risk: c.risk || ['Low', 'Low', 'Medium', 'High', 'Medium', 'High', 'High', 'Extreme'][i] }, JSON.parse(JSON.stringify(c.m)), { rank: c.rank });
}

// ================= more contract types =================
const ACE_NAMES = ['Dax "Grin" Holloway', 'Moira Slate', 'The Tinman', 'Kessler Jack', 'Nyx Varga', 'Old Bruno', 'Sable Six', 'Rook Delacroix'];
function extraMissions(stId, r) {
  const sys = stationSys(stId), out = [], rk = rankOf();
  const st = SYS[sys].stations.find(s => s.id === stId), dock = st.pos.clone().add(V3(0, 0, 420));
  // escort: a convoy leaves this station for a lane end
  const L = CUR.lanes[0];
  if (L) out.push({ id: 'esc' + SAVE.done, kind: 'escort', sys, from: { x: dock.x + 200, y: dock.y, z: dock.z + 300 }, to: (() => { const p = L.ln.a.clone().lerp(L.ln.b, .45); return { x: p.x, y: p.y, z: p.z } })(), reward: CR * (3500 + rk * 300), risk: 'Medium', title: 'Escort: Supply Convoy', desc: `Two freighters are leaving ${st.name}. Pirates are waiting along the route. Keep at least one alive.` });
  // defend this station
  out.push({ id: 'def' + SAVE.done, kind: 'defend', sys, pos: { x: dock.x, y: dock.y, z: dock.z + 200 }, waves: 2 + (rk > 4 ? 1 : 0), fac: SYS[sys].hostile > .6 ? 'dom' : 'pir', reward: CR * (4000 + rk * 400), risk: 'High', title: `Defend ${st.name}`, desc: `Raiders are inbound to ${st.name}. Hold them off wave after wave. Station turrets will help.` });
  // ace bounty
  if (rk >= 3) { const f = SYS[sys].fields[0] || null, p = f ? f.pos.clone().add(V3(f.r * .4, 0, -f.r * .3)) : V3(6000, 0, -6000); out.push({ id: 'ace' + SAVE.done, kind: 'ace', sys, pos: { x: p.x, y: p.y, z: p.z }, name: ACE_NAMES[(SAVE.done + stId.length) % ACE_NAMES.length], fac: rk > 6 ? 'dom' : 'pir', reward: CR * (6000 + rk * 600), risk: 'Extreme', title: 'Ace Bounty', desc: `A named ace has been picking off traders${f ? ' near the ' + f.name : ''}. Tougher than a whole squadron, and never alone.` }) }
  // raid: hit a pirate base in this or a neighbouring system
  if (rk >= 2) { const near = [sys, ...SYS[sys].gates.filter(g => !g.hole).map(g => g.to)]; for (const k of near) for (const b of SYS[k].bases || []) if (!baseDead(b.id) && !out.some(o => o.kind === 'raid')) out.push({ id: 'raid' + b.id + SAVE.done, kind: 'raid', sys: k, base: b.id, pos: { x: b.pos.x, y: b.pos.y, z: b.pos.z }, reward: CR * (b.big ? 12000 : 6000), risk: b.big ? 'Extreme' : 'High', rank: b.big ? 6 : 2, title: `Raid: ${b.name}`, desc: `Knock out the shield generators of ${b.name} in ${SYS[k].name}, then destroy the core. Bring torpedoes if you have them.` }) }
  // courier: carry a sealed package to another station
  const others = []; for (const k in SYS) for (const s of SYS[k].stations) if (s.id !== stId) others.push(s);
  const to = others[(SAVE.done + 1) % others.length];
  // pay grows with the number of jumps, now that the far stations can be six or more gates away
  const jumps = to ? M.max(0, (sysPath(sys, stationSys(to.id)) || [sys]).length - 1) : 0;
  if (to) out.push({ id: 'del' + SAVE.done, kind: 'deliver', to: to.id, reward: CR * (2200 + (jumps ? 1800 + (jumps - 1) * 900 : 0)), risk: jumps > 3 ? 'Medium' : 'Low', title: `Courier: ${to.name}`, desc: `Carry a sealed package to ${to.name}${jumps ? `, ${jumps} jump${jumps > 1 ? 's' : ''} away in ${SYS[stationSys(to.id)].name}` : ''}. No questions asked. Pirates may come asking.` });
  // mining contract (Batch 3): an ore that this system's own fields hold, the one the station pays most for, so the field is a short flight away
  const ores = []; for (const f of SYS[sys].fields) for (const k of ORE[f.name] || []) if (COM[k] && COM[k].cat === 'Ore' && !ores.some(o => o[0] === k)) ores.push([k, f]);
  const pay = (MARKET[stId] || {}).pay || {}; ores.sort((a, b) => (pay[b[0]] || 1) - (pay[a[0]] || 1) || COM[b[0]].p - COM[a[0]].p);
  const [want, wf] = ores.length ? ores[M.floor(r(50) * M.min(2, ores.length))] : [{ haven_st: 'nio', freeport: 'gold', veil_obs: 'crys' }[stId] || 'iron', null];
  const q = M.max(4, M.min(30, M.round((5 + rk) * 115 * CR / COM[want].p * (COM[want].w < 1 ? 1.4 : 1))));
  out.push({ id: 'min' + SAVE.done, kind: 'mine', st: stId, k: want, q, reward: M.round(COM[want].p * q * 1.6 * (pay[want] || 1)), risk: 'Low', title: `Mining Contract: ${COM[want].n}`, desc: `Bring ${q} ${COM[want].n} to ${st.name}. ${wf ? `The ${wf.name} in this system has it: shoot` : 'Shoot'} glowing ore-rich asteroids to find it. Pays well above market.` });
  out.push(...boardJobs(stId, sys, st, r, rk));
  return out;
}

// ================= Batch 3 (Dec 19): reasons to fly between fights =================
// Every station's board now posts what that station needs (Lumen wants medicine, Fort Bastion buys weapons), hauling jobs that fill your hold
// with someone else's freight, and at a few stations a rare-goods run against the clock. All of them finish when you dock at the buyer.
const ST_WANT = {
  haven_st: ['data', 'Haven Command is buying intercepted data. Sealed, unread, no questions.'],
  freeport: ['arms', 'Freeport\'s militia is short of rifles after the last raid.'],
  veil_obs: ['crys', 'The observatory\'s sensor arrays run on Void Crystals, and they are running low.'],
  tarsis_ref: ['food', 'The refinery crews have been on half rations for a week.'],
  aurora_ex: ['lux', 'Aurora\'s brokers have inner-world buyers waiting on luxury goods.'],
  meridian_yd: ['nio', 'The dry docks need Niobium for the jump-drive cores on the slipways.'],
  lumen_port: ['med', 'Lumen\'s clinics are short of medical supplies. Frostbite season.'],
  fort_bastion: ['arms', 'Fort Bastion buys weapons for the border garrison.'],
  tarn_skim: ['parts', 'Storm lightning keeps frying the skimmer engines. Tarn needs spares.'],
  rustmarket: ['scrap', 'Rustmarket\'s smelters will melt down every tonne of scrap you bring.'],
  solace_st: ['med', 'The sanctuary\'s wards are full and the medicine is running out.'],
  halcyon_prom: ['lux', 'The Promenade shops want luxury goods for the season.'],
  sunwell: ['ion', 'Sunwell\'s labs burn through Ion Crystals faster than anyone can mine them.'],
  farpoint: ['food', 'Farpoint\'s miners are a long way from the nearest farm.'],
  lowlight: ['data', 'Lowlight\'s brokers buy stolen data and never ask whose it was.'],
  harrow_deep: ['arms', 'The Harrow gangs pay top price for guns, and they pay on time.'],
  vigil_post: ['data', 'Vigil Array wants Dominion data for the listening post.'],
  lantern_deep: ['crys', 'Lantern\'s deep labs grow lattices from Void Crystals.'],
};
// rare goods: made at one station, wanted far away, and they spoil (or the buyer walks) if you are slow
const RARE = {
  lumen_port: { n: 'Glacier Honey', t: 4, to: ['halcyon_prom', 'aurora_ex', 'sunwell'], d: 'Honey from the ice-farm hives, worth more than gold on the inner worlds.' },
  tarn_skim: { n: 'Storm Glass', t: 3, to: ['lantern_deep', 'sunwell', 'veil_obs'], d: 'Glass fused by lightning inside the storm lanes. The labs pay a fortune for clean pieces.' },
  halcyon_prom: { n: 'Promenade Silk', t: 3, to: ['farpoint', 'harrow_deep', 'lowlight'], d: 'Spun silk for the frontier rich. Nobody out there admits to wanting it.' },
  lantern_deep: { n: 'Lantern Pearls', t: 2, to: ['halcyon_prom', 'aurora_ex', 'haven_st'], d: 'Glowing pearls grown in the deep labs. They fade if they sit in a hold too long.' },
  meridian_yd: { n: 'Prototype Drive Core', t: 6, to: ['fort_bastion', 'vigil_post', 'haven_st'], d: 'A prototype jump core for the Navy. The shipyard wants it fitted before the Dominion hears of it.' },
};
const stDock = id => { const s = SYS[stationSys(id)].stations.find(x => x.id === id); return s.pos.clone().add(V3(0, 0, 420)) };
const jumpsTo = (a, b) => { const p = sysPath(a, b); return p ? p.length - 1 : -1 };
const allStations = () => { const o = []; for (const k in SYS) for (const s of SYS[k].stations) o.push(s); return o };
// the nearest station that sells a good cheap (by jumps from here)
function sellerOf(k, fromSys) { let best = null, bj = 99; for (const s of allStations()) { if (!(MARKET[s.id] && MARKET[s.id].sell[k])) continue; const j = jumpsTo(fromSys, stationSys(s.id)); if (j >= 0 && j < bj) { bj = j; best = s } } return best }
function boardJobs(stId, sys, st, r, rk) {
  const out = [], free = cargoCap() - cargoUsed();
  // supply run: what this station needs
  const W = ST_WANT[stId];
  if (W) { const k = W[0], sl = sellerOf(k, sys), mul = (MARKET[stId].pay[k] || 1.2), q = M.max(4, M.min(M.floor(cargoCap() * .6 / COM[k].w), M.round((1800 + rk * 200) * CR / COM[k].p)));
    out.push({ id: 'sup' + stId + SAVE.done, kind: 'supply', st: stId, k, q, buy: sl ? sl.id : null, reward: M.round(COM[k].p * q * mul * 1.35 + 800 * CR), risk: 'Low', pin: 1, title: `Supply Run: ${COM[k].n}`,
      desc: `${W[1]} Bring ${q} ${COM[k].n} to ${st.name}.${sl ? ` Cheapest at ${sl.name}${sl.id === stId ? '' : `, ${jumpsTo(sys, stationSys(sl.id))} jump${jumpsTo(sys, stationSys(sl.id)) === 1 ? '' : 's'} away`}.` : ''} Pays well above market.` }) }
  // hauling: a load of something this station makes, for a station 1 to 4 jumps away that pays for it
  const makes = Object.keys((MARKET[stId] || {}).sell || {}).filter(k => COM[k].cat === 'Trade' || COM[k].cat === 'Ore' || COM[k].cat === 'Salvage');
  const dests = []; for (const s of allStations()) { if (s.id === stId) continue; const j = jumpsTo(sys, stationSys(s.id)); if (j < 1 || j > 4) continue; for (const k of makes) if (MARKET[s.id] && MARKET[s.id].pay[k]) dests.push([s, k, j]) }
  if (dests.length) { const [d, k, j] = dests[M.floor(r(60) * dests.length)], t = M.max(20, M.min(M.round(cargoCap() * .55), 40 + rk * 12));
    out.push({ id: 'haul' + stId + SAVE.done, kind: 'haul', to: d.id, k, load: t, reward: M.round(CR * (1400 + t * 22 + j * 1300 + rk * 250)), risk: j > 2 ? 'Medium' : 'Low', title: `Haul: ${COM[k].n} To ${d.name}`,
      desc: `${t} t of ${COM[k].n} for ${d.name}, ${j} jump${j > 1 ? 's' : ''} away in ${SYS[stationSys(d.id)].name}. It fills ${t} t of your hold until you dock there.${free < t ? ` You have ${M.floor(free)} t free now.` : ''}` }) }
  // rare goods: only at the stations that make them, from Rank 2
  const R = RARE[stId];
  if (R && rk >= 2) { const to = R.to.map(id => [id, jumpsTo(sys, stationSys(id))]).filter(([, j]) => j > 0), pk = to[M.floor(r(70) * to.length)];
    if (pk) { const [id, j] = pk, secs = 300 + j * 180;
      out.push({ id: 'rare' + stId + SAVE.done, kind: 'rare', to: id, item: R.n, load: R.t, left: secs, reward: M.round(CR * (4500 + j * 2200 + rk * 600)), risk: j > 3 ? 'High' : 'Medium', rank: 2, pin: 1, title: `Rare Run: ${R.n}`,
        desc: `${R.d} Get ${R.t} t of it to ${stationName(id)}, ${j} jumps away, within ${M.round(secs / 60)} minutes of flight. Late pays half, and word of the cargo gets around.` }) } }
  return out;
}
// the rare run's clock (flight time only) and the hunters who hear about the cargo
function updRare(m, dt) {
  if (GAME.docked || GAME.mode !== 'camp') return;
  if (m.left > 0) { const s0 = M.ceil(m.left); m.left -= dt; if (M.ceil(m.left) !== s0) setObj();
    if (m.left <= 0) { m.reward = M.round(m.reward / 2); banner('Running Late', 'The buyer will only pay half now'); sfx('alert', .4, .8); save() } }
  // once per system on the way (not the buyer's own), a pack that heard about the cargo may come looking: only when nothing else is going on
  if (!m.hunt) m.hunt = []; const id = CUR.id;
  if (id === stationSys(m.to) || m.hunt.includes(id) || GAME.lane || GAME.jump || encBusy()) return;
  m.huntT = (m.huntT || 0) + dt; if (m.huntT < 25) return; m.huntT = 0; m.hunt.push(id);
  if (M.random() > .45 + SYS[id].hostile * .4) return;
  const P = PLAYER, c = P.pos.clone().addScaledVector(fwdOf(P, _v4), 1800).add(V3(rnd(-400, 400), rnd(-120, 120), rnd(-400, 400)));
  spawnPack(c, 2 + (rankOf() > 5 ? 1 : 0), SYS[id].ghosts ? 'dom' : 'pir', 'enc'); encMark(); say('hostile', true); banner('Cargo Hunters', `Someone talked about the ${m.item}`);
}

// ----- running the new kinds -----
function mpos(m) {
  if (m.kind === 'escort') { const cv = SHIPS_LIVE.filter(s => s.tag === 'convoy'); if (cv.length) return cv[0].pos.clone(); return V3(m.from.x, m.from.y, m.from.z) }
  if (m.kind === 'deliver') { const s = stationSys(m.to), st = SYS[s].stations.find(x => x.id === m.to); return st.pos.clone().add(V3(0, 0, 420)) }
  if (m.kind === 'pod') { if (m.got) { const st = SYS[m.sys].stations.find(x => x.id === m.to); return st.pos.clone().add(V3(0, 0, 420)) } return V3(m.pos.x, m.pos.y, m.pos.z) }
  if (m.kind === 'haul' || m.kind === 'rare') return stDock(m.to);
  if (m.kind === 'supply') { if ((SAVE.cargo[m.k] || 0) >= m.q || !m.buy) return stDock(m.st); return stDock(m.buy) }
  if (m.kind === 'mine') { const have = SAVE.cargo[m.k] || 0; if (have >= m.q) { const st = SYS[stationSys(m.st)].stations.find(x => x.id === m.st); return st.pos.clone().add(V3(0, 0, 420)) } const f = mineField(m.k); return f ? f.f.pos.clone() : V3() }
  return null;
}
function mineSys(m) { if (m.kind === 'deliver' || m.kind === 'haul' || m.kind === 'rare') return stationSys(m.to); if (m.kind === 'supply') return stationSys((SAVE.cargo[m.k] || 0) >= m.q || !m.buy ? m.st : m.buy); if (m.kind === 'mine') { if ((SAVE.cargo[m.k] || 0) >= m.q) return stationSys(m.st); const f = mineField(m.k); return f ? f.sys : stationSys(m.st) } return m.sys }
function mineField(k) { for (const s in SYS) for (const f of SYS[s].fields) if ((ORE[f.name] || []).includes(k)) return { sys: s, f }; return null }
function failMission(why) { const m = SAVE.mission; if (!m) return; SAVE.mission = null; save(); banner('Mission Failed', why); say('death', true); setObj(); for (const s of [...SHIPS_LIVE]) if (s.tag === 'convoy') { s.tag = null } }
// lost pod jobs (0.12.3): the pod in space while the job is on and you are in its system
let MPOD = null;
const MPOD_BAND = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .9, .2).multiplyScalar(2), toneMapped: false });
function podDrop() { if (MPOD) { scene.remove(MPOD.obj); MPOD = null } }
function podBuild(m) {
  const g = new THREE.Group(), body = new THREE.Mesh(podGeo, podMat); g.add(body);
  for (const y of [-.8, 0, .8]) { const b = new THREE.Mesh(bandGeo, MPOD_BAND); b.rotation.x = M.PI / 2; b.position.y = y; g.add(b) }
  g.scale.setScalar(3.2); g.position.set(m.pos.x, m.pos.y, m.pos.z); g.rotation.set(rnd(-1, 1), rnd(0, TAU), rnd(-1, 1)); scene.add(g);
  MPOD = { id: m.id, sys: CUR.id, obj: g, haul: 0, guards: false, blink: 0 };
}
function updPod(m, P, dt) {
  if (m.got) return;
  if (!MPOD) podBuild(m);
  const p = MPOD.obj.position, d = p.distanceTo(P.pos);
  MPOD.obj.rotation.x += dt * .12; MPOD.obj.rotation.z += dt * .07;
  MPOD.blink += dt; MPOD_BAND.color.setRGB(1.6, .9, .2).multiplyScalar(MPOD.blink % 1.2 < .25 ? 3 : 1.2); // the beacon blinks
  if (m.n && !MPOD.guards && d < 2600) { MPOD.guards = true; spawnPack(p.clone().add(V3(250, 60, -200)), m.n, m.fac || 'pir', 'mis'); say('hostile', true); banner('Raiders At The Pod', 'Clear them, then haul it in') }
  const guarded = SHIPS_LIVE.some(s => s.tag === 'mis'); if (guarded !== MPOD.g) { MPOD.g = guarded; setObj() } // the objective line follows the raiders
  if (d < 150 && !guarded) {
    MPOD.haul += dt; if (M.random() < dt * 6) sparks(p.clone().lerp(P.pos, M.random()), [.3, 1, .85], 2);
    const pct = M.min(100, M.round(MPOD.haul / 3 * 100)); if (pct !== MPOD.pct) { MPOD.pct = pct; setObj() }
    if (MPOD.haul >= 3) { m.got = true; podDrop(); sfx('caphit', .45, 1.2); gainXP(40); const st = SYS[m.sys].stations.find(x => x.id === m.to);
      banner(m.crew ? 'Crew Pod Aboard' : 'Pod Recovered', 'Dock at ' + st.name + ' to hand it over'); save(); setObj(); setWaypointToMission() }
  } else if (MPOD.haul > 0) { MPOD.haul = M.max(0, MPOD.haul - dt * 2); MPOD.pct = null; setObj() }
}
function podHint() { const m = SAVE.mission; if (!m || m.kind !== 'pod') return '';
  if (m.got) return m.crew ? 'Dock to bring the crew home' : 'Dock to hand over the pod';
  if (SHIPS_LIVE.some(s => s.tag === 'mis')) return 'Clear the raiders at the pod';
  return MPOD && MPOD.haul > 0 ? `Hauling in the pod: ${MPOD.pct || 0}%` : 'Fly within 150 m of the pod to haul it in' }
function updMission2(dt) {
  const m = SAVE.mission, P = PLAYER;
  if (MPOD && (!m || m.kind !== 'pod' || m.id !== MPOD.id || m.got || MPOD.sys !== CUR.id)) podDrop();
  if (!m || !P || !P.alive) return;
  if (m.kind === 'pod' && m.sys === CUR.id) { updPod(m, P, dt); return }
  if (m.kind === 'rare') { updRare(m, dt); return }
  if (m.kind === 'deliver' || m.kind === 'mine' || m.kind === 'supply' || m.kind === 'haul') return; // finished on docking
  if (m.sys !== CUR.id) return;
  if (m.kind === 'escort') {
    const from = V3(m.from.x, m.from.y, m.from.z), to = V3(m.to.x, m.to.y, m.to.z);
    if (!m.spawned && P.pos.distanceTo(from) < 1400) {
      m.spawned = true; m.wave = 0; banner('Convoy Launching', 'Stay close to the freighters');
      for (let i = 0; i < 2; i++) { const s = spawnShip({ type: 'pancake', tex: 'pancake_orange', fac: 'trd', team: 0, pos: from.clone().add(V3(i * 60 - 30, 0, i * 40)), look: to, skill: .3, name: m.cv || 'Convoy Freighter', mul: 2.2 }); s.tag = 'convoy'; s.noFight = true; s.wp = to.clone(); s.vcap = 85; s.home = null }
      return;
    }
    if (!m.spawned) return;
    const cv = SHIPS_LIVE.filter(s => s.tag === 'convoy');
    if (!cv.length) { failMission('The convoy was destroyed'); return }
    for (const s of cv) { s.wp = to; s.tgt = null }
    const prog = 1 - cv[0].pos.distanceTo(to) / from.distanceTo(to);
    if ((m.wave === 0 && prog > .2) || (m.wave === 1 && prog > .6)) { m.wave++; const ahead = cv[0].pos.clone().add(_v1.copy(to).sub(cv[0].pos).normalize().multiplyScalar(1500)); const pk = spawnPack(ahead, 2 + m.wave, m.fac || 'pir', 'mis'); for (const s of pk) s.tgt = pick(cv); say('ambush', true); banner(m.fac === 'dom' ? 'Dominion On The Convoy' : 'Pirates On The Convoy', `Wave ${m.wave} of 2`) }
    if (cv.some(s => s.pos.distanceTo(to) < 350)) { for (const s of cv) { s.tag = null; s.vcap = 70; s.wp = to.clone().add(V3(0, 0, 4000)) } completeMission() }
  }
  if (m.kind === 'defend') {
    const p = V3(m.pos.x, m.pos.y, m.pos.z);
    if (!m.spawned && P.pos.distanceTo(p) < 2200) { m.spawned = true; m.wave = 0; m.gap = 2 }
    if (!m.spawned) return;
    const left = misLeft();
    if (m.ws && !m.wsUp && m.wave >= (m.ws.at || 1)) misWarship(m, p.clone().add(V3(rnd(-1, 1) * 2600, 400, 2600)));
    if (!left) {
      m.gap -= dt;
      if (m.gap <= 0) {
        if (m.wave >= m.waves) { completeMission(); return }
        m.wave++; m.gap = 4; const a = rnd(0, TAU); const c = p.clone().add(V3(M.cos(a) * 2200, rnd(-200, 200), M.sin(a) * 2200));
        const pk = spawnPack(c, 2 + m.wave + (SAVE.set.diff > 1 ? 1 : 0), m.wave === m.waves && m.fac !== 'pir' ? 'dom' : (m.fac || 'pir'), 'mis'); for (const s of pk) { s.home = p.clone(); s.wp = p.clone() }
        banner(`Wave ${m.wave} of ${m.waves}`, 'Raiders inbound'); say(m.wave === 1 ? 'hostile' : 'combat', true); setObj();
      }
    }
  }
  if (m.kind === 'ace') {
    const p = V3(m.pos.x, m.pos.y, m.pos.z);
    if (!m.spawned && P.pos.distanceTo(p) < 2800) {
      m.spawned = true; const fac = m.fac || 'pir'; setTimeout(() => say(SAVE.nem ? 'nemesis' : 'ace', true), 1200);
      const ace = spawnShip({ type: fac === 'dom' ? 'insurgent' : 'zenith', tex: fac === 'dom' ? 'insurgent_red' : 'zenith_red', fac, pos: p.clone(), look: P.pos, skill: 1, mul: 2.6 * [.8, 1, 1.15][SAVE.set.diff], name: m.name, bounty: 0 });
      ace.tag = 'ace'; ace.misN = 8; ace.state = 'attack'; ace.tgt = P; ace.isAce = true;
      spawnPack(p.clone().add(V3(200, 0, 0)), 2, fac, 'mis', .7);
      banner(m.name, 'Ace pilot engaged'); say('hostile', true); misWarship(m, p.clone().add(V3(-1800, 250, 1600)));
    }
    if (m.spawned && !SHIPS_LIVE.some(s => s.tag === 'ace')) { if (!m.aceDown) { m.aceDown = true; banner(`${m.name} Down`, 'Bounty claimed'); gainXP(300) } if (!misLeft()) completeMission() }
  }
}
// docking completes courier and mining jobs
function dockMission(stId) {
  const m = SAVE.mission; if (!m) return;
  if (m.kind === 'deliver' && m.to === stId) { setTimeout(() => completeMission(), 900) }
  if (m.kind === 'pod' && m.got && m.to === stId) { setTimeout(() => completeMission(), 900) }
  if ((m.kind === 'haul' || m.kind === 'rare') && m.to === stId) { m.load = 0; setTimeout(() => completeMission(), 900) }
  if ((m.kind === 'mine' || m.kind === 'supply') && m.st === stId && (SAVE.cargo[m.k] || 0) >= m.q) { SAVE.cargo[m.k] -= m.q; if (!SAVE.cargo[m.k]) delete SAVE.cargo[m.k]; setTimeout(() => completeMission(), 900) }
}
