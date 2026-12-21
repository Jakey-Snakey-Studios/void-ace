#!/usr/bin/env python3
"""Makes the offline cache worker (sw.js) for a built page.
Usage: mksw.py <repo dir> <page dir, relative to the repo: '.' for the public game, 'next' for the test page>
It lists every file the game can ask for (models, sounds, textures, music, the three.js files, icons) with a
fingerprint of its contents, plus the page itself, and writes <page dir>/sw.js from tools/sw_template.js.
Run it after the page is built; tools/stage.sh does that for the test page."""
import sys, os, json, hashlib
repo, page = sys.argv[1], sys.argv[2].strip('/') or '.'
here = os.path.dirname(os.path.abspath(__file__))
fp = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:12]
up = '' if page == '.' else '../' * (page.count('/') + 1)
files = {}
for d in ['models', 'sfx', 'tex', 'music', 'lib']:
    for root, _, names in os.walk(os.path.join(repo, d)):
        for n in sorted(names):
            if n.startswith('.') or n.endswith('.txt'): continue
            p = os.path.join(root, n); files[up + os.path.relpath(p, repo).replace(os.sep, '/')] = fp(p)
for n in ['manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'jss-dev.js', 'jss-cursor.js', 'jss-cursor2.js']:
    p = os.path.join(repo, n)
    if os.path.exists(p): files[up + n] = fp(p)
pagefile = os.path.join(repo, page, 'index.html')
name = 'void-ace' if page == '.' else 'void-ace-' + page.replace('/', '-')
old = ['void-ace-next'] if page == '.' else []  # the public game clears the test page's copy off the device
s = open(os.path.join(here, 'sw_template.js'), encoding='utf-8').read()
s = s.replace('__NAME__', name).replace('__OLD__', json.dumps(old)).replace('__PAGE_HASH__', fp(pagefile)).replace('__FILES__', json.dumps(dict(sorted(files.items())), separators=(',', ':')))
out = os.path.join(repo, page, 'sw.js'); open(out, 'w', encoding='utf-8').write(s)
total = sum(os.path.getsize(os.path.join(repo, page, k)) for k in files) + os.path.getsize(pagefile)
print('wrote', os.path.relpath(out, repo), len(files) + 1, 'files,', round(total / 1e6, 1), 'MB to keep offline')
