import { isContentId } from '../content/id.ts';
import { calendarDay, isUtcInstant } from '../i18n/index.ts';

export const progressKey = 'juvanga.reading-progress';
// DEC-19 caps: the oldest read lessons drop first; the study-day count stops growing at its cap.
export const readLessonsCap = 200;
export const studyDaysCap = 9999;
const rawCap = 50_000;

export type ReadingPosition = {
  courseId: string; courseVersion: number; lessonId: string; position: number; updatedAt: string;
};
export type LessonRef = { courseId: string; courseVersion: number; lessonId: string };
export type StudyDays = { days: number; last: string };
// ADR-012 amendments: schema 2 (2026-12-11) adds lessons read and a study-day count; schema 3 (JUV-121) adds
// whether the learner turned down the install invitation. Nothing personal.
export type ProgressRecord = {
  schemaVersion: 3; consent: true; reading: ReadingPosition | null; completed: LessonRef[]; study: StudyDays | null; installDismissed: boolean;
};
type ProgressRecordV2 = Omit<ProgressRecord, 'schemaVersion' | 'installDismissed'> & { schemaVersion: 2 };
type ProgressRecordV1 = { schemaVersion: 1; consent: true; reading: ReadingPosition | null };

function hasExactKeys(value: unknown, keys: string[]): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key)));
}

const isVersion = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;

function isReading(reading: unknown): reading is ReadingPosition {
  return hasExactKeys(reading, ['courseId', 'courseVersion', 'lessonId', 'position', 'updatedAt'])
    && isContentId(reading.courseId) && isContentId(reading.lessonId) && isVersion(reading.courseVersion)
    && typeof reading.position === 'number' && Number.isInteger(reading.position) && reading.position >= 0 && reading.position <= 1000
    && typeof reading.updatedAt === 'string' && isUtcInstant(reading.updatedAt);
}

export function isLessonRef(value: unknown): value is LessonRef {
  return hasExactKeys(value, ['courseId', 'courseVersion', 'lessonId'])
    && isContentId(value.courseId) && isContentId(value.lessonId) && isVersion(value.courseVersion);
}

export function isCalendarDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

const sameLesson = (a: LessonRef, b: LessonRef) => a.courseId === b.courseId && a.courseVersion === b.courseVersion && a.lessonId === b.lessonId;

export function isProgressRecord(value: unknown): value is ProgressRecord {
  return hasExactKeys(value, ['schemaVersion', 'consent', 'reading', 'completed', 'study', 'installDismissed']) && value.schemaVersion === 3
    && typeof value.installDismissed === 'boolean' && hasValidHistory(value);
}

function isProgressRecordV2(value: unknown): value is ProgressRecordV2 {
  return hasExactKeys(value, ['schemaVersion', 'consent', 'reading', 'completed', 'study']) && value.schemaVersion === 2 && hasValidHistory(value);
}

function hasValidHistory(value: Record<string, unknown>) {
  if (value.consent !== true) return false;
  if (value.reading !== null && !isReading(value.reading)) return false;
  const completed = value.completed;
  if (!Array.isArray(completed) || completed.length > readLessonsCap || !completed.every(isLessonRef)) return false;
  if (completed.some((lesson, index) => completed.findIndex(other => sameLesson(lesson, other)) !== index)) return false;
  const study = value.study;
  return study === null || (hasExactKeys(study, ['days', 'last']) && typeof study.days === 'number' && Number.isInteger(study.days)
    && study.days >= 1 && study.days <= studyDaysCap && isCalendarDay(study.last));
}

function isProgressRecordV1(value: unknown): value is ProgressRecordV1 {
  return hasExactKeys(value, ['schemaVersion', 'consent', 'reading']) && value.schemaVersion === 1 && value.consent === true
    && (value.reading === null || isReading(value.reading));
}

/** Lesson IDs read in exactly this course version; other versions are never substituted. */
export function readLessonIds(record: ProgressRecord | undefined, courseId: string, courseVersion: number): Set<string> {
  return new Set((record?.completed ?? []).filter(lesson => lesson.courseId === courseId && lesson.courseVersion === courseVersion).map(lesson => lesson.lessonId));
}

/** One more study day only when the Douala date moves forward; a clock moved back counts nothing. */
export function countStudyDay(study: StudyDays | null, today: string): StudyDays | null {
  if (!isCalendarDay(today)) return study;
  if (!study) return { days: 1, last: today };
  return today > study.last ? { days: Math.min(studyDaysCap, study.days + 1), last: today } : study;
}

export type ProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export type ProgressState = {
  status: 'loading' | 'disabled' | 'enabled' | 'corrupt' | 'incompatible' | 'unavailable';
  record?: ProgressRecord;
  declined?: boolean;
  notice?: 'cleared' | 'erase-failed' | 'save-failed';
};
export const initialProgress: ProgressState = { status: 'loading' };
const emptyRecord: ProgressRecord = { schemaVersion: 3, consent: true, reading: null, completed: [], study: null, installDismissed: false };

export function readProgress(storage: ProgressStorage): ProgressState {
  let raw: string | null;
  try { raw = storage.getItem(progressKey); }
  catch { return { status: 'unavailable' }; }
  if (raw === null) return { status: 'disabled' };
  if (raw.length > rawCap) return { status: 'corrupt' };
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return { status: 'corrupt' }; }
  if (value && typeof value === 'object' && 'schemaVersion' in value && typeof value.schemaVersion === 'number'
    && ![1, 2, 3].includes(value.schemaVersion)) return { status: 'incompatible' };
  if (isProgressRecord(value)) return { status: 'enabled', record: value };
  // Known older records are read as version 3 and only written as such by the next consented write.
  if (isProgressRecordV2(value)) return { status: 'enabled', record: { ...value, schemaVersion: 3, installDismissed: false } };
  if (isProgressRecordV1(value)) return { status: 'enabled', record: { ...emptyRecord, reading: value.reading } };
  return { status: 'corrupt' };
}

// Only a known validated envelope is serialized: attempts and personal fields cannot enter storage.
export function createProgressStore(getStorage: () => ProgressStorage, listen?: (refresh: () => void) => () => void,
  today: () => string = () => calendarDay(new Date())) {
  let state = initialProgress;
  const listeners = new Set<() => void>();
  let stopListening: (() => void) | undefined;
  function publish(next: ProgressState) { state = next; listeners.forEach(listener => listener()); }
  function read() {
    try { return readProgress(getStorage()); } catch { return { status: 'unavailable' } as ProgressState; }
  }
  function refresh() {
    const next = read();
    if (state.notice === 'erase-failed' && next.status !== 'disabled') { publish({ ...state }); return; }
    publish(next.status === 'disabled' && state.status === 'disabled' ? { ...next, declined: state.declined, notice: state.notice } : next);
  }
  function write(record: ProgressRecord) {
    try {
      if (!isProgressRecord(record)) throw new Error('Invalid reading progress');
      getStorage().setItem(progressKey, JSON.stringify(record));
      publish({ status: 'enabled', record });
      return true;
    } catch { publish({ status: 'unavailable', notice: 'save-failed' }); return false; }
  }
  // Check durable consent again before every write, including during cross-tab revocation.
  function consented(): ProgressRecord | undefined {
    if (state.notice === 'erase-failed') return undefined;
    const current = read();
    if (current.status !== 'enabled' || !current.record) { publish(current); return undefined; }
    return current.record;
  }
  return {
    getSnapshot: () => state,
    getServerSnapshot: () => initialProgress,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) { refresh(); stopListening = listen?.(refresh); }
      return () => { listeners.delete(listener); if (!listeners.size) { stopListening?.(); stopListening = undefined; } };
    },
    refresh,
    enable() {
      const existing = read();
      if (existing.status === 'enabled') { publish(existing); return true; }
      return write(emptyRecord);
    },
    decline: () => publish({ status: 'disabled', declined: true }),
    save(reading: ReadingPosition) {
      const record = consented();
      return record ? write({ ...record, reading, study: countStudyDay(record.study, today()) }) : false;
    },
    /** Marks a lesson as read; the most recent entries are kept within the cap. */
    complete(lesson: LessonRef) {
      if (!isLessonRef(lesson)) return false;
      const record = consented();
      if (!record) return false;
      const study = countStudyDay(record.study, today());
      if (record.completed.some(other => sameLesson(other, lesson)) && study === record.study) return true;
      const completed = [...record.completed.filter(other => !sameLesson(other, lesson)), lesson].slice(-readLessonsCap);
      return write({ ...record, completed, study });
    },
    /** Remembers, with consent only, that the install invitation was turned down (JUV-121). */
    dismissInstall() {
      const record = consented();
      return record ? record.installDismissed || write({ ...record, installDismissed: true }) : false;
    },
    clear() {
      try {
        getStorage().removeItem(progressKey);
        publish({ status: 'disabled', declined: true, notice: 'cleared' });
        return true;
      } catch { publish({ status: 'unavailable', declined: true, notice: 'erase-failed' }); return false; }
    },
  };
}
