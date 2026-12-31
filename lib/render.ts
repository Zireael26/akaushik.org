import type { GetServerSideProps, GetServerSidePropsContext } from 'next';

/**
 * Pages are rendered for each request because the CSP nonce changes each time (ADR-0014). The nonce
 * arrives in `x-nonce`, set by proxy.ts locally and worker/index.ts on Cloudflare.
 */
export type WithNonce = { nonce: string };

/**
 * A page's props, or null when there is no such page. Null answers 404 with components/Lost.tsx,
 * drawn by pages/_app.tsx. Next's own `notFound` would use the App Router's built-in page, which
 * sends React to the browser for one sentence.
 */
export function withNonce<P extends object>(
  props: (context: GetServerSidePropsContext) => P | null,
): GetServerSideProps<P & WithNonce> {
  return async (context) => {
    const header = context.req.headers['x-nonce'];
    const nonce = typeof header === 'string' ? header : '';
    const found = props(context);
    if (!found) context.res.statusCode = 404;
    // Next's default here is `no-store`, which also stops the browser's back button from being instant.
    context.res.setHeader('Cache-Control', 'private, no-cache');
    // A lost page never reaches its own component, so its props are not P. _app sees to that.
    return { props: (found ? { ...found, nonce } : { lost: true, nonce }) as P & WithNonce };
  };
}
