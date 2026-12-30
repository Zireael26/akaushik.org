// Every scene: how it is framed and lit, and what its parts do. Parts are eight at most; each is one matrix.
import { loss, WAYS, mat, rgb } from './shapes.js';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const PI = Math.PI, at = (g, p, r = [0, 0, 0], s = 1) => g.copy(mat(p, r, s)), out = x => 1 - (1 - clamp(x)) ** 3;
// c.ease(name, to, rate): settles towards a value. c.ramp(name, to, seconds): walks there at a steady pace.
export const kit = c => Object.assign(c, {
  ease: (k, to, r) => c.s[k] = (s => s + (to - s) * (1 - Math.exp(-c.dt * r)))(c.s[k] ?? c.first?.[k] ?? 0),
  ramp: (k, to, sec) => c.s[k] = (s => s + clamp(to - s, -c.dt / sec, c.dt / sec))(c.s[k] ?? 0),
});
const NAME = { w: 13.6, h: 5.8, el: .64, az: 0, ty: .7, sa: -1.3, se: .5, park: [5.3, 3.7] };
const GREEN = rgb.leaf;
export const scenes = ({ small, tall, calm }) => ({
  name: small && tall ? { ...NAME, w: 7.6, h: 9.6, el: .74, ty: .3, park: [2.4, 6.3], args: { tall: 1 } } : NAME,
  word: { w: 11.6, h: 5, el: .5, az: 0, ty: .8, sa: -1.3, se: .55, park: [4.9, 3.6] },
  unknown: { w: 11, h: 5.2, el: .56, az: 0, ty: .7, sa: -1.28, se: .7, park: [4.7, 3.6] },
  record: { w: 10, h: 5.2, el: .56, az: 0, ty: .7, sa: -1.28, se: .7, park: [4.4, 3.6] },
  private: { panel: 1, lift: 1, w: 6.6, h: 5.4, el: .34, az: -.35, ty: 1.4, sa: -1.2, se: .5, park: [3.2, 2.2] },
  work: {
    panel: 1, lift: 1, ...(small && tall ? { w: 8.6, h: 6.4 } : { w: 9.4, h: 5.6 }), el: .5, args: { tall: 1 }, az: -.12, ty: .75, sa: -1.3, se: .54, park: [3.6, 3.4],
    pose(G, c) { c.at?.forEach(([x, z, y = 0], i) => { const k = c.ease('h' + i, c.hot === i ? 1 : 0, c.hot === i ? 7 : 5), j = c.ease('j' + i, c.hot === i ? 1 : 0, 2.2); at(G[i + 1], [x, .21 + y + k * .62 + Math.sin(c.t * 2.4) * .04 * j, z + k * .35], [k * .1, -.18 + Math.sin(j * PI) * .5, 0]); }); },
  },
  neev: {
    panel: 1, lift: 1, w: 10.4, h: 6.4, el: .36, az: .5, ty: 1.3, sa: 1.22, se: .62, park: [2.3, 4.7], steps: 3,
    pose(G, c) {
      const { step, tint } = c, off = c.ease('off', step > 0 ? 1 : 0, step > 0 ? 1.9 : 3.2), late = c.ease('late', step > 0 ? off : 0, 3), away = c.ease('out', step > 1 ? 1 : 0, step > 1 ? .85 : 2.4), fwd = c.ease('fwd', step > 0 ? 1.1 : 0, 1.3), slip = c.ease('slip', step > 1 ? 1 : 0, 2.4);
      const x = fwd + away * away * 19; G[1].makeTranslation(x, Math.sin(c.t * 31) * .012 * clamp(away * 6) * (1 - away), 0);
      const crate = (i, k, z0, to) => { const e = k * k * (3 - 2 * k), up = Math.sin(PI * clamp(k)) * .9; at(G[i], [mix(-2.42, to[0], e), mix(1.86, 0, k * k) + up * .8, mix(z0, to[1], e)], [0, mix(0, to[2], e), 0]); tint[i].set(...rgb.vermilion, slip); };
      crate(2, off, .46, [-2.5, 2.75, .22]); crate(3, late, -.46, [-.75, 3.05, -.3]);
      at(G[4], [4.7, mix(0, -2.6, clamp(slip * 1.5)), 3.3], [0, .3, 0]); at(G[5], [3.1, mix(-2.6, 0, clamp(slip * 1.6 - .5)), 2.7], [0, .32, 0]);
      return { tx: slip * -.4, zoom: 1 - slip * .16 };
    },
  },
  vericite: {
    panel: 1, lift: 1, w: 8.4, h: 6, el: .3, az: -.3, ty: 1.75, sa: -1.3, se: .62, park: [2.7, 3.7], steps: 3,
    pose(G, c) {
      const { step } = c, slot = c.slot ?? 0, b = c.ease('b', step === 1 ? 1 : step === 0 ? .42 : 0, 2.6), pg = c.ease('pg', step === 1 ? clamp(b * 1.6 - .5) : 0, 2.2), no = c.ease('no', step === 2 ? 1 : 0, 2.2), e = pg * pg * (3 - 2 * pg);
      at(G[1], [slot, .42, .05 + b * 1.0]);
      at(G[2], [mix(slot, slot - 1.5, ss(.35, 1, e)), mix(1.75, 2.0, e), mix(.1 + b * 1.35, 3.1, e)], [-.1 * e, mix(PI / 2, -.3, ss(.4, 1, e)), 0]);
      at(G[3], [slot - .2, mix(-1.7, 1.42, no), 2.7], [-.12, -.3, 0]);
    },
  },
  bluehost: {
    panel: 1, lift: 1, w: 8.6, h: 6.6, el: .24, az: -.3, ty: 2.1, sa: -.72, se: .66, park: [2.9, 3.2], steps: 3,
    pose(G, c) {
      const { step, tint } = c, built = c.ramp('built', step > 0 ? 1 : 0, step > 0 ? 2.6 : 1), said = c.ease('said', step === 2 ? 1 : 0, 2.6), swap = c.ease('swap', step === 2 && c.since > .5 ? 1 : 0, 2.2), hue = c.hue || GREEN;
      const rise = (i, a, x, y, z = .1) => { const k = clamp(built * 1.9 - a), e = out(k); at(G[i], [x, mix(y - 5.4, y, e), z + 1.15 * (1 - ss(.62, 1, k))], [-.12 * (1 - ss(.62, 1, k)), 0, 0]); };
      rise(2, 0, 0, 0, 0); rise(3, .3, mix(-1.5, 1.5, swap), 2.42); rise(4, .45, mix(1.62, -1.38, swap), 2.42); rise(7, .55, mix(1.62, -1.38, swap), 2.42, .14); rise(5, .85, 0, -.02, 0);
      const tk = swap; tint[2].set(...hue, tk); tint[7].set(...hue, tk);
      at(G[1], [-2.3, mix(.05, -2.2, said), 2.5], [0, .12, 0]); at(G[6], [-2.3, mix(-2.2, .05, said), 2.5], [0, .12, 0]);
    },
  },
  curat: {
    panel: 1, lift: 1, w: 9.4, h: 6.6, el: .27, az: -.22, ty: 2.3, sa: -1.28, se: .7, park: [3.6, 2.9], steps: 3,
    pose(G, c) {
      const { s, step, tint } = c, ad = c.ease('ad', step > 0 ? 1 : 0, 2.2), on = c.ramp('on', step > 0 ? 1 : 0, 1.5), gap = c.ease('gap', step > 1 ? 1 : 0, 2.6), y = 4.2; s.a ??= .27; s.w ??= 0; s.p ??= 0; s.q ??= 0;
      const want = .27 * (1 - ss(.1, .5, ad)); if (calm || c.dt > 1) { s.a = want; s.w = s.p = 0; } else { s.w += (-(s.a - want) * 6.5 - s.w * .95) * c.dt; s.a += s.w * c.dt; s.q += (-s.p * 11 - s.q * 1.1 - s.w * 2.2) * c.dt; s.p += s.q * c.dt; }
      const a = s.a, L = [-3 * Math.cos(a), y - 3 * Math.sin(a), .16], R = [3 * Math.cos(a), y + 3 * Math.sin(a), .16], w = s.p * .5; at(G[1], [0, y, .16], [0, 0, a]); at(G[2], L, [0, 0, w]); at(G[3], R, [0, 0, w]);
      const pan = (g, P, drop) => at(G[g], [P[0] + Math.sin(w) * 2.3, P[1] - 2.40 * Math.cos(w) + drop, P[2] + .58], [0, 0, w]); const d = k => (1 - out(k)) * 5.5;
      at(G[4], [mix(L[0], -3.1, ad), mix(L[1] - 1.22, .72, ad * ad) + Math.sin(PI * ad) * .9, mix(1.0, 2.3, ad)], [mix(0, -1.15, ad), 0, Math.sin(c.t * 1.6) * .05 * (1 - ad) - ad * .4]);
      const hide = on < .01 ? -9 : 0; pan(5, L, d(on * 1.5) + hide); pan(6, R, d(on * 1.5 - .25) + hide); pan(7, R, d(on * 1.5 - .5) + hide); tint[7].set(...rgb.slate, gap); G[7].elements[13] += Math.sin(clamp(gap) * PI) * .5;
    },
  },
  trellis: {
    panel: 1, lift: 1, w: 11, h: 6.4, el: .33, az: -.42, ty: 1.6, sa: -1.3, se: .58, park: [3.4, 4.4], steps: 3,
    pose(G, c) {
      const { step, s } = c, t = calm || c.dt > 1 ? 99 : c.since, good = step === 0 ? [[.5, 0]] : step === 2 ? [[.4, 0], [1.3, 1.15], [2.2, 2.3]] : [], many = step === 2;
      const open = step === 1 ? .1 * Math.exp(-(((t - 1.75) * 5) ** 2)) : ss(.3, 1.3, t) * (1 - ss(many ? 6.4 : 4.4, many ? 7.6 : 5.6, t)) * 1.35, o = c.ease('open', open, 12); at(G[1], [2, 0, 0], [0, -o, 0]).multiply(mat([-2, 0, 0])); at(G[2], [-2, 0, 0], [0, o, 0]).multiply(mat([2, 0, 0]));
      const go = (i, p, r = 0, k = 7) => { const q = s['p' + i] ??= [...p, r]; const e = 1 - Math.exp(-c.dt * k); [...p, r].forEach((v, j) => q[j] += (v - q[j]) * e); at(G[i], q.slice(0, 3), [0, q[3], 0]); };
      [3, 5, 6].forEach((i, n) => { const g = good[n]; if (!g) return go(i, [[-2.9, 0, 2.3], [-1.7, 0, 3.0], [2.2, 0, 3.3]][n], [.3, -.2, .4][n], 3.4); const k = ss(g[0] + .4, g[0] + 3.4, t); go(i, [0, 0, mix(2.0 + g[1], -3.6 + g[1], k)], 0, 8); });
      // the one that fails its checks: it runs at the gate, and the gate does not move
      const b = t < 1.75 ? mix(3.6, .62, clamp(t / 1.75) ** 2) : .62 + 1.5 * out((t - 1.75) / .8); if (step === 1) go(4, [0, Math.max(0, Math.sin(clamp((t - 1.75) / .8) * PI)) * .5, b], t > 1.75 ? .5 * out((t - 1.75) / .8) : 0, 14); else go(4, many ? [2.9, 0, 2.2] : [2.7, 0, 3.0], .6, 3.4);
    },
  },
  effisite: {
    panel: 1, lift: 1, w: 11.4, h: 7.6, el: .33, az: -.16, ty: 2.35, sa: -1.05, se: .66, park: [3.4, 3.9], steps: 3,
    pose(G, c) {
      const { step } = c, k = c.ramp('k', step > 0 ? 1 : 0, 4.2), a = mix(-2.59, -.42, ss(.24, .78, k)), r = 3.02, y0 = 5.36, H = mix(0, 1.92, ss(.5, .8, k)), fly = 1.75 * (1 - ss(.80, 1, k)) * ss(0, .24, k) * (k < .5 ? 1 : 1), y = mix(H, Math.max(H, 0) + 0, 0) + (k > 0 && k < 1 ? fly + (k < .5 ? 1.0 * ss(0, .24, k) : 1.0 * (1 - ss(.8, 1, k))) : 0), x = -1 + r * Math.cos(a), z = -1 - r * Math.sin(a), sw = Math.sin(c.t * 1.9) * .05 * (k > .05 && k < .97 ? 1 : 0);
      at(G[2], [-1, 0, -1], [0, a, 0]); at(G[3], [x, y, z], [0, a * .5 + 1.0, sw]); at(G[4], [x, y0, z], [0, 0, 0], [1, Math.max(.05, y0 - y - 1.3), 1]);
      at(G[1], [-4.9, 1.4, 2.0], [0, 0, 0]).multiply(mat([0, 0, 0], [mix(0, 1.25, step === 0 ? ss(.2, 1.1, c.since) * (1 - ss(3, 4, c.since)) : 0), 0, 0]));
      const d = c.ease('desk', step === 2 ? 1 : 0, 2.4); at(G[6], [-1.75, 0, 2.5], [0, .16, 0]); at(G[5], [1.0, mix(-2.4, 0, d), 3.2], [0, -.12, 0]);
    },
  },
  clusterbid: {
    panel: 1, lift: 1, w: 11, h: 6.2, el: .34, az: -.12, ty: 1.45, sa: -1.25, se: .62, park: [2.0, 4.3], steps: 3,
    pose(G, c) {
      const { step } = c, need = c.ease('need', step > 0 ? 1 : 0, 2.4), mt = c.ramp('m', step > 1 ? 1 : 0, 3.2), t = calm || c.dt > 1 ? 99 : c.since;
      at(G[6], [2.95, mix(-2.6, 0, need), .1]);
      const from = [[-4, 1.26], [-4, 2.0], [-2.35, .52], [-2.35, 2.0]], to = [[2.18, 1.3], [3.73, 1.3], [2.18, .5], [3.73, .5]];
      [2, 3, 4, 5].forEach((g, i) => { const k = clamp(mt * 1.9 - .35 - i * .18), e = ss(0, 1, k), p = Math.sin(PI * k); at(G[g], [mix(from[i][0], to[i][0], ss(.15, .85, k)), mix(from[i][1], to[i][1], e) + p * .5, .04 + 1.7 * Math.min(1, p * 1.6)], [0, 0, 0]); });
      const knock = step === 2 ? Math.abs(Math.cos(clamp(t / 1.05) * PI * 2)) * (1 - clamp(t / 1.05)) + (t < .05 ? 0 : 0) : 1, h = c.ease('g', step === 2 ? knock : step === 1 ? .62 : .5, 18); at(G[1], [1.55, .62, 2.35], [0, 0, 0]).multiply(mat([0, 0, 0], [0, 0, -h * .85])).multiply(mat([-1.85, 0, 0]));
    },
  },
  studios: {
    panel: 1, lift: 1, w: 10.6, h: 5, el: .40, az: -.16, ty: .85, sa: -1.3, se: .5, park: [3.9, 3.0],
    pose(G, c) { c.at?.forEach(([x, z], i) => { const on = c.hot === i, k = c.ease('h' + i, on ? 1 : 0, on ? 6 : 4), j = c.ease('j' + i, on ? 1 : 0, 1.5); at(G[i + 1], [x, k * .85 + Math.sin(c.t * 2.2) * .05 * j, z + k * .7], [Math.sin(c.t * 2.1) * .04 * j, j * PI * 2, Math.sin(k * PI) * .16]); }); },
  },
  about: {
    panel: 1, lift: 1, w: 8.4, h: 5.4, el: .52, az: -.42, ty: 1.0, sa: -1.28, se: .5, park: [1.0, 4.0], steps: 3,
    pose(G, c) {
      const P = WAYS[c.step], sec = [8, 9, 5.2][c.step], t = calm || c.dt > 1 ? 99 : c.since % (sec + 2.6), f = clamp(t / sec) * (P.length - 1), i = Math.min(P.length - 2, f | 0), u = f - i, e = c.step === 2 ? u : ss(0, .8, u), x = mix(P[i][0], P[i + 1][0], e), z = mix(P[i][1], P[i + 1][1], e), hop = c.step === 1 ? Math.sin(PI * e) * Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) * .42 : 0;
      const q = c.s.pos ??= [x, z]; const b = 1 - Math.exp(-c.dt * (t < .35 ? 9 : 60)); q[0] += (x - q[0]) * b; q[1] += (z - q[1]) * b; at(G[1], [q[0], loss(q[0], q[1]) + .27 + hop, q[1]], [q[1] * 3, 0, -q[0] * 3]);
      for (let w = 0; w < 3; w++) at(G[w + 2], [0, c.ease('w' + w, c.step === w ? 0 : -3.2, 3.4), 0]);
    },
  },
  writing: {
    panel: 1, lift: 1, w: 9.8, h: 6.4, el: .82, az: -.16, ty: .7, sa: -1.3, se: .56, park: [3.3, 4.2],
    pose(G, c) { const pen = c.pen || [2, .3], w = calm || c.dt > 1 ? 1 : ss(.35, 2.3, c.age), wob = (1 - ss(.92, 1, w)) * ss(0, .06, w), x = mix(-pen[0], pen[0], w); at(G[1], [x + .06 * Math.sin(c.age * 23) * wob, .22 + .07 * Math.abs(Math.sin(c.age * 11)) * wob, pen[1] - .1 + .24 * Math.sin(c.age * 17) * wob], [.42, .3, -.62 + .05 * Math.sin(c.age * 17) * wob]); },
  },
  contact: {
    panel: 1, lift: 1, w: 8.2, h: 6.6, el: .28, az: -.3, ty: 2.15, sa: -1.3, se: .6, park: [2.9, 3.0], steps: 2,
    pose(G, c) {
      const open = c.ramp('o', c.step ? 1 : 0, 1.7), f = ss(0, .45, open), up = out((open - .38) / .62), nod = c.s.nod = (c.s.nod || 0) * Math.exp(-c.dt * 4); const B = mat([0, 1.72, 0], [-.22, 0, 0]);
      G[1].copy(B).multiply(mat([0, 1.68, mix(.22, -.30, f)], [mix(0, -PI * 1.08, f), 0, 0])); G[2].copy(B).multiply(mat([0, mix(-.12, 1.72, up) + Math.sin(nod * 14) * nod * .16, -.05], [0, 0, 0]));
    },
  },
  recipe: { panel: 1, lift: 1, w: 10.6, h: 6.4, el: .3, az: -.24, ty: 1.9, sa: -1.25, se: .58, park: [3.6, 3.4],
    pose(G, c) { // parts of an answer that move: a few safe motions, which wind down so a phone can rest
      for (const m of c.moves || []) { const t = calm || c.dt > 1 ? 0 : c.t, on = ss(0, 1.2, t) * (1 - ss(24, 27, t)), run = t < 24 ? t - .6 * (1 - Math.exp(-t / .6)) : 23.4 + 1.5 * (1 - Math.exp(-(t - 24) / 1.5)), i = 'xyz'.indexOf(m.axis), a = m.how === 'turn' ? run * .9 : m.how === 'sway' ? Math.sin(t * 1.7) * .15 * on : m.how === 'open' ? (calm ? 1 : ss(.5, 2.4, t)) * 1.15 : 0, r = [0, 0, 0]; r[i] = a; at(G[m.group], [m.pivot[0], m.pivot[1] + (m.how === 'bob' ? (1 - Math.cos(t * 1.9)) * .13 * on : 0), m.pivot[2]], r).multiply(mat(m.pivot.map(v => -v))); }
    },
  },
  chai: { lift: 1, w: 9, h: 5, el: .42, az: -.2, ty: 1.1, sa: -1.3, se: .52, park: [-3, 2.2] },
});
