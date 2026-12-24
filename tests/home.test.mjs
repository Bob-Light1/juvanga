import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CourseSchema } from '../apps/web/src/content/schema.ts';
import { readingLessons, toReadingCourse } from '../apps/web/src/content/reader.ts';
import { findChallenge, findExcerpt, showcase, showcaseCourse } from '../apps/web/src/content/showcase.ts';
import { fr } from '../apps/web/src/i18n/fr.ts';

// JUV-120: the home page only shows excerpts and figures taken from the published course.
const published = CourseSchema.parse(JSON.parse(fs.readFileSync(new URL('../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8')));
const course = toReadingCourse(published);
const strings = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(strings);

test('every home excerpt resolves in the published course version', () => {
  assert.equal(showcaseCourse([course]), course);
  assert.equal(showcaseCourse([{ ...course, version: course.version + 1 }]), undefined);
  const demo = findExcerpt(course, showcase.demo, 'demo');
  const challenge = findExcerpt(course, showcase.challenge, 'demo');
  for (const [excerpt, ref] of [[demo, showcase.demo], [challenge, showcase.challenge]]) {
    assert.ok(excerpt, ref.blockId);
    assert.equal(excerpt.block.id, ref.blockId);
    assert.equal(readingLessons(course)[excerpt.number - 1].id, ref.lessonId);
  }
});

test('a missing or mistyped excerpt hides its section instead of substituting content', () => {
  assert.equal(findExcerpt(undefined, showcase.demo, 'demo'), undefined);
  assert.equal(findExcerpt(course, showcase.demo, 'quiz'), undefined);
  assert.equal(findExcerpt(course, { lessonId: 'missing', blockId: showcase.demo.blockId }, 'demo'), undefined);
  assert.equal(findExcerpt(course, { lessonId: showcase.demo.lessonId, blockId: 'missing' }, 'demo'), undefined);
});

test('the home challenge has the two errors its copy announces, and its other passages are true to the source', () => {
  const { source, passages, segments, number } = findChallenge(course);
  const lesson = readingLessons(course)[number - 1];
  assert.equal(lesson.id, showcase.challenge.lessonId);
  const reply = findExcerpt(course, showcase.challenge, 'demo').block.steps.find(step => step.kind === 'assistant');
  assert.equal(segments.map(segment => segment.quote ?? segment).join(''), reply.text, 'the reply is shown unchanged');
  assert.equal(passages.length, 4, 'styles.css shows one note for each of four passages');
  const wrong = passages.filter(passage => passage.wrong);
  assert.equal(wrong.length, 2, 'the title says two errors');
  for (const passage of wrong) { assert.ok(passage.note); assert.ok(!source.text.includes(passage.quote), passage.quote); }
  for (const passage of passages.filter(passage => !passage.wrong)) assert.ok(source.text.includes(passage.quote), passage.quote);
  assert.equal(findChallenge(undefined), undefined);
});

test('home copy states no figure of its own and makes no persuasion claim', () => {
  for (const text of strings(fr.home)) {
    assert.doesNotMatch(text.replace(/\{[a-z]+\}/gu, ''), /\d/u, `figures come from content: ${text}`);
    assert.doesNotMatch(text, /%|série|streak|témoign|certifi|maîtris|places? restantes?|offre limitée/iu, text);
  }
});
