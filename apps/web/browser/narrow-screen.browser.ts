import { expect, test } from './test';

const narrowest = { width: 320, height: 800 } as const;

// WCAG reflow asks a page to work at 320 CSS pixels without scrolling
// sideways. The OKLCH post is the widest: a comparison of ten color swatches
// with three numbers under each, and code snippets with a title and a language.
test('the OKLCH post paints ten different swatches and fits a 320 CSS pixel screen', async ({
  page,
}) => {
  await page.setViewportSize(narrowest);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/mastering-oklch-tailwind-v4');
  await page.evaluate(() => document.fonts.ready);

  const swatches = page.locator('[data-slot="color-swatch"]');
  await expect(swatches).toHaveCount(10);
  const fills = await swatches.evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).fill),
  );
  expect(new Set(fills).size).toBe(fills.length);
  expect(fills).not.toContain('rgb(0, 0, 0)');

  const labels = page.locator('li').filter({ has: swatches }).locator('p');
  await expect(labels).toHaveCount(30);
  await labels.first().scrollIntoViewIfNeeded();
  const overflowing = await labels.evaluateAll((elements) =>
    elements
      .filter((element) => element.scrollWidth > element.clientWidth)
      .map((element) => element.textContent),
  );
  expect(overflowing).toEqual([]);

  const title = page.getByText('packages/ui/src/theme.css, in part', {
    exact: true,
  });
  await title.scrollIntoViewIfNeeded();
  await expect(title).toBeVisible();
  await expect(page.getByText('CSS', { exact: true })).toBeInViewport({
    ratio: 1,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(narrowest.width);
});
