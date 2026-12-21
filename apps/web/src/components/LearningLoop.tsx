import { Icon, type IconName } from './icons';
import { Learner, SunGradient, useSvgId } from './illustrations';
import { useLearnerWave } from './learner-motion';

// Home orientation illustration (JUV-115, owner selections on 2026-11-26: option A "the loop"
// with character A, a learner holding her notebook, in front of the Juvanga sun).
// The drawing is decorative and contains no text; the ordered list carries the four steps.
// JUV-136: an arched window shows her in front of the rising sun, and the four steps stand around her as
// cards, clockwise from the top left. Entrance motion is pure CSS so prerendered and no-JavaScript pages show
// the complete figure at rest; delays live in CSS because the public CSP forbids inline style attributes.
const steps: IconName[] = ['task', 'criteria', 'exercise', 'solution'];
const arrows = [[220, 78, 0], [422, 280, 90], [18, 280, 270]] as const;

export function LearningLoop({ caption, labels }: { caption: string; labels: readonly string[] }) {
  // JUV-122: the learner greets the visitor; hover or tap on her replays the wave (decorative, pointer only).
  // A click, not a pointer press, so that a scroll gesture starting on her does not make her wave.
  const { scope, hover, tap } = useLearnerWave();
  const id = useSvgId('loop');
  return <figure className="learning-loop">
    <svg ref={scope} className="loop-art" viewBox="0 0 440 560" width="440" height="560" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <SunGradient id={`${id}-sun`} />
        <clipPath id={`${id}-arch`}><path d="M0 220A220 220 0 0 1 440 220V520A40 40 0 0 1 400 560H40A40 40 0 0 1 0 520Z" /></clipPath>
        <clipPath id={`${id}-sill`}><path d="M-80 -80H520V560H-80Z" /></clipPath>
      </defs>
      <g className="loop-backdrop" clipPath={`url(#${id}-arch)`}><circle className="loop-halo" cx="220" cy="280" r="236" /><circle className="loop-halo" cx="220" cy="280" r="188" /></g>
      <circle className="loop-ring" cx="220" cy="280" r="202" />
      {arrows.map(([x, y, angle]) => <path key={angle} className="loop-arrow" transform={`translate(${x} ${y}) rotate(${angle})`} d="M-6 -8L4 0L-6 8" />)}
      <circle className="loop-sun" fill={`url(#${id}-sun)`} cx="220" cy="280" r="150" />
      <g clipPath={`url(#${id}-sill)`}><Learner wave transform="translate(220 254) scale(1.3)" onClick={tap} onPointerEnter={event => { if (event.pointerType === 'mouse') hover(); }} /></g>
    </svg>
    <figcaption>
      <p className="eyebrow">{caption}</p>
      <ol className="loop-steps">{steps.map((step, index) => <li key={step}><span className="medallion"><Icon name={step} /></span>{labels[index]}</li>)}</ol>
    </figcaption>
  </figure>;
}
