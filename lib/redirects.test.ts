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
