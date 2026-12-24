import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

// JUV-144: the published exercises, card by card, as a learner meets them.
type Lesson = { id: string; title: string; exercise: { instructions: string[] } };
const course = JSON.parse(readFileSync('content/public/premiers-pas-ia/v2.json', 'utf8')) as { modules: { lessons: Lesson[] }[] };
const lessons = course.modules.flatMap(module => module.lessons);
const exercise = (id: string) => `/learn/premiers-pas-ia/v/2/${id}/exercise`;
const wcag = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

for (const width of [360, 1280]) for (const half of [0, 1]) {
  test(`every exercise card is accessible, short and inside the screen at ${width}px, part ${half + 1}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const problems: string[] = [];
    for (const lesson of lessons.filter((_, index) => index % 2 === half)) {
      await page.goto(exercise(lesson.id));
      await expect(page.locator('.step-flow[data-ready]')).toBeAttached();
      // The bars float over the card and scrolling clears them, so targets are measured with the bars back in the page.
      await page.evaluate(() => { const sheet = new CSSStyleSheet(); sheet.replaceSync('.step-bar, .main-nav { position: static !important; }'); document.adoptedStyleSheets = [sheet]; });
      const total = lesson.exercise.instructions.length + 3;
      for (let card = 1; card <= total; card += 1) {
        const where = `${lesson.id} ${card}`;
        const shown = page.locator('.step-page:visible');
        const id = card === 1 ? 'depart' : card === total ? 'corrige' : card === total - 1 ? 'cocher' : `tache-${card - 1}`;
        await expect(shown).toHaveCount(1);
        await expect(shown).toHaveAttribute('id', id);
        const state = await page.evaluate(() => ({
          wide: document.documentElement.scrollWidth > innerWidth,
          small: [...document.querySelectorAll<HTMLElement>('main a, main button, main summary')].filter(element => element.checkVisibility() && element.getBoundingClientRect().height < 44).map(element => element.innerText),
          overlaps: [...document.querySelectorAll<HTMLElement>('.step-page[data-current] .step-number')].some((element, index, all) => index > 0 && element.checkVisibility() && element.getBoundingClientRect().left < all[index - 1].getBoundingClientRect().right),
        }));
        if (state.wide) problems.push(`${where}: wider than the screen`);
        if (state.overlaps) problems.push(`${where}: step numbers overlap`);
        for (const text of state.small) problems.push(`${where}: "${text}" is under 44 px`);
        for (const violation of (await new AxeBuilder({ page }).include('main').withTags(wcag).analyze()).violations) problems.push(`${where}: ${violation.id}`);
        if (width === 360) await expect(shown.locator('.step-count')).toContainText(`${card} / ${total}`);
        if (card < total) await shown.getByRole('link', { name: 'Suivant', exact: true }).click();
      }
      const following = lessons[lessons.indexOf(lesson) + 1];
      const finish = page.locator('.step-page:visible').getByRole('link', { name: 'Leçon suivante' });
      if (following) await expect(finish).toHaveAttribute('href', `/learn/premiers-pas-ia/v/2/${following.id}`); else await expect(finish).toHaveCount(0);
    }
    expect(problems).toEqual([]);
  });
}

test('the document is copied exactly, then stays one tap away', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${exercise('give-context')}#tache-1`);
  const text = await page.locator('#tache-1 blockquote').innerText();
  await page.getByRole('button', { name: 'Copier le document' }).click();
  await expect(page.locator('#tache-1').getByRole('status')).toHaveText('Copié. Collez-le dans votre assistant.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  expect(lessons.find(lesson => lesson.id === 'give-context')!.exercise.instructions[0]).toContain(text);
  await page.locator('#tache-1').getByRole('link', { name: 'Suivant' }).click();
  await page.locator('#tache-2 summary').click();
  await expect(page.locator('#tache-2 blockquote')).toHaveText(text);
});

test('copying falls back when the clipboard is refused, and says so when nothing works', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refused')) } }); });
  await page.goto(`${exercise('protect-information')}#tache-1`);
  await page.getByRole('button', { name: 'Copier le document' }).click();
  await expect(page.locator('#tache-1').getByRole('status')).toHaveText('Copié. Collez-le dans votre assistant.');
  await page.evaluate(() => { document.execCommand = () => false; });
  await page.getByRole('button', { name: 'Copier le document' }).click();
  await expect(page.locator('#tache-1').getByRole('status')).toContainText('La copie n’a pas fonctionné.');
  await expect(page.getByRole('button', { name: 'Copier le document' })).toBeFocused();
});

test('the anonymised text is offered for sending, never the original', async ({ page }) => {
  await page.goto(`${exercise('protect-information')}#tache-2`);
  await page.getByRole('textbox').fill('La personne A est en congé.');
  await page.goto(`${exercise('protect-information')}#tache-4`);
  await expect(page.locator('#tache-4 blockquote')).toHaveText(['La personne A est en congé.']);
});
