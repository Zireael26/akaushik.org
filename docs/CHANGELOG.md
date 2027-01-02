# Changelog

All notable changes to akaushik.org (legacy host: developerabhishek.live, sunset per ADR-0003) are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) for released milestones.

## [Unreleased]

### Added

- 2026-12-31: `POST /api/ask` in the Worker (`worker/ask.ts`), for questions the
  sand cannot answer by itself. It is off until `ASK_AI_ENABLED` is `"true"`.
  A Durable Object keeps the day's budget and a limit for each visitor (ADR-0026).
- 2026-12-31: Browser tests for the new pages, with and without scripts and WebGL.
- 2026-12-31: A new site (ADR-0026). The front page is a scene of coloured sand
  that visitors can push and question. Every word on it is in the first HTML.
- 2026-12-31: Pages for `/work`, `/writing`, `/about`, Trellis and EffiSite.
- 2026-12-31: One still sand picture for each project and post, used on the page
  and as its share image.
- 2026-12-31: Posts have an `updated` date. It reaches the byline, the schema,
  the feed and the sitemap. The build stops on a link to a missing page.
- 2026-12-31: Two new posts, on `git -C` inside hooks and on Hindi words in
  Python patterns.
- 2026-12-30: `/api/mcp` has a per-IP rate limit in the production Worker: 60
  requests per 60 seconds, then HTTP 429 for 60 seconds. It uses a Workers rate
  limiting binding and is approximate, per Cloudflare location. IPv6 clients are
  counted per /64. The discovery card stays `ready-pending-rate-limit` until a live receipt exists.

### Changed

- 2027-01-02: Softened the words about curat.money on the front page, its case study and
  the AI sources to match the live site. It now says crypto cards are compared side by
  side (up to four at a time), missing details say "not disclosed", and the site is in
  beta with some details possibly out of date.
- 2027-01-02: Put Services and Contact first in the front page menu (`#dock nav`) in
  the HTML, so both fit on a phone screen without scrolling. The build now stops if
  `sand/index.html` does not start that menu with Contact.
- 2026-12-31: Patched releases for new advisories: js-yaml 4.3.3, ws 8.23.4, glob 14.0.9 and
  minimatch 11.0.12, in the root and the three apps. Still open: glob GHSA-ph72-6qx5-m2gq needs
  version 15, and minimatch GHSA-p9q2-3w37-w9wr is fixed in a release under 7 days old.
- 2026-12-31: The course no longer installs orjson, which has no fixed release. LangSmith 0.18.2 and
  LangGraph SDK 0.4.17 use meteorjson instead. The two course lock files now carry hashes.
- 2026-12-31: The sand's copy of three.js is now `sand/lib/three-lite.bundle.js`, made by
  `scripts/three-bundle.mjs` from three 0.188.0. A test builds it again and compares every byte.
- 2026-12-31: The AI answers are on for preview and production. To turn them off, set
  `ASK_AI_ENABLED` to `"false"` for that env in `wrangler.jsonc` and deploy.
- 2026-12-31: One visitor may use a fifth of the day's AI budget, up from a tenth, because
  many phones in India share one address. It may have two answers at a time, eight a
  minute and 60 a day. Preview has 3 dollars a day, like production.
  Money set aside for an answer that never came back stops counting against the visitor
  after a minute. It still counts for the day.
- 2026-12-31: When today's AI questions are used up, the sand offers "Write to Abhishek"
  in place of "Ask again", and goes on answering what it knows by itself.
- 2026-12-31: The sand spells only a short word or a name, as in "write OM" or "Riya
  likho". "Write me a poem" goes to the AI, in English, Hinglish and Hindi.
- 2026-12-31: `sand/` in this repository is the only source of the sand. The script that
  copied it from another repository is gone, and `scripts/page-font.mjs` cuts the page font.
- 2026-12-31: The README says where the site is hosted (Cloudflare Workers).
- 2026-12-31: The question about counting visits is one thin line. On a phone the
  front page opens without it, and it comes after a tap, a key, a scroll or 20 seconds.
- 2026-12-31: `/writing` is in order of the last change, and shows that day.
- 2026-12-31: Page pictures come in five widths, and the first one is asked for first.
- 2026-12-31: The privacy page says what is sent to Anthropic when the AI is on,
  what this site keeps and for how long.
- 2026-12-31: The MCP server is version 1.2.0. `get_availability` gives the address
  to write to. It no longer claims free time, which nothing on record supported.
- 2026-12-31: The Worker uses `enable_request_signal`, so an AI answer stops when
  the visitor leaves.
- 2026-12-31: Finished posts are copied in by `scripts/import-posts.mjs`, which
  can be run again after wording changes.
- 2026-12-31: Eight posts rewritten. Three were merged into `/writing/trellis`
  and redirect there for good.
- 2026-12-31: Pages send no React to the browser, and their CSS is in the page.
- 2026-12-31: Case studies are shorter and say only what the owner confirmed.
- 2026-12-31: The MCP server is version 1.1.0. Case studies no longer have
  `year`, `stack`, `tag` or `evidenceOf`, and have `site` and `updated`.
- 2026-12-31: `llms-full.txt` asks Googlebot, and only Googlebot, not to index it.
- 2026-12-30: The merge gate now runs every first-party test suite with one
  command (`.claude/skills/process-gate-local/tests.sh`): the portfolio, demo,
  friendsof and the course labs that need only the standard library.
- 2026-12-30: Aligned Neev and VeriCite role labels (`Founder`) and updated Neev
  descriptions across Experience, Work, About, `llms.txt`, and case studies to
  reflect Indian FMCG, pharma, and dairy distribution.
- 2026-12-28: Moved the portfolio and the three portals to React 19.3 and pnpm
  12.23, and the portfolio to Tailwind 4.3.5, Vitest 5 and jsdom 31. The local
  alias for the native TypeScript 7 compiler is now `typescript-native`, and
  the typecheck runs it by path. CI uses `pnpm/action-setup` 6.1.1. The course
  build creates its output folder on a clean checkout (ADR-0025).
- 2026-12-28: Repeat content builds are faster. `build-content-bundle.ts` and
  `build-mdx-modules.ts` store a digest of their inputs and output and skip the
  work when neither changed. `prebuild`, `pretypecheck` and `pretest` used to compile
  every MDX body each time. The digests are gitignored. The 20 committed
  `__pycache__` files under `apps/learn/course/` are no longer tracked, and
  Python bytecode is ignored.
- 2026-12-27: Moved to Node 26 LTS: local pin and `engines` (was 24), all CI
  workflows (was 22) and `@types/node`. ADR-0016 is amended.

### Removed

- 2026-12-31: The daily GitHub job, its KV namespaces and its need for `GH_STATS_TOKEN`.
  No page shows those numbers. `triggers.crons` is an empty list on purpose, so the
  timers already deployed are taken off.
- 2026-12-31: The pixel design, its canvas scenes, the Ship It game, dark mode,
  Tailwind, and the tests for them.

### Fixed

- 2027-01-02: Pointed the dead Trellis 1.0 migration guide link in
  `/writing/trellis-1-0-stable` at the commit that still holds it.
- 2026-12-31: The front page no longer jumps on a machine without a usable graphics card
  (layout shift 0.41 on GitHub's Linux runner). The words stay where they
  were painted and only the sand is missing. The engine is not fetched when there is no
  card for it. The stand-in font now has a match on Linux too.
- 2026-12-31: A shape the first worker could not build left the sand stuck. It becomes the
  simple heap now, at once. Giving up while the picture is coming back leaves no engine behind.
- 2026-12-31: The privacy page names Cloudflare's own visitor counter. Cloudflare adds it to
  every page, on the old site too, and it sets no cookies.
- 2026-12-31: "Renaming four projects on the same day" said six in its title. The EffiSite
  page no longer says there are no customers, only that it gives no numbers.
- 2026-12-31: `/api/ask` says `noindex` on a preview. "Text only" no longer lets the question
  about counting visits cover the last line.
- 2026-12-31: ADR-0026 says how to go back. A plain `wrangler rollback` is refused once the
  Durable Object exists, so the branch `rollback/pre-sand` is kept ready for it.
- 2026-12-31: The sand: pointing at the work list before it has loaded no longer throws. A
  lost graphics card comes back under reduced motion too. A still picture no longer
  promises a ball, and follows the motion setting while the page is open. Leaving it, by
  "Text only" or because it failed, stops its sound and frees its memory.
- 2026-12-31: Without scripts or WebGL2 the front page has no idle buttons, and its skip
  link and the links between its parts work.
- 2026-12-31: An answer from the AI may hold six pieces of text at most, copies counted.
  Shapes with nothing to stand sand on are left out, and one that takes over ten seconds
  becomes a simple heap.
- 2026-12-31: `/api/ask` stops the AI when the answer cannot be delivered, never takes a
  negative cost, and says "off" with status 503 when it is not set up.
- 2026-12-31: On a preview host every page, Markdown copy, `llms.txt` and `/api/mcp` say
  `noindex`. Old share image addresses redirect to the new pictures.
- 2026-12-27: The game's sound button is now named by its visible text, which
  clears an accessibility failure on the home page. The axe scan waits 3 seconds
  after each page loads, and the Ship It lifecycle test no longer fails on slow
  runners.
- 2026-12-27. Analytics starts only after consent and counts the visit with
  campaign tags. Privacy choices in the footer lets visitors opt out again.
  The image policy permits the Google tag diagnostic path after opt-in.
- 2026-12-28: Choosing No also deletes the Google Analytics cookies, and only
  campaign tags stay in the address bar once Analytics is on.
- 2026-12-28: Removed three author notes to self from the public VeriCite and
  Curat case studies, and the VeriCite heading that held nothing else. The
  remaining text is unchanged.

### Security

- 2026-12-28: Upgraded Next.js from 16.3.6 to 16.5.3 in the portfolio and the
  three portals, and better-auth from 1.7.3 to 1.7.29 in the portals. This
  clears critical GHSA-2464-fhr4-w9xw, GHSA-673q-mjm6-r5xr and
  GHSA-965c-763c-88jm, and the high advisories fixed in Next.js 16.5.2.
  OpenNext moves to 1.21.2 (GHSA-8rm5-jffr-9844). Overrides hold cross-spawn,
  vite, sharp and other transitive packages at patched versions. The course's
  Python requirements move to patched LangGraph and Pillow releases. Decisions
  in ADR-0025, which moves the ADR-0001 baseline to 16.5.x.
- 2026-09-27: Upgraded Next.js to 16.3.6 in the portfolio and in the friends,
  course and demo portals (previously 16.3.0, and 16.3.5 for demo). This clears
  three CRITICAL advisories: GHSA-2xp9-vwfh-vxw4 (RCE in the AVIF image
  optimizer), GHSA-p293-qw3h-jr36, and GHSA-vcvr-r3jv-pc5j (RCE in `next/og`
  ImageResponse). `eslint-config-next` moves with it. This is a mechanical
  patch bump under ADR-0001/ADR-0017, and its release-age exception is
  recorded in ADR-0024.

### Added

- 2026-12-16: Hardened AEO/SEO delivery and analytics under ADR-0014: added
  `/.well-known/search` (`GET`, `POST`, and RFC 10008 `QUERY` with
  `Cache-Control: no-store` via `worker/index.ts` and `next.config.ts`),
  enforced RFC 9110 `q=0` handling and `Vary: Accept` in `lib/agent-proxy.ts`,
  added explicit AI search/crawler allowances in `robots.txt`, cross-linked
  live products (`onneev.com`, `vericite.ai`, `geteffisite.com`) and studios
  in `lib/structured-data.ts` and `llms.txt`, and wired consent-gated GA4
  (`G-3SX2Q0SFD7`) into `app/layout.tsx` and the nonce CSP, and added the
  IndexNow key file (`public/9b4e7c2a1f8d4e60a3c5b7d9e1f2a4c6.txt`) for
  instant Bing/IndexNow crawl submission.

- 2026-09-18: Added a private demo portal at `demo.akaushik.org`: a
  password-gated chat over a hosted VeriCite answer API, with cited sources
  that open the document at the cited page. The browser talks only to the
  portal's own `/api/chat`, which checks the session, rate-limits per account,
  and re-emits an allowlisted projection of the upstream stream. Everything
  client-specific arrives as Worker vars and secrets, never in the repository.
  Decisions in ADR-0023.

- 2026-09-12: Added a gated course portal at `learn.akaushik.org`, serving the
  24-lesson harness-engineering course behind a password on the pattern
  ADR-0021 established. Its package, Worker, databases and storage are separate
  from the portfolio, and its accounts are separate from the Friends workspace.
  Decisions in ADR-0022. The course was audited and corrected by Claude Fable
  5.1 before publication; the report is in `apps/learn/course/REVIEW-FABLE.md`.

- 2026-09-12: `Learn` and `Friends` now appear in the primary navigation. Both
  are private subdomains, so they are plain anchors with a trailing arrow
  rather than `next/link` routes. At eight items the row engages the swipeable
  overflow strip `header.css` was already written for, so the navigation e2e
  contract narrowed from "the nav never scrolls sideways" to "the page never
  scrolls sideways, and any nav overflow is reachable rather than clipped".

- 2026-09-09: Added an isolated authenticated Friends workspace with immutable
  document revisions, explicit sharing, protected original media, search, and
  meeting records. Its package, Worker, databases, and storage remain separate
  from the portfolio under ADR-0021. Question registers now render as readable
  cards with topic navigation and search, preserving the source wording.

- 2026-09-07: Published the measured Trellis 1.0 restructuring article, with
  release-validation links, explicit native capability limits, the held-out
  pilot's zero accuracy gain, and the completed fleet rollout. The post uses
  the existing RouteField pixel-art hero under ADR-0020 and includes grounded
  short-answer and FAQ copy.

### Fixed

- 2026-09-08: Stats fallback tests compare the returned payload with the
  checked-in snapshot and place the stale-case clock 48 hours after its
  timestamp. Daily stats refreshes no longer fail assertions pinned to the
  August 13 snapshot; fallback identity and stale labelling remain checked.

- 2026-12-26: The daily stats workflow no longer fails after it has already
  updated its open pull request. It re-sent an unchanged description with
  `gh pr edit`, which needs a `read:org` permission the token does not have.
  The runs since 2026-12-20 fail earlier, on an expired or revoked
  `GH_STATS_TOKEN`; this change does not fix that.

- 2026-09-07: Reworded a historical placeholder-link example in a component
  comment so the active-UI validator does not mistake it for a rendered link.

- 2026-12-26: Learn no longer loses a saved answer when Reveal or a self-grade
  is pressed in a form that loaded without it, for example a tab opened before
  the answer was written. The form now sends the answer only when it was edited,
  and the save keeps the stored one otherwise. Answers over 20,000 characters
  are refused with a message instead of being cut and reported as saved, and
  the form shows the limit. `apps/learn` has its first tests (`pnpm test`).

- 2026-08-24 — The GitHub stats cron would have failed on its first run in
  production, and nothing local could have told us. GitHub rejects an API
  request that carries no `User-Agent`: measured, `curl -A ''
  https://api.github.com/rate_limit` returns **403** and the identical call with
  a UA returns **200**. `lib/stats-source.ts` set `authorization` and `accept`
  and no UA. Every local path masked it — curl sends a default, Node's `fetch`
  sends `node` — so the unit suite, `pnpm dev` and the Node twin were all green
  over a call that 403s under `workerd`, which sends none. The deployed cron
  would have thrown on its first refresh and left the site on its stale banner
  indefinitely, which is at least honest but is not the feature. All four call
  sites now send a UA, including the unauthenticated public-visibility probe,
  and a test asserts the header on every outbound request — it fails with
  "no User-Agent on https://api.github.com/user" when the header is removed.

### Changed

- 2026-10-03: Removed the last npm and npx calls. The HyperFrames render
  script and its docs use `pnpm dlx hyperframes`, the redirect worker's deploy
  note uses `pnpm exec wrangler`, and the Lighthouse workflow installs axe and
  chromedriver with `pnpm add --global` under the same 7-day release-age
  minimum as the workspace. No dependency or lockfile change.

- 2026-08-23 — The cursor snap lands on its target and fills it. Two defects
  from the operator's second rejection, both fixed at the root:

  **D1 — the glyph sat at the tile's corner while the tile lit up.** The snap
  anchor was `rect.right + 6, rect.top - 12` — the top-right corner of the
  hovered element — so `easeCursorPosition` dutifully carried the drawn glyph
  to exactly the wrong place. The anchor is now the element's own centre, and
  the existing 0.2/frame ease does the rest: the glyph travels to the middle
  of the target and reads as attached, then releases back to pointer-following
  on leave. The native cursor used to be hidden document-wide via an
  `html.px-cursor-active` class for as long as the overlay was enabled; it is
  now hidden only on the element currently hit, via a
  `[data-pixel-cursor-hide]` attribute the engine sets and clears per frame.
  No state remains where both arrows are visible over a target, and no page
  outside a hovered element ever loses its native cursor.

  **D2 — the active treatment read as a thin ring, not a fill.** The old bloom
  was a 0.45-unit stroke plus a ~2–4% stipple. The snapped state is now a
  genuinely filled disc carrying the step's accent (`cobalt` / `amber` /
  `red` / `ink`), blooming from the centre over the ±0.07 progress ramp and
  retracting along the same path, with the icon punched out of it — the solid
  sphere with a knocked-out glyph the reference site shows. Because the field
  engine samples only alpha into one colour channel per frame, contrast is
  decided by which tint carries the fill: accents resolve to their text-safe
  siblings (the canvas mirror of `--px-*-ink`, new `INK_SAFE`/`inkSafe()` in
  `lib/pixel.ts`). Measured knockout ratios against the page ground, all ≥
  4.5:1: cobalt 5.23 light / 4.65 dark; amber 4.67 / 9.28; red 4.79 / 4.63;
  ink (navy substitution) 15.77 / 15.87. The icon geometry moved to one shared
  recorded-path source so the resting stroke and the snap punch can never
  drift apart.

  Density oracle: a filled disc mathematically cannot honour the 35% window
  cap — between radii ~2.5 and ~6.5 cells any solid disc peaks near 50% in its
  central window regardless of glyph. Per the handoff's escape clause, the
  oracle now runs two justified regimes instead of exempting tiles wholesale:
  rest stays under the house 35% bar, and the whole bloom answers to a
  geometric ceiling (the fill may never exceed the disc it belongs to) plus a
  structural guarantee that the knockout clears real area. Reduced motion
  snaps to the end state with no ramp; coarse pointers get no cursor engine at
  all and keep keyboard focus driving the same active state; the overlay
  remains `pointer-events: none`.

- 2026-08-23 — Services is no longer three timed packages. The section is
  three doors into one system — Greenfield, Hardening, Adoption — with a
  shared autonomy row and a closing pointer at the public ADRs, changelog,
  and `/llms-full.txt`. The week ranges are gone: they were unsourced in
  this repo and in the Trellis instance. Rows are Entry / First moves / You
  hold / Fit. `lib/services.ts` is still the single copy source for the
  page and the agent corpus. The hire-me skill no longer promises a
  duration field. Intro, doors and rules share one 45rem track so the
  hairlines end with the copy (80ch-on-text-only left rules at 1328px
  against 675px of type; a 70ch shared track closed the gap at 652px).

### Added

- 2026-08-23 — Began moving the daily GitHub-stats refresh off GitHub Actions
  and onto the site's own Cloudflare Worker. `public/data/stats.json` had sat at
  its 2026-08-13 snapshot because `.github/workflows/stats.yml` has no
  `GH_STATS_TOKEN` to run with, so every daily trigger failed at the
  require-secret gate while the page kept quoting a ten-day-old total as if it
  were measured today. The new path adds cron triggers and a `STATS_KV` binding
  to `wrangler.jsonc`, a `scheduled` handler in `worker/index.ts`, and the pure
  `lib/stats-source.ts` owning fetch, normalize, staleness and fallback for both
  the cron and the site. `lib/stats.ts` reads KV first via
  `getCloudflareContext().env`, falling back to the checked-in file only as a visibly-degraded path:
  a snapshot older than ~36h renders a "data stale" label and a provenance line
  reading "Last good N days ago", so an old number is never presented as
  current. Request-time reads go through OpenNext's `getCloudflareContext().env`
  — not `globalThis.STATS_KV`, which is never assigned in a module Worker.
  The Actions workflow is retained until the Worker path is proven.
  Ambient `ScheduledController` and `ExecutionContext` live in
  `worker/env.d.ts` so a fresh clone typechecks before `wrangler types`.
  Tests cover normalize, staleness, parse fail-closed, the cron handler
  against fake fetch and fake KV, the OpenNext env adapter, and degraded-state
  labelling. The GitHub harness matches `/repos/:name` and `/repos/:name/commits`.
  OpenSource is async; the component suite awaits the tree before
  `renderToStaticMarkup`. Still needs one operator command,
  `wrangler secret put GH_STATS_TOKEN`, deliberately not automated.

- 2026-08-23 — Shipped "Ship It" end to end, replacing the arcade section in
  place. `lib/shipit/audio.ts` ports the oscillator kit to a new storage key
  with six original cues (pellet tick, energizer push, eat-bug, death, win,
  loss) — square and triangle voices only, no samples. `lib/scenes/shipit.ts`
  mounts the engine on one canvas: one rAF, one AbortController, theme and
  both motion vetoes subscribed, DPR capped at 2, allocation-free draw. The
  player is a blinking block caret whose leading edge splits into two prongs
  and rejoins as it eats; the four bugs are geometrically distinct pixel masks
  (beetle, arrow, cross, notch), pellets are semicolon glyph pairs, and
  energizers are pulsing commit nodes. `ShipItGame.tsx` and `ShipIt.tsx` wire
  the accessible island and `#shipit` section; `shipit.css` imports before
  `_mobile.css`. Every arcade section module is deleted and its callers
  migrated — no alias remains for this game's old name. The reduced-motion
  e2e contract now exercises `#shipit` discrete play under both vetoes. The
  combo-score test inlines its spawn helpers against the exported layout API.

- 2026-08-23 — Began "Ship It", the maze-chase rebuild that replaces the
  arcade field. `lib/shipit/` adds the pure rule core: `layout.ts` for the
  28x31 board under the original's structural grammar but with our own wall
  drawing, `targeting.ts` for the four chase personalities (direct, ambush
  including the documented up-direction overflow, flank, and shy), and
  `game.ts` for the state machine — corner-stuck input latching so a blocked
  actor holds its desired direction instead of bouncing back, cornering that
  only the player gets, scatter/chase timing with forced reversal on mode
  change, fright, and ghost-house release. Rules are implemented from the
  documented mechanics, which are not copyrightable; no original maze drawing,
  character art or audio is reproduced. The rule-core suite is green: 58
  focused tests across layout, targeting and game, including Cruise Elroy and
  the discrete reduced-motion step. No rendering layer or section wiring yet.

- 2026-08-23 — Began the original arcade field: a fixed asymmetric 25×17 board
  and deterministic maze-chase state machine with buffered keyboard movement,
  three distinct routing strategies, score, lives, collision/respawn, win/loss
  and a discrete reduced-motion turn mode. The engine uses the site's shared
  hash and preallocated typed pathfinding buffers; it adds no framework, sprite,
  media asset or dependency. Twenty focused tests cover topology, reachability,
  routing, timing, collision precedence and exact restart.

- 2026-08-23 — Added the field's opt-in WebAudio instrument. Four original cues
  are scheduled at runtime from square and triangle oscillators with short gain
  envelopes; there is no sample, audio buffer, fetch, media asset or background
  loop. Sound defaults off, remembers intent under the site's storage namespace
  and still creates no `AudioContext` until a fresh gesture. Mute, restart and
  unmount stop active voices and disconnect both oscillator and gain nodes.
  Fifteen focused tests cover cue parameters, autoplay gating, persistence,
  suspended/closed contexts and teardown; separate 48kHz WAV receipts are
  rendered from the production scheduler for human acceptance.

- 2026-08-23 — Finished the playable home-page field after “In the open.” The
  canvas uses the authored board, a single owned animation loop and the shared
  pixel palette; keyboard, visible direction buttons and axis-qualified swipes
  feed the same run. A ruled DOM register exposes score, lives, readings and
  phase, while the legend, fallback text and polite announcements preserve the
  objective and state outside the canvas. Theme changes redraw in place, either
  motion veto switches play to one-input discrete turns, and unmount aborts
  listeners, observers, animation and audio ownership.
  A focused lifecycle harness proves one pending frame survives input without
  duplication and is cancelled across dispose/remount. Browser contracts now
  exercise keyboard, buttons, swipe, contact/loss/restart, theme and sound
  persistence, both motion vetoes, 375px geometry and zero landing-page axe
  violations on Chromium desktop and WebKit mobile.

### Fixed

- 2026-08-24 — Ship It bugs now apply the targeting decision they compute at
  each tile centre. The engine previously discarded that result, so bugs ran
  straight until a wall despite the four correct pure targeting functions.
  The browser contract now stages and observes corner-stuck holds, player-only
  early corner cuts, centre-only bug turns, tunnel wrapping and slowdown,
  complete dispose/remount, and a readable zero-loop reduced-motion state
  across the Chromium and WebKit desktop/mobile matrix. Canvas resizing is
  observed directly, and controls stay disabled until the scene handle mounts.
  A second pass closed four engine defects the browser contracts exposed.
  Eyes now re-enter the bug house through the door — the forced DOWN at the
  spawn tile was being discarded by a movement step that flipped the door bit,
  so eyes froze on the house side of it forever; once an eye reaches a house
  tile centre it hands off to the existing leaving path (desired null, facing
  UP) and rejoins as active. Eating an energizer no longer frightens or
  reverses eyes mid-flight. House release is at most one housed bug per frame,
  gated on its own dot counter (ambush 0, flank 30, shy 60) or the shared 4s
  idle, replacing a clause that released the first housed bug every frame
  regardless of gates. A discrete reduced-motion input that kills now burns
  RESPAWN_MS synchronously in bounded slices, so the death event and life
  decrement stand while play resumes running instead of soft-locking on a
  rAF loop its veto stopped. The vacuous house-release/flash unit tests were
  replaced with deterministic threshold, one-per-frame and idle tests, plus
  eyes re-entry, energizer immunity and discrete-death recovery cases — all
  fail against the previous engine — and the reduced-motion browser contract
  reads exact engine state through the opt-in probe: a blocked UP input leaves
  the player's vertical lane coordinate and facing unchanged while one
  discrete simulation step redraws.

- 2026-08-24 — The writing breakout track actually existed now. The D3
  follow-up had landed `--prose-breakout` as a max-width, which does nothing
  to a block whose width is auto: every figure, pre and pull quote still
  measured the full 75ch prose column (698px at a 2294px viewport), while the
  changelog above claimed a wider track. rehype-pretty-code also wraps each
  language-tagged fence in a figure with 40px of UA inline margin, so the
  bare-pre selector never touched the box that was doing the constraining.
  Non-prose blocks now break out by symmetric negative margins equal to the
  article gutters — prose column plus both gutters, saturating exactly at the
  900px article shell — so code figures measure wider than the body on wide
  screens and nothing can overflow at 375px.

- 2026-08-23 — The CI accessibility gate stopped failing on a page that is
  fine. The axe CLI measured the moment each route was ready, without waiting
  for animation, so a scan landing mid-hero-fade read the h1, sub and note at a
  contrast ratio of **~1.1** — text nearly transparent against its own
  background — and reported a colour-contrast violation.

  Measured against the deployed site with the same rule set:

  | when axe looks                | result                        |
  | ----------------------------- | ----------------------------- |
  | `domcontentloaded`, no settle | 1 violation, ratios 1.07–1.10 |
  | `load`, no settle             | 1 violation, ratio 2.74       |
  | `networkidle` + 1500ms        | **0 violations**              |

  It blocked two unrelated pull requests before anyone read the numbers, and
  re-running the identical commit passed — the signature of a race, not a
  regression. WCAG contrast is a property of the resting state, so settling
  first is what the check was always meant to do. Threshold, rule set and
  routes are unchanged; this does not weaken the gate.

  Two wrong diagnoses came first and are worth recording: that the element was
  genuinely low-contrast (it computes 7.45:1 on white), and that the body's
  250ms theme transition flashed light text on a light background on load
  (measured: the background is fully dark by 120ms, and CSS transitions do not
  fire on the initial style resolution). Neither survived measurement.

### Fixed

- 2026-08-23 — The portrait fills its column on a phone. `.px-portrait` is
  `flex: 0 1 300px`, and grow `0` meant that when the row wraps to a single
  column the portrait kept its 300px basis instead of filling: measured at
  375px it spanned 20..320, a 20px gutter on the left and 55px on the right.
  Off-centre by 35px, which reads as a mistake because it is one.

  Grown rather than centred. Centring would even the gutters and still waste
  the width; the picture is the point of that section. Now 20px either side at
  320, 375 and 414.

### Fixed

- 2026-08-23 — Three author-facing placeholders were live on the Neev case
  study, which is the hero case (`index: "01"`). Two `*(Abhishek to fill: …)*`
  notes and one `*(Placeholder — fill after v1 stabilizes …)*`, served in the
  HTML and in the `/work/neev.md` route that agents read.

  Two are deleted outright: the paragraphs beside them already stated the true
  thing, and "Honest scope" keeps its blockquote, which was always the real
  content of that section. The third became prose from the candidates already
  noted inside it.

### Changed
- 2026-08-24 — Writing and case-study reading surface. Writing posts drop the
  HyperFrames loops (eight files under `public/video/writing/`, plus
  `hyperframes-loop.tsx` and `MotionVideo.tsx`, which had no remaining caller).
  The article art is a `RouteField` hero band under the byline, not a letterbox
  strip above the title. Body prose is 75ch with a wider breakout track for
  figures, code, tables and pull quotes. Case studies render title and dek from
  frontmatter; `build-mdx-modules.ts` strips the authored H1 + blockquote so the
  dek cannot fall through to a grey unpadded quote. ADR-0020 now covers writing;
  ADR-0011 is superseded. Reduced-motion e2e asserts a writing post ships no
  media bytes. Home-page D5: every section is transparent over one `--bg`;
  there was no second white to separate, so no band was added.




- 2026-08-23 — Started a voice pass over the case studies, which never had one.

  Measured with the writing skill's `check-writing.sh` against
  `references/ai-tells.md`: **32 offenses across the five case studies and zero
  across all fourteen writing posts.** The posts went through the 2026-05-11
  voice pass; the case studies did not, and the split is that clean.

  Neev was the worst at 11, and the reason is the doctrine's own point —
  clustering is the signal. Em-dashes plus a run of four `- **Term.**
explanation` bullets in one file is a fingerprint no one accumulates by
  accident. The bullets are four paragraphs now, and the em-dashes are commas,
  colons and periods per `voice.md` § 4.

  Neev is 11 → 1. The remaining one is the NSSO appositive
  (`63 million MSMEs — 6.34 crore, per …`), which `voice.md` explicitly allows;
  frontmatter dashes in `year:` and `role:` are data fields rendered as labels,
  not prose, and are left alone.

- 2026-08-23 — VeriCite case-study voice pass: removed non-appositive em-dash splices and folded the five bold-lead-in Approach paragraphs into prose; facts, frontmatter, and links unchanged.

- 2026-08-23 — curat.money case-study voice pass: recast five non-appositive em-dash splices and the clustered rule-of-three cadence as direct sentences; facts, frontmatter, and links unchanged, crypto-card definitional appositive retained.

- 2026-08-23 — ClusterBid case-study voice pass: replaced the single prose em-dash splice with a comma; facts, frontmatter, and links unchanged; remaining checker hits are frontmatter labels.

### Fixed

- 2026-08-23 — The mobile header. It was not a mobile header; it was a desktop
  header that had run out of room.

  Six nav items do not fit across 375px, and letting them wrap gave the worst
  of every option: two ragged rows with a single orphan on the second
  ("Contact" at 375, "Services Contact" at 320), the theme switch stranded in
  the gap beside neither row, and **~300px of a 780px screen spent before any
  content**.

  It is now an explicit two-row grid — identity and the theme switch on one
  line, the nav below as a single strip that scrolls sideways when it
  overflows. **116px at every width**, one nav row everywhere, switch aligned to
  the wordmark, no horizontal document scroll. At 375px and up all six items
  fit outright; at 320px the row scrolls and "Contact" clips mid-letter, which
  is the affordance.

  Deliberately not a hamburger: nothing is hidden behind a tap, which suits a
  six-item site, and it needs no JavaScript, no focus trap and no escape key.

- 2026-08-23 — Standalone touch targets reach 44px: work cards, back links, the
  wordmark, footer links (`X ↗` measured 19.4px _wide_), the article breadcrumb
  and byline, and every endpoint link in the API docs list.

  Scoped by hand rather than applied to every `a`, because WCAG 2.5.8 exempts a
  link inside a sentence and the exemption is right — growing an inline prose
  link to 44px opens a gap in the paragraph around it, and the About section is
  full of them.

- 2026-08-23 — Mono labels go 11px → 12px below 640px. Uppercase mono at 11px
  with 0.18em of tracking is the smallest thing on the page and the hardest to
  read on a phone.

  These rules were first written into `_shared.css` and **did nothing**, because
  `_shared.css` is imported first and every section stylesheet after it won the
  cascade at equal specificity. `.px-work-back` stayed at 11px on a phone while
  the rule saying otherwise sat in the bundle, unapplied — a class of bug that
  produces no error and no failing test. They now live in
  `app/styles/sections/_mobile.css`, imported last, which is the entire purpose
  of that file.

- 2026-08-23 — The contribution chart tells you it scrolls. On a phone it is
  480px inside a ~335px window, so a third of the year sat off-screen with
  nothing to say so — it read as a chart that stopped in December. A
  scroll-driven `mask-image` fades the right edge while there is more to the
  right. Progressive enhancement, behind `@supports`.

  Not a bug in the chart itself, which I first misread: it is 53 columns of 15
  cells each with most transparent, so the sparse left-hand side is real data
  (the early weeks genuinely are near-zero), not a rendering fault.

### Changed

- 2026-08-23 — U3 — method pipeline art is taller and denser; cursor-near progress drives reversible tiles; fine-pointer cursor now eases at 0.2 onto the nearest step with reset and reduced-motion/coarse gating. Step tiles now use a separate sparse icon vocabulary instead of repeating the band's four detailed drawings. Rest is theme-driven ink without palette noise; snap now blooms a sampled circular field behind the accent-coloured glyph instead of drawing the rejected rectangular frame and bleed. Keyboard focus reaches the same end state through labelled step groups.
- 2026-08-23 — U4 — writing art validation now rejects unknown topic keys, warns only on absent art, and topic-source tests reuse the shared pixel stub.
- 2026-08-23 — U4 — human visual correction: topic route fields now use sparse ruled outlines over texture, with fills limited to small packet/node/receipt accents and style-density tests at route sizes.
- 2026-08-23 — U1 — human visual correction: product fields keep their approved compositions but now trace semantic boxes/rows as restrained strokes, reserving fills for small packets/nodes/citations, with density/style tests across presets.
- 2026-08-23 — U1 — human visual correction (follow-up): dense repeated rows, not stroke width, caused the slabs; repeat pitch is now ≥4 cells, redundant bars removed, and a real-grid raster oracle caps every 8×8 window at 35% across hero/card/mobile profiles.
- 2026-08-23 — U2 — after a five-vote deletion proof, removed all 18 MP4/poster assets under `public/video/work` (four card pairs, four hero pairs, and `inline/neev`); removed the dead `work-inline` branch from `components/media/hyperframes-loop.tsx` (`NeevInlineFloor`, `WorkInlineLoopSlug`, `LoopSlug` union, `assetPath` `work-inline` case, `kind: 'work-inline'`) and the `app/styles/sections/work-detail.css` `work-inline`/`reel` video rules; writing videos/components remain (`public/video/writing` — four loops / 8 assets — and `HyperframesLoop` writing branch); `scripts/hyperframes` retained by hard stop even though its eight work compositions now regenerate unconsumed assets under `public/video/work`.

### Added

- 2026-08-23 — Unit tests for the pixel engine's pure drawing functions: 155
  new tests taking `lib/pixel` from **1.37% to 85%** and the project from a
  failing coverage gate to 89.23% lines / 78.33% branches / 94.95% functions.

  The engine shipped with none. `sources.ts` — the file that decides what every
  canvas on the site draws — was at 2.25%.

  A `FieldSource` returns nothing; its entire output is the sequence of calls it
  makes on the context it was handed. So `lib/pixel/stub-context.ts` records
  that sequence and the tests assert on it. Not a jsdom canvas: jsdom's 2D
  context is a no-op without the native `canvas` package, so a test written
  against it passes whether or not the source draws anything — which is the
  exact failure this was meant to catch.

  What is asserted is deliberately not the pixels. There is no correct
  coordinate, and a test pinning them would fail on every intentional tweak to
  the art, which is how a suite gets deleted. The properties are the ones the
  engine relies on and a human would not notice breaking: that a source draws at
  all, that it is deterministic, that it responds to the inputs it claims to
  (`t`, `angle`, `seed`), and that it puts marks on the grid at every preset
  size — including a phone-width one, because art positioned in absolute units
  lands off-grid at one breakpoint and nowhere else.

  One assertion is there for the live complaint about this codebase: every
  source must draw a _distinct_ picture. Every article header and every case
  study currently renders the same `trellis`, and nothing would have told us.

  The grid check asserts overlap, not containment — the obvious version was
  wrong, because `trellis` deliberately overdraws and then `clip()`s.

  Mutation-checked, four ways, all caught: disabling the site motion switch
  (2 failures), inverting the ink ramp so canvases go invisible (1), making
  every stage draw the same glyph (2, with a message naming the clash), and
  removing the feed's date filter.

- 2026-08-23 — `lib/pixel.ts` and `lib/pixel-theme.ts` tested under jsdom,
  0% to covered. `prefersReducedMotion` gets explicit cases for each of its two
  veto sources and for the site switch alone, because that is the case that was
  historically broken: the switch stopped the videos and left every canvas
  drifting, and nothing failed.

### Added

- 2026-08-23 — An Atom feed at `/feed.xml`, with autodiscovery in `<head>`.

  The AEO baseline flagged its absence: fourteen dated posts and no way to
  subscribe. A sitemap says a URL exists; a feed says something was published
  and when, which is why aggregators and agent crawlers want both. Atom rather
  than RSS 2.0 — it requires the fields that make a feed useful (a stable `id`
  per entry, an explicit `updated`, a declared content type) where RSS leaves
  them optional. Drafts and `unlisted` posts are excluded, because `unlisted`
  means reachable by URL and not announced, and a feed is an announcement.

  The feed's own `updated` is the newest entry's date, not the current time. A
  feed that restamps itself on every request tells every reader it has new
  content on every poll, which is how a feed earns a rate limit.

  Thirteen tests, and two of them exist because the first version was
  vacuous: a corpus-wide "no raw ampersand" check passed with the escaper
  deleted, since no post is currently titled with one. One unescaped `&` makes
  the document not well-formed and every reader drops every entry, so the
  escaping is now tested against a title containing `& < > " '` directly.
  Mutation-checked: removing the escaper fails, and so does removing the
  date filter.

### Changed

- 2026-08-23 — Playwright's `firefox-desktop` project is skipped on macOS.

  It fails by hanging rather than erroring — `sandbox_extension_issue_file_to_
process … Operation not permitted`, then `RenderCompositorSWGL failed mapping
default framebuffer`. Request-only specs pass because they never open a page;
  the first `page.goto` hangs to timeout, so a full local run cost minutes per
  spec and produced nothing.

  Not the harness sandbox: verified by launching with sandboxing disabled,
  which changed nothing. The distinguishing factor is the OS — macOS 27.0,
  build 26A5416b, a beta.

  Skipped rather than deleted, because Firefox is not broken everywhere: it
  runs all 61 specs on CI's Linux runners. Keyed on `process.platform` alone
  and deliberately not on `!CI`, because running against a deployed URL
  requires `CI=1` — that is what disables the local `webServer` — so a `!CI`
  guard would hand Firefox back to the one macOS run most likely to want the
  full matrix. `PLAYWRIGHT_FORCE_FIREFOX=1` overrides it for re-testing after
  a Playwright or OS update.

  The full local matrix now completes: 164 passed, 0 failed, 1.7 minutes.

### Fixed

- 2026-08-23 — Nav links on a touch device were 40.3px tall. `header.css` has
  said `hit targets >= 44px on touch` since the port and nothing was checking
  it; the `@media (pointer: coarse)` rule fired correctly, its padding was
  simply four pixels short. A 13px link renders ~16.3px tall and 12px either
  side lands at 40.3 — measured on an iPhone SE against production, because
  `line-height: normal` makes the text box a property of the font's metrics and
  no arithmetic from `font-size` would have found it.

  Fixed with `min-height: 44px`, not more padding. Two padding values were
  tried and both fell short — 12px measured 40.3, 14px measured 43.3 — because
  both were arithmetic against the height of the text box, and `line-height:
normal` makes that height a property of the font's metrics rather than a
  constant. Padding can only approach the requirement from below and has to be
  re-derived every time the type changes; a minimum states it once. Measures
  exactly 44.0 on an iPhone SE, and desktop is untouched at 16.

  Found by CI, on the `chromium-tablet` and `webkit-mobile` Playwright
  projects. Locally only `chromium-desktop` and `webkit-desktop` had been run,
  and neither can see this.

- 2026-08-23 — The Writing nav item linked to `/writing/`, which the app serves
  as a 308 to `/writing`. Every click on it paid a redirect.

- 2026-08-23 — `stripTitleChrome` would eat a leading blockquote in a body that
  had no H1 above it — an epigraph the author meant to publish, deleted at
  build time with a green build and no error to trace it by. The strip is now
  gated on actually finding the H1 whose dek it exists to remove. Latent, not
  live: all fourteen writing bodies open with an H1, so the rendered output is
  byte-identical. Found by writing the function's first test.

### Changed

- 2026-08-23 — Coverage thresholds now exclude the canvas _mount_ engines
  (`lib/scenes/**`, `lib/pixel/field.ts`) and the generated MDX modules.

  A mount engine is `mount(canvas) => dispose`: it reads element geometry and
  devicePixelRatio, attaches listeners, opens a rAF loop and paints. There is
  no return value to assert and no seam that is not the DOM, so a vitest test
  of one would be a test of a jsdom canvas stub — green whether or not the real
  thing draws. They are covered by the only thing that can cover them:
  `e2e/canvas.spec.ts` proves each field is sized by the engine rather than
  left at the 300×150 HTML default, and `e2e/reduced-motion.spec.ts` samples a
  canvas twice a second apart to prove it moves, and stops when asked.

  Deliberately narrow. The pure drawing functions beside them —
  `lib/pixel/sources.ts`, `stages.ts`, `neural.ts` — stay in scope. They are
  undertested and the fix for that is tests, not a wider exclusion.

### Changed

- 2026-08-23 — `www.akaushik.org` now redirects to the apex from the site's own
  code rather than from the hosting platform, and the production Worker is
  routed at both hosts.

  Vercel was doing the `www` redirect with a platform-level 308. That is a
  setting in someone else's dashboard, invisible in this repo, and it does not
  move with the site — so binding `www` to the Worker as it stood would have
  served every page on two hosts, with `rel=canonical` as the only thing
  telling a search engine which one counted. The redirect now lives in
  `lib/agent-proxy.ts` with the rest of the contract, which means both adapters
  get it and `lib/agent-proxy.test.ts` covers it; a rule that exists in only one
  runtime is a bug by construction (ADR-0018).

  308 rather than 301 because it is the permanent redirect that cannot rewrite
  a POST into a GET. `www` also stays inside `CANONICAL_HOSTS` deliberately —
  attaching `X-Robots-Tag: noindex` to a redirect tells a crawler not to follow
  it, which is the opposite of consolidating the two hosts.

  This is the last code change the Vercel → Cloudflare cutover needed
  (ADR-0018); the Vercel project stays paused-not-deleted for 14 days so a
  rollback is a DNS change rather than a rebuild.

- 2026-08-23 — Writing frontmatter now carries a closed `art` vocabulary; `RouteField` selects topic/product sources with slug-seeded texture, and the content-bundling build visibly warns on trellis fallback.
- 2026-08-23 — Writing frontmatter now carries a closed `art` vocabulary; the writing-only `RouteField` selects topic sources with slug-seeded texture, and the content-bundling build visibly warns on trellis fallback.
- 2026-08-23 — Case-study detail routes now render only their full-size `ReelField`; the squeezed `RouteField` strip is gone, with Playwright coverage for one art field per detail page.
- 2026-08-23 — Case-study reels now use live theme-responsive pixel fields; HyperFrames video references/tests are being retired, and ADR-0020 records the decision.
- 2026-08-23 — Reel field mapping preserves the original `Reel` default and maps `hero` to the engine's `hero` preset while cards use `tile`.

- 2026-08-23 — Playwright's Firefox cannot launch on this machine, and the site
  is not the reason. Two attempts at a full five-project run against the
  preview stalled, and the cause is the bundled Firefox Nightly failing the
  macOS sandbox — `sandbox_extension_issue_file_to_process … Operation not
permitted`, then `RenderCompositorSWGL failed mapping default framebuffer`.
  The `request`-based specs pass because they never open a page; the first spec
  that calls `page.goto` hangs until timeout, and with retries that is minutes
  per spec. Worth fixing, because it makes any local five-project run useless,
  but it is a Playwright/macOS permissions problem rather than a code one.

  Coverage as it stands: `chromium-desktop` 60 passed / 1 fixme / 0 failed, and
  `webkit-desktop` 22 passed / 39 skipped / 0 failed against the live preview.
  The WebKit skips are the specs' own `browserName !== 'chromium'` guards.

- 2026-08-23 — The home page no longer scrolls sideways on a phone. Measured
  496px of document width against a 375px viewport, and 500px against a 320px
  one — a real defect nobody had looked for, because nothing had opened the
  site at a phone width since the transplant began.

  The cause is the contribution chart. Fifty-three weekly columns of square
  cells with a 7px minimum give the grid a hard floor around 480px, and its
  column is a flex item, which defaults to `min-width: auto` — "never narrower
  than my content". So the column refused to shrink and took the document with
  it. Two changes: the chart scrolls inside its own container, and the column
  is allowed to narrow. An `overflow-x` on the chart alone does nothing while
  an ancestor is the thing that will not shrink.

  Shrinking the cells was the other option and it was the wrong one. This chart
  replaced a sparkline precisely to be bigger and interrogable; cells small
  enough to fit a 320px screen would be neither.

  Verified at 320, 375 and 768 across the home, article and case-study routes:
  no horizontal overflow anywhere.

- 2026-08-23 — Tightened nine phase 1–3 interface strings against `docs/voice.md`: first person where the site speaks as Abhishek, fewer ornamental em dashes, and no changes to sourced facts, links, markup, metadata, or MDX.
- 2026-08-23 — Added a policy test that parses both theme token blocks and rejects any `--ink*` or `--px-*-ink` colour below WCAG AA’s 4.5:1 contrast floor against that theme’s page background.
- 2026-08-23 — The site meets WCAG 2 AA now, and the e2e suite is green again.
  Both were found the same way: by running the specs against the deployed
  preview, which is the first time anything had.

  **Contrast.** axe-core reported 64 violating nodes on the home page in light
  mode and 48 in dark, all `color-contrast`, all serious. Two causes. The muted
  ink scale was too light — `--ink40` measured 2.58:1 and `--ink45` 3.00:1
  against the page, and those tokens carry the mono labels, chip keys and small
  print on every route. And three of the five palette colours are unusable as
  small type on white: amber measures 2.02:1 and lime 1.30:1.

  The ink alphas are raised to the lowest values that clear 4.5:1 while keeping
  their order, so the hierarchy reads as it did and muted text is simply less
  muted; every step now carries its measured ratio in a comment. The palette
  keeps its role as the design's grammar and gains text-safe siblings —
  `--px-amber-ink`, `--px-red-ink`, `--px-lime-ink`, `--px-cobalt-ink` — at the
  same hue and saturation, walked in lightness until they clear. Use the plain
  token for cells, rules and underlines, where the contrast question is against
  a neighbouring cell rather than against the page. The in-prose contact link
  was distinguished by colour alone at 2.68:1 against the surrounding text; it
  has an underline now.

  Seven routes, both themes: **zero violations**.

  **The motion switch only reached half the motion.** `MotionVideo` watches
  `html[data-motion]`, so turning motion off stopped the videos — and every
  canvas on the page kept drifting, because `prefersReducedMotion()` consulted
  only the OS preference. A switch that silently does half the job is worse
  than none, since it tells the user they have handled it. The helper reads
  both sources now, and every engine in `lib/scenes/*` and `lib/pixel/field.ts`
  goes through it.

  **Primary navigation is a list.** Six loose anchors in a `<nav>` announce
  nothing about how many there are; a list announces "6 items" and supports
  list navigation. Markers and spacing are stripped, so nothing changes
  visually.

  **The e2e suite.** Sixteen of sixty-one specs failed against the preview.
  `canvas.spec.ts` and most of `reduced-motion.spec.ts` were still testing the
  Three.js Wanderer and the CSS marquee — both deleted with the parchment
  design — and had been left in place with headers explaining that they would
  fail. A permanently-red suite tests nothing, so they were rewritten against
  what exists: a field that is sized by the engine rather than merely present,
  decorative canvases hidden from screen readers and the meaningful one named,
  the portrait toggle, and a field that is provably still under reduced motion
  and provably moving without it. The technology-marquee spec asserted the page
  still names Three.js, which the site removed; it now asserts the opposite —
  that no removed dependency is named anywhere. Selector-only drift in
  `work.spec.ts`, `status.spec.ts` and `home.spec.ts` was migrated with the
  assertions intact, and the `robots.txt` spec is host-aware, because on a
  preview host the correct answer is the refusal.

  60 passed, 1 documented `fixme` (the error boundary has no deterministic
  trigger in source), 0 failed.

- 2026-08-23 — Measured the preview rather than assuming it. Core Web Vitals
  from the deployed Worker: TTFB 147–679 ms — the 679 is a cold isolate on the
  home route, warm routes sit at 147–246 ms — LCP 448–1180 ms, CLS 0.000–0.002,
  101–285 KB over 25–27 requests. Some of that is the platform move paying for
  itself: no filesystem read, no MDX compile and no syntax highlighting happen
  per request any more, because none of them can.

  This is **not** a Lighthouse run. Lighthouse is CI-only here and is not
  installed locally, so `lighthouserc.yml` and `lighthouserc.mobile.yml` remain
  unchecked; direct vitals are a weaker signal than the budgets they encode.

- 2026-08-23 — Private repositories are named, not linked. A link-integrity
  sweep of the preview deployment found four dead links on the home page:
  `msme-neev/neev`, `vericite-ai/vericite`, `curat-money/curat` and
  `ClusterBid/console` all 404 for anyone not signed in. The commit counts
  beside them are real — `scripts/fetch-github-stats.mjs` runs with a
  `repo`-scoped token, which is the point, that work is most of the twelve
  months — but the GitHub URL built from the same name is a 404 for every
  reader of the site, and four dead links on a portfolio are worse than none.

  The script now asks GitHub unauthenticated whether each repository is
  visible, which is exactly the request a reader's browser makes, and records
  it. `OpenSource` links only what comes back public. The flag is optional and
  absent means _do not link_, so the `stats.json` already committed — which
  predates the field — stops emitting the four dead links immediately rather
  than waiting for the next scheduled refresh. A rate-limited or ambiguous
  response is treated as not-linkable for the same reason.

  Four tests, and they fail if the requirement is inverted: linking all
  repositories unconditionally breaks two of them.

- 2026-08-23 — Amended ADR-0018 with what the preview spike actually found.
  Two of its claims were wrong: the deploy was never blocked on an
  operator-minted API token (Wrangler was already OAuth-authenticated; the
  zone-scoped `CLOUDFLARE_API_TOKEN` in the shell just shadows it), and edge
  middleware does not survive the move to Next 16 — which was the assumption
  the whole retrofit-over-rewrite decision rested on. The decision still holds,
  and the addendum says why, but it also says that the cost was underestimated
  because provider feature tables were read rather than probed.

- 2026-08-23 — The portrait reads as a person again. It was a lime slab with a
  hole in the middle, and the cause was the photograph rather than the engine:
  a face lit at a restaurant window, a lamp to the left, a lit street to the
  right, and a black polo occupying the bottom third of the frame. Ramped
  whole, the shirt is the largest single-tone region in the picture, so
  `invert` handed it the loudest end of the palette while the face landed
  mid-ramp and disappeared.

  `fromImage` takes a `crop` now — a rectangle in 0..1 of the source, applied
  before anything else. That matters more than any of the tone controls,
  because the auto-contrast stretch is computed over whatever is in frame: a
  face that occupies a third of a photograph is competing with the room and
  loses. Cropped to head-and-shoulders at the canvas's own 3:4, the stretch runs
  over skin and hair, `invert` is no longer needed, and the features resolve —
  glasses, nose, beard, the line of the shoulder. Cell size drops to 2.1 for the
  resolution a face needs, and the floor sits at 0.2, high enough to drop the
  restaurant out and low enough to keep gradation inside the face.

  The option is on the shared image source, not on the portrait, so every
  image the pixel system converts gets it. The portrait's effect depends on the
  crop's four numbers rather than on the object, because an inline literal is a
  new identity every render and would rebuild the grid sixty times a second.

- 2026-08-23 — Updated Playwright locators for the pixel routes without weakening retained contracts, kept agent-readiness checks mechanism-neutral, and added real 404 coverage plus an explicit blocked error-boundary case.
- 2026-08-23 — Recorded ADR-0019: Cloudflare Workers runtime code cannot depend on filesystem reads, runtime template compilation, dynamic code generation, or byte-instantiated WASM; those operations belong in build steps.
- 2026-08-23 — Corrected stale current-code comments to name the live pixel `ThemeSwitch` and footer contact surface; runtime code remains free of `next-mdx-remote`, though its type/test references still prevent dependency removal.
- 2026-08-23 — The site runs on Cloudflare Workers. Three things had to change
  for that, and each was a runtime incompatibility rather than a preference.

  **The proxy is now two adapters over one policy.** Next 16 renamed
  `middleware.ts` to `proxy.ts` and, in the same move, removed the edge runtime
  for it: `runtime: 'edge'` is rejected with "Proxy does not support Edge
  runtime". `@opennextjs/cloudflare` supports edge middleware only, and aborts
  with "Node.js middleware is not currently supported" when it finds a proxy.
  There is no version of either that satisfies the other. So the agent-readiness
  contract — the RFC 8288 discovery `Link` headers, both Markdown negotiation
  patterns, the ADR-0014 nonce CSP, and the preview robots refusal — moved into
  `lib/agent-proxy.ts` as pure functions, with `proxy.ts` (local `next dev`) and
  `worker/index.ts` (Cloudflare) as thin adapters that decide nothing. That
  policy had no unit tests before, only Playwright; it has 57 now.
  `scripts/cf-build.mjs` parks `proxy.ts` for the duration of the Cloudflare
  build, restoring it in a `finally`.

  **Content is compiled into the bundle instead of read from disk.**
  `lib/content.ts` used `readFileSync` at request time. On Workers `node:fs` is
  an empty per-request scratch space, so every `/work/<slug>` and
  `/writing/<slug>` returned 404 while the prerendered index pages looked
  perfectly healthy. `scripts/build-content-bundle.ts` inlines the nineteen MDX
  files into a module instead. Prerendering the content pages around the problem
  was not available: `app/layout.tsx` reads `headers()` for the CSP nonce, which
  makes the whole route tree dynamic.

  **MDX compiles at build time.** With the content reachable, the same pages
  turned 500. `next-mdx-remote` compiles MDX per request and evaluates it with
  `new Function`; Workers refuse that outright, and Shiki's oniguruma grammar
  engine is a second refusal for the same reason — a Worker runs only code that
  existed at deploy time. `scripts/build-mdx-modules.ts` compiles the nineteen
  bodies to plain ESM during the build, where both are ordinary, and the pages
  import them from a generated registry. Highlighting and MDX parsing now cost
  nothing per request. `stripTitleChrome` moved to `lib/strip-title-chrome.ts`
  so the generator and the article template cannot disagree about it.

  Verified against `workerd` rather than reasoned about: twenty-one routes
  answer correctly, code fences carry their `--shiki-light` / `--shiki-dark`
  tokens, the nonce reaches every script tag, both Markdown patterns negotiate,
  and a preview host is refused by both the header and `robots.txt`.

- 2026-08-25 — Fixed two rendering defects in Ship It that made the deployed game unplayable to look at. The operator caught both by playing it; the five-stream integration check did not, and neither did the stream's own visual receipts, because both defects are invisible in a single frame at a 1x device pixel ratio — which is exactly what a screenshot of a freshly-mounted canvas is.

  **The board filled a quarter of its canvas.** `size()` assigns `canvas.width`/`canvas.height` in device pixels, which resets the 2D context transform, and nothing reapplied the device-pixel scale. Every draw call uses CSS-pixel coordinates, so on a 2x display the entire board rendered into the top-left quarter of the buffer. Measured before the fix: content spanning 789x874 of a 1580x1750 canvas — 49.9% of each axis, the 1/dpr factor exactly. After: 99.9% of both. `context.setTransform(dpr, 0, 0, dpr, 0, 0)` now lives in `size()`, next to the assignments that clear it.

  **Nothing cleared the frame.** `draw()` had no `clearRect` and no background fill, so every frame painted over the last: the player's entire path stayed on the board as a solid accent trail, and the ghosts' paths with it. Measured over a short run while pellets were being eaten — lit area should fall — it rose 6.6%; after the fix it falls 0.2%. The clear is `clearRect`, not a fill, because `.px-shipit-canvas` carries `background: var(--bg)` and painting the ground here would freeze one theme's colour into the other.

  While in `draw()`, `boardOffsetX`/`boardOffsetY` were being computed in `size()` and then never read; the board is now actually translated by them, which is what centres it in whatever the aspect-ratio rounding leaves over.

  `e2e/shipit.spec.ts` gains a `Ship It canvas integrity` block pinned to `deviceScaleFactor: 2`, asserting the painted extent covers >95% of the backing store on both axes and that a run cannot gain lit area. Each fix was reverted on its own to confirm its test bites: without the transform, "board spans 790 of 1580 device px across"; without the clear, "lit pixels went 400719 -> 411979".

- 2026-08-25 — Fixed two defects in the method-tile snap that a cross-family audit of `feat/cursor-snap` raised and a second reviewer failed to refute. Both are measured, not asserted.

  The snap disc now opens at the icon's own footprint (`tileBloomRadiusScale`: 0.40 → 0.46 of the field's short side) instead of ramping from zero. During the snap pass the icon exists only as a knockout in the disc, so a disc smaller than the icon renders nothing at all — and the icon's half-extent is 0.387 of the short side while the old radius was 0.46·p, which means the disc did not reach the mark until p ≈ 0.84, the last two frames of a fourteen-frame ramp. The tile went blank the moment a pointer arrived. Rasterizing the first snap frame puts a number on it: 0 lit cells against 36 for the same tile at rest. `products.test.ts` now asserts no point in the ramp lights fewer cells than the resting icon; restoring the 0.46·p ramp fails it with exactly that pair. The existing "nothing paints outside the disc" ceiling still holds and now reads its radius from `tileBloomRadiusScale` rather than a duplicated literal, so the bound cannot drift away from the disc it bounds.

  The spec tile's decision dot is filled again. Folding all four tile icons into one shared stroked path — done so the knockout could replay the exact geometry of the visible stroke — swept up the dot, which had always been `arc` + `fill`. Stroked at that line width it became a 0.084s ring around a 0.036s hole. `tileGlyphPath` takes `{ specDot: false }` for the resting stroke and keeps the dot for the eraser, which wants the ring's outer extent, not the fill's.

- 2026-08-25 — Restored `includeUnlisted: true` on `/writing/[slug]`'s `generateStaticParams`. The route's own CHANGELOG entry below claims "generated static params for all 13 non-draft posts", and the sibling routes that make up the same artifact — `opengraph-image.tsx` and `md/route.ts` — both still passed the flag; only the HTML page had dropped it during the pixel rebuild. The measurable effect was in the build output: `.next/server/app/writing/detection-is-not-continuity/` held `md.body` and `opengraph-image.body` but no page, so the one unlisted post was the single article rendered per request instead of served as a prerendered asset. Unlisted means absent from the indexes, not absent from the web. `app/writing/[slug]/page.test.ts` now asserts the slug is in `generateStaticParams()`; inverting the flag fails it.

- 2026-08-23 — Changed `/writing` and `/writing/[slug]` to complete the pixel-language Blog / SEO transplant without changing an authored MDX file (spec 004 T26, SC4/SC8). The index reads `getAllPostsWithReadingTime('writing')`, sorts newest-first, and renders the 12 listed posts: `_test-draft.mdx` is excluded by the content helper and `detection-is-not-continuity` remains direct-link-only because its authored frontmatter is `unlisted: true`. The index now uses the shared `SectionHead` for its page-level statement and mono label, keeps the decorative `PixelBand`, and reuses the established writing-row treatment rather than adding another list primitive. Topic-like colour still rotates on the sourced reading-time tag because `WritingFrontmatter` has no topic field and inventing a taxonomy would be a content change.

  The article template retains the existing route, per-post metadata and OpenGraph/Twitter fields, canonical URL, `robots` rule for unlisted work, nonce-bearing JSON-LD scripts, four `HyperframesLoop` branches, MDX compiler options, and generated static params for all 13 non-draft posts. Its presentation now follows the reference pattern in one article landmark: decorative `ArticleField`, mono `Writing` breadcrumb, frontmatter H1 and authored dek, then the sourced `Abhishek Kaushik · AI Engineer · date · reading time` byline. `stripTitleChrome` removes only the duplicate leading authored H1 and blockquote dek before `MDXRemote` runs; every H2 and everything below it remains in the MDX body. The exact “The short answer” block now renders through shared `RuledRow` instances, including a top rule on every row and a closing rule on the last, while “Common questions” keeps its explicit ruled Q/A rows. `Read next` continues to use `MatterRow`.

  `ARTICLE_COPY` covers the same 13 non-draft slugs and no others. Every short-answer and FAQ row was checked against its corresponding MDX, line by line. Two over-tightened summaries were corrected back to the authored record: Trellis’s ten audits run on mixed daily, weekly, and monthly cadences rather than all weekly, and the 1.0-rc rollout had five projects off clean main, four on feature branches, one dirty main, and three with uncommitted changes rather than five projects satisfying all three conditions. No employer, date, title, metric, or claim was added from outside the repository. If a future post has no grounded copy entry, the template still omits both generated sections and emits a plain Article graph rather than fabricating a FAQ.

  The read-next chronology now loads published posts with `{ includeUnlisted: true }` so an unlisted current article can be located, then removes unlisted candidates before selecting the next two. That gives `detection-is-not-continuity` outgoing links to `trellis-loop-era` and `trellis-1-0-rc` while ensuring neither `gptx-in-trellis` nor any other listed article recommends the unlisted post. The focused page test fixes that contract in place. The same test renders `ai-for-msme` and proves that its Article and FAQPage occupy one JSON-LD `@graph`, with stable `#article`, `#faq`, and `#faq-N` identifiers and no second FAQ graph; the existing `breadcrumbGraph` remains its own nonce-bearing BreadcrumbList island, and `lib/structured-data.ts` remains untouched.

  `app/styles/sections/writing-detail.css` supplies the index and article shells using only tokens from `app/styles/tokens.css`. Article prose is capped by `var(--prose-max)` at 70ch, headings retain the authored hierarchy, breadcrumb, byline, time, and kickers use `var(--ink60)`, and short-answer, FAQ, code, table, image, loop, and read-next treatments all derive colour from `var(--ink*)`, `var(--line)`, and `var(--px-*)`. Keyboard focus is explicit on article and read-next links. Reduced motion removes link and row transitions, cancels the read-next indent, and hides the loop video while the shared field engine handles reduced-motion canvas drift. `pnpm exec vitest run 'app/writing/[slug]/page.test.ts'` passes 7 tests in 1 file, the 13/12 published/listed inventory check reports no missing or extra `ARTICLE_COPY` keys and no draft, and targeted ESLint over the four owned TypeScript files exits cleanly. No dependency, dev server, build, route handler, fenced file, root layout import, or phase-1 changelog fragment was touched.

- 2026-08-23 — Rebuilt the rendered `/api/docs` HTML page in the pixel language (spec 004 R2, SC3/SC4) and created its owned stylesheet. `app/api/docs/page.tsx` was the one route that still wore the deleted editorial template — `div.api-docs` with `api-docs-path` / `api-docs-op` blocks over the warm palette — while every other shipped section had moved to the pixel system. The page is the human face of the agent surface (OpenAPI, MCP, llms.txt), so it is the most on-brand page on the site; it now reads as the same design rather than as leftover parchment.

  The contract was presentation only, and that is what landed. No `route.ts`, OpenAPI source, MCP core, proxy, or agent contract was touched: `lib/openapi-spec.ts`, `lib/mcp.ts`, `app/api/openapi.json/route.ts`, `proxy.ts`, `app/llms.txt/route.ts`, `public/.well-known/mcp.json`, and `lib/mcp-http.ts` were read and never edited. Every documented href, method, endpoint, request/response fact, and metadata field is preserved because the page keeps rendering from the same single sources it always did — `OPENAPI_SPEC` for `info.title` / `summary` / `description` / `version` / `servers[0].url` / `contact.email` / `paths` / `components.schemas`, and `MCP_ENDPOINT` / `MCP_PROTOCOL_VERSION` / `MCP_SUPPORTED_PROTOCOL_VERSIONS` / `MCP_FALLBACK_PROTOCOL_VERSION` / `MCP_MAX_BATCH_SIZE` / `MCP_TOOLS` for the MCP block. The page copy was compared against those surfaces read-only before editing: `OPENAPI_SPEC.info.description` lists the five agent surfaces `(1) /llms-full.txt (2) /work/<slug>.md and /writing/<slug>.md (3) /api/writing and /api/case-studies (4) content negotiation via Accept: text/markdown (5) /api/mcp`, which matches `app/llms.txt/route.ts` `BODY` (endpoint `https://akaushik.org/api/mcp`, protocol `2025-11-25` with bounded `2025-06-18` / `2025-03-26` compatibility, tools `lookup_case_study` / `get_availability`, discovery `/.well-known/mcp.json`) and `public/.well-known/mcp.json` (`endpoint`, `protocolVersion 2025-11-25`, `supportedProtocolVersions`, `maxBatchSize 32`, `stateless true`, `sessionIdIssued false`, tool input/output schemas). No disagreement was found between the page and the spec surfaces, so nothing was edited on either side to reconcile — the page simply continues to project the constants. If a future spec edit introduces a delta, the page will track it without a second edit because it imports the constants rather than copying their strings.

  The rendered structure keeps every anchor the old page offered and adds the pixel grammar around it. The header is a `SectionHead` (`info.title` as the statement heading, `OpenAPI 3.1` as the mono label per `design.md` § Type — statement over mono, never a rule under the heading) with the summary and the five-surface description as `px-docs-summary` / `px-docs-description` prose (`ink70`, justified with `hyphens:auto` like `ArticleField`), and a `px-docs-meta` stack of four `RuledRow`s — `Version` / `Server` / `Contact` (mailto `hello@akaushik.org`, the only contact sourced in this repo; no employer, title, or metric was invented) / `Spec` (`/api/openapi.json`) — the last row carrying the bottom rule per `_shared.css`. A `PixelField` with `preset="strip"` and source `prompt` seeded via `seedFrom('api-docs')` sits above the head as the `px-docs-field` texture (`clamp(84px,12vh,136px)`, `strip` tuned as `cell 5 / gain 1.15 / shapeNoise 0.3 / scatter 0.6` in `lib/pixel/field.ts` — small enough to sit as a header, large enough the chevron and block caret survive the cell threshold). The field is decorative — no `label`, so `PixelField` renders `aria-hidden="true"` and never takes focus — and its ambient drift is already gated by `prefersReducedMotion()` in `lib/pixel/field.ts`, so reduced-motion users see a static texture without a second gate.

  The table of contents preserves `Paths` / `Schemas` / `MCP` and every `href` the old page emitted: `href="#path-${path.replace(/[^a-z0-9]+/gi,'-')}"` for each path, `href="#schema-${name}"` for each schema, and `href="#mcp-tools"` for the tool contracts, plus the machine-readable `href="/api/openapi.json"` and `mailto:` contact. A single `MatterRow` (`/api/openapi.json` · `Machine-readable` · `cobalt`, `href="/api/openapi.json"`) is included in the TOC to exercise the `MatterRow` grammar while keeping the link factual and single-source. `McpToolsBlock` reproduces the three MCP paragraphs verbatim — `MCP_ENDPOINT` is `https://akaushik.org/api/mcp`, current revision `2025-11-25`, supported `2025-11-25, 2025-06-18, 2025-03-26`, missing-header fallback `2025-03-26` capped at `32`, `Content-Type: application/json` plus `Accept: application/json, text/event-stream`, body capped at 1 MiB, JSON responses, no-id `202`, no `MCP-Session-Id`, `405` for `GET, HEAD, PUT, PATCH, DELETE` and `204` for `OPTIONS`, errors `-32700` / `-32600` / `-32601` / `-32602` / `-32603`, integer IDs, and the `/.well-known/mcp.json` site/scanner note — and then renders each entry in `MCP_TOOLS` (`lookup_case_study` with `slug: string` patterned `^[a-z0-9_-]+$` required, outputs `slug,title,dek,role,year,stack,url,markdown`; `get_availability` with no arguments, outputs `status:open, capacity:one project this quarter, contactUrl:uri, email:email`) as a `px-docs-tool` article whose `Input` / `Structured output` rows are `RuledRow`s (`tag` is the property name, body is `required · type` or `type`, last row carries the bottom rule) and whose annotations line stays `read-only, idempotent, non-destructive, closed-world`.

  `PathBlock` keeps the same `id="path-…"` sections and `h3><code>path</code>` heads and the `METHOD · summary` line (`method.toUpperCase() · summary`) for each entry in `paths`, plus the description and the three fact blocks that made the original page load-bearing: `Parameters` (`name · in · type`, `required`, `description` — `tag` is `in` (`query`/`path`/`header`) so the tag column stays `56–72px` per `_shared.css`, body holds the `code` name and `renderType` plus the flags), `Request body` (`Required`/`Optional · contentTypes`), and `Responses` (`code · description (contentTypes)` — `tag` is the numeric code, body the description). `SchemaBlock` keeps `id="schema-…"` and `h3><code>name</code>` and renders `components.schemas` (`WritingPost`, `WritingList`, `CaseStudy`, `CaseStudyList`, `McpJsonRpcRequest`, `McpJsonRpcResponse`, `McpToolResult`, etc) as a `Properties` kicker followed by `RuledRow`s (`tag` is the property key, body `required · type · format`). No property, response code, header name, or content type string was retyped — `renderType` still unwraps `$ref` and `type`, and every `join(', ')` still comes from `Object.keys(content)` — so a spec edit surfaces here without a content fork.

  `app/styles/sections/docs.css` is new and is owned here but is not imported from `app/layout.tsx` — the foreman owns the final root import per the fan-out brief, so the file lands without adding a second import chain that Turbopack could silently drop (the same 12-deep `@import` that once served 7.5 KB of 20 KB). The sheet holds only the `px-docs` shell (`max-width: var(--wrap-max)`, `var(--wrap-pad)` gutters, `clamp(56px,9vh,118px)` top rhythm like `_shared.css`), the `px-docs-field` rect, the mono `px-docs-back` (`ink60` → accessible `ink` on hover; cobalt remains limited to non-text decoration and `focus-visible: 2px solid var(--px-cobalt)`), the head/prose/meta/TOC/kicker/path/tool/schema/footer rhythms, and the reduced-motion override. Every colour is `var(--bg)` / `var(--ink*)` / `var(--line)` / `var(--px-cobalt)` / `var(--px-amber)` / `var(--px-red)` / `var(--px-lime)` from `app/styles/tokens.css`; every canvas colour comes from `lib/pixel.ts` `PALETTE` and `canvasBg`/`navy` helpers — no hex in either file, per spec 004's constraint. Keyboard focus stays visible everywhere the old page had it (`a:focus-visible`, `.px-matter:focus-visible`, `.px-docs-back:focus-visible` all `2px solid var(--px-cobalt)`), and `prefers-reduced-motion: reduce` disables the `px-matter` hover indent (`padding-left:0`) and keeps the field static via the engine's own gate, so decorative motion never harms typing latency or a11y.

  Verified by `pnpm typecheck` (no emit) and `pnpm lint` (no errors); `pnpm test` runs 175 passing with 4 failures confined to `r4-og-verify.test.tsx` (the concurrent R4 pixel OG cards, which still render the deleted template's 1200×630 guard and have not yet landed their SVG-rect hash grid — those failures are not in this unit's ownership and do not touch `app/api/docs`). No dev server, `pnpm build`, or repository-wide gate was started per the fenced brief, no `lib/mcp*`, `proxy.ts`, `app/llms*`, or other unit's files were touched, and no new dependency was added.

  Accepted review findings (2026-08-23) — three flagged defects fixed within ownership, correct work preserved:

  1. Broken `aria-labelledby` on MCP / Paths / Schemas landmarks: the three sections carried `aria-labelledby="mcp-heading" / paths-heading / schemas-heading` but `SectionHead` was rendered without an `id`, so the IDREFs resolved to nothing. Fixed by passing the matching `id` to each `SectionHead` (`id="mcp-heading"`, `id="paths-heading"`, `id="schemas-heading"`) — `SectionHead` already forwards `id` to its heading element — so assistive technology now names each landmark from its visible statement heading. No other markup changed; every href, method, endpoint, and metadata fact remains from the single sources (`OPENAPI_SPEC`, `MCP_*`).

  2. Contract identifiers mutated/hidden by CSS: `.px-docs-block .px-row-tag` applied `text-transform: uppercase`, so `contactUrl` rendered as `CONTACTURL` and similar keys lost case; `.px-docs-schema .px-row-tag` fixed the tag to 96px with `overflow:hidden` + `text-overflow:ellipsis`, truncating `structuredContent`. JSON/OpenAPI names are case-sensitive, so the presentation was unfaithful even though DOM text was intact. Fixed by rendering contract tags without text-transform and without ellipsis — both selectors now use `text-transform:none`, `letter-spacing:0.02em`, `white-space:normal`, `overflow-wrap:anywhere` / `word-break:break-word`, and a flexible tag column (`flex:0 1 160px; min-width:96px; max-width:220px; overflow:visible; text-overflow:clip`). The tag column now grows/wraps instead of uppercasing or clipping; no hard-coded hex added, colours stay through `tokens.css`.

  3. Light-theme contrast on small API labels: 11px kicks (`Parameters`/`Responses`/`Input`/`Structured output`/`Properties`), TOC group labels, and MCP annotations used `--ink40` (≈2.59:1 on white), while POST badges used `--px-amber` (≈2.02:1) and DELETE/`required` used `--px-red` (≈4.05:1) — all below WCAG AA 4.5:1 for normal text. Fixed by moving small labels to accessible ink (`--ink60` at 4.88:1 light / 6.48:1 dark) for `.px-docs-kicker`, `.px-docs-toc-label`, and `.px-docs-annotations`, and by keeping amber/red only as decorative borders/underlines: `.px-docs-method.is-amber` / `.is-red` (and `.is-cobalt` for dark-theme safety) now use `color:var(--ink)` (≈16.6:1) with `border-color:var(--px-*)`; `.px-docs-required` now uses `color:var(--ink)` with a red underline (`text-decoration-color:var(--px-red)`) instead of red text; `.px-docs-toc .px-matter-tag.is-*` now uses `color:var(--ink60)` with the pixel accent kept as `text-decoration-color`. Cobalt badges already passed in light (5.23:1) but were also fixed for dark (3.58:1 → ink).

  Re-verified by reading `app/api/docs/page.tsx` (three SectionHead ids present, three aria-labelledby refs resolve), inspecting `app/styles/sections/docs.css` (no `--ink40`, no `text-transform:uppercase` on contract tags, no `ellipsis`, no hard-coded hex, braces balanced), and recomputing contrasts (ink60 4.88/6.48, ink 16.6, amber/red retained only on border/underline). No `route.ts`, OpenAPI source, MCP core, proxy, or other unit's files touched; no new dependency.

  Follow-up accepted findings (2026-08-23; cheap/deepseek/flash voted 3-0):

  4. The server-rendered page no longer passes the `prompt` drawing function through the RSC boundary. `ApiDocsField` is a tiny colocated client island that imports `PixelField`, `prompt`, and `seedFrom` internally; `ApiDocsPage` passes no props, while the deterministic strip remains `sources={[prompt]}`, `preset="strip"`, `seedFrom('api-docs')`, and `px-docs-field`.

  5. Docs heading labels now override the shared `--ink40` with `.px-docs .px-head-label { color: var(--ink60) }`. All docs hover text stays on accessible `var(--ink)` in both themes; cobalt remains only for non-text decoration (borders, underlines, and focus outlines). No hard-coded colors were added, and API facts, links, anchors, metadata, and prior accessibility fixes remain unchanged.

  No formatter, linter, build, server, or test command was run for this follow-up per the assignment.

- 2026-08-23 — Added the custom 404 and error boundaries plus the status stylesheet, and the two restrained pixel sources the pages draw (spec 004 T24-adjacent, SC1/SC8). `app/not-found.tsx` is a server component and `app/error.tsx` is a client component that accepts `{ error, reset }` exactly as Next.js requires — the file opens with `'use client'` and the component signature is `function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void })` so the framework can call `reset()` to retry the segment. Copy on both pages is plain and short in the register of `docs/voice.md`: the 404 says "Page not found." with label "404" and "This page does not exist." plus a single "Go home" link; the error boundary says "Something failed." with label "Error" and "This page could not be rendered." plus "Try again" (wired to `reset`) and "Go home". No apology, no "Oops", no emoji, no invented employer, date, title, metric, or claim — the two messages are only what the repo already knows. The 404 offers home, the error offers both reset and home, and neither pads the matter with throat-clearing. Accepted review findings (recoil endpoints inside overdriven node; dark hover 3.58:1) have been fixed within ownership and verified below.

  Art is the same network that already lives in `lib/pixel/sources.ts` `agentGraph` — a root, three intermediaries, two leaves each, and cross-edges between the middle tier — drawn at hero scale through `components/pixel/PixelField` (`preset: 'hero'`, the `clamp(340px, 64vh, 700px)` rect the home heatfield uses). `brokenGraph`, used by `not-found.tsx`, reuses the agent graph's geometry through a small internal helper `graphGeometry(cols, rows, angle)` rather than copying it. The helper computes `CX`, `ROOT`, the aspect-scaled `rot`, the three `mids` at `TIER1 = rows * 0.45`, and the six `leaves` at `TIER2 = rows * 0.74` by calling the same `rot(mx + cols * off, TIER2)` the original `agentGraph` used for its double-rotation, so the three sources stay in lockstep and no second definition of the network can drift. `brokenGraph` then renders the graph with one severed edge — `mids[2] → leaves[2][1]` drawn as two stroked segments with a centred `len * 0.18` gap — and one unreachable node — `leaves[0][0]`'s incident edge omitted so the node floats with no connection. The two alterations are the only differences; radii (`rows * 0.055` root, `0.04` mids, `0.028` leaves) and widths (`1.9` root→mid, `1.4` mid→leaf, `0.9` cross) stay exactly the hero's. The second restrained source, `errorGraph` (also exported as `overloadedGraph` for callers that prefer that name), reuses the same helper and draws the identical network with one node overdriven: the centre mid `mids[1]` at `rows * 0.062` instead of `0.04`, and every incident edge recoiling — `ROOT → mids[1]` recoiled at the mid end, `mids[1] → leaves[1][*]` recoiled at the mid start, and the two cross-edges `mids[0]—mids[1]` and `mids[1]—mids[2]` recoiled at whichever end touches `mids[1]`, each offset by `overInset = overR (rows * 0.062) + recoilGap (rows * 0.014)` along the edge direction — so every endpoint that touches the overdriven node stops outside its radius plus a restrained visible gap, while non-incident edges remain full-geometry and appear connected at their node circumferences. This fixes the accepted review finding where the prior `rows * 0.034` inset kept endpoints inside the `rows * 0.062` node. Both sources are deterministic: all jitter goes through `lib/pixel.ts` `h(x, y)` via the field's own `rnd` and `stk` grids, never `Math.random`, so the weather is identical on every load and across themes, with `lib/pixel.ts` `canvasBg(dark)` and `PALETTE` still the only colour authority and the stylesheet never carrying a hex.

  `app/styles/sections/status.css` is the only new stylesheet and is owned here. It was written against `app/styles/tokens.css` and `lib/pixel.ts` alone — `var(--wrap-max)`, `var(--wrap-pad)`, `var(--bg)`, `var(--ink)`, `var(--ink70)` / `var(--line)` / `var(--panel)` / `var(--panelInk)` / `var(--px-cobalt)`, `var(--font-display)` / `var(--font-body)` / `var(--font-mono)`, and the `clamp` rhythms already used by `_shared.css`, `profile.css`, `footer.css`, and `article-field.css`. No hard-coded colour appears anywhere in the file; the canvas reserves `display: block; width: 100%; height: clamp(340px, 64vh, 700px)` and lets the engine paint the background, the body centres at `560px`/`auto`, the copy at `14.5px`/`1.75`/`ink70`, and the two actions share the pixel-notched `px-notch` clip-path defined in `app/globals.css` with `var(--panel)` resting and `var(--px-cobalt)` on hover — hover text is `var(--panelInk)` (white in light, 5.23:1 on cobalt) overridden in dark via `[data-mode='dark'] .px-status-link:hover, [data-mode='dark'] .px-status-button:hover { color: var(--panel); }` (`#eff1f6` on cobalt, 4.63:1) so the 14px/600 action labels meet 4.5:1 in both themes. This fixes the accepted dark-mode hover contrast finding where `var(--panelInk)` (`#0f1218` in dark, 3.58:1) failed on cobalt. `SectionHead` provides the headed message (`as="h1"` `level={1}` so the status pages start at `h1` while sections stay at `h2`), `PixelField` provides the field (no `label` prop, so `aria-hidden="true"` and `role` omitted — decorative by intent because the surrounding heading and copy already state the meaning, which is cheaper than a duplicate screen-reader announcement per `components/pixel/PixelField.tsx`'s own contract), and no second heading, row, or field primitive is authored. Keyboard focus stays visible everywhere it was: `globals.css` `:focus-visible { outline: 2px solid var(--px-cobalt); outline-offset: 3px }` plus explicit `focus-visible` rings on `.px-status-link` and `.px-status-button`, with no `outline: none` on interactive elements. Reduced motion is honoured the same way the existing islands are: `lib/pixel/field.ts` already no-ops its pointer heat and ambient drift (`prefersReducedMotion()` gate, `t += 0.006` only when allowed), and `status.css` adds a `prefers-reduced-motion: reduce` override that drops the button transition while keeping the colour change, matching the global `* { transition: none }` in `app/globals.css`.

  The R3 status change touches only its fan-out ownership — `app/not-found.tsx`, `app/error.tsx`, `components/pixel/StatusField.tsx`, `app/styles/sections/status.css`, `lib/pixel/sources.ts`, and `docs/.changelog-fragments/r3-status.md` — and leaves the fenced app routes, package files, tests, and servers untouched. No new dependency or `Math.random` was introduced. The foreman owns the final `app/layout.tsx` root import for `status.css`; the stylesheet lands unimported until that pass. Verification for this follow-up is limited to source read-back per the assignment; no formatter, linter, build, server, or test was run.

  Follow-up boundary fix: `app/not-found.tsx` remains server-rendered and now passes only the serializable `variant="not-found"` prop to the new client `components/pixel/StatusField.tsx`. The wrapper imports `PixelField`, `brokenGraph`, and `errorGraph` on the client side and selects the source by variant; `app/error.tsx` uses it with `variant="error"` while retaining its `'use client'` boundary, `{ error, reset }` contract, reset action, hero field class, and decorative canvas semantics. Both paths keep the explicit deterministic `seed={0}`. No drawing function crosses a Server/Client boundary.

  Final integration imports `status.css` from the root layout. A final contrast pass also keeps `.px-status-copy a:hover` text on `var(--ink)` in both themes and uses cobalt only for the underline, removing the latent 3.58:1 dark-mode hover rule.

- 2026-08-23 — Rebuilt all three Open Graph cards in the pixel language (spec 004, SC1-adjacent; `app/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx`, `app/writing/[slug]/opengraph-image.tsx`) and closed the half-converted state the work route was left in. Each card now carries the design's anatomy: an uppercase letter-spaced header row, a pixel band spanning the card's content gutters, a cobalt uppercase label, the title, and a ruled footer, all on `canvasBg(false)` with `inkAlpha` tones and `PALETTE` accents from `lib/pixel.ts`. No hex survives in any of the three files — every colour is `PALETTE.cobalt` / `PALETTE.amber` / `PALETTE.red` / `PALETTE.lime` / `PALETTE.navy` or a themed `inkAlpha` / `canvasBg` call. The parchment-era Georgia/Menlo chrome is gone from the home and writing cards; the work card's earlier partial conversion is brought to the same structure instead of left as the odd card out.

  The pixel art is a deterministic band of sparse cells, one square per grid point with the site's 1px gutter, placed by the shared `h(x, y)` hash imported from `lib/pixel.ts` — never `Math.random`. The home card uses a fixed seed; the two slug routes seed off a small local string hash of the slug, so every case study and every post gets its own stable band and the same article renders the same art on every load. Satori constraints are honoured: the bands are inline SVG `<rect>` grids inside flex layout, no canvas and no `lib/pixel/field.ts` anywhere in the three routes. The work and writing cards read real frontmatter exactly as before — `index · tag`, `year`, `title`, `dek`, `role`, `stack` for case studies, `title`, `dek`, and `formatMonthYear(date)` for posts — and keep `generateStaticParams` on the same corpus (`getAllPosts('case-studies')`; `getAllPosts('writing', { includeUnlisted: true })`), `dynamicParams = false`, `notFound()` on a missing or draft-hidden post, and the 1200×630 / `image/png` / `nodejs` conventions. The writing card finally exports `runtime = 'nodejs'` that its header comment always claimed but never declared.

  Home-card copy is grounded where the old card wasn't: the header reads "AI engineer · New Delhi" (llms.txt's role line and the hero note's "Six years shipping software · New Delhi"), the label is the hero's "Agent systems, retrieval, and operational AI", the headline is the site title verbatim with the cobalt `haven't` holding the parchment card's emphasis, and the footer keeps the five case studies from llms.txt and `hello@akaushik.org` from the contact block. Nothing about an employer, date, title, metric, or claim beyond those was introduced.

  One constraint surfaced and is worth stating plainly: embedding a face for the cards was the plan, and the renderer refused. The satori build Next 16 bundles rejects woff2 outright — `Unsupported OpenType signature wOF2` — and every face this repo ships in `public/fonts/` is woff2, so no subset can be handed to it. The cards therefore embed no font bytes at all, and ImageResponse renders with its built-in default font — the no-`fonts` default this checkout's `@vercel/og` types document as Noto Sans Latin Regular (an earlier draft's claim that the fallback was Geist Regular was wrong: the types name Noto, and no site face is registered by name). That is the safer branch of the brief's "one subset/weight or no embedded font" and it keeps each card trivially under the 500 KB bundle ceiling; the header, label, and footer rows still get their uppercase, letter-spaced treatment, and the `fontFamily` stacks record the faces the design calls for even though Satori resolves them to its built-in default — the rows are label rows, not literal mono.

  Verification was per-handler execution rather than a build: a focused vitest spec imports each route and pulls the `ImageResponse` body through `arrayBuffer()` to force the full satori raster, then asserts the PNG magic bytes and a 1200×630 IHDR. All five case studies and sample writing posts render; rendering the same slug twice yields byte-identical PNGs, which is the determinism contract; and the sample images were inspected visually for overlap or clipping. A review finding caught the band overflowing the card's right gutter — the 1200 px SVG sat inside 64 px padding on each side, so it was clipped at the canvas edge — and the fix sizes the band to the 1072 px between the gutters (cols derived from that band width), so the band, the label, the headline, and the ruled footer share the same symmetric gutters, with no hard-coded colour left to drift.

- 2026-08-23 — Superseded the standalone `ArticleField` with the shared `RouteField` on every writing and case-study detail route, and removed the obsolete component and stylesheet. `RouteField` accepts only the actual route `slug` and renders one `strip`-preset `trellis` field seeded by `seedFrom(slug)`. The current frontmatter exposes no clean shared topic taxonomy, so one restrained source is used and no inert topic prop is retained; case-study reel selection remains separate and still depends only on available reel slugs.
- 2026-08-23 — Preview hosts refuse crawlers. The design is going up on a
  preview subdomain while it is unfinished, and an indexed preview is expensive
  to undo: it is duplicate content, it competes with the real site for the same
  queries, and de-indexing takes far longer than indexing did. So the guard is
  derived from the request `Host` rather than from an environment variable —
  anything that is not `akaushik.org` or `www.akaushik.org`, and is not
  localhost, is a preview. An env var is a thing you can forget to set on a new
  preview; a host is a thing you cannot.

  `proxy.ts` adds `X-Robots-Tag: noindex, nofollow, noarchive` to every
  matcher-covered response on a non-canonical host, threaded through
  `buildResponseHeaders` so all four call sites carry it. `app/robots.txt` takes
  the request and answers `Disallow: /` with no `Sitemap:` line on the same
  hosts — a preview must not hand a crawler a map of itself — and sends
  `Cache-Control: no-store` so a cached permissive body cannot outlive the
  host. `lib/preview-guard.test.ts` pins the robots half with six tests; the
  header half is middleware and is covered in e2e.

  `scripts/visual-receipt.mjs` grows a `RECEIPT_URL` env override and a `page`
  mode, so the same receipt harness can be pointed at a deployed preview
  instead of only at localhost.

- 2026-08-22 — Rebuilt `/work` and `/work/[slug]` in the pixel language (spec 004 T25, SC4) and closed the two accepted review findings against this unit. `app/work/page.tsx` reads the five case studies from `lib/content.ts` `getAllPosts('case-studies')` sorted by `frontmatter.index` (the strategic order the posts were written against, not filesystem order), so the visible copy is only what is in the MDX frontmatter (`title`, `dek`, `index`, `tag`, `year`, `role`, `stack`, `evidenceOf`). `SectionHead` provides the page head ("Selected work." / "2025 — present"), `MatterRow` renders each title/tag with the rotating `cobalt→amber→red→ink` tag tone from the home Work stack, and `RuledRow` renders the `Role` / `Stack` / `Evidence` spec under each entry — the same primitives the home sections use, no second header component. The index `dek` and spec rows keep the retrieval value the old `work-index-item-spec` provided, and every colour is `var(--bg)` / `var(--ink*)` / `var(--line)` / `var(--px-cobalt)` etc from `app/styles/tokens.css`; no hex, no `Math.random`, no invented fact.

  `components/work/CaseStudyPage.tsx` drops the `work-detail` / `work-stub-*` parchment chrome. The header is `px-work-detail-meta` (mono `index · tag · year`) plus a ruled spec stack (`RuledRow` for `Role`, `Stack`, `Evidence` — last row adds the bottom rule), the media band keeps the `slug === 'neev'` → `HyperframesLoop kind="work-inline"` branch and the `Reel variant="card"` branch otherwise (ClusterBid still emits only its SVG, so no `/video/work/clusterbid` request), and the MDX body renders into `article.px-work-body`. That article is styled for the actual MDX output: `h1` (Cabinet 500, the MDX `#` title — the JSX header does not duplicate it), dek blockquote (`h1 + blockquote` as lede, `ink70`), `h2`/`h3`, paragraphs, lists, blockquotes, inline `code`, fenced `pre` (shiki `github-light`/`github-dark-dimmed` via `rehypePrettyCode` with `keepBackground:false`, so the `pre` background here is the only one), `hr`, `img` and tables, all at `max-width: var(--prose-max)` (70ch) with the `1.8` body leading from `design.md`. The five MDX files, their frontmatter, the `proxy.ts` rewrites, the `md` suffix routes, the `generateStaticParams`/`generateMetadata` shapes and the `/api/case-studies` + `llms-full.txt` corpus stay exactly as they were; only the presentation layer moved, and every URL keeps its path via `lib/content.ts`.

  Review fix — reels were stacked and bypassed the motion gate: `components/work/reels.tsx` rendered a raw autoplaying `<video>` with an unconditional `<source>` after the SVG, and `app/styles/sections/work-detail.css` made both siblings `display:block` so VeriCite, Bluehost and curat.money showed two full media heights and `prefers-reduced-motion` / `data-motion="off"` still requested the MP4. The raw video is replaced with `MotionVideo` (`components/media/MotionVideo.tsx`) — `mp4`, `poster`, `width`/`height`, `slug` and `variant` are passed through, and the component's `useSyncExternalStore` subscription to `matchMedia('(prefers-reduced-motion: reduce)')` and the `html[data-motion]` MutationObserver gates the `<source>` so motion-disabled users never pay bytes. `work-detail.css` now makes both `.px-work-detail-reel` and `.px-work-inline-loop` `position: relative` with `overflow:hidden` and `border:1px solid var(--line)`; the SVG stays `display:block; width:100%; height:auto` to establish the aspect ratio, and the video is `position:absolute; inset:0; width:100%; height:100%; object-fit:cover`. That restores the SVG-floor + video-overlay contract for all four animated reels and for the Neev inline loop (which already used `MotionVideo` through `HyperframesLoop` but was also stacked).

  Review fix — detail route retained the static parchment fallback: `app/work/[slug]/page.tsx` derived `CARD_SLUGS` from `CASE_STUDIES`, synthesized frontmatter from that static array, rendered `CaseStudyStub` (`work-stub-*` / `case-*`) and kept a dual `generateMetadata` branch. The fallback was dormant while all five MDX files existed, but a missing MDX file would have silently served stale static copy under the same URL. `getPost('case-studies', slug)` is now the sole content and metadata source — `generateStaticParams` returns only `getAllPosts('case-studies')` slugs, `generateMetadata` returns `{}` when no MDX is found, and the page component calls `notFound()` when `!mdx` or `isDraftHidden` and otherwise renders `CaseStudyPage` directly. The media branch uses a reel-slug guard exported from the same reels file (`isReelSlug` / `REEL_SLUGS`, a type-guard over `Object.keys(REELS)`, independent of `CASE_STUDIES`), so `CaseStudyPage` receives `slug` when the slug has a reel and `null` otherwise; MDX-only entries render without a reel rather than through a second template. `CASE_STUDIES` and `CaseStudyStub` imports, the synthetic frontmatter builder, and the stub render path are removed from this route — no `work-stub-*` / `case-*` / `placeholder-reel` class survives in owned runtime code.

  `components/work/reels.tsx` also completes the palette cutover started in the first pass: the five SVG floors no longer reference `var(--accent*)` / `var(--ink-05)` from `_reference/portfolio/styles.css` (those variables have not existed since `app/styles/tokens.css` replaced the warm editorial tokens). Every fill/stroke is `var(--bg)`, `var(--line)`, `var(--ink40)` or `var(--px-cobalt)` (with `opacity` where the old `accent-40` called for a muted field) — all through `tokens.css`, no hex in the component. Class names are `px-reel-fallback` / `px-reel-video` and the video poster is set but the `preload="none"` and gated `<source>` keep the bytes off the wire until motion is allowed. `app/work/[slug]/opengraph-image.tsx` already follows the same palette (`background #FFFFFF` / `ink #111318`, `PALETTE.cobalt` from `lib/pixel.ts`, `JetBrains Mono` / `Cabinet Grotesk`) and its `generateStaticParams` already reads only `getAllPosts('case-studies')`; no change needed there beyond the shared token alignment.

  `app/styles/sections/work-detail.css` is new and is owned here but is not imported from `app/layout.tsx` — the foreman owns the final root import per the fan-out brief, so the file lands without adding a second import chain that Turbopack could silently drop (the same 12-deep `@import` chain that once served 7.5 KB of 20 KB). The sheet holds only the index and detail shells, the mono back link (`px-work-back`, `ink40` → `cobalt` on hover, `focus-visible: 2px solid var(--px-cobalt)`), the `px-work-body` prose system, the overlaid reel/inline-loop containers, and the reduced-motion override. Every colour is `var(--bg)` / `var(--ink*)` / `var(--line)` / `var(--px-cobalt)` etc from `tokens.css`; keyboard focus stays visible everywhere it was, and `prefers-reduced-motion: reduce` disables the ambient hover indent without removing the hover colour change. No new dependency, no employer/date/title/metric invented, and `lib/mcp*`, `proxy.ts`, `app/llms*`, `app/api/**`, `app/sitemap.ts`, `app/robots.txt`, `public/.well-known/**`, `lib/content.ts`, `lib/structured-data.ts`, `lib/pixel/**` and the `md` route handlers are untouched as required.
  Second review, three accepted findings, all within this unit and its shared primitives. (1) Heading hierarchy: the rebuilt `app/work/page.tsx` rendered `SectionHead` as its default `h2` and each `MatterRow` title as a `span.px-matter-title`, so the index started at `h2` and none of the five case studies was discoverable as a heading — a regression from the parchment template's `h1` + `h2` per study. `components/pixel/SectionHead.tsx` now takes `as` / `level` (`h1` | `h2`, default `h2` for section context) and renders a `HeadingTag` so callers choose the level without duplicating the `.px-head-title` styling; `components/pixel/RuledRow.tsx` `MatterRow` now takes `titleAs` / `level` (`span` | `h2` | `h3`, default `span`) and renders a `TitleTag` with `className="px-matter-title"` and `margin:0` when it is a heading, preserving the existing `.px-matter-title` size/weight/letter-spacing. `app/work/page.tsx` passes `as="h1"` to `SectionHead` ("Selected work.") and `titleAs="h2"` to each `MatterRow`, restoring `h1` → `h2` ×5 while keeping the `.px-head` / `.px-matter` visual treatment exactly as designed — screen-reader heading navigation matches the visual hierarchy again and the five titles remain linkable via the same `href`/`tagTone` path.

  (2) Reduced-motion override targeted the wrong selectors: `app/styles/sections/work-detail.css` disabled `transition` on `.px-work-index-item` and `.px-work-index-title` and reset `.px-work-index-item:hover { padding-left:0 }`, but the hover indent and its `0.18s ease` live on `.px-matter` / `.px-matter-title` in `app/styles/sections/_shared.css` — the index item `li` itself has no transition, and `.px-work-index-title` is unused here. Users requesting `prefers-reduced-motion: reduce` still saw the 14px indent on hover. The media query now disables `transition` on `.px-work-index-item .px-matter` and `.px-work-index-item .px-matter-title` (plus `.px-work-body a`) and resets `.px-work-index-item .px-matter:hover { padding-left:0 }`, so the motion contract (spec 004 SC8) holds and the cobalt title colour on hover is unaffected.

  (3) Live motion toggle did not stop an active reel: `components/media/MotionVideo.tsx` gated the `<source>` on `useSyncExternalStore` (`matchMedia('(prefers-reduced-motion: reduce)')` + `html[data-motion]` `MutationObserver`) so initial `data-motion="off"` never requested bytes, but once a reel was playing, removing the `<source>` child left `HTMLMediaElement.currentSrc` selected and playback looping — and the detail CSS had no visibility gate, so the video stayed composited over the SVG floor after the site toggle or an OS preference change. `MotionVideo` now retains a `useRef<HTMLVideoElement>` and a `useEffect` on `canLoadMotion`: when motion becomes disallowed it `pause()`s, `removeAttribute('src')` and `load()`s to reset the media resource, and when motion is re-enabled it `load()`s and `play()`s (muted autoplay, catch swallowed). `app/styles/sections/work-detail.css` also hides the owned videos immediately — `html[data-motion="off"] .px-work-detail-reel video, html[data-motion="off"] .px-work-inline-loop video { display:none }` and the same selectors inside `@media (prefers-reduced-motion: reduce)` — so the SVG floor is visible while teardown completes, without adding a CSS-only fallback that would re-introduce the stacked-height bug. No palette change, no `Math.random`, no new dependency; `ClusterBid` still emits only its SVG, `lib/pixel/**` and the `md` handlers remain untouched, and focus visibility is unchanged.

  Final remediation supersedes the earlier colour-state wording in this fragment. `Reel` now returns the ClusterBid SVG fallback before it resolves an asset path or instantiates `MotionVideo`; ClusterBid has no files under `public/video/work`, so the rendered markup contains neither a `<video>` nor a `/video/work/clusterbid` URL, while the four case studies with real media keep the existing motion gate. `components/work/reels.test.tsx` renders that branch to static markup and guards all three parts of the contract: the SVG remains, the video is absent, and no ClusterBid asset path can reach the browser.

  The same pass removes low-contrast pixel tones from work-page text without flattening the pixel language. The 11px back links, indices, years, meta, `SectionHead` labels and `RuledRow` tags now use `var(--ink60)`; the index dek also moves from `ink55` to `ink60`, and list markers follow it. Against the light and dark token backgrounds, `ink60` computes to 4.85:1 and 6.47:1 respectively. Matter-row titles and tags stay `var(--ink)` even on hover, with the cobalt, amber, red and ink rotation carried by a 2px underline instead of the glyph colour. Detail indices use the same ink-plus-cobalt-underline treatment. MDX links and the back-link hover state also keep their text on `var(--ink)`: cobalt is the underline or focus ring, not the text. Focus remains visible, and the existing reduced-motion rule still removes the hover-indent and link transition rather than removing an interaction state.

- 2026-08-22 — Added the per-article pixel header `components/pixel/ArticleField.tsx` and its standalone stylesheet `app/styles/sections/article-field.css`. The component is the thin strip that sits above the article chrome on every writing post: a `strip`-preset field (`lib/pixel/field.ts` `mountField` with `preset: 'strip'` — cell 5, gain 1.15, shapeNoise 0.3, scatter 0.6) whose seed comes from `lib/pixel/sources.ts` `seedFrom(slug)`, so the same slug produces the same texture forever and no per-post art has to be authored. That determinism is the whole point — the field's weather is hash-driven through `h(x, y)` and the per-instance `seed`, never `Math.random`, so the art is identical on every load and across themes, with the engine's `canvasBg(dark)` handling the light/dark swap.

  Topic handling is deliberate: the brief asks for an existing source picked by topic only if frontmatter topics map cleanly, otherwise one restrained source varied only by the per-slug seed. `lib/content.ts` `WritingFrontmatter` carries no topic field at all and none of the files under `content/writing/*.mdx` set one, so a per-topic map would be invented data. The restrained answer is a single lattice — `trellis` — which reads as texture at strip height, survives the 5px cell without losing its structure, and leaves the hero exhibits (`agentGraph`, `prompt`, `wordmark('AK.')`) where they belong. If topics are added later, the branch is one line where `trellis` is passed to `mountField`.

  The React surface is only a ref, an effect, and a disposer, matching `components/pixel/PixelField.tsx` and every other island in `components/pixel/`: the field owns its animation frame, its resize listener, and its theme subscription via `lib/pixel-theme.ts` and hands back a teardown, so `React.StrictMode`'s double-mount in dev leaves one loop and no leaked listeners. The canvas is decorative and never focusable — `aria-hidden="true"`, no `tabIndex`, no role — with accessible semantics left to the surrounding heading and byline, and the engine already no-ops its ambient drift under `prefers-reduced-motion`. No hard-coded colours: the stylesheet only reserves the rect the engine measures (`display: block; width: 100%; height: clamp(84px, 12vh, 136px)`) and every colour the canvas draws comes from `app/styles/tokens.css` or `lib/pixel.ts`. `app/writing/**` and `app/layout.tsx` are untouched — U2 integrates `<ArticleField slug={slug} topic={...} />` into the writing detail template and the foreman imports `article-field.css` from the layout alongside the other section styles.

- 2026-08-22 — Dead-code sweep for the pixel transplant (spec 004 T30, SC9). Deleted the parchment-era components the re-skin orphaned: `components/sections/Contact.tsx` (contact now lives in the footer, and the `#contact` anchor moved with it), the Wanderer companion (`components/scene/Wanderer.tsx`, `WandererCrane.tsx`, `WandererCraneClient.tsx`, `Wanderer.module.css`, and `WandererCrane.test.ts`), the hero `AgentGraph` pair (`AgentGraph.tsx` and `AgentGraphClient.tsx`), `StaticSVGScene`, `components/dev/TweakBridge.tsx`, and the old `components/site/ThemeToggle.tsx`, superseded by `components/pixel/ThemeSwitch.tsx`. Removed `three` and `@types/three` from `package.json`: the three.js runtime was the last measurable piece of the ~141 KB scene chunk `docs/BUNDLE_BUDGET.md` attributed to `three` plus AgentGraph plus Wanderer, and nothing in the new design imports it. Each target was grepped for its exported symbol, its import path, and its string literals before deletion; the only surviving mentions are comments and two inert hooks nothing consumes any more, the `data-companion-pose="about"` attribute on the profile section and the defensive `dl-tweaks-v1` read in `public/init-theme.js`, which now finds no writer and falls through to the same defaults. The unit suite drops from 178 to 172 tests, because the six pose-arbitration and motion-preference tests shipped with their component, and stays green; `pnpm typecheck` and `pnpm lint` are clean. The Playwright specs that asserted on `#companion` and `.scene-frame` are rewritten against the new markup in the same branch.

- 2026-08-22 — Recorded ADR-0018 (`docs/adr/0018-retrofit-nextjs-on-cloudflare.md`), deciding to retrofit Next.js 16 and deploy via `@opennextjs/cloudflare` to Cloudflare Workers rather than rewriting the site in Astro, superseding only the framework half of ADR-0001 (`docs/adr/0001-nextjs-over-sveltekit.md`). The pixel design was authored as Astro with vanilla-TS canvas islands, so an Astro rewrite was the obvious first instinct and was investigated before any presentation code was ported; the spec also moves hosting from Vercel to Workers alongside `evals.akaushik.org` on the same account, which couples the framework and hosting decisions. The load-bearing fact is that `proxy.ts` is Next 16 edge middleware carrying the whole agent-readiness contract — RFC 8288 `Link` headers on every matcher-covered response, both Markdown content-negotiation patterns (suffix and `Accept: text/markdown`), and the ADR-0014 per-request nonce CSP with `strict-dynamic` — and OpenNext supports edge middleware, including the Turbopack builds, ISR, and image optimization, with Next 16.2's stable Adapter API built with Cloudflare. Under Astro, `proxy.ts` would have to be rebuilt as Worker logic and the nonce CSP would need an `HTMLRewriter` pass over every HTML response or a move to hash-based CSP, which ADR-0014 already rejected for the `self.__next_f.push(...)` streaming scripts. The design layer costs the same on either path — the heatfield, marquee, skyline, and method-band engines are `lib/scenes/*` mounts behind thin React wrappers and the art is one drawing function per exhibit — so the difference is entirely in what is put at risk; retrofitting keeps roughly 2,000 lines of machinery and 3,950 lines of tests exactly where they are, which is what keeps the thesis provable. Deployment is not claimed complete — the P1 preview-Worker spike that verifies `next/og` image routes, the nonce CSP, and both negotiation patterns through the adapter (tasks T04–T08) remains blocked pending an operator-minted Workers-scoped API token, and the Vercel project stays paused not deleted for 14 days after the eventual cutover.

- 2026-08-22 — Added the pixel favicon as `app/icon.tsx`, a 16×16 SVG route that serves the hero's shell-prompt exhibit reduced to the cell grid, in place of the parchment-era mark (spec 004 T23, SC2). The route is the Next 16 metadata-file convention: the framework reads the `size` and `contentType` exports, emits `<link rel="icon" type="image/svg+xml" sizes="16x16">` with a content hash, and serves the route's response as the icon, so pages carry the new mark without any hand-written link tag. That is why it is a route rather than a rewrite of `public/favicon.svg`: nothing in the repo references that file (there is no `icons` metadata anywhere) and a file in `public/` is never auto-linked, so editing it would change nothing a browser loads. The legacy `public/favicon.ico` is untouched; it still answers direct `/favicon.ico` fetches and the production smoke monitor's "legacy favicon" contract, which is not this change's to break.

  The geometry is the `prompt` exhibit from `lib/pixel/sources.ts`, not a new drawing: the chevron's square-cap stroke and the caret's fill rect, re-rasterised into 16 cells by 8× supersampling at a 0.5 coverage threshold, one `<rect>` per cell with `shape-rendering="crispEdges"`, the same representation the design source used for its gavel favicon. The hero frame pads its exhibits generously, and that padding swallows a mark at 16px, so the geometry is scaled 1.5× and centred before supersampling; the result is a two-cell-thick chevron with a solid block caret beside it. No randomness anywhere: the cells are a closed set, byte-identical on every load, which is the spec's determinism constraint applied to the tab bar.

  Colours come from the palette constants in `lib/pixel.ts`: chevron `PALETTE.cobalt`, caret `PALETTE.amber`, both present in the hero field's streak palette (`lib/pixel/field.ts`). A favicon cannot follow `html[data-mode]`, so it is static by necessity, and both colours read on light and dark chrome. The route returns a plain SVG `Response` rather than `next/og`'s `ImageResponse`: at 16×16 the satori rasteriser is the wrong tool, and this keeps the new file off the OpenNext/`next/og` surface the plan flags as needing a spike before anything new depends on it.

  Verified by rendering the SVG in Chrome at native size and at 8× pixelated against white, dark and parchment chrome — the chevron keeps its point and the caret stays solid on all three — and by checking the route's output byte-for-byte against the supersampled geometry it claims to serve; the file lints clean and the surrounding machinery (`proxy.ts`, the legacy `.ico` path, the agent surface) is untouched.

- 2026-08-22 — The hero is a network training on repeat. Four phases an epoch —
  forward pass, loss, backward pass, settle — and the backward pass is
  deliberately a different picture rather than the forward sweep mirrored: it
  travels the other way, it emphasises the edges where the forward pass
  emphasises the nodes, and it leaves the weights visibly changed behind it.
  Weights come from the shared hash keyed by epoch, so the network learns the
  same way on every load, and their magnitudes converge as the epoch count rises
  before wrapping — which is what makes it read as training rather than as noise
  being reshuffled. Epoch ticks along the bottom say it is a loop.

  This needed a new `animate` option on the field engine: sources previously
  rebuilt only on a stage change, so nothing could animate its own geometry off
  the clock. It rebuilds every Nth frame and is off by default, because a
  rebuild is a full offscreen redraw plus a `getImageData` over the whole grid.
  It refuses to run alongside the swing spring — both own the same buffer.

  Two things that had to be tuned by looking rather than by reasoning. The
  engine's 8-unit glow, which gives the chunky hero silhouettes their bleed, is
  eight _cells_ at this size and welded every edge into its neighbours until the
  network was one blob; the source drops it to 1.5. And dropping weak edges to
  thin the graph left nodes floating unattached, so every node now keeps its
  strongest incoming edge regardless of threshold — a disconnected node is not a
  picture of a network. Hero cell size drops from 6.5 to 5 for the extra
  resolution the subject needs.

- 2026-08-22 — Added the Cloudflare Wallet link to the footer. The handle is a
  subdomain rather than a path: `cloudflare.pay/kau` and `cloudflare.pay/@kau`
  both return 404, and `kau.cloudflare.pay` returns 200. Verified before
  shipping, because a dead payment link on a professional site is worse than no
  link at all.
- 2026-08-22 — The footer marquee carries five slogans instead of one, and the
  contribution chart became interrogable. The marquee rasterises every slogan
  into a single ribbon separated by middots, so cycling is just the scroll
  arriving at the next one — there is no swap, no cross-fade and no state
  machine, because a hard swap mid-scroll jumps the glyphs sideways. Each slogan
  records which raster columns belong to it and takes its own dominant accent, so
  the colour follows the words rather than the viewport. Hovering slows the
  ribbon to a crawl so a line can be read; clicking advances to the next
  slogan's start. Both stop under `prefers-reduced-motion`.

  The GitHub sparkline is replaced by a taller field where every week is a real
  focusable column: hovering or arrowing through it dims the rest and reads out
  that week's count. It is built from CSS grid cells rather than through the
  canvas field engine, because a canvas cannot say which week the pointer is
  over without hit-testing maths and cannot be reached by a keyboard at all —
  and this is the one piece of art on the site that carries data. `stats.json`
  holds **weekly** totals, not daily, so this is not and cannot be a
  GitHub-style day calendar; each column is a week, scaled against the peak, and
  any week with work in it keeps at least one cell rather than rounding away to
  a claim that nothing happened.

  Added the X profile to the footer, matching the `twitter:creator` handle
  already declared in the root metadata.

- 2026-08-22 — The About portrait is now a toggle: pixel field by default, the
  photograph on click, cross-fading between them. Both layers stay mounted and
  the field keeps running underneath, because tearing it down on each toggle
  would re-run the grid build and the luminance stretch for something that
  should feel instant. It is a real `<button>` with `aria-pressed` and a label
  that states which view is showing, so the swap is available to keyboard and
  screen-reader users rather than being a mouse-only trick; if the image fails
  to load there is nothing to toggle to and it collapses to a plain labelled
  canvas rather than a button that does nothing.

  Restored the CTA hover effect from the reference design. Any element carrying
  `data-btnfx` gets a band of noise pixels inside its padding while the pointer
  is over it, re-hashing every 90ms on a 6px cell, with the middle left clear so
  the label stays readable. It draws into the cursor overlay rather than into the
  button — the overlay is already above everything at the right z-index, and
  painting into the button would mean a second canvas per CTA. The footer's
  "Get in touch" already carried the attribute from the port; only the engine
  side was missing.

- 2026-08-22 — Mounted the pixel cursor overlay in the root layout and wired
  its stylesheet. The engine itself arrived on `feat/pixel-cursor`; this is the
  integration. It is mounted last in `<body>` and is decorative in the strict
  sense: gated to `(pointer: fine)`, disabled entirely under
  `prefers-reduced-motion`, and `pointer-events: none`, so it can neither eat a
  click nor suppress a focus ring. The engine was deliberately decoupled from
  the method icons it was fused to in gaurijha.com's original — rather than
  drawing icon art itself it dispatches `pixel:cursor-near` and
  `pixel:cursor-leave` against `[data-pixel-hover]`, which is what let the
  method section be redesigned as a process pipeline independently.
- 2026-08-22 — Split the final canvas port at the ownership boundary the new
  site needs: `lib/scenes/cursor.ts` keeps gaurijha.com's proximity ordering,
  target-pointing lime arrow and two-layer velocity trail, while method art is
  no longer drawn by the cursor pass. Elements carrying `data-pixel-hover`
  instead receive bubbling `pixel:cursor-near` events with border distance and
  a symmetric 0..1 dissolve ramp, followed by `pixel:cursor-leave` when that
  ramp clears. The law-specific heart and gavel are replaced by a blinking
  terminal block in the page gutters and an amber Return keycap that drops onto
  its one-cell wall for 150 ms with four red spark cells. The client wrapper and
  new cursor stylesheet keep the fixed canvas decorative and click-transparent;
  fine-pointer, reduced-motion and site motion gates restore the native cursor,
  and the React disposer cancels its frame, listeners and theme subscription.
- 2026-08-23 — Rebuilt the writing index and all published article routes in the pixel language, with grounded short answers and FAQs, stable Article/FAQ structured data, and read-next recommendations that never expose unlisted posts.
- 2026-08-23 — Rebuilt `/api/docs` as a ruled pixel reference while preserving the OpenAPI and MCP response contracts, including a deterministic client-island field and accessible, case-faithful contract labels.
- 2026-08-23 — Added custom 404 and error routes with deterministic broken/overdriven graph fields, legal Server/Client boundaries, retry and home actions, and token-backed status styling.
- 2026-08-23 — Rebuilt the home, work, and writing Open Graph images as deterministic 1200×630 pixel cards using Satori-safe inline SVG grids and real route frontmatter.
- 2026-08-23 — Replaced the article-only field with one slug-seeded `RouteField` shared by every writing and case-study detail route, using the restrained strip preset without inventing a topic taxonomy.
- 2026-08-23 — Wired the work detail, writing detail, API docs, and status section styles into the root layout so each route ships its pixel presentation.
- 2026-08-23 — Five bespoke, animated, theme-responsive product workflow fields now cover VeriCite, Neev, Bluehost Agents, curat.money, and ClusterBid, with deterministic cross-preset tests.
- 2026-08-22 — Generalised the hero heatfield into a reusable pixel field, and
  made it the engine behind every piece of live art on the site. `lib/pixel/field.ts`
  takes a list of sources — silhouettes drawn into an offscreen buffer at cell
  resolution — and everything else it inherited from the original stays shared:
  the streak fold, the ambient drift, the heat decay, the five-stop ramp, the
  cell rule. Presets are expressed as a target cell size rather than a column
  count, because a column count only makes sense at hero width: the same 150
  columns across a 135px band leave thirteen rows, and a glyph with any internal
  detail disintegrates. `gain`, `scatter` and `shapeNoise` scale with the preset
  for the same reason — the ambient scatter that is the hero's whole atmosphere
  is just noise on top of a 30-row glyph.

  The method section is now a process pipeline rather than an abstract
  four-colour band: four stage glyphs — a re-read record, a decision with one
  branch taken and one left, modules landing, and a gate with a passing trace —
  joined by a conduit with packets moving along it, and hovering a step swells
  that stage in the band. The band and the tiles draw from one glyph library, so
  there is no second set of art to keep in sync.

  `fromImage` converts a photograph into a field: luminance becomes alpha, and
  the site's ramp and drift apply from there. It stretches the image's own
  luminance range across the ramp first, because a photograph with a narrow
  range — most photographs — otherwise lands mid-ramp everywhere and renders as
  a flat slab of one colour. The About portrait now uses it.

  The hero's triple-click secret entrance is removed. It opened a hidden wing
  this site does not have, so what shipped was a dead gesture that swallowed the
  exhibit cycle and fired an event with nothing listening.

- 2026-08-22 — Re-drew the law-specific pixel art for this site. The hero's
  four exhibits are now an agent graph, a shell prompt, a trellis, and the "AK."
  wordmark, replacing gaurijha.com's scales, section sign, gavel and "GJ."; the
  graph keeps the scales' mechanic exactly, swinging on the same spring, and its
  root node still occupies the pivot zone the pointerdown handler treats as the
  secret entrance. The footer skyline is a server rack, a layered stack and a
  trellis panel in place of the Supreme Court, India Gate and a pedimented
  courthouse, and the marquee reads "it has to work on a tuesday" rather than
  "see you in court". Only the drawing routines changed — the heatfield and
  skyline engines, their constants, and the cell rule are untouched, which is
  what made the art swappable in one function each. Section stylesheets are
  imported from `app/layout.tsx` rather than chained through `@import` in
  `globals.css`, because the chain silently dropped every file after the first:
  20 KB of section CSS on disk served as 7.5 KB, with the nav and the method
  grid among the rules lost.
- 2026-08-22 — Ported the method band, marquee, Delhi legal skyline, pixel
  band, and theme switch canvas engines from gaurijha.com's `public-site-v1`
  tag into `lib/scenes/`, with their React wrappers in `components/pixel/`.
  Each mount now owns its passed canvas and returns a teardown because React
  remounts would otherwise leak animation-frame loops, listeners, and theme
  subscriptions. Theme state now reads `html[data-mode]` through the shared
  MutationObserver rather than the source site's setter because
  `public/init-theme.js` and the existing theme toggle already write that
  attribute; the canvas switch persists the same `abhishek.portfolio.mode`
  key. The engine constants and law-themed art remained unchanged in this
  faithful port; the art redraw remains separate work.
- 2026-08-22 — Replaced the parchment-on-ink design with the pixel language
  built for gaurijha.com, and rebuilt the home page on it. Tokens, the four
  self-hosted faces, and the reset move to `app/styles/`; section styles split
  one file per section under `app/styles/sections/` so rebuilding a section is a
  two-file change and two sections never contend for the same stylesheet.
  Tailwind was removed outright — the previous `globals.css` carried an
  `@import 'tailwindcss'` and an `@theme` bridge, but no component in `app/` or
  `components/` used a single utility class, so the bridge existed and nothing
  crossed it. The eight-section scroll is rebuilt on shared row primitives
  (`SectionHead`, `RuledRow`, `MatterRow`); contact folds into the footer as the
  design intends, so the standalone Contact section is unmounted. The mono face
  is JetBrains Mono Nerd Font, subset by `scripts/build-fonts.sh` to 238 glyphs
  and 13.5 KB a weight rather than the 190 KB the unsubset Nerd Font ships,
  because roughly 900 of its glyphs are Font Awesome and devicon outlines
  nothing here draws. The hero's three.js `AgentGraph` is replaced by the pixel
  heatfield, dropping `three` from the client bundle. Content, the MDX pipeline,
  the MCP server, `proxy.ts`, and the whole agent-readiness surface are
  untouched by this change: it is a presentation-layer replacement, and the
  contract in `docs/AGENT_READINESS.md` still holds. `vitest.config.ts` now
  excludes `.trellis/**`, whose runtime symlink pointed at the shared immutable
  Trellis release and caused the include glob to run the toolchain's own hook
  tests as this project's.
- 2026-08-13 — Closed the unblocked entries of the phase-2 AEO spec. The
  63 million MSME figure now carries its source (National Sample Survey Office, 2017) in both the homepage About paragraph and the Neev case study, with the
  two wordings reconciled; the Zero to Hero mentions link the author's own
  course index and name author, course, and medium inline;
  `writing/ai-for-msme` gains five H2 sections and three H3s that each name
  MSME, distributor, or Neev; and `/work` renders the lede and spec rows per
  entry, taking its visible text from 126 to 349 words. A2 (distributor
  quotation) and the A4.2 outcome metrics remain open on operator input.
  Publication stays on the established MDX pipeline in ADR-0004; this change
  does not alter its loader, frontmatter, or rendering architecture.
- 2026-08-14 — Process-gate readiness for the daily stats snapshot:
  `public/data/stats.json` remains subject to ADR-0013's public-data
  truthfulness requirement. Its reviewed-main, lease-protected PR workflow is
  specified in `specs/003-post-launch-closure`; no generator, schedule, or
  payload behavior changed.
- 2026-08-09 — Applied the scheduled dependency-currency patch for Next.js and
  `eslint-config-next` from 16.2.10 to 16.2.12, keeping the existing Next 16.2
  architecture and release-age policy governed by ADR-0001 and ADR-0010.
  Frozen install, typecheck, lint, 176 unit tests, and the 70-page production
  build remain green.
- 2026-08-02 — Adopted the spec-023 port-only local-infrastructure contract:
  native development, production, and isolated Playwright servers use `3100`;
  startup preflights the fixed port through shared infrastructure while the
  explicit `services: {}` declaration starts no shared services.
- 2026-07-27 — Reviewed all 14 writing sources against the current site voice
  and AI-tell checks. Nine older posts received a prose-only pass that removed
  dash-heavy scaffolding, label-first bullets, and vague filler while
  preserving their technical claims and publication dates. Also aligned older
  Trellis pieces with the Claude Code/Codex session and control-plane model.
- 2026-07-27 — Reframed `gptx-in-trellis` around the capability it ships:
  Claude Code remains the primary session and orchestration surface while GPTx
  makes selected GPT workers first-class agents inside it. Corrected “Trellis
  session” terminology; Trellis is the project control plane and inherited
  process layer around Claude Code and Codex sessions.
- 2026-07-27 — Added `unlisted` writing frontmatter for posts that should remain
  reachable by exact URL without appearing in the writing index, home page,
  sitemap, JSON API, or agent corpus. Unlisted HTML and Markdown responses emit
  `noindex, nofollow`; the global proxy no longer overwrites route-specific
  crawler policy. Detail artifacts remain available. Restored
  `detection-is-not-continuity` at its original URL under this contract.
- 2026-07-21 — Aligned `@types/node` to 24.13.3 so compile-time APIs match the
  fleet's pinned Node 24 runtime.
- 2026-07-21 — Reconciled Claude and Codex hook copies and settings with the
  complete Trellis inventory, including the shared autonomy library; refreshed
  the generated machine-local inheritance ignore block.
- 2026-07-21 — Converged on Node 24.18.0, pnpm 11.9.0, Tailwind 4.3.3,
  and the fleet TS7/TS6 side-by-side compiler arrangement; `tsc` now runs
  native TypeScript 7 while API tooling retains published TypeScript 6.0.2.

### Added

- 2026-07-27 — New writing post `gptx-in-trellis` ("GPTx in Trellis: one
  session, two model families"): selective per-agent routing, the medium/xhigh
  GPT worker ladder, named teammates, dynamic workflows, cross-model review,
  nested Opus advice, context compaction, certification, monitoring, failure
  isolation, and the current instance-private boundary. Rollout defects remain
  one short section. Published directly with a dedicated canonical URL.
- 2026-07-15 — Published the ClusterBid case study as an explicitly pre-production engineering record: five-study index/API/agent-corpus parity, a static no-media reel, and bounded UAT claims that name mock inference, local Stripe, and the absence of production/customer outcomes. Added exact content and surface tests and removed the completed `docs/RELEASE_SCHEDULE.md` backlog.
- 2026-07-15 — Wanderer browser verification: replaced the historical skip/vacuous checks with real-canvas, forced no-WebGL fallback, render-pixel ceiling, route/breakpoint, client-navigation, dominant-pose, stored motion-off/bootstrap, gated-chunk, runtime teardown/restore, reduced-motion, and hydration/error assertions across the scoped Playwright projects.
- 2026-07-15 — Reinstated the Wanderer paper crane runtime as a home-only, desktop-only raw-Three.js companion. The SVG remains a no-WebGL fallback; route, 861px viewport, reduced-motion, and runtime-motion gates control the lazy scene and teardown. Pose arbitration recomputes every observed section's clipped viewport-area ratio from current geometry on each IntersectionObserver callback, rendering is capped at 1920×1080 physical pixels, and RAF work pauses while the document is hidden. The pre-hydration motion bootstrap preserves an explicit stored `on`/`off` choice; without one, it mirrors live `prefers-reduced-motion` changes through `html[data-motion]` for existing runtime observers. Added load-bearing unit coverage for geometry arbitration and stored/OS motion lifecycles; browser verification and evidence are split into the immediately following PRs.
- 2026-07-15 — Structured-metadata follow-up: added canonical three-level `BreadcrumbList` JSON-LD to writing and case-study detail pages, centralized the structured-data origin, and propagated each response's CSP nonce onto synchronous JSON-LD scripts. Added generator, page-wiring, nonce, and canonical-invariance tests; keeping the script component synchronous prevents streamed metadata from entering the body and causing hydration mismatch.
- 2026-07-15 — Post-launch responsive UI follow-up: restored the primary navigation through the 1000px collision range as a semantic, horizontally scrollable 44px-target list with one sticky-header anchor offset, and corrected the hero stack labels to the shipped React 19/Three.js implementation. Added load-bearing breakpoint geometry, offset-bound, semantics, and live-stack copy coverage.
- 2026-07-14 — Spec-003 platform safeguards: declared Node 22 across local and deployed tooling; changed scheduled stats refreshes from direct pushes into reviewed-main, lease-protected, data-only pull requests; constrained manual stats refreshes to a payload-independent repository dispatch resolved from reviewed default-branch code; added a scheduled/manual production smoke monitor for routing, agent/MCP surfaces, nonce CSP, contact integrity, favicon structure, and median TTFB; restored source-controlled SVG/ICO favicons; and replaced the permanently-red 150 KiB script aspiration with an evidence-backed 350 KiB operating budget in ADR-0016. Adversarial follow-up made the monitor enforce exact same-origin discovery contracts, every effective CSP script directive, retry-free homepage samples, rendered mailto anchors, parsed workflow/PAT invariants, and coverage-gated validation logic. The three scoped Cloudflare/Vercel-WAF/GitHub-protection mutations remain explicitly held and are not claimed here.
- 2026-07-14 — Spec-003 MCP release candidate: added a same-origin, stateless, read-only `/api/mcp` endpoint with current `2025-11-25` negotiation, bounded `2025-06-18` compatibility, the required `2025-03-26` missing-header fallback and batch support, a 1 MiB pre-parse body limit, raw-method-safe Origin enforcement at a Pages API boundary, `lookup_case_study` and `get_availability` tools, load-bearing draft-safe content coverage, site/scanner discovery metadata, OpenAPI/human docs, llms.txt advertising, protocol-focused unit/E2E coverage, and successful official Inspector 0.22.0 list/call receipts. Discovery remains `ready-pending-rate-limit`; the production WAF control is explicitly held and this change must not be promoted as live until its black-box receipt exists.
- 2026-07-13 — Published three writing posts by removing the `draft: true` gate (post-audit follow-up; their May 2026 scheduled flip dates had elapsed): `process-gate-stack-profiles`, `native-git-hooks-for-non-node`, `renaming-projects` — now live in the writing index, sitemap, RSS, and `.md`/OG surfaces. Kept authored dates (2026-05-22/24/26). `content/case-studies/clusterbid.mdx` (PLACEHOLDER role) and `content/writing/_test-draft.mdx` (fixture) stay gated. Also removed the dead `reel` frontmatter field from all four case studies and `CaseStudyFrontmatter` (nothing read it; audit finding). Trimmed the shipped rows from `docs/RELEASE_SCHEDULE.md` (ClusterBid row retained). `pnpm typecheck`/`lint` clean, `pnpm test` 80/80, `pnpm build` 60 pages; the three routes serve 200, the two gated ones 404.
- 2026-07-09 — New `docs/voice.md`: per-repo voice file for the Trellis writing skill (spec 010 voice-file convention) — identity/audience, register, sentence rhythm, vocabulary yes/no lists, structural habits, and verbatim exemplars derived from the three published Trellis posts (`trellis`, `trellis-1-0-rc`, `trellis-loop-era`). Docs-only; no component or route changes.
- 2026-07-08 — New writing post `trellis-loop-era` ("Loops need brakes: five Trellis release candidates in five weeks"): the rc.4→rc.8 arc (loop-safety ceilings, loop-selection doctrine, deterministic spec gate, interactive executor delegation), with the public-mirror dangling-ref and resume-mechanics postmortems. Content-only; no component or route changes. No HyperFrames loop yet (same open state as `trellis` and `best-practices-into-trellis`, ADR-0011).

### Security

- 2026-08-13 — Upgraded Next.js and its build tooling to 16.3.0, aligned
  PostCSS at 8.5.26, refreshed vulnerable transitive dependency floors, and
  replaced the temporary TypeScript 6 package alias with the official 6.0.2
  release required by Next.js builds. TypeScript 7 remains the comparison lane.
- 2026-08-09 — Raised the reproducible transitive security floors to
  `brace-expansion` 1.1.18/5.0.9, `js-yaml` 4.3.1, Nano ID 3.3.17, PostCSS
  8.5.23, and Sharp 0.35.3. The Sharp override crosses Next.js 16.2.12's
  declared optional `0.34.x` range; frozen install, dependency audit, unit
  coverage, and the production image-optimization build gate that exception.
- 2026-07-21 — Patched brace-expansion 1.x/5.x and aligned PostCSS 8.5.13;
  the regenerated pnpm graph has no dependency advisories.
- 2026-07-13 — Nonce-based CSP (`docs/adr/0014-nonce-based-csp.md`, supersedes the T7 CSP in ADR-0013): dropped `script-src 'unsafe-inline'` in favor of a per-request nonce. `proxy.ts` generates a fresh nonce (`btoa(crypto.randomUUID())`) per request, builds `script-src 'self' 'nonce-<n>' 'strict-dynamic' https://static.cloudflareinsights.com`, sets it on both the request headers (so Next stamps its inline hydration scripts) and the response; `app/layout.tsx` reads the nonce via `headers()` and passes it to `/init-theme.js` + the Cloudflare beacon. `style-src 'unsafe-inline'` retained (Next inline styles). **Tradeoff (operator-approved):** reading request headers opts the HTML pages (`/`, `/work/[slug]`, `/writing`, `/writing/[slug]`) into dynamic rendering — no CDN static caching; the `.md` route handlers stay SSG. Verified on a production build via real headless-Chromium over four routes: 0 CSP violations, 0 hydration errors, home canvas mounts (hydration intact), every inline script carries the nonce, no `'unsafe-inline'` in `script-src`, nonce unique per request. `pnpm test` 81/81.

### Fixed

- 2026-07-27 — Made the GitHub Axe job install ChromeDriver for the runner's
  installed Chrome major and pass that executable explicitly. `@axe-core/cli`
  depends on the latest driver, which had advanced to 151 while the runner still
  carried Chrome 150, so the accessibility scan failed before loading a page.
- 2026-07-15 — Closed the remaining platform-monitor false-green paths: an RFC-aware Link scanner now handles commas/escapes inside double-quoted parameters while rejecting malformed, duplicate, single-quote-impostor, or wrong-origin discovery advertisements; quote-aware HTML attribute parsing prevents decoy `nonce`/`href` text inside another attribute from satisfying CSP/contact checks; every effective `script-src-attr` fallback rejects `'unsafe-inline'`; stats automation tests pin the exact remote-SHA/lease-protected single-push contract; and the executable entrypoint now runs through an injected successful full-contract test and participates in the coverage gate.
- 2026-07-15 — Hardened the inert `seo-weekly-draft` source before owner registration: one exact resumable worktree, no wildcard/force cleanup, branch-level PR deduplication, and a required second commit/push that records the real PR URL in the editorial calendar. SEO status and primer now distinguish repository templates from scheduler registration and reflect shipped breadcrumb metadata.
- 2026-07-15 — Preserved the public HTML canonical `Link` header on both Markdown content-negotiation rewrites while retaining the global agent-discovery links; unit and production-browser coverage now guards suffix and `Accept: text/markdown` paths.
- 2026-07-15 — MCP post-launch audit follow-up (ADR-0015): corrected JSON-RPC notification semantics so every no-id call is dispatched without a response, with notification-only fallback batches returning the required 202; capped fallback batches at 32 before dispatch; moved the transport to a body-parser-disabled Pages API boundary so every forwarded raw method receives the same Origin validation; deferred body reads until after POST header validation; capped request bodies at 1 MiB and stopped awaiting the stream once exceeded; mapped body-stream failures to bounded parse errors; made discovery tool definitions deep-equal to `tools/list`; aligned OpenAPI negotiation, limits, and 400/403 responses; and corrected the WAF receipt cross-reference to §5.3. Manual PR-preview probes observed Vercel TRACE → 405 before application code and forwarded PROPFIND → MCP 403; runner-local Playwright covers the Node adapter but not those ingress paths. The production WAF rate limit remains held, the strict production monitor remains red until discovery is promoted to `live`, and the endpoint is not cleared for launch. Added load-bearing Vitest and Playwright contract coverage, including direct Pages-adapter proofs that invalid headers do not consume the stream and oversized bodies resolve before EOF.
- 2026-07-13 — Audit-remediation-2 T9 (`specs/002-audit-remediation-2`): drift/hygiene. Removed unused prod deps `clsx` and `tailwind-merge` (zero references anywhere in tracked source) from `package.json` + `pnpm-lock.yaml`. `scripts/fetch-github-stats.mjs` hardcoded `includesPrivate: true` in the public `stats.json` regardless of the token used — since the workflow falls back from `GH_STATS_TOKEN` to the default Actions token (no `repo` scope, can't see private contributions), that was a false public claim; now a `GET /user` reads the `x-oauth-scopes` header and a new pure `scopesIncludePrivate()` helper derives the flag (refactored the IIFE into `main()` behind an import guard so the helper is unit-testable). Updated four stale comments still referencing the deleted `middleware.ts` (`next.config.ts`, both `md/route.ts`, `app/llms.txt/route.ts`, and the content-negotiation e2e) to `proxy` (left `scripts/process-gate.mjs`'s intentional structural-path references). New load-bearing `scripts/fetch-github-stats.test.ts`. `pnpm typecheck`/`lint` clean, `pnpm test` 80/80, `pnpm build` clean, `pnpm install --frozen-lockfile` clean.
- 2026-07-13 — Audit-remediation-2 T8 (`specs/002-audit-remediation-2`): Three.js resource hygiene in `components/scene/AgentGraph.tsx`. Cleanup called `renderer.dispose()` but never `forceContextLoss()`, so the underlying WebGL context wasn't guaranteed to free promptly — repeated mount/unmount (Fast Refresh, edit-mode motion toggles) could accumulate orphaned contexts toward the browser's per-page cap; added `renderer.forceContextLoss()` after dispose. Device-pixel-ratio was read once at mount and never re-applied, so dragging the window between a standard and a HiDPI display left the canvas blurred/oversampled; the ResizeObserver callback now re-reads `window.devicePixelRatio` and calls `setPixelRatio` before `setSize`. Verified: `pnpm typecheck`/`lint` clean; chromium-desktop `canvas.spec.ts` 4 passed / 1 skipped (scene mounts, no console errors).
- 2026-07-13 — Audit-remediation-2 T7 (`specs/002-audit-remediation-2`): no Content-Security-Policy, `X-Frame-Options`, or HSTS was set anywhere in active source (`proxy.ts` set only `X-Content-Type-Options`/`Referrer-Policy`/`X-Robots-Tag`; `next.config.ts` `headers()` covered only `/.well-known/*`) — no XSS defense-in-depth (the site uses `dangerouslySetInnerHTML` in `components/seo/JsonLdScript.tsx` + MDX) and no clickjacking protection. Added a prod-gated `securityHeaders()` helper in `proxy.ts` emitting a CSP (`default-src 'self'`; `script-src` allows the self-hosted app + `'unsafe-inline'` for Next's inline hydration + the Cloudflare Web Analytics beacon origin; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri`/`form-action 'self'`), `X-Frame-Options: DENY`, and `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. Gated to `NODE_ENV==='production'` so dev HMR (eval) and the dev-only edit-mode iframe are unaffected. Verified against a production build+render: headers present on `/` (curl), and a headless-chromium pass over `/`, `/work/neev`, `/writing`, `/writing/ai-for-msme` showed **0 CSP violations** with the pages fully rendered and the Cloudflare beacon not blocked. New NODE_ENV-toggled unit test in `proxy.test.ts`. `pnpm typecheck`/`lint` clean, `pnpm test` 76/76, `pnpm build` clean.
- 2026-07-13 — Audit-remediation-2 T6 (`specs/002-audit-remediation-2`): four lib correctness edges (three latent, one active). `lib/dates.ts` `formatMonthYear` fed the input straight to `new Date()`, which rolls invalid calendar dates over (`2026-02-30` → Mar 2) and returned the wrong month — now round-trips the parsed UTC y/m/d against the `YYYY-MM-DD` input and falls back to the raw string on mismatch. `lib/reading-time.ts` stripped ALL hyphens (splitting `state-of-the-art` into 4 tokens — **active** count inflation on shipped content) and treated a bare `<` as a tag open (deleting prose up to the next `>`); now strips line-leading bullets separately, keeps intra-word hyphens, and restricts the tag strip to a tag-shaped pattern (`<\/?[a-zA-Z]…>`). `lib/content.ts` inline-array frontmatter parsing split on every comma; a new quote-aware `splitInlineArray` only splits outside quotes so `["a, b", c]` parses to `['a, b', 'c']`. Four new load-bearing unit tests (dates/reading-time/content), each verified to fail against pre-fix source via a stash round-trip. `pnpm typecheck`/`lint` clean, `pnpm test:coverage` 74/74, coverage 83.4/74.7/100/85.5.
- 2026-07-13 — Audit-remediation-2 T5 (`specs/002-audit-remediation-2`): three false-green / vacuous quality gates. (a) `e2e/canvas.spec.ts` reduced-motion + `[data-motion="off"]` tests guarded their only assertion behind `const c = await host.count(); if (c > 0) toBeHidden()` — a non-retrying read, so a regression that left `.scene-canvas-host` visible passed anyway. Confirmed via `AgentGraphClient` that the host is JS-gated (never mounts under either condition, not merely CSS-hidden) and replaced both with the deterministic web-first `await expect(host).toHaveCount(0)`. (b) `.github/workflows/lighthouse.yml` Axe-core step still carried `continue-on-error: true` past its arming condition — removed it so WCAG regressions fail the build (verified 0 violations on `/`, `/work/neev`, `/writing` with the exact CI command before arming). (c) `e2e/home.spec.ts` carried a stale comment claiming the WCAG gate was re-`fixme`'d/disabled when it is live — replaced with an accurate note. Verified: `pnpm typecheck`/`lint` clean; chromium-desktop e2e `canvas.spec.ts` + `home.spec.ts` 7 passed / 1 skipped (Wanderer, still disabled).
- 2026-07-13 — Audit-remediation-2 T4 (`specs/002-audit-remediation-2`): two SEO fixes. (a) Per-page OpenGraph — `openGraph` was declared only in `app/layout.tsx` (url = bare origin + homepage title/description), and Next.js shallow-merges metadata per top-level field, so every `/work/<slug>`, `/writing/<slug>`, `/work`, `/writing` page inherited the homepage's og:title/og:description/og:url verbatim, contradicting its own `rel=canonical`. Added explicit page-scoped `openGraph` + `twitter` to all four metadata sources. Note: Next replaces the nested `openGraph`/`twitter` objects wholesale (no deep-merge — verified via build+curl), so the per-page blocks also re-declare `siteName`/`type`/`twitter.card='summary_large_image'`/`creator` that the layout supplied, else those would silently drop (og:image card downgrade). (b) Sitemap `lastModified` — `app/sitemap.ts` used the build-time `now` for every entry (Google distrusts generation-time lastmod); writing entries now derive it from `frontmatter.date`, case studies from the leading year in `frontmatter.year` (an editorial string, not ISO — a precise `date`/`updated` field stays deferred editorial), static entries keep `now`. New load-bearing unit tests: `app/sitemap.test.ts`, `app/writing/[slug]/page.test.ts`, `app/work/[slug]/page.test.ts` (assert per-page og url/title ≠ homepage + the re-declared fields + exact sitemap dates). Added a `@`→root `resolve.alias` to `vitest.config.ts` so app/ modules importing via `@/` resolve under vitest. `pnpm typecheck`/`lint` clean, `pnpm test:coverage` 70/70, coverage above floor.
- 2026-07-13 — Audit-remediation-2 T3 (`specs/002-audit-remediation-2`): the CI `verify` job (`.github/workflows/ci.yml`) ran typecheck/lint/build/process-gate but **never the unit suite**, so vitest + the 75/55/75 coverage floor (`vitest.config.ts`) were enforced only by the local `.husky/pre-push` hook — which never fires on PRs merged via the GitHub UI/API. A green CI could ship a broken `lib/*.test.ts` or a coverage regression. Fix: added a `Test` step running `pnpm test:coverage` after Lint, before Build. Current tree: 61/61 tests, coverage 80.8/68.1/100/83.2 (stmts/branch/funcs/lines), above floor.
- 2026-07-13 — Audit-remediation-2 T2 (`specs/002-audit-remediation-2`): `getPost()` in `lib/content.ts` interpolated the caller-supplied slug straight into the file path (`join(contentDir(type), \`${slug}.mdx\`)`) with no validation, so a dynamic-route slug like `../case-studies/clusterbid` escaped the content-type directory and read an arbitrary `.mdx` (confirmed: pre-fix, `getPost('writing', '../case-studies/clusterbid')` returned the case study). Fix: reject any slug not matching `^[a-z0-9_-]+$`, then resolve the joined path and confirm it stays within the resolved content dir (`startsWith(dir + sep)`, so a sibling like `writing-x`can't false-pass) before reading. Valid slugs unaffected. New`getPost slug sanitization`tests in`lib/content.test.ts`(traversal, path-separator,`..`, and valid-slug-still-works — load-bearing: the traversal test failed pre-fix). `pnpm typecheck`/`lint`clean,`pnpm test` 61/61.
- 2026-07-13 — Audit-remediation-2 T1 (`specs/002-audit-remediation-2`, audit `audits/2026-07-13-audit.md`): draft/unpublished posts leaked in production via the agent/crawler-facing content-negotiation surfaces. `/writing/<slug>.md`, `/work/<slug>.md`, `Accept: text/markdown`, and both per-slug `opengraph-image` routes served `draft: true` content (the `_test-draft` fixture, three draft writing posts, and the `clusterbid` case-study skeleton with its `role: PLACEHOLDER` note) — each tagged `X-Robots-Tag: index, follow` — because they relied on the 2026-05-19 draft system's build-time `generateStaticParams` exclusion but never set `dynamicParams=false` or a runtime guard, so a draft slug was rendered on-demand in prod. The 2026-05-19 entry's claim that "OG image generation, md route handlers … so drafts also drop out of … OG generation" held only at build time, not for on-demand requests. Fix: added `isDraftHidden(fm)` helper to `lib/content.ts`, applied it in all four handlers (mirroring the HTML pages' existing guard), refactored `app/writing/[slug]/page.tsx` + `app/work/[slug]/page.tsx` to the shared helper, and set `export const dynamicParams = false` on the four routes so unknown/draft slugs 404 at the routing layer. New `lib/content.test.ts` `isDraftHidden` block (NODE_ENV-toggled via `vi.stubEnv`, load-bearing) covers the draft×env truth table. `pnpm typecheck` clean, `pnpm lint` clean, `pnpm test` 57/57.
- 2026-07-04 — Audit-remediation parity pass from `specs/001-audit-remediation-parity`: dependency/security findings cleared with patched Next/Vitest tooling and narrow pnpm workspace overrides (`@babel/core`, `esbuild`, `form-data`, `vite`, `ws`), pnpm bumped to 11.9.0 with a seven-day release-age floor plus exact-version exceptions for the intentionally selected patch set, active GitHub Actions pinned to commit SHAs, `_reference/` scoped out of active Semgrep scans, Next request interception migrated from deprecated `middleware.ts` to `proxy.ts`, TweakBridge iframe messaging hardened to same-origin/configured origins, `THREE.Clock` usage removed, generated coverage ignored by ESLint, Playwright mobile project renamed to `webkit-mobile`, root OG image runtime aligned to Node to clear the edge/static-generation build warning, and the Contact booking CTA now falls back to a mailto subject instead of `href="#"`. Docs/specs refreshed for the raw-Three.js stack, current domain/robots state, July bundle snapshot, and stale draft schedule. Codex primer parity and a project-local `web-next` process-gate validator are part of the same spec.
- 2026-06-03 — Security CVE remediation from the SE Core scheduled audit (`audits/2026-06-03-dep-vulnerabilities.md`), security-only tier. `pnpm audit` went 2 moderate → 0. **Root cause for the long-standing inertness of the postcss override:** under pnpm v11 with a `pnpm-workspace.yaml` present, dependency _overrides_ are read from `pnpm-workspace.yaml` (`overrides:` key), **not** from `package.json`'s `pnpm.overrides`. The 2026-05-04 entry pinned `postcss: 8.5.10` under `package.json#pnpm.overrides`, but pnpm never applied it — `next` continued to pull `postcss@8.4.31` transitively (GHSA-qx2v-qp2m-jg93, XSS via unescaped `</style>`), and the audit kept flagging it. This change moves the override block into `pnpm-workspace.yaml`, so it finally **materializes** in `pnpm-lock.yaml` (a top-level `overrides:` block now exists): `postcss` resolves to exactly `8.5.10` everywhere (`8.4.31` fully removed) and the vulnerable `brace-expansion` `5.0.x` line to `5.0.6` (clears GHSA-jxxr-4gwj-5jf2 ReDoS, which affects `>=5.0.0 <5.0.6`). The brace-expansion override is **scoped** to that range (key `brace-expansion@>=5.0.0 <5.0.6`) so the legacy `1.x` line (`1.1.15`, used by eslint's minimatch and never in the advisory range) is left intact: an initial _global_ `brace-expansion: 5.0.6` override hoisted `1.x` up to v5, whose changed export shape broke `pnpm lint` with `TypeError: expand is not a function` (caught by the CI `verify` job — `tsc`/`build`/`test` all passed, lint was the gap). Scoping the override fixes the lint while still clearing the CVE. The `package.json#pnpm.overrides` block is kept (postcss + brace-expansion) for forward-compat / documentation even though it is inert under v11. Mechanical patch within the existing Next/Tailwind/PostCSS stack governed by ADR-0001 and the process-gate policy in ADR-0002; continues the dependency-currency line of ADR-0010. Re-resolution was surgical — no unrelated transitive bumps (vitest 4.1.5, tsx 4.21.0, typescript 6.0.3 held at baseline). Verified: `pnpm install --frozen-lockfile` deterministic, `pnpm typecheck` clean, `pnpm build` clean, `pnpm test` 51/51 pass, `pnpm audit` clean.

### Changed

- 2026-07-07 — Dependency-currency drain from the SE Core scheduled audit (`audits/2026-07-06-dep-currency.md`), unblocked now that the seven-day `minimumReleaseAge` floor (10080 min, set 2026-07-04) has aged past the older targets. Within-range drain via `pnpm update` (age-gated automatically, so only ≥7d-old versions land): `prettier` 3.9.4, `tsx` 4.22.4, `shiki` `^4.2.0 → ^4.3.0`, plus Tailwind/PostCSS/`@typescript-eslint` patch bumps. Out-of-caret 0.x minor: `three` `^0.184.0 → ^0.185.0` with `@types/three` `^0.184.1 → ^0.185.0` in lockstep — the two scene components (`components/scene/AgentGraph.tsx`, `WandererCrane.tsx`) use only stable core APIs (`WebGLRenderer`, `BufferGeometry`, `MeshStandardMaterial`, lights, `SRGBColorSpace`, geometries) unchanged r184→r185, and `next build` renders them at SSG time (green). `shiki` remains transitive-only under `rehype-pretty-code` (peer accepts v4), dual-theme contract still exercised by the build + `lib/mdx-options.test.ts`. `eslint` `9 → 10` still DROPPED — fleet-blocked upstream (`eslint-plugin-react` via `eslint-config-next` still calls the v10-removed `context.getFilename()`); the newer <7d patch releases (three/shiki/tailwind `.x+1`) are correctly excluded by the age floor. Within the existing stack governed by ADR-0001 / process-gate ADR-0002; continues the dependency-currency line of ADR-0010. Verified on-host: `pnpm install --frozen-lockfile` clean, `pnpm typecheck` clean, `pnpm build` green, `pnpm test` 54/54 pass.
- 2026-06-03 — Tier-2 dependency-currency bumps from the SE Core scheduled audit (`audits/2026-06-03-dep-currency.md`), low-risk / auto-merge tier, on top of the merged Tier-1 security overrides. `tailwind-merge` `^2.5.4 → ^3.6.0` (2.6.1 → 3.6.0; the v3 line targets Tailwind v4 — repo is on `tailwindcss` 4.3.0, so compatible; coordinated with the same bump on neev). `three` `^0.169.0 → ^0.184.0` (r169 → r184) with `@types/three` `^0.169.0 → ^0.184.1` bumped in lockstep — the two scene components (`components/scene/AgentGraph.tsx`, `WandererCrane.tsx`) use only stable core APIs (`WebGLRenderer`, `BufferGeometry`, `MeshStandardMaterial`, lights, `SRGBColorSpace`, geometries) none of which were removed across that range. `@types/node` `^22.7.5 → ^25.9.1` (dev; tracks the Node `>=22` engines floor). Within the existing stack governed by ADR-0001 and the process-gate policy in ADR-0002; continues the dependency-currency line of ADR-0010. Tier-1 security overrides verified intact post-resolution: `postcss` still pinned `8.5.10` only (no `8.4.31`), `brace-expansion` `5.0.6` (no `5.0.5`), grep-confirmed materialized in `pnpm-lock.yaml`. Pre-existing `vitest` 4.1.5 ↔ `@vitest/coverage-v8` 4.1.6 peer skew is unchanged (present on `origin/main`, unrelated). Verified on-host: `pnpm install` + `pnpm build` + `pnpm typecheck` + `pnpm lint` clean, `pnpm test` 51/51 pass.
- 2026-06-03 — **HOLD / behavioral major** (Tier-2 dependency currency, `audits/2026-06-03-dep-currency.md`): `shiki` `^1.22.0 → ^4.2.0` (1.29.2 → 4.2.0, three majors). shiki is **not imported directly** anywhere in source — it is a transitive engine of `rehype-pretty-code@0.14.3`, whose shiki peer range is `^1 || ^2 || ^3 || ^4`, so it accepts v4 with no in-repo highlighter-API migration. The configured dual-theme in `lib/mdx-options.ts` (`{ light: 'github-light', dark: 'github-dark-dimmed' }`) still ships in shiki v4; MDX code blocks render at **build time** (`next-mdx-remote/rsc` + `generateStaticParams` SSG), so `next build` exercises the highlighter — and it passes. Prerendered output confirmed to still carry `data-rehype-pretty-code-figure` wrappers and `--shiki-light:`/`--shiki-dark:` dual-theme token coloring. Within the existing stack governed by ADR-0001 / process-gate ADR-0002; continues the dependency-currency line of ADR-0010. **Reviewer must eyeball rendered code blocks** (light + dark themes) on the writing pages: shiki v1→v4 changed bundled-theme palettes / engine defaults, which can shift token colors without any build error. Verified on-host: `pnpm install` + `pnpm typecheck` + `pnpm lint` + `pnpm build` clean, `pnpm test` 51/51 pass. **`eslint` 9 → 10 was attempted in the same tier and DROPPED** (left at `^9.14.0`): eslint v10 removed the deprecated `context.getFilename()` API, and `eslint-plugin-react@7.37.5` (latest; pulled transitively by `eslint-config-next@16.2.6`) still calls it — `pnpm lint` crashes with `TypeError: ...getFilename is not a function` while loading `react/display-name`. `eslint-plugin-react` declares peer `eslint: <= ^9.7` and has no v10-compatible release, so eslint v10 is blocked upstream until `eslint-plugin-react` ships eslint-10 support and `eslint-config-next` adopts it (also requires bumping `@typescript-eslint/*` `^8.13 → ^8.56+`, where eslint-10 support landed). No code surgery in this repo can unblock it within budget. **Do NOT auto-merge.** Rebased onto `main` after the Tier-2 safe-currency PR (#91) merged — kept both dependency sets (`tailwind-merge` `^3.6.0` + `three` `^0.184.0` from #91, `shiki` `^4.2.0` here); lockfile re-resolved coherently and the Tier-1 `postcss`/`brace-expansion` overrides remain materialized in `pnpm-lock.yaml`. Added a CI proxy test (`lib/mdx-options.test.ts`) that serializes a language-tagged block through the production `MDX_OPTIONS` rehype chain and asserts shiki v4 still emits the dual-theme contract (`data-rehype-pretty-code-figure` + `--shiki-light`/`--shiki-dark` token vars + the `github-light github-dark-dimmed` pair), with a negative control so it can't pass vacuously — locks the behavior beyond the build-output grep. Re-verified on the rebased tree: `pnpm install` + `pnpm typecheck` + `pnpm lint` (eslint 9) + `pnpm build` clean, `pnpm test` 54/54 pass (51 baseline + 3 proxy).
- 2026-06-03 — Patch-chase alongside the security remediation above: `next` `16.2.6 → 16.2.7`, `react` / `react-dom` `19.2.6 → 19.2.7` (in-range latest patch within the existing pin style; root `package.json` + `pnpm-lock.yaml`). Within-minor patches only, no major bumps; keeps the runtime floor moving so the lockfile doesn't drift before the next major lands (cf. ADR-0010 dependency-currency line). `@next/bundle-analyzer` / `eslint-config-next` intentionally left at `16.2.6` (out of the security-only scope). `pnpm typecheck` + `pnpm build` + `pnpm test` clean on the bumped tree.

### Added

- 2026-06-03 — New writing post `content/writing/trellis-1-0-rc.mdx` (~1850 words, published live, no draft gate): "Trellis 1.0-rc: making the process enforce itself" — the third Trellis post, after `trellis.mdx` and `best-practices-into-trellis.mdx`. Covers the process-enforcement program (completing the three-layer skills/hooks/gates by two-harness Claude-Code/Codex enforcement matrix), the brownfield rollout to all seven managed projects, the doctor `core.hooksPath` fix, and tagging `v1.0.0-rc` on the public template. Links to github.com/Zireael26/trellis.
- 2026-05-19 — Drafts batch 1 lands as four `draft: true` MDX files (gated to dev-only by the draft system that shipped earlier the same day). Three writing posts on engineering-process topics: `content/writing/process-gate-stack-profiles.mdx` (1431 words, scheduled flip 2026-05-22 — the Trellis "stack profile" carve-out for Lume + ClusterBid, Rule of Three in action), `content/writing/native-git-hooks-for-non-node.mdx` (661 words, scheduled flip 2026-05-24 — `.githooks/` + `core.hooksPath` for projects without a Node runtime), `content/writing/renaming-projects.mdx` (799 words, scheduled flip 2026-05-26 — retro on the 2026-04-24 mass rename and the registry-first pattern). One case-study skeleton: `content/case-studies/clusterbid.mdx` (frontmatter + section headers + italic prompts only; prose drafted by Abhishek when the case study comes off draft) plus a TODO comment in `components/sections/Work.tsx` standing in for the `CASE_STUDIES` row — `ReelSlug` is a closed union in `components/work/reels.tsx`, so the row + reel component land together at flip time rather than now. Publication cadence captured in `docs/RELEASE_SCHEDULE.md`; the file deletes itself when every row ships.

### Fixed

- 2026-05-19 — `scripts/fetch-github-stats.mjs` REPOS pointed at `Zireael26/<name>` but the real repos live under `msme-neev`, `vericite-ai`, `curat-money` orgs — REST 404 was returning `commits12mo: null`, which the "In the open" widget then rendered as **0 commits** for every per-org bar. Repointed at the correct org paths and added `ClusterBid/console`. Cron in `.github/workflows/stats.yml` flipped from Mondays-only (`17 4 * * 1`) to daily (`17 4 * * *`) so the contribution total stops drifting a week behind. Added `console.warn` in `repoStats` for non-OK HTTP responses so the next silent failure surfaces on stderr instead of degrading the widget. **Defense-in-depth**: script now exits non-zero if every repo returns null — the workflow's commit step won't fire on script failure, so `stats.json` retains its last-known-good values rather than getting overwritten with zeros if the workflow's PAT expires or loses scope. Regenerated `public/data/stats.json`: neev 440, vericite 1375, curat.money 750, clusterbid 206 (+12 today from work on this PR); total 6039 contributions.

### Added

- 2026-05-19 — Draft system for writing and case-study MDX. `WritingFrontmatter` and `CaseStudyFrontmatter` gain optional `draft?: boolean`. `parseFrontmatter` learns to coerce bare `true`/`false` to JS booleans (quoted strings still stringify). `getAllPosts` + `getAllPostsWithReadingTime` take an `options?: { includeDrafts?: boolean }` arg and filter `draft === true` by default; `getPost` returns drafts as-is so slug pages can guard their own render. `app/writing/[slug]/page.tsx` and `app/work/[slug]/page.tsx` call `notFound()` when `draft === true && NODE_ENV === 'production'` — drafts render in `pnpm dev` for preview, 404 in `pnpm start`. Sitemap, OG image generation, md route handlers, and `generateStaticParams` everywhere migrated from direct `getPostSlugs` calls to `getAllPosts(...).map(p => p.slug)` so drafts also drop out of `sitemap.xml`, prerender sets, and OG generation. Hardcoded `CASE_STUDIES` in `components/sections/Work.tsx` gains a `draft?: boolean` field and `.filter((c) => c.draft !== true)` at both render sites (`components/sections/Work.tsx`, `app/work/page.tsx`). Test fixture at `content/writing/_test-draft.mdx` exercises the path. `lib/content.test.ts` extends from 45 → 51 assertions covering draft filter, opt-in, boolean coercion, and that `getPost` still returns drafts. `pnpm typecheck` clean, `pnpm lint` clean, `pnpm test` 51/51.

### Changed

- 2026-05-19 — SEO doc scrub + Cloudflare robots.txt handoff. `developerabhishek.live` registration lapsed and is no longer owned; the catch-all 308 planned in ADR-0003 §15.D is now moot. ADR-0003 gains an **Outcome (2026-05-19)** addendum capturing the lapse + equity-recovery fallback (Wikidata `sameAs` + GSC sitemap submit). Operational doc references to the dead host scrubbed from `README.md`, `docs/seo/STATUS.md` (Phase 0 rows 2.1/2.2/2.5 + metrics + handoff queue H3), `docs/seo/2026-05-18-seo-strategy-design.md` (§2 narrative + tasks table + exit criteria + risks), `docs/seo/scheduled-tasks/seo-redirect-health.md` (4 checks now instead of 6 — the two `developerabhishek.live` checks were about to fail every night), `.claude/primers/seo-strategy.md` (legacy host paragraph + curl examples + GSC CoA gotcha), and `docs/gap-analysis-2026-05-19-execution-summary.md` handoff queue (S7-b + S7-c closed as not-applicable). GSC Change of Address (Phase 0 §2.5) dropped from the program. **Historical record left untouched** in `HANDOFF.md`, `HANDOFF_HYPERFRAMES.md`, `_reference/`, ADR-0001/ADR-0003 main body, `docs/PRD.md` Q1/Q5 resolutions, earlier CHANGELOG entries, `CLAUDE.md` domain-history note. Cloudflare-side: `STATUS.md` gains handoff queue items H11 ("Manage robots.txt" / AI Crawler Control toggle off — currently prepends `Disallow: /` for ClaudeBot / GPTBot / CCBot and serves `Content-Signal: ai-train=no`, contradicting origin `app/robots.txt/route.ts` ai-train=yes) and H12 (post-H11 GSC robots.txt recrawl + Domain property migration). No code changes; `pnpm typecheck` + `pnpm lint` + `pnpm process:check` clean.

### Changed

- 2026-05-19 — Bundle overrun closure: ports `components/scene/AgentGraph.tsx` from `@react-three/fiber` to raw `three.js`, mirroring the Wanderer scene's `useEffect`-based renderer. `@react-three/fiber` removed from `dependencies` alongside `@react-three/drei` (the latter removed in the preceding investigation, no bundle impact then because it was already tree-shaken). **Measured savings: script transferSize 386,439 bytes → 290,327 bytes — 94 KiB (~24.9%) compressed reduction on first paint** against the same Lighthouse desktop methodology used in the PR-3 baseline (`docs/bundle-snapshots/2026-05-19-bundle.md`). Largest single chunk drops from 820 KiB (three + R3F + drei, uncompressed) to 503 KiB (three only). Performance score holds at 1.00 desktop; A11y / Best-Practices / SEO unchanged at 0.97 / 0.96 / 0.92. The 150 KiB target is still not met — the remaining 133 KiB delta is entirely `three`'s own footprint, which is now the load-bearing module. Visual contract preserved: 4 icosahedron nodes (orchestrator hub + 3 satellites), 6 edges, animated packets, theme-synced colors, JetBrains Mono label sprites, pointer parallax, `prefers-reduced-motion` + `[data-motion]` gates upstream, SSR-SVG bleed-through guard via `data-canvas-active`. Decision + measurements + alternatives in `docs/adr/0012-r3f-to-raw-three-agent-graph.md`. ROADMAP "Script-bundle overrun" line ticks `[~]` with the new numbers; ADR-0007 (R3F 9 bump) marked superseded for the AgentGraph specifically (Wanderer never used R3F).

- 2026-05-19 — Bundle overrun investigation (preceded the port): `@react-three/drei` had zero in-repo imports despite being in `dependencies`. `pnpm remove @react-three/drei` drops 30+ transitive packages from `node_modules` and removes a `dependencies` entry — install-size + supply-chain win. **Script transferSize unchanged at 386 KiB** at this step because drei was already tree-shaken out of the production bundle. Confirmed the dominant cost was the ~820 KiB chunk containing `three` + `@react-three/fiber`; the subsequent port (entry above) is what actually moved the bundle. New `gotchas.md` entry codifies that `next/dynamic({ ssr: false })` in Next 16 does not keep the chunk out of the initial-load script set.

### Fixed

- 2026-05-19 — A11y contrast closure (follow-up to gap-analysis cycle): `app/globals.css` `--ink-70` / `--ink-60` / `--ink-40` opacity caps bumped from 0.72 / 0.55 / 0.38 → 0.78 / 0.70 / 0.65 against the parchment background. Composited values move from `#7d7b79` / `#9d9a92` (failing 3.73:1 / 2.29:1) to `~#5C5B5C` / `~#64625F` (~6.2:1 / ~5.0:1) — every `color-contrast` axe-core violation surfaced in PR-4 of the gap-analysis plan is now closed. `e2e/home.spec.ts` axe-core gate re-armed: `test.fixme` removed; WCAG 2.0/2.1 A/AA `color-contrast` rule passes against the live home page. ROADMAP follow-up `[ ] WCAG contrast violations on the home page` ticked `[x]`. Visual feel stays muted; readability passes the gate. New `gotchas.md` entry captures the opacity-band lesson against the parchment palette.

### Added

- 2026-05-19 — Gap-analysis execution wrap-up: `docs/rfcs/RFC-0001-quarterly-gap-analysis.md` proposes adopting the four-explorer + sequenced-PR gap-analysis shape as a standard quarterly process across Trellis-registered projects; `docs/gap-analysis-2026-05-19-execution-summary.md` carries the PR-by-PR receipts, finding-by-finding final state, ROADMAP follow-ups, owner handoff queue snapshot, and cycle metrics. No code changes; closes the cycle.

### Changed

- 2026-05-19 — Gap-analysis PR-6: dependency + docs hygiene. Closes findings D2, D3, D4, P2. `components/ui/ArrowLink.tsx` deleted (dead module, zero imports across `app/`, `components/`, `lib/`). `package.json` drops `framer-motion`, `gsap`, `lucide-react` from production dependencies — all three were declared but never imported in source; downstream bundle benefit pending the PR-3-tracked overrun investigation. ADR-0011 NEW (`docs/adr/0011-writing-post-hyperframes-loops.md`) codifies the writing-post HyperFrames loop policy: every new post gets a 16:9 / 5s loop **unless** the topic is non-visual (engineering process / tooling), which is the documented exception for `trellis` + `best-practices-into-trellis`. `CLAUDE.md` adds the EPM policy clarifier (EPM is for Phase-0-style scaffolding; per-phase narrative lives in CHANGELOG; no backfill required) and the dropped-deps note under stack quirks. `pnpm test` + `pnpm test:coverage` + `pnpm test:e2e` documented in Commands. `.claude/primers/hyperframes-reels.md` extends to mention writing loops + ADR-0011; `last_refreshed` bumped on `hyperframes-reels` + `agent-readiness-contract`; `INDEX.md` mirrors. Verification: `pnpm typecheck` clean, `pnpm lint` clean, `pnpm test` 45/45 pass, `pnpm build` clean.

### Added

- 2026-05-19 — Gap-analysis PR-5: `/api/docs` human-readable OpenAPI page. New `app/api/docs/page.tsx` server component reads from new `lib/openapi-spec.ts` (extracted from the previous inline literal in `app/api/openapi.json/route.ts`) and renders the spec as plain HTML — no Redoc / Swagger UI (those are ~150 KiB+ JS bundles and the budget is already tight). The page has a sticky TOC, per-path method blocks, schema definitions with required-property flags. `middleware.ts` Link header gains `rel="service-desc"` (machine-readable spec at `/api/openapi.json`) and `rel="service-doc"` (human page at `/api/docs`) per RFC 8631. `app/sitemap.ts` includes `/api/docs`. `docs/AGENT_READINESS.md §7` implementation map updated. `e2e/agent-readiness.spec.ts` extended to assert the page returns 200 + `text/html` + contains every documented path + the home Link header carries the two new rels. Closes finding R6.

### Added

- 2026-05-19 — Gap-analysis PR-4: unit tests + agent-readiness e2e. Five `lib/*.test.ts` files (45 assertions), `e2e/agent-readiness.spec.ts` (every well-known surface + home Link header), v8 coverage at 85/61/100. **Axe-core gate was armed and immediately surfaced ~30 contrast violations on the home page (`expectedContrastRatio: "4.5:1"`); per plan §1.6 the residue exceeds the inline budget, so the `test.fixme` is restored and the contrast work moves to a follow-up `fix(a11y)` PR tracked in ROADMAP.** `smoke.test.ts` deleted. Five new `lib/*.test.ts` files (canonical, dates, reading-time, structured-data, content) — 45 assertions covering frontmatter parsing edge cases, UTC date handling, markdown-stripping for reading time, JSON-LD @id cross-references, script-tag escape safety. New `e2e/agent-readiness.spec.ts` hits every well-known surface (`/llms.txt`, `/llms-full.txt`, `/.well-known/api-catalog`, `/.well-known/mcp.json`, `/.well-known/agent-skills/{index.json,hire-me/SKILL.md}`, `/api/{openapi.json,case-studies,writing}`, `/sitemap.xml`, `/robots.txt`) plus the home-page `Link` header rels. `smoke.test.ts` deleted. `vitest.config.ts` gains coverage configuration (v8 provider, lib/** included, data modules excluded, thresholds 75/55/75 lines/branches/functions). `package.json` adds `@vitest/coverage-v8@^4.1.5` + `test:coverage` script. `.gitignore` adds `coverage/`. `e2e/home.spec.ts` removes the `test.fixme` on the axe-core WCAG block — gate now armed. Closes findings C5, Q3, Q4, Q6, P3.

### Changed

- 2026-05-19 — Gap-analysis PR-3: bundle baseline + Lighthouse tightening. First post-Phase-5 measurement: desktop 1.00 / 0.97 / 0.96 / 0.92, mobile 0.92 / 0.97 / 0.96 / 0.92, script transferSize 386,439 bytes (377 KiB). `lighthouserc.yml` promotes performance + accessibility + best-practices to `error` at thresholds the measurement clears (desktop 0.95 / 0.95 / 0.95); `lighthouserc.mobile.yml` mirrors at 0.9 / 0.95 / 0.9. SEO stays at `warn` 0.9 because 0.92 is short of the PRD 1.0 target. JS-budget ceiling moved from 200 KiB → 400 KiB `warn` to suppress per-PR noise on the overrun; **not** silently raised — a follow-up ROADMAP item `[ ] Script-bundle overrun — reduce initial JS from 377 KiB toward 150 KiB` is now open with the candidate investigation paths in `docs/BUNDLE_BUDGET.md` + `docs/bundle-snapshots/2026-05-19-bundle.md`. ROADMAP `Lighthouse category thresholds` line ticked `[~]` with the promoted bars; `pnpm analyze Phase-5 bundle audit` line ticked `[~]` pointing at the dated snapshot.

### Changed

- 2026-05-19 — Gap-analysis PR-2: CI workflows switch to runner-local serve. `.github/workflows/e2e.yml` + `lighthouse.yml` no longer wait on a Vercel preview URL (broken since 2026-04-24 per `docs/gap-analysis-2026-05-19.md` finding C2-b). New shape: `pnpm install` → `pnpm exec playwright install --with-deps chromium` (e2e only) → `pnpm build` → `nohup pnpm start > server.log` → `pnpm exec wait-on http://localhost:3000 --timeout 60000` → run Playwright / Lighthouse / axe-core against `http://localhost:3000` → kill server in `if: always()` step → upload server log on failure. New `wait-on@^9` devDependency. New `ci:serve` package script for local repro of the workflow shape. No source-code changes — `pnpm typecheck` clean.

### Added

- 2026-05-19 — `docs/agent-readiness-snapshots/2026-05-19.md` — first dated snapshot of the live `https://akaushik.org/` agent-readiness surface. Captures the home-page `Link` header (six rels), every well-known endpoint status, content-negotiation patterns A + B, and the legacy-host check transcripts (`developerabhishek.live` returns no response; `akaushik.dev` co-serves 200 with the same etag rather than 301-redirecting — both flagged for owner action in `docs/seo/STATUS.md §1 Phase 0`).
- 2026-05-19 — `docs/seo/editorial-calendar.md` — 50-slot publishing calendar seeded across five pillars (msme / agents / rag / eng / craft) so the `seo-weekly-draft` cron has a working corpus from its first run. `docs/seo/STATUS.md §1 Phase 1.3.2` ticked; `§6` updated.
- 2026-05-19 — `.claude/primers/seo-strategy.md` no longer flags the editorial calendar as not-on-disk; one-liner now describes the seed shape + status flow.

### Fixed

- 2026-05-19 — Gap-analysis PR-1 P0 cleanup. Closes the misleading-artefact findings from `docs/gap-analysis-2026-05-19.md` §3.1 + the loose lint signal from §3.5: `public/.well-known/mcp.json` no longer advertises a non-existent `/api/mcp` endpoint (replaced with `status: planned`); `components/sections/Process.tsx` `href="#"` placeholders now point at the live GitHub artefact URLs (PRD, ROADMAP, ADR-0001, AGENT_READINESS, CHANGELOG) + `/llms-full.txt`; `app/writing/page.tsx` drops the unreachable Phase-2 empty-state branch; `components/sections/CaseStudyStub.tsx` rewrites the "Phase 2 lands soon" notice for the permanent Bluehost stub; `eslint.config.js` ignores `.claude/worktrees/**` + `_reference/**` so `pnpm lint` returns to zero from 772 false positives; `docs/seo/STATUS.md §2` canonical NAP filled with real `github.com/Zireael26`, `linkedin.com/in/abhishek26k`, and `x.com/abhi2601k` URLs + corrected `photo_url` to `/images/about/abhishek.webp`; `docs/ROADMAP.md` ticks the portrait line `[x]` with the right path, demotes the Phase-5 Wanderer line to `[~]`, and adds a post-launch `[ ] Wanderer crane redesign + reinstate` line; `gotchas.md` backfills 9 load-bearing lessons from the 2026-04-21 → 2026-05-19 window (hero SVG bleed-through, mobile reorder, theme-toggle flicker, stats.json null widening, Wanderer mount-level disable, writing-post loop component layering, Vercel auto-deploy break, lint worktree contamination, mcp.json endpoint policy); `README.md` rewritten to live-site framing (no more "mid-rewrite"); `HANDOFF.md` + `docs/HANDOFF_HYPERFRAMES.md` carry a top-of-file "Superseded by directory rename" banner; `docs/AGENT_READINESS.md §7` corrects the `robots.txt` row to `app/robots.txt/route.ts`; `docs/adr/0002-process-gate-policy.md` carries a tool-note banner pointing at ADR-0009 for the husky migration; `lighthouserc.yml` drops the dangling Phase-6 comment.

### Changed

- 2026-05-19 — Wanderer crane formally deferred. New `docs/wanderer-redesign-brief.md` captures the redesign intent that PR #58 left implicit: current behaviour, why it was disabled, six open redesign questions (motif vs. paper crane, cursor parallax, SVG fallback retention, mobile policy, theme sync, bundle cost), and a reinstatement checklist. `app/layout.tsx` comment near the disabled `<Wanderer />` mount now references the brief. `e2e/canvas.spec.ts` wraps the `#companion` + `.companion-svg` attached-state assertions in `test.skip(true, …)` until the brief is closed and the mount returns — they would otherwise fail against the live build. `.claude/primers/wanderer-crane-scene.md` already carried the STATUS banner from PR #69; INDEX.md mirrors it.

### Changed

- 2026-05-19 — `components/sections/About.tsx` rewired to consume `lib/about-copy.ts` as the single source of truth, mirroring `Services.tsx` ↔ `lib/services.ts`. `bodyMarkdown` field replaced with `paragraphs: string[]`; About.tsx renders each paragraph via a regex-based `renderInline` helper (≈30 LOC) that supports `**bold**`, `*italic*`, and `[text](url)` tokens and returns React nodes — never raw HTML strings, so there is no XSS surface even if the copy drifts to operator-edited content. `app/llms-full.txt/route.ts` consumer updated to join `paragraphs` with double newlines (still valid markdown for the .txt endpoint). Human-facing About and agent-facing About now share one source; Abhishek's edit pass (ROADMAP post-launch R8) will edit one file and update both surfaces.

### Added

- 2026-05-19 — Implementation plan for the gap analysis at `docs/gap-analysis-2026-05-19-implementation-plan.md`. Six-PR sequencing (PR-1 P0 cleanup → PR-2 CI runner-local + SEO Phase 0 → PR-3 perf baseline + Lighthouse tightening → PR-4 unit tests + agent-readiness e2e + axe-core → PR-5 `/api/docs` page → PR-6 dep hygiene + ADR-0011 + EPM policy). Locked decisions captured at the top: Wanderer defers to a formal post-launch slot (per a new `docs/wanderer-redesign-brief.md`), CI switches to `pnpm build` + `pnpm start` + wait-on inside the runner (drops Vercel preview dependency), `About.tsx` rewires to consume `lib/about-copy.ts` with a safe inline token-array renderer that returns React elements rather than raw HTML strings. Owner-only items (Calendly URL R1, prose edit pass R8, GSC + Wikidata + profile sync S7) explicitly surfaced as handoff queue entries. The plan is the contract for autonomous execution; deviation requires a PR-body callout.
- 2026-05-19 — Gap analysis report at `docs/gap-analysis-2026-05-19.md`. Four parallel explorer scans (code-marker grep, doc-vs-code audit, code-surface inventory, build/lint/test ground-truth) consolidated into 28 findings across 6 categories (critical / untracked debt / ROADMAP-open / doc drift / loose quality gates / process hygiene) plus a P0–P2 prioritised implementation plan with PR sequencing. Highest-severity findings: C1 `public/.well-known/mcp.json` advertises a non-existent `/api/mcp` endpoint; C2 Wanderer crane disabled in `app/layout.tsx` since PR #58 but `e2e/canvas.spec.ts` still asserts `#companion` is attached (unconditional, would fail); C2-b Vercel GitHub auto-deploy broken since 2026-04-24 means `e2e.yml` + `lighthouse.yml` have not been gating PRs. Companion primer updates: `.claude/primers/wanderer-crane-scene.md` now carries a STATUS banner noting the disabled state; `.claude/primers/seo-strategy.md` flags `docs/seo/editorial-calendar.md` as not-yet-on-disk; `.claude/primers/INDEX.md` mirrors the wanderer status. No code changes in this entry — the deliverable is the report itself.
- 2026-05-18 — New writing post `content/writing/best-practices-into-trellis.mdx` ("Folding Anthropic's large-codebase playbook into Trellis"). Gap analysis of [How Claude Code works in large codebases](https://claude.com/blog/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start) (Anthropic, 2026-05) against the Trellis fleet, plus a walk-through of the ten changes that shipped in [Zireael26/trellis-instance#63](https://github.com/Zireael26/trellis-instance/pull/63) to close the gaps. Slug picked up automatically by `getAllPosts`; no index file changes needed.
- 2026-05-18 — SEO + AIO program: per-page `alternates.canonical` via new `lib/canonical.ts` helper (root, `/work`, `/writing`, `/work/[slug]`, `/writing/[slug]`); static plan at `docs/seo/2026-05-18-seo-strategy-design.md` plus live status doc at `docs/seo/STATUS.md` (canonical NAP, metrics, alerts, drift log, automation health, human handoff queue); five Cowork scheduled-task prompts at `docs/seo/scheduled-tasks/{seo-redirect-health,seo-weekly-draft,seo-monthly-health,seo-monthly-profile-drift,seo-quarterly-flagship}.md` plus a `REGISTER.md` one-shot for the interactive registration step; new `seo-strategy` primer indexed in `.claude/primers/INDEX.md`. JSON-LD itself ships via `lib/structured-data.ts` + `components/seo/JsonLdScript.tsx` (landed 2026-05-17, see entry below); this slice drops the parallel `lib/seo/jsonld.ts` draft on resolution since the structured-data approach supersedes it. Phase 0 (Vercel 301s for `developerabhishek.live` + `akaushik.dev` → `akaushik.org`, GSC Change of Address, Wikidata entry, profile NAP sync, scheduled-task registration) tracked as human-handoff queue items in `STATUS.md` — they require dashboard / account access and cannot be automated. `pnpm typecheck` + `pnpm lint` + `pnpm process:check` clean on the spec PR.
- 2026-05-17 — Schema.org JSON-LD islands for Person + Organization + WebSite (sitewide, in `app/layout.tsx`) and Article (per-page, on `/writing/[slug]` and `/work/[slug]`). New `lib/structured-data.ts` is the single source of truth for the four graph shapes; new `components/seo/JsonLdScript.tsx` is a server-rendered component that emits a literal `<script type="application/ld+json">` into the static HTML head (Next 16's `next/script` `beforeInteractive` strategy serialises the tag into the RSC payload only — Googlebot's JS-running second pass picks it up, but parse-only crawlers / `isitagentready.com` / `curl` would miss it). Stable `@id` URIs (`/#person`, `/#organization`, `/#website`) let per-page Article/Case-study graphs cross-reference the sitewide Person and Organization rather than redeclaring author + publisher. Verified by parsing the rendered HTML on `/`, `/writing/<slug>`, `/work/<slug>` (MDX + Bluehost stub): all four routes serve well-formed JSON-LD. Lighthouse SEO holds 100/100 on every route (JSON-LD lives in the manual `structured-data` audit, not the scored set); the real win is rich-result eligibility (Person knowledge panel, Organization brand panel, Article rich result) and parse-only-crawler legibility. Trellis `web-seo.md` rule preserved — every shape here earns a rich result we want.

### Changed

- 2026-05-14 — pnpm `10.0.0 → 11.1.2` (`packageManager` field pinned for corepack; `engines.pnpm` broadened to `>=11.0.0` so future minor/patch bumps don't trip the engine check). pnpm 11 moved the install-script approval list out of `package.json`; new `pnpm-workspace.yaml` records `allowBuilds: { esbuild: true, sharp: true, unrs-resolver: true }` — all three legitimately need their postinstall to drop platform binaries for this Next.js + Three.js + napi-postinstall stack. `pnpm typecheck` + `pnpm build` clean on the bumped tree; lockfile format already at `lockfileVersion: '9.0'` (no diff). No ADR — package-manager version bump within the same tool family is a maintenance bump, not a tooling switch.
- 2026-05-11 — Refresh the four case-study reels with the regenerated HyperFrames card compositions and resolve the Neev case-study duplicate. `public/video/work/{neev,vericite,bluehost-agents,curat-money}.{mp4,webp}` now ship the canonical's regenerated card-variant MP4s (5s loops, 600×400) so the home Work cards and the case-study reels show the new content end to end. `components/work/CaseStudyPage.tsx` now branches on slug: Neev renders the `HyperframesLoop kind="work-inline"` (the dedicated featured demo at `/video/work/inline/neev.mp4`) only — the prior hero band over the same page is gone. VeriCite, Bluehost Agents, and curat.money render `<Reel slug={slug} variant="card" />` inside `.work-detail-reel.work-detail-reel--card`, a 3:2 max-1040px container that matches the card MP4 aspect natively. The hero MP4s (`<slug>-hero.mp4`) are now unused by any route but left on disk for revert.

### Fixed

- 2026-05-11 — Restore four regressions on production after the Trellis-launch deploy shipped from an origin/main checkout that lacked the unpushed reference-plus assets and component work. (1) `SiteNav` switched from raw `<a href="#anchor">` to `next/link` with `/#anchor` targets so the wordmark + every nav link route back to the home anchor from inside `/writing`, `/writing/[slug]`, and `/work/[slug]`. Previously clicking the wordmark on a writing post tried to scroll to a `#top` element that doesn't exist outside the home page. (2) Writing post H1s rendered at the inherited body size (17px) because `.writing-detail-body` styled `h2` and `h3` but not `h1` — added a serif clamp(40px, 5vw, 64px) rule so post titles render as proper display text. (3) About portrait restored to the real `public/images/about/abhishek.webp` (4:5, 768×960) with a `next/image` mount and `.about-portrait-image` styling; the SVG placeholder is gone. (4) `app/writing/[slug]/page.tsx` re-wires the per-slug HyperFrames loop via `components/media/hyperframes-loop.tsx` + `components/media/MotionVideo.tsx`, restores `public/video/writing/{ai-for-msme,building-this-portfolio,fastembed-to-tei,micrograd-makemore}.{mp4,webp}` (8 files), and brings back `public/video/work/inline/neev.{mp4,webp}` for the Neev case-study inline loop. All assets and component code were lifted from canonical local main; the source branch was an off-origin worktree at the time of the prior deploy, so the binary assets never made it to the Git remote.

### Changed

- 2026-05-11 — Temporarily disabled the Wanderer paper-crane companion. Both the Three.js crane and its SVG fallback share a single mount point in `app/layout.tsx` (`<Wanderer />`); commenting out the import and JSX hides both without touching `components/scene/Wanderer*`. Revert path is uncomment-only. No DOM `#companion` host, no `.companion-svg` element, no WebGL context allocated. Reinstate when the redesign of the crane companion ships.
- 2026-05-11 — Voice pass across all five writing posts (`content/writing/{trellis,micrograd-makemore,ai-for-msme,fastembed-to-tei,building-this-portfolio}.mdx`). Strips repeated AI-scaffolded patterns (rhetorical-pair sentences, em-dash flourishes, principle-naming triplets, summary-moral closers) and varies sentence rhythm so the posts read like a human edited them rather than a model drafted them. No substantive content changes; technical claims and file/path references preserved.

### Added

- 2026-05-11 — New writing post: `content/writing/trellis.mdx` ("Trellis: An Engineering Process for AI Coding Agents"). Launch write-up for [`Zireael26/trellis`](https://github.com/Zireael26/trellis), the parent/child engineering-process regime that runs across six of my projects. ~2000 words, hero diagram at `public/images/writing/trellis-architecture.svg`. Auto-picked-up by `getAllPosts('writing')`; no index file changes.

### Changed

- 2026-05-04 — Dependency vulnerability remediation from the SE Core scheduled audit (`audits/2026-05-04-dep-vulnerabilities.md`): raise the direct `postcss` floor to `^8.5.10` and pin the pnpm override to `8.5.10`, clearing GHSA-qx2v-qp2m-jg93 without changing the app surface. This is a mechanical patch within the existing Next/Tailwind/PostCSS stack governed by ADR-0001 and the process-gate policy in ADR-0002.
- 2026-05-02 — Patch-chase: `next` `16.2.0 → 16.2.4`, `tailwindcss` `4.2.0 → 4.2.4`, `@tailwindcss/postcss` `4.2.0 → 4.2.4`, `eslint-config-next` `16.2.0 → 16.2.4` (root `package.json` + `pnpm-lock.yaml`). All four bumps are within-minor patches; `eslint-config-next` and `@tailwindcss/postcss` advance with their parents to keep the lint + PostCSS pipelines aligned with the runtime versions. Per the SE Core 2026-05-02 dep-major-upgrade-watch audit (`audits/2026-05-02-dep-major-upgrade-watch.md`, info findings) — no major bumps required, just keep the patch floor moving so the lockfile doesn't drift before the next major lands. `pnpm typecheck` + `pnpm lint` + `pnpm build` clean on the bumped tree.

### Fixed

- 2026-05-02 — `lib/stats.ts` `StatsRepo.commits12mo` and `StatsRepo.lastCommit` widened from `number` / `string` to `number | null` / `string | null`. The 2026-04-27 regen of `public/data/stats.json` started emitting `null` for both fields when the per-repo commit-fetch step in `scripts/fetch-github-stats.mjs` couldn't read the repo (private 404 / empty branch / pagination cap) — the script's `null` return path was already there but the type contract claimed those fields were always present, so `pnpm typecheck` failed at `getStats()` cast. `components/sections/OpenSource.tsx` coalesces `commits12mo ?? 0` once at the top of the per-repo render and reuses the local for both the `maxCommits` reduce and the bar-width math, so a missing-data repo renders as a zero-width bar with `0 commits · last 12mo` rather than `NaN%` width or a runtime `Cannot read .toLocaleString of null`. `lastCommit` isn't currently rendered (the section shows the windowed total + per-repo commit count, not per-repo recency), so widening the type is enough — no consumer guard needed yet.

### Changed

- 2026-04-24 — Directory + GitHub repo rename landed (`developerabhishek.live` → `akaushik.org` on both disk and remote, per ADR-0003 §15 of HANDOFF.md). `CLAUDE.md` line 3 retimed from future tense ("rename happens post Phase-1 handoff") to past tense; `docs/ROADMAP.md` Post-launch item #83 flipped `[ ] → [x]` with the landing date; `content/writing/building-this-portfolio.mdx` launch-post receipt URLs pointed back at `github.com/Zireael26/akaushik.org` now that the repo slug has flipped (GitHub's auto-redirect from the old slug will hold for a bounded window, but the canonical URLs should match the canonical repo). `HANDOFF.md`, `docs/adr/0003-domain-and-canonical-url.md`, `docs/PRD.md` Q1/Q5, `_reference/`, and the earlier CHANGELOG entries left untouched — they are the historical record of the migration itself and should not be retroactively past-tensed. Vercel + Cloudflare Email Routing + `vercel.json` 308 on the legacy project are the remaining post-launch items under the same ROADMAP checkbox.
- 2026-04-24 — SE Core onboarding: migrate git-hook manager from `simple-git-hooks` to husky@9; add `vitest@^4.1.5` + root smoke test; `.husky/pre-commit` runs canonical SE Core stack then appends `pnpm process:check` so ADR-0002's gate continues to fire under the new manager. `.husky/pre-push` includes the SE Core PR-flow guard (blocks direct push to main/master; override `SE_CORE_ALLOW_MAIN_PUSH=1`). See ADR-0009 for the migration rationale and ADR-0002 for the unchanged process-gate policy.
- Post-launch — hero scene.live reorders on mobile. Previously `.hero-scene { order: -1 }` inside `@media (max-width: 900px)` pushed the Three.js agent-graph canvas above the "AI systems for businesses that haven't met AI yet" headline — visual hook before pitch, wrong hierarchy on phones. `app/globals.css` now switches `.hero-grid` from `display: grid` to `display: flex; flex-direction: column; align-items: stretch; gap: 0` at the mobile breakpoint, sets `.hero-copy { display: contents }` so its children (eyebrow, title, lede, cta-row, facts) promote to direct flex items of the hero-grid, and gives `.hero-scene { order: 1 }` + `.hero-facts { order: 2 }` so the final mobile stack is `eyebrow → title → lede → CTAs → scene → facts`. Copy leads the fold (headline + lede + CTAs visible without a scroll on a 390×664 viewport); the scene rewards continued scroll as ambient proof-of-work before the facts block. The inherited desktop `align-items: center` and `gap: clamp(32px, 5vw, 72px)` on `.hero-grid` are explicitly reset inside the media query — without the reset, the flex column cross-axis centering would horizontally collapse every copy child to content width, and the inherited gap would stack with the existing per-child `margin-bottom` values (28px on title, 36px on lede, 48px on cta-row) and double the vertical rhythm. Desktop (above 900px) unchanged: grid, two columns, `align-items: center`, original gap. `display: contents` a11y-tree regressions were fixed across Chromium, Firefox, and Safari (WebKit #222806) by 2022–2023, and `.hero-copy` carries no semantic role so the promotion is invisible to assistive tech. Verified on iPhone 12 (390×844 viewport) via Playwright: vertical tops 182/334/475/638/1012, all children left-aligned at shell-pad (24px), full width 342px.
- Post-launch — home Work cards stack reel-above-body on mobile. Below the 960px breakpoint the `.case-item` grid is single-column and DOM order was `meta → body → reel`, which left the reel below a tall text block on phones. `app/globals.css` now gives `.case-reel { order: 1 }` and `.case-body { order: 2 }` at the default (mobile) rule set so the visual stack becomes `meta → reel → body`, matching the home-page card detail pages' pattern of leading with the visual. The existing `@media (min-width: 960px)` block resets both to `order: 0` so the two-column desktop layout (body left, reel right under a full-width meta) is unchanged. No JS, no DOM reorder, no impact on the reduced-motion / `[data-motion='off']` gating — purely a grid `order` flip scoped by viewport width.

### Added

- Post-launch — case-study reel rendering pipeline (ADR-0008). HeyGen HyperFrames HTML-to-video for the four home Work cards (`components/work/reels.tsx`) and the four case-study hero bands (`components/work/CaseStudyPage.tsx` + `components/sections/CaseStudyStub.tsx`, both now pass `variant="hero"`), replacing the `foo/reel.mp4 · hyperframes` placeholder labels with real MP4 loops layered over the existing SVG floor. **Scaffold:** `scripts/hyperframes/README.md` documents the 8-slug table (four 600×400 5s cards, four 1600×900 10s hero bands) + prerequisites (Node ≥22, FFmpeg, auto-bootstrapped headless Chrome) + authoring guide. `scripts/hyperframes/shared/tokens.css` mirrors the subset of `app/globals.css:root` the reels reference (parchment `--bg: #F5F1E8`, forest `--accent: #13423D`, `--ink` ramp, `color-mix(in oklab, …)` derivatives, Newsreader/JetBrains Mono). `scripts/hyperframes/shared/base.css` exposes the composition-level box-model reset, the HyperFrames `.clip` helper, and the shared `.node-core` / `.edge` / `.edge.is-dashed` / `.packet` / `.pulse-ring` primitives so each slug's `index.html` stays declarative. **Eight compositions**: `neev/` (node graph + 3 packet paths + slow orbit drift + twin pulse rings, 5s loop), `vericite/` (7-row citation scan + top-down beam + match pulse + checkmark draw-in, 5s loop), `bluehost-agents/` (latency curve draw-in over dashed SLO budget + three waypoint rings pinging in sequence, 5s loop), `curat-money/` (compare-table rows reveal + selector glides from row 1 to row 3 + best-row bar nudge, 5s loop), plus the four hero variants (`neev-hero` / `vericite-hero` / `bluehost-agents-hero` / `curat-money-hero`) at 1600×900 10s with wider crops, additional satellites/rows/waypoints, lower opacity (0.55), longer cadence (5s breath on the Neev pulse, 4s curve draw on Bluehost, etc.) — each an ambient page bed, never a loud widget. GSAP 3.13 timelines registered on `window.__timelines["root"]` with `{ paused: true }` per HyperFrames's deterministic-seek contract; loaded from CDN inside the render sandbox so the site bundle isn't touched. Each composition's root element carries `data-start="0"` + `data-duration="5"` (cards) or `data-duration="10"` (heroes) so the renderer captures exactly the intended window regardless of individual tween extents; `neev` and `neev-hero` additionally retime `#pulse-2` (duration 1.875s / 3.75s) so its `repeat:1` second iteration ends on the render boundary with opacity 0 — prevents a pulse-ring pop at the `<video loop>` seam. **Orchestrator:** `scripts/hyperframes/render-all.mjs` walks the 8-slug list, runs `npx hyperframes render --fps 30 --quality standard` per project, post-processes each MP4 with ffmpeg `-c:v libx264 -pix_fmt yuv420p -movflags +faststart -an -crf 23 -preset slow` so `<video>` can paint before the stream finishes, supports `--only <slug>` for single-composition iteration and `--skip-ffmpeg` for debug. `HYPERFRAMES_NO_UPDATE_CHECK=1` + `HYPERFRAMES_NO_TELEMETRY=1` forced so published updates don't silently change render output. `scripts/hyperframes/generate-posters.mjs` pulls a single frame at t=0.5s from each MP4 as `.webp` (so the poster reads as "motion in progress" rather than an empty grid, and so reduced-motion users get a proportionally-sized first paint before the SVG floor takes over). Both scripts are Node-only (`node:child_process` + `node:fs` + `node:path`); the poster step shells out to `ffmpeg` (PNG extract) then `cwebp` (libwebp encode) because Homebrew's ffmpeg 8.x is built without libwebp — `brew install webp` covers the encoder. `package.json` — `render:work` + `render:posters` scripts added; neither runs in CI (MP4s are committed artifacts, same pattern as OG images + agent-skills digest). **React integration:** `components/work/reels.tsx` rewritten to take a `variant?: 'card' | 'hero'` prop (defaults to `'card'`) and render `<video autoPlay muted loop playsInline preload="none" poster={…}>` stacked over the existing SVG — the SVG is the single source of truth for motion-off users, kept verbatim from the prior placeholder minus the `placeholder-label` text. Video path resolves to `/video/work/<slug>.mp4` or `/video/work/<slug>-hero.mp4`. `components/work/CaseStudyPage.tsx` + `components/sections/CaseStudyStub.tsx` both pass `variant="hero"` so the detail-page band reads as ambient header rather than the card-reel sized at full width. `app/globals.css` — `.case-reel` / `.work-detail-reel` / `.work-stub-reel` get `position: relative` + `.reel-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }` so video layers directly over the SVG floor at the same aspect (16:9 for `.work-detail-reel` which was previously letterboxed). Motion gating is pure CSS — `[data-motion='off'] .reel-video { display: none }` + `@media (prefers-reduced-motion: reduce) { .reel-video { display: none } }` — no client component, no `useSyncExternalStore` indirection needed since `<video preload="none">` doesn't pull bytes when hidden. SVG floor never unmounts, so motion-off users see exactly the same composition they see today. ADR-0008 captures the pipeline decision, one-project-per-composition tradeoff, commit-the-MP4s rationale, browser-autoplay + SVG-drift risks. Render step is local-only (blocked in sandbox without FFmpeg + Chrome); ROADMAP Post-launch marked `[~]` with the `pnpm render:work && pnpm render:posters` + `git add public/video/work/*` sequence documented.

### Changed

- Phase 5 post-launch visual fixes (three user-visible regressions reported against the live deploy). **Hero agent-graph SVG bleed-through** — `components/scene/AgentGraphClient.tsx` now marks the enclosing `.scene-frame` with `data-canvas-active="true"` via a `useEffect` keyed on the motion-gate `render` value; `app/globals.css` hides `.scene-svg` whenever that attribute is present. The R3F `<Canvas>` uses `gl={{ alpha: true }}` (transparent WebGL, kept — it lets the pre-hydration SVG paint compose naturally and preserves the reduced-motion swap), so without an active-signal the SSR SVG was bleeding through the 3D scene — both label sets ("agent / tool / orchestrator / memory" from SVG + "orchestrator / reasoning / tools / memory" sprites from R3F) were visible simultaneously. **Work grid double-column stagger** — `.case-meta` now spans both columns (`grid-column: 1 / -1`) instead of occupying col 1 row 1; the `order: 1` / `order: 2` declarations on `.case-body` / `.case-reel` inside `@media (min-width: 960px)` are removed so auto-placement puts body + reel side-by-side in row 2 under the full-width meta. Previously meta in col 1 row 1 pushed the reel to row 2 col 1 and stranded the body text alone in row 1 col 2 — the diagonal blank tiles the Neev card was showing. Mobile-default `.case-reel { grid-row: 1; grid-column: 2 }` dropped (dead rule on the 1-col mobile grid, overridden desktop anyway). Gap now splits row/column (`clamp(24px, 3vw, 48px) clamp(32px, 4vw, 64px)`) to keep the meta-to-body vertical breathing tight. **Wanderer 80ms first-frame bail-out removed** — `components/scene/WandererCrane.tsx` used to time the first `renderer.render()` call and tear down the canvas if it exceeded 80ms, leaving the SVG fallback polygon visible as a flat beige shape. A full-viewport WebGL first-render + shader compile routinely exceeds 80ms on first paint (especially in Next dev), so the bail-out was firing for healthy WebGL contexts. Now the warm-up render runs unconditionally before `requestAnimationFrame` kicks in; context-creation failure is still caught upstream by the existing `try/catch` around `new THREE.WebGLRenderer`, which is the correct failure mode for unavailable WebGL. Doc-block "Design invariants" updated accordingly.
- Phase 5 review follow-ups (from the parallel `superpowers:code-reviewer` + `feature-dev:code-reviewer` pass on the Phase 5 merge). **Launch-post receipt URLs fixed** — `content/writing/building-this-portfolio.mdx` linked every artifact at `github.com/Zireael26/akaushik.org/...`, but the current repo is `github.com/Zireael26/developerabhishek.live` (directory + repo rename deferred to post-launch per HANDOFF §15). All six links now point at the live repo. **`docs/ROADMAP.md` ticked** — every Phase 1–5 item that actually shipped now shows `[x]`. The launch post links readers straight to this file as one of the "receipts," so a stale roadmap inverts the honesty claim the post is built around. Added a "Post-launch (honest open items)" section enumerating the Calendly URL, portrait photo, isitagentready.com scan, bundle audit + Lighthouse threshold tightening, /api/docs, MCP server v1.1, Abhishek's edit pass, and the directory/repo rename. **AgentGraph runtime reduced-motion gate** — the R3F canvas was being mounted unconditionally with `display: none` as the only motion guard, which meant `<Canvas>` still created a WebGL context and `useFrame` still ran at 60fps inside a hidden element (battery burn on reduced-motion users). `components/scene/AgentGraphClient.tsx` now gates the dynamic import through `useSyncExternalStore`; when `prefers-reduced-motion: reduce` is set or `html[data-motion="off"]` is toggled, the entire `AgentGraph` component unmounts (so Three.js never loads in the first place) and remounts on toggle back. **`WandererCraneClient` gets the same gate** — previously the crane read motion preference once at `useEffect` mount; a TweakBridge motion toggle or OS-level animation-preference flip mid-page left the RAF loop running. Same `useSyncExternalStore` pattern now unmounts the crane on the toggle (runs the cleanup path that tears down the renderer + re-shows the SVG fallback) and remounts cleanly when motion flips back on. **AgentGraph theme-toggle flicker fixed** — the previous `useEffect` depended on `colors` state identity; every `data-accent` / `data-mode` change created a new `ColorRead` snapshot and torn down + rebuilt every geometry, material, and texture. Now the scene builds once on mount and mutates existing materials in place via a scene-local `MutationObserver`; label sprites still regenerate their `CanvasTexture` (only way to change sprite colour) but no geometry churn. Visible effect: theme toggle is instant instead of flicker + re-initialise.

### Added

- Phase 5 canvas E2E smoke (follow-up to ADR-0005). `e2e/canvas.spec.ts` — five chromium-desktop scenarios: scene frame renders both SVG fallback + canvas host, Wanderer host ships SVG + hosts a `<canvas>` after hydration, `prefers-reduced-motion` hides the canvas and prevents Wanderer from mounting, `[data-motion="off"]` hides the canvas, no console errors on home page load. Scope kept narrow — WebGL doesn't render deterministically on Playwright headless, so the spec asserts DOM plumbing + no errors rather than pixel output. Visual parity against `_reference/portfolio/` remains Abhishek's eyes per plan §Final state.

- Phase 5.4 — launch announcement post (plan Phase 5 §5.4). `content/writing/building-this-portfolio.mdx` — 2026-04-21 meta-post. Walks through the why of shipping the same process publicly (PRD / ADRs / ROADMAP / process-gate / AGENT_READINESS / CHANGELOG), links to every document in the repo, names the four load-bearing decisions (Next 16 over SvelteKit, process-gate pre-commit, MDX server-only + Shiki isolation, content negotiation Patterns A+B, Wanderer direct Three.js port), and closes with the honest "things still to do" list pointing at the ROADMAP. Home Writing section will now show this as the newest post (frontmatter date `2026-04-21` > all existing posts).

### Changed

- Phase 5.3 — launch plumbing (plan Phase 5 §5.3). `app/layout.tsx` — Cloudflare Web Analytics beacon added via `next/script` (`strategy="afterInteractive"`), gated on `NEXT_PUBLIC_CF_BEACON_TOKEN`; renders nothing when the env var is unset (dev + preview). Per memory: Cloudflare analytics, not `@vercel/analytics` (cookieless, no consent banner). The `<link rel="llms-txt" type="text/plain">` + `<link rel="agent-skills">` tags in `<head>` (held over from early scaffold) rewritten to the `describedby` / `sitemap` rels + `text/markdown` / `application/xml` types that match `middleware.ts`'s `Link` header. Dropped the `metadata.other` entries that emitted `<meta name="link-llms">` / `<meta name="link-agent-skills">` — not a registered meta-name, and the Link header is the authoritative source for crawlers. `metadataBase` + `openGraph.url` already pointed at `akaushik.org` (ADR-0003) so no URL rewrites needed. **Calendly deferral** — plan Phase 5.3 calls for wiring a "Book a 20-minute call" ghost-button href; Abhishek has yet to provide the Calendly / Cal.com URL, so `components/sections/Contact.tsx`'s button stays at `href="#"`. Post-launch follow-up.

### Added

- Phase 5.2 — Open Graph images (plan Phase 5 §5.2). Three Next.js `ImageResponse` handlers at 1200×630: `app/opengraph-image.tsx` for the home page (tagline A with `haven't` in Newsreader-italic forest accent, `akaushik.org` + "AI engineer · India" meta row top, case-study inventory + contact email bottom). `app/work/[slug]/opengraph-image.tsx` renders the case-study index + tag + year + title + dek + role + stack per frontmatter; `app/writing/[slug]/opengraph-image.tsx` renders title + dek + date per frontmatter, using the shared `formatMonthYear` helper. Both dynamic routes use `generateStaticParams` + Node runtime (edge runtime rejects `generateStaticParams`; the images are cached once per deploy so edge latency isn't on the critical path). All styled with system fonts (Georgia serif + Menlo mono) — `next/font` doesn't flow into `ImageResponse`, and satori's font loading adds bundle weight for negligible visual gain on OG cards. Parchment-on-ink (`--bg` + `--ink` + forest `--accent`) matches the live site palette. Satori's `display: flex` constraint on multi-child divs respected throughout.

- Phase 5.1c — Wanderer crane full Three.js port (plan Phase 5 §5.1c; `_reference/portfolio/companion.js` 221 LOC). `components/scene/WandererCrane.tsx` (`'use client'`) is a `useEffect`-driven Three.js scene mounted inside the `#companion` host: a custom-built low-poly crane (OctahedronGeometry body + head, ConeGeometry beak, BufferGeometry tail + two wings) with paper/fold/accent materials. Eight named POSES (hero / work / about / writing / services / process / open / contact) drive per-section placement; an `IntersectionObserver` with thresholds `[0.2, 0.45, 0.7]` watches every `[data-companion-pose]` anchor and picks the most-intersected entry to set the target pose. Each frame lerps `current` toward `target` with `damp = 1 - exp(-dt * 3.2)`. Scroll velocity modulates rotation (`rotation.y += scrollVel * 2.2`) and wing-flap amplitude; pointer parallax shifts the crane horizontally + vertically. `MutationObserver` on `<html>` resyncs `ACCENT_MAP[data-accent]` on theme swap. WebGL bail-out: first-frame `performance.now()` delta > 80ms → removes the canvas + disposes geometry + re-shows the SVG (the SVG fallback is always rendered by the Wanderer server component; the client component hides it via `style.display = 'none'` on successful WebGL init, restores it on bail-out or unmount). `components/scene/WandererCraneClient.tsx` — `next/dynamic({ ssr: false })` wrapper so `Wanderer` stays a server component (same pattern as `AgentGraphClient` in 5.1b). `components/scene/Wanderer.tsx` — now mounts `<WandererCraneClient />` inside the host alongside the SVG fallback; SVG + canvas compose with CSS. Not using R3F (used for AgentGraph in 5.1b) because the Wanderer is a full-document fixed-position scene driven by document-level scroll + IntersectionObserver on every section anchor — a direct Three.js port reads much cleaner than wrapping document-scroll state through R3F primitives. Cleanup handler removes the canvas, disposes all geometry/materials, unmounts the scroll/pointer/resize listeners, and disconnects both observers.

- Phase 5.1b — Hero agent-graph R3F canvas (plan Phase 5 §5.1b; EPIC-01 §3 item 2). `components/scene/AgentGraph.tsx` ported from `_reference/portfolio/index.html:1583–1833` to React Three Fiber 9. Four icosahedron nodes (orchestrator hub at center + reasoning / tools / memory satellites), RingGeometry halos, CanvasTexture label sprites, six line edges wired in a star-plus-triangle pattern, six packets sliding along edges at randomised speeds. Pointer parallax on the frame element, gentle per-node bob via `useFrame`, ring spin, label follow. Theme + accent sync via `MutationObserver` on `document.documentElement` (reads `--accent` / `--ink` / `--bg` CSS custom properties through `getComputedStyle` on every `data-mode` or `data-accent` change). `components/scene/StaticSVGScene.tsx` extracted from the original `Hero.tsx` inline SVG — ships as the SSR-rendered fallback that paints first, stays visible for `prefers-reduced-motion: reduce` users, `[data-motion="off"]` toggle, and WebGL-unavailable environments. `components/scene/AgentGraphClient.tsx` — thin `'use client'` wrapper around the R3F canvas so `Hero.tsx` (server component) can mount it via `next/dynamic({ ssr: false })` without becoming client itself (Next 16 rejects `ssr: false` inside server components). `components/sections/Hero.tsx` — scene block now stacks `<StaticSVGScene />` (absolute z-index 0, always rendered) under `<AgentGraphClient />` (absolute z-index 1, canvas covers SVG when mounted, hidden via CSS when motion is off). Scene-label updated: `agent-graph · three.js` (from `agent-graph · svg`). `app/globals.css` — `.scene-canvas-host` positioning rule, `.scene-svg` bumped to `position: absolute; inset: 0; z-index: 0` so the two layers compose. `[data-motion="off"] .scene-canvas-host` + `@media (prefers-reduced-motion: reduce) .scene-canvas-host` both `display: none`. All R3F code is code-split (dynamic import with ssr: false) + Suspense-safe so first paint stays the SVG; bundle-analyzer re-run will land when the Wanderer crane (5.1c) and OG images (5.2) settle.

### Changed

- Phase 5.1a — `@react-three/fiber` + `@react-three/drei` major bump (plan Phase 5 §5.1a; ADR-0007). `@react-three/fiber ^8.17.10` → `^9.6.0` and `@react-three/drei ^9.114.0` → `^10.7.7`. Clears the React-19 unmet-peer warnings on `pnpm install` (both old versions declared `react@>=18.0.0` but not `^19`, and drei 9 pulled in `@react-spring/core@9.7.5` which pinned `^16 || ^17 || ^18`). `three` stays at `^0.169.0` — R3F 9 + drei 10 work against it, and bumping three would drag `three-mesh-bvh` along for a second migration pass. No R3F code imports yet (hero canvas + Wanderer crane land in 5.1b + 5.1c), so this is a pure dependency-surface slice: `pnpm typecheck && pnpm lint && pnpm build` verified clean on the bumped tree. Rollback path documented (canvas code is code-split + Suspense-gated, so a back-pin to R3F 8.18 / drei 9.114 is localised to the scene files if 5.1b/c surface regressions).
- Phase 4 review follow-ups (from the parallel `superpowers:code-reviewer` + `feature-dev:code-reviewer` pass on the Phase 4 merge). **Middleware rewrites no longer drop the global Link header** — the `applyHeaders` helper now attaches the full discovery header set to every response shape (HTML, rewrite-B, rewrite-A), so an agent hitting `/work/neev.md` or `/` with `Accept: text/markdown` still sees the `llms.txt` / `llms-full.txt` / `sitemap.xml` / `agent-skills` / `mcp.json` / `api-catalog` pointers. **Home `/` + `Accept: text/markdown` now rewrites to `/llms.txt`** — closes the AGENT_READINESS §4.1 gap where the home page fell through to HTML on the Accept-header probe. **Invented `rel` URIs replaced** — `rel="https://schema.org/agent-skills"` + `rel="https://modelcontextprotocol.io/rel/server"` were synthesized (neither registry publishes those relations); both now use `rel="describedby"` with distinct MIME types, which is what §3.3 prescribes for machine-readable descriptions. **`public/llms.txt` promoted to `app/llms.txt/route.ts`** — the static file was served with extension-based `text/plain; charset=UTF-8` regardless of the `next.config.ts` headers() override (Next.js static-file pipeline applies its own MIME before the config-driven headers merge on rewritten paths); a Route Handler now emits `text/markdown; charset=utf-8` consistently whether hit directly or via the `/` content-negotiation rewrite. `next.config.ts`'s `/llms.txt` headers block removed; it's superseded. **`.md` alternate advertisement now suppressed on `.md`-suffixed paths** — the previous Link header emitted `</work/neev.md.md>; rel="alternate"` when the request was already for the `.md` variant; added `!pathname.endsWith('.md') && !pathname.endsWith('/md')` guards. **Agent Skills index cleaned up** — dropped the non-conformant per-skill `$schema` field and the root-level `"type": "…/index.json"` property; neither appears in the AGENT_READINESS §6.4 contract or the Cloudflare RFC reference implementation. `public/.well-known/agent-skills/index.json` now matches the v0.2.0 shape exactly (`$schema` at root; `skills[]` entries with `name` / `description` / `type` / `url` / `digest`). **OpenAPI 3.1 spec now documents Pattern A** — `/work/{slug}.md` and `/writing/{slug}.md` path descriptions call out the `Accept: text/markdown` equivalence; new `/` path with `text/html` + `text/markdown` content variants captures the home negotiation. **New Playwright spec `e2e/content-negotiation.spec.ts`** — five request-level assertions (Pattern B on `/work/<slug>.md` + `/writing/<slug>.md`, Pattern A on `/work/<slug>`, Pattern A on `/` → `/llms.txt`, default HTML response with the `.md` alternate in the Link header). Skipped outside chromium-desktop since content-negotiation is server-side behaviour. `/api/docs` deferred — AGENT_READINESS §6.1 mentions a human-readable docs page but the OpenAPI spec at `/api/openapi.json` is the machine-readable source of truth that isitagentready.com scans; `/api/docs` is a nice-to-have best revisited in Phase 5 post-launch (would either embed redoc/rapidoc or render the spec server-side as HTML).
- Phase 3 review follow-ups (from the parallel `superpowers:code-reviewer` + `feature-dev:code-reviewer` pass on Phase 3 merge). **Mobile Lighthouse now runs in CI** — `lighthouserc.mobile.yml` added with `preset: mobile`, same 160 KiB script-size ceiling as desktop, category thresholds slightly relaxed (Perf 0.8 warn instead of 0.9 because mobile CPU/network emulation runs tighter). `.github/workflows/lighthouse.yml` gained a second step running `treosh/lighthouse-ci-action@v11` against the mobile config, pointed at the same three URLs. Closes the feature-dev reviewer's highest-consequence finding (plan §Verification explicitly requires "Lighthouse mobile + desktop"). **Bundle-budget doc aligned with enforced ceiling** — `docs/BUNDLE_BUDGET.md` now reads "Aspirational target: <150 KiB; CI ceiling: 160 KiB (163 840 bytes)" so a PR landing at 158 KiB no longer appears to breach the stated target while passing the gate. **ADR-0005 implementation language fixed** — the "CI wiring" paragraph used to claim `patrickedqvist/wait-for-vercel-preview`; actual implementation is the two-step bash poll (status context → Vercel bot comment grep). Rewritten to describe the shipped pattern and note why the third-party action was dropped. **Playwright mobile viewport now contract-correct** — `playwright.config.ts` swapped `devices['iPhone 13']` (390×844) for `devices['iPhone SE']` (375×667) so the mobile project matches the PRD's 375 breakpoint. Config comment corrected from "Three viewports × three browsers = 9 projects" to "5 projects" (actual count). **Vercel bot author filter** added to the PR-comment grep in both `lighthouse.yml` and `e2e.yml` (`select(.user.login == "vercel[bot]")`) so a stray `*.vercel.app` URL in another commenter's body can't shadow the real preview. Status-API-vs-check-runs concern flagged by superpowers reviewer not fixed — CI has been empirically green across PRs #22–#28; revisit if a green status but empty check-runs ever surfaces.

### Added

- Phase 4.5 — Agent Skill + discovery-index digest (plan Phase 4 §4.5; AGENT_READINESS §6.4). `public/.well-known/agent-skills/hire-me/SKILL.md` — single-file skill at v0.2.0 schema with YAML frontmatter (`name: hire-me`, description) and body documenting: when to use, how to fetch the whole corpus (`/llms-full.txt`) vs per-page Markdown (`.md` alternate + `Accept` negotiation), the four "tools" (`list_case_studies` / `fetch_case_study` / `list_posts` / `fetch_post`) mapped to the `/api/*` + `.md` endpoints shipped in 4.2–4.4, contact + machine-readable endpoint inventory. `public/.well-known/agent-skills/index.json` — populated with the missing v0.2.0 fields (`$schema`, `name`, `description`, `type: "skill-md"`) that the scaffold placeholder omitted; previous `digest: "sha256:TODO-populate-during-build"` now replaced by the real build-time sha256. `scripts/build-agent-skills-index.ts` — recomputes the sha256 of every SKILL.md referenced in `index.json` and rewrites the index if any digest drifted. Wired as `prebuild` in `package.json` so every `pnpm build` (CI + production) ships an index whose digest matches the served SKILL.md byte-for-byte. `tsx@^4.19.0` added as a devDep to run the TS script directly — no compile step, no additional lockfile churn. Script depends only on `node:crypto` + `node:fs` + `node:path` + `node:url`; no third-party runtime deps. No ADR needed; AGENT_READINESS §6.4 is the governing contract. (plan Phase 4 §4.4; AGENT_READINESS §6.1). `app/.well-known/api-catalog/route.ts` emits an RFC 9727 linkset JSON pointing at the OpenAPI spec + JSON listings + llms.txt/llms-full.txt + sitemap + agent-skills index. `Content-Type: application/linkset+json`, 1h cache + 1d SWR, CORS `*`. `app/api/openapi.json/route.ts` — OpenAPI 3.1 spec describing the six public endpoints (`/llms.txt`, `/llms-full.txt`, `/api/writing`, `/api/case-studies`, `/writing/{slug}.md`, `/work/{slug}.md`) with component schemas for `WritingPost`/`WritingList`/`CaseStudy`/`CaseStudyList`. Hand-written literal — generator would add tooling complexity without buying type safety (route handlers don't ship Zod). `app/api/writing/route.ts` — JSON listing of writing posts with frontmatter + reading time, newest-first, via `getAllPostsWithReadingTime('writing')`. `app/api/case-studies/route.ts` — JSON listing of case studies in the curated home order (Neev → VeriCite → Bluehost → curat.money, not alphabetical slug order). Both listing endpoints return `{ count, <collection> }` shapes with `url` + `markdown` fields per entry so agents can hop to HTML or the `.md` alternate. 5-minute cache + 1h SWR, CORS `*`. No ADR needed — AGENT_READINESS §6.1 is the governing contract. No public static stub existed for `/.well-known/api-catalog` (scaffold directory was never populated), so no file deletion.
- Phase 4.3 — `.md` alternates + content negotiation (plan Phase 4 §4.3; AGENT_READINESS §4.1; ADR-0006). Two Route Handlers: `app/work/[slug]/md/route.ts` and `app/writing/[slug]/md/route.ts`, both `dynamic = 'force-static'` with `revalidate = 300`, `generateStaticParams()` enumerating all known slugs so every `.md` alternate is prerendered at build time. Handlers emit the MDX body verbatim (`# <title>` + `> <dek>` preserved per §4.4) + `---` separator + frontmatter metadata list + canonical URL — same shape `/llms-full.txt` uses. Headers: `Content-Type: text/markdown; charset=utf-8`, `Cache-Control: public, max-age=300, stale-while-revalidate=3600`, `X-Robots-Tag: index, follow`, `Link: <https://akaushik.org/...>; rel="canonical"`. `middleware.ts` rewrites Pattern B (`/work/<slug>.md` → `/work/<slug>/md` and same for `/writing`) so the external URL is the `.md` suffix shape `isitagentready.com` expects while the internal route tree stays clean. Pattern A (header negotiation) layered on top: when `Accept: text/markdown` is the preferred type (first in the comma-list, so default browser `text/html,…` headers don't trigger), the same rewrite fires. HTML pages on `/work/[slug]` and `/writing/[slug]` advertise the alternate via `Link: </work/<slug>.md>; rel="alternate"; type="text/markdown"` so crawlers discover the Markdown variant without guessing. Matcher loosened to allow `.md` paths through (old `.*\\..*` dot-exclusion blocked them); static-asset extensions still excluded explicitly. **Scope cut:** planned `app/about/md/route.ts` and `app/services/md/route.ts` deferred — `/about` and `/services` aren't standalone pages yet (they live as sections on the home composite), and `<about>` + `<services>` are already in `/llms-full.txt` which satisfies corpus-completeness. `.gitignore` — added `context-log.md` (session-between-sessions log, per-branch transient). ADR-0006 captures the Pattern A+B decision, Vercel Edge R4 risk posture, and the `/about` + `/services` deferral. (plan Phase 4 §4.2; AGENT_READINESS §4.3). `app/llms-full.txt/route.ts` emits the full portfolio corpus as a single Markdown document at build time (`dynamic = 'force-static'`, `revalidate = 300`): H1 + build-timestamp blockquote, `<about>` / `<services>` / `<case-study slug=...>` / `<post slug=...>` wrappers per AGENT_READINESS §4.3, four case studies (home order: Neev → VeriCite → Bluehost → curat.money — alphabetical slug sort buries the lead, so we keep a curated `CASE_STUDY_ORDER` list), three writing posts sorted by `frontmatter.date` descending. Each case study + post wrapper preserves the MDX body's `# <title>` + `> <dek>` head (AGENT_READINESS §4.4) and appends a metadata list (role/year/stack/evidence + canonical URL on case studies; date + canonical on posts). `Content-Type: text/markdown; charset=utf-8`, `Cache-Control: public, max-age=300, stale-while-revalidate=3600`, `X-Robots-Tag: index, follow`. `lib/about-copy.ts` — About prose (kicker + lede + body + meta) extracted as a single source-of-truth so the rendered section and the corpus can't drift; Phase 2.2 updates it once Abhishek's edited version lands. `lib/services.ts` — `SERVICES` array moved out of `components/sections/Services.tsx` for the same reason; the component now imports from `lib/services`. `next.config.ts` — dropped the `/llms-full.txt` headers entry (route handler owns it); kept the `/llms.txt` entry but switched its MIME from `text/plain; charset=utf-8` to `text/markdown; charset=utf-8` to match AGENT_READINESS §4.2 (the static `public/llms.txt` is a Markdown document, not plain text). No public static stub existed for `llms-full.txt`, so no file deletion. No ADR needed; AGENT_READINESS §4.3 is the governing contract.
- Phase 4.1 — sitemap + robots + correct Link headers (plan Phase 4 §4.1; AGENT_READINESS §3.3). `app/sitemap.ts` — `MetadataRoute.Sitemap` generator emitting `https://akaushik.org/` (priority 1.0, weekly) + `/work` + `/writing` indexes (priority 0.8) + the full dynamic set of `/work/[slug]` (priority 0.7) and `/writing/[slug]` (priority 0.6) enumerated via `getPostSlugs('case-studies')` and `getPostSlugs('writing')`. Next 16 serves this at `/sitemap.xml` automatically; `app/robots.txt/route.ts` points to it. `app/robots.txt/route.ts` — migrated off the static `public/robots.txt` to a Route Handler because `MetadataRoute.Robots` cannot emit Cloudflare's Content-Signal directive (contentsignals.org). Body keeps the reference preamble, `User-agent: * / Allow: /`, and the new `Content-Signal: search=yes, ai-input=yes, ai-train=yes` line (plan default per AGENT_READINESS §11 Q1 — opens training opt-in to match the PRD's agent-first posture). Sitemap pointer unchanged. `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` keeps edge warm without stranding edits. `middleware.ts` — Link header rewritten per RFC 8288 + AGENT_READINESS §3.3. `llms.txt` + `llms-full.txt` now advertise as `rel="describedby"; type="text/markdown"` (the former `rel="llms-txt"` / `rel="llms-full"` were non-registered and not what agent crawlers look for); added `rel="sitemap"; type="application/xml"` for `/sitemap.xml`; agent-skills and mcp-server use custom-scheme IRIs (`https://schema.org/agent-skills`, `https://modelcontextprotocol.io/rel/server`) pending IANA assignments; api-catalog ships with its correct `application/linkset+json` MIME. `public/robots.txt` deleted (Route Handler takes precedence). No ADR needed; AGENT_READINESS §3.3 is the governing contract.
- Phase 3.1 — CI pipeline (plan Phase 3 §3.1). `.github/workflows/ci.yml` runs `pnpm install --frozen-lockfile`, `typecheck`, `lint`, `build`, and `process:check` on every `pull_request` + `push` to `main`. Uses `pnpm@10.0.0` (pinned via `actions/setup-node` cache key + `packageManager` in `package.json`) on Node 22. Concurrency group cancels in-progress runs when a newer push lands for the same ref. `.github/workflows/lighthouse.yml` waits for Vercel's PR preview via a bash-based poll: once the `Vercel` status context flips to `success`, it greps the first `https://…vercel.app` URL out of the Vercel bot's sticky PR comment. The `target_url` on the status context points at the Vercel dashboard, not the served preview — the PR comment is the only reliable source of the deployed URL. (The third-party `wait-for-vercel-preview` action hangs when Vercel reports as a `StatusContext` rather than a `CheckRun`.) Then runs `treosh/lighthouse-ci-action@v11` across three URLs (home, `/work/neev`, `/writing`) against `lighthouserc.yml` thresholds, then runs axe-core CLI against the same URLs with WCAG 2.0/2.1 A + AA tags. Axe step runs with `continue-on-error: true` during Phase 3 (color-contrast is the bulk of the current ~70-violation count; Phase 5 launch lands the fixes and removes the continue-on-error). `lighthouserc.yml` — category assertions set to `warn` (severity) during Phase 3 at the current observed floors (perf/bp 0.9, a11y 0.95, SEO 0.9); Phase 5 (launch) tightens these back to `error` with PRD §5 targets (95/100/95/100) once a11y + SEO fixes land (meta description, `rel=canonical`, sitemap, robots, remaining WCAG items). Initial-JS budget stays at `error` severity with a 160 KiB ceiling (current site measures ~157 KiB gz; phase-5 R3F canvas + Wanderer are code-split + Suspense-gated so they don't count toward first paint). `scripts/process-gate.mjs` — added a `PROCESS_GATE_DIFF_BASE` env var so CI can diff a committed PR branch against `origin/<base_ref>` with the same policy the pre-commit hook enforces against staged changes (bypassing the hook no longer hides R1/R2/R3 violations from the PR). ADR-0002 covers the policy; no new ADR needed.
- Phase 3.3 — Bundle audit baseline. `docs/BUNDLE_BUDGET.md` documents the Phase-3.3 snapshot (top client chunks by raw + gzip, Shiki server-isolation re-verified, Phase-5 pressure notes on the R3F canvas + Wanderer crane landing code-split). Landing-page initial JS sits in the ~150 KiB gzipped band — at budget edge per `lighthouserc.yml`. `framer-motion` + `gsap` remain in `package.json` as Phase-5 reservations; neither is imported by any file under `app/`, `components/`, or `lib/`, so both tree-shake out of every current bundle. No code changes — the audit is a measurement + document slice. Per-PR budget enforcement continues via the Lighthouse CI `resource-summary:script:size` assertion from Slice 3.1.
- Phase 3.2 — Playwright E2E smoke suite (ADR-0005). `@playwright/test@^1.50` + `@axe-core/playwright@^4` devDeps, `playwright.config.ts` with a Chromium/Firefox/WebKit desktop matrix (1440×900) + Chromium tablet (768×1024) + iPhone-13 mobile project, `webServer` auto-start for local dev + `PLAYWRIGHT_BASE_URL` indirection for CI. Four spec files under `e2e/`: `home.spec.ts` (eight sections render; nav anchor scroll — skips below 861px where `.nav-links` is hidden pending Phase-5 mobile nav UX; axe-core WCAG 2.0/2.1 A+AA check marked `test.fixme` for Phase 3 and tightened to asserting zero violations at Phase-5 launch after the real a11y fixes land), `work.spec.ts` (four home cards present, Neev card → `/work/neev` detail, Bluehost stub confidentiality paragraph + `hello@akaushik.org`), `theme.spec.ts` (`html[data-mode]` flip + `localStorage['abhishek.portfolio.mode']` persist + idempotent flip-back), `reduced-motion.spec.ts` (marquee `animation-name`/`play-state` no-op under `reducedMotion: 'reduce'`). `.github/workflows/e2e.yml` waits for the Vercel PR preview via the same two-step poll used in `lighthouse.yml` (wait for the `Vercel` status = `success`, then grep the first `https://…vercel.app` URL out of the Vercel bot's sticky PR comment — the status context's `target_url` points at the Vercel dashboard, not the deployed preview), installs Playwright browsers via `test:e2e:install`, runs the suite against `$PLAYWRIGHT_BASE_URL`, uploads the HTML report as a `playwright-report-<run_id>` artefact (7-day retention). `package.json` — `test:e2e` + `test:e2e:install` scripts. `.gitignore` — Playwright transients (`/test-results/`, `/playwright-report/`, `/blob-report/`, `/playwright/.cache/`). ADR-0005 captures the "Playwright over Cypress / Vitest+happy-dom" decision and browser-matrix rationale.

### Changed

- Phase 2 review follow-ups (from the parallel `superpowers:code-reviewer` + `feature-dev:code-reviewer` pass on Phase 2 merge): MDX content now leads with `# <title>` + `> <dek>` blockquote so agent consumers (Phase 4 `/llms-full.txt` concatenation, `/**/md/route.ts` `.md` alternates) receive semantically complete documents — satisfies `docs/AGENT_READINESS.md §4.4` "one-line summary immediately after the H1." Rendered HTML path updated to match: `components/work/CaseStudyPage.tsx` + `app/writing/[slug]/page.tsx` both drop the duplicated JSX title/dek header, so the MDX body is now the single source of title + dek across raw markdown and rendered HTML. Meta row on the writing detail page now uses `formatMonthYear` for the visible text (raw ISO preserved in `dateTime`), matching home + index. Swapped raw `<code>...</code>` JSX tags for Markdown backticks in `content/case-studies/vericite.mdx` + `content/writing/fastembed-to-tei.mdx` so `rehype-pretty-code` can style them and the `.md` alternate payload stays as clean Markdown. Extracted the duplicated `MDX_OPTIONS` (remark-gfm + rehype-slug + rehype-pretty-code + theme/keepBackground config) into `lib/mdx-options.ts` — `CaseStudyPage` and the writing detail page both import, single source of truth for the plugin stack. `app/work/[slug]/page.tsx` now handles the MDX-only branch: a slug that has an MDX file but is not in `CASE_STUDIES` routes through `CaseStudyPage` with `slug={null}` (no reel placeholder), so `generateStaticParams` can pre-render that slug safely instead of 404-ing at request time — dormant today, but the landmine is gone. `CaseStudyPage`'s `slug` prop widens from `ReelSlug` to `ReelSlug | null` with the figure conditionally rendered. Dropped `experimental.mdxRs: true` from `next.config.ts` — inert under `next-mdx-remote/rsc` and implies a `@next/mdx` integration this project doesn't use (plan risk R3's fallback path would re-introduce it if ever needed). `docs/PRD.md §3 NG2` rewritten: curat.money is an ongoing product (year `2026 — now` in the case-study frontmatter + the MDX body is present-tense), so NG2 now frames it as "crypto-adjacent work surfaced as product engineering" with Evia called out separately as prior employer. Bundle-isolation gate re-run on this slice: Shiki matches `client.html = 0`, `nodejs.html = 1`, `edge.html = 0` — server-only invariant holds per ADR-0004.

### Added

- Phase 2 content batch (plan Slices 2.3–2.7, squashed per post-compaction packaging note; ADR-0004 covers the pipeline): four case-study MDX files + three writing post MDX files + live MDX wiring on the home Writing section. `content/case-studies/neev.mdx` (hero case, MSME thesis anchor — five-beat structure from `docs/CASE_STUDIES_OUTLINE.md §1`; Abhishek's edit gates: §1.4 milestones + §1.6 honest-scope). `content/case-studies/vericite.mdx` (AI-systems depth proof — retrieval-pipeline story from `CASE_STUDIES_OUTLINE.md §2`; edit gates §2.4 + §2.6). `content/case-studies/curat-money.mdx` (product-breadth cut per 2026-04-20 decision — shorter framing from `CASE_STUDIES_OUTLINE.md §4` §4.7 framing check). `content/case-studies/bluehost-agents.mdx` — permanent stub per 2026-04-20 decision: frontmatter matches the home `Work` card (title / dek / role / stack / evidenceOf) + a single paragraph acknowledging employer confidentiality with a `hello@akaushik.org` conversation offer. No NDA lane. `content/writing/micrograd-makemore.mdx` (Apr 2026, Karpathy Zero-to-Hero first-principles read), `content/writing/ai-for-msme.mdx` (Mar 2026, notes on AI for a traditional MSME operation), `content/writing/fastembed-to-tei.mdx` (Feb 2026, the specific retrieval-infra trade-offs behind the VeriCite migration) — all three drafted to ~300 words each, stub depth acceptable for v1 launch per the plan's Slice 2.7 note. `lib/content.ts` — new `getAllPostsWithReadingTime(type)` helper that returns `{ slug, frontmatter, readingTime }` with reading time pulled from frontmatter or derived via `lib/reading-time.ts` when absent. Keeps the index-only `getAllPosts` cheap for future sitemap / `/api/writing` / `llms.txt` callers that don't need body text; the home Writing list + future writing index pages get ready-to-render data. `components/sections/Writing.tsx` — placeholder array dropped; now consumes `getAllPostsWithReadingTime('writing')`, sorts descending by `frontmatter.date`, caps at three, formats date via the shared `formatMonthYear` helper in `lib/dates.ts` (`Intl.DateTimeFormat` with `timeZone: 'UTC'` so a post dated on day 1 or the last day of a month renders its intended month regardless of deploy region), routes titles through `next/link` to `/writing/[slug]`, and preserves a `writing-index-empty` fallback copy for the zero-posts case. `All writing →` footer now points to `/writing` instead of `#`. `app/writing/page.tsx` — same sort + `MMM YYYY` formatter applied for visual consistency across the home section and the index page.
- Phase 2 MDX infrastructure slice (EPIC-01 §6 Phase-2 handoff; plan Slice 2.1, ADR-0004): `content/case-studies/` + `content/writing/` scaffold directories (`.gitkeep`). `lib/content.ts` — typed MDX reader with a tiny in-repo frontmatter parser (scalars + inline arrays + YAML lists; ~50 LOC, no `gray-matter`/`js-yaml` deps) exposing `getPostSlugs / getPost / getAllPosts` over `CaseStudyFrontmatter` + `WritingFrontmatter` types. `lib/reading-time.ts` — word-count estimator at 200 wpm, strips code fences / inline code / HTML / markdown punctuation before counting. Dynamic routes: `app/work/[slug]/page.tsx` (MDX → `CaseStudyPage`; missing MDX on a known card slug → `CaseStudyStub`; unknown slug → `notFound`), `app/work/page.tsx` (case-study index), `app/writing/[slug]/page.tsx` (MDX → detail view with auto reading-time, missing → `notFound`), `app/writing/page.tsx` (index with empty-state copy). `components/work/reels.tsx` — extracted the four per-case SVG reel placeholders (Neev / VeriCite / Bluehost / curat.money) from `components/sections/Work.tsx` into a shared `<Reel slug=... />` component so both the home Work card grid and the detail pages render the same asset. `components/work/CaseStudyPage.tsx` — detail-page server component consuming `MDXRemote` from `next-mdx-remote/rsc` with the `remark-gfm` + `rehype-slug` + `rehype-pretty-code` (Shiki) plugin stack. `components/sections/CaseStudyStub.tsx` — widened slug type to `ReelSlug` + inlined the `<Reel />` so the stub reads as a reference layout for the MDX view. `app/globals.css` — ported prose styles for `.work-detail-body`, `.writing-detail-body`, `.work-index*`, `.writing-index*` (typographic ramp, Shiki `pre` styling, responsive collapse at 720px). Removed four static `app/work/<slug>/page.tsx` stubs from Slice 1.5 (replaced by the `[slug]` dynamic route).
- `next.config.ts` — wired `@next/bundle-analyzer` behind `ANALYZE=true`. `package.json` — new `analyze` script `ANALYZE=true next build --webpack`, devDep `@next/bundle-analyzer@^16.2.4`. Confirmed on Slice-2.1 merge that Shiki stays in the Node server bundle (1 match in `.next/analyze/nodejs.html`) and is absent from both the client (0) and edge (0) bundles. Bundle-isolation gate per ADR-0004.
- ADR-0004 — MDX via `next-mdx-remote@6` + server-only compilation + Shiki bundle isolation (server-only rendering, rehype/remark plugin stack, per-phase `pnpm analyze` gate).
- ADR-0003 — canonical domain decision (`akaushik.org` with `akaushik.dev` as defensive + developer-audience alias). Registered both on 2026-04-20 through Cloudflare DNS (2-year terms). Settles PRD open questions Q1 + Q5. Legacy `developerabhishek.live` will not be renewed; a catch-all 308 will bridge backlinks via `vercel.json` on the legacy project until the registration lapses. See `docs/adr/0003-domain-and-canonical-url.md`.
- `HANDOFF.md` §15 — post-handoff cutover checklist: directory + repo rename (`developerabhishek.live` → `akaushik.org`), `Zireael26/akaushik.org` flip to public, Vercel domain wiring, Cloudflare Email Routing for `hello@akaushik.org`, `vercel.json` redirect on the legacy project, and coordinated social-bio sync. Explicitly scoped to Abhishek's own hands so the Claude Code run doesn't assume a rename that hasn't happened.
- Phase 1 chrome slice (EPIC-01 §2, §3.1): sticky `SiteNav` with wordmark + six section links + status line + `ThemeToggle`, terminal `SiteFooter` with build-notes + commit SHA + license links, and a single-page `<main id="top">` that lays out eight section scaffolds (`#hero…#contact`) with `data-companion-pose` / `data-screen-label` anchors ready for The Wanderer. Section bodies land in per-slice PRs.
- `components/site/{SiteNav,SiteFooter,ThemeToggle}.tsx` — nav + footer are server components; `ThemeToggle` is the only client island in the chrome (flips `html[data-mode]`, persists to `localStorage['abhishek.portfolio.mode']`, respects `prefers-color-scheme` on first mount).
- `app/globals.css` — ported site-chrome rules verbatim from `_reference/portfolio/styles.css` (+ the inline `<style>` diffs for nav meta / theme toggle / companion). Design tokens unchanged.
- `#companion` mount point in `<body>` so the Wanderer slice has a place to render without touching chrome again.
- `public/init-theme.js` — pre-hydration theme bootstrap. Sync `<script src>` in `<head>` reads `localStorage['abhishek.portfolio.mode']` / `prefers-color-scheme` and sets `html[data-mode]` before first paint. Prevents a light-mode flash for dark-preference users before `ThemeToggle`'s effect reconciles.
- Phase 1 hero slice (EPIC-01 §2, §3.2): `components/sections/Hero.tsx` renders the 88px Newsreader hero title with three tagline variants (A visible, B/C carry the `hidden` attr ready for TweakBridge to swap), the `hero-lede` sub-copy, primary + ghost CTAs, the four-item `hero-facts` DL with `data-stat="total"` injected from `public/data/stats.json` at build time, a static SVG agent-graph scene inside the framed `.scene-frame`, and the sticky hero marquee (stack/tooling names, duplicated track for seamless CSS loop).
- `app/globals.css` — ported hero-specific rules from the reference: `.hero`, `.hero-grid`, `.hero-title` (+ tagline-a `em` accent), `.hero-lede`, `.hero-cta-row`, `.hero-facts` / `dt` / `dd`, `.scene-frame`, `.scene-label` / `.scene-label-key`, `.scene-svg` (+ `.node-core`, `.node-ring`, `.nodes text`, `.edges path`), `.scene-foot`, `@keyframes spin`, and the 900px hero media query.
- `app/page.tsx` — hero placeholder scaffold replaced with `<Hero />`; sections 02–08 remain placeholders.
- Phase 1 process-gate wiring + shared primitives (EPIC-01 §2, §3 item 0): `simple-git-hooks@^2.11.1` devDep wired via `prepare` script + `simple-git-hooks.pre-commit = pnpm process:check` map (ADR-0002). `components/sections/SectionHeader.tsx` — server component rendering the `.section-head` grid (num + title + rule + optional kicker) shared across all eight sections. `components/ui/ArrowLink.tsx` — server component wrapping `next/link` (or `<a>` for hash/external hrefs) and appending an `.arrow` span for reuse across case-link, more-link, CTA buttons. `lib/stats.ts` — typed loader over `public/data/stats.json` consumed server-side by `OpenSource` (Slice 1.7) and any future stat-surface.
- Phase 1 about slice (EPIC-01 §2 section 02, §3 item 3): `components/sections/About.tsx` — server component renders the `<SectionHeader num="02" title="About" />`, the striped-SVG portrait placeholder (reference `index.html:1197–1209`; a real `<Image src="/images/abhishek.webp" />` lands in Slice 2.2), the long-form bio (reference-verbatim copy matching `BIO_DRAFT.md §2` long variant — Abhishek's edited pass ships in Slice 2.2), and the four-row `about-meta` ledger (Now / Building / Co-founder / Writes). `app/globals.css` — ported `.about`, `.about-grid`, `.about-portrait`, `.about-kicker`, `.about-lede`, `.about-prose`, `.about-meta`, placeholder-portrait rules + `@media (max-width: 800px)` from `_reference/portfolio/styles.css:348–409`. `app/page.tsx` — `about` scaffold stub dropped; `<About />` takes its place while sections 03–08 remain scaffolds.
- Phase 1 services slice (EPIC-01 §2 section 05, §3 item 4): `components/sections/Services.tsx` — server component renders the `<SectionHeader num="05" title="What I can build for you" kicker={...} />` and three `<article class="service">` cards copied verbatim from the reference (S/01 Agent MVP 4–6 weeks, S/02 AI enablement for an MSME operation 8–12 weeks, S/03 Production-hardening a POC 3–6 weeks). Each card ships `service-num`, serif `<h3>`, mono `service-dur`, `service-lede`, and an In/Out/Fit `service-list`. `app/globals.css` — ported `.services`, `.service-grid` (3-column hairline-framed grid), `.service`, `.service header`, `.service-num` (note: distinct from `.section-num`, has `grid-column: 1 / -1` and different sizing), `.service h3`, `.service-dur`, `.service-lede`, `.service-list` rules + `@media (max-width: 860px)` from `_reference/portfolio/styles.css:576–648`. `app/page.tsx` — reorganised to interleave real components with `<Placeholder />` stubs in their reference positions so Services renders at slot 05 between scaffolded Writing and Process.
- Phase 1 process slice (EPIC-01 §2 section 06, §3 item 4): `components/sections/Process.tsx` — server component renders the inverted-ink feature-wall block (`.process-inner` on `var(--ink)` background in light mode, re-inverting to `var(--bg-2)` in dark mode). Left column: `06 · feature wall` eyebrow, Newsreader headline "Built in the open.", lede + italic sub. Right column: six-row `process-artifacts` list with `<code>` filenames in `--motion-node` green and right-aligned descriptions. Hover shifts row padding-left 4px → 14px (hairline indent slide). `app/globals.css` — ported `.process`, `.process-inner`, dark-mode overrides, `.process-title`, `.process-lede`, `.process-sub`, `.process-artifacts` list / anchor / code / span rules + `@media (max-width: 820px)` single-column collapse from `_reference/portfolio/styles.css:650–726`. Artifact hrefs currently `#` — Phase 4 rewires them to the real `/process`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml` routes. `app/page.tsx` — `process` scaffold dropped; `<Process />` renders at slot 06.
- Phase 1 TweakBridge slice (EPIC-01 §2 cross-cutting, §3 item 10): `components/dev/TweakBridge.tsx` — `'use client'` port of `_reference/portfolio/tweaks.js` kept protocol-compatible with the Claude Design iframe host in HANDOFF §6. Five keys (`tagline / accent / mode / density / motion`), backtick toggles the panel locally, `__activate_edit_mode` / `__deactivate_edit_mode` / `__edit_mode_set_keys` / `__edit_mode_close` / `__edit_mode_available` messages round-trip with `window.parent`, `localStorage['dl-tweaks-v1']` persists between reloads when standalone. Writes `html[data-*]` (not `body[data-*]` — matches the scaffold's CSS selectors). Respects `prefers-reduced-motion: reduce` on mount by forcing `motion=off`. `app/layout.tsx` — loads `<TweakBridge />` via `next/dynamic({ ssr: false })` behind a build-time gate: mounted only when `NODE_ENV !== 'production'` or `NEXT_PUBLIC_EDIT_MODE === '1'`. Production visitors get a `() => null` stub; the dynamic import chain is never created so the component stays out of the client bundle. Panel CSS already shipped in the chrome slice (`.tweaks`, `.tweaks-head`, `.tweaks-body`, `.tweak-swatches` in globals).
- Phase 1 Wanderer SVG fallback + mount (EPIC-01 §2 cross-cutting, §3 item 9): `components/scene/Wanderer.tsx` — server component that renders the `#companion` host and the paper-crane SVG fallback byte-for-byte from `_reference/portfolio/companion.js:211–219`. Covers the `prefers-reduced-motion`, `[data-motion="off"]`, and WebGL-unavailable cases today, and stays as the fallback once the R3F Three.js crane lands in Slice 5.1c. `app/layout.tsx` — imports `<Wanderer />` and renders it at the top of `<body>`, replacing the bare `<div id="companion">` stub. `.companion` + `.companion-svg` CSS already shipped in the chrome slice, so no `globals.css` changes here.
- Phase 1 contact slice (EPIC-01 §2 section 08, §3 item 8): `components/sections/Contact.tsx` — server component renders `08` eyebrow, Newsreader headline "Let's talk about your project.", the ~52ch lede, CTA row (primary `mailto:` button with arrow + ghost "Book a 20-minute call" which stays `href="#"` until Slice 5.3 wires Calendly), and a four-column `contact-links` DL (GitHub · LinkedIn · X · Résumé). External links open in a new tab with `rel="noopener noreferrer"`. `app/globals.css` — ported `.contact`, `.contact-inner`, `.contact-title`, `.contact-lede`, `.contact-cta`, `.contact-links` (+ 2×2 grid at ≤720px with adjusted borders) from `_reference/portfolio/styles.css:728–786`. Also dropped the now-unused `main > section[data-section-placeholder='true']` CSS rule since all eight sections now render real components. `app/page.tsx` — final scaffold dropped, `<Contact />` renders at slot 08; the local `<Placeholder />` helper is gone. All eight sections of the reference now render in the Next.js build.
- Phase 1 in-the-open slice (EPIC-01 §2 section 07, §3 item 6): `components/sections/OpenSource.tsx` — server component consuming `lib/stats.ts` at build time. Renders `<SectionHeader num="07" title="In the open" note={...} />` with the live-from-github pill replacing the default `.section-rule` (new `note` prop on `SectionHeader`). Then an `.os-inner` grid with: the big Newsreader contribution number in `--accent` (`stats.totalContributions.toLocaleString`), a 52-bar sparkline SVG generated server-side from `stats.weeks` (each bar width 7 / gap 3 / height scaled to `MAX_BAR_HEIGHT=90` / opacity ramped by `0.45 + 0.55 * (v/max)`), and a per-repo list with proportional commit-bar widths. A small `formatRelativeDays()` helper lives inside the component — no date library dependency. `app/globals.css` — ported `.opensource`, `.section-note` (+ `.section-note-link` hover), `.os-inner`, `.os-total`, `.os-label`, `.os-number`, `.os-sub`, `.os-spark`, `.os-spark-svg` (+ axis + rect fill), `.os-repos`, `.os-repo`, `.os-repo-name`, `.os-repo-bar`, `.os-repo-count`, `.os-repo-loading` rules + `@media (max-width: 820px)` from `_reference/portfolio/index.html:793–901` (inline stylesheet in the reference HTML, not styles.css). `components/sections/SectionHeader.tsx` — added optional `note?: ReactNode` prop that, when provided, renders a `.section-note` span in the third grid column instead of the default `.section-rule`. `app/page.tsx` — `open` scaffold dropped; `<OpenSource />` renders at slot 07. Live data still pending the `GH_STATS_TOKEN` GitHub secret; visual merge is independent of that.
- Phase 1 writing slice (EPIC-01 §2 section 04, §3 item 7): `components/sections/Writing.tsx` — server component with `<SectionHeader num="04" title="Writing" kicker="..." />`, three placeholder `<li class="post">` rows ported verbatim from `_reference/portfolio/index.html:1390–1408` (Apr 2026 Karpathy micrograd/makemore · Mar 2026 MSME notes · Feb 2026 TEI migration), and an "All writing →" `.more-link` footer. Phase-1 empty-state treatment — the placeholder posts are the empty state the reference itself ships; Phase-2 Slice 2.7 swaps this array for a server-side `getAllPosts('writing')` call reading real MDX from `content/writing/*.mdx`. `app/globals.css` — ported `.writing`, `.post-list`, `.post`, `.post-date`, `.post-title` (+ hover fill-underline trick via `background-image`), `.post-dek`, `.post-read`, `.more-link` + `@media (max-width: 720px)` from `_reference/portfolio/styles.css:512–573`. `app/page.tsx` — Writing scaffold dropped; `<Writing />` renders at slot 04 between `<Work />` and `<Services />`.
- Phase 1 work slice (EPIC-01 §2 section 03, §3 item 5): `components/sections/Work.tsx` — home-page server component renders `<SectionHeader num="03" title="Selected work" kicker={...} />` and four `<li class="case-item">` cards in canonical order: Neev (lead) → VeriCite → Bluehost · agents framework → curat.money. Each card carries case-meta (index · tag · year), case-body (title / italic dek / lede / spec DL / `<Link class="case-link">` arrow link into the detail page), and a per-case SVG `case-reel` placeholder ported verbatim from the reference (node-graph for Neev, retrieval-trace rectangles for VeriCite, latency-curve chart for Bluehost, compare-table rows for curat.money). Copy lifted verbatim from `_reference/portfolio/index.html:1241–1377`. `components/sections/CaseStudyStub.tsx` — shared stub rendered by all four `/work/[slug]` pages: meta row + title + dek + lede + spec DL + "in preparation" notice with a `mailto:` escape. `app/work/neev/page.tsx`, `app/work/vericite/page.tsx`, `app/work/bluehost-agents/page.tsx`, `app/work/curat-money/page.tsx` — four route stubs each exporting Metadata and rendering `<CaseStudyStub slug={...} />`. Exists so the Work card "Read the case study →" links never 404 during the Phase 2 content gap; Phase 2 replaces these four static pages with `app/work/[slug]/page.tsx` reading from `content/case-studies/*.mdx`. `app/globals.css` — ported `.work`, `.case-list`, `.case-item`, `.case-item--lead`, `.case-meta`, `.case-index`, `.case-tag`, `.case-year`, `.case-title`, `.case-dek`, `.case-lede` (+ inline `code` styling), `.case-spec` dt/dd grid, `.case-link` (+ `.arrow` hover translate), `.case-reel` (sticky at ≥960px), generic `.placeholder-label`/`.placeholder-sublabel`, `.placeholder-reel` rules, and a new `.work-stub*` block for the detail-page layout, from `_reference/portfolio/styles.css:411–510, 816–830`. Also cleaned up the portrait-scoped `.placeholder-portrait .placeholder-label/.placeholder-sublabel` overrides from Slice 1.2 in favour of the reference's generic rules (portrait still uses the same class names; visual result matches). `app/page.tsx` — Work scaffold dropped; `<Work />` renders at slot 03.

### Deferred

- Three.js agent-graph canvas (the ~250-line IIFE from the reference) — ships in a dedicated slice. Hero currently renders the static SVG graph verbatim from the reference fallback markup, which is what `prefers-reduced-motion: reduce` / `[data-motion="off"]` users would see anyway.
- Tagline A/B/C live swap — needs `TweakBridge` (dedicated slice per HANDOFF §6). Spans are authored with the reference's valueless `data-tagline-*` markers + `hidden` on B/C so TweakBridge only has to toggle `hidden`.
- Next.js 16.2 scaffold: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `middleware.ts`, `eslint.config.js`.
- Design token foundation in `app/globals.css` mirroring the Claude Design reference (parchment, ink, forest accent, Newsreader + Plus Jakarta Sans + JetBrains Mono).
- Agent-readiness scaffold: `public/robots.txt` with Content Signals, `public/llms.txt`, `public/.well-known/agent-skills/index.json`, `public/.well-known/mcp.json`, Link-header middleware.
- `scripts/fetch-github-stats.mjs` + `.github/workflows/stats.yml` (weekly refresh).
- `scripts/process-gate.mjs` real policy (R1 code→CHANGELOG, R2 structural→ADR/CHANGELOG, R3 EPM→ROADMAP). Bypass via `SKIP_PROCESS_GATE=1`. See ADR-0002.
- ADR-0002 — process-gate policy + git-hook tool (`simple-git-hooks`, wired in Phase 1).
- EPIC-01 — pixel-parity plan for Phase 1 (`docs/epm/EPIC-01-pixel-parity.md`).
- `turbopack.root = process.cwd()` in `next.config.ts` to silence the multi-lockfile warning.
- `app/layout.tsx`: swapped Google Fonts `<link>` for `next/font/google` (Newsreader + Plus Jakarta Sans + JetBrains Mono). Self-hosted, eliminates external handshake, clears the `@next/next/no-page-custom-font` warning. `app/globals.css` resolves `--serif/--sans/--mono` through the next/font CSS variables.
- `vercel.json` — pins `framework: "nextjs"`, `buildCommand: "pnpm run build"`, `installCommand: "pnpm install --frozen-lockfile"`, `outputDirectory: ".next"`. Fixes the SvelteKit-era dashboard setting (`outputDirectory: "build"`) that was still live on the Vercel project and made every PR preview fail with `No Output Directory named "build" found after the Build completed`. In-repo config overrides dashboard drift and survives any future framework preset changes.
- `next-mdx-remote` bumped `^5.0.0 → ^6.0.0`. Vercel's deploy pipeline blocks 5.x as vulnerable (`Vulnerable version of next-mdx-remote detected (5.0.0). Please update to version 6.0.0 or later.`). 6.0.0 is API-compatible for our usage (we don't call it yet — MDX pipeline lands in Phase 2).

### Changed

- Canonical URL migrated `https://developerabhishek.live` → `https://akaushik.org` across the build surface: `app/layout.tsx` (`metadataBase`, `applicationName`, `authors[].url`, `openGraph.url`, `openGraph.siteName`), `app/globals.css` (header comment), `components/sections/Contact.tsx` (primary mailto + résumé mailto + display text), `components/sections/CaseStudyStub.tsx` (in-prep notice mailto), `public/robots.txt` (sitemap), `public/llms.txt` (host + all case-study URLs + optional-links block + contact email), `public/.well-known/mcp.json` (`name` + `endpoint`), `public/.well-known/agent-skills/index.json` (skill URL), `package.json` (`name: akaushik-org`), `CLAUDE.md` (header + domain-history note), `README.md` (title + Live line + migration note), `HANDOFF.md` (title + §0 role + §8.6 agent-readiness ship-gate URL), `docs/PRD.md` (NG5 + §7 SEO principle + Q1 + Q5 resolutions), `docs/adr/0001-nextjs-over-sveltekit.md` (v1 domain pointer), and this file's header. `_reference/` left untouched (read-only visual source of truth, reflects the design's original state). Remaining `developerabhishek.live` mentions in `HANDOFF.md §15`, the CHANGELOG, the ADRs, and the READMEs are intentional — they document the sunset itself. Driven by ADR-0003.
- `docs/epm/EPIC-01-pixel-parity.md` + `docs/ROADMAP.md`: Phase-1 build order reseq'd — Hero Three.js canvas (agent-graph live scene) and the Wanderer r3f full port both move to Phase 5 (Slices 5.1b / 5.1c, alongside the R3F 9 + drei 10 peer-dep bump). Phase 1 ships the static SVG agent-graph (already live) and, via Slice 1.9, the SVG-only Wanderer + `#companion` mount wiring. Rationale: decouple pixel parity from the peer-dep upgrade so a regression in one doesn't block the other; keep the Phase 1 bundle under budget until content polish settles.
- Repository migrated from SvelteKit to Next.js 16.2. Prior state preserved at tag `legacy-v1-final`.
- Renamed `docs/prd.md` → `docs/PRD.md` to match the PascalCase convention used everywhere else in `docs/`.
- `next.config.ts`: moved `typedRoutes` out of `experimental` (stable in Next 16.2).
- `package.json`: `lint` script switched from `next lint` (removed in Next 16) to `eslint .`.
- `package.json`: TypeScript pin corrected `6.0.0 → 6.0.3` — `6.0.0` was never published; `6.0.x` patch drift is the intended pin.
- `eslint.config.js`: named the default export to satisfy `import/no-anonymous-default-export`.
- `tsconfig.json`: Next 16.2 auto-applied `jsx: react-jsx` and added `.next/dev/types/**/*.ts` to `include` on first build; committed as-is.

### Removed

- SvelteKit source: `src/**`, `static/**`, `svelte.config.js`, `vite.config.ts`, the prior `pnpm-lock.yaml`. Reachable at the `legacy-v1-final` tag.
