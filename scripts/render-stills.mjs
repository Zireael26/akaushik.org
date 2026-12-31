/**
 * Draw one still sand object per project and post, with the real engine in `sand/`.
 *
 *   node scripts/render-stills.mjs                draw only what is missing
 *   node scripts/render-stills.mjs neev trellis   draw these again
 *   node scripts/render-stills.mjs --all
 *
 * Writes public/images/sand/<id>-{480,720,960,1280,1600}.webp, <id>-share.jpg, and lib/stills.json.
 * A new post needs nothing here: without its own line below, the sheet and pencil write its title.
 * Needs a real graphics card, so run it on a Mac and commit the pictures.
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'public', 'images', 'sand');
const LIST = join(ROOT, 'lib', 'stills.json');

/** scene: a scene of the sand, or shape: an object from client/still-shapes.js. n: frames after the step. */
const STILLS = {
  home: { scene: 'name', w: 12.6, h: 5, alt: 'The name Abhishek Kaushik, standing in coloured sand' },
  work: { scene: 'work', alt: 'Seven small sand models on a two-step shelf: a truck, books, a web page, a balance, a gate, a crane and a server rack' },
  writing: { scene: 'writing', args: { title: 'Writing' }, alt: 'A sheet of paper and a pencil, made of sand' },
  about: { scene: 'about', step: 2, n: 200, alt: 'A striped sand valley with a small ball resting at its lowest point' },
  lost: { scene: 'unknown', ash: true, w: 11.6, alt: 'Grey letters crumbling into sand: I don’t know that' },
  neev: { scene: 'neev', step: 1, alt: 'A loaded delivery truck in coloured sand, with two boxes left on the ground beside it' },
  vericite: { scene: 'vericite', step: 1, alt: 'A shelf of sand books with one page pulled out and a line on it marked' },
  'bluehost-agents': { scene: 'bluehost', step: 2, alt: 'A bakery web page built in sand, with a speech bubble asking for another colour' },
  'curat-money': { scene: 'curat', step: 1, alt: 'A balance weighing two payment cards in sand, with an advert badge taken off and left on the ground' },
  trellis: { scene: 'trellis', step: 2, n: 170, alt: 'A brick and lattice gate in sand. Two ticked boxes go through and a dark one waits outside' },
  effisite: { scene: 'effisite', step: 2, n: 320, alt: 'A crane lifting bricks at a building site in sand, with the same number on a sign at the gate and at the desk' },
  clusterbid: { scene: 'clusterbid', step: 2, n: 105, alt: 'Two racks of computers in sand, four boards crossing to an empty one, and a gavel' },
  'ai-for-msme': { shape: 'ledger', w: 8.4, h: 4.6, ty: 1.1, el: .5, az: -.2, alt: 'A shop’s ledger in sand with a phone leaning against it' },
  'building-this-portfolio': { shape: 'castle', w: 9.6, h: 5.6, ty: 1.7, el: .34, az: -.2, alt: 'A sandcastle with a red flag, and a blue bucket on its side' },
  'detection-is-not-continuity': { shape: 'gap', w: 10.6, h: 5.4, ty: 1.9, el: .36, az: -.34, alt: 'A sand bridge with its middle missing and a red warning lamp still standing on it' },
  'fastembed-to-tei': { shape: 'funnels', w: 9, h: 6.4, ty: 2.3, el: .28, az: -.2, alt: 'Yellow sand running through a small funnel and a much larger one' },
  'gptx-in-trellis': { shape: 'plug', w: 10, h: 4.6, ty: 1.3, el: .36, az: -.12, alt: 'A yellow three-pin plug made of sand, close to a wall socket' },
  'micrograd-makemore': { scene: 'about', step: 0, n: 200, az: -.75, alt: 'A striped sand valley with a dotted path of small steps going down it' },
  'native-git-hooks-for-non-node': { shape: 'hook', w: 8.4, h: 6.6, ty: 2.5, el: .22, az: -.3, alt: 'A large red hook made of sand on a wooden base' },
  'renaming-projects': { shape: 'labels', w: 9.6, h: 4.4, ty: .9, el: .42, az: -.14, alt: 'Six coloured name labels in sand. One says old and five say new' },
  'trellis-1-0-stable': { scene: 'word', args: { lines: ['1.0'] }, w: 11.6, h: 4.6, alt: 'The number 1.0 in striped sand' },
  'git-c-git-dir-hooks': { shape: 'signpost', w: 10, h: 6.2, ty: 2.5, el: .2, az: -.1, alt: 'A sand signpost with two arms pointing opposite ways: this repo, that repo' },
  'python-regex-hindi': { scene: 'word', args: { lines: ['हिन्दी'] }, w: 10, h: 4.6, alt: 'The word Hindi, written in Devanagari in striped sand' },
  'trellis-loop-era': { shape: 'brakes', w: 8, h: 5.4, ty: 1.8, el: .26, az: -.42, alt: 'A blue and yellow sand wheel held still by a red stop on each side' },
};
const VIEW = { lift: 1, w: 9, h: 5.4, el: .36, az: -.3, ty: 1.5, sa: -1.25, se: .6, park: [3, 3.6] };

const merged = readFileSync(join(ROOT, 'lib', 'redirects.ts'), 'utf8');
const posts = join(ROOT, 'content', 'writing');
for (const name of readdirSync(posts)) {
  const slug = name.replace(/\.mdx$/, '');
  const title = /^title:\s*["']?(.*?)["']?\s*$/m.exec(readFileSync(join(posts, name), 'utf8'))?.[1];
  if (slug.startsWith('_') || !title || STILLS[slug] || merged.includes(`'${slug}':`)) continue;
  STILLS[slug] = { scene: 'writing', args: { title }, alt: `A sheet of paper in sand with the title written on it: ${title}` };
}

const have = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')) : {};
const asked = process.argv.slice(2);
const todo = Object.keys(STILLS).filter((id) =>
  asked.includes('--all') || (asked.length > 0 ? asked.includes(id) : !have[id] || !existsSync(join(OUT, `${id}-share.jpg`))),
);
for (const id of asked) if (id !== '--all' && !STILLS[id]) throw new Error(`no still called ${id}`);
if (todo.length === 0) {
  console.log('stills: nothing to draw');
  process.exit(0);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const extra = Object.entries(STILLS).filter(([, still]) => still.shape);
const server = createServer((request, response) => {
  const path = request.url.split('?')[0].replace(/\.\./g, '');
  const file = join(ROOT, 'sand', path === '/' ? 'index.html' : path);
  if (!existsSync(file)) return response.writeHead(404).end();
  let body = readFileSync(file);
  if (path === '/js/worker.js') body = `${body.toString().replace("import { SHAPES }", 'import { Build, SHAPES, mat }')}\n${readFileSync(join(ROOT, 'client', 'still-shapes.js'))}`;
  if (path === '/js/main.js') {
    const scenes = Object.fromEntries(extra.map(([, still]) => [still.shape, { ...VIEW, ...pick(still) }]));
    const place = 'SCENES.recipe0 = SCENES.recipe;';
    if (!body.includes(place)) throw new Error('js/main.js has changed: no place to add the still shapes');
    body = body.toString().replace(place, () => `${place} Object.assign(SCENES, ${JSON.stringify(scenes)});`);
  }
  return response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
});
function pick(still) {
  return Object.fromEntries(['w', 'h', 'ty', 'el', 'az', 'sa', 'se', 'park'].filter((key) => key in still).map((key) => [key, still[key]]));
}
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
page.on('pageerror', (error) => console.error('page:', error.message));
await page.goto(`http://127.0.0.1:${server.address().port}/?debug&manual&fixed`);
await page.waitForFunction(() => window.dbg?.M && window.dbg.st.next, null, { timeout: 60000 });
await page.addStyleTag({ content: 'header,main,#dock,.skip{opacity:0!important}' });

/**
 * The floor in a scene is a little lighter near the camera and darker far away. On a page that
 * shows as a faint box around the picture. The left edge is always empty floor, so each row is
 * scaled until that edge has the page's own colour; objects and shadows keep their contrast.
 */
const GROUND = [0xe4, 0xe8, 0xe8];
async function even(png) {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const edge = Math.round(width * 0.03);
  const rows = GROUND.map((_, c) =>
    Array.from({ length: height }, (_, y) => {
      const row = Array.from({ length: edge }, (_, x) => data[(y * width + x) * 3 + c]).sort((a, b) => a - b);
      return row[edge >> 1];
    }),
  );
  const soft = rows.map((row) => row.map((_, y) => {
    const near = row.slice(Math.max(0, y - 24), y + 25);
    return near.reduce((sum, v) => sum + v, 0) / near.length;
  }));
  for (let y = 0; y < height; y += 1)
    for (let c = 0; c < 3; c += 1) {
      const scale = GROUND[c] / soft[c][y];
      for (let i = y * width * 3 + c, n = 0; n < width; n += 1, i += 3) data[i] = Math.min(255, Math.round(data[i] * scale));
    }
  return sharp(data, { raw: { width, height, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}

mkdirSync(OUT, { recursive: true });
for (const id of todo) {
  const { scene, shape, step, n, args, ash, alt, ...view } = STILLS[id];
  await page.evaluate(
    async ({ name, step, n, args, ash, view }) => {
      const pause = (ms) => new Promise((done) => setTimeout(done, ms));
      const { dbg } = window;
      dbg.skipShow = true;
      if (name !== 'name' || dbg.st.id !== 'name') dbg.go(name, { args, ash, conf: ash ? 0.93 : 1, say: '' });
      while (!dbg.st.next) await pause(20);
      const { M } = dbg;
      // On the page an object stands beside a column of words. Here it stands in the middle.
      M.__camera ??= M.camera.bind(M);
      M.camera = (dt) => {
        const sc = { ...dbg.st.sc, ...view };
        const g = M.goal;
        const tan = Math.tan((12 * Math.PI) / 180);
        if (sc.w) Object.assign(g, { az: sc.az, el: sc.el, ty: sc.ty, sa: sc.sa, se: sc.se, tx: 0, ox: 0, oy: 0.02, dist: Math.max(sc.w / (2 * tan * 1.6 * 0.76), sc.h / (2 * tan * 0.74)) });
        M.u.uF0.value.set(0, 1, 40);
        M.u.uF1.value.set(-1, 0, 40);
        return M.__camera(dt);
      };
      dbg.frame(480, 1 / 60, false);
      if (step !== undefined) {
        dbg.step(step);
        dbg.frame(n ?? 260, 1 / 60, false);
      }
      M.camera(0);
      M.snapCam();
      dbg.frame(3);
      await pause(1200);
      for (let i = 0; i < 2; i++) { M.render(); await new Promise((done) => requestAnimationFrame(done)); }
    },
    { name: shape ?? scene, step, n, args, ash, view },
  );
  const shot = await even(await page.screenshot({ type: 'png' }));
  let bytes = [];
  for (const width of [480, 720, 960, 1280, 1600]) {
    const info = await sharp(shot).resize(width, width / 1.6).webp({ quality: width > 960 ? 58 : 62, effort: 6, smartSubsample: true }).toFile(join(OUT, `${id}-${width}.webp`));
    bytes.push(info.size);
  }
  const share = await sharp(shot).resize(1200, 750).extract({ left: 0, top: 60, width: 1200, height: 630 }).jpeg({ quality: 78, mozjpeg: true }).toFile(join(OUT, `${id}-share.jpg`));
  have[id] = { alt };
  console.log(`${id}: ${[...bytes, share.size].map((size) => `${Math.round(size / 1024)} kB`).join(', ')}`);
}
const known = Object.fromEntries(Object.entries(have).filter(([id]) => STILLS[id]).map(([id]) => [id, { alt: STILLS[id].alt }]).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(LIST, `${JSON.stringify(known, null, 2)}\n`);
await browser.close();
server.close();
