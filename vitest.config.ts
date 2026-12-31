import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    // Mirrors tsconfig.json's `@/*` -> `./*` so app/ + lib/ modules that
    // import via the `@/` alias (e.g. app/sitemap.ts -> @/lib/content)
    // resolve under vitest the same way they do under Next's bundler.
    alias: {
      '@': path.resolve(__dirname),
    },
  },
  test: {
    include: ['**/*.test.{ts,tsx,mjs}'],
    exclude: [
      '**/node_modules/**',
      '**/.next/**',
      '**/e2e/**',
      '**/*.spec.{ts,tsx}',
      '**/.claude/worktrees/**',
      '**/apps/**',
      '**/specs/007-friendsof/qualification/**',
      // `.trellis/runtime` is a symlink to the shared immutable Trellis release
      // (~/.trellis/releases/<version>/payload), added by the portable-manifest
      // migration in 4585ec6. The include glob follows it and runs the
      // toolchain's own hook tests as if they were this project's — they fail
      // here because the hook subprocesses don't find `jq` on their PATH, and
      // the suite reports zero tests. Those tests belong to the release, not to
      // akaushik.org, and nothing in this repo can fix them: the payload is
      // immutable and shared by every attached project.
      '**/.trellis/**',
    ],
    coverage: {
      provider: 'v8',
      // The production monitor's validation/request core and full CLI contract
      // are coverage-gated through an injected in-process transport.
      include: ['lib/**/*.ts', 'scripts/check-production-lib.mjs', 'scripts/check-production.mjs'],
      exclude: [
        'lib/**/*.test.ts',
        // Words, with no behaviour to test.
        'lib/services.ts',
        'lib/about.ts',
        'lib/profile.ts',

        // Generated. `lib/mdx/generated/**` is emitted by
        // scripts/build-mdx-modules.ts on every prebuild/pretest and is not
        // checked in; measuring coverage of a file this repo does not author
        // says nothing about this repo.
        'lib/mdx/generated/**',
        'lib/*.generated.ts',
      ],
      reporter: ['text', 'html'],
      thresholds: {
        lines: 75,
        // content.ts has a YAML bullet-list path the current corpus does
        // not exercise (every case-study uses inline arrays). Branches
        // floor set at the natural coverage from the corpus + a small
        // margin; raise to 75 once a bullet-list test lands.
        branches: 55,
        functions: 75,
      },
    },
  },
});
