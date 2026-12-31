// The page's side of /api/ask. Nothing here runs until the visitor has said yes.
let seen = null, when = 0;
// is there an AI to ask, and money left for today? No server, or an old one, simply means no.
export async function status() { if (seen && Date.now() - when < 6e4) return seen; try { const r = await fetch('/api/ask', { cache: 'no-store', signal: AbortSignal.timeout?.(4000) }), j = r.ok ? await r.json() : {}; seen = { on: j.on === true, left: j.left === true }; } catch { seen = { on: false, left: false }; } when = Date.now(); return seen; }
const none = say => ({ kind: 'none', say });
export async function askAI(question, earlier, signal, words) {
  try {
    const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, earlier }), signal }), rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) { const { done, value } = await rd.read(); buf += value ? dec.decode(value, { stream: true }) : ''; for (let i; (i = buf.indexOf('\n')) >= 0;) { const e = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); if (e.t === 'words' && typeof e.v === 'string') words(e.v, !!e.all); if (e.t === 'end') { if (['off', 'cap'].includes(e.no)) when = 0; return { ...e, say: e.say || 'That answer broke on the way. Ask it again.' }; } } if (done) return none('That answer broke on the way. Ask it again.'); }
  } catch { return none('I could not reach the AI. Try again in a moment.'); }
}
