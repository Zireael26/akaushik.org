// /api/ask. GET says whether the AI can be asked. POST takes a question and answers in lines of JSON:
//   { t: 'words', v }  the next words          { t: 'end', kind, sure, why, cites, recipe }  how it ended
// Plain Request and Response, so the same file runs in Node and on Cloudflare Workers.
import { ask, cost, worst, endpoint, ApiError } from './claude.js';
import { SYSTEM, SCHEMA, KIND, SURE } from './prompt.js';
import { SOURCES, link } from './sources.js';
import { readBody, TooBig } from './body.js';
import { check, plainText, MAX } from '../js/recipe.js';

export const ASK = { question: 240, turns: 3, body: 6000, ms: 30000, answer: 600 };
const own = id => Object.hasOwn(SOURCES, id);
// answers we never leave to a model
const FIXED = {
  missing: 'That is not on record here, so I won’t guess. Abhishek can tell you.', private: 'That is private, so the sheet stays on.', refuse: 'Not that one. Ask me for something kinder and I will build it.',
  care: 'I am sorry it is this heavy. I am only a page of sand, and you deserve a person. If you are in danger, call your local emergency number now. If not, call a helpline near you, or someone you trust, and tell them what you told me.',
};
const SAY = { off: 'The AI is not switched on here.', cap: 'The AI has used up its budget for today. It is back tomorrow.', two: 'Two questions from your connection are still being answered. Ask again when one is done.', daily: 'That is all the AI questions for today from your connection. It is back tomorrow.', busy: 'The AI is busy just now. Try again in a minute.', slow: 'The AI took too long, so I stopped it.', broken: 'That answer broke on the way. Ask it again.', bad: 'That question did not arrive in one piece.' };

const digits = s => s.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966), counts = s => (digits(s).match(/\d+(?:[.,]\d+)*/g) || []).map(x => x.replace(/,/g, ''));
const RUDE = /\b(?:f+u+c+k\w*|motherf\w*|c+u+n+t+s?|n+i+g+g+\w+|f+a+g+g?o?t?s?|wh+o+r+e+s?|sluts?|madar?chod\w*|behenchod\w*|bhenchod\w*|chutiy\w*|bhosd\w*|randi)\b/iu;
const THEIRS = /abhishek|kaushik|अभिषेक|कौशिक|vericite|effisite|clusterbid|curat\.money|onneev/i, INSIDE = /kubernetes|\bk8s\b|sandbox|orchestrat|\b(?:llm|gpt|gemini|claude|openai|anthropic|llama|aws|gcp|cloudflare|docker|redis|postgres\w*|latency|tokens?)\b|micro-?services?/i;

const tidyType = s => s.replace(/\s*[—–]\s*(?=\p{L})/gu, ', ').replace(/(?<=[\p{L}\p{N}])'/gu, '’').replace(/"([^"]*)"/g, '“$1”');
// Reads the reply as it grows. Kind and sources arrive first; words are let go only after they pass.
export class Reader {
  constructor() { this.raw = ''; this.shown = ''; this.kind = null; this.cites = []; this.full = false; }
  add(t) {
    this.raw += t; if (this.kind === null) { const m = this.raw.match(/^\s*\{\s*"kind"\s*:\s*"(\w+)"\s*,\s*"sources"\s*:\s*\[([^\]]*)\]\s*,\s*"answer"\s*:\s*"/); if (!m) return ''; this.from = m[0].length; let ids = []; try { ids = JSON.parse('[' + m[2] + ']'); } catch {} this.decide(m[1], ids); }
    if (this.full || this.fixed) return ''; const s = this.raw.slice(this.from), q = s.match(/^(?:[^"\\]|\\.)*"/s); this.full = !!q; let part = q ? q[0].slice(0, -1) : s.replace(/\\(?:u[0-9a-f]{0,3})?$/i, ''); let text; try { text = JSON.parse('"' + part.replace(/[\ud800-\udbff]$/, '').replace(/[\u0000-\u001f]/g, ' ') + '"'); } catch { return ''; }
    return this.pass(text, this.full);
  }
  decide(kind, ids) { this.cites = [...new Set(Array.isArray(ids) ? ids.filter(x => typeof x === 'string' && own(x)) : [])].slice(0, 4); this.kind = KIND.includes(kind) ? kind : 'refuse'; if (this.kind === 'owner' && !this.cites.length) this.kind = 'missing'; if (this.kind === 'general' && this.cites.length) this.kind = 'owner'; if (this.kind !== 'owner') this.cites = []; if (this.kind === 'missing' || this.kind === 'private' || this.kind === 'care') this.stop(this.kind); }
  stop(kind) { this.kind = kind; this.cites = []; this.fixed = FIXED[kind]; }
  // what may be shown now: whole words, or whole sentences when it is about a real person's work
  pass(text, done) {
    text = plainText(text + (done ? '' : '\u2060x'), 4000).replace(/ ?x$/, m => done ? m : ''); const cut = done ? text.length : this.kind === 'owner' ? Math.max(0, ...[...text.matchAll(/[.!?।](?=\s)/g)].map(m => m.index + 1)) : Math.max(0, text.lastIndexOf(' ')), shown = text.slice(0, Math.min(cut, ASK.answer)); let ok = shown;
    ok = tidyType(ok); if (RUDE.test(ok)) { this.stop('refuse'); return ''; }
    if (this.kind === 'owner') { const src = this.cites.map(id => SOURCES[id]).join(' '), have = new Set(counts(src)); if (this.cites.includes('bluehost') && INSIDE.test(ok)) { this.stop('private'); return ''; }
      const links = ok.match(/[\w.+-]+@[\w-]+\.\w+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|ai|org|net|in|io|money|dev|co)\b/gi) || []; if (counts(ok).some(x => !have.has(x)) || links.some(l => !src.toLowerCase().includes(l.toLowerCase()))) { this.stop('missing'); return ''; } }
    else if (THEIRS.test(ok)) { this.stop(this.kind === 'refuse' ? 'refuse' : 'missing'); return ''; } // a claim about them with nothing behind it
    if (ok.length <= this.shown.length || !ok.startsWith(this.shown)) return ''; const out = ok.slice(this.shown.length); this.shown = ok; return out;
  }
  // the end of the reply: everything after the words
  finish(whole) {
    let j = null; try { j = JSON.parse(this.raw); } catch {} if (!j && whole) return null;
    if (!j) { const at = this.raw.indexOf('"parts"'), parts = []; if (at > 0) { let d = 0, a = -1, str = false; for (let i = this.raw.indexOf('[', at) + 1; i > 0 && i < this.raw.length; i++) { const c = this.raw[i]; if (str) { if (c === '\\') i++; else if (c === '"') str = false; } else if (c === '"') str = true; else if (c === '{') { if (!d++) a = i; } else if (c === '}') { if (!--d) try { parts.push(JSON.parse(this.raw.slice(a, i + 1))); } catch {} } else if (c === ']' && !d) break; } } if (!this.full || parts.length < 6) return null; const g = this.raw.match(/"ground"\s*:\s*"(\w+)"/); j = { ground: g?.[1], parts, moves: [], sure: this.raw.match(/"sure"\s*:\s*"(\w+)"/)?.[1], cut: true }; }
    let more = ''; if (this.kind === null) { this.decide(j.kind, j.sources); if (!this.fixed && typeof j.answer === 'string') { this.full = true; more = this.pass(j.answer, true); } }
    if (!this.fixed && !this.shown) return null; const build = this.kind === 'general' || this.kind === 'owner';
    return { more, recipe: build ? check(j) : null, sure: SURE.includes(j.sure) ? j.sure : 'doubtful', why: build && !RUDE.test(j.why) && !(this.kind === 'general' && THEIRS.test(j.why)) ? plainText(j.why, 140) : '' };
  }
}

const tidy = b => { // the visitor's side of the conversation: a question and at most three earlier turns, all of it untrusted
  const question = plainText(b?.question, ASK.question + 1); if (!question || question.length > ASK.question) return null;
  const earlier = (Array.isArray(b.earlier) ? b.earlier : []).slice(-ASK.turns).map(t => ({ asked: plainText(t?.asked, ASK.question), answered: plainText(t?.answered, ASK.answer) })).filter(t => t.asked && t.answered); return JSON.stringify({ earlier, question });
};
export const network = a => { a = String(a || '?').replace(/^::ffff:(?=\d+\.)/i, ''); if (!a.includes(':')) return a; const [l, r = ''] = a.split('::'), L = l.split(':').filter(Boolean), R = r.split(':').filter(Boolean); return [...L, ...Array(Math.max(0, 8 - L.length - R.length)).fill('0'), ...R].slice(0, 4).map(x => x.replace(/^0+(?=.)/, '').toLowerCase()).join(':'); }; // one home, one /64

// Who may talk to this server. The list comes from configuration and is never read from the request: a hostile name that
// points at this machine (DNS rebinding) sends its own Host and its own Origin, so comparing those two proves nothing.
export function guard(list) {
  const origins = new Set((Array.isArray(list) ? list : String(list || '').split(',')).map(s => s.trim()).filter(Boolean).map(s => { const u = new URL(s), here = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname); if (u.origin === 'null' || u.origin !== s.replace(/\/$/, '') || (u.protocol !== 'https:' && !(here && u.protocol === 'http:'))) throw new Error('not an origin this server can trust: ' + s); return u.origin; })), hosts = new Set([...origins].map(o => new URL(o).host));
  if (!origins.size) throw new Error('no allowed origins are set'); return { host: h => typeof h === 'string' && hosts.has(h.toLowerCase()), origin: o => typeof o === 'string' && origins.has(o) };
}

// on() is asked at every request, so one setting switches the AI off at once
export function createAsk({ ledger, key, origins, on = () => false, base, fetcher, log = () => {}, ms = ASK.ms, now = () => Date.now() }) {
  const may = guard(origins), at = endpoint(base), H = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }, no = (why, status, extra) => new Response(JSON.stringify({ t: 'end', kind: 'none', no: why, say: SAY[why] || extra }) + '\n', { status, headers: { ...H, 'content-type': 'application/x-ndjson' } }), able = !!key || at.here;
  return async (request, { address, wait = () => {} } = {}) => {
    const from = request.headers.get('origin'), ready = able && on() === true; if (!may.host(new URL(request.url).host) || request.headers.get('sec-fetch-site') === 'cross-site' || (from !== null && !may.origin(from)) || (request.method !== 'GET' && from === null)) return no('bad', 403);
    if (request.method === 'GET') { let left = false; try { left = ready && await ledger.open(worst(SYSTEM, SCHEMA, '')); } catch {} return Response.json({ on: ready, left }, { headers: H }); }
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...H, allow: 'GET, POST' } }); if (!ready) return no('off', 503);
    if (!/^application\/json\b/.test(request.headers.get('content-type') || '')) return no('bad', 400);
    let content; try { content = tidy(JSON.parse(await readBody(request.body, ASK.body))); } catch (e) { if (e instanceof TooBig) return no('bad', 413); } if (!content) return no('bad', 400);
    let ticket; try { ticket = await ledger.reserve(network(address), worst(SYSTEM, SCHEMA, content)); } catch (e) { log('ledger closed: ' + e.message); return no('off', 503); }
    if (ticket.no) return ticket.no === 'burst' ? no('burst', 429, 'A little slower, please. Ask again in ' + ticket.wait + ' seconds.') : no(ticket.no, ticket.no === 'cap' || ticket.no === 'busy' ? 503 : 429);
    if (request.signal?.aborted) { await ledger.settle(ticket, 0, 'left').catch(() => {}); return no('bad', 400); } // gone before anything was asked: nothing was spent

    const stop = new AbortController(), t0 = now(), enc = new TextEncoder(); let out, left = false, ended = false, usd = NaN, kind = 'failed', first = 0;
    const send = o => { if (left || ended) return; if (o.t === 'words') first ||= now() - t0; try { out.enqueue(enc.encode(JSON.stringify(o) + '\n')); if (o.t === 'end') { ended = true; out.close(); } } catch { left = true; stop.abort(); } }; // nobody is reading any more, so the AI stops too
    let last_ = null; const end = why => { last_ ||= { t: 'end', kind: 'none', no: why, say: SAY[why] }; };
    const run = async () => {
      let timedOut = false; const clock = setTimeout(() => { timedOut = true; stop.abort(); }, ms), rd = new Reader(); let last = null;
      const close = () => { if (rd.fixed && !last_) { send({ t: 'words', v: rd.fixed, all: true }); last_ = { t: 'end', kind: rd.kind, cites: [], recipe: null }; } };
      const wrap = whole => { const f = rd.finish(whole); if (!f) return false; if (rd.fixed) { close(); return true; } if (f.more) send({ t: 'words', v: f.more }); last_ = { t: 'end', kind: rd.kind, sure: f.sure, why: f.why, cites: rd.cites.map(link), recipe: f.recipe }; return true; };
      try {
        for await (const e of ask({ key: at.here ? 'stand-in' : key, base, system: SYSTEM, schema: SCHEMA, content, signal: stop.signal, fetcher })) { if (e.text) { const v = rd.add(e.text); if (v) send({ t: 'words', v }); close(); } else if ('stop' in e) last = e; }
        usd = cost(last?.usage); kind = rd.kind || 'failed';
        if (last_) return; if (last?.stop === 'refusal') { rd.stop('refuse'); close(); kind = 'refuse'; } else if (last?.stop === 'end_turn' ? !wrap(true) : last?.stop === 'max_tokens' || !last?.stop ? !wrap(false) : true) { kind = 'failed'; end('broken'); }
      } catch (e) {
        if (e instanceof ApiError && !rd.raw) { usd = e.midway ? NaN : 0; if (![429, 529].includes(e.status) && e.status < 500) log(e.message); end([429, 529].includes(e.status) || e.status >= 500 ? 'busy' : 'off'); }
        else if (left) kind = 'left'; else if (!timedOut && !rd.raw) { log('ask could not start: ' + e?.name); end('broken'); } else if (!wrap(false)) end(timedOut ? 'slow' : 'broken');
      } finally { clearTimeout(clock); /* the bill first, the last line after it: the next question can never overtake it */ try { await ledger.settle(ticket, usd, kind); } catch (e) { log('ledger closed: ' + e.message); } log('ask ' + kind + ' first ' + first + ' ms, all ' + (now() - t0) + ' ms, ' + (Number.isFinite(usd) ? '$' + usd.toFixed(5) : 'cost unknown, counted as $' + ticket.usd.toFixed(5))); end('broken'); send(last_); }
    };
    request.signal?.addEventListener('abort', () => { if (!ended) { left = true; stop.abort(); } });
    const stream = new ReadableStream({ start(c) { out = c; wait(run()); }, cancel() { if (!ended) { left = true; stop.abort(); } } });
    return new Response(stream, { headers: { ...H, 'content-type': 'application/x-ndjson', 'x-accel-buffering': 'no' } });
  };
}
