import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { entranceAnimationsDone } from './animations';
import fs from 'node:fs';

// JUV-118: dark scheme, page transitions and illustrated states.
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const detail = `/courses/${course.id}`;
const firstLesson = `/learn/${course.id}/v/${course.version}/${course.modules[0].lessons[0].id}`;
const axe = async (page: import('@playwright/test').Page) => { await entranceAnimationsDone(page); return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze(); };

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

// JUV-136 audit (DEC-38): paper, forced colours, a low window and enlarged text.
const tipAndQuiz = `/learn/${course.id}/v/${course.version}/${course.modules.flatMap((module: { lessons: { id: string }[] }) => module.lessons)[2].id}`;
test('print keeps every lesson block and turns night areas into ink', async ({ page }) => {
  await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference' });
  await page.goto(tipAndQuiz);
  const printed = await page.evaluate(() => ({
    footer: getComputedStyle(document.querySelector('.footer')!).display,
    faded: [...document.querySelectorAll('main .lesson-note, main .quiz')].filter(block => getComputedStyle(block).opacity !== '1').length,
    blocks: document.querySelectorAll('main .lesson-note, main .quiz').length,
    demo: getComputedStyle(document.querySelector('.demo')!).color,
  }));
  // Scroll entrances never ran on paper: the tip and the quiz used to print as blank space.
  expect(printed.blocks).toBeGreaterThan(1);
  expect({ footer: printed.footer, faded: printed.faded, demo: printed.demo }).toEqual({ footer: 'none', faded: 0, demo: 'rgb(20, 33, 61)' });
});

test('forced colours keep the footer lockup on night and draw the current tab with the system highlight', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  expect(await page.locator('.footer img').evaluate(image => getComputedStyle(image).backgroundColor)).toBe('rgb(20, 33, 61)');
  expect(await page.locator('.main-nav a[aria-current]').evaluate(link => getComputedStyle(link).forcedColorAdjust)).toBe('none');
});

test('the header stays pinned only in a window tall enough to spare it', async ({ page }) => {
  const position = () => page.locator('.public-header').evaluate(header => getComputedStyle(header).position);
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  expect(await position()).not.toBe('sticky');
  await page.setViewportSize({ width: 1280, height: 800 });
  expect(await position()).toBe('sticky');
});

test('text enlarged to 200 % stays on screen and never covers itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, route] of [[360, '/'], [360, detail], [820, '/'], [1280, '/']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    // A constructed sheet, as a reader's own setting would: the page's policy refuses inline styles.
    await page.evaluate(() => { const sheet = new CSSStyleSheet(); sheet.replaceSync('html { font-size: 200% !important; }'); document.adoptedStyleSheets = [sheet]; });
    const layout = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
      const steps = [...document.querySelectorAll('.loop-steps li')].map(step => step.getBoundingClientRect());
      const touching = steps.flatMap((a, i) => steps.slice(i + 1).filter(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2)).length;
      const action = box('.hero-action'), facts = box('.hero-facts'), title = box('.programme-head h2');
      return { overflow: document.documentElement.scrollWidth > innerWidth, touching, factsUnderAction: !action || !facts || facts.top >= action.bottom, titleInside: !title || title.right <= innerWidth };
    });
    expect(layout, `${width}px ${route}`).toEqual({ overflow: false, touching: 0, factsUnderAction: true, titleInside: true });
  }
});
