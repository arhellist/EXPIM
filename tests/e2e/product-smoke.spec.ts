import { expect, test } from '@playwright/test';

/**
 * Product smoke — одна браузерная сессия (TECH_SPEC optional Playwright).
 * UI-контур дополняет API-тесты A06.1 и A10.1.
 */
test('product smoke — дашборд и mock sync Ozon', async ({ page }) => {
  // @acceptance A06.1 (UI contour)
  await page.goto('/');
  await expect(page.getByTestId('app-shell')).toBeVisible();
  await expect(page.getByTestId('kpi-grid')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId('kpi-revenue')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Последние операции' })).toBeVisible();

  // @acceptance A10.1 (UI contour)
  await page.goto('/integrations');
  const sync = page.getByTestId('sync-btn-ozon');
  await expect(sync).toBeVisible({ timeout: 15_000 });
  await expect(sync).toBeEnabled();
  await sync.click();
  await expect(page.getByText('Синхронизация завершена')).toBeVisible({ timeout: 30_000 });
});