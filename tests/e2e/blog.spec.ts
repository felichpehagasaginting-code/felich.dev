import { test, expect } from '@playwright/test';

test.describe('Blog Pages', () => {
  test('blog list page renders with posts', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content h1')).toContainText('Archive');
    const posts = page.locator('#main-content h2');
    await expect(posts.first()).toBeVisible();
    const count = await posts.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('blog posts link to detail pages', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const firstPostLink = page.locator('a[href^="/blog/"]').first();
    await expect(firstPostLink).toBeVisible();
  });

  test('blog post detail page loads', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const firstPostLink = page.locator('a[href^="/blog/"]').first();
    const href = await firstPostLink.getAttribute('href');
    expect(href).toBeTruthy();
    if (href) {
      await page.goto(href, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('article')).toBeVisible();
    }
  });

  test('blog post has JSON-LD structured data', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const firstPostLink = page.locator('a[href^="/blog/"]').first();
    const href = await firstPostLink.getAttribute('href');
    expect(href).toBeTruthy();
    if (href) {
      await page.goto(href, { waitUntil: 'domcontentloaded' });
      const jsonld = page.locator('script[type="application/ld+json"]');
      await expect(jsonld.first()).toBeAttached();
      const content = await jsonld.first().textContent();
      expect(content).toContain('BlogPosting');
    }
  });

  test('blog post has back to archive link', async ({ page }) => {
    await page.goto('/blog', { waitUntil: 'domcontentloaded' });
    const firstPostLink = page.locator('a[href^="/blog/"]').first();
    const href = await firstPostLink.getAttribute('href');
    expect(href).toBeTruthy();
    if (href) {
      await page.goto(href, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('link', { name: 'Back to Archive' })).toBeVisible();
    }
  });
});
