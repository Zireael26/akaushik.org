import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseConfigFileTextToJson } from 'typescript';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MCP_RATE_LIMITED_CODE, clientKey, limitMcpRequest } from './mcp-rate-limit';

const NOW = new Date('2026-12-30T00:00:00Z');

function mcpHeaders(ip = '203.0.113.7', extra: Record<string, string> = {}): Headers {
  return new Headers({ 'cf-connecting-ip': ip, ...extra });
}

/** Counts like the binding: refused calls are not added to the count. */
function countingLimiter(max: number) {
  const counts = new Map<string, number>();
  return {
    counts,
    limit: vi.fn(async ({ key }: { key: string }) => {
      const count = counts.get(key) ?? 0;
      if (count >= max) return { success: false };
      counts.set(key, count + 1);
      return { success: true };
    }),
  };
}

/** Honours max-age, which is what ends the block. */
function expiringStore() {
  const entries = new Map<string, number>();
  return {
    match: vi.fn(async (key: RequestInfo | URL) =>
      (entries.get(String(key)) ?? 0) > Date.now() ? new Response('blocked') : undefined,
    ),
    put: vi.fn(async (key: RequestInfo | URL, response: Response) => {
      const maxAge = /max-age=(\d+)/.exec(response.headers.get('cache-control') ?? '')?.[1];
      entries.set(String(key), Date.now() + Number(maxAge) * 1000);
    }),
  };
}

describe('MCP rate limit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('passes 60 requests, refuses the next, and lifts the block after 60 seconds', async () => {
    const limiter = countingLimiter(60);
    const store = expiringStore();
    const send = (ip?: string) => limitMcpRequest(mcpHeaders(ip), limiter, async () => store);

    for (let index = 0; index < 60; index += 1) expect(await send()).toBeNull();
    expect((await send())?.status).toBe(429);

    // The counter has room again, so only the block can refuse this one.
    limiter.counts.clear();
    vi.advanceTimersByTime(59_000);
    expect((await send())?.status).toBe(429);
    expect(limiter.limit).toHaveBeenCalledTimes(61);
    expect(await send('198.51.100.9')).toBeNull();

    vi.advanceTimersByTime(1_000);
    expect(await send()).toBeNull();
  });

  it('answers with a JSON-RPC error, Retry-After and the MCP headers', async () => {
    const send = (origin: string) =>
      limitMcpRequest(mcpHeaders(undefined, { origin }), countingLimiter(0), async () =>
        expiringStore(),
      );

    const response = await send('https://akaushik.org');
    expect(response?.headers.get('retry-after')).toBe('60');
    expect(response?.headers.get('cache-control')).toBe('no-store');
    expect(response?.headers.get('access-control-allow-origin')).toBe('https://akaushik.org');
    await expect(response?.json()).resolves.toMatchObject({
      jsonrpc: '2.0',
      id: null,
      error: { code: MCP_RATE_LIMITED_CODE },
    });

    const foreign = await send('https://evil.example');
    expect(foreign?.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('lets requests through and logs when the limiter is missing or fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = { limit: vi.fn().mockRejectedValue(new Error('down')) };

    expect(await limitMcpRequest(mcpHeaders(), undefined)).toBeNull();
    expect(await limitMcpRequest(mcpHeaders(), broken, async () => expiringStore())).toBeNull();
    expect(log).toHaveBeenCalledTimes(2);
  });

  it('still enforces the count when the block store is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const unavailable = async () => {
      throw new Error('no cache');
    };
    const response = await limitMcpRequest(mcpHeaders(), countingLimiter(0), unavailable);
    expect(response?.status).toBe(429);
  });

  it('gives rotating addresses in one /64 a single allowance and a single block', async () => {
    const limiter = countingLimiter(2);
    const store = expiringStore();
    const send = (ip: string) => limitMcpRequest(mcpHeaders(ip), limiter, async () => store);

    expect(await send('2001:db8:1:2::1')).toBeNull();
    expect(await send('2001:db8:1:2:aaaa::2')).toBeNull();
    expect((await send('2001:db8:1:2:ffff:1:2:3'))?.status).toBe(429);
    limiter.counts.clear();
    expect((await send('2001:db8:1:2::4'))?.status).toBe(429);
    expect(await send('2001:db8:1:3::1')).toBeNull();
  });

  it('does not let a request without an address dodge the limit', async () => {
    const limiter = countingLimiter(1);
    const store = expiringStore();
    const send = (headers: Headers) => limitMcpRequest(headers, limiter, async () => store);

    expect(await send(new Headers())).toBeNull();
    expect((await send(new Headers()))?.status).toBe(429);
    expect((await send(mcpHeaders('not-an-address')))?.status).toBe(429);
  });

  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['::FFFF:cb00:7107', '203.0.113.7'],
    ['2001:0DB8:0001:0002:0003:0004:0005:0006', '2001:db8:1:2::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['2001:db8:1:2:3:4:5::', '2001:db8:1:2::/64'],
    ['::1', '0:0:0:0::/64'],
    ['', 'unknown'],
    ['fe80::1%eth0', 'unknown'],
    ['203.0.113.7, 198.51.100.9', 'unknown'],
  ])('keys %s as %s', (address, key) => {
    expect(clientKey(address)).toBe(key);
  });
});

describe('wrangler.jsonc rate limit binding', () => {
  const configPath = path.resolve(__dirname, '../wrangler.jsonc');
  const { config } = parseConfigFileTextToJson(configPath, readFileSync(configPath, 'utf8'));

  it('allows 60 requests per 60 seconds in every environment', () => {
    for (const env of [config, config.env.preview, config.env.production]) {
      expect(env.ratelimits).toEqual([
        {
          name: 'MCP_RATE_LIMITER',
          namespace_id: expect.stringMatching(/^\d+$/),
          simple: { limit: 60, period: 60 },
        },
      ]);
    }
  });

  it('does not let preview traffic spend the production allowance', () => {
    const { preview, production } = config.env;
    expect(preview.ratelimits[0].namespace_id).not.toBe(production.ratelimits[0].namespace_id);
  });
});
