import type { Exercise } from './schema.ts';
import type { ReadingLesson } from './reader.ts';

// JUV-144 (visual strategy, stage 1): an exercise is shown as cards, one instruction at a time. The words come unchanged
// from the published course. This file only says how to picture them: published versions are immutable, so a plan per lesson
// stays valid, and an exercise without a plan gets a plain one.
export type CardAction = 'create' | 'settings' | 'send' | 'remove' | 'open' | 'observe' | 'sort' | 'write' | 'check' | 'compare' | 'test' | 'fix' | 'read' | 'hide' | 'attach' | 'opinion' | 'choose' | 'reread' | 'task';
type Plan = {
  action: CardAction;
  /** The card is done in the assistant: it links there. */
  tool?: boolean;
  /** The card where the learner writes. */
  draft?: boolean;
  /** The document given earlier is needed again. */
  again?: boolean;
  /** A paragraph of the lesson that the instruction refers to. */
  source?: string;
};
/** Something to use as it is: a message to send, a document, or a list of facts. */
export type Passage = { kind: 'message' | 'document' | 'facts'; text: string; items?: string[] };
export type ExerciseCard = Plan & { before: string; passage?: Passage; after: string; reference?: Passage };

const plans: Record<string, Plan[]> = {
  'account-and-interface': [{ action: 'create', tool: true }, { action: 'settings', tool: true }, { action: 'send', tool: true }, { action: 'remove', tool: true }],
  'what-an-assistant-does': [{ action: 'open', tool: true }, { action: 'send', tool: true }, { action: 'observe', draft: true }, { action: 'sort' }],
  'write-a-clear-request': [{ action: 'send', tool: true }, { action: 'write', draft: true }, { action: 'check', tool: true }, { action: 'compare' }],
  'check-and-improve': [{ action: 'write', tool: true, draft: true }, { action: 'compare', again: true }, { action: 'test', tool: true }, { action: 'fix', tool: true, again: true }],
  // The original is not offered again on the card that sends the anonymous version.
  'protect-information': [{ action: 'read' }, { action: 'hide', draft: true, again: true }, { action: 'check', again: true }, { action: 'send', tool: true }],
  'give-context': [{ action: 'read' }, { action: 'attach', tool: true, again: true }, { action: 'write', tool: true, draft: true }, { action: 'compare', again: true }],
  'second-opinion': [{ action: 'read' }, { action: 'write', tool: true, draft: true }, { action: 'opinion', tool: true }, { action: 'choose' }],
  'final-exercise': [{ action: 'write', tool: true, draft: true, source: 'final-brief' }, { action: 'compare', again: true }, { action: 'fix', tool: true, again: true }, { action: 'reread' }],
};

// French spacing: a plain or a non-breaking space around ":" and inside guillemets. Short quotes, such as the name of a
// button, are part of the sentence and stay in it.
const quoted = /^([\s\S]*?[ \u00a0]:)[ \u00a0]«[ \u00a0]([^»]{20,}?)[ \u00a0]»\s*([\s\S]*)$/u;
const listed = /^([\s\S]*avec ces faits[ \u00a0]:)[ \u00a0]([\s\S]+)\.$/u;

/** Cuts a sentence around the message, document or facts it gives; `before + passage + after` keeps every word. */
export function cutPassage(text: string): { before: string; passage?: Passage; after: string } {
  const quote = quoted.exec(text);
  if (quote) return { before: quote[1], passage: { kind: /envoyez|demande|relance/iu.test(quote[1]) ? 'message' : 'document', text: quote[2] }, after: quote[3] };
  const facts = listed.exec(text);
  if (facts) return { before: facts[1], passage: { kind: 'facts', text: facts[2], items: facts[2].split(', ') }, after: '' };
  return { before: text, after: '' };
}

export function exerciseCards(lesson: Pick<ReadingLesson, 'id' | 'blocks'>, exercise: Pick<Exercise, 'instructions'>): ExerciseCard[] {
  const { instructions } = exercise;
  const known = plans[lesson.id];
  const plan: Plan[] = known?.length === instructions.length ? known
    : instructions.map((_, index) => ({ action: 'task', tool: true, draft: index === instructions.length - 1 }));
  let given: Passage | undefined;
  return plan.map((card, index) => {
    const cut = cutPassage(instructions[index]);
    const block = card.source && lesson.blocks.find(candidate => candidate.id === card.source);
    const passage: Passage | undefined = cut.passage ?? (block && block.type === 'paragraph' ? { kind: 'document', text: block.text } : undefined);
    const reference = card.again ? given : undefined;
    if (passage && passage.kind !== 'message') given = passage;
    return { ...card, ...cut, passage, reference };
  });
}
