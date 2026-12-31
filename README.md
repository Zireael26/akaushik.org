# akaushik.org

The site of Abhishek Kaushik, an AI engineer in India. The front page is a scene of coloured sand: you can push it, and ask it for things. Everything else is plain pages about the work, with essays.

**Live:** https://akaushik.org. `akaushik.dev` redirects here ([ADR-0003](docs/adr/0003-domain-and-canonical-url.md)).

## What it is made of

| Part | Choice |
| --- | --- |
| Host | Cloudflare Workers, through [OpenNext](open-next.config.ts) and [wrangler.jsonc](wrangler.jsonc). Moved from Vercel in August 2026 ([ADR-0018](docs/adr/0018-retrofit-nextjs-on-cloudflare.md)) |
| Framework | Next.js 16.5. Pages are drawn on the server and send no React to the browser ([ADR-0026](docs/adr/0026-plain-pages-and-a-sand-front-page.md)) |
| Front page | WebGL2 sand, in `sand/` |
| Styles | Three plain CSS files in `styles/`, sent inside each page |
| Content | MDX in `content/`, compiled at build time |
| Language | TypeScript 6, strict |
| Tools | pnpm 12.23, Node 26 (26.14.0 or later) |

## Run it

```bash
npm install --global pnpm@12.23.0   # Node 26 has no Corepack
pnpm install

pnpm dev                    # http://localhost:3100
pnpm typecheck && pnpm lint && pnpm test
pnpm test:e2e               # builds, starts and tests the production site on port 3100
pnpm cf:build               # the Worker build
pnpm cf:preview             # the Worker build, run locally
```

`pnpm dev` and `pnpm start` first run `scripts/local-infra-preflight.sh`, which checks the port through a shared-infrastructure folder next to this repository. Without that folder, use `pnpm generate && pnpm exec next dev --turbo -p 3100`.

React is left out only in a production build, so judge speed there, not in `pnpm dev`.

## Change it

| To | Do |
| --- | --- |
| Change the sand | Edit `sand/`. It is the only source |
| Bring in finished posts | `node scripts/import-posts.mjs /path/to/posts` |
| Draw the pictures for new posts | `pnpm sand:stills` (needs a graphics card; commit the files) |
| Change the email or a profile link | `lib/profile.ts`, the only place they are written |
| Merge or move a post | `lib/redirects.ts` |
| Switch the AI answers on or off | `ASK_AI_ENABLED` in `wrangler.jsonc`, one line for each env, then deploy. Anything but `"true"` is off |

`sand/` began as a copy of another repository. That one is no longer used: fix the sand here, and never copy it in again. What ties it to the site's pages is in `scripts/sand-adapt.ts` and `client/`, and the build stops if a change no longer fits.

## Where things are

```
pages/        every page, and api/mcp
components/   the page shell, the sand pictures, post text
app/          route handlers: feed, sitemap, robots, llms.txt, Markdown copies, JSON
worker/       the Cloudflare entry, and /api/ask
sand/         the front page's 3D world, and the AI's answers
client/       the few scripts that run in the browser
content/      case studies and posts
lib/          content loading, schema, links, dates, MCP
styles/       base, reading pages, front page
scripts/      builds and checks
e2e/          Playwright tests
docs/         decisions (adr/), changelog, search notes
apps/         separate private subdomains, each with its own Worker
```

## Rules for changes

A change to code or content needs an entry in [docs/CHANGELOG.md](docs/CHANGELOG.md). A decision that is hard to undo needs an ADR in `docs/adr/`. A pre-commit hook checks both. `main` takes pull requests only.

## For programs

Every page has a Markdown copy: add `.md` to its address, or send `Accept: text/markdown`. There is also [`/llms.txt`](https://akaushik.org/llms.txt), a [JSON API](https://akaushik.org/api/docs) and a small read-only MCP server at `/api/mcp`. The contract is in [docs/AGENT_READINESS.md](docs/AGENT_READINESS.md).
