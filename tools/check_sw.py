"""Check that each offline cache worker (sw.js) matches the files it lists, in a given commit.

Why (Dec 20): 0.19.4 edited index.html after sw.js was made. The page's fingerprint no longer matched,
so every device that already had the game refused the update and kept playing a week-old build.

Usage: python tools/check_sw.py [commit]   (default HEAD). Exit 1 and list the mismatches if any.
The pre-push hook runs it on every commit being pushed. Fix a failure with: python tools/mksw.py . .
(or `next` for the test page), then commit sw.js with LF line endings.
"""
import hashlib, json, posixpath, re, subprocess, sys

ref = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
if subprocess.run(['git', 'rev-parse', '--verify', '-q', ref + '^{commit}'], capture_output=True).returncode:
    sys.exit(f'Offline cache check: {ref} is not a commit here')
if subprocess.run(['git', 'cat-file', '-e', f'{ref}:sw.js'], capture_output=True).returncode:
    sys.exit(f'Offline cache check: {ref} has no sw.js')


def blob(path):
    path = posixpath.normpath(path)
    r = subprocess.run(['git', 'show', f'{ref}:{path}'], capture_output=True)
    return r.stdout if r.returncode == 0 else None


bad = []
for d in ('', 'next/'):
    sw = blob(d + 'sw.js')
    if sw is None:
        continue
    sw = sw.decode('utf-8')
    m, f = re.search(r"PAGE_HASH = '([^']*)'", sw), re.search(r"FILES = (\{.*?\});", sw)
    if not m or not f:
        bad.append(f'{d}sw.js: no PAGE_HASH or FILES found')
        continue
    want = json.loads(f.group(1))
    want['index.html'] = m.group(1)
    for k, h in want.items():
        data = blob(d + k)
        if data is None:
            bad.append(f'{d}{k}: listed in {d}sw.js but not in the commit')
        elif hashlib.sha1(data).hexdigest()[:12] != h:
            bad.append(f'{d}{k}: changed since {d}sw.js was made')

if bad:
    print(f'Offline cache check FAILED for {ref}:')
    for b in bad[:15]:
        print('  ' + b)
    if len(bad) > 15:
        print(f'  ...and {len(bad) - 15} more')
    print('Returning players would be stuck on their old build. Rebuild: python tools/mksw.py . .  (or: . next)')
    sys.exit(1)
print(f'Offline cache check passed for {ref}')
