import type { MetadataRoute } from 'next';

import { siteUrl } from '@/config/site';
import {
  posts,
  postsNewestFirst,
} from '@/features/posts/content/posts-registry';
import { works } from '@/features/works/content/works-registry';

// Google uses lastModified only while it proves accurate, so a page gets a
// date only when it really changed then: the home page with each build, which
// refreshes its chart daily, the article list with its newest article, and the
// legal pages not at all.
const sitemap = (): MetadataRoute.Sitemap => {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${siteUrl}/posts`,
      lastModified: postsNewestFirst[0]?.meta.date,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/impressum`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${siteUrl}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const workRoutes: MetadataRoute.Sitemap = works.map((work) => ({
    url: `${siteUrl}/works/${work.meta.slug}`,
    lastModified: new Date(work.meta.date),
    changeFrequency: 'yearly' as const,
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteUrl}/posts/${post.meta.slug}`,
    lastModified: new Date(post.meta.date),
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...workRoutes, ...postRoutes];
};

export default sitemap;
