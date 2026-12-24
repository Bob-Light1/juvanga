import { useState } from 'react';
import type { ContentBlock } from '../content/schema.ts';
import { Icon } from '../components/icons';
import { haptic, haptics } from '../components/haptic';
import { messages, plural } from '../i18n/index.ts';

type QuizBlock = Extract<ContentBlock, { type: 'quiz' }>;
const copy = messages.reader;
// The feedback puts the expected answer in quotation marks; some options already carry their own.
const unquoted = (option: string) => option.replace(/^«\s*([^«»]*?)\s*»$/u, '$1');

// ADR-016: immediate feedback for retrieval practice. Choices live in memory only and are never
// stored, scored or sent. Without JavaScript, the answers remain readable in the details element.
export function Quiz({ block }: { block: QuizBlock }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answered = block.items.filter(item => answers[item.id] !== undefined).length;
  const found = block.items.filter(item => answers[item.id] === item.answer).length;
  const complete = answered === block.items.length && found === block.items.length;
  return <section className="quiz" id={`block-${block.id}`} aria-labelledby={`block-${block.id}-title`}>
    <p className="quiz-label" id={`block-${block.id}-title`}><span className="medallion"><Icon name="criteria" /></span>{block.question ?? copy.quizLabel}</p>
    {block.items.map(item => {
      const chosen = answers[item.id];
      const correct = chosen === item.answer;
      return <fieldset key={item.id} className="quiz-item" data-state={chosen === undefined ? undefined : correct ? 'right' : 'wrong'}>
        <legend>{item.text}</legend>
        <div className="quiz-options">{block.options.map((option, index) => <label key={option} className="quiz-option">
          <input type="radio" name={`${block.id}-${item.id}`} value={index} checked={chosen === index}
            onChange={() => {
              const next = { ...answers, [item.id]: index };
              setAnswers(next);
              if (index !== item.answer) return;
              haptic(block.items.every(other => next[other.id] === other.answer) && block.items.length > 1 ? haptics.complete : haptics.success);
            }} />
          <span>{option}</span>
        </label>)}</div>
        <p className="quiz-feedback" aria-live="polite">{chosen === undefined ? '' : correct
          ? <><strong>{copy.quizRight}</strong> {item.explanation}</>
          : <><strong>{copy.quizWrong.replace('{answer}', unquoted(block.options[item.answer]))}</strong> {item.explanation}</>}</p>
      </fieldset>;
    })}
    {block.items.length > 1 && answered > 0 && <p className="quiz-score" data-complete={complete || undefined}>
      {complete && <Icon name="solution" className="icon-inline quiz-score-icon" />}
      {(complete ? copy.quizComplete.replace('{found}', String(found)) : plural(copy.quizScore, found)).replace('{total}', String(block.items.length))}
    </p>}
    <details className="quiz-answers"><summary>{copy.quizAnswers}</summary><ul>{block.items.map(item =>
      <li key={item.id}><strong>{item.text}</strong> — {block.options[item.answer]}. {item.explanation}</li>)}</ul></details>
  </section>;
}
