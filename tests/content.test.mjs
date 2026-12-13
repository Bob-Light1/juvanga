import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { CourseSchema } from '../apps/web/src/content/schema.ts';
import { autoImageMaxBytes, autoImagePageMaxBytes, contentValidationPlugin, validateAutomaticImages, validatePublicContent } from '../scripts/content.mjs';

const fixture = name => JSON.parse(fs.readFileSync(new URL(`./fixtures/content/${name}.json`, import.meta.url), 'utf8'));
const validCourse = () => fixture('valid-course');
const lesson = course => course.modules[0].lessons[0];

function sandbox(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'juvanga-content-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}
function library(t, courses = [validCourse()]) {
  const directory = sandbox(t);
  writeJson(path.join(directory, 'catalogue.json'), {
    schemaVersion: 1, courses: courses.map(({ id, version }) => ({ id, version })),
  });
  for (const course of courses) writeJson(path.join(directory, course.id, `v${course.version}.json`), course);
  return directory;
}

test('valid fixture preserves stable course, lesson, exercise and rubric versions', () => {
  const course = CourseSchema.parse(validCourse());
  assert.equal(course.version, 1);
  assert.equal(lesson(course).id, 'fixture-lesson');
  assert.equal(lesson(course).exercise.version, 1);
  assert.equal(lesson(course).exercise.rubric.version, 1);
});

for (const invalid of fixture('invalid-cases')) {
  test(`content schema rejects ${invalid.name} at its field path`, () => {
    const course = validCourse();
    const parent = invalid.path.slice(0, -1).reduce((value, key) => value[key], course);
    parent[invalid.path.at(-1)] = invalid.value;
    const result = CourseSchema.safeParse(course);
    assert.equal(result.success, false);
    assert.ok(result.error.issues.some(issue =>
      JSON.stringify(issue.path) === JSON.stringify(invalid.expectedPath ?? invalid.path)
      || (issue.code === 'unrecognized_keys' && invalid.path.at(-1) === issue.keys[0])),
    JSON.stringify(result.error.issues));
  });
}

test('public library resolves HTTPS and internal lesson links without network requests', t => {
  const course = validCourse();
  const directory = library(t, [course]);
  assert.deepEqual(validatePublicContent(directory), [course]);
});

test('course versions retain the same stable IDs across separate versions', t => {
  const first = validCourse();
  const second = structuredClone(first);
  second.version = 2;
  const directory = library(t, [first, second]);
  assert.equal(validatePublicContent(directory).length, 2);
});

test('cross-course links must resolve to a published version and lesson', t => {
  const first = validCourse();
  const second = validCourse();
  second.id = 'second-course';
  second.version = 2;
  const link = lesson(first).blocks.find(block => block.type === 'lesson-link');
  link.courseId = second.id;
  link.courseVersion = second.version;
  const directory = library(t, [first, second]);
  assert.equal(validatePublicContent(directory).length, 2);
  link.lessonId = 'missing-lesson';
  writeJson(path.join(directory, first.id, 'v1.json'), first);
  assert.throws(() => validatePublicContent(directory), /v1\.json: \$\.modules\[0\]\.lessons\[0\]\.blocks\[5\].*Lesson link/);
});

test('internal links in examples and solutions are checked too', t => {
  for (const field of ['example', 'workedSolution']) {
    const course = validCourse();
    const blocks = field === 'example' ? lesson(course).example : lesson(course).exercise.workedSolution;
    blocks.push({ type: 'lesson-link', id: 'broken-link', text: 'Missing lesson', courseId: 'missing-course', courseVersion: 1, lessonId: 'missing-lesson' });
    const directory = library(t, [course]);
    assert.throws(() => validatePublicContent(directory), /Lesson link must resolve/);
  }
});

test('draft, review and archived courses stay outside the public library', t => {
  for (const status of ['draft', 'review', 'archived']) {
    const course = validCourse();
    course.status = status;
    const directory = library(t, [course]);
    assert.throws(() => validatePublicContent(directory), /\$\.status: Only published/);
  }
});

test('catalogue identity and version must match the file contents', t => {
  const course = validCourse();
  const directory = library(t, [course]);
  course.version = 2;
  writeJson(path.join(directory, course.id, 'v1.json'), course);
  assert.throws(() => validatePublicContent(directory), /\$\.id \/ \$\.version: Must match/);
});

test('duplicate catalogue entries and traversal IDs are rejected before loading', t => {
  const directory = library(t);
  writeJson(path.join(directory, 'catalogue.json'), { schemaVersion: 1, courses: [
    { id: 'fixture-course', version: 1 }, { id: 'fixture-course', version: 1 },
  ] });
  assert.throws(() => validatePublicContent(directory), /\$\.courses\[1\]: Duplicate/);
  writeJson(path.join(directory, 'catalogue.json'), { schemaVersion: 1, courses: [{ id: '../private', version: 1 }] });
  assert.throws(() => validatePublicContent(directory), /\$\.courses\[0\]\.id/);
});

test('missing and malformed files produce a file path and root field', t => {
  const directory = library(t);
  const courseFile = path.join(directory, 'fixture-course/v1.json');
  fs.unlinkSync(courseFile);
  assert.throws(() => validatePublicContent(directory), /v1\.json: \$: Missing content file/);
  fs.writeFileSync(courseFile, '{broken');
  assert.throws(() => validatePublicContent(directory), /v1\.json: \$: Invalid JSON/);
});

test('unlisted files and symlinks cannot enter public content', t => {
  const directory = library(t);
  const extra = path.join(directory, 'private-notes.txt');
  fs.writeFileSync(extra, 'Synthetic private data');
  assert.throws(() => validatePublicContent(directory), /private-notes\.txt.*Unexpected public file/);
  fs.unlinkSync(extra);
  const courseFile = path.join(directory, 'fixture-course/v1.json');
  const savedFile = path.join(sandbox(t), 'outside.json');
  fs.renameSync(courseFile, savedFile);
  fs.symlinkSync(savedFile, courseFile);
  assert.throws(() => validatePublicContent(directory), /regular file, not a symlink/);
  fs.unlinkSync(courseFile);
  fs.rmdirSync(path.dirname(courseFile));
  fs.symlinkSync(path.dirname(savedFile), path.dirname(courseFile));
  assert.throws(() => validatePublicContent(directory), /Course folder must be a directory, not a symlink/);
});

test('empty catalogue is valid while the real course awaits authoring and review', t => {
  assert.deepEqual(validatePublicContent(library(t, [])), []);
});

test('Vite builds valid content and rejects unsafe content with its exact field path', async t => {
  const course = validCourse();
  const directory = library(t, [course]);
  const app = sandbox(t);
  fs.writeFileSync(path.join(app, 'index.html'), '<!doctype html><title>Content build fixture</title>');
  const options = { root: app, configFile: false, logLevel: 'silent', plugins: [contentValidationPlugin(directory)], build: { write: false } };
  await build(options);
  lesson(course).blocks[4].url = 'javascript:alert(1)';
  writeJson(path.join(directory, course.id, 'v1.json'), course);
  await assert.rejects(build(options), /v1\.json: \$\.modules\[0\]\.lessons\[0\]\.blocks\[4\]\.url: Use an absolute HTTPS URL/);
});

test('repository public catalogue is valid', () => {
  const directory = fileURLToPath(new URL('../content/public/', import.meta.url));
  assert.doesNotThrow(() => validatePublicContent(directory));
});

// DEC-18 (version 1) and DEC-22 (version 2): each published file is its owner-approved draft.
for (const [file, at] of [['v1.json', '2026-12-04T12:17:43Z'], ['v2.json', '2026-12-11T14:24:18Z']]) test(`published N0 course ${file} is the exact owner-approved draft and ships its screenshots`, () => {
  const read = folder => JSON.parse(fs.readFileSync(new URL(`../content/${folder}/premiers-pas-ia/${file}`, import.meta.url), 'utf8'));
  const { status, publishedAt, ...published } = read('public');
  const { status: draftStatus, publishedAt: draftPublishedAt, ...draft } = read('drafts');
  // Only the publication fields may differ; lesson text, exercises and rubrics stay identical.
  assert.equal(status, 'published');
  assert.equal(publishedAt, at);
  assert.equal(draftStatus, 'review');
  assert.equal(draftPublishedAt, null);
  assert.deepEqual(published, draft);
  // Every screenshot the course references is served, byte for byte the reviewed draft asset.
  const sources = [...JSON.stringify(published).matchAll(/"src":"\/media\/([^"]+)"/g)].map(match => match[1]);
  assert.equal(sources.length > 0, true);
  for (const name of sources) {
    const served = fs.readFileSync(new URL(`../apps/web/public/media/${name}`, import.meta.url));
    assert.deepEqual(served, fs.readFileSync(new URL(`../content/drafts/premiers-pas-ia/media/${name}`, import.meta.url)));
  }
});

test('withdrawn meeting-notes course leaves the public inventory, its draft unchanged', () => {
  const catalogue = JSON.parse(fs.readFileSync(new URL('../content/public/catalogue.json', import.meta.url), 'utf8'));
  assert.deepEqual(catalogue.courses, [{ id: 'premiers-pas-ia', version: 1 }, { id: 'premiers-pas-ia', version: 2 }]);
  assert.equal(fs.existsSync(new URL('../content/public/meeting-notes-action-plan/', import.meta.url)), false);
  const draft = JSON.parse(fs.readFileSync(new URL('../content/drafts/meeting-notes-action-plan/v1.json', import.meta.url), 'utf8'));
  assert.equal(draft.version, 1);
  assert.equal(draft.review.reviewedAt, '2026-11-07T08:22:14Z');
});

// ADR-015: automatic images and icon callouts.
const autoImage = (id, src, display = 'auto') => ({ type: 'image', id, src, alt: 'Schéma fictif.', width: 640, height: 360, display });
function version2(blocks = [], solution = []) {
  const course = validCourse();
  course.schemaVersion = 2;
  lesson(course).blocks.push(...blocks);
  lesson(course).exercise.workedSolution.push(...solution);
  return CourseSchema.parse(course);
}
function media(t, sizes) {
  const directory = sandbox(t);
  for (const [name, bytes] of Object.entries(sizes)) fs.writeFileSync(path.join(directory, name), Buffer.alloc(bytes));
  return directory;
}

test('image display defaults to request and only accepts auto or request', () => {
  const { display, ...plain } = autoImage('plain-image', '/media/plain.webp');
  assert.equal(display, 'auto');
  const course = version2([plain]);
  assert.equal(lesson(course).blocks.at(-1).display, undefined);
  for (const display of ['eager', 'AUTO', '']) {
    const copy = validCourse();
    copy.schemaVersion = 2;
    lesson(copy).blocks.push(autoImage('bad-image', '/media/bad.webp', display));
    assert.equal(CourseSchema.safeParse(copy).success, false, display);
  }
});

test('tip and try notes require schema version 2', () => {
  for (const tone of ['tip', 'try']) {
    const note = { type: 'note', id: `${tone}-note`, tone, text: 'Essayez dans votre assistant.' };
    const older = validCourse();
    lesson(older).example.push(note);
    const result = CourseSchema.safeParse(older);
    assert.equal(result.success, false);
    assert.ok(result.error.issues.some(issue => /schemaVersion 2/.test(issue.message)));
    assert.equal(version2([note]).schemaVersion, 2);
  }
});

test('automatic images need an existing file within the per-image budget', t => {
  const directory = media(t, { 'small.webp': autoImageMaxBytes, 'large.webp': autoImageMaxBytes + 1 });
  validateAutomaticImages([version2([autoImage('small-image', '/media/small.webp')])], directory);
  assert.throws(() => validateAutomaticImages([version2([autoImage('missing-image', '/media/missing.webp')])], directory), /needs a regular file at \/media\/missing\.webp/);
  assert.throws(() => validateAutomaticImages([version2([autoImage('large-image', '/media/large.webp')])], directory), /limit is 40960/);
  validateAutomaticImages([version2([autoImage('requested-image', '/media/missing.webp', 'request')])], directory);
});

test('automatic images share one page budget per lesson and per worked solution', t => {
  const third = autoImagePageMaxBytes / 3;
  const directory = media(t, { 'a.webp': third, 'b.webp': third, 'c.webp': third, 'd.webp': 1 });
  const full = ['a', 'b', 'c'].map(name => autoImage(`${name}-image`, `/media/${name}.webp`));
  validateAutomaticImages([version2(full, [autoImage('d-solution', '/media/d.webp')])], directory);
  assert.throws(() => validateAutomaticImages([version2([...full, autoImage('d-image', '/media/d.webp')])], directory), /exceed 122880 bytes/);
});

// ADR-016: schema 3 blocks and lesson fields.
const schema3 = () => {
  const course = validCourse();
  course.schemaVersion = 3;
  const first = lesson(course);
  first.minutes = 12;
  first.hook = 'Une question à laquelle la leçon répond.';
  first.blocks.push(
    { type: 'diagram', id: 'fixture-steps', title: 'Étapes', figure: { layout: 'steps', steps: [{ label: 'Lire' }, { label: 'Vérifier', detail: 'Avec la source.' }, { label: 'Utiliser' }], branch: { after: 1, label: 'Une erreur ?', detail: 'Relancez.' } } },
    { type: 'diagram', id: 'fixture-cards', title: 'Cartes', figure: { layout: 'cards', cards: [{ tone: 'good', title: 'Utile', items: ['Rédiger'] }, { tone: 'avoid', title: 'À éviter', items: ['Décider'] }] } },
    { type: 'quiz', id: 'fixture-quiz', options: ['Oui', 'Non'], items: [{ id: 'fixture-quiz-a', text: 'Question ?', answer: 1, explanation: 'Parce que.' }] },
  );
  first.exercise.activity = [{ type: 'quiz', id: 'fixture-activity', question: 'Classez', options: ['A', 'B', 'C'], items: [{ id: 'fixture-activity-a', text: 'Tâche', answer: 2, explanation: 'Raison.' }] }];
  return course;
};

test('schema 3 accepts diagrams, quizzes, lesson minutes and hooks, and exercise activities', () => {
  const course = CourseSchema.parse(schema3());
  assert.equal(lesson(course).minutes, 12);
  assert.equal(lesson(course).exercise.activity[0].type, 'quiz');
  assert.equal(lesson(course).blocks.at(-1).items[0].answer, 1);
});

test('schema 1 and 2 reject every schema 3 feature', () => {
  for (const version of [1, 2]) {
    const course = schema3();
    course.schemaVersion = version;
    const messages = CourseSchema.safeParse(course).error.issues.map(issue => issue.message);
    assert.ok(messages.includes('Diagrams, quizzes and demos require schemaVersion 3'));
    assert.ok(messages.includes('Lesson minutes and hook require schemaVersion 3'));
    assert.ok(messages.includes('Exercise activities require schemaVersion 3'));
  }
});

test('quiz answers must exist, quiz item IDs are unique and diagrams accept no markup or unknown layout', () => {
  const outOfRange = schema3();
  lesson(outOfRange).blocks.at(-1).items[0].answer = 2;
  assert.equal(CourseSchema.safeParse(outOfRange).success, false);
  const duplicate = schema3();
  lesson(duplicate).exercise.activity[0].items[0].id = 'fixture-quiz-a';
  assert.ok(CourseSchema.safeParse(duplicate).error.issues.some(issue => issue.message === 'Duplicate ID within this course version'));
  const markup = schema3();
  lesson(markup).blocks.find(block => block.id === 'fixture-cards').figure.cards[0].items[0] = '<svg onload="x()">';
  assert.equal(CourseSchema.safeParse(markup).success, false);
  const unknown = schema3();
  lesson(unknown).blocks.find(block => block.id === 'fixture-cards').figure.layout = 'svg';
  assert.equal(CourseSchema.safeParse(unknown).success, false);
  const lastBranch = schema3();
  lesson(lastBranch).blocks.find(block => block.id === 'fixture-steps').figure.branch.after = 2;
  assert.equal(CourseSchema.safeParse(lastBranch).success, false);
});

test('the N0 draft uses schema 3, eight lessons and no raster diagram', () => {
  const draft = CourseSchema.parse(JSON.parse(fs.readFileSync(new URL('../content/drafts/premiers-pas-ia/v1.json', import.meta.url), 'utf8')));
  const lessons = draft.modules.flatMap(module => module.lessons);
  assert.equal(draft.schemaVersion, 3);
  assert.equal(lessons.length, 8);
  assert.ok(lessons.every(item => item.minutes));
  assert.ok(lessons.slice(1).every(item => item.hook));
  const images = lessons.flatMap(item => [...item.blocks, ...item.example, ...item.exercise.workedSolution]).filter(block => block.type === 'image');
  assert.ok(images.every(image => image.display !== 'auto'));
});

// JUV-127 (DEC-21, D6; DEC-22): version 2 keeps every identifier of version 1, which stays published beside it.
test('the N0 version 2 keeps version 1 identifiers and both versions stay listed', () => {
  const read = file => CourseSchema.parse(JSON.parse(fs.readFileSync(new URL(`../content/drafts/premiers-pas-ia/${file}`, import.meta.url), 'utf8')));
  const [first, second] = [read('v1.json'), read('v2.json')];
  assert.equal(second.version, 2);
  assert.equal(second.status, 'review');
  assert.deepEqual(second.review, { reviewer: 'Project owner', reviewedAt: '2026-12-11T14:24:18Z' });
  assert.equal(second.publishedAt, null);
  const ids = course => course.modules.flatMap(module => module.lessons.map(lesson => [lesson.id, lesson.exercise.id, lesson.exercise.version,
    lesson.exercise.rubric.id, lesson.exercise.rubric.version, lesson.exercise.rubric.criteria.map(criterion => criterion.id)]));
  assert.deepEqual(ids(second), ids(first));
  // Exercises are unchanged, so their versions stay at 1.
  const exercises = course => course.modules.flatMap(module => module.lessons.map(lesson => lesson.exercise));
  assert.deepEqual(exercises(second), exercises(first));
  const catalogue = JSON.parse(fs.readFileSync(new URL('../content/public/catalogue.json', import.meta.url), 'utf8'));
  for (const version of [1, 2]) assert.ok(catalogue.courses.some(course => course.id === 'premiers-pas-ia' && course.version === version));
});

test('demos accept exact marks only and require schema 3', () => {
  const demo = () => ({ type: 'demo', id: 'fixture-demo', title: 'Démo', steps: [
    { kind: 'source', label: 'La note', text: 'Réunion jeudi à 15 h.' },
    { kind: 'user', text: 'Résumez la note.', attachments: ['note.pdf'] },
    { kind: 'assistant', text: 'Réunion jeudi à 16 h.', marks: [{ quote: '16 h', tone: 'avoid', note: 'Faux.', sourceQuote: '15 h' }] },
    { kind: 'new-chat' },
  ] });
  const withDemo = change => { const course = schema3(); const block = demo(); change?.(block); lesson(course).blocks.push(block); return CourseSchema.safeParse(course); };
  assert.equal(withDemo().success, true);
  assert.equal(withDemo(block => { block.steps[2].marks[0].quote = '17 h'; }).success, false);
  assert.equal(withDemo(block => { block.steps[2].marks.push({ quote: 'h.', tone: 'good', note: 'Chevauche.' }, { quote: '6 h', tone: 'good', note: 'Chevauche.' }); }).success, false);
  assert.equal(withDemo(block => { block.steps[2].marks[0].sourceQuote = 'vendredi'; }).success, false);
  assert.equal(withDemo(block => { block.steps[1].text = 'Résumez <b>la</b> note.'; }).success, false);
  assert.equal(withDemo(block => { block.steps[1].attachments = ['../secret.pdf']; }).success, false);
  assert.equal(withDemo(block => { block.steps = [block.steps[0]]; }).success, false);
  const old = schema3(); old.schemaVersion = 2; lesson(old).blocks.push(demo());
  assert.ok(CourseSchema.safeParse(old).error.issues.some(issue => issue.message === 'Diagrams, quizzes and demos require schemaVersion 3'));
});
