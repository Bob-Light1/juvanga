import { useId, type Ref, type SVGProps } from 'react';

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

function OpenHand({ x, y, turn }: { x: number; y: number; turn: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path className="learner-skin" d="M-11 6C-13 -10 -14 -18 -12 -22L12 -22C14 -16 13 -8 10 6Z" />
    <path className="learner-finger" d="M-9.5 -20L-12.5 -38M-3 -22L-4 -43M3.6 -22L5 -42M9.8 -19L13.5 -35M-9 -6L-21 -18" />
  </g>;
}

// JUV-122: `wave` adds a raised arm, hidden at rest, that the home greeting shows (see learner-motion.ts).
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
    {props.onClick && <path fill="none" pointerEvents="all" d="M-114 -119H141V260H-114Z" />}
    <path className="learner-hair" d={bun} />
    <path className="learner-strand" d="M-15 -101q5 -6 11 -6M4 -96q6 -4 12 0M-8 -84q7 -5 13 -1" />
    {raised && <g className="learner-arms">
      <path className="learner-sleeve" d="M-82 122L-108 76L-98 28M82 122L108 76L98 28" />
      <OpenHand x={-96} y={12} turn={-8} /><OpenHand x={96} y={12} turn={8} />
    </g>}
    <path className="learner-suit" d="M-19 70C-42 80 -78 84 -95 112C-106 132 -112 172 -114 260L114 260C112 172 106 132 95 112C78 84 42 80 19 70Z" />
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
    {!raised && <>
      <path className="learner-seam" d="M-72 138C-70 160 -70 190 -74 250M72 138C70 160 70 190 74 250" />
      <g transform="rotate(-5 0 178)">
        <rect className="learner-cover" x="-56" y="136" width="112" height="92" rx="10" />
        <rect className="learner-paper" x="-51" y="131" width="106" height="90" rx="8" />
        <path className="learner-lines" d="M-12 152H40M-12 173H30M-12 194H37" />
        <path className="learner-check" d="M-37 152l5.5 5.5 10 -11M-37 173l5.5 5.5 10 -11M-37 194l5.5 5.5 10 -11" />
      </g>
      <g>
        <ellipse className="learner-skin" cx="-66" cy="186" rx="15" ry="18" transform="rotate(18 -66 186)" />
        <path className="learner-grip" d="M-62 174L-46 170M-60 183L-43 180M-60 192L-44 190M-62 200L-48 199" />
        <path className="learner-knuckle" d="M-58 178.5L-47 176M-57 187.5L-46 185.5M-58 196L-48 195" />
      </g>
      <g className="learner-hand-right">
        <ellipse className="learner-skin" cx="66" cy="174" rx="15" ry="18" transform="rotate(-18 66 174)" />
        <path className="learner-grip" d="M62 162L46 160M60 171L43 170M60 180L44 180M62 188L48 189" />
        <path className="learner-knuckle" d="M58 166.5L47 165.5M57 175.5L46 175M58 184L48 184.5" />
      </g>
      {wave && <g transform="translate(84 122)"><g className="learner-wave">
        <path className="learner-sleeve" d="M0 0L36 -10" />
        <g transform="translate(36 -10)"><g className="learner-forearm">
          <path className="learner-sleeve learner-sleeve-fore" d="M0 0L2 -46" />
          <OpenHand x={3} y={-62} turn={6} />
        </g></g>
      </g></g>}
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
    <g clipPath={`url(#${id}-clip)`}><Learner pose={pose} transform="translate(0 -14) scale(.74)" /></g>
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
