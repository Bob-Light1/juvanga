// Contact sheet of a lesson: node studio/preview.mjs 4 out.png [--scene=hook] [--count=12] [--at=1.2,3] [--timing=file]
import path from 'node:path';
import { openBrowser, openPage } from './browser.mjs';

const [number, out, ...rest] = process.argv.slice(2);
const options = Object.fromEntries(rest.map(item => item.replace(/^--/, '').split('=')));
const browser = await openBrowser();
try {
  const extra = options.timing ? { '/work/': path.dirname(path.resolve(options.timing)) } : {};
  const page = await openPage(browser, { scale: Number(options.scale ?? .42), extra });
  await page.goto(`http://studio.test/index.html?lesson=${number}${options.timing ? `&timing=/work/${path.basename(options.timing)}` : ''}`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 20000 });
  const { duration, scenes } = await page.evaluate(() => ({ duration: window.studio.duration, scenes: window.studio.scenes }));
  const count = Number(options.count ?? 12);
  let times;
  if (options.at) times = options.at.split(',').map(Number);
  else {
    const scene = options.scene ? scenes.find(item => item.id === options.scene) : { start: 0, end: duration };
    times = Array.from({ length: count }, (_, index) => scene.start + (scene.end - scene.start) * (index + .5) / count);
  }
  const frames = [];
  for (const time of times) { await page.evaluate(at => window.studio.seek(at), time); frames.push({ time, data: (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64') }); }
  const columns = Number(options.columns ?? Math.min(6, frames.length)), width = Math.round(1080 * Number(options.scale ?? .42)) + 12;
  const sheet = await openPage(browser, { width: columns * width, height: Math.ceil(frames.length / columns) * (Math.round(1350 * Number(options.scale ?? .42)) + 34), scale: 1 });
  await sheet.setContent(`<body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(${columns},${width}px);font:15px sans-serif;color:#fff">${frames.map(frame => `<figure style="margin:0;padding:3px 6px"><figcaption style="height:22px">${frame.time.toFixed(2)} s · ${scenes.findLast(scene => scene.start <= frame.time)?.id ?? ''}</figcaption><img style="width:100%;display:block" src="data:image/jpeg;base64,${frame.data}"></figure>`).join('')}</body>`);
  await sheet.screenshot({ path: out });
  console.log(`${frames.length} frames, lesson ${number}, ${duration.toFixed(1)} s: ${scenes.map(scene => `${scene.id} ${scene.start.toFixed(1)}`).join(' | ')}`);
} finally { await browser.close(); }
