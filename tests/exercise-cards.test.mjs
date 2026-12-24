import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cutPassage, exerciseCards } from '../apps/web/src/content/exercise-cards.ts';

const read = version => JSON.parse(readFileSync(new URL(`../content/public/premiers-pas-ia/v${version}.json`, import.meta.url), 'utf8'));
const lessonsOf = version => read(version).modules.flatMap(module => module.lessons);
const plain = text => text.replace(/[«»\s\u00a0]+/gu, ' ').trim();

test('every published instruction keeps all its words, in order, on its own card', () => {
  for (const version of [1, 2]) for (const lesson of lessonsOf(version)) {
    const cards = exerciseCards(lesson, lesson.exercise);
    assert.equal(cards.length, lesson.exercise.instructions.length);
    cards.forEach((card, index) => {
      const instruction = lesson.exercise.instructions[index];
      const own = card.source ? '' : card.passage?.text ?? '';
      assert.equal(plain(`${card.before} ${own} ${card.after}`).replace(/\.$/u, ''), plain(instruction).replace(/\.$/u, ''), `${lesson.id} ${index + 1}`);
      assert.notEqual(card.action, 'task', `${lesson.id} has its own plan`);
    });
    assert.ok(cards.some(card => card.tool), `${lesson.id} opens an assistant`);
    assert.ok(cards.filter(card => card.draft).length <= 1, `${lesson.id} has one place to write at most`);
    for (const card of cards) if (card.again) assert.ok(card.reference, `${lesson.id}: the document asked again was given before`);
  }
});

test('the material to copy is recognised for what it is', () => {
  const kinds = Object.fromEntries(lessonsOf(2).map(lesson => [lesson.id, exerciseCards(lesson, lesson.exercise).map(card => card.passage?.kind ?? '-').join(' ')]));
  assert.deepEqual(kinds, {
    'account-and-interface': '- - message -', 'what-an-assistant-does': '- message - -', 'write-a-clear-request': 'message - - -', 'check-and-improve': 'facts - message -',
    'protect-information': 'document - - -', 'give-context': 'document - - -', 'second-opinion': '- - - -', 'final-exercise': 'document - - -',
  });
  const final = lessonsOf(2).find(lesson => lesson.id === 'final-exercise');
  assert.equal(exerciseCards(final, final.exercise)[0].passage.text, final.blocks.find(block => block.id === 'final-brief').text);
});

test('short quotes such as a button name stay in the sentence', () => {
  assert.deepEqual(cutPassage('Choisissez : « Rename ».'), { before: 'Choisissez : « Rename ».', after: '' });
});

test('an exercise without a plan gets plain cards, with the draft on the last one', () => {
  const cards = exerciseCards({ id: 'unknown', blocks: [] }, { instructions: ['Un.', 'Deux.'] });
  assert.deepEqual(cards.map(card => [card.action, card.tool, card.draft]), [['task', true, false], ['task', true, true]]);
});
