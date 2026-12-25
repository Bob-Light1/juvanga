// Reusable set pieces. Text that carries information is at least 40 px on the 1080 px stage: about 13 px on a phone.
import { h, s, svg, random, clamp, lerp, W, H } from './core.js';
import { INK, uid } from './cast.js';

export const stroke = (d, colour = INK.night, width = 6, more = {}) => s('path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
export const drawn = (d, colour, width, more = {}) => stroke(d, colour, width, { pathLength: 1, ...more });
const star = (r, k = .3) => `M0 ${-r}L${r * k} ${-r * k}L${r} 0L${r * k} ${r * k}L0 ${r}L${-r * k} ${r * k}L${-r} 0L${-r * k} ${-r * k}Z`;

/** Absolutely placed HTML box. */
export const box = (x, y, width, height, css = '', ...children) => h('div', { css: `position:absolute;left:${x}px;top:${y}px;width:${width}px;${height === null ? '' : `height:${height}px;`}${css}` }, ...children);

/** Text with named parts: rich('jeudi à {wrong:16 h}') gives { node, marks: { wrong } }. */
export function rich(source, attrs = {}) {
  // A number never leaves its unit, nor a French sign its word, at the end of a line.
  const text = source.replace(/(\d) (?=h\b|mars|avril|FCFA|agents|\d{3})/g, '$1\u00a0').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  const marks = {};
  const nodes = [];
  for (const piece of text.split(/(\{[a-z0-9]+:[^}]*\})/i)) {
    const match = piece.match(/^\{([a-z0-9]+):([^}]*)\}$/i);
    if (match) nodes.push(marks[match[1]] = h('span.mark', match[2])); else if (piece) nodes.push(piece);
  }
  return { node: h('span', attrs, ...nodes), marks };
}
const tones = { good: '#B9E6D3', avoid: '#FFC9BC', check: '#FFE08A', info: '#C9D8FF' };
/** A marker stroke behind a named part. */
export function highlight(tl, mark, at, tone = 'good', duration = .45) {
  mark.style.backgroundImage = `linear-gradient(${tones[tone] ?? tone},${tones[tone] ?? tone})`;
  tl.from(mark, at, duration, { reveal: 0 }, 'inOut');
  tl.sound('marker', at, { gain: .8 });
  return mark;
}
/** Letters appear one after the other; the line breaks never move. Returns the end time. */
export function typing(tl, element, at, duration, { sound = true, caret = true } = {}) {
  const letters = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
  for (const text of texts) text.replaceWith(...[...text.data].map(letter => { const span = h('span', letter); letters.push(span); return span; }));
  const bar = caret && h('span', { css: 'display:inline-block;width:0;height:1em;position:relative;vertical-align:-.12em' }, h('span', { css: `position:absolute;left:2px;top:0;width:4px;height:1em;background:${INK.action};border-radius:2px` }));
  let shown = -1;
  tl.each(time => {
    const count = Math.round(clamp((time - at) / duration) * letters.length);
    if (count !== shown) {
      letters.forEach((letter, index) => { letter.style.opacity = index < count ? 1 : 0; });
      shown = count;
      if (bar) { if (count > 0 && count < letters.length) letters[count - 1].after(bar); else bar.remove(); }
    }
  });
  if (sound) for (let time = at; time < at + duration; time += .115) tl.sound('key', time, { gain: .5 });
  return at + duration;
}
/** Words rise one after the other, as an answer that streams in. */
export function streaming(tl, element, at, duration) {
  const words = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
  for (const text of texts) text.replaceWith(...text.data.split(/(\s+)/).filter(Boolean).map(word => { if (/^\s+$/.test(word)) return document.createTextNode(word); const span = h('span', { css: 'display:inline' }, word); words.push(span); return span; }));
  tl.each(time => words.forEach((word, index) => { word.style.opacity = clamp((time - at - index / words.length * duration) / .16); }));
  tl.sound('stream', at, { gain: .6, length: duration });
  return at + duration;
}

/** A paper sheet with a small shadow. */
export function paper(x, y, width, height, css = '', ...children) {
  return box(x, y, width, height, `background:#fff;border-radius:26px;box-shadow:0 3px 8px rgb(20 33 61/.08),0 26px 60px -20px rgb(20 33 61/.32);${css}`, ...children);
}
export const lines = (widths, { colour = '#D5DCEA', height = 16, gap = 20 } = {}) => widths.map(width => h('div', { css: `width:${width}%;height:${height}px;border-radius:${height}px;background:${colour};margin-bottom:${gap}px` }));

/** A rubber stamp. */
export function stamp(text, colour = INK.danger, size = 76) {
  return h('div', { css: `position:absolute;padding:${size * .16}px ${size * .42}px;border:${size * .1}px solid ${colour};border-radius:${size * .3}px;color:${colour};font:700 ${size}px/1 Inter;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;background:rgb(255 255 255/.9);transform-origin:center` },
    text);
}
export function hitStamp(tl, element, at, tilt = -9) {
  tl.fromTo(element, at, .24, { scale: 2.6, rotate: tilt - 14 }, { scale: 1, rotate: tilt }, 'in');
  tl.fromTo(element, at, .1, { opacity: 0 }, { opacity: 1 }, 'linear');
  tl.fromTo(element, at + .24, .34, { scale: .93 }, { scale: 1 }, 'spring');
  tl.sound('stamp', at + .2);
}

/** Round badge with a drawn sign: ok, no, search or ask. */
export function badge(x, y, radius, kind) {
  const colour = { ok: INK.leaf, no: INK.danger, search: INK.sunDeep, ask: INK.action }[kind];
  const paths = { ok: 'M-14 1L-4 11L15 -11', no: 'M-11 -11L11 11M11 -11L-11 11', search: 'M8 8L17 17', ask: 'M-8 -7Q-7 -16 1 -16Q10 -16 10 -8Q10 -2 2 1V6' };
  const sign = drawn(paths[kind], '#fff', 6.4);
  const node = s('g', {}, s('circle', { r: 28, fill: colour }), kind === 'search' && s('circle', { cx: -2, cy: -2, r: 11, fill: 'none', stroke: '#fff', 'stroke-width': 6 }), sign, kind === 'ask' && s('circle', { cx: 2, cy: 16, r: 3.8, fill: '#fff' }));
  const element = svg([x - radius, y - radius, radius * 2, radius * 2], [-30, -30, 60, 60], node);
  element.style.transformOrigin = 'center';
  return { element, sign };
}
export function showBadge(tl, target, at, sound) {
  tl.pop(target.element, at, { from: .2, y: 0, sound: null });
  tl.draw(target.sign, at + .12, .3);
  tl.sound(sound, at);
}

/** Magnifier drawn around (0, 0). */
export function magnifier(radius = 120) {
  const id = uid('m');
  return s('g', {}, s('defs', {}, s('radialGradient', { id, cx: .35, cy: .3, r: .9 }, s('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .5 }), s('stop', { offset: 1, 'stop-color': '#93B4FF', 'stop-opacity': .14 }))),
    stroke(`M${radius * .74} ${radius * .74}L${radius * 1.5} ${radius * 1.5}`, INK.night, radius * .3), stroke(`M${radius * .98} ${radius * .98}L${radius * 1.46} ${radius * 1.46}`, INK.sunDeep, radius * .18),
    s('circle', { r: radius, fill: `url(#${id})`, stroke: INK.night, 'stroke-width': radius * .14 }), stroke(`M${-radius * .62} ${-radius * .3}A${radius * .7} ${radius * .7} 0 0 1 ${-radius * .1} ${-radius * .68}`, '#fff', radius * .09, { opacity: .9 }));
}

/** Sun with rays; lit = number of golden rays. */
export function sun(radius = 100, { rays = 16, lit = rays, colour = INK.gold, rest = 'rgb(20 33 61/.14)', core = true } = {}) {
  const id = uid('s');
  const items = Array.from({ length: rays }, (_, index) => {
    const turn = index * 2 * Math.PI / rays;
    const at = distance => `${(Math.sin(turn) * distance).toFixed(2)} ${(-Math.cos(turn) * distance).toFixed(2)}`;
    return stroke(`M${at(radius * 1.32)}L${at(radius * 1.62)}`, index < lit ? colour : rest, radius * .13);
  });
  const crown = s('g', {}, ...items);
  const node = s('g', {}, s('defs', {}, s('radialGradient', { id, cx: '64%', cy: '22%', r: '88%' }, s('stop', { offset: 0, 'stop-color': INK.sunLight }), s('stop', { offset: .55, 'stop-color': INK.gold }), s('stop', { offset: 1, 'stop-color': INK.sunDeep }))),
    crown, core && s('circle', { r: radius, fill: `url(#${id})` }));
  return { node, crown, rays: items };
}

export function envelope(width = 260) {
  const k = width / 260;
  const flap = s('path', { d: 'M-130 -80L0 24L130 -80Z', fill: '#F3D9A0', stroke: INK.night, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  return { node: s('g', { transform: `scale(${k})` }, s('rect', { x: -130, y: -84, width: 260, height: 172, rx: 16, fill: '#FBE9C6', stroke: INK.night, 'stroke-width': 6 }), stroke('M-124 82L-30 6M124 82L30 6', INK.night, 5, { opacity: .5 }), flap), flap };
}
export function calendar(day, label, accent = INK.dawn) {
  return h('div', { css: `position:absolute;width:300px;border-radius:34px;background:#fff;box-shadow:0 26px 60px -20px rgb(20 33 61/.35);overflow:hidden;text-align:center;color:${INK.night}` },
    h('div', { css: `background:${accent};color:#fff;font:700 44px/92px Inter` }, label), h('div', { css: 'font:700 150px/210px Fraunces' }, day));
}
export function clock(radius = 110) {
  const minute = stroke(`M0 0V${-radius * .68}`, INK.night, radius * .08), hour = stroke(`M0 0V${-radius * .44}`, INK.night, radius * .11);
  const ticks = Array.from({ length: 12 }, (_, index) => s('g', { transform: `rotate(${index * 30})` }, stroke(`M0 ${-radius * .86}V${-radius * .76}`, INK.muted, radius * .05)));
  return { node: s('g', {}, s('circle', { r: radius, fill: '#fff', stroke: INK.night, 'stroke-width': radius * .1 }), ...ticks, hour, minute, s('circle', { r: radius * .08, fill: INK.dawn })), minute, hour };
}
export function padlock(size = 160, colour = INK.gold) {
  const shackle = stroke('M-34 -8V-34A34 34 0 0 1 34 -34V-8', INK.night, 15);
  return { node: s('g', { transform: `scale(${size / 160})` }, shackle, s('rect', { x: -58, y: -14, width: 116, height: 92, rx: 20, fill: colour, stroke: INK.night, 'stroke-width': 7 }), s('circle', { cy: 24, r: 11, fill: INK.night }), stroke('M0 28V48', INK.night, 9)), shackle };
}
export function toggle(width = 300, on = true) {
  const height = width * .54;
  const track = h('div', { css: `position:absolute;width:${width}px;height:${height}px;border-radius:${height}px;background:${on ? INK.action : '#A9B2C4'};box-shadow:inset 0 6px 14px rgb(20 33 61/.25)` });
  const knob = h('div', { css: `position:absolute;left:${height * .08}px;top:${height * .08}px;width:${height * .84}px;height:${height * .84}px;border-radius:50%;background:#fff;box-shadow:0 8px 18px rgb(20 33 61/.35)` });
  track.append(knob);
  return { node: track, knob, travel: width - height };
}
/** A fingertip that presses. */
export function finger(skin = INK.skin) {
  const node = s('g', {}, s('circle', { r: 46, fill: INK.gold, opacity: 0 }), s('path', { d: 'M-24 14C-26 -18 -14 -30 0 -30C14 -30 26 -18 24 14L34 150L-34 150Z', fill: skin }), s('path', { d: 'M-13 -2C-14 -18 -8 -23 0 -23C8 -23 14 -18 13 -2C9 6 -9 6 -13 -2Z', fill: '#E9BFA0', opacity: .9 }), s('path', { d: 'M-40 128H40V330H-40Z', fill: INK.night }), s('path', { d: 'M-41 128H41V146H-41Z', fill: '#fff' }));
  return { node, halo: node.firstChild };
}
export function tap(tl, target, at) {
  tl.to(target.element, at - .12, .12, { scale: .9 }, 'in').to(target.element, at, .25, { scale: 1 }, 'back');
  tl.fromTo(target.halo, at, .5, { scale: .4, opacity: .55 }, { scale: 2.1, opacity: 0 }, 'out');
  tl.sound('tap', at);
}

/** A tablet-like phone, big enough for its text to be read on a real phone. */
export function phone(x, y, width, height, { title = 'Assistant', dark = false } = {}) {
  const screen = h('div', { css: 'position:absolute;inset:16px;border-radius:52px;background:#fff;overflow:hidden' });
  const header = h('div', { css: `position:absolute;left:0;right:0;top:0;height:112px;display:flex;align-items:center;justify-content:space-between;padding:14px 34px 0;border-bottom:3px solid #EDF1F8;background:#fff;z-index:2` },
    svg0(44, 40, stroke('M4 8H40M4 20H40M4 32H28', INK.night, 5)), h('div', { css: `text-align:center;font:600 34px/38px Inter;color:${INK.night}` }, title, h('div', { css: `font:400 25px/30px Inter;color:${INK.muted}` }, 'écran reconstitué')), svg0(44, 44, stroke('M24 6H12A6 6 0 0 0 6 12V32A6 6 0 0 0 12 38H32A6 6 0 0 0 38 32V20M20 24L38 6', INK.night, 5)));
  const feed = h('div', { css: 'position:absolute;left:0;right:0;top:112px;padding:30px 30px 0' });
  const composerText = h('div', { css: `flex:1;font:400 38px/50px Inter;color:${INK.night};padding:8px 0` });
  const send = h('div', { css: `width:76px;height:76px;border-radius:50%;background:${INK.action};flex:none;display:grid;place-items:center;align-self:flex-end` }, svg0(40, 40, stroke('M20 34V7M8 18L20 6L32 18', '#fff', 6)));
  const composer = h('div', { css: 'position:absolute;left:24px;right:24px;bottom:26px;min-height:108px;border-radius:54px;background:#F1F4FA;display:flex;gap:20px;align-items:center;padding:16px 18px 16px 30px;z-index:2' },
    svg0(40, 76, stroke('M20 24V52M6 38H34', INK.muted, 6)), composerText, send);
  screen.append(feed, header, composer);
  const node = box(x, y, width, height, `border-radius:68px;background:${dark ? '#050B18' : INK.night};box-shadow:0 40px 90px -30px rgb(20 33 61/.55),inset 0 0 0 4px rgb(255 255 255/.12)`, screen);
  return { node, screen, header, feed, composer, composerText, send };
}
function svg0(width, height, ...children) { return s('svg', { width, height, viewBox: `0 0 ${width} ${height}`, css: 'flex:none;overflow:visible' }, ...children); }
export { svg0 };

export function bubble(text, who = 'user', css = '') {
  const content = rich(text);
  const styles = who === 'user' ? `background:${INK.action};color:#fff;border-bottom-right-radius:12px;margin-left:auto` : who === 'second' ? `background:${INK.mint};color:${INK.night};border-bottom-left-radius:12px` : `background:#EEF2F9;color:${INK.night};border-bottom-left-radius:12px`;
  return { node: h('div', { css: `width:fit-content;max-width:92%;padding:24px 32px;border-radius:40px;font:400 40px/54px Inter;margin-bottom:26px;white-space:pre-line;${styles};${css}` }, content.node), text: content.node, marks: content.marks };
}
/** Three thinking dots. */
export function dots(tl, at, until) {
  const items = [0, 1, 2].map(() => h('span', { css: `display:inline-block;width:18px;height:18px;border-radius:50%;background:${INK.muted};margin-right:12px` }));
  const node = h('div', { css: 'position:absolute;padding:24px 32px 24px;border-radius:40px;background:#EEF2F9;width:fit-content' }, ...items);
  tl.each(time => {
    node.style.display = time >= at && time < until ? '' : 'none';
    items.forEach((item, index) => { item.style.opacity = .3 + .7 * Math.max(0, Math.sin((time - at) * 7 - index * .9)); });
  });
  return node;
}

/** Small celebration: pieces fall with their own rhythm. */
export function confetti(tl, at, { count = 70, seed = 4, duration = 3.4, origin = null } = {}) {
  const chance = random(seed), palette = [INK.gold, INK.action, INK.leaf, INK.dawn, INK.sky];
  const layer = svg([0, 0, W, H], null);
  const pieces = Array.from({ length: count }, (_, index) => {
    const size = chance(12, 26), node = index % 3 ? s('rect', { x: -size / 2, y: -size / 4, width: size, height: size / 2, rx: 3, fill: palette[index % 5] }) : s('circle', { r: size / 3, fill: palette[index % 5] });
    layer.append(node);
    return { node, x: origin ? origin[0] : chance(0, W), y: origin ? origin[1] : chance(-260, -20), vx: origin ? chance(-520, 520) : chance(-50, 50), vy: origin ? chance(-1250, -420) : chance(180, 420), spin: chance(-420, 420), sway: chance(1.5, 4), delay: origin ? 0 : chance(0, .8) };
  });
  tl.each(time => {
    const age = time - at;
    layer.style.display = age > 0 && age < duration ? '' : 'none';
    if (age <= 0 || age >= duration) return;
    for (const piece of pieces) {
      const t = Math.max(0, age - piece.delay);
      const y = piece.y + piece.vy * t + (origin ? 900 : 130) * t * t, x = piece.x + piece.vx * t + Math.sin(t * piece.sway * 2) * 22;
      piece.node.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(piece.spin * t).toFixed(1)}) scale(1 ${Math.cos(t * piece.sway * 3).toFixed(2)})`);
      piece.node.setAttribute('opacity', clamp((duration - age) / .6));
    }
  });
  tl.sound('cheer', at);
  return layer;
}
export function sparkles(tl, at, points, colour = INK.gold) {
  const layer = svg([0, 0, W, H], null);
  points.forEach(([x, y, size = 26], index) => {
    const node = s('path', { d: star(size), fill: colour, css: 'transform-box:fill-box;transform-origin:center' });
    layer.append(s('g', { transform: `translate(${x} ${y})` }, node));
    tl.fromTo(node, at + index * .09, .35, { scale: 0, rotate: -40 }, { scale: 1, rotate: 0 }, 'pop').to(node, at + .6 + index * .09, .5, { scale: 0, rotate: 60 }, 'in');
  });
  return layer;
}

/** Curved arrow drawn from one point to another. */
export function arrow(from, to, bend = 60, colour = INK.night, width = 8) {
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2 - (y2 - y1) / Math.hypot(x2 - x1, y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) / Math.hypot(x2 - x1, y2 - y1) * bend;
  const angle = Math.atan2(y2 - my, x2 - mx), head = width * 3.2;
  const path = drawn(`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, colour, width);
  const tip = drawn(`M${x2 - Math.cos(angle - .55) * head} ${y2 - Math.sin(angle - .55) * head}L${x2} ${y2}L${x2 - Math.cos(angle + .55) * head} ${y2 - Math.sin(angle + .55) * head}`, colour, width);
  return { nodes: [path, tip], show(tl, at, duration = .5) { tl.draw(path, at, duration); tl.draw(tip, at + duration * .85, .2); tl.sound('swish', at, { gain: .5 }); } };
}

/** Woven border inspired by the geometric cloths of the Grassfields, simplified to plain lozenges and lines. */
export function weave(y, colour, opacity = .16, height = 72) {
  const id = uid('w');
  return svg([0, y, W, height], null, s('defs', {}, s('pattern', { id, width: 72, height: 72, patternUnits: 'userSpaceOnUse' },
    stroke('M0 36L36 0L72 36L36 72Z', colour, 5), s('path', { d: 'M36 22L50 36L36 50L22 36Z', fill: colour }), stroke('M0 4H14M58 4H72M0 68H14M58 68H72', colour, 5))),
  s('rect', { width: W, height, fill: `url(#${id})`, opacity }));
}
/** Hills, palms and office blocks of a warm city by the water. */
export function skyline(y, { back = '#DCE6FF', front = '#C5D5FF', ground = '#B4C8FB' } = {}) {
  const palm = (x, height, lean) => s('g', { transform: `translate(${x} 0)` }, stroke(`M0 0Q${lean * .4} ${-height * .6} ${lean} ${-height}`, ground, 12),
    ...[-160, -125, -90, -55, -20].map(angle => { const a = angle * Math.PI / 180; return s('path', { d: `M${lean} ${-height}Q${lean + Math.cos(a) * 46} ${-height + Math.sin(a) * 46 - 16} ${lean + Math.cos(a) * 84} ${-height + Math.sin(a) * 60 + 22}Q${lean + Math.cos(a) * 40} ${-height + Math.sin(a) * 30 + 6} ${lean} ${-height}Z`, fill: ground }); }));
  const block = (x, width, height, colour, rows) => s('g', {}, s('rect', { x, y: -height, width, height: height + 4, rx: 10, fill: colour }),
    ...Array.from({ length: rows }, (_, row) => Array.from({ length: Math.floor((width - 24) / 34) }, (_, column) => s('rect', { x: x + 18 + column * 34, y: -height + 22 + row * 42, width: 16, height: 22, rx: 4, fill: '#fff', opacity: .55 }))).flat());
  return svg([0, y, W, 10], null, s('path', { d: 'M0 0V-90Q180 -190 380 -120T760 -150T1080 -96V0Z', fill: back }),
    block(90, 120, 250, front, 5), block(226, 96, 180, front, 3), block(690, 140, 300, front, 6), block(846, 104, 210, front, 4), palm(400, 170, 26), palm(640, 130, -20), palm(1010, 190, -30), s('rect', { x: 0, y: -8, width: W, height: 12, fill: ground }));
}

export const title = (text, x, y, width, size = 92, css = '') => box(x, y, width, null, `font:700 ${size}px/1.08 Fraunces;letter-spacing:-.01em;color:${INK.night};${css}`, text);
export const label = (text, css = '') => h('div', { css: `position:absolute;white-space:nowrap;padding:16px 32px;border-radius:60px;font:700 42px/1.2 Inter;background:${INK.night};color:#fff;${css}` }, text);
export { lerp };
