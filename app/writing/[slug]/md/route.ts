import { notFound } from 'next/navigation';
import { getAllPosts, getPost, isDraftHidden } from '@/lib/content';
import { absoluteLinks, postFacts } from '@/lib/markdown';

// `/writing/<slug>.md` (AGENT_READINESS §4.1). lib/agent-proxy.ts rewrites that address to this one.

export const dynamic = 'force-static';
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts('writing', { includeUnlisted: true }).map((post) => ({ slug: post.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost('writing', slug);
  if (!post || isDraftHidden(post.frontmatter)) notFound();

  return new Response(
    `${absoluteLinks(post.content.trim())}\n\n---\n\n${postFacts(slug, post.frontmatter)}\n`,
    {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        'X-Robots-Tag': post.frontmatter.unlisted === true ? 'noindex, nofollow' : 'index, follow',
        Link: `<https://akaushik.org/writing/${slug}>; rel="canonical"`,
      },
    },
  );
}
