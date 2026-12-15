import { test, expect } from '@playwright/test';

test.describe('Contact Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content h1')).toBeVisible();
  });

  test('displays contact form', async ({ page }) => {
    await expect(page.locator('#main-content h1')).toContainText(/Build Something Great|Contact/i);
    await expect(page.locator('#contact-name')).toBeVisible();
    await expect(page.locator('#contact-email')).toBeVisible();
    await expect(page.locator('#contact-message')).toBeVisible();
    await expect(page.getByRole('button', { name: /Send Message/i })).toBeVisible();
  });

  test('displays social media cards', async ({ page }) => {
    await expect(page.getByText('Stay in Touch')).toBeVisible();
    await expect(page.getByText('Follow My Journey')).toBeVisible();
    await expect(page.getByText("Let's Connect")).toBeVisible();
    await expect(page.getByText('Explore the Code')).toBeVisible();
  });

  test('email copy button is present', async ({ page }) => {
    const copyButton = page.locator('[title="Copy email"]');
    await expect(copyButton).toBeVisible();
  });

  test('shows validation error on empty submit', async ({ page }) => {
    await page.getByRole('button', { name: /Send Message/i }).click();
    const nameInput = page.locator('#contact-name');
    const isInvalid = await nameInput.evaluate((el: HTMLInputElement) => !el.checkValidity());
    expect(isInvalid).toBe(true);
  });

  test('social links open in new tab', async ({ page }) => {
    const socialLinks = page.locator('.social-card a[target="_blank"]');
    const count = await socialLinks.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (const link of await socialLinks.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
