import { CourseSun } from './components/CourseSun';
import { Icon } from './components/icons';
import { readingLessons, type ReadingCourse } from './content/reader.ts';
import { formatDuration, messages, plural } from './i18n/index.ts';
import { readLessonIds, type ProgressState } from './progress/progress.ts';

const copy = messages.progress;

/** Lessons read in exactly this course version; empty unless the learner opted in (DEC-19). */
export function courseReading(course: ReadingCourse, state: ProgressState) {
  const lessons = readingLessons(course);
  const enabled = state.status === 'enabled';
  const read = enabled ? readLessonIds(state.record, course.id, course.version) : new Set<string>();
  const unread = lessons.filter(lesson => !read.has(lesson.id));
  const timed = lessons.every(lesson => typeof lesson.minutes === 'number');
  const minutes = (list: typeof lessons) => timed ? list.reduce((sum, lesson) => sum + (lesson.minutes ?? 0), 0) : undefined;
  return { lessons, enabled, read, readCount: lessons.length - unread.length, firstUnread: unread[0], total: minutes(lessons), remaining: minutes(unread) };
}

// Static HTML and hydration render the unread facts; the read state then fills the same lines.
export function CourseProgress({ course, state, current, size, studyDays = true }: {
  course: ReadingCourse; state: ProgressState; current?: string; size?: number; studyDays?: boolean;
}) {
  const summary = courseReading(course, state);
  const count = summary.lessons.length;
  const position = summary.lessons.findIndex(lesson => lesson.id === current);
  // JUV-126: at the end of a lesson without saved progress, the time left counts the lessons after this one,
  // so the course total is not read as the length of the lesson just finished.
  const after = position >= 0 && summary.total !== undefined
    ? summary.lessons.slice(position + 1).reduce((sum, lesson) => sum + (lesson.minutes ?? 0), 0) : undefined;
  const remaining = (minutes: number) => copy.remainingTime.replace('{duration}', formatDuration(minutes));
  // Owner review, 2026-12-13: with nothing read yet, a known position reads "Leçon 8 sur 8", not
  // "0 leçon lue sur 8", and the time left counts from that lesson.
  const byPosition = position >= 0 && (!summary.enabled || summary.readCount === 0);
  const time = byPosition ? after !== undefined && after > 0 && remaining(after)
    : !summary.enabled ? summary.total !== undefined && copy.totalTime.replace('{duration}', formatDuration(summary.total))
    : summary.remaining ? remaining(summary.remaining) : summary.firstUnread ? '' : copy.allRead;
  const days = studyDays && summary.enabled ? state.record?.study?.days : undefined;
  return <div className="course-progress">
    <CourseSun rays={summary.lessons.map(lesson => ({ id: lesson.id, read: summary.read.has(lesson.id) }))} current={current} size={size} />
    <ul className="course-progress-facts">
      <li>{byPosition ? copy.position.replace('{number}', String(position + 1)).replace('{total}', String(count))
        : summary.enabled ? plural(copy.read, summary.readCount).replace('{total}', String(count)) : plural(copy.lessons, count)}</li>
      {time && <li>{time}</li>}
      {days ? <li>{plural(copy.studyDays, days)}</li> : null}
    </ul>
  </div>;
}

export function ReadMark() {
  return <span className="read-mark"><Icon name="solution" size={18} sun={false} /><span className="visually-hidden"> {copy.readMark}</span></span>;
}
