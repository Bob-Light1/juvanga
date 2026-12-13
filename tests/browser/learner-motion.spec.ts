import { test, expect, type Browser, type Page } from '@playwright/test';
import fs from 'node:fs';

// JUV-122 (DEC-26): the learner is animated with Motion instead of a Rive file.
// Pages are served with the production content security policy, which the preview server does not send itself.
const csp = /Content-Security-Policy: (.+)/.exec(fs.readFileSync(new URL('../../apps/web/public/_headers', import.meta.url), 'utf8'))![1].trim();
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons = course.modules.flatMap((module: { lessons: { id: string }[] }) => module.lessons);
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const baseURL = 'http://127.0.0.1:4173';

async function open(browser: Browser, reducedMotion: 'no-preference' | 'reduce') {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', reducedMotion, viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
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
