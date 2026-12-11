import { Link } from 'react-router';
import { ActionLink } from '../components/ui';
import { CourseProgress, courseReading } from '../CourseProgress';
import { readingLessons, lessonPath, type ReadingCourse } from '../content/reader.ts';
import { comparison, findExcerpt, showcase, type ComparePair } from '../content/showcase.ts';
import { Demo, Marked, Notes } from '../lesson/Demo';
import { Quiz } from '../lesson/Quiz';
import { formatDuration, messages, plural } from '../i18n/index.ts';
import type { ProgressState } from '../progress/progress.ts';
import { useProgress } from '../progress/use-progress.ts';

const copy = messages.home;
const reader = messages.reader;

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
  return { course: savedCourse, lesson, label: messages.progress.continue.replace('{number}', String(lessons.indexOf(lesson) + 1)) };
}

// The hero's last row. Static HTML shows the course facts; a returning learner who opted in sees their
// sun and a continue link instead. Both variants share one fixed-height box, so the swap never shifts the page.
export function HeroNext({ courses, featured }: { courses: ReadingCourse[]; featured?: ReadingCourse }) {
  const state = useProgress();
  const resume = resumeTarget(courses, state);
  const facts = featured && courseReading(featured, state);
  return <div className="hero-next">
    {resume
      ? <ActionLink internal href={lessonPath(resume.course, resume.lesson)} className="hero-action">{resume.label}</ActionLink>
      : <ActionLink internal href="/courses" className="hero-action">{messages.pages.discover}</ActionLink>}
    {resume
      ? <div className="hero-resume" role="group" aria-label={copy.resumeLabel.replace('{course}', resume.course.title)}>
        <CourseProgress course={resume.course} state={state} size={52} studyDays={false} />
      </div>
      : facts && <ul className="hero-facts" aria-label={copy.factsLabel}>
        <li>{plural(messages.progress.lessons, facts.lessons.length)}</li>
        {facts.total !== undefined && <li>{copy.factDuration.replace('{duration}', formatDuration(facts.total))}</li>}
        <li>{copy.factFree}</li>
        <li>{copy.factNoAccount}</li>
      </ul>}
  </div>;
}

function Exchange({ pair }: { pair: ComparePair }) {
  const requestMarks = pair.request.marks?.length ?? 0;
  const replyMarks = pair.reply.marks?.length ?? 0;
  return <ol className="demo-chat">
    <li className="demo-message demo-user"><p className="demo-speaker">{reader.demoYou}</p>
      <p className="demo-bubble demo-text"><Marked text={pair.request.text} marks={pair.request.marks} shown={requestMarks} active={-1} /></p>
      <Notes marks={pair.request.marks} shown={requestMarks} active={-1} /></li>
    <li className="demo-message demo-assistant"><p className="demo-speaker">{reader.demoAssistant}</p>
      <p className="demo-bubble demo-text"><Marked text={pair.reply.text} marks={pair.reply.marks} shown={replyMarks} active={-1} /></p>
      <Notes marks={pair.reply.marks} shown={replyMarks} active={-1} /></li>
  </ol>;
}

// Before/after from the published lesson. A radio pair switches the versions with CSS only, so the
// control works without JavaScript; browsers without :has() and wide screens show both versions.
export function CompareSection({ course }: { course?: ReadingCourse }) {
  const excerpt = findExcerpt(course, showcase.compare, 'demo');
  const parts = excerpt && comparison(excerpt.block);
  if (!course || !excerpt || !parts) return null;
  return <section className="section home-compare" aria-labelledby="compare-title">
    <p className="eyebrow">{copy.compareEyebrow}</p>
    <h2 id="compare-title">{copy.compareTitle}</h2>
    <p className="intro">{copy.compareIntro.replace('{number}', String(excerpt.number))}</p>
    <fieldset className="compare-switch">
      <legend className="visually-hidden">{copy.compareLegend}</legend>
      <label><input type="radio" name="compare-version" value="before" defaultChecked />{copy.compareBeforeShort}</label>
      <label><input type="radio" name="compare-version" value="after" />{copy.compareAfterShort}</label>
    </fieldset>
    <div className="compare-panels">
      <article className="compare-panel compare-before" aria-labelledby="compare-before-title">
        <h3 id="compare-before-title">{copy.compareBefore}</h3>
        <Exchange pair={parts.before} />
        {parts.note && <p className="demo-callout compare-note">{parts.note}</p>}
      </article>
      <article className="compare-panel compare-after" aria-labelledby="compare-after-title">
        <h3 id="compare-after-title">{copy.compareAfter}</h3>
        <Exchange pair={parts.after} />
      </article>
    </div>
    <p><Link className="text-link" to={lessonPath(course, excerpt.lesson)}>{copy.lessonLink.replace('{number}', String(excerpt.number)).replace('{title}', excerpt.lesson.title)}</Link></p>
  </section>;
}

export function DemoSection({ course }: { course?: ReadingCourse }) {
  const excerpt = findExcerpt(course, showcase.demo, 'demo');
  if (!course || !excerpt) return null;
  return <section className="section home-demo" aria-labelledby="home-demo-title">
    <p className="eyebrow">{copy.demoEyebrow}</p>
    <h2 id="home-demo-title">{copy.demoTitle}</h2>
    <p className="intro">{copy.demoIntro.replace('{number}', String(excerpt.number))}</p>
    <Demo block={excerpt.block} autoplay />
    <p><Link className="text-link" to={lessonPath(course, excerpt.lesson)}>{copy.lessonLink.replace('{number}', String(excerpt.number)).replace('{title}', excerpt.lesson.title)}</Link></p>
  </section>;
}

export function ChallengeSection({ course }: { course?: ReadingCourse }) {
  const excerpt = findExcerpt(course, showcase.challenge, 'quiz');
  const first = course && readingLessons(course)[0];
  if (!course || !excerpt || !first) return null;
  return <section className="section home-challenge" aria-labelledby="challenge-title">
    <p className="eyebrow">{copy.challengeEyebrow}</p>
    <h2 id="challenge-title">{copy.challengeTitle}</h2>
    <p className="intro">{copy.challengeIntro.replace('{number}', String(excerpt.number))}</p>
    <Quiz block={excerpt.block} />
    <ActionLink internal href={lessonPath(course, first)}>{messages.pages.start}</ActionLink>
  </section>;
}
