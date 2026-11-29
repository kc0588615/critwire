---
status: active
mode: orca-mission
run: run_73e34d4b631d
release: deploy
brief: /srv/critter-ai/agent-state/missions/briefs/2026-11-28-critwire-learn-redesign.md
state: /srv/critter-ai/agent-state/orca/critwire-learn-redesign/
branch: kc0588615/learn-redesign
base: origin/main c3c7b2b
---

# critwire Learn redesign (Orca mission)

## Brief

### Goal

critwire Learn (`/learn/`) gets the friendly, education-themed look the home page got in `critwire-web-modernize` (PR #22), built with the same modern-web care. Its lessons get clearer where a newcomer would get stuck. Danby is toured through the course one group of lessons at a time, and the result is live.

When it's done:

1. **The look:** every Learn page shares one design family with the home page, adapted to a course:
   - the map, the track pages, setup, the three schema pages, the playground, all 33 lessons, and the `/learn/data/` page;
   - the same font (Atkinson Hyperlegible Next, committed in `site/fonts/`), the same greens, and the specimen-tag motif where it fits.

   Editors, query results, exercises, diagrams, maps and charts belong to it. Light and dark are both designed, and the 375 px phone layout is first-class.
2. **Modern web, as on the home page:**
   - landmarks, keyboard focus, and axe clean in light and dark at 1280 and 375 px;
   - copy buttons on code samples, and a lesson index that follows the reader where it helps;
   - 200% text without sideways scrolling, `prefers-reduced-motion` honored, and forced-colors fallbacks.

   Each choice is backed by a modern-web-guidance guide, logged in the plan with its quote.
3. **Clearer lessons:** for each track, a newcomer's read finds the spots that are hard to follow, such as an undefined term, a jump in steps, a missing "why", or an exercise that doesn't say what success looks like. They get fixed in the lesson's prose, by the copy rules and the test rules below. Blocks and their results change only to fix a real error, the 004 way.
4. **The tours:** at each stop in `## Gates`, Danby gets a tour of that group (Notes, "Tours"), previews it, and answers.
5. **Live:** merged after Danby approves the final preview, deployed with `deploy critwire`, and the release smoke passes.

### Why

Danby wants Learn, the part of critwire built for learners, to feel as friendly as its new front page. He also wants to learn the course himself as it's improved, a track at a time. This is the first Orca mission: the pipeline runs in Orca with him in the loop instead of overnight. Its Summary should say how that went.

### Gates

Ten stops:

1. `design`: after Revision. Danby sees:
   - the visual direction and its mocks (Notes, "Design"): the map, f3 (an editor running a block), g7 (a diagram and maps) and the playground, at 1280 and 375, light and dark;
   - the build plan, and how the lessons will be read for clarity.
2. `after shared layer: tour of how the course works`: every Learn page in the new look, with the shared pages in focus (map, tracks, setup, schema pages, playground, `/learn/data/`). The tour covers what the course is, how its labs work (browser, PostGIS, Python, Power BI), and where to start.
3. `after foundations: tour of Foundations (f1–f4)`
4. `after database-architecture: tour of Database architecture (d1–d6)`
5. `after gis-in-sql: tour of GIS in SQL (g1–g7)`
6. `after spatial-statistics: tour of Spatial statistics (s1–s6)`
7. `after etl: tour of ETL (e1–e5)`
8. `after power-bi: tour of Power BI (p1–p4)`
9. `after capstone: tour of the Capstone (c1)`
10. `preview`: the whole course, after the final reviews, before release.

### Scope

In:

- **Learn's sources:**
  - `site/learn/` (`layout.html`, `pages/*.html`, `modules/*.html`, `data/index.html`, `src/**` including `learn.css`, `diagrams/`);
  - `site/style.css`, which only Learn and `/learn/data/` inline; the home page uses `site/docs.css`;
  - `curriculum.json`, for title and question wording only (never ids, prereqs or state), with 004 §2 and `scripts/learn/course.test.ts` in the same commit.
- **The build code that renders Learn:** `scripts/build/learn/**` and `scripts/build/html.ts`.
- **Tests:** Learn's tests (including `e2e/qa-fixes.ts` rows, under the test rules below), and new e2e specs for Learn.
- **Assets:** reuse the font in `site/fonts/` as it is. New assets go where the build serves them. `dist/learn/assets/` takes only hashed `.js` and `.css`.
- **Block and result changes,** only the 004 way: `plans/004-learn-curriculum.md`, `site/learn/sql/`, `site/learn/labs/checked/` (with `checked.json`), and `e2e/__snapshots__/`.

Out:

- **The home/docs page:** `site/index.html`, `site/docs.css` and `site/docs.js`. `dist/index.html` stays byte-identical unless a shared fix must reach it, which goes under Decisions.
- **Data:** `/v1/`, `data/`, `contracts/`, ingest and review scripts, and the lab data under `dist/learn/data/` (every file there except `index.html` stays byte-identical, checked by hash).
- **ERDs:** the ERD drawings (`site/learn/erd/`, `pnpm erd`) keep their current style.
- **Serving:** `e2e/Caddyfile`, Caddy and serving headers. If a guide calls for a header change, add a handoff item.
- New npm dependencies.

### Definition of done

- **Final checks**, on the final commit, rerun after any review or preview fix:
  - `pnpm typecheck`, `pnpm test`, and plain `pnpm build`;
  - `pnpm learn:port --check all`;
  - a whole `pnpm learn:check` run, committing `checked.json` if anything made labs stale;
  - the whole `pnpm e2e` suite, including `learn-walk` (axe on every Learn page) and `learn-screens`.
- **Baseline,** recorded first:
  - `pnpm learn:venv` (no `.venv-learn` exists yet; `learn:check` and the release smoke need it);
  - `sha256sum` of every file under `dist/learn/data/` except `index.html`, and of `dist/index.html`;
  - the `learn-screens` shots plus a playground shot, at 1280 and 375, light and dark;
  - metrics (LCP median of 5, CLS, transfer) for the map, f3 and the playground.
- **Unchanged files:** the final hashes equal the baseline's, `dist/index.html` included, unless Decisions explains why.
- **New tests** cover each behavior a test can see: copy buttons, the lesson index, focus, the no-JS page, and the phone layout.
- **Performance budget,** per measured page:
  - CLS ≤ 0.05;
  - LCP no more than 150 ms above the baseline's;
  - transfer before the first editor runs no more than 120 KB above the baseline's. The engine and its extension load as they do today.
- **Plan logs:**
  - every content change: lesson, what was unclear, what changed;
  - every guide used, with its quote.
- **Tours:** each tour is saved in the state folder (Notes), and Danby's answers at each gate are under `## Gates`, verbatim.
- **The plan's Summary has:**
  - what changed per group;
  - each review's verdict;
  - the numbers, before and after;
  - content changes, counted per track;
  - what Danby asked for at each stop;
  - three lines on the Orca mission itself: did the gates and tours work, how many sittings it took, and what to change next time.
- **Released** after Danby's `preview` approval: PR merged, `deploy critwire`, release smoke passed. The smoke reruns `e2e/qa-fixes.ts` against the live site.

### Decision rules

- **critwire's rules beat a guide on substance:** the data rules, copy rules, offline build, no outside requests, and "Prefer simplicity". Record each conflict under Decisions.
- **Lesson text** (prose in `modules/*.html`, intros, hints, exercise instructions):
  - Rewrite or add text where a newcomer would get stuck, in our own words, plain and precise, defining each term once.
  - Keep every fact and number true to the page's recorded results.
  - Keep "records, never range".
  - Link only pages that exist.
  - Never use Wikipedia prose.
- **Test rules for text, because tests pin it:**
  - `e2e/qa-fixes.ts` holds exact sentences earlier QA fixed. Rewording one updates its `has` in the same commit, and never brings back its `not`.
  - The words native and introduced appear only on d2, f3 and s1, with their copy line byte for byte (`e2e/learn-labs.spec.ts`). The only other exception is e4's block `e4-list-rows`, not e4's prose.
  - Setup's headings are pinned.
  - Title or question rewording in `curriculum.json` also lands in 004 §2 and `course.test.ts`.
- **Blocks and results** (SQL, Python, M, DAX, `checked/`, snapshots) change only to fix a real error: a wrong result, a block that fails, or an exercise that can't be solved. Do it the 004 way:
  1. Edit 004 and the block file in one commit.
  2. Run `pnpm learn:port --check all`, then `pnpm build --draft && pnpm learn:check --update && pnpm build`.

  A result that differs from 004 is a bug to find, not a number to update. Wanting a better example isn't a reason: note it for later in the handoff file.
- **Danby's words at a gate win:** if he finds a lesson confusing, it's fixed before that gate is resolved, under these same rules.
- **New browser features:** allowed with feature detection or graceful degradation, and no polyfills. Content stays complete without them.
- **JavaScript:** progressive enhancement only, inside the existing app (`site/learn/src/`, esbuild). No new dependency.
- **Look:** friendly, educational and calm. Contrast passes WCAG AA in both schemes. Illustrations are drawn fresh as inline SVG, or are open-licensed and credited.

### Notes

- **The model to follow:** the home page's redesign is documented in `plans/2026-11-25-critwire-web-modernize.md` on `main`:
  - its Visual direction, its 20 guides with quotes, and decisions D1–D19;
  - `site/docs.css` and `site/docs.js`;
  - its tests, in `e2e/docs-ui.spec.ts`.

  Reuse its tokens, font and patterns.
- **Design, before Architecture:** the architect may edit only the plan, so a separate visual-direction worker (Opus 5.5 xhigh) goes first.
  1. It runs the `frontend-design` skill and writes the Visual direction into the plan.
  2. It builds static mocks in `<state>/mocks/dist/` with an `index.html` linking them, plus screenshots.
  3. The architect then designs the build.

  At the `design` gate, show the mocks with `preview start critwire <state>/mocks`.
- **Order of the work:**
  1. **The shared layer first,** and it styles every kind of block and component on every page. One stylesheet (`site/learn/src/assets.ts`) and one renderer (`module-html.ts`) serve all tracks, so the look reaches all 33 lessons at once.
  2. **Then each track in curriculum order:** content fixes and small, track-specific polish only, ending at its gate.
  3. **Approved tracks stay put:** a later change that alters an approved track's `learn-screens` shots is named at the next gate.
- **A clarity read per track,** before that track's work:
  - A worker (Opus 5.5 xhigh) reads the track's lessons as a newcomer would, in page order. It writes into the plan a numbered list of the spots it would get stuck on, each with a fix, and applies the Decision rules to it: prose items are accepted or dropped with a reason, and items that would touch a block are marked.
  - The coordinator rules only on the block items.
  - The planner's steps for each track say "apply track T's accepted items", since the lists don't exist when the planner runs.
- **Facts for the architect:**
  - Copy buttons go outside the `<pre>` (`learn-labs.spec.ts` reads the code blocks' text).
  - Diagrams are offline SVGs shown through `<img>` (`scripts/build/learn/diagrams.ts`), so they can't use the web font.
- **Tours:** a tour worker (Opus 5.5 high) writes each one to `/srv/critter-ai/agent-state/orca/critwire-learn-redesign/tours/<stop>.md`, from the lessons, their `skill` lines, and the plan. The coordinator posts it in the chat at the gate, with the preview's URL. Each tour has:
  - **What it teaches:** per lesson, the skill it builds, its key ideas in plain words (a short paragraph), and how it leads to the next lesson.
  - **Things to try in the preview:** 4–6 clicks, such as running a block, opening an exercise, switching to dark mode, trying phone width, and anything new in this group.
  - **A quick quiz:** 3 questions the tour worker writes from the lessons. The lessons' `questions` only say what each one answers, and some have just one. Answers go in a separate `tours/<stop>-answers.md`, each citing the recorded result or the passage that proves it. The coordinator checks Danby's answers in the chat if he gives them, and never shows the answers first.
- **Builds and previews:**
  - Use plain `pnpm build` for previews. Prose, CSS and markup don't make labs stale (`scripts/learn/freshness.ts`). Blocks, downloads and the checker's sources do.
  - If plain build refuses a stale lab, run a whole `learn:check` (about 10 minutes) and commit `checked.json`.
  - Then run `preview start critwire`, forward port 4310 in Orca, and open `http://localhost:4310/learn/`. The browser labs work there.
  - Stop the preview after each gate.
- **Test runs:** the whole e2e suite takes about 13 minutes, so run it before each gate and in the final checks. Between gates, run the specs a step touches. While iterating on labs, use `learn:check --module <page>`. The disk has about 9 GB free: keep only the last two e2e artifact folders.
- **Setup in the Orca worktree:** Orca's setup copies `.env` and installs dependencies, but agents can start before it finishes. The Baseline worker first checks that `.env` (with `DATABASE_URL`, `CRITWIRE_DB_TARGET` and `LEARN_PG_URL`) and `node_modules` exist, then runs `pnpm learn:venv`.
- **Skill pack `web`:** modern-web-guidance, installed in the worktree by the coordinator. `frontend-design` and diagram-design are on for every critwire session.
- **Size:** 33 lessons plus the shared pages, with 10 stops for Danby. Expect several sittings over a few days. Between stops nothing waits on him except the next gate. A usage limit pauses workers; the coordinator retries them after the reset.

## Stages

- [x] Baseline
- [ ] Visual direction (frontend-design, mocks in `<state>/mocks/dist/`)
- [ ] Architecture
- [ ] Fable review
- [ ] Astra review
- [ ] Revision
- [ ] Gate 1 `design` (Danby)
- [ ] Steps (planner)
- [ ] Shared layer steps
- [ ] Gate 2 `after shared layer`: tour of how the course works
- [ ] Foundations (f1–f4): clarity read, ruling, steps
- [ ] Gate 3 `after foundations`
- [ ] Database architecture (d1–d6): clarity read, ruling, steps
- [ ] Gate 4 `after database-architecture`
- [ ] GIS in SQL (g1–g7): clarity read, ruling, steps
- [ ] Gate 5 `after gis-in-sql`
- [ ] Spatial statistics (s1–s6): clarity read, ruling, steps
- [ ] Gate 6 `after spatial-statistics`
- [ ] ETL (e1–e5): clarity read, ruling, steps
- [ ] Gate 7 `after etl`
- [ ] Power BI (p1–p4): clarity read, ruling, steps
- [ ] Gate 8 `after power-bi`
- [ ] Capstone (c1): clarity read, ruling, steps
- [ ] Gate 9 `after capstone`
- [ ] Verification
- [ ] Final reviews (Astra code, Fable code)
- [ ] Gate 10 `preview` (Danby)
- [ ] Release

## Baseline

From `a19bc86` (origin/main c3c7b2b + plan). `.env` had all 3 vars (`CRITWIRE_DB_TARGET=critwire_dev`); `node_modules` present. `B=/srv/critter-ai/agent-state/orca/critwire-learn-redesign/baseline` (logs `$B/<check>.log`).

| Check | Result |
|---|---|
| `pnpm learn:venv` | ok (`.venv-learn`, Python 3.12.3) |
| `pnpm typecheck` | ok |
| `pnpm test` | 824/824 pass |
| `pnpm build` (plain) | ok; `dist/learn/data/` 96,026,726 B |
| `pnpm learn:port --check all` | ok: 34 pages, 552 files equal 004 |
| `pnpm learn:check` (whole, 9m31s) | ok: 283 blocks linted, 157 PostGIS + 33 Python equal recorded; `checked.json` unchanged; tree clean |
| `E2E_ARTIFACTS=$B/e2e pnpm e2e` | 185/185 pass, 0 skipped/flaky (12.5 min); report `$B/e2e/playwright-report/` |

Pre-existing failures: none.

- **Hashes:** `$B/hashes.txt` (25 files: `dist/learn/data/**` minus `index.html`, plus `dist/index.html`). After `pnpm build`, from the repo root: `{ find dist/learn/data -type f ! -path dist/learn/data/index.html; echo dist/index.html; } | LC_ALL=C sort | xargs sha256sum | diff $B/hashes.txt -` (no output = identical).
- **Screens:** `$B/screens/`: learn-screens' 48 (`<page>-<1280|375>-<light|dark>.png`: map, f3, d3, g3, g7, s4, s5, e2, p3, c1, schema-lab, setup) + `playground-*` ×4 from `$B/shots.mjs`.
- **Metrics:** `$B/metrics.mjs` → `$B/metrics.json`: web-modernize's method (Playwright headless Chromium vs local `e2e/Caddyfile` :3100, zstd, no throttling, fresh context per load), 5 cold loads, light. "Before first run" = bytes (body + headers) once the engine is ready and the network idle, before any click; "total" adds f3's first browser block (`f3-brazil-list`) / one playground query. The engine loads all data at boot, so the runs fetch nothing: total = before. The worker script reports 0 body bytes (Worker fetch), same both times.

| Page | LCP median 1280 / 375 | CLS max 1280 / 375 | Before first run (page assets) | Total |
|---|---|---|---|---|
| `/learn/` map | 96 / 76 ms | 0 / 0 | 73,735 B, 3 req (all page) | 73,735 B |
| f3 `/learn/foundations/join/` | 96 / 96 ms | 0.0137 / 0.0332 | 9,364,144 B, 13 req (page 102,206) | 9,364,144 B |
| `/learn/playground/` | 76 / 72 ms | 0.0135 / 0.0332 | 9,333,726 B, 12 req (page 71,788) | 9,333,726 B |

Engine 7,978,292 B + extension 744,435 B (zstd) dominate; budget's +120 KB applies to the before-first-run total (page assets split out in `metrics.json` `byKind`).

Rerun at the end, from the repo root after plain `pnpm build`, :3100 free (`ss -ltn`), one at a time:
- `E2E_ARTIFACTS=<dir> pnpm e2e` (learn-screens shots land in `<dir>/`)
- `pnpm exec tsx $B/shots.mjs <dir>` (playground ×4)
- `pnpm exec tsx $B/metrics.mjs <out.json>`
- the hash diff above.

## Visual direction

## Architecture

## Review (Fable)

## Review (Astra)

## Steps

## Clarity reads

## Verification

## Guides used

## Content changes

## Code review (Astra)

## Code review (Fable)

## Gates

## Decisions

## Log

- 2026-11-29 01:23 UTC · Baseline: typecheck ok, test 824/824, plain build ok, port check 552 equal, learn:check ok (nothing stale), e2e 185/185; 25 hashes, 52 screens, metrics recorded in `$B`.

- 2026-11-29 00:51 UTC · Coordinator: plan written, Run run_73e34d4b631d, skill pack web installed, Baseline worker started.

## Summary

## Release
