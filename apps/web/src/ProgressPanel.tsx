import { useRef } from 'react';
import { ActionLink, Button, More } from './components/ui';
import { Icon } from './components/icons';
import { LearnerScene } from './components/illustrations';
import { findReadingLesson, lessonPath, type ReadingCourse } from './content/reader.ts';
import { CourseProgress, courseReading } from './CourseProgress';
import { formatDateTime, messages, plural } from './i18n/index.ts';
import { progressStore, useProgress } from './progress/use-progress.ts';

const copy = messages.progress;

// On lesson pages the controls stay to one sentence; the full explanation is one tap away.
export function ProgressControls({ compact = false }: { compact?: boolean }) {
  const state = useProgress();
  const panel = useRef<HTMLElement>(null);
  function act(action: () => unknown) {
    action();
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
  }
  // JUV-123: each action keeps its own element. Without keys React turned the clicked "Enregistrer" button into
  // "Effacer", so a quick double click could save and then erase.
  return <section ref={panel} tabIndex={-1} className={`progress-controls${compact ? ' progress-controls-compact' : ''}`} aria-labelledby="progress-controls-title">
    <h2 id="progress-controls-title">{compact ? copy.compactTitle : copy.controlsTitle}</h2>
    {compact && state.status === 'disabled' && <p>{copy.compactAttestation}</p>}
    {compact ? <More><p>{copy.privacy}</p></More> : <p>{copy.privacy}</p>}
    {state.status === 'loading' ? <p>{copy.noScript}</p> : state.status === 'disabled' ? <>
      {/* JUV-126: before any choice, the lesson prompt shows no status; "not saved" read like an error there. */}
      <p role="status">{state.notice === 'cleared' ? copy.cleared : state.declined ? copy.declined : compact ? '' : copy.disabled}</p>
      <div className="progress-actions"><Button key="enable" onClick={() => act(progressStore.enable)}>{compact ? copy.enableShort : copy.enable}</Button>
        {!state.declined && <Button key="decline" variant="secondary" onClick={() => act(progressStore.decline)}>{compact ? copy.declineShort : copy.decline}</Button>}</div>
    </> : <>
      <p role="status">{state.notice === 'erase-failed' ? copy.eraseFailed : state.notice === 'save-failed' ? copy.saveFailed : copy.states[state.status]}</p>
      <div className="progress-actions"><Button key="clear" variant="secondary" onClick={() => act(progressStore.clear)}>{copy.clear}</Button>
        {state.status !== 'enabled' && <Button key="retry" variant="secondary" onClick={() => act(progressStore.refresh)}>{copy.retry}</Button>}</div>
    </>}
  </section>;
}

export function ProgressPage({ courses }: { courses: ReadingCourse[] }) {
  const state = useProgress();
  const saved = state.record?.reading;
  const found = saved && findReadingLesson(lessonPath({ id: saved.courseId, version: saved.courseVersion }, { id: saved.lessonId }), courses);
  // DEC-19: courses with at least one lesson read in that exact version.
  const started = courses.map(course => ({ course, reading: courseReading(course, state) })).filter(({ reading }) => reading.readCount > 0);
  const days = state.record?.study?.days;
  return <div className="progress-page">
    <div className="page-hero"><div className="page-intro"><span className="medallion medallion-large"><Icon name="progress" size={32} /></span><h1>{copy.title}</h1><p className="intro">{copy.description}</p></div><LearnerScene size={280} className="page-hero-art" /></div>
    <div className={`progress-layout${state.status === 'enabled' ? ' progress-layout-saved' : ''}`}>
      <ProgressControls />
      {state.status === 'enabled' && <div className="progress-main">
        <section className="progress-saved" aria-labelledby="saved-reading-title"><h2 id="saved-reading-title">{copy.savedTitle}</h2>
          {!saved ? <div className="state-scene state-scene-inline"><LearnerScene pose="notebook" size={128} /><p>{copy.empty}</p></div> : found ? <>
            <p>{found.course.title}</p><h3>{found.lesson.title}</h3><p>{copy.savedAt.split('{date}').map((part, index) => index ? [<time key="date" dateTime={saved.updatedAt}>{formatDateTime(saved.updatedAt)}</time>, part] : part)}</p>
            <ActionLink internal href={lessonPath(found.course, found.lesson)} arrow>{copy.resume}</ActionLink>
          </> : <p role="status">{copy.missingVersion}</p>}
        </section>
        {started.length > 0 || days ? <section className="progress-overview" aria-labelledby="course-progress-title"><h2 id="course-progress-title">{copy.coursesTitle}</h2>
          {days ? <p>{plural(copy.studyDaysDevice, days)}</p> : null}
          {started.map(({ course, reading }) => <div key={`${course.id}-${course.version}`} className="progress-course">
            <h3>{course.title}</h3>
            <CourseProgress course={course} state={state} studyDays={false} size={96} />
            <ActionLink internal href={lessonPath(course, reading.firstUnread ?? reading.lessons[0])} variant="secondary">
              {reading.firstUnread ? copy.continue.replace('{number}', String(reading.lessons.indexOf(reading.firstUnread) + 1)) : copy.reread}</ActionLink>
          </div>)}
        </section> : null}
      </div>}
    </div>
    <p className="progress-more"><ActionLink internal href="/courses" variant="secondary" arrow>{messages.pages.backToCatalogue}</ActionLink></p>
  </div>;
}
