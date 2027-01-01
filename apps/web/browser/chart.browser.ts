import { scanWcag22AaViolations } from '@davidvornholt/browser-testing/axe';
import { mobileDeviceTag } from '@davidvornholt/browser-testing/playwright-config';
import { expect, test } from './test';

test('the chart opens its numbers as a table', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByText('Show the numbers as a table').click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(
    page.getByRole('rowheader', { name: 'All thirteen weeks' }),
  ).toBeVisible();
  expect(await scanWcag22AaViolations(page)).toEqual([]);
});

// The key under the chart dims every mark but its own. The dimming is drawn by
// the stylesheet, which reads `aria-pressed` from the key that is held, and
// also dims the marks while a key is pointed at. So the resting color is read
// before the pointer has been anywhere.
test('a key under the chart is held by a press and released by the next', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const failed = page.locator('button[data-legend="f"]');
  const passed = page.locator('button[data-legend="p"]');
  const colorOfPassed = (): Promise<string> =>
    page
      .locator('.field')
      .evaluate((field) =>
        getComputedStyle(field).getPropertyValue('--mark-passed'),
      );
  const atRest = await colorOfPassed();

  await failed.click();
  await page.mouse.move(0, 0);
  await expect(failed).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(colorOfPassed).not.toBe(atRest);

  await passed.click();
  await page.mouse.move(0, 0);
  await expect(failed).toHaveAttribute('aria-pressed', 'false');
  await expect(passed).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(colorOfPassed).toBe(atRest);
});

// What the chart says about a change ends with one of its four verdicts.
const describedChangePattern =
  /, (?:Its checks had passed|It went live with a failed check|No check had finished|Sent back by the checks)$/u;
const wide = { width: 1280, height: 900 } as const;
const narrow = { width: 390, height: 900 } as const;

// The chart shows 13, 8 or 4 weeks depending on its width, so turning a phone
// or resizing the window lays out other squares. A change pinned in a week
// that stays visible keeps its panel. A phone gets another window on the
// chart, so this runs there too.
test(
  'the keyboard steps through the chart, describes each change, and keeps a pinned change across widths',
  {
    tag: mobileDeviceTag,
  },
  async ({ page }) => {
    await page.setViewportSize(wide);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stepper = page.getByRole('slider', {
      name: 'Step through the changes one by one',
    });
    const previous = page.getByRole('button', { name: 'Previous change' });
    // The stepper covers the squares once the page has measured them.
    await expect(stepper).not.toHaveAttribute('max', '0');
    await stepper.focus();
    const latest = await stepper.inputValue();
    for (let step = 0; step < 3; step += 1) {
      await stepper.press('ArrowLeft');
    }

    await expect(stepper).not.toHaveValue(latest);
    // The description arrives with the details, which load on first use.
    await expect(stepper).toHaveAttribute(
      'aria-valuetext',
      describedChangePattern,
    );
    await expect(previous).toBeVisible();
    expect(await scanWcag22AaViolations(page)).toEqual([]);
    const pinned = (await stepper.getAttribute('aria-valuetext')) ?? '';
    const wideMax = Number(await stepper.getAttribute('max'));

    await page.setViewportSize(narrow);
    await expect
      .poll(async () => Number(await stepper.getAttribute('max')))
      .toBeLessThan(wideMax);
    await expect(previous).toBeVisible();
    await expect(stepper).toHaveAttribute('aria-valuetext', pinned);

    await page.setViewportSize(wide);
    await expect(stepper).toHaveAttribute('max', String(wideMax));
    await expect(previous).toBeVisible();
    await expect(stepper).toHaveAttribute('aria-valuetext', pinned);

    await stepper.press('Escape');
    await expect(previous).toBeHidden();
  },
);

// Pointing at a link around a group of squares makes one of them hop, and
// another one the next time: a project's row in the ledger, and the changes
// Super Productivity accepted.
test('another square hops each time a group of squares is pointed at', async ({
  page,
}) => {
  await page.goto('/');
  for (const link of [
    '.project-row',
    'a[data-umami-event-project="super-productivity"]',
  ]) {
    const squares = page.locator(link).first();
    const hopping = squares.locator('[data-hop]');
    const placeOfHop = (): Promise<string> =>
      hopping.evaluate((square) => {
        const box = square.getBoundingClientRect();
        return `${Math.round(box.left)} ${Math.round(box.top + globalThis.scrollY)}`;
      });

    await squares.hover();
    await expect(hopping, link).toHaveCount(1);
    const first = await placeOfHop();

    await page.getByRole('heading', { name: 'My own projects' }).hover();
    await squares.hover();
    await expect(hopping, link).toHaveCount(1);
    expect(await placeOfHop(), link).not.toBe(first);
  }
});
