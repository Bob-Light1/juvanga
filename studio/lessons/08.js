import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, learner, person, assistant } from '../engine/cast.js';
import { badge, box, bubble, calendar, confetti, hitStamp, highlight, lines, magnifier, padlock, paper, rich, showBadge, sparkles, stamp, sun, title, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, closing, floats, mention, moods, place, pose, talk } from '../engine/shared.js';
import { parts } from './03.js';

/** A step opens with its number, which then takes its place at the top of the scene. */
function step(context, number, text, at, colour) {
  const { tl, add } = context;
  const disc = h('div', { css: `position:absolute;left:54px;top:132px;width:150px;height:150px;border-radius:50%;background:${colour};color:#fff;display:grid;place-items:center;font:700 96px/1 Fraunces` }, String(number)), name = box(236, 156, 780, null, `font:700 84px/100px Fraunces;color:${INK.night}`, text);
  add(disc, name);
  tl.fromTo(disc, at, .45, { x: 411, y: 420, scale: 0, rotate: -90 }, { x: 411, y: 420, scale: 3.2, rotate: 0 }, 'pop').to(disc, at + .62, .5, { x: 0, y: 0, scale: 1 }, 'inOut').from(name, at + .85, .4, { x: 160, opacity: 0 }, 'back');
  tl.sound('impact', at + .05).sound('swish', at + .62);
}

export const scenes = {
  hook(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[960, 220, 170, '#FFE9B8', 0]]);
    // The mail room and its shutter.
    const front = box(330, 180, 690, 640, `background:#F7E3BD;border:12px solid ${INK.night};border-bottom:0;border-radius:40px 40px 0 0;overflow:hidden`), sign = h('div', { css: `position:absolute;left:0;right:0;top:0;height:128px;background:${INK.action};color:#fff;display:flex;align-items:center;justify-content:center;gap:24px;font:700 54px Inter` }, icon('mail', 74, '#fff'), 'Bureau courrier');
    const inside = box(60, 180, 546, 470, 'border-radius:22px;background:#FFF9EC;overflow:hidden', ...[0, 1, 2].map(row => box(30, 40 + row * 140, 486, 100, 'display:flex;gap:14px;border-bottom:12px solid #D6A95F', ...[0, 1, 2, 3].map(index => h('div', { css: `flex:1;margin-top:${(index * 7 + row * 5) % 26}px;border-radius:8px;background:${['#C9D8FF', '#FFE08A', '#BFE8D6', '#FFCDBF'][(index + row) % 4]}` }))))), shutter = box(0, 0, 546, 470, 'background:repeating-linear-gradient(180deg,#8FA3CF 0 34px,#7C91C2 34px 40px)');
    inside.append(shutter); front.append(sign, inside); add(front); tl.from(front, start, .6, { y: 900 }, 'back').from(shutter, cue('memo') + 1.15, .55, { y: -480 }, 'bounce'); tl.sound('shutter', cue('memo') + 1.35);
    const closed = stamp('Inventaire', INK.danger, 74); closed.style.left = '440px'; closed.style.top = '384px'; add(closed); hitStamp(tl, closed, cue('memo') + 2.1, -7);
    const day = calendar('après-midi', 'Jeudi'); day.style.left = '54px'; day.style.top = '170px'; day.lastChild.style.cssText = 'font:700 48px/120px Inter'; add(day); tl.from(day, cue('memo') - .05, .55, { y: -500, rotate: -20 }, 'bounce'); tl.sound('impact', cue('memo') + .2);
    const floor = box(-20, 820, W + 40, 300, 'background:#EBCB92;border-top:14px solid #D6A95F'); add(floor);
    const chief = person({ hair: 'bald', skin: '#6F4329', suit: '#3A4A70', glasses: true, beard: true, tie: true, accent: INK.dawn, arms: true, seed: 6 }), left = place(context, chief, 250, 690, 1.42); tl.from(left.holder, cue('chief') - .15, .6, { x: -620 }, 'back'); talk(context, chief, cue('chief'), cue('ready') - .2); pose(tl, chief.armRight, cue('chief') + .4, .45, 'show'); pose(tl, chief.armRight, cue('ready') - .2, .45, 'rest', 'inOut');
    const her = learner({ hold: 'notebook' }), right = place(context, her, 800, 700, 1.42); tl.from(right.holder, cue('chief') + .35, .6, { x: 620 }, 'back'); tl.sound('swish', cue('chief'), { gain: .7 });
    const bot = assistant({ seed: 3 }), top = place(context, bot, 524, 640, .82, { idle: false }); tl.from(top.holder, cue('ready') - .05, .55, { scale: 0, y: 60 }, 'pop'); chatter(context, bot, 0, 0); moods(context, bot, [[0, 'happy']]); tl.sound('pop', cue('ready'), { step: 3 }); mention(context);
  },

  ask(context) {
    const { tl, cue, add } = context;
    floats(context, [[1000, 1000, 210, '#fff', 0]]); step(context, 1, 'Demandez', cue('one'), INK.action);
    const texts = { c: 'Je travaille au secrétariat d’un office public.', d: 'Rédigez une note au personnel.', f: 'Quatre phrases, ton courtois.', l: 'N’ajoutez ni nom, ni heure.' };
    ['c', 'd', 'f', 'l'].forEach((key, index) => {
      const part = parts[key], node = box(54, 322 + index * 182, 972, 166, `border-radius:44px;background:${part.colour};display:flex;align-items:center;gap:32px;padding:0 34px`, h('div', { css: 'flex:none;width:106px;height:106px;border-radius:50%;background:#fff;display:grid;place-items:center' }, icon(part.icon, 66)), h('div', h('div', { css: `font:700 48px/56px Inter;color:${part.ink}` }, part.name), h('div', { css: 'font:400 36px/46px Inter;white-space:nowrap' }, texts[key]))); add(node);
      const at = cue(key) - .12; tl.from(node, at, .5, { y: -1100, rotate: index % 2 ? 9 : -9 }, 'bounce'); tl.sound('snap', at + .28, { step: index * 2 });
    });
    mention(context);
  },

  protect(context) {
    const { tl, cue, add } = context;
    step(context, 2, 'Protégez', cue('two'), INK.danger);
    const lock = padlock(560, INK.gold), layer = svg([0, 0, W, H], null, s('g', { transform: 'translate(540 650)' }, s('g', { css: 'transform-box:fill-box;transform-origin:center' }, lock.node))); add(layer); tl.from(layer, cue('two') + .95, .5, { y: 700 }, 'back'); lock.shackle.style.transformBox = 'fill-box'; lock.shackle.style.transformOrigin = '0 100%'; tl.from(lock.shackle, cue('two') + 1.3, .3, { y: -20, rotate: -24 }, 'in'); tl.sound('lock', cue('two') + 1.5);
    const tag = (x, y, text, sign, at, from) => { const node = h('div', { css: `position:absolute;left:${x}px;top:${y}px;display:flex;align-items:center;gap:20px;padding:22px 34px;border-radius:32px;background:#fff;box-shadow:0 22px 50px -20px rgb(20 33 61/.5);font:600 45px/54px Inter;white-space:nowrap` }, icon(sign, 62), text); add(node); tl.from(node, at, .28, { x: from }, 'in').to(node, at + .28, .14, { x: from / 30 }, 'out').to(node, at + .42, .55, { x: from * 1.1, y: 420, rotate: from / 30 }, 'in'); tl.sound('swish', at, { gain: .5 }).sound('block', at + .27); };
    tag(60, 480, 'M. Exemple', 'person', cue('n'), -900); tag(640, 600, 'Mme Exemple', 'person', cue('n') + .32, 900); tag(60, 700, '6XX XX XX', 'phone', cue('s'), -900); tag(650, 800, 'salaires', 'coins', cue('s') + .32, 900);
    const ok = badge(540, 700, 90, 'ok'); add(ok.element); showBadge(tl, ok, cue('s') + 1, 'success'); mention(context);
  },

  check(context) {
    const { tl, cue, add } = context;
    step(context, 3, 'Vérifiez', cue('three'), INK.leaf);
    const text = rich('Le bureau courrier sera fermé {j:jeudi} {h:après-midi} pour inventaire. Les plis urgents sont reçus {p:au secrétariat de direction}. Reprise normale {r:vendredi à 8 h}.');
    const note = paper(54, 322, 972, 560, 'padding:46px 52px;font:400 48px/80px Inter;border-radius:44px', text.node); add(note); tl.from(note, cue('three') + .9, .55, { y: 800, rotate: 4 }, 'back'); tl.sound('paper', cue('three') + .95);
    const names = [['j', 'jour'], ['h', 'demi-journée'], ['p', 'lieu'], ['r', 'reprise']], left = [54, 238, 598, 776];
    names.forEach(([key, name], index) => {
      highlight(tl, text.marks[key], cue(key) + .05, ['info', 'check', 'good', 'avoid'][index]);
      const node = h('div', { css: `position:absolute;left:${left[index]}px;top:918px;width:${[168, 344, 162, 250][index]}px;height:112px;border-radius:40px;background:${['#C9D8FF', '#FFE08A', '#B9E6D3', '#FFC9BC'][index]};display:flex;align-items:center;justify-content:center;font:700 42px Inter;white-space:nowrap` }, name); add(node); tl.pop(node, cue(key), { step: index }); const ok = badge(left[index] + [168, 344, 162, 250][index] - 16, 924, 32, 'ok'); add(ok.element); showBadge(tl, ok, cue(key) + .45, 'tickup');
    });
    mention(context);
  },

  traps(context) {
    const { tl, cue, add } = context;
    add(weave(108, '#fff', .05));
    const head = title('Trois pièges', 0, 150, W, 100, `text-align:center;color:${INK.gold}`); add(head); tl.from(head, context.start, .5, { scale: .3, opacity: 0 }, 'pop'); tl.sound('doubt', context.start + .1);
    const rows = [['t1', '« … à partir de 13 h »', 'Heure inventée'], ['t2', '« … M. Exemple, responsable »', 'Nom ajouté'], ['t3', '« … toute la journée »', 'Durée changée']].map(([name, quote, label], index) => {
      const node = paper(70, 320 + index * 232, 940, 200, 'border-radius:44px;padding:0 50px;display:flex;align-items:center;font:500 47px/60px Inter', quote); add(node); const seal = stamp(label, INK.danger, 52); seal.style.left = `${[486, 560, 500][index]}px`; seal.style.top = `${446 + index * 232}px`; add(seal);
      const at = cue(name) - .1; tl.from(node, at, .5, { x: index % 2 ? 1150 : -1150, rotate: index % 2 ? 8 : -8 }, 'back'); tl.sound('swish', at, { gain: .6 }); hitStamp(tl, seal, at + .85, [-5, 4, -4][index]); return [node, seal];
    });
    const at = cue('four') - .2; tl.to([head, ...rows.flat()], at, .4, { y: -1200, opacity: 0 }, 'in', .02);
    const disc = h('div', { css: `position:absolute;left:54px;top:132px;width:150px;height:150px;border-radius:50%;background:${INK.gold};color:${INK.night};display:grid;place-items:center;font:700 96px/1 Fraunces` }, '4'), name = box(236, 156, 780, null, 'font:700 84px/100px Fraunces;color:#fff', 'Corrigez'); add(disc, name); tl.fromTo(disc, at + .15, .45, { x: 411, y: 420, scale: 0, rotate: -90 }, { x: 411, y: 420, scale: 3.2, rotate: 0 }, 'pop').to(disc, at + .72, .5, { x: 0, y: 0, scale: 1 }, 'inOut').from(name, at + .95, .4, { x: 160, opacity: 0 }, 'back'); tl.sound('impact', at + .2);
    const ask = bubble('La fermeture concerne seulement l’après-midi. Retirez l’heure et le nom.', 'user'); Object.assign(ask.node.style, { position: 'absolute', left: '110px', top: '350px', width: '860px', maxWidth: 'none', font: '500 52px/72px Inter', padding: '44px 52px', margin: 0 }); add(ask.node); tl.from(ask.node, at + 1.05, .5, { y: 500, scale: .7, opacity: 0 }, 'back'); tl.sound('send', at + 1.1);
    const sheet = paper(300, 660, 480, 380, 'padding:46px 44px', h('div', { css: 'font:700 44px/1 Fraunces;margin-bottom:32px' }, 'Note'), ...lines([100, 86, 94, 70, 90], { height: 19, gap: 26 })); add(sheet); tl.from(sheet, cue('read') - .4, .5, { y: 520 }, 'back');
    const glass = magnifier(96), layer = svg([0, 0, W, H], null, glass); add(layer); tl.each(time => { const t = clamp((time - cue('read') + .1) / 1.7); layer.style.display = time > cue('read') - .1 ? '' : 'none'; glass.setAttribute('transform', `translate(${(360 + 340 * Math.abs(((t * 3) % 2) - 1)).toFixed(1)} ${(740 + t * 210).toFixed(1)})`); }); tl.sound('scan', cue('read')); mention(context);
  },

  note(context) {
    const { tl, cue, add, start } = context;
    const board = box(50, 126, 980, 920, 'border-radius:44px;background:#D9A866;border:22px solid #A8733A;box-shadow:inset 0 14px 40px rgb(80 45 10/.3)'); add(board); tl.from(board, start - .2, .55, { y: 700 }, 'back');
    const note = paper(120, 186, 840, 800, 'padding:62px 62px;border-radius:18px', h('div', { css: 'font:700 60px/70px Fraunces;margin-bottom:28px' }, 'Note d’information'), h('div', { css: 'font:400 42px/66px Inter' }, 'Chers collègues, le bureau courrier sera exceptionnellement fermé ce jeudi après-midi pour cause d’inventaire. Pendant cette fermeture, les plis urgents seront reçus au secrétariat de direction. Le service reprendra normalement vendredi à 8 h. Merci de votre compréhension.')); add(note);
    tl.from(note, cue('note') - .1, .65, { y: 1100, rotate: 14 }, 'back').to(note, cue('note') + .5, .4, { rotate: -1.2 }); tl.sound('paper', cue('note'));
    const tack = x => { const node = svg([x, 176, 90, 90], [-45, -45, 90, 90], s('circle', { cx: 5, cy: 9, r: 26, fill: '#14213D', opacity: .25 }), s('circle', { r: 26, fill: INK.danger }), s('circle', { cx: -8, cy: -9, r: 8, fill: '#fff', opacity: .7 })); add(node); tl.from(node, cue('note') + .62 + (x > 500 ? .16 : 0), .22, { scale: 3.4, opacity: 0 }, 'in'); tl.sound('block', cue('note') + .82 + (x > 500 ? .16 : 0), { gain: .7 }); }; tack(180); tack(800);
    const seal = stamp('Prête', INK.leaf, 120); seal.style.left = '560px'; seal.style.top = '850px'; add(seal); hitStamp(tl, seal, cue('post') - .05, -9);
    add(sparkles(tl, cue('post') + .25, [[120, 260, 46], [980, 380, 52], [110, 820, 38], [990, 720, 34], [540, 150, 40]], '#fff')); mention(context);
  },

  end(context) {
    const { tl, cue, add, start, end } = context;
    // A blank page, then three skills, then the whole sun of the course.
    const blank = paper(330, 230, 420, 560, 'display:grid;place-items:center;border-radius:30px', h('div', { css: `width:8px;height:88px;background:${INK.action};border-radius:4px` })); add(blank); tl.from(blank, cue('page') - .15, .5, { y: 700, rotate: 8 }, 'back').to(blank, cue('ask') - .3, .35, { scale: 0, rotate: -30 }, 'in'); tl.each(time => { blank.firstChild.style.opacity = Math.sin(time * 6.5) > -.2 ? 1 : 0; }); tl.sound('paper', cue('page'));
    const rising = sun(312, { rays: 8, colour: '#FFF3D2' }), halo = svg([540, 520, 1, 1], null, rising.node); add(halo); tl.from(halo, cue('ask') - .25, .9, { y: 900, scale: .5 }, 'expo'); tl.each(time => rising.crown.setAttribute('transform', `rotate(${(time * 7).toFixed(2)})`)); rising.rays.forEach((ray, index) => { tl.from(ray, cue('sun') + index * .12, .3, { opacity: .16 }, 'out'); tl.sound('tickup', cue('sun') + index * .12, { step: index, gain: .7 }); });
    const her = learner({ arms: true, hold: 'none' }), { holder } = place(context, her, 540, 505, 1.95); tl.from(holder, cue('ask') - .2, .7, { y: 1300 }, 'back'); talk(context, her, cue('ask'), end - 1.6); for (const arm of her.arms) pose(tl, arm, cue('go'), .45, 'cheer');
    [['ask', 'chat', 'Demander', '#C9D8FF'], ['check', 'search', 'Vérifier', '#BFE8D6'], ['protect', 'shield', 'Protéger', '#FFCDBF']].forEach(([name, sign, text, colour], index) => { const node = h('div', { css: 'position:absolute;top:826px;width:308px;height:236px;border-radius:38px;background:#fff;box-shadow:0 30px 60px -26px rgb(20 33 61/.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font:700 44px Inter' }, medal(sign, 118, colour, INK.night), text); node.style.left = `${60 + index * 326}px`; add(node); tl.from(node, cue(name) - .1, .55, { y: 330, rotate: index * 6 - 6 }, 'pop').from(node, cue(name) - .1, .12, { opacity: 0 }); tl.sound('pop', cue(name) - .05, { step: index * 2 }); });
    add(confetti(tl, cue('go'), { count: 90, seed: 21, duration: 3.6 })); tl.sound('chime', cue('go') + .1); void start;
    closing(context);
  },
};
