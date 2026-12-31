/**
 * Links between this site's own pages. Posts often point at each other and ship together, so a link
 * to a page that is not there yet has to stop the build and not wait for a reader to find it.
 */
const OWN_LINK = /(?:\]\(|href=["'])(?:https:\/\/akaushik\.org)?\/(writing|work)\/([^)"'#?\s]+)/g;
const FOLDER: Record<string, string> = { writing: 'writing', work: 'case-studies' };

export type BrokenLink = { from: string; to: string };

/**
 * `pages` holds the content keys ("writing/trellis") with their source; `moved` the posts that
 * now answer with a redirect, which still counts as arriving somewhere.
 */
export function brokenLinks(
  pages: Readonly<Record<string, string>>,
  moved: Readonly<Record<string, string>>,
): BrokenLink[] {
  const draft = (key: string) => /^---[\s\S]*?^draft:\s*true\s*$[\s\S]*?^---/m.test(pages[key] ?? '');
  return Object.entries(pages).flatMap(([from, source]) =>
    [...source.matchAll(OWN_LINK)].flatMap(([, section, rest]) => {
      const slug = rest!.replace(/\/$/, '').replace(/\.md$/, '');
      const key = `${FOLDER[section!]}/${slug}`;
      const target = section === 'writing' && Object.hasOwn(moved, slug) ? `writing/${moved[slug]}` : key;
      const there = Object.hasOwn(pages, target) && (!draft(target) || draft(from));
      return there ? [] : [{ from, to: `/${section}/${slug}` }];
    }),
  );
}
