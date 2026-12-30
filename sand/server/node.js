// Runs the page and /api/ask on this Mac only. Run: node server/node.js
// ANTHROPIC_API_KEY  read once from the environment, never written or printed. Without it the page works and the AI stays off.
// GRAIN_AI           the switch. Only the word "on" turns the AI on; anything else, or nothing, is off
// GRAIN_ORIGINS      who may use this server, commas between. Not set: http://localhost:PORT,http://127.0.0.1:PORT
//                    live: https://akaushik.org    preview: https://beta.akaushik.org
// GRAIN_USD          dollars a day, 3 if not set        PORT  8080 if not set
// GRAIN_API          a stand-in on this machine, for tests (see test/standin.mjs)
import { createServer } from 'node:http'; import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'; import { join, extname, dirname, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
import { createAsk, guard } from './ask.js'; import { Ledger } from './ledger.js';

export class FileStore { // one small JSON file, replaced whole so a crash cannot leave half of it
  constructor(path) { this.path = path; }
  async all() { if (this.data) return this.data; let t; try { t = await readFile(this.path, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; return this.data = {}; } return this.data = JSON.parse(t); }
  async get(k) { return structuredClone((await this.all())[k]); }
  async put(k, v) { const next = { ...await this.all(), [k]: v }; await mkdir(dirname(this.path), { recursive: true }); await writeFile(this.path + '.new', JSON.stringify(next), { mode: 0o600 }); await rename(this.path + '.new', this.path); this.data = next; }
}

const ROOT = fileURLToPath(new URL('..', import.meta.url)), OPEN = /^\/(?:index\.html|style\.css|js\/[\w-]+\.js|lib\/[\w-]+\.js|fonts\/[\w-]+\.woff2)$/; // the page and nothing else
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
export const SAFE = { 'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'", 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
export const files = async path => { path = path === '/' ? '/index.html' : path; if (!OPEN.test(path)) return null; try { return { body: await readFile(join(ROOT, normalize(path))), type: TYPE[extname(path)] }; } catch { return null; } };
export function handle(handler, origins) {
  const may = guard(origins); return async (q, r) => {
    try {
      if (!may.host(q.headers.host)) return r.writeHead(421, SAFE).end(); // before anything is routed
      const url = new URL(q.url, 'http://' + q.headers.host);
      if (url.pathname !== '/api/ask') { const f = await files(url.pathname); if (!f) return r.writeHead(404, SAFE).end(); return r.writeHead(200, { ...SAFE, 'content-type': f.type, 'cache-control': 'no-cache' }).end(f.body); }
      let body; if (q.method === 'POST') { const parts = []; let n = 0; for await (const c of q) { n += c.length; if (n > 2e4) return r.writeHead(413, { connection: 'close' }).end(); parts.push(c); } body = Buffer.concat(parts); }
      const res = await handler(new Request(url, { method: q.method, headers: Object.entries(q.headers).filter(([, v]) => typeof v === 'string'), body }), { address: q.socket.remoteAddress }); r.writeHead(res.status, Object.fromEntries(res.headers)); if (!res.body) return r.end();
      const rd = res.body.getReader(); r.on('close', () => { if (!r.writableFinished) rd.cancel().catch(() => {}); }); for (;;) { const { done, value } = await rd.read(); if (done) break; r.write(value); } r.end();
    } catch (e) { console.error('server: ' + (e?.code || e?.name || 'error')); if (!r.headersSent) r.writeHead(500); r.end(); }
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.ANTHROPIC_API_KEY?.trim(), usd = process.env.GRAIN_USD === undefined ? 3 : Number(process.env.GRAIN_USD || NaN), port = +(process.env.PORT || 8080); delete process.env.ANTHROPIC_API_KEY;
  const ledger = new Ledger(new FileStore(join(ROOT, 'server/.data/ledger.json')), { usd }), base = process.env.GRAIN_API || undefined, origins = process.env.GRAIN_ORIGINS || `http://localhost:${port},http://127.0.0.1:${port}`, on = () => process.env.GRAIN_AI === 'on';
  createServer(handle(createAsk({ ledger, key, base, origins, on, log: t => console.log(t) }), origins)).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port + '   AI ' + (!on() ? 'off (GRAIN_AI is not on)' : base ? 'from a stand-in' : key ? 'on, at most $' + usd + ' a day' : 'off, no key set')));
}
