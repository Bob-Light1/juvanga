import test from 'node:test';
import assert from 'node:assert/strict';
import { countStudyDay, createProgressStore, isCalendarDay, isProgressRecord, progressKey, readLessonIds, readLessonsCap, readProgress, studyDaysCap } from '../apps/web/src/progress/progress.ts';
import { calendarDay, formatDuration, messages, plural } from '../apps/web/src/i18n/index.ts';

const reading = { courseId: 'fixture-course', courseVersion: 2, lessonId: 'fixture-lesson-1', position: 400, updatedAt: '2026-11-07T12:00:00.000Z' };
const lesson = { courseId: 'fixture-course', courseVersion: 2, lessonId: 'fixture-lesson-1' };
const empty = { schemaVersion: 3, consent: true, reading: null, completed: [], study: null, installDismissed: false };
const record = { ...empty, reading, completed: [lesson], study: { days: 3, last: '2026-12-10' } };
const legacy = { schemaVersion: 1, consent: true, reading };
const { installDismissed, ...unversioned } = record;
const version2 = { ...unversioned, schemaVersion: 2 };
assert.equal(installDismissed, false);
function storage() {
  const values = new Map(); const writes = [];
  return { values, writes, getItem: key => values.get(key) ?? null, setItem(key, value) { writes.push([key, value]); values.set(key, value); }, removeItem: key => values.delete(key) };
}
// A fixed Douala calendar day keeps study-day counts deterministic.
function clock(day = '2026-12-11') { const current = { day }; return Object.assign(() => current.day, { set: next => { current.day = next; } }); }

test('refusal and attempted saves before opt-in never persist anything', () => {
  const memory = storage(); const store = createProgressStore(() => memory, undefined, clock());
  store.subscribe(() => {});
  assert.equal(store.getSnapshot().status, 'disabled');
  store.decline(); assert.equal(store.getSnapshot().declined, true);
  assert.equal(store.save(reading), false);
  assert.equal(store.complete(lesson), false);
  assert.equal(memory.writes.length, 0);
  assert.equal(memory.values.size, 0);
});

test('explicit consent saves a minimal version-3 record, reloads exactly and preserves unrelated keys on erase', () => {
  const memory = storage(); memory.values.set('unrelated', 'keep');
  const store = createProgressStore(() => memory, undefined, clock());
  assert.ok(store.enable()); assert.deepEqual(store.getSnapshot().record, empty);
  assert.ok(store.save(reading));
  const saved = { ...empty, reading, study: { days: 1, last: '2026-12-11' } };
  assert.deepEqual(readProgress(memory).record, saved);
  assert.ok(store.enable()); assert.deepEqual(store.getSnapshot().record, saved);
  const restored = createProgressStore(() => memory); restored.subscribe(() => {});
  assert.deepEqual(restored.getSnapshot().record, saved);
  assert.ok(restored.clear());
  assert.equal(memory.getItem(progressKey), null);
  assert.equal(memory.getItem('unrelated'), 'keep');
  assert.equal(restored.getSnapshot().notice, 'cleared');
  assert.equal(store.save(reading), false);
  assert.equal(store.complete(lesson), false);
  assert.equal(memory.getItem(progressKey), null);
});

test('strict progress schema rejects responses, unknown fields, invalid lists, days and dates', () => {
  assert.equal(isProgressRecord(record), true);
  for (const candidate of [
    { ...record, answer: 'deliverable' }, { ...record, consent: false }, { ...record, schemaVersion: 1 }, { ...record, schemaVersion: 2 },
    { ...record, installDismissed: 'yes' }, { ...record, installDismissed: null },
    { ...record, reading: { ...reading, answer: 'deliverable' } },
    ...[-1, 1001, 0.5].map(position => ({ ...record, reading: { ...reading, position } })),
    ...['2026-02-30T12:00:00Z', '2026-11-07', '2026-11-07T12:00:00+01:00', '2026-11-07T12:00:00.1234Z'].map(updatedAt => ({ ...record, reading: { ...reading, updatedAt } })),
    { ...record, reading: { ...reading, courseId: '../private' } },
    { ...record, completed: [{ ...lesson, checked: ['criterion'] }] },
    { ...record, completed: [{ ...lesson, courseVersion: 0 }] },
    { ...record, completed: [{ ...lesson, lessonId: '../private' }] },
    { ...record, completed: [lesson, { ...lesson }] },
    { ...record, completed: Array.from({ length: readLessonsCap + 1 }, (_, index) => ({ ...lesson, lessonId: `lesson-${index}` })) },
    { ...record, completed: 'fixture-lesson-1' },
    { ...record, study: { days: 0, last: '2026-12-10' } },
    { ...record, study: { days: studyDaysCap + 1, last: '2026-12-10' } },
    { ...record, study: { days: 1.5, last: '2026-12-10' } },
    { ...record, study: { days: 1, last: '2026-02-30' } },
    { ...record, study: { days: 1, last: '2026-12-10T00:00:00Z' } },
    { ...record, study: { days: 1, last: '2026-12-10', name: 'Awa' } },
  ]) assert.equal(isProgressRecord(candidate), false, JSON.stringify(candidate).slice(0, 120));
  const memory = storage(); const store = createProgressStore(() => memory, undefined, clock()); store.enable();
  assert.equal(store.save({ ...reading, answer: 'deliverable' }), false);
  assert.equal(store.complete({ ...lesson, answer: 'deliverable' }), false);
  assert.equal(memory.getItem(progressKey), JSON.stringify(empty));
});

test('malformed and unknown-format envelopes fail closed without writes or automatic erasure', () => {
  for (const [raw, status] of [
    ['{broken', 'corrupt'], [JSON.stringify({ ...record, schemaVersion: 99 }), 'incompatible'], [JSON.stringify({ ...record, schemaVersion: 4 }), 'incompatible'],
    ['null', 'corrupt'], ['x'.repeat(5000), 'corrupt'], [JSON.stringify({ ...record, padding: 'x'.repeat(60000) }), 'corrupt'],
    [JSON.stringify({ ...legacy, completed: [] }), 'corrupt'], [JSON.stringify({ ...version2, installDismissed: false }), 'corrupt'],
  ]) {
    const memory = storage(); memory.values.set(progressKey, raw); const store = createProgressStore(() => memory, undefined, clock());
    store.subscribe(() => {});
    assert.equal(store.getSnapshot().status, status);
    assert.equal(store.save(reading), false);
    assert.equal(store.complete(lesson), false);
    assert.equal(memory.writes.length, 0); assert.equal(memory.getItem(progressKey), raw);
    assert.ok(store.clear()); assert.equal(memory.getItem(progressKey), null);
  }
});

test('a version-1 record is read as version 3 and only rewritten by the next consented write', () => {
  const memory = storage(); memory.values.set(progressKey, JSON.stringify(legacy));
  const store = createProgressStore(() => memory, undefined, clock()); store.subscribe(() => {});
  assert.deepEqual(store.getSnapshot(), { status: 'enabled', record: { ...empty, reading } });
  assert.ok(store.enable());
  assert.equal(memory.writes.length, 0);
  assert.ok(store.complete(lesson));
  assert.deepEqual(JSON.parse(memory.getItem(progressKey)), { ...empty, reading, completed: [lesson], study: { days: 1, last: '2026-12-11' } });
});

test('a version-2 record keeps its history, is read as version 3 and only rewritten by the next consented write', () => {
  const memory = storage(); memory.values.set(progressKey, JSON.stringify(version2));
  const store = createProgressStore(() => memory, undefined, clock()); store.subscribe(() => {});
  assert.deepEqual(store.getSnapshot(), { status: 'enabled', record });
  assert.equal(memory.writes.length, 0);
  assert.ok(store.dismissInstall());
  assert.deepEqual(JSON.parse(memory.getItem(progressKey)), { ...record, installDismissed: true });
});

test('turning down the install invitation is remembered only with consent and written once', () => {
  const memory = storage(); const store = createProgressStore(() => memory, undefined, clock());
  assert.equal(store.dismissInstall(), false);
  assert.equal(memory.writes.length, 0);
  assert.ok(store.enable());
  assert.ok(store.dismissInstall()); assert.ok(store.dismissInstall());
  assert.equal(memory.writes.length, 2, 'consent, then one dismissal');
  assert.equal(JSON.parse(memory.getItem(progressKey)).installDismissed, true);
  assert.ok(store.clear());
  assert.equal(store.dismissInstall(), false);
  assert.equal(memory.getItem(progressKey), null);
});

test('lessons read are exact, deduplicated, capped oldest-first and only stored with consent', () => {
  const memory = storage(); const today = clock(); const store = createProgressStore(() => memory, undefined, today);
  store.enable();
  assert.ok(store.complete(lesson));
  const writes = memory.writes.length;
  assert.ok(store.complete({ ...lesson })); assert.equal(memory.writes.length, writes, 'the same lesson on the same day writes nothing');
  assert.ok(store.complete({ ...lesson, courseVersion: 1 }));
  const current = store.getSnapshot().record;
  assert.deepEqual([...readLessonIds(current, 'fixture-course', 2)], ['fixture-lesson-1']);
  assert.deepEqual([...readLessonIds(current, 'fixture-course', 1)], ['fixture-lesson-1']);
  assert.deepEqual([...readLessonIds(current, 'fixture-course', 3)], []);
  assert.deepEqual([...readLessonIds(undefined, 'fixture-course', 2)], []);
  for (let index = 0; index < readLessonsCap + 5; index++) assert.ok(store.complete({ ...lesson, lessonId: `lesson-${index}` }));
  const capped = store.getSnapshot().record.completed;
  assert.equal(capped.length, readLessonsCap);
  assert.equal(capped[0].lessonId, 'lesson-5');
  assert.equal(capped.at(-1).lessonId, `lesson-${readLessonsCap + 4}`);
  assert.ok(isProgressRecord(JSON.parse(memory.getItem(progressKey))));
  assert.ok(memory.getItem(progressKey).length < 50000);
});

test('study days count each Douala day once, never fall back and stop at the cap', () => {
  assert.equal(calendarDay(new Date('2026-12-10T22:59:00Z')), '2026-12-10');
  assert.equal(calendarDay(new Date('2026-12-10T23:00:00Z')), '2026-12-11');
  assert.equal(isCalendarDay('2028-02-29'), true); assert.equal(isCalendarDay('2026-02-29'), false); assert.equal(isCalendarDay('2026-1-01'), false);
  assert.deepEqual(countStudyDay(null, '2026-12-11'), { days: 1, last: '2026-12-11' });
  const study = { days: 4, last: '2026-12-11' };
  assert.equal(countStudyDay(study, '2026-12-11'), study);
  assert.equal(countStudyDay(study, '2026-12-01'), study);
  assert.equal(countStudyDay(study, 'not-a-day'), study);
  assert.deepEqual(countStudyDay(study, '2026-12-14'), { days: 5, last: '2026-12-14' });
  assert.deepEqual(countStudyDay({ days: studyDaysCap, last: '2026-12-11' }, '2026-12-12'), { days: studyDaysCap, last: '2026-12-12' });
  const memory = storage(); const today = clock('2026-12-11'); const store = createProgressStore(() => memory, undefined, today);
  store.enable(); store.save(reading); store.save(reading); store.complete(lesson);
  assert.deepEqual(store.getSnapshot().record.study, { days: 1, last: '2026-12-11' });
  today.set('2026-12-13'); store.save(reading);
  today.set('2026-12-12'); store.save(reading);
  assert.deepEqual(store.getSnapshot().record.study, { days: 2, last: '2026-12-13' });
});

test('progress wording is plural-aware and shows durations, never percentages', () => {
  assert.equal(plural(messages.progress.read, 0).replace('{total}', '8'), '0 leçon lue sur 8');
  assert.equal(plural(messages.progress.read, 3).replace('{total}', '8'), '3 leçons lues sur 8');
  assert.equal(plural(messages.progress.studyDays, 1), '1 jour d’étude');
  assert.equal(plural(messages.progress.studyDaysDevice, 12), '12 jours d’étude sur cet appareil');
  // JUV-126: from one hour up, durations round to the nearest quarter hour.
  assert.deepEqual([45, 60, 67, 100, 114, 128].map(formatDuration), ['45\u00a0min', '1\u00a0h', '1\u00a0h', '1\u00a0h\u00a045', '2\u00a0h', '2\u00a0h\u00a015']);
  assert.equal(plural(messages.reader.quizScore, 1).replace('{total}', '3'), '1 bonne réponse sur 3. Vous pouvez changer vos choix.');
  assert.equal(plural(messages.reader.quizScore, 2).replace('{total}', '3'), '2 bonnes réponses sur 3. Vous pouvez changer vos choix.');
  assert.doesNotMatch(JSON.stringify(messages.progress), /%|série|streak|maîtris|certifi/i);
});

test('denied reads/getters, quota writes and failed erasure are recoverable and never claim removal', () => {
  const denied = createProgressStore(() => { throw new Error('SecurityError'); });
  denied.subscribe(() => {}); assert.equal(denied.getSnapshot().status, 'unavailable');
  assert.equal(denied.enable(), false); assert.equal(denied.clear(), false);
  assert.equal(denied.getSnapshot().notice, 'erase-failed');
  const memory = storage(); memory.setItem(progressKey, JSON.stringify(record));
  memory.setItem = () => { throw new Error('QuotaExceededError'); };
  memory.removeItem = () => { throw new Error('SecurityError'); };
  const store = createProgressStore(() => memory, undefined, clock()); store.subscribe(() => {});
  assert.equal(store.save(reading), false); assert.equal(store.getSnapshot().notice, 'save-failed');
  assert.equal(store.clear(), false); assert.equal(store.getSnapshot().notice, 'erase-failed');
  store.refresh(); assert.equal(store.getSnapshot().notice, 'erase-failed');
  assert.equal(store.save(reading), false);
  assert.equal(store.complete({ ...lesson, lessonId: 'fixture-lesson-2' }), false);
  assert.equal(memory.getItem(progressKey), JSON.stringify(record));
});

test('external erasure revokes pending saves; refresh listeners clean up without altering saved content', () => {
  const memory = storage(); let refresh, stopped = 0;
  const store = createProgressStore(() => memory, listener => { refresh = listener; return () => stopped++; }, clock());
  const unsubscribe = store.subscribe(() => {}); store.enable(); store.save(reading);
  memory.removeItem(progressKey); refresh();
  assert.equal(store.getSnapshot().status, 'disabled');
  assert.equal(store.save(reading), false); assert.equal(store.complete(lesson), false); assert.equal(memory.getItem(progressKey), null);
  unsubscribe(); assert.equal(stopped, 1);
});

test('progress page stays noindex and outside public discovery even with saved reading support', async () => {
  const { getPage, publicPaths } = await import('../apps/web/src/routing.ts');
  assert.equal(getPage('/progress', [], []).kind, 'progress');
  assert.equal(getPage('/progress', [], []).indexable, false);
  assert.ok(!publicPaths([], []).includes('/progress'));
});
