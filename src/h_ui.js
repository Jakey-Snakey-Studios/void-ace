// (Dec 15, Jacob: "Selling things didn't work properly, all doesn't mean all, and it keeps partially selling on each click") stations used to
// pay out of a 40,000 cr chest that refilled 1,500 cr a minute, so Sell All stopped when it ran dry. The chest is gone: a station buys everything.

// ================= panels =================
function show(id, on) { $(id).classList.toggle('hide', !on) }
function anyPanel() { return ['station', 'map', 'pause', 'dlg'].some(id => !$(id).classList.contains('hide')) }
function dialog(title, html, btns) {
  $('dlgT').textContent = title; $('dlgB').innerHTML = html; const f = $('dlgF'); f.innerHTML = '';
  for (const [t, cls, fn] of btns) { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = t; b.onclick = () => { sfx('click', .5); show('dlg', false); fn && fn() }; f.appendChild(b) }
  show('dlg', true);
}
function veilDo(fn) { $('veil').classList.add('on'); setTimeout(() => { fn(); warmCompile(); setTimeout(() => $('veil').classList.remove('on'), 80) }, 380) }

// ================= loading screens =================
// Jacob, Dec 19: "there needs to be loading screens". Jumps, docking, launching, starting a mode and respawning used to cut to
// black while the next system was built. Now they show where you are going: the system as the game draws it (tex/load/<id>.webp,
// shot in the game from beside its station), its name, what it is, and a pilot tip. The art drifts and the bar fills on the
// compositor (transform only), so both keep moving while the main thread is busy building the system.
const LDS_TIPS = [
  'Lead your shots. Aim where the enemy is going, not where it is.',
  'Missile lock takes a moment: keep the target in your sights until it says Locked. Missiles lock from 1.2 km.',
  'Guns reach about 600 m. Close the distance before you open fire.',
  'A missile on your tail? Evade, then turn hard. Evade recharges in a few seconds.',
  'Repair sends in nanobots and brings your shields back. It recharges, so use it before things get desperate.',
  'Boost out of a crowd, then turn back in and pick them off one at a time.',
  'Tap an enemy to target it. With Auto Aim on, your guns bend onto the enemy nearest your crosshair.',
  'Warship shields overload: keep firing at the bubble. Passes from inside 350 m fill the meter twice as fast.',
  'Shield generators matter. Each one you destroy makes a warship\'s shields overload faster and stay down longer.',
  'Trade lanes carry you between stations at speed. Fly into a lane\'s mouth to join it.',
  'Station markets pay extra for goods they are short of. Check the Trade tab before you sell.',
  'Crack asteroids with the Drilling Laser and haul the ore to a station that pays well for it.',
  'Lawless systems have no patrols. Guard your hold, or travel light.',
  'Some jump holes are on no chart. Story contracts and explorers find them.',
  'Docking is refused while hostiles are close. Clear the sky first.',
  'Ion storms fill your radar with static every few seconds, but the crystals inside are worth a fortune.',
];
const LDS_LOCAL = { // what is waiting in a system with a signature of its own (u_feat.js, m_events.js)
  ashgate: 'Dominion mines ring both jump gates. They arm when you come close; shoot them from range.',
  corona: 'Solar flares give ten seconds\' warning. Put rock or the station between you and the star.',
  solace: 'Inside the sanctuary buoys your weapons are locked, and hostile ships break off.',
  tarn: 'Storm cells drift over the gas giant. Lightning drains shields, and the radar fills with static.',
  pale: 'A dead survey fleet drifts here. Fly close to a hulk and hold still to salvage it.',
  scorch: 'Salvage gangs work the wrecks. They do not like company.',
  lumen: 'Ice fields: slow going, but the ice pays at the right station.',
  meridian: 'Warships sit on the slips at the Coalition yards. Behave: patrols are everywhere.',
  hollow: 'The pirate fortress has a shield bubble. Overload it with fire, or take out its generators.',
  front: 'Overload the enemy warship\'s shields with fire, or destroy the generators, then break the hull to open the reactor.',
};
const LDS_IMG = {};
function ldsPre(id) { // start loading a system's picture ahead of time (a jump starts it 1.4 s before the screen shows)
  if (!SYS[id]) return null; let im = LDS_IMG[id];
  if (!im) { im = LDS_IMG[id] = new Image(); im.decoding = 'async'; im.src = 'tex/load/' + id + '.webp' }
  return im;
}
function ldsArt(el, id) {
  const im = ldsPre(id); el.classList.remove('ok'); if (!im) { el.style.backgroundImage = ''; return }
  el.style.backgroundImage = 'url("' + im.src + '")';
  if (im.complete && im.naturalWidth) el.classList.add('ok'); else im.addEventListener('load', () => { if (el.style.backgroundImage.includes(id + '.webp')) el.classList.add('ok') }, { once: true });
}
{ const a = $('load') && $('load').querySelector('.art'); if (a) ldsArt(a, 'haven') } // the first load sits over Haven
let ldsTipN = M.floor(M.random() * LDS_TIPS.length), LDS_ON = false;
function ldsTags(id) {
  const S = SYS[id]; if (!S) return '';
  const t = [], unch = /^(rift|pale)$/.test(id), lawful = !S.ghosts && !/hollow|scorch|harrow|gloam|rift|pale|ashgate/.test(id); // the same test as the traffic in t_npc.js
  if (S.battle) t.push(['Warzone', 'w']); else if (unch) t.push(['Uncharted', 'w']); else t.push(lawful ? ['Patrolled', 'g'] : ['Lawless', 'w']);
  t.push([S.stations.length ? S.stations.length + (S.stations.length > 1 ? ' Stations' : ' Station') : 'No Station', '']);
  if (S.bases && S.bases.length) t.push([S.bases.length > 1 ? 'Pirate Bases' : 'Pirate Base', 'w']);
  if (S.gates.some(g => g.hole)) t.push(['Jump Holes', 'a']);
  return t.map(([x, c]) => `<span class="${c}">${x}</span>`).join('');
}
// o: { k: kicker line, sys: system id, n: big name (default the system's), s: line under it, desc: false to leave the description out, min: seconds on screen }
// work() builds the next scene behind the screen; done() runs once the screen has faded.
function loadScreen(o, work, done) {
  const L = $('lds'), id = o.sys, S = SYS[id] || {};
  if (LDS_ON) { try { work && work(); warmCompile() } catch (e) { console.error(e) } done && done(); return } // never stack two
  LDS_ON = true;
  ldsArt($('ldsArt'), id);
  $('ldsK').textContent = o.k || ''; $('ldsN').textContent = o.n || S.name || ''; $('ldsS').textContent = o.s || '';
  $('ldsTags').innerHTML = o.tags === false ? '' : ldsTags(id); $('ldsD').textContent = o.desc === false ? '' : (S.desc || '');
  const loc = LDS_LOCAL[id] && (o.local !== false);
  $('ldsTipK').textContent = loc ? 'Local Intel' : 'Pilot Tip';
  $('ldsTip').textContent = loc ? LDS_LOCAL[id] : LDS_TIPS[ldsTipN++ % LDS_TIPS.length];
  const bar = $('ldsBar').firstElementChild, min = (o.min ?? 1.6) * 1000, t0 = performance.now();
  bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth;
  bar.style.transition = `transform ${min / 1000 + .4}s cubic-bezier(.3,.7,.4,1)`; bar.style.transform = 'scaleX(.88)';
  L.classList.add('on');
  // build once the screen has faded in and been painted
  setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    try { work && work(); warmCompile() } catch (e) { console.error(e) }
    const rest = M.max(0, min - (performance.now() - t0));
    setTimeout(() => {
      bar.style.transition = 'transform .25s ease-out'; bar.style.transform = 'scaleX(1)';
      setTimeout(() => { L.classList.remove('on'); LDS_ON = false; done && done() }, 280);
    }, rest);
  })), 340);
}

// ================= station =================
let STN = null, stTab = 'mis', MIS_LIST = [];
function openStation(st, intro) {
  STN = st; GAME.docked = true; SAVE.st = st.st.id; SAVE.sys = CUR.id; GAME.lastSt = st;
  if (GAME.tut === 2) GAME.tut = 0;
  // free repairs and missile reload when you dock
  if (PLAYER) { PLAYER.alive && removeShip(PLAYER); PLAYER = null }
  dockMission(st.st.id);
  MIS_LIST = genMissions(st.st.id);
  save(); Music.set('hangar'); GAME.mood = 'calm';
  $('stNm').textContent = st.st.name; $('stSys').textContent = SYS[CUR.id].name + ' System';
  show('hud', false); $('ctl').classList.add('off'); show('station', false); $('station').classList.add('side');
  stTab = 'mis'; hangarOpen(intro); if (!intro) hangarUI(true);
  setTimeout(() => say('dock', true), intro ? 2000 : 400);
}
// ----- hangar menu -----
function hangarUI(on) { show('hgUI', on); $('hgUI').classList.remove('sub'); if (on) hgRefresh() }
function hgRefresh() {
  if (!STN) return; const r = rankOf(), d = SHIPS[SAVE.ship], u = SAVE.upg;
  $('hgSt').textContent = STN.st.name; $('hgSys').textContent = `${SYS[CUR.id].name} System · Bay 07`;
  $('hgRank').textContent = `Rank ${r} · ${rankName(r)}${perkPts() > 0 ? ` · ${perkPts()} Perk Point${perkPts() > 1 ? 's' : ''}` : ''}`; $('hgXp').style.width = (r < RANK_CAP ? (SAVE.xp - xpFor(r)) / (xpFor(r + 1) - xpFor(r)) * 100 : 100) + '%';
  $('hgCash').textContent = fmt(SAVE.cash) + ' cr';
  $('hgMisS').textContent = SAVE.mission ? 'Active: ' + SAVE.mission.title : `${MIS_LIST.length} contracts on the board`;
  const nextShip = SHIP_ORDER.find(k => !SAVE.owned.includes(k));
  $('hgYardS').textContent = `${SAVE.owned.length} owned${nextShip ? ` · next: ${SHIPS[nextShip].name}` : ' · all ships'}`;
  const lv = Object.values(u).reduce((a, b) => a + b, 0); $('hgUpgS').textContent = `${lv}/30 levels installed`;
  $('hgTrS').textContent = `Hold ${M.round(cargoUsed())}/${cargoCap()} t`; $('hsMis').textContent = SAVE.mission ? 'Active job' : `${MIS_LIST.length} contracts`; $('hsYard').textContent = `${SAVE.owned.length} Owned`; $('hsTr').textContent = `Hold ${M.round(cargoUsed())}/${cargoCap()} t`;
  $('hgShipNm').textContent = d.name; $('hgShipCl').textContent = d.cls;
  $('hgShipSt').innerHTML = `<span>Shields <b>${M.round(d.sh * (1 + .15 * u.shd))}</b></span><span>Hull <b>${M.round(d.hp * (1 + .15 * u.hull))}</b></span><span>Speed <b>${d.spd + u.eng * 6}</b></span><span>Cargo <b>${cargoCap()} t</b></span>`;
}
function hgSection(t) {
  if (t === 'set') { settingsDlg(); return }
  sfx('uiswoosh', .35); $('hgUI').classList.add('sub'); show('station', true); stTabSet(t); if (HG) HG.offT = .27;
}
function hgBack() { sfx('uiswoosh', .3, .8); show('station', false); pvStop(); $('hgUI').classList.remove('sub'); if (HG) { HG.offT = 0; HG.view = 'hub'; hgSetShip(SAVE.ship) } hgRefresh() }
const HG_VIEW = { mis: 'mis', yard: 'ship', upg: 'upg', load: 'upg', trade: 'trade' };
$('hgHot').addEventListener('click', e => { const b = e.target.closest('.hs'); if (!b) return; sfx('click', .4); if (b.dataset.t === 'go') launch(); else hgSection(b.dataset.t) });
$('hgHot').addEventListener('pointerover', e => { const b = e.target.closest('.hs'); if (HG) HG.hot = b ? b.dataset.t : null; if (b) sfx('droidui', .15, 1.4, null, .15) });
$('hgHot').addEventListener('pointerout', () => { if (HG) HG.hot = null });
$('hgMenu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sfx('click', .4); hgSection(b.dataset.t) } });
$('hgLaunch').onclick = () => { sfx('click', .5); launch() };
function stTabSet(t) {
  stTab = t; for (const b of $('stTabs').children) b.classList.toggle('on', b.dataset.t === t); { const on = $('stTabs').querySelector('.on'), tb = $('stTabs'); if (on) tb.scrollLeft = M.max(0, on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2) } // keep the open tab in view
  $('stCash').textContent = fmt(SAVE.cash) + ' cr'; { const r = rankOf(); $('stSys').textContent = `${SYS[CUR.id].name} System · Rank ${r} ${rankName(r)} · ${fmt(SAVE.xp - xpFor(r))}/${r < RANK_CAP ? fmt(xpFor(r + 1) - xpFor(r)) : 'max'} XP` }
  const B = $('stBody'); pvStop(); if (t !== 'yard' && GAME.hangar) hgSetShip(SAVE.ship); if (HG && GAME.hangar && !$('station').classList.contains('hide')) HG.view = HG_VIEW[t] || 'ship'; hgRefresh();
  if (t === 'mis') {
    const cur = SAVE.mission;
    B.innerHTML = `${cur ? `<div class="mis act" style="margin-bottom:10px"><h3>Active: ${cur.title}</h3><p>${cur.desc}</p><div class="row"><span class="pay">${fmt(cur.reward)} cr</span><button class="btn alt sm" id="mAb">Abandon</button></div></div>` : ''}
    <div class="grid2 misg">${MIS_LIST.map((m, i) => `<div class="mis${m.story !== undefined ? ' story' : ''}"><h3>${m.title}</h3><p>${m.desc}</p><div class="row"><span><span class="pay">${fmt(m.reward)} cr</span> <span class="risk">${m.risk}</span></span>${m.rank && rankOf() < m.rank ? `<button class="btn sm alt" disabled>Rank ${m.rank}</button>` : !repOk(m) ? `<button class="btn sm alt" disabled>Needs ${repTierAt(repNeeds(m)[1])[1]}: Navy</button>` : `<button class="btn sm ${cur && cur.id === m.id ? 'alt' : 'am'}" data-i="${i}" ${cur ? 'disabled' : ''}>${cur && cur.id === m.id ? 'Active' : 'Accept'}</button>`}</div></div>`).join('')}</div>`;
    B.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { acceptMission(MIS_LIST[+b.dataset.i]); stTabSet('mis') });
    const ab = $('mAb'); if (ab) ab.onclick = () => { SAVE.mission = null; save(); stTabSet('mis') };
  } else if (t === 'yard') {
    B.innerHTML = GAME.hangar ? `<div class="yard"><div class="ytree"><div class="yhd"><b id="yNm"></b><span id="yCl"></span><button class="btn alt sm" id="yL" aria-label="Previous Ship"><svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M7.5 2 2 8l5.5 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button><button class="btn alt sm" id="yR" aria-label="Next Ship"><svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M2.5 2 8 8l-5.5 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div><div class="tree" id="yTree"></div></div><div class="stats" id="yStats"></div></div>`
      : `<div class="yard"><div class="pvw"><canvas id="pv"></canvas><div class="lbl" id="yNm"></div><div class="cls" id="yCl"></div><button class="nav l" id="yL" aria-label="Previous Ship"><svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M7.5 2 2 8l5.5 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button><button class="nav r" id="yR" aria-label="Next Ship"><svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M2.5 2 8 8l-5.5 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button><div class="drag">Drag to turn</div></div><div class="stats" id="yStats"></div></div>`;
    yardIdx = SHIP_ORDER.indexOf(SAVE.ship); yardShow(); $('yL').onclick = () => { yardIdx = (yardIdx + SHIP_ORDER.length - 1) % SHIP_ORDER.length; yardShow() }; $('yR').onclick = () => { yardIdx = (yardIdx + 1) % SHIP_ORDER.length; yardShow() };
  } else if (t === 'load') {
    const w = WS(), sl = slotsOf(SAVE.ship), all = ['gun', 'mis', 'tur', 'util'];
    const pips = l => `<span class="pips sm">${[0, 1, 2].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>`;
    B.innerHTML = `<p class="mut" style="margin:0 0 8px;font-size:13.5px">${SHIPS[SAVE.ship].name} has ${sl.length} hardpoints. Weapons are yours for good: buy once, fit on any ship.</p><div class="grid2 ldg">${all.map(slot => {
      const open = sl.includes(slot), cur = w.fit[slot];
      const rows = Object.keys(WPN).filter(k => WPN[k].s === slot && (!WPN[k].leg || w.own[k])).map(k => { const o = WPN[k], l = w.own[k] || 0, fit = cur === k && open;
        const btn = !l ? (SAVE.cash < o.p ? `<span class="mkTag cash">${fmt(o.p)} cr <em>(Need ${fmt(o.p - SAVE.cash)} More)</em></span>` : `<button class="btn sm" data-buy="${k}" ${!open ? 'disabled' : ''}>Buy · ${fmt(o.p)} cr</button>`) : fit ? `<span class="mkTag max">Fitted</span>` : `<button class="btn sm" data-fit="${k}" ${open ? '' : 'disabled'}>Fit</button>`;
        /* upgrade state is always spelled out: what you have, what's next, and exactly what it's waiting on (a locked Mk III once read as maxed) */
        const upb = !l ? '' : o.leg ? '<span class="mkTag max">Legendary</span>' : l >= 3 ? `<span class="mkTag max">${MK[2]} · Fully Upgraded</span>` : rankOf() < MK_RANK[l] ? `<span class="mkTag lock">${MK[l - 1]} Now · ${MK[l]} At Rank ${MK_RANK[l]} <em>(You're Rank ${rankOf()})</em></span>` : SAVE.cash < mkCost(k, l) ? `<span class="mkTag cash">${MK[l]} · ${fmt(mkCost(k, l))} cr <em>(Need ${fmt(mkCost(k, l) - SAVE.cash)} More)</em></span>` : `<button class="btn sm alt" data-mk="${k}">Upgrade To ${MK[l]} · ${fmt(mkCost(k, l))} cr</button>`;
        return `<div class="wrow${fit ? ' on' : ''}"><div><b${o.leg ? ' class="legN"' : ''}>${o.n}</b> ${l ? pips(l) + `<span class="mkNow">${MK[l - 1]}</span>` : ''}<small>${o.d}</small></div><div class="wb">${upb}${btn}</div></div>` }).join('');
      return `<div class="mis slot${open ? '' : ' locked'}"><h3>${SLOT_N[slot]} <span class="mut" style="font-family:'VA Body';font-size:13px">${open ? SLOT_D[slot] : slot === 'tur' ? 'Needs a medium or heavy ship' : 'Needs a heavy ship'}</span></h3>${rows}</div>` }).join('')}</div>`;
    B.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const k = b.dataset.buy, o = WPN[k]; if (SAVE.cash < o.p) return; SAVE.cash -= o.p; w.own[k] = 1; w.fit[o.s] = k; save(); sfx('alert', .5); say('upgrade', true); stTabSet('load') });
    B.querySelectorAll('[data-fit]').forEach(b => b.onclick = () => { const k = b.dataset.fit; w.fit[WPN[k].s] = k; save(); sfx('droidui', .4); stTabSet('load') });
    B.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const k = b.dataset.mk, l = w.own[k], c = mkCost(k, l); if (SAVE.cash < c || l >= 3 || rankOf() < MK_RANK[l]) return; SAVE.cash -= c; w.own[k] = l + 1; save(); sfx('alert', .5); stTabSet('load') });
  } else if (t === 'upg') {
    const U = [['gun', 'Laser Cannons', 'More damage per bolt (+15% each level).'], ['shd', 'Shield Generator', 'Stronger shields (+15% each level).'], ['hull', 'Armour Plating', 'Tougher hull (+15% each level).'], ['eng', 'Engines', 'More speed, turning and cruise speed.'], ['mis', 'Missile Rack', 'Harder-hitting missiles. Extra missile at levels 3 and 5.'], ['cargo', 'Cargo Hold', 'Expanded hold: +80 t of cargo space each level, on every ship you fly.']];
    const cost = (l, k) => PR * (k === 'cargo' ? [1200, 2600, 4500, 7000, 10500][l] : [2000, 4500, 8000, 13000, 21000][l]);
    B.innerHTML = `<div class="upg">${U.map(([k, n, d]) => { const l = SAVE.upg[k]; return `<div class="up"><h3>${n}<span class="mut">Lv ${l}/5</span></h3><div class="pips">${[0, 1, 2, 3, 4].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div><p>${d}</p>${l >= 5 ? '<span class="mkTag max">Fully Upgraded</span>' : SAVE.cash < cost(l, k) ? `<span class="mkTag cash">Lv ${l + 1} · ${fmt(cost(l, k))} cr <em>(Need ${fmt(cost(l, k) - SAVE.cash)} More)</em></span>` : `<button class="btn sm am" data-k="${k}"><span class="ul">Upgrade · </span><span class="us">▲ </span>${fmt(cost(l, k))} cr</button>`}</div>` }).join('')}</div><p class="mut" style="font-size:13px;margin-top:10px">Upgrades belong to you, not the ship, so they carry over when you buy a new one.</p>`;
    B.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, c = cost(SAVE.upg[k], k); if (SAVE.cash < c) return; SAVE.cash -= c; SAVE.upg[k]++; save(); if (HG && HG.ship) fitKit(HG.ship.children[0], SHIPS[HG.shipK], SAVE.upg, SAVE.fin); if (PLAYER && PLAYER.alive) fitKit(PLAYER.m, PLAYER.def, SAVE.upg, SAVE.fin); sfx('alert', .5); say('upgrade', true); stTabSet('upg') });
  } else if (t === 'trade') {
    // the hold works like a Fallout pack: everything you've picked up, sorted by type, weighed in tonnes
    const mk = MARKET[STN.st.id] || { pay: {}, sell: {} }, lawless = STN.st.kind === 'free';
    const catMul = k => COM[k].cat === 'Contraband' ? (lawless ? 1.7 : .55) : 1;
    // Fallout-style trading: a station pays only part of an item's value (more with Barter)
    const SELLF = .25 + .06 * perk('bar');
    // what the station asks for its own surplus, and what it pays you. It never pays more for a thing than 85% of what it asks for it, so there is no profit in buying and selling at one counter.
    const ask = k => M.max(2, M.round(COM[k].p * (mk.sell[k] ? mk.sell[k] * ASKF : 1.25) * repPrice(true)));
    const price = (k, sell) => { if (sell) return ask(k); const bid = M.max(1, M.round(COM[k].p * (mk.sell[k] || mk.pay[k] || 1) * catMul(k) * SELLF * repPrice(false))); return mk.sell[k] ? M.max(1, M.min(bid, M.floor(ask(k) * .85))) : bid };
    const have = Object.entries(SAVE.cargo).filter(([k, q]) => q > 0 && COM[k]);
    const f = STN.cargoF || 'All', shown = have.filter(([k]) => f === 'All' || COM[k].cat === f).sort((a, b) => CATS.indexOf(COM[a[0]].cat) - CATS.indexOf(COM[b[0]].cat) || COM[b[0]].r - COM[a[0]].r || COM[a[0]].n.localeCompare(COM[b[0]].n));
    const used = cargoUsed(), cap = cargoCap(), tot = have.reduce((a, [k, q]) => a + price(k) * q, 0), junkTot = have.filter(([k]) => COM[k].cat === 'Junk').reduce((a, [k, q]) => a + price(k) * q, 0);
    const cats = ['All', ...CATS.filter(c => have.some(([k]) => COM[k].cat === c))];
    const tag = k => { const m = mk.sell[k] ? .8 : mk.pay[k] || 1, c = mk.sell[k] ? 1 : catMul(k); return m * c > 1.1 ? ' <span class="grn">▲</span>' : m * c < .95 ? ' <span class="red">▼</span>' : '' };
    B.innerHTML = `<div class="hold"><div class="holdHead"><h3>Cargo Hold</h3><span class="mut">${fmtT(used)} of ${fmtT(cap)}</span><span class="purse">Pays ${M.round(SELLF * 100)}% of value</span><div class="wbar"><i style="width:${M.min(100, used / cap * 100)}%"></i></div></div>
      ${cats.length > 2 ? `<div class="chips">${cats.map(c => `<button class="chip${c === f ? ' on' : ''}" data-f="${c}">${c}</button>`).join('')}</div>` : ''}
      ${have.length ? `<div class="inv">${shown.map(([k, q]) => { const I = COM[k]; return `<div class="it"><div class="itN"><b style="color:${RCOL[I.r]}">${I.n}</b> <span class="mut">×${q}</span>${tag(k)}<small>${I.cat} · ${fmtT(I.w * q)} · ${I.d}</small></div><div class="itB"><b class="am">${price(k)} cr</b><button class="btn sm alt" data-s1="${k}">Sell 1</button>${q > 1 ? `<button class="btn sm alt" data-sa="${k}">Sell All</button>` : ''}</div></div>` }).join('')}</div>
      <div class="row holdFoot">${junkTot ? `<button class="btn sm alt" id="sellJunk">Sell Junk · ${fmt(junkTot)} cr</button>` : '<span></span>'}<button class="btn sm am" id="sellAll">Sell Everything · ${fmt(tot)} cr</button></div>` : '<p class="mut" style="font-size:13px;margin:10px 0 2px">Your hold is empty. Shoot down ships and fly through their wrecks, crack open salvage caches and mine asteroids, then sell it all here.</p>'}</div>
    <div class="mis buy"><h3>Buy Goods</h3><p>Cheap here. Sell them in another system for a profit.</p>${Object.keys(mk.sell).filter(k => COM[k]).map(k => `<div class="kv"><span>${COM[k].n} <small class="mut">${fmtT(COM[k].w)}</small></span><span><b class="am">${price(k, 1)} cr</b> <button class="btn sm alt" data-buy="${k}" ${SAVE.cash < price(k, 1) || cap - used < COM[k].w ? 'disabled' : ''}>Buy 1</button> <button class="btn sm alt" data-buy5="${k}" ${SAVE.cash < price(k, 1) * 5 || cap - used < COM[k].w * 5 ? 'disabled' : ''}>Buy 5</button></span></div>`).join('')}</div>`;
    const sellK = (k, q) => { if (!SAVE.cargo[k]) return; q = M.min(q, SAVE.cargo[k]); if (q <= 0) return; SAVE.cash += price(k) * q; gainXP(price(k) * q / 150 / CR); SAVE.cargo[k] -= q; if (SAVE.cargo[k] <= 0) delete SAVE.cargo[k] };
    const done = () => { save(); sfx('pickup', .5); stTabSet('trade') };
    B.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { STN.cargoF = b.dataset.f; sfx('click', .4); stTabSet('trade') });
    B.querySelectorAll('[data-s1]').forEach(b => b.onclick = () => { sellK(b.dataset.s1, 1); done() });
    B.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { sellK(b.dataset.sa, 1e9); done() });
    const sj = $('sellJunk'); if (sj) sj.onclick = () => { for (const [k, q] of have) if (COM[k].cat === 'Junk') sellK(k, q); done() };
    const sa = $('sellAll'); if (sa) sa.onclick = () => { for (const [k, q] of [...have].sort((a, b) => price(b[0]) - price(a[0]))) sellK(k, q); say('sold'); STN.cargoF = 'All'; done() };
    B.querySelectorAll('[data-buy],[data-buy5]').forEach(b => b.onclick = () => { const k = b.dataset.buy || b.dataset.buy5, q = b.dataset.buy5 ? 5 : 1; if (SAVE.cash < price(k, 1) * q || cargoCap() - cargoUsed() < COM[k].w * q) return; SAVE.cash -= price(k, 1) * q; addCargo(k, q); save(); sfx('click', .5); stTabSet('trade') });
  } else if (t === 'perk') {
    // Fallout-style perk chart: one point per level, and higher perk levels need a higher rank
    const r = rankOf(), pts = perkPts();
    B.innerHTML = `<div class="perkHead"><h3>Perks</h3><span>${pts > 0 ? `<b class="am">${pts} point${pts > 1 ? 's' : ''} to spend</b>` : 'No points to spend'} · Rank ${r} of ${RANK_CAP} · one point every rank</span></div>
      <div class="upg perks">${PERKS.map(p => { const l = perk(p.k), next = l + 1, req = perkReq(next), can = l < p.max && pts > 0 && r >= req;
        return `<div class="up"><h3>${p.n}<span class="mut">${l}/${p.max}</span></h3><div class="pips">${Array.from({ length: p.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div><p>${p.d}</p>${l >= p.max ? '<span class="mkTag max">Fully Upgraded</span>' : r < req ? `<span class="mkTag lock">Level ${next} At Rank ${req} <em>(You're Rank ${r})</em></span>` : `<button class="btn sm${can ? ' am' : ' alt'}" data-pk="${p.k}" ${can ? '' : 'disabled'}>Take Level ${next}</button>`}</div>` }).join('')}</div>`;
    B.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const k = b.dataset.pk, p = PERKS.find(x => x.k === k); if (perkPts() <= 0 || perk(k) >= p.max || rankOf() < perkReq(perk(k) + 1)) return; SAVE.perks[k] = perk(k) + 1; save(); sfx('alert', .5); stTabSet('perk') });
  } else if (t === 'log') { logTab(B)
  } else if (t === 'rew') {
    /* the Rank 14+ reward track: everything arrives automatically at its rank; the only choice is which hull finish to wear */
    const r = rankOf(), got = SAVE.rew || [], nx = RANK_REW.find(w => r < w.r);
    const ico = { gun: '✦', fin: '◆', cash: '¤', perk: '★', buff: '▲' };
    B.innerHTML = `<div class="perkHead"><h3>Rank Rewards</h3><span>${nx ? `Next: <b class="am">${rewName(nx)}</b> at Rank ${nx.r} · you're Rank ${r}` : '<b class="am">Every reward earned</b>'} · rewards arrive by themselves</span></div>
      <div class="rewL">${RANK_REW.map(w => { const have = got.includes(w.r), fin = w.k === 'fin';
        const act = !have ? `<span class="mkTag lock">Rank ${w.r}</span>` : fin ? (SAVE.fin === w.id ? '<span class="mkTag max">Wearing</span>' : `<button class="btn sm alt" data-fin="${w.id}">Apply Finish</button>`) : '<span class="mkTag max">Earned</span>';
        return `<div class="rew${have ? ' got' : ''}"><i>${ico[w.k]}</i><div><b>${rewName(w)}</b><small>Rank ${w.r} · ${rewDesc(w)}</small></div>${act}</div>` }).join('')}</div>
      ${(got.some(x => RANK_REW.find(w => w.r === x && w.k === 'fin'))) ? `<p class="mut" style="font-size:13px;margin-top:8px">${SAVE.fin ? `<button class="btn sm alt" data-fin="">Back To Factory Paint</button>` : 'Wearing factory paint.'}</p>` : ''}`;
    B.querySelectorAll('[data-fin]').forEach(b => b.onclick = () => { SAVE.fin = b.dataset.fin; save(); sfx('alert', .5); if (HG && HG.shipK) HG.shipK = null; stTabSet('rew') });
  } else if (t === 'rep') {
    B.innerHTML = repHTML();
  }
}
$('stTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sfx('droidui', .4); stTabSet(b.dataset.t) } });
$('stLaunch').onclick = () => { sfx('click', .5); launch() };
$('stSave').onclick = () => GAME.hangar ? hgBack() : settingsDlg();
function launch() {
  pvStop(); show('station', false); show('hgUI', false);
  if (GAME.hangar) { hangarLaunch(doLaunch); return } doLaunch();
}
function doLaunch() {
  /* (Dec 21, QA tour) Launch pressed before any station was docked at this session (STN unset) threw and left the pilot stuck: launch
     from the system's first station instead */
  const st = STN && CUR.stations.includes(STN) ? STN : CUR.stations[0]; if (!st) return; STN = st; GAME.docked = false;
  spawnPlayer(st.mouth.clone(), st.mouth.clone().add(V3(0, 0, 1000)), 110); sfx('whoosh', .5, .8); PLAYER.thr = 1; GAME.launchCam = { st, t: 0 };
  show('hud', false); $('ctl').classList.toggle('off', !IS_TOUCH); setStickHome();
  setWaypointToMission(); setObj(); sfx('boost', .6, .8); banner('Launch', st.st.name); setTimeout(() => { if (!say.intro) { say.intro = 1; say('intro', true) } else say('launch', true) }, 700);
}
// shipyard preview (its own little renderer; turns only when dragged)
let pvR = null, pvS = null, pvC = null, pvM = null, yardIdx = 0, pvRot = .6, pvDrag = null, pvRaf = 0;
function pvStop() { cancelAnimationFrame(pvRaf); pvRaf = 0 }
function yardShow() {
  const k = SHIP_ORDER[yardIdx], d = SHIPS[k], owned = SAVE.owned.includes(k), cur = SAVE.ship === k;
  $('yNm').textContent = d.name; $('yCl').textContent = d.cls + (cur ? ' · Flying' : owned ? ' · Owned' : '');
  const mx = { spd: 155, trn: 2.3, sh: 330, hp: 370, dmg: 21, mis: 5 }, me = SHIPS[SAVE.ship];
  const bar = (n, v, m, mine) => `<div class="st"><span>${n}</span><div class="tr"><i style="width:${v / m * 100}%"></i>${!cur ? `<s style="left:${M.min(v, mine) / m * 100}%;width:${M.abs(v - mine) / m * 100}%;background:${v > mine ? 'var(--grn)' : 'var(--red)'}"></s>` : ''}</div><b>${v}</b></div>`;
  // the Cargo bar reads in tonnes, the same unit as the hangar's side panel and the Trade tab (it used to show a bare hold size, 20 where the panel said 160 t)
  // price and the Buy / Fly button sit beside the description, so they never fall below the stats
  const act = cur ? '<button class="btn alt sm" disabled>Current Ship</button>' : owned ? '<button class="btn sm" id="yUse">Fly This Ship</button>' : rankOf() < SHIP_RANK[k] ? `<span class="am rz yp">${fmt(d.price)} cr</span><button class="btn alt sm" disabled>Requires Rank ${SHIP_RANK[k]}</button>` : `<span class="am rz yp">${fmt(d.price)} cr</span><button class="btn am sm" id="yBuy" ${SAVE.cash < d.price ? 'disabled' : ''}>Buy ${d.name}</button>`;
  $('yStats').innerHTML = `<div class="yact"><p class="mut">${d.blurb}</p><div class="ybuy">${act}</div></div><div class="sg">${bar('Speed', d.spd, mx.spd, me.spd)}${bar('Agility', +(d.trn * 10).toFixed(0), mx.trn * 10, +(me.trn * 10).toFixed(0))}${bar('Shields', d.sh, mx.sh, me.sh)}${bar('Hull', d.hp, mx.hp, me.hp)}${bar('Guns', d.dmg, mx.dmg, me.dmg)}${bar('Missiles', d.mis, mx.mis, me.mis)}${bar('Cargo', SHIP_CARGO[k] * 8, 480, SHIP_CARGO[SAVE.ship] * 8)}</div>`;
  const u = $('yUse'); if (u) u.onclick = () => { SAVE.ship = k; save(); sfx('alert', .5); yardShow() };
  const b = $('yBuy'); if (b) b.onclick = () => { if (SAVE.cash < d.price) return; dialog('Buy ' + d.name + '?', `<p>${fmt(d.price)} credits. You keep your current ships and upgrades.</p>`, [['Buy', 'am', () => { SAVE.cash -= d.price; SAVE.owned.push(k); SAVE.ship = k; save(); sfx('alert', .6); GAME.mode = 'camp'; setTimeout(() => say('buy_ship', true), 200); stTabSet('yard') }], ['Cancel', 'alt']]) };
  const tr = $('yTree');
  if (tr) {
    tr.innerHTML = SHIP_ORDER.map((s, i) => { const o = SAVE.owned.includes(s), f = SAVE.ship === s, lk = !o && rankOf() < SHIP_RANK[s]; return `<button class="tn ${f ? 'fly' : o ? 'own' : lk ? 'lock' : 'buy'}${i === yardIdx ? ' sel' : ''}" data-y="${i}"><i>${lk ? 'R' + SHIP_RANK[s] : f ? '▶' : o ? '✓' : 'R' + SHIP_RANK[s]}</i><small>${SHIPS[s].name}</small></button>` }).join('');
    tr.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { yardIdx = +b.dataset.y; sfx('droidui', .3); yardShow() });
    const sel = tr.children[yardIdx]; sel && sel.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  pvShow(k);
}
function pvShow(k) {
  if (GAME.hangar) { hgSetShip(k); return }
  const c = $('pv'); if (!c) return;
  if (!pvR || pvR.domElement !== c) {
    if (pvR) pvR.dispose();
    pvR = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); pvR.outputColorSpace = THREE.SRGBColorSpace; pvR.toneMapping = THREE.ACESFilmicToneMapping;
    pvS = new THREE.Scene(); pvS.add(new THREE.HemisphereLight(0xbfe6ff, 0x101520, 1.4)); const dl = new THREE.DirectionalLight(0xffffff, 2.6); dl.position.set(3, 4, 2); pvS.add(dl); const rl = new THREE.DirectionalLight(0x47d7ff, 1.6); rl.position.set(-3, 1, -3); pvS.add(rl);
    pvC = new THREE.PerspectiveCamera(30, 1, .1, 200);
    c.onpointerdown = e => { pvDrag = e.clientX + e.clientY; c.setPointerCapture(e.pointerId) };
    c.onpointermove = e => { if (pvDrag === null) return; const v = e.clientX + e.clientY; pvRot += (v - pvDrag) * .012; pvDrag = v; pvDraw() };
    c.onpointerup = c.onpointercancel = () => { pvDrag = null };
  }
  if (pvM) pvS.remove(pvM);
  const d = SHIPS[k]; pvM = shipMesh(d, d.tex).m; fitKit(pvM, d, SAVE.upg); pvM.scale.setScalar(1 / d.len * 10); pvS.add(pvM);
  pvDraw();
}
function pvDraw() {
  const c = $('pv'); if (!c || !pvR) return; const r = UIZ > 1 ? appRect(c) : null, w = r ? M.round(r[2] - r[0]) : c.clientWidth, h = r ? M.round(r[3] - r[1]) : c.clientHeight; if (w < 2 || h < 2) return; pvR.setPixelRatio(M.min(2, devicePixelRatio)); pvR.setSize(w, h, false);
  pvC.aspect = w / h; pvC.position.set(0, 7, 22); pvC.lookAt(0, -.5, 0); pvC.updateProjectionMatrix(); pvM.rotation.set(0, pvRot, 0); pvR.render(pvS, pvC);
}

// ================= map =================
let mapMode = 'sys', mapSel = null, mapItems = [];
function openMap() { if (GAME.mode !== 'camp' && GAME.mode !== 'battle') return; sfx('zoom', .5); mapMode = GAME.mode === 'battle' ? 'sys' : mapMode; mapSel = null; $('mapSeg').style.display = GAME.mode === 'battle' ? 'none' : ''; /* a Fleet Battle stays in one system, so the Sector tab is hidden there */ show('map', true); drawMap(); }
$('bMap').onclick = () => { sfx('click', .5); openMap() };
$('bView').onclick = () => toggleView();
$('mapX').onclick = () => { sfx('click', .5); show('map', false) };
$('mapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || GAME.mode === 'battle') return; mapMode = b.dataset.m; mapSel = null; for (const x of $('mapSeg').children) x.classList.toggle('on', x === b); drawMap() });
$('mapC').addEventListener('pointerdown', e => {
  const [ax, ay] = toApp(e.clientX, e.clientY); let ox = 0, oy = 0, el = $('mapC');
  while (el && el.id !== 'app') { ox += el.offsetLeft; oy += el.offsetTop; el = el.offsetParent }
  const x = ax - ox, y = ay - oy;
  let best = null, bd = 34;
  for (const it of mapItems) { const d = M.hypot(it.x - x, it.y - y); if (d < bd) { bd = d; best = it } }
  mapSel = best; sfx('click', .4); drawMap();
});
function drawMap() {
  const c = $('mapC'), w = c.clientWidth, h = c.clientHeight, pr = M.min(2, DPR); c.width = w * pr; c.height = h * pr; const x = c.getContext('2d'); x.setTransform(pr, 0, 0, pr, 0, 0);
  x.clearRect(0, 0, w, h); mapItems = [];
  for (const b of $('mapSeg').children) b.classList.toggle('on', b.dataset.m === mapMode);
  const side = $('mapSide');
  if (mapMode === 'sys') {
    const S = SYS[CUR.id]; $('mapT').textContent = S.name + ' System';
    const ext = 18500, sc = M.min(w, h) / 2 / ext * .95, cx = w / 2, cy = h / 2, P = (p) => [cx + p.x * sc, cy + p.z * sc];
    x.strokeStyle = 'rgba(127,216,255,.08)'; x.lineWidth = 1; for (let i = -18; i <= 18; i += 3) { const [a] = P({ x: i * 1000, z: 0 }), [, b] = P({ x: 0, z: i * 1000 }); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, h); x.stroke(); x.beginPath(); x.moveTo(0, b); x.lineTo(w, b); x.stroke() }
    if (S.planet) { const [px, py] = P(S.planet.pos); const g = x.createRadialGradient(px, py, 0, px, py, S.planet.r * sc); g.addColorStop(0, '#' + new THREE.Color(S.planet.atm).getHexString() + '66'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(px, py, S.planet.r * sc, 0, TAU); x.fill() }
    // Names get a dark edge so a lane or course line behind them does not cut through the letters.
    const lbl = (t, lx, ly) => { const ls = x.strokeStyle, lw = x.lineWidth; x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,7,14,.92)'; x.lineWidth = 3.5; x.strokeText(t, lx, ly); x.strokeStyle = ls; x.lineWidth = lw; x.fillText(t, lx, ly) };
    for (const f of S.fields) { const [fx, fy] = P(f.pos); x.setLineDash([3, 4]); x.strokeStyle = f.pirates ? 'rgba(255,90,74,.5)' : 'rgba(200,180,160,.5)'; x.beginPath(); x.arc(fx, fy, f.r * sc, 0, TAU); x.stroke(); x.setLineDash([]); x.fillStyle = '#c8b8a8'; x.font = '600 11px "VA Body"'; x.textAlign = 'center'; x.fillText(f.name, fx, fy + 3); mapItems.push({ x: fx, y: fy, kind: 'field', name: f.name, pos: f.pos, desc: f.pirates ? 'Asteroid field. Pirates hide here.' : 'Asteroid field.' }) }
    for (const L of CUR.lanes) { const [ax, ay] = P(L.ln.a), [bx, by] = P(L.ln.b); x.strokeStyle = '#47d7ff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.lineWidth = 1; for (const r of L.rings) { const [rx2, ry] = P(r); x.fillStyle = '#bff0ff'; x.beginPath(); x.arc(rx2, ry, 2, 0, TAU); x.fill() } mapItems.push({ x: (ax + bx) / 2, y: (ay + by) / 2, kind: 'lane', name: L.ln.name, pos: L.ln.a.clone().lerp(L.ln.b, .5), desc: 'Trade lane. Fly into either end ring to ride it at 2,500 m/s.' }) }
    for (const b of S.bases || []) { if (baseDead(b.id)) continue; const [bx, by] = P(b.pos); x.strokeStyle = '#ff5a4a'; x.lineWidth = 2; x.strokeRect(bx - 7, by - 7, 14, 14); x.fillStyle = '#ff7a6a'; x.font = '600 12px "VA Body"'; x.textAlign = 'center'; lbl(b.name, bx, by + 22); mapItems.push({ x: bx, y: by, pos: b.pos, name: b.name, kind: 'base' }) }
    for (const g of S.gates) { if (g.hole && !holeFound(g)) continue; const [gx, gy] = P(g.pos); x.strokeStyle = '#62dcff'; x.lineWidth = 2.5; x.beginPath(); x.arc(gx, gy, 9, 0, TAU); x.stroke(); x.fillStyle = '#62dcff'; x.font = '600 12px "VA Body"'; lbl(g.name, gx, gy - 14); mapItems.push({ x: gx, y: gy, kind: 'gate', name: g.name, pos: g.pos, to: g.to, desc: `Jump gate to the ${SYS[g.to].name} system. Fly through the middle.` }) }
    for (const s of S.stations) { const [sx, sy] = P(s.pos); x.fillStyle = '#62dcff'; x.fillRect(sx - 7, sy - 7, 14, 14); x.fillStyle = '#fff'; x.font = '600 12px "VA Body"'; lbl(s.name, sx, sy - 13); mapItems.push({ x: sx, y: sy, kind: 'st', name: s.name, pos: s.pos.clone().add(V3(0, 0, 420)), desc: 'Station. Dock to take missions, buy ships and upgrades, and repair for free.' }) }
    if (S.battle) { for (const c of CAPS) { const [qx, qy] = P(c.pos); x.fillStyle = c.team ? '#ff5a4a' : '#5fe0ff'; x.beginPath(); x.ellipse(qx, qy, 12, 5, 0, 0, TAU); x.fill(); lbl(c.name, qx, qy - 10) } }
    for (const s of SHIPS_LIVE) { if (s.player) continue; const [sx, sy] = P(s.pos); x.fillStyle = s.team === 1 ? '#ff5a4a' : s.team === 2 ? '#d8dee6' : '#5fe0ff'; x.beginPath(); x.arc(sx, sy, 2.2, 0, TAU); x.fill() }
    const m = SAVE.mission; if (m && m.sys === CUR.id) { const mp = missionPos(m), [mx, my] = P(mp); x.strokeStyle = '#62dcff'; x.lineWidth = 2; x.beginPath(); x.moveTo(mx, my - 10); x.lineTo(mx + 10, my); x.lineTo(mx, my + 10); x.lineTo(mx - 10, my); x.closePath(); x.stroke(); mapItems.push({ x: mx, y: my, kind: 'mis', name: m.title, pos: mp, desc: m.desc }) }
    if (GAME.wp && GAME.wp.sys === CUR.id) { const [wx, wy] = P(GAME.wp.pos); x.strokeStyle = '#62dcff'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(...P(PLAYER ? PLAYER.pos : V3())); x.lineTo(wx, wy); x.stroke(); x.setLineDash([]) }
    if (PLAYER) { const [px, py] = P(PLAYER.pos), f = fwdOf(PLAYER, _v4); const a = M.atan2(f.z, f.x); x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(10, 0); x.lineTo(-6, -6); x.lineTo(-3, 0); x.lineTo(-6, 6); x.fill(); x.restore() }
    if (mapSel) { x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(mapSel.x, mapSel.y, 16, 0, TAU); x.stroke() }
    const sel = mapSel;
    side.innerHTML = sel ? `<h3>${sel.name}</h3><p>${sel.desc}</p>${PLAYER ? `<p class="cy">${fmtD(sel.pos.distanceTo(PLAYER.pos))} away</p>` : ''}<button class="btn sm" id="mWp">Set Waypoint</button><button class="btn am sm" id="mAp">Autopilot</button>` : `<h3>${S.name}</h3><p>${S.desc}</p><p>${GAME.mode === 'battle' ? 'Your fleet is blue and the Dominion fleet is red. Tap a gate or field to set a course.' : 'Tap a station, gate, lane or field to set a course. Autopilot uses trade lanes and cruise engines for you.'}</p>${SAVE.mission && GAME.mode === 'camp' ? `<button class="btn am sm" id="mMis">Course To Mission</button>` : ''}`;
    if (sel) { $('mWp').onclick = () => { GAME.wp = { sys: CUR.id, pos: sel.pos.clone(), label: sel.name, kind: sel.kind }; show('map', false) }; $('mAp').onclick = () => { GAME.wp = { sys: CUR.id, pos: sel.pos.clone(), label: sel.name, kind: sel.kind }; GAME.ap = true; apHold = 0; show('map', false); banner('Autopilot', sel.name) } }
    const mm = $('mMis'); if (mm) mm.onclick = () => { setWaypointToMission(); GAME.ap = true; show('map', false); banner('Autopilot', SAVE.mission.title) };
  } else {
    $('mapT').textContent = 'Sector Map';
    const known = k => !SYS[k].hidden || (SAVE.found && SAVE.found[k]);
    const ks = Object.keys(SYS).filter(known), gx = ks.map(k => SYS[k].gal[0]), gy = ks.map(k => SYS[k].gal[1]);
    // The map fills the whole panel and shrinks its dots and labels a little on small screens, so 24 systems fit on a phone.
    const x0 = M.min(...gx), x1 = M.max(...gx), y0 = M.min(...gy), y1 = M.max(...gy), padX = w < 520 ? 34 : 56, padT = 26, padB = w < 520 ? 34 : 50;
    const sc = M.min((w - padX * 2) / M.max(1, x1 - x0), (h - padT - padB) / M.max(.8, y1 - y0)), kz = M.max(.72, M.min(1, sc / 78)), f1 = M.max(11, 14 * kz), f2 = M.max(10, 11 * kz);
    const P = s => [padX + (s.gal[0] - x0) * sc + (w - padX * 2 - (x1 - x0) * sc) / 2, padT + (s.gal[1] - y0) * sc + (h - padT - padB - (y1 - y0) * sc) / 2];
    const F1 = `400 ${f1.toFixed(1)}px 'VA Head'`, F2 = `600 ${f2.toFixed(1)}px 'VA Body'`, law = S => S.battle ? 'Warzone' : S.hostile > .6 ? 'Lawless' : S.hostile > .35 ? 'Some pirates' : 'Patrolled';
    x.lineWidth = 2;
    for (const k of ks) for (const g of SYS[k].gates) { if (!known(g.to) || (g.hole && !holeFound(g))) continue; const [ax, ay] = P(SYS[k]), [bx, by] = P(SYS[g.to]); x.strokeStyle = g.hole ? 'rgba(192,140,255,.7)' : 'rgba(98,220,255,.45)'; x.setLineDash(g.hole ? [6, 6] : []); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke() }
    x.setLineDash([]);
    // Each label goes under its system unless it would cover a neighbour; then it moves above, beside or to a corner, whichever is clear.
    // On a very small screen there is no room for the second line, so the name takes its colour instead.
    const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], tight = sc < 50, lh = tight ? f1 + 3 : f1 + f2 + 5;
    const N = ks.map(k => { const S = SYS[k], [px, py] = P(S); x.font = F1; let tw = x.measureText(S.name).width; if (!tight) { x.font = F2; tw = M.max(tw, x.measureText(law(S)).width) } return { k, S, px, py, tw, dot: [px - 12 * kz, py - 12 * kz, px + 12 * kz, py + 12 * kz], lab: null, side: 0 } });
    for (let pass = 0; pass < 8; pass++) for (const b of (pass % 2 ? N.slice().reverse() : N)) {
      const cs = [[b.px - b.tw / 2, b.py + 18 * kz, b.px + b.tw / 2, b.py + 18 * kz + lh], [b.px - b.tw / 2, b.py - 16 * kz - lh, b.px + b.tw / 2, b.py - 16 * kz], [b.px + 16 * kz, b.py - lh / 2, b.px + 16 * kz + b.tw, b.py + lh / 2], [b.px - 16 * kz - b.tw, b.py - lh / 2, b.px - 16 * kz, b.py + lh / 2], [b.px + 11 * kz, b.py + 9 * kz, b.px + 11 * kz + b.tw, b.py + 9 * kz + lh], [b.px - 11 * kz - b.tw, b.py + 9 * kz, b.px - 11 * kz, b.py + 9 * kz + lh], [b.px + 11 * kz, b.py - 9 * kz - lh, b.px + 11 * kz + b.tw, b.py - 9 * kz], [b.px - 11 * kz - b.tw, b.py - 9 * kz - lh, b.px - 11 * kz, b.py - 9 * kz]];
      let bn = 1e9; cs.forEach((c, ci) => { let n = ci * .1; for (const o of N) { if (o === b) continue; if (hit(c, o.dot)) n += 2; if (o.lab && hit(c, o.lab)) n += 2 } if (c[0] < 2 || c[2] > w - 2 || c[1] < 2 || c[3] > h - 2) n += 3; if (n < bn) { bn = n; b.lab = c; b.side = ci } });
    }
    for (const b of N) {
      const { k, S, px, py } = b, col = '#' + new THREE.Color(S.col[1]).getHexString();
      const g = x.createRadialGradient(px, py, 0, px, py, 40 * kz); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 40 * kz, 0, TAU); x.fill();
      x.fillStyle = col; x.beginPath(); x.arc(px, py, 10 * kz, 0, TAU); x.fill();
      if (k === CUR.id) { x.strokeStyle = '#fff'; x.beginPath(); x.arc(px, py, 16 * kz, 0, TAU); x.stroke() }
      if (mapSel && mapSel.sys === k && k !== CUR.id) { x.strokeStyle = '#62dcff'; x.beginPath(); x.arc(px, py, 16 * kz, 0, TAU); x.stroke() }
      const lft = b.side === 2 || b.side === 4 || b.side === 6, rgt = b.side === 3 || b.side === 5 || b.side === 7, tx = lft ? b.lab[0] : rgt ? b.lab[2] : px; x.textAlign = lft ? 'left' : rgt ? 'right' : 'center';
      const lc = S.battle ? '#ff7a6a' : S.hostile > .6 ? '#ff9f43' : '#8ea3bd';
      // A dark edge round each label keeps it readable where a gate line runs behind it.
      x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,7,14,.92)'; x.lineWidth = 3.5;
      x.fillStyle = tight && (S.battle || S.hostile > .6) ? lc : '#fff'; x.font = F1; x.strokeText(S.name, tx, b.lab[1] + f1); x.fillText(S.name, tx, b.lab[1] + f1);
      if (!tight) { x.font = F2; x.fillStyle = lc; x.strokeText(law(S), tx, b.lab[1] + f1 + f2 + 3); x.fillText(law(S), tx, b.lab[1] + f1 + f2 + 3) }
      x.lineWidth = 2;
      mapItems.push({ x: px, y: py, sys: k });
    }
    x.textAlign = 'center';
    const sel = mapSel && mapSel.sys;
    side.innerHTML = sel ? `<h3>${SYS[sel].name}</h3><p>${SYS[sel].desc}</p><p>${law(SYS[sel])}${SYS[sel].stations[0] ? ' · ' + SYS[sel].stations[0].name : ' · No station'}</p>${sel !== CUR.id ? `<p class="cy">${sysPath(CUR.id, sel).length - 1} jump${sysPath(CUR.id, sel).length > 2 ? 's' : ''} away</p><button class="btn sm" id="gWp">Plot Route</button><button class="btn am sm" id="gAp">Autopilot</button>` : '<p class="cy">You are here.</p>'}` : '<h3>Sector</h3><p>Systems linked by jump gates. Dashed purple lines are jump holes you have found. Tap one to plot a route.</p>';
    const go = (ap) => { const S = SYS[sel]; const dest = S.stations[0] ? S.stations[0].pos.clone().add(V3(0, 0, 420)) : V3(0, 0, -2000); GAME.wp = { sys: sel, pos: dest, label: S.stations[0] ? S.stations[0].name : S.name, kind: S.stations[0] ? 'st' : 'pt' }; if (ap) { GAME.ap = true; apHold = 0 } show('map', false); banner(ap ? 'Autopilot' : 'Route Plotted', SYS[sel].name) };
    const a = $('gWp'), b = $('gAp'); if (a) a.onclick = () => go(false); if (b) b.onclick = () => go(true);
  }
}

// ================= pause, settings, controls, credits =================
function openPause() {
  if (GAME.mode === 'title') return;
  GAME.paused = true; show('pause', true);
  const B = $('pzBody');
  B.innerHTML = `<button class="btn" id="pRes">Resume</button><button class="btn alt" id="pSet">Settings</button><button class="btn alt" id="pHow">Controls</button>${GAME.mode === 'camp' && SAVE.mission ? '<button class="btn alt" id="pAb">Abandon Mission</button>' : ''}<button class="btn red" id="pQuit">${GAME.mode === 'camp' ? 'Save And Quit' : 'Quit Battle'}</button>`;
  $('pRes').onclick = () => { sfx('click', .5); closePause() };
  $('pSet').onclick = () => settingsDlg(); $('pHow').onclick = () => howDlg();
  const ab = $('pAb'); if (ab) ab.onclick = () => { SAVE.mission = null; save(); setObj(); closePause() };
  $('pQuit').onclick = () => { sfx('click', .5); closePause(); toTitle() };
}
function closePause() { GAME.paused = false; show('pause', false) }
$('bPause').onclick = () => { sfx('click', .5); openPause() };
$('hgPause').onclick = () => { sfx('click', .5); openPause() }; // the hangar's own menu button: settings, controls, save and quit
function settingsDlg() {
  if (SAVE.set.assist === undefined) SAVE.set.assist = 1;
  const s = SAVE.set; if (s.chat === undefined) s.chat = 1; const cur = k => k === 'motion' && s.motion === undefined ? (RM() ? 0 : 1) : s[k]; /* Motion follows the device until the player picks, so show what is in effect */
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map((o, i) => `<button data-v="${i}" class="${cur(k) === i ? 'on' : ''}">${o}</button>`).join('')}</div>`;
  const DIFF_HELP = ['Easy: enemies hit softer, miss more and your shields recharge faster.', 'Normal: a fair fight. Enemies aim well and shields recharge at the standard rate.', 'Hard: enemies hit harder, aim better and your shields recharge slower.'];
  dialog('Settings', `<div class="setrow"><span>Difficulty</span>${seg('diff', ['Easy', 'Normal', 'Hard'])}</div>
  <div class="setrow"><span>Music</span><input type="range" min="0" max="1" step=".05" value="${s.music}" data-r="music"></div>
  <div class="setrow"><span>Effects</span><input type="range" min="0" max="1" step=".05" value="${s.sfx}" data-r="sfx"></div>
  <div class="setrow"><span>Steering Sensitivity</span><input type="range" min=".5" max="1.5" step=".05" value="${s.sens}" data-r="sens"></div>
  <div class="setrow"><span>Pitch</span>${seg('invert', ['Normal', 'Inverted'])}</div>

  <div class="setrow"><span>Co-Pilot Chatter</span>${seg('chat', ['Quiet', 'Normal', 'Chatty'])}</div>
  <div class="setrow"><span>Flight Assist</span>${seg('assist', ['Off', 'On'])}</div>
  <div class="setrow"><span>Camera</span>${seg('view', ['Chase', 'Cockpit'])}</div>
  <div class="setrow"><span>Auto Aim</span>${seg('auto', ['Off', 'On'])}</div>
  <div class="setrow"><span>Aim Assist</span>${seg('aim', ['Off', 'On'])}</div>
  <div class="setrow"><span>Screen Shake</span>${seg('shake', ['Off', 'On'])}</div>
  <div class="setrow"><span>Motion</span>${seg('motion', ['Reduced', 'Full'])}</div>
  <div class="setrow"><span>Glow Effects</span>${seg('glow', ['Off', 'On'])}</div>
  ${window.top !== window.self ? '' : '<div class="setrow"><span>Save Backup</span><span style="display:flex;gap:6px"><button class="btn sm alt" id="sExp">Export</button><button class="btn sm alt" id="sImp">Import</button></span></div>'}
  <div class="setrow"><span>Pilot Name</span><input type="text" id="sName" maxlength="16" value="${SAVE.name.replace(/"/g, '')}"></div>
  <p class="mut" id="sDiffH" style="font-size:13px">${DIFF_HELP[s.diff] || DIFF_HELP[1]}</p>`, [['Close', '', () => { SAVE.name = ($('sName') ? $('sName').value.trim() : '') || 'Ace'; save() }]]);
  $('dlgB').querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s[g.dataset.k] = +b.dataset.v; for (const x of g.children) x.classList.toggle('on', x === b); if (g.dataset.k === 'diff' && $('sDiffH')) $('sDiffH').textContent = DIFF_HELP[s.diff] || DIFF_HELP[1]; save(); sfx('click', .4) }));
  $('dlgB').addEventListener('click', () => setTimeout(rmApply, 0));
  $('dlgB').querySelectorAll('[data-r]').forEach(r => r.addEventListener('input', () => { s[r.dataset.r] = +r.value; Music.vol(); save() }));
  const n = $('sName'); n.addEventListener('change', () => { SAVE.name = n.value.trim() || 'Ace'; save() });
  /* save backup (Phase 1): a file you keep, so a cleared browser never costs you a pilot */
  if ($('sExp')) $('sExp').onclick = () => { save(); const b = new Blob([JSON.stringify({ game: 'void-ace', v: 1, at: new Date().toISOString(), save: SAVE })], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `void-ace-${(SAVE.name || 'pilot').replace(/[^\w-]/g, '')}-rank${rankOf()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500); banner('Save Exported', 'Keep the file somewhere safe') };
  if ($('sImp')) $('sImp').onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { try { const j = JSON.parse(await f.files[0].text()); const sv = j && j.game === 'void-ace' ? j.save : null; if (!sv || typeof sv.xp !== 'number') throw 0; localStorage.setItem(SKEY, JSON.stringify(sv)); banner('Save Imported', 'Reloading'); setTimeout(() => location.reload(), 900) } catch (e) { banner('Not A Void Ace Save', 'Pick a file made with Export') } }; f.click() };
}
function howDlg() {
  dialog('Controls', `<div class="kv"><b>Touch</b><span></span></div>
  <p class="mut" style="font-size:14px">Left side: drag to steer. Tap the screen to fire, or keep a finger down for a stream. Tap an enemy to target it and shoot. With Auto Aim on, your guns bend onto the enemy nearest your crosshair and take the shot when you are close enough. Right thumb: Missile (keep the target in your sights until it says Locked), Boost (hold), Evade and Repair. Cruise is top left.</p>
  <div class="kv" style="margin-top:6px"><b>Mouse And Keyboard</b><span></span></div>
  <p class="mut" style="font-size:14px">The mouse cursor steers. Left click or Space: fire. Right click or E: missile. Shift: boost. W/S: throttle. A/D: roll. X: evade. R: repair. T or Tab: next target. Z: cruise engine. F: dock or exit a lane. M: map. V: chase or cockpit view. Esc: pause.</p>
  <div class="kv" style="margin-top:6px"><b>Controller</b><span></span></div>
  <p class="mut" style="font-size:14px">Left stick steers, right stick rolls. RT fire, LT boost, RB missile, LB target, B evade, X repair, A dock or exit a lane. D-pad right releases the drone swarm, D-pad left targets subsystems. Click the left stick for cruise, click the right stick to switch view. Y or Back map, Start pause. In menus: D-pad or left stick moves the highlight, A selects, B goes back, LB and RB switch tabs, left and right adjust sliders, and the right stick scrolls. PlayStation controllers show their own button symbols.</p>`, [['Close', '']]);
}
function creditsDlg() {
  dialog('Credits', `<p style="font-size:14px"><b>Void Ace</b> is an original game. Gameplay ideas inspired by classic space combat and space trading games.</p>
  <p class="mut" style="font-size:13px"><b>Ships, turrets:</b> Quaternius Ultimate Spaceships and Turret Pack (quaternius.com), CC0.<br><b>Warship reactor, shield generators, hangar doors:</b> "Sci-Fi Nuclear Reactor | Industrial Energy Core" by emaanrazarizvi, "Sci-Fi Shield Generator" by rivetech and "Blastdoor Export" by ttorion, from Sketchfab, CC BY 4.0.<br><b>Cockpit:</b> "Spacefighter Cockpit (Wasp Interdictor)" by Comrade1280, from Sketchfab, CC BY 4.0.<br><b>Reaper, Northstar, Delta, Lancer, Wraith, Corsair:</b> "Death Row Spaceship" by blacknibogamestudio, "Northstar Fighter Ship" by bcfbox, "MAX Delta DL Spaceship" by miru302, "Cool Spaceship With Logo" by forbesandrew602, "Silver Wing" by VertaScan and "Space Ship" by yanix, from Sketchfab, CC BY 4.0, reduced for the game.<br><b>Hull textures:</b> ambientCG MetalPlates013 and Metal032, CC0.<br><b>Sound effects:</b> from the Sonniss GDC game audio bundles (royalty-free): Rescopic Sound, BluezoneCorp, David Dumais, Chupapsound, CB Sounddesign, 344 Audio, Mechanical Wave, InMotionAudio, Justsoundeffects, Doex Studio.; storm thunder from field recordings by Gregor Quendel (CC BY 4.0) and InspectorJ, www.jshaw.co.uk (CC BY 3.0)<br><b>Co-pilot voice:</b> original lines, voiced with Piper TTS and the LibriTTS voice model (CC BY 4.0).<br><b>Music:</b> Tanner Helland (github.com/tannerhelland/free-music), CC BY 4.0: Deeper, From Here, Daybreak, Defiance, Syntheticity, Assault on Mist Castle, Cyaron's Gate, Retribution, Destiny, Dark Knight, Now or Never. "Out There" by yd and "Space Music" by mrpoly (OpenGameArt), CC0. Kevin MacLeod (incompetech.com), CC BY 4.0: Cipher, Shiny Tech.<br><b>Code:</b> three.js (MIT). <b>Fonts:</b> Big Shoulders Display and Big Shoulders Stencil (Patric King), Barlow Semi Condensed (Jeremy Tribby), all SIL OFL.</p>`, [['Close', '']]);
}
$('credits').onclick = () => creditsDlg();
$('tSet').onclick = () => { sfx('click', .5); settingsDlg() };
$('tHow').onclick = () => { sfx('click', .5); howDlg() };
$('tCamp').onclick = () => { unlockAudio(); sfx('click', .5); startMode('camp') };
$('tBattle').onclick = () => { unlockAudio(); sfx('click', .5); startMode('battle') };

// ================= modes =================
function startMode(mode) {
  show('title', false); show('credits', false); for (const id of ['station', 'map', 'pause', 'dlg', 'hgUI']) show(id, false); hangarClose();
  GAME.paused = false; GAME.lane = null; GAME.jump = null; GAME.dock = null; GAME.launchCam = null; GAME.intro = null; GAME.ap = null; GAME.wp = null; tunnel.visible = false;
  const cSys = SAVE.sys && SYS[SAVE.sys] && !SYS[SAVE.sys].battle && SYS[SAVE.sys].stations.length ? SAVE.sys : stationSys(SAVE.st), cSt = SYS[cSys].stations.find(s => s.id === SAVE.st) || SYS[cSys].stations[0];
  loadScreen(mode === 'battle' ? { k: 'Fleet Battle', sys: 'front', s: 'Capital Ship Assault', min: 1.8 }
    : { k: SAVE.started ? 'Continuing Campaign' : 'New Campaign', sys: cSys, s: cSt ? (SAVE.started ? 'Docked At ' : 'Defend ') + cSt.name : '', min: 1.8 }, () => {
    GAME.mode = mode;
    if (mode === 'battle') {
      SAVE_SHIP_BACK = SAVE.ship;
      enterSystem('front'); clearShips(); clearCaps(); GAME.frontWon = 0; startBattle(true);
      const c = GAME.battle.ally; capWorld(c, c.hangar, _v1); spawnPlayer(V3(650, -380, -1600), V3(0, 0, 2600), 110); // off the line between the two warships, where their main beams cross
      show('hud', true); $('ctl').classList.toggle('off', !IS_TOUCH); setStickHome(); setObj();
      battleIntro();
    } else {
      const first = !SAVE.started; SAVE.started = 1; save();
      const sys = SAVE.sys && SYS[SAVE.sys] && !SYS[SAVE.sys].battle && SYS[SAVE.sys].stations.length ? SAVE.sys : stationSys(SAVE.st);
      enterSystem(sys);
      const st = CUR.stations.find(s => s.st.id === SAVE.st) || CUR.stations[0];
      if (first) {
        // first flight: a pirate raid on Haven Station teaches the basics
        STN = st; spawnPlayer(st.dock.clone(), st.dock.clone().add(V3(0, 0, 1000)), 70);
        show('hud', true); $('ctl').classList.toggle('off', !IS_TOUCH); setStickHome();
        GAME.tut = 1; GAME.tutWave = 1; GAME.tutT = 0; const raid = tutRaid(st.dock.clone().add(V3(300, 60, 5200)), 1); for (const r of raid) r.noFight = true; // (Jacob, Dec 13) far out: time to get used to flying before it comes for you
        setObj(); raidIntro(st, raid);
      } else openStation(st);
    }
  });
}
let SAVE_SHIP_BACK = null;
function toTitle() {
  for (const id of ['station', 'map', 'pause', 'dlg', 'hud', 'hgUI']) show(id, false); $('ctl').classList.add('off');
  veilDo(() => { hangarClose(); GAME.docked = false;
    GAME.mode = 'title'; GAME.lane = null; GAME.jump = null; GAME.dock = null; GAME.launchCam = null; GAME.intro = null; cineBars(false); GAME.ap = null; GAME.tut = 0; tunnel.visible = false; $('hyper').classList.remove('on');
    enterSystem('front'); clearShips(); clearCaps(); GAME.frontWon = 0; startBattle(true); GAME.battle.demo = true;
    show('title', true); show('credits', true); Music.set('calm'); GAME.mood = 'calm';
    $('tCamp').textContent = SAVE.started ? 'Continue Campaign' : 'Campaign';
  });
}

// studio tools
if (window.JSSDEV) JSSDEV.setup({
  game: 'Void Ace', logo: '#title h1',
  save: () => { save(); try { $('stCash').textContent = fmt(SAVE.cash) + ' cr' } catch (e) { } },
  reset: () => { GAME.god = false },
  actions: [
    { label: '+ 100,000 cr', run: () => { SAVE.cash += 100000 }, done: 'Added 100,000 credits.' },
    { label: '+ 1,000,000 cr', run: () => { SAVE.cash += 1000000 }, done: 'Added 1,000,000 credits.' },
    { label: 'Unlock All Ships', run: () => { for (const k of SHIP_ORDER) if (!SAVE.owned.includes(k)) SAVE.owned.push(k) }, done: 'Every ship is in your hangar.' },
    { label: 'Unlock All Weapons', run: () => { const w = WS(); for (const k in WPN) if (!w.own[k]) w.own[k] = 1 }, done: 'Every weapon unlocked.' },
    { label: 'Max Upgrades', run: () => { for (const k in SAVE.upg) SAVE.upg[k] = 5; const w = WS(); for (const k in w.own) w.own[k] = 3 }, done: 'Upgrades and weapons maxed.' },
    { label: 'No Damage', toggle: { get: () => !!GAME.god, set: v => { GAME.god = !!v } } },
  ]
});

// ----- Jakey Snakey Control Kit (Dec 10): the touch buttons wear the Void Ace theme: cut-corner glass, cyan edge light, gold Missile -----
// The kit only restyles: every button keeps its id, position, size, handlers and counters
if (window.JSSCTL) JSSCTL.skin({ theme: 'void', buttons: {
  '#bMis': { icon: 'missile', pri: 1 }, '#bBoost': { icon: 'turbo' }, '#bEvade': { icon: 'evade' }, '#bBrake': { icon: 'brake' },
  '#bRep': { icon: 'repair' }, '#bCruise': { icon: 'cruise' } } });
