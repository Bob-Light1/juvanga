import { test, expect, type Browser, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { entranceAnimationsDone } from './animations';
import fs from 'node:fs';

// JUV-124 (DEC-20, ADR-018): an Automatique / Clair / Sombre choice in the footer of every public page.
// Pages are served with the production content security policy, which the preview server does not send itself.
const csp = /Content-Security-Policy: (.+)/.exec(fs.readFileSync(new URL('../../apps/web/public/_headers', import.meta.url), 'utf8'))![1].trim();
const baseURL = 'http://127.0.0.1:4173';
const background = { light: 'rgb(255, 255, 255)', dark: 'rgb(14, 24, 48)' } as const;
const lockup = { light: 'juvanga-lockup.svg', dark: 'juvanga-lockup-dark.svg' } as const;
const label = { auto: 'Automatique', light: 'Clair', dark: 'Sombre' } as const;
type Scheme = 'light' | 'dark';

async function open(browser: Browser, colorScheme: Scheme, width: number, options: { storage?: 'refused' } = {}) {
  const phone = width < 700;
  // Service workers are blocked so that a blocked application script really stays blocked.
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', colorScheme, reducedMotion: 'reduce', viewport: { width, height: 800 }, isMobile: phone, hasTouch: phone });
  await context.route('**/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  await context.addInitScript(refuse => {
    const log: string[] = [];
    Object.assign(window, { violations: log });
    document.addEventListener('securitypolicyviolation', event => log.push(`${event.violatedDirective} ${event.blockedURI}`));
    if (refuse) Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
  }, options.storage === 'refused');
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('net::ERR_FAILED')) errors.push(message.text()); });
  return { context, page, errors };
}

// Reduced motion gives every property a 0.01 ms transition (global rule), so values are polled, not read once.
const state = (page: Page) => page.evaluate(() => ({
  theme: document.documentElement.dataset.theme ?? 'auto',
  background: getComputedStyle(document.body).backgroundColor,
  lockup: [...document.querySelectorAll<HTMLImageElement>('.brand-link img')].filter(image => getComputedStyle(image).display !== 'none').map(image => image.currentSrc.split('/').pop()),
  stored: Object.keys(localStorage).sort().map(key => `${key}=${localStorage.getItem(key)}`),
  violations: (window as unknown as { violations: string[] }).violations,
}));
// The prerendered page shows Automatique; React then shows the applied choice and reveals the switch.
const ready = (page: Page) => page.locator('.theme-switch[data-ready]').waitFor();
const expectChoice = (page: Page, value: 'auto' | Scheme) => expect(page.locator('input[name="theme"]:checked')).toHaveValue(value);

for (const [device, width] of [['light', 360], ['dark', 1280]] as const) {
  const chosen: Scheme = device === 'light' ? 'dark' : 'light';
  test(`a ${chosen} choice overrides a ${device} device at ${width}px, before the application runs, until Automatique`, async ({ browser }) => {
    const { context, page, errors } = await open(browser, device, width);
    await page.goto('/');
    await ready(page);
    await expect(page.getByRole('group', { name: 'Apparence' })).toBeVisible();
    await expectChoice(page, 'auto');
    await expect.poll(() => state(page)).toEqual({ theme: 'auto', background: background[device], lockup: [lockup[device]], stored: [], violations: [] });

    await page.getByRole('radio', { name: label[chosen], exact: true }).check();
    await expect.poll(() => state(page)).toEqual({ theme: chosen, background: background[chosen], lockup: [lockup[chosen]], stored: [`juvanga.theme=${chosen}`], violations: [] });
    await entranceAnimationsDone(page);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);

    // A page change inside the application keeps the choice.
    await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Parcours' }).click();
    await expect(page).toHaveURL('/courses');
    await expect.poll(async () => (await state(page)).background).toBe(background[chosen]);
    await expectChoice(page, chosen);

    // With the application script blocked, the stored choice is already painted, and the switch stays hidden.
    await context.route('**/assets/*.js', route => route.abort());
    await page.reload();
    await expect.poll(() => state(page)).toEqual({ theme: chosen, background: background[chosen], lockup: [lockup[chosen]], stored: [`juvanga.theme=${chosen}`], violations: [] });
    expect(await page.locator('.theme-switch').evaluate(element => getComputedStyle(element).visibility)).toBe('hidden');
    await context.unroute('**/assets/*.js');

    // The offline fallback page stays script-free (ADR-013), so it follows the device.
    await page.goto('/offline');
    await expect(page.locator('script')).toHaveCount(0);
    await expect.poll(async () => (await state(page)).background).toBe(background[device]);

    await page.goto('/progress');
    await ready(page);
    await expectChoice(page, chosen);
    await page.getByRole('radio', { name: label.auto, exact: true }).check();
    await expect.poll(() => state(page)).toEqual({ theme: 'auto', background: background[device], lockup: [lockup[device]], stored: [], violations: [] });
    await page.reload();
    await ready(page);
    await expectChoice(page, 'auto');
    await expect.poll(async () => (await state(page)).background).toBe(background[device]);
    expect(errors).toEqual([]);
    await context.close();
  });
}

test('the choice is a keyboard radio group with 44 px options, and another open tab follows it', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'light', 1280);
  await page.goto('/help');
  await ready(page);
  const other = await context.newPage();
  await other.goto('/courses');
  await ready(other);
  const options = page.locator('.theme-options label');
  expect(await options.evaluateAll(labels => labels.map(element => Math.round(element.getBoundingClientRect().height)))).toEqual([44, 44, 44]);
  // Owner review, 2026-12-11: icons instead of words; each word stays the accessible name and the mouse tooltip.
  expect(await options.evaluateAll(labels => labels.map(element => [element.title, Boolean(element.querySelector('svg[aria-hidden="true"]')), element.querySelector('.visually-hidden')?.textContent]))).toEqual([
    ['Automatique', true, 'Automatique'], ['Clair', true, 'Clair'], ['Sombre', true, 'Sombre']]);
  await page.getByRole('radio', { name: label.auto, exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expectChoice(page, 'light');
  await page.keyboard.press('ArrowRight');
  await expectChoice(page, 'dark');
  await expect.poll(async () => (await state(page)).background).toBe(background.dark);
  // The focused option shows the shared focus outline.
  expect(await page.locator('.theme-options label:has(input:focus-visible)').evaluate(element => getComputedStyle(element).outlineStyle)).toBe('solid');
  // The other tab hears the storage event and repaints without a reload.
  await expect.poll(async () => (await state(other)).background).toBe(background.dark);
  await expectChoice(other, 'dark');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await state(other)).theme).toBe('auto');
  expect(errors).toEqual([]);
  // The production policy is really in force in these tests: an inline script is refused and reported.
  expect(await page.evaluate(() => { const script = document.createElement('script'); script.textContent = 'window.inlineRan = true'; document.head.append(script); return 'inlineRan' in window; })).toBe(false);
  await expect.poll(async () => (await state(page)).violations.join()).toMatch(/^script-src/);
  await context.close();
});

test('refused storage still applies the choice to the open pages without an error, and a reload follows the device', async ({ browser }) => {
  const { context, page, errors } = await open(browser, 'light', 360, { storage: 'refused' });
  await page.goto('/');
  await ready(page);
  await page.getByRole('radio', { name: label.dark, exact: true }).check();
  await expect.poll(() => state(page)).toMatchObject({ theme: 'dark', background: background.dark, stored: [] });
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Ma progression' }).click();
  await expect(page).toHaveURL('/progress');
  await expect.poll(async () => (await state(page)).background).toBe(background.dark);
  await page.reload();
  await expect.poll(() => state(page)).toMatchObject({ theme: 'auto', background: background.light, stored: [] });
  expect(errors).toEqual([]);
  await context.close();
});

test('without JavaScript the page follows the device and shows no dead appearance control', async ({ browser }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, colorScheme: 'dark', viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(background.dark);
  expect(await page.locator('.brand-link img:visible').evaluate(image => (image as HTMLImageElement).currentSrc)).toMatch(/juvanga-lockup-dark\.svg$/);
  await expect(page.locator('.theme-switch')).toBeHidden();
  await expect(page.getByRole('group', { name: 'Apparence' })).toHaveCount(0);
  await context.close();
});
