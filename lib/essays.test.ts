import { describe, expect, it } from 'vitest';
import { ESSAYS } from '../sand/server/essays.js';
import { getWriting } from './content';
import { EMAIL } from './profile';
import { SITE, SOURCES } from '../sand/server/sources.js';

describe('what the AI may say', () => {
  it('knows the posts by the titles they have now. If not, run node scripts/sand-essays.mjs', () => {
    const now = Object.fromEntries(getWriting().map((post) => [post.slug, post.frontmatter.title]));
    expect(Object.fromEntries(Object.entries(ESSAYS).map(([slug, essay]) => [slug, essay.title]))).toEqual(now);
  });

  it('links to this site, whichever host serves it', () => {
    expect(SITE).toBe('');
  });

  it('has the right address, and none of the claims that were taken back', () => {
    expect(SOURCES.contact).toContain(EMAIL);
    expect(JSON.stringify(SOURCES)).not.toMatch(/63 million|textile|most of them running/i);
  });
});
