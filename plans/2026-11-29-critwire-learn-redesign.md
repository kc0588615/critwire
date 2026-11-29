---
status: handed-over
continued: plans/2026-11-29-critwire-learn-finish.md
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

### Gate 1 · design · 2026-11-29

Shown: Visual direction, mocks (preview 4310, `$S/mocks/shots/`), revised Architecture (§5 clarity read, §6 S1–S8), PENDING `scripts/build.ts` line; coordinator recommended approve + yes on the line.

Danby: "ok, i approve"

Recorded as approval of the gate and of the recommendation, including the one `scripts/build.ts` line.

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
- [x] Architecture
- [x] Fable review
- [x] Astra review
- [x] Revision
- [x] Gate 1 `design` (Danby)
- [x] Steps (planner)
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

From `1cf42d7`, revised from `1b11a39` (Revision, at the end). Read: `site/learn/{layout.html,pages/,modules/,data/index.html,src/**,diagrams/}`, `site/style.css`, `site/docs.{css,js}`, `scripts/build.ts`, `scripts/build/{html,docs}.ts`, `scripts/build/learn/**`, `scripts/learn/freshness.ts`, the Learn specs, the mocks. Guides: modern-web-guidance (quotes under Guides used).

### 1. Findings (ranked)

1. **Same-page history refetches the page and wipes the learner's work.** `nav.ts:58` swaps on every `popstate`, which Chromium fires on a fragment navigation and on Back/Forward between its entries. Measured on d1 (Fable): edit, click a `Runs after:` link (`module-html.ts:96`), Back: the page is fetched again, `<main>` replaced, the edit gone. The index and the skip link put such links on every page. Fix: §2.3.
2. **`/learn/data/` is a second layout.** `site/learn/data/index.html:1-34` has its own head, `<style>` block (`.scroll`, `table`, `.num`), crumb and section nav; `page.ts:41-79` fills it in `data.ts:129`, before `writeLearn` bundles anything, so it has no band, no bundle, and no shared fix reaches it. DRY, SRP. Fix: §2.1.
3. **No design family, so the button rule is copied three times.** `site/style.css:1-3` has its own palette (`--fg #1d2420` …), unrelated to `docs.css:7-32`. `learn.css` stacks on it and declares one button rule three times (`:14-17`, `:44-47`, `:74-77`), colours hard-coded (`#b3412e` at `:22`, `:59`; `#fff` at `:89`). DRY. Fix: §2.1–2.2.
4. **The head lacks the family.** `layout.html:3-11` has no `color-scheme` meta and no font; the body is system-ui (`style.css:7`). Fix: §2.2.
5. **Copy only on some blocks, dead without JS, unannounced.** Only lab and Power BI blocks get Copy (`module-html.ts:126-131`); editors, Show answer and prose `<pre>` (setup has 5; d1, e3, e5, `/learn/data/` others) get none. It shows without JS or the Clipboard API, every one is named "Copy", and `pages/module.ts:37-49` rewrites the button's own text, so nothing is announced. Fix: §2.4.
6. **Layout shift at boot.** `#engine-status:empty { display: none }` (`learn.css:5`): the line appears when the engine starts and pushes the page down; f3 and the playground measure CLS 0.0137 / 0.0332, the map (no engine) 0. Fix: §2.3.
7. **No lesson index, no section ids.** None of the 241 module `<h2>`s has an id; a lesson has 7–8 sections, setup, the schema pages and `/learn/data/` 3–5. Fix: §2.5.
8. **Landmarks.** The band is links joined by " · " (`layout.html:14`); no footer; crumbs are `<p class="crumbs">` (`track.html:1`, `schema-*.html:1`, `data/index.html:22`); the map's in-main nav is named "Learn" (`map.html:12`), like the band's. Fix: §2.3, §2.6.
9. **Three block heads.** The editor's label (`module-html.ts:102`), the exercise's (`:115`), lab blocks' `<p class="block-head">` holding buttons (`:128`). Fix: one `blockHead()` (§2.6).
10. **Controls dead without JS.** Run, Stop, Reset, Check (`module-html.ts:106,118`), Mark done (`:262`), Clear progress (`map.html:22`) and Download CSV show, disabled. Fix: §2.7.
11. **Focus after a swap to a hash.** `nav.ts:37-44` focuses the `<h1>` with `preventScroll` while the page scrolls to the target, so the next Tab starts at the top. Fix: §2.3.
12. **Small.** Tabs carry `aria-controls` (`results.ts:57`); number columns aren't marked (`results.ts:45`); dialogs open only by script (`pages/module.ts:51-55`), no `closedby`; `focusableScrollers` matches the exact strings `class="table-wrap"` and `class="diagram"` (`pages.ts:66`), so a class list breaks it; the diagrams use diagram-design's default skin (`diagrams/g7-cells.html:10-11`, orange accent).

**Fine as is, kept:** `html.ts` (`fillSlots`, `rawText` fail fast), `module-html.ts`'s slot pass and refusals, `assets.ts`'s hashing guard, the `editor.ts`/`engine.ts` split, `cards.ts` (pure), and `nav.ts`'s swap with its full-load fallback.

### 2. Target design

**2.1 Files.**
- **CSS:** `site/learn/src/learn.css` stays the bundle's one CSS entry (`BUNDLE_ENTRIES`): ordered `@import`s of `src/css/{tokens,base,chrome,frame,blocks,results,course}.css`, inlined by esbuild into one `learn-<hash>.css` (tried). S1 drops `layout.html`'s `{{style}}`; S2 deletes `site/style.css` and `html.ts`'s `styleSheet`, once `/learn/data/` no longer inlines them.
- **Build:** new `scripts/build/learn/frame-html.ts` (§2.5). **Browser:** new `src/{copy,toc,dialogs}.ts`; `app.ts` runs them on every page with the page's `AbortSignal`, before its init; `module.ts` drops `wireCopy` and `wireDialog`.
- **`/learn/data/` in the layout (F2):**
  - `site/learn/data/index.html` stays at its path (the copy-rule spec reads it, `learn-labs.spec.ts:298`) as a main-only fragment: its head and `<style>` go, its table rules join `results.css`; `page.ts` becomes `labMain(template, manifest, { datasets, counts })`.
  - `writeLabIndex` writes only `manifest.json` (same bytes). `learnPages` adds `{ dir: "data/", page: "data", description }`; `writeLearn` reads the published `manifest.json`, as it reads `star/manifest.json` today, and calls `assertCap` after its pages, so `index.html` still counts.
  - The datasets and their counts exist only in `scripts/build.ts`, outside the Brief's Scope: its `writeLearn` call passes them, one line (Decisions: PENDING for Gate 1, with an in-Scope fallback).

**2.2 Tokens and font.**
- **`tokens.css`:** docs.css's 10 family tokens value for value (`--paper --fern --ink --lichen --moss --rule --pollen --on-pollen --sans --mono`); the Visual direction's sheet, on-moss and rust; Learn's layout tokens (gutter, measure 44rem, column 56rem, wide 76rem, index 12rem, `--target`). Light first, dark by `prefers-color-scheme` (web-modernize D5), a forced-colors block over every token (rust → CanvasText; words carry it).
- **Drift guard:** `tokenErrors(docsCss, tokensCss)` (`assets.ts`, called in `readLearnInputs`): per block (light, dark, forced), the family names each file declares there are the same set with the same values. docs.css declares all 10 in light, 7 in dark, 8 in forced (`docs.css:7-32`). It only reads docs.css, so `dist/index.html` can't move. Failures: §4.1.
- **Font:** the head gets the home's `<meta name="color-scheme" content="light dark">`, `<link rel="preload" href="{{fontUrl}}" as="font" type="font/woff2" crossorigin>` and an inline `@font-face` (`font-display: swap`). `{{fontUrl}}` and `{{fontLicenseUrl}}` come from `docs.ts`'s `FONT` and `FONT_LICENSE`: one file at one URL, already in `dist/fonts/`, cached across the home and Learn. Not in the bundle: esbuild refuses `url("/fonts/…")` (tried). Body `font-size-adjust: .496`.

**2.3 Chrome and navigation.**
- **`layout.html`:** a skip link (`<a class="skip" href="#main">Skip to content</a>`); `header.site`: wordmark, `<nav aria-label="Learn">` with a `ul` of Learn, Setup, Playground, Lab data from `{{nav}}` (`aria-current="page"` on the exact page), `#engine-status`, `#nav-status`; `<main id="main" tabindex="-1">` (noscript note, `{{main}}`); `<footer>` with the home's font line; a `{{meta}}` slot in the head (the page's description, or nothing). Titles stay `{{title}} · critwire Learn` (pinned).
- **Everything page-specific lives in `main`,** which is all `nav.ts` swaps: the map's masthead, crumbs, index, the playground's rail.
- **Status line (F6):** `#engine-status` gets `min-height: 1lh` on a page with an editor (`body:has(main textarea)`) and on any page once the engine runs (`body[data-engine]`), so boot (empty, "Starting…", ready) moves nothing. Longer text wraps and grows, never clipped: the changed-tables line (`app.ts:16`) follows a click, outside CLS's no-input window; the boot failure (`engine.ts:246`) is an error that must read whole. Pages that start no engine (map, tracks, schema pages, `/learn/data/`) keep `:empty` hiding it. Without `:has()`, today's shift stays.
- **`nav.ts`:**
  - **Same-page history (F1):** it keeps `shown`, the path and search of the `<main>` on screen, set at load and when a swap lands. A `popstate` that keeps `shown` only bumps `latest` (dropping a swap in flight); the browser scrolls and moves the focus start point itself. A `popstate` to another page swaps, as today (that page's edits aren't kept, unchanged).
  - **After a swap:** it also replaces the band's `<nav>` and the description meta with the fetched page's (the build stays the one place the current page is decided), and focuses the hash target (`tabindex="-1"` if it can't take focus), else the h1 (F11).
  - **Routes:** `LEARN_PAGE` admits `/learn/data/` itself, nothing below it.

**2.4 Copy.**
- **What gets one:** code a learner may paste elsewhere: an editor (`.value`, edits included), lab and Power BI code, Show answer code, prose samples. Recorded results and empty answer fields get none.
- **Prose samples:** `examples(html)` wraps each `<pre>` in `div.example` with a head strip, `id="sample-<n>"`. It runs on a page's fragment before `renderFragment` fills its block slots, so it never reaches block code (`pre.code` too, like `setup.html:25`, `d1.html:74`), and on `labMain`'s output, which has no blocks but two samples, one generated (`page.ts:65`).
- **Markup,** in the head strip, never inside `<pre>` or `<code>`: `<span class="copy"><button type="button" data-copy="<target id>" hidden>Copy<span class="visually-hidden"> <block id | sample n></span></button><span role="status"></span></span>`. The visible "Copy" starts the name (label in name); the id tells the buttons apart.
- **`copy.ts`:** where `navigator.clipboard?.writeText` exists, it unhides the buttons; one delegated handler runs the home's `report()` (the status is the live region, cleared after 2 s, a repeat gets a no-break space, the button never disabled); code is copied by `textContent` (home D3). The strip's height is reserved, so unhiding moves nothing.

**2.5 Frame and lesson index (`frame-html.ts`).**
- **`framed({ crumbs, head, body })`** returns `div.lesson`: `nav.crumbs` (`aria-label="Breadcrumbs"`, an `ol`, current item `aria-current="page"`), `.lesson-head` (h1, with the module tag for a module; badges, prereqs, lead), `nav.toc` when 3+ h2s are indexed, `.lesson-body`. For modules, setup, the schema pages and `/learn/data/`; the map, tracks and playground get no index (lists, or one task).
- **`sectionIndex(body, file)`,** pure: each `<h2>` outside a `<dialog>` targets its own id, else its `<section>`'s (`/learn/data/`'s `#files` …), else a slug of its text (`concept`, `worked-example`). It refuses an empty slug, naming the file. Duplicates and collisions are refused page-wide by `idErrors`.
- **Index markup:** `<nav class="toc" aria-labelledby="toc-title"><p id="toc-title">In this lesson</p><ul><li><a href="#concept">Concept</a>…</ul></nav>` ("On this page" off lessons). The label is a `<p>`: setup's four h2s are pinned, and the outline stays the lesson's.
- **`idErrors(html)`** (`pages.ts`; `renderPage` throws naming the page): no id twice, and every `href="#…"`, `data-copy`, `commandfor` and `aria-labelledby` token names an id on the page. All 47 pages pass today (checked), so it guards every new id and target (slugs, samples, `main`, `toc-title`, copy, dialogs, index) at build time.
- **`toc.ts`:** docs.js's scrollspy in TS: `scroll-target-group` + `:target-current` mirrored to `aria-current` from the next frame; home D9's landing-line fallback; the instant chip reveal; every listener on the page signal, so a swap re-inits it.
- **CSS:** a sticky rail at 64rem and up; below, the home's sticky chip row with `@property` fades behind `@supports`; `scroll-padding-top` ≥ the row's height.

**2.6 Components.** One `blockHead(b, { label, tools })` in `module-html.ts`. The classes, ids and text the tests read stay.

| Component | Markup |
|---|---|
| Editor | `div.block.editor#q-<id>`: `div.block-head` (`label` "Query <span.block-id>", engine "Browser", tools: Copy, Schema), `p.runs-after` (unchanged; Q16 pins it), `div.block-body` (textarea with today's attributes; `.buttons`: Run `.primary` `[data-run]`, Stop, Reset database, shortcut hint; `.result[aria-live]`) |
| Exercise, skip | the same card: `.exercise`, plus `.skip` with a dashed edge; "Your answer", Check; `p.verdict[role=status][data-ok]` (✓/✗ from CSS, words carry it); `details` Show answer > head strip with Copy + `pre.code > code[data-block]` (one `code`: learn-walk fills from it) |
| Lab (PostGIS, Python), Power BI | head strip (`span.block-id`, engine, Copy, Lab schema); `pre.code#code-<id>`, `.plan-checks`, `pre.recorded` (dashed slip), `.untested`, `.download`, `table.inputs`, `p.twin` as today |
| Results (`results.ts`) | slip; `.result-summary`; `.table-wrap[tabindex=0]` with `th.num`/`td.num` where every non-NULL value in the column is a number (read from the Result, so `cell.ts` is untouched); tabs without `aria-controls`, selected = weight + bar; cards (`cards.ts`) with a tag label |
| Dialogs | `<button data-dialog command="show-modal" commandfor="dialog-<d>">`, beside `<a class="schema-link" href="<DIALOGS[d].page>">` shown only without JS; `<dialog closedby="any">`, Close `autofocus`; `dialogs.ts` calls `showModal()` only where `!("command" in HTMLButtonElement.prototype)` |
| Diagrams, maps | `figure.diagram` markup unchanged; recoloured (§2.8). Learn has no live maps or charts: g7's cell maps are diagrams |
| Map, track | the map's masthead in `main`; `section.track#<id>` trays; `li[data-module]` tags: `.module-title` (id + link whose text is exactly the title), `.badges` (tools + hours only), `.prereqs`, `.done`; the map's nav named "Course pages" |
| Prev/next | `nav.prev-next[aria-label=<track>]`, two cards `a[rel=prev|next]`: "Previous"/"Next", title, tag |
| Lab steps | `ol.steps` on the fragments' lab lists (a class only; g7's included) |

**2.7 States.**
- **No JS:** `@media (scripting: none)` hides `.buttons`, `.mark-done`, `.progress-note`, the playground's button row and the Schema buttons (their links show); Copy stays `hidden`. Code, recorded results, `details`, crumbs and index links are plain HTML; the noscript note stays.
- **375 px and 200% text:** one rem breakpoint (64rem); the band wraps; the index becomes chips; code, tables and diagrams scroll inside their own focusable box; targets 24px, 44px under `(pointer: coarse)`.
- **Reduced motion:** smooth scroll only under `no-preference`; the chip reveal is instant; nothing animates. **Forced colors:** the token map; current index entry, tab and page underlined; tags fall back to a border; disabled is GrayText. **Dark:** the tokens and each diagram's dark `<source>`; ERDs keep their white mat (out of scope).
- **Focus:** `:where(a, button, summary, textarea, [tabindex="0"]):focus-visible` (scrolling `pre`, table-wraps and figures carry `tabindex="0"`) gets a 3px moss ring, offset 2px; the chips' ring is inset. `main` and a swap's focus target (`tabindex="-1"`) get none, as today (`learn.css:87`) and on the home (`docs.css:57`). The dialog returns focus natively.

**2.8 Diagrams.**
- **Recolour through the sources:** swap the token block of the 22 HTML sources (`<name>.html`, `<name>-dark.html`) to the Visual direction's values (`$S/mocks/build/recolor.mjs`), then re-export both variants with diagram-design's `export_svg.py --system-fonts`, as AGENTS.md requires; no SVG is edited by hand. Re-exporting today's unchanged sources (diagram-design 2.6.136) reproduces all 22 committed SVGs byte for byte (tried), so each SVG's diff should be its token block alone; S7 checks it.
- **Guard:** `DIAGRAM_TOKENS` (`diagrams.ts`; light and dark paper, paper-2, ink, muted, soft, rule, rule-solid, accent, accent-tint, and `read` where used) is the palette's copy in git. `checkDiagrams` refuses any of a diagram's four files whose `:root` colour tokens aren't its scheme's (fonts aside): a source recoloured without its re-export, or a diagram drawn in the default skin, fails with the fix in the message. Failures: §4.1.
- **The profile** `~/.diagram-design/profiles/critwire.md` (outside git, one per machine; the repo's `.diagram-design` names it) gets the same values, so new diagrams start in the family. How to restore it on the VPS and on WSL: Decisions. A machine still on the old profile can't ship an orange diagram: the guard refuses it.

**Rejected alternatives:**
- **Import docs.css, or extract a shared tokens file:** the first drags in the home's layout; the second edits docs.css and moves `dist/index.html`.
- **Inline all CSS per page:** 47 pages plus nav swaps; one hashed sheet is cached. **`light-dark()` or a theme toggle:** web-modernize D5.
- **Copy buttons inserted at runtime (docs.js):** blocks already own a build-time strip, and runtime wrapping shifts the layout.
- **Hand-written h2 ids in 37 sources:** churn and drift; derived at build time, refused on collision.
- **`external: ["/fonts/*"]` in esbuild:** a second copy of the font path. **Polyfills** (invoker commands, `scroll-target-group`): the brief forbids them.
- **`content-visibility` on long lessons:** not needed for the budget; complicates sticky positioning and the scrollspy.
- **The scrollspy guide's IntersectionObserver fallback:** home D9's landing line kept (Decisions).
- **Swapping tokens straight in the SVGs:** breaks the re-export rule, and the re-export is proven byte-stable.
- **A fixed one-line status line, clipped:** it would hide a boot failure's words.
- **`/learn/data/`'s inputs re-read in Scope** (DuckDB over the published `datasets.csv` and `occurrences.parquet`): ≈ 12 lines and a second source for counts derive already wrote; kept as the fallback if Danby declines the `build.ts` line.

### 3. Constraints proven

- **Scope:** every file the design touches is in the Brief's Scope, but one line of `scripts/build.ts` (§2.1, PENDING).
- **Offline build, no outside requests:** no fetch is added; the font is a committed file `DOCS_FILES` already copies; the CSS `@import`s are local; new URLs are same-origin (`/fonts/`, `/learn/assets/`); every Learn spec's `offOrigin` stays `[]`.
- **No npm dependency:** TS and CSS. esbuild 0.28.2 inlines `@import` and keeps `@media (scripting)`, `@property`, `scroll-target-group`, `:is(:target-current, …)` and `field-sizing` (tried; Fable re-ran it). The exporter is the diagram-design plugin's script, already the diagrams' tool.
- **`dist/learn/assets/`:** still one JS and one CSS entry, so `app-<hash>.js` and `learn-<hash>.css` only; `writeAssets` refuses a second `.css`, `unversionedAssets` anything else.
- **Byte-identical files:** `writeLearnData`, `writeLabLoader`, `writeStar`, `labManifest`, `renderDocs` and their inputs are unchanged; `writeLabIndex` writes the same `manifest.json`; `tokenErrors` only reads. Proof: the Baseline's hash diff is empty after every piece.
- **Labs stay fresh:**
  - **The key:** block texts, `checked/*.txt`, the manifest's lab-file sha256s (outside `star/`; `index.html` isn't in it), `lab.mmd`, `canary.sql`, the labs' `requirements.txt` and `learn-check.ts`'s import closure: 27 files (re-run for this revision), of `scripts/build/` only `learn/sql.ts`, plus `scripts/learn/{cell,course,course-files,blocks,assemble}.ts` and others.
  - **Outside it:** templates, modules, `curriculum.json`, CSS, `src/**` (it imports only `cell.ts`, `sql.ts`), every renderer and build file this design edits (`module-html`, `pages`, `map-html`, `schema-html`, `frame-html`, `page`, `data`, `site`, `assets`, `diagrams`, `html`, `build.ts`), the diagrams.
  - **Rule:** no edit to a closure file and no new import into one; if a fix needs one, a whole `learn:check` and `checked.json` go in that commit. Proof: plain `pnpm build` after each piece.
- **Pinned text and structure:**
  - `qa-fixes.ts`: Q11's `has` (`/learn/data/`'s old crumb) changes with the breadcrumbs, same commit (it has no `not`); Q16 keeps the runs-after markup; Q13, Q14 keep the map's text and the track summary.
  - The copy rule: `COPY_LINE` byte for byte in d2, f3, s1; no "native" or "introduced" in `layout.html`, `pages/` or `data/index.html`, comments included (the spec scans them). Setup's h2s stay exactly four.
  - `learn-map` pins the h1 texts, `.track-hours`, the title format, `#nav-status`, `header.site a[href="/learn/"]`, the `.badges li` texts and link text = title. `module-html.test.ts`'s MH4/5/9/16 strings change with the renderer, same commit. `curriculum.json` wording stays tied to 004 §2 and `course.test.ts`.
- **Performance budget:** transfer before the first run +≈ 45 KB of the 120 KB allowed (font 32,336 B preloaded, CSS ≈ +7 KB zstd, JS ≈ +3 KB, HTML ≈ +1–2 KB a page). CLS: the status line reserved, `font-size-adjust`, Copy in reserved strips, nothing inserted late; results follow a click. LCP: a text h1, font preloaded, `swap`. Measured with `$B/metrics.mjs` at Gate 2 and in the final checks.

### 4. Tests

**4.1 Build refusals: unit tests from a failure list, written before the code** (owner's rule: no E2E sees a build refusal). Each passes before its piece commits.
- **`tokenErrors`** (`assets.test.ts`, S1). Refuses: a changed value in the light, the dark and the forced block (one test each); a name docs.css declares in a block that tokens.css's lacks (dark `--pollen`); a family name tokens.css declares where docs.css doesn't (dark `--on-pollen`, which would drift from the home's inherited value); docs.css's light block missing one of the 10 (the list can't shrink silently); a block missing in either file, or one yielding no family name (a parser that matches nothing refuses, never passes). Passes: the committed docs.css and tokens.css, read from disk.
- **`sectionIndex`** (new `frame-html.test.ts`, S3): uses the h2's id, then its section's, then the slug (`Worked example` → `worked-example`; inline `<code>` read as text); skips an h2 inside a `<dialog>` (`module-html.ts:86`) and gives it no id; gives no index for 2 h2s; refuses an empty slug (`<h2>—</h2>`), naming the file.
- **`idErrors`** (new `pages.test.ts`, S3). Refuses: one id twice (two h2s slugging to `concept`; a slug equal to `q-<id>`, `t-<id>`, `species_taxonomy` at `schema-schema.html:11`, `main` or `toc-title`); an `href="#x"`, `data-copy`, `commandfor` or `aria-labelledby` token naming no id; a bare `href="#"`. Passes: every page of S3's plain build.
- **`focusableScrollers`** (`pages.test.ts`, S3): adds `tabindex="0"` to `pre` and to an element whose class list holds the token `table-wrap` or `diagram` (alone, first, middle, last); not to `table-wrapper` or `diagrams`; keeps an existing `tabindex`, in either attribute order.
- **Diagram tokens** (`diagrams.test.ts`, S7). Refuses: an off-family value in a light file and in a dark one (the default skin's `#bf4520`); light values in a `-dark` file; a family name missing; a colour token outside the family (`--link`); no `:root` token block (refuses, never passes); a recoloured source beside its old SVG. Passes: `--read` present or absent; font tokens ignored; the 44 committed files after S7.

**4.2 `e2e/learn-ui.spec.ts`** (new, after `docs-ui.spec.ts`; each piece writes its checks first).
- **History** (S2): on f3, edit an editor and Run; click an index link, the skip link and a `Runs after:` link; Back, Forward. The edit and the result stay, `main` is the same node (a marker set first), and no request goes to the page's URL. Back to another page still swaps (learn-map).
- **Copy** (S4; f3's editor after an edit, a d3 PostGIS block, an exercise's Show answer, a setup sample, `/learn/data/`'s generated citation): the clipboard holds the code or `.value`; the status says "Copied", then clears; the name is "Copy <id>"; no button inside `pre` or `code`; Enter and Space work; a denied write says "Copy failed"; without the Clipboard API (init script) no Copy shows.
- **Index** (S3): on exactly the modules, setup, the schema pages and `/learn/data/`, links equal to the h2s in order; scrolling sets `aria-current` on one link, natively and on the forced fallback (an init script hides `scroll-target-group` from `CSS.supports`); the rail is sticky at 1280, the current chip in view at 375; after a swap the new index tracks and the old listeners are gone.
- **Focus** (S2–S4): the first Tab is the visible skip link, Enter lands in `main`, which shows no ring; a ring (`:focus-visible`, outline not none) on a link, button, summary, textarea, pre, table-wrap and chip; a dialog opens with Close focused, Esc closes it, focus is back on Schema; a swap to a hash focuses the target; the band's `aria-current` and the description meta follow a swap into and out of `/learn/data/`.
- **No JS** (`javaScriptEnabled: false`; map, f3, d3, setup, playground, `/learn/data/`): the notice shows; no Run, Check, Stop, Reset, Copy, Mark done, Clear progress, Download CSV or Schema button shows, and the Schema link lands on its page; every block's code and recorded result shows; index links land on their heading; axe 0; the page fits 375.
- **Phone** (map, f3, g7, playground, setup, `/learn/data/` at 320 px, 375 px, 375 with root 200%, and 1280 at 200%): no sideways scroll; index chips, the band nav reachable; targets ≥ 24px (≥ 44 with `hasTouch`); code, tables and diagrams scroll inside their box. Plus reduced motion (`scroll-behavior` auto) and forced colors (current chip, tab and page underlined).

**4.3 Existing specs.**
- **`learn-walk`:** every page × 1280/375 × light/dark under axe, now `/learn/data/` in the layout too.
- **`learn-screens`:** adds the track page (`/learn/foundations/`), `playground` (replacing `$B/shots.mjs`) and `data`: 15 pages × 4. Before each shot it awaits `document.fonts.ready` and every `img`'s `decode()` (the dark `<source>` included).
- **Approved-track guard:** after each track's gate, the `sha256sum` of its shots (Foundations f3; Database architecture d3; GIS g3, g7; Spatial statistics s4, s5; ETL e2; Power BI p3; Capstone c1) goes to `<state>/approved/<track>.sha256`; later runs diff them, and a moved shot is opened and named at the next gate. S8 first runs learn-screens twice on one build: if a hash moves, the guard compares with Playwright's `toHaveScreenshot` against the approved PNGs (`snapshotPathTemplate` in the state folder) instead. No new dependency.

### 5. Track work and the clarity read

- **The read:** per track, before its steps, a worker reads the track page, then each lesson in curriculum order at 1280 light, as an adult who has done only the prerequisites; it runs every browser block and reads the recorded results.
- **It writes,** under `## Clarity reads`, a `### <Track> (<ids>)` of items `<T>-<n>`, each with: lesson and section; a quote of 15 words or fewer; the kind (undefined term, step jump, missing why, an exercise's success unclear, other); the fix, in final words; a ruling.
- **Rulings:**
  - **accepted (prose):** only if every number in it is in that page's recorded results (`checked/<id>.txt`, `e2e/__snapshots__/<id>.txt`); each term is defined once, at first use, or linked; records, never range; native and introduced only per §3; it links only built pages; a reworded `qa-fixes` `has` changes in the same commit and its `not` never comes back; `curriculum.json` wording changes with 004 §2 and `course.test.ts`.
  - **dropped,** with its reason: it breaks a rule above, the prerequisite already covers it, or it wants a better example (then a handoff note).
  - **block:** it names the block and the real error (a wrong result, a failing block, an unsolvable exercise); the coordinator rules, and the fix goes the 004 way.
- **Content changes:** each applied item gets a line under `## Content changes`.
- **Track polish:** only the track's own files: its `modules/<id>.html` (prose, `ol.steps`, captions), its `diagrams/<id>-*` (sources edited, both variants re-exported, family tokens kept) and its `curriculum.json` wording. A shared change a track needs (CSS, layout, renderers) is shared work: rerun learn-screens and name at the next gate any approved track's shot it moved (§4.3).

### 6. Order and risks

**Pieces.** Each writes its §4.1 tests and learn-ui checks first, and ends with plain `pnpm build`, an empty hash diff, its specs and a commit. Gate 1 settles the `build.ts` line before S2.

| # | Piece | Verify |
|---|---|---|
| S1 | Tokens, font, stylesheet: the `css/` split; `layout.html` drops `{{style}}` (`/learn/data/` keeps `site/style.css` until S2); the head's meta, preload and `@font-face`; `tokenErrors` | `assets.test.ts`, build, hashes, learn-walk |
| S2 | Chrome, with `/learn/data/` in the layout: band list + `{{nav}}`, `{{meta}}`, skip link, footer, the status line; `nav.ts` (same-page history, band and meta swap, focus, data route); `labMain`, `writeLabIndex` to `manifest.json` only, `assertCap` in `writeLearn`, the `build.ts` line (or its fallback); `site/style.css` and `styleSheet` deleted; Q11 | learn-map, learn-data, learn-ui history and focus, CLS (metrics) |
| S3 | Frame and index: `frame-html.ts` (crumbs, head, `sectionIndex`) for modules, setup, schema pages, data; `idErrors`; `focusableScrollers`' token match; `toc.ts` | `frame-html.test.ts`, `pages.test.ts`, learn-ui index, setup headings, learn-map crawl |
| S4 | Blocks, copy, dialogs, no JS: `blockHead`, `examples`, `copy.ts`, `dialogs.ts` + Schema links, `scripting: none`; the MH strings | learn-labs, learn-browser, learn-ui copy and no-JS |
| S5 | Results and cards: `num`, tabs, slip, tag labels | learn-browser, cards tests, the f3 snapshot |
| S6 | Course pages: map masthead, trays and tags, track page, prev/next cards, playground rail, `ol.steps` | learn-map, MH9 |
| S7 | Diagrams: 22 sources recoloured, 22 SVGs re-exported (each diff its token block alone), the `DIAGRAM_TOKENS` guard, the profile (Decisions) | `diagrams.test.ts`, build, shots |
| S8 | The phone, 200%, reduced-motion and forced-colors pass; learn-screens' new pages, waits and two-run check; the whole e2e, metrics, hash diff | → Gate 2 |

**What could break:**
- **A pinned string or selector** (§3): run learn-map, learn-labs and the QA rows in every piece. **"native" or "introduced" in a template comment:** fails the copy-rule spec.
- **Editing a closure file** (`cell.ts`, `sql.ts`, `course.ts` …): every lab goes stale, ≈ 10 minutes of `learn:check`.
- **A swap leaving the band, meta or index stale:** each swapped or re-initialised per signal; S2, S3 test it.
- **The sticky chip row hiding focus or a target:** `scroll-padding-top`. **An unknown pseudo-class dropping a rule:** always `:is(:target-current, .target-current)`.
- **A re-export moving more than tokens:** S7 diffs each SVG outside its token block; any other change stops S7 for a look.
- **Shot hashes moving with nothing changed:** S8's two-run check, then the pixel comparer. **Disk:** keep only the last two e2e artifact folders.

### Revision

MUST-FIX:
- **Fable 1, Astra 1** (same-page history wipes editors): new F1; `nav.ts` ignores a `popstate` that keeps the shown path and search and drops a swap in flight (§2.3); learn-ui History (§4.2), in S2.
- **Fable 2** (`scripts/build.ts` outside Scope): cut to one call line, PENDING for Gate 1 under Decisions, with an in-Scope fallback; the template keeps its path; `assertCap` moves inside Scope, to `writeLearn` (§2.1).
- **Fable 3, Astra 2** (S1 breaks `/learn/data/`): S1 drops only `layout.html`'s `{{style}}`; S2 deletes `site/style.css` and `styleSheet` with `labMain` (§2.1, §6).
- **Fable 4** (refusals without failure lists): §4.1 lists each guard's failures and its test file, written first; `sectionIndex`'s collision checks became one page-wide `idErrors`; `tokenErrors` compares, per block, the names docs.css declares there.
- **Astra 3** (diagrams by SVG edit): sources recoloured, both variants re-exported, re-export proven byte-stable; the guard checks the sources too (§2.8); the profile change and its restore on both machines under Decisions.

SHOULD-CONSIDER, all taken:
- **Fable 1** (shot hashes race): waits for fonts and images, a two-run check, the pixel comparer as fallback (§4.3).
- **Fable 2** (focus ring too wide): `[tabindex="0"]`; no ring on `main` or a swap's focus target (§2.7).
- **Fable 3** (prose samples are `pre.code`): `examples` runs before the block slots fill, and on `labMain`'s output (§2.4).
- **Fable 4** (three Decisions): the ported helpers, the scrollspy fallback, docs.css:2's stale comment (Decisions).
- **Fable 5** (status line): `min-height: 1lh` on editor pages; growth only after a click or on a failure; hidden where no engine runs (§2.3).
- **Astra 1** (Schema without JS or invoker commands): the button hides, a plain link to its page shows (§2.6, §2.7).
- **Astra 2** (description on swap): a `{{meta}}` slot, swapped with the band (§2.3).

## Review (Fable)

Verdict: APPROVE WITH CHANGES

From `0f8e25d`. All 11 findings hold at the lines cited (241 module h2s = 23 × 7 + 10 × 8, none with an id; 11 prose `<pre>` plus one generated; the three button rules; `nav.ts:37-44`). Also checked by running it:
- **Closure:** `importClosure` gives 27 files, and none is a file the design edits.
- **esbuild 0.28.2:** inlines a CSS `@import`; keeps `@media (scripting: none)`, `@property`, `scroll-target-group`, `:is(:target-current, …)` and `field-sizing`; refuses `url("/fonts/…")`.
- **No JS:** Chromium under Playwright's `javaScriptEnabled: false` matches `(scripting: none)`.
- **Diagrams:** each SVG holds each colour once, in its token block, so the swap reaches everything.
- **Setup's headings:** `learn-labs.spec.ts:269` counts level-2 headings; the index label is a `<p>` and closed dialogs aren't exposed, so the four stay four.

MUST-FIX

1. **In-page links refetch the page and wipe the learner's work.** Missed, and the index makes it the main path.
   - **Cause:** `nav.ts:58` swaps on every `popstate`, and Chromium fires `popstate` on a fragment navigation.
   - **Measured** on the built d1 (`/learn/database-architecture/keys/`): type in an editor, click an existing `Runs after:` link (`module-html.ts:96`). Result: one fetch of the same page, `<main>` replaced, the edit gone, focus on the h1. Back does it again and scrolls to 0.
   - **Why now:** today few pages have such links. §2.5's index and §2.3's skip link put them on every page, and F10's fix doesn't cover it, because the swap still happens.
   - **Fix, in S2:** `nav.ts` remembers the path and search it shows, and ignores a `popstate` that keeps both (the browser scrolls by itself).
   - **Test, in §4:** edit an editor, run it, click an index link, then Back. The text and the result stay, and the page isn't fetched.
2. **F1's fix needs `scripts/build.ts`, which the Brief's Scope doesn't list and the plan never names.**
   - Scope has `scripts/build/learn/**` and `scripts/build/html.ts` only.
   - `writeLabIndex` and `writeLearn` are called at `scripts/build.ts:82-85`, and `writeLearn` gets only `learnInputs` (`site.ts:104`).
   - The data page needs `learn.datasets` and `learn.contributions.datasets` (`data.ts:129-130`), which only `build.ts` holds. Moving `assertCap` (`data.ts:132`) after `writeLearn` is a `build.ts` edit too.
   - Name the edit in §2 (the new arguments, the cap call) and put it under Decisions as a scope addition for Gate 1.
   - Say the template stays at `site/learn/data/index.html`: the copy-rule spec reads that path (`learn-labs.spec.ts:298`).
3. **S1 breaks the build until S2.** S1 removes `site/style.css` and `{{style}}`, but `/learn/data/` inlines that file through its own template until S2 (`data.ts:12,129`, `page.ts:49`, `data/index.html:8-9`). Move the removal to S2, with `labMain`, or move the data page into S1.
4. **The new build refusals have no failure lists and no stated proof.**
   - **Which:** `tokenErrors`, `sectionIndex`'s refusals, `checkDiagrams`'s accent guard, and the `focusableScrollers` change. No E2E can see a build refusal fail.
   - **The gap:** §3 says "no new unit tests" and §4 lists only e2e. The owner's rule is to list the ways it can fail first, then write the code.
   - **Fix:** add each guard's failure list to §4, with its tests written before the code (`assets.test.ts`, `diagrams.test.ts`, `module-html.test.ts`, or a new `frame-html.test.ts`).
   - **`tokenErrors`, at least:** a changed value in each of the light, dark and forced blocks; a name missing from `tokens.css`; and no token found in either file, which must refuse (a parser that matches nothing would pass).
   - **Its rule, restated:** docs.css's dark block sets 7 of the 10 names and its forced block 8 (`docs.css:26-31`). So compare, per block, the names docs.css declares there, not "10 names in three blocks".
   - **`sectionIndex`, at least:** a duplicate slug; empty text; a slug equal to an id already on the page (`q-…`, `t-…`, `species_taxonomy` at `schema-schema.html:11`, `main`, `toc-title`); an h2 inside a `<dialog>` (`module-html.ts:86`), which must not be indexed; and 2 h2s, which give no index.

SHOULD-CONSIDER

1. **The approved-track guard may raise false alarms.** `learn-screens.spec.ts:44-49` shoots right after `emulateMedia`, without waiting for the dark `<picture>` source or `document.fonts.ready`, and a web font with `swap` adds a second race. Before relying on sha256, run learn-screens twice on one build and diff the hashes. If they move, wait for fonts and images before each shot, or compare pixels with Playwright's comparer (no new dependency).
2. **The focus ring selector is too wide.** `[tabindex]` in §2.7 also catches `main[tabindex="-1"]`, which rings the whole page after the skip link, and the h1 a swap focuses, which is exempt today (`learn.css:87`). The home's rule has no `[tabindex]` (`docs.css:57`). Use `[tabindex="0"]`, or say the ring is wanted.
3. **Prose samples already are `pre.code`** (`setup.html:25`, `d1.html:74`, `e5.html:39`), the same class block code gets (`module-html.ts:130`). Say the `div.example` pass runs on the fragment before the block slots are filled, so it can't wrap a block's code. It also has to reach `labMain`'s two samples, one of them generated (`page.ts:65`).
4. **Three things belong under Decisions and aren't there.**
   - `copy.ts` and `toc.ts` port docs.js's `report()` and scrollspy. Tokens got a drift guard; these get nothing. Record that the home's files being out of scope causes the copy, with a handoff note to share them later.
   - The scrollspy fallback departs from its guide. The Brief wants each conflict under Decisions, and it's only under Guides used.
   - `docs.css:2`'s comment ("Learn, which keeps site/style.css") goes stale, and fixing it would move `dist/index.html`.
5. **The reserved status line.** One reserved line fixes the 0 → 1 shift. At 375 px the changed-tables text (`app.ts:16,24`) and the failure text (`engine.ts:246`) wrap to more. Say whether the slot is a `min-height`, which still shifts, or fixed, and what a page with no engine shows there (map, tracks, schema pages, `/learn/data/`).

## Review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. Preserve editor state during lesson-index navigation. Back or Forward between two sections currently replaces `<main>`, discarding edited SQL and displayed results. Handle same-page history changes without a page swap. Verify both edits and results survive. [nav.ts](/home/critter-ai/orca/workspaces/critwire/learn-redesign/site/learn/src/nav.ts:58)
2. Move stylesheet removal from S1 to S2. The standalone `/learn/data/` renderer still imports `styleSheet` and reads `site/style.css`. Removing either in S1 breaks that step’s required plain build. [data.ts](/home/critter-ai/orca/workspaces/critwire/learn-redesign/scripts/build/learn/data.ts:129)
3. Recolor the diagram HTML sources and regenerate both SVG variants. The proposed direct SVG edits violate the repository’s re-export rule. If the authoring palette also changes outside Git, document how to restore it on both machines. [AGENTS.md](/home/critter-ai/orca/workspaces/critwire/learn-redesign/AGENTS.md:67)

SHOULD-CONSIDER:

1. Give Schema controls an ordinary link fallback for browsers with JavaScript disabled and no native dialog-command support.
2. Synchronize the page description on navigation into and out of `/learn/data/`. The proposed swap updates the title and header but can leave the previous page’s description in place.

## Steps

From `04e50d7`. `S=/srv/critter-ai/agent-state/orca/critwire-learn-redesign`, `B=$S/baseline`. S1–S8 are Architecture §6's pieces under the same numbers (§2, §4 and Decisions cite them); S9 prepares gate 2; then three steps per track, in curriculum order; S31 runs Verification.

**Every step**
- **Start:** `git fetch origin --prune`; clean tree on `kc0588615/learn-redesign`; read the § parts it names.
- **Tests first:** its §4.1 unit tests and its `e2e/learn-ui.spec.ts` checks, seen failing before the code (Failure modes).
- **Checks:** `pnpm typecheck`; `pnpm test`; plain `pnpm build`; **the hash diff** (`{ find dist/learn/data -type f ! -path dist/learn/data/index.html; echo dist/index.html; } | LC_ALL=C sort | xargs sha256sum | diff $B/hashes.txt -`: no output); then `E2E_ARTIFACTS=$S/runs/s<n> pnpm exec playwright test <its specs>`. Only gate steps run the whole suite.
- **Finish:** tick it, one Log line (UTC, what, checks), commit code and plan as `S<n>: …` (why; ends with the Co-Authored-By line), push.
- **Labs stay fresh (§3):** no edit to, or new import into, the 27-file closure. If plain build says `lab <id> is stale`, undo that edit, or run a whole `pnpm learn:check` and commit `checked.json` in the same commit.
- **Pinned text (§3):** a step that changes a template, renderer or lesson has learn-map, learn-labs and learn-walk (QA rows, axe) among its specs.
- **Disk:** keep the newest two folders under `$S/runs/`, deleting older ones before a run writes; never delete `$B/`, `$S/approved/` or `$S/final/`.
- **Too big:** split into `S<n>a`, `S<n>b`, each with its own checks; do the first.
- **Gate fixes:** what Danby asks for at a gate is fixed before it resolves (Brief). The coordinator adds `S<p>a`, `S<p>b`… after that gate's prepare step `S<p>`; the last reruns `S<p>`'s checks. Letters keep every S-number cited here valid.

**Shots and approvals** (§4.3)
- `SHOTS=$(echo {map,track,setup,schema-lab,playground,data,f3,d3,g3,g7,s4,s5,e2,p3,c1}-{1280,375}-{light,dark}.png)`: learn-screens' 60 shots after S8, at the top of `E2E_ARTIFACTS`.
- **Groups,** with the gate that approves each: shared (2): map, track, setup, schema-lab, playground, data · foundations (3): f3 · database-architecture (4): d3 · gis-in-sql (5): g3, g7 · spatial-statistics (6): s4, s5 · etl (7): e2 · power-bi (8): p3 · capstone (9): c1.
- **Gate record** (each prepare step): `mkdir -p $S/gates/<n> && (cd $S/runs/gate-<n> && sha256sum $SHOTS) > $S/gates/<n>/screens.sha256`.
- **Approval record** (first thing after Danby approves gate n, from its last run): `grep -E '  (<pages>)-' $S/gates/<n>/screens.sha256 > $S/approved/<group>.sha256` (pages `|`-joined, as `(g3|g7)`); copy those PNGs from `$S/runs/gate-<n>/` to `$S/approved/<group>/`.
- **Guard:** `(cd <run> && sha256sum -c --quiet $S/approved/*.sha256)`. Each `FAILED` line is a moved approved shot: open it beside `$S/approved/<group>/`'s and name it, with its cause, in the Log line and worker_done for the next gate (Brief). If S8 chose the pixel comparer, use the record and guard commands it wrote under Decisions instead.

### Shared layer

- [x] S1. **Tokens, font, stylesheet** (§2.1, §2.2; F3, F4). Tests first: §4.1 `tokenErrors` in `scripts/build/learn/assets.test.ts`. Code: `site/learn/src/css/{tokens,base,chrome,frame,blocks,results,course}.css`, imported in order by `site/learn/src/learn.css` (still the one CSS entry); today's `learn.css` and `site/style.css` rules move in, one button rule, no hard-coded colour. `tokenErrors` in `scripts/build/learn/assets.ts`, called from `readLearnInputs` (`site.ts`). `layout.html` drops `{{style}}` and gains the `color-scheme` meta, the font preload and the inline `@font-face`, `{{fontUrl}}`/`{{fontLicenseUrl}}` from `docs.ts`'s `FONT`/`FONT_LICENSE`, filled in `pages.ts` (which stops reading `site/style.css`); body `font-size-adjust: .496`. `site/style.css` and `html.ts`'s `styleSheet` stay for `/learn/data/` until S2. Specs: learn-walk, learn-map, learn-labs, learn-screens, learn-timing (setup median ≤ 4,350 ms with the preload).
- [x] S2. **Chrome; `/learn/data/` in the layout** (§2.1, §2.3; F1, F2, F6, F8, F11). Tests first: learn-ui History, and the Focus checks for the skip link, `main` without a ring, a swap to a hash, and the band's `aria-current` and description meta following a swap into and out of `/learn/data/`. Code:
  - `layout.html`: skip link; `header.site` (wordmark, `<nav aria-label="Learn">` list from `{{nav}}`, `#engine-status`, `#nav-status`); `{{meta}}`; `<main id="main" tabindex="-1">`; footer font line. `pages.ts` fills `{{nav}}` (`aria-current="page"` on the exact page) and `{{meta}}`. Status-line CSS (`body:has(main textarea)`, `body[data-engine]`).
  - `site/learn/src/nav.ts`: `shown`, same-page `popstate` without a swap, band nav and meta swapped, focus on the hash target else the h1, `LEARN_PAGE` admits `/learn/data/` itself, nothing below it.
  - `/learn/data/`: `site/learn/data/index.html` becomes a main-only fragment (head and `<style>` out, its table rules into `css/results.css`; its crumb stays until S3, so Q11 holds); `page.ts` → `labMain`; `data.ts`'s `writeLabIndex` writes only `manifest.json`; `site.ts`: `learnPages` adds the data page, `writeLearn` reads the published `manifest.json` and calls `assertCap("dist/learn/data/", …)` after writing it (so `index.html` counts); `scripts/build.ts`: line 85 and header lines 2–3 as Decisions approved, nothing else; `site/style.css` and `styleSheet` deleted.
  - Specs: learn-ui, learn-data, learn-map, learn-labs (its copy rule scans `data/index.html`), learn-walk. Then `pnpm exec tsx $B/metrics.mjs $S/runs/s2/metrics.json`: f3 and playground CLS ≤ 0.05 at both widths; Log the values (Baseline 0.0137 / 0.0332).
- [x] S3. **Frame and lesson index** (§2.5; F7, F8, F12). Tests first: §4.1 `sectionIndex` (new `scripts/build/learn/frame-html.test.ts`), `idErrors` and `focusableScrollers` (new `scripts/build/learn/pages.test.ts`); learn-ui Index. Code: `scripts/build/learn/frame-html.ts` (`framed`, `sectionIndex`), used by the renderers of modules (`module-html.ts`), setup, the schema pages (`schema-html.ts`) and `/learn/data/` (`labMain`: its crumb and section nav give way to the frame's); `idErrors` in `pages.ts`, thrown by `renderPage` naming the page; `focusableScrollers`' class-token match; `site/learn/src/toc.ts`, run by `app.ts` on the page's signal; rail and chip row in `css/frame.css` (`scroll-padding-top`). Same commit: `e2e/qa-fixes.ts` Q11's `has` to the new crumb (it has no `not`); MH9's head strings. Specs: learn-ui, learn-labs (setup's four h2s), learn-map (crawl), learn-data, learn-walk.
- [x] S4. **Blocks, copy, dialogs, no JS** (§2.4, §2.6, §2.7; F5, F9, F10). Tests first: learn-ui Copy, No JS, and the dialog Focus check. Code: `blockHead(b, { label, tools })` in `module-html.ts` for the editor, exercise, skip, lab and Power BI heads; `examples(html)` in `frame-html.ts`, on each page's fragment before its block slots fill and on `labMain`'s output; `site/learn/src/copy.ts` (the home's `report()`) and `dialogs.ts` (only without invoker commands); Schema buttons with `command`/`commandfor` beside `a.schema-link`; `<dialog closedby="any">`, Close `autofocus`; `pages/module.ts` drops `wireCopy` and `wireDialog`; `app.ts` runs copy and dialogs on the page's signal; the `@media (scripting: none)` rules. Same commit: MH4, MH5, MH16 strings. Specs: learn-ui, learn-labs (reads `pre` text), learn-browser, learn-data, learn-walk, learn-map.
- [x] S5. **Results and cards** (§2.6 Results). `site/learn/src/results.ts`: the slip, `.result-summary`, `th.num`/`td.num` (every non-NULL value in the column a number, read from the Result; `cell.ts` untouched: closure), tabs without `aria-controls`, selected = weight + bar. `cards.ts`: tag labels, `scripts/learn/cards.test.ts`'s strings in the same commit. CSS in `css/results.css`. Specs: learn-browser, learn-screens (f3's snapshot match; `e2e/__snapshots__/` untouched), learn-walk.
- [ ] S6. **Course pages** (§2.6 Map/track, Prev/next, Lab steps; Visual direction's Layout). Map masthead in `main` (h1, lead, a fresh inline-SVG tag drawing); `section.track#<id>` trays of `li[data-module]` tags (`.module-title`, `.badges` tools and hours only, `.prereqs`, `.done` "✓ done"); the map's nav named "Course pages"; the track page; `nav.prev-next` cards; the playground's rail; `class="steps"` on the 18 bare lab `<ol>`s (g1–g7, s1–s6, e1–e5; a class only). Files: `map-html.ts`, `module-html.ts`, `pages/{map,track,playground}.html`, `css/course.css`, those modules. Same commit: MH9's prev/next strings. Specs: learn-map (h1s, `.track-hours`, titles, `#nav-status`, `.badges li`, link text = title), learn-browser (playground), learn-labs, learn-walk (Q13, Q14).
- [ ] S7. **Diagrams** (§2.8; Decisions: the profile). Tests first: §4.1 diagram tokens in `scripts/build/learn/diagrams.test.ts`. Code: `DIAGRAM_TOKENS` and `checkDiagrams`' guard in `scripts/build/learn/diagrams.ts`. Then, in order: copy `~/.diagram-design/profiles/critwire.md` to `$S/diagram-profile/critwire.md.orig`; swap the token block of the 22 sources `site/learn/diagrams/*.html` by `$S/mocks/build/recolor.mjs`'s table; re-export each to its `.svg` with diagram-design's `export_svg.py --system-fonts` (no hand edit); each of the 22 SVGs equals `git show HEAD:<file>` once both `:root` token blocks are cut (a scratchpad script; any other difference stops the step: escalate); set the profile's Tokens table, `notes:` and `updated:` from `DIAGRAM_TOKENS` and save the result as `$S/diagram-profile/critwire.md`; add the handoff item for WSL's copy (`/srv/critter-ai/handoff/critwire.md`, with Decisions' restore steps). Specs: learn-walk, learn-screens (g3, g7, s4, e2), learn-labs.
- [ ] S8. **Phone, 200% text, reduced motion, forced colors; learn-screens** (§2.7, §4.2 Phone, §4.3). Tests first: learn-ui Phone, reduced motion and forced colors. Code: the CSS fixes they need (targets 24/44 px, the forced-colors token map and underlines, diagram images `forced-color-adjust: none`). `e2e/learn-screens.spec.ts` adds `track` (`/learn/foundations/`), `playground` and `data` (15 pages × 4 = `$SHOTS`) and awaits `document.fonts.ready` and every `img`'s `decode()` before each shot. Two-run check on one build: learn-screens into `$S/runs/s8-a` and `$S/runs/s8-b`, then `diff <(cd $S/runs/s8-a && sha256sum $SHOTS) <(cd $S/runs/s8-b && sha256sum $SHOTS)`. No output: the sha256 guard above. Any line: the pixel comparer of §4.3 (`toHaveScreenshot` against `$S/approved/`, on only when an env var names that folder, so plain `pnpm e2e` passes before any approval), with its record and guard commands under Decisions. Specs: learn-ui, learn-screens, learn-walk, learn-map.
- [ ] S9. **Prepare gate 2** (`after shared layer`). Plain `pnpm build` (a stale lab: whole `pnpm learn:check`, commit `checked.json`, build again); the hash diff; `E2E_ARTIFACTS=$S/runs/gate-2 pnpm e2e`: every test passes, none skipped or flaky, learn-timing included; the gate record; `pnpm exec tsx $B/metrics.mjs $S/gates/2/metrics.json` and V10's budget command on it, exit 0. `dist/` stays as built, for the preview. Log: test count, metrics before → after. The tour, preview and gate are the coordinator's.

### Tracks

Each track is three steps. The architecture names no track-specific polish (§5 keeps polish to a track's own files; the lab lists' `ol.steps` is S6's), so polish the read or Danby asks for goes into Apply.

- **Read** (reads only; the plan is the one file it changes):
  1. The approval record of the gate before it.
  2. Plain `pnpm build`; `preview start critwire` (:4310; `preview stop critwire` at the end). Read the track page, then each lesson in curriculum order at 1280 light, per §5: as an adult who did only the prerequisites, running every browser block, reading every recorded result (`site/learn/labs/checked/<id>.txt`, `e2e/__snapshots__/<id>.txt`).
  3. Under `## Clarity reads`, `### <Track> (<ids>)`: items `<L>-<n>` (L = F, D, G, S, E, P, C), each with lesson and section, a quote of ≤ 15 words, the kind, the fix in final words, and its ruling by §5 and the Brief's Decision rules: accepted; dropped with its reason (a better-example item also noted in the handoff file); or block, naming the block and its real error.
  4. Commit the plan only, `S<n>: clarity read <track>`. worker_done lists the block items; the coordinator rules on them under Decisions before Apply.
- **Apply:**
  - Each accepted item in its lesson (`site/learn/modules/<id>.html`; a title or question in `curriculum.json`, with 004 §2 and `scripts/learn/course.test.ts`), plus what Danby asked of this track at an earlier gate. One line each under `## Content changes`: item · lesson · what was unclear · what changed.
  - Test rules (Brief): a reworded `qa-fixes.ts` `has` changes in the same commit, and its `not` never comes back; `COPY_LINE` byte for byte on d2, f3, s1; native and introduced nowhere else but the block `e4-list-rows`; setup's headings stay.
  - Block fixes the coordinator approved, each its own commit, the 004 way: `plans/004-learn-curriculum.md`, the block file and its recorded result together; `pnpm learn:port --check all`; `pnpm build --draft && pnpm learn:check --update && pnpm build`; `checked/`, `checked.json` and snapshots committed with 004.
  - Specs: learn-labs, learn-walk, learn-map, learn-browser.
- **Prepare gate n:** plain `pnpm build` (a stale lab: whole `pnpm learn:check`, commit `checked.json`, build again); the hash diff; `E2E_ARTIFACTS=$S/runs/gate-<n> pnpm e2e`: every test passes, none skipped or flaky; the gate record; the guard over `$S/runs/gate-<n>`, every moved shot named. `dist/` stays as built, for the preview.

- [ ] S10. Read Foundations (f1–f4); approval record: shared (gate 2). f3 holds a `COPY_LINE`.
- [ ] S11. Apply Foundations.
- [ ] S12. Prepare gate 3 (`after foundations`).
- [ ] S13. Read Database architecture (d1–d6); approval record: foundations (gate 3). d2 holds a `COPY_LINE`; d6's star blocks are replayed by p2–p4 (a d6 block fix: `--module p2|p3|p4` is slow, not a regression).
- [ ] S14. Apply Database architecture.
- [ ] S15. Prepare gate 4 (`after database-architecture`).
- [ ] S16. Read GIS in SQL (g1–g7); approval record: database-architecture (gate 4). g7's raster blocks say `-- needs: raster`; a g7 block over 20 s is restructured, never given a longer `statement_timeout`.
- [ ] S17. Apply GIS in SQL.
- [ ] S18. Prepare gate 5 (`after gis-in-sql`).
- [ ] S19. Read Spatial statistics (s1–s6); approval record: gis-in-sql (gate 5). s1 holds a `COPY_LINE`; SQL and PySAL agree for Moran, Gi\*, LISA and zonal (`scripts/learn/agree.ts`), so a block fix changes its pair; `--module s5` is slow.
- [ ] S20. Apply Spatial statistics.
- [ ] S21. Prepare gate 6 (`after spatial-statistics`).
- [ ] S22. Read ETL (e1–e5); approval record: spatial-statistics (gate 6). native and introduced stay in `e4-list-rows`, never e4's prose.
- [ ] S23. Apply ETL.
- [ ] S24. Prepare gate 7 (`after etl`).
- [ ] S25. Read Power BI (p1–p4); approval record: etl (gate 7). `.m`/`.dax` blocks; a `.dax` block's `// twin:` is a PostGIS block of its page.
- [ ] S26. Apply Power BI.
- [ ] S27. Prepare gate 8 (`after power-bi`).
- [ ] S28. Read Capstone (c1); approval record: power-bi (gate 8). A fix to `c1-feed-file` rewrites `checked/c1-feed.json` through `learn:check --update`; the build checks the feed's credits.
- [ ] S29. Apply Capstone.
- [ ] S30. Prepare gate 9 (`after capstone`).
- [ ] S31. **Verification:** approval record: capstone (gate 9); then `## Verification` V1–V12 into `$S/final/`. A failure gets a fix step `S31a` with its checks, then V1–V12 again.

### Failure modes

Unit tests first, from §4.1's failure lists (owner's rule; no E2E sees a build refusal): `tokenErrors` (S1), `sectionIndex`, `idErrors`, `focusableScrollers` (S3), the diagram tokens (S7). S3 added one: `splitHead` (`frame-html.ts`) refuses a page that doesn't start with its `<h1>` (optional) and `<p class="lead">`, naming the file (a lead missing, or not first, would land under the index); FH8 in `frame-html.test.ts`, seen failing first. Each is written and seen failing before its code, and lands in the same commit. No other build refusal is planned; a step that adds one lists its failures here first.

### Risks

- **Base drift:** `origin/main` is `c3c7b2b` today. If it moves, Release's rebase reruns Verification, and a file main changed under `dist/learn/data/` or `dist/index.html` shows in V6: explain it under Decisions. A docs.css change on main makes `tokenErrors` refuse: tokens.css follows it.
- **learn-timing** (setup ≤ 4,350 ms): the preload and the bigger stylesheet add bytes; S1 and every gate run it.
- **Shot hashes moving with nothing changed:** S8's two-run check picks the guard.
- **Disk:** 7.7 GB free; an e2e run is ≈ 0.95 GB. Two in `$S/runs/`, plus `$B/e2e` and `$S/final/e2e`: ≈ 4 GB at the end.

## Clarity reads

## Verification

Final checks, on the final commit, from the repo root, one at a time. `S`, `B` and `SHOTS` as in Steps; `F=$S/final`. Before: `git fetch origin --prune`; `git status --porcelain` empty; `ss -ltn | grep -E ':310[0-2]\b'` empty; `$S/runs/` pruned to its newest folder; `mkdir -p $F`. Each check's output goes to `$F/<V>.log` (`2>&1 | tee`). A review or preview fix afterwards reruns V1–V12 into `$F/` (Brief).

1. **V1** `pnpm typecheck`: exit 0.
2. **V2** `pnpm test`: 0 failures; Baseline's 824 plus §4.1's new tests.
3. **V3** `pnpm build` (plain): exit 0.
4. **V4** `pnpm learn:port --check all`: every ported file equals 004 (Baseline: 34 pages, 552 files).
5. **V5** `pnpm learn:check` (whole, ≈ 10 min, `.venv-learn`): ok, every block equal to its recorded result. Then `git status --porcelain`: empty, or only `site/learn/labs/checked/checked.json`, committed as `Verification: checked.json` and pushed, then V3 again.
6. **V6** the hash diff, `> $F/hashes.diff`: empty, `dist/index.html` included. Any line is explained under Decisions.
7. **V7** `E2E_ARTIFACTS=$F/e2e pnpm e2e`: every test passes, none skipped or flaky (Baseline's 185, learn-screens' 3 new pages, learn-ui's), learn-walk (axe on every Learn page at 1280 and 375, light and dark; QA rows), learn-screens and learn-timing included. `pnpm exec playwright test --list e2e/learn-ui.spec.ts` lists tests for history, copy, the index, focus, no JS and the phone. **Artifact:** `$F/e2e/` (`playwright-report/`, `results.json`, traces and screenshots in `test-results/`, the 60 shots); reproduce: `pnpm build && E2E_ARTIFACTS=<dir> pnpm e2e`.
8. **V8** the guard over `$F/e2e`, `> $F/approved.check 2>&1`: empty, or only shots already named at their gates, listed in the Summary.
9. **V9** screens: `mkdir -p $F/screens && (cd $F/e2e && cp $SHOTS $F/screens/)`, then `pnpm exec tsx $B/shots.mjs $F/shots` (the playground by the Baseline's method). Names match `$B/screens/` for before and after; track and data are new.
10. **V10** `pnpm exec tsx $B/metrics.mjs $F/metrics.json`, then the budget:
    ```sh
    node -e 'const [b,f]=process.argv.slice(1).map((p)=>require(p).pages),body=(p,k)=>p.requests.before.filter((r)=>r.kind===k).reduce((a,r)=>a+r.body,0);let bad=0;for(const k of Object.keys(b)){const o=b[k],n=f[k];for(const [m,v,lim,eq] of [["cls",n.clsMax,0.05],["lcp",n.lcpMedianMs,o.lcpMedianMs+150],["before",n.beforeFirstRun.bytes,o.beforeFirstRun.bytes+120000],["engine",body(n,"engine"),body(o,"engine"),1],["extension",body(n,"extension"),body(o,"extension"),1]]){const ok=eq?v===lim:v<=lim;bad+=!ok;console.log(k,m,v,ok?"ok":"FAIL",eq?"=":"<=",lim)}}process.exit(bad?1:0)' $B/metrics.json $F/metrics.json | tee $F/budget.txt
    ```
    Passing: exit 0. Per page (map, f3, playground) and width (1280, 375): CLS ≤ 0.05; LCP median ≤ the Baseline's + 150 ms; bytes before the first run ≤ the Baseline's + 120,000; the engine's and extension's body bytes equal the Baseline's (they load as today). Checked on the Baseline against itself: exit 0.
11. **V11** the release smoke's dry run (its config's local mode), so the live smoke, QA rows on the origin included, passes before the merge:
    ```sh
    mkdir -p $F/release-dry
    CRITWIRE_DIST=$PWD/dist CRITWIRE_FIXTURES=$PWD/e2e/fixtures E2E_ARTIFACTS=$F/release-dry caddy run --config e2e/Caddyfile --adapter caddyfile >/dev/null 2>&1 & C=$!
    curl -sf --retry 30 --retry-connrefused --retry-delay 1 -o /dev/null http://127.0.0.1:3100/
    RELEASE_ORIGIN=http://127.0.0.1:3100 E2E_ARTIFACTS=$F/release-dry pnpm exec playwright test -c playwright.release.config.ts; R=$?; kill $C; exit $R
    ```
    Passing: exit 0.
12. **V12** the plan's logs: one `## Content changes` line per applied item, counted per track; every guide named in code or Decisions under `## Guides used`, with its quote; `$S/tours/` holds a tour and its answers for stops 2–9; `## Gates` holds Danby's words at every stop.

Then the Log line (each V's result) and the Summary's numbers: test and e2e counts; metrics before and after (`$B/metrics.json`, `$F/metrics.json`); the hash diff; content changes per track. Commit `Verification: …`, push.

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

Architecture (§2; quotes verbatim from modern-web-guidance):
- `copy-button`:
  - a status beside the button, never the button's own text ("a button's children are presentational, so a live region inside one is not reliably announced");
  - a block id in each name ("several bare "Copy" buttons are indistinguishable to screen readers");
  - never disabled ("DO NOT disable the button while showing feedback").
- `accessibility`:
  - the skip link ("Provide skip links prior to repeated content like site headers with navigation");
  - one main, swapped whole ("Use one `<main>` landmark per page").
- `html`:
  - focus on the target after a swap ("DON'T use `node.focus({ preventScroll: true })` without usability validation"; "DO move focus to the start of newly injected content when it is added in direct response to a user action");
  - `closedby` ("Use the `closedby="any"` attribute to enable native "light-dismiss"").
- `dialog`:
  - invoker commands, with a script fallback ("DO open declaratively with `command="show-modal"` and `commandfor` on a `<button>`");
  - Close autofocused ("DO put `autofocus` on the primary control or first field.");
  - no code to return focus ("DON'T write code to return focus on close. The browser returns it to the invoker.").
- `scrollspy`:
  - the fallback kept from home D9, the landing line rather than the guide's observer ("For browsers that do not support `scroll-target-group`, you should use a fallback based on the `IntersectionObserver` API": a deviation, reasoned in §2 Rejected alternatives);
  - `:is()` selectors ("DO NOT use `nav a:target-current, nav a.target-current`").
- `performance`: font preload ("`preload` | Same-origin asset needed *now* for rendering | Hero images, render-blocking fonts").
- `visually-stable-font-fallbacks`: `font-size-adjust: .496` ("The `font-size-adjust` property solves this by normalizing the size of the font based on a specific metric").

Revision (quotes verbatim from modern-web-guidance):
- `stack-drill-down`: `nav.ts` keeps the path it shows itself instead of reading it from history, so a same-page `popstate` doesn't swap ("Tracked manually because history.state on a popstate event tells us the destination depth but not where we came from.").

S1 (quotes verbatim from modern-web-guidance):
- `dark-mode`: `color-scheme: light dark` on `:root` in `tokens.css`, plus the head's meta ("MANDATORY: Apply the `color-scheme` property to the `html` element or the `:root` pseudo-class.").
- `color`: `tokens.css`'s forced-colors block maps every colour token, Learn's sheet, on-moss, rust, mat and scrim included ("Define system color fallbacks for color tokens using `@media (forced-colors: active)`."); disabled buttons dashed as well as dimmed.
- `visually-stable-font-fallbacks`: body `font-size-adjust: 0.496`, none on code, pre and textarea ("The `font-size-adjust` property solves this by normalizing the size of the font based on a specific metric").

S2 (quotes verbatim from modern-web-guidance):
- `accessibility`:
  - skip link first in the body, to `<main id="main" tabindex="-1">` ("Provide skip links prior to repeated content like site headers with navigation");
  - hidden until focused, then fixed at the top corner, so it moves nothing ("a skip link to the main content typically wants fixed positioning at the top-left of the viewport so the rest of the page doesn't shift");
  - `main` and a swap's `tabindex="-1"` target keep `outline: none`: they take focus only by script or the skip link, never by Tab, as on the home (Architecture §2.7), against "Don't disable browser native focus indicators without providing a replacement custom focus indicator", which is about controls.
- `navbar`: the band's list, `aria-current="page"` set at build time on the exact page, weight plus a 3px moss underline ("Set it at build time or with JavaScript, and use `[aria-current="page"]` as the CSS styling hook"; "Do not indicate the current page with color alone").
- `html`: after a swap, focus on the URL's target (`tabindex="-1"` if it can't take it), else the h1, without `preventScroll` ("DO move focus to the start of newly injected content when it is added in direct response to a user action"; "DON'T use `node.focus({ preventScroll: true })` without usability validation").
- `stack-drill-down` (as in Revision): `nav.ts`'s `shown` page key; a same-page popstate doesn't swap ("Tracked manually because history.state on a popstate event tells us the destination depth but not where we came from.").


S3 (quotes verbatim from modern-web-guidance):
- `breadcrumbs`: `nav.crumbs` (`aria-label="Breadcrumbs"`, an `ol`), the page itself a link with `aria-current="page"`, separators from CSS ("Mark the current page, the last item, as a link with `aria-current="page"`. Keep it a link (not plain text) so the trail structure stays consistent."; "Dividers are decorative. Do not put them in the markup as text."); current crumb by ink and weight ("Keep a non-color cue on the current page, such as font weight").
- `scrollspy`: `scroll-target-group: auto` on `nav.toc`, `:is(:target-current, .target-current)`, aria-current mirrored from the next frame ("MANDATORY: For accessibility, the visual state must be mirrored with `aria-current`."; "DO NOT use `nav a:target-current, nav a.target-current`"). Deviation: no `tabindex="-1"` on each target ("Each section must have a unique ID matching a link fragment in the <nav> and tabindex="-1" so it can receive focus"): a fragment link already moves the browser's sequential-focus start point to its target, and `nav.ts` gives a swap's hash target `tabindex="-1"` when it focuses it; 241 more attributes would buy nothing a test can see. The landing-line fallback stays (Decisions, revision).
- `scrollability-affordance-hints`: the chip row's edge fades, behind `@supports` ("MANDATORY: Register `--fade-start` and `--fade-end` with `@property`.").
- `state-aware-sticky-headers`: `html:has(main nav.toc) { scroll-padding-top: var(--chip-row) }` ("Add `scroll-padding-top` to the scrollport and set the value to be equal or greater than the sticky element's height."); learn-ui checks an anchor lands below the row at 375.
- `accessibility`: the index, crumbs and head inside `main`'s frame ("Place all content within landmarks").

S4 (quotes verbatim from modern-web-guidance):
- `copy-button`:
  - "Copy" visible, the block id or "sample n" in a visually hidden span, no `aria-label` ("If the button shows visible text, that text is the name; do not add an `aria-label` that differs from it.");
  - the status beside the button, outside it ("a button's children are presentational, so a live region inside one is not reliably announced");
  - a repeat gets a no-break space ("when a message repeats, append a no-break space (`\u00A0`) so it differs"); never disabled ("DO NOT disable the button while showing feedback").
  - Deviation: `data-copy` and one delegated click (home D10), not `command="--copy"`: one wiring path, as on the home.
- `declarative-dialog-popover-control`: Schema and Lab schema open by `command="show-modal"` + `commandfor` ("Use the `show-modal` command specifically when you need to open a dialog as a modal."); `dialogs.ts` checks the prototype ("Feature detect support by checking for the `commandForElement` property on the `HTMLButtonElement` prototype."). Deviation: no polyfill (Brief); the fallback calls `showModal()`.
- `dialog`: Close `autofocus` ("DO put `autofocus` on the primary control or first field."); `dialog:modal` and `::backdrop` contain overscroll ("MANDATORY (both rules): without them, scrolling over the backdrop or inside the dialog scrolls the page behind it"); `closedby` as an extra ("DO treat `closedby` as progressive enhancement. `Esc` and the mobile back gesture already close modals without it.").
- `light-dismiss-a-dialog`: `<dialog closedby="any">` ("Use `closedby="any"` to enable light-dismiss declaratively."). Its click-outside script for Safari is not added (Decisions).
- `@media (scripting: none)`: searched ("detect javascript disabled scripting media"), no guide covers it; used per Architecture §2.7.

S5 (quotes verbatim from modern-web-guidance):
- `tabs`:
  - no `aria-controls` ("Do not add `aria-controls` to the tabs: no screen reader uses it.");
  - selected tab: ink plus a 3px moss bar, a border on `::after`, no weight change ("Do not apply any styling that changes the dimensions of the tab (e.g., `padding`, `border`, `margin`, `font-size`, `font-weight`, etc)."; "Draw the underline with a border on a pseudo-element. DO NOT use `box-shadow` or a background");
  - the panel not shown is `hidden="until-found"`, `beforematch` selects its tab ("use the `beforematch` event to sync the tab & tab panel selection state when find-in-page makes a different tab active"); the row scrolls, never wraps ("Keep tabs on a single row. DO NOT wrap them onto multiple rows"), so the tab's ring is drawn inside.
  - Deviation: no `focusgroup` arrow keys (Chrome 150+, Playwright's Chromium is 145; its fallback is a polyfill, which the Brief forbids); both tabs stay Tab stops, as before.
- `card`: the card's regions as direct children in order, the `<img>` itself carrying `aspect-ratio` and `object-fit` (no `.photo` wrapper), name and scientific name an `<hgroup>` (the specimen label), several extra lines one `<div>`, the credit its `<footer>` ("never wrap a plain `<img>` in a `.media` element"; "Use `<hgroup>` only when the heading has a subtitle or tagline"; "When the content is several elements … group them in one `<div>`").
- `responsive-table`: the result table keeps its focusable `.table-wrap` ("Add a `tabindex="0"` attribute to the container"). Not taken: its `role="region"` with a name (each run would add a landmark, many per page) and the stacked phone layout (results scroll in their box, Visual direction).
- `shaped-cutouts` (Visual direction's): the label's notch and hole on `::before`/`::after`, the hgroup unclipped.

## Content changes

## Code review (Astra)

## Code review (Gemini)

## Code review (Fable)

## Gates

## Decisions

- 2026-11-29 · Danby (chat): "add an additional google neon high review after astra". `gemini-review` only reviews code (`--code`), so it runs as a final code review right after Astra's: `gemini-review --code origin/main <plan>`, output under `## Code review (Gemini)`, exits 3/4/5 → Skipped.
- 2026-11-29 · Architect (revision): **Approved by Danby at gate design (2026-11-29, "ok, i approve" to the recommendation):** one line in `scripts/build.ts`, outside the Brief's Scope, so `/learn/data/` joins Learn's layout (F2). Line 85 becomes `await writeLearn(out, learnInputs, { draft, lab: { datasets: learn.datasets, counts: learn.contributions.datasets } });`, and the header comment (lines 2–3) says the data page is written with Learn's pages. Why: the page's dataset table needs those two values, which only `build.ts` holds (`data.ts:129-130`), and only `writeLearn` knows the bundle's hashed names. Nothing else outside Scope changes; `manifest.json` and every other `/learn/data/` file stay byte-identical. If declined: `writeLearn` reads the datasets and per-dataset counts from the published `datasets.csv` and `occurrences.parquet` (offline DuckDB, as it reads `star/manifest.json` today): ≈ 12 more lines in `site.ts` and a second source for counts derive already wrote.
- 2026-11-29 · Architect (revision): the diagram-design profile `critwire` lives outside git, one per machine. S7 sets its Tokens table's light and dark values to `DIAGRAM_TOKENS` (`scripts/build/learn/diagrams.ts`, the copy in git) and its `notes:`/`updated:` lines. First it saves the original as `/srv/critter-ai/agent-state/orca/critwire-learn-redesign/diagram-profile/critwire.md.orig`, then the result beside it as `critwire.md`. Restore, on the VPS (`/home/critter-ai/.diagram-design/profiles/critwire.md`) or on WSL (`~/.diagram-design/profiles/critwire.md`): copy the saved `critwire.md` over it (to WSL: `scp` it from the VPS), or set the table from `DIAGRAM_TOKENS` by hand; to undo, copy `critwire.md.orig` instead. WSL's copy is Danby's to change: S7 adds a handoff item. Until a machine is updated, a diagram drawn there starts in the default skin and `checkDiagrams` refuses it, naming the fix.
- 2026-11-29 · Architect (revision): `copy.ts` and `toc.ts` port docs.js's `report()` and scrollspy rather than share them, because the home's files are out of Scope and `dist/index.html` stays byte-identical. Tokens get a drift guard (`tokenErrors`); these two don't. At Deliver, a handoff note proposes sharing them (and the tokens file) once a change may touch the home.
- 2026-11-29 · Architect (revision): guide conflict. The `scrollspy` guide wants an `IntersectionObserver` fallback where `scroll-target-group` is missing; Learn keeps home D9's landing-line fallback, because the observer's band picks the wrong section in tall windows (tested on the home).
- 2026-11-29 · Architect (revision): `docs.css:2`'s comment ("Learn, which keeps site/style.css") goes stale in S2 and stays: docs.css is inlined in `dist/index.html`, which stays byte-identical. The same handoff note names it.
- 2026-11-29 · S1: the footer's font line (`{{fontLicenseUrl}}`, the home's wording) lands in S1 with the font, not S2, since S1 fills both font slots and `fillSlots` refuses an unused one; S2 keeps the rest of the footer work. Two tokens beyond the Visual direction, so no rule holds a colour: `--mat` (#fff in both schemes; ERDs are drawn for white, out of scope) and `--scrim` (the dialog backdrop).
- 2026-11-29 · S2: the map's in-main nav is renamed "Course pages" now, not in S6: the band's new `<nav aria-label="Learn">` made axe's `landmark-unique` fail on the map (Finding 8). learn-ui History runs on d1 (keys), not f3: f3 has no in-page link until S3's index, and d1 has editors and `Runs after:` links; S3 adds the index link to the same test. `/learn/data/`'s tables reuse `.table-wrap` (so `focusableScrollers` makes them keyboard-scrollable) and the dictionary table rule, plus `table.lab-table`; its title is now the layout's `Lab data · critwire Learn`.
- 2026-11-29 · S3: the frame takes each page's head from its source: `splitHead` lifts a leading `<h1>` and `<p class="lead">` (all 33 modules and setup start with their lead), so no module file moved. `/learn/data/`'s `<header>` (old crumb, h1, lead, "Sections" nav) became its h1 and lead; the index replaces the Sections nav with the same five links. The schema pages' crumb also switched between the three schemas; that switch stays, as `<p class="schemas">The three schemas: …</p>` after the lead (commas, the page in `<strong>`), and the crumbs are Learn / the page. Index label: "In this lesson" on modules, "On this page" on setup, the schemas and `/learn/data/`. learn-ui Index's swap test counts live scroll/scrollend/resize/toggle/load listeners (an init script) besides planting a state on the detached index: a mutant without the signal survived the DOM check alone in native mode (`setCurrent` dedupes), so both checks stay, each seen catching its mutant.
- 2026-11-29 · S4: `copyButton` and `blockHead` live in `frame-html.ts`, not `module-html.ts`: `examples()` (frame-html) needs both and `module-html.ts` already imports frame-html, so the other way is an import cycle. The skip check's dashed card keys on `[data-skip]`, not a `.skip` class (§2.6): `.skip` is the skip link's (`css/chrome.css`). Run and Check get `.primary` (the playground's Run too) instead of S1's `:first-child`. Every editor and exercise row gets the shortcut hint, as the playground has. A prose sample's strip holds only its Copy, so `scripting: none` hides it; with JS but no Clipboard API it stays, empty, at its reserved height. A hidden Copy keeps its box (`visibility: hidden` over the `hidden` attribute, still out of the tab order and the accessibility tree) and head buttons are exactly `--target` tall: learn-ui caught the editor's head wrapping one more line at 375 (30px) and each strip growing 1–2px when Copy unhid. learn-ui's No JS axe runs on the no-JS view with JS on (HTML with `<noscript>` unwrapped and its script refused, the stylesheet's `scripting: none` rules forced on, checked by the hidden buttons): with JS off no timer, observer or message callback runs, so `axe.run()` never settles (tried). Guide conflict: `light-dismiss-a-dialog` makes a click-outside script MANDATORY where `closedby` is missing (Safari); `dialog` calls `closedby` progressive enhancement, and the Brief allows graceful degradation, so none is added: Esc and Close still close it there. The dialogs keep their `<h2>` titles (the `dialog` guide prefers `<h1>`): unchanged markup, skipped by the index.
- 2026-11-29 · S5: `th.num`/`td.num` come from the column's type, not its values: the engine reads each column's Arrow type (integer, floating point, DECIMAL) into `Result.numeric`, because DuckDB hands DECIMAL and HUGEINT (every `sum()` of integers, as f4's `running_total`) over as text, which a value test would leave left-aligned; an all-NULL number column is `num` too. `cell.ts` and the hook are untouched (closure). The selected tab is ink plus the bar, not weight (§2.6 said weight): the `tabs` guide forbids a size change on selection. The specimen-tag recipe lands in `base.css` with the cards' label as its one selector, inside `:is()`, for S6 to add the module tags to. The slip styles only `.result:not(:empty)`: an empty region keeps no box but stays displayed, since it is the live region.

## Log

- 2026-11-29 00:51 UTC · Coordinator: plan written, Run run_73e34d4b631d, skill pack web installed, Baseline worker started.
- 2026-11-29 01:23 UTC · Baseline: typecheck ok, test 824/824, plain build ok, port check 552 equal, learn:check ok (nothing stale), e2e 185/185; 25 hashes, 52 screens, metrics recorded in `$B`.
- 2026-11-29 01:49 UTC · Visual direction: concept, tokens (8 reused, 3 new, AA both schemes), type, layouts, components written; 4 mocks + 16 shots in `$S/mocks/`; axe 0 violations ×16, no sideways scroll at 320/375/1280 or 200% text.
- 2026-11-29 02:01 UTC · Architecture: 11 findings ranked; target design for the shared layer (one bundled stylesheet plus a token drift guard, the home's font lines, chrome, `/learn/data/` in the layout, frame plus build-time section index, `blockHead` and copy, `scripting: none`, diagram recolour); constraints proven (closure of 27 files, hashes, budget ≈ +45 KB); learn-ui.spec plan; clarity-read rules; 8 ordered pieces.
- 2026-11-29 02:14 UTC · Astra architecture review: APPROVE_WITH_CHANGES, 3 MUST-FIX (in-page nav wipes editors; style.css removal S1→S2; diagram recolor via HTML sources + re-export).
- 2026-11-29 02:14 UTC · Fable review: APPROVE WITH CHANGES, 4 MUST-FIX (in-page links refetch the page through `nav.ts`'s popstate, measured on d1; `scripts/build.ts` outside Scope; S1 breaks the build until S2; no failure lists for the new build refusals), 5 SHOULD-CONSIDER. Findings, closure, esbuild and `scripting: none` claims checked by running them.
- 2026-11-29 02:26 UTC · Revision: 7 MUST-FIX resolved (same-page popstate no swap; build.ts cut to one line, PENDING Danby at gate design, in-Scope fallback; style.css removal S1→S2; refusal failure lists + unit tests first, page-wide `idErrors`; diagrams recoloured via sources + re-export, proven byte-stable, profile restore in Decisions), 7 SHOULD-CONSIDER taken; section 249 → 187 lines.
- 2026-11-29 03:51 UTC · Gate 1 design: Danby approved (incl. build.ts line); Steps started.
- 2026-11-29 04:01 UTC · Steps: 31 (S1–S8 = Architecture §6's pieces, S9 gate 2, Read/Apply/Prepare gate per track S10–S30, S31 Verification); approval groups + sha256 guard; Verification V1–V12 (budget command checked on the Baseline, exit 0; release dry run added).
- 2026-11-29 04:17 UTC · S1: `css/{tokens,base,chrome,frame,blocks,results,course}.css` via `learn.css` (one button rule, no hard-coded colour), head color-scheme meta + font preload + `@font-face`, footer font line, `tokenErrors` (10 tests first, seen failing). typecheck ok; test 834/834; plain build ok, no stale lab; hash diff empty; learn-walk/map/labs/screens/timing 81/81 (setup median 3,564 ms ≤ 4,350); artifacts `$S/runs/s1`.
- 2026-11-29 04:44 UTC · S2: band (wordmark, `{{nav}}` list with build-time aria-current, status line reserved on editor pages), skip link, `main#main`, `{{meta}}`; `nav.ts` same-page popstate keeps the page, swaps band + description meta, focuses the hash target else h1, admits `/learn/data/`; `/learn/data/` in the layout (`labMain`, manifest-only `writeLabIndex`, cap in `writeLearn`, build.ts line); `site/style.css`, `styleSheet` deleted; map nav "Course pages". learn-ui 4 checks seen failing first. typecheck ok; test 834/834; plain build ok, no stale lab; hash diff empty; learn-ui/data/map/labs/walk 88/88; CLS f3 0 / 0.0304, playground 0 / 0.0304 (1280 / 375; Baseline 0.0137 / 0.0332); artifacts `$S/runs/s2`.
- 2026-11-29 05:09 UTC · S3: `frame-html.ts` (`framed`, `sectionIndex`, `splitHead`) frames modules, setup, the 3 schema pages and `/learn/data/` (Breadcrumbs nav, head, index when ≥ 3 h2s, body); `idErrors` thrown by `renderPage` (all 47 pages pass); `focusableScrollers` matches class tokens; `toc.ts` (scrollspy, landing-line fallback, page signal) from `app.ts`; rail ≥ 64rem, sticky chip row with fades below; Q11, MH9 updated. Tests first: FH1–8, PG1–7 seen failing (15). typecheck ok; test 849/849; plain build ok, no stale lab; hash diff empty; learn-ui/labs/map/data/walk 94/94; artifacts `$S/runs/s3`.
- 2026-11-29 06:01 UTC · S4: every block one card via `blockHead` (label, engine, Copy and Schema at the end; `.block-body`), prose samples wrapped by `examples()` with their own strip; `copy.ts` (home `report()`, one delegated click, unhides only with the Clipboard API; a hidden Copy keeps its box, so nothing moves); Schema/Lab schema by `command="show-modal"` + `commandfor`, `dialogs.ts` fallback, `closedby="any"`, Close autofocus, `a.schema-link` without JS; `@media (scripting: none)` hides controls; `.primary` Run/Check; MH4, MH11 strings. Tests first: learn-ui Copy, No JS, dialog Focus (16) seen failing. typecheck ok; test 849/849; plain build ok, no stale lab; hash diff empty; learn-ui/labs/browser/data/walk/map 131/131; artifacts `$S/runs/s4`.
- 2026-11-29 06:35 UTC · S5: result slip (sheet, rule, joined to the card; empty region keeps no box, stays a live region); number columns `th.num`/`td.num` from the engine's Arrow types (`Result.numeric`: integer, float, DECIMAL, so HUGEINT sums too), 2px ink head rule; Cards/Table tabs without `aria-controls`, selected = ink + 3px `::after` bar (no size change), hidden panel `until-found` + `beforematch`; cards as regions (`img.photo`, `hgroup.label` specimen tag, extras, `footer.credit`), tag recipe in `base.css`. Tests first: CR11, CR12 strings and learn-ui Results (2) seen failing. typecheck ok; test 849/849; plain build ok, no stale lab; hash diff empty; learn-ui/browser/screens/walk/labs/map 129/129 (f3 snapshot unchanged); artifacts `$S/runs/s5`.
- 2026-11-29 06:36 UTC · Handed over to the VPS runner (mission critwire-learn-finish) after S5; Danby, 2026-11-29 (confirmed in chat: "yes, hand over").

## Summary

## Release
