import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { blockAt, mediaFor } from '../apps/web/src/content/lesson-media.ts';
import { formatRecording, formatWeight } from '../apps/web/src/i18n/index.ts';
import { headers } from '../scripts/site-output.mjs';

// JUV-145: the films and readings the page offers are really there, whole, light enough and tied to the published lesson.
const at = path => new URL(`../${path}`, import.meta.url);
const manifest = JSON.parse(readFileSync(at('apps/web/src/content/lesson-media.json'), 'utf8'));
const courses = Object.entries(manifest.courses).map(([id, { version, lessons }]) => {
  const document = JSON.parse(readFileSync(at(`content/public/${id}/v${version}.json`), 'utf8'));
  return { id, version, lessons, published: document.modules.flatMap(module => module.lessons) };
});
const files = courses.flatMap(({ lessons }) => Object.entries(lessons).flatMap(([lesson, { video, audio }]) => [['light', video.light], ['high', video.high], ['open', video.open], ['poster', video.poster], ['reading', audio], ['reading-open', audio.open]].map(([kind, file]) => ({ lesson, kind, ...file }))));
const read = src => readFileSync(at(`apps/web/public${src}`));

test('every lesson of the free course has a film and a reading', () => {
  assert.deepEqual(courses.map(course => `${course.id} v${course.version}`), ['premiers-pas-ia v2']);
  for (const { id, version, lessons, published } of courses) {
    assert.deepEqual(Object.keys(lessons), published.map(lesson => lesson.id));
    for (const lesson of published) assert.ok(mediaFor(id, version, lesson.id));
    assert.equal(mediaFor(id, version - 1, published[0].id), undefined, 'an older version keeps its text alone');
  }
});

test('each file is named after its content, complete, and accepted by the host', () => {
  for (const { lesson, kind, src, bytes } of files) {
    const content = read(src), hash = createHash('sha256').update(content).digest('hex').slice(0, 10);
    assert.match(src, new RegExp(`^/media/lessons/[a-z0-9-]+/\\d-${kind}\\.${hash}\\.(mp4|m4a|webp)$`), `${lesson} ${kind}`);
    if (kind !== 'poster') assert.equal(content.length, bytes, `${lesson} ${kind}: the weight shown before a download is the real one`);
    assert.ok(content.length <= 25 * 1024 * 1024, `${lesson} ${kind} is too heavy for the host`);
  }
});

test('no file is left behind in the media folder', () => {
  const served = new Set(files.map(file => file.src));
  const kept = readdirSync(at('apps/web/public/media/lessons'), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())
    .map(entry => `${entry.parentPath}/${entry.name}`.split('/apps/web/public')[1]);
  assert.deepEqual(kept.filter(file => !served.has(file)), []);
});

test('the weights stay reasonable for prepaid data', () => {
  for (const { lessons } of courses) for (const [lesson, { video, audio }] of Object.entries(lessons)) {
    assert.ok(video.light.bytes / video.seconds <= 75_000, `${lesson}: the light film exceeds 4.5 MB a minute`);
    assert.ok(video.open.bytes / video.seconds <= 75_000, `${lesson}: the open film exceeds 4.5 MB a minute`);
    assert.ok(video.light.bytes < video.high.bytes, lesson);
    for (const reading of [audio, audio.open]) assert.ok(reading.bytes / audio.seconds * 60 <= 300_000, `${lesson}: the reading exceeds 300 KB a minute`);
    assert.ok(read(video.poster.src).length <= 40 * 1024, `${lesson}: the poster loads with the page and stays light`);
    assert.ok(video.seconds >= 45 && video.seconds <= 130, `${lesson}: a film stays short`);
  }
});

test('a film can start before the end of its download', () => {
  // The order of the boxes in the file: a header, a description without samples, then fragments.
  const boxes = content => { const found = []; for (let place = 0; place < content.length; place += content.readUInt32BE(place)) found.push(content.toString('latin1', place + 4, place + 8)); return found; };
  for (const { lesson, kind, src, type } of files.filter(file => file.kind !== 'poster')) {
    const content = read(src), found = boxes(content);
    assert.deepEqual(found.slice(0, 3), ['ftyp', 'moov', 'moof'], `${lesson} ${kind}`);
    assert.ok(found.filter(box => box === 'moof').length > 10, `${lesson} ${kind}: short fragments`);
    // The browser is asked about exactly what the file holds. The open copy avoids H.264 and AAC, which some browsers leave out.
    const after = box => content.subarray(content.indexOf(box) + 4), sound = kind.endsWith('open') ? 'opus' : 'mp4a.40.2';
    assert.equal(content.indexOf('dOps') > 0, kind.endsWith('open'), `${lesson} ${kind}`);
    if (kind.startsWith('reading')) assert.equal(type, `audio/mp4; codecs="${sound}"`);
    else if (kind === 'open') assert.equal(type, `video/mp4; codecs="av01.0.${String(after('av1C')[1] & 31).padStart(2, '0')}M.08, ${sound}"`);
    else assert.equal(type, `video/mp4; codecs="avc1.${after('avcC').subarray(1, 4).toString('hex')}, ${sound}"`);
  }
});

test('the reading follows the page, block after block', () => {
  for (const { lessons, published } of courses) for (const lesson of published) {
    const { audio } = lessons[lesson.id], order = [...lesson.blocks, ...lesson.example].map(block => block.id), marks = audio.blocks.filter(([block]) => block);
    assert.ok(marks.length > 2, lesson.id);
    for (const [block] of marks) assert.ok(order.includes(block), `${lesson.id}: ${block} is not in the lesson`);
    assert.deepEqual(marks.map(([block]) => order.indexOf(block)).toSorted((a, b) => a - b), marks.map(([block]) => order.indexOf(block)), `${lesson.id}: read in the order of the page`);
    audio.blocks.forEach(([, start], index) => assert.ok(start >= (audio.blocks[index - 1]?.[1] ?? 0) && start < audio.seconds, lesson.id));
  }
  const blocks = [[null, 0], ['first', 2], ['second', 5], [null, 9]];
  assert.deepEqual([0, 1.9, 2, 4.9, 6, 9.5].map(time => blockAt(blocks, time)), [null, null, 'first', 'first', 'second', null]);
  assert.equal(blockAt([], 3), null);
});

test('the transcript is the text of the film, without the marks of the script', () => {
  for (const { lessons } of courses) for (const [lesson, { video }] of Object.entries(lessons)) {
    assert.ok(video.transcript.length > 3, lesson);
    video.transcript.forEach(({ voice, text }, index) => {
      assert.ok(['narrator', 'user', 'bot'].includes(voice), lesson);
      assert.doesNotMatch(text, /[{}|]|\[[a-z0-9-]+\]| {2}/, `${lesson}: ${text}`);
      // A colon may only announce what another voice says next.
      const next = video.transcript[index + 1]?.voice;
      assert.match(text, next && next !== voice ? /[.!?…»:]$/u : /[.!?…»]$/u, `${lesson}: ${text}`);
    });
  }
});

test('durations and weights are written as a person says them', () => {
  const plain = text => text.replace(/[\u00a0\u202f]/g, ' ');
  assert.deepEqual([45, 59.6, 72.1, 119.7, 200, 291].map(seconds => plain(formatRecording(seconds))), ['45 s', '1 min', '1 min 12 s', '2 min', '3 min', '5 min']);
  assert.deepEqual([240_000, 2_449_000, 12_300_000].map(bytes => plain(formatWeight(bytes))), ['0,2 Mo', '2,4 Mo', '12,3 Mo']);
});

test('browsers keep the files, and only these, for a year', () => {
  const text = headers(readFileSync(at('apps/web/public/_headers'), 'utf8'));
  assert.match(text, /\/media\/lessons\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
  assert.match(text, /media-src 'self' blob:/);
  assert.ok(existsSync(at('apps/web/public/media/lessons')));
});
