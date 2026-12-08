import { createBrowserTestConfig } from '@davidvornholt/browser-testing/playwright-config';

export default createBrowserTestConfig({
  baseUrl: 'http://127.0.0.1:3150',
  webServerCommand: 'bun run start --hostname 127.0.0.1 --port 3150',
});
