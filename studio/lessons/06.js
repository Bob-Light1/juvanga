import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, learner, assistant } from '../engine/cast.js';
import { arrow, badge, box, bubble, clock, drawn, highlight, hitStamp, lines, paper, rich, showBadge, stamp, stroke, title } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place } from '../engine/shared.js';
import { parts } from './03.js';

const said = (text, who, css) => { const item = bubble(text, who); Object.assign(item.node.style, { position: 'absolute', maxWidth: 'none', marginBottom: 0 }); item.node.style.cssText += css; return item.node; };

export const scenes = {
  hook(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[930, 260, 190, '#FFE9B8', 0], [90, 480, 90, '#fff', 2]]);
    const her = learner({ arms: true, hold: 'none' }), { holder } = place(context, her, 250, 590, 1.3); tl.from(holder, start, .6, { y: 500 }, 'back'); her.gaze.y = 2;
    const desk = box(-60, 836, W + 120, 420, 'background:#EBCB92;border-top:18px solid #D6A95F'); add(desk);
    const letter = paper(96, 742, 330, 250, 'padding:30px 32px;border-radius:14px', h('div', { css: 'font:700 36px/1 Fraunces;margin-bottom:22px' }, 'Courrier'), ...lines([100, 88, 96, 60], { height: 15, gap: 18 })); add(letter);
    tl.from(letter, start + .15, .5, { y: 420, rotate: -16 }, 'back').to(letter, start + .15, .01, { rotate: -4 });
    const ask = said('Quelles sont les dates importantes de ce courrier ?', 'user', ';left:60px;top:136px;width:760px;font-size:48px;line-height:62px;border-bottom-right-radius:40px;border-bottom-left-radius:12px;margin:0'); add(ask); tl.pop(ask, cue('ask') - .1, { sound: 'send' });
    const bot = assistant({ seed: 3 }), second = place(context, bot, 800, 676, 1.3, { idle: false }); tl.from(second.holder, cue('ask') + .5, .6, { x: 520 }, 'back');
    chatter(context, bot, cue('what'), cue('what') + 1); moods(context, bot, [[0, 'calm'], [cue('what'), 'doubt'], [cue('guess'), 'sure'], [cue('read') + .25, 'wide'], [cue('read') + .9, 'happy']]);
    const what = said('Quel courrier ?', 'bot', ';left:580px;top:306px;font-size:52px;line-height:62px;font-weight:700;background:#fff;box-shadow:0 20px 44px -18px rgb(20 33 61/.4);border-bottom-left-radius:40px;border-bottom-right-radius:12px'); add(what); tl.pop(what, cue('what') - .08, { sound: 'receive' });
    // The assistant wears a blindfold until it receives the letter.
    const band = s('g', { css: 'transform-box:fill-box;transform-origin:center' }, s('path', { d: 'M-126 -34Q0 -52 126 -34L124 22Q0 6 -124 22Z', fill: INK.gold, stroke: INK.night, 'stroke-width': 5, 'stroke-linejoin': 'round' }), s('path', { d: 'M118 -20L168 -48L160 -8L176 26L120 6Z', fill: INK.sunDeep, stroke: INK.night, 'stroke-width': 5, 'stroke-linejoin': 'round' }), stroke('M-90 -14Q0 -28 90 -14', '#fff', 5, { opacity: .5 }));
    bot.float.append(band); tl.from(band, cue('blind') - .12, .34, { x: 420, rotate: 30, opacity: 0 }, 'back').to(band, cue('read') - .05, .5, { x: 260, y: -420, rotate: 150, opacity: 0 }, 'in'); tl.sound('swish', cue('blind') - .1);
    tl.to([ask, what], cue('guess') - .3, .35, { y: -420, opacity: 0 }, 'in');
    // Without the letter, dates come out at random.
    const guesses = [['le 3 mai ?', 470, 190, -7], ['mardi ?', 760, 320, 6], ['le 20 juin ?', 170, 330, 5]].map(([text, x, y, tilt], index) => {
      const node = h('div', { css: `position:absolute;left:${x}px;top:${y}px;padding:20px 34px;border-radius:26px;background:#fff;border:6px dashed ${INK.danger};color:${INK.danger};font:700 48px/56px Inter;white-space:nowrap` }, text); add(node);
      const at = cue('guess') + .1 + index * .32; tl.from(node, at, .5, { x: 800 - x, y: 600 - y, scale: .1, rotate: 200, opacity: 0 }, 'pop').to(node, at + .5, .01, { rotate: tilt }).to(node, cue('read') - .1 + index * .08, .55, { y: 1100, rotate: tilt * 8 }, 'in'); tl.sound('dice', at, { step: index }); return node;
    }); void guesses;
    tl.to(letter, cue('read') + .1, .7, { x: 230, y: -500, rotate: 2, scale: 1.4 }, 'inOut'); tl.sound('paper', cue('read') + .1);
    [[.3, 0], [.56, 1]].forEach(([, row]) => { const mark = box(32, 86 + row * 66, 200, 24, 'background:rgb(245 184 46/.6);border-radius:12px;transform-origin:0 50%'); letter.append(mark); tl.from(mark, cue('read') + .85 + row * .25, .3, { scaleX: 0 }, 'inOut'); tl.sound('marker', cue('read') + .85 + row * .25, { gain: .7 }); });
    mention(context);
  },

  ways(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[1010, 180, 170, '#fff', 0], [70, 1000, 150, '#fff', 2]]);
    // The number first, then the three ways push it away.
    const three = title('3', 0, 200, W, 560, `text-align:center;color:${INK.action}`), word = box(0, 830, W, null, 'text-align:center;font:700 76px/90px Inter', 'façons de montrer'); add(three, word);
    tl.from(three, start, .5, { scale: 0, rotate: -30 }, 'pop').from(word, start + .3, .4, { y: 90, opacity: 0 }, 'back').to([three, word], cue('w1') - .25, .3, { y: -900, opacity: 0 }, 'in'); tl.sound('pop', start + .05);
    const rows = [['w1', 'Coller le texte', 'fonctionne partout', '#DCE6FF'], ['w2', 'Joindre un fichier', 'avec le bouton +', '#FFE9B8'], ['w3', 'Prendre une photo', 'bien nette, de la page', '#C5E8D9']];
    const art = rows.map(([name, text, detail, ground], index) => {
      const scene = s('svg', { viewBox: '0 0 320 276', width: 320, height: 276, css: `flex:none;background:${ground};border-radius:40px` });
      const row = paper(54, 136 + index * 306, 972, 292, 'display:flex;align-items:center;gap:44px;padding:8px;border-radius:48px', scene, h('div', h('div', { css: 'font:700 57px/66px Inter' }, text), h('div', { css: `font:400 44px/58px Inter;color:${INK.muted}` }, detail))); add(row);
      const at = cue(name) - .15; tl.from(row, at, .55, { x: index % 2 ? -1150 : 1150, rotate: index % 2 ? -4 : 4 }, 'back'); tl.sound('swish', at, { gain: .7 }); return scene;
    });
    const sheet = (x, y, w, hgt, rows2, colour = '#fff') => s('g', { transform: `translate(${x} ${y})` }, s('rect', { width: w, height: hgt, rx: 12, fill: colour, stroke: INK.night, 'stroke-width': 6 }), ...rows2.map((width, row) => stroke(`M20 ${30 + row * 25}H${20 + (w - 40) * width}`, INK.action, 8, { opacity: .75 })));
    // 1. The text itself travels to the field.
    const target = s('g', {}, s('rect', { x: 170, y: 128, width: 126, height: 112, rx: 18, fill: '#fff', stroke: INK.action, 'stroke-width': 6, 'stroke-dasharray': '14 12' })), copy = s('g', { css: 'transform-box:fill-box' }, ...[1, .8, .95, .6].map((width, row) => stroke(`M46 ${70 + row * 25}H${46 + 74 * width}`, INK.dawn, 9)));
    art[0].append(sheet(26, 40, 114, 140, [1, .8, .95, .6]), target, copy); tl.to(copy, cue('w1') + .55, .55, { x: 146, y: 78 }, 'inOut'); tl.sound('snap', cue('w1') + 1.05);
    // 2. The plus button opens and the file comes out.
    const plus = s('g', { css: 'transform-box:fill-box;transform-origin:center' }, s('circle', { cx: 92, cy: 138, r: 54, fill: INK.action }), stroke('M92 110V166M64 138H120', '#fff', 12)), file = s('g', { css: 'transform-box:fill-box;transform-origin:0 50%' }, sheet(184, 66, 108, 144, [1, .8, .95, .6]), s('rect', { x: 200, y: 176, width: 76, height: 40, rx: 10, fill: INK.dawn }), s('text', { x: 238, y: 205, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#fff', 'font-family': 'Inter' }, 'PDF'));
    art[1].append(file, plus); tl.to(plus, cue('w2') + .5, .1, { scale: .82 }).to(plus, cue('w2') + .6, .35, { scale: 1 }, 'spring').from(file, cue('w2') + .65, .5, { x: -120, scale: 0 }, 'pop'); tl.sound('tap', cue('w2') + .55).sound('pop', cue('w2') + .7);
    // 3. The viewfinder closes on the page, then the flash.
    const page = sheet(104, 52, 112, 172, [1, .8, .95, .6, .9]), frame = s('g', { css: 'transform-box:fill-box;transform-origin:center' }, stroke('M62 62V34H92M228 34H258V62M258 214V242H228M92 242H62V214', INK.leaf, 11)), flash = s('rect', { width: 320, height: 276, fill: '#fff' });
    art[2].append(page, frame, flash); tl.from(frame, cue('w3') + .2, .6, { scale: 1.45, rotate: 9 }, 'back').set(flash, 0, { opacity: 0 }).to(flash, cue('w3') + .95, .05, { opacity: 1 }).to(flash, cue('w3') + 1.02, .4, { opacity: 0 }, 'out'); tl.sound('shutter', cue('w3') + .92);
  },

  ask(context) {
    const { tl, cue, add, start, end } = context;
    floats(context, [[1000, 990, 200, '#F1F4FA', 0]]);
    const rows = [['t1', 'c', 'Ce que c’est', '« Voici le courrier reçu ce matin. »'], ['t2', 'd', 'Ce que vous voulez', '« Listez toutes les dates. »'], ['t3', 'l', 'La limite', '« N’utilisez que ce courrier et citez la phrase d’origine. »']];
    rows.forEach(([name, part, text, quote], index) => {
      const slot = box(60, [146, 372, 598][index], 960, index === 2 ? 262 : 204, `border-radius:48px;border:6px dashed #B9C6E6;display:flex;align-items:center;padding:0 60px;font:700 88px/1 Fraunces;color:#B9C6E6`, String(index + 1)); add(slot); tl.from(slot, start + .1 + index * .16, .45, { scale: .8, opacity: 0 }, 'pop').fadeOut(slot, cue(name) + .2, .15); tl.sound('pop', start + .1 + index * .16, { step: index, gain: .5 });
      const tone = parts[part], y = [146, 372, 598][index], node = box(60, y, 960, index === 2 ? 262 : 204, `border-radius:48px;background:${tone.colour};display:flex;align-items:center;gap:36px;padding:0 44px`, h('div', { css: `flex:none;width:112px;height:112px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 66px/1 Fraunces;color:${tone.ink}` }, String(index + 1)), h('div', h('div', { css: `font:700 52px/62px Inter;color:${tone.ink}` }, text), h('div', { css: 'font:400 44px/58px Inter' }, quote))); add(node);
      const at = cue(name) - .12; tl.from(node, at, .55, { y: 900, rotate: index % 2 ? 6 : -6 }, 'back'); tl.sound('pop', at + .1, { step: index * 2 });
      if (index < 2) tl.to(node, cue(rows[index + 1][0]), .4, { scale: .97 }, 'out'); else tl.to(node, at + .8, .22, { scale: 1.035 }, 'back').to(node, at + 1.05, .3, { scale: 1 });
    });
    const chip = h('div', { css: `position:absolute;left:60px;top:896px;height:122px;border-radius:40px;background:${INK.night};color:#fff;display:flex;align-items:center;gap:24px;padding:0 44px;font:600 43px Inter;white-space:nowrap` }, icon('clip', 66, '#fff'), 'courrier-fournisseur.pdf'); add(chip); tl.from(chip, cue('t1') + .5, .5, { x: -900 }, 'back'); tl.sound('snap', cue('t1') + .7);
    const send = svg([866, 888, 138, 138], [-69, -69, 138, 138], s('circle', { r: 66, fill: INK.action }), stroke('M0 30V-28M-26 -4L0 -30L26 -4', '#fff', 12)); add(send); tl.pop(send, cue('t3') + .7).to(send, end - .75, .1, { scale: .84 }).to(send, end - .65, .3, { scale: 1 }, 'spring'); tl.sound('send', end - .7); mention(context);
  },

  proof(context) {
    const { tl, cue, add, start } = context;
    const text = rich('… Merci de nous retourner le bon de commande signé avant le {a:15 mars}. La livraison est prévue le {b:2 avril}, entre 8 h et 12 h. …');
    const letter = paper(54, 132, 972, 392, 'padding:36px 50px;font:400 45px/68px Inter;border-radius:30px', h('div', { css: 'font:700 40px/1 Fraunces;margin-bottom:22px;color:#8A5A00' }, 'Le courrier'), text.node); add(letter); tl.from(letter, start - .2, .6, { y: -560, rotate: -4 }, 'back'); tl.sound('paper', start);
    const watch = clock(150), dial = svg([0, 0, W, H], null, s('g', { transform: 'translate(540 790)' }, watch.node)); add(dial); tl.pop(dial, cue('fast') - .35); tl.each(time => { watch.minute.setAttribute('transform', `rotate(${clamp((time - cue('fast') + .2) / 1.1) * 60})`); watch.hour.setAttribute('transform', 'rotate(0)'); }); tl.to(dial, cue('d1') - .35, .3, { opacity: 0, scale: .6 }, 'in'); [0, .3, .6, .9].forEach(at => tl.sound('tick', cue('fast') + at, { gain: .6 }));
    let first;
    [['d1', 'ok1', '15 mars', 'retourner le bon de commande', 'a', [650, 366]], ['d2', 'ok2', '2 avril', 'réceptionner la livraison', 'b', [670, 434]]].forEach(([name, ok, day, todo, mark, from], index) => {
      const y = 604 + index * 232, row = paper(54, y, 972, 204, 'border-radius:44px;display:flex;align-items:center;gap:36px;padding:0 40px', h('div', { css: `flex:none;width:236px;height:132px;border-radius:32px;background:${index ? '#C9D8FF' : '#FFE08A'};display:grid;place-items:center;font:700 54px Inter;white-space:nowrap` }, day.replace(' ', '\u00a0')), h('div', { css: 'font:600 45px/56px Inter;width:480px' }, todo)); add(row);
      const at = cue(name) - .12; tl.from(row, at, .55, { y: 620 }, 'back'); tl.sound('swish', at, { gain: .7 }); highlight(tl, text.marks[mark], cue(name) + .15, index ? 'info' : 'check');
      if (index) tl.to(first, at, .3, { opacity: .28 }).to(first, cue(ok) + .7, .3, { opacity: 1 }); else first = row;
      const link = arrow([300, y + 34], from, index ? -90 : 70, index ? INK.action : '#A35F00', 9), layer = svg([0, 0, W, H], null, ...link.nodes); add(layer); link.show(tl, cue(ok) - .35, .5); tl.fadeOut(layer, index ? cue(ok) + .8 : cue('d2') - .1, .25);
      const tick = badge(930, y + 102, 60, 'ok'); add(tick.element); showBadge(tl, tick, cue(ok) + .25, 'success');
    });
    mention(context);
  },

  crop(context) {
    const { tl, cue, add, start } = context;
    const tab = (text, active) => h('div', { css: `height:84px;padding:0 34px;border-radius:26px 26px 0 0;background:${active ? '#fff' : '#C9D3E8'};display:flex;align-items:center;font:600 38px Inter;color:${INK.night};white-space:nowrap` }, text);
    const mine = tab('Messages', true), other = tab('Relevé de compte'), bar = box(0, 0, 940, 104, 'background:#E2E8F4;display:flex;align-items:flex-end;gap:12px;padding:0 30px', mine, other);
    const name = h('div', { css: 'font:700 46px/58px Inter' }, 'Mme Exemple Awa'), number = h('div', { css: `font:400 42px/54px Inter;color:${INK.muted}` }, '6XX XX XX XX'), head = box(0, 104, 940, 168, 'display:flex;align-items:center;gap:30px;padding:0 42px;border-bottom:4px solid #E3E8F2', medal('person', 108, '#EAF0FE', INK.action), h('div', name, number));
    const useful = box(70, 330, 800, 270, `border-radius:36px;background:#FFF6DC;border:5px solid ${INK.gold};display:flex;align-items:center;gap:34px;padding:0 44px;font:600 48px/64px Inter`, icon('doc', 120), h('div', 'Erreur 42 : le bac à papier est vide.'));
    const shade = box(0, 0, 940, 760, 'border-radius:20px;box-shadow:0 0 0 1600px rgb(20 33 61/.66);outline:8px solid #fff'), view = paper(70, 150, 940, 760, 'overflow:hidden;border-radius:36px', bar, head, useful, h('div', { css: 'position:absolute;left:70px;top:646px;width:800px' }, ...lines([70, 46], { height: 22, gap: 26 })), shade); add(view);
    tl.from(view, start - .1, .6, { y: 900, rotate: 5 }, 'back'); tl.sound('shutter', cue('shot')); const flash = box(0, 0, W, H, 'background:#fff'); add(flash); tl.set(flash, 0, { opacity: 0 }).to(flash, cue('shot'), .05, { opacity: .95 }).to(flash, cue('shot') + .06, .35, { opacity: 0 }, 'out');
    const ring = (cx, cy, rx, ry, at, d) => { const layer = svg([0, 0, W, H], null, drawn(`M${cx - rx * .2} ${cy - ry}C${cx + rx * .9} ${cy - ry * 1.3} ${cx + rx * 1.3} ${cy + ry * .5} ${cx + rx * .4} ${cy + ry * .96}C${cx - rx * .5} ${cy + ry * 1.3} ${cx - rx * 1.25} ${cy + ry * .5} ${cx - rx * .92} ${cy - ry * .3}C${cx - rx * .7} ${cy - ry * .95} ${cx - rx * .1} ${cy - ry * 1.2} ${cx + rx * .3} ${cy - ry * 1.02}`, INK.danger, 9)); add(layer); tl.draw(layer.firstChild, at, .4); tl.sound('wrong', at + .1, { gain: .7, step: d }); return layer; };
    const rings = [ring(473, 309, 261, 41, cue('name'), 0), ring(405, 366, 188, 35, cue('num'), 1), ring(575, 211, 214, 50, cue('tab'), 2)];
    tl.fadeOut(rings, cue('crop') + .1, .25);
    tl.fromTo(shade, cue('crop') + .1, .85, { left: 0, top: 0, width: 940, height: 760 }, { left: 46, top: 306, width: 848, height: 318 }, 'inOut').from(shade, cue('crop') - .15, .25, { opacity: 0 }); tl.sound('snap', cue('crop') + .9);
    const good = badge(964, 460, 62, 'ok'); add(good.element); showBadge(tl, good, cue('crop') + 1.05, 'success');
    const at = cue('conf') - .3; tl.to([view, good.element], at, .4, { x: -1150 }, 'in');
    const secret = paper(280, 190, 520, 680, 'padding:60px 54px', h('div', { css: 'font:700 52px/1 Fraunces;margin-bottom:40px' }, 'Document'), ...lines([100, 86, 94, 70, 96, 60, 88], { height: 22, gap: 30 })); add(secret); tl.from(secret, at + .2, .5, { x: 1000, rotate: 12 }, 'back');
    const seal = stamp('Confidentiel', INK.danger, 98); seal.style.left = '150px'; seal.style.top = '500px'; add(seal); hitStamp(tl, seal, cue('conf') + .55, -10); const no = badge(790, 210, 84, 'no'); add(no.element); showBadge(tl, no, cue('conf') + 1, 'wrong'); mention(context);
  },

  go: context => finale(context, [['doc', 'Un document'], ['chat', 'Une question'], ['search', 'Des preuves']]),
};
