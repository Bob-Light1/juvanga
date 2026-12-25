import { courseReading } from '../CourseProgress';
import { readingLessons, type ReadingCourse } from '../content/reader.ts';
import { messages } from '../i18n/index.ts';
import type { ProgressState } from '../progress/progress.ts';

/** Where a returning learner who opted in should go next; nothing without consent or history (DEC-19). */
export function resumeTarget(courses: ReadingCourse[], state: ProgressState) {
  if (state.status !== 'enabled') return undefined;
  const saved = state.record?.reading;
  const savedCourse = saved && courses.find(course => course.id === saved.courseId && course.version === saved.courseVersion);
  const started = courses.map(course => ({ course, reading: courseReading(course, state) })).filter(({ reading }) => reading.readCount > 0);
  const pick = started.find(({ course }) => course === savedCourse) ?? started[0];
  if (pick) {
    const lesson = pick.reading.firstUnread ?? pick.reading.lessons[0];
    const label = pick.reading.firstUnread
      ? messages.progress.continue.replace('{number}', String(pick.reading.lessons.indexOf(lesson) + 1))
      : messages.progress.reread;
    return { course: pick.course, lesson, label };
  }
  const lessons = savedCourse ? readingLessons(savedCourse) : [];
  const lesson = lessons.find(candidate => candidate.id === saved?.lessonId);
  if (!savedCourse || !lesson) return undefined;
  return { course: savedCourse, lesson, label: messages.progress.continue.replace('{number}', String(lessons.indexOf(lesson) + 1)), byPosition: true };
}
