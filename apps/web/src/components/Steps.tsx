import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Arrow } from './ui';
import { messages } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated.ts';

const copy = messages.steps;

export type Step = { id: string; name: string; titleId: string; className?: string; content: ReactNode };
/**
 * JUV-146: on phones the first step can open on a welcome screen, at the page's own address; the rest of that step is then at
 * its #id. `titleId` names what follows the welcome screen. Computers show both together. The stylesheet does the sorting.
 */
export type Cover = { titleId: string; controls: ReactNode };

// JUV-143 (owner request, 2026-12-24): a page shown one step at a time, with "Suivant" and "Précédent": the home page, and
// since JUV-144 the exercises. Every step has its own address (/#voir), so the phone's Back button returns to the previous
// one. The controls are plain links: before the script arrives, the stylesheet shows the step named by the address, and
// without JavaScript the steps follow each other down the page.
export function Steps({ title, label, steps, finish, cover }: { title: string; label: string; steps: Step[]; finish?: ReactNode; cover?: Cover }) {
  const { hash } = useLocation();
  const hydrated = useHydrated();
  const [kept, setKept] = useState({ step: 0, covered: Boolean(cover), direction: 'next' });
  // An address that names no step, such as the skip link's #main, changes nothing.
  const target = !hydrated || !hash ? 0 : steps.findIndex(step => `#${step.id}` === hash);
  const covered = target < 0 ? kept.covered : Boolean(cover) && (!hydrated || !hash);
  if (target >= 0 && (target !== kept.step || covered !== kept.covered)) {
    setKept({ step: target, covered, direction: target > kept.step || (target === kept.step && !covered) ? 'next' : 'previous' });
  }
  const current = target >= 0 ? target : kept.step;
  const shown = useRef<string | null>(null);
  const { titleId } = steps[current];
  const secondTitleId = current === 0 && !covered ? cover?.titleId : undefined;
  const view = `${current}${covered ? ' covered' : ''}`;
  // A new step starts at its top, with its title announced. Opening the page, or coming back to it, moves nothing.
  useLayoutEffect(() => {
    if (!hydrated || shown.current === view) return;
    const first = shown.current === null;
    shown.current = view;
    if (first) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    // On a phone the first step's own title stays on the welcome screen.
    const title = [titleId, secondTitleId].map(id => id ? document.getElementById(id) : null).find(element => element?.getClientRects().length);
    title?.focus({ preventScroll: true });
  }, [hydrated, view, titleId, secondTitleId]);
  // The first step is the page itself, so its address stays clean; behind a welcome screen it needs its own.
  const link = (index: number) => ({ hash: index || cover ? steps[index].id : '' });
  return <div className="step-flow" data-ready={hydrated || undefined} data-direction={kept.direction} data-cover={covered || undefined}>
    {/* The visible title belongs to the first step; the other steps keep it for assistive technology. */}
    {current > 0 ? <h1 className="visually-hidden">{title}</h1> : cover && <h1 className="visually-hidden uncovered-title">{title}</h1>}
    {/* Each step carries its own controls, so they are right for the step on screen even before the script arrives. */}
    {steps.map((step, index) => <section key={step.id} id={step.id} className="step-page" aria-labelledby={step.titleId} data-current={index === current || undefined}>
      <div className={step.className}>{step.content}</div>
      {index === 0 && cover && <nav className="step-bar cover-bar" aria-label={label}>{cover.controls}</nav>}
      <nav className="step-bar" aria-label={label} data-many={steps.length > 3 || undefined}>
        {index === 0 && cover && <Link className="button button-secondary step-previous to-cover" to={{ hash: '' }}>{copy.previous}</Link>}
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
