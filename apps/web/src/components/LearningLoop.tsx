import { Icon, iconPaths, type IconName } from './icons';
import { Learner } from './illustrations';
import { useLearnerWave } from './learner-motion';

// Home orientation illustration (JUV-115, owner selections on 2026-11-26: option A "the loop"
// with character A, a learner holding her notebook, in front of the Juvanga sun).
// The drawing is decorative and contains no text; the ordered list carries the four steps.
// Steps run clockwise from the top. Entrance motion is pure CSS so prerendered and
// no-JavaScript pages show the complete figure at rest. Stagger delays live in CSS because
// the public CSP forbids inline style attributes.
const steps: { icon: IconName; x: number; y: number }[] = [
  { icon: 'task', x: 160, y: 36 },
  { icon: 'criteria', x: 246, y: 120 },
  { icon: 'exercise', x: 160, y: 204 },
  { icon: 'solution', x: 74, y: 120 },
];
const arrows = [[220.8, 59.2, 45], [220.8, 180.8, 135], [99.2, 180.8, 225], [99.2, 59.2, 315]] as const;

export function LearningLoop({ caption, labels }: { caption: string; labels: readonly string[] }) {
  // JUV-122: the learner greets the visitor; hover or tap on her replays the wave (decorative, pointer only).
  // A click, not a pointer press, so that a scroll gesture starting on her does not make her wave.
  const { scope, hover, tap } = useLearnerWave();
  return <figure className="learning-loop">
    <svg ref={scope} className="loop-art" viewBox="42 4 236 234" width="236" height="234" aria-hidden="true" focusable="false">
      <circle className="loop-ring" cx="160" cy="120" r="84" />
      {arrows.map(([x, y, angle]) => <path key={angle} className="loop-arrow"
        transform={`translate(${x} ${y}) rotate(${angle})`} d="M-6 -7L3 0L-6 7" />)}
      <Learner clipId="loop-learner-clip" wave onClick={tap} onPointerEnter={event => { if (event.pointerType === 'mouse') hover(); }} />
      {steps.map(step => <g key={step.icon} className={`loop-step loop-step-${step.icon}`}>
        <circle cx={step.x} cy={step.y} r="29" />
        <svg x={step.x - 15} y={step.y - 15} width="30" height="30" viewBox="0 0 24 24" overflow="visible">
          {iconPaths(step.icon).map(d => <path key={d} d={d} />)}
        </svg>
      </g>)}
    </svg>
    <figcaption>
      <p className="eyebrow">{caption}</p>
      <ol className="loop-steps">{steps.map((step, index) => <li key={step.icon}><Icon name={step.icon} size={22} />{labels[index]}</li>)}</ol>
    </figcaption>
  </figure>;
}
