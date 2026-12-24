// The still that announces each film on the lesson page: node studio/poster.mjs <work directory> [1,4]
// A moment of the film itself, without its captions. Writes <work>/<lesson>/poster.png (1080 x 945).
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser, openPage } from './browser.mjs';

// Lesson: scene, cue and seconds after it, where the picture sums up the lesson.
const moments = { 1: ['hello', 'bot', 2.2], 2: ['false', 'name', 1.1], 3: ['four', 'l', 1.4], 4: ['reveal', 'never', 1.9], 5: ['never', 'files', 1.2], 6: ['proof', 'ok2', .8], 7: ['method', 'ask', 1.2], 8: ['note', 'post', 1] };
const [work, only] = process.argv.slice(2), browser = await openBrowser();
for (const [number, [name, cue, after]] of Object.entries(moments)) {
  if (only && !only.split(',').includes(number)) continue;
  const folder = path.resolve(work, number), timing = JSON.parse(fs.readFileSync(path.join(folder, 'timing.json'))), scene = timing.scenes.find(({ id }) => id === name);
  if (scene?.cues[cue] === undefined) throw new Error(`Lesson ${number}: no moment ${name}/${cue}`);
  const page = await openPage(browser, { extra: { '/work/': folder } });
  await page.goto(`http://studio.test/index.html?lesson=${number}&timing=/work/timing.json`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
  const at = Math.min(scene.cues[cue] + after, scene.end - .45);
  await page.evaluate(time => { window.studio.seek(time); for (const node of document.querySelectorAll('#stage > *')) if (['60', '61'].includes(node.style.zIndex)) node.style.display = 'none'; }, at);
  await page.screenshot({ path: path.join(folder, 'poster.png'), clip: { x: 0, y: 118, width: 1080, height: 945 } });
  console.log(`lesson ${number}: ${name} at ${at.toFixed(2)} s`);
  await page.context().close();
}
await browser.close();
