import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

const keptPaths = (page: Page) => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async key => (await (await caches.open(key)).keys()).map(request => new URL(request.url).pathname)))).flat());
const currentLessons = (paths: string[]) => paths.filter(path => /^\/learn\/premiers-pas-ia\/v\/2\/[a-z-]+(\/exercise)?$/.test(path));

test('a cut keeps the pages already received, and the next visit asks only for the missing ones', async ({ page, context }) => {
  test.setTimeout(120000);
  const lesson = '/learn/premiers-pas-ia/v/2/give-context';
  const served: string[] = [];
  let cut = false;
  // The line drops once the lesson being read and its exercise have been kept.
  await context.route('**/*', async route => {
    const { pathname } = new URL(route.request().url());
    if (route.request().serviceWorker() && pathname.endsWith('/second-opinion')) cut = true;
    if (cut) return route.abort('internetdisconnected');
    if (route.request().serviceWorker()) served.push(pathname);
    await route.continue();
  });
  await page.goto(lesson);
  await expect.poll(() => cut, { timeout: 30000 }).toBe(true);
  await expect.poll(async () => currentLessons(await keptPaths(page))).toEqual([lesson, `${lesson}/exercise`]);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Back online: nothing already kept is requested again.
  await context.unroute('**/*');
  const again: string[] = [];
  context.on('request', request => { if (request.serviceWorker()) again.push(new URL(request.url()).pathname); });
  await page.reload();
  await expect.poll(async () => currentLessons(await keptPaths(page)).length, { timeout: 60000 }).toBe(16);
  expect(again.filter(path => served.includes(path) && path !== '/sw.js')).toEqual([]);
});

test('a lesson can be read before its script arrives', async ({ page }) => {
  await page.route('**/assets/*.js', () => { /* Never answered: the line is too slow. */ });
  await page.goto('/learn/premiers-pas-ia/v/2/write-a-clear-request', { waitUntil: 'commit' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Écrire une demande claire');
  await expect(page.getByText('La qualité de la réponse dépend surtout de la qualité de votre demande', { exact: false })).toBeVisible();
});

test('public snapshot works offline; unknown/private documents stay outside cache', async ({ page, context }, testInfo) => {
  test.setTimeout(120000);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect.poll(async () => currentLessons(await keptPaths(page)).length, { timeout: 60000 }).toBe(16);
  // Apply failure to worker-originated fetches as well as the page's network target.
  await context.route('**/*', route => route.abort('internetdisconnected'));
  await context.setOffline(true);
  await page.goto('/courses');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choisir un parcours.');
  // Chromium can report a connected device even while network requests are blocked.
  if (!await page.evaluate(() => navigator.onLine)) await expect(page.getByText('Hors connexion :', { exact: false })).toBeVisible();
  const missing = await page.goto('/account?token=fictional');
  expect(missing?.status()).toBe(503);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cette page nécessite une connexion');
  await expect(page.locator('script')).toHaveCount(0);
  const paths = await keptPaths(page);
  expect(paths).not.toContain('/progress');
  expect(paths).not.toContain('/workshop');
  expect(paths).not.toContain('/account');
  // JUV-138: only the current version is kept by itself; version 1 (DEC-22) and aliases are kept once opened.
  const lessons = paths.filter(path => path.includes('/learn/'));
  expect(lessons).toContain('/learn/premiers-pas-ia/v/2/check-and-improve');
  expect(currentLessons(lessons)).toEqual(lessons);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('offline-fallback.png'), fullPage: true });
  await context.setOffline(false);
  await context.unroute('**/*');
  await page.goto('/courses');
  await expect(page.getByText('Hors connexion :', { exact: false })).toHaveCount(0);
});

test('waiting release offers explicit reload and preserves consented reading storage', async ({ page, context }) => {
  test.setTimeout(120000);
  const file = new URL('../../apps/web/dist/sw.js', import.meta.url);
  const original = fs.readFileSync(file, 'utf8');
  try {
    await page.goto('/progress');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await page.getByRole('button', { name: 'Enregistrer ma progression sur cet appareil' }).click();
    await expect.poll(async () => currentLessons(await keptPaths(page)).length, { timeout: 60000 }).toBe(16);
    const record = JSON.stringify({ schemaVersion: 1, consent: true, reading: { courseId: 'fixture-course', courseVersion: 1, lessonId: 'fixture-lesson', position: 635, updatedAt: '2026-11-07T12:00:00.000Z' } });
    await page.evaluate(record => { localStorage.setItem('juvanga.reading-progress', record); localStorage.setItem('unrelated', 'preserve'); Object.assign(window, { releaseMarker: 'old-page' }); }, record);
    await page.evaluate(async () => (await caches.open('unrelated-cache')).put('/unrelated', new Response('keep')));
    fs.writeFileSync(file, original.replace(/juvanga-public-([a-f0-9]{20})/, 'juvanga-public-$1-update-test'));
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update());
    const button = page.getByRole('button', { name: 'Charger la nouvelle version' });
    await expect(button).toBeVisible({ timeout: 30000 });
    expect(await page.evaluate(() => (window as unknown as { releaseMarker: string }).releaseMarker)).toBe('old-page');
    await button.click();
    await page.waitForFunction(() => !(window as unknown as { releaseMarker?: string }).releaseMarker);
    expect(await page.evaluate(() => localStorage.getItem('juvanga.reading-progress'))).toBe(record);
    expect(await page.evaluate(() => localStorage.getItem('unrelated'))).toBe('preserve');
    // JUV-138: right after the update, lessons still open without a connection, from the new copy or the previous one.
    await context.route('**/*', route => route.abort('internetdisconnected'));
    expect((await page.goto('/learn/premiers-pas-ia/v/2/final-exercise'))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await context.unroute('**/*');
    await page.goto('/courses');
    // The previous copy goes once the new one is complete.
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter(key => key.startsWith('juvanga-public-')).length), { timeout: 60000 }).toBe(1);
    expect(await page.evaluate(() => caches.keys())).toContain('unrelated-cache');
  } finally { fs.writeFileSync(file, original); }
});

test('slow 4G and reduced motion measurements', async ({ page, context }, testInfo) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8, connectionType: 'cellular4g' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0 };
    Object.assign(window, { publicMetrics: metrics });
    new PerformanceObserver(list => { for (const entry of list.getEntries()) metrics.lcp = entry.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(list => { for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) if (!entry.hadRecentInput) metrics.cls += entry.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { publicMetrics: { lcp: number } }).publicMetrics.lcp > 0);
  const metrics = await page.evaluate(() => ({ ...(window as unknown as { publicMetrics: object }).publicMetrics, userAgent: navigator.userAgent, resources: performance.getEntriesByType('resource').map(entry => ({ name: new URL(entry.name).pathname, transferSize: (entry as PerformanceResourceTiming).transferSize, duration: entry.duration })) }));
  await testInfo.attach('slow-4g-measurements', { body: JSON.stringify({ ...metrics, profile: { latencyMs: 150, downloadBitsPerSecond: 1600000, uploadBitsPerSecond: 750000, cpuSlowdown: 4, width: 360 } }, null, 2), contentType: 'application/json' });
  console.log('Slow 4G measurements:', JSON.stringify(metrics));
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  expect(await page.getByRole('link', { name: 'Découvrir les parcours' }).evaluate(element => parseFloat(getComputedStyle(element).transitionDuration))).toBeLessThan(0.001);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('slow-4g-home.png'), fullPage: true });
});

test('a refused worker leaves online reading usable without a status notice', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator.serviceWorker, 'register', { value: () => Promise.reject(new Error('Storage denied')) }); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.pwa-status')).toBeEmpty();
  await page.getByRole('link', { name: 'Découvrir les parcours' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choisir un parcours.');
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
});
