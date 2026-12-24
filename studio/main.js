// One lesson on stage. ?lesson=4&timing=/work/04/timing.json; without a timing file, speech is estimated from the text.
import { mountLesson } from './engine/lesson.js';
import { estimate } from './engine/estimate.js';
import { lessons } from './script.js';

const query = new URLSearchParams(location.search);
const number = Number(query.get('lesson'));
const script = lessons.find(lesson => lesson.number === number);
const { scenes } = await import(`./lessons/${String(number).padStart(2, '0')}.js`);
const lesson = { ...script, scenes: script.scenes.map(scene => {
  if (!scenes[scene.id]) throw new Error(`Lesson ${number}: scene ${scene.id} has no picture`);
  return { ...scene, build: scenes[scene.id] };
}) };
const timing = query.get('timing') ? await (await fetch(query.get('timing'))).json() : estimate(script);
await Promise.all(['400 40px Inter', '600 40px Inter', '700 40px Inter', '600 40px Fraunces', '700 40px Fraunces'].map(font => document.fonts.load(font, 'Aé')));
const mounted = mountLesson(lesson, timing, document.querySelector('#stage'));
mounted.tl.seek(0);
window.studio = { duration: mounted.duration, sounds: mounted.sounds, scenes: mounted.scenes, seek: time => { mounted.tl.seek(time); } };
document.title = 'ready';
