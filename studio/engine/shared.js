// Scenes and gestures shared by several lessons.
import { h, s, svg, clamp, W, H } from './core.js';
import { INK, POSES, learner, assistant, reach } from './cast.js';
import { box, confetti, sun, sparkles, stroke } from './props.js';
import { icon } from './icons.js';

/** Puts a character on stage: place(ctx, learner(), x, y, scale). The returned holder can be animated. */
export function place(context, actor, x, y, scale = 1, { idle = true } = {}) {
  const holder = s('g', { css: 'transform-box:fill-box;transform-origin:50% 100%' }, s('g', { transform: `translate(${x} ${y}) scale(${scale})` }, actor.node));
  const layer = svg([0, 0, W, H], null, holder);
  context.add(layer);
  for (const arm of actor.arms ?? []) pose(context.tl, arm, 0, 0, arm.first);
  if (idle) context.tl.each(time => { if (time > context.start - 1 && time < context.end + 1) actor.idle(time); });
  return { layer, holder, actor };
}
/** Moves an arm to one of the POSES, or to a place described the same way. The hand changes shape on the way. */
export function pose(tl, arm, at, duration, name, ease = 'back') {
  const target = typeof name === 'string' ? POSES[name] : name;
  for (const [part, { rotate, ...values }] of Object.entries(reach(target))) tl.to(arm[part], at, duration, rotate === undefined ? values : { ...values, rotate: rotate * -arm.side }, ease);
  for (const [shape, node] of Object.entries(arm.held)) tl.set(node, at + duration * .4, { opacity: shape === target.shape ? 1 : 0 });
}
/** Raises the hand and waves; the wrist follows a little late, as a real one does. */
export function wave(tl, arm, at, times = 3) {
  pose(tl, arm, at, .45, 'wave');
  const { elbow, wrist } = reach(POSES.wave), swing = (part, from, start, angle) => tl.to(arm[part], start, .19, { rotate: (from + angle) * -arm.side }, 'sine');
  for (let index = 0; index <= times * 2; index++) { const last = index === times * 2, angle = last ? 0 : index % 2 ? 13 : -13; swing('elbow', elbow.rotate, at + .42 + index * .19, angle); swing('wrist', wrist.rotate, at + .47 + index * .19, angle * .7); }
}
/** The mouth follows the loudness of the voice between two moments. */
export function talk(context, actor, from, until) {
  context.tl.each(time => {
    if (time < context.start - .6 || time > context.end + .6) return;
    if (time < from || time > until) { if (actor.talking !== false) { actor.mood('smile'); actor.talking = false; } return; }
    const level = context.level(time);
    actor.talking = true;
    if (level < .07) actor.mood('smile'); else actor.speak(clamp(level * 1.25), Math.sin(time * 9) * .5);
  });
}
/** The assistant's mouth follows the voice; outside, it rests. */
export function chatter(context, bot, from, until) {
  context.tl.each(time => { if (time > context.start - 1 && time < context.end + 1) bot.idle(time, time >= from && time <= until ? clamp(context.level(time) * 1.3) : 0); });
}
/** Changes of expression at given moments: moods(ctx, bot, [[0, 'calm'], [3.2, 'sure']]). */
export function moods(context, actor, changes) {
  let current;
  context.tl.each(time => { let name = changes[0][1]; for (const [at, mood] of changes) if (time >= at) name = mood; if (name !== current) { actor.mood(name); current = name; } });
}
/** Slow camera drift, so that a still picture never freezes. */
export function drift(context, { from = 1, to = 1.035, x = 0, y = 0 } = {}) {
  context.tl.fromTo(context.camera, context.start - .5, context.end - context.start + 1, { scale: from, x: 0, y: 0 }, { scale: to, x, y }, 'linear');
}
/** Soft discs that float in the background. */
export function floats(context, items) {
  for (const [x, y, radius, colour, phase = 0] of items) {
    const node = box(x - radius, y - radius, radius * 2, radius * 2, `border-radius:50%;background:${colour}`);
    context.add(node);
    context.tl.each(time => { node.style.transform = `translate(${(Math.sin(time * .5 + phase) * 14).toFixed(1)}px,${(Math.cos(time * .42 + phase) * 18).toFixed(1)}px)`; });
  }
}
/** Small mention required by the visual strategy: rebuilt screens and invented examples say so. */
export function mention(context, text = 'Exemple fictif', { from, until } = {}) {
  const line = box(54, 1066, 900, null, `font:600 34px/42px Inter;color:${context.palette.ink};z-index:41`, text);
  context.root.append(line); context.tl.set(line, 0, { opacity: from === undefined ? .7 : 0 });
  if (from !== undefined) context.tl.to(line, from, .3, { opacity: .7 });
  if (until !== undefined) context.tl.to(line, until, .3, { opacity: 0 });
}

/** Last scene of every lesson: three things to do, then the brand. */
export function finale(context, items, { cues = ['a', 'b', 'c'] } = {}) {
  const { tl, add, cue, start, end } = context;
  const rising = sun(312, { rays: 20, colour: '#FFF3D2' });
  const halo = svg([540, 560, 1, 1], null, rising.node);
  add(halo);
  tl.from(halo, start - .3, 1.2, { y: 420, scale: .7 }, 'expo');
  tl.each(time => rising.crown.setAttribute('transform', `rotate(${(time * 7).toFixed(2)})`));
  const her = learner({ arms: true, hold: 'none' });
  const { holder } = place(context, her, 540, 545, 2.1);
  tl.from(holder, start - .1, .7, { y: 760 }, 'back');
  talk(context, her, start, end - 1.4);
  for (const arm of her.arms) { pose(tl, arm, cue('go') + .05, .45, 'cheer'); pose(tl, arm, cue('go') + 1.15, .4, 'rest', 'inOut'); }
  add(sparkles(tl, cue('go') + .2, [[150, 300, 40], [930, 270, 48], [110, 620, 28], [975, 640, 32], [300, 170, 26], [800, 150, 32]], '#fff'));
  tl.sound('chime', cue('go') + .1);

  items.forEach(([name, text], index) => {
    const node = h('div', { css: `position:absolute;left:${60 + index * 326}px;top:826px;width:308px;height:236px;border-radius:38px;background:#fff;box-shadow:0 30px 60px -26px rgb(20 33 61/.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px 18px;text-align:center` },
      icon(name, 88), h('div', { css: `font:700 40px/46px Inter;color:${INK.night}` }, text));
    add(node);
    const at = cue(cues[index]);
    tl.from(node, at - .1, .55, { y: 330, rotate: index * 6 - 6 }, 'pop').from(node, at - .1, .12, { opacity: 0 });
    tl.sound('pop', at - .05, { step: index * 2 });
  });

  closing(context);
}

/** The brand signs once the voice is over: a cream card opens over the whole picture. */
export function closing(context) {
  const { tl, end } = context;
  const sign = end - 1.75;
  const veil = box(0, 0, W, H, `background:${INK.cream};z-index:50`);
  const lockup = h('img', { src: '/brand/juvanga-lockup.svg', css: 'position:absolute;left:230px;top:470px;width:620px;z-index:51' });
  const motto = box(90, 742, 900, null, `z-index:51;text-align:center;font:600 50px/1.3 Fraunces;color:${INK.night}`, ...['Apprendre.', 'Pratiquer.', 'Progresser.'].map(word => h('span', { css: 'display:inline-block;margin:0 13px' }, word)));
  // The film says it itself, wherever it is shown: the voices are machine-made (licence of the voice model, ADR-019).
  const honest = box(90, 1236, 900, null, `z-index:51;text-align:center;font:400 36px/1.4 Inter;color:${INK.muted}`, 'Voix de synthèse · exemples fictifs');
  context.root.append(veil, lockup, motto, honest);
  tl.each(time => { const p = clamp((time - sign) / .6); veil.style.display = p > 0 ? '' : 'none'; veil.style.clipPath = p < 1 ? `circle(${((1 - (1 - p) ** 2.4) * 1150).toFixed(1)}px at 540px 640px)` : ''; });
  tl.from(lockup, sign + .18, .5, { scale: .8, opacity: 0 }, 'pop');
  tl.from([...motto.children], sign + .5, .4, { y: 34, opacity: 0 }, 'back', .16);
  tl.from(honest, sign + .9, .3, { opacity: 0 });
  tl.sound('signature', sign + .1);
}
export { confetti, stroke };
