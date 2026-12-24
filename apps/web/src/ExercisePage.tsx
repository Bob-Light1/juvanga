import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ActionLink, Button, More } from './components/ui';
import { Icon } from './components/icons';
import { haptic, haptics } from './components/haptic';
import { LearnerScene } from './components/illustrations';
import { CourseEnd, LessonBlocks } from './LessonReader';
import { lessonPath, readingLessons, type ReadingCourse, type ReadingLesson } from './content/reader.ts';
import { offerFor } from './content/offers.ts';
import { exercisePath, selfAssessmentState } from './content/practice.ts';
import type { Exercise } from './content/schema.ts';
import { messages } from './i18n/index.ts';

const copy = messages.practice;

// JUV-137: the official sites named by lesson 1; imitations exist, so the learner should not have to search for them.
const assistants = [{ name: 'ChatGPT', href: 'https://chatgpt.com/' }, { name: 'Claude', href: 'https://claude.ai/' }];

export function ExercisePage({ course, lesson, exercise }: { course: ReadingCourse; lesson: ReadingLesson; exercise: Exercise }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [reset, setReset] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const response = useRef<HTMLTextAreaElement>(null);
  const solution = useRef<HTMLDetailsElement>(null);
  const feedback = selfAssessmentState(exercise.rubric.criteria, checked);
  const lessons = readingLessons(course);
  const next = lessons[lessons.findIndex(candidate => candidate.id === lesson.id) + 1];
  const offer = offerFor(course.id);

  function retry() {
    if (response.current) response.current.value = '';
    if (solution.current) solution.current.open = false;
    setChecked(new Set());
    setHasDraft(false);
    setConfirming(false);
    setCopyState('idle');
    setReset(true);
    response.current?.focus();
  }

  // The Clipboard API exists only in secure contexts (HTTPS or localhost). A phone reading the draft preview
  // over the local network, or an older browser, falls back to selecting the text and the legacy copy command.
  async function copyDraft() {
    const field = response.current;
    if (!field) return;
    if (window.isSecureContext && navigator.clipboard) {
      try { await navigator.clipboard.writeText(field.value); setCopyState('copied'); return; } catch { /* Try the fallback below. */ }
    }
    field.focus();
    field.select();
    let copied: boolean;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    if (copied) field.setSelectionRange(field.value.length, field.value.length);
    setCopyState(copied ? 'copied' : 'failed');
  }

  // JUV-126: "Point essentiel" carries information only when some criteria are not essential.
  const mixed = exercise.rubric.criteria.some(criterion => criterion.critical) && exercise.rubric.criteria.some(criterion => !criterion.critical);
  return <article className="exercise-page lesson-body" aria-labelledby="exercise-title">
    <Link className="text-link back-link" to={lessonPath(course, lesson)}>{copy.backToLesson}</Link>
    <header className="lesson-header exercise-header"><LearnerScene size={176} className="exercise-header-art" /><p className="eyebrow eyebrow-icon"><Icon name="exercise" />{copy.eyebrow}</p><h1 id="exercise-title">{lesson.title}</h1>
      <p className="intro">{copy.introduction}</p>
      <More><p>{copy.noCertification}</p></More>
    </header>
    <section className="exercise-instructions" aria-labelledby="exercise-instructions"><h2 id="exercise-instructions">{copy.instructions}</h2><p className="lesson-prose">{exercise.prompt}</p>
      <ol>{exercise.instructions.map((instruction, index) => <li key={index}>{instruction}</li>)}</ol>
      <section className="exercise-assistant" aria-labelledby="exercise-assistant"><h3 id="exercise-assistant">{copy.assistantTitle}</h3>
        <p>{copy.assistantText}</p>
        <div className="exercise-assistant-links">{assistants.map(({ name, href }) => <ActionLink key={name} variant="secondary" href={href} target="_blank" rel="noopener noreferrer">
          {copy.assistantOpen.replace('{name}', name)}<span className="visually-hidden"> {copy.assistantNewTab}</span></ActionLink>)}</div>
        <p>{copy.assistantReturn}</p>
      </section>
      {exercise.activity && <LessonBlocks blocks={exercise.activity} />}
    </section>
    <div className="field exercise-draft"><label htmlFor="exercise-response">{copy.response}</label><p id="exercise-response-hint" className="field-hint">{copy.responseHint}</p>
      <textarea ref={response} id="exercise-response" className="field-input" rows={9} maxLength={20000} autoComplete="off" aria-describedby="exercise-response-hint"
        placeholder={copy.responsePlaceholder}
        onChange={event => { setReset(false); setCopyState('idle'); setHasDraft(event.target.value.length > 0); }} />
      {hasDraft && <div className="draft-actions"><Button variant="secondary" onClick={copyDraft}>{copy.copy}</Button></div>}
      <p role="status" className="field-hint">{copyState === 'copied' ? copy.copied : copyState === 'failed' ? copy.copyFailed : ''}</p>
    </div>
    <fieldset className="assessment-criteria"><legend>{copy.criteria}</legend><p>{copy.criteriaHint}</p>
      {exercise.rubric.criteria.map(criterion => <label key={criterion.id} className="criterion-choice">
        <input type="checkbox" checked={checked.has(criterion.id)} onChange={event => {
          const next = new Set(checked);
          if (event.target.checked) next.add(criterion.id); else next.delete(criterion.id);
          setChecked(next); setReset(false);
          if (feedback !== 'declared' && selfAssessmentState(exercise.rubric.criteria, next) === 'declared') haptic(haptics.complete);
        }} />
        <span>{criterion.description}{criterion.critical && mixed && <strong className="criterion-critical">{copy.critical}</strong>}</span>
      </label>)}
    </fieldset>
    <p role="status" className="assessment-feedback" data-state={feedback}>
      {feedback === 'declared' && <Icon name="solution" size={28} className="icon-inline assessment-celebrate" />}
      {feedback === 'declared' && <strong>{copy.celebrate} </strong>}{copy.feedback[feedback]}</p>
    <details ref={solution} className="worked-solution"><summary><Icon name="solution" className="icon-inline" />{copy.compare}</summary><div>
      <h2>{copy.solutionTitle}</h2><p>{copy.solutionHint}</p><LessonBlocks blocks={exercise.workedSolution} />
    </div></details>
    <noscript><p>{copy.noScript}</p></noscript>
    {next
      ? <p><ActionLink internal href={lessonPath(course, next)} variant={feedback === 'declared' ? 'primary' : 'secondary'} className="button-stack" arrow>{copy.nextLesson}<span>{next.title}</span></ActionLink></p>
      : feedback === 'declared' && offer && <CourseEnd course={course} offer={offer} from={exercisePath(course, lesson)} />}
    {/* Point 4 of the owner's review: resetting is optional, quiet, and confirmed before anything is erased. */}
    {(hasDraft || checked.size > 0) && <div className="exercise-reset">
      {confirming ? <div role="group" aria-label={copy.retryConfirm}>
        <p>{copy.retryConfirm}</p>
        <div className="progress-actions"><Button variant="secondary" onClick={retry}>{copy.retryYes}</Button><Button variant="secondary" onClick={() => setConfirming(false)}>{copy.retryNo}</Button></div>
      </div> : <button type="button" className="link-button" onClick={() => setConfirming(true)}>{copy.retry}</button>}
    </div>}
    <p role="status">{reset ? copy.reset : ''}</p>
    <Link className="text-link back-link" to={lessonPath(course, lesson)}>{copy.backToLesson}</Link>
  </article>;
}
