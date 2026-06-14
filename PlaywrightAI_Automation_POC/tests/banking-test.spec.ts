import { test, expect } from '@playwright/test';

test.describe('Banking application quick transactions', () => {
  test('Verify Quick Transactions Flow', async ({ page }) => {
    await page.goto('https://bakkappan.github.io/Testers-Talk-Practice-Site/');

    // Login to the sample banking application.
    await expect(page.getByRole('textbox', { name: /username/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('textbox', { name: /username/i }).fill('TestersTalk');
    await page.getByRole('textbox', { name: /password/i }).fill('TestersTalk');
    await page.getByRole('combobox', { name: /app name/i }).selectOption({ label: 'Banking' });
    await Promise.all([
      page.waitForURL(/Banking-Project-Demo\.html/, { timeout: 15000 }),
      page.getByRole('button', { name: /login/i }).click(),
    ]);

    // Verify landing page content.
    await expect(page).toHaveURL(/Banking-Project-Demo\.html/, { timeout: 15000 });
    await expect(page.getByRole('heading', { name: '🏦 Sample Banking Application' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Welcome to the Testers Talk Banking Application')).toBeVisible({ timeout: 15000 });

    // Navigate to quick transactions.
    await page.getByRole('link', { name: /quick transactions/i }).click();
    await expect(page.getByRole('heading', { name: /quick transactions/i })).toBeVisible({ timeout: 10000 });

    // Fill mandatory quick transaction fields.
    await page.getByRole('combobox', { name: /transaction type/i }).selectOption({ label: 'Transfer' });
    await page.getByRole('spinbutton', { name: /amount/i }).fill('2500');
    await page.getByRole('textbox', { name: /transfer to account/i }).fill('1234567890');
    await page.getByRole('textbox', { name: /description/i }).fill('Automated transfer');

    await Promise.all([
      page.waitForResponse(response => response.url().includes('transaction') || response.status() === 200, { timeout: 15000 }),
      page.getByRole('button', { name: /submit/i }).click(),
    ]);

    await page.getByRole('button', { name: /confirm/i }).click();

    // Capture the transaction reference and verify it in history.
    const referenceLocator = page.locator('text=/Transaction Reference/i').first();
    await expect(referenceLocator, { timeout: 15000 }).toBeVisible();
    const transactionReference = (await referenceLocator.textContent())?.match(/\b\d+\b/)?.[0];
    expect(transactionReference, 'Expected transaction reference number to be present').toBeTruthy();

    await page.getByRole('link', { name: /transaction history/i }).click();
    await expect(page.getByText(transactionReference!)).toBeVisible({ timeout: 15000 });
  });
});
