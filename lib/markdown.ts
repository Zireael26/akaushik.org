import { CANONICAL_ORIGIN } from './canonical';
import type { CaseStudyFrontmatter, WritingFrontmatter } from './content';

/** The facts that follow a page's Markdown, in its .md copy and in llms-full.txt. */
export function caseStudyFacts(slug: string, fm: CaseStudyFrontmatter): string {
  return [
    `- Role: ${fm.role}`,
    ...(fm.site ? [`- Site: ${fm.site}`] : []),
    `- Updated: ${fm.updated}`,
    `- Canonical: ${CANONICAL_ORIGIN}/work/${slug}`,
  ].join('\n');
}

export function postFacts(slug: string, fm: WritingFrontmatter): string {
  return [
    `- Published: ${fm.date}`,
    ...(fm.updated ? [`- Updated: ${fm.updated}`] : []),
    `- Canonical: ${CANONICAL_ORIGIN}/writing/${slug}`,
  ].join('\n');
}

/** Site links such as [Neev](/work/neev), made absolute for readers who hold only the text. */
export function absoluteLinks(markdown: string): string {
  return markdown.replace(/\]\((\/[^)\s]*)\)/g, (_, path: string) => `](${CANONICAL_ORIGIN}${path})`);
}
