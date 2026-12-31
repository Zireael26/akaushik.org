# ADR-0026: Plain server pages, and a sand front page

Status: Accepted, 2026-12-31. The owner chose the design ("Grain of Truth").
Replaces the parts of ADR-0004, ADR-0012 and ADR-0020 that describe the old pages.

## Context

The old site drew canvas scenes and a game on most pages, and sent React to the browser to do it. The new front page is a WebGL2 scene of coloured sand. It weighs more than any page before it, so everything around it has to weigh almost nothing.

The strict nonce policy (ADR-0014) stays, so each HTML response is made per request.

## Decision

- **Pages live in `pages/` and send no React.** They use `getServerSideProps` and `unstable_runtimeJS: false`. The App Router has no such switch: its pages always send the React runtime and a copy of the page's data. `app/` keeps only route handlers and the sitemap.
- **An unknown address is a page too.** `pages/[...path].tsx` answers 404. Next's own `notFound` would serve the App Router's page, with React in it.
- **CSS goes in the `<head>` as text.** One page needs about 10 kB before compression. Tailwind and PostCSS are removed.
- **`sand/` is the source of the sand.** It began as a copy of another repository, which is no longer used. Fixes go into `sand/`. What ties it to this site's pages is in `scripts/sand-adapt.ts` and `client/`. A change there that no longer fits stops the build.
- **Words first.** The server sends every word of the front page. The sand loads after the page has loaded and the browser is idle, or at the first tap or key. Without WebGL2, without scripts, or with data saving on, the same words are one plain document.
- **The words never move after the first paint.** Whether there is a graphics card is asked only after the page is up, since asking can block a slow computer for more than a second. If there is none, or the sand fails later, the live layout stays as it is without the sand, and nothing big is fetched. `e2e/steady.spec.ts` measures this.
- **Pictures come from the engine.** `scripts/render-stills.mjs` draws one still per project and post. The files are committed, because drawing them needs a graphics card.

- **The AI answers from the Worker, and one variable switches it off.** It is on for preview and production. `/api/ask` never reaches Next. `ASK_AI_ENABLED` must be exactly `"true"` and the key must exist. One SQLite-backed Durable Object per Worker holds the day's spending, so preview and production cannot share a budget. While it is off, the page asks the server nothing and does not mention it.

New build tools: esbuild (bundles the sand and two small scripts) and sharp (writes the pictures). Both are development dependencies.

## Consequences

- `unstable_runtimeJS` may change in a later Next.js. `e2e/pages.spec.ts` fails if any page starts to send React, so an upgrade cannot do it quietly.
- There is one light theme. The dark one went with the old design.
- Client components need a decision first: a page that wants React in the browser has to turn the switch off.
- **Going back needs a deploy.** Once migration `ask-ledger-v1` has run on a Worker, `wrangler rollback` to a version from before it is refused, and so is a deploy of code without the `AskLedger` class. The branch `rollback/pre-sand` is the site as it was at `d9ba0c3`, with an empty `AskLedger`, its binding and the same migration. From a checkout of that branch, after `pnpm install --frozen-lockfile`:

  ```sh
  node scripts/cf-build.mjs && pnpm exec wrangler deploy --env production
  ```

  Use `--env preview` for beta.akaushik.org. The stored budget stays in place and nothing reads it. The daily GitHub job comes back with the old site, so its KV namespaces and its `GH_STATS_TOKEN` secret should stay until the new site has settled. Between two versions that both have the class, `wrangler rollback` works as usual.
- The daily job that fetched GitHub numbers is gone, because no page shows them. `triggers.crons` stays in `wrangler.jsonc` as an empty list: leaving it out would keep the timer that is already deployed.
