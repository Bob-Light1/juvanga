import { test, expect, type Page, type Request } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// JUV-123 control audit (owner request, 2026-12-11): every control on every public page is named, large
// enough, inside the screen and alive, and every internal link leads to a page.
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v2.json', import.meta.url), 'utf8'));
const lessons: { id: string }[] = course.modules.flatMap((module: { lessons: { id: string }[] }) => module.lessons);
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const pages = ['/', '/courses', `/courses/${course.id}`, ...lessons.flatMap(lesson => [lessonPath(lesson.id), `${lessonPath(lesson.id)}/exercise`]),
  '/progress', '/help', '/privacy', '/feedback', '/offers/n1', '/offline', '/page-introuvable'];
// External links are reviewed one by one: the e-mail provider's privacy policy is part of the JUV-111 notice.
const externalLinks = new Set(['https://policies.google.com/privacy?hl=fr']);
// JUV-137, approved by the owner on 2026-12-24: exercise pages only, the two official assistants named by lesson 1.
const assistantLinks = new Set(['https://chatgpt.com/', 'https://claude.ai/']);
// JUV-121: where Web Share is missing, lessons offer WhatsApp with only the prepared text and this site's course address.
function isWhatsappShare(href: string, origin: string) {
  if (!href.startsWith('https://wa.me/?')) return false;
  const url = new URL(href);
  return url.pathname === '/' && [...url.searchParams.keys()].join() === 'text' && /^Je suis le parcours gratuit «\s.+\s» sur Juvanga\. /u.test(url.searchParams.get('text')!)
    && url.searchParams.get('text')!.endsWith(` ${origin}/courses/premiers-pas-ia`);
}
// JUV-130 (DEC-27): the lesson reminder offers Google Calendar's event page, with only the prepared event for the next lesson.
function isGoogleCalendarReminder(href: string, origin: string) {
  if (!href.startsWith('https://calendar.google.com/calendar/render?')) return false;
  const url = new URL(href);
  const details = url.searchParams.get('details') ?? '';
  return [...url.searchParams.keys()].join() === 'action,text,dates,details' && url.searchParams.get('action') === 'TEMPLATE'
    && /^Juvanga\s:\sleçon \d+, /u.test(url.searchParams.get('text')!) && /^\d{8}T\d{6}Z\/\d{8}T\d{6}Z$/u.test(url.searchParams.get('dates')!)
    && details.split('\n').at(-1)!.startsWith(`${origin}/learn/premiers-pas-ia/v/`);
}
// The page is settled once loaded, its fonts are ready and none of its requests has been pending for 500 ms. Playwright's
// own 'networkidle' state sometimes never fired on the static offline page in its bundled Chromium (CI, 2026-12-21),
// although every request of that page had finished; a request that really stays pending still fails here, by name.
const pendingRequests = new WeakMap<Page, Set<Request>>();
function trackRequests(page: Page) {
  let pending = pendingRequests.get(page);
  if (!pending) {
    const set = new Set<Request>();
    page.on('request', request => set.add(request));
    page.on('requestfinished', request => set.delete(request));
    page.on('requestfailed', request => set.delete(request));
    pendingRequests.set(page, pending = set);
  }
  return pending;
}
const settled = async (page: Page) => {
  const pending = trackRequests(page);
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const deadline = Date.now() + 30_000;
  for (let quietSince = Date.now(); Date.now() - quietSince < 500; await page.waitForTimeout(50)) {
    if (pending.size) quietSince = Date.now();
    if (Date.now() > deadline) throw new Error(`${page.url()}: requests still pending: ${[...pending].map(request => request.url()).join(', ')}`);
  }
  await page.waitForTimeout(150);
};

type Control = { tag: string; text: string; cls: string; top: number; left: number; right: number; width: number; height: number; inline: boolean; tap: string };
function measure(): Control[] {
  const selector = 'a[href], button, summary, input:not([type="hidden"]), textarea, select, [tabindex="0"]';
  return [...document.querySelectorAll<HTMLElement>(selector)].flatMap(element => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (!box.width || !box.height || style.visibility === 'hidden' || element.closest('details:not([open]) > :not(summary)')) return [];
    if (element.classList.contains('skip-link')) return [];
    // A radio or checkbox is measured through its label; inline text links follow the text size (WCAG 2.5.8 exception).
    const target = element.matches('input[type="radio"], input[type="checkbox"]') ? element.closest('label') ?? element : element;
    const area = target.getBoundingClientRect();
    const inline = element.matches('a:not(.button)') && style.display === 'inline';
    return [{ tag: element.tagName.toLowerCase(), text: (element.innerText || element.getAttribute('aria-label') || element.getAttribute('href') || '').trim().slice(0, 40),
      cls: element.className.toString(), top: area.top + window.scrollY, left: area.left, right: area.right, width: area.width, height: area.height, inline,
      tap: style.getPropertyValue('-webkit-tap-highlight-color') }];
  });
}

for (const width of [360, 1280]) {
  test(`every public control is named, large enough and inside the screen at ${width}px`, async ({ page, request }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height: 900 });
    const links = new Set<string>();
    const problems: string[] = [];
    for (const path of pages) {
      await page.goto(path);
      await settled(page);
      for (const control of await page.evaluate(measure)) {
        const where = `${path} ${control.tag} "${control.text}"`;
        const button = /\b(button|demo-button|demo-jump)\b/.test(control.cls) || (control.tag === 'button' && !control.cls.includes('link-button'));
        if (button && control.height < 44) problems.push(`${where}: ${Math.round(control.height)}px high`);
        if (!control.inline && (control.height < 24 || control.width < 24)) problems.push(`${where}: target ${Math.round(control.width)}×${Math.round(control.height)}`);
        if (control.left < -1 || control.right > width + 1) problems.push(`${where}: outside the screen`);
        // Owner phone review, 2026-12-11: no browser tap highlight (a sky-blue box on Android) behind any control.
        if (control.tap !== 'rgba(0, 0, 0, 0)') problems.push(`${where}: tap highlight ${control.tap}`);
      }
      for (const href of await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href') ?? ''))) {
        if (href.startsWith('/')) links.add(href.split('#')[0]);
        else if (href.startsWith('mailto:')) expect(href, `${path} mail link`).toMatch(/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}(\?.*)?$/u);
        else if (!href.startsWith('#') && !externalLinks.has(href) && !(path.endsWith('/exercise') && assistantLinks.has(href)) && !isWhatsappShare(href, new URL(page.url()).origin)
          && !isGoogleCalendarReminder(href, new URL(page.url()).origin)) problems.push(`${path}: unexpected link ${href}`);
      }
      const names = await new AxeBuilder({ page }).withRules(['button-name', 'link-name', 'label', 'summary-name', 'nested-interactive', 'target-size', 'scrollable-region-focusable']).analyze();
      for (const violation of names.violations) problems.push(`${path}: ${violation.id} on ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`);
    }
    for (const link of links) {
      const response = await request.get(link);
      if (response.status() !== 200) problems.push(`link ${link}: HTTP ${response.status()}`);
    }
    expect(problems).toEqual([]);
  });
}

test('every button and disclosure on every public page responds at 360px', async ({ page }) => {
  test.setTimeout(420_000);
  await page.setViewportSize({ width: 360, height: 900 });
  const dead: string[] = [];
  let clicked = 0;
  for (const path of pages) {
    await page.goto(path);
    await settled(page);
    const total = await page.locator('button:visible, summary:visible').count();
    for (let index = 0; index < total; index += 1) {
      await page.goto(path);
      await settled(page);
      const control = page.locator('button:visible, summary:visible').nth(index);
      if (!await control.count()) continue;
      const label = (await control.innerText()).trim().replace(/\s+/gu, ' ');
      await page.evaluate(() => {
        const tracked = window as unknown as { changes: number };
        tracked.changes = 0;
        new MutationObserver(list => { tracked.changes += list.length; }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      });
      const before = page.url();
      await control.click();
      await page.waitForTimeout(250);
      const changes = await page.evaluate(() => (window as unknown as { changes: number }).changes).catch(() => 1);
      clicked += 1;
      if (!changes && page.url() === before) dead.push(`${path} "${label}"`);
    }
  }
  expect(dead).toEqual([]);
  expect(clicked).toBeGreaterThan(50);
});

// Owner request, 2026-12-11: computers must not show a blue flash either. A mouse click draws no focus ring, a
// control that stays on the page stays under the pointer, and a double click does not select the control's label.
// A control that the first click replaces (such as "Oui, sur cet appareil") is left out of the selection check.
test('mouse clicks leave no focus ring, move no control and select no control label at 1280px', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  const marked: string[] = [];
  let checked = 0;
  const sample = ['/', `/courses/${course.id}`, lessonPath(lessons[0].id), lessonPath(lessons[2].id), lessonPath(lessons[5].id), `${lessonPath(lessons[5].id)}/exercise`, '/progress'];
  for (const path of sample) {
    await page.goto(path);
    await settled(page);
    const total = await page.locator('button:visible, summary:visible').count();
    for (let index = 0; index < total; index += 1) {
      await page.goto(path);
      await settled(page);
      const control = page.locator('button:visible, summary:visible').nth(index);
      if (!await control.count()) continue;
      const label = (await control.innerText()).trim().replace(/\s+/gu, ' ');
      const handle = await control.elementHandle();
      await control.scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      const box = await control.boundingBox();
      if (!handle || !box) continue;
      const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await page.mouse.move(point.x, point.y);
      await page.mouse.down({ clickCount: 1 });
      await page.mouse.up({ clickCount: 1 });
      const stayed = await handle.evaluate((element, { x, y }) => !element.isConnected || element.contains(document.elementFromPoint(x, y)), point);
      await page.mouse.down({ clickCount: 2 });
      await page.mouse.up({ clickCount: 2 });
      const state = await handle.evaluate(element => {
        const selection = getSelection();
        const inside = !!selection && !selection.isCollapsed && (element.contains(selection.anchorNode) || element.contains(selection.focusNode));
        return { ring: document.querySelector(':focus-visible')?.tagName ?? '', selected: inside ? selection.toString().trim() : '' };
      });
      checked += 1;
      if (!stayed) marked.push(`${path} "${label}": moved away from the pointer after one click`);
      if (state.ring || state.selected) marked.push(`${path} "${label}": ${state.ring && `focus ring on ${state.ring}`} ${state.selected && `selected "${state.selected.slice(0, 30)}"`}`);
    }
  }
  expect(marked).toEqual([]);
  expect(checked).toBeGreaterThan(20);
});

test('quiz feedback quotes the expected answer once when the option carries its own quotation marks', async ({ page }) => {
  await page.goto(lessonPath(lessons[5].id));
  await settled(page);
  const quiz = page.locator('#block-best-context-request');
  await quiz.getByRole('radio').first().check();
  await expect(quiz.locator('.quiz-feedback')).toContainText('la réponse attendue est « Voici le compte rendu');
  await expect(quiz.locator('.quiz-feedback')).not.toContainText(/«\s*«|»\s*»/u);
});

test('choice controls keep the learner\'s choice and the storage retry reads storage again', async ({ page }) => {
  await page.goto(`${lessonPath(lessons[5].id)}/exercise#cocher`);
  await settled(page);
  const boxes = page.getByRole('checkbox');
  expect(await boxes.count()).toBeGreaterThan(0);
  await boxes.first().check();
  await expect(boxes.first()).toBeChecked();
  await page.goto(lessonPath(lessons[2].id));
  await settled(page);
  const radio = page.locator('.quiz').first().getByRole('radio').first();
  await radio.check();
  await expect(radio).toBeChecked();

  // A corrupt record stays corrupt on retry; once the record is valid again, retry resumes reading.
  const key = 'juvanga.reading-progress';
  await page.evaluate(key => localStorage.setItem(key, '{broken'), key);
  await page.goto('/progress');
  await settled(page);
  const retry = page.getByRole('button', { name: 'Réessayer', exact: true });
  await retry.click();
  await expect(page.getByText('Votre progression enregistrée ne peut pas être lue', { exact: false })).toBeVisible();
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ schemaVersion: 2, consent: true, reading: null, completed: [], study: null })), key);
  await retry.click();
  await expect(page.getByText('Votre progression est enregistrée sur cet appareil.', { exact: true })).toBeVisible();
  await expect(retry).toHaveCount(0);
});
