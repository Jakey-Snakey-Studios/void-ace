# Void Ace: Backlog

Target device (Jacob, Dec 20, 2026): **PC first.** Build, tune and sign off on the RTX laptop in a desktop browser (1920x1080, mouse and keyboard, controller where the game has one, 60 fps cap). The iPad mini is no longer the target or the release gate: keep touch play working where it exists, but never trade PC quality for it. Only Scrap Dome stays iPad mini first.

Stage: Release Candidate (0.20.0, Dec 21): every mode and feature finished; waiting on Jacob's PC sign-off for 1.0.0
Current version: 0.19.3 public; 0.20.0 on the test page (Dec 21)
Live: https://jakey-snakey-studios.github.io/void-ace/

## P1: Needed For 1.0

Open-source mining pick (Dec 20): BinaryConstruct Skybox Editor (MIT).
- [x] 0.19.6 (test page): deep nebula skies with the Skybox Editor method (fBm and ridged fBm, domain warp, filaments, dust lanes, star colours), generated at load per system like before (no baked files: one shader pass per jump, same memory)
- [x] 0.19.6 (test page): far gas giant with rim glow for scale (ice world in systems that already have a gas giant), with a moon; stronger rim on the near gas giants
- [x] 0.19.6 (test page): rim-lit asteroids (sun key light plus edge highlight)
- [x] Jacob to judge 0.19.6 on the test page before it goes live; then re-shoot the loading pictures (`tools/mkloadart.js`), since every sky changed **Rolled into 0.20.0**: judged together with the Release Candidate; loading pictures re-shot for 0.20.0

- [x] 0.19.3: P1 warship weak points still placeholders (Jacob, Dec 20: "make sure they are all real assets"): reactor (code sphere and rings), shield generators (Quaternius kitbash), hangar (glow panel). Picked on Sketchfab, via Blender's search (the Sketchfab plugin key is refused): reactor "Sci-Fi Nuclear Reactor | Industrial Energy Core" (b6324881c26a4a3aa11bd9c36e3fe7dc, 16k faces, CC BY, recolour core to reactor orange); shield generator "Sci-Fi Shield Generator" by rivetech (e69f4eeaf4034cd2aee03b89396d1882, 32k faces, CC BY, decimate); hangar "Blastdoor Export" by ttorion (961c1907a5c84ff9a5e17ffa5e5a0de4, 1.6k faces, CC BY). Import through Blender only when no other session is using it; add to CREDITS.

Jacob's notes, Dec 15, after playing 0.13.4 ("amazing"):
- [x] 0.14.0 (test page): P1 hard freezes and stutters in the capital ship fight (an error every frame with a fleeing fighter targeted; shaders rebuilt mid-fight by shockwaves and the break-up)
- [x] 0.14.0 (test page): P1 couldn't get through a pirate base's shields (no generator markers; shots grazing the bubble splashed off)
- [x] 0.14.0 (test page): P1 selling: Sell All stopped partway on every click (the station credit chest is gone)
- [x] 0.14.0 (test page): spread out random encounters (one shared quiet period across packs, events and raids; slower timers)
- [x] 0.14.0 (test page): Systems button not needed (removed)
- [x] 0.14.0 (test page): hard makeover of the menus and UI (Flight Deck look). Jacob to judge on the iPad mini

Jacob's notes, Dec 16:
- [x] 0.14.1 (test page): Drilling Laser cuts 50% faster
- [x] 0.14.1 (test page): Drilling Laser beam starts at the nose (with a muzzle flare), not in space ahead of the ship
- [x] 0.14.1 (test page): Drilling Laser beam wavy like the capital ship beams, still instant
- [x] 0.14.2 (test page): radar jam replaced with periodic radar static; the radar still works in storms
- [x] 0.14.2 (test page): +200 m range on all weapons (guns 600 m, missile lock 1.2 km, Drilling Laser 1.2 km)
- [x] 0.14.3 (test page): shield generators hard to kill. Jacob picked shield overload with a bit of strafing runs: fire fills a meter, a full meter drops the shields for 12 s, close hits count double. Warships and pirate bases. Tune the fill rate after his iPad run
- [x] On a computer, the automatic quality steps can still switch the glow off mid-fight, which rebuilds every shader once (the iPad never takes that step). Now done in one go with the warships warmed again; a softer step order is possible if it still shows **0.20.0**: on a computer the glow step now waits until no fight, warship attack or battle is on
- [x] Flight Deck look, second pass if Jacob likes the direction: the cockpit screens and radar drawn on canvas still use the old colours and type **0.20.0**: radar redrawn in the Flight Deck colours; the cockpit screens already were
- [x] tools/mem_budget.py stops on the tex/v123 folder (housekeeping item below fixes it) **0.20.0**: it skips folders

Jacob's notes, Dec 19:
- [x] 0.18.1: all weak points exposed: scanned every hardpoint on all four hulls from 400 directions; moved the hidden ones (rear flak on every hull, a pirate deck gun, Ash reactor and spine guns, Dreadnought belly) via CAP_HP_FIX in src/e_cap.js. Worst is now 91% of its open side (was 46%). A new warship hull needs the same scan
- [x] 0.18.0: shields down, the whole ship takes hull damage (parts bleed 100% while the shields are down), with a flashy collapse: bubble bursts outward, shockwave, explosion chain down the hull, 5% hull
- [x] 0.18.0: warship turrets were the blocky Quaternius ones: now the Sketchfab railgun (deck guns, recoil), railgun emplacement (beams) and PDC (flak) from the station kit
- [x] 0.17.0: couldn't kill the pirate carrier, the hull wouldn't go down, even after killing a gun: half the shots at the hull slipped through to parts, parts never touched the hull, and the carrier had the Frontline flagship's 12,000 hull. Parts now feed the hull (25% bleed plus a 2-6% break), hulls sized per kind, shots only pass to parts you can see
- [x] 0.17.0: arcade boss pass (Armored Core cue): boss bar with damage trail and reactor mark, Break calls, hit flash, slow motion and shake on a break, desperation phase once the reactor opens. Jacob to judge on the iPad mini: how long a carrier takes (aim: two to three minutes with wingmen)
- [x] 0.17.0: warship texture looked bad up close: two sizes of panel seams projected over the Meshy paint (pnl_r)
- [x] 0.16.0: everything from 0.14.0 to 0.15.0 went public (Jacob was on the public 0.13.6: Sell All still stopping partway, the Systems button still there)
- [x] 0.16.0: cockpit overhaul: modelled cockpit (Comrade1280, CC BY) with live screens, stick and throttle. Jacob to judge on the iPad mini: how much of the view the console takes (eye height and tilt are CK_EYE and the tilt in src/g_play.js)
- [x] 0.16.0: long D.E.N.I.S.E. lines overflowed the subtitle box: split into timed captions
- [x] 0.16.0: repeating sound flying through a nebula: storm lightning repeated one explosion sample about once a second; now four recorded thunder strikes, at most one per 2.5 s. If Jacob still hears it, ask which system
- [x] 0.15.0 (test page): loading screens for jumps, docking, launching, mode start and respawn: each system's own picture (shot in the game, tools/mkloadart.js), name, status tags, description, and a pilot tip or local intel. Jacob to judge on the iPad mini: how long they stay up (jump 1.6 s, dock and launch 1.1 s, mode start 1.8 s)

World expansion (Jacob, Dec 13: "expand the feel of the game now that gameplay and graphics are good"; compared with Galaxy on Fire 2, Void Ace wins on combat, GoF2 on a lived-in world). Audit: 24 systems with their own skies and one-line descriptions, a working trade economy, mining and reputation, but 11 systems have no gameplay of their own and most descriptions promise things you never meet. Plan, a batch at a time, each on the test page first:
- [x] 0.13.0 (test page): Batch 1, signature systems: Ashgate minefield round the gates, Corona solar flares (take cover behind rock or the station), Solace weapons-cold sanctuary
- [x] 0.13.1 (test page): Batch 2, more signatures: The Pale's dead survey fleet (salvage among drifting hulks), Scorch salvage gangs working the wrecks, Tarn gas skimmers and storm lanes, Lumen ice fields, Meridian warships on the slips
- [x] Tarn storm lanes, found making the 0.13 clip reel (Dec 16): from inside a cell each strike whites out the whole screen (the cloud flashes brighter) and the bolt itself never shows; it is a 1 px line. From outside, the cells flash but the bolts are hard to see. Wants a thicker, glowing bolt (a strip like the beams) and a softer cloud flash up close. Look on the PC first, then the iPad mini **0.20.0**: real bolts (core and glow, jagged, forked, camera-facing); the in-cloud flash is a third as bright
- [x] Later art pass: a modelled dry-dock gantry for Meridian and a purpose-built gas skimmer for Tarn (both use stand-ins from the game's own parts today) **0.20.0**: Sketchfab truss frames for Meridian's slips, a Sketchfab tanker for Tarn's skimmers (both CC BY, credited)
- [x] 0.19.0: Batch 3, reasons to fly between fights: supply runs on every station board for what that station needs (and where to buy it cheap), hauling jobs that fill the hold, mining contracts for this system's own ore, rare-goods runs at five stations (flight-time clock, half pay if late, cargo hunters on the way)
- [x] 0.19.0: Jacob, Dec 19: events too close together or overlapping, a job dropped in mid-warship fight. Nothing new starts while a fight, event, raid or warship (7 km) is on; 90 s of quiet after it ends; job hails wait for the quiet and hold their offer until the shooting stops
- [x] Jacob plays 0.19.0 on the iPad: do the supply, haul and rare-run pays feel right next to bounties (numbers only so far; tested at Rank 4 and Rank 50), and is 90 s of quiet after a fight the right gap **Moved into the PC sign-off below**
- [x] Batch 4, factions you can read at a glance: each faction's fighters in their own colours and markings, Red Fang mercenaries in Harrow, Dominion scouts in Vigil **0.20.0**: Red Fang mercenaries (Harrow) and Dominion scouts (Vigil) with their own ships, colours and banners

Jacob's Fleet Battle notes, Dec 13 (0.12.5):
- [x] 0.12.6: Beam glare up close and broken beams far off
- [x] 0.12.6: Evade: less motion, shorter cooldown; fewer missile locks at once
- [x] 0.12.6: Explosions rebuilt from Blender volume renders
- [x] 0.12.6: Replace the "tin ping" laser impact
- [x] 0.12.6: Bigger Tyrant; no sparkle on the shield generators
- [x] 0.12.6: Jacob picked the hit sounds (armour clang for hull, old shield sound)
- [x] 0.12.6: Generators unhittable unless shot from overhead (hull collision spheres swallowed them)
- [x] 0.12.6: Missile lock 1 km, enemy launches 900 m
- [x] 0.12.6: Tail gun becomes a laser flak cannon (missile shoot-down, burst damage, break-offs)
- [x] 0.12.5 hotfix (public): freeze with a damaged warship part targeted

Jacob's notes, Dec 13, playing 0.12.3 in the browser pane: "The starting sequence makes no sense, we come straight out and everyone is dead. it needs to be a smoother first fight experience", "make Denise a little less chatty ... not repeating one after another", "spawn further out to give you time to get used to movement controls", "are those beams the best we can do?", "shorten the shooting range ... hundreds of feet not kms", "everyone dies too far out".
- [x] 0.12.4: Smoother first flight: raid in two parts, first raider holds 5 km out for 20 s, only the player can damage them, no missiles, nearly full strength
- [x] 0.12.4: Fighter gun range 400 m (was about 1.5 km); AI and Auto Aim follow it
- [x] 0.12.4: Slimmer, dimmer laser bolts. Jacob to judge on the test page
- [x] 0.12.4: D.E.N.I.S.E. spaced out and not repeating; doubled-word missile line removed
- [x] 0.12.4: Mouse steering circle capped at 245 px (the pane's feel) for every window size
- [x] 0.12.4: Station solar wings dark blue, not bright copper-red
- [x] 0.12.5: D.E.N.I.S.E. rewrites from Jacob's line review, recorded with Kokoro (tools/voice/denise_rewrite.py; model files in Downloads\Claude\tools\kokoro): ace 0 "That's their Ace. He was their Ace, now he's dead."; clear 0 "Sky's clear. Your praise and admiration are thanks enough."; clear 1 "All hostiles down. Sweet, beautiful destruction."; launch 0 "Launching. Good luck keeping up, bozos."; launch 2 "Engines hot, like the fury of 1000 suns!"; respawn 0 "New ship. Same genius. You're here too."; six 0 "On our six! I'll take care of it, as always."
- [x] 0.12.5: Capital ship fight pass: parts x2 damage, reactor opens at half hull (hull 12,000), hangar part stops launches, wingmen attack runs, turret suppression, blast warning and slow motion. Jacob to try it in Fleet Battle
- [x] 0.12.5: Auto Aim locks only inside gun range (was 1.3 km)
- [x] 0.12.5: Re-recorded D.E.N.I.S.E. shields_down lines for the half-hull reactor (Claude's wording, Jacob to review)
- [x] Check every fight away from the first flight still feels right at 400 m gun range (raids, bases, Fleet Battle, capital ship hardpoints) **Moved into the PC sign-off below**

Jacob's note, Dec 13 (PC, Shipyard preview of the Spitfire, engine pods circled): "All the ships need a texture and shading pass to make sure they are all the same, i see variances in textures and lighting on certain ships"
- [x] 0.12.3: Ship texture and shading pass, first half: all 14 Quaternius paints cleaned (no weathering blotches) and the blue edge glow removed from fighters (the Insurgent's blue cast). Live Dec 13
- [x] 0.12.3: P1 shimmering squares of light on hulls and sluggishness (Jacob, Dec 13, PC, test page). Caused by the 0.12.3 rework of the fighter shader (even gloss, 4 m plating, smoothed bumps); capping the glow input and 4x PC edge smoothing did not cure it. Hull shading put back to 0.12.2's minus the blue rim: Jacob, "Gone". The glow input cap of 8 (was 40) stays
- [x] Ship finish pass, second half, if Jacob still sees differences between the older hulls and the Sketchfab ships: change one thing at a time (gloss, then plating size, then bump), each checked by Jacob on the PC under lights before the next. Never the whole rework at once again **0.20.0**: one change, the plating bump .35 to .15; judged on the PC in the sign-off below
- [x] Housekeeping: move tex/v123/* and models/v123/ship_Spitfire.json back over the originals and empty NEW_TEX and NEW_MODELS in src/a_core.js (they only kept the test page apart from the live game) **0.20.0**: copied over and the sets emptied; delete tex/v123 and models/v123 once 1.0 is public (the live page still reads them)

Jacob's rule (Dec 11): get the graphics right. The studio does not go for realism over performance, and it all needs to look right.

~~Superseded Dec 20 by PC first (see top).~~ Jacob's rule (Dec 11): every game has to run flawlessly on the iPad mini. It is the target device and his final test. No build changes the public page until it has run on his iPad mini from the test page.

Jacob's notes, Dec 12 (after his play: "Amazing. Looks great, plays great."):
- [x] 0.12.0: station habitat module light too intense: floodlights 40% softer, main one moved off the module, module reflects less
- [x] 0.12.0: full hold: the tractor beam kept pulling crates that bounced off and stuck to the hull. Now it stops pulling and nudges them clear
- [x] 0.12.0: cruise drive: speed streaks and a speed tunnel, and Weapon Fire Breaks Cruise on screen
- [x] 0.12.0: Auto Fire replaced with Auto Aim (tap to fire on touch, guns bend onto the target and fire when aim is close enough; a little easier)
- [x] 0.12.0: about one aimed shot in five misses, for the look of a dogfight
- [x] 0.12.0: ramming: asteroids crack or break, ships take damage, the player takes a scrape
- [x] 0.12.0: more NPC ships per system as instanced stand-ins that turn into real ships near you (pool of 4)
- [x] 0.12.0: radio chatter in passing and hails that lead to jobs
- [x] 0.12.0: junk dealers near most stations, a couple in empty zones, one by the gate you came in by
- [x] 0.12.1: cruise streaks and tunnel toned down; guns locked in cruise (fire no longer breaks it), Guns Locked In Cruise hint (Jacob, Dec 12 14:15)
- [x] Passed (Jacob, Dec 12: "The ipad testing is all good"): iPad mini test of 0.12.1 from the test page (cruise feel included): tap-to-fire feel and Auto Aim on touch (a tap also targets the ship under it), the miss rate (20% may want tuning), ramming damage, the cruise streaks (one extra see-through cylinder while cruising), the softer station light, a junk dealer sale, a hail and its job offer, and the frame rate in a busy lane
- [x] 0.12.2: ramming an enemy warship damages its hull through the same hull-section hit as bolts (shields let a fifth through). Passed the iPad mini test, live Dec 13
- [x] 0.12.2: freighters can hail you for a convoy escort job to the nearest station. Passed the iPad mini test, live Dec 13
- [x] 0.12.3: Lost Pod hail job (cargo pod or crew pod near a field, raiders half the time, haul it in, dock to hand it over). Flown start to finish on the laptop; iPad mini test pending

- [x] 0.11.1: Performance pass (Jacob, Dec 12: XCOM tricks): far warships swap to a baked stand-in, beams are one instanced strip, hull sections blow off as pooled chunks, wreck halves use the baked pieces, title fleet no longer built twice. Fleet Battle 326 to ~125 draw calls, title 249 to 109 (iPad mini profile, laptop software graphics)
- [x] 0.11.2: Meshy models: Marauder pirate raider, Coalition cruiser Resolute in Fleet Battle, station habitat module. Fleet Battle 114 to 129 draw calls (iPad mini profile, laptop software graphics), memory unchanged
- [x] Look at 0.11.2 on a graphics card (the iPad mini part passed in Jacob's Dec 12 iPad test): the Resolute close up and its engine glow, a Marauder in a dogfight (its rocket-pod flanks have some rough Meshy geometry up close), the station module from the runway **Moved into the PC sign-off below**
- [x] Look at 0.11.1 on a graphics card: a beam head-on and side-on (strip edges must not show), a warship crossing the 2.5 km stand-in edge (no pop worth noticing), a shot-off turret's chunks, the wreck halves. Graphics memory with `JSS_DIAG().gfx` in Fleet Battle (the stand-in adds about 6 MB) **Moved into the PC sign-off below**
- [x] Passed (Jacob, Dec 12: "The ipad testing is all good"): iPad mini test of 0.11.0 from the test page: title, hangar, launch, a jump through three systems, a station dock, the Sector Map, a spoken line. Nothing in 0.10.0 has been seen or heard on a real device yet
- [x] 0.10.0 test build only (never public): planets drew blank on the laptop's graphics card because the new night-lights shader named a variable with a word GLSL reserves. Renamed it, and added `tools/check_glsl.mjs`, which compiles every shader before a build is staged.
- [x] Real-screen look at the graphics-check fixes (all built without a graphics card to look at them): planet night lights, the air rim, label outlines, the phone camera width and ship size, the Dock button position, the larger iPad menus and HUD. The menus and HUD were looked at on the layout page (next/ui.html) at iPad mini and phone sizes; planets and flight were not seen. **Moved into the PC sign-off below**
- [x] 0.10.0: look-alike skies and the flat Tarsis haze from the graphics check. Jacob asked for the mess to be fixed (Dec 11), so Tarsis, Tarn, The Drift, Bastion, Scorch, Ashgate, The Rift and The Brink have new colours and their own nebula shapes. Needs a look on a real screen.
- [x] 0.10.0: planets stretched near the screen edges. Narrower camera lens (58, was 68; cockpit 68, was 74), chase camera 22% further back. Needs a look and a feel check on a real screen.
- [x] 0.11.0: third look on the laptop graphics card (Dec 11) found white trail columns with the iPad mini settings, the hangar's own textures uncapped (about 430 MB), texture count up about 3 a jump, blocky night lights, cut-off Shipyard numbers, the phone loot line on the speed readout, one label overlap and Gloam looking like Solace. All changed in code; none of it has been seen on a graphics card yet
- [x] 0.11.0: fourth look on the laptop graphics card (Dec 11). Passed with the iPad mini settings: trails, title screen, hangar look, texture count over two laps, Gloam's sky, seven Shipyard bars, loot lines, Hero Ship meter, phone Shipyard, play with the connection off. Found and fixed on the test page: night-side towns turning to soft squares close up, the Shipyard Cargo bar in different units from the side panel, two label overlaps at the locked target in Fleet Battle, a story box drawn over the co-pilot's line, and graphics memory near or over the budget
- [x] Fifth look on the laptop graphics card. It runs in a new laptop session started from the main chat (message cards into laptop sessions do not get through), and its results come back through the main chat. Nothing below has been seen on a graphics card: **Moved into the PC sign-off below**
  - Graphics memory: `JSS_DIAG().gfx` and `.tex` with `?dev=ipad-mini-6` at the title, in the hangar, after launch, after five jumps, in Fleet Battle and at a pirate base, held against `python3 tools/mem_budget.py .` (218, 203 and 249 MB). After docking the texture count must drop, and after launch the hangar's must be gone. No black or missing textures after three dock and launch rounds. Browsing every ship in the Shipyard must not raise the count ship by ship
  - 8-bit sky: each system beside `&sky=hf`. Look for banding in dark cloud, grain, weaker star glow, a changed sun
  - The dock and launch fades: no frozen frame shown, no long black hold
  - Hangar reflections and the planet after launch look as before (both are remade at launch)
  - Station, gun and prop surfaces close up with 256 px detail maps
  - Glow off in Settings on the iPad profile: the picture still has smooth edges and correct depth (iPads now always draw through the buffers and the screen has no depth buffer)
  - `JSS_DIAG().aa` with and without `&aa=0`, with zoomed edge crops (the fourth look could not see a difference)
  - Three equal laps of the tour for the geometry count (it read about 45 higher on lap two)
  - Quality steps `&q=1`, `&q=2`, `&q=3`; a station from beyond 9.5 km and on approach; a forced graphics reset (the third inside a minute must show the Graphics Reset card)
  - Planets: fly at Aurora's planet from the Solace gate (level off, warning line, ground grain, round towns); the autopilot goes round a planet
  - Story comms never over the co-pilot's line; lock-ring labels in Fleet Battle; Shipyard Cargo in tonnes
  - Menu crawl of every station tab, Pause and Settings at 1133 x 744 and 844 x 390
- [x] 0.12.3: Spitfire hull reworked in Blender (bevelled edges, crisp shading on flat plates, 7,366 triangles). Looked at in Blender; needs a look in a dogfight and on the iPad mini. Its blocky silhouette is the Quaternius design; a new model from Sketchfab is the next step if it still reads as boxy (the Sketchfab connector needs SKETCHFAB_API_KEY)
- [x] 0.11.0: second look on the laptop graphics card (Dec 11) found white engine trails at 165 frames a second, texture count growing with each jump, cut-off iPad station tabs, wrapped price tags, the loot list over the radar, low-contrast speed readout, 8.5 px thumb labels, the Hero Ship box over the ship's tail on phones, stacked labels, blotchy night lights, four look-alike sky pairs and a draw-call counter stuck at 1. All fixed in code; none of the fixes has been seen on a screen yet
- [x] 0.11.0: graphics memory fitted to the device profile (texture cap from `JSS_DEV.tex`, reflections from a 256 px copy of the sky, sky without mip levels, half-size planet bake on tablets, no edge-smoothing samples on the composer's first buffer). Estimate for the iPad mini: about 250 MB, was about 580 MB. `?dev=ipad-mini-6` runs the iPad mini profile on a computer
- [x] Texture count rose with each jump on the laptop tour (176 to 256). By reading the code this is caches filling (each new station kind and ship type loads its textures once), not a leak. Confirm with a second lap of the tour: the count must stop rising **Moved into the PC sign-off below**
- [x] Title screen: close-up ships looked blocky on the laptop. The title camera did not change between builds, so find which ship models and fix them **0.20.0**: the camera sat against a warship hull as fighters launched; it now follows fighters clear of every hull and cuts away within 60 m
- [x] 0.12.3: phone station screens have no text under 13 px (every tab measured at 844x390 and 393x852 on the no-3D page, nothing clipped; tablets unchanged). Only the Log's play icon stays smaller. Still wants a look on a real phone
- [x] Shipyard and Hangar buttons: the left arrow glyph on the Hangar button and the Shipyard arrows looks cut off on the no-3D page; check on a real phone **0.20.0**: drawn as sharp shapes (the stencil font has no arrow glyphs)
- [x] 0.11.0: on touch screens the co-pilot's line and the story panel sit under the objective (the line sat across the ship on phones; on the iPad mini layout the story panel sat under the Cruise button and over the zone banner). Looked at on the layout page at iPad mini and phone sizes; not seen in play
- [x] 0.11.0: iPad mini graphics memory inside the 250 MB budget by count (`tools/mem_budget.py`: hangar 218, ordinary system 203, busiest fleet battle 249). The hangar and flight let go of each other's textures, 8-bit sky, no unused screen smoothing or depth buffers, 256 px detail maps on stations and props. Not yet seen on a graphics card
- [x] iPad mini graphics memory, what is left if the iPad test still shows pressure: GPU-compressed textures (a quarter of the memory for every model texture; needs a converter in the build and a look at every model), the Northstar's fourteen textures (19 MB, the largest ship), the scene buffer's 2x edge smoothing (50 MB; `?aa=0` gives 25 back) **Closed under PC first (Dec 20)**: covered by the PC sign-off below
- [x] In flight the game only lets go of textures when the count nears 240 MB, so a ship type that left the system can come back with a short hitch as its textures go up again. Watch for it on the iPad in long fights **Closed under PC first (Dec 20)**: covered by the PC sign-off below
- [x] Jacob listens to the 8 newest D.E.N.I.S.E. first-visit lines (Halcyon, Corona, The Brink, The Pale, Gloam, Harrow, Vigil, Lantern); loudness matched by measurement only, pronunciation not heard **Closed**: D.E.N.I.S.E. was taken out in 0.19.6

- [x] Real-screen check of 0.9.0 at phone landscape, phone portrait and iPad sizes: hangar, launch, menus, touch controls (Jacob looked at the 16-system tour on Dec 11 and said it looks right; the three sizes have not been checked one by one) **Closed under PC first (Dec 20)**: covered by the PC sign-off below
- [x] Jacob listens to the 8 new D.E.N.I.S.E. first-visit lines (loudness and tone were matched by measurement only) **Closed**: D.E.N.I.S.E. was taken out in 0.19.6
- [x] Full QA checklist pass: Showcase demo mode and phone texture memory still to do. Held upright at phone size (393x852) the title, hangar, Loadout and flight HUD were looked at on the no-3D test page on Dec 11 and lay out the same as sideways, turned a quarter; scrolling a turned list by touch has not been tried on a real phone. Menu crawl done on Dec 11 on the no-3D test page (`next/nogl.html`, the real game with a renderer that draws nothing) at iPad mini size (1133x744) and phone size (844x390), touch on: title, hangar, hangar Menu, all ten station tabs, Pause, Settings, Controls, flight HUD and System map. It found and fixed: Loadout rows squeezed, Rank Rewards two across in the side panel, 23 identical Uncharted cards in the Log, unclear Standing wording, two starter weapon upgrade prices left on the old money scale, the hangar Menu button dead while a station screen was open, phone hangar stats wrapping, and the title laid out wrong when a device is held upright. A second pass the same day covered the Sector map (phone), a new pilot's first flight and Fleet Battle (iPad mini): gate lines ran through map names, Fleet Battle showed a cargo figure and a Sector tab that did nothing, and being shot down in Fleet Battle also showed the Campaign's Ship Destroyed box, charged a fee and sent you to a station (a line of code had been swallowed by a comment; this is in the public 0.9.0 too). All fixed. None of this has been seen on an iPad or a phone. Done in the files on Dec 11: no outside requests (none), Title Case (four labels fixed), iPad tap targets (Trade, mission list, filter chips and Log Play raised to 44 px), iPad text sizes (two labels raised). Phone text under 13 px is its own item below **Moved into the PC sign-off below**
- [x] 0.11.0: Performance, Phase 1: automatic quality steps when frames run slow (lighter glow, then iPad edge smoothing or a little sharpness on computers, then glow off; one way per session; `?q=N` starts at step N for testing), and far-off stations skip their guns, beam mounts and parked ships past 9.5 km. Built and syntax-checked only
- [x] Fifth look on a graphics card for the quality steps: `?dev=ipad-mini-6&q=1`, `&q=2` and `&q=3` on `#qa-hold-mute` (picture must stay clean at each step, no white columns after edge smoothing is dropped), and a station seen from beyond 9.5 km and on approach (guns and parked ships must appear without a pop the eye catches). Also a forced graphics reset (`renderer.getContext().getExtension('WEBGL_lose_context').loseContext()` in flight): the page must save and reload to the title, and a third reset inside a minute must show the Graphics Reset card instead of reloading. Also a crawl of every station tab, Pause and Settings at 1133x744 and 844x390 for clipped text, text under 13 px and taps under 44 px **Moved into the PC sign-off below**
- [x] 0.11.0: Planets are solid (ships level off between 1.06 and 1.12 planet radii from the centre; HUD line; autopilot goes round), close-up grain on the planet surface, and wider night-side towns after the laptop saw soft squares from 1.8 radii. Built and shader-checked only
- [x] Planets close up on a graphics card: fly at Aurora's planet from the Solace gate (the ship must level off with no judder and the warning line must show), look at the ground and the night side from the gate and from the floor (grain must read as terrain, not static; towns must be round), and set an autopilot waypoint on the far side of a planet (the ship must go round) **Moved into the PC sign-off below**
- [x] 0.11.0: Story comms wait for the co-pilot's line (the laptop's fourth look saw both boxes in the same spot on the touch layout). Built only
- [x] 0.11.0: Story Acts 2 and 3 written, built and voiced (14 chapters, 120 lines, two new voices). `tools/check_story.js` passes
- [x] Story Acts 2 and 3 played through on a real screen (`#qa-story` walks chapters 8 to 21), and Jacob listens to the new lines, above all the two new voices (Dr. Lys Arden, V.E.R.A.). No new line has been heard by a person **Moved into the PC sign-off below**
- [x] 0.11.0: Story balance checked in the numbers (`tools/story_sim.js`): the story's own pay and kills carry a player to every chapter's rank except three in Act 1 (Hold The Line, Ghosts In The Veil, The Tyrant), which need about six ordinary contracts between them. Acts 2 and 3 never wait on rank, even with no kill XP. The story ends near Rank 15 to 17 with about 3.7 million credits of story pay, enough for three or four ships; the rest come from loot, trade and contracts. No change made
- [x] Story pace felt in play: Act 1 asks for about two side contracts before each of its last three chapters. Confirm that feels right on the iPad **Moved into the PC sign-off below**
- [x] 0.11.0: Offline copy of the game (page and all files kept on the device, updates bring only changed files). Passes the pretend-browser check (`tools/check_offline.mjs`); not yet run in a real browser
- [x] Passed (Jacob, Dec 12: "The ipad testing is all good"): offline play and offline save confirmed on a Home Screen install on the iPad mini: open once online, wait for Offline Play: Ready on the title screen, turn on Airplane Mode, open again, fly, dock, close, reopen, Continue Campaign
- [ ] **Jacob's PC sign-off for 1.0.0** on the test page (RTX laptop, desktop browser, 1920x1080, mouse and keyboard, then a controller). Each line is something only a person at the screen can judge:
  - [ ] Title screen: the camera follows the dogfight with real ships, never pressed against a hull
  - [ ] Hangar and Shipyard: every ship with Laser Cannons, Missile Rack and Engines at level 5 (Workshop), parts sitting on the hull, nothing floating or chunky; the arrows sharp
  - [ ] Hull finish under lights: older hulls (Striker, Bob, Pancake) next to the Sketchfab ships (Executioner, Northstar)
  - [ ] Campaign: dock, take a contract, fly it, sell cargo; a trade run or two feel worth it next to bounties
  - [ ] Harrow: Red Fang mercenaries in red; Vigil: Dominion scouts; Meridian's truss slips; Tarn's tankers and a storm cell from inside (bolt visible, no whiteout)
  - [ ] Fleet Battle: a full battle to the reactor at 400 m gun range, frame rate holds at the 60 fps cap, glow stays on throughout
  - [ ] Story: a chapter or two of Acts 2 and 3 (`#qa-story` walks 8 to 21), the voices of Dr. Lys Arden and V.E.R.A.
  - [ ] Planets close up: Aurora's planet from the Solace gate (levels off, warning shows, gravity pull)
  - [ ] Graphics memory in a long fight: `JSS_DIAG().gfx` texture count stops rising after a second lap
  - [ ] Play offline once (open, turn the connection off, reload)
- [ ] After sign-off: version 1.0.0 public, Showcase listing, delete tex/v123 and models/v123

## P2: Should Have

- [x] 0.11.0: Station Log entries and system notes for all 24 systems proofread in the files (not read in game)
- [x] 0.11.0: lost graphics context handled (save, then reload; a card after two resets in a minute). Built from the browser rules, not yet forced on a real graphics card
- [x] 0.11.0: Market balance checked in the numbers: no trade run made money (stations paid 25% of value and charged 50 to 90%). Fixed with a lower asking price for a station's own surplus, and `tools/check_market.js` guards it. Best single stop about 26,000 cr, median about 12,000, against 33,000 to 50,000 for a bounty contract
- [x] Trade runs and ore prices felt in play after a few runs (numbers only so far) **Moved into the PC sign-off**

## P3: Nice To Have

- [x] D.E.N.I.S.E. warmer-tier lines for the new systems **Closed**: D.E.N.I.S.E. was taken out in 0.19.6

## Live Updates (After 1.0)

- [ ] If Jacob likes the far giants: rings on some of them, and a far giant in the cockpit view's reflections
- [ ] When the monthly Meshy tokens renew: make whole new fleets of ships in Meshy (Jacob: "These are good, I want to expand and make more"). Plan per faction: fighters and warships. Each new warship hull needs engine positions (CAP_ENG) and the weak-point exposure scan (CAP_HP_FIX in src/e_cap.js)
- [ ] Warship boss, next ideas if Jacob wants more: a telegraphed big attack per ship (a sweeping beam or a missile salvo with a warning), and parts that open up in phases (armour plates that slide back over the reactor)
- [ ] Warship engines as a part, once warships move
- [ ] Radio chatter and hails are text with a radio click, no voices. Record lines (Kokoro, like the story cast) if Jacob wants them heard
- [ ] Fleet Battle and the warzone systems get no extra traffic (the battle is already the busiest scene)
- [ ] Demo reel in the Visual Editor (Jacob's note 1, Dec 12): areas, ships, weapons and upgrades from a bot run. Dropped for now (Jacob, Dec 12 14:03: "just complete the work on the games"). A capture script was written and tried (virtual 60 fps clock, scripted scenes for every 0.12.0 fix plus five ships-and-weapons scenes); it ran out of memory in the shared cloud workspace at the iPad mini size. Pick up when asked
- [ ] Jacob's frame-time recording for Visual Editor Review 2
- [ ] Studio shell: the Showcase chip on the title screen is 11 px text. It is the same block in every studio game, so it changes in the shell, not in one game.

## Done

- [x] 0.10.0: galaxy at the planned 24 systems; voices decoded one line at a time; studio device profile; Sector Map fits 24 systems on a phone; Ashgate wrecks
- [x] 0.9.0: galaxy expansion to 16 systems, markets, ore, first-visit lines, two placement fixes
- [x] 0.9.0: live on Dec 11 after Jacob's look at the 16-system tour
- [x] 0.12.2: live on Dec 13 after Jacob's iPad mini test ("All good"). Test page removed
- [x] 0.12.1: live on Dec 12 after Jacob's iPad mini test ("The ipad testing is all good"); 0.10.0 to 0.12.1 reach the public page together. Test page removed
