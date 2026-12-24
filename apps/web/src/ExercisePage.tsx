import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ActionLink, Arrow, Button, More } from './components/ui';
import { Icon, type IconName } from './components/icons';
import { haptic, haptics } from './components/haptic';
import { LearnerScene } from './components/illustrations';
import { Steps, type Step } from './components/Steps';
import { CourseEnd, LessonBlocks } from './LessonReader';
import { CopyText, Passage } from './lesson/Passage';
import { cutPassage, exerciseCards, type CardAction } from './content/exercise-cards.ts';
import { lessonPath, readingLessons, type ReadingCourse, type ReadingLesson } from './content/reader.ts';
import { offerFor } from './content/offers.ts';
import { exercisePath, selfAssessmentState } from './content/practice.ts';
import type { ContentBlock, Exercise } from './content/schema.ts';
import { messages } from './i18n/index.ts';

const copy = messages.practice;

// JUV-137: the official sites named by lesson 1; imitations exist, so the learner should not have to search for them.
const assistants = [{ name: 'ChatGPT', href: 'https://chatgpt.com/' }, { name: 'Claude', href: 'https://claude.ai/' }];
const icons: Record<CardAction, IconName> = {
  create: 'account', settings: 'settings', send: 'send', remove: 'remove', open: 'chat', observe: 'observe', sort: 'criteria', write: 'exercise', check: 'search', compare: 'compare',
  test: 'tip', fix: 'fix', read: 'lesson', hide: 'lock', attach: 'clip', opinion: 'opinions', choose: 'solution', reread: 'task', task: 'task',
};
const loopIcons = ['lesson', 'chat', 'compare'] as const;

function CardHead({ id, icon, title }: { id: string; icon: IconName; title: string }) {
  return <div className="card-head"><span className="card-icon"><Icon name={icon} size={40} /></span><h2 id={id} tabIndex={-1}>{title}</h2></div>;
}

/** Where the card is done. The first one also says how to come back (JUV-137); the next ones only open the assistant. */
function AssistantLinks({ full }: { full: boolean }) {
  const links = <div className="exercise-assistant-links">{assistants.map(({ name, href }) => <ActionLink key={name} variant="secondary" href={href} target="_blank" rel="noopener noreferrer">
    {copy.assistantOpen.replace('{name}', name)}<span className="visually-hidden"> {copy.assistantNewTab}</span></ActionLink>)}</div>;
  if (!full) return links;
  return <section className="exercise-assistant" aria-labelledby="exercise-assistant"><h3 id="exercise-assistant">{copy.assistantTitle}</h3>
    <p>{copy.assistantText}</p>{links}<p>{copy.assistantReturn}</p></section>;
}

/** The worked solution: its example messages and notes look like the ones the learner has just handled. */
function SolutionBlock({ block }: { block: ContentBlock }) {
  const cut = block.type === 'paragraph' ? cutPassage(block.text) : undefined;
  if (!cut?.passage) return <LessonBlocks blocks={[block]} />;
  return <div id={`block-${block.id}`}><p className="lesson-prose">{cut.before}</p><Passage passage={cut.passage} copyable={false} />{cut.after && <p className="lesson-prose">{cut.after}</p>}</div>;
}

// JUV-144 (visual strategy, stage 1): the exercise as cards, one instruction at a time, then the criteria and the worked
// solution. The draft and the ticked criteria live in this component only: they survive a change of card and nothing else.
export function ExercisePage({ course, lesson, exercise }: { course: ReadingCourse; lesson: ReadingLesson; exercise: Exercise }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [reset, setReset] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirming, setConfirming] = useState(false);
  const response = useRef<HTMLTextAreaElement>(null);
  const solution = useRef<HTMLDetailsElement>(null);
  const navigate = useNavigate();
  const { hash } = useLocation();
  const feedback = selfAssessmentState(exercise.rubric.criteria, checked);
  const lessons = readingLessons(course);
  const next = lessons[lessons.findIndex(candidate => candidate.id === lesson.id) + 1];
  const offer = offerFor(course.id);
  const cards = exerciseCards(lesson, exercise);
  const firstTool = cards.findIndex(card => card.tool);
  const draftCard = cards.findIndex(card => card.draft);

  // Text typed before the script arrived is already in the field.
  useEffect(() => { if (response.current?.value) setDraft(response.current.value); }, []);
  // Coming to the solution card is asking for the solution; it can still be folded.
  useEffect(() => { if (hash === '#corrige' && solution.current) solution.current.open = true; }, [hash]);

  function retry() {
    if (response.current) response.current.value = '';
    if (solution.current) solution.current.open = false;
    setChecked(new Set());
    setDraft('');
    setConfirming(false);
    setReset(true);
    navigate({ hash: '' });
  }

  // JUV-126: "Point essentiel" carries information only when some criteria are not essential.
  const mixed = exercise.rubric.criteria.some(criterion => criterion.critical) && exercise.rubric.criteria.some(criterion => !criterion.critical);
  const yourDraft = draft && <Passage passage={{ kind: 'message', text: draft }} label={copy.yourDraft} draft />;
  const steps: Step[] = [
    { id: 'depart', name: copy.stepStart, titleId: 'exercise-title', content: <>
      <header className="lesson-header exercise-header"><LearnerScene size={176} className="exercise-header-art" /><p className="eyebrow eyebrow-icon"><Icon name="exercise" />{copy.eyebrow}</p><h1 id="exercise-title" tabIndex={-1}>{lesson.title}</h1>
        <p className="intro">{exercise.prompt}</p></header>
      <p className="exercise-where">{copy.introduction}</p>
      <ol className="exercise-loop" aria-label={copy.loopLabel}>{copy.loop.map((text, index) => <li key={loopIcons[index]}><span className="card-icon"><Icon name={loopIcons[index]} size={34} /></span>{text}</li>)}</ol>
    </> },
    ...cards.map((card, index): Step => {
      const name = copy.actions[card.action];
      return { id: `tache-${index + 1}`, name, titleId: `card-${index + 1}`, className: 'exercise-card', content: <>
        <CardHead id={`card-${index + 1}`} icon={icons[card.action]} title={name} />
        <p className="card-text">{card.before}</p>
        {card.passage && <Passage passage={card.passage} />}
        {card.after && <p className="card-text">{card.after}</p>}
        {card.reference && <details className="passage-reference"><summary>{copy.reference[card.reference.kind === 'facts' ? 'facts' : 'document']}</summary><Passage passage={card.reference} /></details>}
        {card.draft && <div className="field exercise-draft"><label htmlFor="exercise-response">{copy.response}</label>
          <textarea ref={response} id="exercise-response" className="field-input" rows={6} maxLength={20000} autoComplete="off" aria-describedby="exercise-response-hint"
            placeholder={copy.responsePlaceholder} onChange={event => { setReset(false); setDraft(event.target.value); }} />
          <p id="exercise-response-hint" className="field-hint">{copy.responseHint}</p>
          {draft && <CopyText text={draft} label={copy.passageCopy.draft} />}</div>}
        {draftCard >= 0 && index > draftCard && card.tool && yourDraft}
        {card.tool && <AssistantLinks full={index === firstTool} />}
        {index === cards.length - 1 && exercise.activity && <LessonBlocks blocks={exercise.activity} />}
      </> };
    }),
    { id: 'cocher', name: copy.stepCheck, titleId: 'card-check', className: 'exercise-card', content: <>
      <CardHead id="card-check" icon="criteria" title={copy.criteria} />
      <fieldset className="assessment-criteria" aria-labelledby="card-check"><p>{copy.criteriaHint}</p>
        {exercise.rubric.criteria.map(criterion => <label key={criterion.id} className="criterion-choice">
          <input type="checkbox" checked={checked.has(criterion.id)} onChange={event => {
            const ticked = new Set(checked);
            if (event.target.checked) ticked.add(criterion.id); else ticked.delete(criterion.id);
            setChecked(ticked); setReset(false);
            if (feedback !== 'declared' && selfAssessmentState(exercise.rubric.criteria, ticked) === 'declared') haptic(haptics.complete);
          }} />
          <span>{criterion.description}{criterion.critical && mixed && <strong className="criterion-critical">{copy.critical}</strong>}</span>
        </label>)}
      </fieldset>
      <p role="status" className="assessment-feedback" data-state={feedback}>
        {feedback === 'declared' && <Icon name="solution" size={28} className="icon-inline assessment-celebrate" />}
        {feedback === 'declared' && <strong>{copy.celebrate} </strong>}{copy.feedback[feedback]}</p>
      <More><p>{copy.noCertification}</p></More>
    </> },
    { id: 'corrige', name: copy.stepSolution, titleId: 'card-solution', className: 'exercise-card', content: <>
      <CardHead id="card-solution" icon="solution" title={copy.compare} />
      {yourDraft}
      <details ref={solution} className="worked-solution"><summary>{copy.solutionTitle}</summary><div>
        <p>{copy.solutionHint}</p>{exercise.workedSolution.map(block => <SolutionBlock key={block.id} block={block} />)}
      </div></details>
      {!next && feedback === 'declared' && offer && <CourseEnd course={course} offer={offer} from={exercisePath(course, lesson)} />}
      {/* Point 4 of the owner's review: resetting is optional, quiet, and confirmed before anything is erased. */}
      {(draft || checked.size > 0) && <div className="exercise-reset">
        {confirming ? <div role="group" aria-label={copy.retryConfirm}>
          <p>{copy.retryConfirm}</p>
          <div className="progress-actions"><Button variant="secondary" onClick={retry}>{copy.retryYes}</Button><Button variant="secondary" onClick={() => setConfirming(false)}>{copy.retryNo}</Button></div>
        </div> : <button type="button" className="link-button" onClick={() => setConfirming(true)}>{copy.retry}</button>}
      </div>}
      <noscript><p>{copy.noScript}</p>{next && <p><a className="text-link" href={lessonPath(course, next)}>{copy.nextLesson}</a></p>}</noscript>
    </> },
  ];
  return <article className="exercise-page lesson-body" aria-labelledby="exercise-title">
    <Link className="text-link back-link" to={lessonPath(course, lesson)}>{copy.backToLesson}</Link>
    <p role="status">{reset ? copy.reset : ''}</p>
    <Steps title={lesson.title} label={copy.stepsLabel} steps={steps}
      finish={next && <Link className="button button-primary step-next" to={lessonPath(course, next)}>{copy.nextLesson}<Arrow /></Link>} />
  </article>;
}
