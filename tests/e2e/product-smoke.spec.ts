import { expect, test } from '@playwright/test';

/**
 * Product smoke — одна браузерная сессия (TECH_SPEC optional Playwright).
 * UI-контур дополняет API-тесты A06.1 и A10.1.
 */
test('product smoke — дашборд и mock sync Ozon', async ({ page }) => {
  // @acceptance A06.1 (UI contour)
  await page.goto('/');
  await expect(page.getByTestId('app-shell')).toBeVisible();
  await expect(page.getByText('Выручка').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Последние операции' })).toBeVisible();

  // @acceptance A10.1 (UI contour)
  await page.goto('/integrations');
  await expect(page.getByRole('heading', { name: 'Интеграции' })).toBeVisible();
  const sync = page.getByTestId('sync-btn-ozon');
  await expect(sync).toBeEnabled();
  await sync.click();
  await expect(page.getByText('Синхронизация завершена')).toBeVisible({ timeout: 30_000 });
});