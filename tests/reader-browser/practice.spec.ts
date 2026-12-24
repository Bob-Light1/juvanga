import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const reader = '/learn/fixture-course/v/2/fixture-lesson-1';
const exercise = `${reader}/exercise`;

for (const width of [360, 1280]) test(`attempt, compare, self-assess and retry at ${width}px without sending or persisting answers`, async ({ page }, testInfo) => {
  const writes: string[] = [];
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url()); });
  await page.setViewportSize({ width, height: 900 });
  await page.goto(reader);
  await page.getByRole('link', { name: 'Faire l’exercice' }).click();
  await expect(page).toHaveURL(exercise);
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.getByText('Cet exercice se fait dans ChatGPT ou Claude', { exact: false })).toBeVisible();
  await expect(page.getByText('ni un certificat', { exact: false })).not.toBeVisible();
  await expect(page.getByText('La tâche et la personne correspondent à la note.', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Un exemple de corrigé' })).not.toBeVisible();
  const response = page.getByRole('textbox', { name: 'Votre brouillon (facultatif)' });
  await expect(page.getByRole('button', { name: 'Recommencer l’exercice ?' })).toHaveCount(0);
  await response.fill('Brouillon fictif confidentiel de test');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copier mon brouillon' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('checkbox').first()).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('.assessment-feedback')).toContainText('Certains critères ne sont pas encore cochés.');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('.assessment-feedback')).toContainText('Bravo, exercice terminé.');
  // JUV-126 (DEC-21, D5): the end of the exercise no longer repeats the certification warning.
  await expect(page.locator('.assessment-feedback')).toHaveText('Bravo, exercice terminé. Tous les critères sont cochés.');
  await page.keyboard.press('Tab');
  await expect(page.locator('.worked-solution summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Un exemple de corrigé' })).toBeVisible();
  await expect(page.getByText('Tâche : vérifier l’invitation. Responsable : le facilitateur.')).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({ local: 0, session: 0 });
  await page.screenshot({ path: testInfo.outputPath('exercise-compared.png'), fullPage: true });
  await page.getByRole('button', { name: 'Recommencer l’exercice ?' }).click();
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(response).toHaveValue('Brouillon fictif confidentiel de test');
  await page.getByRole('button', { name: 'Recommencer l’exercice ?' }).click();
  await page.getByRole('button', { name: 'Oui, tout effacer' }).click();
  await expect(response).toBeFocused();
  await expect(response).toHaveValue('');
  await expect(page.getByRole('checkbox').first()).not.toBeChecked();
  await expect(page.getByRole('checkbox').last()).not.toBeChecked();
  await expect(page.locator('.worked-solution')).not.toHaveAttribute('open');
  await response.fill('Un autre essai éphémère');
  await page.reload();
  await expect(response).toHaveValue('');
  expect(writes).toEqual([]);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.getByRole('link', { name: 'Revenir à la leçon' }).first().click();
  await expect(page).toHaveURL(reader);
});

test('exercise is usable without JavaScript; short and retained-version routes work', async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://127.0.0.1:4173' });
  try {
    const page = await context.newPage();
    for (const url of [exercise, '/learn/fixture-course/fixture-lesson-1/exercise', '/learn/fixture-course/v/1/fixture-lesson-1/exercise']) {
      expect((await page.goto(url))?.status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'Consignes' })).toBeVisible();
      await page.getByRole('textbox').fill('Essai fictif sur la page');
      await page.getByRole('checkbox').first().check();
      await page.locator('.worked-solution summary').click();
      await expect(page.getByRole('heading', { name: 'Un exemple de corrigé' })).toBeVisible();
      const back = page.getByRole('link', { name: 'Revenir à la leçon' }).first();
      await expect(back).toHaveAttribute('href', url.includes('/v/1/') ? reader.replace('/v/2/', '/v/1/') : reader);
    }
    expect((await request.get('/learn/fixture-course/v/99/fixture-lesson-1/exercise')).status()).toBe(404);
    expect((await (await request.get('/sitemap.xml')).text())).not.toContain('/exercise');
  } finally { await context.close(); }
});

// JUV-137: feedback R3 — a newcomer has to learn that the exercise happens elsewhere, where to go and how to come back.
test('the exercise opens the official assistant beside Juvanga and keeps the draft', async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  // The test never reaches the real assistants.
  await context.route(/^https:\/\/(chatgpt\.com|claude\.ai)\//, route => route.fulfill({ contentType: 'text/html', body: '<title>Assistant</title>' }));
  await page.goto(exercise);
  const box = page.getByRole('region', { name: 'À vous : ouvrez ChatGPT ou Claude' });
  await expect(box.getByText('Pour revenir : rouvrez l’onglet Juvanga', { exact: false })).toBeVisible();
  const response = page.getByRole('textbox', { name: 'Votre brouillon (facultatif)' });
  await response.fill('Brouillon fictif');
  for (const [name, url] of [['Ouvrir ChatGPT (nouvel onglet)', 'https://chatgpt.com/'], ['Ouvrir Claude (nouvel onglet)', 'https://claude.ai/']]) {
    const opened = context.waitForEvent('page');
    await box.getByRole('link', { name }).click();
    const assistant = await opened;
    await expect(assistant).toHaveURL(url);
    expect(await assistant.evaluate(() => [window.opener, document.referrer])).toEqual([null, '']);
    await assistant.close();
    await expect(page).toHaveURL(exercise);
    await expect(response).toHaveValue('Brouillon fictif');
  }
});

test('without JavaScript the exercise still says where it happens and links there', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(exercise);
  await expect(page.getByText('Cet exercice se fait dans ChatGPT ou Claude', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ouvrir ChatGPT' })).toHaveAttribute('href', 'https://chatgpt.com/');
  await context.close();
});
