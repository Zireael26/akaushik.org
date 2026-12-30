// llms.txt: the short digest, per llmstxt.org. A Route Handler and not a static file, so the
// Content-Type is always `text/markdown` (AGENT_READINESS §4.2). `/` with `Accept: text/markdown`
// is rewritten here too.
import { CANONICAL_ORIGIN } from '@/lib/canonical';
import { getWork, getWriting } from '@/lib/content';
import { EMAIL, NAME, PROFILES } from '@/lib/profile';
import { SERVICES } from '@/lib/services';

export const dynamic = 'force-static';
export const revalidate = 3600;

const page = (path: string) => `${CANONICAL_ORIGIN}${path}`;

export function GET() {
  const body = `# ${NAME}

> AI engineer based in India. Builds AI systems for businesses that haven't met AI yet.

This file follows the [llmstxt.org](https://llmstxt.org) format.

## Work

${getWork()
  .map(({ slug, frontmatter: fm }) => `- [${fm.title}](${page(`/work/${slug}`)}): ${fm.dek} ${fm.role}.${fm.site ? ` Site: ${fm.site}` : ''}`)
  .join('\n')}

## Services

${SERVICES.map((service) => `- ${service.title}: ${service.body}`).join('\n')}

## Writing

${getWriting()
  .slice(0, 8)
  .map(({ slug, frontmatter: fm }) => `- [${fm.title}](${page(`/writing/${slug}`)}): ${fm.dek}`)
  .join('\n')}

## Search

- Endpoint: ${page('/.well-known/search')}?q={query} (GET or RFC 10008 QUERY / POST)

## MCP

- Endpoint: ${page('/api/mcp')}
- Protocol: MCP 2025-11-25 over stateless Streamable HTTP; bounded compatibility for 2025-06-18 and the 2025-03-26 missing-header fallback
- Tools: \`lookup_case_study({slug})\` for published case studies; \`get_availability({})\` for current public availability
- Discovery: ${page('/.well-known/mcp.json')}

## Contact

- Email: ${EMAIL}
${PROFILES.map((profile) => `- ${profile.site}: ${profile.href}`).join('\n')}
- About: ${page('/about')}

## Optional

- [Everything in one file](${page('/llms-full.txt')})
- [Agent skills index](${page('/.well-known/agent-skills/index.json')})
`;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
