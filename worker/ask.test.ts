import { describe, expect, it, vi } from 'vitest';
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

function events(reply: object): Response {
  const lines = [
    { type: 'message_start', message: { usage: { input_tokens: 100, output_tokens: 1 } } },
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
    for (let i = 0; i < 4; i += 1) expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(429);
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
