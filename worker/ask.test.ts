import { describe, expect, it, vi } from 'vitest';
import { createAsk } from '../sand/server/ask.js';
import { Ledger } from '../sand/server/ledger.js';
import { answerAsk, AskLedger, isAskPath, type AskEnv } from './ask';

const SITE = 'https://akaushik.org';
const REPLY = {
  kind: 'general',
  sources: [],
  answer: 'A fan moves air over your skin. That is why it feels cooler.',
  sure: 'sure',
  why: 'Everyday physics',
  ground: 'sky',
  parts: [{ kind: 'box', size: [1, 1, 1], at: [0, 0.5, 0], color: 'marigold' }],
  moves: [],
};

/** An answer that had to read the whole instruction again: about three cents. */
const COLD = { input_tokens: 500, cache_creation_input_tokens: 10_800 };
const COLD_USD = (500 * 2 + 10_800 * 2.5 + 200 * 10) / 1e6;

function events(reply: object, usage: object = { input_tokens: 100 }): Response {
  const lines = [
    { type: 'message_start', message: { usage: { ...usage, output_tokens: 1 } } },
    { type: 'content_block_delta', delta: { type: 'text_delta', text: JSON.stringify(reply) } },
    { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 200 } },
  ];
  return new Response(lines.map((line) => `data: ${JSON.stringify(line)}\n\n`).join(''));
}

/** The Worker's surroundings, made up: one ledger object, its storage, and a stand-in for the AI service. */
function setup(over: Partial<AskEnv> = {}) {
  const kept = new Map<string, unknown>();
  const env: AskEnv = { ASK_AI_ENABLED: 'true', ASK_ORIGINS: SITE, ANTHROPIC_API_KEY: 'made-up', ...over };
  const ledger = new AskLedger(
    {
      storage: {
        get: async (key) => structuredClone(kept.get(key)),
        put: async (key, value) => void kept.set(key, structuredClone(value)),
      },
    },
    env,
  );
  if (!('ASK_LEDGER' in over)) {
    env.ASK_LEDGER = {
      idFromName: (name) => name,
      get: () => ({ fetch: (url, init) => ledger.fetch(new Request(url, init)) }),
    };
  }
  const service = vi.fn(async () => events(REPLY));
  const work: Promise<unknown>[] = [];
  const send = async (init: RequestInit = {}, from: string | null = SITE, address = '203.0.113.7') => {
    const headers = new Headers({ 'content-type': 'application/json', 'cf-connecting-ip': address });
    if (from) headers.set('origin', from);
    const request = new Request(`${SITE}/api/ask`, { headers, ...init });
    const response = await answerAsk(request, env, { waitUntil: (p) => void work.push(p) }, service as unknown as typeof fetch);
    const text = await response.text();
    await Promise.all(work);
    return { status: response.status, text };
  };
  const ask = (from?: string | null, address?: string) =>
    send({ method: 'POST', body: JSON.stringify({ question: 'How does a fan cool me?' }) }, from, address);
  return { send, ask, service, kept, env };
}

describe('/api/ask', () => {
  it('is only that address', () => {
    expect(isAskPath('/api/ask')).toBe(true);
    expect(isAskPath('/api/asked')).toBe(false);
  });

  it.each<[why: string, over: Partial<AskEnv>]>([
    ['the switch is missing', { ASK_AI_ENABLED: undefined }],
    ...['', 'false', 'on', '1', 'True', ' true'].map((said) => [`the switch says "${said}"`, { ASK_AI_ENABLED: said }] as [string, Partial<AskEnv>]),
    ['there is no key', { ANTHROPIC_API_KEY: undefined }],
    ['there is no ledger', { ASK_LEDGER: undefined }],
  ])('is off when %s, and calls nobody', async (_why, over) => {
    const { send, ask, service } = setup(over);
    expect(JSON.parse((await send()).text)).toEqual({ on: false, left: false });
    expect((await ask()).text).not.toContain('skin');
    expect(service).not.toHaveBeenCalled();
  });

  it('stops the next call as soon as the switch changes, and keeps the money already counted', async () => {
    const { send, ask, service, kept, env } = setup();
    await ask();
    const before = structuredClone(kept.get('day'));
    env.ASK_AI_ENABLED = 'false';
    expect((await ask()).status).toBe(503);
    expect(JSON.parse((await send()).text)).toEqual({ on: false, left: false });
    expect(service).toHaveBeenCalledOnce();
    expect(kept.get('day')).toEqual(before);
  });

  it('streams an answer and writes down what it cost, without the question or the address', async () => {
    const { send, ask, service, kept } = setup();
    expect(JSON.parse((await send()).text)).toEqual({ on: true, left: true });
    const { status, text } = await ask();
    expect(status).toBe(200);
    expect(text).toContain('A fan moves air');
    expect(service).toHaveBeenCalledOnce();
    const day = kept.get('day') as { usd: number; held: object };
    expect(day.usd).toBeGreaterThan(0);
    expect(day.usd).toBeLessThan(0.01);
    expect(day.held).toEqual({});
    expect(JSON.stringify(day)).not.toMatch(/fan|203\.0\.113/);
  });

  it.each<[why: string, over: Partial<AskEnv>]>([
    ['the ledger is missing', { ASK_LEDGER: undefined }],
    ['the origins are missing', { ASK_ORIGINS: undefined }],
    ['an origin makes no sense', { ASK_ORIGINS: 'akaushik.org' }],
  ])('says "off" in the usual way when %s', async (_why, over) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { send, ask, service } = setup(over);
    const { status, text } = await ask();
    expect(status).toBe(503);
    expect(text.endsWith('\n')).toBe(true);
    expect(JSON.parse(text)).toMatchObject({ t: 'end', no: 'off' });
    expect(JSON.parse((await send()).text)).toEqual({ on: false, left: false });
    expect(service).not.toHaveBeenCalled();
  });

  it('stops the AI when the answer can no longer be delivered', async () => {
    const signals: AbortSignal[] = [];
    const fetcher = (async (_url: string, init: RequestInit) => {
      signals.push(init.signal!);
      return events(REPLY);
    }) as unknown as typeof fetch;
    const enqueue = vi.spyOn(ReadableStreamDefaultController.prototype, 'enqueue').mockImplementation(() => {
      throw new TypeError('the stream is closed');
    });
    const work: Promise<unknown>[] = [];
    const answer = createAsk({
      ledger: { reserve: async () => ({ id: 'a', day: 'd', usd: 0.1 }), settle: async () => {}, open: async () => true },
      key: 'made-up',
      base: undefined,
      origins: SITE,
      on: () => true,
      fetcher,
    });
    const headers = { 'content-type': 'application/json', origin: SITE };
    // the reply's own stream is read with the real method: only the visitor's side is broken
    try {
      await answer(new Request(`${SITE}/api/ask`, { method: 'POST', headers, body: JSON.stringify({ question: 'why' }) }), {
        address: '203.0.113.7',
        wait: (job: Promise<unknown>) => void work.push(job),
      } as never);
      await Promise.all(work);
    } finally {
      enqueue.mockRestore();
    }
    expect(signals[0]?.aborted).toBe(true);
  });

  it('never lets a wrong bill give money back, not even past midnight', async () => {
    const kept = new Map<string, unknown>();
    let now = Date.UTC(2027, 0, 1, 23, 59, 59);
    const book = new Ledger({ get: async (k: string) => kept.get(k), put: async (k: string, v: unknown) => void kept.set(k, v) }, { usd: 3 }, () => now);
    const ticket = await book.reserve('203.0.113.7', 0.1);
    now += 5000;
    await book.settle(ticket, -5);
    expect((kept.get('day') as { usd: number }).usd).toBeCloseTo(0.1);
  });

  it('refuses another site, and a post with no origin', async () => {
    const { ask, service } = setup();
    expect((await ask('https://example.com')).status).toBe(403);
    expect((await ask(null)).status).toBe(403);
    expect(service).not.toHaveBeenCalled();
  });

  it('stops when the day has no money left', async () => {
    const { ask, service } = setup({ ASK_DAILY_USD: '0.001' });
    expect((await ask()).status).toBe(503);
    expect(service).not.toHaveBeenCalled();
  });

  it('slows one visitor down, and not the next one', async () => {
    const { ask } = setup();
    for (let i = 0; i < 8; i += 1) expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(429);
    expect((await ask(SITE, '203.0.113.8')).status).toBe(200);
  });

  it('gives one address fifteen dear answers in a row on a three dollar day', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 0, 1, 6) });
    try {
      const { ask, service, kept } = setup({ ASK_DAILY_USD: '3' });
      service.mockImplementation(async () => events(REPLY, COLD));
      for (let i = 0; i < 15; i += 1) {
        expect((await ask()).status, `answer ${i + 1}`).toBe(200);
        vi.advanceTimersByTime(20_000);
      }
      const day = kept.get('day') as { usd: number; held: object };
      expect(day.usd).toBeCloseTo(15 * 0.03, 1);
      expect(day.held).toEqual({});
    } finally {
      vi.useRealTimers();
    }
  });

  it('never spends more than the day has, with many addresses at once', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 0, 1, 6) });
    try {
      const { ask, service, kept } = setup({ ASK_DAILY_USD: '3' });
      service.mockImplementation(async () => events(REPLY, COLD));
      const seen: number[] = [];
      for (let round = 0; round < 30; round += 1) {
        const crowd = Array.from({ length: 20 }, (_, i) => ask(SITE, `198.51.${round}.${i}`));
        seen.push(...(await Promise.all(crowd)).map(({ status }) => status));
        vi.advanceTimersByTime(1000);
      }
      const spent = (kept.get('day') as { usd: number }).usd;
      expect(spent).toBeLessThanOrEqual(3);
      expect(spent).toBeGreaterThan(2.8);
      // every call that was paid for is in the book, and the last ones were all turned away
      expect(service.mock.calls.length * COLD_USD).toBeCloseTo(spent, 5);
      expect(seen.filter((status) => status === 200)).toHaveLength(service.mock.calls.length);
      expect(new Set(seen.slice(-20))).toEqual(new Set([503]));
    } finally {
      vi.useRealTimers();
    }
  });

  it('counts a hold against a visitor only while an answer can still come, and against the day for good', async () => {
    const kept = new Map<string, unknown>();
    let now = Date.UTC(2027, 0, 1, 6);
    const book = new Ledger({ get: async (k: string) => kept.get(k), put: async (k: string, v: unknown) => void kept.set(k, v) }, { usd: 3 }, () => now);
    // answers that vanished without ever sending a bill
    for (let i = 0; i < 12; i += 1) {
      expect(await book.reserve('203.0.113.7', 0.1), `question ${i + 1}`).toMatchObject({ usd: 0.1 });
      now += 61_000;
    }
    expect((await book.report()).usd).toBeCloseTo(1.2);
    // a settled one gives back what it did not use at once
    const ticket = await book.reserve('203.0.113.8', 0.5);
    expect(await book.reserve('203.0.113.8', 0.5)).toEqual({ no: 'daily' });
    await book.settle(ticket, 0.01);
    expect(await book.reserve('203.0.113.8', 0.5)).toMatchObject({ usd: 0.5 });
  });

  it('answers two at a time for one address, and sixty in a day', async () => {
    const kept = new Map<string, unknown>();
    let now = Date.UTC(2027, 0, 1, 6);
    const book = new Ledger({ get: async (k: string) => kept.get(k), put: async (k: string, v: unknown) => void kept.set(k, v) }, { usd: 3 }, () => now);
    const [first, second] = [await book.reserve('203.0.113.7', 0.07), await book.reserve('203.0.113.7', 0.07)];
    expect([first, second].every((ticket) => ticket.id)).toBe(true);
    expect(await book.reserve('203.0.113.7', 0.07)).toEqual({ no: 'two' });
    expect(await book.reserve('203.0.113.8', 0.07)).toHaveProperty('id');
    // one done, one more may start
    await book.settle(first, 0.003);
    const third = await book.reserve('203.0.113.7', 0.07);
    expect(third).toHaveProperty('id');
    await book.settle(second, 0.003);
    await book.settle(third, 0.003);
    for (let i = 3; i < 60; i += 1) {
      now += 10_000;
      const ticket = await book.reserve('203.0.113.7', 0.07);
      expect(ticket, `question ${i + 1}`).toHaveProperty('id');
      await book.settle(ticket, 0.003);
    }
    now += 10_000;
    expect(await book.reserve('203.0.113.7', 0.07)).toEqual({ no: 'daily' });
  });

  it('asks search engines to stay away on a preview, and only there', async () => {
    const env = { ASK_ORIGINS: 'https://beta.akaushik.org' };
    const none = { waitUntil: () => {} };
    const at = async (site: string, init?: RequestInit) => (await answerAsk(new Request(`${site}/api/ask`, init), env, none)).headers;
    for (const init of [undefined, { method: 'POST', body: '{}' }]) {
      const preview = await at('https://beta.akaushik.org', init);
      expect(preview.get('x-robots-tag')).toBe('noindex, nofollow, noarchive');
      expect(preview.get('x-content-type-options')).toBe('nosniff');
      expect((await at(SITE, init)).get('x-robots-tag')).toBeNull();
    }
  });

  it('ends one visitor at a fifth of the day, and says so', async () => {
    const { ask, service } = setup({ ASK_DAILY_USD: '3' });
    service.mockImplementation(async () => events(REPLY, { input_tokens: 300_000 }));
    expect((await ask()).status).toBe(200);
    const { status, text } = await ask();
    expect(status).toBe(429);
    expect(JSON.parse(text)).toMatchObject({ t: 'end', no: 'daily' });
    expect((await ask(SITE, '203.0.113.8')).status).toBe(200);
  });

  it('charges the full amount set aside when the cost never arrives', async () => {
    const { ask, service, kept } = setup();
    service.mockResolvedValue(new Response('data: {"type":"message_start","message":{}}\n\n'));
    await ask();
    expect((kept.get('day') as { usd: number }).usd).toBeGreaterThan(0.01);
  });

  it('is off when the ledger cannot be reached', async () => {
    const { ask, service, env } = setup();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    env.ASK_LEDGER = { idFromName: (name) => name, get: () => ({ fetch: async () => new Response(null, { status: 500 }) }) };
    expect((await ask()).status).toBe(503);
    expect(service).not.toHaveBeenCalled();
  });
});
