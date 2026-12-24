// Characters. The learner keeps the approved drawing of apps/web/src/components/illustrations.tsx (same face, bun,
// earrings, navy jacket and notebook); here her head, arms, eyes and mouth are separate so that she can act.
// The assistant is a generic speech bubble with a face: it reproduces no vendor's logo or interface.
import { s, clamp, random } from './core.js';

export const INK = {
  night: '#14213D', white: '#FFFFFF', cream: '#FBF3E4', gold: '#F5B82E', sunLight: '#FFE08A', sunDeep: '#F2A21F', dawn: '#E8590C',
  action: '#1D4ED8', sky: '#93B4FF', highlight: '#EAF0FE', leaf: '#1F7A5C', mint: '#E8F4EF', blush: '#FFF0E7', danger: '#B42318',
  muted: '#4B5563', line: '#CBD7F5', skin: '#8D5A3B', hair: '#2B1B14',
};
let serial = 0;
export const uid = prefix => `${prefix}${++serial}`;

const oval = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const face = 'M-39 -16C-41 14 -34 35 -18 47C-8 55 8 55 18 47C34 35 41 14 39 -16C36 -46 -36 -46 -39 -16Z';
const bun = 'M0 -115.5A6.6 6.6 0 0 1 12.4 -113.1A6.6 6.6 0 0 1 22.7 -106.4A6.6 6.6 0 0 1 29 -96.5A6.6 6.6 0 0 1 30.3 -85.1A6.6 6.6 0 0 1 26.4 -74.3A6.6 6.6 0 0 1 17.9 -65.8A6.6 6.6 0 0 1 6.3 -61.1A6.6 6.6 0 0 1 -6.3 -61.1A6.6 6.6 0 0 1 -17.9 -65.8A6.6 6.6 0 0 1 -26.4 -74.2A6.6 6.6 0 0 1 -30.3 -85.1A6.6 6.6 0 0 1 -29 -96.5A6.6 6.6 0 0 1 -22.7 -106.4A6.6 6.6 0 0 1 -12.4 -113.1A6.6 6.6 0 0 1 0 -115.5Z';
const line = (d, stroke, width, more = {}) => s('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
const fill = (d, colour, more = {}) => s('path', { d, fill: colour, ...more });

const hairStyles = {
  bun: hair => [fill('M-42 -2C-52 -50 -27 -67 0 -67C27 -67 52 -50 42 -2C41 -15 35 -28 22 -34C8 -39 -8 -39 -22 -34C-35 -28 -41 -15 -42 -2Z', hair)],
  short: hair => [fill('M-41 -6C-47 -46 -28 -60 0 -60C28 -60 47 -46 41 -6C40 -18 38 -26 31 -31C12 -36 -12 -36 -31 -31C-38 -26 -40 -18 -41 -6Z', hair)],
  bald: () => [],
  afro: hair => [fill('M-42 4C-66 -8 -62 -50 -40 -62C-26 -82 26 -82 40 -62C62 -50 66 -8 42 4C42 -14 36 -28 22 -34C8 -39 -8 -39 -22 -34C-36 -28 -42 -14 -42 4Z', hair)],
  scarf: (hair, wax) => [
    fill('M-42 -8C-54 -56 -30 -78 2 -80C34 -80 56 -54 42 -8C34 -26 20 -34 0 -34C-20 -34 -34 -26 -42 -8Z', wax),
    fill('M26 -70C40 -96 66 -92 60 -72C74 -66 66 -48 44 -54Z', wax), line('M34 -64Q44 -70 56 -72', INK.night, 2.4, { opacity: .35 }),
  ],
};

/** A printed cotton pattern, drawn for this project: concentric dots and lozenges. */
export function waxPattern(id, ground, one, two) {
  return s('pattern', { id, width: 44, height: 44, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(18)' },
    s('rect', { width: 44, height: 44, fill: ground }),
    s('circle', { cx: 11, cy: 11, r: 8, fill: one }), s('circle', { cx: 11, cy: 11, r: 3.6, fill: two }),
    s('path', { d: 'M33 22L42 33L33 44L24 33Z', fill: two }), s('path', { d: 'M33 28L37 33L33 38L29 33Z', fill: one }),
    s('path', { d: 'M22 11H44', stroke: one, 'stroke-width': 2.4, 'stroke-dasharray': '3 4' }));
}

/** Mixes two colours: 0 keeps the first, 1 gives the second. */
const blend = (one, two, share) => `#${[1, 3, 5].map(at => Math.round(parseInt(one.slice(at, at + 2), 16) * (1 - share) + parseInt(two.slice(at, at + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`;

// Hands hang from the wrist (0, 0) downwards, with the thumb on the right; the other hand is mirrored.
const hands = {
  // An open palm: greeting, showing, celebrating.
  open: ({ skin, palm, crease }) => [
    line('M-9.8 23L-16.4 39', skin, 7.4), line('M-3.8 26L-6.8 46.5', skin, 7.8), line('M3 26.5L3.6 49.5', skin, 8), line('M9.6 24L13.4 44', skin, 7.8), line('M8 9Q18 13 23.5 25', skin, 8.6),
    fill('M-9 -5C-11.5 5 -14.8 13 -14.4 22C-14 32 13.6 32.5 14 23C14.4 13 11.5 5 9 -5Z', skin),
    fill('M-9 13C-11 22 -8 28 -1 28.5C8 29 11.4 24 10 16C8 8 -6 7 -9 13Z', palm), line('M-8 18Q1 22 10 16M5.5 8.5Q.5 14 2 23', crease, 1.3)],
  // Fingers together, seen from the back: holding something.
  hold: ({ skin, crease }) => [
    line('M-10 18L-9.6 34', skin, 7.6), line('M-3.4 20L-3 39', skin, 7.8), line('M3.4 20L3.6 39.5', skin, 7.8), line('M10 18L9.8 35', skin, 7.6),
    fill('M-9 -5C-14 4 -15.4 13 -14 21C-12 28 12.4 28 14 21C15.4 13 14 4 9 -5Z', skin), line('M-6.7 23L-6.3 37M0 24L.2 39.5M6.7 23L6.7 37.5', crease, 1.5)],
  // Closed on a pen.
  pen: ({ skin, crease }) => [
    line('M17 -17L3.4 41', INK.gold, 7), line('M3.4 41L1.4 49', INK.night, 4.4),
    fill('M-9 -5C-15 5 -16.6 16 -13 24C-9 31 8 31 12 24C16 16 14 5 9 -5Z', skin), line('M10 6L10.6 25', skin, 8.4), line('M-7.4 18L-6.6 27.5M-.8 19L-.4 29', crease, 1.5), line('M6 9L6.4 24', crease, 1.3)],
  // Closed, the index along the cheek and the thumb under the chin.
  think: ({ skin, crease }) => [
    line('M6 16L8.6 42', skin, 8.2), line('M9 6L22 18', skin, 8.4), fill('M-9 -5C-15 4 -17 15 -13 23C-9 30 6 30 11 23C15 15 14 4 9 -5Z', skin), line('M-8.4 15L-7 26M-2 16L-1.4 28', crease, 1.5)],
};

// Where the shoulder sits, then how long the arm is: shoulder to elbow, elbow to wrist.
const SHOULDER = { x: 75, y: 116 }, UPPER = 76, FORE = 68;
function limb(side, colours, first) {
  const { suit, cuff, edge } = colours, shoulder = s('g'), upper = s('g'), elbow = s('g'), fore = s('g'), wrist = s('g');
  upper.append(fill(`M-20 0A20 20 0 0 1 20 0L17.5 ${UPPER}A17.5 17.5 0 0 1 -17.5 ${UPPER}Z`, suit), line(`M-19 14L-17.5 ${UPPER - 4}M19 14L17.5 ${UPPER - 4}`, edge, 1.8));
  fore.append(fill(`M-17.5 0A17.5 17.5 0 0 1 17.5 0L13.6 ${FORE - 6}H-13.6Z`, suit), line(`M-17 5L-13.6 ${FORE - 7}M17 5L13.6 ${FORE - 7}`, edge, 1.8), line(`M-11.4 ${FORE - 3}H11.4`, cuff, 7));
  const held = Object.fromEntries(Object.entries(hands).map(([kind, draw]) => [kind, s('g', s('g', { transform: `scale(${side} 1)` }, draw(colours)))]));
  wrist.append(...Object.values(held)); elbow.append(fore, wrist); shoulder.append(upper, elbow);
  return { node: s('g', { transform: `translate(${SHOULDER.x * side} ${SHOULDER.y})` }, shoulder), shoulder, upper, elbow, fore, wrist, side, held, first };
}
/**
 * Turns the place of a hand into the angles of the arm. at: the wrist, seen from the face at (0, 0), outwards positive on
 * both sides. up: the elbow stays below and the forearm rises. hand: where the fingers point, 0 down, 90 outwards, -90
 * inwards. upper, fore: apparent lengths, below 1 when that part of the arm comes towards the viewer.
 */
export function reach({ at: [x, y], up = false, hand = 0, upper = 1, fore = 1 }) {
  const a = UPPER * upper, b = FORE * fore, dx = x - SHOULDER.x, dy = y - SHOULDER.y, far = Math.min(Math.hypot(dx, dy), a + b - .01), degrees = cosine => Math.acos(clamp(cosine, -1, 1)) * 180 / Math.PI;
  const toward = Math.atan2(dx, dy) * 180 / Math.PI, open = degrees((a * a + far * far - b * b) / (2 * a * far)), fold = 180 - degrees((a * a + b * b - far * far) / (2 * a * b));
  const shoulder = up ? toward - open : toward + open, elbow = up ? fold : -fold;
  return { shoulder: { rotate: shoulder }, upper: { scaleY: upper }, elbow: { y: a, rotate: elbow }, fore: { scaleY: fore }, wrist: { y: b, rotate: hand - shoulder - elbow } };
}
/** What an arm can do: the place of the hand, as in `reach`, and its shape. */
export const POSES = {
  rest: { at: [87, 258], hand: 2, shape: 'hold' }, hold: { at: [74, 190], hand: -97, upper: .92, fore: .5, shape: 'hold' }, phone: { at: [47, 214], hand: -128, upper: .98, fore: .72, shape: 'hold' },
  wave: { at: [160, 60], up: true, hand: 170, shape: 'open' }, cheer: { at: [140, -4], up: true, hand: 168, shape: 'open' }, show: { at: [142, 164], up: true, hand: 104, shape: 'open' },
  think: { at: [37, 90], hand: -164, upper: .7, fore: 1.12, shape: 'think' }, sign: { at: [165, 44], up: true, hand: 80, shape: 'pen' },
};

/**
 * A person seen from the front, centred on the face at (0, 0), 375 units tall.
 * Returns the node and the parts a scene may animate.
 */
export function person(options = {}) {
  const { hair = 'bun', skin = INK.skin, hairColour = INK.hair, suit = INK.night, shirt = INK.white, accent = INK.action, glasses = false, beard = false, earrings = hair === 'bun', tie = false,
    wax = null, hold = 'none', arms = hold !== 'none', pose = { none: 'rest', notebook: 'hold', phone: 'phone' }[hold], poseLeft = pose, poseRight = pose, seed = 1 } = options;
  const id = uid('p');
  const defs = s('defs', {},
    s('linearGradient', { id: `${id}l`, x1: 0, x2: 1, y1: .2, y2: .1 }, s('stop', { offset: 0, 'stop-color': hairColour, 'stop-opacity': .3 }), s('stop', { offset: .45, 'stop-color': hairColour, 'stop-opacity': 0 }), s('stop', { offset: 1, 'stop-color': INK.sunLight, 'stop-opacity': .16 })),
    s('radialGradient', { id: `${id}c` }, s('stop', { offset: 0, 'stop-color': INK.dawn, 'stop-opacity': .42 }), s('stop', { offset: 1, 'stop-color': INK.dawn, 'stop-opacity': 0 })),
    wax && waxPattern(`${id}w`, ...wax));
  const cloth = wax && hair !== 'scarf' ? `url(#${id}w)` : suit;
  const colours = { skin, palm: blend(skin, '#E9B08C', .3), crease: blend(skin, INK.hair, .5), suit: cloth, cuff: shirt, edge: suit === INK.night ? '#42506E' : blend(suit, INK.night, .4) };
  const lighter = suit === INK.night ? '#303B54' : INK.white;

  const torso = s('g', {},
    fill(arms ? 'M-19 70C-34 79 -56 83 -72 91C-87 99 -90 118 -86 142C-82 168 -75 190 -75 214C-75 240 -84 262 -84 300V420H84V300C84 262 75 240 75 214C75 190 82 168 86 142C90 118 87 99 72 91C56 83 34 79 19 70Z'
      : 'M-19 70C-42 80 -78 84 -95 112C-106 132 -112 172 -114 260L114 260C112 172 106 132 95 112C78 84 42 80 19 70Z', cloth),
    fill('M-16 36L-18 72L0 116L18 72L16 36Z', skin), fill('M-16 42C-9 58 9 58 16 42L17.4 62C8 76 -8 76 -17.4 62Z', INK.hair, { opacity: .22 }));
  if (!wax || hair === 'scarf') {
    torso.append(fill('M-18 67L-33 79L-12 130L0 114ZM18 67L33 79L12 130L0 114ZM-13 126L0 112L13 126L8 420L-8 420Z', shirt),
      fill('M-32 78L-49 84L-47 120L-34 124L-10 206L-6 160ZM32 78L49 84L47 120L34 124L10 206L6 160Z', lighter, { opacity: suit === INK.night ? 1 : .22 }));
    if (tie) torso.append(fill('M-7 116L7 116L5 128L11 190L0 204L-11 190L-5 128Z', accent));
  } else torso.append(line('M-30 74Q0 122 30 74', shirt, 5, { opacity: .9 }));
  if (!arms) torso.append(line('M-72 138C-70 160 -70 190 -74 250M72 138C70 160 70 190 74 250', suit === INK.night ? '#4A5368' : INK.night, 2, { opacity: suit === INK.night ? 1 : .3 }));

  const eyeWhites = s('g', {}, fill(oval(-14.7, -1.8, 1.25) + oval(17.3, -1.8, 1.25), INK.white));
  const eyes = s('g', {}, fill(oval(-16, 0, 3.6, 4.7) + oval(16, 0, 3.6, 4.7), INK.hair), eyeWhites);
  const browLeft = line('M-25 -11Q-16.5 -17.5 -8 -13', INK.hair, 3.2), browRight = line('M8 -13Q16.5 -17.5 25 -11', INK.hair, 3.2);
  const mouth = s('g');
  const lips = line('M-14 26Q0 31.5 14 26', INK.hair, 2.2, { opacity: .7 });
  const inside = fill('', '#4A1712'), teeth = fill('', INK.white), tongue = fill('', '#C4584B');
  mouth.append(inside, tongue, teeth, lips);

  const head = s('g', {},
    hair === 'bun' && [fill(bun, hairColour), line('M-15 -101q5 -6 11 -6M4 -96q6 -4 12 0M-8 -84q7 -5 13 -1', skin, 1.7, { opacity: .45 })],
    hair === 'afro' && hairStyles.afro(hairColour),
    fill(oval(-40, 4, 7, 10.5) + oval(40, 4, 7, 10.5) + face, skin), fill(face, `url(#${id}l)`),
    beard && fill('M-39 8C-38 34 -30 50 -14 58C-6 62 6 62 14 58C30 50 38 34 39 8C34 20 27 24 18 21C8 17 -8 17 -18 21C-27 24 -34 20 -39 8Z', hairColour),
    hair !== 'afro' && hairStyles[hair](hairColour, wax ? `url(#${id}w)` : accent),
    hair === 'bun' && [line('M-31 -43Q-20 -53 -6 -55M11 -55Q24 -51 32 -41', skin, 1.7, { opacity: .45 }), fill('M-21 -65.5Q0 -74 21 -65.5L19.5 -57Q0 -65 -19.5 -57Z', accent)],
    earrings && fill(oval(-42, 20, 5.4) + oval(42, 20, 5.4), accent),
    browLeft, browRight, s('g', { transform: 'translate(0 2)' }, eyes),
    glasses && [s('rect', { x: -29, y: -10, width: 25, height: 22, rx: 8, fill: INK.white, 'fill-opacity': .16, stroke: INK.night, 'stroke-width': 3.2 }), s('rect', { x: 4, y: -10, width: 25, height: 22, rx: 8, fill: INK.white, 'fill-opacity': .16, stroke: INK.night, 'stroke-width': 3.2 }), line('M-4 -1Q0 -4 4 -1M-29 -2L-39 -5M29 -2L39 -5', INK.night, 3)],
    line('M-5 15.5Q0 19.5 5 15.5', INK.hair, 2.2, { opacity: .5 }),
    s('ellipse', { fill: `url(#${id}c)`, cx: -25, cy: 17, rx: 10, ry: 8 }), s('ellipse', { fill: `url(#${id}c)`, cx: 25, cy: 17, rx: 10, ry: 8 }), mouth);

  // The arms come last: they pass in front of the jacket, of what she holds and of her chin.
  const [armLeft, armRight] = [limb(-1, colours, poseLeft), limb(1, colours, poseRight)];
  const items = s('g');
  if (hold === 'notebook') items.append(notebook());
  if (hold === 'phone') items.append(phoneInHand());
  const body = s('g', {}, torso, items);
  const node = s('g', {}, defs, body, head);
  if (arms) node.append(armLeft.node, armRight.node);
  if (hold === 'phone') node.append(line('M-39 196L-22 184M39 196L22 184', skin, 8.4));

  // Mouth shapes: open 0..1, wide -1..1. Closed, she keeps the smile of the original drawing.
  function speak(open, wide = 0) {
    const w = 13 + wide * 4 - open * 2.5, o = clamp(open) * 17, top = 26 - open * 1.5;
    const visible = open > .07;
    inside.setAttribute('d', visible ? `M${-w} ${top}Q0 ${top + 4} ${w} ${top}Q${w * .82} ${top + o + 3} 0 ${top + o + 4}Q${-w * .82} ${top + o + 3} ${-w} ${top}Z` : '');
    teeth.setAttribute('d', visible ? `M${-w * .84} ${top + 1.4}Q0 ${top + 4.6} ${w * .84} ${top + 1.4}Q${w * .7} ${top + Math.min(6, o * .5 + 2)} 0 ${top + Math.min(8, o * .5 + 4)}Q${-w * .7} ${top + Math.min(6, o * .5 + 2)} ${-w * .84} ${top + 1.4}Z` : 'M-13 26.5Q0 31 13 26.5Q10 39.5 0 39.5Q-10 39.5 -13 26.5Z');
    tongue.setAttribute('d', open > .42 ? `M${-w * .45} ${top + o + 1.5}Q0 ${top + o * .62} ${w * .45} ${top + o + 1.5}Q0 ${top + o + 5} ${-w * .45} ${top + o + 1.5}Z` : '');
    lips.style.display = visible ? 'none' : '';
  }
  const moods = {
    smile: () => { teeth.setAttribute('d', 'M-13 26.5Q0 31 13 26.5Q10 39.5 0 39.5Q-10 39.5 -13 26.5Z'); lips.setAttribute('d', 'M-14 26Q0 31.5 14 26'); },
    neutral: () => { teeth.setAttribute('d', ''); lips.setAttribute('d', 'M-10 30Q0 32 10 30'); },
    doubt: () => { teeth.setAttribute('d', ''); lips.setAttribute('d', 'M-9 30Q1 35 11 28'); },
    worry: () => { teeth.setAttribute('d', ''); lips.setAttribute('d', 'M-10 34Q0 27 10 34'); },
    oh: () => { speak(.5, -1.4); },
  };
  function mood(name) { inside.setAttribute('d', ''); tongue.setAttribute('d', ''); lips.style.display = ''; (moods[name] ?? moods.smile)(); }
  mood('smile');

  // Blinks every three to five seconds, at places fixed by the seed.
  const chance = random(seed * 7 + 3);
  const blinks = [];
  for (let at = chance(.8, 2.6); at < 240; at += chance(2.6, 4.8)) blinks.push(at);
  const gaze = { x: 0, y: 0, squint: 1 };
  function idle(time) {
    const blink = blinks.find(at => time >= at && time < at + .18);
    const lid = blink === undefined ? 1 : Math.abs((time - blink) / .09 - 1);
    eyes.setAttribute('transform', `translate(${gaze.x} ${gaze.y}) scale(1 ${Math.max(.08, lid * gaze.squint)})`);
    const breath = Math.sin(time * 1.7 + seed);
    body.setAttribute('transform', `translate(0 ${(breath * .9).toFixed(2)}) scale(1 ${(1 + breath * .004).toFixed(4)})`);
    head.setAttribute('transform', `translate(0 ${(breath * 1.7).toFixed(2)})`);
  }
  idle(0);
  return { node, head, body, eyes, gaze, browLeft, browRight, arms: arms ? [armLeft, armRight] : [], armLeft, armRight, items, speak, mood, idle };
}

function notebook() {
  return s('g', { transform: 'rotate(-5 0 178)' },
    s('rect', { x: -56, y: 136, width: 112, height: 92, rx: 10, fill: INK.sunDeep }), s('rect', { x: -51, y: 131, width: 106, height: 90, rx: 8, fill: INK.white }),
    line('M-12 152H40M-12 173H30M-12 194H37', INK.night, 4, { opacity: .22 }), line('M-37 152l5.5 5.5 10 -11M-37 173l5.5 5.5 10 -11M-37 194l5.5 5.5 10 -11', INK.leaf, 4.4));
}
function phoneInHand() {
  return s('g', {}, s('rect', { x: -27, y: 142, width: 54, height: 98, rx: 10, fill: '#0B1428' }), s('rect', { x: -22, y: 149, width: 44, height: 84, rx: 5, fill: INK.highlight }), line('M-14 162H8M-14 174H14M-14 186H2', INK.action, 5, { opacity: .8 }));
}

export const learner = (options = {}) => person({ hair: 'bun', hold: 'notebook', ...options });

const botBody = 'M-118 -46C-118 -104 -86 -126 0 -126C86 -126 118 -104 118 -46V22C118 80 86 100 8 100C-6 100 -18 99.6 -30 98.6C-46 118 -70 130 -96 130C-88 118 -84 104 -84 90C-108 76 -118 54 -118 22Z';
/** The assistant: a speech bubble with a face, a spark and two small arms. Centred on the face at (0, 0). */
export function assistant(options = {}) {
  const { tone = 'action', badge = null, seed = 5 } = options;
  const tones = { action: ['#5B86FF', '#1D4ED8', '#163BA6'], leaf: ['#3FB08A', '#1F7A5C', '#155943'], dawn: ['#FF9A5C', '#E8590C', '#B54405'] };
  const [light, main, deep] = tones[tone];
  const id = uid('a');
  const eyeLeft = s('g', { transform: 'translate(-38 0)' }), eyeRight = s('g', { transform: 'translate(38 0)' }), mouth = s('g', { transform: 'translate(0 34)' });
  const spark = s('g', { transform: 'translate(0 -166)' });
  const sparkStar = s('path', { d: 'M0 -26L6.5 -6.5L26 0L6.5 6.5L0 26L-6.5 6.5L-26 0L-6.5 -6.5Z', fill: INK.gold });
  spark.append(sparkStar);
  const armLeft = s('g'), armRight = s('g');
  armLeft.append(line('M0 0Q-26 10 -34 36', main, 20), s('circle', { cx: -35, cy: 40, r: 14, fill: light }));
  armRight.append(line('M0 0Q26 10 34 36', main, 20), s('circle', { cx: 35, cy: 40, r: 14, fill: light }));
  // The tag moves inside a fixed frame: an animated transform would replace the place given here.
  const tag = badge && s('g', s('rect', { x: -62, y: -20, width: 124, height: 40, rx: 9, fill: INK.white, stroke: deep, 'stroke-width': 3 }),
    s('text', { x: 0, y: 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, fill: INK.night, 'font-family': 'Inter' }, badge));
  const badgeNode = badge && s('g', { transform: 'translate(44 100) rotate(-6)' }, tag);
  const float = s('g', {},
    line('M0 -120Q-6 -138 0 -150', deep, 7), spark,
    s('g', { transform: 'translate(-112 12)' }, armLeft), s('g', { transform: 'translate(112 12)' }, armRight),
    s('path', { d: botBody, fill: `url(#${id}g)` }), s('path', { d: 'M-100 -52C-98 -92 -72 -110 -10 -112', fill: 'none', stroke: INK.white, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .32 }),
    s('rect', { x: -88, y: -62, width: 176, height: 124, rx: 48, fill: '#0F1B38' }),
    s('ellipse', { cx: -58, cy: 26, rx: 15, ry: 9, fill: '#FF9A7A', opacity: .5 }), s('ellipse', { cx: 58, cy: 26, rx: 15, ry: 9, fill: '#FF9A7A', opacity: .5 }),
    eyeLeft, eyeRight, mouth, badgeNode);
  const node = s('g', {}, s('defs', {}, s('linearGradient', { id: `${id}g`, x1: .2, y1: 0, x2: .7, y2: 1 }, s('stop', { offset: 0, 'stop-color': light }), s('stop', { offset: .62, 'stop-color': main }), s('stop', { offset: 1, 'stop-color': deep }))), float);

  const glow = '#FFF6DC';
  const faces = {
    calm: { eye: () => s('rect', { x: -10, y: -17, width: 20, height: 34, rx: 10, fill: glow }), mouth: () => line('M-15 0Q0 11 15 0', glow, 6) },
    happy: { eye: () => line('M-15 6Q0 -18 15 6', glow, 8), mouth: () => fill('M-18 -4Q0 1 18 -4Q15 17 0 17Q-15 17 -18 -4Z', glow) },
    sure: { eye: side => [s('rect', { x: -12, y: -7, width: 24, height: 20, rx: 10, fill: glow }), line(side < 0 ? 'M-17 -19L15 -13' : 'M17 -19L-15 -13', glow, 6)], mouth: () => line('M-17 3Q4 12 18 -6', glow, 6) },
    doubt: { eye: side => [s('rect', { x: -9, y: -13, width: 18, height: 28, rx: 9, fill: glow }), line(side < 0 ? 'M-16 -24Q0 -32 14 -26' : 'M-14 -30Q0 -36 16 -28', glow, 5.4)], mouth: () => line('M-14 5Q-5 -3 2 4T15 2', glow, 6) },
    wide: { eye: () => [s('circle', { r: 19, fill: glow }), s('circle', { r: 8, fill: '#0F1B38' })], mouth: () => s('ellipse', { rx: 9, ry: 11, cy: 4, fill: glow }) },
    dizzy: { eye: () => line('M-12 -12L12 12M12 -12L-12 12', glow, 7), mouth: () => line('M-16 6Q-8 -4 0 6T16 6', glow, 6) },
    blind: { eye: () => line('M-13 0H13', glow, 8), mouth: () => line('M-12 4H12', glow, 6) },
    sorry: { eye: side => [s('rect', { x: -9, y: -11, width: 18, height: 26, rx: 9, fill: glow }), line(side < 0 ? 'M-16 -16L10 -25' : 'M16 -16L-10 -25', glow, 5.4)], mouth: () => line('M-14 8Q0 -4 14 8', glow, 6) },
  };
  let current = '';
  function mood(name) {
    if (name === current) return;
    current = name;
    const shape = faces[name] ?? faces.calm;
    eyeLeft.replaceChildren(...[shape.eye(-1)].flat()); eyeRight.replaceChildren(...[shape.eye(1)].flat()); mouth.replaceChildren(...[shape.mouth()].flat());
  }
  mood('calm');
  const chance = random(seed * 11 + 1);
  const blinks = [];
  for (let at = chance(.6, 2.2); at < 240; at += chance(2.2, 4.2)) blinks.push(at);
  const gaze = { x: 0, y: 0 };
  /** talking: 0..1 opens and closes the mouth; hover makes it float. */
  function idle(time, talking = 0) {
    const blink = blinks.find(at => time >= at && time < at + .16);
    const lid = blink === undefined ? 1 : Math.max(.1, Math.abs((time - blink) / .08 - 1));
    for (const [eye, x] of [[eyeLeft, -38], [eyeRight, 38]]) eye.setAttribute('transform', `translate(${x + gaze.x} ${gaze.y - 4}) scale(1 ${lid.toFixed(3)})`);
    mouth.setAttribute('transform', `translate(${gaze.x * .6} ${34 + gaze.y * .5}) scale(${(1 - talking * .12).toFixed(3)} ${(1 + talking * .9).toFixed(3)})`);
    float.setAttribute('transform', `translate(0 ${(Math.sin(time * 2.1 + seed) * 7).toFixed(2)}) rotate(${(Math.sin(time * 1.3 + seed) * 1.6).toFixed(2)})`);
    sparkStar.setAttribute('transform', `rotate(${(Math.sin(time * 1.9) * 16).toFixed(2)}) scale(${(1 + Math.sin(time * 4.4) * .09).toFixed(3)})`);
    armLeft.setAttribute('transform', `rotate(${(Math.sin(time * 2.1) * 6).toFixed(2)})`);
    armRight.setAttribute('transform', `rotate(${(-Math.sin(time * 2.1 + .6) * 6).toFixed(2)})`);
  }
  idle(0);
  return { node, float, eyeLeft, eyeRight, mouth, spark, armLeft, armRight, badge: tag, gaze, mood, idle };
}
