import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseConfigFileTextToJson } from 'typescript';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MCP_RATE_LIMITED_CODE, isMcpPath, limitMcpRequest } from './mcp-rate-limit';

const NOW = new Date('2026-12-30T00:00:00Z');

function mcpRequest(ip = '203.0.113.7', headers: Record<string, string> = {}): Request {
  return new Request('https://akaushik.org/api/mcp', {
    method: 'POST',
    headers: { 'cf-connecting-ip': ip, ...headers },
  });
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
    const send = (ip?: string) => limitMcpRequest(mcpRequest(ip), limiter, async () => store);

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
      limitMcpRequest(mcpRequest(undefined, { origin }), countingLimiter(0), async () =>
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

    expect(await limitMcpRequest(mcpRequest(), undefined)).toBeNull();
    expect(await limitMcpRequest(mcpRequest(), broken, async () => expiringStore())).toBeNull();
    expect(log).toHaveBeenCalledTimes(2);
  });

  it('still enforces the count when the block store is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const unavailable = async () => {
      throw new Error('no cache');
    };
    const response = await limitMcpRequest(mcpRequest(), countingLimiter(0), unavailable);
    expect(response?.status).toBe(429);
  });

  it('matches every spelling of the path that Next routes to the handler', () => {
    for (const pathname of ['/api/mcp', '/api/mcp/', '/api/%6dcp', '/%61pi/mcp']) {
      expect(isMcpPath(pathname), pathname).toBe(true);
    }
    for (const pathname of ['/', '/api/mcp.json', '/api/docs', '/api/%E0%A4%A']) {
      expect(isMcpPath(pathname), pathname).toBe(false);
    }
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
