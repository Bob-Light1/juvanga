import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// ADR-016 living lessons and DEC-16 offer page.
const lesson = (number: number) => `/learn/fixture-course/v/2/fixture-lesson-${number}`;

test('step, compact progress, inline diagram, quiz feedback and up-next hook at 360px', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url()); });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson(1));
  await expect(page.getByText('Étape 1 sur 3', { exact: false })).toBeVisible();
  await expect(page.getByText('Environ 10 min')).toBeVisible();
  const privacy = page.getByText('Sur un appareil personnel, vous pouvez enregistrer', { exact: false });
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
  const play = diagram.getByRole('button', { name: /^Voir l’animation \(\d+ s\)$/ });
  await play.click();
  await expect(diagram).toHaveAttribute('data-tour', 'on');
  await expect(diagram.locator('.diagram-steps > li.is-active')).toHaveText(/Lire la note/);
  await expect(diagram.locator('.diagram-steps > li.is-active')).toHaveText(/Vérifier/, { timeout: 6000 });
  await diagram.getByRole('button', { name: 'Arrêter l’animation' }).click();
  await expect(diagram).not.toHaveAttribute('data-tour');
  await expect(diagram.locator('.is-active')).toHaveCount(0);

  const quiz = page.locator('#block-reader-quiz');
  await quiz.getByRole('group', { name: 'Le responsable est-il connu ?' }).getByLabel('Oui').check();
  await expect(quiz.getByText('Bien vu.')).toBeVisible();
  const second = quiz.getByRole('group', { name: 'Faut-il inventer une date ?' });
  await second.getByLabel('Oui').focus();
  await page.keyboard.press('Space');
  await expect(second.getByText('Pas tout à fait : la réponse attendue est « Non ».')).toBeVisible();
  await expect(quiz.getByText('1 bonne(s) réponse(s) sur 2', { exact: false })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(quiz.getByText('Tout est juste : 2 sur 2.')).toBeVisible();

  await expect(page.locator('.lesson-next')).toContainText('Accroche de la leçon 2.');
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
    await expect(page.locator('.diagram-play')).toHaveCount(0);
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

test('exercise shows its activity and links to the next lesson', async ({ page }) => {
  await page.goto(`${lesson(1)}/exercise`);
  await page.getByRole('group', { name: 'Résumer la note fournie.' }).getByLabel('Utile').check();
  await expect(page.getByText('Il travaille sur votre texte.').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Continuer : leçon suivante/ })).toHaveAttribute('href', lesson(2));
});

test('N1 page presents the offer honestly at 360px, with a waitlist e-mail and no indexing', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/offers/n1');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('L’IA au bureau');
  await expect(page.getByText('Rien n’est encore en vente', { exact: false })).toBeVisible();
  await expect(page.getByText('Dix personnes au maximum par session.')).toBeVisible();
  await expect(page.locator('.offer-prices dd').first()).toContainText('HT');
  const action = page.getByRole('link', { name: 'Être prévenu(e) de la prochaine session' });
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
  await diagram.getByRole('button', { name: /Voir l’animation/ }).click();
  await expect(diagram.locator('.diagram-caption')).toContainText('Zone 1');
  await expect(diagram.locator('.phone-marker.is-active')).toHaveCount(1);
});
