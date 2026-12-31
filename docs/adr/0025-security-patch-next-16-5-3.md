# ADR-0025: Security patch: Next.js 16.3.6 to 16.5.3, better-auth 1.7.3 to 1.7.29

Status: Accepted, 2026-12-28.

## Context

The root site and `apps/learn`, `apps/friendsof` and `apps/demo` have separate lockfiles, all on the versions below. These advisories matched them on 2026-12-28:

| Package | Advisory | Severity | Fixed in |
|---|---|---|---|
| next 16.3.6 | GHSA-2464-fhr4-w9xw, remote code execution in the image optimizer | critical | 16.4.1 |
| next 16.3.6 | GHSA-673q-mjm6-r5xr, remote code execution through `use cache` | critical | 16.4.1 |
| next 16.3.6 to 16.5.1 | GHSA-4f2j-f7g9-g3gf, GHSA-rq6j-fh97-5944, GHSA-88fg-wmqf-r2vf, GHSA-7v27-pfr2-q832, GHSA-8887-pcm3-cj28 | high | 16.5.2 |
| next 16.3.6 to 16.5.1 | GHSA-v3w4-h9c5-whmh (proxy authorization bypass), GHSA-v7pf-f7p7-pj9g, GHSA-ccxq-p9j9-rxm5 | medium | 16.5.2 |
| better-auth 1.7.3 | GHSA-965c-763c-88jm, sign in as another user | critical | 1.7.7 |
| @opennextjs/cloudflare 1.20.2 | GHSA-8rm5-jffr-9844, development image handler reachable in production | medium | 1.21.2 |
| pnpm 11.9.0 | GHSA-c59q-g84q-2gj5, GHSA-vq4v-j7r6-jq4m, GHSA-vx52-2968-3vc6 | high | not affected at 12.23.0 |
| cross-spawn, vite, sharp, proxy-addr, zod, axios, parse5 (GHSA-wp8c-jm64-5g84), semver, minimatch and others (transitive) | see the `overrides` blocks | up to critical | pinned floors |

The 16.5.2 set and the OpenNext advisory were published only in the vendors' own repositories. `pnpm audit` does not report them, so a clean audit on 16.4.6 was misleading. ADR-0024 recorded the same gap in September.

## Decision

- Pin `next` and `eslint-config-next` to 16.5.3 in all four packages. This moves the ADR-0001 baseline from 16.3.x to 16.5.x.
- Pin `better-auth` and its Kysely adapter to 1.7.29 in the three apps.
- Pin `@opennextjs/cloudflare` to 1.21.2, which on the Next.js 16 line requires 16.5.2 or later.
- Use pnpm 12.23.0 everywhere, and Vitest 5 and jsdom 31 in the root.
- Hold transitive packages at patched versions with scoped overrides, under ADR-0017. parse5 7 has no patched release, so its parent `hast-util-from-html` moves to 2.1.0, which declares parse5 8.
- Every version named here is older than the seven-day release-age limit, so no new exception is added.

## Consequences

- `pnpm audit` reports no advisories in the four lockfiles.
- Rolling back reopens critical advisories. Fix forward unless the site is down.
- Check vendor repository advisories as well as `pnpm audit` when judging whether a version is safe.
