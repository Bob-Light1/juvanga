import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, learner } from '../engine/cast.js';
import { arrow, badge, box, bubble, drawn, highlight, hitStamp, lines, magnifier, paper, phone, rich, showBadge, sparkles, stamp, streaming, title, typing, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { finale, floats, mention, place } from '../engine/shared.js';

const answer = 'La réunion du comité de direction se tiendra jeudi à {time:16 h} en salle de conférence. {added:La présence de tous est obligatoire.}';
const heading = (text, colour = INK.action) => h('div', { css: `font:700 34px/1 Inter;letter-spacing:.02em;color:${colour};margin-bottom:26px` }, text);

export const scenes = {
  hook(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[120, 300, 150, '#EAF0FE', 0], [980, 880, 210, '#FFF1D3', 2], [930, 230, 70, '#E8F4EF', 4]]);
    const text = rich(answer);
    const sheet = paper(110, 190, 860, 690, 'padding:66px 72px');
    const head = h('div', { css: `font:700 64px/1.1 Fraunces;color:${INK.night};white-space:nowrap` }, 'Annonce au personnel');
    const rule = box(72, 158, 180, 9, `background:${INK.gold};border-radius:8px`);
    const body = h('div', { css: `font:400 49px/75px Inter;color:${INK.night};margin-top:62px` }, text.node);
    sheet.append(head, rule, body); add(sheet);
    tl.from(sheet, start, .8, { y: 900, rotate: 7 }, 'back').from(head, .7, .5, { y: 30, opacity: 0 }).from(rule, .95, .5, { scaleX: 0 });
    rule.style.transformOrigin = '0 50%';
    streaming(tl, text.node, cue('text') + .35, 2.3);
    tl.sound('paper', start + .1);
    add(sparkles(tl, cue('polite') - .5, [[140, 220, 44], [950, 260, 52], [930, 800, 36], [150, 790, 30], [560, 186, 30]]));
    // Doubt: the sheet tilts, a question mark lands, the magnifier starts looking.
    tl.to(sheet, cue('err'), .5, { rotate: -2.2, scale: .97 }, 'back');
    const ask = badge(916, 236, 74, 'ask'); add(ask.element); showBadge(tl, ask, cue('err') + .15, 'doubt');
    const glass = magnifier(118), layer = svg([0, 0, W, H], null, glass); add(layer);
    const from = cue('look') - .35, path = [[1240, 900], [330, 420], [780, 420], [330, 495], [800, 495], [330, 570], [820, 570], [420, 645], [760, 645], [540, 540]];
    tl.each(time => {
      const p = clamp((time - from) / (end - from - .2)) * (path.length - 1), index = Math.min(path.length - 2, Math.floor(p)), k = p - index, e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const [x1, y1] = path[index], [x2, y2] = path[index + 1];
      glass.setAttribute('transform', `translate(${(x1 + (x2 - x1) * e).toFixed(1)} ${(y1 + (y2 - y1) * e).toFixed(1)}) rotate(${(Math.sin(time * 2) * 5).toFixed(2)})`);
      layer.style.display = time > from ? '' : 'none';
    });
    // Three seconds to look for it.
    const quiet = end - 2.55, ring = svg([462, 896, 156, 156], [-78, -78, 156, 156], s('circle', { r: 62, fill: '#fff', stroke: '#E3E8F2', 'stroke-width': 14 }));
    const arc = s('circle', { r: 62, fill: 'none', stroke: INK.action, 'stroke-width': 14, 'stroke-linecap': 'round', pathLength: 1, transform: 'rotate(-90)' });
    const digit = s('text', { 'text-anchor': 'middle', y: 23, 'font-size': 66, 'font-weight': 700, 'font-family': 'Inter', fill: INK.night }, '3');
    ring.append(arc, digit); add(ring);
    tl.pop(ring, quiet - .3, { sound: null, y: 0 });
    tl.each(time => { const left = clamp((end - .15 - time) / 2.4); arc.setAttribute('stroke-dasharray', `${left.toFixed(3)} 2`); digit.textContent = String(Math.max(1, Math.ceil(left * 3))); });
    [0, .8, 1.6].forEach(at => tl.sound('tick', quiet + at));
    mention(context);
  },

  reveal(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[60, 980, 190, '#FFE9B8', 1], [1010, 330, 130, '#fff', 3]]);
    const source = rich('Réunion du comité de direction jeudi à {time:15 h}, en salle de conférence.');
    const top = box(80, 150, 920, null, `background:#FFF6DC;border-radius:34px;border:5px solid ${INK.gold};padding:44px 54px;font:600 46px/68px Inter`, heading('Vos informations', '#8A5A00'), source.node);
    const text = rich(answer);
    const bottom = paper(80, 540, 920, 452, 'padding:44px 54px;font:400 46px/68px Inter', heading('La réponse de l’assistant'), text.node);
    add(bottom, top);
    tl.from(bottom, start - .2, .6, { y: 420 }, 'back').from(top, cue('src') - .1, .65, { y: -460, rotate: -4 }, 'back');
    tl.sound('paper', cue('src') - .05);
    highlight(tl, source.marks.time, cue('time') + .3, 'good');
    highlight(tl, text.marks.time, cue('wrong') + .1, 'avoid');
    const link = arrow([470, 372], [444, 742], -120, INK.danger, 9), layer = svg([0, 0, W, H], null, ...link.nodes); add(layer);
    link.show(tl, cue('wrong') + .05, .5);
    const no = badge(960, 566, 58, 'no'); add(no.element); showBadge(tl, no, cue('wrong') + .5, 'wrong');
    tl.fadeOut([layer], cue('added') - .1, .3);
    highlight(tl, text.marks.added, cue('added'), 'check', .7);
    // The added sentence is looked for in the source, in vain.
    const glass = magnifier(92), seek = svg([0, 0, W, H], null, glass); add(seek);
    const at = cue('never') - .25;
    tl.from(seek, at, .4, { opacity: 0, x: 200 });
    tl.each(time => { const t = clamp((time - at) / 2.2); glass.setAttribute('transform', `translate(${220 + 560 * Math.abs(((t * 2.2) % 2) - 1)} ${300 + 60 * Math.sin(t * 6)})`); });
    const tag = stamp('Ajouté', '#A35F00', 72); tag.style.left = '640px'; tag.style.top = '930px'; add(tag); hitStamp(tl, tag, cue('never') + .75, -7);
    mention(context);
  },

  rule(context) {
    const { tl, cue, add, start } = context;
    add(weave(108, '#fff', .07), weave(1020, '#fff', .07));
    const words = [title('Bien écrit', 0, 250, W, 150, 'text-align:center;color:#fff'), title('≠', 0, 412, W, 190, `text-align:center;color:${INK.gold};font-family:Inter`), title('exact', 0, 610, W, 150, 'text-align:center;color:#fff')];
    add(words);
    tl.from(words[0], cue('r') + .1, .55, { x: -900 }, 'back').from(words[2], cue('r') + 1.1, .55, { x: 900 }, 'back');
    tl.from(words[1], cue('r') + .95, .45, { scale: 0, rotate: -180 }, 'pop');
    tl.sound('swish', cue('r') + .1).sound('impact', cue('r') + 1.05);
    const at = cue('cmp') - .5;
    tl.to(words, at, .45, { y: -520, opacity: 0 }, 'in', .04);
    const pages = [['La réponse', 108, -14], ['Votre source', 572, 14]].map(([name, x, tilt], index) => {
      const accent = index ? '#8A5A00' : INK.action;
      const page = paper(x, 250, 400, 600, 'padding:44px 40px', heading(name, accent), ...lines([100, 84, 96, 60], { height: 20, gap: 28 }), ...lines([92, 100, 70], { height: 20, gap: 28 }));
      add(page); tl.from(page, at + .25 + index * .1, .6, { y: -1000, rotate: tilt }, 'back');
      return page;
    });
    const beam = box(70, 270, 940, 120, 'background:linear-gradient(180deg,rgb(245 184 46/0),rgb(245 184 46/.55));border-bottom:7px solid #F5B82E;border-radius:10px');
    add(beam); tl.from(beam, cue('cmp') + .55, .2, { opacity: 0 }).fromTo(beam, cue('cmp') + .55, 1.5, { y: -80 }, { y: 420 }, 'inOut').fadeOut(beam, cue('cmp') + 2, .25);
    tl.sound('scan', cue('cmp') + .55);
    [470, 590, 710].forEach((y, index) => { const ok = badge(540, y, 40, 'ok'); add(ok.element); showBadge(tl, ok, cue('cmp') + 1 + index * .32, 'tickup'); });
    void pages;
  },

  targets(context) {
    const { tl, cue, add } = context;
    floats(context, [[1000, 200, 180, '#fff', 0], [80, 1010, 150, '#fff', 2]]);
    const rows = [['names', 'person', 'Les noms, les fonctions', '« le chef de service »'], ['dates', 'calendar', 'Dates, heures, lieux', '« jeudi à 15 h »'], ['nums', 'hash', 'Les chiffres', '« 12 agents »'], ['adds', 'plus', 'Les ajouts', '« présence obligatoire »']];
    rows.forEach(([name, sign, text, example], index) => {
      const last = index === 3, disc = medal(sign, 148, last ? '#FFE08A' : INK.highlight);
      const words = h('div', h('div', { css: 'font:700 52px/62px Inter' }, text), h('div', { css: `font:400 42px/54px Inter;color:${INK.muted}` }, example));
      const row = paper(80, 146 + index * 230, 920, 200, 'display:flex;align-items:center;gap:40px;padding:0 44px;border-radius:44px', disc, words);
      add(row);
      const at = cue(name) - .12;
      tl.from(row, at, .6, { x: index % 2 ? 1100 : -1100, rotate: index % 2 ? 5 : -5 }, 'back').from(disc, at + .22, .5, { scale: .2, rotate: -90 }, 'pop');
      tl.sound('swish', at, { gain: .7 }).sound('pop', at + .25, { step: index * 2 });
      const next = rows[index + 1]?.[0];
      if (next) tl.to(row, cue(next), .4, { scale: .965 }, 'out');
    });
  },

  fix(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[80, 260, 140, '#fff', 0], [1010, 1000, 200, '#FFE9B8', 2]]);
    const device = phone(130, 128, 820, 944); add(device.node);
    tl.from(device.node, start - .3, .7, { y: 700 }, 'back');
    const first = bubble('La réunion du comité de direction se tiendra jeudi à {a:16 h}. {b:La présence de tous est obligatoire.}', 'bot'); device.feed.append(first.node);
    highlight(tl, first.marks.a, start + .1, 'avoid', .01); highlight(tl, first.marks.b, start + .1, 'check', .01);
    // « Start again » is refused.
    const again = h('div', { css: `position:absolute;left:300px;top:600px;display:flex;gap:22px;align-items:center;padding:26px 44px;border-radius:60px;background:${INK.night};color:#fff;font:700 46px Inter;white-space:nowrap` }, icon('repeat', 56, '#fff', { sun: false }), 'Tout refaire'); add(again);
    tl.pop(again, start + .35, { from: .4 });
    const cross = svg([0, 0, W, H], null, drawn('M270 680L800 620', INK.danger, 16)); add(cross); tl.draw(cross.firstChild, cue('keep') + .35, .3); tl.sound('wrong', cue('keep') + .35);
    tl.to([again, cross], cue('same') - .2, .35, { y: 260, opacity: 0 }, 'in');
    tl.to(device.composer, cue('same'), .3, { scale: 1.03 }, 'back').to(device.composer, cue('same') + .4, .3, { scale: 1 });
    const text = h('span', 'La réunion est à 15 h, et la présence n’est pas obligatoire. Corrigez ces deux points.'); device.composerText.append(text);
    const sent = cue('fixed') - .55;
    typing(tl, text, cue('ask'), sent - cue('ask') - .35);
    tl.to(device.send, sent - .1, .1, { scale: .82 }).to(device.send, sent, .3, { scale: 1 }, 'back'); tl.sound('send', sent);
    tl.each(time => { text.style.display = time >= sent ? 'none' : ''; });
    const mine = bubble('La réunion est à 15 h, et la présence n’est pas obligatoire. Corrigez ces deux points.', 'user'); device.feed.append(mine.node); tl.from(mine.node, sent, .35, { y: 160, opacity: 0, scale: .9 }, 'back');
    const next = bubble('La réunion du comité de direction se tiendra jeudi à {a:15 h} en salle de conférence.', 'bot'); device.feed.append(next.node);
    tl.from(next.node, sent + .5, .3, { opacity: 0, y: 30 }); streaming(tl, next.text, sent + .6, 1); highlight(tl, next.marks.a, sent + 1.6, 'good'); tl.sound('receive', sent + .5);
    // As in a real conversation, the older message leaves by the top.
    tl.to(device.feed, sent + .3, .5, { y: -272 }, 'inOut');
    const ok = badge(850, 748, 62, 'ok'); add(ok.element); showBadge(tl, ok, sent + 1.95, 'success');
  },

  sign(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[930, 250, 170, '#fff', 0], [120, 900, 200, '#C5E8D9', 2]]);
    const sheet = paper(120, 150, 640, 800, 'padding:58px 56px', h('div', { css: 'font:700 56px/1.1 Fraunces;margin-bottom:40px' }, 'Note d’information'), ...lines([100, 92, 97, 64], { height: 22, gap: 30 }), ...lines([96, 100, 78], { height: 22, gap: 30 }));
    add(sheet); tl.from(sheet, start - .25, .65, { y: 760, rotate: -6 }, 'back');
    const reader = box(150, 300, 580, 58, 'background:rgb(147 180 255/.38);border-radius:16px'); add(reader);
    tl.from(reader, cue('read'), .2, { opacity: 0 }).fromTo(reader, cue('read'), cue('name') - cue('read') - .1, { y: 0 }, { y: 330 }, 'linear').fadeOut(reader, cue('name') - .1, .2);
    const signature = svg([170, 800, 460, 130], [0, 0, 460, 130], drawn('M14 92C36 20 66 12 62 50C58 92 26 116 40 74C52 40 88 52 92 78C96 98 112 92 120 70C126 54 142 54 140 76C138 96 158 96 170 72C184 44 202 48 196 74C190 100 214 98 232 76C262 40 300 34 288 66C278 94 250 92 262 72C280 44 350 60 440 34', INK.action, 9));
    add(signature); tl.draw(signature.firstChild, cue('name') + .05, 1.15); tl.sound('pen', cue('name') + .05, { length: 1.1 });
    const her = learner({ hold: 'notebook' }), { holder } = place(context, her, 850, 740, 1.42); tl.from(holder, start, .7, { x: 460 }, 'back');
    tl.each(time => { her.gaze.x = time > cue('read') && time < cue('name') ? -3.4 : 0; her.gaze.y = time > cue('read') && time < cue('name') ? clamp((time - cue('read')) / 1.6) * 3 : 0; });
    const ok = badge(740, 190, 66, 'ok'); add(ok.element); showBadge(tl, ok, cue('name') + 1.35, 'success');
  },

  go: context => finale(context, [['doc', 'Une note'], ['search', 'Les erreurs'], ['repeat', 'Une relance']]),
};
