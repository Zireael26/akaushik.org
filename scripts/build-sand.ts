/**
 * Turn `sand/`, `client/` and `styles/` into what the pages serve.
 *
 *   public/sand/<hash>/    the 3D front page: main, worker, sound, its fonts
 *   public/assets/         the page font and the two small scripts, named by content
 *   lib/site-assets.generated.ts   their addresses, the CSS, and the front page's words
 *
 * Everything written here is git-ignored and made again by prebuild, pretypecheck and pretest.
 * File names carry a hash of their content, so they can be cached for a year.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, transform, type Plugin } from 'esbuild';
import { MERGED_POSTS } from '../lib/redirects';
import { adaptLinks, adaptMain, adaptWorker, frontWords, sandCss } from './sand-adapt';

const ROOT = join(import.meta.dirname, '..');
const SAND = join(ROOT, 'sand');
const PUBLIC = join(ROOT, 'public');
const OUT = join(ROOT, 'lib', 'site-assets.generated.ts');

const read = (...parts: string[]) => readFileSync(join(ROOT, ...parts), 'utf8');
const short = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex').slice(0, 10);
const TARGET = ['es2022', 'chrome111', 'safari16.4', 'firefox113'];

const titles = Object.fromEntries(
  readdirSync(join(ROOT, 'content', 'writing'))
    .filter((name) => name.endsWith('.mdx') && !name.startsWith('_'))
    .map((name) => [name.slice(0, -4), /^title:\s*["']?(.*?)["']?\s*$/m.exec(read('content', 'writing', name))?.[1] ?? '']),
);

async function bundleSand(): Promise<string> {
  const adapt: Plugin = {
    name: 'site-changes',
    setup(b) {
      b.onLoad({ filter: /sand\/js\/(main|worker|links)\.js$/ }, ({ path }) => {
        const text = readFileSync(path, 'utf8');
        const contents = path.endsWith('main.js')
          ? adaptMain(text, read('client', 'sand-tail.js'))
          : path.endsWith('links.js')
            ? adaptLinks(text, titles, MERGED_POSTS)
            : adaptWorker(text);
        return { contents, loader: 'js' };
      });
    },
  };
  const result = await build({
    entryPoints: [join(SAND, 'js', 'main.js'), join(SAND, 'js', 'worker.js')],
    outdir: join(PUBLIC, 'sand', 'js'),
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: TARGET,
    write: false,
    logLevel: 'warning',
    plugins: [adapt],
  });
  const fonts = ['anek-latin.woff2', 'anek-devanagari.woff2'].map((name) => ({
    name,
    data: readFileSync(join(SAND, 'fonts', name)),
  }));
  const all = [...result.outputFiles.map((f) => f.hash), ...fonts.map((f) => short(f.data))];
  const id = short(all.sort().join());
  const dir = join(PUBLIC, 'sand', id);
  if (!existsSync(join(dir, 'js', 'main.js'))) {
    rmSync(join(PUBLIC, 'sand'), { recursive: true, force: true });
    mkdirSync(join(dir, 'js'), { recursive: true });
    mkdirSync(join(dir, 'fonts'), { recursive: true });
    for (const file of result.outputFiles) {
      writeFileSync(join(dir, 'js', file.path.split('/').at(-1)!), file.contents);
    }
    for (const font of fonts) writeFileSync(join(dir, 'fonts', font.name), font.data);
  }
  return `/sand/${id}`;
}

async function bundleClient(name: string): Promise<string> {
  const result = await build({
    entryPoints: [join(ROOT, 'client', `${name}.ts`)],
    bundle: true,
    format: 'iife',
    minify: true,
    target: TARGET,
    write: false,
    logLevel: 'warning',
  });
  const code = result.outputFiles[0]!.contents;
  const file = `${name}-${short(code)}.js`;
  writeFileSync(join(PUBLIC, 'assets', file), code);
  return `/assets/${file}`;
}

async function css(text: string): Promise<string> {
  return (await transform(text, { loader: 'css', minify: true, target: TARGET })).code.trim();
}

mkdirSync(join(PUBLIC, 'assets'), { recursive: true });
for (const old of readdirSync(join(PUBLIC, 'assets'))) rmSync(join(PUBLIC, 'assets', old));

const fontData = readFileSync(join(ROOT, 'styles', 'anek-page.woff2'));
const font = `/assets/anek-${short(fontData)}.woff2`;
cpSync(join(ROOT, 'styles', 'anek-page.woff2'), join(PUBLIC, font));

const sand = await bundleSand();
const inline = async (code: string) => (await transform(code, { minify: true, target: TARGET })).code.trim();

const assets = {
  FONT: font,
  SAND_MAIN: `${sand}/js/main.js`,
  VISIT_JS: await bundleClient('visit'),
  FRONT_JS: await bundleClient('front'),
  /** Runs before anything is drawn, so the first picture already has its final layout. */
  FRONT_FIRST: await inline(read('client', 'front-first.js')),
  FRONT_LAST: await inline(read('client', 'front-last.js')),
  PAGE_CSS: await css(read('styles', 'base.css').replace('FONT_URL', font) + read('styles', 'pages.css')),
  FRONT_CSS: await css(
    sandCss(read('sand', 'style.css'), `${sand}/fonts/`) +
      read('styles', 'base.css').replace('FONT_URL', font) +
      read('styles', 'front.css'),
  ),
};

const words = frontWords(read('sand', 'index.html'), read('sand', 'js', 'main.js'));

const text = `// GENERATED by scripts/build-sand.ts. Do not edit.
${Object.entries(assets)
  .map(([key, value]) => `export const ${key} = ${JSON.stringify(value)};`)
  .join('\n')}
export const FRONT_WORDS = ${JSON.stringify(words, null, 2)} as const;
`;
if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) writeFileSync(OUT, text);
console.log(`sand: ${assets.SAND_MAIN}`);
