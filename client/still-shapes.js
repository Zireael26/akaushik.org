
// ---------- objects made only for still pictures (scripts/render-stills.mjs adds these to the worker) ----------
const tube = (path, r, o) => [(u, v) => {
  const p = path(u), q = path(Math.min(1, u + .002)), s = path(Math.max(0, u - .002));
  const d = [q[0] - s[0], q[1] - s[1], q[2] - s[2]], l = Math.hypot(...d) || 1, t = d.map((x) => x / l);
  const up = Math.abs(t[2]) > .9 ? [0, 1, 0] : [0, 0, 1];
  let a = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]];
  const m = Math.hypot(...a) || 1; a = a.map((x) => x / m);
  const b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]];
  const w = -v * Math.PI * 2, R = typeof r === 'function' ? r(u) : r;
  return [0, 1, 2].map((i) => p[i] + (a[i] * Math.cos(w) + b[i] * Math.sin(w)) * R);
}, 90, 18, o];
Object.assign(SHAPES, {
  // a shop's ledger, and the phone lying against it
  ledger(n) {
    const b = new Build();
    b.box(4.6, .16, 3.5, { p: [-.7, .1, 0], r: [0, .16, 0], c: 'vermilion' });
    b.box(4.4, .72, 3.3, { p: [-.66, .52, 0], r: [0, .16, 0], c: 'bone', d: .9 });
    b.box(4.6, .16, 3.5, { p: [-.7, .95, 0], r: [0, .16, 0], c: 'vermilion', d: 1.2 });
    b.box(.26, 1.0, 3.5, { p: [-2.95, .52, .37], r: [0, .16, 0], c: 'coal' });
    b.box(2.2, .06, .9, { p: [-.5, 1.05, -.35], r: [0, .16, 0], c: 'bone', d: 1.6, b: .02 });
    b.text('1,240', { h: .42, z: .1, p: [-.5, 1.1, -.18], r: [-Math.PI / 2, 0, .16], c: 'indigo', d: 3, back: 0, floor: false });
    b.box(1.55, 3.0, .22, { p: [2.75, 1.42, .75], r: [-.3, -.32, 0], c: 'coal', b: .16 });
    b.box(1.34, 2.6, .06, { p: [2.71, 1.47, .87], r: [-.3, -.32, 0], c: 'leaf', d: 1.4, b: .06 });
    for (const [x, y, w, c] of [[2.55, 2.15, .85, 'bone'], [2.9, 1.65, .8, 'marigold'], [2.6, 1.12, .9, 'bone']])
      b.box(w, .34, .1, { p: [x, y, .93 - (y - 1.47) * .3], r: [-.3, -.32, 0], c, d: 2.4, b: .1 });
    return b.finish(n, .88, 'marigold', .045);
  },
  // a bridge with its middle gone. The lamp on it works perfectly.
  gap(n) {
    const b = new Build();
    for (const s of [-1, 1]) {
      b.box(3.2, .34, 2.0, { p: [s * 3.0, 2.0, 0], c: 'brick' });
      b.box(.62, 1.9, 1.7, { p: [s * 3.9, .95, 0], c: 'bone' });
      b.box(.62, 1.9, 1.7, { p: [s * 2.0, .95, 0], c: 'bone' });
      for (let i = 0; i < 4; i++) for (const z of [-.86, .86]) b.box(.12, .72, .12, { p: [s * (1.75 + i * .85), 2.5, z], c: 'indigo', d: 1.6, b: .03 });
      for (const z of [-.86, .86]) b.box(2.9, .13, .13, { p: [s * 3.02, 2.86, z], c: 'indigo', d: 1.6, b: .03 });
    }
    b.cyl(.09, .11, 1.9, { p: [-1.62, 3.1, .5], c: 'coal' }); b.ball(.42, { p: [-1.62, 4.25, .5], c: 'vermilion', d: 1.6 });
    for (const [x, z, a] of [[-.55, .5, .5], [.35, -.3, -.4], [.15, .95, 1.1], [-.2, -.85, .2]]) b.box(.75, .3, .5, { p: [x, .16, z], r: [.1, a, .12], c: 'brick' });
    return b.finish(n, .9, 'brick', .05);
  },
  // the same sand through a small funnel and a big one
  funnels(n) {
    const b = new Build();
    const fun = (x, s, c, h) => {
      b.lathe([[.14, 0], [.16, .9], [1.2, 2.1], [1.3, 2.3], [1.22, 2.36], [1.08, 2.12], [.05, 1.0]].map(([r, y]) => [r * s, h + y * s]), { c });
      b.lathe([[.001, h + 2.02 * s + .5 * s], [.5 * s, h + 2.02 * s + .3 * s], [1.05 * s, h + 2.05 * s]], { c: 'marigold', d: 1.3 });
      b.cyl(.075 * s, .1 * s, h + .1, { p: [x * 0, (h + .1) / 2, 0], c: 'marigold', d: 1.6 });
    };
    const at = (x, f) => { const from = b.parts.length; b.base = mat([x, 0, 0]); f(); b.base = mat(); return from; };
    at(-2.5, () => { fun(0, .8, 'sky', 1.2); b.lathe([[.001, .42], [.4, .22], [.9, .01]], { c: 'marigold' }); for (const s of [-1, 1]) b.box(.14, 2.2, .14, { p: [s * .95, 1.1, 0], c: 'coal' }); b.lathe([[.86, 2.14], [1.04, 2.2], [.86, 2.27]], { c: 'coal', d: 1.6 }); });
    at(1.7, () => { fun(0, 1.45, 'indigo', 1.35); b.lathe([[.001, 1.15], [.9, .55], [2.1, .01]], { c: 'marigold' }); for (const s of [-1, 1]) b.box(.2, 3.1, .2, { p: [s * 1.75, 1.55, 0], c: 'coal' }); b.lathe([[1.5, 3.0], [1.86, 3.08], [1.5, 3.18]], { c: 'coal', d: 1.6 }); });
    return b.finish(n, .9, 'marigold', .045);
  },
  // a plug on its way to a socket that was made for another
  plug(n) {
    const b = new Build();
    b.box(2.9, 2.9, .5, { p: [2.4, 1.5, -.4], r: [0, -.42, 0], c: 'bone', b: .24 });
    b.base = mat([2.4, 1.5, -.4], [0, -.42, 0]);
    b.cyl(.98, .98, .1, { p: [0, 0, .28], r: [Math.PI / 2, 0, 0], c: 'ash', d: 1.3 });
    for (const [x, y] of [[-.38, -.22], [.38, -.22], [0, .42]]) b.cyl(.17, .17, .1, { p: [x, y, .34], r: [Math.PI / 2, 0, 0], c: 'coal', d: 3 });
    b.base = mat([-.9, 1.35, 1.9], [0, 1.15, 0]);
    b.cyl(.78, .62, 1.5, { p: [0, 0, 0], r: [Math.PI / 2, 0, 0], c: 'marigold' });
    b.cyl(.84, .84, .2, { p: [0, 0, .8], r: [Math.PI / 2, 0, 0], c: 'vermilion', d: 1.4 });
    for (const [x, y] of [[-.34, -.2], [.34, -.2], [0, .38]]) b.cyl(.13, .13, .75, { p: [x, y, 1.25], r: [Math.PI / 2, 0, 0], c: 'slate', d: 2.4 });
    b.base = mat();
    b.param(...tube((u) => [-1.6 - u * 3.4, 1.3 * (1 - u) ** 2 + .17 + Math.sin(u * Math.PI) * .05, 1.55 + Math.sin(u * 5.2) * .75], .17, { c: 'indigo', d: 1.5 }));
    return b.finish(n, .88, 'indigo', .045);
  },
  hook(n) {
    const b = new Build(), R = 1.35;
    b.param(...tube((u) => { if (u < .42) return [1.0, 4.6 - u / .42 * 2.9, 0]; const a = (u - .42) / .58 * Math.PI * 1.12; return [1.0 - R + R * Math.cos(a), 1.7 - R * Math.sin(a) + Math.max(0, a - Math.PI) * .9, 0]; }, (u) => u > .86 ? .3 * (1 - (u - .86) / .15) + .03 : .3, { c: 'vermilion' }));
    b.lathe([[.34, -.13], [.62, 0], [.34, .13]], { p: [1.0, 5.0, 0], r: [Math.PI / 2, 0, 0], c: 'vermilion', d: 2 });
    b.cyl(.36, .2, .75, { p: [-2.02, 1.98, 0], r: [0, 0, .75], c: 'vermilion', d: 1.5 });
    b.box(2.5, .22, 1.7, { p: [.4, .11, 0], c: 'wood' });
    b.param(...tube((u) => [1.0 + Math.sin(u * 3) * .5 + u * 2.2, 5.1 - u * u * 5.0, u * 1.2], .08, { c: 'bone', d: 2.2 }));
    return b.finish(n, .84, 'vermilion', .05);
  },
  // a signpost whose two arms disagree
  signpost(n) {
    const b = new Build();
    b.cyl(.17, .2, 5, { p: [0, 2.5, 0], c: 'wood' }); b.ball(.3, { p: [0, 5.1, 0], c: 'vermilion', d: 1.6 });
    const arm = (y, a, c, ink, text) => {
      b.base = mat([0, y, .1], [0, a, 0]); const s = Math.cos(a) > 0 ? 1 : -1;
      b.box(4.3, 1.05, .26, { p: [1.55, 0, 0], c, b: .06 }); b.box(.76, .76, .26, { p: [3.7, 0, 0], r: [0, 0, Math.PI / 4], c, b: .05 });
      b.text(text, { h: .44, z: .12, p: [1.6, -.22, s * .17], r: [0, s > 0 ? 0 : Math.PI, 0], c: ink, d: 3, back: 0, floor: false }); b.base = mat();
    };
    arm(4.1, .12, 'marigold', 'coal', 'THIS REPO'); arm(2.75, Math.PI - .16, 'indigo', 'bone', 'THAT REPO');
    b.lathe([[.001, .5], [.7, .3], [1.3, .02]], { c: 'marigold' });
    return b.finish(n, .88, 'marigold', .045);
  },
  // six labels, all changed on one day
  labels(n) {
    const b = new Build(), C = ['marigold', 'vermilion', 'leaf', 'indigo', 'pink', 'sky'];
    C.forEach((c, i) => {
      const x = (i % 3 - 1) * 2.8 + (i > 2 ? .7 : -.7), z = i > 2 ? 2.2 : -1.6, a = [-.14, .05, .2, .1, -.12, .08][i];
      b.base = mat([x, 0, z], [0, a, 0]);
      b.box(2.05, 1.12, .24, { p: [0, 1.25, 0], c, b: .1 }); b.box(.15, .75, .15, { p: [0, .36, 0], c: 'wood' });
      b.text(i === 1 ? 'OLD' : 'NEW', { h: .5, z: .12, p: [0, 1.0, .16], c: i === 1 || i === 3 || i === 2 ? 'bone' : 'coal', d: 3, back: 0, floor: false });
      b.base = mat();
    });
    return b.finish(n, .9, 'bone', .045);
  },
  // a wheel that would go round for ever, with a stop under it on both sides
  brakes(n) {
    const b = new Build(), R = 1.9;
    b.lathe([[R - .32, -.42], [R, -.42], [R, .42], [R - .32, .42], [R - .32, -.42]], { p: [0, R, 0], r: [Math.PI / 2, 0, 0], c: 'indigo' });
    for (let i = 0; i < 4; i++) b.box(.24, R * 2 - .5, .26, { p: [0, R, 0], r: [0, 0, i * Math.PI / 4 + .2], c: 'marigold', d: 1.3 });
    b.cyl(.46, .46, .7, { p: [0, R, 0], r: [Math.PI / 2, 0, 0], c: 'bone', d: 1.4 });
    for (const s of [-1, 1]) { b.box(1.15, .62, 1.25, { p: [s * 1.62, .31, 0], c: 'vermilion', b: .08 }); b.box(.8, .3, 1.15, { p: [s * 1.42, .72, 0], r: [0, 0, s * .62], c: 'vermilion', b: .05 }); }
    return b.finish(n, .88, 'marigold', .05);
  },
  // the site itself, before the sand is dry
  castle(n) {
    const b = new Build();
    const tower = (x, z, r, h) => { b.cyl(r, r * 1.12, h, { p: [x, h / 2, z], c: 'marigold' }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.box(r * .52, .32, .3, { p: [x + Math.cos(a) * r * .82, h + .14, z + Math.sin(a) * r * .82], r: [0, -a + Math.PI / 2, 0], c: 'marigold', b: .04 }); } };
    tower(-2.1, -.5, .85, 1.9); tower(1.1, -.6, .85, 1.9); tower(-.5, -1.0, 1.0, 2.9); b.box(2.9, 1.25, .8, { p: [-.5, .62, -.25], c: 'marigold' }); b.box(.75, .85, .2, { p: [-.5, .42, .2], c: 'wood', d: 1.5, b: .2 });
    b.cyl(.05, .05, 1.5, { p: [-.5, 3.7, -1.0], c: 'coal', d: 2 }); b.box(.85, .5, .06, { p: [-.05, 4.15, -1.0], c: 'vermilion', d: 2.4, b: .02 });
    b.base = mat([3.35, .92, 1.1], [0, .35, 1.32]);
    b.lathe([[.001, -1], [.72, -1], [.98, .9], [1.08, .92], [1.08, 1.04], [.92, 1.04], [.66, -.86], [.001, -.86]], { c: 'indigo' }); b.lathe([[.79, -.2], [.9, -.17], [.92, .12], [.83, .1]], { c: 'bone', d: 1.6 });
    b.base = mat();
    return b.finish(n, .86, 'marigold', .06);
  },
});
