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
  await page.goto(lessonPath(lessons.at(-1)!.id));
  await expect(page.locator('.attestation-callout')).toHaveCount(0);
  await page.goto(coursePath);
  await expect(page.locator('.attestation, .attestation-hint, .attestation-pointer')).toHaveCount(0);
  await context.close();
});

test('the lesson end shares through WhatsApp without Web Share, and natively with it', async ({ page }) => {
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  const whatsapp = page.getByRole('link', { name: 'Partager sur WhatsApp' });
  const href = new URL((await whatsapp.getAttribute('href'))!);
  expect(href.origin).toBe('https://wa.me');
  expect(href.searchParams.get('text')).toBe(`Je suis le parcours gratuit «\u00a0${course.title}\u00a0» sur Juvanga. http://127.0.0.1:4173${coursePath}`);
  await expect(whatsapp).toHaveAttribute('target', '_blank');
  await expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer');

  await page.addInitScript(nativeShare);
  await page.reload();
  await ready(page);
  await expect(page.getByRole('link', { name: 'Partager sur WhatsApp' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Partager', exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as { shareCalls: unknown[] }).shareCalls)).toEqual([
    { title: 'Juvanga', text: `Je suis le parcours gratuit «\u00a0${course.title}\u00a0» sur Juvanga.`, url: `http://127.0.0.1:4173${coursePath}` },
  ]);
});

const googleEvent = async (page: Page) => new URL((await page.getByRole('link', { name: 'Google Agenda' }).getAttribute('href'))!);

// JUV-130 (DEC-27): the reminder opens on two choices, Google Calendar's event page or a calendar file.
test('the reminder offers Google Calendar or a calendar file for the next lesson tomorrow in Douala time', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-13T17:07:00Z'));
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  const reminder = page.locator('.reminder > summary');
  const google = page.getByRole('link', { name: 'Google Agenda' });
  await expect(reminder).toHaveText('Bloquer 15 min demain à 18:15');
  await expect(google).toBeHidden();
  await reminder.click();
  await expect(google).toBeVisible();
  const next = `http://127.0.0.1:4173${lessonPath(lessons[1].id)}`;
  const event = await googleEvent(page);
  expect(`${event.origin}${event.pathname}`).toBe('https://calendar.google.com/calendar/render');
  expect([...event.searchParams.keys()]).toEqual(['action', 'text', 'dates', 'details']);
  expect(event.searchParams.get('dates')).toBe('20261214T171500Z/20261214T173000Z');
  expect(event.searchParams.get('text')).toContain(`leçon 2, ${lessons[1].title}`);
  expect(event.searchParams.get('details')).toMatch(new RegExp(`^15 minutes pour lire la leçon 2 du parcours .+\n${next}$`, 'u'));
  await expect(google).toHaveAttribute('target', '_blank');
  await expect(google).toHaveAttribute('rel', 'noopener noreferrer');

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Autre agenda (fichier)' }).click()]);
  expect(download.suggestedFilename()).toBe('juvanga-lecon-2.ics');
  const file = fs.readFileSync((await download.path())!, 'utf8').replace(/\r\n /g, '');
  expect(file).toContain('DTSTART;TZID=Africa/Douala:20261214T181500\r\n');
  expect(file).toContain(`SUMMARY:Juvanga\u00a0: leçon 2\\, ${lessons[1].title.replaceAll(',', '\\,')}`);
  expect(file).toContain(`URL:${next}\r\n`);
  // Calendars that hide the URL property still show the address at the end of the description.
  expect(file).toMatch(new RegExp(`\r\nDESCRIPTION:[^\r]*\\\\n${next}\r\n`, 'u'));
  await expect(page.getByText('Fichier d’agenda créé.')).toBeVisible();
  expect((await axe(page)).violations).toEqual([]);
  // The last lesson has no next lesson to plan.
  await page.goto(lessonPath(lessons[lessons.length - 1].id));
  await ready(page);
  await expect(page.locator('.reminder')).toHaveCount(0);
});

test('the reminder time follows the clock while the page stays open, past midnight too (JUV-130)', async ({ page }) => {
  // 22:50 in Douala; the clock keeps running, so the time is rounded up to the next quarter hour.
  await page.clock.install({ time: new Date('2026-12-13T21:50:00Z') });
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  const reminder = page.locator('.reminder > summary');
  await expect(reminder).toHaveText('Bloquer 15 min demain à 23:00');
  // The page stays open until 00:30: the next minute's refresh moves the reminder to the new "tomorrow".
  await page.clock.fastForward('01:30:00');
  await expect(reminder).toHaveText('Bloquer 15 min demain à 00:30');
  await reminder.click();
  expect((await googleEvent(page)).searchParams.get('dates')).toBe('20261214T233000Z/20261214T234500Z');
  // A phone asleep runs no timer: coming back to the page refreshes the time at once.
  await page.clock.setSystemTime(new Date('2026-12-14T06:52:00Z'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(reminder).toHaveText('Bloquer 15 min demain à 08:00');
});

test('when native sharing fails, the lesson end offers WhatsApp instead (JUV-130)', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('Share refused', 'NotAllowedError'); } });
  });
  await page.goto(lessonPath(lessons[0].id));
  await ready(page);
  await expect(page.getByRole('link', { name: 'Partager sur WhatsApp' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Partager', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Le partage n’a pas abouti. Vous pouvez envoyer le lien par WhatsApp.' })).toBeVisible();
  const whatsapp = page.getByRole('link', { name: 'Partager sur WhatsApp' });
  expect(new URL((await whatsapp.getAttribute('href'))!).searchParams.get('text'))
    .toBe(`Je suis le parcours gratuit «\u00a0${course.title}\u00a0» sur Juvanga. http://127.0.0.1:4173${coursePath}`);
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

// JUV-130: since iPadOS 13, Safari on iPad presents itself as a Mac; its touch screen gives it away.
test('on an iPad presenting itself as a Mac the invitation explains the Share menu', async ({ browser }) => {
  const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15', viewport: { width: 820, height: 1180 }, hasTouch: true });
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { configurable: true, get: () => 5 }));
  const page = await context.newPage();
  await page.goto(lessonPath(lessons[2].id));
  await store(page, record(lessons.slice(0, 2)));
  const invite = page.getByRole('complementary', { name: 'Garder Juvanga sous la main' });
  await expect(invite).toContainText('touchez le bouton Partager, puis « Sur l’écran d’accueil »');
  await expect(invite.getByRole('button')).toHaveText(['Non merci']);
  await context.close();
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
    await expect(page.locator('.attestation-hint p')).toHaveText(`Une attestation de parcours peut être créée quand les ${lessons.length} leçons sont lues sur cet appareil. Seules les leçons lues après votre accord pour enregistrer la progression comptent.`);
    await expect(page.locator('.attestation-hint').getByRole('button', { name: 'Enregistrer ma progression sur cet appareil' })).toBeVisible();
    // JUV-136: this block is known only in the browser; below the objectives, its arrival moves nothing on the first screen.
    expect(await page.evaluate(() => Boolean(document.querySelector('.course-details')!.compareDocumentPosition(document.querySelector('.attestation-hint')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await store(page, record(lessons.slice(0, -1)));
    await expect(page.getByText(`${lessons.length - 1} leçons lues sur ${lessons.length}`)).toBeVisible();
    await expect(page.locator('.attestation')).toHaveCount(0);
    await expect(page.locator('.attestation-hint p')).toHaveText('Encore 1 leçon à lire jusqu’au bout sur cet appareil pour créer votre attestation de parcours :');
    // JUV-133: the unread lesson is named, with its link.
    await expect(page.locator('.attestation-unread').getByRole('link')).toHaveText([lessons.at(-1)!.title.replaceAll('\u00a0', ' ')]);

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

test('the attestation focuses an empty name, fits a long name and offers WhatsApp when sharing fails (JUV-130)', async ({ page }) => {
  // Native file sharing that fails, and a record of the text lines drawn on the image with their measured width.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('Share refused', 'NotAllowedError'); } });
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    const drawn: { text: string; x: number; width: number }[] = [];
    Object.assign(window, { drawn });
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text: string, x: number, y: number) {
      drawn.push({ text, x, width: this.measureText(text).width });
      fillText.call(this, text, x, y);
    };
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(coursePath);
  await store(page, record(lessons));
  const section = page.getByRole('region', { name: 'Votre attestation de parcours' });
  const field = section.getByLabel('Votre nom, tel qu’il apparaîtra');
  await section.getByRole('button', { name: 'Créer l’image' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveAccessibleDescription(/Écrivez le nom à faire figurer sur l’attestation\./u);

  const name = `${'Ngonoabessolombargaatangana'.repeat(2)}Ebogo`;
  await field.fill(name);
  await section.getByRole('button', { name: 'Créer l’image' }).click();
  const image = section.getByRole('img', { name: new RegExp(`^Attestation de parcours : ${name} `, 'u') });
  await expect(image).toBeVisible();
  fs.writeFileSync(test.info().outputPath('attestation-long-name.png'), Buffer.from((await image.getAttribute('src'))!.split(',')[1], 'base64'));
  const lines = (await page.evaluate(() => (window as unknown as { drawn: { text: string; x: number; width: number }[] }).drawn)).filter(line => name.includes(line.text));
  expect(lines.map(line => line.text).join('')).toBe(name);
  expect(lines.length).toBeLessThanOrEqual(2);
  // The text column ends 96 px before the right edge of the 1080 px image.
  for (const line of lines) expect(line.x + line.width).toBeLessThanOrEqual(1080 - 96);

  await section.getByRole('button', { name: 'Partager l’image' }).click();
  await expect(section.getByRole('status').filter({ hasText: 'Le partage n’a pas abouti. Vous pouvez envoyer le lien par WhatsApp.' })).toBeVisible();
  const whatsapp = section.getByRole('link', { name: 'Partager sur WhatsApp' });
  expect(new URL((await whatsapp.getAttribute('href'))!).searchParams.get('text'))
    .toBe(`J’ai lu les ${lessons.length} leçons du parcours gratuit «\u00a0${course.title}\u00a0» sur Juvanga. http://127.0.0.1:4173${coursePath}`);
  expect((await axe(page)).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('attestation-share-failed-360.png'), fullPage: true });
});

// JUV-133: four testers could not find the attestation. The last lesson says where it stands before the paid offer,
// the course page points to it, consent can be given where it is needed, and unread lessons are named.
test('the last lesson and the course page lead to the attestation (JUV-133)', async ({ page }) => {
  const last = lessons.at(-1)!;
  const plain = (text: string) => text.replaceAll(' ', ' ');
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(lessonPath(lessons[0].id));
  // Before any choice, the reading question says that the attestation needs consent.
  const prompt = page.getByRole('region', { name: 'Reprendre ici la prochaine fois ?' });
  await expect(prompt.getByText('Avec votre accord, les leçons lues comptent pour l’attestation de parcours.')).toBeVisible();

  await page.goto(lessonPath(last.id));
  const callout = page.getByRole('complementary', { name: 'Votre attestation de parcours' });
  await expect(callout).toContainText(`Une attestation de parcours peut être créée quand les ${lessons.length} leçons sont lues sur cet appareil.`);
  // The callout comes before the paid offer.
  expect(await page.evaluate(() => {
    const callout = document.querySelector('.attestation-callout'), end = document.querySelector('.course-end');
    return Boolean(callout && end && callout.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
  expect((await axe(page)).violations).toEqual([]);
  await callout.getByRole('button', { name: 'Enregistrer ma progression sur cet appareil' }).click();
  // Lessons read before consent never count: the others are listed, this one counts once its end is reached.
  await expect(callout.locator('.attestation-hint')).toBeFocused();
  await expect(callout.locator('.attestation-hint p')).toHaveText(`Encore ${lessons.length - 1} leçons à lire jusqu’au bout sur cet appareil pour créer votre attestation de parcours :`);
  await expect(callout.getByRole('link')).toHaveText(lessons.slice(0, -1).map(lesson => plain(lesson.title)));
  await expect(prompt.getByText('Avec votre accord', { exact: false })).toHaveCount(0);

  await store(page, record(lessons.slice(0, -1)));
  await expect(callout).toContainText(`Vous avez lu les ${lessons.length} leçons de ce parcours sur cet appareil.`);
  await callout.getByRole('link', { name: 'Créer mon attestation' }).click();
  await expect(page).toHaveURL(`${coursePath}#attestation`);
  const section = page.getByRole('region', { name: 'Votre attestation de parcours' });
  await expect(section).toBeFocused();
  await expect(section).toBeInViewport();
  // The link marks the last lesson read, as the finish link does.
  expect(JSON.parse((await stored(page))!).completed).toContainEqual(ref(last.id));

  // Arriving at the top of the course page, a pointer leads to the form, which sits before the progress panel.
  await page.goto(coursePath);
  const pointer = page.locator('.attestation-pointer');
  await expect(pointer).toHaveText('Parcours terminé. Créer mon attestation');
  await expect(pointer).toBeInViewport();
  expect(await page.evaluate(() => Boolean(document.querySelector('.attestation')!.compareDocumentPosition(document.querySelector('.notice')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await pointer.getByRole('link', { name: 'Créer mon attestation' }).click();
  await expect(section).toBeFocused();
  await expect(section).toBeInViewport();
  expect((await axe(page)).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('attestation-pointer-360.png'), fullPage: true });
});

const axe = (page: Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
