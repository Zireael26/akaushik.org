import type { MetadataRoute } from 'next';
import { CANONICAL_ORIGIN } from '@/lib/canonical';
import { getWork, getWriting, lastChanged } from '@/lib/content';

/**
 * When a page that is written in code last changed. Search engines use these dates only while they
 * are true, so change one when the page's words change, and at no other time.
 */
const PAGE_CHANGED = { home: '2026-12-31', about: '2026-12-31', docs: '2026-12-31' } as const;

const newest = (dates: string[]): string => dates.reduce((a, b) => (a > b ? a : b));

export default function sitemap(): MetadataRoute.Sitemap {
  const work = getWork().map((post) => ({ path: `/work/${post.slug}`, changed: lastChanged(post.frontmatter) }));
  const writing = getWriting().map((post) => ({
    path: `/writing/${post.slug}`,
    changed: lastChanged(post.frontmatter),
  }));
  const workChanged = newest(work.map((page) => page.changed));
  const writingChanged = newest(writing.map((page) => page.changed));

  return [
    // The front page lists the work and the latest posts, so it changes with them.
    { path: '/', changed: newest([PAGE_CHANGED.home, workChanged, writingChanged]) },
    { path: '/work', changed: workChanged },
    ...work,
    { path: '/writing', changed: writingChanged },
    ...writing,
    { path: '/about', changed: PAGE_CHANGED.about },
    { path: '/api/docs', changed: PAGE_CHANGED.docs },
  ].map(({ path, changed }) => ({ url: `${CANONICAL_ORIGIN}${path}`, lastModified: changed }));
}
