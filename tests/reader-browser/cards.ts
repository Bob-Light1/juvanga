import { expect, type Page } from '@playwright/test';

/** Moves through exercise cards with « Suivant », waiting for each card: during a page transition the previous one is still there. */
export async function nextCards(page: Page, ids: string[]) {
  for (const id of ids) {
    await page.locator('.step-page:visible').getByRole('link', { name: 'Suivant', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
}
