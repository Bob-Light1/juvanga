import { Learner, SunGradient, useSvgId } from './illustrations';
import { useLearnerWave } from './learner-motion';

// The learner in front of the rising sun, above the home challenge (JUV-137). Until then the same window (JUV-115, JUV-136)
// carried the four steps of a course around her. Decorative; delays live in CSS because the CSP forbids inline styles.
export function HeroLearner() {
  // JUV-122: the learner greets the visitor; hover or tap on her replays the wave (decorative, pointer only).
  // A click, not a pointer press, so that a scroll gesture starting on her does not make her wave.
  const { scope, hover, tap } = useLearnerWave();
  const id = useSvgId('hero');
  return <div className="hero-learner">
    <svg ref={scope} className="loop-art" viewBox="0 40 440 400" width="440" height="400" aria-hidden="true" focusable="false">
      <defs>
        <SunGradient id={`${id}-sun`} />
        <clipPath id={`${id}-sill`}><path d="M-80 -80H520V440H-80Z" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-sill)`}>
        <circle className="loop-halo" cx="220" cy="280" r="214" /><circle className="loop-halo" cx="220" cy="280" r="182" />
        <circle className="loop-sun" fill={`url(#${id}-sun)`} cx="220" cy="280" r="150" />
        <Learner wave transform="translate(220 254) scale(1.3)" onClick={tap} onPointerEnter={event => { if (event.pointerType === 'mouse') hover(); }} />
      </g>
    </svg>
  </div>;
}
