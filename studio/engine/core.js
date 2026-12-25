// Deterministic motion engine for the course videos (JUV-145). A frame is a pure function of time:
// seek(t) always gives the same picture, so a video can be rendered in parallel pieces and rendered again later.
export const W = 1080;
export const H = 1350;
export const FPS = 30;

const SVG_NS = 'http://www.w3.org/2000/svg';

function build(element, attrs, children) {
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'style') Object.assign(element.style, value);
    else if (key === 'css') element.style.cssText += value;
    else element.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === undefined || child === null || child === false) continue;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return element;
}
function parse(selector) {
  const [, tag, rest] = selector.match(/^([a-z][a-z0-9-]*)?(.*)$/i);
  const id = rest.match(/#([\w-]+)/)?.[1];
  return { tag, id, classes: [...rest.matchAll(/\.([\w-]+)/g)].map(match => match[1]) };
}
/** HTML element: h('div.card', { css: 'left:40px' }, 'text', child). */
export function h(selector, attrs, ...children) {
  const plain = attrs && (attrs instanceof Node || typeof attrs !== 'object' || Array.isArray(attrs));
  const { tag, id, classes } = parse(selector);
  const element = document.createElement(tag || 'div');
  if (id) element.id = id;
  if (classes.length) element.className = classes.join(' ');
  return build(element, plain ? {} : attrs, plain ? [attrs, ...children] : children);
}
/** SVG element, same calling convention. */
export function s(selector, attrs, ...children) {
  const plain = attrs && (attrs instanceof Node || typeof attrs !== 'object' || Array.isArray(attrs));
  const { tag, id, classes } = parse(selector);
  const element = document.createElementNS(SVG_NS, tag || 'g');
  if (id) element.id = id;
  if (classes.length) element.setAttribute('class', classes.join(' '));
  return build(element, plain ? {} : attrs, plain ? [attrs, ...children] : children);
}
/** An <svg> placed on the stage: box = [x, y, width, height], view = viewBox (defaults to the box size). */
export function svg(box, view, ...children) {
  const [x, y, width, height] = box;
  return s('svg', { viewBox: (view ?? [0, 0, width, height]).join(' '), width, height, css: `position:absolute;left:${x}px;top:${y}px;overflow:visible` }, ...children);
}

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const lerp = (from, to, p) => from + (to - from) * p;
export { clamp };

const bounceOut = p => {
  const n = 7.5625, d = 2.75;
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
  if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
  return n * (p -= 2.625 / d) * p + 0.984375;
};
export const eases = {
  linear: p => p,
  in: p => p ** 3,
  out: p => 1 - (1 - p) ** 3,
  inOut: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2,
  sine: p => .5 - Math.cos(Math.PI * p) / 2,
  expo: p => p >= 1 ? 1 : 1 - 2 ** (-10 * p),
  // A light overshoot: things land, they do not stop dead.
  back: p => { const c = 1.5; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; },
  pop: p => { const c = 2.4; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; },
  backIn: p => { const c = 1.6; return (c + 1) * p ** 3 - c * p * p; },
  spring: p => p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * Math.cos(11 * p),
  bounce: bounceOut,
};

const colour = /^#([0-9a-f]{6})$/i;
function mix(from, to, p) {
  if (typeof from === 'number' && typeof to === 'number') return lerp(from, to, p);
  const a = String(from).match(colour), b = String(to).match(colour);
  if (a && b) {
    const channel = (hex, at) => parseInt(hex.slice(at, at + 2), 16);
    return `rgb(${[0, 2, 4].map(at => Math.round(lerp(channel(a[1], at), channel(b[1], at), p))).join(' ')})`;
  }
  return p < .5 ? from : to;
}

const transforms = { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: 0, skewX: 0 };
/** A size, a place or a colour already written on the element is where its first animation starts. */
function written(element, key) {
  const value = element.style[key === 'background' ? 'backgroundColor' : key];
  if (['width', 'height', 'left', 'top'].includes(key)) return /px$/.test(value) ? parseFloat(value) : undefined;
  const channels = ['background', 'color'].includes(key) && value.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  return channels ? `#${channels.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('')}` : undefined;
}
const defaults = { ...transforms, opacity: 1, blur: 0, draw: 1, reveal: 1, width: 0, height: 0 };
function apply(element, values) {
  const style = element.style;
  if (Object.keys(values).some(key => key in transforms)) {
    const v = { ...transforms, ...values };
    style.transform = `translate(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px) rotate(${v.rotate.toFixed(3)}deg) skewX(${v.skewX.toFixed(3)}deg) scale(${(v.scale * v.scaleX).toFixed(4)},${(v.scale * v.scaleY).toFixed(4)})`;
  }
  for (const [key, value] of Object.entries(values)) {
    switch (key) {
      case 'opacity': style.opacity = value.toFixed(4); style.visibility = value <= .001 ? 'hidden' : ''; break;
      case 'blur': style.filter = value > .05 ? `blur(${value.toFixed(2)}px)` : ''; break;
      // Strokes drawn progressively: the shape needs pathLength="1".
      case 'draw': style.strokeDasharray = value >= .9999 ? '' : `${value.toFixed(4)} 2`; style.visibility = value <= .001 ? 'hidden' : ''; break;
      // Left-to-right reveal, used by marker strokes behind words.
      case 'reveal': style.backgroundSize = `${(value * 100).toFixed(2)}% 100%`; break;
      case 'width': case 'height': case 'left': case 'top': style[key] = `${value.toFixed(2)}px`; break;
      case 'clip': style.clipPath = value; break;
      default: if (!(key in transforms)) style[key] = typeof value === 'number' ? value.toFixed(4) : value;
    }
  }
}

export class Timeline {
  constructor() { this.tracks = new Map(); this.updates = []; this.sounds = []; }
  #segments(element, prop) {
    let props = this.tracks.get(element);
    if (!props) this.tracks.set(element, props = new Map());
    let list = props.get(prop);
    if (!list) props.set(prop, list = []);
    return list;
  }
  #last(element, prop) {
    const list = this.tracks.get(element)?.get(prop);
    return list?.length ? list.at(-1).to : undefined;
  }
  #add(targets, at, duration, make, ease, stagger) {
    [targets].flat(Infinity).filter(Boolean).forEach((element, index) => {
      const start = at + index * stagger;
      for (const [prop, [from, to]] of Object.entries(make(element))) {
        if (prop in transforms && element.hasAttribute('transform')) console.warn(`An animated ${prop} replaces the place given by transform="${element.getAttribute('transform')}"`);
        this.#segments(element, prop).push({ start, end: start + duration, from, to, ease: typeof ease === 'function' ? ease : eases[ease] });
      }
    });
    return this;
  }
  /** Animate to values, starting from wherever the previous animation of that property ended. */
  to(targets, at, duration, props, ease = 'out', stagger = 0) {
    return this.#add(targets, at, duration, element => Object.fromEntries(Object.entries(props).map(([key, value]) => [key, [this.#last(element, key) ?? written(element, key) ?? defaults[key] ?? value, value]])), ease, stagger);
  }
  /** Animate from values to the resting state; the element holds the first values until then. */
  from(targets, at, duration, props, ease = 'back', stagger = 0) {
    return this.#add(targets, at, duration, element => Object.fromEntries(Object.entries(props).map(([key, value]) => [key, [value, this.#last(element, key) ?? defaults[key]]])), ease, stagger);
  }
  fromTo(targets, at, duration, from, to, ease = 'out', stagger = 0) {
    return this.#add(targets, at, duration, () => Object.fromEntries(Object.keys(to).map(key => [key, [from[key] ?? defaults[key], to[key]]])), ease, stagger);
  }
  set(targets, at, props) { return this.to(targets, at, 0, props, 'linear'); }
  /** Appear with a small rise and overshoot. */
  pop(targets, at, options = {}) {
    const { duration = .5, stagger = .08, from = .6, y = 24, rotate = 0, sound = 'pop' } = options;
    const list = [targets].flat(Infinity).filter(Boolean);
    list.forEach((element, index) => { if (sound) this.sound(sound, at + index * stagger, { gain: index ? .7 : 1, step: index }); });
    this.from(list, at, duration, { scale: from, y, rotate }, 'pop', stagger);
    return this.from(list, at, Math.min(.18, duration), { opacity: 0 }, 'out', stagger);
  }
  fadeIn(targets, at, duration = .35, stagger = 0) { return this.from(targets, at, duration, { opacity: 0 }, 'out', stagger); }
  fadeOut(targets, at, duration = .3, stagger = 0) { return this.to(targets, at, duration, { opacity: 0 }, 'in', stagger); }
  draw(targets, at, duration = .5, stagger = 0, ease = 'inOut') { return this.from(targets, at, duration, { draw: 0 }, ease, stagger); }
  /** Runs on every frame: callback(time, frame index independent state only). */
  each(callback) { this.updates.push(callback); return this; }
  /** A sound effect, placed by the mixer. step raises the pitch of repeated pops. */
  sound(name, at, options = {}) { this.sounds.push({ name, at, gain: 1, step: 0, ...options }); return this; }
  seek(time) {
    for (const [element, props] of this.tracks) {
      const values = {};
      for (const [prop, list] of props) {
        let segment = list[0];
        for (const candidate of list) if (candidate.start <= time) segment = candidate;
        const span = segment.end - segment.start;
        const p = span <= 0 ? (time >= segment.start ? 1 : 0) : clamp((time - segment.start) / span);
        values[prop] = p <= 0 ? segment.from : p >= 1 ? segment.to : mix(segment.from, segment.to, segment.ease(p));
      }
      apply(element, values);
    }
    for (const callback of this.updates) callback(time);
  }
}

/** Seeded random numbers: decoration must fall in the same place on every render. */
export function random(seed = 1) {
  let state = seed * 2654435761 % 4294967296;
  return (low = 0, high = 1) => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return low + ((t ^ t >>> 14) >>> 0) / 4294967296 * (high - low);
  };
}
