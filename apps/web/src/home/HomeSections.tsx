import { Link } from 'react-router';
import { LearnerScene } from '../components/illustrations';
import { ActionLink, Arrow } from '../components/ui';
import { CourseProgress, courseReading } from '../CourseProgress';
import { readingLessons, lessonPath, type ReadingCourse } from '../content/reader.ts';
import { findExcerpt, showcase } from '../content/showcase.ts';
import { Demo } from '../lesson/Demo';
import { Quiz } from '../lesson/Quiz';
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
  const facts = featured && courseReading(featured, state);
  return <div className="hero-next">
    {resume
      ? <ActionLink internal href={lessonPath(resume.course, resume.lesson)} className="hero-action" arrow>{resume.label}</ActionLink>
      : <ActionLink internal href="/courses" className="hero-action" arrow>{messages.pages.discover}</ActionLink>}
    {resume
      ? <div className="hero-resume" role="group" aria-label={copy.resumeLabel.replace('{course}', resume.course.title)}>
        <CourseProgress course={resume.course} state={state} size={52} studyDays={false} current={resume.byPosition ? resume.lesson.id : undefined} />
      </div>
      : facts && <ul className="hero-facts" aria-label={copy.factsLabel}>
        <li>{plural(messages.progress.lessons, facts.lessons.length)}</li>
        {facts.total !== undefined && <li>{copy.factDuration.replace('{duration}', formatDuration(facts.total))}</li>}
        <li>{copy.factFree}</li>
        <li>{copy.factNoAccount}</li>
      </ul>}
  </div>;
}

export function DemoSection({ course }: { course?: ReadingCourse }) {
  const excerpt = findExcerpt(course, showcase.demo, 'demo');
  if (!course || !excerpt) return null;
  return <section className="section band band-stage home-demo" aria-labelledby="home-demo-title">
    <span className="band-glow" aria-hidden="true" />
    <div className="section-head">
      <p className="eyebrow">{copy.demoEyebrow}</p>
      <h2 id="home-demo-title">{copy.demoTitle}</h2>
      <p className="intro">{copy.demoIntro.replace('{number}', String(excerpt.number))}</p>
    </div>
    <Demo block={excerpt.block} autoplay />
    <p className="section-link"><Link className="text-link" to={lessonPath(course, excerpt.lesson)}>{copy.lessonLink.replace('{number}', String(excerpt.number)).replace('{title}', excerpt.lesson.title)}<Arrow /></Link></p>
  </section>;
}

export function ChallengeSection({ course }: { course?: ReadingCourse }) {
  const excerpt = findExcerpt(course, showcase.challenge, 'quiz');
  const first = course && readingLessons(course)[0];
  if (!course || !excerpt || !first) return null;
  return <section className="section band band-tint home-challenge" aria-labelledby="challenge-title">
    <div className="section-head">
      <p className="eyebrow">{copy.challengeEyebrow}</p>
      <h2 id="challenge-title">{copy.challengeTitle}</h2>
      <p className="intro">{copy.challengeIntro.replace('{number}', String(excerpt.number))}</p>
    </div>
    <LearnerScene pose="search" size={260} className="challenge-art" />
    <Quiz block={excerpt.block} />
    <ActionLink internal href={lessonPath(course, first)} arrow>{messages.pages.start}</ActionLink>
  </section>;
}
