import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// JUV-121: share, plan the next lesson, install and the course attestation. Everything is built on the
// device; the typed name never reaches storage, a URL or the network.
type Lesson = { id: string; title: string };
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons: Lesson[] = course.modules.flatMap((module: { lessons: Lesson[] }) => module.lessons);
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const coursePath = `/courses/${course.id}`;
// Accessible names turn the course text's non-breaking spaces into plain spaces.
const plainTitle = course.title.replaceAll('\u00a0', ' ');
const ref = (id: string) => ({ courseId: course.id, courseVersion: course.version, lessonId: id });
const record = (read: Lesson[], installDismissed = false) => ({ schemaVersion: 3, consent: true, reading: null, completed: read.map(lesson => ref(lesson.id)), study: { days: 2, last: '2026-12-12' }, installDismissed });
const stored = (page: Page) => page.evaluate(() => localStorage.getItem('juvanga.reading-progress'));
async function store(page: Page, value: object) {
  await page.evaluate(item => localStorage.setItem('juvanga.reading-progress', item), JSON.stringify(value));
  await page.reload();
}
const ready = (page: Page) => expect(page.locator('.return-actions').first()).toBeVisible();
// Chrome on Linux has no Web Share: the page offers the WhatsApp link. This stub records native sharing.
const nativeShare = () => {
  const calls: unknown[] = [];
  Object.assign(window, { shareCalls: calls });
  Object.defineProperty(navigator, 'share', { configurable: true, value: async (data: ShareData) => { calls.push({ ...data, files: data.files?.map(file => [file.name, file.type, file.size]) }); } });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
};
// A browser that may install the app fires beforeinstallprompt; this one records the prompt.
const offerInstall = (page: Page) => page.evaluate(() => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: async () => { (window as unknown as { prompted: boolean }).prompted = true; },
    userChoice: Promise.resolve({ outcome: 'dismissed' }),
  });
  window.dispatchEvent(event);
});

test('without JavaScript a lesson and the course page show no share, reminder or attestation control', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(lessonPath(lessons[0].id));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lessons[0].title);
  await expect(page.locator('.return-actions, .install-invite')).toHaveCount(0);
  await page.goto(coursePath);
  await expect(page.locator('.attestation, .attestation-hint')).toHaveCount(0);
  await context.close();
});

test('the lesson end shares through WhatsApp without Web Share, and natively with it', async ({ page }) => {
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  const whatsapp = page.getByRole('link', { name: 'Partager sur WhatsApp' });
  const href = new URL((await whatsapp.getAttribute('href'))!);
  expect(href.origin).toBe('https://wa.me');
  expect(href.searchParams.get('text')).toBe(`Je suis le parcours gratuit « ${course.title} » sur Juvanga. http://127.0.0.1:4173${coursePath}`);
  await expect(whatsapp).toHaveAttribute('target', '_blank');
  await expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');

  await page.addInitScript(nativeShare);
  await page.reload();
  await ready(page);
  await expect(page.getByRole('link', { name: 'Partager sur WhatsApp' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Partager', exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as { shareCalls: unknown[] }).shareCalls)).toEqual([
    { title: 'Juvanga', text: `Je suis le parcours gratuit « ${course.title} » sur Juvanga.`, url: `http://127.0.0.1:4173${coursePath}` },
  ]);
});

test('the reminder downloads a calendar file for the next lesson tomorrow in Douala time', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-13T17:07:00Z'));
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  const button = page.getByRole('button', { name: 'Bloquer 15 min demain à 18:15' });
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  expect(download.suggestedFilename()).toBe('juvanga-lecon-2.ics');
  const file = fs.readFileSync((await download.path())!, 'utf8').replace(/\r\n /g, '');
  expect(file).toContain('DTSTART;TZID=Africa/Douala:20261214T181500\r\n');
  expect(file).toContain(`SUMMARY:Juvanga : leçon 2\\, ${lessons[1].title.replaceAll(',', '\\,')}`);
  expect(file).toContain(`URL:http://127.0.0.1:4173${lessonPath(lessons[1].id)}\r\n`);
  await expect(page.getByText('Fichier d’agenda créé.')).toBeVisible();
  // The last lesson has no next lesson to plan.
  await page.goto(lessonPath(lessons[lessons.length - 1].id));
  await ready(page);
  await expect(page.getByRole('button', { name: /Bloquer 15 min/ })).toHaveCount(0);
});

test('the install invitation needs consent and two lessons read, and "Non merci" is remembered', async ({ page }) => {
  await page.goto(lessonPath(lessons[2].id));
  await ready(page);
  await offerInstall(page);
  await expect(page.locator('.install-invite')).toHaveCount(0);

  await store(page, record(lessons.slice(0, 1)));
  await offerInstall(page);
  await expect(page.locator('.install-invite')).toHaveCount(0);

  await store(page, record(lessons.slice(0, 2)));
  await offerInstall(page);
  const invite = page.getByRole('complementary', { name: 'Garder Juvanga sous la main' });
  await expect(invite).toBeVisible();
  await invite.getByRole('button', { name: 'Installer Juvanga' }).click();
  expect(await page.evaluate(() => (window as unknown as { prompted?: boolean }).prompted)).toBe(true);
  // A prompt answered in the browser's dialog cannot be shown again, so the invitation goes away.
  await expect(invite).toHaveCount(0);

  await page.reload();
  await offerInstall(page);
  await page.getByRole('button', { name: 'Non merci' }).last().click();
  await expect(page.locator('.install-invite')).toHaveCount(0);
  await expect(page.locator('.install-slot')).toBeFocused();
  await expect(page.getByText('Invitation fermée.')).toBeAttached();
  expect(JSON.parse((await stored(page))!).installDismissed).toBe(true);
  await page.reload();
  await offerInstall(page);
  await expect(page.locator('.install-invite')).toHaveCount(0);
});

test('on iPhone the invitation explains the Share menu instead of a button', async ({ browser }) => {
  const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(lessonPath(lessons[2].id));
  await store(page, record(lessons.slice(0, 2)));
  const invite = page.getByRole('complementary', { name: 'Garder Juvanga sous la main' });
  await expect(invite).toContainText('touchez le bouton Partager, puis « Sur l’écran d’accueil »');
  await expect(invite.getByRole('button')).toHaveText(['Non merci']);
  await context.close();
});

test('reading every lesson after consent, as a learner does, unlocks the attestation', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(lessonPath(lessons[0].id));
  await page.getByRole('button', { name: 'Oui, sur cet appareil' }).click();
  for (const [index, lesson] of lessons.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
    await page.locator('.lesson-pagination').scrollIntoViewIfNeeded();
    await expect(page.locator('.lesson-recap .course-progress-facts')).toContainText(`${index + 1} leçon${index ? 's' : ''} lue${index ? 's' : ''} sur ${lessons.length}`);
    const pagination = page.getByRole('navigation', { name: 'Passer à une autre leçon' });
    const next = index < lessons.length - 1 ? pagination.getByRole('link', { name: /Leçon suivante/ }) : pagination.getByRole('link', { name: 'Revenir au parcours' });
    await next.click();
  }
  await expect(page).toHaveURL(coursePath);
  await expect(page.getByRole('region', { name: 'Votre attestation de parcours' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Relire le parcours' })).toBeVisible();
  await expect(page.locator('.hero-resume')).toContainText(`${lessons.length} leçons lues sur ${lessons.length}`);
});

for (const width of [360, 1280]) {
  test(`the attestation appears once every lesson is read and keeps the name out of storage at ${width}px`, async ({ page }) => {
    const name = 'Awa Ngono Mbarga';
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url() + (request.postData() ?? '')));
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(nativeShare);
    await page.goto(coursePath);
    // Owner review, 2026-12-13: before it is available, the page says how the attestation is earned.
    await expect(page.locator('.attestation-hint')).toHaveText(`Une attestation de parcours peut être créée quand les ${lessons.length} leçons sont lues sur cet appareil. Seules les leçons lues après votre accord pour enregistrer la progression comptent.`);
    await store(page, record(lessons.slice(0, -1)));
    await expect(page.getByText(`${lessons.length - 1} leçons lues sur ${lessons.length}`)).toBeVisible();
    await expect(page.locator('.attestation')).toHaveCount(0);
    await expect(page.locator('.attestation-hint')).toHaveText('Encore 1 leçon à lire jusqu’au bout sur cet appareil pour créer votre attestation de parcours.');

    await store(page, record(lessons));
    const section = page.getByRole('region', { name: 'Votre attestation de parcours' });
    await expect(section).toContainText(`Vous avez lu les ${lessons.length} leçons de ce parcours sur cet appareil.`);
    await section.getByRole('button', { name: 'Créer l’image' }).click();
    await expect(section.getByText('Écrivez le nom à faire figurer sur l’attestation.')).toBeVisible();
    const field = section.getByLabel('Votre nom, tel qu’il apparaîtra');
    await expect(field).toHaveAttribute('autocomplete', 'off');
    await field.fill(`  ${name}  `);
    await section.getByRole('button', { name: 'Créer l’image' }).click();
    const image = section.getByRole('img', { name: new RegExp(`^Attestation de parcours : ${name} a lu les ${lessons.length} leçons du parcours « ${plainTitle} »`) });
    await expect(image).toBeVisible();
    expect(await image.evaluate((element: HTMLImageElement) => [element.naturalWidth, element.naturalHeight])).toEqual([1080, 1350]);
    expect((await axe(page)).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const [download] = await Promise.all([page.waitForEvent('download'), section.getByRole('button', { name: 'Télécharger l’image' }).click()]);
    expect(download.suggestedFilename()).toBe('attestation-juvanga.png');
    const png = fs.readFileSync((await download.path())!);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1350]);
    await section.getByRole('button', { name: 'Partager l’image' }).click();
    expect(await page.evaluate(() => (window as unknown as { shareCalls: { files: unknown[] }[] }).shareCalls[0].files)).toEqual([['attestation-juvanga.png', 'image/png', png.length]]);
    await page.screenshot({ path: test.info().outputPath(`attestation-${width}.png`), fullPage: true });
    if (width === 1280) fs.writeFileSync(test.info().outputPath('attestation-image.png'), png);

    const kept = await page.evaluate(async () => {
      const cached = await Promise.all((await caches.keys()).map(async key => (await (await caches.open(key)).keys()).map(request => request.url)));
      return [JSON.stringify({ ...localStorage }), JSON.stringify({ ...sessionStorage }), document.cookie, location.href, ...cached.flat()].join(' ');
    });
    expect(kept).not.toContain('Awa');
    expect(requests.join(' ')).not.toContain('Awa');
    expect(JSON.parse((await stored(page))!)).toEqual(record(lessons));
  });
}

const axe = (page: Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
