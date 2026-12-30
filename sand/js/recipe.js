// What an answer may build: the words a recipe can use, a strict check, and a layout pass.
// Shared by the server and the page. No imports, no DOM. Anything not described here is dropped.
export const COLORS = ['marigold', 'vermilion', 'indigo', 'leaf', 'bone', 'coal', 'pink', 'ash', 'slate', 'wood', 'sky', 'brick'];
export const KINDS = ['box', 'slab', 'ball', 'cylinder', 'cone', 'ring', 'tube', 'lathe', 'text'];
export const MOTIONS = ['turn', 'sway', 'bob', 'open'];
export const MAX = { parts: 40, copies: 90, texts: 6, letters: 14, points: 12 };

const nums = { type: 'array', items: { type: 'number' } }, obj = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });
export const RECIPE_SCHEMA = {
  ground: { type: 'string', enum: COLORS },
  parts: { type: 'array', items: obj({
    kind: { type: 'string', enum: KINDS }, size: nums, at: nums, color: { type: 'string', enum: COLORS },
    turn: nums, text: { type: 'string' }, points: { type: 'array', items: nums }, group: { type: 'integer' },
    repeat: obj({ how: { type: 'string', enum: ['row', 'circle', 'wheel'] }, count: { type: 'integer' }, step: nums }),
  }, ['kind', 'size', 'at', 'color']) },
  moves: { type: 'array', items: obj({ group: { type: 'integer' }, how: { type: 'string', enum: MOTIONS }, axis: { type: 'string', enum: ['x', 'y', 'z'] }, pivot: nums }) },
};

const num = (v, d, lo, hi) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
const vec = (v, d, lo, hi, n = 3) => Array.from({ length: n }, (_, i) => num(Array.isArray(v) ? v[i] : undefined, d, lo, hi));
export const plainText = (s, n) => typeof s === 'string' ? s.normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}]/gu, c => c === '\u200d' || c === '\u200c' ? c : ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
// how much line there is to spin into a lathe or to run a tube along: with next to none, there is nothing to put sand on
const along = (pts, f = () => 1) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(...p.map((v, j) => v - pts[i][j])) * f(p, pts[i]), 0);
const letters = s => [...plainText(s, 60)].slice(0, MAX.letters).join('');

// 3x3 rotations as rows, in the same x, y, z order the shape builder uses
const D = Math.PI / 180, mul = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), ap = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), tr = m => [0, 1, 2].map(i => m.map(r => r[i]));
const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const rot = t => mul(mul(rx(t[0] * D), ry(t[1] * D)), rz(t[2] * D));
export const euler = m => { const y = Math.asin(Math.min(1, Math.max(-1, m[0][2]))); return Math.abs(m[0][2]) < .99999 ? [Math.atan2(-m[1][2], m[2][2]), y, Math.atan2(-m[0][1], m[0][0])] : [Math.atan2(m[2][1], m[1][1]), y, 0]; };

// Strict check, same format out as in. Unknown kinds, colours and broken numbers go. Null when nothing is left to build.
export function check(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.parts)) return null; const parts = []; let texts = MAX.texts; // words are drawn before they are sand, so there may be only a few, copies counted
  for (const q of raw.parts.slice(0, MAX.parts)) {
    if (!q || typeof q !== 'object' || !KINDS.includes(q.kind) || !Array.isArray(q.size) || !Array.isArray(q.at)) continue;
    const p = { kind: q.kind, size: vec(q.size, 0, 0, 12), at: vec(q.at, 0, -12, 12), color: COLORS.includes(q.color) ? q.color : 'marigold' }, s = p.size, need = { box: 3, slab: 3, ball: 3, cylinder: 2, cone: 2, ring: 2, tube: 1, lathe: 0, text: 2 }[p.kind];
    if (p.kind === 'text') { p.text = letters(q.text); if (!p.text || !/[\p{L}\p{N}?!+=]/u.test(p.text)) continue; s[1] = s[1] || s[0] || .5; s[2] = Math.min(s[2] || .12, .6); }
    else { if (need && !s.some(v => v > 0)) continue; if (p.kind === 'ball') s.forEach((v, i) => { s[i] = v || s[0] || Math.max(...s); }); }
    for (let i = 0; i < need; i++) s[i] = Math.max(.04, s[i]);
    if (p.kind === 'tube' || p.kind === 'lathe') { p.points = (Array.isArray(q.points) ? q.points : []).filter(Array.isArray).slice(0, MAX.points).map(v => p.kind === 'tube' ? vec(v, 0, -12, 12) : [num(v[0], 0, 0, 8), num(v[1], 0, -12, 12)]); if (p.points.length < 2 || (p.kind === 'tube' ? along(p.points) < .02 : along(p.points, (a, b) => a[0] + b[0]) < .002)) continue; }
    if (Array.isArray(q.turn)) p.turn = vec(q.turn, 0, -360, 360); const g = Math.round(num(q.group, 0, 0, 7)); if (g) p.group = g;
    if (q.repeat && typeof q.repeat === 'object' && ['row', 'circle', 'wheel'].includes(q.repeat.how)) { const n = Math.round(num(q.repeat.count, 1, 1, 24)); if (n > 1) p.repeat = { how: q.repeat.how, count: n, step: vec(q.repeat.step, 0, -12, 12) }; }
    if (p.kind === 'text') { if (!texts) continue; if (p.repeat && (p.repeat.count = Math.min(p.repeat.count, texts)) < 2) delete p.repeat; texts -= p.repeat?.count || 1; }
    parts.push(p);
  }
  if (!parts.length) return null; const has = new Set(parts.map(p => p.group)), seen = new Set(), moves = [];
  for (const m of Array.isArray(raw.moves) ? raw.moves.slice(0, 12) : []) { const g = Math.round(num(m?.group, 0, 0, 7)); if (!g || !has.has(g) || seen.has(g) || !MOTIONS.includes(m.how)) continue; seen.add(g); moves.push({ group: g, how: m.how, axis: ['x', 'y', 'z'].includes(m.axis) ? m.axis : m.how === 'sway' ? 'z' : 'y', pivot: vec(m.pivot, 0, -12, 12) }); }
  return { ground: COLORS.includes(raw.ground) ? raw.ground : 'marigold', parts, moves };
}
// repeats become plain copies, and every part carries its own rotation
export function clean(raw) {
  const rec = check(raw); if (!rec) return null; const parts = [];
  for (const { repeat: q, turn, ...p } of rec.parts) {
    const r = rot(turn || [0, 0, 0]), n = q?.count || 1; for (let i = 0; i < n && parts.length < MAX.copies; i++) {
      if (q && q.how !== 'row') { const m = (q.how === 'circle' ? ry : rz)(i / n * Math.PI * 2), o = ap(m, p.at.map((v, j) => v - q.step[j])); parts.push({ ...p, group: p.group || 0, at: o.map((v, j) => v + q.step[j]), r: mul(m, r) }); }
      else parts.push({ ...p, group: p.group || 0, at: q ? p.at.map((v, j) => v + q.step[j] * i) : p.at, r });
    }
  }
  return { ...rec, parts };
}

// the box around a part before it is turned: [low corner, high corner], measured from its own middle
function box(p) {
  const [a, b, c] = p.size, t = v => [v.map(x => -x), v];
  if (p.kind === 'cylinder') { const r = Math.max(a, c) / 2; return t([r, b / 2, r]); } if (p.kind === 'cone') return t([a / 2, b / 2, a / 2]); if (p.kind === 'ring') return t([(a + b) / 2, (a + b) / 2, b / 2]); if (p.kind === 'text') return t([p.wide / 2, b / 2, c / 2]);
  if (p.kind === 'tube') return [0, 1, 2].map(i => p.points.map(q => q[i])).reduce((o, v) => { o[0].push(Math.min(...v) - a / 2); o[1].push(Math.max(...v) + a / 2); return o; }, [[], []]);
  if (p.kind === 'lathe') { const r = Math.max(.04, ...p.points.map(q => q[0])), y = p.points.map(q => q[1]); return [[-r, Math.min(...y), -r], [r, Math.max(...y), r]]; }
  return t([a / 2, b / 2, c / 2]);
}
function bounds(p) { const [l, h] = box(p), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < 8; i++) { const v = ap(p.r, [i & 1 ? h[0] : l[0], i & 2 ? h[1] : l[1], i & 4 ? h[2] : l[2]]); for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], v[j] + p.at[j]); hi[j] = Math.max(hi[j], v[j] + p.at[j]); } } return [lo, hi]; }
const around = list => list.reduce((o, b) => [o[0].map((v, i) => Math.min(v, b[0][i])), o[1].map((v, i) => Math.max(v, b[1][i]))], [[9e9, 9e9, 9e9], [-9e9, -9e9, -9e9]]);

// A model is good at what goes where and poor at exact fit. This puts words inside the sign they sit on, stands things
// on the floor, and scales and centres the whole. wide(text) is the width of a line one unit tall.
export function layout(rec, wide = t => [...t].length * .98, { w = 8.2, h = 4.6, d = 4.6, least = 0 } = {}) {
  const parts = rec.parts.map(p => ({ ...p, size: [...p.size], at: [...p.at] })), signs = new Map();
  for (const p of parts) if (p.kind === 'text') p.wide = wide(p.text) * p.size[1];
  for (const p of parts) {
    if (p.kind !== 'text') continue; let host = null, best = 9;
    for (const q of parts) {
      if (!['box', 'slab', 'cylinder'].includes(q.kind)) continue; const c = ap(tr(q.r), p.at.map((v, i) => v - q.at[i])), [, H] = box(q), off = c[2] - H[2]; if (q.kind === 'cylinder' && Math.abs(q.r[1][1]) < .9) continue;
      if (Math.abs(c[0]) < H[0] + .15 && Math.abs(c[1]) < H[1] + .15 && off > -H[2] - .35 && off < .7) { const s = Math.abs(off) + (H[0] * H[1] < .15 ? 2 : 0); if (s < best) { best = s; host = { q, c, H }; } }
    }
    if (!host) { const f = Math.min(1, 7.4 / p.wide); p.size[1] *= f; p.wide *= f; continue; }
    const { q, c, H } = host, W = H[0] * 2 * (q.kind === 'cylinder' ? .62 : .86), T = H[1] * 2 * .74, f = Math.min(1, W / p.wide, T / p.size[1]); p.size[1] *= f; p.wide *= f; p.size[2] = Math.min(p.size[2], .3, Math.max(.06, p.size[1] * .3)); p.r = q.r; p.group = p.group || q.group;
    const mx = Math.max(0, W / 2 - p.wide / 2), my = Math.max(0, H[1] * .86 - p.size[1] / 2); c[0] = Math.min(mx, Math.max(-mx, c[0])); c[1] = Math.min(my, Math.max(-my, c[1])); c[2] = H[2] + p.size[2] * .3; p.on = { q, c, H, W }; signs.set(q, [...(signs.get(q) || []), p]);
  }
  for (const [q, list] of signs) { // two lines on one sign must not cross
    if (list.length > 1) { list.sort((a, b) => b.on.c[1] - a.on.c[1]); const H = list[0].on.H[1] * 1.72; const clash = list.some((p, i) => i && list[i - 1].on.c[1] - p.on.c[1] < (list[i - 1].size[1] + p.size[1]) * .58 && Math.abs(list[i - 1].on.c[0] - p.on.c[0]) < (list[i - 1].wide + p.wide) / 2);
      if (clash) { const need = list.reduce((s, p) => s + p.size[1] * 1.3, 0), f = Math.min(1, H / need); let y = Math.min(H, need) / 2; for (const p of list) { p.size[1] *= f; p.wide *= f; y -= p.size[1] * .65; p.on.c[1] = y; y -= p.size[1] * .65; } } }
    for (const p of list) { p.at = ap(q.r, p.on.c).map((v, i) => v + q.at[i]); delete p.on; }
  }
  // stand it up: what touches moves together, and a group that hangs just off the floor, or sinks into it, is put on it
  const B = parts.map(bounds), up = parts.map((_, i) => i), top = i => up[i] === i ? i : up[i] = top(up[i]), gap = .14, all = around(B), tall = Math.max(.1, all[1][1] - all[0][1]);
  for (let i = 0; i < parts.length; i++) for (let j = 0; j < i; j++) if ([0, 1, 2].every(k => B[i][0][k] - gap < B[j][1][k] && B[j][0][k] - gap < B[i][1][k]) || (parts[i].group && parts[i].group === parts[j].group)) up[top(i)] = top(j);
  const heaps = new Map(); parts.forEach((_, i) => heaps.set(top(i), [...(heaps.get(top(i)) || []), i])); const lift = new Map();
  for (const ids of heaps.values()) { const lo = Math.min(...ids.map(i => B[i][0][1])), dy = lo < 0 || lo < tall * .3 ? -lo : 0; for (const i of ids) { parts[i].at[1] += dy; if (parts[i].group) lift.set(parts[i].group, dy); } }
  const [lo, hi] = around(parts.map(bounds)), k = Math.min(6, w / Math.max(.05, hi[0] - lo[0]), h / Math.max(.05, hi[1] - lo[1]), d / Math.max(.05, hi[2] - lo[2])), cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, move = v => [(v[0] - cx) * k, (v[1] - lo[1]) * k, (v[2] - cz) * k];
  for (const p of parts) { p.at = move(p.at); p.size = p.size.map(v => v * k); if (p.points) p.points = p.points.map(v => v.map(x => x * k)); if (p.wide) p.wide *= k; if (p.kind === 'text') p.small = p.size[1] < least; }
  return { ground: rec.ground, parts: parts.map(({ r, ...p }) => ({ ...p, turn: euler(r) })), moves: rec.moves.map(m => ({ ...m, pivot: move([m.pivot[0], m.pivot[1] + (lift.get(m.group) || 0), m.pivot[2]]) })), size: [(hi[0] - lo[0]) * k, (hi[1] - lo[1]) * k, (hi[2] - lo[2]) * k] };
}
