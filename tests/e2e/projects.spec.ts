import { test, expect } from '@playwright/test';

test.describe('Projects Page', () => {
  test('projects page renders', async ({ page }) => {
    await page.goto('/projects', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content h1')).toBeVisible();
  });

  test('displays project cards', async ({ page }) => {
    await page.goto('/projects', { waitUntil: 'domcontentloaded' });
    const projectCards = page.locator('#main-content h2, #main-content h3').first();
    await expect(projectCards).toBeVisible();
  });
});
