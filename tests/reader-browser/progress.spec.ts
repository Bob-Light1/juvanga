import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { nextCards } from './cards';

const key = 'juvanga.reading-progress';
const lesson = '/learn/fixture-course/v/2/fixture-lesson-1';
const saved = { schemaVersion: 1, consent: true, reading: { courseId: 'fixture-course', courseVersion: 2, lessonId: 'fixture-lesson-1', position: 400, updatedAt: '2026-11-07T12:00:00.000Z' } };

for (const width of [360, 1280]) test(`refuse, opt in, resume after reload and erase reading only at ${width}px`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(lesson);
  await page.getByRole('button', { name: 'Non merci' }).click();
  await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }));
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await page.reload();
  await page.getByRole('button', { name: 'Oui, sur cet appareil' }).click();
  await expect.poll(async () => JSON.parse((await page.evaluate(key => localStorage.getItem(key), key))!).reading?.lessonId).toBe('fixture-lesson-1');
  await page.evaluate(() => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.65, behavior: 'instant' }));
  await expect.poll(async () => JSON.parse((await page.evaluate(key => localStorage.getItem(key), key))!).reading.position).toBeGreaterThan(500);
  const position = JSON.parse((await page.evaluate(key => localStorage.getItem(key), key))!).reading.position;
  await page.reload();
  await expect.poll(() => page.evaluate(position => Math.abs(scrollY / (document.documentElement.scrollHeight - innerHeight) * 1000 - position), position)).toBeLessThan(90);
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Ma progression' }).click();
  await expect(page).toHaveURL('/progress');
  await expect(page.getByRole('heading', { name: 'Lire les notes', exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('saved-reading.png'), fullPage: true });
  await page.getByRole('link', { name: 'Reprendre la lecture', exact: true }).click();
  await expect(page).toHaveURL(lesson);
  await page.getByRole('link', { name: 'Faire l’exercice' }).click();
  await nextCards(page, ['tache-1', 'tache-2']);
  await page.getByRole('textbox').fill('Réponse de test qui ne doit jamais être conservée');
  await nextCards(page, ['cocher']);
  await page.getByRole('checkbox').first().check();
  const raw = (await page.evaluate(key => localStorage.getItem(key), key))!;
  expect(raw).not.toMatch(/Réponse|criteria|answer|exercise|checked/);
  expect(Object.keys(JSON.parse(raw).reading).sort()).toEqual(['courseId', 'courseVersion', 'lessonId', 'position', 'updatedAt'].sort());
  await page.evaluate(() => localStorage.setItem('unrelated-test', 'keep'));
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Ma progression' }).click();
  await page.getByRole('button', { name: 'Effacer ma progression' }).click();
  await expect(page.getByRole('status')).toHaveText('Votre progression est effacée. Rien ne sera enregistré sans votre accord.');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('unrelated-test'))).toBe('keep');
  await page.goto(lesson); await page.reload();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});

for (const [label, value, text] of [
  ['corrupt', '{broken', 'Votre progression enregistrée ne peut pas être lue'],
  ['incompatible format', JSON.stringify({ ...saved, schemaVersion: 99 }), 'Votre progression enregistrée ne peut pas être lue'],
  ['missing content version', JSON.stringify({ ...saved, reading: { ...saved.reading, courseVersion: 99 } }), 'Cette leçon n’est plus disponible'],
]) test(`${label} is recoverable without implicit migration or incorrect resume`, async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, value]);
  await page.goto('/progress');
  await expect(page.getByText(text, { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reprendre la lecture', exact: true })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(value);
  await page.getByRole('button', { name: 'Effacer ma progression' }).click();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});

test('retained version resumes exactly and erasure in another tab stops pending writes', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, JSON.stringify({ ...saved, reading: { ...saved.reading, courseVersion: 1 } })]);
  await page.goto('/progress');
  await page.getByRole('link', { name: 'Reprendre la lecture', exact: true }).click();
  await expect(page).toHaveURL(lesson.replace('/v/2/', '/v/1/'));
  const other = await context.newPage();
  await other.goto('/progress');
  await other.getByRole('button', { name: 'Effacer ma progression' }).click();
  // JUV-126: the lesson prompt returns to its question, without a status line, once another tab erases progress.
  await expect(page.getByRole('button', { name: 'Oui, sur cet appareil' })).toBeVisible();
  await expect(page.locator('.progress-controls [role="status"]')).toHaveText('');
  await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Oui, sur cet appareil' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
});

for (const operation of ['getItem', 'setItem', 'removeItem']) test(`storage ${operation} failure does not break reading or claim an erasure`, async ({ page }) => {
  if (operation === 'removeItem') {
    await page.goto('/');
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, JSON.stringify(saved)]);
  }
  await page.addInitScript(({ operation, key }) => {
    const original = Storage.prototype[operation as 'getItem'];
    Object.defineProperty(Storage.prototype, operation, { configurable: true, value: function (this: Storage, ...args: string[]) {
      if (args[0] === key) throw new DOMException('Blocked for test', operation === 'setItem' ? 'QuotaExceededError' : 'SecurityError');
      return Reflect.apply(original, this, args);
    } });
  }, { operation, key });
  await page.goto(lesson);
  await expect(page.getByRole('heading', { name: 'Lire les notes', exact: true })).toBeVisible();
  if (operation === 'setItem') await page.getByRole('button', { name: 'Oui, sur cet appareil' }).click();
  if (operation === 'removeItem') {
    await page.getByRole('button', { name: 'Effacer ma progression' }).click();
    await expect(page.getByText('L’effacement n’a pas pu être confirmé', { exact: false })).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), key)).not.toBeNull();
  } else await expect(page.locator('.progress-controls [role="status"]')).toContainText(operation === 'getItem' ? 'Ce navigateur ne permet pas d’enregistrer votre progression' : 'Votre progression n’a pas pu être enregistrée');
  await page.getByRole('link', { name: 'Faire l’exercice' }).click();
  await nextCards(page, ['tache-1', 'tache-2']);
  await page.getByRole('textbox').fill('Essai toujours possible');
  await nextCards(page, ['cocher', 'corrige']);
  await expect(page.locator('.worked-solution')).toHaveAttribute('open');
  await expect(page.getByText('Essai toujours possible')).toBeVisible();
});

// JUV-119 (DEC-19): lessons read and study days, stored only after opt-in and shown with text equivalents.
const lessonPage = (number: number) => lesson.replace('fixture-lesson-1', `fixture-lesson-${number}`);
const stored = (page: import('@playwright/test').Page) => page.evaluate(key => localStorage.getItem(key), key);

test('lessons read after opt-in light the course sun, with text, reduced-motion and erase equivalents', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson);
  await page.getByRole('button', { name: 'Oui, sur cet appareil' }).click();
  await page.locator('.lesson-pagination').scrollIntoViewIfNeeded();
  await expect(page.locator('.lesson-recap > [role="status"]')).toHaveText('Leçon marquée comme lue sur cet appareil.');
  await expect(page.locator('.lesson-recap .course-progress-facts')).toContainText('1 leçon lue sur 3');
  await page.getByRole('link', { name: /Leçon suivante/ }).click();
  await expect(page).toHaveURL(lessonPage(2));
  // Following "Leçon suivante" marks the lesson read even before its end was on screen.
  await page.getByRole('link', { name: /Leçon suivante/ }).click();
  await expect(page).toHaveURL(lessonPage(3));
  const record = JSON.parse((await stored(page))!);
  expect(Object.keys(record).sort()).toEqual(['completed', 'consent', 'installDismissed', 'reading', 'schemaVersion', 'study']);
  expect(record.completed).toEqual([1, 2].map(number => ({ courseId: 'fixture-course', courseVersion: 2, lessonId: `fixture-lesson-${number}` })));
  expect(record.study).toEqual({ days: 1, last: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
  await expect(page.locator('.lesson-steps [data-state="done"]')).toHaveCount(2);

  await page.goto('/courses/fixture-course');
  const facts = page.locator('.notice .course-progress-facts');
  await expect(facts).toContainText('2 leçons lues sur 3');
  await expect(facts).toContainText('Encore environ 10 min');
  await expect(facts).toContainText('1 jour d’étude');
  await expect(page.locator('.notice .sun-ray[data-read]')).toHaveCount(2);
  await expect(page.locator('.notice').getByRole('link', { name: 'Continuer avec la leçon 3' })).toHaveAttribute('href', lessonPage(3));
  await expect(page.locator('.lesson-outline').getByText('(leçon lue)')).toHaveCount(2);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('course-progress.png'), fullPage: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The global reduced-motion rule shortens every transition to 0.01 ms.
  expect(parseFloat(await page.locator('.notice .sun-ray').first().evaluate(ray => getComputedStyle(ray).transitionDuration))).toBeLessThan(0.001);

  await page.goto('/progress');
  await expect(page.getByText('1 jour d’étude sur cet appareil')).toBeVisible();
  await expect(page.locator('.progress-course')).toContainText('2 leçons lues sur 3');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Effacer ma progression' }).click();
  expect(await stored(page)).toBeNull();
  await page.goto('/courses/fixture-course');
  await expect(page.locator('.notice .course-progress-facts')).toContainText('3 leçons');
  await expect(page.locator('.notice .sun-ray[data-read]')).toHaveCount(0);
  await expect(page.locator('.notice').getByRole('link', { name: 'Commencer le parcours' })).toBeVisible();
});

test('without consent, finishing or leaving a lesson stores nothing and shows position only', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lesson);
  await page.getByRole('button', { name: 'Non merci' }).click();
  await page.locator('.lesson-pagination').scrollIntoViewIfNeeded();
  await expect(page.locator('.lesson-recap .course-progress-facts')).toContainText('Leçon 1 sur 3');
  // JUV-126: the recap gives the time left after this lesson, not the course total.
  await expect(page.locator('.lesson-recap .course-progress-facts')).toContainText('Encore environ 20 min');
  await page.getByRole('link', { name: /Leçon suivante/ }).click();
  await expect(page).toHaveURL(lessonPage(2));
  await page.goto('/courses/fixture-course');
  await expect(page.locator('.notice .course-progress-facts')).toContainText('3 leçons');
  await expect(page.locator('.notice .course-progress-facts')).toContainText('Environ 30 min');
  await expect(page.locator('.notice .sun-ray[data-read]')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('a version-1 record resumes at once and becomes version 3 at the next lesson write', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, JSON.stringify(saved)]);
  await page.goto('/progress');
  await expect(page.getByRole('link', { name: 'Reprendre la lecture', exact: true })).toBeVisible();
  expect(await stored(page)).toBe(JSON.stringify(saved));
  await page.getByRole('link', { name: 'Reprendre la lecture', exact: true }).click();
  await expect.poll(async () => JSON.parse((await stored(page))!).schemaVersion).toBe(3);
  const record = JSON.parse((await stored(page))!);
  expect(record.reading.lessonId).toBe('fixture-lesson-1');
  expect(record.study.days).toBe(1);
  expect(Array.isArray(record.completed)).toBe(true);
});
