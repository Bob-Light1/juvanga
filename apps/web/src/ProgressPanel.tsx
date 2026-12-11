import { useRef } from 'react';
import { ActionLink, Button, More } from './components/ui';
import { Icon } from './components/icons';
import { LearnerScene } from './components/illustrations';
import { findReadingLesson, lessonPath, type ReadingCourse } from './content/reader.ts';
import { formatDateTime, messages } from './i18n/index.ts';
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
  return <section ref={panel} tabIndex={-1} className={`progress-controls${compact ? ' progress-controls-compact' : ''}`} aria-labelledby="progress-controls-title">
    <h2 id="progress-controls-title">{compact ? copy.compactTitle : copy.controlsTitle}</h2>
    {compact ? <More><p>{copy.privacy}</p></More> : <p>{copy.privacy}</p>}
    {state.status === 'loading' ? <p>{copy.noScript}</p> : state.status === 'disabled' ? <>
      <p role="status">{state.notice === 'cleared' ? copy.cleared : state.declined ? copy.declined : copy.disabled}</p>
      <div className="progress-actions"><Button onClick={() => act(progressStore.enable)}>{copy.enable}</Button>
        {!state.declined && <Button variant="secondary" onClick={() => act(progressStore.decline)}>{copy.decline}</Button>}</div>
    </> : <>
      <p role="status">{state.notice === 'erase-failed' ? copy.eraseFailed : state.notice === 'save-failed' ? copy.saveFailed : copy.states[state.status]}</p>
      <div className="progress-actions"><Button variant="secondary" onClick={() => act(progressStore.clear)}>{copy.clear}</Button>
        {state.status !== 'enabled' && <Button variant="secondary" onClick={() => act(progressStore.refresh)}>{copy.retry}</Button>}</div>
    </>}
  </section>;
}

export function ProgressPage({ courses }: { courses: ReadingCourse[] }) {
  const state = useProgress();
  const saved = state.record?.reading;
  const found = saved && findReadingLesson(lessonPath({ id: saved.courseId, version: saved.courseVersion }, { id: saved.lessonId }), courses);
  return <div className="page-intro progress-page"><Icon name="progress" size={48} className="page-icon" /><h1>{copy.title}</h1><p className="intro">{copy.description}</p>
    <ProgressControls />
    {state.status === 'enabled' && <section aria-labelledby="saved-reading-title"><h2 id="saved-reading-title">{copy.savedTitle}</h2>
      {!saved ? <div className="state-scene state-scene-inline"><LearnerScene pose="notebook" size={128} /><p>{copy.empty}</p></div> : found ? <>
        <p>{found.course.title}</p><h3>{found.lesson.title}</h3><p>{copy.savedAt} <time dateTime={saved.updatedAt}>{formatDateTime(saved.updatedAt)}</time></p>
        <ActionLink internal href={lessonPath(found.course, found.lesson)}>{copy.resume}</ActionLink>
      </> : <p role="status">{copy.missingVersion}</p>}
    </section>}
    <p><ActionLink internal href="/courses" variant="secondary">{messages.pages.backToCatalogue}</ActionLink></p>
  </div>;
}
