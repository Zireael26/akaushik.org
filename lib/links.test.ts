import { describe, expect, it } from 'vitest';
import { ABOUT_PARAGRAPHS } from './about';
import { CONTENT_BUNDLE } from './content-bundle.generated';
import { brokenLinks } from './links';
import { MERGED_POSTS } from './redirects';

describe('brokenLinks', () => {
  it('finds nothing in the pages as they are, with /about', () => {
    expect(brokenLinks({ ...CONTENT_BUNDLE, about: ABOUT_PARAGRAPHS.join('\n') }, MERGED_POSTS)).toEqual([]);
  });

  it('reports a link to a post or a work page that is not there', () => {
    const pages = {
      'writing/a': 'See [b](/writing/b), [n](https://akaushik.org/work/nope) and <a href="/writing/c.md">c</a>.',
      'writing/b': 'Back to [a](/writing/a#top).',
    };
    expect(brokenLinks(pages, {})).toEqual([
      { from: 'writing/a', to: '/work/nope' },
      { from: 'writing/a', to: '/writing/c' },
    ]);
  });

  it('accepts a post that moved, if the page it moved to exists', () => {
    const pages = { 'writing/a': '[old](/writing/old) [gone](/writing/gone)', 'writing/new': '' };
    expect(brokenLinks(pages, { old: 'new', gone: 'nowhere' })).toEqual([{ from: 'writing/a', to: '/writing/gone' }]);
  });

  it('reports a public page that links to a draft', () => {
    const pages = { 'writing/a': '[d](/writing/d)', 'writing/d': '---\ntitle: D\ndraft: true\n---\n' };
    expect(brokenLinks(pages, {})).toHaveLength(1);
  });
});
