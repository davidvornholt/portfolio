import { test as base } from '@playwright/test';
import { umamiScriptUrl } from '@/config/analytics';

// The analytics tracker loads on every page from a host outside the suite's
// control. If that host stops answering rather than refusing, each navigation
// waits for the timeout and a test fails for a reason that has nothing to do
// with the site. No assertion depends on the tracker, so every test refuses
// its requests outright.
export const test = base.extend<{ refuseAnalytics: undefined }>({
  refuseAnalytics: [
    async ({ page }, use) => {
      await page.route(`${new URL(umamiScriptUrl).origin}/**`, (route) =>
        route.abort(),
      );
      await use(undefined);
    },
    { auto: true },
  ],
});

// biome-ignore lint/performance/noBarrelFile: The journeys import `expect` next to the extended `test`, as from Playwright itself.
export { expect } from '@playwright/test';
