import { scanWcag22AaViolations } from '@davidvornholt/browser-testing/axe';
import { expect, test as it, test } from './test';

const ok = 200;
const permanentRedirect = 308;
const notFound = 404;

// Each route names the heading that identifies it, because a scan of the
// wrong page, such as the not-found page in place of a post, still passes.
const routes: ReadonlyArray<{
  readonly path: string;
  readonly heading: string;
  readonly status?: number;
}> = [
  { path: '/', heading: 'Now AI writes most of it.' },
  { path: '/lab', heading: 'The creative lab' },
  { path: '/posts', heading: 'Articles' },
  {
    path: '/posts/executable-engineering-standards',
    heading: 'Coding agents write most of my code.',
  },
  {
    path: '/posts/this-site-looked-ai-made',
    heading: 'This site looked AI-made.',
  },
  {
    path: '/posts/solving-the-cold-boot-problem',
    heading: 'The fix was to do less.',
  },
  {
    path: '/posts/mastering-oklch-tailwind-v4',
    heading: 'HSL lies about lightness.',
  },
  {
    path: '/posts/review-fix-versus-coderabbit',
    heading: 'CodeRabbit found none.',
  },
  {
    path: '/posts/review-loop-ran-for-46-hours',
    heading: 'It ran for 46 hours.',
  },
  {
    path: '/posts/review-fix-versus-greptile',
    heading: 'My review workflow fixed three times as many bugs as Greptile.',
  },
  {
    path: '/posts/i-gave-ai-agents-access-to-my-bank-account',
    heading: 'I gave AI agents access to my bank account.',
  },
  {
    path: '/posts/cheap-ai-code-reviews',
    heading: 'Cheaper AI reviews missed the bugs that mattered.',
  },
  {
    path: '/works/fes-kirchheim',
    heading: 'Freie Evangelische Schule Kirchheim',
  },
  { path: '/works/atrium', heading: 'Atrium' },
  { path: '/works/prosabridge', heading: 'ProsaBridge' },
  { path: '/impressum', heading: 'Legal notice' },
  { path: '/privacy', heading: 'Privacy notice' },
  {
    path: '/no-such-page',
    heading: 'Nothing stands at this address.',
    status: notFound,
  },
];

for (const route of routes) {
  test(`${route.path} has no automated WCAG 2.2 AA violations`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const response = await page.goto(route.path);

    expect(response?.status()).toBe(route.status ?? ok);
    expect(new URL(page.url()).pathname).toBe(route.path);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      route.heading,
    );
    expect(await scanWcag22AaViolations(page)).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  it.use({ javaScriptEnabled: false });

  it('every kind of page shows its header, heading and footer, and the chart its squares and table', async ({
    page,
  }) => {
    for (const path of ['/', '/posts', '/lab', '/works/atrium']) {
      await page.goto(path);
      for (const locator of [
        page.getByRole('banner').first(),
        page.getByRole('heading', { level: 1 }),
        page.getByRole('contentinfo'),
      ]) {
        await expect(locator, path).toBeVisible();
      }
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // A transfer to David's archive must not create a second link among
    // contributions to other people's projects.
    await expect(
      page.locator('#accepted').getByRole('link', { name: 'klarfunk-box' }),
    ).toHaveAttribute('href', 'https://github.com/archive-david/klarfunk-box');
    const squares = page.locator('[data-row="above"] > [data-date] i');
    expect(await squares.count()).toBeGreaterThan(0);
    await expect(squares.last()).toBeVisible();
    await page.getByText('Show the numbers as a table').click();
    await expect(page.getByRole('table')).toBeVisible();
  });
});

test('the review comparison changes its axes and describes each way of reviewing by pointer and keyboard', async ({
  page,
}) => {
  // Focusing the slider scrolls to it. While that scroll is animated, a forced
  // click lands beside its target, because it doesn't wait for the page to
  // stand still.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/review-fix-versus-greptile');
  const figure = page.getByRole('figure').filter({
    hasText: 'Share of the bugs that were fixed',
  });
  const slider = figure.getByRole('slider', { name: 'Way of reviewing' });
  await expect(slider).toHaveAttribute(
    'aria-valuetext',
    'review-fix: 28 of 31 serious bugs, $7.65 per change',
  );

  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute(
    'aria-valuetext',
    'Greptile Base: 9 of 31 serious bugs, $3.40 per change',
  );
  await expect(
    figure.getByText('standard tier as the reviewer').filter({ visible: true }),
  ).toBeVisible();

  // Every square, also one that touches another, is chosen by a click on it.
  const squares = figure
    .locator('svg:visible g')
    .filter({ has: page.locator('rect') })
    .locator('rect:nth-child(2)');
  const chosen = new Set<string | null>();
  for (const square of await squares.all()) {
    await square.click({ force: true });
    chosen.add(await slider.getAttribute('aria-valuetext'));
  }
  expect(chosen.size).toBe(11);

  await figure.getByText('Output tokens', { exact: true }).first().click();
  await figure
    .getByRole('radio', { name: 'Serious and minor bugs' })
    .check({ force: true });
  await expect(
    figure.getByText('Not shown, because').filter({ visible: true }),
  ).toContainText('Greptile Base');

  // Moving over a square chooses it, and moving on across the empty part of
  // the chart towards the details keeps it. The first hover isn't forced, so
  // that it waits until the square stands at its place on the new axes.
  await squares.nth(6).hover();
  await slider.hover({ position: { x: 60, y: 60 }, force: true });
  await expect(slider).toHaveAttribute(
    'aria-valuetext',
    'Short prompt, extra-high effort: 216 of 292 serious and minor bugs, 103,300 output tokens per change',
  );
  expect(await scanWcag22AaViolations(page)).toEqual([]);
});

test('the review benchmark shows each serious bug by pointer, keyboard and button', async ({
  page,
}) => {
  // As above, the forced clicks need a page that doesn't scroll smoothly.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/posts/review-fix-versus-greptile');
  const figure = page.getByRole('figure').filter({
    hasText: 'Every serious bug, and who fixed it',
  });
  const slider = figure.getByRole('slider', { name: 'Serious bug' });
  const next = figure.getByRole('button', { name: 'Next' });

  await slider.focus();
  await page.keyboard.press('End');
  await expect(figure.getByText('Bug 31 of 31')).toBeVisible();
  await expect(figure.getByText('Fixed by: none.')).toBeVisible();
  await expect(next).toBeDisabled();

  const width = (await slider.boundingBox())?.width ?? 0;
  for (const column of [30, 2, 1]) {
    await slider.click({
      position: { x: ((column - 0.5) / 31) * width, y: 20 },
      force: true,
    });
    await expect(figure.getByText(`Bug ${column} of 31`)).toBeVisible();
  }
  await next.click();
  await expect(figure.getByText('Bug 2 of 31')).toBeVisible();

  const reviewers = page.getByRole('figure').filter({
    hasText: 'Every serious bug, and which reviews found it',
  });
  await expect(reviewers.getByText('Found by: GPT + Opus.')).toBeVisible();
  expect(await scanWcag22AaViolations(page)).toEqual([]);
});

const scrollTop = (): number => Math.round(globalThis.scrollY);
const articleAddress = /\/posts\/[\w-]+$/u;

// The site scrolls smoothly to a section when its link is clicked. A new page
// must not inherit that: it starts at its top, and the back button returns to
// the place the visitor left without scrolling there from the top.
test('an article opens at its top and the back button returns to the list at once', async ({
  page,
}) => {
  await page.goto('/');
  const writing = page.locator('#writing');
  await writing.evaluate((section) =>
    section.scrollIntoView({ behavior: 'instant' }),
  );
  const leftAt = await page.evaluate(scrollTop);
  expect(leftAt).toBeGreaterThan(0);

  await writing.getByRole('link').first().click();
  await expect(page).toHaveURL(articleAddress);
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  expect(await page.evaluate(scrollTop)).toBe(0);

  await page.goBack();
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('auto');
  await expect.poll(() => page.evaluate(scrollTop)).toBe(leftAt);
});

// German law requires the legal notice to be reachable from every page, and
// the footer is the one element every route renders.
test('the footer of another page leads to the home page sections, the legal notice and the privacy notice', async ({
  page,
}) => {
  await page.goto('/posts');
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Work', exact: true })
    .click();
  await expect(page).toHaveURL(
    (url) => url.pathname === '/' && url.hash === '#work',
  );
  await expect(page.locator('#work')).toBeInViewport();

  for (const [label, heading] of [
    ['Impressum', 'Legal notice'],
    ['Privacy', 'Privacy notice'],
  ] as const) {
    await page.goto('/posts');
    await page
      .getByRole('navigation', { name: 'Legal' })
      .getByRole('link', { name: label })
      .click();
    await expect(
      page.getByRole('heading', { level: 1, name: heading }),
    ).toBeVisible();
  }
});

const oldArticlePath = '/posts/building-the-architects-portfolio';
const movedArticleAddress = /\/posts\/this-site-looked-ai-made$/u;

// The old address was shared on LinkedIn and X before the article was
// replaced. A browser can't tell a permanent redirect from a temporary one, so
// the status is read from the bare response. Nothing else redirects: a name
// every object inherits, such as "toString", is not a moved article.
test('only the old address of the moved article redirects, permanently, to the new one', async ({
  page,
  request,
}) => {
  const moved = await request.get(oldArticlePath, { maxRedirects: 0 });
  expect(moved.status()).toBe(permanentRedirect);
  expect(moved.headers().location).toMatch(movedArticleAddress);
  const inherited = await request.get('/posts/toString', { maxRedirects: 0 });
  expect(inherited.status()).toBe(notFound);

  await page.goto(oldArticlePath);
  await expect(page).toHaveURL(movedArticleAddress);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'This site looked AI-made. So I threw the design away.',
    }),
  ).toBeVisible();
});
