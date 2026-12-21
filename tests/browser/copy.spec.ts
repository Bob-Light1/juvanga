import fs from 'node:fs';
import { test, expect } from '@playwright/test';

// JUV-126 (DEC-21): the copy audit applied to the interface. Wording is checked where code decides what shows.
type Criterion = { critical: boolean };
type Lesson = { id: string; exercise: { rubric: { criteria: Criterion[] } } };
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons: Lesson[] = course.modules.flatMap((module: { lessons: Lesson[] }) => module.lessons);
const lessonPath = (lesson: Lesson) => `/learn/${course.id}/v/${course.version}/${lesson.id}`;
const allEssential = lessons.find(lesson => lesson.exercise.rubric.criteria.every(criterion => criterion.critical))!;
const mixed = lessons.find(lesson => new Set(lesson.exercise.rubric.criteria.map(criterion => criterion.critical)).size === 2)!;

test('home states who the course is for and drops the repeated approach section', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-eyebrow')).toHaveText('Pour le travail de bureau');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Utilisez l’IA au bureau, sans vous tromper.');
  await expect(page.locator('#featured-title').locator('xpath=preceding-sibling::p[1]')).toHaveText('Pour commencer');
  await expect(page.getByRole('heading', { name: 'Apprendre en faisant.' })).toHaveCount(0);
  await page.goto(`/courses/${course.id}`);
  await expect(page.getByText('Débutant · Sans inscription sur Juvanga')).toBeVisible();
  await expect(page.getByText('Aucun outil payant nécessaire.')).toHaveCount(0);
  await expect(page.locator('.notice .course-progress-facts')).toContainText(/Environ \d+\sh(?:\s\d\d)?$/m);
});

test('the lesson save prompt asks one question and shows no status before a choice', async ({ page }) => {
  await page.goto(lessonPath(lessons[0]));
  const prompt = page.locator('.progress-controls');
  await expect(prompt.getByRole('heading')).toHaveText('Reprendre ici la prochaine fois ?');
  await expect(prompt.getByRole('button', { name: 'Oui, sur cet appareil' })).toBeVisible();
  await expect(prompt.locator('[role="status"]')).toHaveText('');
  await prompt.getByRole('button', { name: 'Non merci' }).click();
  await expect(prompt.locator('[role="status"]')).toHaveText('Vous continuez sans enregistrer.');
  // The recap gives the time left after this lesson, never the course total.
  await expect(page.locator('.lesson-recap .course-progress-facts')).toContainText('Encore environ');
});

test('an image description is for screen readers until loading fails, and visible without JavaScript', async ({ page, browser }) => {
  await page.goto(lessonPath(lessons[0]));
  const figure = page.locator('.lesson-image:not(.lesson-image-auto)').first();
  const description = figure.locator('[id^="media-"] p');
  await expect(description).toHaveClass('visually-hidden');
  await expect(description).not.toBeEmpty();
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://127.0.0.1:4173' });
  try {
    const staticPage = await context.newPage();
    await staticPage.goto(lessonPath(lessons[0]));
    await expect(staticPage.locator('.lesson-image:not(.lesson-image-auto)').first().locator('[id^="media-"] p')).toBeVisible();
  } finally { await context.close(); }
});

test('"Point essentiel" shows only when a rubric mixes essential and other criteria', async ({ page }) => {
  await page.goto(`${lessonPath(allEssential)}/exercise`);
  await expect(page.getByRole('heading', { name: 'Consignes' })).toBeVisible();
  await expect(page.locator('.criterion-critical')).toHaveCount(0);
  await page.goto(`${lessonPath(mixed)}/exercise`);
  await expect(page.locator('.criterion-critical')).toHaveCount(mixed.exercise.rubric.criteria.filter(criterion => criterion.critical).length);
});

test('the offer page uses its title, not the internal code, and links privacy inside the sentence', async ({ page }) => {
  await page.goto('/offers/n1');
  await expect(page.locator('main')).not.toContainText('N1');
  await expect(page.locator('main')).not.toContainText('(e)');
  const sentence = page.locator('.offer-page .field-hint').filter({ hasText: 'selon les règles de la' });
  await expect(sentence).toHaveText('Votre message est traité comme une demande adressée au support, selon les règles de la page Confidentialité.');
  await expect(sentence.getByRole('link', { name: 'page Confidentialité' })).toHaveAttribute('href', '/privacy');
});
