import { scanWcag22AaViolations } from '@davidvornholt/browser-testing/axe';
import { mobileDeviceTag } from '@davidvornholt/browser-testing/playwright-config';
import { passedCheckOutput } from '@/shared/content/services/loosened-rule';
import { expect, test } from './test';

// The two scenes on the home page that play once they are on screen: the
// path of every change, and the terminal in which an agent loosens a rule.

const stepCount = 6;
// Long enough, in milliseconds, for a skipped movement to light what follows it.
const afterSkip = 400;
const exampleRepositoryPattern =
  /^https:\/\/github\.com\/davidvornholt\/standards\//u;

// The diagram plays by itself once it is on screen, and the visitor can end
// it at any moment. Each station on the bar leads to what the example change
// left there, also on a phone, which gets another drawing of the diagram and
// shows a station's number in place of its name.
test(
  'the path of every change plays in view, can be skipped, and its stations lead to the example change',
  {
    tag: mobileDeviceTag,
  },
  async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#how');
    const figure = section.locator('.journey-figure');

    await section.scrollIntoViewIfNeeded();
    await figure.locator('[data-stage]').scrollIntoViewIfNeeded();
    const skipButton = section.getByRole('button', { name: 'Skip to the end' });
    await expect(skipButton).toBeVisible();
    await expect(figure).toHaveAttribute('data-run', 'playing');
    await skipButton.click();

    await expect(
      section.getByRole('button', { name: 'Play it again' }),
    ).toBeVisible();
    await expect(figure).not.toHaveAttribute('data-run');
    await expect(
      section.locator('.journey-steps').getByRole('listitem'),
    ).toHaveCount(stepCount);
    expect(await scanWcag22AaViolations(page)).toEqual([]);

    // The skip came during the first movement. What that movement would have
    // lit next, the review's red square and its "3 blockers", must not appear
    // on the finished picture afterwards.
    await page.evaluate(
      (wait) => new Promise((resolve) => globalThis.setTimeout(resolve, wait)),
      afterSkip,
    );
    await expect(figure.locator('[data-lit]')).toHaveCount(0);
    await expect(figure.locator('[data-flag="bad"]')).toHaveCSS('opacity', '0');

    const stations = section
      .getByRole('list', {
        name: 'What the example change left at each station',
      })
      .getByRole('link');
    await expect(stations).toHaveCount(stepCount);
    await expect(stations.first()).toHaveAccessibleName(
      '1. The problem: the issue that describes it, on GitHub',
    );
    for (const station of await stations.all()) {
      await expect(station).toHaveAttribute('href', exampleRepositoryPattern);
    }
  },
);

// With reduced motion the scenes stand still in their final state and offer
// nothing to play, and section links jump instead of scrolling smoothly.
test('with reduced motion the home page stands still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#how');
  await section.scrollIntoViewIfNeeded();

  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('auto');
  await expect(
    section.locator('.journey-steps').getByRole('listitem'),
  ).toHaveCount(stepCount);
  await expect(section.getByRole('button')).toHaveCount(0);
  await expect(section.locator('.journey-figure')).not.toHaveAttribute(
    'data-run',
  );
  await expect
    .poll(() =>
      page.evaluate(() =>
        document
          .getAnimations()
          .some((animation) => animation.playState === 'running'),
      ),
    )
    .toBe(false);
});

// The terminal types its command and prints the check's output once it is on
// screen; on a phone it is taller than the screen, so this runs there too. On
// a desktop it then takes a few commands from a visitor who clicks into it,
// and undoing the agent's change makes the check pass. A phone gets no prompt.
test(
  'the loosened rule plays its check in view, and passes once the visitor restores the rule',
  {
    tag: mobileDeviceTag,
  },
  async ({ page, isMobile }) => {
    await page.goto('/');
    const terminal = page.locator('#rules .terminal');
    await terminal.scrollIntoViewIfNeeded();

    await expect(terminal).toHaveAttribute('data-run', 'playing');
    await expect(
      terminal.getByText('error: script "standards" exited with code 1'),
    ).toHaveCSS('opacity', '1');
    expect(await scanWcag22AaViolations(page)).toEqual([]);
    if (isMobile) {
      return;
    }

    const prompt = terminal.getByLabel('Command for the terminal');
    const height = async (): Promise<number> =>
      Math.round((await terminal.boundingBox())?.height ?? 0);
    await terminal.getByText('An agent "loosens" a rule').click();
    await expect(prompt).toBeFocused();
    const heightAtRest = await height();

    await prompt.fill('bun standards sync');
    await prompt.press('Enter');
    await prompt.fill('bun standards check');
    await prompt.press('Enter');

    await expect(
      terminal.getByText(passedCheckOutput[0]?.text ?? ''),
    ).toBeInViewport();
    expect(await height()).toBe(heightAtRest);
    expect(await scanWcag22AaViolations(page)).toEqual([]);
  },
);
