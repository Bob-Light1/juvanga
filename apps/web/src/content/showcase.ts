import type { ContentBlock } from './schema.ts';
import { readingLessons, type ReadingCourse, type ReadingLesson } from './reader.ts';

type BlockType = ContentBlock['type'];
type BlockOf<T extends BlockType> = Extract<ContentBlock, { type: T }>;
export type ShowcaseRef = { lessonId: string; blockId: string };
export type Excerpt<T extends BlockType> = { lesson: ReadingLesson; number: number; block: BlockOf<T> };

// JUV-120: the home page shows excerpts of one published course version. Only titles, instructions and feedback around
// them are interface copy (JUV-137).
// Published versions are immutable, so these references stay valid; a missing excerpt hides its section.
export const showcase = {
  courseId: 'premiers-pas-ia',
  // DEC-22: version 2 is the current course; the excerpt blocks are identical in both versions.
  courseVersion: 2,
  demo: { lessonId: 'give-context', blockId: 'demo-attach' },
  // JUV-137: the first assistant reply of this demo contains two errors, marked in the lesson. The faithful passages are
  // quotes of the same reply that a visitor could suspect; they also appear in the source.
  challenge: { lessonId: 'check-and-improve', blockId: 'demo-check', faithful: ['jeudi', 'salle de conférence'] },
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

export type ChallengePassage = { quote: string; wrong: boolean; note?: string };

/** The home challenge: the source, the assistant's faulty reply cut around its passages, and the number of its lesson. */
export function findChallenge(course: ReadingCourse | undefined) {
  const excerpt = findExcerpt(course, showcase.challenge, 'demo');
  const source = excerpt?.block.steps.find(step => step.kind === 'source');
  const reply = excerpt?.block.steps.find(step => step.kind === 'assistant');
  if (!excerpt || source?.kind !== 'source' || reply?.kind !== 'assistant') return undefined;
  const { text } = reply;
  const passages: ChallengePassage[] = [
    ...(reply.marks ?? []).map(mark => ({ quote: mark.quote, wrong: true, note: mark.note })),
    ...showcase.challenge.faithful.map(quote => ({ quote, wrong: false })),
  ].sort((a, b) => text.indexOf(a.quote) - text.indexOf(b.quote));
  const segments: (string | ChallengePassage)[] = [];
  let end = 0;
  for (const passage of passages) {
    const start = text.indexOf(passage.quote);
    if (start < end) return undefined;
    if (start > end) segments.push(text.slice(end, start));
    segments.push(passage);
    end = start + passage.quote.length;
  }
  if (end < text.length) segments.push(text.slice(end));
  return { number: excerpt.number, source, passages, segments };
}
