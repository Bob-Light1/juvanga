import { Link } from 'react-router';
import { Icon } from '../components/icons';
import { HeroLearner } from '../components/HeroLearner';
import { haptic, haptics } from '../components/haptic';
import { lessonPath, readingLessons, type ReadingCourse } from '../content/reader.ts';
import { findChallenge } from '../content/showcase.ts';
import { messages } from '../i18n/index.ts';

const copy = messages.home;

// JUV-137: a newcomer acts on the first screen, without an account: find what the assistant got wrong. The text, the
// errors and their explanations come from a published lesson. Everything is native checkboxes and CSS, so the challenge
// already works while the script is still on its way over a slow connection, or without it. Nothing is stored.
export function HomeChallenge({ course }: { course?: ReadingCourse }) {
  const challenge = findChallenge(course);
  if (!course || !challenge) return null;
  const { number, source, passages } = challenge;
  const first = readingLessons(course)[0];
  return <section className="hero-challenge" aria-labelledby="challenge-title">
    <HeroLearner />
    <div className="challenge-card">
      <div className="challenge-head">
        <p className="eyebrow">{copy.challengeEyebrow}<span className="challenge-found" aria-hidden="true"><i /><i /></span></p>
        <h2 id="challenge-title" tabIndex={-1}>{copy.challengeTitle}</h2>
      </div>
      <p className="challenge-source"><Icon name="calendar" /><span><strong>{`${source.label}\u00a0:`}</strong> {source.text}</span></p>
      <fieldset className="challenge-reply">
        <legend>{copy.challengeInstruction}</legend>
        <div className="challenge-text"><strong className="challenge-voice"><Icon name="chat" />{copy.challengeReply}</strong> {challenge.segments.map((segment, index) => typeof segment === 'string' ? segment
          : <label key={index} className="challenge-pick" data-pick={passages.indexOf(segment)} data-wrong={segment.wrong || undefined}>
            <input type="checkbox" autoComplete="off" onChange={event => {
              if (!event.target.checked) return;
              if (segment.wrong) haptic(haptics.success);
              // On a phone the answer can appear under the fixed navigation bar.
              event.target.closest('.challenge-card')?.querySelector('.challenge-notes')?.scrollIntoView({ block: 'nearest' });
            }} />
            <span>{segment.quote}</span>
          </label>)}</div>
      </fieldset>
      {/* CSS shows the note of each ticked passage, and the end only when the errors, and nothing else, are ticked. */}
      <div className="challenge-notes" role="status">
        {passages.map((passage, index) => <p key={passage.quote} data-note={index} data-wrong={passage.wrong || undefined}>
          {passage.wrong ? <><strong>{messages.reader.quizRight}</strong> {passage.note}</> : copy.challengeFaithful.replace('{quote}', passage.quote)}
        </p>)}
        <div className="challenge-done"><p><strong>{copy.challengeDone}</strong> {copy.challengeLesson.replace('{number}', String(number))}</p>
          {first && <Link className="text-link" to={lessonPath(course, first)}>{copy.lessonLink.replace('{number}', '1').replace('{title}', first.title)}</Link>}</div>
      </div>
      <details className="challenge-answers"><summary>{messages.reader.quizAnswers}</summary><ul>{passages.filter(passage => passage.wrong).map(passage =>
        <li key={passage.quote}><strong>{`«\u00a0${passage.quote}\u00a0»`}</strong> — {passage.note}</li>)}</ul></details>
    </div>
  </section>;
}
