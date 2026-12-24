import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, POSES, learner, assistant } from '../engine/cast.js';
import { badge, box, bubble, dots, drawn, highlight, hitStamp, label, lines, paper, phone, showBadge, sparkles, stamp, streaming, stroke, title, typing, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place, pose } from '../engine/shared.js';

export const scenes = {
  hook(context) {
    const { tl, cue, add, start } = context;
    add(weave(110, '#fff', .06));
    const device = phone(130, 132, 820, 936); add(device.node); device.composer.style.display = 'none';
    tl.from(device.node, start, .7, { y: 1100, rotate: 5 }, 'back'); tl.sound('swish', start + .05);
    const ask = bubble('Combien d’agents travaillent à l’Office fictif des archives du Littoral ?', 'user', 'font-size:43px;line-height:58px'); device.feed.append(ask.node);
    tl.from(ask.node, cue('q') - .15, .4, { y: 120, opacity: 0, scale: .85 }, 'back'); tl.sound('send', cue('q') - .15);
    const think = dots(tl, cue('a') - .7, cue('a') - .05); think.style.top = '262px'; think.style.left = '30px'; device.feed.append(think);
    const reply = bubble('{n:Environ 45 agents}, répartis en trois services : {s:courrier, personnel et logistique}.', 'bot', 'font-size:43px;line-height:60px'); device.feed.append(reply.node);
    tl.from(reply.node, cue('a') - .08, .3, { y: 40, opacity: 0 }); streaming(tl, reply.text, cue('a'), 2.6); tl.sound('receive', cue('a') - .08);
    const bot = assistant(); const { holder } = place(context, bot, 742, 938, .84, { idle: false });
    tl.from(holder, cue('a') - .2, .55, { y: 360, scale: .4 }, 'pop');
    moods(context, bot, [[0, 'happy'], [cue('a') + 2.9, 'sure'], [cue('none') + .35, 'wide'], [cue('none') + 1.5, 'sorry']]); chatter(context, bot, cue('a'), cue('a') + 4.4);
    add(sparkles(tl, cue('a') + 3.2, [[566, 860, 34], [930, 812, 38], [540, 1002, 26]]));
    highlight(tl, reply.marks.n, cue('none') - .1, 'avoid'); highlight(tl, reply.marks.s, cue('none') + .15, 'avoid', .6);
    const seal = stamp('N’existe pas', INK.danger, 84); seal.style.left = '205px'; seal.style.top = '650px'; add(seal); hitStamp(tl, seal, cue('none') + .5, -8);
  },

  predict(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[130, 230, 150, '#fff', 0], [1000, 940, 200, '#C9D8FF', 2]]);
    // Not a person who remembers.
    const her = learner({ hold: 'notebook' }), first = place(context, her, 280, 590, 1.9), bot = assistant(), second = place(context, bot, 790, 640, 1.5);
    tl.from(first.holder, start - .2, .6, { x: -520 }, 'back').from(second.holder, start - .1, .6, { x: 520 }, 'back');
    const differs = title('≠', 440, 500, 200, 190, `text-align:center;font-family:Inter;color:${INK.action}`); add(differs); tl.pop(differs, cue('person') - .05, { from: 0, rotate: -120, y: 0 });
    const move = cue('texts') - .35;
    tl.to([first.holder, differs], move, .45, { x: -900 }, 'in').to(second.holder, move + .05, .6, { x: -250, y: -300, scale: .62 }, 'inOut');
    // Thousands of pages flow into it.
    const flow = svg([0, 0, W, H], null); add(flow);
    const pages = Array.from({ length: 26 }, (_, index) => { const node = s('g', {}, s('rect', { x: -34, y: -44, width: 68, height: 88, rx: 9, fill: '#fff', stroke: '#B9C9F2', 'stroke-width': 3 }), stroke('M-20 -22H20M-20 -4H14M-20 14H20', '#93A9DC', 5)); flow.append(node); return { node, turn: index * 2.399, delay: index * .075 }; });
    tl.each(time => pages.forEach(({ node, turn, delay }) => {
      const p = clamp((time - cue('texts') + .2 - delay) / 1.1), e = p * p, radius = 760 * (1 - e) + 10;
      node.style.display = p > 0 && p < 1 ? '' : 'none';
      node.setAttribute('transform', `translate(${(540 + Math.cos(turn) * radius).toFixed(1)} ${(360 + Math.sin(turn) * radius * .8).toFixed(1)}) rotate(${(turn * 57 + p * 200).toFixed(1)}) scale(${(1.15 - e * .85).toFixed(3)})`);
    }));
    [0, .3, .6, .9, 1.2].forEach((at, index) => tl.sound('paper', cue('texts') + at, { gain: .5, step: index }));
    moods(context, bot, [[0, 'calm'], [cue('texts'), 'wide'], [cue('words'), 'calm'], [cue('bars') + 1, 'happy']]);
    // Word after word, the likeliest one wins.
    const card = paper(70, 640, 940, 410, 'padding:38px 50px'); add(card); tl.from(card, cue('words') - .25, .55, { y: 520 }, 'back');
    const sentence = ['Le', 'bureau', 'ouvre', 'à'].map(word => h('span', { css: 'display:inline-block;margin-right:16px' }, word));
    const slot = h('span', { css: `display:inline-block;min-width:150px;height:66px;border-bottom:6px dashed ${INK.action};vertical-align:bottom;position:relative` });
    const chosen = h('span', { css: `position:absolute;left:14px;top:0;color:${INK.action};font-weight:700;white-space:nowrap` }, '8 h'); slot.append(chosen);
    card.append(h('div', { css: 'font:600 56px/66px Inter;margin-bottom:30px' }, sentence, slot));
    tl.from(sentence, cue('words'), .3, { y: 26, opacity: 0 }, 'back', .22); [0, .22, .44, .66].forEach((at, index) => tl.sound('tickup', cue('words') + at, { step: index, gain: .7 }));
    [['8 h', 470, INK.action], ['7 h 30', 300, '#93B4FF'], ['9 h', 190, '#93B4FF']].forEach(([name, width, colour], index) => {
      const bar = h('div', { css: `width:${width}px;height:46px;border-radius:14px;background:${colour};transform-origin:0 50%` });
      card.append(h('div', { css: 'display:flex;align-items:center;gap:24px;margin-bottom:20px' }, h('div', { css: `width:150px;font:600 40px/46px Inter;color:${index ? INK.muted : INK.night}` }, name), bar));
      tl.from(bar, cue('bars') + index * .12, .7, { scaleX: 0 }, 'expo');
    });
    tl.sound('rise', cue('bars'));
    tl.from(chosen, cue('bars') + 1.15, .45, { y: 120, scale: .5, opacity: 0 }, 'pop'); tl.sound('success', cue('bars') + 1.2, { gain: .7 });
  },

  false(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[980, 260, 160, '#fff', 0], [90, 900, 190, '#FFD3BF', 2]]);
    const bot = assistant(), { holder } = place(context, bot, 540, 470, 1.75);
    tl.from(holder, start - .2, .6, { y: 700 }, 'back');
    moods(context, bot, [[0, 'happy'], [cue('same') - .1, 'sure']]); chatter(context, bot, cue('fast'), cue('false') + 1);
    // Speed lines, then answers that come out right and wrong with the same smile.
    const speed = svg([0, 0, W, H], null, ...[[60, 330, 190], [30, 440, 150], [70, 560, 200], [830, 350, 190], [890, 470, 150], [820, 590, 200]].map(([x, y, length]) => drawn(`M${x} ${y}h${length}`, INK.dawn, 13))); add(speed);
    tl.draw([...speed.children], cue('fast'), .3, .05).fadeOut(speed, cue('fast') + .9, .3); tl.sound('swish', cue('fast'));
    const chips = [['8 h', 'ok', 96, 720], ['Douala', 'ok', 402, 790], ['45 agents', 'no', 700, 720]].map(([text, kind, x, y], index) => {
      const chip = h('div', { css: `position:absolute;left:${x}px;top:${y}px;padding:24px 38px;border-radius:34px;background:#fff;box-shadow:0 22px 44px -20px rgb(20 33 61/.45);font:700 48px/56px Inter;white-space:nowrap` }, text); add(chip);
      tl.from(chip, cue('fast') + .25 + index * .22, .5, { x: 540 - x - 120, y: 470 - y, scale: .2, opacity: 0 }, 'back'); tl.sound('pop', cue('fast') + .25 + index * .22, { step: index });
      return { chip, x, y };
    });
    const no = badge(1016, 700, 50, 'no'); add(no.element); showBadge(tl, no, cue('false') + .1, 'wrong');
    tl.to(chips[2].chip, cue('false'), .3, { rotate: -5, scale: 1.12, background: '#FFC9BC' }, 'back');
    tl.to([...chips.map(item => item.chip), no.element], cue('name') - .35, .35, { y: 420, opacity: 0 }, 'in', .04);
    const word = title('hallucination', 40, 850, 1000, 128, `text-align:center;color:${INK.danger}`), first = box(0, 780, W, null, 'text-align:center;font:600 46px Inter', 'On appelle cela une'); add(word, first);
    const letters = [...word.textContent].map(letter => h('span', { css: 'display:inline-block' }, letter)); word.replaceChildren(...letters);
    tl.from(first, cue('name') - .1, .3, { opacity: 0, y: 20 }).from(letters, cue('name') + .25, .45, { y: 110, opacity: 0, rotate: 20 }, 'back', .035); tl.sound('shimmer', cue('name') + .2);
    tl.each(time => letters.forEach((letter, index) => { if (time > cue('name') + 1.3) letter.style.transform = `translateY(${(Math.sin(time * 4 + index * .6) * 6).toFixed(1)}px)`; }));
  },

  sort(context) {
    const { tl, cue, add } = context;
    const bins = [['good', 'Utile', INK.leaf, '#CFEBDD', 'ok'], ['check', 'À vérifier', '#A35F00', '#FFE7A8', 'search'], ['avoid', 'À éviter', INK.danger, '#FFD0C4', 'no']];
    const items = { good: [['pen', 'Premier jet'], ['repeat', 'Reformuler'], ['doc', 'Résumer votre texte']], check: [['hash', 'Un calcul'], ['calendar', 'Une date'], ['law', 'Article de loi']], avoid: [['person', 'Une sanction'], ['lock', 'Données confidentielles']] };
    bins.forEach(([name, text, ink, colour, kind], row) => {
      const y = 126 + row * 312, at = cue(name);
      const tray = box(50, y, 980, 288, `border-radius:46px;background:${colour}`); add(tray);
      const head = h('div', { css: `position:absolute;left:104px;top:26px;font:700 50px/58px Inter;color:${ink}` }, text); tray.append(head);
      const sign = badge(106, y + 54, 36, kind); add(sign.element);
      tl.from(tray, context.start + .15 + row * .12, .5, { y: 90, opacity: 0, scale: .94 }, 'back'); tl.from(head, cue(`${name}bin`) - .1, .35, { opacity: 0, x: -30 }, 'back'); showBadge(tl, sign, cue(`${name}bin`) - .05, ['success', 'doubt', 'wrong'][row]);
      const wide = items[name].length === 2 ? 446 : 296;
      items[name].forEach(([sign2, text2], index) => {
        const card = h('div', { css: `position:absolute;left:${34 + index * (wide + 20)}px;top:104px;width:${wide}px;height:158px;border-radius:30px;background:#fff;box-shadow:0 14px 28px -16px rgb(20 33 61/.4);display:flex;flex-direction:${wide > 300 ? 'row' : 'column'};gap:${wide > 300 ? 22 : 4}px;align-items:center;justify-content:center;padding:6px 8px;text-align:center;font:600 ${wide > 300 ? 42 : 38}px/${wide > 300 ? 48 : 41}px Inter` }, icon(sign2, wide > 300 ? 66 : 56), text2);
        tray.append(card);
        const when = at + .05 + index * .75; tl.from(card, when, .55, { x: 1080 - index * 200, rotate: 26, y: -60 }, 'back'); tl.sound('paper', when, { step: index });
      });
    });
  },

  rule(context) {
    const { tl, cue, add, start } = context;
    const plate = box(60, 150, 960, 900, 'border-radius:60px;background:#F1F4FA'); add(plate); tl.from(plate, start - .1, .4, { scale: .95, opacity: 0 });
    const rows = [['Un titre de note', 1, 'pen'], ['Un montant', 2, 'coins'], ['Article de loi', 3, 'law']];
    const heads = [box(104, 210, 480, null, 'font:700 42px/50px Inter', 'Une erreur coûte…'), box(620, 210, 370, null, 'font:700 42px/50px Inter', '… je vérifie')]; add(heads);
    tl.from(heads[0], start + .3, .35, { opacity: 0, y: 20 }).from(heads[1], cue('more') - .1, .35, { opacity: 0, y: 20 });
    rows.forEach(([text, weight, sign], index) => {
      const y = 330 + index * 236, enters = start + .45 + index * .2, at = cue('up') + .3 + index * .45;
      const chip = paper(96, y, 470, 196, 'display:flex;flex-direction:column;justify-content:center;gap:16px;padding:0 34px;border-radius:36px', h('div', { css: 'display:flex;align-items:center;gap:18px;font:700 40px/46px Inter' }, icon(sign, 62), text), h('div', { css: 'height:26px;border-radius:26px;background:#E3E8F2;overflow:hidden' }, h('div', { css: `width:${weight * 33.4}%;height:100%;border-radius:26px;background:${['#F5B82E', '#EE8A2B', INK.danger][index]};transform-origin:0 50%` }))); add(chip);
      tl.from(chip, enters, .45, { x: -620 }, 'back').from(chip.lastChild.firstChild, at + .1, .5, { scaleX: 0 }, 'back'); tl.sound('tap', enters + .1, { step: index }); tl.sound('rise', at, { step: index * 3, gain: .7 });
      const eyes = Array.from({ length: weight }, (_, count) => { const node = svg([660 + count * 112, y + 46, 100, 100], [0, 0, 64, 64], stroke('M27 9A18 18 0 1 0 27 45A18 18 0 1 0 27 9ZM40 40L55 55', INK.action, 6.5)); add(node); return node; });
      tl.pop(eyes, cue('more') + .15 + index * .4, { from: .2, stagger: .12 });
    });
  },

  intern(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[930, 230, 150, '#fff', 0], [110, 960, 190, '#C5E8D9', 2]]);
    const bot = assistant({ badge: 'Stagiaire' }), { holder } = place(context, bot, 330, 420, 1.45, { idle: false });
    tl.from(holder, start - .1, 1, { x: -760 }, 'back'); chatter(context, bot, 0, 0); moods(context, bot, [[0, 'happy'], [cue('draft'), 'sure'], [cue('sign') + .3, 'calm']]);
    tl.from(bot.badge, cue('intern') + .15, .5, { scale: 0, rotate: -90 }, 'pop'); tl.sound('pop', cue('intern') + .15);
    for (let index = 0; index < 7; index++) tl.sound('step', start + index * .11, { step: index % 2, gain: .5 });
    const sheet = paper(560, 160, 430, 560, 'padding:42px 40px', h('div', { css: 'font:700 44px/1 Fraunces;margin-bottom:30px' }, 'Brouillon'), ...lines([100, 88, 95, 70, 92, 60], { height: 19, gap: 25 })); add(sheet);
    tl.from(sheet, cue('draft') - .2, .6, { x: -420, y: 180, scale: .2, rotate: -40, opacity: 0 }, 'back');
    const traits = [['clock', 'Rapide', 'quick', 236, '#FFF1C9'], ['bulb', 'Cultivé', 'learned', 452, '#E2EBFF']].map(([sign, text, name, top, colour], index) => {
      const node = paper(596, top, 424, 178, 'display:flex;align-items:center;gap:28px;padding:0 30px;border-radius:44px;font:700 54px/1 Inter', medal(sign, 122, colour), text); add(node);
      tl.from(node, cue(name) - .1, .5, { scale: .2, x: -260, opacity: 0 }, 'pop'); tl.sound('pop', cue(name) - .05, { step: index + 1 }); return node;
    });
    tl.to(traits, cue('draft') - .45, .4, { x: 520 }, 'in', .06); tl.sound('paper', cue('draft') - .15);
    const her = learner({ arms: true, hold: 'none', poseLeft: 'sign' }), person = place(context, her, 800, 600, 1.4); tl.from(person.holder, cue('sign') - .45, .6, { y: 780 }, 'back');
    tl.to(sheet, cue('sign') - .4, .5, { x: -430, y: 60 }, 'inOut').to(holder, cue('sign') - .4, .5, { x: -90, y: -90, scale: .8 }, 'inOut');
    const correction = svg([170, 330, 400, 260], [0, 0, 400, 260], drawn('M6 60H330', INK.danger, 9), drawn('M250 118q20 -36 40 0t40 0', INK.danger, 8), drawn('M20 206l26 26l60 -70', INK.leaf, 11)); add(correction); tl.draw([...correction.children], cue('sign') + .25, .35, .35); tl.sound('pen', cue('sign') + .25, { length: 1 });
    // Her pen follows the end of the signature while it is drawn.
    pose(tl, her.armLeft, cue('sign') + .9, .4, { ...POSES.sign, at: [196, 56] }, 'inOut'); pose(tl, her.armLeft, cue('sign') + 1.4, .75, 'sign', 'inOut');
    her.gaze.x = -3.4;
    const signature = svg([180, 640, 330, 90], [0, 0, 460, 130], drawn('M14 92C36 20 66 12 62 50C58 92 26 116 40 74C52 40 88 52 92 78C96 98 112 92 120 70C126 54 142 54 140 76C138 96 158 96 170 72C184 44 202 48 196 74C190 100 214 98 232 76C262 40 300 34 288 66C278 94 250 92 262 72C280 44 350 60 440 34', INK.action, 11)); add(signature); tl.draw(signature.firstChild, cue('sign') + 1.35, .8); tl.sound('pen', cue('sign') + 1.35, { length: .8 });
  },

  go: context => finale(context, [['question', 'Une question'], ['bulb', 'Il avoue ?'], ['star', 'Il invente ?']]),
};
