/**
 * Ambient Worker bindings.
 *
 * Declared here rather than pulled from `wrangler types` for the same reason
 * `worker/index.ts` keeps its `env` as `unknown`: the generated half-megabyte
 * of runtime declarations is not worth carrying for a handful of names, and a
 * fresh clone must typecheck before `wrangler types` has ever run.
 *
 * Request-time reads go through OpenNext's `getCloudflareContext().env`. Bindings are not copied
 * onto `globalThis`.
 */
declare global {
  interface CloudflareEnv {
    MCP_RATE_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  }

  /** The one runtime type the handler's signature needs, with only the members it could use. */
  interface ExecutionContext {
    waitUntil(promise: Promise<unknown>): void;
    passThroughOnException(): void;
  }
}

export {};
