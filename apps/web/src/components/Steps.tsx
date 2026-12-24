import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Arrow } from './ui';
import { messages } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated.ts';

const copy = messages.steps;

export type Step = { id: string; name: string; titleId: string; className?: string; content: ReactNode };

// JUV-143 (owner request, 2026-12-24): a page shown one step at a time, with "Suivant" and "Précédent": the home page, and
// since JUV-144 the exercises. Every step has its own address (/#voir), so the phone's Back button returns to the previous
// one. The controls are plain links: before the script arrives, the stylesheet shows the step named by the address, and
// without JavaScript the steps follow each other down the page.
export function Steps({ title, label, steps, finish }: { title: string; label: string; steps: Step[]; finish?: ReactNode }) {
  const { hash } = useLocation();
  const hydrated = useHydrated();
  const [kept, setKept] = useState({ step: 0, direction: 'next' });
  // An address that names no step, such as the skip link's #main, changes nothing.
  const target = !hydrated || !hash ? 0 : steps.findIndex(step => `#${step.id}` === hash);
  if (target >= 0 && target !== kept.step) setKept({ step: target, direction: target > kept.step ? 'next' : 'previous' });
  const current = target >= 0 ? target : kept.step;
  const shown = useRef<number | null>(null);
  const { titleId } = steps[current];
  // A new step starts at its top, with its title announced. Opening the page, or coming back to it, moves nothing.
  useLayoutEffect(() => {
    if (!hydrated || shown.current === current) return;
    const first = shown.current === null;
    shown.current = current;
    if (first) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById(titleId)?.focus({ preventScroll: true });
  }, [hydrated, current, titleId]);
  // The first step is the page itself, so its address stays clean.
  const link = (index: number) => ({ hash: index ? steps[index].id : '' });
  return <div className="step-flow" data-ready={hydrated || undefined} data-direction={kept.direction}>
    {/* The visible title belongs to the first step; the other steps keep it for assistive technology. */}
    {current > 0 && <h1 className="visually-hidden">{title}</h1>}
    {/* Each step carries its own controls, so they are right for the step on screen even before the script arrives. */}
    {steps.map((step, index) => <section key={step.id} id={step.id} className="step-page" aria-labelledby={step.titleId} data-current={index === current || undefined}>
      <div className={step.className}>{step.content}</div>
      <nav className="step-bar" aria-label={label} data-many={steps.length > 3 || undefined}>
        {index > 0 && <Link className="button button-secondary step-previous" to={link(index - 1)}>{copy.previous}</Link>}
        <ol className="step-list">{steps.map((other, position) => <li key={other.id} data-done={position < index || undefined} aria-current={position === index ? 'step' : undefined}>
          <span className="step-number">{position + 1}</span> <span className="step-name">{other.name}</span></li>)}</ol>
        {/* On phones, a longer series shows this count instead of its numbers. */}
        {steps.length > 3 && <p className="step-count"><span className="visually-hidden">{copy.count} </span>{`${index + 1} / ${steps.length}`}</p>}
        {index < steps.length - 1 ? <Link className="button button-primary step-next" to={link(index + 1)}>{copy.next}<Arrow /></Link> : finish}
      </nav>
    </section>)}
  </div>;
}
