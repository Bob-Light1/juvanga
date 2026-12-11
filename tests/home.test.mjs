import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CourseSchema } from '../apps/web/src/content/schema.ts';
import { readingLessons, toReadingCourse } from '../apps/web/src/content/reader.ts';
import { comparison, findExcerpt, showcase, showcaseCourse } from '../apps/web/src/content/showcase.ts';
import { fr } from '../apps/web/src/i18n/fr.ts';

// JUV-120: the home page only shows excerpts and figures taken from the published course.
const published = CourseSchema.parse(JSON.parse(fs.readFileSync(new URL('../content/public/premiers-pas-ia/v1.json', import.meta.url), 'utf8')));
const course = toReadingCourse(published);
const strings = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(strings);

test('every home excerpt resolves in the published course version', () => {
  assert.equal(showcaseCourse([course]), course);
  assert.equal(showcaseCourse([{ ...course, version: course.version + 1 }]), undefined);
  const compare = findExcerpt(course, showcase.compare, 'demo');
  const demo = findExcerpt(course, showcase.demo, 'demo');
  const challenge = findExcerpt(course, showcase.challenge, 'quiz');
  for (const [excerpt, ref] of [[compare, showcase.compare], [demo, showcase.demo], [challenge, showcase.challenge]]) {
    assert.ok(excerpt, ref.blockId);
    assert.equal(excerpt.block.id, ref.blockId);
    assert.equal(readingLessons(course)[excerpt.number - 1].id, ref.lessonId);
  }
  assert.equal(challenge.block.items.length, 1, 'the challenge stays one question');
});

test('a missing or mistyped excerpt hides its section instead of substituting content', () => {
  assert.equal(findExcerpt(undefined, showcase.demo, 'demo'), undefined);
  assert.equal(findExcerpt(course, showcase.challenge, 'demo'), undefined);
  assert.equal(findExcerpt(course, { lessonId: 'missing', blockId: showcase.demo.blockId }, 'demo'), undefined);
  assert.equal(findExcerpt(course, { lessonId: showcase.demo.lessonId, blockId: 'missing' }, 'demo'), undefined);
});

test('the before/after pairs the first and last exchanges of the lesson demo', () => {
  const parts = comparison(findExcerpt(course, showcase.compare, 'demo').block);
  assert.equal(parts.before.request.text, 'Écris un mail pour reporter la réunion.');
  assert.ok(parts.before.reply.marks.every(mark => mark.tone === 'avoid'));
  assert.match(parts.after.request.text, /N’inventez pas de nouvelle date/u);
  assert.match(parts.after.reply.text, /\[DATE À CONFIRMER\]/u);
  assert.match(parts.note, /quatre éléments/u);
  assert.equal(comparison(findExcerpt(course, showcase.demo, 'demo').block), undefined, 'one exchange gives no comparison');
});

test('home copy states no figure of its own and makes no persuasion claim', () => {
  for (const text of strings(fr.home)) {
    assert.doesNotMatch(text.replace(/\{[a-z]+\}/gu, ''), /\d/u, `figures come from content: ${text}`);
    assert.doesNotMatch(text, /%|série|streak|témoign|certifi|maîtris|places? restantes?|offre limitée/iu, text);
  }
});
