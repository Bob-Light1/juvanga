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
const hydrated = (page: Page) => expect(page.locator('.home-demo').getByRole('button', { name: /Lancer la démo/ })).toBeVisible();
const showDemo = (page: Page) => page.locator('.home-demo .demo').evaluate(element => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 60));
async function store(page: Page, record: object | null) {
  await page.evaluate(value => value ? localStorage.setItem('juvanga.reading-progress', value) : localStorage.removeItem('juvanga.reading-progress'), record && JSON.stringify(record));
  await page.reload();
}

test('static home states the course facts and shows the demo and the challenge without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Le parcours gratuit en bref' }).getByRole('listitem'))
    .toHaveText([`${lessons.length} leçons`, `environ ${duration}`, 'gratuit', 'sans compte Juvanga']);
  // DEC-23: the owner removed the before/after section; the home goes from the hero to the demo.
  await expect(page.getByRole('main').getByRole('heading', { level: 2 }))
    .toHaveText(['Une réponse que vous pouvez vérifier.', 'À vous de choisir.', 'Un premier pas concret.']);
  await expect(page.getByText('[DATE À CONFIRMER]')).toHaveCount(0);
  const demo = page.locator('.home-demo');
  await expect(demo.getByText(/réceptionner la livraison/u)).toBeVisible();
  await expect(demo.getByRole('button')).toHaveCount(0);
  const challenge = page.locator('.home-challenge');
  await expect(challenge.getByRole('radio')).toHaveCount(3);
  await challenge.getByText('Voir toutes les réponses').click();
  await expect(challenge.locator('.quiz-answers li')).toHaveCount(1);
  await expect(challenge.getByRole('link', { name: 'Commencer le parcours' })).toHaveAttribute('href', lessonPath(lessons[0].id));
  await context.close();
});

test('the demo plays once in view, pauses, shows everything and replays without moving the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(recordShifts);
  await page.goto('/');
  await hydrated(page);
  const demo = page.locator('.home-demo .demo');
  await expect(demo).not.toHaveAttribute('data-playing');
  await showDemo(page);
  await expect(demo).toHaveAttribute('data-playing', 'on');
  await page.waitForTimeout(3000);
  expect(await shifts(page)).toBeLessThan(0.01);
  await demo.getByRole('button', { name: 'Pause' }).click();
  await expect(demo.getByRole('button', { name: 'Reprendre' })).toBeVisible();
  await demo.getByRole('button', { name: 'Tout afficher' }).click();
  await expect(demo).not.toHaveAttribute('data-playing');
  await expect(demo.getByRole('button', { name: 'Revoir la démo' })).toBeVisible();
  await expect(demo.getByText(/réceptionner la livraison/u)).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await showDemo(page);
  await page.waitForTimeout(800);
  await expect(demo).not.toHaveAttribute('data-playing');
  await demo.getByRole('button', { name: 'Revoir la démo' }).click();
  await expect(demo).toHaveAttribute('data-playing', 'on');
});

test('with reduced motion the demo never starts by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await hydrated(page);
  await showDemo(page);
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
  await expect(page.getByRole('link', { name: 'Découvrir les parcours' })).toBeVisible();
  const facts = await page.locator('.hero-facts').boundingBox();

  await store(page, { schemaVersion: 2, consent: true, reading: reading(lessons[2].id), completed: lessons.slice(0, 3).map(lesson => ref(lesson.id)), study: { days: 4, last: '2026-12-10' } });
  const resume = page.getByRole('group', { name: `Votre avancement sur cet appareil : ${course.title}` });
  await expect(resume).toContainText(`3 leçons lues sur ${lessons.length}`);
  await expect(page.getByRole('link', { name: 'Continuer avec la leçon 4' })).toHaveAttribute('href', lessonPath(lessons[3].id));
  await expect(page.locator('.hero-facts')).toHaveCount(0);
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
  await expect(page.getByRole('link', { name: 'Découvrir les parcours' })).toBeVisible();
  await expect(page.locator('.hero-resume')).toHaveCount(0);
});

test('the challenge answers in place and stores nothing', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  const challenge = page.locator('.home-challenge');
  await challenge.getByRole('radio').first().check();
  await expect(challenge.locator('.quiz-feedback')).toContainText('Pas tout à fait');
  await challenge.getByRole('radio').nth(2).check();
  await expect(challenge.locator('.quiz-feedback')).toContainText('Bien vu.');
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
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
    expect((await axe(page)).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('.home-demo .demo-screen').focus();
    await expect(page.locator('.home-demo .demo-screen')).toBeFocused();
    expect(errors).toEqual([]);
  });
}
