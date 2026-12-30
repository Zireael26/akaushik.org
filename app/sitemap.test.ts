import { describe, expect, it } from 'vitest';
import { getPost } from '@/lib/content';
import sitemap from './sitemap';

describe('sitemap', () => {
  const entries = sitemap();
  const changed = (path: string) => entries.find((entry) => entry.url === `https://akaushik.org${path}`)?.lastModified;

  it('gives every page a real day, and never the time of the request', () => {
    for (const entry of entries) expect(entry.lastModified, entry.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(sitemap()).toEqual(entries);
  });

  it('takes each date from the page itself', () => {
    const fm = getPost('writing', 'trellis')!.frontmatter;
    expect(changed('/writing/trellis')).toBe(fm.updated ?? fm.date);
    expect(changed('/work/neev')).toBe(getPost('case-studies', 'neev')!.frontmatter.updated);
  });

  it('lists the pages people should find, and not the unlisted post', () => {
    for (const path of ['/', '/work', '/writing', '/about', '/api/docs', '/work/bluehost-agents', '/work/trellis', '/work/effisite', '/writing/gptx-in-trellis']) {
      expect(changed(path), path).toBeDefined();
    }
    const unlisted = getPost('writing', 'detection-is-not-continuity')?.frontmatter.unlisted === true;
    expect(changed('/writing/detection-is-not-continuity') === undefined).toBe(unlisted);
  });
});
