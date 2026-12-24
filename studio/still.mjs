// Full-size stills: node studio/still.mjs <lesson> <out-prefix> --at=1.2,3.4 [--clip=x,y,w,h] [--timing=/work/x.json]
import path from 'node:path';
import { openBrowser, openPage } from './browser.mjs';
const [number, out, ...flags] = process.argv.slice(2);
const flag = name => flags.find(item => item.startsWith(`--${name}=`))?.split('=')[1];
const browser = await openBrowser();
const extra = flag('timing') ? { '/work/': path.dirname(path.resolve(flag('timing'))) } : {};
const page = await openPage(browser, { extra });
await page.goto(`http://studio.test/index.html?lesson=${number}${flag('timing') ? `&timing=/work/${path.basename(flag('timing'))}` : ''}`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 20000 });
const clip = flag('clip')?.split(',').map(Number);
for (const at of flag('at').split(',').map(Number)) {
  await page.evaluate(time => window.studio.seek(time), at);
  await page.screenshot({ path: `${out}-${at}.png`, clip: clip && { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } });
}
await browser.close();
