import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getAllPosts, getPost } from './content';
import { MERGED_POSTS, redirectRules } from './redirects';

describe('merged posts', () => {
  it('each moves, with its .md copy, straight to a post that exists', () => {
    for (const [from, to] of Object.entries(MERGED_POSTS)) {
      expect(getPost('writing', to), to).not.toBeNull();
      expect(Object.hasOwn(MERGED_POSTS, to), `${to} must not move again`).toBe(false);
      expect(redirectRules()).toContainEqual({ source: `/writing/${from}`, destination: `/writing/${to}`, permanent: true });
      expect(redirectRules()).toContainEqual({ source: `/writing/${from}.md`, destination: `/writing/${to}.md`, permanent: true });
    }
  });

  it('are left out of every list', () => {
    const listed = getAllPosts('writing', { includeDrafts: true, includeUnlisted: true }).map((post) => post.slug);
    for (const from of Object.keys(MERGED_POSTS)) expect(listed).not.toContain(from);
  });
});

describe('share images from before the new site', () => {
  it('lead to a picture that exists, for every page and every merged post', () => {
    const { source, destination } = redirectRules().find((rule) => rule.source.includes(':slug/opengraph-image'))!;
    expect(source).toBe('/:shelf(work|writing)/:slug/opengraph-image');
    const now = (['case-studies', 'writing'] as const).flatMap((shelf) => getAllPosts(shelf, { includeUnlisted: true }).map((post) => post.slug));
    const pictures = now.map((slug) => destination.replace(':slug', slug));
    for (const from of Object.keys(MERGED_POSTS)) {
      const rule = redirectRules().findIndex((r) => r.source === `/writing/${from}/opengraph-image`);
      // before the general rule, which would send it to a picture that was never made
      expect(rule).toBeGreaterThanOrEqual(0);
      expect(rule).toBeLessThan(redirectRules().findIndex((r) => r.source === source));
      pictures.push(redirectRules()[rule]!.destination);
    }
    expect(pictures.length).toBeGreaterThan(10);
    expect(pictures.filter((picture) => !existsSync(`public${picture}`))).toEqual([]);
  });
});
