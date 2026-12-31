import { getWork } from '@/lib/content';

// The work pages as JSON, in reading order. The words themselves are at `markdown`.

export const dynamic = 'force-static';
export const revalidate = 300;

export function GET() {
  const caseStudies = getWork().map(({ slug, frontmatter: fm }) => ({
    slug,
    title: fm.title,
    dek: fm.dek,
    index: fm.index,
    role: fm.role,
    ...(fm.site ? { site: fm.site } : {}),
    updated: fm.updated,
    url: `https://akaushik.org/work/${slug}`,
    markdown: `https://akaushik.org/work/${slug}.md`,
  }));

  return Response.json(
    { count: caseStudies.length, caseStudies },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        'Access-Control-Allow-Origin': '*',
      },
    },
  );
}
