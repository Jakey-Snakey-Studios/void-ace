# Void Ace: Changelog

Newest first. Plain language: what a player would notice.

## 0.21.0 (Dec 25, 2026; public): Shared Studio Look
Jacob, 25 Dec: "all live." Also takes the Space Fighter interface (0.20.1) and Controller Feel, below, from the test page to the public game.
Jacob: "I want all of our games to share the same design specs, like an engine."
- Continue Campaign works again if you last quit in a system with no station: you start docked at the last station you visited.
- On gaming PCs: contact shadows where parts meet, worn paint and grime on ships and stations, a sharper picture and smoother edges. Phones, tablets and Intel graphics keep the old picture.

## Controller Feel (Dec 24, 2026; test page only)
Jacob, 24 Dec: "Remap the controls and optimise. Trigger shoot, bumpers do whatever." The right trigger already shoots here, so this is feel only.
- Steering and roll use a round dead zone with no jump at its edge and finer control near the centre. The game reads the controller in use, not the first one listed. The controller rumbles on hits.

## 0.20.3 (Dec 21, 2026; public): Pointer Rule

- Public: pointer stays visible on menus; it hides only in play once a controller or light gun is used (Jacob, 21 Dec). The Space Fighter restyle stays on the test page.

## 0.20.2 (Dec 21, 2026; test page only): Pointer Rule

- Pointer stays visible on menus; hides only in play once a controller or light gun is used (Jacob, 21 Dec).

## 0.20.1 (Dec 21, 2026; test page only): Space Fighter Interface

Jacob: "Stage it". The "no yellow" restyle, on top of 0.20.0, for Jacob to judge on the test page. The public game keeps the 0.20.0 look.

- One accent: ice cyan replaces every yellow in menus, the HUD and the map. Panels are deep navy glass. Orange and red are kept for caution and danger only.
- Hazard stripes are gone, replaced by thin HUD rails. Launch and Dock are lit cyan plates.
- Radar (redrawn in 0.20.0) recoloured to match: navy plate, cyan rim and ticks.
- Fix: opening the station panel no longer shifts the whole screen 58 px sideways.
- Left warm on purpose: Legendary loot colour, comms voice colours, the Junk Dealer's radio.

## 0.20.0 (Dec 21, 2026; public): Release Candidate

Jacob: "Finish Void Ace ... all the game modes and features polished and ready to ship as done. Ship upgrades and graphics textures need to be finished."

- Upgrade parts on all 17 ships, seated on the hull. A new placement tool casts rays at each hull to find the wing underside, the spine and the engine bells, so the laser pods hang flush under the wings, the missiles sit against the wing roots and the nozzles are set 75% into the engine housings. Checked in renders of every ship. The Wraith keeps its flat stealth vents (no nozzles), and the Zenith's missiles sit on the body, not its ring. Armour, Shield and Cargo still change the numbers only, as agreed on Dec 20.
- Hull plating finish, the one change of the second half: the fine plating bump on the older hulls is down from .35 to .15 (.10 on capped quality), so they read like the Sketchfab ships under lights. Compared in renders at .35, .15 and .06.
- The 0.19.x test textures (fx atlas, Spitfire hull and the texture set kept apart for the test page) are now the game's textures. The old copies stay until 1.0 is public, because the live page still reads them.
- Tarn storm lightning (found making the 0.13 clip reel). Each strike is a real bolt now: a bright core with a glow around it, jagged, with a fork, turning to face the camera. From inside a cell, the cloud flash is a third as bright, so the bolt shows and the screen no longer whites out.
- Meridian shipyard slips are built from a real truss model ("Truss Structure" by JanoschR, Sketchfab, CC BY), upper and lower frames around each slip. Tarn's gas skimmers are a real tanker ("Helios Class Cargo Ship" by Planetrix23, Sketchfab, CC BY), 60 m long. Both are credited in CREDITS.md.
- Factions you can read at a glance (Batch 4). Harrow's pirates are Red Fang mercenaries (red Spitfires, Zeniths and Insurgents with Reapers; "Red Fang Mercenaries Inbound") at encounters, nests and base defences. Vigil's raiders are Dominion scouts (Wraiths with a red Zenith; "Dominion Scouts Inbound").
- Radar in the Flight Deck look: dark plate, off-white rim, deck-yellow ticks, stations and gates in deck yellow, enemies red, allies cyan. The cockpit screens were already in it.
- Shipyard and Hangar arrows drawn as sharp shapes. The stencil font has no arrow glyphs, so they showed cut off.
- Title screen (laptop: "close-up ships looked blocky"). The camera was following fighters as they launched beside a warship and sat against its hull: the stretched plating and deck markings were the blocky look. It now follows a fighter clear of every warship hull, with another ship nearby, cuts away if it comes within 60 m of a hull, and frames the ship a little closer.
- Launch from the hangar before any station was opened threw an error and left you stuck (found by the 24-system QA tour). It now launches from the system's station.
- On a computer the automatic quality step no longer switches the glow off during a fight, a warship attack or a battle. It waits until the fight is over.
- Tools: build script line endings fixed; the memory check skips the loading-picture folder.
- QA: the 24-system tour, all 21 story chapters and the Showcase attract mode ran with no errors. Shader, galaxy, voice, map, story and market checks pass.
- Speed pass (Dec 21): no more freezes in the first minute of a fight. The cockpit used to load 6 seconds into play and build its shaders on the spot (a 0.13-0.2 s freeze); it now loads behind the startup loading screen and builds them in the background. The missile shader used to be built on the first launch (another 0.1-0.15 s); every warm-up now includes a stand-in missile, drawn out of sight for 3 s so the graphics driver finishes it too. Fleet Battle at 1920x1080 (125% sharpness) on the RTX laptop: worst frame 204 ms before; after, no shader builds or texture uploads during the fight, worst frame 0-118 ms across 3 runs (the GPU was shared with other tests); typical frame 5.8-6.4 ms (about 155-170 fps).

## 0.19.6 (Dec 20, 2026; test page)

- Deeper skies ("deep nebula backdrop with planets"). Every system's nebula is repainted with the method of the open-source BinaryConstruct Skybox Editor (MIT, credited): twisting, folded gas clouds with bright filaments running through them, dark dust lanes across the band, and wide empty reaches of deep space between the clouds. Stars are round points in real star colours, from red dwarfs to blue giants, thicker along the band. Veil and Solace, the nebula systems, stay full of gas.
- A gas giant on the skyline for scale ("a gas giant with rim glow"). Systems whose own planet is not a gas giant now have a huge banded one far off, about a quarter of the screen tall, with its air glowing along the edge and blazing when the sun is behind it. Systems that already have a gas giant get a distant ice world instead. Each has a small moon beside it. They stay put at the edge of the sky however far you fly, and everything in the system passes in front of them.
- The near gas giants (Cinder, Veil, Front and the others) have a stronger rim glow too.
- Rim-lit asteroids ("one key light plus edge highlight"): the sun stays the one light on the rocks, and their outlines catch a thin edge of sunlight, all the way round when the sun is behind them, so the fields read as shapes against the nebula.
- Frame rate on the RTX laptop at 1920x1080: unchanged (uncapped: 165 fps in Haven, Veil, Hollow and Solace and about 150 in Cinder, as in 0.19.5; the 60 fps cap holds).
- Lancer upgrades rebuilt from real models (style frame approved Dec 20). Laser Cannons hang a heavy laser pod under each wing root, Missile Rack a missile under each wingtip, Engines a gunmetal nozzle on each engine; pods and missiles grow at levels 3 and 5. Parts are Sketchfab models (heavy laser by SUrquh613, missile by robnewman76, thruster by geo-web, all CC BY) in `models/ship_parts.glb`, placed at spots measured on the Lancer in Blender. Other ships show no parts until their spots are picked.
- Lancer Armour, Shield and Cargo parts (Jacob: "Yes, add them"). Armour Plating lays a plated panel flat on each wing from level 2 (bigger from 4), Shield Generator puts a shield unit on the spine (bigger at 3 and 5), Cargo Hold hangs a cargo case on the belly from level 2 (longer from 4). Sketchfab models by drone86c, mmkh and ul1tka (CC BY). All six upgrades now show on the Lancer.
- Upgrade parts on every player ship (Jacob: "Yes, roll out"). The other 16 ships got their own spots, found by a Blender script (widest wing station, hull surface under and over it, spine and belly), checked in renders and fixed by hand where needed (Wraith plates moved forward, Reaper missiles moved inboard). Engine nozzles match each engine's width but never grow into long cans.
- Upgrade parts back to the Lancer only (Jacob, on the Striker: "what are all these chunky things on this ship?"). The automatic spots put oversized parts on other ships; each ship comes back once it is checked in the game.
- Subtler upgrades ("they need to be more subtle, not giant objects added to the ship to make it look weird"; Jacob approved the style frame). On the Lancer the laser pods and missiles are about half the size, tucked under the wings, plus the engine nozzles; Armour, Shield and Cargo no longer add any object to the hull.
- D.E.N.I.S.E. taken out ("imm starting to get sick of denise" ... "take it out"): no in-flight remarks, no drone-swarm calls, no lines in the story scenes (the rest of each scene still plays), no Co-Pilot setting and no codex entry, and her 125 MB voice file is no longer downloaded. Everything she announced already shows as a banner or warning.
- Controller A exits a lane again ("cant exit lane with A on controller"): the pad was not read at all during lane travel.
- Distant gun lights calmed down ("so many light effects going off that don't look right on the items in the distance"). The cyan glow a warship or station gun shows while charging its beam used to grow with distance (a gun 3 km off lit a 90 m ball) and flicker at random every frame. It now keeps its real size, shimmers steadily and fades past 1.2 km. A gun charging at you still shows the big glow as your warning.
- Planets pull you in ("play a warning when getting to close to planets, and then when you get to close make the planet destroy you by pulling you into it"). Inside 1.28 planet radii an alarm sounds and the HUD flashes PLANET PROXIMITY, faster the closer you get. Inside 1.12 radii gravity takes the ship: the controls go, the nose drops, the camera pulls up and back to watch, the hull heats into a white-hot plasma sheath with a fire trail, it breaks up in the air and is gone before the ground. Death and respawn work as for any other death. AI ships still level off above the air. The Solace gate in Aurora sat 1.15 radii from its planet, so it was moved out to 1.46.
- Bigger, livelier warship deaths ("more dynamic and epic space explosion. It was good at one point but it changed"). Each blast in the death cascade is now a layered warship blast (white-hot core, fire in mixed oranges and deep reds, dark soot rolling out behind, spark streaks, burning streamers flung clear, a travelling shock shell) instead of a scaled-up fighter boom whose grey smoke read as flat discs. Hull wounds vent bigger fire for longer. The reactor blast no longer whites out the whole screen; it adds dozens of burning streamers, soot and a big shock shell, and the two halves keep blowing apart with aftershocks for about 4 s. Victory now waits for the blast to play out (7 s after it, was 3.5). The shock shells are compiled at load, so the first blast no longer stalls a frame.

## 0.19.5 (Dec 20, 2026; test page)

- Aiming ("weapon fire doesn't feel like it aligns with the aiming"). Gun range stays 600 m; range was not the cause.
  - Every shot now goes where the gun reticle is. The Dec 12 deliberate misses (about one shot in five streaking past the hull) are gone.
  - When the reticle locks on, it gets four ticks around it and a brighter line from the crosshair, so it is clear that the shots go there, not to the big crosshair.
  - Mouse aim with nothing locked: shots meet the pointer 540 m out. They used to aim at 650 m, past the 600 m where they vanish, so they never reached it.
  - Lead marker maths: it now works out exactly where a shot meets the target (the intercept idea from the open-source game Endless Sky, rebuilt in our own code) and uses each gun's own shot speed. The old guess fell behind targets crossing your nose and over-led with the fast guns: in a simulation it missed crossing fighters by 6 to 33 m; the new maths stays under 1 m. In play against jinking fighters: Pulse Laser 74% hits (was 71%), Mass Driver 63% (was 56%).

- Upgrade parts taken off the ships ("just a bunch of blocks and floating gun assets that don't look good"). The Dec 13 home-made parts kit no longer shows on any hull, in flight, the hangar or the Shipyard. Upgrades still work. They come back built from real models, one ship first as a style frame.

## 0.19.4 (Dec 20, 2026; public)

- Mouse pointer hides once a controller or light gun is used; moving the mouse brings it back.

## 0.19.3 (Dec 20, 2026; public)

- Warship weak points are real models now ("make sure they are all real assets and not the low poly ones we placed"). The guns were already Sketchfab models; the last three stand-ins are replaced:
  - Reactor: "Sci-Fi Nuclear Reactor | Industrial Energy Core" by emaanrazarizvi, its core recoloured from green to reactor orange. It still throbs when exposed.
  - Shield generators: "Sci-Fi Shield Generator" by rivetech, turning slowly with a pulsing blue core (was a Quaternius kitbash).
  - Hangar: an armoured blast door, "Blastdoor Export" by ttorion (was a glowing panel).
- Reactor spots: on the Requiem and AshWar the reactor sat in a nozzle mouth, and on the other hulls it sat over or beside an engine. Each hull now has its own spot, clear of the engines.
- Engines ("these engines seem out of alignment with the models"): every glow was re-measured from a depth map of each stern and now sits centred in its nozzle at the nozzle mouth. Before, all of them sat at one depth: the Requiem's were about 10 m behind its nozzles and the Imperial's 10 to 40 m behind its hull, so seen from the side they floated loose. The pirate carrier's two lower pods get the glows they were missing. The Imperial's flat stern now has real engine collars from the ship kit, three a side on the flat face of each block and clear of its raised bars ("those bars should not be over the engines").

## 0.19.2 (Dec 20, 2026; public)

Controller fixes ("void ace was mostly great but I couldn't fire the nanites"):
- D-pad right releases the nanite drone swarm in a Fleet Battle. It had a keyboard key (H) and a touch button, but no controller button.
- D-pad left cycles warship subsystem targets (the B key), which also had no controller button.
- With a controller in hand, the swarm meter says "Release Drones (D-Pad ▶)" instead of naming the H key, and the controls help lists both buttons.

## 0.19.1 (Dec 20, 2026; public)

- Boost ("increase the amount of boost and its speed, more punchy in combat"): your boost now reaches 2.15x top speed (was 1.7x), gets there in about a quarter of a second (was about a second), runs about 5.3 s on a full tank (was 3.6 s) and refills a little faster. The view widens quickly and the camera kicks as it fires. Enemy fighters keep the old boost.
- Cockpit view: switching to it no longer pauses the game. The cockpit's two cabin lights were added and removed on each switch, which made every material in the scene rebuild; they now stay in place, dimmed to zero in chase view. The cockpit also loads quietly 6 s into play instead of on the first switch.

## 0.19.0 (Dec 19, 2026; public)

Reasons to fly between fights (Batch 3):
- Every station's job board now posts a Supply Run for what that station needs, in its own words: Lumen's clinics want medicine, Fort Bastion buys weapons for the garrison, Tarn needs engine spares after the storms, Rustmarket melts down scrap. The card says where the goods are cheapest and how many jumps away. Buy them, bring them, dock: it pays well above market.
- Hauling jobs: a load of something the station makes, for a station one to four jumps away that wants it. The freight fills part of your hold until you dock there, and the job is refused if your hold is too full.
- Mining contracts now ask for an ore that this system's own asteroid fields hold, and name the field.
- Rare-goods runs at five stations (from Rank 2): Glacier Honey from Lumen, Storm Glass from Tarn, Promenade Silk from Halcyon, Lantern Pearls from Lantern Deep and a prototype drive core from Meridian. Flight time is on the clock (docked time does not count), late delivery pays half, and once per system on the way a pack that heard about the cargo may come looking.
- A station's supply run and any rare run always show on its board.

Events no longer pile up ("events keep happening too close together or overlap... let events end, add a timer"):
- One rule for every random encounter, event, station raid, pirate nest and job hail: nothing new starts while a fight or an event is on (fighters or missiles on you, a raid, an event, a warship within 7 km), and after it all ends there are 90 seconds of quiet before the next one. The quiet used to start when an encounter began, so a long fight used it all up.
- A freighter's job hail only looked for fighters close by, so it could pop up in the middle of a warship fight. Now it waits for the quiet, and if a fight starts while the freighter is still talking, the job offer is held until the shooting stops.

Fixes:
- Metal hull finishes threw an error since 0.12.8 (a note in the code swallowed a line). They apply again.
- Mission lines no longer say "Travel to the The Brink system".

## 0.18.1 (Dec 19, 2026; public)

Warship weak points out in the open ("Make sure the soft points that need to be destroyed are all exposed and not hidden behind something"):
- Every gun, generator and reactor on all four warship hulls was checked from 400 directions with the game's own line-of-sight test. Most were clear, but some sat in trenches or behind the superstructure: the rear deck flak guns on every hull, one pirate deck gun, the Ash Fleet warship's reactor (tucked between its engines) and several guns on its narrow spine, and the Dreadnought's main beam and belly guns.
- Those were moved to open spots found by searching the real hull, kept apart from each other. Every weak point on every warship can now be seen and shot from at least 91% of the directions on its open side (it was as low as 46%).

## 0.18.0 (Dec 19, 2026; public)

Warships ("When the shields drop make the entire ship take damage to the hull. Nice and easy. Make it flashy" and "The turrets are ugly, are you using the weapon assets we have"):
- While a warship's shields are down, overloaded or with every generator shot off, every hit anywhere on it goes to the hull, guns and generators included. The boss bar says "Shields Down · Every Hit Counts".
- The shield collapse is a show: the bubble flares and bursts outward, a cyan shockwave sweeps off the ship, a chain of explosions runs the length of the hull with fires left burning, the hull flashes, the screen shakes and the hull loses 5%. Hits on the bare hull flare brighter while it is open.
- Warship guns are now the Sketchfab weapons from the studio library that the stations already use, replacing the blocky Quaternius turrets: railgun cannons on the decks (they recoil and fire from the real barrel, with a muzzle flash), the railgun emplacement for the beam cannons, and the rotary point-defence gun for the flak.

## 0.17.0 (Dec 19, 2026; public)

Warship fights reworked as arcade boss fights ("I couldn't kill the pirate capital ship. The hull wouldn't go down ... Take some cues from Japanese arcade shooters with giant bosses like Armored Core"):
- Why the hull wouldn't go down: about half of the shots aimed at a warship's hull slipped through to the guns and generators near them, and breaking a gun never touched the hull. A pirate carrier also had the same 12,000-point hull as the Frontline flagship, which is meant to be fought with the Resolute's beams helping.
- Every hit on a gun, generator or the hangar now also wears the hull down, and shooting a part off takes a set bite out of it (3% for a turret, 4% for a generator, 6% for the main beam cannon). Breaking every part takes a carrier to about a quarter of its hull.
- Your shots only fly past the hull to a part you can actually see from where you are. Everything else hits the plating.
- Hulls are sized per ship: Pirate Carrier 6,500, Dominion and Ash Fleet warships 8,000, Dominion Dreadnought 10,000 (the Frontline flagship keeps 12,000).
- Boss bar: the warship you are fighting gets a life bar under the objective with its name, the hull with a white damage trail, the 50% mark where the reactor opens, its shield state and overload meter, and how many guns are still standing.
- Breaking a part flashes the hull, drops the game into slow motion for a split second, shakes the screen and puts a "Break" call over the wreck with the hull it cost.
- Desperation phase: once the hull is below half, the stern armour blows open over the reactor, the reactor throbs, and the guns still standing fire about a third faster.
- Warship hulls look better up close: panel seams at two sizes (about 2 m and 8 m) are cut into the plating over the painted hull, instead of one blurry paint sheet stretched over 600 m.
- Fixed: killing a flak gun or beam said "undefined destroyed".

## 0.16.0 (Dec 19, 2026; public)

Everything from the test page goes public in this update: the Flight Deck menus, the Sell All fix and the Systems button removal (0.14.0), the Drilling Laser changes (0.14.1), radar static and the longer weapon range (0.14.2), shield overload (0.14.3) and loading screens (0.15.0). The public game was still on 0.13.6, which is why those changes seemed not to have happened. New in this update:

Cockpit overhaul ("Cockpit needs a hard overhaul. I want more detail and I want it to be as nice as the rest of this game"):
- The cockpit view is a new, fully modelled fighter cockpit: a painted, weathered tub with side consoles, vents, cabling, a canopy frame, throttle, stick and three screens. It replaces the old one made of plain blocks. Model: "Spacefighter Cockpit (Wasp Interdictor)" by Comrade1280 (Sketchfab, CC BY 4.0).
- The three screens are live. Left: shield, hull and boost bars and your missile count, with the hull flashing when it is low. Right: a sweeping radar with stations, warships and fighters, and your target's name, range and lock. Centre: your speed, the drive state (Thrust, Boost, Spooling, Cruise, Lane), the throttle and the system name.
- The stick moves with your steering and the throttle lever with your throttle and boost.
- A dim cabin light and screen glow, so the cockpit still reads with the sun behind you.
- The cockpit loads the first time you switch to cockpit view, so it costs nothing if you always fly in chase view.

Fixes:
- D.E.N.I.S.E. lines too long for the subtitle box are now shown as a run of captions, split at the ends of sentences and timed to her voice, so nothing is cut off. The same goes for radio calls.
- Storms: the lightning in ion storms and Tarn's storm cells played the same explosion sound about once a second, more often with several cells near, so it sounded like one noise repeating. It now plays four real thunder recordings, never the same one twice running, and no more than one every 2.5 seconds. Skimming the edge of a Tarn storm cell no longer flips the Storm Lane banner and click on and off.

## 0.15.0 (Dec 19, 2026; test page)

Loading screens ("Here needs to be loading screens"):
- Jumping, docking, launching, starting the campaign or a Fleet Battle, and respawning no longer cut to black while the next place is built. A loading screen shows where you are going: the system as the game draws it, its name, what it is, and a tip.
- Each of the 24 systems has its own picture, shot inside the game from beside its station (or its pirate fortress or jump gate) looking at its planet.
- Under the name: whether the system is Patrolled, Lawless, Uncharted or a Warzone, how many stations it has, and whether there is a pirate base or a jump hole. A system you have never visited says First Visit.
- The bottom line is a Pilot Tip, or Local Intel in a system with something special waiting (Ashgate's mines, Corona's flares, Solace's sanctuary, Tarn's storms, the Pale's dead fleet, the fortress in Black Hollow, the Fleet Battle).
- Screens: Jumping To (or Through The Jump Hole To), Docking At, Launching From, Continuing Campaign or New Campaign, Fleet Battle, and Escape Pod Recovered.
- Nothing moves while a loading screen is up, so no one can shoot you while you can't see. The picture drifts and the bar fills even while the game is busy building the system.
- The first loading screen, when the game starts, now sits over Haven.

## 0.13.6 (Dec 18, 2026)
- On the iPad played from the Home Screen, the game no longer runs past the bottom of the screen. The Home Screen fix from Dec 16 (stretch to the full screen height, made for the iPhone's black strip) now runs on phones only; on the iPad it pushed the bottom controls off the screen and made the HUD jump. Same fix as Crumple Zone 0.9.19, which Jacob confirmed on the iPad.

## 0.13.5 (Dec 16, 2026; public and test page)
- Fills the whole iPhone screen when played from the Home Screen. Newer iOS left a black strip along the bottom that could hide bottom buttons; the game now stretches to the full screen height (the fix Storm Talon got on Dec 13, now in every studio game).
- After turning the phone, full-screen layers no longer keep the height from the other way round (which pushed menus and the turn card's message off the screen).
- The Turn Your Phone card clears promptly after you turn the phone, and looks again once the turn settles, so it can't hang around when iOS reports the old screen size for a moment.

## 0.14.3 (Dec 16, 2026; test page)

Shield overload ("Shield generators are hard to kill, can you suggest other ways to disable the ship that is fun and keeps the player moving but lands hits faster?"; Jacob picked overloading the shield, with a bit of strafing runs):
- Every shot that hits a warship's shield bubble builds heat, shown on a Shield Overload meter under your reticle whenever a shielded warship or pirate base is within about 2.5 km. Fill it and the shields collapse for 12 seconds: the hull takes full damage (not 20%), and every gun, hangar and generator on it can be hit. The meter turns cyan and counts down, then the shields come back up and you can overload them again.
- Close passes pay: hits from within 350 m build heat twice as fast ("Close Range x2" on the meter), and generators take 50% more damage from there.
- Generators still matter: each one destroyed makes the shields overload 50% faster and stay down 3 seconds longer, and destroying them all drops the shields for good, as before.
- Heat bleeds away slowly if you stop shooting for 2 seconds. In a Hornet it takes about 10 seconds of steady fire from range, or about 5 from close in, to overload the Tyrant.
- Pirate bases work the same way: shots on the red bubble (or on the sealed core) build heat, and an overload opens the core for 12 seconds.
- The Fleet Battle objective and hints now say "Overload the shields with fire, or destroy the generators".

## 0.14.2 (Dec 16, 2026; test page)

- Radar static instead of a radar jam ("Remove the radar jam and replace it with periodic radar static that lasts a few seconds. Still provide radar"): inside an ion storm or a Tarn storm cell the radar keeps showing every contact. Every 6 to 10 seconds a burst of static and rolling bands washes over it for 2 to 3 seconds, with the contacts flickering faintly underneath, and a few specks of snow stay on it the rest of the time. The storm banners say "radar static" now.
- Every weapon reaches 200 m further ("Add 200m of range on all weapons"): guns 400 to 600 m (for you and the fighters alike; the Auto-Turret and Auto Aim follow), missile lock 1 to 1.2 km, enemy missile launches 900 m to 1.1 km, missiles, swarm rockets and torpedoes fly long enough to cover the extra distance, and the Drilling Laser 1 to 1.2 km.

## 0.14.1 (Dec 16, 2026; test page)

Jacob's notes on the Drilling Laser:
- It cuts asteroids 50% faster ("needs to blow up asteroids a little quicker"): 120 damage a second instead of 80, and still doubled or more with the Mining Laser fitted.
- It comes out of your ship ("it's not attached to the ship when it fires"): the beam used to start between the guns as a wide open tube, which from the chase camera looked like it began in space ahead of the nose. It now starts at the tip of the nose with a yellow muzzle flare on it, and narrows into the beam.
- It looks like the capital ships' beams, but snakes ("can we make the beam wavy like the capital ship beams? But instant fire"): it is drawn by the same rippling energy strip as the warship beams, in hot yellow, and the strip waves from side to side along its length. It still fires the moment a rock is under the reticle, with no charge-up.

## 0.14.0 (Dec 15, 2026; test page)

Jacob's notes after playing 0.13.4 ("amazing"):
- Capital ship fights run smoothly ("hard freezes and stutters during capital ship fight"). Three causes, all fixed:
  - A real freeze: once a warship died, its fighters turned to flee with a speed limit stored under the same name the game uses for "part of a warship". With one of them targeted, the game threw an error every frame and skipped the rest of the frame until the target changed.
  - Every kill's shockwave ring (and every volatile asteroid blast) made a brand-new material and threw it away half a second later, so the graphics chip dropped and rebuilt that shader again and again in a busy fight. They now come from a small reused pool.
  - A warship breaking in two made cut-away copies of its hull materials, and the ring of its blast, at the moment of the biggest explosion in the game: new shaders built mid-blast. They are now made when the warship appears and drawn once unseen, so the break-up only swaps them in. Checked by counting the shaders built during a whole Fleet Battle, from first shot to break-up: none after the start.
- Pirate bases ("couldn't get through shields of pirate station"): the shield generators had no markers, so all you saw was a red bubble. Within 2.5 km each generator is now marked like a warship's (name, distance and health; an arrow when off screen), then the core, turrets and hangars once the shield drops. Shots that grazed the bubble on the way to a generator or turret used to splash off (2 shots in 46 reached a turret on the Black Hollow Fortress); a shot aimed at an exposed part now passes the bubble. The core still needs the generators down first.
- Random encounters are spread out: pirate packs, events (distress calls, convoys, derelicts, storms, warships) and station raids no longer start while another one is going on or hostiles are close, and the next one waits at least 100 seconds after one starts (60 after an event ends). Each timer also runs about half as often.
- Selling ("all doesn't mean all, and it keeps partially selling on each click"): stations paid out of a 40,000 cr chest that refilled slowly, so Sell All stopped when it ran dry. The chest is gone. Sell All (per item) and Sell Everything sell the lot in one click, at the same 25% of value (more with Barter).
- The Systems button, tab and hangar sign are gone (they only described the built-in repair, shields and tail gun).
- A hard makeover for the menus and HUD, called Flight Deck: the carrier's hangar instead of neon glass. Big Shoulders stencil type for the logo, Big Shoulders Display for headings and buttons, Barlow Semi Condensed for text; painted graphite panels with square corners; deck yellow for actions and money, signal red for danger, cyan only for shields and progress; yellow and black hazard striping on panel tops and the main buttons; the hangar's section signs painted deck yellow.

## 0.13.4 (Dec 15, 2026; public)

- Faster download. The 3D ships, stations, turrets and hangar now ship compressed (Draco), so the models take 12.4 MB instead of 30.4 MB. They look the same: every model was rendered before and after and compared, with no visible difference. Graphics memory on the iPad is unchanged.

## 0.13.3 (Dec 14, 2026; public)

- Asteroids look like rock (Jacob: "asteroids, they need to look a little more rock like"). They wore a painted dot pattern and the hull plating's bump map, so they read as metal or gem. Now:
  - Real stone on every side (ambientCG Gravel043), with no stretching or seams, plus big fissures and cracks from a second, larger stone layer (ambientCG Ground031).
  - Rougher shapes: broken-off flat faces, impact dents with a slight rim, and ridges, with darker hollows.
  - Same triangle count as before, so no cost on the iPad.

## 0.13.2 (Dec 14, 2026; public)

Jacob's notes after flying 0.13.1:
- Drilling Laser ("Autofire didn't feel like working on the asteroids"): point your nose at an asteroid or chunk within 1 km and a yellow beam locks on by itself and cuts it apart. It works only on asteroids, never ships, and holds off while your guns fire or an enemy is under the reticle. The Mining Laser makes it cut faster.
- Engines glow softer: your own flames and trails burn at about half the light, other ships a little softer.
- A ship you turned on the hangar pad now swings back and launches nose first, instead of flying out sideways.

## 0.12.5 hotfix (Dec 13, 2026; public)

- Fixed a freeze: with a warship part (generator, turret, beam, hangar) targeted below a quarter health, a D.E.N.I.S.E. check threw an error every frame and the rest of the frame was skipped. Found while testing 0.12.6. Only this one line changed in the public game.

## 0.13.1 (Dec 13, 2026; public)

World expansion, batch 2: five more systems with something of their own, built from models already in the game.
- The Pale: the lost survey fleet's hulks can be stripped. Slow down beside one (an amber beacon marks each) and hold for four seconds. Each gives rich salvage and one entry of the fleet's last survey log, eight in all, kept in your save.
- Scorch: Scrapjaw salvage gangs are cutting up wrecks in the Cinderslag (sparks fly off the hulls). Come close and they fight for their claim. Drive them off and the wreck is yours to strip.
- Tarn: fuel skimmers dive into the gas giant and climb back out, and storm cells hang along their route. Inside one: lightning, no shield recharge and scrambled radar, and strikes that leave ion crystals behind.
- Lumen: the Hailstone Ring and the Rime Shoal are ice now, glittering in the pale sun.
- Meridian: two Resolute-class cruisers sit in dry docks off the shipyard, one finished and one half built, with welders working on both. You can't fly through them.

## 0.13.0 (Dec 13, 2026; public)

World expansion, batch 1: systems you can feel (Jacob: "expand the feel of the game now that gameplay and graphics are good"). Most of the 24 systems were a sky, a station and a market, and their descriptions promised things you never met. Three now play the way they read:
- Ashgate ("No station, no law, just mines"): 72 Dominion proximity mines round both gates. A red glow marks each one at any range; one near you blinks and beeps as it arms, then blows (about 70 damage at 50 m, more up close). Shoot them from range to clear a path. Dominion ships carry the codes, so they never set one off.
- Corona ("A giant white star that fills half the sky"): solar flares every 70 to 110 seconds. A 10-second countdown tells you whether you're in cover; then five seconds of white light strip the shields from anything in the open, then hull. Put an asteroid, the station or the planet between you and the star and you're untouched. In testing, a ship in the open lost all its shields and 15% of its hull; one behind a rock lost nothing.
- Solace ("weapons stay cold here"): a ring of 32 green buoys 4.5 km round the sanctuary. Inside it your guns and missiles are locked (Weapons Cold shows when you try), and enemy ships break off their attack.
- The rest of the world plan (more system signatures, jobs that fit each system, factions you can read at a glance) is in the backlog.

## 0.12.11 (Dec 13, 2026; public)

- Targeting only what you can see (Jacob: "I only want to take shots and have locks on targets available to me from my angle, not have to shoot through the ship"):
  - A warship part that slips behind the hull stops being your target after 0.4 s out of sight, and a missile lock can't build on it; the reticle moves to a part you can see.
  - A part mounted on the far face of the hull can't be targeted even through a gap in the plating.
  - Fixed: on the Ash Fleet warship nothing could be targeted from most angles. The quick hull check used rough spheres that swallowed its deck guns; it now skips the sphere a part sits in and lets the real hull decide.
  - Tested from six sides of all four enemy warship types: no part behind the hull is targetable from any side.
- Hull hits on your own ship (Jacob's screenshot): the impact light sat on the hull and washed the whole ship white-gold for a moment. On your ship it's now lifted off the hull and dimmed, and the fire puff is smaller, so a hit is a spark, not a white-out.
- Warship windows fade out when you fly close over a deck, so they no longer grow into pale squares.

## 0.12.10 (Dec 13, 2026; public)

- Capital battle glare fixed (Jacob: "same extra shine in the same places"). Measured with the glow on, frame by frame: the white sheets on the Resolute's deck as the battle opens, and the white strip on the Striker's right wing in flight, were the sun's highlight on flat panels (and on the fighters' clear coat), which the glow then spread. Switching the sun off removed all of it; hull colour, reflections and the other lights made no difference. Every surface's direct highlight is now capped, so it still shows as a sheen and never blows out. The white on the Resolute in the opening shot went from about 7,200 pixels to none, and the wing strip from about 300 to none.

## 0.12.9 (Dec 13, 2026; public)

- Upgrades show on your ship (Jacob: "can blender enhance the upgrades"). A small kit of parts built in Blender bolts onto whichever ship you fly, and each upgrade level adds more:
  - Laser Cannons: barrel shrouds over the wing guns, bigger from level 3, a twin heavy cannon at level 5.
  - Missile Rack: a pylon under each side with one missile, two from level 3, three at level 5.
  - Armour Plating: bolted plates on the flanks from level 2, a nose plate from 4, a spine plate at 5.
  - Engines: glowing nozzle collars from level 1, booster pods on the flanks from 4.
  - Shield Generator: a glowing emitter on the spine, wing emitters from level 3, brighter every level.
  - Cargo Hold: a belly pod from level 2, two from 4.
  - Every part is placed where a ray finds the real hull, so it fits all 17 ships. Painted parts take the ship's own colour and your paint finish. You see them in the hangar, the Shipyard, and in flight, and they appear the moment you buy an upgrade.

- One finish for the whole fleet (Jacob: "All the ships need a texture and shading pass to make sure they are all the same"):
  - Every fighter now carries the same hull detail: panel seams, slightly different tone from panel to panel, and gloss that varies between panels. It comes from one tile baked in Blender, laid on at the same size in metres on every hull, and fades out at a distance so far ships never shimmer.
  - Brightness balanced across the 17 ships, measured from renders under the same light. Before, the brightest ship was 3.4 times the darkest; now most sit in one band and paint colours still differ. The Wraith stays mirror black on purpose.
  - Gloss on the Sketchfab and Meshy hulls held to the same range as the rest, so no ship looks like plastic or wet paint next to another.

## 0.12.8 (Dec 13, 2026; public)

- Three new warship hulls (Meshy, approved by Jacob): the Dominion flagship Requiem (a long crimson dagger with four engines), the Ash Fleet drone warship (a black ribbed carapace with ember glow) and the pirate carrier (a rusty patched freighter with an open hangar mouth). The Requiem chapter fights the real Requiem. A quarter of Dominion warship encounters are now Requiem-class dreadnoughts, including Admiral Kade's Castigator. Ash Fleet and pirate encounters use their own hulls. Each hull is 40k triangles with 1024 px textures (under 1 MB) and loads in the background.
- Shield impacts (Jacob: "some kind of energy barrier effect to show our ship protecting itself and bouncing a bit"): every hit lights the shield up as a hex-cell energy barrier, with a hot spot where the shot struck, a ripple running across it, and the cells glowing around the impact. Your own ship also shows a faint outline of the whole bubble. With your shields down the barrier shows broken: scattered amber cells flicker. Every hit knocks the ship away from the impact (about 10 m/s; it recovers within a second) and nudges the camera.
- Evade rolls again (Jacob: "we don't roll anymore? I liked the roll just not the jerky camera", then "a couple of spins to look like an actual evade"): two full barrel rolls that ease in and out over 1.3 s, plus a 70 m sidestep. The camera stays level while the ship rolls in front of it (tested: 720 degrees, camera tilt under 6 degrees). Ready every 3.5 s.
- Warship death sequence (Jacob: "a Kill cinematic for capital ships ... cascading systems failure ... 15-20 seconds ... a huge explosion that breaks the ship, destroys all other small ships in the vicinity ... viewable at a good angle", then "too many tiny little ugly explosions, I want epic space explosions"):
  - 18 s of cascading failure: 13 big section blasts, spaced out and speeding up. Each blows out a chunk of hull, throws burning plating clear and leaves a jet of fire venting from the wound. The surviving guns and generators go up one by one. The ship lists and sinks.
  - "Reactor Critical" with the time and the blast size, then 10 and 5 second calls that tell you whether you're clear.
  - The finale: a screen-whitening flash, one huge rolling fireball that swallows the ship, a bright shockwave ring racing out flat in the ship's plane, and the hull breaking in two. Every fighter within 1.35 km is destroyed, on both sides; you take a beating scaled by how close you were (lethal near the middle).
  - A cinematic camera cuts in 2 s before the reactor goes: side-on, from outside the blast on your side, held through the break-up, then pulling back for the shockwave. Fire or Enter skips it.
  - Cutscene camera shake is a slow, small rumble (Jacob: "why so shaky"): the cinematic's long lens magnified the normal shake into a violent wobble.
  - Panicked radio calls from the dying ship's crew (Jacob: "someone is calling out on the radio from that ship as it's happening"): bridge, engineering and deck crews through a crackling radio filter with static and squelch, shown as red-labelled subtitles. The last call is cut off by the blast. Calls wait for D.E.N.I.S.E. and for each other.
  - The engines cough for 2.5 s and go dark, and the running lights flicker out (Jacob: "the engines are still firing during the sequence, they have to die").
  - The ship's own beams fall silent when it goes critical (a beam mid-shot could freeze on screen).
  - The shockwave sphere is gone (Jacob: "I thought I saw the shield over the broken pieces"); the flat ring shows the shockwave.
  - "Destroyed" banner timed on game time, so pausing can't make it appear early.
  - Beams firing at the dying ship stand down, and the "Destroyed" banner waits until after the blast.

- No more flying through warships (Jacob: "I was able to clip through some of the capital ship"): the hull used to be five spheres along its spine, which left 40-50 m gaps on the lengthened Tyrant and missed the superstructure. Now it's 32 slices measured from the model itself, for ships and bolts alike (tested: 120 fly-ins at 80 to 320 m/s, none got inside; 35 of 40 shots at the hull hit it, the rest hit guns or fighters in the way).
- Warship debris is wreckage, not rocks (Jacob: "I noticed rocks coming off the damaged ship"): torn and bent hull plates, I-beam girders and armour wedges in hull red, gunmetal and scorched black, glowing hot while they burn.

- The Hero Ship is gone (Jacob: "where did the hero ship concept come from? can we change that to something else?", then "nanobot powered attack drones"). It was a Star Wars Battlefront II idea. Now the Battle Points meter releases a nanite drone swarm: D.E.N.I.S.E. builds six attack drones and flies them herself. They cover your six and hit your target, repair their own damage, and a drone that is shot down re-forms 6 s later while any survive. After 60 s the nanites burn out and the meter starts again. Four new D.E.N.I.S.E. lines.
- Warships outside the Frontline (Jacob: "do we have them set up as encounters in campaign? both on story and random?"):
  - Random: a Dominion warship patrol can turn up in Ashgate, the Drift, Vigil and the Brink; Ash Fleet drone warships in the Rift and the Pale once the fleet is awake (and on Dominion patrols after that); pirate carriers in Cinder, Scorch, Black Hollow, Harrow and the Gloam. Fight it for a big payout or fly 7.5 km clear.
  - Pirate bases: a pirate carrier sometimes guards one (half the fortresses, a third of the outposts), launching fighters until its hangar goes.
  - Story: Graveyard Shift (the Revenant, a Dominion ghost ship), First Words (the first Ash drone warship), Home Fires (a drone warship at wave 3), The Admiral (Kade's warship Castigator) and The Long Night (a tougher drone warship in the last wave). Each must be sunk to finish the chapter.
  - Same fight as the fleet battle (shields, hull, reactor, hangar, the long death and the radio calls), with no Resolute to help. The pirate carrier and Ash warship are recoloured stand-ins until their own hulls are made.

## 0.12.7 (Dec 13, 2026; public)

- Evade fixed (Jacob: "evade seems to be broken"). The 0.12.6 sidestep moved the ship sideways faster than the chase camera's spring could follow, so the camera's catch-up snap fired every frame and the view jumped. The camera now carries most of the sidestep, so the ship slides a few metres in frame and the view eases after it, with no jumps (tested frame by frame). The sidestep is a little softer too: about 57 m (was 73).

## 0.12.6 (Dec 13, 2026; public Dec 13, Jacob: "Ship 0.12.6")

Jacob's Fleet Battle notes: the shine, evade, missiles, explosions, beams, the laser hit sound, the warship's size.

- Evade (Jacob: "make it less motion its making me sick ... I need it available more often"): a quick 0.6 s sidestep with a gentle roll of about 28 degrees that settles back level, instead of a full barrel roll. Ready again after 3 s (was 7). It still shakes a missile lock.
- Enemy missiles: at most one chasing you at a time, and at least 14 s between enemy launches. In a 90 s test fight that works out to about one missile every 15 s, where before it could be several at once. A hard turn across a missile's path now also shakes it, so evade isn't the only answer.
- Warship beams (Jacob: "really shiny when you enter the fleet battle", "Beams are also having trouble rendering smoothly at a distance"): beams keep at least a few pixels of width far away, so they no longer break up into dashes, and fade out when they pass close to your camera instead of filling the view with a white strip. Their white core is toned down.
- Explosions (Jacob: "coming off as low quality"): new fire and smoke puffs rendered as real volumes in Blender (Cycles), replacing the flat cartoon puffs. Same colours and timing, much more depth.
- Laser hits (Jacob: "I hear the tin ping sound on laser impact"): enemy hits are no longer pitched up 25 to 30%, which was what made them ping. From the Laser Hit Sounds shortlist Jacob picked an armour block clang for hull hits (Justsoundeffects, Melee Weapons) and kept the old shield sound, now at its natural pitch.
- The Tyrant is bigger (Jacob: "Can we make the capital ship larger?"): about 940 m long (was about 600). Its turrets, generators and reactor are placed by the hull's size, so they moved with it.
- Shield generators (Jacob: "bright pixel reflection ... the shield generators"): their energy cores glowed up to three times white and shrank to blown-out specks at a distance; now a deep blue glow. Turret and generator metal is less mirror-like, so thin rails and pipes stop sparkling.
- D.E.N.I.S.E.'s nine new lines re-recorded to match her combat tone (they were brighter than her other lines).

Second round (Jacob: "Missiles lock from too far away", "capital ship shields are behind shields? how do I hit them?", "does the rear turret do enough? ... a laser flak canon"):
- Shield generators can be hit from any angle. The hull's collision spheres are wider than the hull and the generators sat inside them, so while shields were up any shot that touched them splashed off the shield. Only shots from almost straight overhead got through (tested: 0 damage at 10 to 45 degrees, now full damage at every angle, deck and belly). Turrets had the same problem once shields dropped. Now a shot aimed at an open weak point flies through to it; shots at bare hull still hit the hull. Generators are 1.45x bigger to suit the larger Tyrant.
- Missile lock reach 1 km plus the target's size (was 2.1 km); enemies launch from 900 m at most (was 1.4 km). Still well past gun range (400 m).
- Tail gun is now a laser flak cannon. It fires tracer shells that burst at the target. Enemy missiles chasing you come first: it shot down 19 of 30 in a test with no evade (none without it). Otherwise it covers fighters behind or below you within 550 m: each burst hits everything within 45 m, about 1.7x the old damage (a standard fighter on your six goes down in about 5 s), shoves them back, and a fighter chasing you breaks off about one burst in three. The cue under the reticle reads "Tail Flak".

## 0.12.5 (Dec 13, 2026; public Dec 13, Jacob: "Ship 0.12.5")

The capital ship pass (Jacob: "should weak points be weaker and the hull of the ship be the bullet sponge?", then "apply your plan"), plus Auto Aim range.

- Weak points: every part (generators, turrets, beams, flak, hangar, reactor) takes double damage from guns. A generator now takes about 2.5 s of steady fire with the starting laser (was 5). The deliberate near-miss no longer applies to parts; it was making about one shot in six miss them.
- The hull is the sponge: 12,000 (was 16,000), and the reactor stays sealed until the hull is below half. Hitting it early sparks and says "Reactor sealed". The objective shows the hull %, and a "Reactor Exposed" banner marks the switch. Without the reactor shortcut a solo kill takes about 1.5 minutes of trigger time instead of 35 s, less with wingmen.
- New hangar part under the hull: destroy it and the warship stops launching fighters (2 stragglers instead of 8 or more).
- Wingmen: about half your fighters make attack runs on the warship's open weak points, unless an enemy fighter is within 500 m of them. Before this no AI ever attacked it.
- Turret suppression: your hits within 110 m of a turret or flak gun rattle it for 2.5 s (fires about half as often, aim 2 to 3.5 times wilder).
- Death: a "Reactor Critical: get clear" banner if you are within about 1.2 km when it starts to go, and 1.4 s of slow motion at the blast.
- Auto Aim (Jacob: "autoaim is shooting at 1.3kms away but range should only be what the shot range is"): the gun reticle only locks targets inside gun range (400 m plus the target's size), so it no longer bends your shots at ships 1.3 km out.
- D.E.N.I.S.E. rewrites from Jacob's line review, recorded Dec 13 with Kokoro v1.0 (her voice, af_heart), toned and levelled to her other lines and added to the end of her voice file, so every other line keeps its place:
  - "That's their ace. He was their ace. Now he's dead."
  - "Sky's clear. Your praise and admiration are thanks enough."
  - "All hostiles down. Sweet, beautiful destruction."
  - "Launching. Good luck keeping up, bozos."
  - "Engines hot, like the fury of a thousand suns!"
  - "New ship. Same genius. You're here too."
  - "On our six! I'll take care of it, as always."
  - Her two shields-down lines now match the new fight: "Shields are down! Break the hull and the reactor opens!" and "Generators gone. Look at them. Helpless. Now tear into that hull." (Claude's wording; Jacob to review.)
- Missiles keep their long reach (Jacob: "missiles stay long range, lasers short"): lock out to 2.1 km, enemy launches from up to 1.4 km. Only lasers were shortened.
- Not done: the warship never moves, so engine parts would do nothing yet.

 public Dec 13, Jacob: "approve everything else")

Jacob's notes from playing 0.12.3 in the browser pane.

- First flight (Jacob: "we come straight out and everyone is dead. it needs to be a smoother first fight"). Haven's guns used to shoot the three weakened raiders down during the opening film, so control handed over to an empty sky. Now:
  - The raid comes in two parts: one raider, then two more once it is down.
  - The first raider waits 5 km out and leaves you alone for 20 seconds of flying (sooner if you fly within 1.2 km or shoot it). The second pair comes in from 4 km ahead (Jacob: "spawn further out to give you time to get used to movement").
  - Only you can damage the tutorial raiders: no station guns, beams or patrols. They fire no missiles, and they are nearly full strength (90% hull, 80% shields; was 60% and 50%) so each one is a real dogfight.
- Gun range (Jacob: "within hundreds of feet not kms", "everyone dies too far out"): fighter guns reach 400 m (about 1,300 ft), down from about 1.5 km. Enemy fighters only open fire inside that range; Auto Aim and the auto turret only fire inside it (Jacob: "autofire should only engage when in range"). Station and warship guns keep their long reach.
- Laser bolts (Jacob: "too chunky? too bright?"): slimmer (core 0.48 m across, was 0.76; glow 1.5 m, was 2.3) and dimmer (about a third less), and far bolts swell at most 1.6 times (was 3).
- D.E.N.I.S.E. (Jacob: "a little less chatty ... not repeating one after another"):
  - Forced lines no longer skip her breather, and the same call cannot be forced twice inside its gap. The 'hostile' call was forced from nine places and could come twice in a row.
  - She skips any line she has said in the last four minutes while she has others for that call.
  - Fewer casual remarks: more quiet between them, and kill comments less often.
  - The missile warning "They fired at me? At me?" is gone; it sounded like a glitch.
  - From Jacob's line review: "Area clear. Breathe. I know I'm a lot." and "Tone! Missile away, now!" are cut. His seven rewrites wait for the voice to be re-recorded.
- Station solar wings (Jacob: "very bright and reddish"): the Gateway model's wing texture is copper brown and the material was fully metallic, so it mirrored the sun in red. Now dark blue cells, half metallic, with a soft sheen.
- Mouse steering (Jacob: Chrome did not match the browser pane): the full-turn circle was 30% of the window's short side, so a big window needed a much longer mouse move. It is now capped at 245 px, the feel Jacob picked in the pane.

## 0.12.3 (Dec 13, 2026; public Dec 13 after Jacob's check on the test page: "Gone")

A slip while staging: the new Spitfire model and the cleaned paints were first written over the live files, and the test page and the public game share those files. So for about an hour (Spitfire) and a few minutes (paints) the public 0.12.2 game showed them. Both were put back; the new art now lives in `models/v123/` and `tex/v123/`, used only by this build.

Art and content, after 0.12.2 passed Jacob's iPad mini test ("All good") and went live.

- New hail job: Lost Pod. A freighter may hail you about a cargo pod, or a crew pod with its engineer aboard, drifting just off an asteroid field. Half the time two or three raiders are sitting on it. Clear them, fly within 150 m and hold there for three seconds while the pod is hauled in (its amber beacon blinks, sparks run along the line), then dock at the station nearest that field to hand it over. Pays more than a bounty of the same risk (2,400 credits a rank step up, more with raiders) and counts for the traders guild like an escort.
- Every ship now has the same finish (Jacob, Dec 13: "variances in textures and lighting on certain ships"). The eleven older hulls (Striker, Hornet, Dart, Challenger, Spitfire, Executioner, Omen, Halo, Zenith, Insurgent and the Imperial) looked different from the newer ones:
  - Their paint was heavily weathered, with blotches, chips and speckle. All 14 paint schemes were cleaned so each panel is one clean colour, and the stripes, outlines, numbers and chevrons were kept sharp. The files are also smaller (about 85 KB, was about 135 KB).
  - They had a blue glow around their edges that the newer ships never had. That glow gave the Insurgent its blue cast, and it is gone.
- Taken back out on the test page: a rework of the older hulls' gloss, bumps and plating (even shine, 4 m plating, smoothed bumps). On Jacob's PC it made hulls shimmer in squares of light from engines and lasers and felt sluggish (Dec 13). Two fixes aimed at the glow pass did not cure it, so the hull shading is back to 0.12.2's exactly, apart from the blue edge glow, which stays gone. The brightness fed into the glow stays capped at 8 (was 40); every glow colour the game draws is 6 or less.
- The Spitfire heavy fighter's hull was reworked in Blender: every hard edge has a small bevel that catches the light, and the shading no longer smears across flat plates (that is what made it look soft and dark up close). Same size, same red paint, 7,366 triangles (was 3,512; the Lancer has about 9,000).
- Phones: no station screen text is smaller than 13 px any more (mission text, the Shipyard ship names, Loadout descriptions, level counters, Trade weights, tabs, Log entries). Every tab was measured at phone landscape (844x390) and held upright (393x852) with nothing cut off. Tablets and computers are unchanged.

Checked: all 17 ships rendered side by side under the same light, far and close up. No shader errors. Build syntax, galaxy, market and map checks pass (the story check needs ffprobe, which this laptop lacks; the story was not touched). The Lost Pod job was flown start to finish on the laptop's graphics card at Haven: the raiders appeared with a Raiders At The Pod banner, the objective line followed them, the haul ran once they were down, and docking at Haven Station paid the reward. Forty test hails produced both pod kinds with the field and station names filled in. The new Spitfire was looked at in Blender with its paint; not yet flown in a dogfight on a real screen or seen on the iPad mini.

## 0.12.2 (Dec 12, 2026; public Dec 13 after Jacob's iPad mini test: "All good")

0.12.1 passed Jacob's iPad mini test ("The ipad testing is all good") and is now the public game, with everything from 0.10.0 on. Two items from the backlog follow on the test page.

- Ramming an enemy warship damages it. A hard hit on its hull (over 25 m/s into the hull) takes off hull by your impact speed, 3 points per m/s and at most 900 (a Dominion warship has 16,000; a 150 m/s ram is about three seconds of gunfire). It goes through the same hull hit as your bolts, so it can start a fire and blows a section of plating off at each quarter of hull lost. While its shields are up the shell flashes and only a fifth gets through, as with gunfire. You still bounce off and take only a scrape (at most 14). Friendly warships take nothing.
- A new kind of hail job: a freighter may ask you to escort its two-ship convoy to the nearest station in the system (when one is 2.5 to 14 km away). It runs as an ordinary escort contract: the convoy forms up beside the freighter that called, raiders hit it twice on the way, and the job pays when a freighter reaches the dock. Coalition patrols, and systems with no station in range, still offer bounties at a field.

Checked: build syntax, galaxy, story and market checks pass; staged on the test page. Not yet flown on a real screen or the iPad mini.

## 0.12.1 (Dec 12, 2026; on the test page, not public until it passes on the iPad mini)

Jacob's follow-up on 0.12.0.

- Cruise is calmer: the dust streaks are about 40% shorter and fainter, and the speed tunnel is a third as bright and shows only once you are at full cruise speed (none while charging).
- Guns are locked while the cruise engine charges or runs. A tap, a held finger, Space, a click or the trigger does nothing and no longer drops you out of cruise; Auto Aim never fires in cruise. Guns Locked In Cruise shows for a moment when you try. Cruise still drops when you are hit, when you boost, when you turn it off, and near hostiles as before.
- The Weapon Fire Breaks Cruise line is gone.

Checked on the iPad mini profile (1133x744, touch): holding fire in cruise fired nothing, cruise stayed on and the hint showed, then cleared; out of cruise the guns fire as normal. No script errors.

## 0.12.0 (Dec 12, 2026; on the test page, not public until it passes on the iPad mini)

Jacob's notes from his Dec 12 play ("Amazing. Looks great, plays great.").

- Auto Fire is now Auto Aim. You fire (tap the screen on touch, or hold a finger down for a stream; click, Space or the trigger elsewhere). The guns bend every shot onto the lead point of the enemy nearest the crosshair, from a wider circle than before, and when your aim is close enough they take the shot themselves. Nothing fires at empty space or rocks on its own any more. The nose pulls onto a target from a little further out.
- Not every shot lands: about one in five of your aimed shots at a fighter streaks just past the hull (fewer up close; capital ship parts are never missed this way).
- Ramming: fly hard into an asteroid and it cracks or breaks while you bounce off; fly into another ship and it takes the damage, gets knocked off its line and you both bounce apart. Your own ship only takes a scrape (at most 8 to 14, shields first; it used to be up to 50 or 60).
- Cruise engine: while charging and cruising, the space dust stretches into long streaks and a faint speed tunnel fades in around the camera. A line under the crosshair reads Weapon Fire Breaks Cruise.
- Busier systems: up to 10 freighters and 2 or 3 Coalition patrols fly the lanes in every system with stations (was 3 freighters, plus 2 patrols in Haven and Veil only). Far ones are stand-ins drawn all together (one instanced mesh per model part and one batch of engine glows); within 1.5 km a stand-in becomes a real ship (at most 4 at a time) and goes back to a stand-in past 2.3 km.
- Ships talk: freighters and patrols passing close call out on the radio (a text line in the comms box with a radio click; no voice). Now and then one hails you with a longer call that ends in a job offer (a bounty at a nearby field; Accept Job sets the waypoint). Only when you have no job on.
- Junk dealers: scrap barges with an amber beacon. Most station sectors have one parked about 1.5 km off the station, systems with no station have a couple out by the fields and lanes, and one always waits just inside the gate you came in by. Fly alongside and the Dock button becomes Sell Junk. They pay 32% of value for Junk (a station pays 25%) and 22% for Salvage, with no credit limit. They hail you if your hold has anything in it.
- Fixed: with a full hold the tractor beam kept pulling crates in, and they bounced off the ship and stuck to it. A crate that can't fit (not only at 0 t free: a 1 t crate with 0.4 t free) is no longer pulled, and one near the ship drifts gently away.
- The station's habitat module and floodlights are softer: the floodlights are 40% dimmer, the main one sits on the far side from the module, and the module reflects less.

Measured on the iPad mini profile (laptop, software graphics, fixed camera, median per frame), before and after: Haven, seen from 4 km with the station ahead, 199 to 186 draw calls, 328k to 336k triangles, 141 to 123 MB graphics memory, real ships flying 6 to 2 (the traders and patrols now fly as stand-ins until you are near); Tarsis 231 to 229 draw calls, 460k to 471k triangles, 134 to 137 MB. No script errors. Fleet Battle has no changes that touch drawing (124 draw calls before). `tools/mem_budget.py` unchanged: hangar 218, ordinary system 203, busiest fleet battle 249 MB.

## 0.11.2 (Dec 12, 2026; on the test page, not public until it passes on the iPad mini)

New Meshy models in the game.

- New pirate ship: the Marauder, a rust-red heavy raider with rocket pods on both flanks, flies with pirate packs (about one pirate in eight). Pirates only; it is not sold in the Shipyard.
- Fleet Battle: the Coalition flagship Resolute is now a real heavy cruiser hull with eight blue engine bays, in place of the stretched gunship. Its paint keeps 1024 px on iPads so the plating stays sharp up close.
- Every station has a habitat module holding station off one side, solar wings out. It hides with the parked freighters past 9.5 km.
- The Meshy models' smoothing was rebuilt so hard edges stay hard (their own shading smeared light across corners and turned flat plates white), and the Marauder's paint was made less glossy.

Measured on the iPad mini profile (laptop, software graphics, median per frame), before and after: Fleet Battle 114 to 129 draw calls, 323k to 355k triangles, graphics memory 148 MB both; flying at the home station with four raiders 146 draw calls both, 287k to 295k triangles, 134 to 136 MB; the station seen whole 297 to 298 draw calls. No script errors. Frame time unchanged within the laptop's noise.

## 0.11.1 (Dec 12, 2026; on the test page, not public until it passes on the iPad mini)

Performance pass for the iPad mini, using the tricks XCOM uses on small devices: baked pieces instead of many small ones, and detail only where you can see it.

- Far-off warships: past about 2.5 km a warship's turrets, beam cannons, flak guns, shield generators and reactor are swapped for one baked stand-in (one lit piece and one glow piece, same colours and finish). Close in and the real parts come back, with a gap so it never flickers at the edge. A part you shoot off is taken out of the stand-in too, so near and far always match.
- Beams: every beam on screen is now one glowing strip drawn together in a single pass, with the same white-hot core, coloured glow and ripple. Before, each beam was two see-through tubes.
- Hull sections: a subsystem shot off a warship throws off chunks of plating, and each quarter of hull lost blows a large section of plating off where it was hit, with a burst and a fire. The chunks come from the same pooled debris as a breaking warship, so they cost nothing extra to draw.
- A destroyed warship breaks in two using the baked hull and stand-in parts (a few pieces per half) instead of a copy of every part (about 200 pieces per half).
- Title screen: the fleet battle behind the menu was built twice, one copy exactly on top of the other. It is built once now.

Measured on the iPad mini profile (laptop, software graphics, median per frame): title 249 to 109 draw calls and 274k to 174k triangles; Fleet Battle 326 to about 125 draw calls, triangles about the same (338k to 346k). The stand-in adds about 6 MB of geometry for the Dominion warship.

## 0.11.0 (Dec 11, 2026; on the test page, not public until it passes on the iPad mini)

The story is complete: three acts, 22 chapters. This build also fixes what the second look on a real graphics card found in 0.10.0.

- Act 2, The Long Way Round (7 chapters): the Dominion turns on the pirates it hired, Vex changes sides, and the trail of your ship's computer leads to Solace Sanctuary and Dr. Lys Arden, who helped build D.E.N.I.S.E.
- Act 3, The Mind (7 chapters): V.E.R.A., the Dominion fleet's guiding mind, is D.E.N.I.S.E.'s sister. The way to her runs past Farpoint into the system that is on no chart.
- 120 new spoken lines, 184 in all. Two new voices: Dr. Lys Arden and V.E.R.A. Each chapter can open with a scene, have one mid-flight and close with one, and every line is written out in the Log.
- The Log groups the story by act, and the codex has entries for Arden and V.E.R.A.
- Story chapters no longer need faction standing, so the story can never lock itself behind a faction you have angered.

Fixes from the second look on a laptop graphics card (Dec 11):

- Engine trails: at high frame rates the trail behind your ship was drawn as wide, white, stippled columns. A trail is now the same length at every frame rate, splits its brightness between a ship's engines, and fades out well before it reaches the camera.
- iPad graphics: engine trails, flames, shields and other glow effects could blow out to solid white along their edges with the iPad's smoothing on. Each of those effects now keeps its brightness in range.
- Offline play: the game now keeps its page and all of its files on the device after the first visit, so it opens and plays with no connection, from Safari or the Home Screen. The title screen shows the progress and then Offline Play: Ready. A newer build downloads only the files that changed and takes over while you are on the title screen, never in flight. Before, the game had no offline copy and needed a connection every time.
- iPad and iPhone graphics memory, first pass (a later count put the result of this pass near 470 MB; see the fourth look below): textures follow the device profile (512 px on iPads and iPhones), reflections come from a small copy of the sky, the sky keeps no smaller copies, and planets are painted at half size on tablets.
- Station screens on iPad: the ten tabs sit in two rows of five, so none is cut off or can scroll out of sight. Rows that scroll sideways fade at the right edge to show there is more.
- The tag for an upgrade you cannot afford yet is always two tidy lines.
- The loot list no longer draws over the radar on tablets and computers.
- The speed readout has a dark backing, so it reads on bright skies. Thumb button labels are larger.
- iPad status panel is wider, so the cargo icon no longer runs into the word Ready.
- Fleet Battle: while the Hero Ship meter charges it is a slim meter at the bottom edge. It becomes a button only when it is ready. Before, a box sat across your ship's tail.
- Touch screens: the co-pilot's line and the story panel now sit under the objective. Before, the line sat across your ship on a phone, and on an iPad the story panel sat under the Cruise button and over the zone banner. The banner drops below a line while one is showing, and the Hero Ship meter steps clear of a Dock or Exit Lane button.
- Phones: the ship sits higher on screen, clear of the hint bar.
- The waypoint label and far-off warship labels claim their spots first and place names step aside. Before, those two were drawn straight over other labels.
- Planet night lights: every light is now its own small round point. A few cities have a bright centre, and towns scatter through settled land, thickest near cities and coasts. Before, they were soft gold blobs with square edges.

Fixes from the third look on the laptop graphics card (Dec 11):

- iPad hangar memory: the hangar's walls, floor and props carried their own large textures (15 at 2048 px, 20 at 1024 px), about 450 MB once loaded, far more than an iPad mini has to give. On iPads and iPhones they are now brought down to the device's size as they load (wall and floor colour sheets keep 1024 px on iPads), about 80 MB by estimate. Computers are unchanged.
- Graphics memory no longer creeps up with every jump: animated station guns, the pirate hub and asteroid fields now hand their memory back when you leave a system. Station plating is also no longer thrown away and loaded again on every jump on iPads.
- iPad glow safety: the pass that guards the glow against runaway brightness is stricter, so one bad pixel cannot turn into a white column.
- Shipyard on iPad: the stat bars sit in two columns and all seven show at once. Before, they ran in one column that had to scroll, and the scroll bar sat on the numbers.
- Shipyard on phones: the price, the Buy button and the stat bars come first. Before, the bars sat below the description, out of sight until you scrolled.
- Phones: the loot list starts lower, clear of the speed readout.
- Fleet Battle: the Hero Ship meter is a label over a thin track with no box until it is ready.
- Your target's name claims its spot first, so a warship behind your target no longer prints its label through it.
- Gloam's sky is deep indigo with ember light. Its magenta cloud looked like a second Solace.

Performance and release checks (Dec 11; built, not yet seen on a graphics card):

- Automatic quality steps: when frames run slow for a few seconds the game gives up the cheapest thing first. A lighter glow, then edge smoothing on iPads (computers lower sharpness a little instead), and only last the glow itself. Before, the first step switched the glow off outright. A step never comes back during a session, so the picture does not flicker between settings.
- Far-off stations: past about 9.5 km a station no longer draws its guns, beam mounts and parked freighters, which were most of its draw work and too small to see at that range.
- iPad tap sizes: the Sell and Buy buttons on the Trade tab, the Accept buttons on the mission list, the filter chips and the Log's Play button are 44 px tall on the iPad (they were 34 to 39).
- If the device takes the graphics away (iPads do this when memory runs tight or the game sits in the background a long time), the game now saves and reloads to the title screen. Before, it carried on with black planets and sky, or froze. If it happens twice in a minute it stops and says so instead of reloading in a loop.
- Trading works: goods a station sells cheap now cost less than other stations pay for them, so a run to another system makes money (566 of 697 station pairs with no perks; a full hold of Food Rations from Lumen Port to Farpoint clears about 26,000 cr). Before, a station paid a quarter of a good's value but charged half to nine tenths of it, so every trade run lost money, while the Trade tab said it would pay.
- Ten stations no longer both sell a good and pay extra for it, and no station pays more for a thing than it asks for it. Tarsis Refinery buys ore and now sells Hull Alloys and Coolant; Meridian Shipyards pays for Hull Alloys.
- Phone tap sizes: the Sell and Buy buttons and the mission list's buttons are 36 px tall with more space between Sell 1 and All (they were 28), and the filter chips are 32 px (they were 26).
- Planets are solid: a ship that flies at a planet levels off just above its air and skims along it, with a "Too close to the planet" line on the flight screen. Before, nothing stopped a ship flying into a planet and out the far side. The autopilot steers round a planet that sits between you and the waypoint.
- Planets close up: fine grain is drawn onto the ground and cloud edges once a planet fills the view, so the surface no longer turns to smooth mush near the gates and asteroid fields that sit close to one (Aurora's Solace gate, Tarsis's Mother Lode). From normal distances planets look as before.
- Night-side towns are wider, softer points spaced further apart. The laptop saw the old ones turn into soft little squares from under two planet radii.
- A story scene waits for D.E.N.I.S.E. to finish her line before it starts (a line with more than six seconds left is cut short). The laptop caught the two talking at once, with the story box drawn over her line on the iPad layout.
- Two small flight screen labels are larger on the iPad (the sub-system names and the speed unit).
- Title Case: the Log's chapter and chart counts and two Hangar tile captions.
- The title screen's camera follows the better-looking ships and leaves the Spitfire in the background.
- Skies: Lantern, Gloam, Halcyon, Lumen, Scorch and Ashgate changed so that these pairs no longer look alike: Gloam and Lantern, Halcyon and Lumen, Scorch and Tarsis, Ashgate and The Pale.
- Crash Notes count draw calls for the whole frame. Before, they always read 1.

Fixes from the fourth look on the laptop graphics card (Dec 11; built, not yet seen on a graphics card):

- iPad mini graphics memory fits the studio's 250 MB budget by count: about 218 MB in the hangar, about 203 MB in an ordinary system and about 249 MB in the busiest fleet battle. The laptop warned the real total could be over. Counted properly from the files it was about 385 MB once every model had been seen, and about 470 MB before that day's trims. What changed:
  - The hangar and flight no longer hold each other's textures. Docking lets go of stations, guns and other ships; launching lets go of the hangar; changing the ship on the pad lets go of the one before. In flight nothing is let go until the count nears the budget. The first frame after docking or launching sends the needed textures back to the graphics card under the black fade.
  - The sky is stored in 8 bits a colour on phones and tablets, painted at a quarter brightness with fine noise so stars and the sun keep their glow and smooth cloud does not band (24 MB instead of 48). `?sky=hf` in the address keeps the old sky for a side-by-side look.
  - iPads no longer ask for screen smoothing they never used (their smoothing is in the scene buffer), and the sky, glow and full-screen buffers carry no depth buffers.
  - Bump and shine maps on stations, station guns and hangar props are 256 px on phones and tablets. Their colour pictures keep 512 px, and ships keep 512 px throughout. Shield generator platforms use half-size copies of the hangar's wall sheets.
  - The reflection maker's work buffers are handed back after each use.
- The game counts its own graphics memory. `JSS_DIAG().gfx` in the console gives megabytes on the card now, counted the same way as `tools/mem_budget.py`.
- Shipyard: the Cargo bar reads in tonnes, the same as the side panel. It read 20 where the panel said 160 t.
- Fleet Battle: labels step aside from your locked target's whole ring and its Locked tag. A warship's label ran through the ring, and a gate's name ran into the tag.
- Docking: the black fade lifts after the hangar's first frame is drawn, not before.

Fixes from a walk through every station screen at iPad mini and phone size (Dec 11; seen in a browser with the 3D picture blanked, not on an iPad or a phone):

- Loadout: a fitted weapon with an upgrade on offer squeezed its description into a narrow column beside two buttons. The buttons now drop under the text when they do not fit beside it.
- Rank Rewards: in the hangar's side panel the cards sat two across with room for one word a line. They are one across there.
- Log: the star chart list ended in 23 identical Uncharted cards. It lists the systems you have charted and one card with the count of the rest.
- Standing: each faction says what its standing decides and what it means for you now, on a line of its own.
- Upgrades: Cargo Hold says what it gives: 80 t more cargo space a level, on every ship. It said 10 slots.
- Upgrading the Pulse Laser or the Homing Missiles to Mk II cost 3,000 cr beside 108,000 cr for a bought gun, because their price was never moved to the new money scale. Mk II is now 90,000 cr for either and Mk III is 165,000 cr.
- Title: the Credits button uses the game's own lettering.
- Hangar: the Menu button works while a station screen is open. The screen's invisible backing sat over it, so a tap did nothing.
- Phones: the ship's stats in the hangar sit on one line each. The Cargo figure wrapped, leaving its t on a line of its own.
- Trade: an empty hold no longer shows a lone All filter, and its hint is the same size as the rest of the text.
- Held upright: the game turns itself a quarter when a phone or iPad is held upright, but sizes in the style sheet still followed the upright screen, so the title's name wrapped and its buttons were half width and cut off. Those sizes now follow the turned game. Nothing changes when the device is held sideways.
- Maps: system, station and gate names have a dark edge, so a gate line or trade lane behind a name no longer cuts through its letters.
- Fleet Battle: the cargo figure is hidden, since there is nothing to carry there.
- Fleet Battle map: the Sector tab did nothing when tapped. It is hidden there now, and the side note describes the battle, not trade lanes.
- Fleet Battle: being shot down put you back in the fight and then also showed the Campaign's Ship Destroyed box, charged a recovery fee and sent you to Haven Station. Now you just relaunch. This fault is in the public 0.9.0 too.

Not seen on a real screen or heard by a person when this was written: everything in this build. See BACKLOG.md.

## 0.10.0 (Dec 11, 2026; on the test page, not public until it passes on the iPad mini)

Built to Jacob's iPad mini rule: every game has to run flawlessly on the iPad mini.

- Eight more systems, 24 in all: Halcyon, Corona, The Brink, Gloam, Harrow, Vigil, Lantern and a second hidden system that is on no chart.
- Seven new stations with their own markets, nine new asteroid fields with their own ore, and three new pirate bases, including the Red Fang Keep in Harrow.
- D.E.N.I.S.E. has a new line the first time you arrive in each new system.
- iPad mini memory: voice lines are now decoded one at a time. Before, every voice file was held decoded in memory (about 170 MB); now a spoken line takes about 2 MB.
- iPad and iPhone picture: the game follows the studio device profile. On the iPad mini it draws at one fixed sharpness with edge smoothing and never changes resolution during play. If frames run slow it switches the glow off once.
- Crash Notes (three-finger tap) now record the system, frame time, sharpness, texture count and draw calls, so a crash on a device can be traced.
- Sector Map redrawn to fit 24 systems: it uses the whole panel, labels move out of each other's way, and the side panel says how safe a system is and names its station.
- Courier jobs pay more for each extra jump and say how far the station is.
- Dominion patrols are announced as Dominion, not as pirates.
- Ashgate has drifting wrecks.

Fixes from the studio graphics check (run on a laptop graphics card, Dec 11):

- iPad: the title, the HUD, the station screens, Pause and Settings are drawn about 30% larger, so they fill the screen instead of sitting phone-sized in a corner. Phones and computers are unchanged.
- World labels have a dark outline, so they read against bright skies, and they no longer sit on top of the HUD or under the thumb buttons. Markers pass behind HUD panels.
- Planets at night show towns and cities along the coasts instead of a scatter of orange dots.
- The glow of air around a planet now fades out smoothly. Before, it ended in a hard, stair-stepped ring.
- Phones: the camera keeps the same view across as a 16:9 screen. Before, the extra width of a phone stretched planets near the edges into egg shapes. The ship looks about a fifth larger on a phone; an iPad or a monitor is unchanged.
- The Dock button sits at the bottom edge on touch screens, so it no longer covers the ship.
- Phone title screen: Void Ace is on one line, so the menu no longer touches the top edge.
- Settings: Motion shows which choice is in effect, and the difficulty help describes the difficulty you picked.
- Every panel closes with a button that says Close. The Fleet Battle meter says Hero Ship.
- Skies: eight systems shared colours with a neighbour, so they blurred together. Tarsis, Tarn, The Drift, Bastion, Scorch, Ashgate, The Rift and The Brink each have their own colours and their own nebula shape now (a narrow river of light at Bastion, a tear at The Rift, grey ash and embers at Ashgate, rust and turquoise dust at Tarsis). The sky shader takes a shape per system: band direction, band width, cloud cover, cloud size and dust.
- Camera: the flight camera uses a narrower lens (58 degrees, was 68; cockpit 68, was 74) and the chase camera sits 22% further back, so the ship is the same size on screen and planets near the screen edges stretch much less.

## 0.9.0 (Dec 11, 2026)

First numbered version. Everything built before this date counts as 0.8 and earlier.

- The galaxy doubles from eight systems to sixteen: Meridian, Lumen, Bastion, Tarn, Scorch, Ashgate, Solace and one hidden system that is on no chart.
- Six new stations with their own markets, and nine new asteroid fields, each with its own ore.
- D.E.N.I.S.E. has a new line the first time you arrive in each new system.
- Free-port rules (no law, anyone can dock) now follow the kind of station, so the Rustmarket in Scorch works like Freeport.
- Fixed: the Black Hollow jump gate in Cinder and Slagpit Outpost in Tarsis were hidden inside their planets.
- Earlier the same day: Station Log with story transcripts and a codex, full controller support in every menu, smoother first-time effects, warship lighting, and the comms hologram.
