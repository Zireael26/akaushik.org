// Reads what a visitor sends, counting as it comes. The length they claim is never believed. Used by Node and by the Worker alike.
export class TooBig extends Error {}
export async function readBody(stream, limit, ms = 5000) {
  if (!stream) return ''; const rd = stream.getReader(), parts = []; let n = 0, clock; const late = new Promise((_, no) => { clock = setTimeout(() => no(new Error('the body came too slowly')), ms); });
  try { for (;;) { const { done, value } = await Promise.race([rd.read(), late]); if (done) break; n += value.byteLength; if (n > limit) throw new TooBig(); parts.push(value); } } catch (e) { rd.cancel().catch(() => {}); throw e; } finally { clearTimeout(clock); }
  const all = new Uint8Array(n); let i = 0; for (const p of parts) { all.set(p, i); i += p.byteLength; } return new TextDecoder('utf-8', { fatal: true }).decode(all);
}
