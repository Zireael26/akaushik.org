# ADR-0025: Security patch — Next.js 16.3.6 → 16.4.5, better-auth 1.7.3 → 1.7.7

Status: Accepted, 2026-12-02 (operator-approved dependency-vulnerability remediation lane, audit-1202).

## Context

The 2026-12-02 dependency-vulnerability audit matched these advisories in the root lock and the `apps/learn`, `apps/friendsof` and `apps/demo` locks:

| Package | Advisory | Severity | Fixed |
|---|---|---|---|
| next 16.3.6 | GHSA-2464-fhr4-w9xw (unauthenticated RCE in the image optimizer) | CRITICAL | 16.4.1 |
| next 16.3.6 | GHSA-673q-mjm6-r5xr | CRITICAL | 16.4.1 |
| next 16.3.6 | GHSA-p3m5-59mp-jv5r | HIGH | 16.4.1 |
| next 16.4.1 | GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, GHSA-mfr8-8qww-v76h, GHSA-pc58-hwjq-p385, GHSA-rhh4-g77r-r9qj, GHSA-vc7v-qv4w-wrv8, GHSA-vvgp-ww4w-46vf | MODERATE | 16.4.5 |
| better-auth 1.7.3 | GHSA-965c-763c-88jm (OAuth state usable as a magic link to sign in as another user) | CRITICAL | 1.7.7 |
| better-auth 1.7.3 | GHSA-r4xp-prcw-77qf, GHSA-44jh-23m7-hpcf | HIGH, LOW | 1.7.7 |
| cross-spawn 7.0.6 (transitive) | GHSA-ghv9-86vm-4v8m | CRITICAL | 7.1.0 |
| proxy-addr 2.0.7 (transitive) | GHSA-jqcg-44mw-7w3h | CRITICAL | 2.0.8 |

No 16.3.x release fixes GHSA-2464 or GHSA-673q (16.3.8 is the last 16.3 patch and is still affected), so staying on the ADR-0001 16.3.x line is not possible. 16.4.1 clears the critical and high advisories, but `next build` on 16.4.1 stops with a `SecurityFatalError` because of the moderates, so the floor is 16.4.5, which OSV reports clean.

cross-spawn 7.1.0 was published on 2026-11-28, inside the root's 7-day `minimumReleaseAge` window. Following the ADR-0024 exact-version exception pattern, `cross-spawn@7.1.0` is added to the root `minimumReleaseAgeExclude`; it can be removed after 2026-12-05. The app workspaces set no release-age policy.

## Decision

- Bump `next` and `eslint-config-next` to exactly `16.4.5` in the root and all three apps. This moves the ADR-0001 Next.js baseline from 16.3.x to 16.4.x; everything else in ADR-0001 stands.
- Bump `better-auth` to exactly `1.7.7` in the three apps.
- Add branch-scoped overrides under ADR-0017: `cross-spawn@>=7 <7.1.0` → 7.1.0 and `proxy-addr@<2.0.8` → 2.0.8, in the root and each app's `pnpm-workspace.yaml`.

## Consequences

- All listed advisories are cleared in the four locks. Typecheck, lint, unit tests and the production build pass in all four packages.
- Rollback re-opens a CRITICAL RCE and an account-takeover path. Forward-fix is the default.
- Closed in a follow-up commit (2026-12-02): both root sharp overrides now pin 0.35.5 (the libvips fix), and each app gets `"sharp@>=0.34 <0.35.5": 0.35.5`, so no lock resolves sharp below 0.35.5. A `"zod@>=4 <4.6.6": ^4.6.6` override in all four workspaces lifts transitive zod 4.4.3–4.6.2 to 4.6.7 (GHSA-mrhx-c7xc-m3w5); zod 3.x is untouched.
