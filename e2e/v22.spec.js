import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('demo, budget, history, preferences and real dashboard screenshots', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load demo', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Weekend Marrakech', exact: true })).toBeVisible();
  await expect(page.getByText('Changes saved.', { exact: true })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(
    page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: 'Lisbon City Break', exact: true }) })
      .getByRole('progressbar'),
  ).toHaveAttribute('aria-valuetext', '103% of budget used');
  if (info.project.name === 'desktop') {
    expect(
      await page.locator('#app').evaluate((el) => el.getBoundingClientRect().height),
    ).toBeLessThan(850);
  }
  await mkdir('docs/screenshots', { recursive: true });
  await page.screenshot({
    path: 'docs/screenshots/dashboard-' + info.project.name + '.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Weekend Marrakech', exact: true }) })
    .getByRole('button', { name: 'Open group' })
    .click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: 'docs/screenshots/group-' + info.project.name + '.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('button', { name: 'Set budget' }).click();
  await page.getByLabel('Budget', { exact: true }).fill('2000');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(/Budget reached or exceeded/)).toBeVisible();
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByText('budget', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await page.getByLabel('Language', { exact: true }).selectOption('ar');
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('link', { name: 'الإعدادات', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
});

test('receipt attachment, member report and validated import', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load demo', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Weekend Marrakech', exact: true }) })
    .getByRole('button', { name: 'Open group' })
    .click();
  await page.locator('article details summary').first().click();
  await page.getByRole('button', { name: 'Attach receipt' }).first().click();
  await page.getByLabel('Receipt file').setInputFiles({
    name: 'receipt.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\n'),
  });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Receipt saved.', { exact: true })).toBeVisible();
  const receipt = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download receipt' }).first().click();
  expect((await receipt).suggestedFilename()).toBe('receipt.pdf');
  const report = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Member report' }).first().click();
  expect((await report).suggestedFilename()).toBe('splitmate-member-report.csv');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  const backup = await page.evaluate(() =>
    JSON.stringify({ schemaVersion: 1, data: JSON.parse(localStorage.getItem('splitmate-v2')) }),
  );
  await page.getByRole('button', { name: 'Import JSON', exact: true }).click();
  await page.getByLabel('Backup JSON').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByText('import-backup', { exact: true })).toBeVisible();
});

test('violet dashboard currency selector, expense shortcut and sidebar preference', async ({
  page,
}, info) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await page.getByRole('button', { name: 'Load demo', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Analytics currency').selectOption('EUR');
  await expect(page.locator('canvas[data-chart="months"]')).toHaveAttribute('data-currency', 'EUR');
  await page.getByRole('button', { name: /Add expense/ }).click();
  await page.getByLabel('Group', { exact: true }).selectOption({ label: 'Weekend Marrakech' });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByLabel('Title', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect(page.locator('html')).toHaveClass(/sidebar-collapsed/);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    await page.getByRole('button', { name: 'Expand sidebar' }).click();
  }
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await expect(page.getByText('Changes saved.', { exact: true })).toBeHidden();
  await mkdir('docs/screenshots', { recursive: true });
  await page.screenshot({
    path: 'docs/screenshots/light-' + info.project.name + '.png',
    fullPage: true,
    animations: 'disabled',
  });
});
