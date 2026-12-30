import { ABOUT_LINE, ABOUT_PARAGRAPHS } from '@/lib/about';
import { getPost, getWork, getWriting } from '@/lib/content';
import { absoluteLinks, caseStudyFacts, postFacts } from '@/lib/markdown';
import { NAME } from '@/lib/profile';
import { SERVICES, SERVICES_HEADING, SERVICES_INTRO } from '@/lib/services';

// Every page's words in one Markdown file (AGENT_READINESS §4.3). The `<about>`, `<services>`,
// `<case-study slug="...">` and `<post slug="...">` wrappers let an agent cut out one section.

export const dynamic = 'force-static';
export const revalidate = 300;

const wrap = (open: string, close: string, body: string) => `<${open}>\n\n${body.trim()}\n\n</${close}>`;

function corpus(): string {
  const work = getWork().map(({ slug, frontmatter }) =>
    wrap(`case-study slug="${slug}"`, 'case-study', `${getPost('case-studies', slug)!.content.trim()}\n\n${caseStudyFacts(slug, frontmatter)}`),
  );
  const writing = getWriting().map(({ slug, frontmatter }) =>
    wrap(`post slug="${slug}"`, 'post', `${getPost('writing', slug)!.content.trim()}\n\n${postFacts(slug, frontmatter)}`),
  );
  const services = [
    `## ${SERVICES_HEADING}`,
    SERVICES_INTRO,
    ...SERVICES.map((service) => `### ${service.title}\n\n${service.body}`),
  ].join('\n\n');

  return [
    `# ${NAME}, akaushik.org (everything in one file)`,
    wrap('about', 'about', [ABOUT_LINE, ...ABOUT_PARAGRAPHS].join('\n\n')),
    wrap('services', 'services', services),
    '# Work',
    ...work,
    '# Writing',
    ...writing,
  ].join('\n\n');
}

export function GET() {
  return new Response(`${absoluteLinks(corpus())}\n`, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
      // Google showed this file in place of the pages it is made of. Other readers may still index it.
      'X-Robots-Tag': 'googlebot: noindex',
    },
  });
}
