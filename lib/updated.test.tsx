import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// One post with an `updated` date and one without, followed through every place that shows a date.
vi.mock('./content-bundle.generated', () => ({
  CONTENT_BUNDLE: {
    'case-studies/trellis': '---\ntitle: Trellis\ndek: D\nindex: "05"\nrole: Creator\nupdated: 2026-02-02\n---\n# Trellis\n',
    'writing/changed': '---\ntitle: Changed\ndek: D\ndate: 2026-01-05\nupdated: 2026-11-20\nwork: trellis\n---\nBody\n',
    'writing/same': '---\ntitle: Same\ndek: D\ndate: 2026-03-01\nwork: trellis\n---\nBody\n',
  },
}));

const { getPost } = await import('./content');
const { articleGraph } = await import('./structured-data');
const { default: sitemap } = await import('../app/sitemap');
const { GET: feed } = await import('../app/feed.xml/route');
const { default: PostPage } = await import('../pages/writing/[slug]');

const fm = (slug: string) => getPost('writing', slug)!.frontmatter;

describe('the "updated" field', () => {
  it('reaches the schema, and falls back to the publish date', () => {
    expect(articleGraph('changed', fm('changed'))).toMatchObject({ datePublished: '2026-01-05', dateModified: '2026-11-20' });
    expect(articleGraph('same', fm('same'))).toMatchObject({ datePublished: '2026-03-01', dateModified: '2026-03-01' });
  });

  it('reaches the sitemap, for the post and for the pages that list it', () => {
    const changed = (path: string) => sitemap().find((entry) => entry.url === `https://akaushik.org${path}`)?.lastModified;
    expect(changed('/writing/changed')).toBe('2026-11-20');
    expect(changed('/writing/same')).toBe('2026-03-01');
    expect(changed('/writing')).toBe('2026-11-20');
    expect(changed('/work')).toBe('2026-02-02');
  });

  it('reaches the feed: the entry and the feed itself, while the order stays by publish date', async () => {
    const body = await feed().text();
    expect(body).toMatch(/changed<\/id>\s*<updated>2026-11-20T00:00:00\.000Z<\/updated>\s*<published>2026-01-05/);
    expect(body.indexOf('<updated>2026-11-20')).toBeLessThan(body.indexOf('<entry>'));
    expect(body.indexOf('/writing/same')).toBeLessThan(body.indexOf('/writing/changed'));
  });

  it('is written under the title, only when the post changed', () => {
    const html = (slug: string) =>
      renderToStaticMarkup(
        createElement(PostPage, {
          slug,
          fm: fm(slug),
          readingTime: '1 min read',
          related: [],
          work: { slug: 'trellis', title: 'Trellis', dek: 'D' },
          nonce: '',
        }),
      );
    expect(html('changed')).toContain('updated <time dateTime="2026-11-20">20 November 2026</time>');
    expect(html('same')).not.toContain('updated');
  });
});
