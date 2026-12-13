import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const supportEmail = 'juvangasupport@gmail.com';

for (const width of [360, 1280]) test(`help, privacy and email feedback at ${width}px`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width, height: 900 });
  for (const route of ['/help', '/privacy', '/feedback']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`${route.slice(1)}.png`), fullPage: true });
  }
  const contact = page.getByRole('link', { name: /Écrire au support/ });
  await expect(contact).toHaveAttribute('href', `mailto:${supportEmail}`);
  await contact.focus();
  await expect(contact).toBeFocused();
  await expect(page.getByText(supportEmail, { exact: true })).toBeVisible();
  expect((await page.locator('main').innerText()).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)).toEqual([supportEmail]);
  await expect(page.getByText('envoyez ensuite le message depuis celle-ci', { exact: false })).toBeVisible();
  // JUV-126: the feedback page keeps one retention sentence; the full rule stays on the privacy page.
  await expect(page.getByText('Vos messages sont supprimés 90 jours après la fin de la demande.', { exact: true })).toBeVisible();
  // No form collects a message; the footer only holds the appearance choice (JUV-124).
  await expect(page.locator('main').locator('form, input, textarea')).toHaveCount(0);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Confidentialité' }).click();
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.getByText('90 jours après la clôture', { exact: false })).toBeVisible();
  // JUV-126 (DEC-21): a summary first, and the notice lists every value of the consented progress (DEC-19).
  await expect(page.locator('main .notice').first()).toContainText('En bref : pas de compte Juvanga, pas de publicité, pas de mesure d’audience.');
  await expect(page.getByText('la liste des leçons lues et le nombre de jours où vous avez étudié, avec le dernier', { exact: false })).toBeVisible();
  await expect(page.getByText('Rien n’est synchronisé avec un autre appareil', { exact: false })).toBeVisible();
  // JUV-121: the install choice joins the consented record; the attestation name never does.
  await expect(page.getByText('et si vous avez refusé l’invitation à installer Juvanga', { exact: false })).toBeVisible();
  await expect(page.getByText('Le nom saisi pour l’attestation n’est ni enregistré ni envoyé.', { exact: false })).toBeVisible();
  await expect(page.getByText('Effacer votre progression ne supprime pas ces échanges', { exact: false })).toBeVisible();
  await expect(page.getByText('l’efface et suit de nouveau le réglage de votre appareil', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Consulter les règles de confidentialité de Google' })).toHaveAttribute('href', 'https://policies.google.com/privacy?hl=fr');
  await page.getByRole('link', { name: 'Gérer ou effacer ma progression' }).click();
  await page.getByRole('button', { name: 'Enregistrer ma progression sur cet appareil' }).click();
  await page.getByRole('button', { name: 'Effacer ma progression' }).click();
  expect(await page.evaluate(() => localStorage.getItem('juvanga.reading-progress'))).toBeNull();
});

test('support pages are useful without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const route of ['/help', '/privacy', '/feedback']) {
      expect((await page.goto(`http://127.0.0.1:4173${route}`))?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
    await expect(page.getByRole('link', { name: /Écrire au support/ })).toHaveAttribute('href', `mailto:${supportEmail}`);
    await expect(page.getByText(supportEmail, { exact: true })).toBeVisible();
    await expect(page.getByText('copiez l’adresse ci-dessous', { exact: false })).toBeVisible();
    await expect(page.locator('main').locator('form, input, textarea')).toHaveCount(0);
  } finally { await context.close(); }
});
