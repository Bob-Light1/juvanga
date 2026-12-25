import { test, expect, type Browser, type Page } from '@playwright/test';
import fs from 'node:fs';

// JUV-122 (DEC-26): the learner is animated with Motion instead of a Rive file.
// Pages are served with the production content security policy, which the preview server does not send itself.
const csp = /Content-Security-Policy: (.+)/.exec(fs.readFileSync(new URL('../../apps/web/public/_headers', import.meta.url), 'utf8'))![1].trim();
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons = course.modules.flatMap((module: { lessons: { id: string }[] }) => module.lessons);
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const baseURL = 'http://127.0.0.1:4173';

async function open(browser: Browser, reducedMotion: 'no-preference' | 'reduce', device: 'phone' | 'desktop' = 'phone') {
  const phone = device === 'phone';
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', reducedMotion, viewport: phone ? { width: 360, height: 800 } : { width: 1280, height: 860 }, isMobile: phone, hasTouch: phone });
  await context.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  await context.addInitScript(() => {
    const log: string[] = [];
    Object.assign(window, { violations: log });
    document.addEventListener('securitypolicyviolation', event => log.push(`${event.violatedDirective} ${event.blockedURI}`));
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return { context, page, errors };
}

const arm = (page: Page) => page.evaluate(() => ({
  wave: Number(getComputedStyle(document.querySelector('.loop-art .learner-wave')!).opacity),
  hand: Number(getComputedStyle(document.querySelector('.loop-art .learner-hand-right')!).opacity),
}));
const violations = (page: Page) => page.evaluate(() => (window as unknown as { violations: string[] }).violations);
// Highest opacity of the raised arm over a period, sampled at every frame: 0 means she did not wave.
const peakArm = (page: Page, duration: number) => page.evaluate(ms => new Promise<number>(resolve => {
  const raised = document.querySelector('.loop-art .learner-wave')!;
  const end = performance.now() + ms;
  let peak = 0;
  const sample = () => {
    peak = Math.max(peak, Number(getComputedStyle(raised).opacity));
    if (performance.now() < end) requestAnimationFrame(sample); else resolve(peak);
  };
  sample();
}), duration);
const atRest = async (page: Page) => expect.poll(() => arm(page), { timeout: 4000 }).toEqual({ wave: 0, hand: 1 });
const learnerPose = (page: Page) => page.locator('.lesson-recap-learner').evaluate(svg => /learner-scene-(\w+)/.exec(svg.getAttribute('class')!)![1]);

test('the home learner waves once in view, again on tap, then rests', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference');
  await page.goto('/');
  // The greeting starts by itself shortly after the loop is in view.
  await expect.poll(async () => (await arm(page)).wave, { timeout: 4000, intervals: [50] }).toBeGreaterThan(0.5);
  await expect.poll(() => arm(page), { timeout: 4000 }).toEqual({ wave: 0, hand: 1 });
  // It does not repeat by itself.
  await page.waitForTimeout(2500);
  expect(await arm(page)).toEqual({ wave: 0, hand: 1 });
  await page.locator('.loop-art .loop-learner').tap();
  await expect.poll(async () => (await arm(page)).wave, { timeout: 2000, intervals: [50] }).toBeGreaterThan(0.5);
  await expect.poll(() => arm(page), { timeout: 4000 }).toEqual({ wave: 0, hand: 1 });
  expect(await violations(page)).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

// JUV-145: the owner saw hands that looked glued on. Each part must end where the next one starts, at every moment.
test('her hand stays on her sleeve and inside the screen during the whole wave', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference');
  await page.goto('/');
  await expect.poll(async () => (await arm(page)).wave, { timeout: 4000, intervals: [50] }).toBeGreaterThan(0.5);
  const seen = await page.evaluate(() => {
    const art = document.querySelector('.loop-art')!;
    const part = (name: string) => art.querySelector(`.learner-arm-right .learner-${name}`)!;
    const matrix = (name: string) => new DOMMatrix(getComputedStyle(part(name)).transform);
    const animations = art.getAnimations({ subtree: true });
    animations.forEach(animation => animation.pause());
    let gap = 0, right = 0, highest = Infinity;
    for (let time = 0; time < 1900; time += 20) {
      animations.forEach(animation => { animation.currentTime = time; });
      gap = Math.max(gap, Math.abs(matrix('upper').d * 76 - matrix('elbow').f), Math.abs(matrix('fore').d * 68 - matrix('wrist').f));
      const hand = part('wave').getBoundingClientRect();
      right = Math.max(right, hand.right);
      highest = Math.min(highest, hand.top);
    }
    return { moving: animations.length, gap, right, raised: highest < art.querySelector('.learner-lips')!.getBoundingClientRect().top };
  });
  expect(seen.moving).toBeGreaterThanOrEqual(7);
  expect(seen.gap).toBeLessThan(0.5);
  expect(seen.right).toBeLessThanOrEqual(360);
  expect(seen.raised).toBe(true);
  expect(errors).toEqual([]);
  await context.close();
});

test('reduced motion keeps the learner still', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'reduce');
  await page.goto('/');
  await page.waitForTimeout(2500);
  await page.locator('.loop-art .loop-learner').tap();
  await page.waitForTimeout(500);
  expect(await arm(page)).toEqual({ wave: 0, hand: 1 });
  expect(await page.locator('.loop-art [style]').count()).toBe(0);
  // The recap still shows her celebrating once in view, without any movement.
  await page.goto(lessonPath(lessons[1].id));
  const learner = page.locator('.lesson-recap-learner');
  await learner.scrollIntoViewIfNeeded();
  await expect(learner).toHaveClass(/learner-scene-celebrate/);
  await page.waitForTimeout(300);
  expect(await learner.getAttribute('style')).toBeNull();
  expect(await violations(page)).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

test('the recap learner cheers in view, except on the last lesson', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference');
  await page.goto(lessonPath(lessons[1].id));
  const learner = page.locator('.lesson-recap-learner');
  await expect(learner).toHaveClass(/learner-scene-notebook/);
  await expect(learner).toHaveAttribute('aria-hidden', 'true');
  await learner.scrollIntoViewIfNeeded();
  await expect(learner).toHaveClass(/learner-scene-celebrate/);
  await expect(learner.locator('.scene-sparkle')).toHaveCount(4);
  // The recap title stays the section heading.
  await expect(page.getByRole('heading', { level: 2, name: 'Ce que vous venez d’apprendre' })).toBeVisible();
  // The course end already celebrates on the last lesson.
  await page.goto(lessonPath(lessons.at(-1).id));
  await expect(page.locator('.course-end-scene')).toHaveCount(1);
  await expect(page.locator('.lesson-recap-learner')).toHaveCount(0);
  expect(await violations(page)).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

test('without JavaScript the learner is at rest', async ({ browser }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  expect(await arm(page)).toEqual({ wave: 0, hand: 1 });
  expect(await page.locator('svg [style], svg[style]').count()).toBe(0);
  await page.goto(lessonPath(lessons[1].id));
  await expect(page.locator('.lesson-recap-learner')).toHaveClass(/learner-scene-notebook/);
  await context.close();
});

test('a page opened in a background tab greets once it is shown', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference');
  await context.addInitScript(() => {
    let state: DocumentVisibilityState = 'hidden';
    Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => state });
    Object.assign(window, { showPage: () => { state = 'visible'; document.dispatchEvent(new Event('visibilitychange')); } });
  });
  await page.goto('/');
  expect(await peakArm(page, 2000)).toBe(0);
  await page.evaluate(() => (window as unknown as { showPage: () => void }).showPage());
  await expect.poll(async () => (await arm(page)).wave, { timeout: 3000, intervals: [50] }).toBeGreaterThan(0.5);
  await atRest(page);
  expect(errors).toEqual([]);
  await context.close();
});

test('the greeting plays once per visit, and mouse hovers replay it at most every few seconds', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference', 'desktop');
  await page.goto('/');
  await expect.poll(async () => (await arm(page)).wave, { timeout: 4000, intervals: [50] }).toBeGreaterThan(0.5);
  await atRest(page);
  const learner = page.locator('.loop-art .loop-learner');
  // Right after a wave, a hover does nothing, but a click always replays it.
  await learner.hover();
  expect(await peakArm(page, 800)).toBe(0);
  await learner.click();
  expect(await peakArm(page, 800)).toBeGreaterThan(0.5);
  await atRest(page);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(5200);
  await learner.hover();
  expect(await peakArm(page, 800)).toBeGreaterThan(0.5);
  await atRest(page);
  // Coming back to the home page during the visit does not greet again.
  await page.getByRole('navigation').getByRole('link', { name: 'Parcours', exact: true }).click();
  await expect(page).toHaveURL('/courses');
  // Wait for the page itself: going back too early would find the first home page, about to be replaced.
  await expect(page.locator('.loop-art')).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL('/');
  // The URL changes before the page view transition swaps in the home page.
  await expect(page.locator('.loop-art .learner-wave')).toHaveCount(1);
  expect(await peakArm(page, 2500)).toBe(0);
  expect(await violations(page)).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

test('turning reduced motion on during the visit stops the wave', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference', 'desktop');
  await page.goto('/');
  await expect.poll(async () => (await arm(page)).wave, { timeout: 4000, intervals: [50] }).toBeGreaterThan(0.5);
  await atRest(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.loop-art .loop-learner').click();
  expect(await peakArm(page, 800)).toBe(0);
  expect(errors).toEqual([]);
  await context.close();
});

test('the recap learner cheers only once she is well in view', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'no-preference');
  await page.goto(lessonPath(lessons[1].id));
  await page.evaluate(() => document.fonts.ready);
  // Fully shown, but in the bottom fifth of the screen: not yet.
  await page.evaluate(() => {
    const box = document.querySelector('.lesson-recap-learner')!.getBoundingClientRect();
    window.scrollBy(0, box.bottom - innerHeight + 8);
  });
  await page.waitForTimeout(600);
  expect(await learnerPose(page)).toBe('notebook');
  await page.evaluate(() => document.querySelector('.lesson-recap-learner')!.scrollIntoView({ block: 'center' }));
  await expect.poll(() => learnerPose(page)).toBe('celebrate');
  expect(errors).toEqual([]);
  await context.close();
});

test('the recap title keeps two lines at most, with the learner above it on phones', async ({ browser }) => {
  const { context, page } = await open(browser, 'reduce');
  for (const [width, place] of [[320, 'above'], [360, 'above'], [768, 'beside'], [1280, 'beside']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(lessonPath(lessons[1].id));
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => {
      const title = document.querySelector('#lesson-recap-title')!;
      const range = document.createRange();
      range.selectNodeContents(title);
      const box = title.getBoundingClientRect();
      const learner = document.querySelector('.lesson-recap-learner')!.getBoundingClientRect();
      return {
        lines: new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size,
        place: learner.bottom <= box.top + 1 ? 'above' : learner.left >= box.right - 1 ? 'beside' : 'overlap',
      };
    });
    expect(layout.lines, `${width}px`).toBeLessThanOrEqual(2);
    expect(layout.place, `${width}px`).toBe(place);
  }
  await context.close();
});
