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
- [x] Visual direction (frontend-design, mocks in `<state>/mocks/dist/`)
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
- [ ] Final reviews (Astra code, then Gemini Neon code, then Fable code)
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

**Concept: a field course from the specimen cabinet.** The home page is the cabinet's label; Learn is its course drawer. Every module is a specimen tag with its catalog number (f1…c1), every lab a bench card: run the query, read the result slip. Tags label modules and animals only, so they stay the one bold thing; the rest is the home's calm paper, greens and font.

**Mocks** (`S=/srv/critter-ai/agent-state/orca/critwire-learn-redesign`): `$S/mocks/dist/index.html` → map, f3, g7, playground; `?theme=light|dark` pins a scheme. View: `preview start critwire $S/mocks` (:4310). Real content and results (DuckDB over the built files), local font, no outside request; rebuild steps `$S/mocks/README.md`. Shots: `$S/mocks/shots/<page>-<1280|375>-<light|dark>.png` (16). `$S/mocks/dist/assets/learn.css` is the direction as CSS: a reference, not the final code. Mock-only: tokens use `light-dark()` so `?theme=` works; real pages keep the home's media-query tokens and no toggle (web-modernize D5).
**Checks:** axe-core 4.14.0, all `details` open: **0 violations in all 16 views** (`shots/axe.json`). No sideways scroll at 1280/375; `build/text200.mjs` (`shots/text200.txt`): none at 320 px, 375 and 1280 px with root text 200%, or 640 px (1280 at 200% zoom).

**Tokens.** First eight reused from `site/docs.css` unchanged; three new; contrast = text on that background (light / dark), all AA.

| Token | Light | Dark | Role | Contrast |
|---|---|---|---|---|
| paper | #f6f8f3 | #111813 | page | ink 14.61 / 14.75 |
| fern | #e1ede4 | #1b2821 | site band, block head strips, code, track trays | ink 12.97 / 12.51, lichen 5.31 / 6.80, moss 5.37 / 8.42 |
| ink | #1b2620 | #e3eae5 | text | |
| lichen | #55625a | #a3b0a8 | secondary text; field and button edges (≥ 3:1) | paper 5.99 / 8.02 |
| moss | #1f6b45 | #7fd1a3 | links, Run/Check fill, focus ring, current marks | paper 6.05 / 9.92 |
| rule | #cbd8ce | #2e3d34 | decorative dividers only | |
| pollen / on-pollen | #f2d36b / #1b2620 | #d9b84a / #1b2620 | current index entry | 10.64 / 8.11 |
| **sheet** (new) | #fdfefc | #0c120e | editor field, result slip | ink 15.44 / 15.49, lichen 6.33 / 8.42, moss 6.39 / 10.42 |
| **on-moss** (new) | #ffffff | #111813 | text on Run, Check, pressed Mark done | 6.47 / 9.92 |
| **rust** (new) | #a3381f | #f29a85 | failed check, errors; always with words | paper 6.25 / 8.37, fern 5.55 / 7.10, sheet 6.61 / 8.78 |
| diagram accent (SVG only) | #7d5a00 | #d9b84a | replaces the diagrams' orange | paper 5.89 / 9.37, fern 5.23 / 7.95 |

Pollen on paper is 1.37:1, so the current index entry also gets weight and a 3px moss rail segment; the band's current page gets weight and a 3px moss underline (5.37 / 8.42 on fern). Colour never carries a state alone.

**Type.** Atkinson Hyperlegible Next (`site/fonts/`) everywhere but code; code and editors `ui-monospace`. Module ids in Atkinson (it tells l/1 and 0/O apart); block ids stay mono (they're file names). Body 1.0625rem/1.65, `font-size-adjust: 0.496`. Map h1 the home's `clamp(2.75rem, 1.5rem + 5vw, 5rem)`; other h1 `clamp(2.25rem, 1.6rem + 2.6vw, 3.25rem)` 800, −.03em; h2 `clamp(1.5rem, 1.3rem + .9vw, 1.9rem)`; h3 1.2rem; small .875–.95rem; code blocks .9rem/1.5 (inline .88em); editor .92rem/1.5. Sentence case; no all-caps labels.

**Layout.** One breakpoint, 64rem (rem, so it moves with text size). Column 56rem for blocks, tables and figures; running text capped at 44rem; wide 76rem; gutter 1.25rem (1rem under 40rem). Every page: a fern band (wordmark; nav list Learn / Setup / Playground / Lab data with `aria-current="page"`; engine status at the end), one `main`, a footer with the font's license line.
- **Map:** masthead inside the band (h1, lead, a fresh inline-SVG tag drawing: globe and record dots); intro beside the course links (flex-wrap: links drop under at any text size); tools as four moss-ruled notes; seven tracks as fern trays of module tags (`ol.modules`, `auto-fit minmax(16rem)`).
- **Track page:** crumbs, h1, intro at the measure, then its tray of module tags as on the map.
- **Lesson:** ≥ 64rem, `main` is a grid: index rail (12rem, sticky) beside the lesson head (crumbs, h1 + module tag, tool and hours chips, prereqs, lead) and body. Below, the index is the home's sticky chip row with edge fades.
- **Setup, schema pages, `/learn/data/`:** the lesson layout without a module tag (each has sections); setup's check block a bench card; ERDs in scrolling figures; `/learn/data/`'s file table in the results-table style, rows and sizes right-aligned.
- **Playground:** ≥ 64rem, tables rail | title, lead and the editor across the column; below, title first, tables as wrapping chips, then the editor.

**Components.**
- **Editor + Run (bench card):** fern head strip (label, block id, engine; Copy and Schema at the end), body on sheet; textarea lichen-edged, `field-sizing: content`, `resize: vertical`, no soft wrap; Run/Check moss primary, others paper with a lichen edge, disabled dashed. Shortcut hint at the end of the row.
- **Results:** a sheet slip under a rule: row count, then the table (2px ink header rule, tabular numerals, number columns right-aligned, `NULL` spelled out) in a focusable `.table-wrap` that scrolls on its own. `-- show: cards`: Cards / Table tabs (selected = ink + 3px moss bar) over 4:3 photo frames with tag labels and credits. Recorded results (`pre.recorded`): paper with a dashed lichen edge; code samples (`pre.code`): fern.
- **Exercises and hints:** same bench card; verdict line with moss (correct) or rust bar plus ✓ / ✗ and the words; Show answer is a fern `details` after the slip.
- **Skip notes** ("Already know this?"): the exercise card with a dashed edge: optional, visibly.
- **Diagrams, maps and charts:** Learn draws no live maps or charts; its maps (g7's cell maps) are diagram SVGs. Recoloured (below), they sit unframed on the page at column width; under 52rem at drawn size, scrolling in a focusable figure (9px labels can't shrink).
- **Copy:** text "Copy" in the head strip, outside the `<pre>`; "Copied" status beside it (home's pattern).
- **Lesson index:** the home's scrollspy (`scroll-target-group`, `:target-current`, `aria-current`); rail or chip row as above.
- **Prev/next:** two lichen-edged link cards (Previous / Next, title, small module tag) in a nav named for the track. Lab steps: `ol.steps`, numbers in a moss ring (a real sequence).

**Specimen tag:** module tags on the map and track pages, the module id in a lesson's h1, prev/next, species-card labels, the map's drawing. Never buttons, headings or block ids. `::before` (lichen outline) and `::after` (fill) clipped to the notched polygon, hole a radial gradient; the element itself is never clipped, so text and focus ring stay whole. Done module: paper fill plus "✓ done".
**Motion:** smooth anchor scroll only under `prefers-reduced-motion: no-preference`; scroll-linked chip-row fades (`@supports`); Copy → Copied. No entrance or hover animation. **Forced colors:** tokens map to system colours; current entry, tab and page underlined; disabled GrayText; tags fall back to a border; diagram images `forced-color-adjust: none` (drawn for paper).
**375 px:** one column; band wraps (wordmark, nav row, status); index a chip row; code, tables, editors and diagrams scroll inside their own box, never the page; targets ≥ 24px, 44px on coarse pointers; button rows wrap.

**Stays as is:** ERD drawings (`site/learn/erd/*.svg`); diagram geometry, text and system fonts (offline SVGs via `<img>`, so no web font); page content and order; every text and id the tests read (`pre.code`, block ids, recorded results); the noscript notice.
**Proposals for the architect:** block head strip with Schema in it; lesson head, index and body inside the `main` grid (one banner, all content in landmarks); crumbs as `nav aria-label="Breadcrumbs"` + `ol`, CSS separators; band nav as a list (no middle dots); h2 ids for the index; `ol.steps` on every lab list (g7's is bare); `num` class on number columns; tabs without `aria-controls`; footer font line; map's in-main nav named "Course pages". **Diagram recolor:** swap the token block all 11 SVG pairs and their HTML sources share (light / dark): paper → #f6f8f3 / #111813, paper-2 → fern, ink → ink, muted and soft → lichen, rule-solid → #b5c4b9 / rgba(163,176,168,.30), accent → #7d5a00 / #d9b84a, rule, accent-tint and read re-tinted; exact table `$S/mocks/build/recolor.mjs`. Updating the diagram-design profile (`~/.diagram-design/profiles/critwire.md`) to match is the architect's call.

## Architecture

## Review (Fable)

## Review (Astra)

## Steps

## Clarity reads

## Verification

## Guides used

Visual direction (mocks in `$S/mocks/dist/assets/learn.css`); quotes verbatim from modern-web-guidance:
- `frontend-design` (skill): concept, one bold element (module tags), no all-caps labels, no middle-dot meta in the band, numbered markers only on real sequences (`ol.steps`).
- `dark-mode`: both schemes designed, `color-scheme` meta and `:root` ("place a `<meta>` tag in your `<head>`").
- `dark-mode-toggle`: no toggle on real pages; `?theme=` is mock-only ("Most sites do not need a persistent color scheme toggle in the site UI").
- `color`: token table's AA ratios, lichen edges and moss marks ≥ 3:1 ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states"); forced-colors token map ("Define system color fallbacks for color tokens using `@media (forced-colors: active)`"); diagrams keep their colours ("Use `forced-color-adjust: none` only where color is essential information").
- `motion`: smooth scroll only, gated; no entrance animation ("Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to **not have the animation at all**").
- `respect-os-text-scale`: rem breakpoint, map intro by flex-wrap, `text200.mjs` probe ("Responsive breakpoints MUST NOT assume that text will remain at its default size."; "Test that text can be resized to at least 200% of its default size without loss of content or functionality").
- `typography`: fluid h1/h2 ("combine viewport-relative and font-relative units in `clamp()`", "keep the maximum no more than 2.5 times the minimum"); 44rem measure ("Cap paragraph blocks to a maximum of 80 characters width."); balanced headings ("Use `text-wrap: balance` for balanced headlines and headline-like content").
- `accessibility`: moss ring with offset ("Use `:focus-visible` when styling focus indicators", "Pair custom focus outlines with `outline-offset`"); index, lesson head and playground rail inside `main` ("Place all content within landmarks").
- `scrollspy`: lesson index ("Apply the `scroll-target-group: auto` property to the container of your navigation links"; "the visual state must be mirrored with `aria-current`").
- `scrollability-affordance-hints`: chip-row edge fades ("MANDATORY: Register `--fade-start` and `--fade-end` with `@property`.").
- `state-aware-sticky-headers`: anchors clear the sticky chip row ("Add `scroll-padding-top` to the scrollport and set the value to be equal or greater than the sticky element's height.").
- `navbar`: band nav current page by weight + underline ("Use `aria-current="page"` to identify the current page."; "Do not indicate the current page with color alone").
- `breadcrumbs`: lesson crumbs ("Wrap the trail in `<nav aria-label="Breadcrumbs">` containing an ordered list (`<ol>`)"; "Dividers are decorative. Do not put them in the markup as text.").
- `tabs`: Cards / Table ("Do not indicate the selected tab with color alone (WCAG 1.4.1). Add a shape, such as an underline."; "Do not add `aria-controls` to the tabs: no screen reader uses it.").
- `responsive-table` and `form-factor-adaptation`: tables, code, editors and diagrams scroll in their own focusable box ("Add a `tabindex="0"` attribute to the container, to ensure that people using only a keyboard can consistently scroll the table."; "may scroll horizontally inside its own container while the page doesn't"); `--target` sizes ("Make every control at least 24×24 CSS pixels (WCAG 2.5.8), and at least 44×44 on touch screens").
- `browser-ui-theming`: editor field ("Use `field-sizing: content` to make text fields size to content."; "For `<textarea>` elements, use `resize: vertical`"); no `scrollbar-width: thin` copied from the home ("use the `scrollbar-width` with any value other than `auto`").
- `css-layout`: module trays, species cards, prev/next ("Use `repeat(auto-fit, minmax(200px, 1fr))` for responsive card grids").
- `shaped-cutouts`: the tag's notch and hole on pseudo-elements, text unclipped ("Apply the mask to an adjacent element rather than the parent element containing text.").
- `copy-button`: "Copy" as visible text in the head strip ("If the button shows visible text, that text is the name").

## Content changes

## Code review (Astra)

## Code review (Gemini)

## Code review (Fable)

## Gates

## Decisions

- 2026-11-29 · Danby (chat): "add an additional google neon high review after astra". `gemini-review` only reviews code (`--code`), so it runs as a final code review right after Astra's: `gemini-review --code origin/main <plan>`, output under `## Code review (Gemini)`, exits 3/4/5 → Skipped.

## Log

- 2026-11-29 01:49 UTC · Visual direction: concept, tokens (8 reused, 3 new, AA both schemes), type, layouts, components written; 4 mocks + 16 shots in `$S/mocks/`; axe 0 violations ×16, no sideways scroll at 320/375/1280 or 200% text.

- 2026-11-29 01:23 UTC · Baseline: typecheck ok, test 824/824, plain build ok, port check 552 equal, learn:check ok (nothing stale), e2e 185/185; 25 hashes, 52 screens, metrics recorded in `$B`.

- 2026-11-29 00:51 UTC · Coordinator: plan written, Run run_73e34d4b631d, skill pack web installed, Baseline worker started.

## Summary

## Release
