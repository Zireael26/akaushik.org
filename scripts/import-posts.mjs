/**
 * Copy finished posts into content/writing, whole.
 *
 *   node scripts/import-posts.mjs /path/to/posts
 *
 * Safe to run again after small wording changes. The words are copied as they are. In the front
 * matter, `art:` belongs to the old design and is dropped, and `work:` (the project the post
 * belongs to) is kept from the file being replaced, or taken from NEW below.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NEW = { 'git-c-git-dir-hooks': 'trellis', 'python-regex-hindi': 'neev', 'building-this-portfolio': 'vericite' };
const from = process.argv[2];
if (!from) throw new Error('usage: node scripts/import-posts.mjs <folder>');
const to = join(dirname(dirname(fileURLToPath(import.meta.url))), 'content', 'writing');

for (const name of readdirSync(from).filter((file) => file.endsWith('.mdx')).sort()) {
  const slug = name.slice(0, -4);
  const old = existsSync(join(to, name)) ? readFileSync(join(to, name), 'utf8') : '';
  const text = readFileSync(join(from, name), 'utf8');
  const end = text.indexOf('\n---', 3);
  if (!text.startsWith('---\n') || end < 0) throw new Error(`${name} has no front matter`);
  let head = text.slice(0, end).replace(/\nart:.*/, '');
  if (!/\nwork:/.test(head)) {
    const work = NEW[slug] ?? /^work:\s*(\S+)/m.exec(old)?.[1];
    if (!work) throw new Error(`${name}: add "work: <project>" to its front matter, or to NEW in this script`);
    head += `\nwork: ${work}`;
  }
  const next = head + text.slice(end);
  if (next !== old) writeFileSync(join(to, name), next);
  console.log(`${next === old ? 'same   ' : 'updated'} ${slug}`);
}
