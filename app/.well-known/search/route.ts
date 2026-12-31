import { ABOUT_LINE, ABOUT_PARAGRAPHS } from '@/lib/about';
import { getAllPosts, getPost } from '@/lib/content';
import { absoluteLinks } from '@/lib/markdown';
import { SERVICES } from '@/lib/services';

export const dynamic = 'force-dynamic';

type Doc = {
  title: string;
  url: string;
  text: string;
};

function corpus(): Doc[] {
  const docs: Doc[] = [
    {
      title: 'About Abhishek Kaushik',
      url: 'https://akaushik.org/about',
      text: absoluteLinks([ABOUT_LINE, ...ABOUT_PARAGRAPHS].join('\n')),
    },
    ...SERVICES.map((service) => ({
      title: `Service: ${service.title}`,
      url: 'https://akaushik.org/about#services',
      text: service.body,
    })),
  ];

  for (const p of getAllPosts('case-studies')) {
    const full = getPost('case-studies', p.slug);
    if (!full) continue;
    docs.push({
      title: full.frontmatter.title,
      url: `https://akaushik.org/work/${p.slug}`,
      text: `${full.frontmatter.dek}\n${full.content.slice(0, 2400)}`,
    });
  }
  for (const p of getAllPosts('writing')) {
    const full = getPost('writing', p.slug);
    if (!full) continue;
    docs.push({
      title: full.frontmatter.title,
      url: `https://akaushik.org/writing/${p.slug}`,
      text: `${full.frontmatter.dek}\n${full.content.slice(0, 2400)}`,
    });
  }
  return docs;
}

function searchMarkdown(rawQuery: string, limit = 5): string {
  const q = rawQuery.trim();
  const terms = q
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
  const scored = corpus()
    .map((doc) => {
      const hay = `${doc.title}\n${doc.text}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (doc.title.toLowerCase().includes(t)) score += 4;
        if (hay.includes(t)) score += 1;
      }
      return { doc, score };
    })
    .filter((item) => terms.length === 0 || item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length === 0) {
    return `# Search results for "${q}"\n\nNo matching sections found. See [llms.txt](https://akaushik.org/llms.txt) or [llms-full.txt](https://akaushik.org/llms-full.txt).\n`;
  }

  return (
    `# Search results for "${q || 'overview'}"\n\n` +
    scored
      .map(
        ({ doc, score }, i) =>
          `## ${i + 1}. [${doc.title}](${doc.url}) (score: ${score})\n\n${doc.text.slice(0, 500).trim()}\n`,
      )
      .join('\n')
  );
}

function responseFor(md: string, cacheControl: string): Response {
  return new Response(md, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') ?? '';
  return responseFor(searchMarkdown(q), 'public, max-age=300');
}

export async function POST(request: Request) {
  const ct = (request.headers.get('content-type') ?? '').toLowerCase();
  let q = '';
  try {
    if (ct.includes('application/json')) {
      const parsed = (await request.json()) as { q?: string; query?: string };
      q = String(parsed.q ?? parsed.query ?? '');
    } else {
      q = (await request.text()).trim();
    }
  } catch {
    q = '';
  }
  return responseFor(searchMarkdown(q), 'no-store');
}
