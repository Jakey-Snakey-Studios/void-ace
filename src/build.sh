#!/bin/bash
# joins the parts into ../index.html
cd "$(dirname "$0")"
python3 - <<'P'
import time
p1=open('p1.html').read().replace('/*FONTS*/',open('fonts.css').read()).replace('__BUILD__',str(int(time.time())))
import os
js=''.join(open(f).read()+'\n' for f in ['a_core.js','b_world.js','c_ships.js','d_fx.js','e_cap.js','e_fs.js','e_loot.js','e_rocks.js','e_weapons.js','m_events.js','n_bases.js','j_voice.js','f_game.js','g_play.js','h_ui.js','l_hangar.js','o_rep.js','k_story.js','p_comms.js','p_log.js','q_flare.js','r_pad.js','t_npc.js','u_feat.js','i_loop.js','s_offline.js'])
js=js.replace('/*STORYVOX*/{}',open('story_vox.json').read().strip() if os.path.exists('story_vox.json') else '{}')
open('../index.html','w').write(p1+js+'</script>\n<script>\n'+open('jss_ctl.js').read()+'</script>\n'+open('jss_back.html').read()+'</body>\n</html>\n')
open('/tmp/nl_mod.mjs','w').write(js)
P
