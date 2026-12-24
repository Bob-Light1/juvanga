import { ProgressControls } from './ProgressPanel';
import { progressStore, useLessonRead, useProgress, useReadingPosition } from './progress/use-progress.ts';
import { CourseProgress, ReadMark } from './CourseProgress';
import { haptic, haptics } from './components/haptic';
import { readLessonIds } from './progress/progress.ts';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ActionLink, Button } from './components/ui';
import { Icon, type IconName } from './components/icons';
import { CourseSun } from './components/CourseSun';
import { LearnerScene } from './components/illustrations';
import { useLearnerCheer } from './components/learner-motion';
import { coursePath } from './content/overview.ts';
import { lessonLinkPath, lessonPath, readingLessons, type ReadingCourse, type ReadingLesson } from './content/reader.ts';
import type { ContentBlock } from './content/schema.ts';
import { exercisePath } from './content/practice.ts';
import { bridgeFor, offerFor, returnState } from './content/offers.ts';
import { messages } from './i18n/index.ts';
import { Diagram } from './lesson/Diagram';
import { Demo } from './lesson/Demo';
import { Quiz } from './lesson/Quiz';
import { LessonMediaPanel } from './lesson/LessonMedia';
import { useImageZoom } from './lesson/ImageViewer';
import { useHydrated } from './lesson/use-hydrated.ts';
import { InstallInvite, LessonAttestation, LessonReturn } from './sharing/Sharing';

const copy = messages.reader;

// Retry a failed image once the device reports that the connection is back.
function useRetryWhenOnline(failed: boolean, retry: () => void) {
  const latest = useRef(retry);
  useEffect(() => { latest.current = retry; });
  useEffect(() => {
    if (!failed) return;
    const listener = () => latest.current();
    window.addEventListener('online', listener);
    return () => window.removeEventListener('online', listener);
  }, [failed]);
}

function LessonImage({ block }: { block: Extract<ContentBlock, { type: 'image' }> }) {
  const [state, setState] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  const zoom = useImageZoom(block);
  const hydrated = useHydrated();
  useRetryWhenOnline(state === 'error', () => setState('loading'));
  // JUV-123: the button comes first and the description sits where the image will appear. When the description
  // was above the button, it vanished on load and the button jumped up under the pointer.
  return <figure className="lesson-image" id={`block-${block.id}`}>
    <Button variant="secondary" busy={state === 'loading'} aria-controls={`media-${block.id}`} aria-expanded={state === 'loading' || state === 'loaded'}
      onClick={() => setState(state === 'loaded' ? 'idle' : 'loading')}>
      <Icon name="image" size={22} />{state === 'loading' ? copy.imageLoading : state === 'error' ? copy.imageRetry : state === 'loaded' ? copy.imageHide : copy.imageShow}
    </Button>
    <div id={`media-${block.id}`} aria-busy={state === 'loading'}>
      {/* JUV-126: the lesson text already gives the instruction; the description stays visible only without
          JavaScript or after a failed load, and screen readers always get it. */}
      {state !== 'loaded' && <p className={hydrated && state !== 'error' ? 'visually-hidden' : undefined}>{block.alt}</p>}
      {(state === 'loading' || state === 'loaded') && <img src={block.src} alt={block.alt} width={block.width} height={block.height} decoding="async" referrerPolicy="no-referrer"
        className={state === 'loaded' ? 'is-zoomable' : undefined} onClick={state === 'loaded' ? zoom.show : undefined}
        onLoad={() => setState('loaded')} onError={() => setState('error')} />}
      {state === 'loaded' && zoom.link}
    </div>
    {zoom.viewer}
    <p role="status">{state === 'loading' ? copy.imageLoading : state === 'error' ? copy.imageError : state === 'loaded' ? copy.imageLoaded : ''}</p>
    <noscript><p>{copy.imageNoScript}</p></noscript>
    {block.caption && <figcaption>{block.caption}</figcaption>}
  </figure>;
}

// ADR-015: a lightweight image shown without a request; failure keeps its description and a retry.
function AutoImage({ block }: { block: Extract<ContentBlock, { type: 'image' }> }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const image = useRef<HTMLImageElement>(null);
  const figure = useRef<HTMLElement>(null);
  const zoom = useImageZoom(block);
  const hydrated = useHydrated();
  useRetryWhenOnline(failed, () => { setFailed(false); setAttempt(attempt + 1); });
  // An error before hydration fires no React handler, so inspect the prerendered element once.
  useEffect(() => {
    const element = image.current;
    if (element?.complete && element.naturalWidth === 0) setFailed(true);
  }, []);
  return <figure className="lesson-image lesson-image-auto" id={`block-${block.id}`} ref={figure} tabIndex={-1}>
    {failed
      ? <>
        <p>{block.alt}</p>
        <p role="status">{copy.imageError}</p>
        <Button variant="secondary" onClick={() => { setFailed(false); setAttempt(attempt + 1); figure.current?.focus(); }}>{copy.imageRetry}</Button>
      </>
      : <>
        <img key={attempt} ref={image} src={block.src} alt={block.alt} width={block.width} height={block.height} loading="lazy" decoding="async"
          referrerPolicy="no-referrer" className={hydrated ? 'is-zoomable' : undefined} onClick={hydrated ? zoom.show : undefined} onError={() => setFailed(true)} />
        {zoom.link}
      </>}
    {zoom.viewer}
    {block.caption && <figcaption>{block.caption}</figcaption>}
  </figure>;
}

const notes: Record<Extract<ContentBlock, { type: 'note' }>['tone'], { label: string; icon: IconName; sun: boolean }> = {
  information: { label: copy.information, icon: 'information', sun: false },
  warning: { label: copy.warning, icon: 'warning', sun: false },
  tip: { label: copy.tip, icon: 'tip', sun: true },
  try: { label: copy.try, icon: 'exercise', sun: false },
};

function unreachable(block: never): never {
  throw new Error(`Unsupported block: ${JSON.stringify(block)}`);
}

export function LessonBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return <>{blocks.map(block => {
    switch (block.type) {
      case 'paragraph': return <p key={block.id} id={`block-${block.id}`} className="lesson-prose">{block.text}</p>;
      case 'heading': return block.level === 2 ? <h2 key={block.id} id={`block-${block.id}`}>{block.text}</h2> : <h3 key={block.id} id={`block-${block.id}`}>{block.text}</h3>;
      case 'list': {
        const List = block.ordered ? 'ol' : 'ul';
        return <List key={block.id} id={`block-${block.id}`}>{block.items.map((item, index) => <li key={index}>{item}</li>)}</List>;
      }
      case 'note': {
        const note = notes[block.tone];
        return <aside key={block.id} id={`block-${block.id}`} className={`lesson-note lesson-note-${block.tone}`}>
          <span className="medallion"><Icon name={note.icon} sun={note.sun} /></span>
          <div><strong className="lesson-note-label">{note.label}</strong>
            <p className="lesson-prose">{block.text}</p></div>
        </aside>;
      }
      case 'link': return <p key={block.id} id={`block-${block.id}`}><a className="text-link" href={block.url}>{block.text}</a></p>;
      case 'lesson-link': return <p key={block.id} id={`block-${block.id}`}><Link className="text-link" to={lessonLinkPath(block)}>{block.text}</Link></p>;
      case 'image': return block.display === 'auto' ? <AutoImage key={block.id} block={block} /> : <LessonImage key={block.id} block={block} />;
      case 'diagram': return <Diagram key={block.id} block={block} />;
      case 'demo': return <Demo key={block.id} block={block} />;
      case 'quiz': return <Quiz key={block.id} block={block} />;
      default: return unreachable(block);
    }
  })}</>;
}

export function LessonReader({ course, lesson }: { course: ReadingCourse; lesson: ReadingLesson }) {
  useReadingPosition(course.id, course.version, lesson.id);
  const state = useProgress();
  const end = useRef<HTMLElement>(null);
  const [marked, setMarked] = useState(false);
  useLessonRead(course.id, course.version, lesson.id, end, () => { setMarked(true); haptic(haptics.success); });
  // DEC-19: with consent the step bars and outline show lessons read; otherwise they show position only.
  const read = state.status === 'enabled' ? readLessonIds(state.record, course.id, course.version) : undefined;
  const markRead = () => progressStore.complete({ courseId: course.id, courseVersion: course.version, lessonId: lesson.id });
  const lessons = readingLessons(course);
  const index = lessons.findIndex(candidate => candidate.id === lesson.id);
  const previous = lessons[index - 1], next = lessons[index + 1];
  const bridge = bridgeFor(course.id, lesson.id);
  const offer = offerFor(course.id);
  const outline = course.modules.map(module => <div key={module.id}><p><strong>{module.title}</strong></p><ol>{module.lessons.map(item => <li key={item.id}>
    <Link className="text-link" to={lessonPath(course, item)} aria-current={item.id === lesson.id ? 'page' : undefined}>{item.title}</Link>{read?.has(item.id) && <ReadMark />}
  </li>)}</ol></div>);
  return <div className="reader-layout">
    {/* ADR-016: a scroll-driven reading bar; browsers without scroll timelines simply hide it. */}
    <div className="reading-progress" aria-hidden="true" />
    <aside className="reader-outline"><nav aria-label={copy.outline}>
      <Link className="text-link back-link" to={coursePath(course)}>{copy.backToCourse}</Link>
      <p className="reader-course-title">{course.title}</p>
      {/* Wide screens list every lesson; phones fold the list so the lesson starts on the first screen. */}
      <div className="outline-wide">{outline}</div>
      <details className="outline-narrow"><summary><span className="more-closed">{copy.outlineToggle.replace('{total}', String(lessons.length))}</span><span className="more-opened">{copy.outlineHide}</span></summary>{outline}</details>
    </nav></aside>
    <article className="lesson-body" aria-labelledby="lesson-title">
      <header className="lesson-header">
        {/* JUV-136: the course sun, with this lesson's ray in orange; the step text next to it says the same. */}
        <CourseSun rays={lessons.map(item => ({ id: item.id, read: Boolean(read?.has(item.id)) }))} current={lesson.id} size={176} className="lesson-header-sun" />
        <p className="eyebrow lesson-step">{copy.step.replace('{number}', String(index + 1)).replace('{total}', String(lessons.length))}
          {lesson.minutes && <span className="pill lesson-minutes">{copy.minutes.replace('{minutes}', String(lesson.minutes))}</span>}</p>
        <div className="lesson-steps" aria-hidden="true">{lessons.map((item, position) => <span key={item.id} data-state={position === index ? 'current' : (read ? read.has(item.id) : position < index) ? 'done' : undefined} />)}</div>
        <h1 id="lesson-title">{lesson.title}</h1>
      </header>
      {/* JUV-145: the lesson to watch or to hear, before the text. */}
      <LessonMediaPanel course={course} lesson={lesson} />
      <ProgressControls compact />
      <section className="lesson-objectives" aria-labelledby="lesson-objectives"><h2 id="lesson-objectives">{copy.objectives}</h2><ul>{lesson.objectives.map(item => <li key={item}>{item}</li>)}</ul></section>
      <LessonBlocks blocks={lesson.blocks} />
      <section className="lesson-example" aria-labelledby="lesson-example"><h2 id="lesson-example">{copy.example}</h2><LessonBlocks blocks={lesson.example} /></section>
      <section className="lesson-recap" aria-labelledby="lesson-recap-title">
        {/* JUV-122: the learner cheers once the recap is in view; the last lesson leaves that to the course end. */}
        <div className="lesson-recap-head"><h2 id="lesson-recap-title">{copy.recapTitle}</h2>{!(!next && offer) && <RecapLearner />}</div>
        <ul className="lesson-recap-list">{lesson.objectives.map(item => <li key={item}><Icon name="solution" size={22} sun={false} className="icon-inline" />{item}</li>)}</ul>
        <CourseProgress course={course} state={state} current={lesson.id} size={64} />
        <p role="status" className="visually-hidden">{marked ? messages.progress.markedRead : ''}</p>
        {/* JUV-121: share the course, plan the next lesson and, after two lessons read, offer installation. */}
        <LessonReturn course={course} next={next} number={index + 2} />
        <InstallInvite />
      </section>
      <aside className="lesson-practice" aria-labelledby="lesson-practice-title">
        <p className="lesson-practice-title" id="lesson-practice-title"><span className="medallion"><Icon name="exercise" size={28} /></span>{copy.practiceTitle}</p>
        <p>{copy.readingNotice}</p>
        <ActionLink internal href={exercisePath(course, lesson)} arrow>{copy.practice}</ActionLink>
      </aside>
      {bridge !== undefined && offer && <aside className="offer-bridge" aria-labelledby="offer-bridge-title">
        <p className="eyebrow" id="offer-bridge-title">{messages.offer.bridgeLabel}</p>
        <p>{messages.offer.bridges[bridge]}</p>
        <Link className="text-link" to={offer} state={returnState(lessonPath(course, lesson))}>{messages.offer.bridgeLink}</Link>
      </aside>}
      {!next && <LessonAttestation course={course} lesson={lesson} />}
      {!next && offer && <CourseEnd course={course} offer={offer} from={lessonPath(course, lesson)} />}
      <nav className="lesson-pagination" aria-label={copy.pagination} ref={end}>
        {next ? <div className="lesson-next">
          <p className="eyebrow">{copy.upNext}</p>
          {next.hook && <p className="lesson-next-hook">{next.hook}</p>}
          <ActionLink internal href={lessonPath(course, next)} rel="next" onClick={markRead} arrow>{copy.next}<span>{next.title}</span></ActionLink>
        </div> : <ActionLink internal href={coursePath(course)} variant="secondary" onClick={markRead}>{copy.finish}</ActionLink>}
        {previous && <ActionLink internal href={lessonPath(course, previous)} variant="secondary" rel="prev">{copy.previous}<span>{previous.title}</span></ActionLink>}
      </nav>
    </article>
  </div>;
}

function RecapLearner() {
  const { scope, pose } = useLearnerCheer();
  return <LearnerScene ref={scope} pose={pose} size={88} className="lesson-recap-learner" />;
}

// DEC-16: the end of a free course presents the next offer honestly, with no countdown or invented scarcity.
export function CourseEnd({ course, offer, from }: { course: Pick<ReadingCourse, 'title'>; offer: string; from: string }) {
  const end = messages.offer;
  return <aside className="course-end" aria-labelledby="course-end-title">
    <LearnerScene pose="celebrate" size={152} className="course-end-scene" />
    <p className="eyebrow">{course.title}</p>
    <h2 id="course-end-title">{end.endTitle}</h2>
    <p>{end.endText}</p>
    <p><strong>{end.endNext}</strong></p>
    <ActionLink internal href={offer} state={returnState(from)} arrow>{end.endAction}</ActionLink>
  </aside>;
}

export function MissingLesson() {
  return <div className="page-intro state-scene"><LearnerScene pose="search" size={240} /><p className="eyebrow">{messages.pages.notFoundCode}</p><h1>{copy.missingTitle}</h1><p className="intro">{copy.missingHelp}</p>
    <ActionLink internal href="/courses">{messages.pages.backToCatalogue}</ActionLink></div>;
}
