import { Link } from 'react-router';
import { Icon, type IconName } from '../components/icons';
import { ActionLink, Arrow } from '../components/ui';
import { CourseProgress, courseReading } from '../CourseProgress';
import { readingLessons, lessonPath, type ReadingCourse } from '../content/reader.ts';
import type { Excerpt } from '../content/showcase.ts';
import { Demo } from '../lesson/Demo';
import { formatDuration, messages, plural } from '../i18n/index.ts';
import type { ProgressState } from '../progress/progress.ts';
import { useProgress } from '../progress/use-progress.ts';

const copy = messages.home;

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

// The hero's last row. Static HTML shows the course facts; a returning learner who opted in sees their
// sun and a continue link instead. Both variants share one fixed-height box, so the swap never shifts the page.
export function HeroNext({ courses, featured }: { courses: ReadingCourse[]; featured?: ReadingCourse }) {
  const state = useProgress();
  const resume = resumeTarget(courses, state);
  // JUV-137: one tap from the home page to the first lesson; the catalogue stays in the navigation.
  const first = featured && readingLessons(featured)[0];
  // JUV-143: "Suivant" is the one full button of a first visit; a returning learner's is the way back to their lesson.
  return <div className="hero-next">
    {resume
      ? <ActionLink internal href={lessonPath(resume.course, resume.lesson)} className="hero-action" arrow>{resume.label}</ActionLink>
      : <ActionLink internal variant="secondary" href={first ? lessonPath(featured, first) : '/courses'} className="hero-action" arrow>{first ? messages.pages.start : messages.pages.discover}</ActionLink>}
    {resume
      ? <div className="hero-resume" role="group" aria-label={copy.resumeLabel.replace('{course}', resume.course.title)}>
        <CourseProgress course={resume.course} state={state} size={52} studyDays={false} current={resume.byPosition ? resume.lesson.id : undefined} />
      </div>
      : featured && <CourseFacts course={featured} />}
  </div>;
}

/** The course in four icons: lessons, time, price and account. */
function CourseFacts({ course }: { course: ReadingCourse }) {
  const { lessons, total } = courseReading(course, useProgress());
  return <ul className="hero-facts" aria-label={copy.factsLabel}>
    <li><Icon name="course" />{plural(messages.progress.lessons, lessons.length)}</li>
    {total !== undefined && <li><Icon name="clock" />{copy.factDuration.replace('{duration}', formatDuration(total))}</li>}
    <li><Icon name="solution" />{copy.factFree}</li>
    <li><Icon name="account" />{copy.factNoAccount}</li>
  </ul>;
}

/** The button that replaces "Suivant" on the last step: the first lesson, or the one a returning learner is at. */
export function StepFinish({ courses, featured }: { courses: ReadingCourse[]; featured?: ReadingCourse }) {
  const resume = resumeTarget(courses, useProgress());
  const first = featured && readingLessons(featured)[0];
  const [href, label, visible] = resume
    ? [lessonPath(resume.course, resume.lesson), resume.label, resume.label === messages.progress.reread ? copy.stepReread : copy.stepContinue]
    : first ? [lessonPath(featured, first), messages.pages.start, copy.stepStart] : ['/courses', messages.pages.discover, copy.stepStart];
  return <ActionLink internal href={href} className="step-next" aria-label={first || resume ? label : undefined} arrow>{visible}</ActionLink>;
}

export function DemoStep({ course, excerpt }: { course: ReadingCourse; excerpt: Excerpt<'demo'> }) {
  return <>
    <h2 id="home-demo-title" tabIndex={-1}>{copy.demoTitle}</h2>
    <Demo block={excerpt.block} autoplay />
    <p className="section-link"><Link className="text-link" to={lessonPath(course, excerpt.lesson)}>{copy.lessonLink.replace('{number}', String(excerpt.number)).replace('{title}', excerpt.lesson.title)}<Arrow /></Link></p>
  </>;
}

// JUV-143: the programme as pictures. Titles and minutes come from the published course; the icons are the app's own.
const lessonIcons: Record<string, IconName> = {
  'account-and-interface': 'account', 'what-an-assistant-does': 'tip', 'write-a-clear-request': 'exercise', 'check-and-improve': 'search',
  'protect-information': 'lock', 'give-context': 'clip', 'second-opinion': 'opinions', 'final-exercise': 'task',
};

export function CourseStep({ course }: { course: ReadingCourse }) {
  const { lessons, read } = courseReading(course, useProgress());
  return <>
    <h2 id="featured-title" tabIndex={-1}>{messages.pages.featured}</h2>
    <CourseFacts course={course} />
    <ol className="lesson-tiles">{lessons.map((lesson, index) => <li key={lesson.id} data-read={read.has(lesson.id) || undefined}>
      <Icon name={lessonIcons[lesson.id] ?? 'lesson'} size={36} />
      <span className="tile-number" aria-hidden="true">{read.has(lesson.id) ? <Icon name="check" size={18} sun={false} /> : index + 1}</span>
      <Link to={lessonPath(course, lesson)}>{lesson.title}</Link>
      {read.has(lesson.id) && <span className="visually-hidden">{messages.progress.readMark}</span>}
      {lesson.minutes !== undefined && <span className="path-minutes">{formatDuration(lesson.minutes)}</span>}
    </li>)}</ol>
    <p className="section-link"><Link className="text-link" to="/courses">{messages.pages.discover}<Arrow /></Link></p>
  </>;
}
