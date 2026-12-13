# Re-records chosen D.E.N.I.S.E. lines and swaps them into the game in place.
#
#   python tools/voice/denise_rewrite.py <repo> <kokoro model folder> <work folder> <lines.json>
#
# lines.json: [[call, index, "text shown", "text spoken (optional)"], ...]
# Each line is made with Kokoro v1.0 voice af_heart (her voice), toned to match her combat lines (low cut near 150 Hz,
# low-pass at 8 kHz, 3 dB treble cut above 4.5 kHz, light compression; spectral centroid about 3 kHz like the older lines), brought to the loudness of her current lines, then added to the END of
# sfx/denise.mp3 with an ffmpeg stream copy so every older line keeps its place. DEN.i / DEN.t in src/j_voice.js are
# pointed at the new take for that call and index; the old take stays in the file, unused.
# ffmpeg comes from the imageio-ffmpeg package when it is not on PATH.
import sys, os, json, re, shutil, subprocess, numpy as np, soundfile as sf

repo, model, work, spec = sys.argv[1:5]
os.makedirs(work, exist_ok=True)
try:
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FF = shutil.which('ffmpeg')
SR, GAP, PEAK = 44100, 0.25, 0.94
VPATH = os.path.join(repo, 'src', 'j_voice.js'); MP3 = os.path.join(repo, *re.search(r"DEN_FILE = '([^']+)'", open(VPATH, encoding='utf-8').read()).group(1).split('/'))  # the file the build loads

def run(*a): subprocess.run([FF, '-v', 'error', '-y', *a], check=True)
def decode(path):
    out = os.path.join(work, '_d.f32'); run('-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), out); return np.fromfile(out, dtype=np.float32)
def db(v): return 20 * np.log10(max(v, 1e-9))
def active(x, th=0.006):
    e = np.abs(x) > th * max(1e-9, np.abs(x).max()); i = int(np.argmax(e)); j = len(e) - int(np.argmax(e[::-1])); return i, j

src = open(VPATH, encoding='utf-8').read()
m = re.search(r'const DEN = (\{.*?\});\n', src, re.S); D = json.loads(m.group(1))
L = json.load(open(spec, encoding='utf-8'))

# loudness target: the median RMS of her current lines
old = decode(MP3)
skip = {(l[0], l[1]) for l in L}  # never measure the lines being replaced, or anything past the end of the file
rms = [db(np.sqrt((old[int(o * SR):int((o + d) * SR)] ** 2).mean())) for k in D['i'] for j, (o, d) in enumerate(D['i'][k][:2]) if (k, j) not in skip and (o + d) * SR < len(old)]
assert rms, 'no lines to measure'
TARGET = float(np.median(rms)); print('her lines sit at', round(TARGET, 1), 'dB RMS')

from kokoro_onnx import Kokoro
K = Kokoro(os.path.join(model, 'kokoro-v1.0.onnx'), os.path.join(model, 'voices-v1.0.bin'))
takes = []
for n, l in enumerate(L):
    k, j, shown = l[0], l[1], l[2]; spoken = l[3] if len(l) > 3 else shown
    a, sr = K.create(spoken, voice='af_heart', speed=1.0, lang='en-us'); raw = os.path.join(work, f'raw_{n}.wav'); sf.write(raw, a, sr)
    tmp = os.path.join(work, f'proc_{n}.wav')
    run('-i', raw, '-af', 'aresample=44100,highpass=f=150,lowpass=f=8000,treble=g=-3:f=4500,acompressor=threshold=-24dB:ratio=3:attack=4:release=80:makeup=1', '-ac', '1', '-ar', str(SR), tmp)
    x, _ = sf.read(tmp); i0, i1 = active(x); x = x[i0:i1]
    for _ in range(3):
        x = x * 10 ** ((TARGET - db(np.sqrt((x ** 2).mean()))) / 20)
        over = np.abs(x) > PEAK * .8; x[over] = np.sign(x[over]) * (PEAK * .8 + PEAK * .2 * np.tanh((np.abs(x[over]) - PEAK * .8) / (PEAK * .2)))
    f = int(SR * .004); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    takes.append(x.astype(np.float32)); print(k, j, round(len(x) / SR, 2), 's:', shown)

gap = np.zeros(int(SR * GAP), np.float32); parts = [gap]; starts = []; pos = len(gap)
for x in takes: starts.append((pos, len(x))); parts += [x, gap]; pos += len(x) + len(gap)
nw = os.path.join(work, 'new.wav'); sf.write(nw, np.concatenate(parts), SR, subtype='PCM_16')
probe = subprocess.run([FF, '-i', MP3], capture_output=True, text=True).stderr
br = re.search(r'(\d+) kb/s', probe); ar = re.search(r'(\d+) Hz', probe)
run('-i', nw, '-c:a', 'libmp3lame', '-b:a', (br.group(1) if br else '48') + 'k', '-ar', ar.group(1) if ar else str(SR), '-ac', '1', os.path.join(work, 'new.mp3'))
lst = os.path.join(work, 'list.txt'); open(lst, 'w').write(f"file '{os.path.abspath(MP3)}'\nfile '{os.path.abspath(os.path.join(work, 'new.mp3'))}'\n".replace('\\', '/'))
out = os.path.join(work, 'denise.mp3'); run('-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out)
b = decode(out); n0 = len(old) - SR // 2
assert np.abs(old[:n0] - b[:n0]).max() < 2e-3, 'older lines moved'
base = len(old)
for l, x, (p, n) in zip(L, takes, starts):
    lo = max(0, base + p - int(SR * .2)); seg = b[lo:lo + n + int(SR * .4)]; mm = min(len(x), SR)
    at = lo + int(np.argmax(np.correlate(seg[:mm + int(SR * .4)], x[:mm], 'valid')))
    off, dur = round(at / SR - .035, 3), round(n / SR + .07, 3); assert off + dur < len(b) / SR
    D['i'][l[0]][l[1]] = [off, dur]; D['t'][l[0]][l[1]] = l[2]
shutil.copy(out, MP3)
open(VPATH, 'w', encoding='utf-8', newline='\n').write(src.replace(m.group(0), 'const DEN = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'))
print(len(L), 'lines swapped in; denise.mp3 is now', round(len(b) / SR, 1), 's')
