/**
 * POST /api/ask, answered here and never by Next.
 *
 * The answering code is the sand's own (`sand/server`). This file
 * gives it what Cloudflare has: a Durable Object that keeps the day's spending and each visitor's
 * count, the visitor's address, and settings from wrangler.jsonc.
 *
 * It is off unless ASK_AI_ENABLED is exactly "true" and the key exists. While it is off no question
 * is read, nothing is sent anywhere, and the front page uses its own word list.
 */
import { createAsk } from '../sand/server/ask.js';
import { Ledger } from '../sand/server/ledger.js';
import { hidePreview } from '../lib/agent-proxy';

type Stored = { get(key: string): Promise<unknown>; put(key: string, value: unknown): Promise<void> };
type Stub = { fetch(url: string, init: { method: string; body: string }): Promise<Response> };

export type AskEnv = {
  ASK_AI_ENABLED?: string;
  /** Sites allowed to ask, with commas between them. */
  ASK_ORIGINS?: string;
  /** Dollars a day for everyone together. */
  ASK_DAILY_USD?: string;
  /** A stand-in for tests. The answering code accepts only an address on this machine. */
  ASK_AI_BASE?: string;
  ANTHROPIC_API_KEY?: string;
  ASK_LEDGER?: { idFromName(name: string): unknown; get(id: unknown): Stub };
};


const STEPS = ['reserve', 'settle', 'open'] as const;
type Step = (typeof STEPS)[number];

/** One object for the whole site, so two questions can never spend the same cent. */
export class AskLedger {
  readonly #ledger: Ledger;

  constructor(state: { storage: Stored }, env: AskEnv) {
    this.#ledger = new Ledger(state.storage, { usd: env.ASK_DAILY_USD === undefined ? 3 : Number(env.ASK_DAILY_USD || NaN) });
  }

  async fetch(request: Request): Promise<Response> {
    const { step, args } = (await request.json()) as { step: Step; args: never[] };
    if (!STEPS.includes(step)) return new Response(null, { status: 400 });
    const run = this.#ledger[step].bind(this.#ledger) as (...input: never[]) => Promise<unknown>;
    return Response.json({ value: (await run(...args)) ?? null });
  }
}

/** The same three calls, made from the Worker. A failed call throws, and the answering code treats that as "off". */
function ledgerAt(stub: Stub) {
  const call =
    (step: Step) =>
    async (...args: unknown[]) => {
      // JSON has no NaN. An unknown cost arrives as null, and the ledger then charges all it set aside.
      const response = await stub.fetch('https://ledger/', { method: 'POST', body: JSON.stringify({ step, args }) });
      if (!response.ok) throw new Error(`ledger answered ${response.status}`);
      return ((await response.json()) as { value: unknown }).value;
    };
  return { reserve: call('reserve'), settle: call('settle'), open: call('open') };
}

export function isAskPath(pathname: string): boolean {
  return pathname === '/api/ask' || pathname === '/api/ask/';
}

/** Not set up here: the same words, and the same shape, as when it is switched off. */
function closed(request: Request): Response {
  const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  if (request.method === 'GET') return Response.json({ on: false, left: false }, { headers });
  const line = JSON.stringify({ t: 'end', kind: 'none', no: 'off', say: 'The AI is not switched on here.' });
  return new Response(`${line}\n`, { status: 503, headers: { ...headers, 'content-type': 'application/x-ndjson' } });
}

type Answering = [request: Request, env: AskEnv, ctx: { waitUntil(work: Promise<unknown>): void }, fetcher?: typeof fetch];

/** The answer, marked "do not index" on a preview like everything else there. */
export async function answerAsk(...about: Answering): Promise<Response> {
  return hidePreview(await answered(...about), new URL(about[0].url).host);
}

async function answered(...[request, env, ctx, fetcher = (...input) => fetch(...input)]: Answering): Promise<Response> {
  const store = env.ASK_LEDGER;
  if (!store || !env.ASK_ORIGINS) return closed(request);
  let answer: ReturnType<typeof createAsk>;
  try {
    answer = createAsk({
      ledger: ledgerAt(store.get(store.idFromName('site'))),
      key: env.ANTHROPIC_API_KEY,
      origins: env.ASK_ORIGINS,
      on: () => env.ASK_AI_ENABLED === 'true',
      base: env.ASK_AI_BASE || undefined,
      fetcher,
      // how it went, how long it took and what it cost; never the question or the visitor
      log: console.log,
    });
  } catch (error) {
    // a setting that makes no sense, such as an origin that is not one
    console.error(`ask: ${(error as Error).message}`);
    return closed(request);
  }
  const visitor = {
    address: request.headers.get('cf-connecting-ip') ?? 'unknown',
    // a list, because the answering code is plain JavaScript and its types say "no arguments"
    wait: (...work: Promise<unknown>[]) => work.forEach((job) => ctx.waitUntil(job)),
  };
  return answer(request, visitor);
}
