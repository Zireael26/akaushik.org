import { getCloudflareContext } from '@opennextjs/cloudflare';
import { responseHeaders } from './mcp-http';

/**
 * Per-IP rate limit for the MCP server. AGENT_READINESS §5.3 holds the policy
 * and its limits.
 *
 * `pages/api/mcp.ts` calls this, not `worker/index.ts`, on purpose. Next routes
 * more than one URL to that handler (`/api/%6dcp` and
 * `/_next/data/<build>/api/mcp.json` both reach it), so a path check in front of
 * Next can be walked around. A check inside the handler cannot.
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

/** Shared by every request without a usable address, so that omitting it gains nothing. */
const UNKNOWN_CLIENT = 'unknown';

/**
 * The value counted and blocked for a `CF-Connecting-IP` address.
 *
 * IPv4 is used as is. IPv6 is cut to its /64, the block one customer normally
 * holds, because a client can rotate through the rest at no cost. IPv4-mapped
 * IPv6 becomes the IPv4 address.
 */
export function clientKey(address: string | null): string {
  const ip = address?.trim() ?? '';
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) return ip;

  let canonical: string;
  try {
    // The URL parser validates IPv6 and settles case, zeros and dotted tails.
    canonical = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
  } catch {
    return UNKNOWN_CLIENT;
  }
  const [head = '', tail] = canonical.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right];

  if (groups.slice(0, 5).every((group) => group === '0') && groups[5] === 'ffff') {
    return groups
      .slice(6)
      .map((group) => parseInt(group, 16))
      .flatMap((value) => [value >> 8, value & 255])
      .join('.');
  }
  return `${groups.slice(0, 4).join(':')}::/64`;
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
      headers: responseHeaders(origin, { 'Retry-After': String(MCP_BLOCK_SECONDS) }),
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
  headers: Headers,
  limiter: RateLimiter | undefined,
  openBlockStore: () => Promise<BlockStore> = () => caches.open(BLOCK_CACHE),
): Promise<Response | null> {
  if (!limiter) {
    console.error('mcp rate limit: MCP_RATE_LIMITER binding is missing; request not limited');
    return null;
  }

  const origin = headers.get('origin');
  // Cloudflare sets this header itself and overwrites any client value.
  const client = clientKey(headers.get('cf-connecting-ip'));
  const blockKey = `https://mcp-rate-limit.invalid/${encodeURIComponent(client)}`;

  let blocks: BlockStore | undefined;
  try {
    blocks = await openBlockStore();
    if (await blocks.match(blockKey)) return rateLimitedResponse(origin);
  } catch (error) {
    console.error('mcp rate limit: block lookup failed', error);
  }

  try {
    const { success } = await limiter.limit({ key: client });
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

/**
 * The limit as production applies it. `next dev` and `next start` have none:
 * they do not run in the Workers runtime, and OpenNext can hand them a local
 * stand-in binding that would throttle the end-to-end tests.
 */
export async function limitWorkerMcpRequest(headers: Headers): Promise<Response | null> {
  if (globalThis.navigator?.userAgent !== 'Cloudflare-Workers') return null;
  let limiter: RateLimiter | undefined;
  try {
    limiter = getCloudflareContext().env.MCP_RATE_LIMITER;
  } catch (error) {
    console.error('mcp rate limit: no Cloudflare context', error);
  }
  return limitMcpRequest(headers, limiter);
}
