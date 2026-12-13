import { useId, type Ref, type SVGProps } from 'react';

// Original learner illustration (JUV-115 character A, owner-selected on 2026-11-26), reused in poses by JUV-118.
// Every drawing is decorative and contains no text: the surrounding heading and paragraph carry the meaning.
// Geometry stays in the loop's coordinates: the sun is centred on (160, 120) with a radius of 55.
export type LearnerPose = 'notebook' | 'celebrate' | 'search' | 'offline';

// SVG references need a plain identifier; React ids may contain characters such as ":" or "«".
export function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

// JUV-122: `wave` adds a raised arm, hidden at rest, that the home greeting shows (see learner-motion.ts).
// Moving parts sit inside a translated group so that a CSS transform turns them around their joint.
type LearnerProps = { clipId: string; pose?: LearnerPose; wave?: boolean } & Pick<SVGProps<SVGGElement>, 'onPointerEnter' | 'onPointerDown'>;

export function Learner({ clipId, pose = 'notebook', wave = false, onPointerEnter, onPointerDown }: LearnerProps) {
  const raised = pose === 'celebrate';
  return <g className="loop-learner" onPointerEnter={onPointerEnter} onPointerDown={onPointerDown}>
    <defs><clipPath id={clipId}><circle cx="160" cy="120" r="55" /></clipPath></defs>
    <circle className="loop-sun" cx="160" cy="120" r="55" />
    <g clipPath={`url(#${clipId})`}>
      <path className="learner-shirt" d="M106 186C108 152 128 141 160 141C192 141 212 152 214 186Z" />
      <rect className="learner-skin" x="152" y="121" width="16" height="24" rx="7" />
      <path className="learner-collar" d="M150 141L160 152L170 141" />
      <ellipse className="learner-skin" cx="160" cy="104" rx="18.5" ry="21.5" />
      <circle className="learner-hair" cx="160" cy="77" r="11" />
      <path className="learner-hair" d="M141 106C139 86 149 80 160 80C171 80 181 86 179 106C176 95 169 90 160 90C151 90 144 95 141 106Z" />
      <circle className="learner-earring" cx="141.5" cy="113" r="2.6" />
      <circle className="learner-earring" cx="178.5" cy="113" r="2.6" />
      <g transform="translate(0 105)"><g className="learner-eyes">
        <circle className="learner-face" cx="153" r="2.1" />
        <circle className="learner-face" cx="167" r="2.1" />
      </g></g>
      <path className="learner-smile" d={raised ? 'M153 112Q160 121 167 112' : 'M154 114Q160 119 166 114'} />
      {raised
        ? <g className="learner-arms">
          <path className="learner-sleeve" d="M131 162L119 128" />
          <path className="learner-sleeve" d="M189 162L201 128" />
          <path className="learner-arm" d="M119 128L123 98" />
          <path className="learner-arm" d="M201 128L197 98" />
          <circle className="learner-skin" cx="123" cy="95" r="6.5" />
          <circle className="learner-skin" cx="197" cy="95" r="6.5" />
        </g>
        : <>
          <g transform="rotate(-8 160 162)">
            <rect className="learner-notebook" x="137" y="148" width="46" height="32" rx="4" />
            <path className="learner-lines" d="M145 158h24M145 166h16" />
            <path className="learner-check" d="M147 172l3 3 6-6" />
          </g>
          <circle className="learner-skin" cx="137" cy="163" r="6" />
          <circle className="learner-skin learner-hand-right" cx="183" cy="157" r="6" />
          {wave && <g transform="translate(189 162)"><g className="learner-wave">
            <path className="learner-sleeve" d="M0 0L12 -34" />
            <g transform="translate(12 -34)"><g className="learner-forearm">
              <path className="learner-arm" d="M0 0L-4 -30" />
              <circle className="learner-skin" cx="-4" cy="-33" r="6.5" />
            </g></g>
          </g></g>}
        </>}
    </g>
  </g>;
}

// Small accents drawn outside the sun; each pose adds at most one idea.
function Accent({ pose }: { pose: LearnerPose }) {
  switch (pose) {
    case 'celebrate': return <g className="scene-sparkles">
      {[[100, 70, 1], [224, 62, 0.8], [232, 140, 0.6], [92, 150, 0.7]].map(([x, y, scale]) =>
        <path key={`${x}-${y}`} className="scene-sparkle" transform={`translate(${x} ${y}) scale(${scale})`} d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z" />)}
    </g>;
    case 'search': return <g className="scene-bubble">
      <circle cx="222" cy="64" r="17" />
      <path d="M216 58q0-7 6-7t6 6q0 5-6 7v4" />
      <circle className="scene-dot" cx="222" cy="75" r="1.8" />
    </g>;
    case 'offline': return <g className="scene-cloud">
      <path d="M204 76h30a10 10 0 0 0 0-20a14 14 0 0 0-27-3a9 9 0 0 0-3 23Z" />
      <path className="scene-slash" d="M205 46l30 34" />
    </g>;
    default: return null;
  }
}

export function LearnerScene({ pose = 'notebook', size = 176, className = '', ref }: { pose?: LearnerPose; size?: number; className?: string; ref?: Ref<SVGSVGElement> }) {
  const clipId = useSvgId('learner-clip');
  return <svg ref={ref} className={`learner-scene learner-scene-${pose} ${className}`} viewBox="80 40 160 160" width={size} height={size} aria-hidden="true" focusable="false">
    <circle className="scene-halo" cx="160" cy="120" r="72" />
    <Learner clipId={clipId} pose={pose} />
    <Accent pose={pose} />
  </svg>;
}
