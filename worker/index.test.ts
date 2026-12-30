import { beforeEach, describe, expect, it, vi } from 'vitest';

const next = vi.hoisted(() => ({ fetch: vi.fn() }));
// The generated worker exists only after `pnpm cf:build`.
vi.mock('../.open-next/worker.js', () => ({ default: next }));

import worker from './index';

const blocks = { match: vi.fn(async () => undefined), put: vi.fn(async () => undefined) };

function send(pathname: string, success: boolean) {
  const limiter = { limit: vi.fn(async () => ({ success })) };
  const request = new Request(`https://akaushik.org${pathname}`, {
    headers: { 'cf-connecting-ip': '203.0.113.7' },
  });
  return { limiter, response: worker.fetch(request, { MCP_RATE_LIMITER: limiter }, {}) };
}

describe('Worker MCP rate limit wiring', () => {
  beforeEach(() => {
    next.fetch.mockReset().mockImplementation(async () => new Response('app'));
    vi.stubGlobal('caches', { open: async () => blocks });
  });

  it('refuses a limited request before Next runs, however the path is spelled', async () => {
    for (const pathname of ['/api/mcp', '/api/%6dcp']) {
      const { limiter, response } = send(pathname, false);
      expect((await response).status, pathname).toBe(429);
      expect(limiter.limit).toHaveBeenCalledWith({ key: '203.0.113.7' });
    }
    expect(next.fetch).not.toHaveBeenCalled();
  });

  it('forwards an allowed MCP request', async () => {
    expect(await (await send('/api/mcp', true).response).text()).toBe('app');
  });

  it('never limits other paths', async () => {
    const { limiter, response } = send('/api/docs', false);
    expect((await response).status).toBe(200);
    expect(limiter.limit).not.toHaveBeenCalled();
  });
});
