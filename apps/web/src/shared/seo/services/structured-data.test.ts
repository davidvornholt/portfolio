import { describe, expect, it } from 'bun:test';
import { siteUrl, socialProfiles } from '@/config/site';
import {
  breadcrumbList,
  personReference,
  profilePage,
  siteGraph,
} from './structured-data';

describe('structured data', () => {
  it('the person on every page is the one the profile page and articles name', () => {
    const person = siteGraph['@graph'].find(
      (node) => node['@type'] === 'Person',
    );

    expect(person?.['@id']).toBe(personReference['@id']);
    expect(profilePage.mainEntity['@id']).toBe(personReference['@id']);
  });

  it('the person links every profile the contact section shows', () => {
    const person = siteGraph['@graph'].find(
      (node) => node['@type'] === 'Person',
    );

    for (const profile of socialProfiles) {
      expect(person?.sameAs).toContain(profile.href);
    }
  });

  it('a breadcrumb starts at the home page and numbers its steps from one', () => {
    expect(breadcrumbList([{ name: 'Articles', path: '/posts' }])).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'David Vornholt',
          item: siteUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Articles',
          item: `${siteUrl}/posts`,
        },
      ],
    });
  });
});
