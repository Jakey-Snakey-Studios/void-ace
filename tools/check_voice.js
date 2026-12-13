// Voice check: every spoken line must play whole, and nothing from its neighbours, when it is cut out of its MP3 and decoded alone.
// Runs the game's own mp3Frames and voxClip (from src/j_voice.js) with ffmpeg standing in for the browser's decoder, three ways:
//   as ffmpeg decodes a cut (sound 25 ms late), as a decoder that trims its run-in (sound on time, clip 25 ms shorter),
//   and as a decoder that drops the first frame of a cut.
// Usage: node tools/check_voice.js .     (needs ffmpeg)
const fs = require('fs'), cp = require('child_process'), path = require('path');
const root = path.resolve(process.argv[2] || '.'), sr = 44100, TMP = fs.mkdtempSync('/tmp/voxchk-');
const jv = fs.readFileSync(root + '/src/j_voice.js', 'utf8');
const grab = (name) => { const a = jv.indexOf('function ' + name + '('); let d = 0, i = jv.indexOf('{', a); for (; i < jv.length; i++) { if (jv[i] === '{') d++; else if (jv[i] === '}' && !--d) break } return jv.slice(a, i + 1) };
const dec = (buf) => { fs.writeFileSync(TMP + '/c.mp3', Buffer.from(buf)); cp.execSync(`ffmpeg -v error -y -i ${TMP}/c.mp3 -f f32le -ac 1 -ar ${sr} ${TMP}/c.f32`); const b = fs.readFileSync(TMP + '/c.f32'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) };
let MODE = 0;
const AC = { decodeAudioData: (ab) => { try { let p = dec(ab); if (MODE === 1) p = p.subarray(1105); if (MODE === 2) p = p.subarray(1152); return Promise.resolve({ pcm: p, duration: p.length / sr }) } catch (e) { return Promise.reject(e) } } };
const M = Math, VOX = {};
eval(grab('mp3Frames') + '\n' + grab('voxAdd') + '\n' + grab('voxClip') + '\nglobalThis.__v = { voxAdd, voxClip }');
const DEN = JSON.parse((() => { const l = jv.split('\n').find(x => x.startsWith('const DEN = ')); return l.slice(l.indexOf('{'), l.lastIndexOf('}') + 1) })());
const SV = JSON.parse(fs.readFileSync(root + '/src/story_vox.json', 'utf8'));
const sets = { denise: [] }; for (const k in DEN.i) DEN.i[k].forEach((l, j) => sets.denise.push([k + '#' + j, l[0], l[1]]));
for (const w in SV.spk) { sets['story_' + w] = []; for (const k in SV.spk[w].i) SV.spk[w].i[k].forEach((l, j) => sets['story_' + w].push([k + '#' + j, l[0], l[1]])) }
const every = +process.argv[3] || 1;
(async () => {
  let bad = 0, n = 0, whole = 0, mem = 0;
  for (const f in sets) {
    const file = fs.readFileSync(f === 'denise' ? `${root}/` + (fs.readFileSync(`${root}/src/j_voice.js`, 'utf8').match(/DEN_FILE = '([^']+)'/) || [0, 'sfx/denise.mp3'])[1] : `${root}/sfx/${f}.mp3`), ab = file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
    MODE = 0; const full = dec(ab); __v.voxAdd(f, ab);
    if (VOX[f].whole) { console.log('PROBLEM', f, 'has no usable frame table: it would be decoded whole'); bad++; continue }
    const en = (p, a, b) => { let s = 0; for (let i = M.max(0, a); i < M.min(p.length, b); i++) s += p[i] * p[i]; return s };
    for (let li = 0; li < sets[f].length; li += every) {
      const [k, off, dur] = sets[f][li];
      const head = M.floor((off - .06) * sr / 1152) - 10 <= 0; // this cut starts at the start of the file and keeps its header: it decodes as the whole file does
      for (MODE = 0; MODE < (head ? 1 : 3); MODE++) {
        const c = await __v.voxClip(f, off, dur); n++;
        if (VOX[f].whole) { whole++; bad++; console.log('PROBLEM', f, k, 'mode', MODE, 'fell back to whole-file decode'); VOX[f].whole = false; continue }
        mem = M.max(mem, c.buf.pcm.length * 4);
        const a = M.round(c.at * sr), b = M.min(c.buf.pcm.length, M.round((c.at + c.len) * sr)), played = c.buf.pcm.subarray(a, b);
        // the line as the whole-file decode has it, with 10 ms either side (old lines start a few ms before their listed offset)
        const ra = M.round((off - .01) * sr), rb = M.min(full.length, M.round((off + dur + .01) * sr)), ref = full.subarray(ra, rb), eRef = en(full, ra, rb);
        const ePlayed = en(played, 0, played.length);
        // 1) all of the line's sound is inside what gets played (energy matches within 0.1%)
        // 2) nothing else is: the played window holds no more sound than the line itself
        const ok = M.abs(ePlayed - eRef) <= eRef * 1e-3 + 1e-6;
        // 3) the line does not start at the very edge: at least 15 ms of quiet at both ends of the played window
        const q = 662, lead = M.sqrt(en(played, 0, q) / q), tail = M.sqrt(en(played, played.length - q, played.length) / q);
        if (!ok || (lead > .002 && off > .05) || tail > .002) { bad++; console.log('PROBLEM', f, k, 'mode', MODE, 'energy', (ePlayed / eRef).toFixed(4), 'edge rms', lead.toFixed(4), tail.toFixed(4)) }
      }
    }
    console.log(f + ':', sets[f].length, 'lines,', (full.length / sr).toFixed(0) + ' s; whole decode at 48 kHz would hold', (full.length / sr * 48000 * 4 / 1e6).toFixed(0), 'MB');
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`${n} cuts checked. Largest single line in memory: ${(mem / 44100 * 48000 / 1e6).toFixed(1)} MB.`);
  console.log(bad ? `${bad} PROBLEMS` : 'No problems found');
  process.exit(bad ? 1 : 0);
})();
