# Void Ace Credits

Original space combat and space travel game. Gameplay ideas inspired by classic space combat games (fleet starfighter assaults) and space trading games (trade lanes, jump gates, docking). All names, ships, systems and characters are original or freely licensed.

## Models And Textures
- Ships and turrets: Quaternius (quaternius.com) Ultimate Spaceships (May 2021) and Turret Pack (March 2020), CC0 public domain. Converted to GLB in Blender (stored as JSON-wrapped GLB in `models/`), textures resized.
- Hull plating: ambientCG MetalPlates013 and Metal032 (ambientcg.com), CC0.
- Asteroid stone: ambientCG Gravel043 and Ground031 (ambientcg.com), CC0.
- Skies, planets, asteroids, stations, gates and trade lane rings are generated in code.
- Nebula skies and the far gas giants (0.19.6) follow the technique of the BinaryConstruct Skybox Editor (https://github.com/BinaryConstruct/skyboxeditor), MIT licence, Copyright (c) 2026 BinaryConstruct: gradient noise summed as fBm and ridged fBm, domain warp, shelf-and-power shaping and layered clouds, filaments and dust. Its layers follow Spacescape by Alex Peterson (MIT). The noise functions (fBm, ridged fBm, the three-way warp) are adapted from its src/render/noiseGlsl.ts, with an arithmetic hash in place of its lookup textures. Full licence text: `lib/SKYBOXEDITOR-LICENSE.txt`.

## Sound Effects
From the Sonniss GDC game audio bundles (royalty-free, commercial use): Rescopic Sound, BluezoneCorp, David Dumais, Chupapsound, CB Sounddesign, 344 Audio, Mechanical Wave, InMotionAudio, Justsoundeffects, Doex Studio. Trimmed and loudness-matched.
- Storm thunder (`sfx/v130/thunder1-3`): cut from "Free Thunder Ambience" by Gregor Quendel, CC BY 4.0 (opengameart.org/content/thunder-lightning-ambience-field-recording). `thunder4`: "Thunder, Very Close, Rain, 01" by InspectorJ (www.jshaw.co.uk), CC BY 3.0 (opengameart.org/content/thunder-very-close-rain-01). Trimmed, filtered and level-matched.

- Explosion fire and smoke puffs rendered in Blender (Cycles volumes) for this game.

## Co-Pilot Voice
Denise's lines are original writing for this game, voiced with Kokoro v1.0 (hexgrad/Kokoro-82M, Apache 2.0), voice af_heart, run through kokoro-onnx, processed with ffmpeg into cockpit radio chatter.

## Music
- Gustav Holst, The Planets: Mars, Jupiter and Venus (2-minute excerpts), performed by the United States Air Force Band. Public domain (US government work; composition published 1921). Source: Wikimedia Commons.
- Hangar ambience mixed from recorded effects in the Sonniss GDC bundles.

## Code And Fonts
three.js (MIT, lib/THREE-LICENSE.txt). BinaryConstruct Skybox Editor noise method (MIT, Copyright (c) 2026 BinaryConstruct, lib/SKYBOXEDITOR-LICENSE.txt). Fonts (SIL Open Font License 1.1, bundled from Fontsource): Big Shoulders Display and Big Shoulders Stencil Display by Patric King, Barlow Semi Condensed by Jeremy Tribby.

## Hangar
- Sci-Fi Modular MegaKit by Quaternius (quaternius.com), CC0
- Sci-Fi Essentials Kit by Quaternius, CC0 (lockers, shelves, desks, chairs, crates)
- Space Base Bits by Kay Lousberg (kaylousberg.com), CC0 (cargo stacks, containers, hauler)
- Hangar backdrop rendered in Blender (Cycles) from these kits
- Warehouse HDRI (pmndrs drei-assets / Poly Haven), CC0
- Hangar ambience mixed from Jacob's CC0 sound effect library

## New Fighters (Sketchfab, CC Attribution 4.0)
Reduced and re-textured for the game. Licence: https://creativecommons.org/licenses/by/4.0/
- Reaper: "Death Row Spaceship" by blacknibogamestudio — https://sketchfab.com/3d-models/712057c4562d413594beb723f6ec6dd6
- Northstar: "Northstar Fighter Ship" by bcfbox — https://sketchfab.com/3d-models/a45170bb77fc4c568b7d94050ecbf54c
- Delta: "MAX Delta DL Spaceship" by miru302 — https://sketchfab.com/3d-models/364b8b1821164c9c83c9102c235dc331
- Lancer: "Cool Spaceship With Logo" by forbesandrew602 — https://sketchfab.com/3d-models/f4fc805112f542c89a04fc56847f1aac
- Wraith: "Silver Wing" by VertaScan — https://sketchfab.com/3d-models/f171cbff472e4e73acfeca86409d69b6
- Corsair: "Space Ship" by yanix — https://sketchfab.com/3d-models/356a3acb00164c698d657146caa5ebf3

- Station hull panels and radiator grilles: ambientCG MetalPlates008 and MetalPlates017A (CC0), https://ambientcg.com
- Station and pirate outpost guns (Gun_8, Gun_9, Long_1): Quaternius Turret Pack, March 2020 (CC0), https://quaternius.com
- Stations and salvaged pirate modules: Lunar Gateway, NASA 3D Resources (public domain), https://github.com/nasa/NASA-3D-Resources (textures downsized; an agency wordmark painted out)

## Cockpit (Sketchfab, CC Attribution 4.0)
- "Spacefighter Cockpit (Wasp Interdictor)" by Comrade1280 (https://sketchfab.com/comrade1280), https://sketchfab.com/3d-models/spacefighter-cockpit-wasp-interdictor-db4aa67fe1164ec088083d7dac2d273f. Used as the cockpit view (`models/ck_wasp.glb`): textures resized to 1024 px WebP, meshes Draco-compressed, glass and screen materials replaced (the three screens draw the game's own readouts).

## Ship Upgrade Parts (Sketchfab, CC Attribution 4.0)
Textures downsized; the missile's fins recoloured to grey and the thruster repainted gunmetal. Licence: https://creativecommons.org/licenses/by/4.0/
- Laser Cannons pods: "Heavy Sci-Fi Laser Cannon | Weapon" by SUrquh613 — https://sketchfab.com/3d-models/4826a9e0a04c492baffd54bed340ad4c
- Missile Rack missiles: "Sci-fi missile" by robnewman76 — https://sketchfab.com/3d-models/1be9ec86a68d4657920fec178be1626c
- Engine nozzles: "Thruster Can 2" by geo-web — https://sketchfab.com/3d-models/14e671c2fd124d008e31a0fc0b90c830
- Armour plates: "Sci-Fi Roof Panel" by drone86c — https://sketchfab.com/3d-models/44782b7214494c2e8338c27519dbdef8
- Shield units: "Shield Generator" by mmkh — https://sketchfab.com/3d-models/ee57a0f9dcb944148ebf2bd559dae668
- Cargo cases: "Sci-Fi crate / ammunition box (2)" by ul1tka — https://sketchfab.com/3d-models/342efe4d70f94d37a4edd66a15c39502

## System Landmarks (Sketchfab, CC Attribution 4.0)
Licence: https://creativecommons.org/licenses/by/4.0/
- Meridian shipyard slip trusses: "Truss Structure" by JanoschR, vertices welded — https://sketchfab.com/3d-models/5d4285d6ba444b648d5fb9407a337b16
- Tarn fuel skimmers: "Helios Class Cargo Ship" by Planetrix23, textures downsized — https://sketchfab.com/3d-models/95ce29579566436d8225d3e7637a1e8e

## Station Guns and Pirate Hub (Sketchfab, CC Attribution 4.0)
Textures downsized for phones; the point-defence gun repainted in metal plating. Licence: https://creativecommons.org/licenses/by/4.0/
- Station railgun cannons: "Railgun turret" by Obi-Wanya — https://sketchfab.com/3d-models/dec38c449d5c45b68201c7e7c4d14bb4
- Warship reactor: "Sci-Fi Nuclear Reactor | Industrial Energy Core" by emaanrazarizvi, core recoloured — https://sketchfab.com/3d-models/b6324881c26a4a3aa11bd9c36e3fe7dc
- Warship shield generators: "Sci-Fi Shield Generator" by rivetech, simplified — https://sketchfab.com/3d-models/e69f4eeaf4034cd2aee03b89396d1882
- Warship hangar doors: "Blastdoor Export" by ttorion — https://sketchfab.com/3d-models/961c1907a5c84ff9a5e17ffa5e5a0de4
- Station beam emplacements: "Railgun Turret" by Yudha Mfr — https://sketchfab.com/3d-models/1b079166156d406d87ee710bbc6a0233
- Point-defence guns: "PDC-G1-A Turret \"Gnade\"" by LBruene — https://sketchfab.com/3d-models/0cfec21df3dc449cacfdae6ac2dbec90
- Pirate hub: "Gangut space hub" by Comrade1280 — https://sketchfab.com/3d-models/db9e338f04ae402c82f8ebdf12b55f9e

## Co-Pilot Voice
- D.E.N.I.S.E.'s voice: Kokoro-82M text-to-speech, "af_heart" voice (Apache 2.0), https://github.com/hexgrad/kokoro, via kokoro-onnx. Lines are original.
- Dying warship radio calls: Kokoro-82M, voices "bm_lewis", "am_fenrir" and "am_michael" (Apache 2.0), through a studio-made radio filter with static. Lines are original.

- Explosion fire and smoke sprites (tex/fx_atlas.webp): Kenney Particle Pack and explosion sheets by Kenney Vleugels (kenney.nl), CC0.

- Marauder (pirate raider), Resolute (Coalition cruiser) and the station habitat module: generated for the studio with Meshy (Dec 12, 2026), studio-owned.
