import { z } from 'zod';
import { contentIdPattern, maxContentIdLength } from './id.ts';

export const ContentIdSchema = z.string().max(maxContentIdLength).regex(
  contentIdPattern,
  'Use a stable lowercase ID with optional hyphen-separated words',
);
const version = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
function hasControlCharacters(value: string, allowLineBreaks = false) {
  return Array.from(value).some(character => {
    const code = character.charCodeAt(0);
    return (code < 32 && !(allowLineBreaks && [9, 10, 13].includes(code)))
      || (code >= 127 && code <= 159);
  });
}
const text = z.string().min(1).max(20_000)
  .refine(value => value.trim().length > 0, 'Text must not be blank')
  .refine(value => !/[<>]/u.test(value) && !hasControlCharacters(value, true),
    'Use plain text without HTML or control characters');
const shortText = text.max(500);

export const PublicUrlSchema = z.string().max(2_000).refine(value => {
  if (!/^https:\/\//i.test(value) || /[\s\\<>]/u.test(value) || hasControlCharacters(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}, 'Use an absolute HTTPS URL without credentials, whitespace or backslashes');

const tone = z.enum(['good', 'check', 'avoid']);
export const DiagramSchema = z.discriminatedUnion('layout', [
  // Numbered markers on a generic assistant drawn by the app; labels are the legend.
  z.strictObject({ layout: z.literal('interface'), markers: z.array(z.strictObject({ label: shortText, detail: shortText })).length(7) }),
  z.strictObject({ layout: z.literal('cards'), cards: z.array(z.strictObject({ tone, title: shortText, items: z.array(shortText).min(1).max(6) })).min(1).max(4) }),
  // Ordered steps; an optional side branch returns to the step it follows.
  z.strictObject({
    layout: z.literal('steps'),
    steps: z.array(z.strictObject({ label: shortText, detail: shortText.optional() })).min(2).max(6),
    branch: z.strictObject({ after: z.number().int().min(0).max(5), label: shortText, detail: shortText }).optional(),
  }).refine(figure => !figure.branch || figure.branch.after < figure.steps.length - 1, { message: 'A branch must follow a step that is not the last', path: ['branch', 'after'] }),
  z.strictObject({ layout: z.literal('checklist'), items: z.array(shortText).min(2).max(8) }),
]);

// ADR-016: a scripted conversation that the reader plays like a short silent film. Every word is plain
// text from the course; marks point at exact quotes, so the animation can highlight them.
const DemoMarkSchema = z.strictObject({ quote: shortText, tone, note: shortText, sourceQuote: shortText.optional() });
const demoText = text.max(1_200);
export const DemoStepSchema = z.discriminatedUnion('kind', [
  // A document shown beside the chat, for example the facts an answer must match.
  z.strictObject({ kind: z.literal('source'), label: shortText, text: demoText }),
  // `draft` is typed but never sent: the demo shows what not to send.
  z.strictObject({ kind: z.literal('user'), text: demoText, attachments: z.array(z.string().min(1).max(80).regex(/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u)).min(1).max(3).optional(), draft: z.boolean().optional(), marks: z.array(DemoMarkSchema).min(1).max(4).optional() }),
  z.strictObject({ kind: z.literal('assistant'), text: demoText, second: z.boolean().optional(), marks: z.array(DemoMarkSchema).min(1).max(4).optional() }),
  z.strictObject({ kind: z.literal('note'), text: shortText }),
  z.strictObject({ kind: z.literal('new-chat') }),
]);
export const DemoSchema = z.array(DemoStepSchema).min(2).max(10).superRefine((steps, context) => {
  steps.forEach((step, si) => {
    if (step.kind !== 'user' && step.kind !== 'assistant') return;
    const taken: [number, number][] = [];
    step.marks?.forEach((mark, mi) => {
      const start = step.text.indexOf(mark.quote);
      if (start < 0) { context.addIssue({ code: 'custom', path: [si, 'marks', mi, 'quote'], message: 'A mark must quote its message exactly' }); return; }
      const end = start + mark.quote.length;
      if (taken.some(([from, to]) => start < to && end > from)) context.addIssue({ code: 'custom', path: [si, 'marks', mi, 'quote'], message: 'Marks must not overlap' });
      taken.push([start, end]);
      if (mark.sourceQuote && !steps.slice(0, si).some(earlier => earlier.kind === 'source' && earlier.text.includes(mark.sourceQuote as string))) {
        context.addIssue({ code: 'custom', path: [si, 'marks', mi, 'sourceQuote'], message: 'A source quote must appear in an earlier source step' });
      }
    });
  });
});

export const BlockSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('image'), id: ContentIdSchema,
    src: z.string().max(200).regex(/^\/media\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpg|webp|avif)$/),
    alt: shortText, width: z.number().int().min(1).max(8192), height: z.number().int().min(1).max(8192),
    caption: shortText.optional(),
    // ADR-015: "auto" images display without a request, within build-enforced byte budgets.
    display: z.enum(['auto', 'request']).optional(),
  }),
  z.strictObject({ type: z.literal('paragraph'), id: ContentIdSchema, text }),
  z.strictObject({ type: z.literal('heading'), id: ContentIdSchema, level: z.union([z.literal(2), z.literal(3)]), text: shortText }),
  z.strictObject({ type: z.literal('list'), id: ContentIdSchema, ordered: z.boolean(), items: z.array(text).min(1).max(50) }),
  z.strictObject({ type: z.literal('note'), id: ContentIdSchema, tone: z.enum(['information', 'warning', 'tip', 'try']), text }),
  z.strictObject({ type: z.literal('link'), id: ContentIdSchema, text: shortText, url: PublicUrlSchema }),
  z.strictObject({
    type: z.literal('lesson-link'), id: ContentIdSchema, text: shortText,
    courseId: ContentIdSchema, courseVersion: version, lessonId: ContentIdSchema,
  }),
  // ADR-016: diagrams are drawn by app code from plain-text content; no SVG or markup comes from content.
  z.strictObject({ type: z.literal('diagram'), id: ContentIdSchema, title: shortText, figure: DiagramSchema }),
  z.strictObject({ type: z.literal('demo'), id: ContentIdSchema, title: shortText, steps: DemoSchema }),
  // ADR-016: an immediate-feedback check whose answers are never stored.
  z.strictObject({
    type: z.literal('quiz'), id: ContentIdSchema, question: shortText.optional(),
    options: z.array(shortText).min(2).max(4),
    items: z.array(z.strictObject({
      id: ContentIdSchema, text: shortText, answer: z.number().int().min(0).max(3), explanation: shortText,
    })).min(1).max(8),
  }).refine(quiz => quiz.items.every(item => item.answer < quiz.options.length), { message: 'Each answer must index an existing option', path: ['items'] }),
]);

const blocks = z.array(BlockSchema).min(1).max(100);
export const RubricSchema = z.strictObject({
  id: ContentIdSchema,
  version,
  criteria: z.array(z.strictObject({
    id: ContentIdSchema, description: shortText, critical: z.boolean(),
  })).min(1).max(30),
});
export const ExerciseSchema = z.strictObject({
  id: ContentIdSchema,
  version,
  prompt: text,
  instructions: z.array(text).min(1).max(30),
  rubric: RubricSchema,
  // ADR-016 (schema 3): optional practice blocks shown between the instructions and the draft field.
  activity: blocks.optional(),
  workedSolution: blocks,
});
export const LessonSchema = z.strictObject({
  id: ContentIdSchema,
  title: shortText,
  objectives: z.array(shortText).min(1).max(20),
  // ADR-016 (schema 3): estimated reading and practice time, and the question this lesson answers.
  minutes: z.number().int().min(1).max(120).optional(),
  hook: shortText.optional(),
  blocks,
  example: blocks,
  exercise: ExerciseSchema,
});

export const CourseSchema = z.strictObject({
  schemaVersion: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  id: ContentIdSchema,
  version,
  status: z.enum(['draft', 'review', 'published', 'archived']),
  access: z.literal('public'),
  level: z.literal(0),
  locale: z.enum(['fr', 'en']),
  title: shortText,
  summary: text,
  objectives: z.array(shortText).min(1).max(20),
  prerequisites: z.array(shortText).max(20),
  authors: z.array(shortText).min(1).max(10),
  review: z.strictObject({ reviewer: shortText, reviewedAt: z.iso.datetime() }).nullable(),
  publishedAt: z.iso.datetime().nullable(),
  modules: z.array(z.strictObject({
    id: ContentIdSchema,
    title: shortText,
    lessons: z.array(LessonSchema).min(1).max(50),
  })).min(1).max(30),
}).superRefine((course, context) => {
  const ids = new Set<string>();
  const claim = (id: string, path: (string | number)[]) => {
    if (ids.has(id)) context.addIssue({ code: 'custom', path, message: 'Duplicate ID within this course version' });
    ids.add(id);
  };
  claim(course.id, ['id']);
  const checkBlock = (block: z.infer<typeof BlockSchema>, path: (string | number)[]) => {
    if ((block.type === 'diagram' || block.type === 'quiz' || block.type === 'demo') && course.schemaVersion < 3) context.addIssue({ code: 'custom', path, message: 'Diagrams, quizzes and demos require schemaVersion 3' });
    if (block.type === 'quiz') block.items.forEach((item, ii) => claim(item.id, [...path, 'items', ii, 'id']));
    if (course.schemaVersion !== 1) return;
    if (block.type === 'image') context.addIssue({ code: 'custom', path, message: 'Images require schemaVersion 2' });
    if (block.type === 'note' && (block.tone === 'tip' || block.tone === 'try')) context.addIssue({ code: 'custom', path, message: 'Tip and try notes require schemaVersion 2' });
  };
  course.modules.forEach((module, mi) => {
    const mp = ['modules', mi];
    claim(module.id, [...mp, 'id']);
    module.lessons.forEach((lesson, li) => {
      const lp = [...mp, 'lessons', li];
      claim(lesson.id, [...lp, 'id']);
      for (const field of ['blocks', 'example'] as const) {
        lesson[field].forEach((block, bi) => {
          claim(block.id, [...lp, field, bi, 'id']);
          checkBlock(block, [...lp, field, bi]);
        });
      }
      if (course.schemaVersion < 3) {
        for (const field of ['minutes', 'hook'] as const) if (lesson[field] !== undefined) context.addIssue({ code: 'custom', path: [...lp, field], message: 'Lesson minutes and hook require schemaVersion 3' });
        if (lesson.exercise.activity) context.addIssue({ code: 'custom', path: [...lp, 'exercise', 'activity'], message: 'Exercise activities require schemaVersion 3' });
      }
      lesson.exercise.activity?.forEach((block, bi) => {
        claim(block.id, [...lp, 'exercise', 'activity', bi, 'id']);
        checkBlock(block, [...lp, 'exercise', 'activity', bi]);
      });
      claim(lesson.exercise.id, [...lp, 'exercise', 'id']);
      claim(lesson.exercise.rubric.id, [...lp, 'exercise', 'rubric', 'id']);
      lesson.exercise.rubric.criteria.forEach((criterion, ci) =>
        claim(criterion.id, [...lp, 'exercise', 'rubric', 'criteria', ci, 'id']));
      lesson.exercise.workedSolution.forEach((block, bi) => {
        claim(block.id, [...lp, 'exercise', 'workedSolution', bi, 'id']);
        checkBlock(block, [...lp, 'exercise', 'workedSolution', bi]);
      });
    });
  });
  if (course.status === 'published' || course.status === 'archived') {
    if (!course.review) context.addIssue({ code: 'custom', path: ['review'], message: 'A released course requires review metadata' });
    if (!course.publishedAt) context.addIssue({ code: 'custom', path: ['publishedAt'], message: 'A released course requires a UTC publication timestamp' });
    if (course.review && course.publishedAt && Date.parse(course.review.reviewedAt) > Date.parse(course.publishedAt)) {
      context.addIssue({ code: 'custom', path: ['review', 'reviewedAt'], message: 'Review must precede or equal publication' });
    }
  }
});

export const CatalogueSchema = z.strictObject({
  schemaVersion: z.literal(1),
  courses: z.array(z.strictObject({ id: ContentIdSchema, version })).max(1_000),
}).superRefine((catalogue, context) => {
  const seen = new Set<string>();
  catalogue.courses.forEach((course, index) => {
    const key = `${course.id}@${course.version}`;
    if (seen.has(key)) context.addIssue({ code: 'custom', path: ['courses', index], message: 'Duplicate course ID/version' });
    seen.add(key);
  });
});

export type ContentBlock = z.infer<typeof BlockSchema>;
export type Course = z.infer<typeof CourseSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type Rubric = z.infer<typeof RubricSchema>;
export type DiagramFigure = z.infer<typeof DiagramSchema>;
export type DemoStep = z.infer<typeof DemoStepSchema>;
