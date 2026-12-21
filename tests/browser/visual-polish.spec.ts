import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// JUV-118: dark scheme, page transitions and illustrated states.
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const detail = `/courses/${course.id}`;
const firstLesson = `/learn/${course.id}/v/${course.version}/${course.modules[0].lessons[0].id}`;
const axe = (page: import('@playwright/test').Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();

for (const width of [360, 1280]) {
  test(`dark scheme keeps every public page readable at ${width}px`, async ({ page }, testInfo) => {
    // Reduced motion keeps axe from measuring text in the middle of an entrance animation.
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    for (const [name, route] of [['home', '/'], ['catalogue', '/courses'], ['course', detail], ['lesson', firstLesson], ['progress', '/progress'], ['missing', '/does-not-exist']]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(14, 24, 48)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect((await axe(page)).violations).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath(`dark-${name}.png`), fullPage: true });
    }
    // The header lockup switches to the sand lettering supplied for dark backgrounds (JUV-124: both are in the page, one shows).
    expect(await page.locator('.brand-link img:visible').evaluate(image => (image as HTMLImageElement).currentSrc)).toMatch(/juvanga-lockup-dark\.svg$/);
  });
}

// JUV-135 (DEC-37): white page with gold and orange accents in the light scheme; the dark scheme keeps its own buttons.
test('light scheme has a white page, orange buttons and the original lockup', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const background = (selector: string) => page.locator(selector).first().evaluate(element => getComputedStyle(element).backgroundColor);
  expect(await background('body')).toBe('rgb(255, 255, 255)');
  expect(await background('.public-hero .button')).toBe('rgb(194, 65, 12)');
  expect(await background('.learning-loop')).toBe('rgb(255, 243, 209)');
  expect(await page.locator('.brand-link img:visible').evaluate(image => (image as HTMLImageElement).currentSrc)).toMatch(/juvanga-lockup\.svg$/);
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect.poll(() => background('.public-hero .button')).toBe('rgb(244, 235, 219)');
  await expect.poll(() => background('.learning-loop')).toBe('rgb(26, 40, 71)');
});

for (const width of [360, 1280]) {
  test(`light scheme keeps every public page readable at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    const lessons = course.modules[0].lessons;
    const lastLesson = `/learn/${course.id}/v/${course.version}/${lessons[lessons.length - 1].id}`;
    for (const route of ['/', '/courses', detail, firstLesson, lastLesson, `${firstLesson}/exercise`, '/progress', '/offers/n1', '/privacy', '/does-not-exist']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect((await axe(page)).violations).toEqual([]);
    }
  });
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`page changes keep focus, scroll and history with ${reducedMotion} motion`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      const start = document.startViewTransition?.bind(document);
      if (!start) return;
      const log = { viewTransitions: 0, transitionAnimations: [] as string[] };
      Object.assign(window, log);
      document.startViewTransition = ((...args: Parameters<typeof start>) => {
        (window as unknown as typeof log).viewTransitions++;
        const transition = start(...args);
        // Once the pseudo-element tree exists, record every animation it runs.
        transition.ready.then(() => (window as unknown as typeof log).transitionAnimations.push(...document.getAnimations()
          .filter(animation => String((animation.effect as KeyframeEffect | null)?.pseudoElement).startsWith('::view-transition'))
          .map(animation => `${(animation as CSSAnimation).animationName} ${(animation.effect as KeyframeEffect).pseudoElement}`)), () => undefined);
        return transition;
      }) as typeof start;
    });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.getByRole('link', { name: 'Découvrir les parcours' }).click();
    await expect(page).toHaveURL('/courses');
    await expect(page.locator('#main')).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.evaluate(() => (window as unknown as { viewTransitions?: number }).viewTransitions)).toBeGreaterThan(0);
    // Owner phone review (2026-12-11): the frame and the old page must not move or fade; only the new
    // page body fades in, under the phone tab bar, which keeps its own layer.
    await expect(page.locator('.main-nav')).toHaveCSS('view-transition-name', 'juv-tabs');
    const animations = await page.evaluate(() => (window as unknown as { transitionAnimations?: string[] }).transitionAnimations ?? []);
    if (reducedMotion === 'reduce') expect(animations).toEqual([]);
    else {
      expect(animations.length).toBeGreaterThan(0);
      for (const animation of animations) expect(animation).toMatch(/^juv-page-in ::view-transition-new\(/);
    }
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('illustrated states stay decorative, with and without JavaScript', async ({ page, browser }) => {
  await page.goto('/does-not-exist');
  const scene = page.locator('main .learner-scene');
  await expect(scene).toBeVisible();
  await expect(scene).toHaveAttribute('aria-hidden', 'true');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cette page est introuvable.');
  const offline = await page.request.get('/offline.html');
  expect(await offline.text()).toContain('learner-scene learner-scene-offline');
  const context = await browser.newContext({ javaScriptEnabled: false });
  const noScript = await context.newPage();
  await noScript.goto('/does-not-exist');
  await expect(noScript.locator('main .learner-scene')).toBeVisible();
  await context.close();
});
