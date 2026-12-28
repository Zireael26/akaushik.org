/**
 * Inline `content/**\/*.mdx` into a module so the app can read it without a
 * filesystem.
 *
 * `lib/content.ts` used to `readFileSync` the MDX at request time. That works
 * on a Node server and does not work on Cloudflare Workers, where `node:fs` is
 * an ephemeral per-request scratch space with nothing in it — so every
 * `/work/<slug>` and `/writing/<slug>` returned 404 on the first Worker build,
 * while the prerendered index pages looked fine. The route-level symptom was
 * ten steps from the cause, which is a good reason not to leave a runtime
 * filesystem dependency in a codebase that deploys to an edge runtime.
 *
 * Every route on this site is dynamic — `app/layout.tsx` reads `headers()` for
 * the CSP nonce (ADR-0014), and that opts the whole tree out of static
 * rendering — so "just prerender the content pages" is not available without
 * giving up the nonce. Bundling the content is the change that keeps both.
 *
 * The output is committed. A fresh clone must typecheck before anything has
 * run `prebuild`, and this is generated data the build depends on, not a build
 * artifact. `prebuild` regenerates it, so a stale bundle shows up as a dirty
 * `git status` immediately after a build rather than as wrong content in
 * production.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { digestInputs, stampMatches, writeStamp } from './codegen-stamp';
import { WRITING_ART_TOPICS } from '../lib/pixel/topics';

const ROOT = join(import.meta.dirname, '..');
const CONTENT_ROOT = join(ROOT, 'content');
const OUT = join(ROOT, 'lib', 'content-bundle.generated.ts');
// Machine-local freshness marker (gitignored). The output above is committed;
// the stamp is not — a fresh clone regenerates once, then fast-exits on the
// prebuild/pretypecheck/pretest repeats.
const STAMP = join(ROOT, 'lib', '.content-bundle.stamp');
const TYPES = ['case-studies', 'writing'] as const;

const entries: Array<[string, string]> = [];
for (const type of TYPES) {
  const dir = join(CONTENT_ROOT, type);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith('.mdx')) continue;
    const slug = name.replace(/\.mdx$/, '');
    entries.push([`${type}/${slug}`, readFileSync(join(dir, name), 'utf8')]);
  }
}

// Everything the output depends on: the corpus, this generator, and the topic
// vocabulary the frontmatter validation below enforces. A stamp hit means a
// full run already validated and wrote the current inputs, so this — the
// second or third codegen pass of one gate cycle — can stop here.
//
// The output is committed, so it is part of the digest too: a bundle that a
// merge or a hand edit left out of step with the corpus must miss the stamp and
// be rewritten, not be reported as up to date.
const inputs: Array<readonly [string, string]> = [
  ...entries,
  ['scripts/build-content-bundle.ts', readFileSync(new URL(import.meta.url), 'utf8')],
  ['lib/pixel/topics.ts', readFileSync(join(ROOT, 'lib', 'pixel', 'topics.ts'), 'utf8')],
];
const digestWith = (output: string) =>
  digestInputs([...inputs, ['lib/content-bundle.generated.ts', output]]);
if (stampMatches(STAMP, digestWith(existsSync(OUT) ? readFileSync(OUT, 'utf8') : ''))) {
  console.log(`content-bundle: up-to-date (stamp hit, ${entries.length} files).`);
  process.exit(0);
}

// Writing posts declare their topic art in frontmatter (`art: retrieval`) —
// a closed vocabulary resolved by components/pixel/RouteField. The
// vocabulary is closed, so a typo is a build error, not a silent fallback:
// an unknown value fails the bundle build, while an absent `art:` renders
// the trellis fallback at runtime and is warned about here, loudly, so an
// un-arted post gets noticed instead of quietly looking like every other
// strip.
const FRONTMATTER_FENCE = /^---\r?\n([\s\S]*?)\r?\n---/;
const ART_LINE = /^art:\s*(.*)$/m;
function declaredArt(raw: string): string {
  const fence = FRONTMATTER_FENCE.exec(raw);
  const value = fence ? (ART_LINE.exec(fence[1] ?? '')?.[1] ?? '') : '';
  return value.trim().replace(/^['"]/, '').replace(/['"]$/, '').trim();
}

let artWarnings = 0;
for (const [key, raw] of entries) {
  if (!key.startsWith('writing/')) continue;
  const art = declaredArt(raw);
  if (art === '') {
    console.warn(
      `content-bundle: WARNING ${key}: no \`art:\` in frontmatter — rendering the trellis fallback. Known topics: ${WRITING_ART_TOPICS.join(', ')}.`,
    );
    artWarnings += 1;
  } else if (!(WRITING_ART_TOPICS as readonly string[]).includes(art)) {
    throw new Error(
      `content-bundle: ${key} declares unknown \`art: ${art}\` — not a member of the closed vocabulary. Known topics: ${WRITING_ART_TOPICS.join(', ')}. Fix the frontmatter, or extend the vocabulary in lib/pixel/topics.ts.`,
    );
  }
}
if (artWarnings > 0) {
  console.warn(`content-bundle: ${artWarnings} writing post(s) fell back to trellis art.`);
}

const body = entries
  .map(([key, raw]) => `  ${JSON.stringify(key)}: ${JSON.stringify(raw)},`)
  .join('\n');

const file = `// GENERATED by scripts/build-content-bundle.ts — do not edit.
// Run \`pnpm content:bundle\` (or any \`pnpm build\`) to regenerate.
//
// Keys are \`<content type>/<slug>\`; values are the raw MDX including its
// frontmatter fence. See the generator for why the content is inlined rather
// than read from disk at request time.

export const CONTENT_BUNDLE: Record<string, string> = {
${body}
};
`;

const previous = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
if (previous === file) {
  console.log(`content-bundle: up-to-date (${entries.length} files).`);
} else {
  writeFileSync(OUT, file);
  console.log(`content-bundle: wrote ${entries.length} files to lib/content-bundle.generated.ts`);
}
// Stamp the text this run produced, not whatever is on disk by now.
writeStamp(STAMP, digestWith(file));
