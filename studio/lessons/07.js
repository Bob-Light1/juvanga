import { h, s, svg, clamp, W, H } from '../engine/core.js';
import { INK, learner, person, assistant } from '../engine/cast.js';
import { badge, box, bubble, confetti, drawn, hitStamp, lines, paper, showBadge, sparkles, stamp, stroke, weave } from '../engine/props.js';
import { icon, medal } from '../engine/icons.js';
import { chatter, finale, floats, mention, moods, place, pose } from '../engine/shared.js';

const slogans = ['Bien accueillir, c’est déjà servir.', 'Votre satisfaction, notre priorité.', 'Ici, chaque usager compte.', 'L’accueil, une affaire de cœur.', 'Optimisons l’expérience usager.'];
const tints = ['#C9D8FF', '#FFE08A', '#BFE8D6', '#FFCDBF', '#E3D7FF'];
const card = (index, x, y, width = 940, height = 148, size = 47) => paper(x, y, width, height, `display:flex;align-items:center;gap:34px;padding:0 38px;border-radius:40px;font:600 ${size}px/1.2 Inter;white-space:nowrap`, h('div', { css: `flex:none;width:${height * .6}px;height:${height * .6}px;border-radius:50%;background:${tints[index]};display:grid;place-items:center;font:700 ${size}px/1 Fraunces` }, String(index + 1)), slogans[index]);

export const scenes = {
  hook(context) {
    const { tl, cue, add } = context;
    floats(context, [[980, 1000, 200, '#fff', 0], [70, 170, 110, '#fff', 2]]);
    const cards = slogans.map((_, index) => {
      const node = card(index, 70, 142 + index * 178); add(node);
      const at = cue('five') + index * .17; tl.from(node, at, .5, { x: index % 2 ? 1200 : -1200, y: 300, rotate: index % 2 ? 24 : -24 }, 'back'); tl.sound('snap', at + .15, { step: index });
      tl.to(node, cue('all') + index * .08, .16, { scale: 1.045 }, 'out').to(node, cue('all') + .16 + index * .08, .34, { scale: 1 }, 'spring');
      tl.to(node, cue('which') - .1, .5, { scale: .62, y: 20 - index * 78 - 40, x: index % 2 ? 56 : -56, rotate: index % 2 ? 3 : -3 }, 'inOut');
      return node;
    });
    add(sparkles(tl, cue('all') + .1, [[985, 200, 40], [90, 400, 32], [1000, 560, 36], [80, 760, 30], [990, 920, 38]]));
    tl.sound('chime', cue('all'), { gain: .6 }); tl.sound('swish', cue('which') - .1);
    const her = learner({ arms: true, hold: 'none' }), { holder } = place(context, her, 540, 800, 1.45); tl.from(holder, cue('which') - .1, .55, { y: 620 }, 'back');
    moods(context, her, [[0, 'smile'], [cue('which'), 'doubt']]); pose(tl, her.armRight, cue('which') + .3, .5, 'think', 'inOut');
    tl.each(time => { const t = time - cue('which'); her.gaze.x = t > 0 ? Math.sin(t * 2.6) * 3.4 : 0; her.gaze.y = t > 0 ? -4 : 0; cards.forEach((node, index) => { node.style.translate = t > .5 ? `${(Math.sin(t * 3 + index) * 9).toFixed(1)}px 0` : '0'; }); });
    const asks = [[250, 700, 62], [840, 650, 74], [900, 850, 46]].map(([x, y, r], index) => { const mark = badge(x, y, r, 'ask'); add(mark.element); showBadge(tl, mark, cue('which') + .45 + index * .3, 'doubt'); return mark; }); void asks;
  },

  method(context) {
    const { tl, cue, add, start } = context;
    floats(context, [[540, 480, 360, '#FFF1D3', 0]]);
    const blue = assistant({ seed: 2 }), left = place(context, blue, 268, 470, 1.25, { idle: false }); tl.from(left.holder, start - .1, .5, { x: -600 }, 'back'); chatter(context, blue, 0, 0); moods(context, blue, [[0, 'happy'], [cue('copy'), 'calm']]);
    const green = assistant({ tone: 'leaf', seed: 8 }), right = place(context, green, 812, 470, 1.25, { idle: false }); tl.from(right.holder, cue('second') + .1, .6, { x: 640 }, 'back'); chatter(context, green, 0, 0); moods(context, green, [[0, 'calm'], [cue('copy') + .9, 'wide'], [cue('ask'), 'happy']]); tl.sound('swish', cue('second') + .1).sound('pop', cue('second') + .3);
    const tag = (text, x, colour, at) => { const node = h('div', { css: `position:absolute;left:${x}px;top:660px;width:420px;text-align:center;font:700 42px/52px Inter;color:${colour}` }, text); add(node); tl.from(node, at, .35, { y: 40, opacity: 0 }, 'back'); };
    tag('1re réponse', 58, INK.action, start + .3); tag('second avis', 602, INK.leaf, cue('second') + .5);
    // The five slogans fly from one to the other.
    const pack = slogans.map((_, index) => { const node = paper(150, 700, 230, 60, `border-radius:18px;background:${tints[index]};padding:17px 24px`, ...lines([88 - index * 7], { height: 24, gap: 0, colour: 'rgb(20 33 61/.5)' })); add(node); return node; });
    const at = cue('copy');
    pack.forEach((node, index) => { tl.from(node, start + .4 + index * .06, .35, { scale: 0 }, 'pop'); tl.each(time => { const p = clamp((time - at - index * .11) / .75), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; node.style.translate = `${(544 * e).toFixed(1)}px ${(30 + index * 36 - Math.sin(e * Math.PI) * 420).toFixed(1)}px`; node.style.rotate = `${(Math.sin(e * Math.PI) * 24).toFixed(1)}deg`; }); tl.sound('swish', at + index * .11, { gain: .35 }); });
    const fresh = h('div', { css: `position:absolute;left:230px;top:150px;display:flex;align-items:center;gap:22px;padding:22px 42px;border-radius:60px;background:${INK.night};color:#fff;font:700 45px Inter;white-space:nowrap` }, icon('pen', 58, '#fff'), 'Nouvelle conversation'); add(fresh); tl.pop(fresh, cue('new') - .05).to(fresh, cue('ask') - .3, .3, { y: -260, opacity: 0 }, 'in');
    tl.to(pack, cue('ask') - .35, .3, { opacity: 0, scale: .5 }, 'in', .03);
    const ask = bubble('Classez-les, et expliquez vos critères.', 'user'); Object.assign(ask.node.style, { position: 'absolute', left: '130px', top: '790px', width: '820px', maxWidth: 'none', font: '600 60px/76px Inter', padding: '40px 54px', margin: 0, textAlign: 'center' }); add(ask.node); tl.from(ask.node, cue('ask') - .1, .5, { y: 400, scale: .7 }, 'back'); tl.sound('send', cue('ask') - .05);
  },

  criteria(context) {
    const { tl, cue, add } = context;
    const gauges = [['k1', 'Clarté', 'bulb'], ['k2', 'Longueur', 'scale'], ['k3', 'Ton', 'heart']].map(([name, text, sign], index) => {
      const fill = box(0, 0, 220, 26, `border-radius:20px;background:${INK.leaf};transform-origin:0 50%`), node = paper(54 + index * 330, 136, 312, 304, 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border-radius:46px', medal(sign, 126, tints[index], INK.night), h('div', { css: 'font:700 47px/56px Inter' }, text), h('div', { css: 'position:relative;width:220px;height:26px;border-radius:20px;background:#E3E8F2' }, fill)); add(node);
      tl.pop(node, cue(name) - .1, { from: .3, y: 80, sound: 'pop' }); tl.from(fill, cue(name) + .15, .7, { scaleX: 0 }, 'back'); return node;
    });
    // The ranking settles: the third slogan climbs to the first place.
    const order = [[0, 1, 1], [2, 2, 0], [3, 0, 2]], at = cue('learn');
    const rows = order.map(([slogan, before, after], index) => {
      const node = paper(54, 480, 972, 166, `display:flex;align-items:center;gap:30px;padding:0 36px;border-radius:44px;font:600 49px/1.2 Inter;white-space:nowrap`, h('div', { css: `flex:none;width:98px;height:98px;border-radius:50%;background:${tints[slogan]};display:grid;place-items:center` }, h('span', { css: 'font:700 52px/1 Fraunces' }, String(after + 1))), slogans[slogan]); add(node);
      tl.fromTo(node, at + index * .08, .5, { y: 900 }, { y: before * 188 }, 'back').to(node, at + 1.05, .7, { y: after * 188 }, 'inOut'); if (after === 0) tl.to(node, at + 1.05, .35, { scale: 1.05 }).to(node, at + 1.5, .3, { scale: 1 }).to(node, at + 1.9, .3, { background: '#FFF1C9' }); return node;
    });
    tl.sound('swish', at).sound('tickup', at + 1.05).sound('tickup', at + 1.3, { step: 2 }).sound('chime', at + 1.8, { gain: .6 });
    const trap = cue('trap'); tl.to([...rows], trap - .1, .35, { opacity: 0, x: -1100 }, 'in', .04);
    const jargon = card(4, 54, 560, 972, 184, 46); add(jargon); tl.from(jargon, trap + .05, .5, { x: 1100, rotate: 10 }, 'back');
    const seal = stamp('Jargon', INK.danger, 120); seal.style.left = '300px'; seal.style.top = '680px'; add(seal); const hit = cue('jargon') + 1.55; hitStamp(tl, seal, hit, -9); tl.to(gauges, hit + .2, .08, { y: 8 }).to(gauges, hit + .28, .3, { y: 0 }, 'spring');
    tl.to([jargon, seal], hit + .95, .6, { y: 900 }, 'in').to(jargon, hit + .95, .6, { rotate: 16 }, 'in'); mention(context);
  },

  choose(context) {
    const { tl, cue, add, start } = context;
    const halo = svg([540, 400, 1, 1], null, ...Array.from({ length: 16 }, (_, index) => { const a = index * Math.PI / 8; return s('path', { d: `M0 0L${Math.cos(a - .1) * 1100} ${Math.sin(a - .1) * 1100}L${Math.cos(a + .1) * 1100} ${Math.sin(a + .1) * 1100}Z`, fill: '#fff', opacity: .5 }); })); add(halo); tl.from(halo, cue('win'), .5, { scale: 0 }, 'out'); tl.each(time => { halo.style.rotate = `${(time * 8).toFixed(2)}deg`; });
    [0, 3].forEach((slogan, index) => { const node = card(slogan, 70, 150 + index * 176); add(node); tl.from(node, start - .1 + index * .08, .45, { y: 500 }, 'back').to(node, cue('win') - .15, .4, { opacity: 0, y: index ? 200 : -200, scale: .7 }, 'in'); });
    const winner = paper(80, 230, 920, 330, `display:grid;place-items:center;text-align:center;border-radius:60px;border:10px solid ${INK.gold};font:700 88px/104px Fraunces;padding:0 30px`, 'Ici, chaque usager compte.'); add(winner); tl.from(winner, cue('win') - .1, .6, { scale: .2, rotate: -14 }, 'pop').from(winner, cue('win') - .1, .1, { opacity: 0 }); tl.sound('success', cue('win'));
    const cup = svg([450, 134, 180, 180], [0, 0, 180, 180], s('circle', { cx: 90, cy: 90, r: 78, fill: INK.gold, stroke: '#fff', 'stroke-width': 10 }), s('path', { d: 'M90 40L104 74L141 77L113 101L122 137L90 117L58 137L67 101L39 77L76 74Z', fill: '#fff' })); add(cup); tl.pop(cup, cue('win') + .3, { from: 0, rotate: -120 });
    add(confetti(tl, cue('win') + .25, { count: 46, seed: 11, origin: [540, 420], duration: 2.6 }));
    const her = learner({ arms: true, hold: 'none' }), { holder } = place(context, her, 540, 800, 1.35); tl.from(holder, cue('you') - .2, .6, { y: 560 }, 'back'); for (const arm of her.arms) pose(tl, arm, cue('win') + .1, .45, 'cheer');
    ['court', 'clair', 'chaleureux'].forEach((text, index) => { const node = h('div', { css: `position:absolute;left:${[70, 760, 640][index]}px;top:${[640, 640, 910][index]}px;padding:20px 40px;border-radius:50px;background:${INK.leaf};color:#fff;font:700 48px/56px Inter` }, text); if (index === 2) node.style.left = '700px'; add(node); tl.pop(node, cue('why') + .15 + index * .22, { from: .2 }); });
  },

  limit(context) {
    const { tl, cue, add, start } = context;
    add(weave(118, '#fff', .05));
    const pair = [['action', 270, 4], ['leaf', 810, 7]].map(([tone, x, seed], index) => { const bot = assistant({ tone, seed }), put = place(context, bot, x, 560, 1.2, { idle: false }); tl.from(put.holder, start + index * .12, .5, { x: index ? 600 : -600 }, 'back'); chatter(context, bot, cue('two') + .2, cue('two') + 1.4); moods(context, bot, [[0, 'happy'], [cue('proof'), 'sure'], [cue('same') + .35, 'dizzy']]); return bot; }); void pair;
    const said = [120, 660].map((x, index) => { const node = h('div', { css: `position:absolute;left:${x - 50}px;top:190px;width:400px;padding:30px 0;text-align:center;border-radius:48px;background:#fff;color:${INK.night};font:700 58px/70px Inter` }, 'C’est sûr !'); add(node); tl.pop(node, cue('two') + index * .28, { from: .2, sound: 'receive' }); const cross = badge(x + 336, 200, 50, 'no'); add(cross.element); showBadge(tl, cross, cue('same') + .3, index ? 'wrong' : 'impact'); return node; });
    tl.to(said, cue('same') + .3, .3, { rotate: -4 }, 'back');
    const differs = h('div', { css: `position:absolute;left:0;top:0;width:${W}px;text-align:center;font:700 150px/1 Inter;color:${INK.gold}` }, '≠'); differs.style.top = '480px'; add(differs); tl.pop(differs, cue('proof') + .1, { from: 0, rotate: -160, sound: 'impact' });
    const proof = stamp('preuve', INK.gold, 84); proof.style.left = '345px'; proof.style.top = '640px'; proof.style.background = INK.night; add(proof); hitStamp(tl, proof, cue('proof') + .35, -5);
    // Same readings, same mistakes.
    const pile = [[336, 912, -7], [420, 896, 4], [508, 908, -3], [592, 898, 8]].map(([x, y, tilt], index) => { const sheet = paper(x, y, 150, 176, 'padding:26px 22px;border-radius:14px', ...lines([100, 80, 92, 60], { height: 13, gap: 13 })); add(sheet); sheet.style.rotate = `${tilt}deg`; tl.from(sheet, cue('same') - 1.9 + index * .1, .4, { y: 320 }, 'back'); return sheet; }); void pile;
    const links = svg([0, 0, W, H], null, drawn('M330 960C210 930 200 830 240 760', INK.sky, 10), drawn('M750 960C870 930 880 830 840 760', INK.leaf, 10)); add(links); tl.draw([...links.children], cue('same') - 1.2, .6, .1); tl.sound('stream', cue('same') - 1.2, { length: .9, gain: .7 });
  },

  source(context) {
    const { tl, cue, add } = context;
    floats(context, [[1000, 230, 170, '#fff', 0], [70, 1010, 170, '#FFE9B8', 2]]);
    const chips = [['law', 'Une loi'], ['coins', 'Un montant'], ['heart', 'La santé']].map(([sign, text], index) => { const node = paper(54 + index * 330, 150, 312, 280, 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;border-radius:46px;font:700 44px Inter;white-space:nowrap', medal(sign, 136, ['#C9D8FF', '#FFE08A', '#FFCDBF'][index], INK.night), text); add(node); tl.pop(node, cue('facts') + index * .62, { from: .3, y: 90 }); return node; });
    tl.to(chips, cue('source') - .1, .4, { scale: .9, y: -14 }, 'inOut');
    const bar = h('div', { css: `position:absolute;left:180px;top:462px;width:720px;height:112px;border-radius:60px;background:${INK.night};color:#fff;display:flex;align-items:center;justify-content:center;gap:22px;font:700 50px Inter` }, icon('pin', 62, '#fff'), 'Une source fiable'); add(bar); tl.from(bar, cue('source') - .05, .5, { scaleX: .1, opacity: 0 }, 'back'); tl.sound('swish', cue('source')); 
    const official = paper(70, 616, 450, 430, 'border-radius:40px;padding:40px 44px', h('div', { css: 'font:700 46px/54px Fraunces;margin-bottom:26px' }, 'Texte officiel'), ...lines([100, 86, 94, 64], { height: 18, gap: 22 })), seal = svg([360, 880, 130, 130], [-65, -65, 130, 130], s('path', { d: 'M-26 28L-38 64L-14 52L0 70L14 52L38 64L26 28Z', fill: INK.danger }), s('circle', { r: 44, fill: INK.gold, stroke: '#fff', 'stroke-width': 6 }), stroke('M-17 1L-5 13L18 -12', '#fff', 9)); add(official, seal); tl.from(official, cue('off') - .1, .5, { x: -640, rotate: -10 }, 'back'); tl.pop(seal, cue('off') + .35, { from: 2.2, sound: 'stamp', y: 0 });
    const frame = box(560, 616, 450, 430, 'border-radius:40px;background:#DDF1E8;overflow:hidden'), expert = person({ hair: 'short', skin: '#6F4329', suit: '#F6F8FC', glasses: true, beard: true, tie: true, accent: INK.leaf, seed: 4 }); frame.append(svg([225, 190, 1, 1], null, s('g', { transform: 'scale(1.12)' }, expert.node)), h('div', { css: `position:absolute;left:0;right:0;bottom:0;height:88px;background:${INK.leaf};color:#fff;display:grid;place-items:center;font:700 38px Inter;white-space:nowrap` }, 'Personne compétente')); add(frame); tl.from(frame, cue('expert') - .1, .5, { x: 640, rotate: 10 }, 'back'); tl.sound('pop', cue('expert')); tl.each(time => expert.idle(time));
    const ok = badge(990, 630, 54, 'ok'); add(ok.element); showBadge(tl, ok, cue('expert') + .75, 'success');
  },

  go: context => finale(context, [['chat', 'Faire critiquer'], ['list', 'Noter les critères'], ['star', 'Décider']]),
};
