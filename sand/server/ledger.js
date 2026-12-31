// Money and manners: the daily budget, and how often one visitor may ask. Nothing here ever sees a question.
// It needs only a store with get(key) and put(key, value): a file on this Mac, a Durable Object on Cloudflare.
// One step at a time, so two questions can never spend the same cent. Any storage error means no.
const HOUR = 36e5, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
// each: the share of the day one visitor may use. atOnce: answers being written at the same time, for the whole site. two: the same, for one visitor.
// A visitor is an address, and in India one address is often many phones.
export const LIMITS = { usd: 3, each: .2, atOnce: 8, two: 2, burst: 8, burstMs: 6e4, daily: 60, openMs: 6e4 };

export class Ledger {
  constructor(store, limits = {}, now = () => Date.now()) { Object.assign(this, { store, now, limits: { ...LIMITS, ...limits }, line: Promise.resolve() }); if (!(this.limits.usd >= 0 && this.limits.usd < 1000)) throw new Error('the daily budget must be a number of dollars'); }
  // read, change, write, strictly in turn
  turn(fn, keep = true) {
    const run = async () => {
      const day = new Date(this.now()).toISOString().slice(0, 10); let d = await this.store.get('day');
      if (d != null && !(typeof d === 'object' && typeof d.day === 'string' && Number.isFinite(d.usd) && d.usd >= 0 && d.held && typeof d.held === 'object' && d.who && d.count)) throw new Error('the ledger cannot be read');
      if (d && d.day > day) throw new Error('the clock went backwards');
      if (!d || d.day < day) d = { day, salt: hex(crypto.getRandomValues(new Uint8Array(16))), usd: 0, held: {}, who: {}, count: {} }; // a new day: new salt, so yesterday's visitors cannot be matched
      const out = await fn(d); if (keep) await this.store.put('day', d); return out;
    };
    const p = this.line.then(run); this.line = p.catch(() => {}); return p;
  }
  spent(d) { return d.usd + Object.values(d.held).reduce((s, h) => s + h.usd, 0); }
  // may this visitor ask, and is there money for the worst case? If so the money is set aside now.
  async reserve(address, usd) {
    return this.turn(async d => {
      const t = this.now(), L = this.limits, who = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(d.salt + '|' + address))).slice(0, 24), v = d.who[who] || { n: 0, at: [], usd: 0 }, held = Object.values(d.held), theirs = held.filter(h => h.who === who && t - h.t < L.openMs); v.at = v.at.filter(x => t - x < L.burstMs);
      if (this.spent(d) + usd > L.usd) { d.count.cap = (d.count.cap || 0) + 1; return { no: 'cap' }; }
      if (theirs.length >= L.two) return { no: 'two' }; if (v.at.length >= L.burst) return { no: 'burst', wait: Math.ceil((L.burstMs - (t - v.at[0])) / 1000) }; if (v.n >= L.daily || v.usd + theirs.reduce((s, h) => s + h.usd, 0) + usd > Math.max(L.usd * L.each, usd)) return { no: 'daily' };
      if (held.filter(h => t - h.t < L.openMs).length >= L.atOnce) return { no: 'busy' };
      d.who[who] = v; v.n++; v.at.push(t); const id = hex(crypto.getRandomValues(new Uint8Array(8))); d.held[id] = { usd, who, t }; return { id, day: d.day, usd };
    });
  }
  // the real cost replaces what was set aside. With no real cost, all of it counts as spent. A hold that is never settled stays spent for the day,
  // but counts against the visitor only while an answer could still be on its way (openMs).
  // Only this lets the visitor ask again: nobody can walk away from a bill.
  async settle(ticket, usd, kind = 'other') {
    return this.turn(d => { const h = d.held[ticket.id]; if (!h) { if (ticket.day !== d.day) d.usd += Number.isFinite(usd) && usd >= 0 ? usd : ticket.usd; return; } delete d.held[ticket.id]; const real = Number.isFinite(usd) && usd >= 0 ? usd : h.usd; d.usd += real; const v = d.who[h.who]; if (v) { v.usd += real; } d.count[kind] = (d.count[kind] || 0) + 1; });
  }
  async open(usd = 0) { return this.turn(d => this.spent(d) + usd <= this.limits.usd, false); }
  async report() { return this.turn(d => ({ day: d.day, usd: +this.spent(d).toFixed(4), limit: this.limits.usd, visitors: Object.keys(d.who).length, ...d.count }), false); }
}
