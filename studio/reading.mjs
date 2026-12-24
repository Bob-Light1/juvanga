// Turns the published lessons into a script for the ear: node studio/reading.mjs <work directory> [--print]
// The words are those of the course; only what makes no sense without the screen is said differently (see `spoken`).
import fs from 'node:fs';
import path from 'node:path';
import { course } from './script.js';

const work = process.argv[2], document = JSON.parse(fs.readFileSync(new URL(`../content/public/${course.id}/v${course.version}.json`, import.meta.url)));
const units = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' '), tens = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante', 8: 'quatre-vingt' };
export function spell(number) {
  if (number < 20) return units[number];
  if (number < 100) { const ten = Math.floor(number / 10), unit = number % 10; if (ten === 7 || ten === 9) return `${tens[ten - 1]}-${units[10 + unit]}`; return tens[ten] + (unit === 1 && ten !== 8 ? ' et un' : unit ? `-${units[unit]}` : ''); }
  if (number < 1000) return `${number >= 200 ? `${units[Math.floor(number / 100)]} ` : ''}cent${number % 100 ? ` ${spell(number % 100)}` : ''}`;
  return `${number >= 2000 ? `${spell(Math.floor(number / 1000))} ` : ''}mille${number % 1000 ? ` ${spell(number % 1000)}` : ''}`;
}
const hour = (hours, minutes) => `${hours === 1 ? 'une heure' : `${spell(hours)} heures`}${minutes ? ` ${spell(minutes)}` : ''}`;

/** Written French to spoken French. */
export function spoken(text) {
  return text.replace(/[\u00a0\u202f]/g, ' ')
    // Numbers of the zones drawn on the page mean nothing to a listener.
    .replace(/ \((?:\d|leçon \d)\)/g, '').replace(/ ?\(zone \d\)/g, '')
    .replace(/« ?\+ ?»/g, 'plus').replace(/« ?…? ?/g, '').replace(/ ?…? ?»/g, '').replace(/[“”]/g, '').replace(/^… /, '').replace(/ …$/, '').replace(/… /g, ', ').replace(/…/g, '.')
    .replace(/chatgpt\.com/gi, 'chatte-gépété point com').replace(/claude\.ai/gi, 'claude point a i').replace(/ChatGPT/g, 'chatte-gépété').replace(/\bGPT\b/g, 'gépété').replace(/OpenAI/g, 'open a i')
    .replace(/\bIA\b/g, 'i a').replace(/\be-mails?/g, 'imèle').replace(/\bmail\b/g, 'mèle').replace(/\bprompt\b/g, 'prompte').replace(/\bPDF\b/g, 'pé dé effe').replace(/\bRH\b/g, 'ressources humaines').replace(/FCFA/g, 'francs cé effe a').replace(/\bM\. /g, 'monsieur ').replace(/\bMme /g, 'madame ')
    .replace(/000 000/g, 'zéro zéro zéro, zéro zéro zéro').replace(/\b([A-Z])(\d)\b/g, '$1 $2')
    .replace(/(\d{1,3}) (\d{3})\b/g, '$1$2').replace(/\b(\d{1,2}) h (\d{2})\b/g, (_, a, b) => hour(Number(a), Number(b))).replace(/\b(\d{1,2}) h\b/g, (_, a) => hour(Number(a)))
    .replace(/\b1er\b/g, 'premier').replace(/\b1re\b/g, 'première').replace(/\b(\d+)e\b/g, (_, a) => ({ 2: 'deuxième', 3: 'troisième' }[a] ?? `${spell(Number(a))}ième`)).replace(/(\d+) ?%/g, (_, a) => `${spell(Number(a))} pour cent`).replace(/\d+/g, digits => spell(Number(digits)))
    // « nom entre » comes out as « nom mentre »: written « non, », the same word loses its false link.
    .replace(/(matricule|montant|nom|date) \[\1\]/gi, '$1 entre crochets').replace(/\[([^\]]+)\]/g, (_, name) => `${name.toLowerCase()} entre crochets`).replace(/\bnom entre crochets/g, 'non, entre crochets,')
    .replace(/ \(([^)]+)\)(?=[.!?]?$)/, ' : $1').replace(/ ?\((.+?)\)/g, ', $1,').replace(/ ?; ?/g, '. ').replace(/,\s*([.,!?])/g, '$1').replace(/([.!?])(?:\s*[.,])+/g, '$1').replace(/ +([.,])/g, '$1').replace(/\s+/g, ' ').trim()
    // Before a pause the voice reads some last letters aloud, « trois-ss »: written as they sound, they stay silent.
    .replace(/\b([Tt]roi|[Ll]imite|confidentiel)s(?= :|,)/g, '$1').replace(/\bFaits(?= :)/g, 'Fais')
    .replace(/(^|[.!?] )([a-zà-ÿ])/g, (_, before, letter) => before + letter.toUpperCase());
}
const overrides = fs.existsSync(new URL('./reading-overrides.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./reading-overrides.json', import.meta.url))) : {};

// « Un. », « Deux. » : a number opens the sentence that follows it.
const numeral = /^(?:Un|Deux|Trois|Quatre|Cinq)\.$/;
function lessonReading(lesson, number) {
  let block;
  const lines = [], add = (text, voice = 'narrator', pause = .35) => {
    if (!text) return;
    // One sentence at a time: the voice keeps its breath, and a sentence badly heard is spoken again alone.
    for (const part of spoken(text).split(/(?<=[.!?])\s+(?=\S)/).flatMap(sentence => sentence.length > 230 ? sentence.split(/(?<=[,]) (?=et |mais |puis |sur |dans )/) : [sentence])
      .reduce((all, piece) => { if (all.length && !numeral.test(piece) && (all.at(-1).length < 16 || all.at(-1).length + piece.length < 60)) all[all.length - 1] += ` ${piece}`; else all.push(piece); return all; }, [])) if (/[a-zà-ÿ]/i.test(part)) lines.push({ voice, block, text: /[.!?:]$/.test(part) ? part : `${part.replace(/[,]$/, '')}.` });
    lines.push({ pause });
  };
  const tones = { information: 'À retenir :', warning: 'Attention :', tip: 'Une astuce :', try: 'Essayez :' }, small = text => /^(?:[A-ZÀ-Ý][a-zà-ÿ]|[ÀÉ] )/.test(text) && !/^(?:Claude|Juvanga|Sonnet)/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
  const diagram = ({ title, figure }) => {
    add(`${title}.`, 'narrator', .4);
    if (figure.layout === 'cards') figure.cards.forEach(card => { add(`${card.title}.`, 'narrator', .15); card.items.forEach(item => add(item, 'narrator', .25)); });
    else if (figure.layout === 'steps') { figure.steps.forEach((step, index) => add(`${['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'][index]} : ${small(step.label)}. ${step.detail ?? ''}`, 'narrator', .3)); if (figure.branch) add(`${figure.branch.label} ${figure.branch.detail ?? ''}`); }
    else if (figure.layout === 'interface') figure.markers.forEach(marker => add(`${marker.label} ${marker.detail}`, 'narrator', .3));
    else if (figure.layout === 'annotated' || figure.parts || figure.markers) (figure.parts ?? figure.markers).forEach(part => add(`${part.label ?? part.title}. ${part.text ?? part.detail ?? ''}`, 'narrator', .3));
    else throw new Error(`Diagram layout without a spoken form: ${figure.layout}`);
  };
  const demo = ({ title, steps }) => {
    add(`Démonstration. ${title}.`, 'narrator', .4);
    for (const step of steps) {
      if (step.kind === 'user') { add(step.draft ? 'Le brouillon, à ne pas envoyer.' : 'Vous écrivez.', 'narrator', .1); add(step.text, 'user', .45); }
      else if (step.kind === 'assistant') { add(step.second ? 'Le second assistant répond.' : 'L’assistant répond.', 'narrator', .1); add(step.text.replace(/^(\d)\. /gm, (_, digit) => `${['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq'][digit]}. `).replace(/([.!?,:])?\n+/g, (_, sign) => `${sign && sign !== ',' ? sign : '.'} `), 'bot', .4); }
      else if (step.kind === 'source') { add(`${step.label}.`, 'narrator', .1); add(step.text, 'narrator', .4); }
      else if (step.kind === 'note') add(step.text);
      (step.marks ?? []).forEach(mark => add(mark.note, 'narrator', .35));
    }
  };
  const quiz = ({ question, options, items }) => {
    add(`Vérifiez votre compréhension. ${question.replace(/[.?!]$/, '')}${/\?$/.test(question) ? ' ?' : '.'}`, 'narrator', .3);
    if (options.length < 5) add(options.length > 2 ? `Au choix : ${options.map(option => option.replace(/ \(\d\)$/, '')).join('. ')}.` : `${options[0]}, ou ${options[1].charAt(0).toLowerCase()}${options[1].slice(1)} ?`, 'narrator', .5);
    for (const item of items) { add(item.text, 'narrator', 2.2); add(`Réponse : ${options[item.answer]}. ${item.explanation}`, 'narrator', .7); }
  };
  const blocks = list => list.forEach(item => { block = item.id; say(item); block = undefined; }), say = block => {
    if (overrides[block.id] !== undefined) return overrides[block.id].forEach(text => { if (typeof text === 'number') lines.push({ pause: text }); else add(text); });
    if (block.type === 'paragraph') add(block.text); else if (block.type === 'heading') { lines.push({ pause: .5 }); add(`${block.text.replace(/[.]$/, '')}.`, 'narrator', .45); }
    else if (block.type === 'list') block.items.forEach((item, index) => add(block.ordered ? `${['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept'][index]} : ${small(item)}` : item, 'narrator', .3));
    else if (block.type === 'note') add(`${tones[block.tone]} ${small(block.text)}`); else if (block.type === 'diagram') diagram(block); else if (block.type === 'demo') demo(block); else if (block.type === 'quiz') quiz(block);
    else if (block.type !== 'image' && block.type !== 'link' && block.type !== 'lesson-link') throw new Error(`Block without a spoken form: ${block.type}`);
  };
  add(`Leçon ${number}. ${lesson.title}.`, 'narrator', .6); if (overrides[`hook:${lesson.id}`]) overrides[`hook:${lesson.id}`].forEach(text => add(text, 'narrator', .5)); else add(lesson.hook, 'narrator', .5);
  add('Dans cette leçon, vous allez :', 'narrator', .15); lesson.objectives.forEach(item => add(item.charAt(0).toLowerCase() + item.slice(1), 'narrator', .25)); lines.push({ pause: .5 });
  blocks(lesson.blocks); lines.push({ pause: .6 }); add('Un exemple pour comprendre.', 'narrator', .4); blocks(lesson.example); lines.push({ pause: .6 });
  add('À vous de jouer !', 'narrator', .3); add(lesson.exercise.prompt, 'narrator', .4); add('Les consignes et le corrigé vous attendent sur la page de l’exercice.', 'narrator', .6); add('Cette leçon vous a été lue par une voix de synthèse.', 'narrator', .5);
  return { number, id: lesson.id, title: lesson.title, lines };
}
const lessons = document.modules ? document.modules.flatMap(module => module.lessons) : document.lessons, readings = lessons.map((lesson, index) => lessonReading(lesson, index + 1));
if (process.argv.includes('--print')) for (const reading of readings) console.log(`=== ${reading.number} ${reading.title}\n${reading.lines.filter(line => line.text).map(line => `${line.voice === 'narrator' ? '' : `<${line.voice}> `}${line.text}`).join('\n')}`);
fs.mkdirSync(work, { recursive: true }); fs.writeFileSync(path.join(work, 'reading.json'), JSON.stringify(readings, null, 1));
console.log(readings.map(reading => `${reading.number}: ${reading.lines.filter(line => line.text).length} sentences, ${(reading.lines.reduce((sum, line) => sum + (line.text ? line.text.length / 15.5 + .3 : line.pause), 0) / 60).toFixed(1)} min`).join(' | '));
