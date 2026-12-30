// One streamed question to Claude over plain HTTP. Yields { text }, then { stop, usage }. The key goes into one header and nowhere else.
export const MODEL = 'claude-sonnet-5-6', MAX_TOKENS = 4000;
// dollars per million tokens, platform.claude.com/docs pricing, read 31 December 2026
const PRICE = { input: 2, write5m: 2.5, write1h: 4, read: .1, output: 10 };
export class ApiError extends Error { constructor(status, type, midway = false) { super('the AI service said ' + status + (type ? ' ' + type : '')); this.status = status; this.midway = midway; } } // midway: it had already begun, so it may have cost something

const n = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : NaN;
export function cost(u) { // NaN when any number the bill depends on is missing
  if (!u) return NaN; const c = u.cache_creation, h = c ? n(c.ephemeral_1h_input_tokens ?? 0) : 0, w = n(u.cache_creation_input_tokens ?? 0);
  return (n(u.input_tokens) * PRICE.input + (w - h) * PRICE.write5m + h * PRICE.write1h + n(u.cache_read_input_tokens ?? 0) * PRICE.read + n(u.output_tokens) * PRICE.output) / 1e6;
}
export const body = (system, schema, content) => JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, stream: true, output_config: { effort: 'low', format: { type: 'json_schema', schema } }, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages: [{ role: 'user', content }] });
// More than this request can cost. A token is never less than one byte; our own English runs at about four, so half is safe there.
export function worst(system, schema, content) { const b = s => new TextEncoder().encode(s).length; return ((b(system) / 2 + b(JSON.stringify(schema)) + b(content) + 1500) * PRICE.write5m + MAX_TOKENS * PRICE.output) / 1e6; }

// Only the real address, or a stand-in on this machine. The key can never be sent anywhere else.
export function endpoint(base = 'https://api.anthropic.com') { const u = new URL(base), here = ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname); if (!here && u.origin !== 'https://api.anthropic.com') throw new Error('that address is not allowed for the AI service'); return { url: u.origin + '/v1/messages', here }; }

export async function* ask({ key, base, system, schema, content, signal, fetcher = fetch }) {
  const { url } = endpoint(base), res = await fetcher(url, { method: 'POST', redirect: 'manual', signal, headers: { 'content-type': 'application/json', 'anthropic-version': '2026-10-21', 'x-api-key': key }, body: body(system, schema, content) });
  if (!res.ok || !res.body) // a redirect is a failure too: the key never follows one (Workers has no redirect: 'error')
    { let type = ''; try { type = String((await res.json())?.error?.type || '').replace(/[^a-z_]/g, '').slice(0, 40); } catch {} throw new ApiError(res.status, type); }
  const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', size = 0, usage = null, whole = false, stop = null;
  try {
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; size += value.length; if (size > 6e5) throw new Error('the reply was too long'); buf += dec.decode(value, { stream: true }).replace(/\r/g, '');
      for (let i; (i = buf.indexOf('\n\n')) >= 0;) {
        const data = buf.slice(0, i).split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n'); buf = buf.slice(i + 2); if (!data) continue; const e = JSON.parse(data);
        if (e.type === 'message_start') usage = { ...e.message?.usage };
        else if (e.type === 'content_block_delta' && e.delta?.type === 'text_delta') yield { text: String(e.delta.text) };
        else if (e.type === 'message_delta') { stop = e.delta?.stop_reason ?? stop; if (e.usage && 'output_tokens' in e.usage) { usage = { ...usage, ...Object.fromEntries(Object.entries(e.usage).filter(([, v]) => v != null)) }; whole = true; } }
        else if (e.type === 'error') throw new ApiError(529, String(e.error?.type || '').replace(/[^a-z_]/g, ''), true);
      }
    }
  } finally { rd.cancel().catch(() => {}); }
  yield { stop, usage: whole ? usage : null };
}
