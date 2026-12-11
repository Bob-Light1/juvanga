import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// JUV-123 control audit (owner request, 2026-12-11): every control on every public page is named, large
// enough, inside the screen and alive, and every internal link leads to a page.
const course = JSON.parse(fs.readFileSync(new URL('../../content/public/premiers-pas-ia/v1.json', import.meta.url), 'utf8'));
const lessons: { id: string }[] = course.modules.flatMap((module: { lessons: { id: string }[] }) => module.lessons);
const lessonPath = (id: string) => `/learn/${course.id}/v/${course.version}/${id}`;
const pages = ['/', '/courses', `/courses/${course.id}`, ...lessons.flatMap(lesson => [lessonPath(lesson.id), `${lessonPath(lesson.id)}/exercise`]),
  '/progress', '/help', '/privacy', '/feedback', '/offers/n1', '/offline', '/page-introuvable'];
// External links are reviewed one by one: the e-mail provider's privacy policy is part of the JUV-111 notice.
const externalLinks = new Set(['https://policies.google.com/privacy?hl=fr']);
const settled = async (page: Page) => { await page.waitForLoadState('networkidle'); await page.waitForTimeout(150); };

type Control = { tag: string; text: string; cls: string; top: number; left: number; right: number; width: number; height: number; inline: boolean };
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
      cls: element.className.toString(), top: area.top + window.scrollY, left: area.left, right: area.right, width: area.width, height: area.height, inline }];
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
      }
      for (const href of await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href') ?? ''))) {
        if (href.startsWith('/')) links.add(href.split('#')[0]);
        else if (href.startsWith('mailto:')) expect(href, `${path} mail link`).toMatch(/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}(\?.*)?$/u);
        else if (!href.startsWith('#') && !externalLinks.has(href)) problems.push(`${path}: unexpected link ${href}`);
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

test('choice controls keep the learner\'s choice and the storage retry reads storage again', async ({ page }) => {
  await page.goto(`${lessonPath(lessons[5].id)}/exercise`);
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
  const retry = page.getByRole('button', { name: 'Vérifier de nouveau le stockage' });
  await retry.click();
  await expect(page.getByText('Les données de reprise sont illisibles', { exact: false })).toBeVisible();
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ schemaVersion: 2, consent: true, reading: null, completed: [], study: null })), key);
  await retry.click();
  await expect(page.getByText('La reprise est activée dans ce navigateur.', { exact: false })).toBeVisible();
  await expect(retry).toHaveCount(0);
});
