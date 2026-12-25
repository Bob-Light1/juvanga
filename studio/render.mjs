// Draws one slice of a lesson, frame by frame: node studio/render.mjs <lesson> <work directory> --slice=1/4 [--fps=30] [--limit=90]
// Slices are independent: several may run at once, and a slice already drawn is skipped. FFMPEG names the encoder binary.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openBrowser, openPage } from './browser.mjs';

const [number, work, ...flags] = process.argv.slice(2);
const flag = (name, fallback) => flags.find(item => item.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const folder = path.resolve(work, number), fps = Number(flag('fps', 30)), [slice, slices] = flag('slice', '1/1').split('/').map(Number);
const out = path.join(folder, `slice-${slice}-of-${slices}.mkv`);
if (fs.existsSync(out)) { console.log(`lesson ${number} slice ${slice}/${slices}: already drawn`); process.exit(0); }

const browser = await openBrowser();
const page = await openPage(browser, { extra: { '/work/': folder } });
await page.goto(`http://studio.test/index.html?lesson=${number}&timing=/work/timing.json`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
const duration = await page.evaluate(() => window.studio.duration), frames = Math.round(duration * fps);
const first = Math.floor(frames * (slice - 1) / slices), last = Math.min(Math.floor(frames * slice / slices), first + Number(flag('limit', Infinity)));

const partial = out.replace('.mkv', '.partial.mkv');
const encoder = spawn(process.env.FFMPEG ?? 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-', '-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '4', '-pix_fmt', 'yuv444p', '-threads', '1', partial], { stdio: ['pipe', 'inherit', 'inherit'] });
const finished = new Promise((resolve, reject) => encoder.on('close', code => code ? reject(new Error(`encoder stopped: ${code}`)) : resolve()));
const session = await page.context().newCDPSession(page), started = Date.now();
for (let frame = first; frame < last; frame++) {
  await page.evaluate(time => window.studio.seek(time), frame / fps);
  const { data } = await session.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await new Promise(resolve => encoder.stdin.once('drain', resolve));
  if ((frame - first) % 300 === 299) console.log(`lesson ${number} slice ${slice}/${slices}: ${frame - first + 1}/${last - first} frames, ${((Date.now() - started) / (frame - first + 1)).toFixed(0)} ms each`);
}
encoder.stdin.end(); await finished; await page.context().close(); await browser.close();
fs.renameSync(partial, out);
console.log(`lesson ${number} slice ${slice}/${slices}: ${last - first} frames in ${((Date.now() - started) / 1000).toFixed(0)} s`);
