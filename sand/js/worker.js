import { SHAPES } from './shapes.js';
const fonts = Promise.all([['Anek Latin', '../fonts/anek-latin.woff2', { weight: '100 800', stretch: '75% 125%' }]].map(async ([f, u, d]) => { const x = new FontFace(f, 'url(' + new URL(u, import.meta.url) + ')', d); self.fonts.add(x); await x.load(); }));
let deva; const needDeva = () => deva ??= (async () => { const x = new FontFace('Anek Devanagari', 'url(' + new URL('../fonts/anek-devanagari.woff2', import.meta.url) + ')', { weight: '100 800' }); self.fonts.add(x); await x.load(); })().catch(() => {});
// a new title on the same sheet: the paper and the pencil keep every grain they have, and only the letters are written again
let sheet; function reuse(s, n) {
  if (!sheet || sheet.n !== n) { sheet = { n, tar: s.tar.slice(), kol: s.kol.slice(), tag: s.tag }; return s; }
  const from = []; for (let i = 0; i < n; i++) if (s.tag[i]) from.push(i); const tar = sheet.tar.slice(), kol = sheet.kol.slice(), slot = []; for (let i = 0; i < n; i++) if (sheet.tag[i] || kol[i * 4 + 3] > 7) slot.push(i);
  const spare = i => { tar[i * 4] = tar[i * 4 + 1] = tar[i * 4 + 2] = 0; kol.set([232, 96, 1, 255], i * 4); }; let j = 0; const m = Math.min(from.length, slot.length);
  slot.forEach((i, k) => { if (j < m && (k + 1) * m / slot.length >= j + 1) { const q = from[Math.floor(j++ * from.length / m)]; tar.set(s.tar.subarray(q * 4, q * 4 + 4), i * 4); kol.set(s.kol.subarray(q * 4, q * 4 + 4), i * 4); } else spare(i); });
  return { ...s, tar, kol };
}
self.onmessage = async e => {
  const { id, shape, args, n } = e.data; await fonts; if (args && /[\u0900-\u097f]/.test(args.lines?.join('') || '')) await needDeva();
  try { let s = SHAPES[shape](n, args || {}); if (shape === 'writing') s = reuse(s, n); delete s.tag; self.postMessage({ id, ...s, slot: SHAPES.slot }, [s.tar.buffer, s.kol.buffer, s.pick.buffer]); } catch (err) { self.postMessage({ id, error: String(err?.stack || err) }); }
};