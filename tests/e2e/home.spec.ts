import { expect, test } from '@playwright/test';

for (const [width, height] of [
  [375, 812],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]) {
  test(`no sideways scrolling at ${width}x${height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.mouse.wheel(0, 20000);
    await page.waitForFunction(() => scrollY > 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('reduced motion gives a static page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/motion/);
  await expect(page.getByRole('heading', { name: /Your movies/i })).toBeVisible();
});

test('a link to #plans lands on the plans, past the intro', async ({ page }) => {
  await page.goto('/#plans');
  await page.waitForLoadState('load');
  await expect(page.locator('html')).not.toHaveClass(/intro/);
  const top = await page.evaluate(() => document.querySelector('#plans')!.getBoundingClientRect().top);
  expect(Math.abs(top - 80)).toBeLessThan(30);
});
