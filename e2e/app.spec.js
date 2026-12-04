import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('group, advanced expense, settlement and persistence', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /New group/ }).click();
  await page.getByLabel('Group name').fill('Weekend trip');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('link', { name: 'Groups', exact: true }).click();
  await page.getByRole('button', { name: 'Open group' }).click();
  for (const name of ['Sara', 'Ali']) {
    await page.getByRole('button', { name: /Add member/ }).click();
    await page.getByLabel('Name', { exact: true }).fill(name);
    await page.getByRole('button', { name: 'Save' }).click();
  }
  await page.getByRole('button', { name: /Add expense/ }).click();
  await page.getByLabel('Title', { exact: true }).fill('Dinner');
  await page.getByLabel('Amount', { exact: true }).fill('100');
  await page.getByLabel('Split method').selectOption('percentage');
  await page.getByLabel('Share for Sara').fill('30');
  await page.getByLabel('Share for Ali').fill('70');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Dinner', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Settle', exact: true }).click();
  await page.getByLabel('Amount', { exact: true }).fill('20');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(/Ali paid Sara/)).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Open group' }).click();
  await expect(page.getByText(/Ali paid Sara/)).toBeVisible();
});

test('dashboard export, theme and offline app reload', async ({ page, context }) => {
  await page.goto('/');
  const initialDark = await page.locator('html').evaluate((el) => el.classList.contains('dark'));
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveClass(initialDark ? /^(?!.*\bdark\b).*$/ : /\bdark\b/);
  for (const type of ['PDF', 'CSV', 'JSON']) {
    await page.getByText('Export report', { exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export ' + type }).click();
    expect((await download).suggestedFilename()).toMatch(
      new RegExp('\\.' + type.toLowerCase() + '$'),
    );
    await page.getByText('Export report', { exact: true }).click();
  }
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page.locator('#network-status')).toContainText('Offline');
  expect(await page.locator('html').evaluate((el) => el.classList.contains('dark'))).toBe(
    !initialDark,
  );
  await context.setOffline(false);
});

test('dashboard accessibility and no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(result.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
