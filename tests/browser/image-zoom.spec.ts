import { test, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// JUV-123 (owner request, 2026-12-11): every displayed course image can be enlarged to full screen and zoomed
// with buttons, keys, pinch, double tap, wheel or double click, on phones and computers.
const lesson = '/learn/premiers-pas-ia/v/1/account-and-interface';
const image = 'chatgpt-data-controls';
type Box = { x: number; y: number; width: number; height: number };

async function openViewer(browser: Browser, phone: boolean) {
  const context = await browser.newContext(phone
    ? { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 860 } });
  const page = await context.newPage();
  const problems: string[] = [];
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('pageerror', error => problems.push(error.message));
  await page.goto(lesson);
  const figure = page.locator(`#block-${image}`);
  await figure.getByRole('button', { name: 'Afficher l’image' }).click();
  const link = figure.getByRole('link', { name: 'Agrandir l’image' });
  await expect(link).toHaveAttribute('href', '/media/n0-chatgpt-data-controls.webp');
  // JUV-138: the worker keeps the image just shown; enlarging it may read that copy, never the network.
  await expect.poll(() => page.evaluate(async src => Boolean(await caches.match(src)), '/media/n0-chatgpt-data-controls.webp'), { timeout: 30000 }).toBe(true);
  const requests: string[] = [];
  page.on('response', response => { if (response.url().includes('/media/') && !response.fromServiceWorker()) requests.push(response.url()); });
  context.on('request', request => { if (request.serviceWorker() && request.url().includes('/media/')) requests.push(request.url()); });
  await link.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const scroll = await page.evaluate(() => scrollY);
  return { context, page, dialog, link, problems, requests, scroll };
}
const imageBox = async (page: Page) => (await page.getByRole('dialog').locator('img').boundingBox()) as Box;
const stageBox = async (page: Page) => (await page.getByRole('dialog').locator('.viewer-stage').boundingBox()) as Box;
const settle = (page: Page) => page.waitForTimeout(350);
async function touch(context: BrowserContext, page: Page, steps: { x: number; y: number }[][]) {
  const cdp = await context.newCDPSession(page);
  const points = (frame: { x: number; y: number }[]) => frame.map((point, id) => ({ ...point, id }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(steps[0]) });
  for (const frame of steps.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(frame) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

for (const phone of [true, false]) {
  test(`a course image opens full screen, zooms and closes back to its link on ${phone ? 'a 360px phone' : 'a 1280px screen'}`, async ({ browser }) => {
    const { context, page, dialog, link, problems, requests, scroll } = await openViewer(browser, phone);
    // Modal, focused, fitted inside the stage, every control reachable and named, no new download.
    await expect(dialog.getByRole('button', { name: 'Fermer' })).toBeFocused();
    const stage = await stageBox(page);
    const fitted = await imageBox(page);
    expect(fitted.x).toBeGreaterThanOrEqual(stage.x - 1);
    expect(fitted.x + fitted.width).toBeLessThanOrEqual(stage.x + stage.width + 1);
    expect(fitted.y + fitted.height).toBeLessThanOrEqual(stage.y + stage.height + 1);
    for (const button of await dialog.getByRole('button').all()) {
      const box = (await button.boundingBox()) as Box;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(phone ? 361 : 1281);
    }
    if (phone) {
      // The three zoom buttons share one row on the smallest supported phone.
      const tops = await dialog.locator('.viewer-tools button').evaluateAll(buttons => buttons.map(button => Math.round(button.getBoundingClientRect().top)));
      expect(new Set(tops).size).toBe(1);
    }
    await expect(dialog.getByRole('button', { name: 'Dézoomer' })).toHaveAttribute('aria-disabled', 'true');
    expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);

    // Buttons and keys.
    await dialog.getByRole('button', { name: 'Zoomer', exact: true }).click();
    await settle(page);
    const zoomed = await imageBox(page);
    expect(zoomed.width).toBeCloseTo(fitted.width * 1.5, 0);
    await page.keyboard.press('+');
    await settle(page);
    expect((await imageBox(page)).width).toBeCloseTo(fitted.width * 2.25, 0);
    await page.keyboard.press('-');
    await settle(page);
    expect((await imageBox(page)).width).toBeCloseTo(fitted.width * 1.5, 0);

    // Dragging moves the enlarged image and never scrolls the page.
    const center = { x: stage.x + stage.width / 2, y: stage.y + stage.height / 2 };
    const before = await imageBox(page);
    if (phone) await touch(context, page, [0, 1, 2, 3, 4, 5].map(step => [{ x: center.x - 20 * step, y: center.y }]));
    else {
      await page.mouse.move(center.x, center.y);
      await page.mouse.down();
      await page.mouse.move(center.x - 100, center.y, { steps: 5 });
      await page.mouse.up();
    }
    expect((await imageBox(page)).x).toBeLessThan(before.x - 50);
    await dialog.getByRole('button', { name: 'Ajuster' }).click();
    await settle(page);
    expect((await imageBox(page)).width).toBeCloseTo(fitted.width, 0);

    if (phone) {
      // Two fingers spreading apart zoom in; a double tap reaches the natural size, a second one fits again.
      await touch(context, page, [0, 1, 2, 3, 4, 5, 6].map(step => [{ x: center.x - 30 - 15 * step, y: center.y }, { x: center.x + 30 + 15 * step, y: center.y }]));
      expect((await imageBox(page)).width).toBeGreaterThan(fitted.width * 2);
      await page.keyboard.press('0');
      await settle(page);
      for (let tap = 0; tap < 2; tap += 1) { await touch(context, page, [[center]]); await page.waitForTimeout(60); }
      await settle(page);
      expect((await imageBox(page)).width).toBeCloseTo(1100, 0);
      for (let tap = 0; tap < 2; tap += 1) { await touch(context, page, [[center]]); await page.waitForTimeout(60); }
      await settle(page);
      expect((await imageBox(page)).width).toBeCloseTo(fitted.width, 0);
    } else {
      await page.mouse.move(center.x, center.y);
      await page.mouse.wheel(0, -300);
      await settle(page);
      expect((await imageBox(page)).width).toBeGreaterThan(fitted.width * 1.2);
      await page.keyboard.press('0');
      await settle(page);
      await page.mouse.dblclick(center.x, center.y);
      await settle(page);
      expect((await imageBox(page)).width).toBeCloseTo(fitted.width * 2.5, 0);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.classList.contains('viewer-open'))).toBe(false);
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
    expect(requests).toEqual([]);
    expect(problems).toEqual([]);
    await context.close();
  });
}

test('clicking the image opens the viewer, "Fermer" closes it, and reduced motion removes its animations', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(lesson);
  const figure = page.locator(`#block-${image}`);
  await figure.getByRole('button', { name: 'Afficher l’image' }).click();
  await figure.locator('img').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Zoomer', exact: true }).click();
  const durations = await dialog.evaluate(element => [getComputedStyle(element).animationDuration, getComputedStyle(element.querySelector('img.is-animating')!).transitionDuration]);
  for (const duration of durations) expect(parseFloat(duration)).toBeLessThan(0.001);
  await dialog.getByRole('button', { name: 'Fermer' }).click();
  await expect(dialog).toBeHidden();
  await expect(figure.getByRole('link', { name: 'Agrandir l’image' })).toBeFocused();
  await context.close();
});
