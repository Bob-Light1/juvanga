import { useAnimateMini } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { armPoses, type LearnerPose } from './illustrations';

// JUV-122 (DEC-26): the learner comes alive with Motion, which the site already loads, instead of a Rive file.
// Prerendered and no-JavaScript pages show her at rest. Each movement is short, has a visible cause and never
// repeats by itself, so nothing moves for more than a few seconds. Reduced motion keeps her still.
// Motion's small WAAPI animator writes styles through the CSSOM, which the CSP allows; no inline style
// attribute is rendered.

// Motion's useReducedMotion reads the preference once, when the component mounts. Reading it when a movement
// starts means that turning reduced motion on while the page is open stops her at once (as in haptic.ts).
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

// Chrome only reports an element as intersecting once it reaches the observer's threshold. The specification,
// followed by other browsers, also reports it as soon as one pixel shows. Comparing the ratio gives one behavior.
const shown = (entries: IntersectionObserverEntry[], ratio: number) => entries.some(entry => entry.intersectionRatio >= ratio);

// The right hand leaves the notebook and opens on its way up, the forearm waves twice around the elbow with the wrist
// following a little late, she blinks, then the arm comes back to the notebook. One animation per part, so none competes
// with another. Durations are in seconds; `times` places each keyframe within its animation.
const greeting = 1.9;
const at = (...seconds: number[]) => seconds.map(second => second / greeting);
type Step = Parameters<ReturnType<typeof useAnimateMini>[1]>;
/** Moves one part through [second, value] keyframes, easing between each two of them. */
const move = (selector: string, keyframes: readonly (readonly [second: number, transform: string])[]): Step => [selector,
  { transform: keyframes.map(([, transform]) => transform) },
  { duration: greeting, times: at(...keyframes.map(([second]) => second)), ease: keyframes.slice(1).map(() => 'easeInOut' as const) }];
const change = (selector: string, rest: number): Step => [selector, { opacity: [rest, rest, 1 - rest, 1 - rest, rest, rest] }, { duration: greeting, times: at(0, 0.2, 0.26, 1.66, 1.72, greeting), ease: 'linear' }];
const { hold, wave: up } = armPoses;
const joint = ([distance, turn]: readonly [number, number], swing = 0) => `translateY(${distance}px) rotate(${turn + swing}deg)`;
const swings = [-13, 13, -13, 13, 0];
// A joint moves away exactly as the part before it gets longer: both need the same moments, or the hand leaves its sleeve.
// The forearm stays turned towards the viewer until it points up: otherwise the arm would stretch out to the side.
const raised = 0.42, lowering = 1.5, unfolding = 0.2, folded = 1.72;
const wave: Step[] = [
  change('.learner-hand-right', 1),
  change('.learner-wave', 0),
  move('.learner-arm-right', [[0, `rotate(${hold.shoulder}deg)`], [raised, `rotate(${up.shoulder}deg)`], [lowering, `rotate(${up.shoulder}deg)`], [greeting, `rotate(${hold.shoulder}deg)`]]),
  move('.learner-arm-right .learner-upper', [[0, `scaleY(${hold.upper})`], [raised, `scaleY(${up.upper})`], [lowering, `scaleY(${up.upper})`], [greeting, `scaleY(${hold.upper})`]]),
  move('.learner-arm-right .learner-elbow', [[0, joint(hold.elbow)], [raised, joint(up.elbow)], ...swings.map((angle, index) => [0.6 + index * 0.2, joint(up.elbow, angle)] as const), [lowering, joint(up.elbow)], [greeting, joint(hold.elbow)]]),
  move('.learner-arm-right .learner-fore', [[0, `scaleY(${hold.fore})`], [unfolding, `scaleY(${hold.fore})`], [raised, `scaleY(${up.fore})`], [lowering, `scaleY(${up.fore})`], [folded, `scaleY(${hold.fore})`], [greeting, `scaleY(${hold.fore})`]]),
  move('.learner-arm-right .learner-wrist', [[0, joint(hold.wrist)], [unfolding, joint(hold.wrist)], [raised, joint(up.wrist)], ...swings.map((angle, index) => [0.65 + index * 0.2, joint(up.wrist, angle * 0.7)] as const), [lowering, joint(up.wrist)], [folded, joint(hold.wrist)], [greeting, joint(hold.wrist)]]),
  ['.learner-eyes', { transform: ['scaleY(1)', 'scaleY(0.1)', 'scaleY(1)'] }, { duration: 0.2, delay: 0.9 }],
];

// The automatic greeting happens once per page load: coming back to the home page during the visit does not
// repeat it. A mouse hover replays the wave at most once every few seconds; a click or a tap always does.
let greeted = false;
const hoverPause = 5000;

// Home hero: she waves once when most of the loop is in view, and again on hover or tap.
// A wave never restarts while one is playing.
export function useLearnerWave() {
  const [scope, animate] = useAnimateMini<SVGSVGElement>();
  const playing = useRef(false);
  const ended = useRef(Number.NEGATIVE_INFINITY);
  const play = (cause: 'auto' | 'hover' | 'tap') => {
    if (playing.current || !scope.current || reducedMotion()) return;
    if (cause === 'hover' && performance.now() - ended.current < hoverPause) return;
    playing.current = true;
    const done = () => { playing.current = false; ended.current = performance.now(); };
    Promise.all(wave.map(([selector, keyframes, options]) => animate(selector, keyframes, options))).then(done, done);
  };
  // The first greeting calls the latest handler, so the observer is set up once, as in useLessonRead.
  const latest = useRef(play);
  useEffect(() => { latest.current = play; });

  useEffect(() => {
    const target = scope.current;
    if (greeted || !target || typeof IntersectionObserver === 'undefined' || reducedMotion()) return;
    let inView = false;
    let timer = 0;
    // She greets only while the loop is in view and the tab is visible. Leaving either before she starts
    // cancels the greeting until both hold again, so a page opened in a background tab still greets.
    const update = () => {
      window.clearTimeout(timer);
      if (!inView || document.visibilityState !== 'visible') return;
      // Let the loop's own entrance (CSS, about 0.6 s) finish first.
      timer = window.setTimeout(() => { greeted = true; stop(); latest.current('auto'); }, 700);
    };
    const observer = new IntersectionObserver(entries => { inView = shown(entries, 0.6); update(); }, { threshold: 0.6 });
    const stop = () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
    observer.observe(target);
    document.addEventListener('visibilitychange', update);
    return () => { stop(); window.clearTimeout(timer); };
  }, [scope]);

  return { scope, hover: () => play('hover'), tap: () => play('tap') };
}

// End of a lesson: when the recap learner is fully in view, above the bottom fifth of the screen where the
// reader is not looking yet, she raises her arms (CSS, see the celebrate pose) and the whole scene bounces
// once. Reduced motion shows the pose without movement.
export function useLearnerCheer() {
  const [scope, animate] = useAnimateMini<SVGSVGElement>();
  const [cheering, setCheering] = useState(false);

  useEffect(() => {
    const target = scope.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (!shown(entries, 0.9)) return;
      observer.disconnect();
      setCheering(true);
    }, { threshold: 0.9, rootMargin: '0px 0px -20% 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [scope]);

  useEffect(() => {
    if (!cheering || !scope.current || reducedMotion()) return;
    animate(scope.current, { transform: ['scale(1)', 'scale(1.1)', 'scale(0.97)', 'scale(1)'] }, { duration: 0.6, ease: 'easeOut' });
  }, [animate, cheering, scope]);

  const pose: LearnerPose = cheering ? 'celebrate' : 'notebook';
  return { scope, pose };
}
