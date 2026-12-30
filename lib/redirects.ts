/**
 * Posts that were folded into another one. Their old addresses, and the .md copies, answer with a
 * permanent redirect to the page that took them in. The files stay in content/writing until their
 * words are merged; every list on the site skips them.
 */
export const MERGED_POSTS: Readonly<Record<string, string>> = {
  'best-practices-into-trellis': 'trellis',
  'trellis-1-0-rc': 'trellis',
  'process-gate-stack-profiles': 'trellis',
};

export function redirectRules() {
  return [
    ...Object.entries(MERGED_POSTS).flatMap(([from, to]) => [
      { source: `/writing/${from}`, destination: `/writing/${to}`, permanent: true as const },
      { source: `/writing/${from}.md`, destination: `/writing/${to}.md`, permanent: true as const },
      // where the .md address arrives after lib/agent-proxy.ts has rewritten it
      { source: `/writing/${from}/md`, destination: `/writing/${to}.md`, permanent: true as const },
    ]),
    // the share images other sites may still hold from before
    { source: '/opengraph-image', destination: '/images/sand/home-share.jpg', permanent: true as const },
    ...Object.entries(MERGED_POSTS).map(([from, to]) => ({
      source: `/writing/${from}/opengraph-image`,
      destination: `/images/sand/${to}-share.jpg`,
      permanent: true as const,
    })),
    { source: '/:shelf(work|writing)/:slug/opengraph-image', destination: '/images/sand/:slug-share.jpg', permanent: true as const },
  ];
}
