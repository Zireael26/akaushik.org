// The page. Words, links and answers work on their own; the sand is fetched after them, tried out on this device, and faded in.
import { card } from './card.js';
import { understand, wantsAI, LABEL } from './understand.js';
import { SAY } from './say.js';
import { askAI, status } from './ai.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const qs = new URLSearchParams(location.search), live = () => document.body.className === 'live', coarse = matchMedia('(pointer: coarse)').matches, form = () => ({ small: Math.min(innerWidth, innerHeight) < 600 || (coarse && innerWidth < 1100), tall: innerWidth < innerHeight });
const less = matchMedia('(prefers-reduced-motion: reduce)'); let calm = less.matches, slow = false, SCENES = null, sand = null; // sand: the 3D modules, once they are here
const known = id => !!LABEL[id] || id === 'private';

// ---------- the matter, and the worker that shapes it ----------
let M, worker, jobs = new Map(), jid = 0; const cache = new Map();
let keep = 5; const fresh = s => { s.tar.dispose(); s.kol.dispose(); };
function make(shape, args) {
  const key = shape + JSON.stringify(args || 0); if (cache.has(key)) { const p = cache.get(key); cache.delete(key); cache.set(key, p); return p; }
  const p = new Promise((ok, no) => { const id = ++jid; jobs.set(id, { ok, no, shape, args }); send(id); }); cache.set(key, p); p.catch(() => cache.delete(key));
  if (cache.size > keep) { const [k, old] = [...cache][0]; cache.delete(k); old.then(s => { if (M.u.tTar.value !== s.tar && st.next?.d !== s) fresh(s); else cache.set(k, old); }).catch(() => {}); }
  return p;
}
// An answer's shape gets ten seconds. After that the worker is replaced, and a simple heap of stones stands in.
const PATIENCE = 1e4;
function send(id) { const j = jobs.get(id); clearTimeout(j.clock); worker.postMessage({ id, shape: j.shape, args: j.args, n: M.n }); if (j.shape === 'recipe') j.clock = setTimeout(() => late(id), PATIENCE); }
function late(id) { const j = jobs.get(id); if (!j || !M || !worker) return; worker.terminate(); hire(); if (j.simple) { jobs.delete(id); j.no(new Error('even the simple shape took too long')); } else { j.simple = true; j.args = build(STONES); } for (const k of jobs.keys()) send(k); }
function hire() {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = async ({ data: d }) => { const j = jobs.get(d.id); if (!j) return; clearTimeout(j.clock); if (d.error && j.shape === 'recipe' && !j.simple) { j.simple = true; j.args = build(STONES); return send(d.id); } jobs.delete(d.id); if (d.error) return j.no(new Error(d.error)); try { const s = await M.load(d); s.simple = !!j.simple; j.ok(s); } catch (e) { j.no(e); } };
  worker.onerror = e => { console.error('shape worker', e.message); without(); };
}
// every shape kept on the graphics card, let go
const empty = () => { for (const p of cache.values()) p.then(fresh, () => {}); cache.clear(); };
const st = { id: null, phase: 'wait', t: 0, step: 0, s: {}, live: 0, since: 0, age: 0, next: null, token: 0, conf: 1, dt: 0, hot: -1 };
const ctx = () => sand.kit({ s: st.s, step: st.step, tint: M.tints, dt: st.dt, t: st.live, since: st.since, age: st.age, hot: st.hot, hue: st.hue, slot: st.d?.slot, at: st.d?.at, pen: st.d?.pen, moves: st.d?.moves });

function frame(sc, extra = {}) {
  const asp = M.w / M.h, nar = innerWidth <= 760, tan = Math.tan(12 * Math.PI / 180), aw = nar ? (sc.panel ? 1.0 : .95) : sc.panel ? .60 : .92, ah = nar ? (sc.panel ? .42 : .62) : .64;
  const dist = Math.max(sc.w / (2 * tan * asp * aw), sc.h / (2 * tan * ah)) * (extra.zoom ?? 1);
  Object.assign(M.goal, { az: sc.az, el: sc.el, dist, tx: extra.tx ?? 0, ty: sc.ty, tz: 0, ox: !nar && sc.panel ? .33 : 0, oy: nar ? (sc.panel ? .47 : .27) : sc.panel ? .13 : .25, sa: sc.sa, se: sc.se });
  if (!extra.zoom) fences(sc, nar);
}
// the words are part of the ground: loose sand stops short of them
function fences(sc, nar) {
  const W = M.w, H = M.h, box = e => e?.getBoundingClientRect(), g = M.goal, inside = [g.tx, g.tz]; let top = box($('#read')).top;
  if (st.id === 'name') top = Math.min(top, box($('#p-name .lead')).top); else if (nar && sc.panel) top = box($('main')).top;
  M.fence(0, [0, top - 12], [W, top - 12], inside);
  if (!nar && sc.panel) { const x = Math.min(W * .46, box($('main')).right + 6); M.fence(1, [x, H * .42], [x, H * .8], inside); } else M.u.uF1.value.set(-1, 0, 40);
}
const PANELS = { recipe: 'ai', word: null, unknown: null, record: null, chai: null };
// open a scene. The words change at once; the sand follows when it can. opts.quiet: the answer's own call, so do not stop the answer
async function go(id, opts = {}) {
  const { args = id === 'writing' ? { title: $('[data-title]')?.dataset.title } : undefined, conf = 1, ash = false, say, step = 0 } = opts, thought = st.think; if (!opts.quiet) hush(); st.id = id; st.opts = opts; st.think = false; st.hot = -1; panel(id in PANELS ? PANELS[id] : id); if (say != null) read(say); const tk = ++st.token;
  if (!M) { st.step = step; return steps(); } if (Q.sink) lower();
  let sc = SCENES[id]; const first = !st.drawn; st.drawn = true; kick(); const data = make(id, args || sc.args);
  st.phase = first ? 'first' : 'tear'; M.u.uAsh.value = ash ? 1 : 0; st.t = 0; st.ash = ash; st.next = null; if (thought && !first) st.t = .4; if (!touching) home(sc);
  if (calm || first) frame(sc); else st.turn = sc;
  let d; try { d = await data; } catch (e) { if (tk === st.token) console.error(e); return; } if (tk !== st.token) return; if (d.simple) read('That was too much for me to build, so here is a simple heap.');
  if (d.size) sc = SCENES[id] = sized(sc, d); // built to order: frame it by what came out
  if (d.size) { if (calm || first) frame(sc); else if (st.turn) st.turn = sc; else frame(sc); }
  st.next = { d, conf, sc, id, step }; kick(); if (calm) { swap(); settle(); }
}
const sized = (sc, { size: [w, h, d] }) => ({ ...sc, w: Math.max(4.6, w * 1.12 + 1.2), h: Math.max(3.6, h * 1.22 + 1.1), ty: h * .45, park: [Math.min(4.4, w / 2 + .9), d / 2 + 1.7] });
// waiting for an answer: whatever stood here comes loose and circles
function think() { st.token++; st.id = 'recipe'; st.opts = {}; st.hot = -1; panel('ai'); if (!M) return; SCENES.recipe = SCENES.recipe0; const sc = SCENES.recipe; st.think = true; if (calm) return; st.drawn = true; st.phase = 'tear'; st.t = 0; st.next = null; st.ash = false; M.u.uAsh.value = 0; if (!touching) home(sc); st.turn = sc; kick(); }
function swap() {
  const { d, conf, sc, step } = st.next; st.d = d; M.u.uAsh.value = 0; M.lift = !!sc.lift; M.setTargets(d); M.conf = st.conf = conf; M.u.uRel.value = 2; M.u.uWave.value = 0; st.phase = 'build'; st.t = st.live = st.since = st.age = 0; M.u.uBed.value.set(sc.w * (sc.panel ? .44 : .5), 3.3); st.step = step; st.s = {}; st.opened = false; $$('[data-pot]').forEach(b => b.setAttribute('aria-pressed', false)); $$('[data-title]').forEach((b, i) => b.setAttribute('aria-pressed', !i)); st.sc = sc; st.next = null; steps(); st.dt = 9;
  if (sc.pose) { sc.pose(M.groups, ctx()); M.groups.forEach((g, i) => M.groupsPrev[i].copy(g)); M.track(0); M.setPick(d.pick); }
}
// same scene, new words on it: grains already in place simply walk to their new ones
async function rewrite(args) {
  if (!M) return; const tk = ++st.token, d = await make(st.id, args); if (tk !== st.token) return; if (st.phase !== 'live') { st.next = { d, conf: 1, sc: SCENES[st.id], id: st.id, step: 0 }; if (st.phase !== 'tear') swap(); if (calm) settle(); return; }
  const was = M.groups.map(g => g.clone()); st.d = d; M.setTargets(d, true); M.groups.forEach((g, i) => { g.copy(was[i]); M.groupsPrev[i].copy(was[i]); }); st.age = 0; kick(); M.wake(4); if (calm) settle();
}
const GONE = ['All of it, gone. It comes back the way it was built: foundations first.', 'Flat again. Watch the bottom layer go first.', 'You are good at this. Up it comes.']; let gone = 0;
function direct(dt) {
  st.t += dt; const u = M.u; st.dt = dt; u.uThink.value += ((st.think ? ss(.3, 1.3, st.t) : 0) - u.uThink.value) * (1 - Math.exp(-dt * 7)); if (st.phase !== 'tear') { st.since += dt; st.age += dt; }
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
function panel(id) { $$('article').forEach(a => { const on = a.id === 'p-' + id; a.classList.toggle('on', on); a.inert = live() && !on; if (on && a.scrollTop) a.scrollTop = 0; }); $$('nav a').forEach(a => { const on = a.hash === '#' + id; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on && innerWidth <= 760) a.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }); document.body.dataset.scene = id || 'free'; fit(); }
function steps() { const a = $('article.on'); if (!a) return; $$('[data-step]', a).forEach(b => b.setAttribute('aria-pressed', +b.dataset.step === st.step)); $$('[data-for]', a).forEach(p => p.classList.toggle('on', p.dataset.for.split(' ').includes(String(st.step)))); fit(); }
function step(k) { st.step = k; st.since = 0; steps(); if (!M) return; kick(); M.wake(2); if (calm) settle(); }
function ask(list) { const c = $('#choice'); c.replaceChildren(...list.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { ask([]); f(); }; return b; })); c.hidden = !list.length; }
const lines = t => { const w = t.toUpperCase().split(/\s+/), o = ['']; for (const x of w) { if (o.at(-1) && (o.at(-1) + ' ' + x).length > 9) o.push(x); else o[o.length - 1] = (o.at(-1) + ' ' + x).trim(); } return o.slice(0, 3).map(s => s.slice(0, 16)); };
const setHash = h => { if (location.hash !== h) history.pushState(null, '', h); };
const visit = (id, say = SAY[id]) => { setHash(id === 'name' ? '#home' : '#' + id); go(id, { say }); };
const spell = t => { setHash('#say'); go('word', { args: { lines: lines(t) }, say: 'Your word, in sand. I can spell it. I don’t claim to know it.' }); };
const WRITE = ['Write to Abhishek', () => visit('contact', 'This goes straight to Abhishek.')];
const TOPIC = { price: 'There is no price on this page, so I won’t make one up. Ask, and you will get a real one.', availability: 'Availability isn’t written here, so I won’t guess.', CV: 'There is no CV on this page. The work is here, and you can ask for the rest.' };
const PRIVATE = { said: 'That is private, so the sheet stays on.', people: 'Other people’s details are theirs. The sheet stays on.', bluehost: 'What it does, I can tell you. How it works inside is not mine to tell.' };

function answer(raw) {
  const q = raw.trim(), r = understand(q); ask([]); if (r.kind !== 'empty' && wantsAI(q, r, talk.length > 0)) return outside(q, r); return local(q, r);
}
// ---------- the AI: only for what this page cannot answer, and only after a yes ----------
let talk = [], agreed = false, call = null; const HINT = $('#q').placeholder;
const hush = () => { call?.abort(); call = null; $('#p-ai .said').setAttribute('aria-busy', 'false'); }, note = (q, r, t) => { local(q, r); read($('#read').textContent + ' ' + t); };
async function outside(q, r) {
  hush(); const me = call = new AbortController(), s = await status(); if (call !== me) return; call = null;
  if (!s.on) return local(q, r); if (!s.left) return note(q, r, 'I would ask the AI, but it has used up its budget for today.');
  if (agreed) return outsideNow(q, r); read('I don’t know that one. I can ask Claude, an AI run by Anthropic. Your question, and the last few you asked it, would leave this page. This site keeps no copy.');
  ask([['Ask the AI', () => { agreed = true; outsideNow(q, r); }], ['Keep it here', () => local(q, r)]]);
}
const SUREST = { sure: 'It says it is sure', fairly: 'It says it is fairly sure', doubtful: 'It says this is a guess' };
async function outsideNow(q, r) {
  hush(); const me = call = new AbortController(), p = $('#p-ai'), said = $('.said', p), rest = $('.rest', p); $('h2', p).textContent = q; said.textContent = ''; said.setAttribute('aria-busy', 'true'); rest.hidden = true; $('.how', p).textContent = $('.from', p).textContent = ''; setHash('#ask'); think(); read('Asking the AI.'); let words = '';
  const e = await askAI(q, talk, me.signal, (v, all) => { if (call !== me) return; words = all ? v : words + v; said.textContent = words; if (words) read('An AI is answering.'); }); if (call !== me) return; call = null; said.setAttribute('aria-busy', 'false'); const quiet = true, ground = { ash: true, conf: .93, quiet };
  if (['daily', 'cap', 'off'].includes(e.no)) { // no more answers from there today: this page's own words still work, and a person can be asked
    talk = []; $('#q').placeholder = HINT; if (r.kind !== 'unknown') note(q, r, e.say); else { setHash('#unknown'); go('unknown', { ...ground, say: e.say }); } return ask([WRITE]);
  }
  if (e.kind === 'none') { go('unknown', { ...ground, say: e.say }); return ask([['Ask again', () => outsideNow(q, r)]]); }
  if (e.kind === 'care' || e.kind === 'refuse') { rest.hidden = e.kind === 'care'; read(''); return go('recipe', { args: build(STONES), quiet }); }
  if (e.kind === 'private') { setHash('#private'); go('private', { say: words, quiet }); return ask([['Show me the work', () => visit('work')]]); }
  if (e.kind === 'missing') { setHash('#unknown'); go('record', { ...ground, say: words }); return ask([WRITE]); }
  talk = [...talk, { asked: q, answered: words }].slice(-3); $('#q').placeholder = 'Ask about that, or anything else';
  if (e.kind === 'unknown') { setHash('#unknown'); return go('unknown', { ...ground, say: words + ' (An AI wrote this.)' }); }
  $('.how', p).textContent = SUREST[e.sure] + (e.why ? ': ' + e.why.replace(/[.\s]+$/, '') + '.' : '.') + ' That is its own estimate.'; rest.hidden = false;
  const from = (Array.isArray(e.cites) ? e.cites : []).filter(c => typeof c?.label === 'string' && /^(?:#[a-z]+|(?:https:\/\/akaushik\.org)?\/writing\/[a-z0-9-]+)$/.test(c.url)); if (from.length) $('.from', p).append('From: ', ...from.flatMap((c, i) => { const a = document.createElement('a'); a.href = c.url; a.textContent = c.label; return i ? [', ', a] : [a]; })); fit();
  read(e.sure === 'doubtful' ? 'It is a guess, so the sand stays loose.' : ''); go('recipe', { args: build(e.recipe || STONES), conf: { sure: 1, fairly: .9 }[e.sure] ?? .38, quiet });
}
const build = rec => ({ rec, small: form().small }), STONES = { ground: 'bone', parts: [{ kind: 'ball', size: [3.6, 1.3, 2.6], at: [0, .6, 0], color: 'slate' }, { kind: 'ball', size: [2.4, 1, 1.8], at: [.15, 1.65, 0], color: 'ash' }, { kind: 'ball', size: [1.4, .8, 1.1], at: [-.1, 2.45, 0], color: 'sky' }], moves: [] };
const CARE = 'I am sorry it is this heavy. I am only a page of sand, and you deserve a person. If you are in danger, call your local emergency number now. If not, call a helpline near you, or someone you trust, and tell them what you told me.';

function local(q, r) {
  if (r.kind === 'care') { $('#p-ai h2').textContent = 'Please talk to someone now'; $('#p-ai .said').textContent = CARE; $('#p-ai .rest').hidden = true; setHash('#ask'); return go('recipe', { args: build(STONES), say: '' }); }
  if (r.kind === 'empty') return $('#q').focus();
  if (r.kind === 'word') { setHash('#say'); return go('word', { args: { lines: lines(r.text) }, say: { sum: q.replace(/=.*$/, '') + ' is ' + r.text + '. Worked out just now, not looked up.', spell: 'Spelled as you asked.', you: 'Hello, ' + r.text + '. That name stayed on this page.', greet: 'Hello to you too. Try “truck”, “kitaab” or something I can’t know.', sand: 'What I know by heart is a word list, a check for typos and a score for how sure I am, all on this page. No AI in that. If I ever want to ask an AI, I will tell you first.', thanks: 'Any time.', bye: 'The sand will be here.', praise: 'That is kind. Now knock it over.' }[r.why] }); }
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
// Keep time. beat: how often this screen shows a picture. every: paint on each one, or each second one if that is all it can hold evenly.
// Late frames are counted over the last 45. Five are enough to ask for less; asking for more again takes patience, and more of it each time it fails.
const Q = { q: 1, want: 1, beat: 16.7, every: 1, late: [], good: 0, patience: 8, skip: 0, floor: 0, sink: false, seen: 0 };
function pace(raw) {
  if (qs.has('fixed') || raw > .4) return; if (++Q.seen < 12) return; const due = Q.beat * Q.every, late = raw * 1000 > due * 1.5 + 1.5 && window.__work ? 1 : 0; Q.late.push(late); if (Q.late.length > 45) Q.late.shift(); Q.good = late ? 0 : Q.good + raw; const n = Q.late.reduce((a, b) => a + b, 0);
  if (n >= 5) { const bad = n / Q.late.length; Q.late = []; Q.seen = 0; if (Q.up) { Q.patience = Math.min(240, Q.patience * 2.5); Q.up = false; } if (Q.want > 0) Q.want = Math.max(0, Q.want - (bad > .3 ? .34 : .17)); else if (++Q.floor > 1) { Q.floor = 0; if (Q.beat * Q.every < 17.5) { Q.every *= 2; Q.want = .5; } else Q.sink = true; } }
  else if (Q.good > Q.patience && Q.want < 1) { Q.want = Math.min(1, Q.want + .08); Q.good = 0; Q.up = true; }
  if (Math.abs(Q.want - Q.q) > .001) { const s = Math.min((Q.want < Q.q ? 1.6 : .3) * raw, Math.abs(Q.want - Q.q)); Q.q += Math.sign(Q.want - Q.q) * s; M.setQuality(Q.q); }
}
// already at the lowest detail and still late: the next scene is built from fewer grains
function lower() { Q.sink = false; if (Q.level > 0) { Q.level--; empty(); M.level(LEVELS[Q.level]); Q.q = Q.want = .7; M.setQuality(.7); st.drawn = false; } else if (!calm) { slow = true; still_(); } }
function still_() { calm = true; describe(); keys.clear(); touching = false; M.held = false; M.hand = null; M.calm = true; M.u.uCalm.value = 1; M.ballOn = false; cancelAnimationFrame(raf); raf = 0; }
// what the canvas says it is: with nothing moving there is no ball to push
function describe() { const cv = $('#matter'); cv.tabIndex = calm ? -1 : 0; cv.setAttribute('aria-label', calm ? 'A still picture made of coloured sand.' : 'A scene made of coloured sand, with a steel ball. The arrow keys roll the ball.'); }
less.addEventListener('change', () => {
  if (less.matches === calm || (slow && !less.matches)) return; if (!M) { calm = less.matches; return describe(); }
  if (less.matches) still_(); else { calm = M.calm = false; M.u.uCalm.value = 0; M.ballOn = true; describe(); }
  cast(); if (live()) raise({}); else st.late = true;
});
function settle() { for (let i = 0; i < 6; i++) { st.dt = 9; const x = st.sc?.pose?.(M.groups, ctx()); if (x) frame(st.sc, x); } M.u.uWave.value = 2; for (let i = 0; i < 3; i++) { M.snapCam(); M.camera(0); M.step(1 / 60); } M.render(); } // reduced motion: one finished picture
function kick() { still = 0; if (!raf && M && live() && !calm && !document.hidden && !qs.has('manual')) { last = performance.now(); Q.skip = 0; raf = requestAnimationFrame(tick); } }
function tick(now) {
  if (++Q.skip < Q.every) { raf = requestAnimationFrame(tick); return; } Q.skip = 0; const raw = (now - last) / 1000; last = now; raf = 0; if (!live() || document.hidden) return; if (still < 90) raf = requestAnimationFrame(tick); // nothing has moved for a while: stop altogether until something does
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
  let from = null; const at = e => { if (calm || !M) return; idle = 0; touching = M.held = moved = true; M.hand = { x: e.clientX, y: e.clientY }; kick(); };
  cv.addEventListener('pointerdown', e => { if (calm || !M) return; cv.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, e.timeStamp]; at(e); if (document.activeElement === $('#q') && e.pointerType !== 'mouse') $('#q').blur(); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) at(e); });
  cv.addEventListener('pointerup', e => { if (calm || !M) return; if (e.pointerType !== 'mouse') release(); if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8 && e.timeStamp - from[2] < 400) tap(e.clientX, e.clientY); from = null; }); cv.addEventListener('pointercancel', () => { if (touching) release(); });
  cv.addEventListener('keydown', e => { if (!calm && M && e.key.startsWith('Arrow')) { e.preventDefault(); keys.add(e.key); kick(); } }); cv.addEventListener('keyup', e => keys.delete(e.key)); cv.addEventListener('blur', () => keys.clear());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); revive(); });
}
// a tap on a thing on the shelf opens it; a tap on a pot turns it
function tap(x, y) { const at = st.d?.at; if (!at || st.phase !== 'live') return; const h = M.reach(x, y); if (!h.on) return; let b = -1, d = 1.3; at.forEach(([X, Z], i) => { const q = Math.hypot(h.x - X, (h.z - Z) * .6); if (q < d) { d = q; b = i; } }); if (b < 0) return; if (st.id === 'work') visit($$('#p-work .list a')[b].hash.slice(1)); else if (st.id === 'studios') pot(b); }
function pot(i) { st.hot = st.hot === i ? -1 : i; $$('#p-studios button').forEach((b, k) => b.setAttribute('aria-pressed', k === st.hot)); if (!M) return; kick(); M.wake(3); if (calm) settle(); }

// ---------- the sand arrives ----------
// grains along one side, sharpest pixels, soft-shadow taps, shadow size. The device's own timing picks one, not its name.
const LEVELS = [[256, 1.25, 6, 1024], [384, 1.5, 8, 1024], [512, 2, 9, 1536], [640, 2, 11, 2048], [800, 2, 13, 3072], [960, 2, 14, 3072]].map(([size, dpr, taps, shadow]) => ({ size, dpr, taps, shadow }));
const beat = () => new Promise(ok => { const g = []; let l = 0; const f = t => { if (l) g.push(t - l); l = t; g.length < 14 ? requestAnimationFrame(f) : ok(clamp(g.sort((a, b) => a - b)[6], 6.5, 34)); }; requestAnimationFrame(f); });
// A few dozen real frames on a canvas nobody can see yet, at three sizes. They give the cost per grain and per pixel, and so the most this device can carry with room to spare.
async function trial() {
  const px = d => innerWidth * innerHeight * Math.min(d, devicePixelRatio || 1) ** 2, D = Math.min(2, devicePixelRatio || 1), at = async (size, dpr, n) => { M.level({ size, dpr, taps: 9, shadow: 1024 }); await M.clock(2); let t = 1e4; for (let i = 0; i < 3; i++) t = Math.min(t, await M.clock(n)); return t; }; // the best of three: a busy moment can only add
  M.level({ size: 256, dpr: D / 2, taps: 9, shadow: 1024 }); const cold = await M.clock(1); const warm = cold > 60 ? await M.clock(1) : 0; if (warm > 450) return { level: -2, note: 'too slow for pictures', t: [cold, warm] }; if (warm > 70) return { level: -1, note: 'one picture at a time', t: [cold, warm] };
  const a = await at(256, D / 2, 4), b = await at(256, D, 4), c = await at(512, D, 4), grain = Math.max(0, c - b) / (512 ** 2 - 256 ** 2), pixel = Math.max(0, b - a) / Math.max(1, px(D) - px(D / 2)), base = Math.max(.3, a - grain * 256 ** 2 - pixel * px(D / 2)), cost = L => base + grain * L.size ** 2 + pixel * px(L.dpr) * (1 + (L.taps - 9) * .02);
  const mem = navigator.deviceMemory || (form().small ? 4 : 8), cap = Math.min(form().small ? 2 : 5, mem <= 2 ? 1 : mem <= 4 ? 2 : 5), best = ms => { for (let i = cap; i >= 0; i--) if (cost(LEVELS[i]) <= ms) return i; return -1; }, two = Math.max(1, Math.round(16.7 / Q.beat));
  let level = best(Q.beat * .62), every = 1; if (level < cap && two > 1) { const l = best(Q.beat * two * .62); if (l > level + 1 || level < 1) { level = l; every = two; } } if (level < 0 && Q.beat * every * 2 < 36) { every *= 2; level = best(Q.beat * every * .7); }
  return { level, every, t: [a, b, c].map(x => +x.toFixed(2)), cost: level < 0 ? null : +cost(LEVELS[level]).toFixed(2), note: level < 0 ? 'one picture at a time' : '' };
}
async function matter(level) {
  const rest = () => new Promise(r => setTimeout(r)); await rest(); const cv = $('#matter'), context = card(cv); if (!context) throw new Error('no graphics card to draw with'); await rest(); const m = new sand.Matter(cv, { calm, context }); await rest(); await m.compile(); M = m; m.keep = qs.has('debug'); try {
    let r = level; if (r === undefined) { if (+qs.get('grains')) r = { level: 5, every: 1, own: { ...LEVELS[5], size: +qs.get('grains') } }; else if (qs.has('manual') || qs.has('fixed')) r = { level: form().small ? 2 : 5, every: 1 }; else if (qs.has('level')) r = { level: +qs.get('level'), every: 1 }; else if (calm) { const t = (m.level({ ...LEVELS[0], dpr: 1 }), await m.clock(1), await m.clock(1)); r = { level: t > 450 ? -2 : t > 60 ? 0 : form().small ? 2 : t > 12 ? 3 : 5, every: 1, t: [t] }; } else r = await trial(); }
    if (r.level === -2) throw new Error('this device is too slow for the sand'); if (r.level === -1) { slow = true; still_(); } Q.tried = r; Q.level = Math.max(0, r.level); Q.every = r.every || 1; m.level(r.own || LEVELS[Q.level]); keep = m.size > 700 ? 5 : m.size > 400 ? 4 : 2;
  } catch (e) { M = null; m.dispose(); throw e; }
}
// the graphics card can drop everything at any moment. Start again on a clean canvas, in the same scene.
let lost = 0, again = 0;
function revive() {
  if (!M || ++lost > 3) return without(); cancelAnimationFrame(raf); raf = 0; const old = $('#matter'), cv = old.cloneNode(false), m = M; M = null; cv.classList.remove('on'); old.replaceWith(cv); empty(); try { m.dispose(); } catch {}
  again = setTimeout(async () => { try { await matter({ level: Q.level, every: Q.every }); } catch (e) { return without(); } if (signal.aborted) return close(); hands(cv); st.sc = null; st.d = null; st.drawn = false; Q.q = Q.want = 1; if (live()) raise({ say: 'The graphics card let go for a moment. Building again.' }); else st.late = true; setTimeout(() => { lost = 0; }, 60000); }, 250);
}
// show the scene the visitor is already reading about
function raise(more) { $('#matter').classList.add('on'); if (st.think) return think(); go(st.id || 'name', { ...st.opts, ...more, quiet: true }); }
let cast = () => {};
const off = new AbortController(), { signal } = off;
// the sand is given up for good: nothing of it may keep running or keep memory
function close() { clearTimeout(again); cancelAnimationFrame(raf); raf = 0; off.abort(); worker?.terminate(); worker = null; for (const j of jobs.values()) clearTimeout(j.clock); jobs.clear(); empty(); const m = M; M = null; try { m?.dispose(); } catch {} }
// The sand could not run, or stopped for good. The words are already on the page, so they stay exactly where they are.
let bare = false;
function without() {
  if (bare) return; bare = true; close(); const cv = $('#matter'); cv.classList.remove('on'); cv.hidden = true; $('#sound').hidden = true; sounds(); st.think = false;
  if (!live()) { $('#plain').textContent = BACK(); return; }
  const line = $('#read'); line.style.minHeight = line.offsetHeight + 'px'; read('The sand can’t run on this device. The words are all here, and the box still answers.');
}
const BACK = () => bare ? 'Back to the questions' : 'Back to the sand';
const sounds = () => snd?.c[live() && !bare && !document.hidden ? 'resume' : 'suspend']();
async function boot() {
  if (!card($('#matter'))) throw new Error('no graphics card to draw with');
  const [e, s, sh, b] = await Promise.all([import('./engine.js'), import('./scenes.js'), import('./shapes.js'), calm ? 16.7 : beat()]); Q.beat = b; sand = { Matter: e.Matter, scenes: s.scenes, kit: s.kit, rgb: sh.rgb }; cast = () => { SCENES = sand.scenes({ ...form(), calm }); SCENES.recipe0 = SCENES.recipe; }; cast(); let shape = JSON.stringify(form());
  await matter(); hands($('#matter')); cast(); hire();
  addEventListener('pointermove', e => { if (!M) return; if (e.pointerType === 'mouse' && !calm) { M.par.x = e.clientX / innerWidth * 2 - 1; M.par.y = e.clientY / innerHeight * 2 - 1; kick(); } if (e.target.id !== 'matter' && touching && e.pointerType === 'mouse') release(); }, { passive: true, signal });
  document.addEventListener('pointerleave', () => touching && release(), { signal }); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!M || !M.resize()) return; const now = JSON.stringify(form()); if (now !== shape) { shape = now; cast(); go(st.id, { ...st.opts, quiet: true }); } else frame(st.sc || SCENES[st.id]); if (calm) settle(); else kick(); }, 90); }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; keys.clear(); } else kick(); sounds(); }, { signal });
  if (live()) raise({}); else st.late = true;
}
// the panel ends where the dock begins, and scrolls only if it has to
const fit = () => { document.body.style.setProperty('--dock', Math.round(innerHeight - $('#dock').getBoundingClientRect().top) + 'px'); const a = $('article.on'); $$('article.tall').forEach(x => x !== a && x.classList.remove('tall')); if (a && live() && a.id !== 'p-name') a.classList.toggle('tall', innerWidth > 760 && a.scrollHeight > a.clientHeight + 6); };
{ const ro = new ResizeObserver(fit); ro.observe($('#dock')); ro.observe($('main')); }
const hello = id => id === 'name' ? 'This sand works the same way. Push it, or ask it for a truck, tarazu, or something it can’t know.' : SAY[id];
function route() { const h = location.hash.slice(1) || 'home', id = h === 'home' ? 'name' : h; if (id === st.id || !known(id) || !live()) return; ask([]); $('#q').value = id === 'name' ? '' : LABEL[id]; go(id, { say: hello(id) }); }
// where the first link goes: to the question box, or to the words when there is none
const skip = () => { const a = $('.skip'), [to, say] = live() ? ['#q', 'Skip to the question box'] : ['#main', 'Skip to the words']; a.setAttribute('href', to); a.textContent = say; };
function plain(on, none) { document.body.className = on ? 'plain' + (none ? ' nogl' : '') : 'live'; sounds(); if (on) hush(); skip(); $$('article').forEach(a => a.inert = !on && !a.classList.contains('on')); $$('article button:not([data-copy])').forEach(b => b.disabled = on); $('#plain').textContent = on ? BACK() : 'Text only'; $('#plain').setAttribute('aria-pressed', on); cancelAnimationFrame(raf); raf = 0; if (!on) { if (M) { if (st.late) { st.late = false; raise({}); } M.dirty = true; if (calm) settle(); else kick(); } route(); } scrollTo(0, 0); }

$('#ask').addEventListener('submit', e => { e.preventDefault(); answer($('#q').value); if (matchMedia('(pointer: coarse)').matches) $('#q').blur(); else $('#q').select(); });
$('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { $('#q').value = ''; location.hash = '#home'; } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), b = e.target.closest('button');
  if (a && a.hash !== '#q' && a.hash !== '#main' && !a.hash.startsWith('#p-')) { e.preventDefault(); if (live()) { setHash(a.hash); route(); } else $('#p-' + (a.hash === '#home' ? 'name' : a.hash.slice(1)))?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  if (!b) return; const t = b.dataset;
  if (t.step) step(+t.step);
  if (t.hue) { st.hue = sand?.rgb[t.hue]; $$('[data-hue]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (!M) return; kick(); M.wake(2); if (calm) settle(); }
  if (t.pot) pot(+t.pot);
  if (t.title) { $$('[data-title]').forEach(x => x.setAttribute('aria-pressed', x === b)); rewrite({ title: t.title }); }
  if (t.copy) navigator.clipboard?.writeText(t.copy).then(() => read('Copied: ' + t.copy), () => read('Copying is blocked here. The address is ' + t.copy)).finally(() => { st.s.nod = 1; if (!st.step) step(1); if (M) { kick(); M.wake(2); } });
});
// pointing at a line of the list lifts the matching thing off the shelf
for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) { $('#p-work').addEventListener(on, e => { const i = $$('#p-work .list a').indexOf(e.target.closest('a')); if (i >= 0 && st.id === 'work') { st.hot = i; if (!M) return; kick(); M.wake(2); if (calm) settle(); } }); $('#p-work').addEventListener(off, () => { if (st.id === 'work') { st.hot = -1; if (!M) return; kick(); M.wake(1.5); if (calm) settle(); } }); }
addEventListener('popstate', route); addEventListener('hashchange', route);
$('#sound').onclick = sound; $('#plain').onclick = () => plain(live());
if (qs.has('debug')) window.dbg = { st, get scenes() { return Object.keys(SCENES).filter(k => !['name', 'word', 'recipe', 'recipe0'].includes(k)); }, get M() { return M; }, go, step, pot, rewrite, answer, think, Q, LEVELS, get snd() { return snd; }, get calm() { return calm; }, frame: (n = 1, dt = 1 / 60, draw = true) => { for (let i = 0; i < n; i++) work(dt, draw && i === n - 1); } };

// ---------- first the words, then the sand ----------
describe();
{ const h = location.hash.slice(1), id = known(h) ? h : 'name'; st.id = id; if (live() && id !== 'name') { panel(id); read(hello(id)); } else if (live()) $$('article:not(.on)').forEach(a => { a.inert = true; }); if (matchMedia('(pointer: fine)').matches && id === 'name' && live()) $('#q').focus({ preventScroll: true }); }
const fetchSand = () => boot().catch(e => { console.warn('No sand here, the words stay.', e.message); without(); });
if (live()) {
  const saver = navigator.connection?.saveData || matchMedia('(prefers-reduced-data: reduce)').matches;
  if (saver && !qs.has('debug')) { read('Your phone is saving data, so I have not loaded the sand. Everything else works.'); ask([['Load the sand (about 1 MB)', () => { read('Fetching the sand.'); fetchSand(); }]]); }
  else requestAnimationFrame(() => setTimeout(fetchSand, 0)); // after the first picture of the page
} else plain(true, true);
