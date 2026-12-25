import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { entranceAnimationsDone } from './animations';
import fs from 'node:fs';

// JUV-120: the home page convinces with the free course's own figures and excerpts.
type Lesson = { id: string; minutes: number };
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons: Lesson[] = course.modules.flatMap((module: { lessons: Lesson[] }) => module.lessons);
const minutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
// JUV-126: from one hour up, the duration rounds to the nearest quarter hour.
const rounded = minutes < 60 ? minutes : Math.round(minutes / 15) * 15;
const rest = rounded % 60;
const duration = minutes < 60 ? `${minutes} min` : `${Math.floor(rounded / 60)} h${rest ? ` ${String(rest).padStart(2, '0')}` : ''}`;
// Time left after lesson `index`, rounded like the page (JUV-126).
function laterDuration(index: number) {
  const later = lessons.slice(index + 1).reduce((sum, lesson) => sum + lesson.minutes, 0);
  const value = later < 60 ? later : Math.round(later / 15) * 15;
  return later < 60 ? `${later} min` : `${Math.floor(value / 60)} h${value % 60 ? ` ${String(value % 60).padStart(2, '0')}` : ''}`;
}
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const ref = (id: string) => ({ courseId: course.id, courseVersion: course.version, lessonId: id });
const reading = (id: string) => ({ ...ref(id), position: 400, updatedAt: '2026-12-10T08:00:00.000Z' });
const axe = async (page: Page) => { await entranceAnimationsDone(page); return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze(); };

type ShiftWindow = Window & { shifts: number };
function recordShifts() {
  (window as unknown as ShiftWindow).shifts = 0;
  new PerformanceObserver(list => {
    for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
      if (!entry.hadRecentInput) (window as unknown as ShiftWindow).shifts += entry.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });
}
const shifts = (page: Page) => page.evaluate(() => (window as unknown as ShiftWindow).shifts);
const hydrated = (page: Page) => expect(page.locator('.step-flow')).toHaveAttribute('data-ready');
const bar = (page: Page) => page.getByRole('navigation', { name: 'Étapes de la visite' });
// JUV-146: on a phone the page opens on a welcome screen; the challenge has its own address.
const challengePath = '/#essayer';
// The step changes a moment after its address. A second click sent in between would wait for ever on the hidden step.
const next = async (page: Page) => {
  const link = bar(page).getByRole('link', { name: 'Suivant' });
  const target = (await link.getAttribute('href'))!.split('#')[1];
  await link.click();
  await expect(page.locator(`#${target}`)).toBeVisible();
  // The welcome screen of a phone and the challenge share one step.
  if (target === 'essayer') await expect(page.locator('.challenge-card')).toBeVisible();
};
const pick = (page: Page, name: string) => page.locator('.hero-challenge').getByRole('checkbox', { name, exact: true });
async function store(page: Page, record: object | null) {
  await page.evaluate(value => value ? localStorage.setItem('juvanga.reading-progress', value) : localStorage.removeItem('juvanga.reading-progress'), record && JSON.stringify(record));
  await page.reload();
}

test('static home states the course facts and shows the demo and the challenge without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.public-hero').getByRole('list', { name: 'Le parcours gratuit en bref' }).getByRole('listitem'))
    .toHaveText([`${lessons.length} leçons`, `environ ${duration}`, 'gratuit', 'sans compte Juvanga']);
  // DEC-23: the owner removed the before/after section; the home goes from the hero to the demo.
  await expect(page.getByRole('main').getByRole('heading', { level: 2 }))
    .toHaveText(['L’IA s’est trompée deux fois. Trouvez où !', 'Une réponse que vous pouvez vérifier.', 'Un premier pas concret.']);
  // JUV-143: without scripts there is no step to choose; the three follow each other.
  await expect(page.locator('.step-bar:visible')).toHaveCount(0);
  await expect(page.locator('.hero-action')).toBeVisible();
  await expect(page.locator('.challenge-card')).toBeVisible();
  await expect(page.getByText('[DATE À CONFIRMER]')).toHaveCount(0);
  const demo = page.locator('.home-demo');
  await expect(demo.getByText(/réceptionner la livraison/u)).toBeVisible();
  await expect(demo.getByRole('button')).toHaveCount(0);
  // JUV-137: the challenge is native checkboxes and CSS, so it answers without JavaScript too.
  const challenge = page.locator('.hero-challenge');
  await expect(challenge.getByRole('checkbox')).toHaveCount(4);
  await pick(page, '16 h').check();
  await expect(challenge.getByText('Faux : vos informations disent 15 h.').first()).toBeVisible();
  await expect(challenge.getByText('Bravo, vous avez trouvé les deux.')).toBeHidden();
  await pick(page, 'La présence de tous est obligatoire.').check();
  await expect(challenge.getByText('Bravo, vous avez trouvé les deux.')).toBeVisible();
  await challenge.getByText('Voir toutes les réponses').click();
  await expect(challenge.locator('.challenge-answers li')).toHaveCount(2);
  // One tap from the home page to the first lesson, from the hero button or from the solved challenge.
  await expect(page.locator('.hero-action')).toHaveAttribute('href', lessonPath(lessons[0].id));
  await expect(challenge.getByRole('link')).toHaveAttribute('href', lessonPath(lessons[0].id));
  await context.close();
});

test('the demo plays once in view, pauses, shows everything and replays without moving the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(recordShifts);
  await page.goto(challengePath);
  await hydrated(page);
  const demo = page.locator('.home-demo .demo');
  await expect(demo).not.toHaveAttribute('data-playing');
  await next(page);
  await expect(demo).toHaveAttribute('data-playing', 'on');
  await page.waitForTimeout(3000);
  expect(await shifts(page)).toBeLessThan(0.01);
  await demo.getByRole('button', { name: 'Pause' }).click();
  await expect(demo.getByRole('button', { name: 'Reprendre' })).toBeVisible();
  await demo.getByRole('button', { name: 'Tout afficher' }).click();
  await expect(demo).not.toHaveAttribute('data-playing');
  await expect(demo.getByRole('button', { name: 'Revoir la démo' })).toBeVisible();
  await expect(demo.getByText(/réceptionner la livraison/u)).toBeVisible();
  // Leaving the step and coming back does not start the film again.
  await bar(page).getByRole('link', { name: 'Précédent' }).click();
  await expect(demo).toBeHidden();
  await next(page);
  await page.waitForTimeout(800);
  await expect(demo).not.toHaveAttribute('data-playing');
  await demo.getByRole('button', { name: 'Revoir la démo' }).click();
  await expect(demo).toHaveAttribute('data-playing', 'on');
});

test('with reduced motion the demo never starts by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(challengePath);
  await hydrated(page);
  await next(page);
  await page.waitForTimeout(1500);
  const demo = page.locator('.home-demo .demo');
  await expect(demo).not.toHaveAttribute('data-playing');
  await expect(demo.getByText(/réceptionner la livraison/u)).toBeVisible();
});

test('the hero row becomes a resume only with consented progress, in the same box', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(recordShifts);
  await page.goto('/');
  await hydrated(page);
  // JUV-146: the welcome screen has one button; a returning learner's way back joins it, in the same bar.
  await expect(bar(page).getByRole('link')).toHaveText(['Suivant']);
  const facts = await page.locator('.public-hero .hero-facts').boundingBox();

  await store(page, { schemaVersion: 2, consent: true, reading: reading(lessons[2].id), completed: lessons.slice(0, 3).map(lesson => ref(lesson.id)), study: { days: 4, last: '2026-12-10' } });
  const resume = page.getByRole('group', { name: `Votre avancement sur cet appareil : ${course.title}` });
  await expect(resume).toContainText(`3 leçons lues sur ${lessons.length}`);
  await expect(page.getByRole('link', { name: 'Continuer avec la leçon 4' })).toHaveAttribute('href', lessonPath(lessons[3].id));
  await expect(page.locator('.public-hero .hero-facts')).toHaveCount(0);
  await expect(resume.locator('.sun-ray[data-read]')).toHaveCount(3);
  expect(await resume.boundingBox()).toMatchObject({ y: facts!.y, height: facts!.height });
  await page.waitForTimeout(300);
  expect(await shifts(page)).toBe(0);

  await store(page, { schemaVersion: 2, consent: true, reading: null, completed: lessons.map(lesson => ref(lesson.id)), study: { days: 9, last: '2026-12-10' } });
  await expect(page.getByRole('link', { name: 'Relire le parcours' })).toHaveAttribute('href', lessonPath(lessons[0].id));
  await expect(page.locator('.hero-resume')).toContainText('Toutes les leçons sont lues.');

  // A version-1 record has a position but no lesson read: the hero offers that lesson.
  await store(page, { schemaVersion: 1, consent: true, reading: reading(lessons[4].id) });
  await expect(page.getByRole('link', { name: 'Continuer avec la leçon 5' })).toHaveAttribute('href', lessonPath(lessons[4].id));
  // Owner review, 2026-12-13: nothing read yet, so the row gives the position, not "0 leçon lue".
  await expect(page.locator('.hero-resume .course-progress-facts li')).toHaveText([`Leçon 5 sur ${lessons.length}`, `Encore environ ${laterDuration(4)}`]);
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('juvanga.reading-progress')))!).schemaVersion).toBe(1);

  await store(page, null);
  await expect(bar(page).getByRole('link')).toHaveText(['Suivant']);
  await expect(page.locator('.hero-resume')).toHaveCount(0);
});

test('the challenge can be played in the first phone screen, above the step bar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(challengePath);
  await page.evaluate(() => document.fonts.ready);
  const top = (await bar(page).boundingBox())!.y;
  for (const box of await page.locator('.challenge-pick').all()) {
    const { y, width, height } = (await box.boundingBox())!;
    expect(y + height).toBeLessThanOrEqual(top);
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
  // On a shorter visible area, as with the browser's own bars, the title and the instruction still show.
  await page.setViewportSize({ width: 360, height: 640 });
  const shorter = (await bar(page).boundingBox())!.y;
  const instruction = (await page.getByText('Touchez ce qui est faux ou inventé.').boundingBox())!;
  expect(instruction.y + instruction.height).toBeLessThanOrEqual(shorter);
});

test('the challenge answers from the keyboard, refuses "tick everything" and stores nothing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(challengePath);
  await hydrated(page);
  const done = page.getByText('Bravo, vous avez trouvé les deux.');
  const faithful = page.getByText('Non : « jeudi » figure bien dans vos informations.');
  await pick(page, 'jeudi').focus();
  for (let index = 0; index < 4; index += 1) { await page.keyboard.press('Space'); if (index < 3) await page.keyboard.press('Tab'); }
  await expect(page.locator('.hero-challenge').getByRole('checkbox', { checked: true })).toHaveCount(4);
  await expect(faithful).toBeVisible();
  await expect(done).toBeHidden();
  await pick(page, 'jeudi').uncheck();
  await expect(faithful).toBeHidden();
  await expect(done).toBeHidden();
  await pick(page, 'salle de conférence').uncheck();
  await expect(done).toBeVisible();
  expect((await axe(page)).violations).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('an answer given while the script is still loading is kept once it runs', async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/assets/*.js', async route => { await gate; await route.continue(); });
  await page.goto(challengePath, { waitUntil: 'commit' });
  await pick(page, '16 h').check();
  await expect(page.locator('.challenge-notes').getByText('Faux : vos informations disent 15 h.')).toBeVisible();
  release();
  await hydrated(page);
  await expect(pick(page, '16 h')).toBeChecked();
  await expect(page.locator('.challenge-notes').getByText('Faux : vos informations disent 15 h.')).toBeVisible();
});

for (const width of [360, 1280]) {
  test(`home stays accessible and inside the screen at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await hydrated(page);
    // The welcome screen of a phone is one more screen than on a computer.
    for (let screen = width === 360 ? 0 : 1; screen < 3; screen += 1) {
      expect((await axe(page)).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (screen < 2) await next(page);
    }
    await page.locator('.home-demo .demo-screen').focus();
    await expect(page.locator('.home-demo .demo-screen')).toBeFocused();
    await next(page);
    expect((await axe(page)).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const targets = await page.locator('main a:visible').evaluateAll(links => links.map(link => { const { width, height } = link.getBoundingClientRect(); return Math.min(width, height); }));
    expect(Math.min(...targets)).toBeGreaterThanOrEqual(44);
    // The controls of the bar stay apart and inside it.
    const boxes = await bar(page).locator('a, ol').evaluateAll(links => links.map(link => { const { left, right } = link.getBoundingClientRect(); return [left, right]; }));
    boxes.slice(1).forEach(([left], index) => expect(left).toBeGreaterThanOrEqual(boxes[index][1] - 1));
    expect(errors).toEqual([]);
  });
}

// JUV-143: the home page is a visit in steps.
const titles = ['Utilisez l’IA au bureau', 'Une réponse que vous pouvez vérifier.', 'Un premier pas concret.'];

test('next, previous and the browser history move one step at a time, with the title focused', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(challengePath);
  await hydrated(page);
  const heading = (index: number) => page.getByRole('heading', { name: titles[index] }).last();
  const challenge = page.locator('#challenge-title');
  const only = async (index: number) => {
    await expect(page.locator('.step-page:visible')).toHaveCount(1);
    await expect(heading(index)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titles[0]);
    await expect(bar(page).locator('[aria-current="step"]')).toContainText(String(index + 1));
  };
  await only(0);
  await expect(challenge).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 400));
  await next(page);
  await only(1);
  await expect(page).toHaveURL('/#voir');
  await expect(heading(1)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await bar(page).getByRole('link', { name: 'Suivant' }).press('Enter');
  await only(2);
  await expect(bar(page).getByRole('link', { name: 'Suivant' })).toHaveCount(0);
  await expect(page.locator('.lesson-tiles a')).toHaveCount(lessons.length);
  // Back returns to the previous step, not to the previous site.
  await page.goBack();
  await only(1);
  // The skip link changes the address without leaving the step.
  await page.getByRole('link', { name: 'Aller au contenu' }).press('Enter');
  await only(1);
  await bar(page).getByRole('link', { name: 'Précédent' }).click();
  await only(0);
  await expect(challenge).toBeFocused();
  // One screen further back is the welcome, where there is nothing before.
  await bar(page).getByRole('link', { name: 'Précédent' }).click();
  await expect(page.locator('#home-title')).toBeFocused();
  await expect(challenge).toBeHidden();
  await expect(page).toHaveURL('/');
  await expect(bar(page).getByRole('link')).toHaveText(['Suivant']);
  await next(page);
  await next(page);
  await next(page);
  await only(2);
  await bar(page).getByRole('link', { name: 'Commencer le parcours' }).click();
  await expect(page).toHaveURL(lessonPath(lessons[0].id));
  await page.goBack();
  await only(2);
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Accueil' }).click();
  await expect(page.locator('#home-title')).toBeVisible();
  await expect(challenge).toBeHidden();
});

test('the steps already work while the script is still loading, and keep their place once it runs', async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/assets/*.js', async route => { await gate; await route.continue(); });
  await page.goto(challengePath, { waitUntil: 'commit' });
  await expect(page.locator('.step-page:visible')).toHaveCount(1);
  await expect(page.locator('#essayer')).toBeVisible();
  await next(page);
  await expect(page.locator('.step-page:visible')).toHaveCount(1);
  await expect(page.locator('#voir')).toBeVisible();
  await next(page);
  await expect(page.locator('#commencer')).toBeVisible();
  await bar(page).getByRole('link', { name: 'Précédent' }).click();
  await expect(page.locator('#voir')).toBeVisible();
  release();
  await hydrated(page);
  await expect(page.locator('.step-page:visible')).toHaveCount(1);
  await expect(page.locator('#voir')).toBeVisible();
  await expect(bar(page).locator('[aria-current="step"]')).toContainText('2');
});

// JUV-146 (owner request, 2026-12-25): the welcome screen is the only one that moves on by itself.
const settle = 5600;
test('the welcome screen opens the challenge after five seconds, once', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(recordShifts);
  await page.goto('/');
  await expect(page.locator('.challenge-card')).toBeHidden();
  await expect(page.locator('.cover-count')).toBeVisible();
  await page.waitForTimeout(3500);
  await expect(page.locator('#home-title')).toBeVisible();
  await expect(page.locator('#challenge-title')).toBeFocused({ timeout: 4000 });
  await expect(page).toHaveURL(challengePath);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await shifts(page)).toBeLessThan(0.01);
  // Coming back is a choice: she stays there.
  await bar(page).getByRole('link', { name: 'Précédent' }).click();
  await expect(page.locator('.cover-count')).toHaveCount(0);
  await page.waitForTimeout(settle);
  await expect(page.locator('#home-title')).toBeVisible();
  await expect(page).toHaveURL('/');
});

for (const [name, prepare, act] of [
  ['a touch', undefined, (page: Page) => page.locator('#home-title').click()],
  ['a key', undefined, (page: Page) => page.keyboard.press('Tab')],
  ['reduced motion', (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' }), undefined],
  ['a computer', (page: Page) => page.setViewportSize({ width: 1280, height: 860 }), undefined],
  ['a returning learner', (page: Page) => page.addInitScript(value => localStorage.setItem('juvanga.reading-progress', value), JSON.stringify({ schemaVersion: 2, consent: true, reading: reading(lessons[2].id), completed: [ref(lessons[0].id)], study: { days: 1, last: '2026-12-10' } })), undefined],
] as const) {
  test(`the welcome screen stays with ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await prepare?.(page);
    await page.goto('/');
    await hydrated(page);
    if (act) { await expect(page.locator('.cover-count')).toBeVisible(); await act(page); }
    await expect(page.locator('.cover-count')).toHaveCount(0);
    await page.waitForTimeout(settle);
    await expect(page).toHaveURL('/');
    await expect(page.locator('#home-title')).toBeVisible();
  });
}

test('the welcome screen shows its title and its button without scrolling, and the learner stands on the first card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[320, 568], [360, 640], [360, 800], [412, 915]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await hydrated(page);
    await page.evaluate(() => document.fonts.ready);
    const button = (await bar(page).boundingBox())!;
    const title = (await page.locator('#home-title').boundingBox())!;
    expect(title.y + title.height, `${width}x${height}`).toBeLessThanOrEqual(button.y);
    await next(page);
    const learner = (await page.locator('.hero-learner').boundingBox())!;
    const card = (await page.locator('.challenge-source').boundingBox())!;
    expect(Math.abs(learner.y + learner.height - card.y), `${width}px`).toBeLessThanOrEqual(3);
  }
});

test('the title keeps still while its papers settle, and reduced motion shows them in place', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.locator('.title-scene')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.locator('#home-title').evaluate(title => title.getAnimations({ subtree: true }).length)).toBe(0);
  const end = await page.locator('.title-scene').evaluate(scene => Math.max(...scene.getAnimations({ subtree: true }).map(animation => Number(animation.effect!.getComputedTiming().endTime))));
  expect(end).toBeGreaterThan(500);
  expect(end).toBeLessThan(3000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await page.locator('.title-scene').evaluate(scene => scene.getAnimations({ subtree: true }).length)).toBe(0);
});
