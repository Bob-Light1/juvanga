import { h, s, svg, clamp, lerp, W, H } from '../engine/core.js';
import { INK, learner, assistant } from '../engine/cast.js';
import { badge, box, bubble, envelope, finger, hitStamp, lines, paper, phone, showBadge, skyline, sparkles, stamp, sun, tap, title, toggle, typing, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place, pose, talk, wave } from '../engine/shared.js';

export const scenes = {
  hello(context) {
    const { tl, cue, add, start } = context;
    const rising = sun(210, { rays: 16 }), halo = svg([540, 610, 1, 1], null, rising.node); add(halo); tl.from(halo, start, 1.4, { y: 520 }, 'expo'); tl.each(time => rising.crown.setAttribute('transform', `rotate(${(time * 6).toFixed(2)})`));
    const town = skyline(836); add(town); tl.from(town, start, 1, { y: 160 }, 'back'); add(box(-20, 832, W + 40, 300, 'background:#B4C8FB'));
    const her = learner(), { holder } = place(context, her, 540, 620, 1.72); tl.from(holder, start + .1, .7, { y: 700 }, 'back'); wave(tl, her.armRight, cue('hi') + .05, 3); pose(tl, her.armRight, cue('hi') + 1.75, .45, 'hold', 'inOut'); pose(tl, her.armRight, cue('bot') + .1, .45, 'show'); pose(tl, her.armRight, cue('phone') - .7, .45, 'hold', 'inOut'); talk(context, her, start, context.end); tl.sound('rise', start + .05).sound('swish', cue('hi') + .05);
    tl.to(holder, cue('bot') - .25, .6, { x: -200 }, 'inOut');
    const bot = assistant({ seed: 3 }), right = place(context, bot, 800, 560, 1.35, { idle: false }); tl.from(right.holder, cue('bot') - .1, .6, { scale: 0, y: 140 }, 'pop'); chatter(context, bot, 0, 0); moods(context, bot, [[0, 'calm'], [cue('bot') + .4, 'happy'], [cue('phone'), 'calm'], [cue('free'), 'happy']]); tl.sound('pop', cue('bot') - .05);
    add(sparkles(tl, cue('bot') + .3, [[600, 330, 38], [1010, 400, 44], [980, 720, 32], [620, 700, 28]]));
    const device = h('div', { css: `position:absolute;left:650px;top:700px;width:250px;height:330px;border-radius:44px;background:${INK.night};padding:14px;transform-origin:50% 100%` }, h('div', { css: 'height:100%;border-radius:32px;background:#fff;padding:34px 24px' }, h('div', { css: `width:80%;height:44px;border-radius:24px;background:${INK.action};margin-left:auto` }), h('div', { css: 'width:88%;height:80px;border-radius:24px;background:#E7ECF6;margin-top:22px' }))); add(device); tl.from(device, cue('phone') - .1, .55, { y: 420, rotate: 24 }, 'back'); tl.sound('snap', cue('phone')); 
    const free = h('div', { css: `position:absolute;left:640px;top:170px;padding:26px 56px;border-radius:70px;background:${INK.leaf};color:#fff;font:700 76px/90px Fraunces;white-space:nowrap` }, 'gratuit'); add(free); tl.pop(free, cue('free') - .05, { from: .1, rotate: -20, sound: 'success' }).to(free, cue('free') + .45, .3, { rotate: -4 }, 'back');
  },

  address(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[960, 960, 220, '#F1F4FA', 0]]);
    const addresses = [['chatgpt.com', 'one'], ['claude.ai', 'two']].map(([text, name], index) => {
      const word = h('span', text), node = h('div', { css: `position:absolute;left:70px;top:${190 + index * 176}px;width:940px;height:146px;border-radius:73px;background:#fff;border:7px solid ${INK.night};display:flex;align-items:center;gap:30px;padding:0 46px;font:600 68px/1 Inter;white-space:nowrap;box-shadow:0 24px 50px -26px rgb(20 33 61/.5)` }, icon('lock', 70), word); add(node);
      tl.from(node, start + .4 + index * .14, .5, { y: -520 }, 'back'); tl.sound('pop', start + .55 + index * .14, { step: index }); typing(tl, word, cue(name) - .1, .75); const ok = badge(946, 263 + index * 176, 48, 'ok'); add(ok.element); showBadge(tl, ok, cue(name) + .8, 'tickup'); return node;
    });
    // Look-alike applications drop in, one of them holding out a bill.
    const fakes = [['ChatGTP Pro', 90, 600, -8, 'gold'], ['Claudia AI', 400, 680, 6, 'blue'], ['Chat IA +', 720, 590, -5, 'green']].map(([name, x, y, tilt], index) => {
      const node = h('div', { css: `position:absolute;left:${x}px;top:${y}px;width:270px;text-align:center` }, h('div', { css: `margin:0 auto 18px;width:190px;height:190px;border-radius:50px;background:${['#F2A21F', '#5B7FE8', '#3FA57F'][index]};display:grid;place-items:center;box-shadow:0 20px 40px -16px rgb(20 33 61/.5)` }, h('span', { css: 'filter:grayscale(0)' }, icon('chat', 112, '#fff', { sun: false }))), h('div', { css: 'font:700 41px/50px Inter;white-space:nowrap' }, name)); add(node);
      const at = cue('fakes') + index * .24; tl.from(node, at, .5, { y: -1500, rotate: tilt * 5 }, 'bounce').to(node, at + .5, .01, { rotate: tilt * .5 }); tl.sound('block', at + .28, { gain: .7 }); const no = badge(x + 236, y + 8, 44, 'no'); add(no.element); showBadge(tl, no, at + .8, index ? 'tickup' : 'wrong'); return [node, no.element]; });
    const bill = h('div', { css: `position:absolute;left:380px;top:560px;padding:20px 38px;border-radius:26px;background:${INK.danger};color:#fff;font:700 54px/64px Inter;white-space:nowrap` }, 'Payez !'); add(bill); tl.pop(bill, cue('pay') + .1, { from: .2, rotate: 20, sound: 'wrong' });
    tl.to([...fakes.flat(), bill], cue('stamp') - .2, .45, { y: 900, rotate: 30 }, 'in', .03);
    const seal = stamp('Site officiel', INK.leaf, 108); seal.style.left = '150px'; seal.style.top = '640px'; add(seal); hitStamp(tl, seal, cue('stamp') + .2, -6);
    const app = h('div', { css: `position:absolute;left:210px;top:884px;padding:22px 46px;border-radius:60px;background:${INK.leaf};color:#fff;font:700 48px/58px Inter;white-space:nowrap` }, 'ou application officielle'); add(app); tl.pop(app, cue('stamp') + 1.3); tl.to(addresses, cue('stamp') + .35, .15, { scale: 1.03 }).to(addresses, cue('stamp') + .5, .3, { scale: 1 }, 'spring'); mention(context, 'Faux noms inventés pour l’exemple', { from: cue('fakes') + .3, until: cue('stamp') - .1 });
  },

  account(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[980, 220, 180, '#fff', 0], [60, 960, 170, '#fff', 2]]);
    const field = h('div', { css: `position:absolute;left:70px;top:150px;width:940px;height:140px;border-radius:44px;background:#fff;border:6px solid ${INK.action};display:flex;align-items:center;gap:28px;padding:0 42px;font:600 56px/1 Inter;white-space:nowrap` }, icon('mail', 76), h('span', 'vous@exemple.com')); add(field); tl.from(field, start + .35, .5, { y: -420 }, 'back'); tl.sound('pop', start + .5); typing(tl, field.lastChild, cue('mail') + .15, .9);
    // The envelope opens and hands over the code.
    const mail = envelope(560), layer = svg([0, 0, W, H], null, s('g', { transform: 'translate(540 780)' }, mail.node)), code = paper(300, 560, 480, 300, 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:36px', h('div', { css: `font:600 40px/50px Inter;color:${INK.muted}` }, 'Votre code'), h('div', { css: 'display:flex;gap:14px' }, ...['4', '0', '2', '7'].map(digit => h('div', { css: 'width:88px;height:116px;border-radius:24px;background:#E3EBFF;display:grid;place-items:center;font:700 76px/1 Fraunces' }, digit)))); add(layer, code);
    tl.from(layer, cue('code') - .3, .5, { y: 620 }, 'back'); mail.flap.style.transformBox = 'fill-box'; mail.flap.style.transformOrigin = '50% 0'; tl.to(mail.flap, cue('code') + .1, .3, { scaleY: -1 }, 'inOut').from(code, cue('code') + .2, .55, { y: 260, scale: .5, opacity: 0 }, 'back'); tl.sound('receive', cue('code') - .1).sound('paper', cue('code') + .2);
    [...code.lastChild.children].forEach((node, index) => { tl.from(node, cue('code') + .55 + index * .14, .3, { scale: 0 }, 'pop'); tl.sound('key', cue('code') + .55 + index * .14, { step: index }); });
    const ok = badge(790, 570, 62, 'ok'); add(ok.element); showBadge(tl, ok, cue('offer') - .75, 'success');
    tl.to([layer, code, ok.element], cue('offer') - .15, .35, { x: -1150 }, 'in', .02);
    const offers = [['Gratuit', '0 FCFA', INK.leaf], ['Payant', 'inutile ici', '#8B94A8']].map(([name, price, colour], index) => { const node = paper(70 + index * 490, 400, 450, 480, `border-radius:54px;border:10px solid ${index ? '#D5DCEA' : colour};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;text-align:center`, medal(index ? 'coins' : 'star', 150, index ? '#EEF1F7' : '#C5E8D9', index ? '#8B94A8' : INK.night), h('div', { css: `font:700 66px/76px Fraunces;color:${index ? '#8B94A8' : INK.night}` }, name), h('div', { css: `font:700 52px/60px Inter;color:${colour}` }, price)); add(node); tl.from(node, cue('offer') + .05 + index * .12, .5, { x: 1100 }, 'back'); return node; });
    tl.to(offers[0], cue('offer') + .7, .35, { scale: 1.05, y: -14 }, 'back').to(offers[1], cue('offer') + .7, .35, { scale: .9, opacity: .55 }); const pick = badge(500, 420, 60, 'ok'); add(pick.element); showBadge(tl, pick, cue('offer') + .8, 'success');
    const zero = title('0 FCFA', 0, 480, W, 230, `text-align:center;color:${INK.leaf};white-space:nowrap`); add(zero); tl.to([...offers, pick.element], cue('zero') - .1, .3, { y: 900 }, 'in').from(zero, cue('zero') + .1, .5, { scale: .2, opacity: 0 }, 'pop'); tl.sound('chime', cue('zero') + .15); mention(context);
  },

  privacy(context) {
    const { tl, cue, add, start } = context;
    add(weave(112, '#fff', .05));
    const machine = svg([0, 0, W, H], null, s('g', { transform: 'translate(800 400)' }, s('rect', { x: -170, y: -170, width: 340, height: 340, rx: 64, fill: '#22345E', stroke: INK.sky, 'stroke-width': 9 }), s('g', { class: 'gear' }, ...Array.from({ length: 8 }, (_, index) => s('rect', { x: -19, y: -112, width: 38, height: 46, rx: 9, fill: INK.gold, transform: `rotate(${index * 45})` })), s('circle', { r: 82, fill: INK.gold }), s('circle', { r: 36, fill: '#22345E' })))), label = h('div', { css: 'position:absolute;left:600px;top:592px;width:400px;text-align:center;color:#fff;font:700 42px/52px Inter' }, 'futurs modèles'); add(machine, label);
    const gear = machine.querySelector('.gear'); tl.from([machine, label], cue('stop') + .1, .5, { x: 520 }, 'back'); tl.each(time => { const speed = time < cue('off') + .55 ? time * 70 : (cue('off') + .55) * 70; gear.setAttribute('transform', `rotate(${speed.toFixed(1)})`); });
    // Conversations keep flowing in until the option is switched off.
    const until = cue('off') + .5, flow = Array.from({ length: 9 }, (_, index) => { const node = h('div', { css: `position:absolute;left:0;top:0;width:${[210, 170, 230][index % 3]}px;height:92px;border-radius:40px;background:${index % 2 ? '#fff' : INK.action};border-bottom-${index % 2 ? 'left' : 'right'}-radius:10px;padding:26px 32px` }, ...lines([90, 60], { height: 13, gap: 13, colour: index % 2 ? '#C3CDE2' : 'rgb(255 255 255/.7)' })); add(node); return node; });
    tl.each(time => flow.forEach((node, index) => { const at = cue('flow') - .3 + index * .5, p = clamp((time - at) / 1.5), blocked = at + 1.2 > until; const e = p * p * (3 - 2 * p), x = lerp(-260, 690, blocked && time > until ? Math.min(e, clamp((until - at) / 1.5)) : e), y = [250, 390, 520][index % 3] + (380 - [250, 390, 520][index % 3]) * e; node.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - e * .55).toFixed(3)})`; node.style.opacity = p <= 0 || p >= 1 ? 0 : blocked && time > until ? Math.max(0, 1 - (time - until) * 3) : 1; }));
    for (let index = 0; index < 7; index++) if (cue('flow') + .9 + index * .5 < until) tl.sound('pop', cue('flow') + .9 + index * .5, { gain: .35, step: index % 3 });
    const panel = box(70, 690, 940, 250, 'border-radius:56px;background:#fff;display:flex;align-items:center;padding:0 300px 0 54px;font:700 45px/58px Inter', 'Mes conversations servent à entraîner les modèles'); add(panel); tl.from(panel, start - .05, .55, { y: 620 }, 'back'); tl.sound('swish', start);
    const button = toggle(210, true); button.node.style.right = '50px'; button.node.style.top = '68px'; panel.append(button.node); tl.fromTo(button.knob, cue('off') + .42, .3, { x: button.travel }, { x: 0 }, 'inOut').fromTo(button.node, cue('off') + .42, .3, { background: INK.action }, { background: '#A9B2C4' });
    const press = finger(), hand = svg([0, 0, W, H], null, s('g', { transform: 'translate(900 850)' }, press.node)); add(hand); tl.from(hand, cue('off') - .1, .4, { y: 520 }, 'out'); tap(tl, { element: press.node, halo: press.halo }, cue('off') + .42); tl.sound('switch', cue('off') + .48).to(hand, cue('off') + .95, .4, { y: 560 }, 'in');
    const off = badge(800, 400, 104, 'no'); add(off.element); showBadge(tl, off, cue('off') + .75, 'lock');
    const route = h('div', { css: `position:absolute;left:70px;top:962px;width:940px;height:92px;border-radius:46px;background:${INK.gold};color:${INK.night};display:flex;align-items:center;justify-content:center;gap:24px;font:700 45px Inter;white-space:nowrap` }, ...['Menu', '›', 'Paramètres', '›', 'Confidentialité'].map(text => h('span', text))); add(route); tl.from(route, cue('path') - .05, .5, { y: 260, opacity: 0 }, 'back'); tl.sound('pop', cue('path'));
  },

  tour(context) {
    const { tl, cue, add } = context;
    const device = phone(110, 124, 860, 934); add(device.node); tl.from(device.node, cue('phone') - .45, .65, { y: 1000, rotate: 5 }, 'back'); tl.sound('swish', cue('phone') - .3);
    const chip = h('div', { css: 'position:absolute;left:240px;top:128px;padding:14px 32px;border-radius:40px;background:#EAF0FE;font:600 36px/44px Inter;white-space:nowrap' }, 'Modèle proposé'); device.screen.append(chip);
    const feed = [bubble('Bonjour !', 'user'), bubble('Bonjour ! Que puis-je faire pour vous ?', 'bot')]; device.feed.style.top = '196px'; device.feed.append(feed[0].node, feed[1].node); device.composerText.append(h('span', { css: `color:${INK.muted}` }, 'Votre demande'));
    // One spotlight travels from zone to zone.
    const zones = [['menu', 1, 'Menu', [150, 160, 88, 84]], ['model', 2, 'Modèle', [358, 260, 370, 88]], ['new', 3, 'Nouvelle conversation', [842, 158, 88, 88]], ['answers', 4, 'Réponses', [140, 352, 800, 330]], ['plus', 5, 'Joindre', [162, 916, 84, 92]], ['field', 6, 'Votre demande', [226, 904, 566, 116]], ['send', 7, 'Envoyer', [812, 910, 104, 104]]];
    const light = box(0, 0, 100, 100, `border-radius:44px;box-shadow:0 0 0 9px ${INK.gold},0 0 0 2400px rgb(20 33 61/.52)`); add(box(110, 124, 860, 934, 'overflow:hidden;border-radius:68px', light)); tl.from(light, cue('menu') - .1, .3, { opacity: 0 });
    const tag = h('div', { css: `position:absolute;left:0;top:0;display:flex;align-items:center;gap:22px;padding:12px 40px 12px 12px;border-radius:60px;background:${INK.gold};color:${INK.night};font:700 50px/1 Inter;white-space:nowrap;box-shadow:0 18px 40px -14px rgb(0 0 0/.5)` }, h('span', { css: `width:88px;height:88px;border-radius:50%;background:${INK.night};color:#fff;display:grid;place-items:center;font:700 54px/1 Fraunces` }, '1'), h('span', '')); add(tag);
    const spots = [[260, 158], [250, 372], [330, 262], [300, 706], [170, 786], [270, 786], [500, 786]];
    zones.forEach(([name, , , [x, y, width, height]], index) => { const at = cue(name) - .12, box2 = { left: x - 110, top: y - 124, width, height }; if (!index) tl.fromTo(light, at, .01, box2, box2); else tl.to(light, at, .42, box2, 'inOut'); tl.sound('pop', at + .1, { step: index }); });
    let shown = -1;
    tl.each(time => { let index = -1; zones.forEach(([name], position) => { if (time >= cue(name) - .1) index = position; }); tag.style.display = index < 0 ? 'none' : 'flex'; if (index < 0) { shown = -1; return; } if (index !== shown) { tag.firstChild.textContent = String(zones[index][1]); tag.lastChild.textContent = zones[index][2]; shown = index; } const p = clamp((time - cue(zones[index][0]) + .1) / .3), e = 1 - (1 - p) ** 3; tag.style.transform = `translate(${spots[index][0]}px,${(spots[index][1] + (1 - e) * 26).toFixed(1)}px) scale(${(.8 + e * .2).toFixed(3)})`; tag.style.opacity = clamp(p * 2.4); });
  },

  habit(context) {
    const { tl, cue, add, start } = context;
    const make = (x, colour, name, sign) => { const node = paper(x, 330, 450, 660, 'border-radius:48px;overflow:hidden', h('div', { css: `height:132px;background:${colour};display:flex;align-items:center;justify-content:center;gap:20px;font:700 46px Inter;white-space:nowrap` }, icon(sign, 64), name)); add(node); return node; };
    const one = make(70, '#C9D8FF', 'Réunion', 'calendar'), two = make(560, '#FFE08A', 'Archives', 'folder');
    const rule = h('div', { css: `position:absolute;left:0;top:150px;width:${W}px;text-align:center;font:700 66px/80px Fraunces` }, 'Un sujet, une conversation'); add(rule); tl.from(rule, cue('rule') - .1, .5, { y: -260 }, 'back');
    tl.from(one, start, .55, { y: 900 }, 'back').from(one, 0, .01, { x: 245 }).to(one, 0, .01, { x: 245 }).to(one, cue('new') - .1, .5, { x: 0 }, 'inOut').from(two, cue('new') - .05, .55, { x: 700, rotate: 12 }, 'back'); tl.sound('swish', cue('new') - .05).sound('pop', cue('new') + .2);
    const pills = Array.from({ length: 6 }, (_, index) => { const second = index % 2, node = h('div', { css: `position:absolute;left:${second ? 610 : 120}px;top:${506 + Math.floor(index / 2) * 146}px;width:350px;height:112px;border-radius:40px;background:${second ? '#FFF1C9' : '#E3EBFF'};padding:32px 34px;box-shadow:0 10px 24px -14px rgb(20 33 61/.5)` }, ...lines([92, 60], { height: 16, gap: 16, colour: second ? '#E0B24A' : '#7F9CEB' })); add(node); tl.from(node, start + .35 + index * .1, .35, { scale: 0 }, 'pop'); if (second) tl.from(node, 0, .01, { x: 0 }); return node; });
    // Mixed in one conversation first; each goes home when the second one opens.
    tl.each(time => pills.forEach((node, index) => { const p = clamp((time - cue('clean') + .5 - index * .06) / .6), e = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2, second = index % 2, mixedX = second ? 420 - 610 + [0, 60, -40][Math.floor(index / 2)] : 330 - 120 + [-60, 40, -20][Math.floor(index / 2)]; const shake = (1 - e) * Math.sin(time * 5 + index * 2) * 6, early = clamp((time - cue('new') + .1) / .5) * (1 - e) * (second ? -245 : -245); node.style.translate = `${((1 - e) * mixedX + early + shake).toFixed(1)}px ${((1 - e) * (second ? 34 : -26) + 0).toFixed(1)}px`; node.style.rotate = `${((1 - e) * (second ? 7 : -6)).toFixed(2)}deg`; }));
    const messy = badge(790, 350, 60, 'no'); add(messy.element); showBadge(tl, messy, start + 1.15, 'doubt'); tl.fadeOut(messy.element, cue('new') - .2, .2);
    [500, 990].forEach((x, index) => { const ok = badge(x, 350, 54, 'ok'); add(ok.element); showBadge(tl, ok, cue('clean') + .5 + index * .2, index ? 'success' : 'tickup'); });
  },

  go: context => finale(context, [['person', 'Votre compte'], ['shield', 'Le réglage'], ['chat', 'Bonjour !']]),
};
