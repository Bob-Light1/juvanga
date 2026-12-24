import { useId, type ReactNode, type Ref, type SVGProps } from 'react';

// Original learner illustration (JUV-115 character A, owner-selected on 2026-11-26), reused in poses by JUV-118
// and redrawn with more detail for JUV-136: same person, same bun, orange earrings, navy top, checked notebook
// and sun. Every drawing is decorative and contains no text: the surrounding heading and paragraph carry the meaning.
// The learner is drawn around the centre of her face, (0, 0); each scene places and scales her.
export type LearnerPose = 'notebook' | 'celebrate' | 'search' | 'offline';

// SVG references need a plain identifier; React ids may contain characters such as ":" or "«".
export function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

// Gradient colours come from classes, so the tokens decide them and no inline style is rendered (public CSP).
export function SunGradient({ id }: { id: string }) {
  return <radialGradient id={id} cx="64%" cy="22%" r="88%">
    <stop className="sun-stop-light" offset="0" /><stop className="sun-stop-gold" offset=".55" /><stop className="sun-stop-deep" offset="1" />
  </radialGradient>;
}

// Shapes of one colour share one path: fewer elements for a slow phone to style and lay out.
// Both helpers turn the same way as the face, so that overlapping shapes join instead of cutting each other out.
const oval = (cx: number, cy: number, rx: number, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/** The rays of a sun: `count` strokes from one radius to another, the first one pointing up. */
function rayPath(count: number, from: number, to: number) {
  const at = (turn: number, radius: number) => `${Number((Math.sin(turn) * radius).toFixed(2))} ${Number((-Math.cos(turn) * radius).toFixed(2))}`;
  return Array.from({ length: count }, (_, index) => `M${at(index * 2 * Math.PI / count, from)}L${at(index * 2 * Math.PI / count, to)}`).join('');
}

const face = 'M-39 -16C-41 14 -34 35 -18 47C-8 55 8 55 18 47C34 35 41 14 39 -16C36 -46 -36 -46 -39 -16Z';
const bun = 'M0 -115.5A6.6 6.6 0 0 1 12.4 -113.1A6.6 6.6 0 0 1 22.7 -106.4A6.6 6.6 0 0 1 29 -96.5A6.6 6.6 0 0 1 30.3 -85.1A6.6 6.6 0 0 1 26.4 -74.3A6.6 6.6 0 0 1 17.9 -65.8A6.6 6.6 0 0 1 6.3 -61.1A6.6 6.6 0 0 1 -6.3 -61.1A6.6 6.6 0 0 1 -17.9 -65.8A6.6 6.6 0 0 1 -26.4 -74.2A6.6 6.6 0 0 1 -30.3 -85.1A6.6 6.6 0 0 1 -29 -96.5A6.6 6.6 0 0 1 -22.7 -106.4A6.6 6.6 0 0 1 -12.4 -113.1A6.6 6.6 0 0 1 0 -115.5Z';

// JUV-145: arms and hands as in the lesson films (studio/engine/cast.js, approved by the owner on 2026-12-25). An arm hangs
// from the shoulder and folds at the elbow and the wrist. Each pose is what the studio's `reach` gives for the place of the
// hand: angles in degrees, distances to the next joint, and lengths below 1 for a part that comes towards the viewer.
export type ArmPose = { shoulder: number; upper: number; elbow: readonly [distance: number, turn: number]; fore: number; wrist: readonly [distance: number, turn: number] };
export const armPoses = {
  hold: { shoulder: -26.4, upper: .92, elbow: [69.9, 96.9], fore: .5, wrist: [34, 26.5] },
  cheer: { shoulder: -134, upper: 1, elbow: [76, -37.3], fore: 1, wrist: [68, 3.3] },
  wave: { shoulder: -85.5, upper: 1, elbow: [76, -96.8], fore: 1, wrist: [68, 9.3] },
} as const satisfies Record<string, ArmPose>;

// Hands hang from the wrist, (0, 0), with the thumb of the open hand on the right.
function HoldingHand() {
  return <>
    <path className="learner-finger" d="M-10 18L-9.6 34M-3.4 20L-3 39M3.4 20L3.6 39.5M10 18L9.8 35" />
    <path className="learner-skin" d="M-9 -5C-14 4 -15.4 13 -14 21C-12 28 12.4 28 14 21C15.4 13 14 4 9 -5Z" />
    <path className="learner-knuckle" d="M-6.7 23L-6.3 37M0 24L.2 39.5M6.7 23L6.7 37.5" />
  </>;
}
function OpenHand() {
  return <>
    <path className="learner-finger" d="M-9.8 23L-16.4 39M-3.8 26L-6.8 46.5M3 26.5L3.6 49.5M9.6 24L13.4 44M8 9Q18 13 23.5 25" />
    <path className="learner-skin" d="M-9 -5C-11.5 5 -14.8 13 -14.4 22C-14 32 13.6 32.5 14 23C14.4 13 11.5 5 9 -5Z" />
    <path className="learner-palm" d="M-9 13C-11 22 -8 28 -1 28.5C8 29 11.4 24 10 16C8 8 -6 7 -9 13Z" />
    <path className="learner-knuckle" d="M-8 18Q1 22 10 16M5.5 8.5Q.5 14 2 23" />
  </>;
}

/** One arm, drawn for the right side of the picture; the other one is its mirror image. */
function Arm({ mirrored = false, pose, children }: { mirrored?: boolean; pose: ArmPose; children: ReactNode }) {
  return <g transform={mirrored ? 'translate(-75 116) scale(-1 1)' : 'translate(75 116)'}>
    <g className={`learner-arm ${mirrored ? '' : 'learner-arm-right'}`} transform={`rotate(${pose.shoulder})`}>
      <g className="learner-upper" transform={`scale(1 ${pose.upper})`}>
        <path className="learner-suit" d="M-20 0A20 20 0 0 1 20 0L17.5 76A17.5 17.5 0 0 1 -17.5 76Z" /><path className="learner-seam" d="M-19 14L-17.5 72M19 14L17.5 72" />
      </g>
      <g className="learner-elbow" transform={`translate(0 ${pose.elbow[0]}) rotate(${pose.elbow[1]})`}>
        <g className="learner-fore" transform={`scale(1 ${pose.fore})`}>
          <path className="learner-suit" d="M-17.5 0A17.5 17.5 0 0 1 17.5 0L13.6 62H-13.6Z" /><path className="learner-seam" d="M-17 5L-13.6 61M17 5L13.6 61" />
          <path className="learner-cuff" d="M-11.4 65H11.4" />
        </g>
        <g className="learner-wrist" transform={`translate(0 ${pose.wrist[0]}) rotate(${pose.wrist[1]})`}>{children}</g>
      </g>
    </g>
  </g>;
}

// JUV-122: `wave` adds an open hand, hidden at rest, that replaces the holding one while her arm is up (see learner-motion.ts).
// Moving parts sit inside a translated group so that a CSS transform turns them around their joint.
type LearnerProps = { pose?: LearnerPose; wave?: boolean } & Pick<SVGProps<SVGGElement>, 'transform' | 'onPointerEnter' | 'onClick'>;

export function Learner({ pose = 'notebook', wave = false, ...props }: LearnerProps) {
  const id = useSvgId('learner');
  const raised = pose === 'celebrate';
  const thinking = pose === 'search' || pose === 'offline';
  return <g className="loop-learner" {...props}>
    <defs>
      <linearGradient id={`${id}-light`} x1="0" x2="1" y1=".2" y2=".1">
        <stop className="learner-stop-shade" offset="0" /><stop className="learner-stop-clear" offset=".45" /><stop className="learner-stop-light" offset="1" />
      </linearGradient>
      <radialGradient id={`${id}-cheek`}><stop className="learner-stop-cheek" offset="0" /><stop className="learner-stop-cheek-end" offset="1" /></radialGradient>
    </defs>
    {/* A pointer target as large as the figure with her arm raised: touching beside her hand works too. */}
    {props.onClick && <path fill="none" pointerEvents="all" d="M-114 -119H180V260H-114Z" />}
    <path className="learner-hair" d={bun} />
    <path className="learner-strand" d="M-15 -101q5 -6 11 -6M4 -96q6 -4 12 0M-8 -84q7 -5 13 -1" />
    <path className="learner-suit" d="M-19 70C-34 79 -56 83 -72 91C-87 99 -90 118 -86 142C-82 168 -75 190 -75 214V260H75V214C75 190 82 168 86 142C90 118 87 99 72 91C56 83 34 79 19 70Z" />
    <path className="learner-skin" d="M-16 36L-18 72L0 116L18 72L16 36Z" />
    <path className="learner-shade" d="M-16 42C-9 58 9 58 16 42L17.4 62C8 76 -8 76 -17.4 62Z" />
    <path className="learner-paper" d="M-18 67L-33 79L-12 130L0 114ZM18 67L33 79L12 130L0 114ZM-13 126L0 112L13 126L8 260L-8 260Z" />
    <path className="learner-lapel" d="M-32 78L-49 84L-47 120L-34 124L-10 206L-6 160ZM32 78L49 84L47 120L34 124L10 206L6 160Z" />
    <path className="learner-skin" d={oval(-40, 4, 7, 10.5) + oval(40, 4, 7, 10.5) + face} /><path fill={`url(#${id}-light)`} d={face} />
    <path className="learner-hair" d="M-42 -2C-52 -50 -27 -67 0 -67C27 -67 52 -50 42 -2C41 -15 35 -28 22 -34C8 -39 -8 -39 -22 -34C-35 -28 -41 -15 -42 -2Z" />
    <path className="learner-strand" d="M-31 -43Q-20 -53 -6 -55M11 -55Q24 -51 32 -41" />
    <path className="learner-accent" d={'M-21 -65.5Q0 -74 21 -65.5L19.5 -57Q0 -65 -19.5 -57Z' + oval(-42, 20, 5.4) + oval(42, 20, 5.4)} />
    <path className="learner-brow" d={thinking ? 'M-25 -13Q-16.5 -20 -8 -15M8 -16Q16.5 -21 25 -14' : 'M-25 -11Q-16.5 -17.5 -8 -13M8 -13Q16.5 -17.5 25 -11'} />
    <g transform="translate(0 2)"><g className="learner-eyes">
      <path className="learner-hair" d={oval(-16, 0, 3.6, 4.7) + oval(16, 0, 3.6, 4.7)} />
      <path className="learner-paper" d={oval(-14.7, -1.8, 1.25) + oval(17.3, -1.8, 1.25)} />
    </g></g>
    <path className="learner-crease" d="M-5 15.5Q0 19.5 5 15.5" />
    <ellipse fill={`url(#${id}-cheek)`} cx="-25" cy="17" rx="10" ry="8" /><ellipse fill={`url(#${id}-cheek)`} cx="25" cy="17" rx="10" ry="8" />
    {thinking
      ? <path className="learner-lips" d="M-9 30Q1 35 11 28" />
      : <><path className="learner-paper" d="M-13 26.5Q0 31 13 26.5Q10 39.5 0 39.5Q-10 39.5 -13 26.5Z" /><path className="learner-lips" d="M-14 26Q0 31.5 14 26" /></>}
    {!raised && <g transform="rotate(-5 0 178)">
      <rect className="learner-cover" x="-56" y="136" width="112" height="92" rx="10" />
      <rect className="learner-paper" x="-51" y="131" width="106" height="90" rx="8" />
      <path className="learner-lines" d="M-12 152H40M-12 173H30M-12 194H37" />
      <path className="learner-check" d="M-37 152l5.5 5.5 10 -11M-37 173l5.5 5.5 10 -11M-37 194l5.5 5.5 10 -11" />
    </g>}
    {/* The arms come last: they pass in front of the jacket and of the notebook. */}
    {raised
      ? <><Arm mirrored pose={armPoses.cheer}><OpenHand /></Arm><Arm pose={armPoses.cheer}><OpenHand /></Arm></>
      : <>
        <Arm mirrored pose={armPoses.hold}><HoldingHand /></Arm>
        <Arm pose={armPoses.hold}>
          <g className="learner-hand-right"><HoldingHand /></g>
          {wave && <g className="learner-wave"><OpenHand /></g>}
        </Arm>
      </>}
  </g>;
}

// Small accents drawn outside the sun; each pose adds at most one idea.
function Accent({ pose }: { pose: LearnerPose }) {
  switch (pose) {
    case 'celebrate': return <g className="scene-sparkles">
      {[[-122, -98, 2], [124, -108, 1.6], [143, 52, 1.2], [-141, 72, 1.4]].map(([x, y, scale]) =>
        <path key={`${x}-${y}`} className="scene-sparkle" transform={`translate(${x} ${y}) scale(${scale})`} d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z" />)}
    </g>;
    case 'search': return <g className="scene-bubble">
      <path className="scene-bubble-shape" d="M112 -140a36 36 0 1 1 -23 63l-21 9l6 -22a36 36 0 0 1 38 -50Z" />
      <path className="scene-bubble-mark" d="M100 -112q0 -13 12 -13t12 12q0 10 -12 13v6" />
      <circle className="scene-dot" cx="112" cy="-81" r="3.6" />
    </g>;
    case 'offline': return <g className="scene-cloud">
      <path className="scene-bubble-shape" d="M82 -66h62a21 21 0 0 0 0 -42a30 30 0 0 0 -57 -6a19 19 0 0 0 -5 48Z" />
      <path className="scene-slash" d="M82 -130l62 72" />
    </g>;
    default: return null;
  }
}

export function LearnerScene({ pose = 'notebook', size = 176, className = '', ref }: { pose?: LearnerPose; size?: number; className?: string; ref?: Ref<SVGSVGElement> }) {
  const id = useSvgId('scene');
  return <svg ref={ref} className={`learner-scene learner-scene-${pose} ${className}`} viewBox="-160 -150 320 320" width={size} height={size} aria-hidden="true" focusable="false">
    <defs>
      <SunGradient id={`${id}-sun`} />
      {/* She stands in front of the sun: only its lower half cuts her off, so her bun and hands can reach past the top. */}
      <clipPath id={`${id}-clip`}><path d="M-200 -200H200V10H132A132 132 0 0 1 -132 10H-200Z" /></clipPath>
    </defs>
    <circle className="scene-halo" cy="10" r="150" />
    <circle fill={`url(#${id}-sun)`} cy="10" r="132" />
    <g clipPath={`url(#${id}-clip)`}><Learner pose={pose} transform="translate(0 -20) scale(.7)" /></g>
    <Accent pose={pose} />
  </svg>;
}

/** JUV-136: the brand's sun rising from behind an edge (course covers, page end). The edge hides its lower half. */
export function HorizonSun({ className = '', rays = 16 }: { className?: string; rays?: number }) {
  const id = useSvgId('horizon');
  return <svg className={`horizon-sun ${className}`} viewBox="-120 -120 240 240" width="240" height="240" aria-hidden="true" focusable="false">
    <defs><SunGradient id={id} /></defs>
    <circle className="horizon-halo" r="84" />
    <path className="horizon-ray" d={rayPath(rays, 110, 94)} />
    <circle className="horizon-core" fill={`url(#${id})`} r="62" />
  </svg>;
}

/**
 * JUV-136: a small picture of the attestation the learner can create: the same sheet, green band and course sun as
 * the real image (sharing/attestation.ts), with plain bars instead of words so it never looks like a filled-in document.
 */
export function AttestationArt({ rays }: { rays: number }) {
  return <svg className="attestation-art" viewBox="0 0 216 270" width="216" height="270" aria-hidden="true" focusable="false">
    <rect className="attestation-sheet" x="8" y="8" width="200" height="254" rx="14" />
    <path className="attestation-band" d="M8 22a14 14 0 0 1 14 -14h172a14 14 0 0 1 14 14v1h-200Z" />
    <g transform="translate(160 66)">
      <path className="attestation-ray" d={rayPath(rays, 27, 18)} />
      <circle className="attestation-sun" r="12.5" />
    </g>
    <circle className="attestation-mark" cx="42" cy="54" r="13" />
    <path className="attestation-bar attestation-bar-leaf" d="M30 112h62" />
    <path className="attestation-bar attestation-bar-name" d="M33 139h122" />
    <path className="attestation-bar" d="M30 165h84M30 226h148M30 238h96" />
    <path className="attestation-bar attestation-bar-course" d="M32 187h140" />
  </svg>;
}
