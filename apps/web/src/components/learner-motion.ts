import { useAnimateMini, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { LearnerPose } from './illustrations';

// JUV-122 (DEC-26): the learner comes alive with Motion, which the site already loads, instead of a Rive file.
// Prerendered and no-JavaScript pages show her at rest. Each movement is short, has a visible cause and never
// repeats by itself, so nothing moves for more than a few seconds. Reduced motion keeps her still.
// Motion's small WAAPI animator writes styles through the CSSOM, which the CSP allows; no inline style
// attribute is rendered.

// The right hand leaves the notebook, the arm swings up from the side, the forearm waves twice around the
// elbow while she blinks, then the arm drops back. One animation per part, so none competes with another.
// Durations are in seconds; `times` places each keyframe within its animation.
const greeting = 1.6;
const at = (...seconds: number[]) => seconds.map(second => second / greeting);
type Step = Parameters<ReturnType<typeof useAnimateMini>[1]>;
const wave: Step[] = [
  ['.learner-hand-right', { opacity: [1, 0, 0, 1] }, { duration: greeting, times: at(0, 0.1, 1.5, 1.6) }],
  ['.learner-wave', { opacity: [0, 1, 1, 0] }, { duration: greeting, times: at(0, 0.1, 1.5, 1.6) }],
  ['.learner-wave', { transform: ['rotate(50deg)', 'rotate(0deg)', 'rotate(0deg)', 'rotate(50deg)'] }, { duration: greeting, times: at(0, 0.3, 1.35, 1.6), ease: ['easeOut', 'linear', 'easeIn'] }],
  ['.learner-forearm', { transform: ['rotate(0deg)', 'rotate(-18deg)', 'rotate(6deg)', 'rotate(-18deg)', 'rotate(6deg)', 'rotate(0deg)'] }, { duration: 1, delay: 0.3, ease: 'easeInOut' }],
  ['.learner-eyes', { transform: ['scaleY(1)', 'scaleY(0.1)', 'scaleY(1)'] }, { duration: 0.2, delay: 0.8 }],
];

// Home hero: she waves once when most of the loop is in view, and again on hover or tap.
// A wave never restarts while one is playing.
export function useLearnerWave() {
  const [scope, animate] = useAnimateMini<SVGSVGElement>();
  const reduced = useReducedMotion();
  const playing = useRef(false);
  const greet = () => {
    if (reduced || playing.current || !scope.current) return;
    playing.current = true;
    const done = () => { playing.current = false; };
    Promise.all(wave.map(([selector, keyframes, options]) => animate(selector, keyframes, options))).then(done, done);
  };
  // The first greeting calls the latest handler, so the observer is set up once, as in useLessonRead.
  const latest = useRef(greet);
  useEffect(() => { latest.current = greet; });

  useEffect(() => {
    const target = scope.current;
    if (reduced || !target || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting) || document.visibilityState !== 'visible') return;
      observer.disconnect();
      // Let the loop's own entrance (CSS, about 0.6 s) finish first.
      timer = window.setTimeout(() => latest.current(), 700);
    }, { threshold: 0.6 });
    observer.observe(target);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [reduced, scope]);

  return { scope, greet };
}

// End of a lesson: when the recap learner is fully in view she raises her arms (CSS, see the
// celebrate pose) and the whole scene bounces once. Reduced motion shows the pose without movement.
export function useLearnerCheer() {
  const [scope, animate] = useAnimateMini<SVGSVGElement>();
  const reduced = useReducedMotion();
  const [cheering, setCheering] = useState(false);

  useEffect(() => {
    const target = scope.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setCheering(true);
    }, { threshold: 0.9 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [scope]);

  useEffect(() => {
    if (!cheering || reduced || !scope.current) return;
    animate(scope.current, { transform: ['scale(1)', 'scale(1.1)', 'scale(0.97)', 'scale(1)'] }, { duration: 0.6, ease: 'easeOut' });
  }, [animate, cheering, reduced, scope]);

  const pose: LearnerPose = cheering ? 'celebrate' : 'notebook';
  return { scope, pose };
}
