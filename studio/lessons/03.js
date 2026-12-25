import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, learner, person, assistant } from '../engine/cast.js';
import { badge, box, bubble, calendar, drawn, highlight, hitStamp, paper, phone, rich, showBadge, sparkles, stamp, streaming, title, typing, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place } from '../engine/shared.js';

// One colour per element of a request, kept through the whole lesson.
export const parts = {
  c: { name: 'Contexte', icon: 'person', colour: '#C9D8FF', ink: '#1D3FA8' }, d: { name: 'Demande', icon: 'pen', colour: '#FFE08A', ink: '#7A5200' },
  f: { name: 'Format', icon: 'list', colour: '#BFE8D6', ink: '#17624A' }, l: { name: 'Limites', icon: 'shield', colour: '#FFCDBF', ink: '#9A2A17' },
};

export const scenes = {
  hook(context) {
    const { tl, cue, add, start } = context;
    add(weave(110, '#fff', .06));
    const device = phone(130, 132, 820, 936); add(device.node); tl.from(device.node, start, .7, { y: 1100, rotate: -5 }, 'back'); tl.sound('swish', start + .05);
    const text = h('span', 'Écris un mail pour reporter la réunion.'); device.composerText.append(text);
    const sent = cue('ask') + 2.35; typing(tl, text, cue('ask') - .1, 1.9);
    tl.each(time => { text.style.display = time >= sent ? 'none' : ''; });
    tl.to(device.send, sent - .1, .1, { scale: .8 }).to(device.send, sent, .3, { scale: 1 }, 'back'); tl.sound('send', sent);
    const mine = bubble('Écris un mail pour reporter la réunion.', 'user', 'font-size:43px;line-height:58px'); device.feed.append(mine.node); tl.from(mine.node, sent, .35, { y: 420, opacity: 0 }, 'back');
    const reply = bubble('{why:En raison d’un empêchement}, la réunion est reportée au {date:jeudi 14, à 9 h}.', 'bot', 'font-size:43px;line-height:60px'); device.feed.append(reply.node);
    tl.from(reply.node, cue('reply') - .08, .3, { y: 40, opacity: 0 }); streaming(tl, reply.text, cue('reply'), 2.9); tl.sound('receive', cue('reply') - .08);
    const page = calendar('14', 'Jeudi'); page.style.left = '190px'; page.style.top = '700px'; add(page); tl.from(page, cue('date') - .1, .6, { y: -1300, rotate: 24 }, 'bounce'); tl.sound('impact', cue('date') + .2);
    const bot = assistant(), { holder } = place(context, bot, 800, 862, .74, { idle: false }); tl.from(holder, cue('reply') - .25, .5, { y: 420, scale: .4 }, 'pop');
    chatter(context, bot, cue('reply'), cue('who') - .8); moods(context, bot, [[0, 'happy'], [cue('date'), 'sure'], [cue('who') + .4, 'wide'], [cue('who') + 1.5, 'sorry']]);
    highlight(tl, reply.marks.date, cue('who') - .5, 'avoid'); highlight(tl, reply.marks.why, cue('who') + .7, 'avoid');
    const seal = stamp('Inventé', INK.danger, 84); seal.style.left = '150px'; seal.style.top = '850px'; add(seal); hitStamp(tl, seal, cue('who') + .25, -10);
  },

  gaps(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[960, 250, 170, '#FFE9B8', 0], [90, 960, 170, '#fff', 2]]);
    const sheet = paper(80, 170, 920, 800, 'padding:56px 60px'); add(sheet); tl.from(sheet, start - .2, .6, { y: 800, rotate: 4 }, 'back');
    sheet.append(h('div', { css: 'font:700 60px/1.1 Fraunces;margin-bottom:44px' }, 'Votre demande'));
    const holes = Array.from({ length: 4 }, (_, index) => {
      const hole = h('div', { css: `position:absolute;left:60px;top:${172 + index * 150}px;width:800px;height:124px;border-radius:30px;border:6px dashed #B8C3DA;background:#F6F8FC` }); sheet.append(hole);
      tl.from(hole, cue('holes') - .1 + index * .13, .4, { scale: .7, opacity: 0 }, 'pop'); tl.sound('pop', cue('holes') - .1 + index * .13, { step: 3 - index, gain: .7 });
      return hole;
    });
    // Chance fills the gaps badly…
    const wrong = ['un empêchement ?', 'jeudi 14 ?', 'à 9 h ?', 'très long ?'].map((text, index) => {
      const chip = h('div', { css: `position:absolute;left:${[90, 260, 420, 150][index]}px;top:${184 + index * 150}px;height:100px;padding:0 44px;border-radius:26px;background:#FFCDBF;color:${INK.danger};font:700 48px/100px Inter;white-space:nowrap` }, text); sheet.append(chip);
      tl.from(chip, cue('dice') + index * .22, .6, { y: -1400, rotate: [30, -40, 24, -30][index] }, 'bounce').to(chip, cue('dice') + .6 + index * .22, .2, { rotate: [4, -5, 3, -4][index] }); tl.sound('dice', cue('dice') + .22 + index * .22, { step: index });
      tl.to(chip, cue('fill') - .1 + index * .06, .45, { x: index % 2 ? 1100 : -1100, rotate: index % 2 ? 60 : -60 }, 'in');
      return chip;
    }); void wrong; tl.sound('swish', cue('fill'));
    // … the four elements fit exactly.
    Object.values(parts).forEach((part, index) => {
      const piece = h('div', { css: `position:absolute;left:60px;top:${172 + index * 150}px;width:800px;height:124px;border-radius:30px;background:${part.colour};color:${part.ink};display:flex;align-items:center;gap:30px;padding:0 36px;font:700 56px Inter` }, icon(part.icon, 74, part.ink, { sun: false }), part.name); sheet.append(piece);
      const at = cue('four') - .05 + index * .24; tl.from(piece, at, .5, { x: index % 2 ? 1000 : -1000, scale: 1.1 }, 'back'); tl.sound('snap', at + .28, { step: index * 2 });
    });
    void holes;
  },

  four(context) {
    const { tl, cue, add } = context;
    const examples = { c: '« Je travaille au secrétariat d’un office public. »', d: '« Rédigez un e-mail aux chefs de service. »', f: '« Cinq phrases au maximum, ton courtois. »', l: '« N’inventez pas de nouvelle date. »' };
    Object.entries(parts).forEach(([key, part], index) => {
      const number = h('div', { css: `position:absolute;right:34px;top:10px;font:700 120px/1 Fraunces;color:${part.ink};opacity:.16` }, String(index + 1));
      const card = box(60, 122 + index * 236, 960, 216, `border-radius:44px;background:${part.colour};display:flex;align-items:center;gap:36px;padding:0 40px`, medal(part.icon, 142, '#fff', part.ink), h('div', { css: 'width:620px' }, h('div', { css: `font:700 58px/66px Inter;color:${part.ink}` }, part.name), h('div', { css: 'font:400 40px/50px Inter;margin-top:4px' }, examples[key])), number); add(card);
      const at = cue(key) - .12; tl.from(card, at, .6, { y: 420, scale: .8, opacity: 0, rotate: index % 2 ? 3 : -3 }, 'back').from(card.firstChild, at + .2, .5, { scale: .2, rotate: -120 }, 'pop').from(card.children[1].lastChild, at + .5, .4, { x: 60, opacity: 0 }, 'out').from(number, at + .3, .5, { opacity: 0, x: 60 }, 'out');
      tl.sound('swish', at, { gain: .6 }).sound('snap', at + .25, { step: index * 2 });
    });
  },

  demo(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[1000, 220, 150, '#fff', 0], [70, 960, 180, '#C9D8FF', 2]]);
    const chips = Object.entries(parts).map(([key, part], index) => {
      const chip = h('div', { css: `position:absolute;left:${54 + index * 246}px;top:128px;width:234px;height:84px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center;gap:10px;font:700 36px Inter;color:${INK.muted}` }, part.name); add(chip);
      tl.from(chip, start + .05 + index * .08, .4, { y: -160 }, 'back').fromTo(chip, cue(key) - .1, .25, { background: '#FFFFFF', color: '#4B5563' }, { background: part.colour, color: part.ink }).to(chip, cue(key) - .1, .2, { scale: 1.12 }, 'back').to(chip, cue(key) + .15, .3, { scale: 1 });
      return chip;
    }); void chips;
    const card = paper(54, 248, 972, 760, 'padding:50px 54px;border-radius:44px'); add(card); tl.from(card, start - .1, .6, { y: 760 }, 'back');
    const texts = [['c', 'Je travaille au secrétariat de direction d’un office public à Douala. '], ['d', 'Rédigez un e-mail aux chefs de service pour reporter la réunion de lundi, car la salle n’est pas disponible. '], ['f', 'Cinq phrases au maximum, ton courtois. '], ['l', 'N’inventez pas de nouvelle date : écrivez [DATE À CONFIRMER].']];
    const flow = h('div', { css: 'font:400 46px/72px Inter' }); card.append(flow);
    const spans = texts.map(([key, text]) => { const span = h('span', { css: `background-image:linear-gradient(${parts[key].colour},${parts[key].colour});background-repeat:no-repeat;border-radius:10px;padding:4px 0;-webkit-box-decoration-break:clone` }, text); flow.append(span); return span; });
    texts.forEach(([key], index) => { const from = cue(key), until = index < 3 ? cue(texts[index + 1][0]) - .25 : end - .9; typing(tl, spans[index], from, until - from, { caret: true }); tl.from(spans[index], until - .15, .45, { reveal: 0 }, 'inOut'); tl.sound('marker', until - .1, { gain: .6 }); });
    const send = h('div', { css: `position:absolute;right:44px;bottom:40px;width:112px;height:112px;border-radius:50%;background:${INK.action};display:grid;place-items:center` }, icon('send', 62, '#fff', { sun: false })); card.append(send);
    tl.pop(send, end - 1.1, { from: .2, sound: null }).to(send, end - .5, .1, { scale: .82 }, 'in').to(send, end - .4, .3, { scale: 1 }, 'back'); tl.sound('send', end - .45);
  },

  result(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[120, 250, 150, '#fff', 0], [990, 940, 190, '#C5E8D9', 2]]);
    const text = rich('La réunion de coordination prévue lundi à 10 h est reportée, car la salle n’est pas disponible. Elle se tiendra le {gap:[DATE À CONFIRMER]}. Nous vous prions de nous excuser pour ce contretemps.');
    const sheet = paper(70, 140, 940, 770, 'padding:46px 54px', h('div', { css: `font:700 41px/52px Inter;padding-bottom:20px;border-bottom:4px solid #E3E8F2;margin-bottom:24px` }, 'Objet : Report de la réunion'), h('div', { css: 'font:400 43px/65px Inter' }, 'Mesdames et Messieurs les chefs de service,', h('div', { css: 'margin-top:14px' }, text.node))); add(sheet);
    tl.from(sheet, start - .25, .65, { y: 820, rotate: -4 }, 'back'); tl.sound('paper', start - .1);
    [['Ton courtois', 120], ['Longueur', 610]].forEach(([name, x], index) => {
      const chip = h('div', { css: `position:absolute;left:${x}px;top:940px;padding:24px 40px 24px 100px;border-radius:50px;background:${INK.leaf};color:#fff;font:700 42px/48px Inter;white-space:nowrap` }, name); add(chip);
      const ok = badge(x + 54, 988, 34, 'ok'); ok.element.firstChild.firstChild.setAttribute('fill', '#fff'); ok.sign.setAttribute('stroke', INK.leaf); add(ok.element);
      const at = cue('show') + .9 + index * .75; tl.pop(chip, at, { sound: null }); showBadge(tl, ok, at + .15, 'tickup');
    });
    highlight(tl, text.marks.gap, cue('mark') + .2, 'check', .5); const gap = text.marks.gap; gap.style.display = 'inline-block'; gap.style.borderRadius = '12px'; gap.style.padding = '0 10px'; gap.style.fontWeight = '700';
    tl.to(gap, cue('mark') + .35, .35, { scale: 1.05 }, 'back').to(gap, cue('todo'), .3, { scale: 1 }).to(gap, cue('todo') + .35, .3, { scale: 1.05 }, 'back').to(gap, cue('todo') + .8, .3, { scale: 1 });
    const pen = svg([640, 560, 200, 200], [0, 0, 64, 64], s('g', { transform: 'rotate(-6 32 32)' }, s('path', { d: 'M12 52L16 38L42 12L52 22L26 48Z', fill: INK.gold, stroke: INK.night, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }))); add(pen);
    tl.from(pen, cue('todo') - .2, .5, { x: 500, y: 300, rotate: 60 }, 'back').to(pen, cue('todo') + .4, .3, { x: -30, y: 14 }, 'sine').to(pen, cue('todo') + .7, .3, { x: 10, y: -4 }, 'sine'); tl.sound('swish', cue('todo') - .2);
    mention(context);
  },

  again(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[540, 560, 420, '#FFF0CC', 0]]);
    const her = learner({ hold: 'phone' }), left = place(context, her, 250, 800, 1.3), bot = assistant(), right = place(context, bot, 820, 860, 1.2, { idle: false });
    tl.from(left.holder, start - .2, .6, { x: -520 }, 'back').from(right.holder, start - .1, .6, { x: 520 }, 'back'); chatter(context, bot, 0, 0); moods(context, bot, [[0, 'calm'], [cue('chat') + .9, 'happy']]);
    const calm = title('C’est normal.', 60, 170, 960, 112, 'text-align:center'); add(calm); tl.from(calm, cue('re') - .1, .5, { scale: .5, opacity: 0 }, 'pop'); tl.sound('pop', cue('re') - .1); tl.to(calm, cue('chat') - .35, .35, { y: -420, opacity: 0 }, 'in');
    const talk = [['Plus court, s’il vous plaît.', 60, 150, INK.action, '#fff', 'left'], ['Voici, en trois phrases.', 470, 320, '#fff', INK.night, 'right'], ['Ajoutez « Cordialement ».', 60, 490, INK.action, '#fff', 'left']];
    talk.forEach(([text, x, y, background, colour, side], index) => {
      const node = h('div', { css: `position:absolute;left:${x}px;top:${y}px;padding:32px 44px;border-radius:48px;border-bottom-${side}-radius:12px;background:${background};color:${colour};font:600 45px/56px Inter;white-space:nowrap;box-shadow:0 24px 46px -24px rgb(20 33 61/.45);transform-origin:${side === 'left' ? '0' : '100%'} 100%` }, text); add(node);
      const at = cue('chat') - .05 + index * .62; tl.from(node, at, .45, { scale: .2, opacity: 0 }, 'pop'); tl.sound(index === 1 ? 'receive' : 'send', at);
    });
    void end;
  },

  go: context => finale(context, [['chat', 'Demande vague'], ['list', 'Demande claire'], ['compare', 'Comparez']]),
};
