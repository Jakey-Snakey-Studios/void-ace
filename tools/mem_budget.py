#!/usr/bin/env python3
"""Graphics memory budget, counted from the files (no browser needed).

Usage: python3 tools/mem_budget.py [repo] [--w 1133 --h 744 --dpr 1.4 --cap 512 --msaa 2]

Adds up what the game holds on the graphics card on a tablet or phone, in the three places it can be:
  * every texture inside the models and in tex/, at the size the device profile shrinks it to at load, with its smaller copies (x 1.33)
  * the textures the game paints itself from those files (a bump map and a shine map for each ship paint scheme)
  * the off-screen buffers the picture is built in (sky, scene, glow, planet, reflections) at the given screen size
The game sends a texture to the card the first time it is drawn. On phones and tablets it lets go again (see "graphics memory" in
src/i_loop.js): the hangar holds no station or enemy textures, flight holds none of the hangar's, and in flight anything the system on
screen does not use goes once the count nears the budget. So the three totals below are the most each place can hold.
Defaults are the iPad mini 6 (1133 x 744 points drawn at 1.4x, textures capped at 512 px, hangar walls and floor at 1024, station and
prop detail maps at 256, 2x edge smoothing). The studio budget is 250 MB. Exit code 1 when the hangar or an ordinary system is over it.
The same count runs in the game: JSS_DIAG().gfx in the browser console gives the live figure to hold against these."""
import sys, os, json, base64, struct, argparse

def img_size(b):
    if b[:8] == b'\x89PNG\r\n\x1a\n': return struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        i = 2
        while i < len(b):
            if b[i] != 0xFF: i += 1; continue
            m = b[i + 1]
            if m in (0xC0, 0xC1, 0xC2): h, w = struct.unpack('>HH', b[i + 5:i + 9]); return w, h
            i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP':
        k = b[12:16]
        if k == b'VP8X': return 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')
        if k == b'VP8 ': w, h = struct.unpack('<HH', b[26:30]); return w & 0x3FFF, h & 0x3FFF
        if k == b'VP8L': n = int.from_bytes(b[21:25], 'little'); return 1 + (n & 0x3FFF), 1 + ((n >> 14) & 0x3FFF)
    return None

def glb_images(buf):
    """-> list of (width, height, is_colour_only) for each texture source that a material uses"""
    jl = struct.unpack('<I', buf[12:16])[0]; j = json.loads(buf[20:20 + jl]); bin0 = 20 + jl + 8
    use = {}  # image index -> set of slots
    for m in j.get('materials', []):
        pbr = m.get('pbrMetallicRoughness', {})
        for slot, ref in (('map', pbr.get('baseColorTexture')), ('mr', pbr.get('metallicRoughnessTexture')), ('normal', m.get('normalTexture')), ('ao', m.get('occlusionTexture')), ('emis', m.get('emissiveTexture'))):
            if ref is None: continue
            t = j['textures'][ref['index']]; src = t.get('source', (t.get('extensions', {}).get('EXT_texture_webp', {}) or {}).get('source'))
            if src is not None: use.setdefault(src, set()).add(slot)
    out = []
    for i, im in enumerate(j.get('images', [])):
        if i not in use or 'bufferView' not in im: continue
        bv = j['bufferViews'][im['bufferView']]; o = bin0 + bv.get('byteOffset', 0); s = img_size(buf[o:o + bv['byteLength']])
        if s: out.append((s[0], s[1], use[i] <= {'map', 'emis'}))
    return out

def mb(w, h, bpp=4, mips=True): return w * h * bpp * (4 / 3 if mips else 1) / 1048576
def capped(w, h, cap): k = min(1, cap / max(w, h)); return max(1, round(w * k)), max(1, round(h * k))

ap = argparse.ArgumentParser(); ap.add_argument('repo', nargs='?', default='.')
ap.add_argument('--w', type=float, default=1133); ap.add_argument('--h', type=float, default=744); ap.add_argument('--dpr', type=float, default=1.4)
ap.add_argument('--cap', type=int, default=512); ap.add_argument('--msaa', type=int, default=2); ap.add_argument('--sky', type=int, default=1024); ap.add_argument('--budget', type=float, default=250)
a = ap.parse_args(); R = a.repo; tablet = min(a.w, a.h) >= 500; det = 256 if a.cap <= 512 else a.cap
MOD = {}  # model -> MB at this profile
for f in sorted(os.listdir(os.path.join(R, 'models'))):
    p = os.path.join(R, 'models', f)
    if f.endswith('.json'):
        j = json.load(open(p))
        if 'glb' not in j: continue
        buf = base64.b64decode(j['glb'])
    elif f.endswith('.glb'): buf = open(p, 'rb').read()
    else: continue
    k = f.rsplit('.', 1)[0]; tot = 0
    colcap = 1024 if (k == 'hangar_kit' and tablet and a.cap >= 512) else a.cap
    detcap = det if (k in ('hangar_props', 'gateway') or k.startswith('sf_')) else a.cap  # stations, guns and props: small detail maps
    for w, h, col in glb_images(buf): tot += mb(*capped(w, h, colcap if col else detcap))
    if tot: MOD[k] = tot
SHARED = ('plates_', 'metal_', 'pnl_', 'hex_', 'fx_'); skins = 0; shared = 0; backdrop = 0
for f in sorted(os.listdir(os.path.join(R, 'tex'))):
    if os.path.isdir(os.path.join(R, 'tex', f)): continue  # tex/load (loading pictures) and versioned test folders
    s = img_size(open(os.path.join(R, 'tex', f), 'rb').read(64))
    if not s or f.startswith('env_'): continue
    if f.startswith('hangar_'): backdrop += mb(*s)  # the hangar backdrop is loaded at full size
    elif f.startswith(SHARED): shared += mb(*capped(s[0], s[1], a.cap))
    else: skins += 1; skin = mb(*capped(s[0], s[1], a.cap)) + mb(512, 512) + mb(min(512, det), min(512, det))  # the paint, its bump map and its shine map
pw, ph = round(a.w * a.dpr), round(a.h * a.dpr); px = pw * ph / 1048576
B = dict(sky=a.sky * a.sky * 6 * (4 if a.cap <= 512 else 8) / 1048576,  # phones and tablets keep the sky in 8 bits a colour
          refl=mb(768, 1024, 8, False), hrefl=mb(384, 512, 8, False), fs=px * 8, scene=px * 8 * (1 + a.msaa) + px * 4 * max(1, a.msaa),
         glow=px / 4 * 8 * (1 + 2 * (1 + 1 / 4 + 1 / 16 + 1 / 64 + 1 / 256)), planet=2 * mb(1024, 512), screen=px * 4 * (2 if tablet and a.msaa else 3))  # iPads: the screen has no depth buffer of its own
always = B['sky'] + B['fs'] + B['scene'] + B['glow'] + B['screen'] + B['hrefl']
ships = {k: v for k, v in MOD.items() if k.startswith('ship_')}; big = max(ships.values()); bigk = max(ships, key=ships.get)[5:]
station = MOD.get('gateway', 0) + sum(v for k, v in MOD.items() if k.startswith('sf_') and k != 'sf_pirhub')
def show(title, rows):
    t = sum(r[0] for r in rows); print(f'{title}')
    for v, n in rows: print(f'  {v:7.1f} MB  {n}')
    print(f'  {t:7.1f} MB  total{"   OVER the " + format(a.budget, ".0f") + " MB budget" if t > a.budget else ""}\n'); return t
print(f'Graphics memory at {pw} x {ph} px, textures capped at {a.cap} px (budget {a.budget:.0f} MB)\n')
bufrow = (always, f'buffers always held: sky {B["sky"]:.0f}, scene with {a.msaa}x edge smoothing {B["scene"]:.0f}, full-screen pass {B["fs"]:.0f}, glow {B["glow"]:.0f}, screen {B["screen"]:.0f}, hangar reflections {B["hrefl"]:.1f}')
space = [bufrow, (B['refl'] + B['planet'], 'hull reflections of the sky and the planet'), (station, 'the station and its guns'), (shared, 'shared plating, panel and effect textures')]
h = show('In the hangar', [bufrow, (MOD.get('hangar_kit', 0), 'hangar walls, floor and fittings'), (MOD.get('hangar_props', 0), 'hangar props'), (backdrop, 'hangar backdrop picture'),
                           (big + shared, f'the largest ship on the pad ({bigk}) and shared plating')])
q = show('In flight, an ordinary system (your ship, traders and one faction: five paint schemes)', space + [(big, f'your ship, if it is the largest ({bigk})'), (5 * skin, 'five paint schemes')])
own = sorted(ships.values(), reverse=True)
x = show('In flight, the busiest it gets (a Coalition and pirate fleet battle at a pirate base)', space + [(MOD.get('sf_pirhub', 0), 'pirate hub'), (6.0, 'shield generator pieces (half-size copies of hangar sheets)'),
                                                 (sum(own[:5]), 'five ships with their own texture sets'), (8 * skin, 'eight paint schemes')])
print(f'For scale: with nothing let go the game would hold {always + B["refl"] + B["planet"] + sum(MOD.values()) + backdrop + shared + skins * skin:.0f} MB once every model had been seen.')
if h > a.budget or q > a.budget: print('OVER BUDGET'); sys.exit(1)
if x > a.budget: print('The busiest battle is over the budget by a little: in flight the game lets go of everything the system does not use, but what is on screen has to stay.')
