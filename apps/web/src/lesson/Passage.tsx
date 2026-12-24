import { useState } from 'react';
import { Button } from '../components/ui';
import { copyText } from '../components/clipboard';
import type { Passage as PassageContent } from '../content/exercise-cards.ts';
import { messages } from '../i18n/index.ts';
import { LetterHead } from './Phone';
import { useHydrated } from './use-hydrated.ts';

const copy = messages.practice;

/** One button that takes a text to the assistant. The text itself stays selectable for when copying fails. */
export function CopyText({ text, label }: { text: string; label: string }) {
  const hydrated = useHydrated();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  return <div className="passage-actions">
    {hydrated && <Button variant="secondary" onClick={async () => setState(await copyText(text) ? 'copied' : 'failed')}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 8h10v12H9zM5 16V4h10" /></svg>{label}</Button>}
    <p role="status">{state === 'copied' ? copy.passageCopied : state === 'failed' ? copy.passageFailed : ''}</p>
  </div>;
}

// JUV-144: what the learner has to use looks like the thing itself: a message, a letter or a list of facts.
export function Passage({ passage, label, copyable = true, draft = false }: { passage: PassageContent; label?: string; copyable?: boolean; draft?: boolean }) {
  const { kind, text, items } = passage;
  return <div className={`passage passage-${kind}`}>
    {label && <p className="passage-label">{label}</p>}
    {kind === 'document' && <LetterHead />}
    {items ? <ul>{items.map(item => <li key={item}>{item}</li>)}</ul> : <blockquote>{text}</blockquote>}
    {copyable && <CopyText text={text} label={copy.passageCopy[draft ? 'draft' : kind]} />}
  </div>;
}
