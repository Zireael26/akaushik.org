import * as T from '../lib/three-lite.js';
import { Matter } from './engine.js';
import { understand, LABEL } from './understand.js';
import { scenes, SAY, kit, clamp, ss, mix } from './scenes.js';
import { rgb } from './shapes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, qs = new URLSearchParams(location.search);
const small = Math.min(innerWidth, innerHeight) < 600 || (matchMedia('(pointer: coarse)').matches && innerWidth < 1100);
const SCENES = scenes({ small, tall: innerWidth < innerHeight, calm }), live = () => document.body.className === 'live';

// ---------- the matter, and the worker that shapes it ----------
let M, worker, jobs = new Map(), jid = 0; const cache = new Map();
const fresh = s => { s.tar.dispose(); s.kol.dispose(); };
function make(shape, args) {
  const key = shape + JSON.stringify(args || 0); if (cache.has(key)) { const p = cache.get(key); cache.delete(key); cache.set(key, p); return p; }
  const p = new Promise((ok, no) => { const id = ++jid; jobs.set(id, { ok, no }); worker.postMessage({ id, shape, args, n: M.n }); }); cache.set(key, p); p.catch(() => cache.delete(key));
  if (cache.size > 5) { const [k, old] = [...cache][0]; cache.delete(k); old.then(s => { if (M.u.tTar.value !== s.tar && st.next?.d !== s) fresh(s); else cache.set(k, old); }).catch(() => {}); }
  return p;
}
const st = { id: null, phase: 'wait', t: 0, step: 0, s: {}, live: 0, since: 0, age: 0, next: null, token: 0, conf: 1, dt: 0, hot: -1 };
const ctx = () => kit({ s: st.s, step: st.step, tint: M.tints, dt: st.dt, t: st.live, since: st.since, age: st.age, hot: st.hot, hue: st.hue, slot: st.d?.slot, at: st.d?.at, pen: st.d?.pen });

function frame(sc, extra = {}) {
  const asp = innerWidth / innerHeight, nar = innerWidth <= 760, tan = Math.tan(12 * Math.PI / 180), aw = nar ? (sc.panel ? 1.0 : .95) : sc.panel ? .60 : .92, ah = nar ? (sc.panel ? .42 : .62) : .64;
  const dist = Math.max(sc.w / (2 * tan * asp * aw), sc.h / (2 * tan * ah)) * (extra.zoom ?? 1);
  Object.assign(M.goal, { az: sc.az, el: sc.el, dist, tx: extra.tx ?? 0, ty: sc.ty, tz: 0, ox: !nar && sc.panel ? .33 : 0, oy: nar ? (sc.panel ? .47 : .27) : sc.panel ? .13 : .25, sa: sc.sa, se: sc.se });
  if (!extra.zoom) fences(sc, nar);
}
// the words are part of the ground: loose sand stops short of them
function fences(sc, nar) {
  const W = innerWidth, H = innerHeight, box = e => e?.getBoundingClientRect(), g = M.goal, inside = [g.tx, g.tz]; let top = box($('#read')).top;
  if (st.id === 'name') top = Math.min(top, box($('#p-name h1')).top); else if (nar && sc.panel) top = box($('main')).top;
  M.fence(0, [0, top - 12], [W, top - 12], inside);
  if (!nar && sc.panel) { const x = Math.min(W * .46, box($('main')).right + 6); M.fence(1, [x, H * .42], [x, H * .8], inside); } else M.u.uF1.value.set(-1, 0, 40);
}
async function go(id, { args, conf = 1, ash = false, say, step = 0 } = {}) {
  const sc = SCENES[id], tk = ++st.token, first = !st.id; st.id = id; st.hot = -1; kick(); panel(sc.panel || id === 'name' ? id : null);
  if (say != null) read(say);
  const data = make(id, args || sc.args);
  st.phase = first ? 'first' : 'tear'; M.u.uAsh.value = ash ? 1 : 0; st.t = 0; st.ash = ash; st.next = null; if (!touching) home(sc);
  if (calm || first) frame(sc); else st.turn = sc;
  let d; try { d = await data; } catch (e) { console.error(e); return; } if (tk !== st.token) return;
  st.next = { d, conf, sc, id, step }; kick(); if (calm) { swap(); settle(); }
}
function swap() {
  const { d, conf, sc, step } = st.next; st.d = d; M.u.uAsh.value = 0; M.lift = !!sc.lift; M.setTargets(d); M.conf = st.conf = conf; M.u.uRel.value = 2; M.u.uWave.value = 0; st.phase = 'build'; st.t = st.live = st.since = st.age = 0; M.u.uBed.value.set(sc.w * (sc.panel ? .44 : .5), 3.3); st.step = step; st.s = {}; st.opened = false; $$('[data-pot]').forEach(b => b.setAttribute('aria-pressed', false)); $$('[data-title]').forEach((b, i) => b.setAttribute('aria-pressed', !i)); st.sc = sc; st.next = null; steps(); st.dt = 9;
  if (sc.pose) { sc.pose(M.groups, ctx()); M.groups.forEach((g, i) => M.groupsPrev[i].copy(g)); M.track(0); M.setPick(d.pick); }
}
// same scene, new words on it: grains already in place simply walk to their new ones
async function rewrite(args) {
  const tk = ++st.token, d = await make(st.id, args); if (tk !== st.token) return; if (st.phase !== 'live') { st.next = { d, conf: 1, sc: SCENES[st.id], id: st.id, step: 0 }; if (st.phase !== 'tear') swap(); if (calm) settle(); return; }
  const was = M.groups.map(g => g.clone()); st.d = d; M.setTargets(d, true); M.groups.forEach((g, i) => { g.copy(was[i]); M.groupsPrev[i].copy(was[i]); }); st.age = 0; kick(); M.wake(4); if (calm) settle();
}
const GONE = ['All of it, gone. It comes back the way it was built: foundations first.', 'Flat again. Watch the bottom layer go first.', 'You are good at this. Up it comes.']; let gone = 0;
function direct(dt) {
  st.t += dt; const u = M.u; st.dt = dt; if (st.phase !== 'tear') { st.since += dt; st.age += dt; }
  if (st.turn && st.t > .38) { frame(st.turn); st.turn = null; }
  if (st.phase === 'first' && st.next && st.t > 1.15) swap();
  if (st.phase === 'tear') { u.uRel.value = 1.05 - ss(0, .85, st.t) * 1.1; if (st.next && st.t > (st.ash ? 1.5 : .72)) swap(); }
  if (st.phase === 'build') { u.uWave.value = clamp(st.t / 2.0) * 1.06 + (st.t > 2.2 ? 1 : 0); if (st.t > 2.7) { st.phase = 'live'; snd?.thud(.35, 110); } }
  // nothing left standing: let the last of it fall, hold a breath, then raise it all again from the foundations
  if (st.phase === 'live' && M.held && M.down > .84) { st.phase = 'gone'; st.t = 0; u.uRel.value = -.1; u.uBurst.value.set(M.ballPos.x, 0, M.ballPos.z, 5.5); read(GONE[gone++ % GONE.length]); snd?.thud(1, 58); }
  if (st.phase === 'gone') { u.uWave.value = 0; if (st.t > 1.5) { u.uRel.value = 2; M.downAt.fill(-99); st.phase = 'rise'; st.t = 0; } }
  if (st.phase === 'rise') { u.uWave.value = Math.pow(clamp(st.t / 3.4), .8) * 1.06 + (st.t > 3.6 ? 1 : 0); if (st.t > 4) { st.phase = 'live'; snd?.thud(.5, 96); } }
  u.uGather.value = st.phase === 'rise' || st.phase === 'build' ? 1 : 0;
  if (st.phase === 'live') st.live += dt;
  if (st.id === 'contact' && st.phase === 'live' && st.live > .5 && !st.opened) { st.opened = true; step(1); }
  if (st.sc?.pose && st.phase !== 'tear') { const x = st.sc.pose(M.groups, ctx()); if (x) frame(st.sc, x); }
}

// ---------- words on the page ----------
const read = t => { $('#read').textContent = t; };
function panel(id) { $$('article').forEach(a => { const on = a.id === 'p-' + id; a.classList.toggle('on', on); a.inert = live() && !on; a.scrollTop = 0; }); $$('nav a').forEach(a => { const on = a.hash === '#' + id; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on && innerWidth <= 760) a.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }); document.body.dataset.scene = id || 'free'; fit(); }
function steps() { const a = $('article.on'); if (!a) return; $$('[data-step]', a).forEach(b => b.setAttribute('aria-pressed', +b.dataset.step === st.step)); $$('[data-for]', a).forEach(p => p.classList.toggle('on', p.dataset.for.split(' ').includes(String(st.step)))); fit(); }
function step(k) { st.step = k; st.since = 0; steps(); kick(); M.wake(2); if (calm) settle(); }
function ask(list) { const c = $('#choice'); c.replaceChildren(...list.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { ask([]); f(); }; return b; })); c.hidden = !list.length; }
const lines = t => { const w = t.toUpperCase().split(/\s+/), o = ['']; for (const x of w) { if (o.at(-1) && (o.at(-1) + ' ' + x).length > 9) o.push(x); else o[o.length - 1] = (o.at(-1) + ' ' + x).trim(); } return o.slice(0, 3).map(s => s.slice(0, 16)); };
const setHash = h => { if (location.hash !== h) history.pushState(null, '', h); };
const visit = (id, say = SAY[id]) => { setHash(id === 'name' ? '#home' : '#' + id); go(id, { say }); };
const spell = t => { setHash('#say'); go('word', { args: { lines: lines(t) }, say: 'Your word, in sand. I can spell it. I don’t claim to know it.' }); };
const WRITE = ['Write to Abhishek', () => visit('contact', 'This goes straight to Abhishek.')];
const TOPIC = { price: 'There is no price on this page, so I won’t make one up. Ask, and you will get a real one.', availability: 'Availability isn’t written here, so I won’t guess.', CV: 'There is no CV on this page. The work is here, and you can ask for the rest.' };
const PRIVATE = { said: 'That is private, so the sheet stays on.', people: 'Other people’s details are theirs. The sheet stays on.', bluehost: 'What it does, I can tell you. How it works inside is not mine to tell.' };

function answer(raw) {
  const q = raw.trim(), r = understand(q); ask([]);
  if (r.kind === 'empty') return $('#q').focus();
  if (r.kind === 'word') { setHash('#say'); return go('word', { args: { lines: lines(r.text) }, say: { sum: q.replace(/=.*$/, '') + ' is ' + r.text + '. Worked out just now, not looked up.', spell: 'Spelled as you asked.', you: 'Hello, ' + r.text + '. Nothing you type leaves this page.', greet: 'Hello to you too. Try “truck”, “kitaab” or something I can’t know.', sand: 'No AI model in here. A word list, a check for typos and a score for how sure it is, all on this page.', thanks: 'Any time.', bye: 'The sand will be here.', praise: 'That is kind. Now knock it over.' }[r.why] }); }
  if (r.kind === 'private') { setHash('#private'); go('private', { say: PRIVATE[r.why] }); return ask([r.why === 'bluehost' ? ['What it does', () => visit('bluehost')] : ['Show me the work', () => visit('work')]]); }
  if (r.kind === 'help') { visit('contact', 'Quite possibly. Say what your business does on paper today, and you will get a plain answer.'); return ask([['See Neev, made for distributors', () => visit('neev')]]); }
  if (r.kind === 'record') { setHash('#unknown'); go('record', { ash: true, conf: .93, say: TOPIC[r.topic] || 'I understood “' + r.word + '”, but nothing on this site answers it. So I won’t guess.' }); if (r.to) ask([WRITE]); return; }
  if (r.kind === 'unknown') {
    setHash('#unknown'); go('unknown', { ash: true, conf: .93, say: 'Nothing I know matches ' + (r.left.length ? '“' + r.left.slice(0, 4).join(' ') + '”' : 'that') + '. I’d rather fall apart than make something up.' });
    return ask([...(r.near ? [['Did you mean “' + r.near.word + '”?', () => visit(r.near.id)]] : []), ...(q.length <= 24 ? [['Just spell it for me', () => spell(q)]] : [])]);
  }
  setHash(r.id === 'name' ? '#home' : '#' + r.id);
  if (r.asked) { go(r.id, { say: r.say || (r.why === 'free' ? 'I don’t know the calendar, so I won’t guess. This is how you ask.' : SAY[r.id]) }); return; }
  const v = r.via[0], typo = r.via.find(v => v[2] < .95), how = typo ? 'Read “' + typo[0] + '” as “' + typo[1] + '”. ' : v[0].toLowerCase() !== r.id ? 'Matched “' + r.via.slice(0, 2).map(v => v[0]).join('” and “') + '”. ' : '';
  if (r.sure) return go(r.id, { say: how + SAY[r.id] });
  // unsure: the shape is built loosely, and visibly fails to hold, until the visitor settles it
  const c = clamp(r.conf, .3, .69); go(r.id, { conf: c * .8, say: how + 'I’m not sure, so it won’t hold together. Did you mean ' + LABEL[r.id] + (r.rival ? ', or ' + LABEL[r.rival] : '') + '?' });
  ask([['Yes, ' + LABEL[r.id], () => { firm = 1; kick(); read('Good. Holding.'); }], ...(r.rival ? [[LABEL[r.rival][0].toUpperCase() + LABEL[r.rival].slice(1), () => visit(r.rival)]] : []), [r.rival ? 'Neither' : 'No', () => { setHash('#unknown'); go('unknown', { ash: true, conf: .93, say: 'Then I don’t know. Thank you for telling me.' }); }]]);
}
let firm = 0;

// ---------- sound ----------
let snd = null, wasUp = false, hits = 0;
async function sound() {
  const b = $('#sound'); if (!snd) { const { Sound } = await import('./sound.js'); snd = new Sound(); snd.c.resume(); } else snd.toggle();
  b.textContent = snd.on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', snd.on);
}
function hear(dt) {
  if (!snd?.on) return; const p = M.ballPos, up = p.y > M.ballR + .12; if (wasUp && !up) snd.thud(.7); wasUp = up; hits = hits * Math.exp(-dt * 9) + (M.hits || 0) * 14; M.hits = 0;
  snd.feel({ flow: st.phase === 'tear' || st.phase === 'gone' ? .85 : st.phase === 'build' ? .7 * (1 - ss(1.6, 2.7, st.t)) : st.phase === 'rise' ? .6 * (1 - ss(2.8, 4, st.t)) : M.time - M.broke < 4 ? .1 : 0, hit: Math.min(1, hits), speed: M.speed, x: clamp(p.x / 8, -.8, .8), ground: !up });
}

// ---------- time ----------
let last = 0, raf = 0, touching = false, idle = 0, moved = false, still = 0; const fps = window.__fps = [], keys = new Set();
// if this machine is slower, ask a little less of it, smoothly; when it has kept up for a while, ask for more again
const Q = { q: 1, want: 1, late: 0, good: 0, patience: 6, seen: 0 };
function pace(raw) {
  if (qs.has('fixed') || raw > .25) return; if (++Q.seen < 50) return; const late = raw > 1 / 46 && window.__work; Q.late = Q.late * .97 + (late ? .03 : 0); Q.good = late ? 0 : Q.good + raw;
  if (Q.late > .3) { Q.want = Math.max(0, Q.want - .14); Q.late = .08; if (Q.up) { Q.patience = Math.min(120, Q.patience * 2); Q.up = false; } }
  else if (Q.good > Q.patience && Q.want < 1) { Q.want = Math.min(1, Q.want + .07); Q.good = 0; Q.up = true; }
  if (Math.abs(Q.want - Q.q) > .001) { const s = Math.min(.45 * raw, Math.abs(Q.want - Q.q)); Q.q += Math.sign(Q.want - Q.q) * s; M.setQuality(Q.q); }
}
function settle() { for (let i = 0; i < 6; i++) { st.dt = 9; const x = st.sc?.pose?.(M.groups, ctx()); if (x) frame(st.sc, x); } M.u.uWave.value = 2; for (let i = 0; i < 3; i++) { M.snapCam(); M.camera(0); M.step(1 / 60); } M.render(); } // reduced motion: one finished picture
function kick() { still = 0; if (!raf && M && live() && !calm && !document.hidden && !qs.has('manual')) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now) {
  const raw = (now - last) / 1000; last = now; raf = 0; if (!live() || document.hidden) return; if (still < 90) raf = requestAnimationFrame(tick); // nothing has moved for a while: stop altogether until something does
  if (raw > .5) return; fps.push(raw * 1000); if (fps.length > 600) fps.shift(); pace(raw); work(Math.min(raw, 1 / 30), true);
}
function work(dt, paint) {
  if (firm) { M.conf += (1 - M.conf) * (1 - Math.exp(-dt * 2.4)); if (M.conf > .995 || st.phase === 'tear') { if (st.phase !== 'tear') M.conf = 1; firm = 0; } }
  if (keys.size) roll(dt); else idle += dt; if (touching && idle > 2.2) release();
  if (!moved && !window.dbg?.skipShow && st.id === 'name' && st.phase === 'live') show(st.live);
  direct(dt); M.camera(dt); if (st.phase !== 'live' || st.live < 3) M.wake(); const busy = M.busy, sees = M.moving > 2e-5 || M.dirty; if (busy) M.step(dt); if (paint && (busy || sees)) M.render(); window.__work = busy ? 2 : sees ? 1 : 0; still = busy || sees ? 0 : still + 1; hear(dt);
}
// if nobody has touched it yet, the ball shows once that the letters are real
function show(t) { if (t > .15 && t < 3.6) { M.held = true; M.hand = null; const k = ss(.15, 3.5, t); M.ballTarget.set(mix(M.box.x1 + 1.4, -1.2, k), M.ballR, M.box.z1 - .35 + Math.sin(k * 3) * .5); } else if (t > 3.6 && t < 3.8) release(); }
function release() { touching = false; home(SCENES[st.id] || SCENES.name); }
// let go, and the ball rolls out of the way: forward into the nearest clear lane, sideways, and home. It never rolls through a row it can go round.
function home(sc) {
  M.held = false; M.hand = null; const p = M.ballPos, R = M.ballR, b = M.box, to = [innerWidth <= 760 ? Math.min(sc.park[0], sc.w * .32) : sc.park[0], R, sc.park[1]], path = []; if (!b) { M.path = [to]; return; }
  const rowsZ = [...new Set((M.marks || []).map(m => m.z))].sort((a, b) => a - b), front = b.z1 + R + .25;
  if (p.z < front - .1 && p.x > b.x0 - R && p.x < b.x1 + R) { let lane = front; for (let i = 0; i < rowsZ.length - 1; i++) if (p.z < rowsZ[i + 1] - .8) { lane = (rowsZ[i] + rowsZ[i + 1]) / 2; break; } path.push([p.x, R, lane]); if (lane < front - .1) { const s = p.x + (to[0] > 0 ? 1.5 : -1.5) > 0 ? b.x1 + R + .35 : b.x0 - R - .35; path.push([s, R, lane], [s, R, front]); } }
  M.path = [...path, to]; M.wake(1);
}
function roll(dt) { // arrow keys: the same hand, moved by keyboard
  idle = 0; touching = M.held = moved = true; if (!M.hand) { const v = M.ballPos.clone().project(M.cam); M.hand = { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; } const s = Math.max(innerWidth, 700) * .42 * dt, h = M.hand;
  h.x = clamp(h.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * s, 10, innerWidth - 10); h.y = clamp(h.y + ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * s, 10, innerHeight - 10);
}

function hands(cv) {
  let from = null; const at = e => { idle = 0; touching = M.held = moved = true; M.hand = { x: e.clientX, y: e.clientY }; kick(); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, e.timeStamp]; at(e); if (document.activeElement === $('#q') && e.pointerType !== 'mouse') $('#q').blur(); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) at(e); });
  cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') release(); if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8 && e.timeStamp - from[2] < 400) tap(e.clientX, e.clientY); from = null; }); cv.addEventListener('pointercancel', release);
  cv.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); keys.add(e.key); kick(); } }); cv.addEventListener('keyup', e => keys.delete(e.key)); cv.addEventListener('blur', () => keys.clear());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); revive(); });
}
// a tap on a thing on the shelf opens it; a tap on a pot turns it
function tap(x, y) { const at = st.d?.at; if (!at || st.phase !== 'live') return; const h = M.reach(x, y); if (!h.on) return; let b = -1, d = 1.3; at.forEach(([X, Z], i) => { const q = Math.hypot(h.x - X, (h.z - Z) * .6); if (q < d) { d = q; b = i; } }); if (b < 0) return; if (st.id === 'work') visit($$('#p-work .list a')[b].hash.slice(1)); else if (st.id === 'studios') pot(b); }
function pot(i) { st.hot = st.hot === i ? -1 : i; $$('#p-studios button').forEach((b, k) => b.setAttribute('aria-pressed', k === st.hot)); kick(); M.wake(3); if (calm) settle(); }

function matter() {
  M = new Matter($('#matter'), { size: +qs.get('grains') || (small ? 512 : (navigator.hardwareConcurrency || 8) < 8 ? 760 : 960), dpr: 2, taps: small ? 9 : 14, shadow: small ? 1536 : 3072, calm }); if (!calm) hands($('#matter'));
}
// the graphics card can drop everything at any moment. Start again on a clean canvas, in the same scene.
let lost = 0;
function revive() {
  if (++lost > 3) return plain(true, true); cancelAnimationFrame(raf); raf = 0; const old = $('#matter'), cv = old.cloneNode(false), was = st.id, args = st.id === 'word' ? st.args : undefined; const m = M; old.replaceWith(cv); try { m.dispose(); } catch {} cache.clear();
  setTimeout(() => { try { matter(); } catch (e) { return plain(true, true); } st.id = null; st.sc = null; st.d = null; st.token++; Q.q = Q.want = 1; go(was === 'word' ? 'name' : was || 'name', { args, say: 'The graphics card let go for a moment. Building again.' }); setTimeout(() => { lost = 0; }, 60000); }, 250);
}
function boot() {
  matter(); worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data: d }) => { const j = jobs.get(d.id); jobs.delete(d.id); if (d.error) return j.no(new Error(d.error)); j.ok({ ...d, tar: M.dt(d.tar, T.FloatType), kol: M.dt(d.kol, T.UnsignedByteType) }); };
  worker.onerror = e => { console.error('shape worker', e.message); plain(true, true); };
  document.body.className = 'live';
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { M.par.x = e.clientX / innerWidth * 2 - 1; M.par.y = e.clientY / innerHeight * 2 - 1; kick(); } if (e.target.id !== 'matter' && touching && e.pointerType === 'mouse') release(); });
  document.addEventListener('pointerleave', () => touching && release()); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { M.resize(); if (st.sc || st.id) frame(SCENES[st.id]); if (calm) settle(); else kick(); }, 60); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; keys.clear(); } else kick(); snd?.c[document.hidden ? 'suspend' : 'resume'](); });
  const h = location.hash.slice(1), id = SCENES[h] && LABEL[h] ? h : 'name'; go(id, { say: hello(id) });
  if (matchMedia('(pointer: fine)').matches && id === 'name') $('#q').focus({ preventScroll: true });
}
// the panel ends where the dock begins, and scrolls only if it has to
const fit = () => { document.body.style.setProperty('--dock', Math.round(innerHeight - $('#dock').getBoundingClientRect().top) + 'px'); const a = $('article.on'); $$('article.tall').forEach(x => x !== a && x.classList.remove('tall')); if (a && live() && a.id !== 'p-name') a.classList.toggle('tall', innerWidth > 760 && a.scrollHeight > a.clientHeight + 6); };
{ const ro = new ResizeObserver(fit); ro.observe($('#dock')); ro.observe($('main')); }
const hello = id => id === 'name' ? 'This sand works the same way. Push it, or ask it for a truck, tarazu, or something it can’t know.' : SAY[id];
function route() { const h = location.hash.slice(1) || 'home', id = h === 'home' ? 'name' : h; if (id === st.id || !SCENES[id] || !LABEL[id] || !M || !live()) return; ask([]); $('#q').value = id === 'name' ? '' : LABEL[id]; go(id, { say: hello(id) }); }
function plain(on, broken) { document.body.className = on ? 'plain' + (broken ? ' nogl' : '') : 'live'; $$('article').forEach(a => a.inert = !on && !a.classList.contains('on')); $$('article button:not([data-copy])').forEach(b => b.disabled = on); $('#plain').textContent = on ? 'Back to the sand' : 'Text only'; $('#plain').setAttribute('aria-pressed', on); cancelAnimationFrame(raf); raf = 0; if (!on) { M.dirty = true; if (calm) settle(); else kick(); route(); } scrollTo(0, 0); }

$('#ask').addEventListener('submit', e => { e.preventDefault(); answer($('#q').value); if (matchMedia('(pointer: coarse)').matches) $('#q').blur(); else $('#q').select(); });
$('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { $('#q').value = ''; location.hash = '#home'; } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), b = e.target.closest('button');
  if (a && a.hash !== '#q') { e.preventDefault(); if (live()) { setHash(a.hash); route(); } else $('#p-' + (a.hash === '#home' ? 'name' : a.hash.slice(1)))?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  if (!b) return; const t = b.dataset;
  if (t.step) step(+t.step);
  if (t.hue) { st.hue = rgb[t.hue]; $$('[data-hue]').forEach(x => x.setAttribute('aria-pressed', x === b)); kick(); M.wake(2); if (calm) settle(); }
  if (t.pot) pot(+t.pot);
  if (t.title) { $$('[data-title]').forEach(x => x.setAttribute('aria-pressed', x === b)); rewrite({ title: t.title }); }
  if (t.copy) navigator.clipboard?.writeText(t.copy).then(() => read('Copied: ' + t.copy), () => read('Copying is blocked here. The address is ' + t.copy)).finally(() => { st.s.nod = 1; if (!st.step) step(1); kick(); M.wake(2); });
});
// pointing at a line of the list lifts the matching thing off the shelf
for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) { $('#p-work').addEventListener(on, e => { const i = $$('#p-work .list a').indexOf(e.target.closest('a')); if (i >= 0 && st.id === 'work') { st.hot = i; kick(); M.wake(2); if (calm) settle(); } }); $('#p-work').addEventListener(off, () => { if (st.id === 'work') { st.hot = -1; kick(); M.wake(1.5); if (calm) settle(); } }); }
addEventListener('popstate', route); addEventListener('hashchange', route);
$('#sound').onclick = sound; $('#plain').onclick = () => plain(live());
if (qs.has('debug')) window.dbg = { st, scenes: Object.keys(SCENES).filter(k => k !== 'name' && k !== 'word'), get M() { return M; }, go, step, pot, rewrite, answer, Q, get snd() { return snd; }, frame: (n = 1, dt = 1 / 60, draw = true) => { for (let i = 0; i < n; i++) work(dt, draw && i === n - 1); } };
try { boot(); } catch (e) { console.warn('No live matter here, showing the text instead.', e.message); plain(true, true); }
