/**
 * Copy the sand (the 3D front page, built in its own repo) into `sand/`.
 *
 *   node scripts/sync-sand.mjs <path to the grain repo> [ref]
 *   node scripts/sync-sand.mjs <path to the grain repo> --worktree   (uncommitted files too)
 *
 * Only what the site needs is copied. `sand/SOURCE.json` records which commit it came from.
 * `pnpm build` then turns `sand/` into hashed files (scripts/build-sand.ts). Nothing in `sand/`
 * is edited by hand: what this site changes lives in scripts/build-sand.ts and client/.
 *
 * The page font is cut down to the letters, weights and widths the pages use. That step needs
 * fonttools (`pip install fonttools brotli`); without it the committed subset is kept.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeEssays } from './sand-essays.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'sand');
// This repository is public, so the list is short and exact: never the whole folder.
const SERVER = ['ask.js', 'body.js', 'claude.js', 'essays.js', 'ledger.js', 'prompt.js', 'sources.js'].map((name) => `server/${name}`);
const PARTS = ['index.html', 'style.css', 'js', 'lib', 'fonts', 'make-essays.mjs', ...SERVER];

const [from, ref = 'HEAD'] = process.argv.slice(2);
if (!from) {
  console.error('usage: node scripts/sync-sand.mjs <path to the grain repo> [ref | --worktree]');
  process.exit(2);
}
const source = resolve(from);
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8' }).trim();

const stage = mkdtempSync(join(tmpdir(), 'sand-'));
let commit;
if (ref === '--worktree') {
  commit = `${git('rev-parse', 'HEAD')} plus uncommitted files`;
  for (const part of PARTS) {
    if (existsSync(join(source, part))) cpSync(join(source, part), join(stage, part), { recursive: true });
  }
} else {
  commit = git('rev-parse', ref);
  const tar = join(stage, 'sand.tar');
  const present = PARTS.filter((part) => git('ls-tree', '--name-only', commit, part) !== '');
  execFileSync('git', ['-C', source, 'archive', '-o', tar, commit, ...present]);
  execFileSync('tar', ['-xf', tar, '-C', stage]);
  rmSync(tar);
}
if (!existsSync(join(stage, 'index.html')) || !existsSync(join(stage, 'js', 'main.js'))) {
  throw new Error(`${source} does not look like the sand: index.html or js/main.js is missing`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(stage, OUT, { recursive: true });
rmSync(stage, { recursive: true, force: true });
writeFileSync(join(OUT, 'SOURCE.json'), `${JSON.stringify({ commit }, null, 2)}\n`);
console.log(`sand: copied ${commit}`);

// Links in answers stay on whichever host serves the page.
const sources = join(OUT, 'server', 'sources.js');
const before = readFileSync(sources, 'utf8');
const after = before.replace(/export const SITE = '[^']*'/, () => "export const SITE = ''");
if (after === before && !before.includes("SITE = ''")) throw new Error('server/sources.js no longer has SITE');
writeFileSync(sources, after);
writeEssays();

// The page font: Latin, the marks used in prose, the rupee and a few arrows.
const FONT = join(ROOT, 'styles', 'anek-page.woff2');
const LETTERS =
  'U+20-7E,U+A0-FF,U+2010-2014,U+2018-201A,U+201C-201E,U+2020,U+2022,U+2026,U+2032,U+2033,U+20AC,U+20B9,U+2190-2193,U+2197,U+2212,U+2248,U+2260,U+2264,U+2265';
const full = join(OUT, 'fonts', 'anek-latin.woff2');
const cut = join(tmpdir(), 'anek-cut.ttf');
try {
  execFileSync('fonttools', ['varLib.instancer', full, 'wght=400:760', 'wdth=100:112', '-o', cut], { stdio: 'ignore' });
  execFileSync('pyftsubset', [cut, `--unicodes=${LETTERS}`, '--layout-features=kern,liga,mark,mkmk,ccmp,locl', '--flavor=woff2', `--output-file=${FONT}`], { stdio: 'ignore' });
  console.log(`font: ${statSync(full).size} -> ${statSync(FONT).size} bytes`);
} catch {
  if (!existsSync(FONT)) throw new Error('fonttools is needed once, to make styles/anek-page.woff2');
  console.warn('font: fonttools not found, kept the committed subset');
} finally {
  rmSync(cut, { force: true });
}
