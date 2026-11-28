import { siteUrl, socialProfiles } from '@/config/site';

/**
 * Schema.org data that tells search engines who the site is about. Every page
 * carries the same person under one `@id`, and articles, case studies and the
 * profile page refer to that `@id`, so a search for the name can rely on one
 * entity instead of loose strings.
 */

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

const name = 'David Vornholt';

// Profiles that aren't linked from the page but belong to the same person. A
// search for the name shows both, so naming them here joins them to the site.
const unlinkedProfiles = [
  'https://www.crunchbase.com/person/david-vornholt-22fe',
  'https://www.instagram.com/davidvornholt/',
] as const;

/** Points at the site's person from any other node, with the fields Google's article author check reads. */
export const personReference = {
  '@type': 'Person',
  '@id': personId,
  name,
  url: siteUrl,
} as const;

const prosaBridge = {
  '@type': 'Organization',
  name: 'ProsaBridge',
  url: 'https://prosabridge.com',
} as const;

const atrium = {
  '@type': 'Organization',
  name: 'Atrium',
  url: `${siteUrl}/works/atrium`,
} as const;

const person = {
  ...personReference,
  givenName: 'David',
  familyName: 'Vornholt',
  description:
    'Co-founder and CTO of ProsaBridge and founder of Atrium, building software with AI behind automated quality checks.',
  jobTitle: 'Co-founder and CTO',
  worksFor: [prosaBridge, atrium],
  image: {
    '@type': 'ImageObject',
    url: `${siteUrl}/portrait.png`,
    caption: name,
  },
  sameAs: [
    ...socialProfiles.map((profile) => profile.href),
    ...unlinkedProfiles,
  ],
  knowsLanguage: ['de', 'en', 'fr', 'es'],
  knowsAbout: [
    'TypeScript',
    'Effect',
    'Next.js',
    'AI engineering',
    'Software architecture',
    'Functional programming',
    'Web development',
  ],
} as const;

const website = {
  '@type': 'WebSite',
  '@id': websiteId,
  name,
  url: siteUrl,
  inLanguage: 'en',
  publisher: { '@id': personId },
} as const;

/** The site and its person, on every page. */
export const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [website, person],
} as const;

/**
 * Marks the home page as the person's profile page, which Google uses to pick
 * the page that answers a search for the person's name.
 */
export const profilePage = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': `${siteUrl}/#profile`,
  url: siteUrl,
  name,
  isPartOf: { '@id': websiteId },
  mainEntity: { '@id': personId },
} as const;

/** Where a page sits in the site, for the breadcrumb Google shows instead of the bare address. */
export const breadcrumbList = (
  trail: ReadonlyArray<Readonly<{ name: string; path: string }>>,
): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name, path: '' }, ...trail].map((step, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: step.name,
    item: `${siteUrl}${step.path}`,
  })),
});
