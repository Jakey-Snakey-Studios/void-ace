/* Test Tools for the test page (Jacob, Dec 13: "What's the point of a test environment if I don't get the resources to test?").
   Added to next/index.html by mkstage.py, never to the public game. A Test Tools button opens a panel to go straight to any of the
   24 systems (hidden ones too), give credits, upgrades, every ship and weapon, switch damage off, and reset the test pilot.
   The test page keeps its own pilot (mkstage.py), copied from the real one on the first visit, so nothing here touches the real save. */
(function () {
  if (/^#qa-/.test(location.hash || '') || navigator.webdriver && !/[?&]kit\b/.test(location.search)) return; // not during tours or automated runs
  function byId(id) { return document.getElementById(id) }
  var N = null, el = null, msgT = 0;
  var css = '#tkBtn{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:2147482000;font:700 14px system-ui;min-height:40px;padding:0 16px;border-radius:10px;border:1px solid #ffd36a;background:#1b1608e6;color:#ffd36a;cursor:pointer}'
    + '#tk{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;background:#000b;font-family:system-ui;color:#eef0f4}'
    + '#tk .p{width:min(94vw,640px);max-height:90vh;overflow:auto;background:#15171c;border:1px solid #ffd36a66;border-radius:14px;padding:16px;box-shadow:0 20px 60px #000}'
    + '#tk h2{margin:0 0 2px;font-size:20px}#tk h3{margin:14px 0 6px;font-size:15px;color:#ffd36a}#tk p{margin:0;font-size:13px;color:#a8adb8}'
    + '#tk .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}#tk button{font:inherit;font-size:14px;min-height:44px;border-radius:9px;border:1px solid #ffffff26;background:#232731;color:#fff;cursor:pointer;padding:4px 8px}'
    + '#tk button.new{border-color:#ffd36a;color:#ffd36a}#tk button.on{background:#2f6b3a;border-color:#5fd17a}#tk .m{min-height:20px;margin-top:10px;font-size:14px;color:#9fe0b0}';
  var NEW = { ashgate: 1, corona: 1, solace: 1, pale: 1, scorch: 1, tarn: 1, lumen: 1, meridian: 1 }; // systems changed by the world expansion
  function say(t) { var m = el && el.querySelector('.m'); if (m) m.textContent = t }
  function persist() { try { N.save() } catch (e) { } }
  function flying() { var P = null; try { P = N.P() } catch (e) { } return P && P.alive && N.GAME.mode === 'camp' && !N.GAME.docked && !N.GAME.launchCam && !N.GAME.intro }
  // get into a ship and out in space the way a player does: campaign, then the station's Launch button
  function launch(then) {
    var G = N.GAME, t0 = performance.now();
    if (G.mode !== 'camp') { var S = N.SV(); if (!S.started) S.started = 1; N.startMode('camp') }
    (function wait() {
      try { N.commsSkip && N.commsSkip() } catch (e) { }
      if (flying()) return then();
      if (G.docked) { var b = byId('stLaunch'); if (b && b.offsetParent !== null) b.click() }
      if (performance.now() - t0 > 25000) return say('Could not launch. Press Launch yourself, then pick the system again');
      setTimeout(wait, 400);
    })();
  }
  function go(k) {
    close(); launch(function () { try { N.commsSkip && N.commsSkip(); N.jumpNow(k); persist() } catch (e) { alert('Jump failed: ' + (e && e.message || e)) } });
  }
  function give(what) {
    var S = N.SV();
    if (what === 'cash') { S.cash += 1000000; say('Added 1,000,000 credits.') }
    if (what === 'upg') { for (var k in S.upg) S.upg[k] = 5; var w = N.WS(); for (var j in w.own) w.own[j] = 3; say('Upgrades and weapons maxed. Dock once to see them fitted.') }
    if (what === 'all') { N.SHIP_ORDER.forEach(function (s) { if (S.owned.indexOf(s) < 0) S.owned.push(s) }); var w2 = N.WS(); for (var x in N.WPN) if (!w2.own[x]) w2.own[x] = 1; say('Every ship and weapon is yours.') }
    if (what === 'xp') { try { N.gainXP(70000) } catch (e) { } say('Top rank.') }
    persist();
  }
  function reset(fresh) {
    if (!confirm(fresh ? 'Start the test page with a brand new pilot?' : 'Throw away the test pilot and copy your real pilot again?')) return;
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf('next:') === 0) localStorage.removeItem(k) } } catch (e) { }
    if (fresh) try { localStorage.setItem('next:fresh', '1') } catch (e) { }
    location.reload();
  }
  function open() {
    N = window.__nl; if (!N) return alert('Still loading. Try again in a moment.');
    close(); el = document.createElement('div'); el.id = 'tk';
    var sys = Object.keys(N.SYS).map(function (k) { return '<button data-sys="' + k + '"' + (NEW[k] ? ' class="new"' : '') + '>' + N.SYS[k].name + '</button>' }).join('');
    var god = !!N.GAME.god;
    el.innerHTML = '<div class="p"><h2>Test Tools</h2><p>Test page only. This pilot is a copy, so nothing here touches your real save. Gold systems have something new.</p>'
      + '<h3>Go To A System</h3><div class="g">' + sys + '</div>'
      + '<h3>Give Me</h3><div class="g"><button data-give="cash">+1,000,000 Credits</button><button data-give="upg">Max Upgrades</button><button data-give="all">Every Ship And Weapon</button><button data-give="xp">Top Rank</button><button data-god="1"' + (god ? ' class="on"' : '') + '>No Damage: ' + (god ? 'On' : 'Off') + '</button></div>'
      + '<h3>Test Pilot</h3><div class="g"><button data-reset="copy">Copy My Real Pilot Again</button><button data-reset="fresh">Start A Fresh Pilot</button><button data-close="1">Close</button></div><div class="m"></div></div>';
    el.addEventListener('click', function (e) {
      var d = e.target.dataset || {};
      if (e.target === el || d.close) return close();
      if (d.sys) return go(d.sys);
      if (d.give) return give(d.give);
      if (d.god) { N.GAME.god = !N.GAME.god; e.target.classList.toggle('on', N.GAME.god); e.target.textContent = 'No Damage: ' + (N.GAME.god ? 'On' : 'Off') }
      if (d.reset) reset(d.reset === 'fresh');
    });
    document.body.appendChild(el);
  }
  function close() { if (el) { el.remove(); el = null } }
  // Jacob: "Unlock the levels and upgrades so I can play the rest". The test pilot starts with everything, once
  (function unlock() {
    var n = window.__nl; if (!n || !n.SV) return setTimeout(unlock, 500);
    N = n; var S = n.SV(); if (S.testKit) return;
    S.cash = Math.max(S.cash || 0, 2000000); for (var k in S.upg) S.upg[k] = 5;
    n.SHIP_ORDER.forEach(function (s) { if (S.owned.indexOf(s) < 0) S.owned.push(s) });
    var w = n.WS(); for (var x in n.WPN) w.own[x] = 3;
    try { n.gainXP(70000) } catch (e) { }
    S.testKit = 1; persist();
  })();
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement('button'); b.id = 'tkBtn'; b.textContent = 'Test Tools'; b.onclick = open;
  (function add() { if (document.body) document.body.appendChild(b); else setTimeout(add, 200) })();
})();
