import { h, s, svg, clamp, lerp, W, H } from '../engine/core.js';
import { INK, learner, assistant } from '../engine/cast.js';
import { badge, box, bubble, drawn, finger, highlight, hitStamp, lines, magnifier, padlock, paper, phone, rich, showBadge, stamp, streaming, stroke, tap, title, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place } from '../engine/shared.js';
import { CAMEROON, globe, pin, servers } from '../engine/globe.js';

export const scenes = {
  hook(context) {
    const { tl, cue, add, start } = context;
    add(weave(110, '#fff', .05));
    const device = phone(300, 150, 480, 860, { title: 'Assistant' }); add(device.node); tl.from(device.node, start, .6, { y: 1100 }, 'back');
    const sheet = paper(120, 330, 380, 430, 'padding:40px 36px', h('div', { css: 'font:700 38px/1 Fraunces;margin-bottom:28px' }, 'Dossier'), ...lines([100, 86, 94, 70, 88], { height: 18, gap: 24 })); add(sheet);
    tl.from(sheet, start + .05, .5, { x: -620, rotate: -20 }, 'back');
    const wash = box(0, 0, 380, 430, 'background:rgb(147 180 255/.45);border-radius:26px;transform-origin:0 0'); sheet.append(wash);
    tl.from(wash, cue('copy'), .28, { scaleY: 0 }, 'out'); tl.sound('tap', cue('copy'));
    tl.to(sheet, cue('paste') - .12, .38, { x: 230, y: 40, scale: .82 }, 'inOut').fadeOut(wash, cue('paste') + .1, .2); tl.sound('snap', cue('paste') + .18);
    const press = { ...finger() }, layer = svg([0, 0, W, H], null, s('g', { transform: 'translate(716 935)' }, press.node)); press.element = press.node; add(layer);
    tl.from(layer, cue('send') - .4, .35, { y: 460 }, 'out'); tap(tl, press, cue('send') + .12); tl.to(layer, cue('send') + .45, .35, { y: 520 }, 'in');
    const words = ['Copier', 'Coller', 'Envoyer'].map((word, index) => { const node = title(word, 0, 150 + 0 * index, W, 130, `text-align:center;color:${INK.gold};text-shadow:0 10px 40px rgb(0 0 0/.55)`); node.style.top = '470px'; add(node); const at = cue(['copy', 'paste', 'send'][index]); tl.from(node, at - .05, .22, { scale: 1.7, opacity: 0 }, 'out').to(node, at + .5, .2, { opacity: 0, scale: .9 }, 'in'); return node; }); void words;
    // The page becomes a paper plane that leaves the phone.
    const fly = cue('fly') - .15;
    tl.to(sheet, fly - .25, .3, { scale: .1, rotate: 30, opacity: 0 }, 'in').to(device.node, fly, .7, { x: -270, y: 330, scale: .4 }, 'inOut');
    const world = globe(330), land = svg([0, 0, W, H], null, s('g', { transform: 'translate(560 600)' }, world.node)); add(land); tl.from(land, fly, .8, { y: 1000 }, 'back');
    const [px, py] = world.project(CAMEROON).map((value, index) => value + [560, 600][index]), target = [880, 300];
    const marker = s('g', { css: 'transform-box:fill-box;transform-origin:50% 100%' }, pin(INK.danger, .9)), pins = svg([0, 0, W, H], null, s('g', { transform: `translate(${px} ${py})` }, marker)); add(pins); tl.from(marker, fly + .45, .4, { y: -300, scale: .3 }, 'bounce').from(marker, fly + .45, .06, { opacity: 0 }); tl.sound('pop', fly + .65);
    const rack = servers(1), centre = svg([0, 0, W, H], null, s('g', { transform: `translate(${target[0]} ${target[1]})` }, rack.node)); add(centre); tl.from(centre, cue('server') - .15, .5, { x: 420 }, 'back');
    const trail = svg([0, 0, W, H], null), path = s('path', { d: `M${px} ${py}Q${px + 60} 210 ${target[0] - 110} ${target[1] - 40}`, fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-dasharray': '4 20', 'stroke-linecap': 'round', opacity: .85 }), plane = s('g', {}, s('path', { d: 'M-34 6L38 -24L14 34L-2 12Z', fill: '#fff' }), s('path', { d: 'M-2 12L38 -24L4 22Z', fill: '#C9D8FF' })); trail.append(path, plane); add(trail);
    const t0 = fly + .85, t1 = Math.max(t0 + 1.2, cue('server') + .5);
    tl.each(time => {
      const p = clamp((time - t0) / (t1 - t0)), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      trail.style.display = time > t0 ? '' : 'none';
      const at = k => { const [x0, y0, xc, yc, x2, y2] = [px, py, px + 60, 210, target[0] - 110, target[1] - 40]; return [(1 - k) ** 2 * x0 + 2 * (1 - k) * k * xc + k * k * x2, (1 - k) ** 2 * y0 + 2 * (1 - k) * k * yc + k * k * y2]; };
      const [x, y] = at(e), [nx, ny] = at(Math.min(1, e + .02)); plane.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(ny - y, nx - x) * 57.3 + 22}) scale(${p >= 1 ? 0 : 1.15})`);
      path.style.clipPath = ''; path.setAttribute('stroke-dashoffset', -time * 40);
      rack.lights.forEach((light, index) => light.setAttribute('fill', time > t1 && Math.sin(time * 9 + index * 1.7) > 0 ? INK.gold : INK.leaf));
    });
    tl.sound('fly', t0, { length: t1 - t0 }).sound('receive', t1);
    const away = h('div', { css: `position:absolute;left:530px;top:905px;padding:22px 40px;border-radius:50px;background:${INK.gold};color:${INK.night};font:700 44px/50px Inter;white-space:nowrap` }, 'hors du Cameroun'); add(away); tl.pop(away, cue('far') - .05);
  },

  never(context) {
    const { tl, cue, add, start } = context;
    const items = [['pw', 'key', 'Mots de passe', '••••••••'], ['perso', 'person', 'Données personnelles', 'noms, téléphones, salaires'], ['conf', 'lock', 'Documents confidentiels', 'ou classifiés'], ['files', 'folder', 'Dossiers d’usagers', 'et de clients']];
    // A closed gate in the middle; every item comes in, is refused and stays outside.
    const shield = s('g', { css: 'transform-box:fill-box;transform-origin:center' }, s('path', { d: 'M0 -150L128 -104V-6C128 74 70 124 0 154C-70 124 -128 74 -128 -6V-104Z', fill: INK.danger }), s('path', { d: 'M0 -122L102 -86V-6C102 58 58 98 0 124Z', fill: '#fff', opacity: .14 }), stroke('M-44 -44L44 44M44 -44L-44 44', '#fff', 26)), centre = svg([0, 0, W, H], null, s('g', { transform: 'translate(540 588) scale(.74)' }, shield));
    items.forEach(([name, sign, text, detail], index) => {
      const x = index % 2 ? 556 : 48, y = index < 2 ? 130 : 680;
      const card = paper(x, y, 476, 368, `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border-radius:46px;padding:16px;text-align:center`, medal(sign, 118, '#FFE1D7', INK.danger), h('div', { css: 'font:700 41px/48px Inter' }, text), h('div', { css: `font:400 35px/42px Inter;color:${INK.muted}` }, detail)); add(card);
      const at = cue(name) - .15, dx = index % 2 ? 700 : -700; tl.from(card, at, .3, { x: dx, rotate: dx / 40 }, 'in').fromTo(card, at + .3, .45, { x: index % 2 ? -46 : 46 }, { x: 0 }, 'spring'); tl.sound('swish', at, { gain: .6 }).sound('block', at + .28);
      tl.to(shield, at + .28, .1, { scale: 1.16 }, 'out').to(shield, at + .38, .3, { scale: 1 }, 'back');
      const no = badge(index % 2 ? 990 : 90, y + 22, 44, 'no'); add(no.element); showBadge(tl, no, at + .5, 'wrong');
    });
    add(centre); tl.from(shield, cue('never') - .1, .5, { scale: 0, rotate: -40 }, 'pop'); tl.sound('impact', cue('never') + .05); void start;
  },

  gestures(context) {
    const { tl, cue, add } = context;
    const no = title('Non.', 0, 330, W, 280, `text-align:center;color:${INK.action}`); add(no); tl.from(no, cue('no') - .05, .3, { scale: 2, opacity: 0 }, 'out').to(no, cue('anon') - .1, .3, { opacity: 0, y: -260 }, 'in'); tl.sound('impact', cue('no'));
    const steps = ['Repérer', 'Remplacer', 'Relire'].map((text, index) => {
      const node = h('div', { css: `position:absolute;left:${[54, 366, 734][index]}px;top:134px;width:${[296, 352, 292][index]}px;height:104px;border-radius:52px;background:#F1F4FA;display:flex;align-items:center;gap:16px;padding:0 14px;font:700 40px Inter;color:${INK.muted}` }, h('span', { css: `flex:none;width:76px;height:76px;border-radius:50%;background:#fff;display:grid;place-items:center;color:${INK.night}` }, String(index + 1)), text); add(node);
      tl.from(node, cue('anon') + index * .1, .45, { y: -240 }, 'back').to(node, cue(`g${index + 1}`) - .1, .25, { background: INK.action, color: '#FFFFFF' }).to(node, cue(`g${index + 1}`) - .1, .2, { scale: 1.06 }, 'back').to(node, cue(`g${index + 1}`) + .2, .3, { scale: 1 }); return node;
    }); void steps; tl.sound('swish', cue('anon'));
    const card = paper(54, 284, 972, 500, 'padding:54px 56px;font:400 50px/86px Inter;border-radius:44px'); add(card); tl.from(card, cue('anon') + .1, .6, { y: 700 }, 'back');
    const slots = [['M. Exemple Paul', '[NOM]'], ['000 000', '[MATRICULE]'], ['150 000 FCFA', '[MONTANT]']].map(([real, blank], index) => {
      const front = h('span', { css: 'position:absolute;inset:0;border-radius:14px;padding:0 12px;white-space:nowrap;background-image:linear-gradient(#FFC9BC,#FFC9BC);background-repeat:no-repeat' }, real), back = h('span', { css: `position:absolute;left:0;top:0;height:100%;border-radius:14px;padding:0 14px;background:#B9E6D3;color:#0F4D38;font-weight:700;white-space:nowrap` }, blank);
      const node = h('span', { css: `display:inline-block;position:relative;height:70px;line-height:70px;vertical-align:middle;width:${[414, 227, 354][index]}px` }, front, back);
      tl.from(front, cue('g1') + .45 + index * .42, .35, { reveal: 0 }, 'inOut'); tl.sound('marker', cue('g1') + .45 + index * .42);
      const at = cue('g2') + .55 + index * .4; tl.to(front, at, .16, { scaleY: 0 }, 'in').to(front, at + .16, .01, { opacity: 0 }).fromTo(back, at + .16, .3, { scaleY: 0 }, { scaleY: 1 }, 'back').to(node, at + .16, .3, { width: [189, 358, 327][index] }, 'inOut'); tl.sound('snap', at + .16, { step: index * 2 });
      return node;
    });
    card.append('Rédigez une réponse à ', slots[0], ', matricule ', slots[1], ', qui a demandé une avance de ', slots[2], '.');
    const glass = magnifier(96), seek = svg([0, 0, W, H], null, glass); add(seek); const from = cue('g1') + .1, until = cue('g2') - .1;
    tl.each(time => { const p = clamp((time - from) / (until - from)); seek.style.display = time > from && time < until ? '' : 'none'; const k = p * 3, row = Math.min(2, Math.floor(k)), q = k - row; glass.setAttribute('transform', `translate(${lerp(220, 860, q).toFixed(1)} ${(390 + row * 100).toFixed(1)}) rotate(${Math.sin(time * 5) * 4})`); });
    // Could someone still be recognised?
    const people = [[250, '#6F4329', '#5B4636'], [540, INK.skin, INK.night], [830, '#7A4A2E', INK.leaf]].map(([x, skin, suit], index) => {
      const colour = s('g', {}, s('circle', { cy: -70, r: 58, fill: skin }), s('path', { d: 'M-104 100C-100 20 -60 2 0 2C60 2 100 20 104 100Z', fill: suit })), grey = s('g', {}, s('circle', { cy: -70, r: 58, fill: '#B8C3DA' }), s('path', { d: 'M-104 100C-100 20 -60 2 0 2C60 2 100 20 104 100Z', fill: '#B8C3DA' }), s('text', { y: -46, 'text-anchor': 'middle', 'font-size': 76, 'font-weight': 700, 'font-family': 'Inter', fill: '#fff' }, '?'));
      const node = s('g', { css: 'transform-box:fill-box;transform-origin:50% 100%' }, colour, grey), layer = svg([0, 0, W, H], null, s('g', { transform: `translate(${x} 960)` }, node)); add(layer);
      tl.from(node, cue('g3') + .1 + index * .1, .45, { y: 260, opacity: 0 }, 'back'); tl.to(colour, cue('who') + .3 + index * .3, .35, { opacity: 0 }).from(grey, cue('who') + .3 + index * .3, .35, { opacity: 0 }); tl.sound('pop', cue('who') + .3 + index * .3, { step: 2 - index, gain: .7 });
      return node;
    }); void people;
    const loop = svg([880, 818, 160, 160], [0, 0, 64, 64], drawn('M53 29A21 21 0 0 0 14 21M14 9V22H27M11 35A21 21 0 0 0 50 43M50 55V42H37', INK.action, 6)); add(loop); tl.draw(loop.firstChild, cue('again') - .1, .6).fromTo(loop, cue('again') + .2, 1, { rotate: 0 }, { rotate: -360 }, 'inOut'); tl.sound('swish', cue('again'));
  },

  back(context) {
    const { tl, cue, add, start } = context;
    const bot = assistant(), { holder } = place(context, bot, 250, 330, .92, { idle: false }); tl.from(holder, start - .1, .5, { x: -420 }, 'back'); chatter(context, bot, 0, 0); moods(context, bot, [[0, 'happy'], [cue('you'), 'blind']]);
    const text = 'Bonjour {n:[NOM]}, nous avons bien reçu votre demande d’avance de {m:[MONTANT]}.';
    const draft = rich(text), sheet = paper(420, 140, 600, 380, 'padding:44px 48px;font:400 42px/64px Inter;border-radius:40px', draft.node); add(sheet); tl.from(sheet, cue('draft') - .2, .55, { x: -260, scale: .3, opacity: 0 }, 'back'); streaming(tl, draft.node, cue('draft'), 1.5); tl.sound('stream', cue('draft'), { length: 1.4 });
    highlight(tl, draft.marks.n, cue('draft') + 1.4, 'good'); highlight(tl, draft.marks.m, cue('draft') + 1.55, 'good');
    const desk = box(60, 580, 960, 460, `border-radius:50px;background:#fff;border:8px solid ${INK.leaf}`); add(desk); tl.from(desk, cue('you') - .3, .6, { y: 620 }, 'back');
    const head = h('div', { css: `position:absolute;left:52px;top:34px;font:700 40px/50px Inter;color:${INK.leaf}` }, 'Votre document, chez vous'); desk.append(head);
    const lock = padlock(118, INK.gold), layer = svg([0, 0, W, H], null, s('g', { transform: 'translate(938 640)' }, s('g', { css: 'transform-box:fill-box;transform-origin:center' }, lock.node))); add(layer); tl.from(layer, cue('doc') - .05, .4, { y: -260, opacity: 0 }, 'bounce'); tl.sound('lock', cue('doc') + .15);
    const slot = (width, real, blank) => { const empty = h('span', { css: 'position:absolute;inset:0;border-radius:14px;background:#B9E6D3;color:#0F4D38;text-align:center;font-weight:700' }, blank), value = h('span', { css: `position:absolute;inset:0;border-radius:14px;background:#C9D8FF;color:${INK.night};text-align:center;font-weight:700;white-space:nowrap` }, real); return { node: h('span', { css: `display:inline-block;position:relative;width:${width}px;height:66px;line-height:66px;vertical-align:middle` }, empty, value), value, empty }; };
    const name = slot(400, 'M. Exemple Paul', '[NOM]'), amount = slot(330, '150 000 FCFA', '[MONTANT]');
    desk.append(h('div', { css: 'position:absolute;left:52px;top:122px;right:52px;font:400 46px/84px Inter' }, 'Bonjour ', name.node, ', nous avons bien reçu votre demande d’avance de ', amount.node, '.'));
    [name, amount].forEach((item, index) => { const at = cue('you') + .75 + index * .55; tl.from(item.value, at, .5, { x: 700, y: 300, rotate: 20, scale: 1.5 }, 'back'); tl.sound('snap', at + .3, { step: index * 2 }); });
    const her = learner({ hold: 'notebook' }); void her; mention(context);
  },

  rule(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[980, 240, 150, '#FFE9B8', 0], [80, 940, 180, '#fff', 2]]);
    const low = box(170, 640, 740, 190, `border-radius:44px;background:${INK.sky};display:flex;align-items:center;justify-content:center;gap:28px;font:700 54px Inter`, icon('doc', 92), 'Ce cours'), high = box(110, 300, 860, 300, `border-radius:50px;background:${INK.night};color:#fff;display:flex;align-items:center;gap:36px;padding:0 50px;font:700 56px/66px Inter`, h('div', { css: 'flex:none' }, icon('building', 160, '#fff')), h('div', 'La règle de votre organisation')); add(low, high);
    tl.from(low, start - .1, .5, { y: 520 }, 'back').from(high, cue('rule') - .1, .55, { y: -760 }, 'bounce').to(low, cue('rule') + .1, .12, { scaleY: .86, y: 20 }).to(low, cue('rule') + .25, .4, { scaleY: 1, y: 0 }, 'spring'); tl.sound('impact', cue('rule') + .1);
    const first = badge(930, 310, 66, 'ok'); add(first.element); showBadge(tl, first, cue('rule') + .9, 'success');
    tl.to([low, high, first.element], cue('doubt') - .3, .35, { x: -1150 }, 'in');
    const sheet = paper(300, 200, 480, 620, 'padding:56px 50px', h('div', { css: 'font:700 50px/1 Fraunces;margin-bottom:36px' }, 'Document'), ...lines([100, 86, 94, 70, 96, 60], { height: 21, gap: 30 })); add(sheet); tl.from(sheet, cue('doubt') - .05, .5, { x: 1000, rotate: 14 }, 'back');
    const ask = badge(790, 220, 84, 'ask'); add(ask.element); showBadge(tl, ask, cue('doubt') + .35, 'doubt'); tl.each(time => { if (time > cue('doubt') + .9 && time < cue('dont')) sheet.style.rotate = `${(Math.sin((time - cue('doubt')) * 7) * 1.6).toFixed(2)}deg`; else sheet.style.rotate = '0deg'; });
    const seal = stamp('Ne pas coller', INK.danger, 92); seal.style.left = '150px'; seal.style.top = '490px'; add(seal); hitStamp(tl, seal, cue('dont') + .1, -11);
  },

  go: context => finale(context, [['shield', 'Anonymiser'], ['search', 'Vérifier'], ['send', 'Envoyer']]),
};
void bubble;
