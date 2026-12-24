// Saves when each effect of a lesson sounds, as the pictures place them: node studio/cues.mjs <work directory> [1,4]
// Needs <work>/<lesson>/timing.json (sound/voice.py). Writes <work>/<lesson>/sounds.json for sound/mix.py.
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser, openPage } from './browser.mjs';

const [work, list = '1,2,3,4,5,6,7,8'] = process.argv.slice(2);
const browser = await openBrowser();
await Promise.all(list.split(',').map(async number => {
  const folder = path.resolve(work, number), page = await openPage(browser, { extra: { '/work/': folder } });
  await page.goto(`http://studio.test/index.html?lesson=${number}&timing=/work/timing.json`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
  const { duration, sounds } = await page.evaluate(() => ({ duration: window.studio.duration, sounds: window.studio.sounds }));
  sounds.sort((a, b) => a.at - b.at); fs.writeFileSync(path.join(folder, 'sounds.json'), JSON.stringify(sounds));
  console.log(`lesson ${number}: ${sounds.length} effects in ${duration.toFixed(1)} s`);
  await page.context().close();
}));
await browser.close();
