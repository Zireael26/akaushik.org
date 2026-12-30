// Everything the matter can build. Each shape is a set of coloured points with normals, made from geometry in code.
import * as T from '../lib/three-lite.bundle.js';
import { clean, layout } from './recipe.js';

const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
export const INK = { marigold: '#f5a50a', vermilion: '#e23a1c', indigo: '#23408f', leaf: '#1d8a52', bone: '#f4ead2', coal: '#2b2a2c', pink: '#ef5f86', ash: '#b4b5b1', slate: '#63676a', wood: '#8a4a22', sky: '#6db4d6', brick: '#c2502c' };
export const rgb = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, lin(v)]));

const V = (x, y, z) => new T.Vector3(x, y, z);
const M = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === 'number' ? V(s, s, s) : V(...s));
export const mat = M;

export class Build {
  constructor() { this.parts = []; this.marks = []; this.base = new T.Matrix4(); }
  geo(g, o = {}) { // o: p, r, s, c, g(roup), d(ensity), cf (colour by point)
    const m = this.base.clone().multiply(M(o.p, o.r, o.s)); g = g.index ? g.toNonIndexed() : g;
    const P = g.attributes.position, tri = P.count / 3, areas = new Float32Array(tri), a = V(), b = V(), c = V(), n = V(); let sum = 0;
    const W = new Float32Array(P.count * 3), N = new Float32Array(P.count * 3), nm = new T.Matrix4().copy(m).invert().transpose();
    if (!g.attributes.normal) g.computeVertexNormals();
    for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i).applyMatrix4(m).toArray(W, i * 3); const e = nm.elements, q = g.attributes.normal, x = q.getX(i), y = q.getY(i), z = q.getZ(i); b.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize().toArray(N, i * 3); }
    for (let t = 0; t < tri; t++) {
      a.fromArray(W, t * 9); b.fromArray(W, t * 9 + 3); c.fromArray(W, t * 9 + 6); n.crossVectors(b.sub(a), c.sub(a)); let A = n.length() / 2; n.normalize(); if (o.flip) n.negate();
      // spend grains where the camera looks
      const vis = n.y < -.7 ? .12 : (n.z * .85 + n.y * .5 < -.25 ? .3 : 1); sum += A * vis; areas[t] = sum;
    }
    this.parts.push({ w: sum * (o.d ?? 1), sum, areas, W, N, o, kind: 0 }); return this;
  }
  box(w, h, d, o = {}) { return this.geo(new T.RoundedBoxGeometry(w, h, d, 2, Math.min(o.b ?? .06, w / 2.1, h / 2.1, d / 2.1)), o); }
  cyl(r1, r2, h, o = {}) { return this.geo(new T.CylinderGeometry(r1, r2, h, o.seg ?? 40, 1), o); }
  ball(r, o = {}) { return this.geo(new T.SphereGeometry(r, 32, 20), o); }
  lathe(pts, o = {}) { return this.geo(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 60), o); }
  param(f, nu, nv, o = {}) { // f(u,v) -> [x,y,z]
    const p = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = (a, b) => f((i + a) / nu, (j + b) / nv); p.push(...q(0, 0), ...q(0, 1), ...q(1, 0), ...q(1, 0), ...q(0, 1), ...q(1, 1)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); if (o.flip) { const a = g.attributes.normal.array; for (let i = 0; i < a.length; i++) a[i] *= -1; } return this.geo(g, o);
  }
  // how wide a line one unit tall will be. Measured, never drawn.
  wide(str) {
    const x = this.ruler ??= new OffscreenCanvas(8, 8).getContext('2d'); x.font = '800 expanded 150px "Anek Latin","Anek Devanagari","Noto Sans",sans-serif'; if ('fontStretch' in x) x.fontStretch = 'expanded';
    const m = x.measureText(str); return (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / (150 * .66) || .5;
  }
  text(str, o = {}) { // h: letter height, z: depth, any script the browser can draw
    const px = 150, cv = new OffscreenCanvas(8, 8), x = cv.getContext('2d', { willReadFrequently: true });
    const font = (o.wt ?? 800) + ' ' + (o.st ?? 'expanded') + ' ' + px + 'px "Anek Latin","Anek Devanagari","Noto Sans",sans-serif'; const set = () => { x.font = font; if ('fontStretch' in x) x.fontStretch = o.st ?? 'expanded'; if ('letterSpacing' in x) x.letterSpacing = (o.ls ?? 0) + 'px'; };
    set(); const tw = x.measureText(str); cv.width = Math.ceil(tw.width + 40); cv.height = Math.ceil(px * 1.7); set(); x.textBaseline = 'alphabetic'; x.fillText(str, 20, px * 1.15);
    const W = cv.width, H = cv.height, A = x.getImageData(0, 0, W, H).data, on = new Float32Array(W * H); for (let i = 0; i < W * H; i++) on[i] = A[i * 4 + 3] > 127 ? 1 : 0;
    let bl = on.slice(), t = new Float32Array(W * H); for (let k = 0; k < 2; k++) { for (let y = 0; y < H; y++) for (let i = 3; i < W - 3; i++) { let s = 0; for (let q = -3; q <= 3; q++) s += bl[y * W + i + q]; t[y * W + i] = s / 7; } for (let y = 3; y < H - 3; y++) for (let i = 0; i < W; i++) { let s = 0; for (let q = -3; q <= 3; q++) s += t[(y + q) * W + i]; bl[y * W + i] = s / 7; } }
    const pre = o.mark ? [...str].map((_, i, a) => [x.measureText(a.slice(0, i).join('')).width + 20, x.measureText(a.slice(0, i + 1).join('')).width + 20]) : [];
    const face = [], edge = []; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 1; y < H - 1; y++) for (let i = 1; i < W - 1; i++) { const k = y * W + i; if (!on[k]) continue; face.push(k); if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; if (!on[k - 1] || !on[k + 1] || !on[k - W] || !on[k + W]) edge.push(k); }
    if (!face.length) return this;
    const cap = px * .66, sc = (o.h ?? 1) / cap, base = o.floor === false ? px * 1.15 : Math.max(px * 1.15, y1), D = (o.z ?? .4), wA = face.length * sc * sc, eA = edge.length * sc * D * 1.1;
    this.lastWidth = (x1 - x0) * sc; if (o.mark) pre.forEach(([a, b], i) => str[i] !== ' ' && this.marks.push({ ch: str[i], row: o.mark, x0: (a - (x0 + x1) / 2) * sc + (o.p?.[0] ?? 0), x1: (b - (x0 + x1) / 2) * sc + (o.p?.[0] ?? 0), z: o.p?.[2] ?? 0, h: o.h, d: o.z }));
    this.parts.push({ kind: 1, w: (wA * (1 + (o.back ?? .3)) + eA) * (o.d ?? 1), face, edge, bl, W, sc, D, cx: (x0 + x1) / 2, base, pF: wA / (wA * (1 + (o.back ?? .3)) + eA), pB: wA * (o.back ?? .3) / (wA * (1 + (o.back ?? .3)) + eA), m: this.base.clone().multiply(M(o.p, o.r)), o }); return this;
  }
  // n grains in all; use is the share that goes into the object, the rest lies around it
  finish(n, use = .8, bed = 'marigold', thick = .05) {
    this.parts = this.parts.filter(p => p.w > 0 && Number.isFinite(p.w)); if (!this.parts.length) this.ball(.5, { p: [0, .5, 0], c: bed }); // nothing to put sand on: one small ball, never a number that is not one
    const tot = this.parts.reduce((s, p) => s + p.w, 0), m = Math.floor(n * use), P = new Float32Array(m * 3), Nn = new Float32Array(m), K = new Uint8Array(m * 4), G = new Uint8Array(m); let k = 0, acc = 0, top = 0;
    const a = V(), nn = V(), oct = v => { const s = Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z) || 1; let x = v.x / s, y = v.y / s; if (v.z < 0) { const q = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = q; } return Math.round((x * .5 + .5) * 2047) + Math.min(.999, (y * .5 + .5) * .999); };
    for (const pt of this.parts) {
      acc += pt.w; const end = pt === this.parts.at(-1) ? m : Math.min(m, Math.round(acc / tot * m)); const col = pt.o.c ? rgb[pt.o.c] : rgb.marigold, gi = pt.o.g ?? 0, e = pt.m?.elements;
      for (; k < end; k++) {
        const dep = Math.random() ** 2 * (pt.o.thick ?? thick);
        if (pt.kind === 0) {
          let lo = 0, hi = pt.areas.length - 1, r = Math.random() * pt.sum; while (lo < hi) { const q = (lo + hi) >> 1; pt.areas[q] < r ? lo = q + 1 : hi = q; }
          let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, o = lo * 9, W = pt.W, N = pt.N;
          a.set(W[o] * w + W[o + 3] * u + W[o + 6] * v, W[o + 1] * w + W[o + 4] * u + W[o + 7] * v, W[o + 2] * w + W[o + 5] * u + W[o + 8] * v); nn.set(N[o] * w + N[o + 3] * u + N[o + 6] * v, N[o + 1] * w + N[o + 4] * u + N[o + 7] * v, N[o + 2] * w + N[o + 5] * u + N[o + 8] * v).normalize();
        } else {
          const r = Math.random(), f = r < pt.pF ? 1 : r < pt.pF + pt.pB ? -1 : 0, src = f ? pt.face : pt.edge, i = src[Math.random() * src.length | 0], X = i % pt.W, Y = i / pt.W | 0, b = pt.bl, gx = b[i + 1] - b[i - 1], gy = b[i + pt.W] - b[i - pt.W], gl = Math.hypot(gx, gy) + 1e-6, ed = Math.min(1, Math.max(0, (1 - b[i]) * 2));
          let z = f ? f * (pt.D / 2 - ed * ed * .09 * Math.min(1, pt.D * 2)) : (Math.random() - .5) * pt.D * .86; if (f) nn.set(-gx / gl * ed, gy / gl * ed, f * (1.05 - ed * .6)).normalize(); else nn.set(-gx / gl, gy / gl, 0);
          a.set((X + Math.random() - .5 - pt.cx) * pt.sc, (pt.base - Y + Math.random() - .5) * pt.sc, z);
          a.applyMatrix4(pt.m); nn.set(e[0] * nn.x + e[4] * nn.y + e[8] * nn.z, e[1] * nn.x + e[5] * nn.y + e[9] * nn.z, e[2] * nn.x + e[6] * nn.y + e[10] * nn.z).normalize();
        }
        a.addScaledVector(nn, -dep); const c = pt.o.cf ? pt.o.cf(a, nn) : col; if (a.y > top) top = a.y;
        P[k * 3] = a.x; P[k * 3 + 1] = a.y; P[k * 3 + 2] = a.z; Nn[k] = oct(nn); K[k * 4] = c[0] * 255; K[k * 4 + 1] = c[1] * 255; K[k * 4 + 2] = c[2] * 255; K[k * 4 + 3] = gi; if (pt.o.tag) G[k] = 1;
      }
    }
    // left stays left: grains are handed out in order of x, so matter flows instead of scrambling
    const ord = new Uint32Array(m), keyx = new Float32Array(m); for (let i = 0; i < m; i++) { ord[i] = i; keyx[i] = P[i * 3] + (Math.random() - .5) * 1.2; } ord.sort((p, q) => keyx[p] - keyx[q]);
    const tar = new Float32Array(n * 4), kol = new Uint8Array(n * 4), tag = new Uint8Array(n), bc = rgb[bed]; let j = 0;
    for (let i = 0; i < n; i++) {
      const take = (m - j) / (n - i) > ((i * 2654435761 >>> 0) / 4294967296);
      if (take && j < m) { const q = ord[j++]; tar[i * 4] = P[q * 3]; tar[i * 4 + 1] = P[q * 3 + 1]; tar[i * 4 + 2] = P[q * 3 + 2]; tar[i * 4 + 3] = Nn[q]; kol.set(K.subarray(q * 4, q * 4 + 4), i * 4); tag[i] = G[q]; }
      else { kol[i * 4] = bc[0] * 255; kol[i * 4 + 1] = bc[1] * 255; kol[i * 4 + 2] = bc[2] * 255; kol[i * 4 + 3] = 255; }
    }
    // a small, even sample of the shape, so the page can tell what is under the pointer
    const pn = Math.min(7000, m), pick = new Float32Array(pn * 4); for (let i = 0; i < pn; i++) { const q = Math.floor((i + Math.random()) / pn * m), z = i * 4; pick[z] = P[q * 3]; pick[z + 1] = P[q * 3 + 1]; pick[z + 2] = P[q * 3 + 2]; pick[z + 3] = K[q * 4 + 3]; }
    return { tar, kol, tag, pick, marks: this.marks, top: Math.max(.5, top) };
  }
}


// layered like sand in a jar: foundations first
export const strata = (H, ph = 0) => p => { const q = (p.y + .05 * Math.sin(p.x * 2.1 + ph) + .035 * Math.sin(p.x * 5.3 + ph * 2) + (Math.random() - .5) * .035) / H; return q < .30 ? rgb.indigo : q < .37 ? rgb.bone : q < .60 ? rgb.vermilion : rgb.marigold; };
const flat = c => () => rgb[c];

function rows(b, lines, { max = 11.5, hmax = 1.9, z = .6, c, ph = 0 } = {}) {
  const t = new Build(); let wide = 0; for (const l of lines) { t.text(l, { h: 1 }); wide = Math.max(wide, t.lastWidth || 1); }
  const h = Math.min(hmax, max / wide), gap = h * 1.76, n = lines.length;
  lines.forEach((l, i) => b.text(l, { h, z: Math.min(z, h * .42), p: [0, 0, (i - (n - 1) / 2) * gap], cf: c ? flat(c) : strata(h, ph + i * 1.7), back: .22, mark: i + 1 }));
  return b;
}

// one descent, computed, not drawn: a ball with momentum on this surface
export const loss = (x, z) => .13 * x * x + .2 * z * z + .2 * Math.sin(1.9 * x + .4) * Math.cos(1.7 * z) + .42;
const slope = (x, z) => { const e = 1e-3; return [(loss(x + e, z) - loss(x - e, z)) / 2 / e, (loss(x, z + e) - loss(x, z - e)) / 2 / e]; };
export function descent(rate, keep, n) { let x = -2.75, z = -1.75, vx = 0, vz = 0; const P = [[x, z]]; for (let i = 0; i < n; i++) { const [gx, gz] = slope(x, z); vx = vx * keep - gx * rate; vz = vz * keep - gz * rate; x += vx; z += vz; P.push([x, z]); } return P; }
// three ways down the same valley: small steps arrive, steps that are too big never settle, momentum rolls through the bumps
export const WAYS = [descent(.2, 0, 60), descent(3.4, 0, 24), descent(.006, .955, 260)];

// a round tube through points, bent smoothly
function tube(P, r) {
  const at = t => { const n = P.length - 1, s = Math.min(n - 1e-6, Math.max(0, t * n)), i = s | 0, u = s - i, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; return V(...[0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u))); };
  return (u, v) => { const p = at(u), t = at(Math.min(1, u + .01)).sub(at(Math.max(0, u - .01))); if (t.length() < 1e-6) t.set(0, 1, 0); t.normalize(); const side = Math.abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), a = V().crossVectors(t, side).normalize(), b = V().crossVectors(t, a), k = v * Math.PI * 2, c = Math.cos(k) * r, s = -Math.sin(k) * r; return [p.x + a.x * c + b.x * s, p.y + a.y * c + b.y * s, p.z + a.z * c + b.z * s]; };
}

export const SHAPES = {
  name(n, a) { const b = a.tall ? rows(new Build(), ['ABHI', 'SHEK', 'KAUS', 'HIK'], { max: 6.6, hmax: 1.8, z: .62 }) : rows(new Build(), ['ABHISHEK', 'KAUSHIK'], { max: 12.4, hmax: 1.95, z: .7 }); return b.finish(n, .88, 'marigold'); },
  word(n, a) { const b = rows(new Build(), a.lines, { max: 10.5, hmax: a.lines.length > 2 ? 1.4 : 2.3, ph: a.lines.join('').length }); return b.finish(n, .82, 'marigold'); },
  unknown(n) { const b = rows(new Build(), ['I DON’T', 'KNOW THAT'], { max: 9.6, hmax: 1.7, c: 'slate' }); return b.finish(n, .86, 'ash'); },
  record(n) { const b = rows(new Build(), ['NOT ON', 'RECORD'], { max: 8.4, hmax: 1.7, c: 'slate' }); return b.finish(n, .86, 'ash'); },
  neev(n) {
    const b = new Build(), g = 1, W = 2;
    b.box(6.3, .2, 1.2, { p: [-.1, .66, 0], c: 'coal', g, d: .5 });
    for (const x of [-2.55, -1.45, 2.15]) for (const z of [-.82, .82]) { const s = Math.sign(z), d = s > 0 ? 1 : .35; b.cyl(.5, .5, .36, { p: [x, .5, z], r: [Math.PI / 2, 0, 0], c: 'coal', g, d: d * 1.3 }); if (s > 0) { b.cyl(.27, .27, .06, { p: [x, .5, z + .2], r: [Math.PI / 2, 0, 0], c: 'marigold', g, d: 1.6 }); b.cyl(.1, .1, .08, { p: [x, .5, z + .23], r: [Math.PI / 2, 0, 0], c: 'vermilion', g, d: 2 }); } }
    b.box(4.5, .16, W, { p: [-1.05, .98, 0], c: 'wood', g });
    for (const z of [-1, 1]) { b.box(4.5, .5, .1, { p: [-1.05, 1.24, z], c: 'leaf', g, d: z > 0 ? 1.5 : .6 }); b.box(4.52, .07, .13, { p: [-1.05, 1.5, z], c: 'marigold', g, d: 1.5 }); b.box(4.52, .07, .13, { p: [-1.05, 1.0, z], c: 'marigold', g, d: 1.5 }); }
    for (const x of [-3.28, 1.18]) b.box(.1, .5, W, { p: [x, 1.24, 0], c: 'leaf', g }); for (const x of [-3.2, -1.05, 1.1]) b.box(.13, .56, .16, { p: [x, 1.25, 1.0], c: 'vermilion', g, d: 1.6 });
    b.text('NEEV', { h: .30, z: .08, p: [-2.12, 1.10, 1.07], c: 'bone', g, d: 5, back: 0 }); for (const x of [-.55, -.2, .15, .5]) b.cyl(.11, .11, .06, { p: [x, 1.25, 1.06], r: [Math.PI / 2, 0, 0], c: x > 0 ? 'marigold' : 'pink', g, d: 3 });
    // cab
    b.box(1.5, 1.05, W, { p: [2.2, 1.28, 0], c: 'vermilion', g, b: .12 }); b.box(1.32, .95, W * .96, { p: [2.12, 2.2, 0], c: 'vermilion', g, b: .16 });
    b.box(.06, .62, W * .78, { p: [2.79, 2.2, 0], c: 'indigo', g, d: 2 }); b.box(.78, .56, .06, { p: [2.2, 2.22, .97], c: 'indigo', g, d: 2.2 }); b.box(1.0, .2, W * 1.02, { p: [2.45, 2.74, 0], c: 'marigold', g, d: 1.4 });
    b.box(1.52, .1, .06, { p: [2.2, 1.52, 1.01], c: 'marigold', g, d: 2 }); b.box(1.52, .06, .06, { p: [2.2, 1.38, 1.01], c: 'bone', g, d: 2 });
    b.box(.08, .42, 1.1, { p: [2.97, 1.28, 0], c: 'coal', g, d: 1.6 }); for (const z of [-.76, .76]) b.cyl(.15, .15, .1, { p: [2.98, 1.26, z], r: [0, 0, Math.PI / 2], c: 'bone', g, d: 3 }); b.box(.2, .24, W * 1.06, { p: [3.02, .78, 0], c: 'bone', g, d: 1.4 });
    // twelve boxes
    let i = 0; for (const y of [0, 1]) for (const x of [0, 1, 2]) for (const z of [-1, 1]) { const off = y === 1 && x === 0, gi = off ? (z > 0 ? 2 : 3) : 1, C = ['marigold', 'bone', 'marigold', 'sky'][(i++ + x + y) % 4], p = off ? [0, .39, 0] : [-2.42 + x * 1.38, 1.46 + y * .79, z * .46], S = [1.3, .76, .86]; b.box(...S, { p, c: C, g: gi, b: .05, d: z > 0 || y ? 1.15 : .3 }); b.box(S[0] * 1.01, .1, S[2] * 1.02, { p, c: off ? 'coal' : 'wood', g: gi, d: z > 0 ? 1.2 : .5 }); }
    // the slips
    for (const [gi, A, B, C] of [[4, '12', 'BOX', 'indigo'], [5, '2', 'BAAKI', 'vermilion']]) { b.box(2.1, 1.75, .14, { p: [0, .9, 0], r: [-.16, 0, 0], c: 'bone', g: gi, d: 1.2 }); b.text(A, { h: .78, z: .1, p: [0, .74, .15], r: [-.16, 0, 0], c: C, g: gi, d: 2.4, back: 0 }); b.text(B, { h: .32, z: .1, p: [0, .26, .22], r: [-.16, 0, 0], c: 'coal', g: gi, d: 3, back: 0 }); }
    return b.finish(n, .9, 'marigold', .035);
  },
  vericite(n) {
    const b = new Build(); b.box(6.5, .22, 2.1, { p: [0, .3, 0], c: 'wood' }); b.box(6.5, .2, 2.1, { p: [0, 3.55, 0], c: 'wood' }); for (const x of [-3.2, 3.2]) b.box(.2, 3.6, 2.1, { p: [x, 1.8, 0], c: 'wood' });
    const B = [[.5, 2.6, 'indigo'], [.42, 2.35, 'leaf'], [.34, 2.7, 'bone'], [.56, 2.5, 'pink'], [.4, 2.75, 'coal'], [.62, 2.62, 'vermilion'], [.38, 2.3, 'sky'], [.52, 2.68, 'marigold'], [.44, 2.5, 'indigo'], [.36, 2.72, 'leaf'], [.5, 2.4, 'brick']]; let x = -2.98;
    B.forEach(([w, h, c], i) => { const g = i === 5 ? 1 : 0, cx = x + w / 2, o = g ? [0, h / 2, 0] : [cx, .42 + h / 2, .05]; if (g) SHAPES.slot = cx; b.box(w - .03, h, 1.6, { p: o, c, g, b: .07 }); const t = c === 'bone' || c === 'marigold' || c === 'pink' || c === 'sky' ? 'indigo' : i % 2 ? 'marigold' : 'bone'; for (const y of [-.36, .28, .36]) b.box(w - .0, .06, .1, { p: [o[0], o[1] + y * h, o[2] + .78], c: t, g, d: 2.6 }); x += w + .025; });
    b.box(1.95, 2.6, .09, { p: [0, 0, 0], c: 'bone', g: 2, d: 1.5, b: .03 }); [[.95, .2, 'indigo'], [.62, 0, 0], [.38, 0, 0], [.14, 0, 'marigold'], [-.12, 0, 'marigold'], [-.4, 0, 0], [-.64, .5, 0]].forEach(([y, s, c], i) => b.box(i ? 1.45 - s : 1.0, c === 'marigold' ? .2 : i ? .085 : .16, .06, { p: [-(i ? s : .45) / 2, y, .065], c: c || 'coal', g: 2, d: 2.6, b: .02 })); b.text('p. 14', { h: .17, z: .05, p: [.62, -1.08, .06], c: 'vermilion', g: 2, d: 5, back: 0, st: 'normal' });
    b.box(1.95, 2.6, .09, { p: [0, 0, 0], c: 'ash', g: 3, d: 1.2, b: .03 }); b.text('NOT', { h: .36, z: .1, p: [0, .2, .07], c: 'coal', g: 3, d: 2.4, back: 0 }); b.text('HERE', { h: .36, z: .1, p: [0, -.36, .07], c: 'coal', g: 3, d: 2.4, back: 0 });
    return b.finish(n, .92, 'bone', .035);
  },
  curat(n) {
    const b = new Build(); b.box(2.8, .28, 1.6, { p: [0, .14, 0], c: 'coal', b: .1 }); b.box(2.1, .22, 1.2, { p: [0, .38, 0], c: 'wood', b: .08 }); b.lathe([[.001, 4.75], [.12, 4.72], [.2, 4.55], [.12, 4.4], [.17, 4.2], [.13, 3.9], [.13, 1.5], [.26, 1.2], [.16, 1.0], [.42, .5]], { c: 'marigold', d: 1.4 });
    b.box(6.1, .17, .2, { p: [0, 0, 0], c: 'marigold', g: 1, d: 1.8, b: .07 }); b.cyl(.24, .24, .32, { r: [Math.PI / 2, 0, 0], c: 'vermilion', g: 1, d: 2 }); for (const x of [-3, 3]) b.ball(.15, { p: [x, 0, 0], c: 'vermilion', g: 1, d: 1.8 });
    for (const [g, c, t] of [[2, 'indigo', 'bone'], [3, 'leaf', 'marigold']]) { for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52, L = Math.hypot(1.12, 2.3); b.cyl(.028, .028, L, { p: [Math.sin(a) * .56, -1.15, Math.cos(a) * .56], r: new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-Math.sin(a) * 1.12, 2.3, -Math.cos(a) * 1.12).normalize())).toArray().slice(0, 3), c: 'coal', g, d: 3 }); }
      b.lathe([[.001, -2.55], [.5, -2.52], [.95, -2.4], [1.16, -2.24], [1.2, -2.2], [1.1, -2.24], [.85, -2.36], [.001, -2.42]], { c: 'marigold', g, d: 1.3 }); b.box(1.5, .95, .09, { p: [0, -1.82, -.18], r: [-.22, .12, 0], c, g, d: 2, b: .04 }); b.box(.26, .2, .05, { p: [-.45, -1.70, -.10], r: [-.22, .12, 0], c: 'marigold', g, d: 4, b: .02 }); for (const y of [-1.97, -2.08]) b.box(.8, .045, .05, { p: [-.2, y, -.06], r: [-.22, .12, 0], c: t, g, d: 4, b: .01 }); }
    // the advert: loud, heavy, and not a fact
    const star = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; star.push(a); b.box(.62, .34, .2, { p: [Math.cos(a) * .72, Math.sin(a) * .72, 0], r: [0, 0, a], c: 'pink', g: 4, d: 1.3, b: .05 }); } b.cyl(.86, .86, .26, { r: [Math.PI / 2, 0, 0], c: 'pink', g: 4, d: 1.3 }); b.text('BEST!', { h: .38, z: .12, p: [0, -.19, .15], c: 'bone', g: 4, d: 3, back: 0, floor: false, st: 'normal' });
    // the same three weights for everybody
    const wt = (g, x, c) => { b.cyl(.17, .2, .34, { p: [x, .17, 0], c, g, d: 2.4, seg: 24 }); b.cyl(.07, .1, .12, { p: [x, .39, 0], c, g, d: 3 }); b.cyl(.205, .21, .05, { p: [x, .11, 0], c: 'coal', g, d: 4, seg: 24 }); };
    for (const g of [5, 6]) { wt(g, -.44, 'vermilion'); wt(g, 0, 'sky'); if (g === 5) wt(g, .44, 'leaf'); } wt(7, .44, 'leaf');
    return b.finish(n, .8, 'marigold', .03);
  },
  trellis(n) {
    const b = new Build();
    for (const x of [-2.6, 2.6]) { for (let i = 0; i < 9; i++) b.box(.96 + (i % 2) * .05, .38, .96 + (i % 2) * .05, { p: [x, .2 + i * .395, 0], c: i % 2 ? 'brick' : 'vermilion', b: .07 }); b.box(1.25, .2, 1.25, { p: [x, 3.68, 0], c: 'bone', b: .06 }); b.ball(.34, { p: [x, 4.08, 0], c: 'bone' }); }
    const lat = (g, x0, w, h, y0, c) => { b.box(w, .13, .13, { p: [x0, y0 + h, 0], c, g, d: 1.6 }); b.box(w, .13, .13, { p: [x0, y0, 0], c, g, d: 1.6 }); for (const s of [-1, 1]) b.box(.13, h, .13, { p: [x0 + s * (w / 2 - .06), y0 + h / 2, 0], c, g, d: 1.6 }); const k = .42; for (const s of [-1, 1]) for (let q = -h; q < w; q += k) { let ax = q, ay = 0, bx = q + h, by = h; if (ax < 0) { ay = -ax; ax = 0; } if (bx > w) { by = h - (bx - w); bx = w; } const L = Math.hypot(bx - ax, by - ay); if (L < .2) continue; const mx = (ax + bx) / 2 - w / 2, my = y0 + (ay + by) / 2; b.box(L, .075, .05, { p: [x0 + s * mx, my, s * .035], r: [0, 0, s * Math.PI / 4], c, g, d: 2.2, b: .02 }); } };
    lat(1, 1.0, 2.0, 2.9, .22, 'leaf'); lat(2, -1.0, 2.0, 2.9, .22, 'leaf'); for (const x of [-4.15, 4.15]) lat(0, x, 2.0, 2.0, .2, 'leaf');
    for (const [g, c] of [[3, 'marigold'], [4, 'coal'], [5, 'sky']]) { b.box(.82, .82, .82, { p: [0, .42, 0], c, g, b: .1, d: 1.3 }); if (c === 'coal') for (const s of [-1, 1]) b.box(.66, .13, .06, { p: [0, .42, .42], r: [0, 0, s * .785], c: 'vermilion', g, d: 4 }); else { b.box(.24, .12, .06, { p: [-.15, .36, .42], r: [0, 0, -.785], c: 'leaf', g, d: 5 }); b.box(.5, .12, .06, { p: [.09, .45, .42], r: [0, 0, .85], c: 'leaf', g, d: 5 }); } }
    return b.finish(n, .88, 'leaf', .03);
  },
  bluehost(n) {
    const b = new Build(); // a browser window standing in the sand, the parts of a page, and two things somebody says
    b.box(6.4, 4.3, .2, { p: [0, 2.35, -.1], c: 'bone', b: .1 }); b.box(6.5, .52, .34, { p: [0, 4.36, -.04], c: 'coal', b: .1, d: 1.3 }); for (let i = 0; i < 3; i++) b.ball(.12, { p: [-2.9 + i * .36, 4.36, .14], c: ['vermilion', 'marigold', 'leaf'][i], d: 3 }); b.box(3.5, .24, .1, { p: [.35, 4.36, .14], c: 'ash', d: 2, b: .05 });
    for (const x of [-3.2, 3.2]) b.box(.14, 4.2, .34, { p: [x, 2.3, -.04], c: 'coal', d: 1.3 }); b.box(6.5, .16, .5, { p: [0, .16, -.04], c: 'coal', d: 1.3 });
    const say = (g, lines, c, t) => { b.box(3.3, .5 + lines.length * .44, .3, { c, g, p: [0, .98, 0], b: .14, d: 1.4 }); b.box(.42, .42, .26, { c, g, p: [-1.1, .36 + (2 - lines.length) * .2, 0], r: [0, 0, .785], b: .04, d: 1.4 }); lines.forEach((l, i) => b.text(l, { h: .27, z: .1, p: [0, .84 + ((lines.length - 1) / 2 - i) * .44, .17], c: t, g, d: 3.4, back: 0, st: 'normal' })); };
    say(1, ['A SITE FOR', 'MY BAKERY'], 'marigold', 'indigo'); say(6, ['CHANGE THE', 'COLOUR'], 'sky', 'coal');
    b.box(6.0, .56, .16, { p: [0, 3.72, .1], c: 'vermilion', g: 2, d: 1.6 }); b.text('BAKERY', { h: .27, z: .08, p: [-1.95, 3.59, .2], c: 'bone', g: 2, d: 4, back: 0 }); for (const x of [.9, 1.65, 2.4]) b.box(.5, .1, .08, { p: [x, 3.72, .2], c: 'bone', g: 2, d: 3, b: .03 });
    b.box(2.9, 1.5, .14, { p: [0, 0, 0], c: 'sky', g: 3, d: 1.5 }); b.geo(new T.SphereGeometry(.62, 32, 16), { p: [0, -.12, .12], s: [1.45, .82, .5], c: 'brick', g: 3, d: 2 }); for (const x of [-.42, 0, .42]) b.box(.1, .5, .1, { p: [x, .14, .36], r: [-.5, 0, -.5], c: 'bone', g: 3, d: 4, b: .03 }); b.box(2.3, .12, .3, { p: [0, -.62, .12], c: 'wood', g: 3, d: 2 });
    for (const [y, w] of [[.5, 2.3], [.2, 2.5], [-.06, 1.7]]) b.box(w, y > .4 ? .2 : .1, .08, { p: [-(2.6 - w) / 2, y, 0], c: 'coal', g: 4, d: 2.4, b: .03 }); b.box(1.15, .36, .18, { p: [-.72, -.5, .02], c: 'vermilion', g: 7, d: 2.4, b: .1 });
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 2.02; b.box(1.86, 1.02, .13, { p: [x, .92, .08], c: 'ash', g: 5, d: 1.4 }); b.cyl(.26, .26, .12, { p: [x - .5, .98, .16], r: [Math.PI / 2, 0, 0], c: ['marigold', 'brick', 'pink'][i], g: 5, d: 3 }); for (const y of [1.1, .92, .74]) b.box(.74 - (y < .8 ? .3 : 0), .07, .06, { p: [x + .32 - (y < .8 ? .15 : 0), y, .16], c: 'coal', g: 5, d: 3, b: .02 }); }
    return b.finish(n, .92, 'marigold', .03);
  },
  effisite(n) {
    const b = new Build(), Mx = -1, Mz = -1; // a small site: a gate, a crane, a frame going up, and the desk
    b.box(4, .2, 3.1, { p: [1.95, .1, .2], c: 'ash' }); for (const x of [.25, 1.95, 3.65]) for (const z of [-1.1, 1.5]) { b.box(.22, 1.5, .22, { p: [x, .95, z], c: 'brick', d: 1.5 }); b.box(.2, 1.3, .2, { p: [x, 2.55, z], c: 'brick', d: 1.5 }); for (const s of [-.05, .05]) b.cyl(.02, .02, .4, { p: [x + s, 3.36, z], c: 'coal', d: 4 }); } b.box(4, .2, 3.1, { p: [1.95, 1.8, .2], c: 'ash', d: 1.2 }); b.box(1.8, .2, 3.1, { p: [3.05, 3.2, .2], c: 'ash', d: 1.2 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(.09, 5.3, .09, { p: [Mx + sx * .24, 2.65, Mz + sz * .24], c: 'marigold', d: 2, b: .02 }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { b.box(.74, .06, .06, { p: [Mx, .4 + i * .56, Mz + s * .24], r: [0, 0, (i % 2 ? 1 : -1) * .84], c: 'marigold', d: 2, b: .02 }); b.box(.06, .06, .74, { p: [Mx + s * .24, .4 + i * .56, Mz], r: [(i % 2 ? 1 : -1) * .84, 0, 0], c: 'marigold', d: 2, b: .02 }); } b.box(1.2, .3, 1.2, { p: [Mx, .15, Mz], c: 'coal' });
    for (const y of [5.42, 5.78]) for (const s of y < 5.5 ? [-1, 1] : [0]) b.box(5.2, .08, .08, { p: [1.0, y, s * .17], c: 'marigold', g: 2, d: 2, b: .02 }); for (let i = 0; i < 12; i++) b.box(.5, .05, .05, { p: [-1.4 + i * .42, 5.6, .09 * (i % 2 ? 1 : -1)], r: [0, 0, i % 2 ? .75 : -.75], c: 'marigold', g: 2, d: 2, b: .02 }); b.box(.8, .62, .6, { p: [-1.35, 5.3, 0], c: 'coal', g: 2, d: 1.6 }); b.box(.62, .6, .56, { p: [.1, 5.12, .34], c: 'vermilion', g: 2, d: 1.8 }); b.box(.3, .16, .3, { p: [3, 5.34, 0], c: 'coal', g: 2, d: 3 });
    b.cyl(.028, .028, 1, { p: [0, -.5, 0], c: 'coal', g: 4, d: 5 });
    b.box(1.2, .12, 1, { p: [0, .06, 0], c: 'wood', g: 3, d: 1.4 }); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) for (const z of [-.24, .24]) b.box(.35, .2, .44, { p: [(x - 1) * .38, .24 + y * .23, z], c: (x + y) % 2 ? 'vermilion' : 'brick', g: 3, d: 1.4, b: .03 }); for (const s of [-1, 1]) b.box(.03, .62, .03, { p: [s * .3, 1.08, 0], r: [0, 0, s * .9], c: 'coal', g: 3, d: 5, b: .01 });
    for (const z of [-.2, 2.2]) { b.box(.3, 1.5, .3, { p: [-4.9, .75, z], c: 'indigo' }); b.box(.38, .12, .38, { p: [-4.9, 1.54, z], c: 'bone' }); } for (let i = 0; i < 6; i++) b.box(.12, .13, .4, { p: [0, 0, -.2 - i * .4], c: i % 2 ? 'bone' : 'vermilion', g: 1, d: 2.4, b: .02 });
    for (const [g, l, c] of [[5, 'AT DESK', 'leaf'], [6, 'AT GATE', 'indigo']]) { b.box(2.1, 1.6, .14, { p: [0, .84, 0], r: [-.16, 0, 0], c: 'bone', g, d: 1.2 }); b.text('18', { h: .72, z: .1, p: [0, .70, .14], r: [-.16, 0, 0], c, g, d: 2.4, back: 0 }); b.text(l, { h: .25, z: .1, p: [0, .26, .21], r: [-.16, 0, 0], c: 'coal', g, d: 3, back: 0, st: 'normal' }); }
    return b.finish(n, .9, 'marigold', .035);
  },
  clusterbid(n) {
    const b = new Build(); // racks on one side, a job on the other, and a gavel between them
    const board = (g, x, y, z) => { b.box(1.26, .5, 1.0, { p: [x, y, z], c: 'indigo', g, d: 1.3, b: .05 }); for (const s of [-1, 1]) { b.cyl(.19, .19, .06, { p: [x + s * .3, y, z + .51], r: [Math.PI / 2, 0, 0], c: 'sky', g, d: 3 }); b.cyl(.06, .06, .08, { p: [x + s * .3, y, z + .53], r: [Math.PI / 2, 0, 0], c: 'coal', g, d: 4 }); } b.box(1.2, .05, .04, { p: [x, y - .23, z + .51], c: 'marigold', g, d: 4, b: .01 }); };
    [[-4.0, 'leaf'], [-2.35, 'vermilion']].forEach(([x, c], r) => { for (const s of [-1, 1]) b.box(.1, 3.3, 1.2, { p: [x + s * .72, 1.65, 0], c, d: 1.2 }); b.box(1.54, .14, 1.24, { p: [x, 3.33, 0], c }); b.box(1.54, .14, 1.24, { p: [x, .1, 0], c }); b.box(1.4, 3.2, .08, { p: [x, 1.65, -.56], c: 'coal', d: 1.7 }); for (let i = 0; i < 4; i++) { const mv = r * 4 + i, g = { 1: 2, 3: 3, 4: 4, 6: 5 }[mv]; if (g) board(g, 0, 0, 0); else board(0, x, .52 + i * .74, .04); b.box(1.4, .05, 1.1, { p: [x, .22 + i * .74, 0], c, d: .8, b: .02 }); } });
    // the job, with four empty places
    b.box(3.2, .16, 1.3, { p: [0, .1, 0], c: 'coal', g: 6 }); b.box(3.2, .5, 1.24, { p: [0, 2.06, 0], c: 'marigold', g: 6, d: 1.3 }); b.text('JOB', { h: .3, z: .08, p: [0, 1.92, .63], c: 'coal', g: 6, d: 4, back: 0 }); for (const x of [-1.55, 0, 1.55]) b.box(.1, 1.7, 1.2, { p: [x, .96, 0], c: 'marigold', g: 6, d: 1.2 }); b.box(3.1, .06, 1.1, { p: [0, .98, 0], c: 'marigold', g: 6, b: .02 }); b.box(3.1, 1.7, .08, { p: [0, .96, -.56], c: 'ash', g: 6, d: 1.7 });
    // the gavel, hinged at the end of its handle, and its block
    b.cyl(.5, .56, .22, { p: [-.3, .11, 2.35], c: 'wood', d: 1.4 }); b.cyl(.4, .4, .06, { p: [-.3, .25, 2.35], c: 'brick', d: 2 }); b.cyl(.075, .095, 1.9, { p: [.95, 0, 0], r: [0, 0, Math.PI / 2], c: 'wood', g: 1, d: 3 }); b.cyl(.3, .3, .8, { p: [0, 0, 0], c: 'brick', g: 1, d: 1.8 }); for (const y of [-.28, .28]) b.cyl(.33, .33, .12, { p: [0, y, 0], c: 'marigold', g: 1, d: 2.4 });
    return b.finish(n, .9, 'marigold', .035);
  },
  // seven small things on a shelf, one for each piece of work
  work(n, a) {
    const b = new Build(), at = a.tall ? [[-2.25, -1.35, 1.2], [0, -1.35, 1.2], [2.25, -1.35, 1.2], [-3.0, .75], [-1.0, .75], [1.0, .75], [3.0, .75]] : [0, 1, 2, 3, 4, 5, 6].map(i => [(i - 3) * 1.72, Math.abs(i - 3) * -.1]), on = (i, f) => f(i + 1);
    if (a.tall) { b.box(6.9, 1.4, 1.7, { p: [0, .7, -1.35], c: 'wood' }); b.box(8.1, .22, 2.4, { p: [0, .11, .7], c: 'wood' }); } else b.box(12.4, .22, 1.9, { p: [0, .11, -.1], c: 'wood', d: 1.1 });
    on(0, g => { b.box(.95, .55, .7, { p: [-.2, .55, 0], c: 'leaf', g, d: 1.4 }); for (const x of [-.45, 0]) b.box(.4, .34, .5, { p: [x, .98, 0], c: x ? 'marigold' : 'sky', g, d: 1.6 }); b.box(.44, .82, .68, { p: [.52, .68, 0], c: 'vermilion', g, d: 1.6 }); b.box(.06, .26, .5, { p: [.75, .86, 0], c: 'indigo', g, d: 4 }); for (const x of [-.45, .48]) for (const z of [-.34, .34]) b.cyl(.19, .19, .14, { p: [x, .19, z], r: [Math.PI / 2, 0, 0], c: 'coal', g, d: 2.4 }); });
    on(1, g => { [['indigo', .3, 1.25], ['bone', .24, 1.1], ['vermilion', .34, 1.32], ['leaf', .26, 1.18]].reduce((x, [c, w, h]) => { b.box(w, h, .8, { p: [x + w / 2, h / 2, 0], c, g, d: 1.4, b: .04 }); return x + w + .015; }, -.6); b.box(.5, .7, .05, { p: [.12, 1.32, .3], r: [-.1, .2, .1], c: 'bone', g, d: 3 }); });
    on(2, g => { b.box(1.4, 1.1, .16, { p: [0, .62, 0], c: 'bone', g, d: 1.3 }); b.box(1.44, .2, .22, { p: [0, 1.16, 0], c: 'coal', g, d: 2 }); b.box(.62, .5, .08, { p: [-.32, .72, .1], c: 'sky', g, d: 2.6 }); for (const y of [.88, .72, .56]) b.box(.46, .06, .05, { p: [.36, y, .1], c: 'coal', g, d: 4 }); b.box(1.2, .2, .08, { p: [0, .26, .1], c: 'vermilion', g, d: 3 }); });
    on(3, g => { b.cyl(.36, .42, .14, { p: [0, .07, 0], c: 'coal', g, d: 1.6 }); b.cyl(.05, .07, 1.25, { p: [0, .72, 0], c: 'marigold', g, d: 3 }); b.box(1.3, .07, .08, { p: [0, 1.32, 0], c: 'marigold', g, d: 4 }); for (const s of [-1, 1]) { b.cyl(.3, .16, .09, { p: [s * .6, .74, 0], c: 'marigold', g, d: 2.6 }); for (const q of [-1, 1]) b.box(.03, .6, .03, { p: [s * .6 + q * .13, 1.04, 0], r: [0, 0, q * .43], c: 'coal', g, d: 5, b: .01 }); b.box(.24, .16, .16, { p: [s * .6, .86, 0], c: s > 0 ? 'leaf' : 'indigo', g, d: 4 }); } });
    on(4, g => { for (const s of [-1, 1]) { b.box(.3, 1.2, .34, { p: [s * .58, .6, 0], c: 'brick', g, d: 1.6 }); b.ball(.15, { p: [s * .58, 1.32, 0], c: 'bone', g, d: 2.6 }); for (const q of [-1, 1]) b.box(.52, .05, .05, { p: [s * .21, .55, 0], r: [0, 0, q * .8], c: 'leaf', g, d: 5 }); for (const y of [.16, .94]) b.box(.42, .07, .07, { p: [s * .21, y, 0], c: 'leaf', g, d: 5 }); } });
    on(5, g => { b.box(.5, .14, .5, { p: [-.3, .07, 0], c: 'coal', g, d: 1.6 }); b.box(.15, 1.5, .15, { p: [-.3, .8, 0], c: 'marigold', g, d: 3 }); b.box(1.45, .11, .11, { p: [.12, 1.52, 0], c: 'marigold', g, d: 4 }); b.box(.26, .22, .24, { p: [-.5, 1.42, 0], c: 'coal', g, d: 3 }); b.cyl(.018, .018, .7, { p: [.66, 1.15, 0], c: 'coal', g, d: 6 }); b.box(.36, .28, .32, { p: [.66, .68, 0], c: 'vermilion', g, d: 3 }); b.box(.6, .3, .6, { p: [.45, .15, 0], c: 'ash', g, d: 1.6 }); });
    on(6, g => { b.box(1.0, 1.42, .76, { p: [0, .71, -.02], c: 'coal', g, d: 1 }); for (let i = 0; i < 3; i++) { b.box(.86, .32, .1, { p: [0, .3 + i * .42, .38], c: 'indigo', g, d: 3 }); for (const s of [-1, 1]) b.cyl(.11, .11, .06, { p: [s * .21, .3 + i * .42, .44], r: [Math.PI / 2, 0, 0], c: 'sky', g, d: 5 }); } });
    const r = b.finish(n, .86, 'marigold', .03); r.at = at; return r;
  },
  private(n) {
    const b = new Build(), TAU = Math.PI * 2;
    b.param((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), q = 1.55 / Math.pow(Math.abs(c) ** 5 + Math.abs(s * 1.15) ** 5, .2); if (v < .4) { const t = v / .4, r = q * t, dome = .8 * Math.exp(-((r * c - .4) ** 2 + (r * s + .1) ** 2) * 2.2) + .42 * Math.exp(-((r * c + .62) ** 2 + (r * s - .2) ** 2) * 3.2) + .05 * Math.sin(r * c * 5 + r * s * 3) * t * (1 - t); return [r * c, 2.55 + dome - .16 * t ** 5, r * s]; } const t = (v - .4) / .6, f = Math.sin(a * 11 + Math.sin(a * 3) * 1.4) * .5 + Math.sin(a * 17 + 2) * .22, pool = Math.max(0, t - .86) / .14, r = q + .13 * (1 - Math.exp(-t * 16)) + t * .22 + f * .30 * Math.min(1, t * 1.6) * (1 + pool * .5) + pool * .35; return [r * c, 2.34 * (1 - Math.min(1, t / .93)) + .05 + .05 * f * pool, r * s]; }, 420, 120, { cf: p => p.y < .16 ? rgb.marigold : p.y < .22 ? rgb.bone : rgb.indigo, flip: true, thick: .03 });
    return b.finish(n, .84, 'indigo', .05);
  },
  about(n) {
    const b = new Build(), X = 3.1, Z = 2.1, col = p => { const h = p.y, s = h / .28; if (h > .14 && Math.abs(s - Math.round(s)) < .1) return rgb.bone; const q = h + (Math.random() - .5) * .08; return q < .62 ? rgb.indigo : q < 1.1 ? rgb.leaf : q < 1.75 ? rgb.marigold : rgb.vermilion; };
    b.param((u, v) => { const x = (u * 2 - 1) * X, z = (v * 2 - 1) * Z; return [x, loss(x, z), z]; }, 90, 70, { cf: col, thick: .03, d: 1.3 });
    const wall = (f, L, d) => b.param((u, v) => { const [x, z] = f(u); return [x, loss(x, z) * (1 - v), z]; }, 70, 16, { cf: p => strata(2.4)(p), d });
    wall(u => [(u * 2 - 1) * X, Z], 0, 1); wall(u => [X, (1 - u * 2) * Z], 0, 1); wall(u => [(1 - u * 2) * X, -Z], 0, .2); wall(u => [-X, (u * 2 - 1) * Z], 0, 1);
    b.ball(.27, { c: 'vermilion', g: 1, d: 4, thick: .02 });
    WAYS.forEach((D, w) => { for (let i = 0; i < D.length; i += [2, 1, 9][w]) b.ball(w === 1 ? .075 : .055, { p: [D[i][0], loss(...D[i]) + .03, D[i][1]], c: 'bone', g: w + 2, d: 6, thick: .01 }); });
    return b.finish(n, .9, 'indigo', .04);
  },
  writing(n, a) {
    const b = new Build(), words = (a.title || 'AI for MSMEs').split(' '), L = ['']; for (const w of words) { if (L.at(-1) && (L.at(-1) + ' ' + w).length > 15) L.push(w); else L[L.length - 1] = (L.at(-1) + ' ' + w).trim(); }
    b.box(7.4, .14, 4.7, { p: [0, .09, 0], c: 'bone', b: .04, d: .9 }); b.box(7.2, .03, .05, { p: [0, .17, -1.78], c: 'pink', d: 3, b: .01 });
    const h = L.length > 2 ? .56 : .66; let end = 0; L.forEach((l, i) => { b.text(l, { h, z: .12, p: [0, .21, -.95 + i * h * 1.72], r: [-Math.PI / 2, 0, 0], c: i % 2 ? 'vermilion' : 'indigo', d: 3.2, back: 0, floor: false, st: 'normal', wt: 700, tag: 1 }); end = Math.max(end, b.lastWidth / 2); }); // the pencil rests clear of the longest line
    b.box(1.5, .04, .06, { p: [-2.6, .17, 1.95], c: 'ash', d: 3, b: .01 });
    // a pencil, drawn from its point upwards
    b.cyl(.0, .09, .2, { p: [0, .1, 0], r: [Math.PI, 0, 0], c: 'indigo', g: 1, d: 3 }); b.cyl(.09, .27, .5, { p: [0, .45, 0], r: [Math.PI, 0, 0], c: 'bone', g: 1, d: 1.6 }); b.cyl(.27, .27, 2.9, { p: [0, 2.15, 0], seg: 6, c: 'marigold', g: 1, d: 1.5 }); b.cyl(.28, .28, .26, { p: [0, 3.7, 0], c: 'ash', g: 1, d: 1.6 }); b.cyl(.26, .26, .32, { p: [0, 3.98, 0], c: 'pink', g: 1, d: 1.6 });
    const r = b.finish(n, .95, 'marigold', .035); r.pen = [end + .12, -.95 + (L.length - 1) * h * 1.72]; return r;
  },
  contact(n) {
    const b = new Build(), tilt = [-.22, 0, 0]; b.base = M([0, 1.72, 0], tilt); // an envelope, its flap, and the letter inside
    b.box(5.4, 3.4, .1, { p: [0, 0, -.2], c: 'bone', b: .04 }); b.box(5.4, 3.2, .1, { p: [0, -.1, .12], c: 'bone', b: .04, d: 1.2 }); for (const s of [-1, 1]) { b.box(.1, 3.3, .4, { p: [s * 2.66, 0, -.04], c: 'bone', b: .03 }); b.box(3.1, .08, .08, { p: [s * 1.38, -.62, .18], r: [0, 0, -s * .60], c: 'indigo', d: 2 }); }
    b.box(5.4, .1, .4, { p: [0, -1.66, -.04], c: 'bone', b: .03 }); for (let i = 0; i < 9; i++) b.box(.32, .13, .05, { p: [-2.4 + i * .6, -1.56, .18], r: [0, 0, .5], c: i % 2 ? 'vermilion' : 'indigo', d: 3, b: .02 });
    b.base = new T.Matrix4(); // flap, hinged at y = 0 and hanging down
    { const s = []; for (let i = 0; i < 26; i++) { const y0 = -i * .075, w = 5.3 * (1 - i / 26); s.push(w); b.box(w, .085, .1, { p: [0, y0 - .04, 0], c: i > 23 ? 'indigo' : 'bone', g: 1, d: 1.3, b: .02 }); } } for (const s of [-1, 1]) b.box(3.28, .09, .13, { p: [s * 1.32, -.96, 0], r: [0, 0, s * .634], c: 'indigo', g: 1, d: 2 }); b.cyl(.44, .47, .16, { p: [0, -1.72, .08], r: [Math.PI / 2, 0, 0], c: 'vermilion', g: 1, d: 2.4 }); b.text('A', { h: .4, z: .08, p: [0, -1.92, .18], c: 'bone', g: 1, d: 5, back: 0, floor: false });
    b.box(4.9, 3.0, .08, { p: [0, 0, 0], c: 'marigold', g: 2, d: 1.2, b: .03 }); b.text('HELLO@', { h: .58, z: .1, p: [0, .62, .06], c: 'coal', g: 2, d: 3, back: 0, floor: false }); b.text('AKAUSHIK.ORG', { h: .38, z: .1, p: [0, -.12, .06], c: 'indigo', g: 2, d: 3.4, back: 0, floor: false, st: 'normal' });
    return b.finish(n, .9, 'bone', .035);
  },
  // whatever an answer asks for, from a checked and laid out recipe
  recipe(n, { rec, small }, now = () => performance.now()) {
    const until = now() + 4000, b = new Build(), l = layout(clean(rec), s => b.wide(s), { least: small ? .34 : .2 });
    for (const p of l.parts) {
      if (now() > until) throw new Error('the shape took too long');
      const [x, y, z] = p.size, o = { p: p.at, r: p.turn, c: p.color, g: p.group };
      if (p.kind === 'box') b.box(x, y, z, o); else if (p.kind === 'slab') b.box(x, y, z, { ...o, b: Math.min(x, y, z) * .48 }); else if (p.kind === 'ball') b.ball(.5, { ...o, s: p.size }); else if (p.kind === 'cylinder') b.cyl((z || x) / 2, x / 2, y, o); else if (p.kind === 'cone') b.cyl(.02, x / 2, y, o); else if (p.kind === 'ring') b.geo(new T.TorusGeometry(x / 2, Math.min(y, x) / 2, 14, 56), o);
      else if (p.kind === 'lathe') b.lathe(p.points, { ...o, flip: false }); else if (p.kind === 'tube') b.param(tube(p.points, x / 2), p.points.length * 8, 12, o);
      else if (p.kind === 'text') { const m = M(p.at, p.turn).multiply(M([0, -y / 2, 0])); b.base = m; b.text(p.text, { h: y, z, c: p.color, g: p.group, d: small ? 5 : 3, back: .05 }); b.base = new T.Matrix4(); }
    }
    return { ...b.finish(n, .88, l.ground, .035), size: l.size, moves: l.moves };
  },
  studios(n) {
    const b = new Build(), at = [], C = ['vermilion', 'marigold', 'leaf', 'indigo', 'pink', 'sky', 'brick']; C.forEach((c, i) => { const x = (i - 3) * 1.5, s = [.62, .78, .56, .82, .6, .74, .66][i], z = Math.abs(i - 3) * -.28 + (i % 2) * .45, k = i % 3; const P = k === 0 ? [[.001, 0], [.55, .02], [.9, .5], [.95, 1], [.6, 1.6], [.42, 1.8], [.55, 2], [.45, 2.02], [.3, 1.8], [.001, 1.75]] : k === 1 ? [[.001, 0], [.6, .02], [.8, .9], [.95, 1.7], [1.02, 1.72], [.95, 1.9], [.82, 1.88], [.75, 1.6], [.001, 1.5]] : [[.001, 0], [.7, .03], [1, .6], [.8, 1.25], [.34, 1.7], [.32, 2.4], [.46, 2.55], [.38, 2.57], [.22, 2.4], [.001, 2.3]]; b.lathe(P.map(p => [p[0] * s, p[1] * s]), { c, g: i + 1 }); b.cyl(s * .97, s * .97, .1 * s, { p: [0, s * (k === 0 ? .95 : k === 1 ? 1.35 : .62), 0], c: 'bone', g: i + 1, d: 1.4 }); at.push([x, z, s * [2, 1.9, 2.57][k]]); });
    const r = b.finish(n, .86, 'brick', .04); r.at = at; return r;
  },
  chai(n) {
    const b = new Build(), P = [[.001, 0], [.85, .02], [.95, .15], [1.05, .9], [1.3, 1.9], [1.42, 2.4], [1.5, 2.5], [1.44, 2.6], [1.3, 2.52], [1.2, 2.05]]; b.lathe(P, { c: 'brick' }); b.cyl(1.22, 1.2, .06, { p: [0, 2.12, 0], c: 'marigold', cf: () => [.42, .17, .05] }); for (const y of [.55, 1.35]) b.lathe([[1.0 + y * .16, y], [1.09 + y * .16, y + .06], [1.02 + y * .165, y + .12]], { c: 'bone', d: 2 });
    b.cyl(.95, .95, .2, { p: [2.35, .12, .8], c: 'marigold', cf: p => Math.hypot(p.x - 2.35, p.z - .8) < .3 ? rgb.wood : [.62, .28, .06] }); b.cyl(.95, .95, .2, { p: [2.75, .32, .55], r: [.12, 0, -.2], cf: () => [.66, .32, .08] });
    return b.finish(n, .8, 'brick', .05);
  },
};
