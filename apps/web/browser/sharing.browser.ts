import type * as playwright from '@playwright/test';
import { expect, test } from './test';

// Link previews and crawlers read the served HTML without running scripts, so
// these journeys read it the same way. Social card images never show in a
// browser, so a page can lose its card, or render it on request against
// Google Fonts, without anyone noticing.

const labPath = '/lab';
const imagePattern =
  /<meta (?:property="og:image"|name="twitter:image") content="(?<value>[^"]+)"\/>/gu;
const canonicalPattern = /<link rel="canonical" href="(?<value>[^"]+)"\/>/u;
const openGraphUrlPattern =
  /<meta property="og:url" content="(?<value>[^"]+)"\/>/u;
const openGraphTitlePattern =
  /<meta property="og:title" content="(?<value>[^"]+)"\/>/u;
const twitterTitlePattern =
  /<meta name="twitter:title" content="(?<value>[^"]+)"\/>/u;
const robotsPattern = /<meta name="robots" content="(?<value>[^"]+)"\/>/u;
const disallowPattern = /^Disallow:[ \t]*(?<path>\S*)/gimu;
const sitemapLocationPattern = /<loc>(?<value>[^<]+)<\/loc>/gu;

const headValue = (html: string, pattern: RegExp): string | undefined =>
  pattern.exec(html)?.groups?.value;

const sitemapPaths = async (
  request: playwright.APIRequestContext,
): Promise<ReadonlyArray<string>> => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  return Array.from(
    sitemap.matchAll(sitemapLocationPattern),
    (match) => new URL(match.groups?.value ?? '').pathname,
  );
};

// Every page names two card images, Open Graph's and X's, and the build has
// already rendered them, so the server answers from its cache.
const expectPrerenderedCards = async (
  request: playwright.APIRequestContext,
  path: string,
): Promise<string> => {
  const html = await (await request.get(path)).text();
  const imageUrls = Array.from(
    html.matchAll(imagePattern),
    (match) => new URL(match.groups?.value ?? ''),
  );
  expect(imageUrls, path).toHaveLength(2);
  for (const imageUrl of imageUrls) {
    const image = await request.get(`${imageUrl.pathname}${imageUrl.search}`);
    expect(image.status(), imageUrl.pathname).toBe(200);
    expect(image.headers()['content-type'], imageUrl.pathname).toBe(
      'image/png',
    );
    expect(image.headers()['x-nextjs-cache'], imageUrl.pathname).toBe('HIT');
  }
  return html;
};

test('every page in the sitemap advertises a prerendered social card', async ({
  request,
}) => {
  const paths = await sitemapPaths(request);
  expect(paths).not.toHaveLength(0);
  for (const path of paths) {
    await expectPrerenderedCards(request, path);
  }
});

// The lab is reachable by direct link but stays out of search results. A
// crawler that robots.txt keeps out of the page never reads its `noindex`, and
// can still index the bare URL from links elsewhere, so robots.txt lets it in.
test('the lab page names, links and pictures itself when shared, but stays out of search results', async ({
  request,
}) => {
  const html = await expectPrerenderedCards(request, labPath);
  expect(new URL(headValue(html, canonicalPattern) ?? '').pathname).toBe(
    labPath,
  );
  expect(new URL(headValue(html, openGraphUrlPattern) ?? '').pathname).toBe(
    labPath,
  );
  expect(headValue(html, openGraphTitlePattern)).toBe('The creative lab');
  expect(headValue(html, twitterTitlePattern)).toBe('The creative lab');
  expect(headValue(html, robotsPattern)).toContain('noindex');

  const robots = await (await request.get('/robots.txt')).text();
  const disallowedPrefixes = Array.from(
    robots.matchAll(disallowPattern),
    (match) => match.groups?.path ?? '',
  ).filter((path) => path !== '');
  for (const prefix of disallowedPrefixes) {
    expect(labPath.startsWith(prefix), `Disallow: ${prefix}`).toBe(false);
  }

  const paths = await sitemapPaths(request);
  expect(paths).not.toHaveLength(0);
  expect(paths.filter((path) => path.startsWith(labPath))).toEqual([]);
});
