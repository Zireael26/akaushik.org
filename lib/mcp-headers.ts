import { AGENT_DISCOVERY_LINK_HEADER } from './agent-discovery';
import { CANONICAL_ORIGIN } from './canonical';

/**
 * Response headers for `/api/mcp`, shared by the MCP handler and the Worker's
 * rate limiter. Kept apart from `mcp-http.ts` so the Worker entry does not
 * bundle the content corpus a second time just to send a 429.
 */
export function mcpResponseHeaders(origin: string | null, extra?: Record<string, string>): Headers {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    Link: AGENT_DISCOVERY_LINK_HEADER,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    Vary: 'Origin, Accept',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'index, follow',
    ...extra,
  });
  if (process.env.NODE_ENV === 'production') {
    headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }
  if (origin === CANONICAL_ORIGIN) {
    headers.set('Access-Control-Allow-Origin', CANONICAL_ORIGIN);
  }
  return headers;
}
