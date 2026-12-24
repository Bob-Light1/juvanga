// Joins the pictures and the sound of each lesson, encodes the files the site serves and lists them for the page:
//   FFMPEG=/path/to/ffmpeg node studio/publish.mjs <work directory> [1,4] [--preset=medium]
// Reads <work>/<lesson>/{slice-*.mkv, mix.wav, reading.wav, reading-blocks.json, poster.png}. Writes hashed files under
// apps/web/public/media/lessons/ and apps/web/src/content/lesson-media.json. A lesson already encoded is only listed again.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { root } from './browser.mjs';
import { parseLine } from './engine/script-parser.js';
import { course, lessons } from './script.js';

const [work, ...rest] = process.argv.slice(2), only = rest.find(item => /^[\d,]+$/.test(item))?.split(',');
const preset = rest.find(item => item.startsWith('--preset='))?.split('=')[1] ?? 'medium', encoder = process.env.FFMPEG ?? 'ffmpeg';
const address = `/media/lessons/${course.id}-v${course.version}`, folder = path.join(root, 'apps/web/public', address), manifestFile = path.join(root, 'apps/web/src/content/lesson-media.json');
fs.mkdirSync(folder, { recursive: true });

function run(...options) {
  const { status, stderr } = spawnSync(encoder, ['-hide_banner', '-loglevel', 'error', '-y', ...options.flat()], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (status) throw new Error(`Encoder: ${stderr.slice(-1500)}`);
}
/** "avc1.640028", "av01.0.08M.08", "mp4a.40.2" or "opus", read in the file itself: the browser is asked about exactly what it will receive. */
function mime(file, kind) {
  const bytes = fs.readFileSync(file).subarray(0, 4096), after = box => { const at = bytes.indexOf(box); return at < 0 ? undefined : bytes.subarray(at + 4); };
  const avc = after('avcC'), av1 = after('av1C'), codecs = [after('dOps') ? 'opus' : 'mp4a.40.2'];
  if (kind === 'video') {
    if (!avc && !av1) throw new Error(`No known picture track at the start of ${file}`);
    codecs.unshift(avc ? `avc1.${avc.subarray(1, 4).toString('hex')}` : `av01.${av1[1] >> 5}.${String(av1[1] & 31).padStart(2, '0')}${av1[2] >> 7 ? 'H' : 'M'}.${av1[2] >> 6 & 1 ? '10' : '08'}`);
  }
  return `${kind}/mp4; codecs="${codecs.join(', ')}"`;
}
/** The name carries the content, so a browser may keep the file for ever. */
function keep(file, name) {
  const bytes = fs.readFileSync(file), hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10), served = `${name}.${hash}${path.extname(file)}`;
  for (const old of fs.readdirSync(folder)) if (old.startsWith(`${name}.`) && old !== served) fs.rmSync(path.join(folder, old));
  fs.copyFileSync(file, path.join(folder, served));
  if (bytes.length > 25 * 1024 * 1024) throw new Error(`${served} exceeds the 25 MiB the host accepts`);
  return { src: `${address}/${served}`, bytes: bytes.length };
}
// Fragments of a few seconds that each stand alone: what a player needs to start before the end of the download. Without
// B-frames, picture and sound both start at zero in every player; it costs about 4 % more bytes.
const fragments = ['-movflags', '+frag_keyframe+empty_moov+default_base_moof'];
/** Compression can lift a peak of the sound to 0 dB, where a loudspeaker may crackle. The sound alone is then encoded again, its highest peaks held lower. */
function hold(out, source, options) {
  for (const limit of [.75, .65, .55]) {
    const { stderr } = spawnSync(encoder, ['-hide_banner', '-nostats', '-i', out, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (Number(stderr.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) < 0) return;
    const part = `${out}.part${path.extname(out)}`; run('-i', out, '-i', source, '-map', '0:v?', '-map', '1:a', '-c:v', 'copy', '-af', `alimiter=limit=${limit}:level=false`, ...options, part); fs.renameSync(part, out);
  }
}
const h264 = ['-c:v', 'libx264', '-preset', preset, '-tune', 'animation', '-profile:v', 'high', '-bf', '0', '-g', '60', '-keyint_min', '60', '-sc_threshold', '0'];
const versions = {
  high: { width: 1080, height: 1350, picture: [...h264, '-crf', '25', '-level', '4.0', '-maxrate', '2500k', '-bufsize', '5000k'], sound: ['-c:a', 'aac', '-b:a', '112k'] },
  light: { width: 720, height: 900, picture: [...h264, '-crf', '28', '-level', '3.1', '-maxrate', '700k', '-bufsize', '1400k'], sound: ['-c:a', 'aac', '-b:a', '64k'] },
  // For the browsers that leave out formats under licence, such as Opera on Linux. Nearly as sharp as the high version and much lighter, so one copy
  // is enough. Without "tune" and "enable-tf", a blink left a trace around the eyes; a whole picture every four seconds instead of two saves a fifth.
  open: { width: 1080, height: 1350, picture: ['-c:v', 'libsvtav1', '-preset', '7', '-crf', '36', '-svtav1-params', 'tune=0:enable-tf=0', '-g', '120'], sound: ['-c:a', 'libopus', '-b:a', '64k'] },
};
const colours = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { courses: {} };
const listed = manifest.courses[course.id]?.version === course.version ? manifest.courses[course.id].lessons : {};
for (const lesson of lessons) {
  const number = String(lesson.number), from = path.join(work, number), file = name => path.join(from, name);
  if (only && !only.includes(number)) continue;
  const started = Date.now(), entry = listed[lesson.id] ?? {}, timing = JSON.parse(fs.readFileSync(file('timing.json'), 'utf8'));
  const slices = fs.readdirSync(from).filter(name => /^slice-\d+-of-\d+\.mkv$/.test(name)).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0]);
  if (slices.length && slices.length === Number(slices[0].match(/of-(\d+)/)[1])) {
    fs.writeFileSync(file('slices.txt'), slices.map(name => `file '${path.resolve(from, name)}'\n`).join(''));
    const video = { seconds: timing.duration };
    for (const [quality, { width, height, picture, sound }] of Object.entries(versions)) {
      const out = file(`${quality}.mp4`), voice = [...sound, '-ar', '48000', '-shortest', ...fragments];
      if (!fs.existsSync(out)) {
        run('-f', 'concat', '-safe', '0', '-i', file('slices.txt'), '-i', file('mix.wav'), '-map', '0:v', '-map', '1:a', '-vf', `scale=${width}:${height}:flags=lanczos,format=yuv420p`, ...colours,
          ...picture, ...voice, `${out}.part.mp4`);
        fs.renameSync(`${out}.part.mp4`, out); hold(out, file('mix.wav'), voice);
      }
      video[quality] = { ...keep(out, `${number}-${quality}`), type: mime(out, 'video'), width, height };
    }
    // The poster loads with the page: as sharp as 40 KB allow.
    for (const quality of ['80', '74', '68', '62', '56', '50']) {
      run('-i', file('poster.png'), '-vf', 'scale=864:756:flags=lanczos', '-c:v', 'libwebp', '-quality', quality, '-compression_level', '6', file('poster.webp'));
      if (fs.statSync(file('poster.webp')).size <= 40 * 1024) break;
    }
    video.poster = { src: keep(file('poster.webp'), `${number}-poster`).src, width: 864, height: 756 };
    // What the film says, one paragraph for each scene and speaker.
    video.transcript = lesson.scenes.flatMap(scene => scene.say.map(parseLine).filter(line => line.words).map(line => ({ voice: line.voice, text: line.words.map(word => word.shown).join(' ') }))
      .reduce((all, line) => { if (all.at(-1)?.voice === line.voice) all.at(-1).text += ` ${line.text}`; else all.push(line); return all; }, []));
    entry.video = video;
  }
  if (fs.existsSync(file('reading.wav'))) {
    // At this rate the usual search of the encoder leaves short accidents, louder than the voice; the fast one leaves none.
    const versions = { reading: ['-c:a', 'aac', '-aac_coder', 'fast', '-b:a', '38k', '-ar', '32000'], 'reading-open': ['-c:a', 'libopus', '-b:a', '32k', '-ar', '48000', '-f', 'mp4'] };
    const [usual, open] = Object.entries(versions).map(([name, sound]) => {
      const out = file(`${name}.m4a`), voice = [...sound, '-ac', '1', '-movflags', '+empty_moov+default_base_moof', '-frag_duration', '4000000'];
      if (!fs.existsSync(out)) { run('-i', file('reading.wav'), ...voice, out); hold(out, file('reading.wav'), voice); }
      return { ...keep(out, `${number}-${name}`), type: mime(out, 'audio') };
    }), { duration, blocks } = JSON.parse(fs.readFileSync(file('reading-blocks.json'), 'utf8'));
    entry.audio = { ...usual, open, seconds: duration, blocks: blocks.map(({ block, start }) => [block, start]) };
  }
  listed[lesson.id] = entry;
  console.log(`lesson ${number}: ${entry.video ? `${entry.video.seconds.toFixed(1)} s, light ${(entry.video.light.bytes / 1e6).toFixed(2)} MB, high ${(entry.video.high.bytes / 1e6).toFixed(2)} MB` : 'no film yet'}${entry.audio ? `; reading ${entry.audio.seconds.toFixed(0)} s, ${(entry.audio.bytes / 1e6).toFixed(2)} MB` : ''}; ${((Date.now() - started) / 1000).toFixed(0)} s of work`);
}
// The page offers a lesson only once both its film and its reading are there.
manifest.courses[course.id] = { version: course.version, lessons: Object.fromEntries(lessons.filter(lesson => listed[lesson.id]?.video && listed[lesson.id]?.audio).map(lesson => [lesson.id, listed[lesson.id]])) };
fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 1)}\n`);
