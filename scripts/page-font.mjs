/**
 * Cut the page font (styles/anek-page.woff2) out of the sand's full one: Latin, the marks used in
 * prose, the rupee and a few arrows, and only the weights and widths the pages use.
 *
 *   node scripts/page-font.mjs      (needs fonttools: pip install fonttools brotli)
 *
 * The result is committed. Run it again only when a page needs a new letter or weight.
 */
import { execFileSync } from 'node:child_process';
import { rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const FONT = join(ROOT, 'styles', 'anek-page.woff2');
const LETTERS =
  'U+20-7E,U+A0-FF,U+2010-2014,U+2018-201A,U+201C-201E,U+2020,U+2022,U+2026,U+2032,U+2033,U+20AC,U+20B9,U+2190-2193,U+2197,U+2212,U+2248,U+2260,U+2264,U+2265';
const full = join(ROOT, 'sand', 'fonts', 'anek-latin.woff2');
const cut = join(tmpdir(), 'anek-cut.ttf');
try {
  execFileSync('fonttools', ['varLib.instancer', full, 'wght=400:760', 'wdth=100:112', '-o', cut], { stdio: 'ignore' });
  execFileSync('pyftsubset', [cut, `--unicodes=${LETTERS}`, '--layout-features=kern,liga,mark,mkmk,ccmp,locl', '--flavor=woff2', `--output-file=${FONT}`], { stdio: 'ignore' });
  console.log(`font: ${statSync(full).size} -> ${statSync(FONT).size} bytes`);
} finally {
  rmSync(cut, { force: true });
}
