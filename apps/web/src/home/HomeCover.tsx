import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ActionLink } from '../components/ui';
import { lessonPath, type ReadingCourse } from '../content/reader.ts';
import { messages } from '../i18n/index.ts';
import { useHydrated } from '../lesson/use-hydrated.ts';
import { useProgress } from '../progress/use-progress.ts';
import { resumeTarget } from './resume.ts';

const wait = 5000;
// Once per visit: someone who comes back to the welcome screen chose to, and stays there.
let settled = false;
const signs = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'focusin'] as const;

/**
 * JUV-146 (owner request, 2026-12-25): on phones the welcome screen moves on to the challenge by itself after five seconds.
 * Any touch, key or scroll keeps it, and so does leaving the tab until it is shown again. It never moves with reduced motion,
 * on a computer, or for a returning learner, whose way back to their lesson is on this screen. True while it counts.
 */
function useAutoNext(allowed: boolean, target: string) {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [counting, setCounting] = useState(false);
  useEffect(() => {
    if (settled || !allowed || hash || !window.matchMedia('(max-width: 700px) and (prefers-reduced-motion: no-preference)').matches) return;
    let timer = 0;
    const count = () => {
      window.clearTimeout(timer);
      const shown = document.visibilityState === 'visible';
      setCounting(shown);
      if (shown) timer = window.setTimeout(() => { stop(); void navigate({ pathname, hash: target }); }, wait);
    };
    const clear = () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', count);
      signs.forEach(sign => window.removeEventListener(sign, stop));
      setCounting(false);
    };
    const stop = () => { settled = true; clear(); };
    count();
    document.addEventListener('visibilitychange', count);
    signs.forEach(sign => window.addEventListener(sign, stop, { passive: true }));
    return clear;
  }, [allowed, hash, navigate, pathname, target]);
  return counting;
}

/** The controls of the welcome screen: one button, or for a returning learner the way back to their lesson as well. */
export function CoverControls({ courses, target }: { courses: ReadingCourse[]; target: string }) {
  const state = useProgress();
  const resume = resumeTarget(courses, state);
  const counting = useAutoNext(useHydrated() && !resume, target);
  return <>
    {resume && <ActionLink internal href={lessonPath(resume.course, resume.lesson)} className="cover-resume">{resume.label}</ActionLink>}
    {/* A new button beside the way back, not the wide one moved: nothing shifts when a returning learner is recognized. */}
    <Link key={resume ? 'beside' : 'alone'} className={`button ${resume ? 'button-secondary' : 'button-primary'} cover-next`} to={{ hash: target }}>{messages.steps.next}
      {!resume && <svg className="cover-arrow" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
        <circle className="cover-ring" cx="16" cy="16" r="14" />{counting && <circle className="cover-count" cx="16" cy="16" r="14" pathLength={1} />}
        <path d="M10 16h12M17 11l5 5-5 5" />
      </svg>}</Link>
  </>;
}
