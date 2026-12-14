#!/usr/bin/env python3
"""Makes the staging copy of the game page: next/index.html, served at <live address>/next/ once pushed.
Usage: mkstage.py <repo dir>
It is the freshly built game with three changes: it reads every file from the folder above (so it uses the live
models, sounds and textures), it keeps its own pilot under keys starting next: (copied from the real pilot on the first visit, so you start where you are,
but a test can never write the real save; Crash Notes are shared), it carries the Test Tools button (test_kit.js), and
it carries the QA tour (#qa-tour, #qa-hold, #qa-<system id>). Its offline cache worker is next/sw.js (made by mksw.py), which keeps
its own copy of the files apart from the public game's. Build first with src/build.sh."""
import sys, os
repo = sys.argv[1]
s = open(os.path.join(repo, 'index.html'), encoding='utf-8').read()
# Crash Notes (key jss.diag) are let through, so a crash on the test page can still be read with a three-finger tap.
# Every stored key k is read and written as 'next:'+k. The first read of a key the test page has not stored yet copies the
# real one (unless 'next:fresh' asks for a new pilot); writes only ever go to the next: copy. Crash Notes (jss.diag) are shared.
head = ("<head><base href=\"../\"><script>window.JSS_SW='next/sw.js';try{(function(){var S=Storage.prototype,s=S.setItem,g=S.getItem,r=S.removeItem,"
        "ok=function(k){return String(k).indexOf('jss.diag')===0},nx=function(k){return String(k).indexOf('next:')===0?k:'next:'+k};"
        "S.setItem=function(k,v){s.call(this,ok(k)?k:nx(k),v)};"
        "S.getItem=function(k){if(ok(k)||String(k).indexOf('next:')===0)return g.call(this,k);var v=g.call(this,nx(k));if(v===null&&g.call(this,'next:fresh')===null){v=g.call(this,k);if(v!==null)s.call(this,nx(k),v)}return v};"
        "S.removeItem=function(k){r.call(this,ok(k)?k:nx(k))};"
        "S.clear=function(){for(var i=this.length-1;i>=0;i--){var k=this.key(i);if(k&&k.indexOf('next:')===0)r.call(this,k)}}})()}catch(e){}</script>")
assert s.index('<head>') < 200; s = s.replace('<head>', head, 1)
tour = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa_tour.js'), encoding='utf-8').read()
kit = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_kit.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script>\n' + tour + '</script>\n<script>\n' + kit + '</script>\n' + s[i:]
os.makedirs(os.path.join(repo, 'next'), exist_ok=True)
open(os.path.join(repo, 'next', 'index.html'), 'w', encoding='utf-8').write(s)
print('wrote next/index.html', len(s.encode()), 'bytes')
