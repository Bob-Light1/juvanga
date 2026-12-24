// Assembles a lesson: scenes, transitions, captions and the shared frame around them.
import { h, s, svg, Timeline, clamp, lerp, W, H } from './core.js';
import { INK } from './cast.js';
import { sun, stroke } from './props.js';
export { parseLine } from './script-parser.js';

const PALETTES = {
  cream: { bg: INK.cream, ink: INK.night, faint: 'rgb(20 33 61/.34)', hot: INK.action, chip: '#fff' },
  white: { bg: '#FFFFFF', ink: INK.night, faint: 'rgb(20 33 61/.32)', hot: INK.action, chip: '#F1F4FA' },
  sky: { bg: '#E3EBFF', ink: INK.night, faint: 'rgb(20 33 61/.36)', hot: INK.action, chip: '#fff' },
  mint: { bg: '#DDF1E8', ink: INK.night, faint: 'rgb(20 33 61/.36)', hot: '#17624A', chip: '#fff' },
  blush: { bg: '#FFE7DB', ink: INK.night, faint: 'rgb(20 33 61/.36)', hot: '#B23B00', chip: '#fff' },
  gold: { bg: INK.gold, ink: INK.night, faint: 'rgb(20 33 61/.42)', hot: '#14213D', chip: '#FFE9B4' },
  night: { bg: INK.night, ink: '#FFFFFF', faint: 'rgb(255 255 255/.42)', hot: INK.gold, chip: 'rgb(255 255 255/.1)' },
  action: { bg: '#1D4ED8', ink: '#FFFFFF', faint: 'rgb(255 255 255/.5)', hot: '#FFE08A', chip: 'rgb(255 255 255/.14)' },
};

/** Two-line captions that follow the voice: spoken words at full strength, the current one coloured. */
function captions(tl, phrases, paletteAt) {
  const layer = h('div', { css: `position:absolute;left:50px;top:1112px;width:980px;height:190px;display:grid;place-items:center;text-align:center;font:600 47px/64px Inter;z-index:60` });
  const blocks = phrases.map(phrase => {
    const words = phrase.words.map(word => h('span', { css: 'padding:2px 0;border-radius:12px' }, word.shown));
    const node = h('div', { css: 'position:absolute;width:100%;text-wrap:balance' }, words.flatMap((word, index) => index ? [' ', word] : [word]));
    layer.append(node);
    return { ...phrase, node, spans: words };
  });
  tl.each(time => {
    const colours = paletteAt(time);
    for (const block of blocks) {
      const visible = time >= block.start - .06 && time < block.end;
      block.node.style.display = visible ? '' : 'none';
      if (!visible) continue;
      const enter = clamp((time - block.start + .06) / .16);
      block.node.style.opacity = enter;
      block.node.style.transform = `translateY(${((1 - enter) * 14).toFixed(1)}px)`;
      block.words.forEach((word, index) => {
        const now = time >= word.start - .03 && time < (block.words[index + 1]?.start ?? word.end + .2) - .03;
        block.spans[index].style.color = now ? colours.hot : time >= word.start ? colours.ink : colours.faint;
      });
    }
  });
  return layer;
}

const strongEnd = text => /[.!?…](?:\u00a0?»)?$/.test(text), softEnd = text => /[,;:]$/.test(text);
const weak = /^(?:le|la|les|un|une|des|de|du|à|au|aux|et|ou|en|dans|sur|pour|par|avec|sans|ce|cet|cette|ces|votre|vos|qui|que|ne|se|si|plus|très|bien|il|elle|on|vous|nous|est|a|pas|deux|trois)$/i;
/** Splits the timed words into caption phrases of at most two comfortable lines, cut where the sense allows it. */
export function phrasesOf(lines) {
  const phrases = [];
  for (const { words } of lines) {
    const best = [0], cut = [0];
    for (let end = 1; end <= words.length; end++) {
      best[end] = Infinity;
      const last = words[end - 1].shown;
      for (let from = end - 1; from >= 0; from--) {
        const size = words.slice(from, end).map(word => word.shown).join(' ').length;
        if (size > 58 && end - from > 1) break;
        const whole = strongEnd(last) && (!from || strongEnd(words[from - 1].shown));
        let cost = best[from] + 10;
        if (end < words.length) cost += strongEnd(last) ? 0 : softEnd(last) ? 9 : weak.test(last) ? 70 : 28;
        if (size < 20 && !whole) cost += (20 - size) * 2.4;
        if (size > 46) cost += (size - 46) * 1.4;
        cost += words.slice(from, end - 1).filter(word => strongEnd(word.shown)).length * 26;
        if (cost < best[end]) { best[end] = cost; cut[end] = from; }
      }
    }
    const line = [];
    for (let end = words.length; end > 0; end = cut[end]) line.unshift({ words: words.slice(cut[end], end) });
    phrases.push(...line);
  }
  phrases.forEach((phrase, index) => {
    phrase.start = phrase.words[0].start;
    const next = phrases[index + 1]?.words[0].start ?? Infinity, last = phrase.words.at(-1).end;
    phrase.end = next - last < 1.1 ? next - .06 : last + .55;
  });
  return phrases;
}

/**
 * Builds the stage. `timing` comes from the voice step: { duration, scenes: [{ id, start, end, cues, lines }], level: [...] }.
 */
export function mountLesson(lesson, timing, stage) {
  const tl = new Timeline();
  const level = time => { const at = time * timing.levelRate, index = Math.floor(at); return lerp(timing.level[index] ?? 0, timing.level[index + 1] ?? 0, at - index); };
  const scenes = lesson.scenes.map((definition, index) => {
    const slot = timing.scenes[index];
    if (slot.id !== definition.id) throw new Error(`Timing out of date for scene ${definition.id}`);
    const palette = PALETTES[definition.palette ?? 'cream'];
    const root = h('div', { css: `position:absolute;inset:0;overflow:hidden;background:${palette.bg};z-index:${index + 1}` });
    const camera = h('div', { css: 'position:absolute;inset:0;transform-origin:540px 600px' });
    root.append(camera); stage.append(root);
    const cue = (name, offset = 0) => {
      if (!(name in slot.cues)) throw new Error(`Scene ${definition.id}: no cue ${name}`);
      return slot.cues[name] + offset;
    };
    const context = { root, camera, tl, cue, start: slot.start, end: slot.end, palette, level, add: (...nodes) => { camera.append(...nodes.flat(Infinity).filter(Boolean)); return nodes[0]; }, lesson };
    definition.build(context);
    // Captions always keep a quiet floor of their own, whatever moves behind it.
    root.append(h('div', { css: `position:absolute;left:0;right:0;top:1062px;bottom:0;z-index:40;background:linear-gradient(180deg,transparent,${palette.bg} 44px)` }));
    return { ...slot, definition, palette, root, camera, enter: definition.enter ?? 'sun' };
  });

  // Transitions: the incoming scene covers the outgoing one.
  const lead = .42;
  scenes.forEach((scene, index) => {
    if (!index) return;
    const previous = scenes[index - 1], at = scene.start - lead, span = .62;
    const [cx, cy] = scene.definition.from ?? [540, 610];
    if (scene.enter === 'sun') {
      const ring = h('div', { css: `position:absolute;inset:0;background:${scene.palette.bg === INK.gold ? INK.dawn : INK.gold};z-index:${index + 1}` });
      stage.insertBefore(ring, scene.root);
      tl.each(time => {
        const outer = clamp((time - at) / span), inner = clamp((time - at - .1) / span);
        const radius = p => (1 - (1 - p) ** 2.2) * 1240;
        ring.style.display = outer > 0 && inner < 1 ? '' : 'none';
        ring.style.clipPath = `circle(${radius(outer).toFixed(1)}px at ${cx}px ${cy}px)`;
        scene.root.style.clipPath = inner < 1 ? `circle(${radius(inner).toFixed(1)}px at ${cx}px ${cy}px)` : '';
      });
      tl.sound('sweep', at);
    } else if (scene.enter === 'slide') {
      tl.fromTo(scene.root, at, span, { x: W }, { x: 0 }, 'inOut').to(previous.root, at, span, { x: -W * .32 }, 'inOut');
      tl.sound('swish', at);
    } else if (scene.enter === 'rise') {
      tl.fromTo(scene.root, at, span, { y: H }, { y: 0 }, 'inOut').to(previous.root, at, span, { y: -H * .22 }, 'inOut');
      tl.sound('swish', at);
    }
  });
  tl.each(time => scenes.forEach((scene, index) => {
    const from = index ? scene.start - lead : -1, until = index === scenes.length - 1 ? Infinity : scenes[index + 1].start + .35;
    scene.root.style.display = time >= from && time < until ? '' : 'none';
  }));

  const paletteAt = time => { let palette = scenes[0].palette; for (const [index, scene] of scenes.entries()) if (!index || time >= scene.start - .12) palette = scene.palette; return palette; };
  stage.append(captions(tl, phrasesOf(timing.scenes.flatMap(scene => scene.lines)), paletteAt));

  // Quiet frame: lesson name on the left, the course sun with one golden ray per lesson reached on the right.
  const name = h('div', { css: 'position:absolute;left:54px;top:44px;font:600 34px/48px Inter;z-index:61;display:flex;gap:18px;align-items:center' }, h('span', `Leçon ${lesson.number}`), h('span', { css: 'width:9px;height:9px;border-radius:50%;background:currentColor;opacity:.5' }), h('span', { css: 'opacity:.72;font-weight:400' }, lesson.short));
  const small = sun(16, { rays: 8, lit: lesson.number, rest: 'currentColor' });
  small.rays.forEach((ray, index) => { if (index >= lesson.number) ray.setAttribute('opacity', .28); });
  const mark = svg([956, 26, 84, 84], [-42, -42, 84, 84], s('circle', { r: 40, class: 'chip' }), small.node);
  mark.style.zIndex = 61;
  stage.append(name, mark);
  tl.each(time => { const { ink, chip } = paletteAt(time), leaving = clamp((timing.duration - 1.6 - time) / .25); name.style.color = ink; mark.style.color = ink; mark.firstChild.setAttribute('fill', chip); name.style.opacity = mark.style.opacity = leaving; });

  tl.sounds.sort((a, b) => a.at - b.at);
  return { tl, duration: timing.duration, sounds: tl.sounds, scenes: scenes.map(({ id, start, end }) => ({ id, start, end })) };
}

/** Closing card shared by every lesson: brand symbol, tagline and the sun rising. */
export function signature(context, at) {
  const { tl, add } = context;
  const rising = sun(170, { rays: 16 });
  const back = add(svg([540, 1010, 1, 1], null, rising.node));
  tl.from(back, at, 1.1, { y: 420 }, 'expo');
  tl.each(time => rising.crown.setAttribute('transform', `rotate(${(time * 6).toFixed(2)})`));
  return back;
}
export { stroke };
