import { mcpResponseHeaders } from './mcp-headers';

/**
 * Per-IP rate limit for `/api/mcp`, applied by `worker/index.ts` before Next
 * runs. AGENT_READINESS §5.3 holds the policy and its limits.
 *
 * Counting is Cloudflare's Workers rate limiting binding: 60 calls per 60
 * seconds, set in `wrangler.jsonc`. The binding has no block duration and does
 * not count refused calls, so the 60-second block is a short-lived Cache API
 * entry written on the first refusal.
 *
 * Both stores are per Cloudflare location and approximate. This is abuse
 * protection, not an exact quota.
 */
export const MCP_BLOCK_SECONDS = 60;

/** Server-defined JSON-RPC error code (the -32000 to -32099 range). */
export const MCP_RATE_LIMITED_CODE = -32029;

const BLOCK_CACHE = 'mcp-rate-limit';

export type RateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

type BlockStore = Pick<Cache, 'match' | 'put'>;

/**
 * Next decodes the path before routing, so `/api/%6dcp` reaches the MCP handler
 * too. Matching the raw path would leave a way around the limit.
 */
export function isMcpPath(pathname: string): boolean {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  return decoded === '/api/mcp' || decoded === '/api/mcp/';
}

function rateLimitedResponse(origin: string | null): Response {
  return Response.json(
    {
      jsonrpc: '2.0',
      id: null,
      error: { code: MCP_RATE_LIMITED_CODE, message: 'Rate limit exceeded. Retry later.' },
    },
    {
      status: 429,
      headers: mcpResponseHeaders(origin, { 'Retry-After': String(MCP_BLOCK_SECONDS) }),
    },
  );
}

/**
 * Returns the 429 to send, or null to let the request through.
 *
 * Fails open: the endpoint is read-only and public, so a limiter fault must not
 * take it down. Every fault is logged, without the IP.
 */
export async function limitMcpRequest(
  request: Request,
  limiter: RateLimiter | undefined,
  openBlockStore: () => Promise<BlockStore> = () => caches.open(BLOCK_CACHE),
): Promise<Response | null> {
  if (!limiter) {
    console.error('mcp rate limit: MCP_RATE_LIMITER binding is missing; request not limited');
    return null;
  }

  const origin = request.headers.get('origin');
  // Cloudflare sets this header itself and overwrites any client value.
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const blockKey = `https://mcp-rate-limit.invalid/${encodeURIComponent(ip)}`;

  let blocks: BlockStore | undefined;
  try {
    blocks = await openBlockStore();
    if (await blocks.match(blockKey)) return rateLimitedResponse(origin);
  } catch (error) {
    console.error('mcp rate limit: block lookup failed', error);
  }

  try {
    const { success } = await limiter.limit({ key: ip });
    if (success) return null;
  } catch (error) {
    console.error('mcp rate limit: limiter failed; request not limited', error);
    return null;
  }

  try {
    await blocks?.put(
      blockKey,
      new Response('blocked', {
        headers: { 'Cache-Control': `public, max-age=${MCP_BLOCK_SECONDS}` },
      }),
    );
  } catch (error) {
    console.error('mcp rate limit: block write failed', error);
  }
  return rateLimitedResponse(origin);
}
