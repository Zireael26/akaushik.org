/**
 * Tell the AI behind the question box what the posts say, from the posts themselves.
 *
 * Runs the sand's own make-essays.mjs over content/writing and so rewrites sand/server/essays.js.
 * scripts/sync-sand.mjs and scripts/import-posts.mjs both call it. By hand: node scripts/sand-essays.mjs
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

export function writeEssays() {
  const posts = join(ROOT, 'content', 'writing');
  const merged = readFileSync(join(ROOT, 'lib', 'redirects.ts'), 'utf8');
  const stage = mkdtempSync(join(tmpdir(), 'essays-'));
  try {
    for (const name of readdirSync(posts)) {
      const slug = name.replace(/\.mdx$/, '');
      if (slug.startsWith('_') || merged.includes(`'${slug}':`)) continue;
      copyFileSync(join(posts, name), join(stage, name));
    }
    execFileSync(process.execPath, [join(ROOT, 'sand', 'make-essays.mjs'), stage], { stdio: ['ignore', 'ignore', 'inherit'] });
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  console.log('sand: the AI knows the posts as they are now');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeEssays();
