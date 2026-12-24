import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// JUV-145 (ADR-019): the film and the reading of a lesson, as a learner uses them, under the policy and the limits of the
// live host: strict security headers, and a whole file whatever range is asked for.
type File = { src: string; bytes: number };
type Media = { video: { seconds: number; light: File; high: File; open: File; transcript: { text: string }[] }; audio: File & { open: File; seconds: number; blocks: [string | null, number][] } };
const read = (path: string) => fs.readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const lessons = (JSON.parse(read('apps/web/src/content/lesson-media.json')) as { courses: Record<string, { lessons: Record<string, Media> }> }).courses['premiers-pas-ia'].lessons;
const csp = /Content-Security-Policy: (.+)/.exec(read('apps/web/public/_headers'))![1].trim();
const lesson = 'check-and-improve', address = `/learn/premiers-pas-ia/v/2/${lesson}`, { video, audio } = lessons[lesson];
const wcag = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Serves the build as Cloudflare Pages does and notes every film or reading requested. */
async function likeTheHost(page: Page) {
  const requested: string[] = [], refused: string[] = [];
  page.on('console', message => { if (message.type() === 'error') refused.push(message.text()); });
  await page.route('**/*', async route => {
    const { pathname } = new URL(route.request().url());
    if (/\.(mp4|m4a)$/.test(pathname)) requested.push(pathname);
    const { range: _range, ...asked } = route.request().headers();
    const response = await route.fetch({ headers: asked });
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  return { requested, refused };
}
const playing = (page: Page, kind: 'video' | 'audio', from: number) => page.waitForFunction(([name, time]) => { const media = document.querySelector<HTMLMediaElement>(name as string); return !!media && !media.paused && media.currentTime > (time as number); }, [kind, from] as const, { timeout: 20_000 });
const state = (page: Page, kind: 'video' | 'audio') => page.evaluate(name => { const media = document.querySelector<HTMLMediaElement>(name)!; return { time: media.currentTime, paused: media.paused, rate: media.playbackRate, duration: media.duration, muted: media.muted }; }, kind);

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 360, height: 740 }); });

test('nothing plays or downloads before a press, then the light film starts', async ({ page }) => {
  const { requested, refused } = await likeTheHost(page);
  await page.goto(address);
  const cover = page.getByRole('button', { name: /^Regarder la vidéo/ });
  await expect(cover).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(400);
  expect(requested).toEqual([]);
  await expect(page.locator('video, audio')).toHaveCount(0);
  await cover.click();
  await playing(page, 'video', .4);
  expect(requested).toEqual([video.light.src]);
  const now = await state(page, 'video');
  expect(now.muted).toBe(false); expect(Math.abs(now.duration - video.seconds)).toBeLessThan(.5);
  expect(refused).toEqual([]);
});

test('the sharper film goes on from the same moment', async ({ page }) => {
  const { requested } = await likeTheHost(page);
  await page.goto(address);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click();
  await playing(page, 'video', .4);
  await page.evaluate(() => { document.querySelector('video')!.currentTime = 6; }); await playing(page, 'video', 6.2);
  await page.getByRole('radio', { name: /^Haute/ }).check({ force: true });
  await expect.poll(() => requested).toEqual([video.light.src, video.high.src]);
  await expect.poll(() => page.evaluate(() => document.querySelector('video')!.videoWidth)).toBe(1080);
  await playing(page, 'video', 6.2);
});

test('a large screen starts with the sharper film, unless the learner chose the light one', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto(address);
  await expect(page.getByRole('radio', { name: /^Haute/ })).toBeChecked();
  await page.getByRole('radio', { name: /^Légère/ }).check({ force: true });
  await expect(page.getByRole('button', { name: /^Regarder la vidéo/ })).toBeVisible();
  await expect(page.locator('video')).toHaveCount(0);
});

test('the reading marks the passage it reads, one voice at a time', async ({ page }) => {
  await likeTheHost(page);
  await page.goto(address);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click(); await playing(page, 'video', .3);
  await page.getByRole('button', { name: 'Écouter', exact: true }).click(); await playing(page, 'audio', .3);
  expect((await state(page, 'video')).paused).toBe(true);
  const dock = page.getByRole('region', { name: 'Lecteur audio' }), marks = audio.blocks.filter(([block]) => block) as [string, number][];
  // Moving with the slider, as a finger or the keyboard does.
  const [block, start] = marks[2];
  await dock.getByRole('slider').fill(String(Math.ceil(start) + 1));
  await expect(page.locator('[data-reading]')).toHaveAttribute('id', `block-${block}`);
  await expect(page.locator('[data-reading]')).toBeInViewport();
  await dock.getByRole('button', { name: 'Reculer de 10 secondes' }).click();
  expect((await state(page, 'audio')).time).toBeLessThan(start + 1);
  await dock.getByRole('button', { name: 'Vitesse de lecture : 1' }).click();
  await expect(dock.getByRole('button', { name: 'Vitesse de lecture : 1,25' })).toBeVisible();
  expect((await state(page, 'audio')).rate).toBe(1.25);
  // The learner scrolls: the page stops following and offers to come back.
  await page.mouse.move(180, 300); await page.mouse.wheel(0, 1200);
  await dock.getByRole('button', { name: 'Voir le passage lu' }).click();
  await expect(page.locator('[data-reading]')).toBeInViewport();
  await dock.getByRole('button', { name: 'Fermer le lecteur' }).click();
  await expect(page.locator('audio, [data-reading]')).toHaveCount(0);
});

test('leaving the lesson stops the voice', async ({ page }) => {
  await page.goto(address);
  await page.getByRole('button', { name: 'Écouter', exact: true }).click(); await playing(page, 'audio', .3);
  await page.getByRole('link', { name: 'Revenir au parcours' }).click();
  await expect(page).toHaveURL(/premiers-pas-ia/); await expect(page.locator('audio')).toHaveCount(0);
});

test('a lost connection is said, and a second try goes on', async ({ page }) => {
  let broken = true;
  await page.route('**/*.{mp4,m4a}', route => broken ? route.abort('internetdisconnected') : route.continue());
  await page.goto(address);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click();
  await expect(page.getByRole('alert')).toContainText('La vidéo n’a pas pu se charger.');
  await page.getByRole('button', { name: 'Écouter', exact: true }).click();
  const dock = page.getByRole('region', { name: 'Lecteur audio' });
  await expect(dock.getByRole('alert')).toContainText('La lecture n’a pas pu se charger.');
  broken = false;
  await dock.getByRole('button', { name: 'Réessayer' }).click(); await playing(page, 'audio', .3);
  await page.locator('.lesson-video').getByRole('button', { name: 'Réessayer' }).click(); await playing(page, 'video', .3);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a browser that cannot be fed piece by piece plays the whole file', async ({ page }) => {
  await page.addInitScript(() => { for (const name of ['MediaSource', 'ManagedMediaSource', 'WebKitMediaSource']) Reflect.deleteProperty(window, name); });
  const { requested, refused } = await likeTheHost(page);
  await page.goto(address);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click(); await playing(page, 'video', .3);
  expect(await page.evaluate(() => document.querySelector('video')!.src)).toMatch(/^blob:/);
  expect(requested).toEqual([video.light.src]); expect(refused).toEqual([]);
});

/** The browser answers that it cannot read these formats, as Opera on Linux does for H.264 and AAC. */
const without = (page: Page, formats: string) => page.addInitScript(source => {
  const missing = new RegExp(source), { canPlayType } = HTMLMediaElement.prototype, { isTypeSupported } = MediaSource;
  HTMLMediaElement.prototype.canPlayType = function (type) { return missing.test(type) ? '' : canPlayType.call(this, type); };
  MediaSource.isTypeSupported = type => !missing.test(type) && isTypeSupported.call(MediaSource, type);
}, formats);

test('a browser without the usual formats gets the open copy, with its own weight', async ({ page }) => {
  await without(page, 'avc1|mp4a');
  const { requested, refused } = await likeTheHost(page), weight = ({ bytes }: File) => `${(bytes / 1e6).toFixed(1).replace('.', ',')} Mo`;
  await page.goto(address);
  await expect(page.locator('.lesson-video .media-facts')).toContainText(weight(video.open));
  await expect(page.locator('.lesson-audio .media-facts')).toContainText(weight(audio.open));
  await expect(page.getByRole('radio', { name: /^(Légère|Haute)/ })).toHaveCount(0);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click(); await playing(page, 'video', .4);
  expect(await page.evaluate(() => document.querySelector('video')!.videoWidth)).toBe(1080);
  await page.evaluate(() => { document.querySelector('video')!.currentTime = 6; }); await playing(page, 'video', 6.2);
  await page.getByRole('button', { name: 'Écouter', exact: true }).click(); await playing(page, 'audio', .3);
  expect(requested).toEqual([video.open.src, audio.open.src]); expect(refused).toEqual([]);
});

test('a browser that reads neither copy says so and downloads nothing', async ({ page }) => {
  await without(page, '.');
  const { requested } = await likeTheHost(page);
  await page.goto(address);
  await expect(page.locator('.lesson-media').getByText('Ce navigateur ne sait pas lire ce format.')).toHaveCount(2);
  await expect(page.locator('.lesson-video-cover, .lesson-audio button')).toHaveCount(0);
  await page.getByText('Lire le texte de la vidéo').click();
  await expect(page.locator('.media-transcript')).toContainText(video.transcript[0].text);
  expect(requested).toEqual([]);
});

test('a file that the browser gives up on is said, instead of an endless wait', async ({ page }) => {
  await page.addInitScript(() => { for (const name of ['MediaSource', 'ManagedMediaSource', 'WebKitMediaSource']) Reflect.deleteProperty(window, name); });
  await page.route('**/*.mp4', route => route.fulfill({ contentType: 'video/mp4', body: 'not a film' }));
  await page.goto(address);
  await page.getByRole('button', { name: /^Regarder la vidéo/ }).click();
  await expect(page.locator('.lesson-video').getByRole('alert')).toContainText('La vidéo n’a pas pu se charger.');
  await expect(page.locator('.media-waiting')).toHaveCount(0);
});

for (const scheme of ['light', 'dark'] as const) test(`the panel, the transcript and the player are accessible in the ${scheme} scheme`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
  await page.goto(address);
  await page.getByText('Lire le texte de la vidéo').click();
  await expect(page.locator('.media-transcript')).toContainText(video.transcript[0].text);
  await page.getByRole('button', { name: 'Écouter', exact: true }).click(); await playing(page, 'audio', .3);
  await page.locator('.audio-dock').getByRole('button', { name: 'Pause' }).click();
  expect((await new AxeBuilder({ page }).include('.lesson-media').withTags(wcag).analyze()).violations.map(violation => `${violation.id}: ${violation.nodes[0].html}`)).toEqual([]);
  const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.lesson-media button, .lesson-media summary, .media-quality label')].filter(element => { const { width, height } = element.getBoundingClientRect(); return height < 44 || width < 44; }).map(element => element.innerText || element.ariaLabel));
  expect(small).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

for (const width of [360, 1280]) {
  test(`scripts that arrive late do not move the lesson at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    // As on a slow line: the page is shown and read before its scripts answer.
    let answer = () => {}; const measured = new Promise<void>(resolve => { answer = resolve; });
    await page.route('**/assets/*.js', async route => { await measured; await route.continue(); });
    const places = () => page.evaluate(() => ['.lesson-video-text', '.media-transcript', '.lesson-audio', '.progress-controls']
      .map(selector => `${selector} ${Math.round(document.querySelector(selector)!.getBoundingClientRect().top + window.scrollY)}`));
    await page.goto(address, { waitUntil: 'commit' });
    await page.locator('footer').waitFor(); await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const cover = page.getByRole('button', { name: /^Regarder la vidéo/ }), listen = page.getByRole('button', { name: 'Écouter', exact: true });
    await expect(cover).toHaveCount(0); await expect(listen).toHaveCount(0);
    const before = await places(); answer();
    await expect(cover).toBeVisible(); await expect(listen).toBeVisible();
    expect(await places()).toEqual(before);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the text of the film and links to both files remain', async ({ page }) => {
    await page.goto(address);
    await expect(page.locator('.lesson-media')).toBeVisible();
    await expect(page.getByRole('link', { name: /^la vidéo/ })).toHaveAttribute('href', video.light.src);
    await expect(page.getByRole('link', { name: /^la lecture audio/ })).toHaveAttribute('href', audio.src);
    await page.locator('.media-transcript summary').click();
    await expect(page.locator('.media-transcript')).toContainText(video.transcript[0].text);
  });
});
