import { expect, test } from '@playwright/test';

test('タイトルと残り時間が表示され、プリセットが保存される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'キッチンタイマーツール' })).toBeVisible();
  await expect(page.getByLabel('残り時間', { exact: true })).toContainText('05:00');
  await page.getByRole('button', { name: '3分' }).click();
  await expect(page.getByLabel('残り時間', { exact: true })).toContainText('03:00');
  await page.reload();
  await expect(page.getByLabel('残り時間', { exact: true })).toContainText('03:00');
});

test('スタートと一時停止・リセットができる', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: '1分' }).click();
  await page.getByRole('button', { name: 'スタート' }).click();
  await expect(page.getByText('カウントダウン中')).toBeVisible();
  await page.getByRole('button', { name: '一時停止' }).click();
  await expect(page.getByText('一時停止中')).toBeVisible();
  await page.getByRole('button', { name: 'リセット' }).click();
  await expect(page.getByLabel('残り時間', { exact: true })).toContainText('01:00');
});
