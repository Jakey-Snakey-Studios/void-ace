// ================= life in the systems (Dec 12): far traffic, junk dealers, radio chatter and hails =================
// Jacob asked for more ships in every system without costing the iPad mini anything, junk dealers to sell to out in space,
// and NPCs that talk: short chatter as they pass, and now and then a hail that turns into a job.

// ---- far traffic: XCOM-style stand-ins ----
// Traders and patrols far from you are not ships at all: each is a row in a list, drawn with one instanced mesh per model part
// (a few draw calls for all of them together, however many there are) plus one batch of engine glows. Within PROMOTE_R of you a
// stand-in becomes a real ship (AI, guns, trails, chatter) from a small pool; a real one that drifts past DEMOTE_R goes back to
// being a stand-in. So a system can hold a dozen and more ships while the game only ever flies a handful.
const FT = [], FT_KINDS = {}, PROMOTE_R = 1500, DEMOTE_R = 2300, FT_REAL_MAX = 4, FT_DRAW_R = 9000, FT_MAX = 16;
const FT_SHIPS = { trd: [['pancake', 'pancake_orange'], ['bob', 'bob_orange']], coal: [['striker', 'striker_blue'], ['challenger', 'challenger_green']] };
const ftGlowGeo = new THREE.BufferGeometry(), ftGlowPos = new Float32Array(FT_MAX * 2 * 3);
ftGlowGeo.setAttribute('position', new THREE.BufferAttribute(ftGlowPos, 3).setUsage(THREE.DynamicDrawUsage));
const ftGlow = new THREE.Points(ftGlowGeo, new THREE.PointsMaterial({ color: new THREE.Color(.5, .8, 1.6), size: 7, sizeAttenuation: true, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
ftGlow.frustumCulled = false; scene.add(ftGlow);
function ftKind(type, tex) {
  const key = type + '|' + tex; if (FT_KINDS[key]) return FT_KINDS[key];
  const def = SHIPS[type], p = PROTO[def.model + def.len] || prepModel(def.model, def.len), mat = def.own ? null : shipMat(tex);
  p.g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(p.g.matrixWorld).invert(), parts = [];
  p.g.traverse(o => {
    if (!o.isMesh) return; const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const im = new THREE.InstancedMesh(o.geometry, mat || o.material, FT_MAX); im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(im); parts.push({ im, rel });
  });
  return FT_KINDS[key] = { parts, n: 0, l: p.l };
}
function ftClear() { for (const f of FT) if (f.real && f.real.alive) removeShip(f.real); FT.length = 0 }
function ftSpawn(id) {
  ftClear(); if (!CUR || SYS[id].battle) return;
  const S = SYS[id], pts = [...CUR.stations.map(s => s.dock), ...CUR.lanes.flatMap(l => [l.ln.a, l.ln.b]), ...CUR.gates.map(g => g.exit)];
  if (pts.length < 2) return;
  const lawful = !S.ghosts && !/hollow|scorch|harrow|gloam|rift|pale|ashgate/.test(id);
  const nT = M.min(10, 3 + CUR.stations.length * 2 + CUR.lanes.length), nP = CUR.stations.length && lawful ? (id === 'haven' || id === 'veil' ? 3 : 2) : 0;
  for (let i = 0; i < nT + nP && FT.length < FT_MAX; i++) {
    const fac = i < nT ? 'trd' : 'coal', [type, tex] = pick(FT_SHIPS[fac]);
    const route = fac === 'trd' ? pts.slice().sort(() => M.random() - .5) : [0, 1, 2, 3].map(() => pick(pts).clone().add(V3(rnd(-1500, 1500), rnd(-150, 150), rnd(-1500, 1500))));
    const pos = route[0].clone().lerp(route[1], rnd(.05, .95)).add(V3(rnd(-200, 200), rnd(-60, 60), rnd(-200, 200)));
    const f = { fac, type, tex, kind: ftKind(type, tex), pos, q: new THREE.Quaternion(), spd: fac === 'trd' ? rnd(55, 75) : 95, route, i: 1, real: null, dead: false, chat: 0, name: fac === 'trd' ? 'Freighter ' + pick(FT_NAMES) : 'Coalition Patrol' };
    _m1.lookAt(route[1], f.pos, UP); f.q.setFromRotationMatrix(_m1); FT.push(f);
  }
}
const FT_NAMES = ['Hesper', 'Marigold', 'Calloway', 'Brass Lantern', 'Ondine', 'Kestrel Nine', 'Old Faithful', 'Tamsin Rae', 'Goodwill', 'Saffron Line', 'Petrel', 'Wanderlust', 'Iron Mule', 'Second Chance', 'Bluebell', 'Long Haul'];
const _ftm = new THREE.Matrix4(), _fts = V3(1, 1, 1);
function updTraffic(dt) {
  for (const k in FT_KINDS) FT_KINDS[k].n = 0;
  const P = PLAYER && PLAYER.alive ? PLAYER : null; let g = 0, real = 0;
  for (const f of FT) if (f.real && f.real.alive) real++;
  for (const f of FT) {
    if (f.dead) continue;
    if (f.real) { // a real ship now: follow it, and hand it back when it is far enough away
      if (!f.real.alive) { f.dead = true; f.real = null; continue }
      f.pos.copy(f.real.pos); f.q.copy(f.real.q); f.i = f.real.route ? f.real.route.i : f.i;
      if (!P || f.pos.distanceTo(P.pos) > DEMOTE_R) { removeShip(f.real); f.real = null; real-- } else continue;
    }
    // stand-in: fly the route at an easy pace
    const tgt = f.route[f.i % f.route.length]; _v1.copy(tgt).sub(f.pos); const d = _v1.length();
    if (d < 250) f.i++; else { _m1.lookAt(tgt, f.pos, UP); _q2.setFromRotationMatrix(_m1); f.q.slerp(_q2, 1 - M.exp(-dt * .5)) }
    f.pos.addScaledVector(_v2.copy(FWD).applyQuaternion(f.q), f.spd * dt);
    const pd = P ? f.pos.distanceTo(P.pos) : 1e9;
    if (P && pd < PROMOTE_R && real < FT_REAL_MAX && GAME.mode === 'camp' && !GAME.jump && !GAME.ftHold) { // close in: a real ship takes its place
      const s = spawnShip({ type: f.type, tex: f.tex, fac: f.fac, pos: f.pos, skill: f.fac === 'trd' ? .3 : .55, name: f.name });
      s.q.copy(f.q); s.vel.copy(FWD).applyQuaternion(s.q).multiplyScalar(f.spd); s.spd = f.spd; s.amb = f;
      if (f.fac === 'trd') { s.route = { pts: f.route, i: f.i % f.route.length }; s.wp = f.route[s.route.i]; s.vcap = 70 } else { s.route = { pts: f.route, i: f.i % f.route.length }; s.wp = f.route[s.route.i] }
      f.real = s; real++; continue;
    }
    if (pd > FT_DRAW_R) continue;
    const K = f.kind; if (K.n >= FT_MAX) continue;
    for (const pt of K.parts) { _ftm.compose(f.pos, f.q, _fts).multiply(pt.rel); pt.im.setMatrixAt(K.n, _ftm) } K.n++;
    if (g < FT_MAX * 2) { _v1.set(0, 0, -K.l * .55).applyQuaternion(f.q).add(f.pos); ftGlowPos.set([_v1.x, _v1.y, _v1.z], g * 3); g++ }
  }
  for (const k in FT_KINDS) { const K = FT_KINDS[k]; for (const pt of K.parts) { pt.im.count = K.n; pt.im.instanceMatrix.needsUpdate = true } }
  ftGlowGeo.setDrawRange(0, g); ftGlowGeo.attributes.position.needsUpdate = true;
}

// ---- junk dealers: scrap barges that buy junk and salvage out in space ----
// Most station sectors have one parked a little way off, the empty systems have a couple out by the fields and lanes,
// and one waits near the gate you came in by. Fly up to one and press Sell Junk (the Dock button's place).
const VENDORS = [];
const VEND_NAMES = ["Rusty's Salvage", 'Kessler Scrap Co.', "Old Mags' Junk Barge", 'The Rag And Bolt', "Pell's Reclaimers", 'Second Hand Sal', 'Bottom Dollar Scrap', 'The Magpie', 'Grease Monkey Salvage', "Dusty's Odds And Ends"];
const vHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = M.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296 };
function addVendor(pos, key) {
  const { m } = shipMesh({ model: 'Pancake', len: 52 }, 'pancake_orange'); m.position.copy(pos); m.rotation.set(0, vHash(key + 'r') * TAU, .06); WORLD.add(m);
  const b = glowSprite(0xffb040, 26); b.position.copy(pos).add(_v1.set(0, 18, 0)); WORLD.add(b);
  const v = { pos: pos.clone(), m, b, name: VEND_NAMES[M.floor(vHash(key + 'n') * VEND_NAMES.length)], hailed: false };
  OBST.push({ pos: v.pos, r: 30, obj: m }); VENDORS.push(v); return v;
}
function spawnVendors(id) {
  VENDORS.length = 0; if (!CUR || SYS[id].battle) return;
  CUR.stations.forEach((st, i) => { if (CUR.stations.length === 1 || vHash(id + i) < .75) { const a = vHash(id + 'a' + i) * TAU; addVendor(st.st.pos.clone().add(V3(M.cos(a) * 1500, 60, M.sin(a) * 1500)), id + i) } });
  const spots = [...CUR.fields.map(F => F.f.pos.clone().add(V3(F.f.r + 500, 40, 0))), ...CUR.lanes.map(L => L.ln.a.clone().lerp(L.ln.b, .5).add(V3(600, 50, 0)))];
  const want = CUR.stations.length ? (vHash(id + 'f') < .4 ? 1 : 0) : 2; // empty zones get a couple; station systems the odd extra one out in the field
  for (let i = 0; i < M.min(want, spots.length); i++) addVendor(spots[i], id + 'f' + i);
}
function vendorAtGate(g) { if (!CUR || SYS[CUR.id].battle) return; const side = V3(-g.n.z, 0, g.n.x).normalize(); addVendor(g.gt.pos.clone().addScaledVector(g.n, 900).addScaledVector(side, 450).add(V3(0, 40, 0)), CUR.id + 'gate' + g.gt.to) } // just inside the gate you came in by
function nearVendor() { const P = PLAYER; let best = null, bd = 380; for (const v of VENDORS) { const d = v.pos.distanceTo(P.pos); if (d < bd) { bd = d; best = v } } return best }
function updVendors(dt) {
  const P = PLAYER; if (!P) return; const t = performance.now() / 1000;
  for (const v of VENDORS) {
    const d = v.pos.distanceTo(P.pos); v.m.visible = d < FT_DRAW_R; v.b.visible = d < 14000; v.b.material.opacity = .55 + .45 * M.sin(t * 2.2 + v.pos.x);
    v.m.rotation.y += dt * .02;
    if (!v.hailed && d < 1400 && GAME.mode === 'camp' && P.alive) { v.hailed = true; if (cargoUsed() > 0) radio(v.name, 'Junk Dealer', '#ffb040', pick(VEND_HAIL)) }
  }
}
const VEND_HAIL = ["You there! Got junk? I've got credits. Pull alongside.", 'Scrap, wiring, odd boots, I buy the lot. Come on over.', 'Your hold looks heavy, friend. I pay better than the station for junk.', "Nobody else wants that rubbish. I do. Fly over and let's deal."];
const vendRate = k => COM[k].cat === 'Junk' ? .32 + .04 * perk('bar') : COM[k].cat === 'Salvage' ? .22 + .03 * perk('bar') : 0;
const vendPrice = k => M.max(1, M.round(COM[k].p * vendRate(k) * repPrice(false)));
function openVendor(v) {
  const have = Object.entries(SAVE.cargo).filter(([k, q]) => q > 0 && COM[k] && vendRate(k) > 0);
  const tot = cat => have.filter(([k]) => !cat || COM[k].cat === cat).reduce((a, [k, q]) => a + vendPrice(k) * q, 0);
  const sell = cat => { let n = 0; for (const [k, q] of have) if (!cat || COM[k].cat === cat) { n += vendPrice(k) * q; delete SAVE.cargo[k] } if (n) { SAVE.cash += n; gainXP(n / 150 / CR); save(); sfx('pickup', .5); say('sold'); feed(`<b>+${fmt(n)} cr</b> Sold to ${v.name}`) } };
  const rows = have.length ? have.sort((a, b) => vendPrice(b[0]) * b[1] - vendPrice(a[0]) * a[1]).slice(0, 8).map(([k, q]) => `<div class="kv"><span style="color:${RCOL[COM[k].r]}">${COM[k].n} <small class="mut">×${q}</small></span><b class="am">${fmt(vendPrice(k) * q)} cr</b></div>`).join('') + (have.length > 8 ? `<p class="mut" style="font-size:13px">And ${have.length - 8} more</p>` : '') : '<p class="mut" style="font-size:14px">Nothing in your hold I can use. I buy Junk and Salvage.</p>';
  const btns = [];
  if (tot('Junk')) btns.push([`Sell Junk · ${fmt(tot('Junk'))} cr`, 'am', () => sell('Junk')]);
  if (tot('Salvage')) btns.push([`Sell Junk And Salvage · ${fmt(tot())} cr`, 'alt', () => sell()]);
  btns.push(['Close', '']);
  dialog(v.name, `<p style="font-size:14px">A scrap barge. Pays ${M.round(vendRate('bolts') * 100)}% of value for Junk (more than a station) and ${M.round(vendRate('scrap') * 100)}% for Salvage. No credit limit.</p>${rows}`, btns);
}

// ---- radio: short NPC lines in the comms box (no voice; a radio click) ----
function radio(name, role, col, text) { CM.q.push({ raw: 1, name, role, col, text }); if (!CM.cur) commsNext(); sfx('beep', .22, .7) }
const CHAT = {
  trd: ['Evening, pilot. Mind the lane, we are heavy and slow.', 'Hauling medicine to the next station. Wave if you see raiders.', 'Pirates jumped a convoy near the field last week. Stay sharp.', 'Nice ship. Mine has a coffee machine, so I win.', 'Thanks for flying escort, even if you did not mean to.', 'Prices are up at the refinery. Ore pays this month.', 'If you are heading home, the dock queue is short today.', 'Careful with the cruise drive near the rocks. Ask me how I know.'],
  coal: ['Coalition patrol. Keep it clean out here, pilot.', 'Patrol to unknown fighter: we see you. Fly safe.', 'Quiet sector so far. Let us keep it that way.', 'Report any pirate contact on this channel. We will come running.', 'Good hunting, Ace. Your kills are on the board.'],
};
const HAILS = [ // longer contacts that lead to work: a short scene, then a job offer
  { fac: 'trd', lines: ['Mayday, mayday. Any ship, this is the {n}.', 'Raiders hit us near {p} and took half our cargo. They are still out there, sitting on it.', 'Clear them out and the reward is yours. Please.'], who: 'Ash Riders', title: 'Raiders At {p}' },
  { fac: 'coal', lines: ['Coalition patrol to Ace. We have a nest of pirates near {p}.', 'We are stretched thin. Command will pay the bounty if you take it.'], who: 'Void Jackals', title: 'Patrol Request: {p}' },
  { fac: 'trd', lines: ['Hey, pilot. The {n} here. Quiet word?', 'Some Red Fang fighters are waiting for freighters near {p}. Nobody else will touch them.', 'Do us all a favour. The traders guild will pay.'], who: 'Red Fang', title: 'Guild Job: {p}' },
  // escort jobs (0.12.2): the freighter's two-ship convoy needs cover as far as the next station (runs as a normal escort contract)
  { fac: 'trd', esc: 1, lines: ['{n} to the fighter off our wing. Got a minute?', 'We are forming a two-ship convoy for {s}, and raiders have been shadowing us all day.', 'Fly cover until we dock and the guild pays you.'], title: 'Convoy To {s}' },
  // lost pod jobs (0.12.3): a pod came loose near a field; haul it in and hand it over at the nearest station (sometimes raiders are sitting on it)
  { fac: 'trd', pod: 1, lines: ['{n} calling. We lost a cargo pod when we ran past {p}.', 'Its beacon is still pinging. We cannot turn back for it on this schedule.', 'Haul it in and drop it at {s}. The guild pays for every pod that comes home.'], title: 'Lost Pod At {p}' },
  { fac: 'trd', pod: 1, lines: ['Pilot, this is the {n}. Our engineer ejected in a crew pod when the reactor flared.', 'The pod is drifting near {p} and the scavengers will hear its beacon too.', 'Bring her home to {s}. Please hurry.'], title: 'Crew Pod At {p}', crew: 1 },
  { fac: 'trd', esc: 1, lines: ['This is the {n}. Our escort turned back at the gate.', 'We still have a run to {s} and a hold full of medicine.', 'Ride along with us? Keep one of us alive and the reward is yours.'], title: 'Escort To {s}' },
];
let chatT = 20, hailT = 140;
function updChatter(dt) {
  const P = PLAYER; if (!P || !P.alive || GAME.mode !== 'camp' || GAME.jump || GAME.dock || GAME.docked) return;
  chatT -= dt; hailT -= dt;
  if (CM.cur || $('comms').classList.contains('on')) return; // a story scene or another call is on
  for (const s of SHIPS_LIVE) {
    if (!s.amb || !s.alive || s.amb.chat) continue; const d = s.pos.distanceTo(P.pos); if (d > 650) continue;
    s.amb.chat = 1;
    // a big contact that turns into a job: a freighter or patrol hails you, now and then, when you have no job on
    if (hailT <= 0 && !SAVE.mission && !encBusy() && (CUR.fields.length || escStation(s))) { hailT = rnd(200, 320); hail(s); return } // (Dec 19) never mid-fight or straight after one
    if (chatT <= 0 && M.random() < .55) { chatT = rnd(22, 40); radio(s.name, s.fac === 'trd' ? 'Freighter' : 'Coalition Patrol', s.fac === 'trd' ? '#d0d8e0' : '#47d7ff', pick(CHAT[s.fac])) }
    return;
  }
}
// the station a hailing freighter's convoy would run to: the nearest one in this system that is a real run away (2.5 to 14 km)
function escStation(s) {
  if (s.fac !== 'trd') return null; let best = null, bd = 14000;
  for (const st of CUR.stations) { const d = st.dock.distanceTo(s.pos); if (d > 2500 && d < bd) { bd = d; best = st } }
  return best;
}
// the station a recovered pod goes to: the one nearest the field it drifted from
function podStation(F) { let best = null, bd = 1e12; if (F) for (const st of CUR.stations) { const d = st.dock.distanceTo(F.pos); if (d < bd) { bd = d; best = st } } return best }
function hail(s) {
  const st = escStation(s), ok = h => h.fac === s.fac && (h.esc ? !!st : h.pod ? CUR.fields.length > 0 && CUR.stations.length > 0 : CUR.fields.length > 0);
  const H = pick(HAILS.filter(ok)) || HAILS[0], F = CUR.fields.length ? pick(CUR.fields).f : null, nm = s.name.replace(/^Freighter /, ''), pst = H.pod ? podStation(F) : null;
  const fill = t => t.replace('{n}', nm).replace('{p}', F ? F.name : '').replace('{s}', pst ? pst.st.name : st ? st.st.name : '');
  const col = s.fac === 'trd' ? '#d0d8e0' : '#47d7ff', role = s.fac === 'trd' ? 'Freighter' : 'Coalition Patrol';
  for (const l of H.lines) CM.q.push({ raw: 1, name: s.name, role, col, text: fill(l) });
  if (!CM.cur) commsNext(); sfx('beep', .3, .7);
  let m;
  if (H.esc) { // an escort contract: the convoy forms up beside the freighter that called and runs to the station's dock
    const from = s.pos.clone().add(V3().copy(st.dock).sub(s.pos).normalize().cross(V3(0, 1, 0)).multiplyScalar(300)), to = st.dock, rk = rankOf();
    m = { id: 'hail' + Date.now(), kind: 'escort', sys: CUR.id, from: { x: from.x, y: from.y, z: from.z }, to: { x: to.x, y: to.y, z: to.z }, cv: nm + ' Convoy', reward: CR * (3200 + rk * 300), risk: 'Medium', title: fill(H.title), desc: `Two freighters are running to ${st.st.name}, about ${(from.distanceTo(to) / 1000).toFixed(1)} km. Raiders will try for them on the way. Keep at least one alive. Asked for by the ${nm}.` };
  } else if (H.pod) { // a lost pod: drifting just off the field, guarded half the time
    const pos = F.pos.clone().add(V3(-F.r * .45, rnd(-80, 80), F.r * .4)), n = M.random() < .5 ? 0 : 2 + (SAVE.done > 6 ? 1 : 0), rk = rankOf(), who = H.crew ? 'crew pod' : 'cargo pod';
    m = { id: 'hail' + Date.now(), kind: 'pod', sys: CUR.id, pos: { x: pos.x, y: pos.y, z: pos.z }, to: pst.st.id, n, crew: H.crew ? 1 : 0, reward: CR * (2400 + rk * 250 + n * 700), risk: n ? 'Medium' : 'Low', title: fill(H.title), desc: `A ${who} is drifting near the ${F.name}. Haul it in and hand it over at ${pst.st.name}.${n ? ' Raiders have been seen near it.' : ''}` };
  } else {
    const n = 2 + (SAVE.done > 4 ? 1 : 0) + (M.random() < .4 ? 1 : 0), pos = F.pos.clone().add(V3(F.r * .5, 0, -F.r * .3));
    m = { id: 'hail' + Date.now(), kind: 'bounty', sys: CUR.id, pos: { x: pos.x, y: pos.y, z: pos.z }, n, reward: CR * (1600 + n * 800), risk: n <= 2 ? 'Low' : n <= 3 ? 'Medium' : 'High', title: fill(H.title), desc: `${n} ${H.who} fighters near the ${F.name}. Asked for by the ${nm}.` };
  }
  // the offer comes after the talking. If a fight has started by then (or a menu is open), it holds the offer until things are calm, for up to two minutes
  let tries = 0; const offer = () => { if (SAVE.mission || !PLAYER || !PLAYER.alive || GAME.mode !== 'camp') return; if (encActive() || anyPanel() || CM.cur) { if (++tries < 40) setTimeout(offer, 3000); return } dialog('Incoming Job', `<p style="font-size:15px"><b>${m.title}</b></p><p style="font-size:14px">${m.desc}</p><p class="am" style="font-size:14px">Reward ${fmt(m.reward)} cr · Risk ${m.risk}</p>`, [['Accept Job', 'am', () => { acceptMission(m); setWaypointToMission() }], ['Decline', 'alt', () => radio(s.name, role, col, 'Understood. Fly safe.')]]) };
  setTimeout(offer, H.lines.length * 3600 + 600);
}
