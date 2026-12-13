import type { ContentBlock, DemoStep } from './schema.ts';
import { readingLessons, type ReadingCourse, type ReadingLesson } from './reader.ts';

type BlockType = ContentBlock['type'];
type BlockOf<T extends BlockType> = Extract<ContentBlock, { type: T }>;
type UserStep = Extract<DemoStep, { kind: 'user' }>;
type AssistantStep = Extract<DemoStep, { kind: 'assistant' }>;
export type ShowcaseRef = { lessonId: string; blockId: string };
export type Excerpt<T extends BlockType> = { lesson: ReadingLesson; number: number; block: BlockOf<T> };

// JUV-120: the home page shows excerpts of one published course version, never copy written for the page.
// Published versions are immutable, so these references stay valid; a missing excerpt hides its section.
export const showcase = {
  courseId: 'premiers-pas-ia',
  // DEC-22: version 2 is the current course; the excerpt blocks are identical in both versions.
  courseVersion: 2,
  compare: { lessonId: 'write-a-clear-request', blockId: 'demo-vague-clear' },
  demo: { lessonId: 'give-context', blockId: 'demo-attach' },
  challenge: { lessonId: 'give-context', blockId: 'best-context-request' },
} as const;

export function showcaseCourse(courses: ReadingCourse[]) {
  return courses.find(course => course.id === showcase.courseId && course.version === showcase.courseVersion);
}

/** The block with this id in the lesson's main blocks or example, if it has the expected type. */
export function findExcerpt<T extends BlockType>(course: ReadingCourse | undefined, ref: ShowcaseRef, type: T): Excerpt<T> | undefined {
  if (!course) return undefined;
  const lessons = readingLessons(course);
  const index = lessons.findIndex(lesson => lesson.id === ref.lessonId);
  if (index < 0) return undefined;
  const lesson = lessons[index];
  const block = [...lesson.blocks, ...lesson.example].find(candidate => candidate.id === ref.blockId);
  return block?.type === type ? { lesson, number: index + 1, block: block as BlockOf<T> } : undefined;
}

export type ComparePair = { request: UserStep; reply: AssistantStep };

/**
 * A demo that asks twice gives a before/after: the first request and its reply, the note that
 * follows them, then the last request and its reply. Fewer than two exchanges give nothing.
 */
export function comparison(block: BlockOf<'demo'>) {
  const pairs: { pair: ComparePair; at: number }[] = [];
  block.steps.forEach((step, index) => {
    const next = block.steps[index + 1];
    if (step.kind === 'user' && next?.kind === 'assistant') pairs.push({ pair: { request: step, reply: next }, at: index + 1 });
  });
  if (pairs.length < 2) return undefined;
  const first = pairs[0];
  const last = pairs[pairs.length - 1];
  const note = block.steps.slice(first.at + 1, last.at - 1).find(step => step.kind === 'note');
  return { before: first.pair, after: last.pair, note: note?.kind === 'note' ? note.text : undefined };
}
