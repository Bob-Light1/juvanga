import { test, expect, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';

// JUV-123 (owner request, 2026-12-11): the demo phone keeps one height while shown, playing and finished;
// longer conversations scroll inside it. Films run eight times faster here; their timing is not under test.
type Block = { type: string; id: string };
type Lesson = { id: string; blocks: Block[]; example: Block[] };
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons: Lesson[] = course.modules.flatMap((module: { lessons: Lesson[] }) => module.lessons);
const demos = lessons.flatMap(lesson => [...lesson.blocks, ...lesson.example].filter(block => block.type === 'demo').map(block => ({ lesson: lesson.id, id: block.id })));
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;

// Added once per page: every film on that page runs eight times faster.
const fast = (page: Page, speed = 8) => page.addInitScript(speed => {
  const original = window.setTimeout;
  window.setTimeout = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) => original(handler, (delay ?? 0) / speed, ...rest)) as typeof window.setTimeout;
}, speed);
async function open(page: Page, lesson: string, id: string) {
  await page.goto(lessonPath(lesson));
  const figure = page.locator(`#block-${id}`);
  await expect(figure.getByRole('button', { name: /Lancer la démo/ })).toBeVisible();
  await figure.scrollIntoViewIfNeeded();
  return figure;
}
const phoneHeight = (figure: Locator) => figure.locator('.demo-phone').evaluate(element => Math.round(element.getBoundingClientRect().height));
async function sampleHeights(figure: Locator) {
  await figure.evaluate(element => {
    const tracked = window as unknown as { heights: Set<number>; sampler: number };
    tracked.heights = new Set();
    const tick = () => {
      const phone = element.querySelector('.demo-phone');
      if (phone && phone.getBoundingClientRect().height) tracked.heights.add(Math.round(phone.getBoundingClientRect().height));
      tracked.sampler = requestAnimationFrame(tick);
    };
    tick();
  });
  return () => figure.page().evaluate(() => {
    const tracked = window as unknown as { heights: Set<number>; sampler: number };
    cancelAnimationFrame(tracked.sampler);
    return [...tracked.heights];
  });
}
const waitForOverflow = (screen: Locator) => screen.evaluate(element => new Promise<void>(resolve => {
  const check = () => element.scrollHeight > element.clientHeight + 120 ? resolve() : requestAnimationFrame(check);
  check();
}));

test('every published demo keeps one phone height from "Afficher" to the end of the film', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 360, height: 800 });
  await fast(page);
  expect(demos.length).toBeGreaterThan(5);
  for (const demo of demos) {
    const figure = await open(page, demo.lesson, demo.id);
    await expect(figure.locator('.demo-phone')).toBeHidden();
    await figure.getByText('Lire la démo en entier').click();
    await expect(figure.locator('.demo-phone')).toBeVisible();
    const height = await phoneHeight(figure);
    const screen = figure.locator('.demo-screen');
    expect(await screen.evaluate(element => element.scrollWidth <= element.clientWidth), `${demo.id} has no sideways scroll`).toBe(true);
    const heights = await sampleHeights(figure);
    await figure.getByRole('button', { name: /Lancer la démo/ }).click();
    await expect(figure.getByRole('button', { name: 'Revoir la démo' })).toBeVisible({ timeout: 20_000 });
    expect(await heights(), demo.id).toEqual([height]);
    await page.goto('about:blank');
  }
});

for (const width of [360, 1280]) {
  test(`a demo scrolls inside its phone, lets the reader reread and hides on request at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    // Slower than the other films: on a busy computer it ended before the last steps of this test.
    await fast(page, 3);
    const figure = await open(page, 'write-a-clear-request', 'demo-vague-clear');
    const screen = figure.locator('.demo-screen');
    await figure.getByText('Lire la démo en entier').click();
    const height = await phoneHeight(figure);
    expect(await screen.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
    await screen.focus();
    await page.keyboard.press('End');
    await expect.poll(() => screen.evaluate(element => element.scrollTop)).toBeGreaterThan(0);

    // While the film plays, scrolling up holds the position and "Voir la suite" returns to the end.
    await figure.getByRole('button', { name: /Lancer la démo/ }).click();
    await waitForOverflow(screen);
    await figure.getByRole('button', { name: 'Pause' }).click();
    await screen.evaluate(element => { element.scrollTop = 0; });
    await figure.getByRole('button', { name: 'Reprendre' }).click();
    await page.waitForTimeout(400);
    expect(await screen.evaluate(element => element.scrollTop)).toBe(0);
    await figure.getByRole('button', { name: 'Voir la suite' }).click();
    await expect.poll(() => screen.evaluate(element => element.scrollHeight - element.scrollTop - element.clientHeight)).toBeLessThan(24);
    await expect(figure.getByRole('button', { name: 'Voir la suite' })).toHaveCount(0);
    expect(await phoneHeight(figure)).toBe(height);

    // "Masquer le texte de la démo" stays available during the film, hides the phone and stops the film.
    await figure.getByText('Masquer le texte de la démo').click();
    await expect(figure.locator('.demo-phone')).toBeHidden();
    await expect(figure).not.toHaveAttribute('data-playing');
    await expect(figure.getByRole('button', { name: /Lancer la démo/ })).toBeVisible();
  });
}

test('a film pauses when its demo leaves the screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await fast(page);
  const figure = await open(page, 'write-a-clear-request', 'demo-vague-clear');
  await figure.getByRole('button', { name: /Lancer la démo/ }).click();
  await expect(figure).toHaveAttribute('data-playing', 'on');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(figure.getByRole('button', { name: 'Reprendre' })).toBeVisible();
});

test('without JavaScript the transcript opens in the same fixed phone and scrolls', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto(lessonPath('write-a-clear-request'));
  const figure = page.locator('#block-demo-vague-clear');
  await figure.getByText('Lire la démo en entier').click();
  const screen = figure.locator('.demo-screen');
  await expect(screen).toBeVisible();
  expect(await screen.evaluate(element => element.scrollHeight > element.clientHeight && getComputedStyle(element).overflowY === 'auto')).toBe(true);
  await expect(figure.getByText('[DATE À CONFIRMER]').first()).toBeAttached();
  await context.close();
});

// JUV-143: the phone keyboard is up only while a request is typed, and never with reduced motion.
test('the keyboard slides in while the request is typed, over a conversation that keeps its place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const figure = await open(page, 'give-context', 'demo-attach');
  const keyboard = figure.locator('.phone-keyboard');
  const inside = () => figure.evaluate(element => element.querySelector('.phone-keyboard')!.getBoundingClientRect().top < element.querySelector('.demo-phone')!.getBoundingClientRect().bottom - 20);
  await figure.getByRole('button', { name: /Lancer la démo/ }).click();
  await expect.poll(inside).toBe(true);
  await expect(keyboard).toBeVisible();
  await expect(figure.locator('.demo-composer')).toContainText('courrier-fournisseur.pdf');
  await expect.poll(inside, { timeout: 15_000 }).toBe(false);
  await expect(figure.locator('.demo-dock')).toHaveAttribute('aria-hidden', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await figure.getByRole('button', { name: /Lancer la démo/ }).click();
  await expect(figure.locator('.demo-user')).toBeVisible();
  expect(await figure.locator('.demo-phone[data-keyboard]').count()).toBe(0);
});
