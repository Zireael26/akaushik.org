import { CONTENT_BUNDLE } from './content-bundle.generated';
import { getReadingTime } from './reading-time';
import { MERGED_POSTS } from './redirects';

export type ContentType = 'case-studies' | 'writing';

export type CaseStudyFrontmatter = {
  title: string;
  dek: string;
  /** Place in the list, "01" first. */
  index: string;
  role: string;
  /** The product's own site. */
  site?: string;
  updated: string;
  draft?: boolean;
};

export type WritingFrontmatter = {
  title: string;
  dek: string;
  date: string;
  /** Set only when the post really changed. Feeds the sitemap, the schema and the byline. */
  updated?: string;
  readingTime?: string;
  draft?: boolean;
  unlisted?: boolean;
  /** The one /work page this post belongs to. */
  work?: string;
  /** Up to two posts to read next. Without it the nearest ones by work and date are used. */
  related?: string[];
};

export type FrontmatterFor<T extends ContentType> = T extends 'case-studies'
  ? CaseStudyFrontmatter
  : WritingFrontmatter;

export type Post<T extends ContentType> = {
  slug: string;
  frontmatter: FrontmatterFor<T>;
  content: string;
};

/**
 * Content comes from a generated module, not from disk.
 *
 * This used to `readFileSync` out of `content/` at request time, which is fine
 * on a Node server and impossible on Cloudflare Workers — `node:fs` there is an
 * empty per-request scratch space, so every content page 404'd. The pages
 * pages are rendered per request, because the CSP nonce changes each time
 * (ADR-0014). `scripts/build-content-bundle.ts` inlines the MDX instead, and
 * runs in `prebuild`.
 *
 * The path-traversal guard that used to live in `getPost` is gone with the
 * filesystem: a key either is in the bundle or is not, and `..` is not a key.
 */
function bundleKey(type: ContentType, slug: string): string {
  return `${type}/${slug}`;
}

// Minimal YAML-front-matter parser. Supports the scalar + array shapes our
// case-study / writing frontmatter actually uses. Intentionally small — pulling
// gray-matter or js-yaml for this would ship bytes we don't need.
//
//   ---
//   title: Neev
//   stack: [Next.js, Postgres, multi-tenant monolith]
//   ---
//
// Strings may be quoted or bare. Arrays may be inline `[a, b]` or YAML-list
// ("- item" per line). Anything more complex gets a clear error.
function parseFrontmatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const fenced = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!fenced) return { data: {}, content: raw };

  const yaml = fenced[1] ?? '';
  const body = fenced[2] ?? '';
  const data: Record<string, unknown> = {};

  const lines = yaml.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    const scalar = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!scalar) {
      throw new Error(`lib/content: frontmatter parse failure at line ${i + 1}: "${line}"`);
    }
    const key = scalar[1] as string;
    const value = (scalar[2] ?? '').trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      const inner = value.slice(1, -1).trim();
      data[key] = inner.length
        ? splitInlineArray(inner).map((s) => stripQuotes(s.trim()))
        : [];
      i += 1;
      continue;
    }
    if (value === '') {
      const items: string[] = [];
      let j = i + 1;
      while (j < lines.length && /^\s+-\s+/.test(lines[j] ?? '')) {
        items.push(stripQuotes((lines[j] ?? '').replace(/^\s+-\s+/, '').trim()));
        j += 1;
      }
      if (items.length) {
        data[key] = items;
        i = j;
        continue;
      }
      data[key] = '';
      i += 1;
      continue;
    }
    // Bare booleans get coerced; quoted "true"/"false" stay strings (stripQuotes
    // unwraps the quotes but the value never enters this branch in that case
    // because the equality check fires before stripQuotes).
    if (value === 'true') {
      data[key] = true;
      i += 1;
      continue;
    }
    if (value === 'false') {
      data[key] = false;
      i += 1;
      continue;
    }
    data[key] = stripQuotes(value);
    i += 1;
  }

  return { data, content: body };
}

function splitInlineArray(inner: string): string[] {
  const items: string[] = [];
  let start = 0;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < inner.length; i += 1) {
    const char = inner[i];
    if (quote !== null) {
      if (char === quote && inner[i - 1] !== '\\') quote = null;
      continue;
    }
    if ((char === '"' || char === "'") && inner.slice(start, i).trim() === '') {
      quote = char;
      continue;
    }
    if (char === ',') {
      items.push(inner.slice(start, i));
      start = i + 1;
    }
  }

  items.push(inner.slice(start));
  return items;
}

function stripQuotes(s: string): string {
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

export function isDraftHidden(fm: { draft?: boolean }): boolean {
  return fm.draft === true && process.env.NODE_ENV === 'production';
}

export function getPostSlugs(type: ContentType): string[] {
  const prefix = `${type}/`;
  return Object.keys(CONTENT_BUNDLE)
    .filter((key) => key.startsWith(prefix))
    .map((key) => key.slice(prefix.length))
    .filter((slug) => type !== 'writing' || !Object.hasOwn(MERGED_POSTS, slug))
    .sort();
}

export function getPost<T extends ContentType>(
  type: T,
  slug: string,
): Post<T> | null {
  if (!/^[a-z0-9_-]+$/.test(slug)) return null;
  const raw = CONTENT_BUNDLE[bundleKey(type, slug)];
  if (raw === undefined) return null;
  const { data, content } = parseFrontmatter(raw);
  const frontmatter = data as FrontmatterFor<T>;
  return {
    slug,
    frontmatter,
    content,
  };
}

export function getAllPosts<T extends ContentType>(
  type: T,
  options?: { includeDrafts?: boolean; includeUnlisted?: boolean },
): Array<Omit<Post<T>, 'content'>> {
  const includeDrafts = options?.includeDrafts ?? false;
  const includeUnlisted = options?.includeUnlisted ?? false;
  return getPostSlugs(type)
    .map((slug) => {
      const post = getPost(type, slug);
      if (!post) return null;
      return { slug: post.slug, frontmatter: post.frontmatter };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .filter((p) => {
      const fm = p.frontmatter as { draft?: boolean; unlisted?: boolean };
      return (includeDrafts || fm.draft !== true) && (includeUnlisted || fm.unlisted !== true);
    });
}

// Index-with-reading-time variant for the home Writing list + writing index.
// Reads every body to derive reading time when frontmatter doesn't specify one,
// which is more expensive than getAllPosts — keep that around for callers that
// only need frontmatter (sitemap, /api/writing, llms.txt).
export function getAllPostsWithReadingTime<T extends ContentType>(
  type: T,
  options?: { includeDrafts?: boolean; includeUnlisted?: boolean },
): Array<Omit<Post<T>, 'content'> & { readingTime: string }> {
  const includeDrafts = options?.includeDrafts ?? false;
  const includeUnlisted = options?.includeUnlisted ?? false;
  return getPostSlugs(type)
    .map((slug) => {
      const post = getPost(type, slug);
      if (!post) return null;
      const fm = post.frontmatter as { readingTime?: string };
      const readingTime = fm.readingTime ?? getReadingTime(post.content);
      return { slug: post.slug, frontmatter: post.frontmatter, readingTime };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .filter((p) => {
      const fm = p.frontmatter as { draft?: boolean; unlisted?: boolean };
      return (includeDrafts || fm.draft !== true) && (includeUnlisted || fm.unlisted !== true);
    });
}

/** Case studies in their reading order. */
export function getWork(): Array<Omit<Post<'case-studies'>, 'content'>> {
  return getAllPosts('case-studies').sort((a, b) =>
    a.frontmatter.index.localeCompare(b.frontmatter.index),
  );
}

/** Published posts, the last written or changed first. On the same day, the newer post comes first. */
export function getWriting(): Array<Omit<Post<'writing'>, 'content'> & { readingTime: string }> {
  return getAllPostsWithReadingTime('writing').sort(
    ({ frontmatter: a }, { frontmatter: b }) =>
      lastChanged(b).localeCompare(lastChanged(a)) || b.date.localeCompare(a.date),
  );
}

/** When a post last changed: its `updated` date, or the day it came out. */
export function lastChanged(fm: { date?: string; updated?: string }): string {
  return fm.updated ?? fm.date ?? '';
}

/**
 * Two posts to read after this one. The author's own choice first, then posts about the same work,
 * then the ones closest in date.
 */
export function relatedPosts(slug: string): Array<{ slug: string; title: string; dek: string }> {
  const post = getPost('writing', slug);
  if (!post) return [];
  const others = getWriting().filter((other) => other.slug !== slug);
  const day = (iso: string) => new Date(iso).getTime();
  const near = [...others].sort((a, b) => {
    const same = (fm: WritingFrontmatter) => Number(fm.work === post.frontmatter.work);
    return (
      same(b.frontmatter) - same(a.frontmatter) ||
      Math.abs(day(a.frontmatter.date) - day(post.frontmatter.date)) -
        Math.abs(day(b.frontmatter.date) - day(post.frontmatter.date))
    );
  });
  const chosen = (post.frontmatter.related ?? [])
    .map((name) => others.find((other) => other.slug === name))
    .filter((other): other is (typeof others)[number] => other !== undefined);
  return [...new Set([...chosen, ...near])]
    .slice(0, 2)
    .map(({ slug: name, frontmatter }) => ({ slug: name, title: frontmatter.title, dek: frontmatter.dek }));
}

/** The work page a post points to. */
export function workFor(fm: WritingFrontmatter): { slug: string; title: string; dek: string } {
  const work = getWork();
  const found = work.find((item) => item.slug === fm.work) ?? work.find((item) => item.slug === 'trellis')!;
  return { slug: found.slug, title: found.frontmatter.title, dek: found.frontmatter.dek };
}
