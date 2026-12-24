import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// ADR-016 living lessons and DEC-16 offer page.
const lesson = (number: number) => `/learn/fixture-course/v/2/fixture-lesson-${number}`;

test('step, compact progress, inline diagram, quiz feedback and up-next hook at 360px', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url()); });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson(1));
  await expect(page.locator('.lesson-step').getByText('Leçon 1 sur 3', { exact: false })).toBeVisible();
  await expect(page.getByText('Environ 10 min')).toBeVisible();
  const privacy = page.getByText('Sur un appareil personnel, Juvanga peut retenir', { exact: false });
  await expect(privacy).not.toBeVisible();
  const more = page.locator('.progress-controls summary');
  await expect(more.getByText('En savoir plus')).toBeVisible();
  await expect(more.getByText('Réduire')).toBeHidden();
  await more.click();
  await expect(privacy).toBeVisible();
  await expect(more.getByText('Réduire')).toBeVisible();
  await expect(more.getByText('En savoir plus')).toBeHidden();
  await more.click();
  await expect(privacy).not.toBeVisible();

  const diagram = page.locator('#block-reader-diagram');
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram.getByText('Schéma intégré')).toBeVisible();
  await expect(diagram.getByText('Une erreur ?')).toBeVisible();
  await expect(diagram.locator('img')).toHaveCount(0);

  const quiz = page.locator('#block-reader-quiz');
  await quiz.getByRole('group', { name: 'Le responsable est-il connu ?' }).getByLabel('Oui').check();
  await expect(quiz.getByText('Bien vu.')).toBeVisible();
  const second = quiz.getByRole('group', { name: 'Faut-il inventer une date ?' });
  await second.getByLabel('Oui').focus();
  await page.keyboard.press('Space');
  await expect(second.getByText('Pas tout à fait : la réponse attendue est « Non ».')).toBeVisible();
  await expect(quiz.getByText('1 bonne réponse sur 2', { exact: false })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(quiz.getByText('Tout est juste : 2 sur 2.')).toBeVisible();

  await expect(page.locator('.lesson-next')).toContainText('Accroche de la leçon 2.');
  // Keyboard focus can scroll a later diagram into view; axe must measure its text at rest, not mid-entrance.
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter(animation => animation.timeline === document.timeline && animation.effect?.getComputedTiming().iterations !== Infinity).map(animation => animation.finished.catch(() => undefined))));
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({ local: 0, session: 0 });
  expect(writes).toEqual([]);
});

test('diagram and quiz answers stay readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(lesson(1));
    await expect(page.locator('#block-reader-diagram')).toContainText('Vérifier');
    await expect(page.locator('#block-reader-diagram')).toHaveAttribute('data-motion', 'rest');
    const demo = page.locator('#block-reader-demo');
    await expect(demo.locator('button')).toHaveCount(0);
    await expect(demo.getByText('Heure fausse.')).toBeHidden();
    await demo.getByText('Lire la démo en entier').click();
    await expect(demo.getByText('Heure fausse.')).toBeVisible();
    await page.locator('#block-reader-quiz .quiz-answers summary').click();
    await expect(page.locator('#block-reader-quiz .quiz-answers')).toContainText('Une date inconnue reste explicite.');
  } finally { await context.close(); }
});

test('entrance motion plays below the fold and stays at rest with reduced motion', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const context = await browser.newContext({ reducedMotion, viewport: { width: 360, height: 640 } });
    try {
      const page = await context.newPage();
      await page.goto(lesson(1));
      const diagram = page.locator('#block-reader-diagram');
      await expect(diagram).toHaveAttribute('data-motion', reducedMotion === 'reduce' ? 'rest' : 'ready');
      await diagram.scrollIntoViewIfNeeded();
      await expect(diagram).toHaveAttribute('data-motion', reducedMotion === 'reduce' ? 'rest' : 'play');
      await expect(diagram.getByText('Agir')).toBeVisible();
    } finally { await context.close(); }
  }
});

test('a requested image retries by itself when the connection returns', async ({ page, context }) => {
  let served = false;
  await context.route('**/media/reader-fixture.png', async route => {
    if (!served) { served = true; await route.abort(); }
    else await route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZkAAAAASUVORK5CYII=', 'base64') });
  });
  await page.goto(lesson(1));
  const figure = page.locator('#block-reader-illustration');
  await figure.getByRole('button', { name: 'Afficher l’image' }).click();
  await expect(figure.getByRole('status')).toContainText('L’image n’a pas pu se charger');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(figure.getByRole('status')).toHaveText('Image affichée.');
});

// JUV-118: a short vibration confirms a right answer; nothing vibrates on a wrong one or with reduced motion.
for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`quiz haptics follow the learner's answers with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      const calls: unknown[] = [];
      Object.assign(window, { vibrations: calls });
      Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (pattern: unknown) => { calls.push(pattern); return true; } });
    });
    await page.goto(lesson(1));
    const quiz = page.locator('#block-reader-quiz');
    await quiz.getByRole('group', { name: 'Faut-il inventer une date ?' }).getByLabel('Oui').check();
    await quiz.getByRole('group', { name: 'Le responsable est-il connu ?' }).getByLabel('Oui').check();
    await quiz.getByRole('group', { name: 'Faut-il inventer une date ?' }).getByLabel('Non').check();
    await expect(quiz.getByText('Tout est juste : 2 sur 2.')).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { vibrations: unknown[] }).vibrations))
      .toEqual(reducedMotion === 'reduce' ? [] : [12, [12, 70, 18]]);
  });
}

test('exercise shows its activity and links to the next lesson', async ({ page }) => {
  await page.goto(`${lesson(1)}/exercise#tache-2`);
  await page.getByRole('group', { name: 'Résumer la note fournie.' }).getByLabel('Utile').check();
  await expect(page.getByText('Il travaille sur votre texte.').first()).toBeVisible();
  await page.goto(`${lesson(1)}/exercise#corrige`);
  await expect(page.getByRole('link', { name: 'Leçon suivante' })).toHaveAttribute('href', lesson(2));
});

test('N1 page presents the offer honestly at 360px, with a waitlist e-mail and no indexing', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/offers/n1');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('L’IA au bureau');
  await expect(page.getByText('Rien n’est encore en vente', { exact: false })).toBeVisible();
  await expect(page.getByText('Dix personnes au maximum par session.')).toBeVisible();
  await expect(page.locator('.offer-prices dd').first()).toContainText('HT');
  const action = page.getByRole('link', { name: 'Me prévenir de la prochaine session' });
  await expect(action).toHaveAttribute('href', /^mailto:juvangasupport@gmail\.com\?subject=/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('interface diagram keeps its explanations readable under the drawing on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(lesson(1));
  const diagram = page.locator('#block-reader-interface');
  await diagram.scrollIntoViewIfNeeded();
  const phone = await diagram.locator('.diagram-phone').boundingBox();
  const legend = await diagram.locator('.diagram-legend').boundingBox();
  const item = await diagram.locator('.diagram-legend li').first().boundingBox();
  expect(phone && legend && legend.y >= phone.y + phone.height).toBe(true);
  expect(item && item.width >= 250).toBe(true);
});

test('a demo plays like a short film, pauses, shows everything on request and ends complete', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson(1));
  const demo = page.locator('#block-reader-demo');
  await demo.scrollIntoViewIfNeeded();
  // At rest, the demo is folded: only its title and the two choices show, so nothing is given away.
  await expect(demo.getByText('Démo intégrée')).toBeVisible();
  await expect(demo.getByText('Heure fausse.')).toBeHidden();
  await expect(demo.locator('.demo-phone')).toBeHidden();
  const folded = await demo.boundingBox();
  expect(folded && folded.height < 220).toBe(true);
  // "Lire la démo en entier" unfolds the complete transcript, with its marks and notes, and folds it back.
  const read = demo.locator('.demo-transcript > summary');
  await read.click();
  await expect(demo.getByText('Heure fausse.')).toBeVisible();
  // The name also shows in the drawn app bar (JUV-143).
  await expect(demo.locator('.demo-speaker', { hasText: 'Second assistant' })).toBeVisible();
  await expect(read.getByText('Masquer le texte de la démo')).toBeVisible();
  await read.click();
  await expect(demo.getByText('Heure fausse.')).toBeHidden();
  await demo.getByRole('button', { name: /^Lancer la démo \(\d+ s\)$/ }).click();
  // JUV-123 (owner request, 2026-12-11): "Masquer le texte de la démo" stays available while the film plays.
  await expect(read.getByText('Masquer le texte de la démo')).toBeVisible();
  await expect(demo).toHaveAttribute('data-playing', 'on');
  await expect(demo.getByText('Heure fausse.')).toHaveCount(0);
  await page.clock.runFor(1500);
  await expect(demo.locator('.demo-composer')).toContainText('note-fictive.pdf');
  await page.clock.runFor(1500);
  await expect(demo.locator('.demo-user .demo-bubble')).toHaveText('Résumez la note.');
  await demo.getByRole('button', { name: 'Pause' }).click();
  const before = await demo.locator('.demo-chat > li').count();
  await page.clock.runFor(10000);
  await expect(demo.locator('.demo-chat > li')).toHaveCount(before);
  await demo.getByRole('button', { name: 'Reprendre' }).click();
  // React schedules each frame after rendering the previous one, so advance the clock in small slices.
  for (let slice = 0; slice < 300 && await demo.getAttribute('data-playing'); slice++) await page.clock.runFor(400);
  await expect(demo).not.toHaveAttribute('data-playing');
  await expect(demo.getByRole('button', { name: 'Revoir la démo' })).toBeVisible();
  await expect(demo.getByText('Heure fausse.')).toBeVisible();
  await expect(read.getByText('Masquer le texte de la démo')).toBeVisible();
  await demo.getByRole('button', { name: 'Revoir la démo' }).click();
  await demo.getByRole('button', { name: 'Tout afficher' }).click();
  await expect(demo).not.toHaveAttribute('data-playing');
  await expect(demo.getByText('Relancez en citant la note.')).toBeVisible();
  expect((await new AxeBuilder({ page }).include('#block-reader-demo').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Back and the N1 page return the reader to the same place in the lesson', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson(1));
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  await page.waitForTimeout(150);
  const reading = await page.evaluate(() => Math.round(scrollY));
  expect(reading).toBeGreaterThan(500);
  // A link to the offer carries the lesson path in history state, as the bridge and course-end links do.
  await page.evaluate(path => {
    history.pushState({ usr: { returnTo: path }, key: 'offer-test', idx: 1 }, '', '/offers/n1');
    dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
  }, lesson(1));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('L’IA au bureau');
  await page.getByRole('link', { name: 'Revenir à ma lecture' }).click();
  await expect(page).toHaveURL(lesson(1));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(reading);

  await page.getByRole('link', { name: 'Faire l’exercice' }).click();
  await expect(page).toHaveURL(`${lesson(1)}/exercise`);
  await page.goBack();
  await expect(page).toHaveURL(lesson(1));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBeGreaterThan(0);
});
