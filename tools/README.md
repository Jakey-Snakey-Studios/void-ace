# Void Ace: Studio Tools

Not part of the game. These are the checks and helpers used before an update goes live.

- `check_galaxy.js`: reads the system table from `src/` and checks it: gates lead both ways, nothing sits inside a planet, every station has a market, every asteroid field has ore, every system can be reached. Run `node tools/check_galaxy.js .` from the repo folder.
- `check_voice.js`: runs the game's own voice code against every spoken line in every voice file and checks that each line can be cut out and played alone without a click or a missing word. Run `node tools/check_voice.js .` (needs ffmpeg, takes under a minute).
- `check_map.js`: runs the game's own Sector Map drawing code at phone and tablet sizes and reports any label that covers another label, a system or the panel edge. Run `node tools/check_map.js .`.
- `check_glsl.mjs`: compiles every shader in the built game with the Khronos reference compiler (`glslangValidator`, from the `glslang-tools` system package), wrapped the way three.js wraps it for WebGL2, and scans shader text added to three.js's own materials for reserved words. A shader that fails to compile draws its object blank on every device, and no other check here compiles shaders. After `bash src/build.sh`, run `node tools/check_glsl.mjs .`.
- `lint.config.mjs`: settings for a code check of the built game (names used but never defined, duplicate keys). After `bash src/build.sh`, run `eslint -c tools/lint.config.mjs /tmp/nl_mod.mjs`. Known and harmless: APP_NATIVE, JSSDEV, JSSCTL, URLSearchParams, and two duplicate keys.
- `qa_tour.js`: a tour mode for test pages. `#qa-tour` flies through every system for 10 seconds each with a label naming the system, the frame rate and any script errors. `#qa-hold` starts a campaign and waits. It never saves.
- `mkstage.py`: writes `next/index.html`, a staging copy of the fresh build that is served beside the live game and cannot touch a saved pilot. Use it to look at a build on a real screen before the main page changes. Remove `next/` again when the build ships.
- `mkpreview.py`: writes the page for the private preview (watch mode, QA tour included).

- `check_story.js`: checks the story table: every chapter's system, station or base exists and can be reached from Haven with the jump holes charted by then, every scene line has a speaker with a comms colour and a Log entry, and every line's sound sits inside its voice file without overlapping another. Prints the rank each chapter needs beside the XP the story has paid by then. Run `node tools/check_story.js .`.
- `check_market.js`: checks the station markets: no station both sells a good and pays extra for it, nothing can be bought and sold back at one counter for a profit at any Barter level, and every good on sale makes money at three or more other stations (two for contraband). Its price rule mirrors the Trade tab in `src/h_ui.js`; change both together. Run `node tools/check_market.js .`.
- `mem_budget.py`: counts graphics memory from the files, with no browser: every model and paint texture at the size the device profile shrinks it to, the textures the game paints from them, and the off-screen buffers, for the hangar, an ordinary system and the busiest fleet battle. Defaults are the iPad mini 6 and the studio's 250 MB budget; `--w 844 --h 390 --dpr 2 --msaa 0 --sky 512` gives a phone. Exit code 1 when the hangar or an ordinary system is over. The game counts the same way while it runs: `JSS_DIAG().gfx`. Run `python3 tools/mem_budget.py .`.
- `story_sim.js`: walks the story with the rank each chapter needs and prints where story pay and kills fall short. Run `node tools/story_sim.js .`.
- `qa_tour.js` story walk: `#qa-story` plays chapters 8 to 21 in order (opening scene, 16 seconds in the mission area, then the ending scene); `#qa-storyall` starts at chapter 1. Add `-mute` for silence.
- `?dev=ipad-mini-6` (or another profile id from the table in `src/p1.html`) on any page address runs that device's graphics settings on a computer.

- `mkloadart.js`: shoots the loading screen pictures (`tex/load/<id>.webp`), one per system, from inside the staged game with SwiftShader, so no graphics card is needed. Re-run it when a system's sky, planet or station changes. See the file for usage.
- `clean_paint.py`: cleans a Quaternius ship paint: flattens painted weathering inside each panel and keeps the markings sharp. Run once on all 14 Quaternius paints on Dec 13; see the file for usage.
- **New art on the test page (Dec 13 lesson):** the test page reads models, textures and sounds from the live folders, so overwriting a file in `models/`, `tex/` or `sfx/` changes the public game at once, before the iPad mini test. Put changed art in a versioned folder (`tex/v123/`, `models/v123/`) and point the new build at it (`NEW_TEX` and `NEW_MODELS` in `src/a_core.js`). When the build ships, move the files back over the old ones and empty the lists.
- `stage.sh`: builds, checks the syntax, writes the test page (`next/index.html`) and the layout page (`next/ui.html`) from that build, then restores the public page file. Always stage with this: running the staging tools after restoring the public page puts the old public build on the test page.
- `mkuitest.py`: writes the layout page (`next/ui.html`), the game's real HTML and CSS with stand-in content and no 3D, for checking layout where there is no graphics card. Query: `w`, `h` (screen size), `tab=1` (tablet zoom), `touch=1`, `scr=title|hud|hangar|pause|station`; on the HUD screen `hero=1` (Hero Ship meter), `hint=1` (hint bar), `dock=0` (no Dock button), `comms=1` (a story panel), `sub=0` (no co-pilot line), `msg=0` (no zone banner); on the station screen `t=<tab>`.
- `mknogl.py`: writes the no-3D test page (`next/nogl.html`), the real staged game with three.js's renderer swapped for one that draws nothing (`next/nogl_three.js`), so every menu and HUD screen of the real game can be walked in a browser with no graphics card. Sound is always off. Query: `touch=1` (touch controls), `seed=rich` (a late-game pilot with money, ships and upgrades, docked), `dev=ipad-mini-6`. `next/frame.html?w=&h=&src=` shows a page at a given screen size. `stage.sh` runs it. Test tooling only: it goes when `next/` is removed at ship time.

Release order: build, `node --check`, `check_glsl.mjs`, `check_galaxy.js`, `check_voice.js`, `check_map.js`, `check_story.js`, `check_market.js`, `mem_budget.py`, stage, look at every changed thing on a real screen, run it on the iPad mini, then ship.

## Voice Lines (`voice/`)

How the D.E.N.I.S.E. first-visit lines for the eight new systems were made, so the next batch sounds the same.

1. `gen.py lines.json 1.0 <model folder>`: Kokoro v1.0 (kokoro-onnx), voice `af_heart`, speed 1.0. One raw wav per line.
2. `proc.sh raw.wav out.wav`: matches loudness and tone to the lines already in the game (about -16 dB RMS, peaks under -2 dB).
3. Join the new lines with 0.25 s of silence between them, encode as MP3 (mono, 44.1 kHz, 48 kbps), and add the block to the END of `sfx/denise.mp3` with an ffmpeg stream copy, so every older line keeps its position.
4. Find each new line's start in the joined file and add `[start, length]` and the text to `DEN` in `src/j_voice.js`.

`voice/lines_sys_2.json` holds the text of the second batch (Halcyon to Lantern), made the same way and added to the end of the sprite.

### Story lines for Acts 2 and 3 (`voice/story_acts23.json`, `voice/story_build.py`)

`story_acts23.json` is the script: for each chapter, the opening, mid-flight and ending scenes as lists of speaker and line. `python3 tools/voice/story_build.py <repo> <kokoro folder> <work folder> all` records every line with the cast's voices, matches loudness to the Act 1 lines, adds the new sound to the end of each speaker's file without touching what is already there, and rewrites `src/story_vox.json`. Voices: D.E.N.I.S.E. `af_heart`, Hale `bf_emma`, Vex `af_bella`, Kade `bm_george` (0.82), Arden `af_sarah` (0.95), V.E.R.A. `af_kore` (0.92). Quill has no close match among the voices, so he has no new lines.
- `mksw.py <repo> <page dir>`: makes the offline cache worker `sw.js` for a built page from `sw_template.js` (`.` for the public game, `next` for the test page; `stage.sh` runs it for the test page). Run it for `.` after `src/build.sh` when shipping, so the public page and its worker go out together. The page only registers it on the live site, or with `?sw=1` on a local server. `next/ui.html?scr=title&sw=1` installs the test page's worker and shows its progress without any 3D.
- `check_sw.py [commit]`: checks that `sw.js` and `next/sw.js` match every file they list (the page included) in a commit. The pre-push hook (`.git/hooks/pre-push`, local to this machine) runs it on every push and blocks a mismatch, which would leave returning players stuck on an old build (it happened with 0.19.4).
- `check_offline.mjs`: runs `next/sw.js` through a pretend browser (first visit, background copy, no connection, update, failed files).
