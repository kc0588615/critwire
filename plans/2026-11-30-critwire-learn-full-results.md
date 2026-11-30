---
mission: critwire-learn-full-results
project: critwire
branch: agent/critwire-learn-full-results
status: active
started: 2026-11-30 05:12 UTC
---

# Mission: Learn shows the results its lessons talk about

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

Learn's lessons stop pointing at results the reader can't see. This is handoff H14, answered by Danby on 2026-11-30. When it's done:

1. **Full results (group 1).** Every recorded result shows every row and cell its lesson text reads.
   - **Today:** `scripts/learn/result.ts` keeps the first 5 rows (`SHOWN_ROWS`) and cuts cells at 60 characters (`MAX_CELL`), and plan 004 §0 "Result blocks" says the same. The same `renderResult` writes two sets of files:
     - the recorded PostGIS results in `site/learn/labs/checked/`: 56 of 149 are cut, 43 by rows and 13 by cells only;
     - the browser results in `e2e/__snapshots__/` (`e2e/helpers.ts:212`): 35 of 69 are cut, including `f3-listed-no-records` (89 rows) and `f4-top-dataset` (71).

     That's about 91 result blocks, and about 1,000 new lines in 004.
   - **The new caps:**
     - Rows: all of them, up to a cap of about 50.
     - Cells: a cap long enough for `c1-feed`'s `fullest` cell and every `EXPLAIN` plan line.
     - The architect sets the exact numbers.
   - **The result that stays cut:** `c1-feed-file`'s single cell is the whole 35 KB feed. `c1.html:27` says on purpose that the result shows the cell's start; reword it to the new number.
   - **The places H14 names:** D-28, G-38, S-28, E-37, P-32 and C-7 (Notes). After the mission, none of them reads past what's shown.
   - **Readable pages:** a long result scrolls inside its own box. The page never scrolls sideways, at 375 px or at 200% text.
   - **Very long results:** a result still over the row cap (`p3-check`, 215 rows; `f3-listed-no-records`, 89; `f4-top-dataset`, 71) shows the rows the text reads. Either the block changes so its result is what the text discusses, or the text changes to read only what's shown. Each such choice goes under Decisions.
   - **Text that describes the cut:** each sentence below is now false and gets reworded, and Q9's pinned `from.values` change with them:
     - `site/learn/pages/setup.html:61`: "The page prints the first five";
     - `d3.html:60`: "(that line is cut short above)";
     - `e4.html:33`: "the row the result cuts";
     - `s3.html:30`: "the five rows the result cuts are…";
     - `e2e/qa-fixes.ts:22` (Q9): `from.values` pins `"… 11 more rows"`;
     - `scripts/learn/runner.dbtest.ts:498-499` pins `… 2 more rows` and "cells cut at 60".
2. **Numbers you can see (group 2):** each number H14's S-29 and P-33 list (Notes), which the text states but no block computes, gets a block that computes it on its page. Its recorded result matches the text.
   - **Which engine:** the engine of that lab step's own blocks. s1 mixes browser and PostGIS blocks, and s2, s4 and s6 mix PostGIS and Python.
   - **Power BI pages:** a PostGIS block over d6's star, like the existing twins. p1 has no PostGIS block today: it has three `.m` files and `tools: ["PBI"]`. Adding one changes its `tools` in `site/learn/curriculum.json`, its stamp line and its `p1.sql` download, done the way the twins on p2–p4 are.
   - **If the text is wrong:** the number in the text was checked true, so a result that differs is a bug to find, not a number to update.
3. **Two teaching extras (group 3):**
   - **F-18:** f3's Concept shows the species–occurrences–countries part of the ERD as a diagram, in place of the quoted Mermaid line `species ||--o{ occurrences`. It's drawn with diagram-design and the `critwire` profile, like the other teaching diagrams (`site/learn/diagrams/`), so the build's `DIAGRAM_TOKENS` check passes. It also gets a row in the pinned diagram list (`e2e/schema.spec.ts:137`, 11 entries today). The Mermaid line it replaces is `site/learn/modules/f3.html:8`.
   - **F-23:** f4's Lab step 4 gets a block that builds the calendar of years (2010–2023) left-joined to the Tasmanian devil's counts, so "fills such gaps" shows how. It uses the engine f4's lab uses.
4. **Handoff:** H14 is closed with a line per idea saying what was done. Anything new for later goes in a new item.
5. **Live:** merged, deployed, and the release smoke passes.

### Why

Danby is learning the course himself. A lesson that reads row 9 while showing 5 rows, or quotes a number nothing computes, breaks the trust the course is built on: every fact comes from a result the reader can run or see.

### Scope

In:
- **The recorder and the format:** `scripts/learn/result.ts` (and its tests), and plan 004 §0's "Result blocks" rule, changed together.
- **Result display:** the renderers and styles for recorded and live results: `scripts/build/learn/**`, `site/learn/src/**`, and `site/learn/src/css/results.css`. Keep the look the redesign set (PR #24's Visual direction, in `plans/2026-11-29-critwire-learn-redesign.md`).
- **New and changed blocks, the 004 way:** `plans/004-learn-curriculum.md`, `site/learn/sql/`, `site/learn/labs/checked/` (with `checked.json`), and `e2e/__snapshots__/`.
- **Lesson prose:** `site/learn/modules/*.html` and `site/learn/pages/setup.html`, only where groups 1–3 need it, under the copy and test rules (Decision rules).
- **The course list:** `site/learn/curriculum.json`, only for p1's `tools`.
- **Agreement checks:** `scripts/learn/agree.ts`, and s6's SQL or Python, if the wider read exposes a real disagreement (Decision rules).
- **Diagrams:** a new diagram for f3 in `site/learn/diagrams/`.
- **Tests:** Learn's unit and e2e tests, including `learn-screens` shots re-recorded where a result now shows more.

Out:
- **The home/docs page:** `site/index.html`, `site/docs.*`. `dist/index.html` stays byte-identical.
- **Data:** `/v1/`, `data/`, `contracts/`, and the lab data under `dist/learn/data/` (every file except `index.html` keeps its hash). New blocks read the data that's already published.
- **Other work:** Mathesar, or any hosted database or viewer (Danby chose the in-page fix), H15, and new npm dependencies.

### Definition of done

- **Final checks,** on the final commit:
  - `pnpm typecheck`, `pnpm test`, `pnpm test:db`, and plain `pnpm build`;
  - `pnpm learn:port --check all`;
  - a whole `pnpm learn:check`, with `checked.json` committed;
  - the whole `pnpm e2e`, including `learn-walk` (axe on every page), `learn-labs` and `learn-screens`;
  - the `/learn/data/` hash diff, and the performance budget from `plans/2026-11-29-critwire-learn-finish.md` (CLS ≤ 0.05, LCP within 150 ms of its baseline, transfer within 120 KB).
- **No result changes.** Every existing result keeps its sha256 (the hash already covers every row, uncut). There are three exceptions:
  - a block changed under the Goal's "Very long results" rule;
  - a real bug the agreement gate exposes (Decision rules);
  - the 21 `EXPLAIN` blocks, which are checked by their `-- plan:` lines and whose text `--update` may rewrite if a plan moved.

  Each exception goes under Decisions. A list of the hashes before and after goes in `/srv/critter-ai/agent-state/missions/critwire-learn-full-results/`.
- **The H14 check:** each place H14 names is listed in the plan with what the reader now sees, and a test pins the ones a test can see. An example: the e2e checks that g7-country shows 35 rows.
- **The Summary has:** what changed per group, how many results now show more, each review's verdict, the new blocks and diagram, and H14's closing lines.
- **Released:** PR merged, `deploy critwire`, and the release smoke passed.

### Decision rules

- **critwire's rules come first:** records, never range; offline build; no outside requests; "Prefer simplicity".
- **The 004 way, for every block or result change:**
  1. Edit 004 and the block file in one commit.
  2. Run `pnpm learn:port --check all`, then `pnpm build --draft && pnpm learn:check --update && pnpm build`.
- **The format change is one change:** the new rendering lands in one commit, checked by the existing hashes staying put. That commit has:
  - `result.ts`, 004 §0, and every affected result block in 004;
  - `checked/`, through `learn:check --update`;
  - `e2e/__snapshots__/`.
- **Nothing rewrites the snapshots:**
  - `playwright.config.ts:18` has `updateSnapshots: "none"`;
  - `writePort` in `scripts/learn/port.ts` refuses a differing file;
  - plain `pnpm build` refuses a listing block that differs from its snapshot (`scripts/build/learn/listing-blocks.ts:110`).

  The method: take each `-actual.txt` from the failing e2e run, put it in 004, replace the snapshot file, then run `learn:port --check all` and the build. Script it, and check the diff shows only the added rows and longer cells.
- **The agreement gate gets wider.** `table()` in `scripts/learn/agree.ts` reads the rendered text up to the "… more rows" line. So the zonal gate will compare all 7 of `s6-zones`' zones, not 5, including zones 617 and 613, which were never checked. Row 527 already differs by the full tolerance (6062 against 6061 km²).
  - A disagreement this exposes is a real bug. Fix it in s6's SQL or Python, the 004 way, and list the hash change under Decisions. Never loosen the tolerance or narrow the read to make it pass.
  - A gate failure stops `--update` writing anything (`scripts/learn/record.ts`), so check the gates first.
- **New blocks** are allowed only for groups 2 and 3, and each one teaches the number or step its text names. No new example for its own sake: note it for later in the handoff file.
- **Pinned text:**
  - `e2e/qa-fixes.ts` rows change their `has` (and Q9's `from.values`) in the same commit, and never bring back their `not`.
  - The words native and introduced appear only where `learn-labs.spec.ts` allows them.
  - Setup's headings are pinned.
- **Look:** the redesign's tokens and components. Long results scroll in their own focusable box, and contrast passes AA in both schemes.

### Notes

- **H14's items** (from `/srv/critter-ai/handoff/critwire.md`, 2026-11-30):
  - **D-28:** d3 Lab steps 9 and 16, and d5 Lab step 1. `d5-privileges` has 13 rows, `d3-stats` a sixth row, and `d3-brin` a plan line past the cut.
  - **G-38:** g1 shows 5 of 9 rows (`g1-area`), g2 5 of 11 (`g2-invalid`), g4 5 of 7 (`g4-ecoregions`), and g7 5 of 35 (`g7-country`) and 5 of 13 (`g7-ex`).
  - **S-28:** `s1-devil` shows 5 of 12, `s3-contiguity` 5 of 11, `s3-islands` 5 of 10, `s3-ex` 5 of 6, `s6-zones` 5 of 7, `s6-habitat` 5 of 34, and `s6-ex` 5 of 14.
  - **E-37:** `e4-checks` shows 5 of 10, `e4-quarantine` 5 of 6, and `e4-credits` 5 of 33. The text reads 29 CC BY 4.0 datasets with 3,992 records, and 4 CC0 1.0 datasets with 8.
  - **P-32:** `p2-check` shows 5 of 7, `p2-ex-check` 5 of 8, `p3-check` 5 of 215, `p3-ex-check` 5 of 8, and `p4-ex-check` 5 of 9.
  - **C-7:** `c1-feed`'s `fullest` cell stops at 60 characters, before the 256 records and `recording_hot_spot` the text reads. The `c1-feed` diagram shows the whole cell.
  - **S-29** (numbers no block computes): s1's 1,198 tiger records from one dataset, s2's 4.2 km, s4's 12 on Maria Island, and s6's 216 frogs.
  - **P-33:** p1's row and sum checks (2,289, 6,545, 24,002, 176, 822,099.38, 33); the jaguar's 94 / 4.050 (Costa Rica) and 1,370 / 0.320 (Brazil); p4's 1,014 places, and the rest of the item's list in the handoff file. Each was checked true against the published star CSVs.
  - **F-18 and F-23:** as in the Goal.
- **Where to look:** the clarity reads that found these are in `plans/2026-11-29-critwire-learn-finish.md`, under `## Clarity reads`, and their working files are in `/srv/critter-ai/agent-state/missions/critwire-learn-finish/` and `/srv/critter-ai/agent-state/orca/critwire-learn-redesign/`.
- **Results in the browser:** browser (DuckDB) results are drawn live by `site/learn/src/results.ts`. Recorded PostGIS and Python results are `pre.recorded` blocks from `checked/`. E2E compares browser blocks with `e2e/__snapshots__/`, which use the same text rendering.
- **Time:** `learn:check` takes about 10 minutes and the whole e2e about 19 (18.7 on the last run). Run them at the end and after the format change, and the touched specs in between.
- **Disk:** 84% full, about 7.5 GB free. Keep only the last two e2e artifact folders.
- **Final reviews, in this order:**
  1. Astra, as the lead's rules say.
  2. Gemini (`gemini-review --code origin/main <plan>`).
  3. Fable: once `## Code review (Gemini)` is filled, its fix steps are ticked and `## Code review (Fable)` is empty (add it if missing), that's a unit of work. The `architecture-reviewer` subagent reviews `git diff origin/main...HEAD`, with the same MUST-FIX handling, or `Skipped: <reason>` if Fable is out of credits.

  The Summary waits for all three.
- **Skill pack `web`.** diagram-design and `frontend-design` are on for every critwire session.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `8811ce2` (origin/main `1339194` + mission start), 2026-11-30. Logs, hashes: `/srv/critter-ai/agent-state/missions/critwire-learn-full-results/baseline-*`.
- `pnpm install --frozen-lockfile`, `pnpm learn:venv`: ok. No migrations (build reloads `critwire_dev`). No lint script in repo; typecheck is the static check.
- `pnpm typecheck`: pass. `pnpm test`: 862/862 pass (4.5 min).
- `pnpm build` (plain): pass; `dist/learn/data/` 96,026,555 bytes.
- `pnpm test:db`: 140/140 pass (24 min; needs `dist/` built first: run before build fails on missing `manifest.json`, log `baseline-testdb-nodist.log`).
- `pnpm learn:port --check all`: 34 pages, 552 files equal 004.
- `pnpm learn:check` (whole): ok, `checked.json` unchanged (9.3 min).
- `pnpm e2e`: 231/231 pass (18.9 min); artifact `e2e-baseline/`.
- Cut results now: `checked/` 56 of 149 tabular (43 by rows, 13 by cells only); `e2e/__snapshots__/` 35 of 69 (32 by rows). Matches brief.
- Hashes before: `baseline-result-hashes.txt` (268 result files), `baseline-dist-hashes.txt` (`dist/learn/data/**` + `dist/index.html`).

## Architecture

Written from `c4f35ed`: origin/main `1339194`, plus the mission start and the Baseline. `git fetch` on 2026-11-30 showed nothing newer. Revised at `2e20b27` for the three reviews (passages marked "rev:"; list under Revision notes); `git fetch` again showed nothing newer.

The measurements are in `/srv/critter-ai/agent-state/missions/critwire-learn-full-results/architect/`:
- `pg.mts` and `pg-out.txt`: every PostGIS result, run uncut in `critwire_dev`;
- `duck.mts` and `duck-out.txt`: every browser block, run in Node DuckDB over `dist/`;
- `gate.mts`: `agreement()` over the whole of s6-zones;
- `blocks/*.sql`: the group 2 and 3 sketches below, each one run.

### Findings

Ranked by impact.

1. **The display cut hides what the prose reads. This is H14's cause.**
   - **Where the cut lives:** `scripts/learn/result.ts:13-14` sets `MAX_CELL = 60` and `SHOWN_ROWS = 5`.
   - **Every consumer:** `renderResult` (`:25-36`) is the one rendering for all of these:
     - `checked/`, written at `runner.ts:306,360,502`. The page shows it verbatim as `<pre class="recorded">` (`module-html.ts:168` `labResult`).
     - `e2e/__snapshots__/`, rendered by `e2e/helpers.ts:212` `rendered()` and asserted at `learn-browser.spec.ts:310,492,710` and `learn-screens.spec.ts:20`.
     - The build's checks:
       - `listing-blocks.ts:86` compares listing blocks with their snapshots;
       - `star.ts:130` compares d6's star blocks, run in Node DuckDB, with `checked/`;
       - `feed.ts:21` compares `checked/c1-feed.json` with `c1-feed-file`'s result.
     - `agree.ts` `table()` (Finding 3).
   - **Browser blocks:** the reader sees these live, from `site/learn/src/results.ts`: up to `DRAWN = 200` rows, cells uncut. Their cut exists only in the snapshots.
   - **Size:** 91 results are cut, 56 of 149 in `checked/` and 35 of 69 snapshots.
   - **The hash covers the uncut result (confirmed).** `result.ts:27` hashes the column line and every row through `rowLine(row, false)`. Only the displayed rows go through `rowLine(row, true)`. So changing the caps moves no hash.
2. **What pins the cut.** Each of these changes in the format commit:
   - Tests:
     - `result.test.ts`: RR1, RQ20 and RR2.
     - `runner.dbtest.ts:487-500` OR1: `generate_series(1, 7)`, `repeat('x', 100)`, `… 2 more rows` and "cells cut at 60".
     - `agree.test.ts:42-46`: its zones fixture ends in `… 2 more rows`.
     - `qa-fixes.ts:22` Q9: `"… 11 more rows"`.
   - Plan 004: line 32 (§0 Result blocks) and line 10882 (c1's "first 60 characters").
   - Prose: `setup.html:61`, `d3.html:60`, `e4.html:33`, `s3.html:30` and `c1.html:27`. A grep found no other page or 004 line that describes the cut.
   - Not affected:
     - `learn-labs.spec.ts` compares each `pre.recorded` with `checked/`, so it follows on its own.
     - The release smoke (rev: Fable missed 1): `e2e/release/live.spec.ts:67` (`f3-brazil-list`, cut today) and `:77` (`f3-listed-no-records` cut, `s1-listed`, `d2-listing-facts`) compare `rendered()` with `e2e/__snapshots__/`; `:80-81` compares `e4-list-rows`' `pre.recorded` with `checked/`. No code change: it reads the new snapshots and result.ts' caps. It is the format change's last check (post-deploy).
     - Older plans (for example `2026-10-30-…-l5-powerbi-capstone.md:186`) are history and stay as they are.
3. **The agreement gate reads a cut table without saying so (fail fast).**
   - **The fault:** `agree.ts:23-38` `table()` stops at the first line of another width, and that is the `… N more rows` line. So the zonal gate (`:111-124`) has checked only 5 of s6-zones' 7 zones.
   - **Checked over all 7 zones** (`gate.mts`): the gate passes.

     | Zone | SQL km² | geopandas km² | Records |
     |---|---|---|---|
     | 617 | 637 | 636 | equal |
     | 613 | 198 | 198 | equal |
     | 527 | 6062 | 6061 | equal |

   - **Why they differ by 1 km²:**
     - SQL takes `ST_Area(geom::geography)`, an area on the spheroid. geopandas takes a planar equal-area area in EPSG:6933.
     - Unrounded, 527 is 6062.358 against 6061.353 (1.005 apart), and 617 is 636.515 against 636.493 (rounding crosses .5).
     - Both are inside the gate's `> 1` (`:121`). A 638 for zone 617 fails, as it should.
   - **No bug,** so no s6 change and no hash change.
   - **Fix:** `table()` throws when the table ends at a `… N more row(s)` line.
   - **Second fault (rev: Astra 1):** `zonal()` (`:111-124`) loops over s6-zones' rows and looks each up in s6-geopandas: a zone geopandas has and SQL lacks passes, and a duplicate SQL `eco_id` isn't caught (`byKey` is applied to geopandas only, `:113`). The moran and lisa gates already key both sides (`byKey` + `joinKeys`, `:56-66`). Today both sides hold the same 7 unique ids: 470, 471, 458, 506, 527, 617, 613 (checked against the committed files).
     - **Fix:** `zonal()` keys both sides with `byKey` and walks `joinKeys`, like moran and lisa. The `> 1` km² tolerance stays.
4. **Result boxes have no height limit and no name.**
   - **Today:**
     - `blocks.css:45-46`: `pre.recorded` scrolls only sideways.
     - `results.css:19`: `.table-wrap { overflow-x: auto }`.
     - `results.css:20`: `border-collapse: collapse`. Under collapse, sticky cells lose their borders.
   - At 50 rows, a box is about 1,100 px tall.
   - **At 375 px and at 200% text, the page never scrolls sideways today.** The Baseline's learn-ui "Phone" test passes on MAP, F3, G7, PLAYGROUND, SETUP and DATA.
     - Long lines scroll inside the `pre` or `.table-wrap`.
     - `pages.ts:83` `focusableScrollers` and `results.ts:48` put those boxes in the tab order, but neither gives them a role or a name.
     - `learn-ui.spec.ts:670-692` `fitProblems` checks sideways overflow only.
     - (rev: Gemini 1) Its only callers, the Phone tests (`:738`, `:757`), never run a query, so `main .table-wrap` matches no live result there: the live boxes are unchecked at 320/375/200%.
   - (rev: Fable missed 2) Learn has no `@media print` rule (grep of `site/learn/src/css/`, `learn.css`, `docs.css`). A height cap with `overflow: auto` would clip a printed result.
5. **A hard snapshot `expect` writes only one `-actual` per test.**
   - `playwright.config.ts:18` sets `updateSnapshots: "none"`, which is right.
   - `learn-browser.spec.ts:310` checks every page's browser blocks in one test.
   - Playwright 1.58's `toMatchSnapshot` writes `<id>-actual.txt` under `${E2E_ARTIFACTS}/test-results/` on each mismatch, but a hard `expect` stops at the first one. The format change needs all 35.
   - **Fix:** `expect.soft` at the 4 sites.
   - (rev: Gemini 2) `learn-screens.spec.ts:17-20` re-asserts `firstBrowserBlock("f3")`, which is `f3-brazil-list` (12 rows, cut), already asserted at `learn-browser.spec.ts:310`. A run of both specs writes 36 `-actual.txt`, two named `f3-brazil-list-actual.txt`. Within learn-browser each cut id is asserted once (`:710`'s d6-export isn't cut).
6. **p3-check is sorted for looking up a country, but the text reads it as a ranking.**
   - **Today:** `p3-check.sql` and its twin `p3-measures.dax` order by country code.
   - **What the text reads:**
     - Lab step 3 reads the visual "sorted by the ratio, highest first": Mauritania, Benin, Kenya, South Africa. Alphabetically, Mauritania is row 132 and Benin row 22.
     - The Result reads Trinidad and Tobago (row 196) and Åland (row 13).
   - With 215 rows, no cap near 50 can show those rows in alphabetical order.
   - **By ratio:** MR is row 1, BJ row 3, KE row 7, ZA row 10 and CR row 13 (TT moves to 56, Åland to 114).
   - **Ties:** non-zero ratios tie at 3 decimals (0.025, 0.108, 0.140), so order by the unrounded expression, then by code.
7. **Numbers no block computes (S-29, P-33).** Each one checked true here with a sketch (Target design §7). There are also aggregates H14 didn't list (§10).
8. **f3 quotes Mermaid, and f4's "fills such gaps" has no block.**
   - `f3.html:8` quotes the Mermaid line; `f4.html:31` names the calendar without showing it.
   - Measured: the devil has a record in every year from 2010 to 2023. So the calendar's result equals `f4-running`'s, sha256 `fbd2f429964c`. Its gaps are earlier: 1997–1999 and 2001.

**Measurements.** Each entry is the full row count / the longest cell in code points.
- **`checked/` (56):**
  - c1-feed-file 1/35,178;
  - c1-feed 1/109. Its `fullest` cell is `{"id": 917, "lat": -42.8981, "lon": 147.8865, "weight": 0.129817, "records": 256, "recording_hot_spot": true}`;
  - d3-brin-sorted 6/78, d3-brin 6/75, d3-btree 5/77, d3-distance 7/89, d3-dwithin 10/97, d3-ex-before 7/79, d3-ex-rows 20/10, d3-ex 3/103, d3-few-rows 2/77, d3-gist-join 9/87, d3-join-index 9/83, d3-join-seq 8/59, d3-mcv 7/19, d3-range 2/77, d3-second-column 5/81, d3-stats 6/15, d3-two-columns 5/81;
  - d5-privileges 13 rows. It is `tx: own`, so it wasn't run ad hoc; the adopt script's self-hash proves its full text (§4);
  - d6-report 18/23;
  - e4-checks 10/62, e4-credits 33/173, e4-quarantine 6/48;
  - g1-area 9/28, g2-coverage 8/9, g2-invalid 11/22, g3-disagree 10/2, g4-ecoregions 7/46, g4-overlaps 11/9, g5-cast-plan 3/137, g5-degrees 6/10, g5-ex 3/105, g5-geography-index 6/145, g5-knn-plan 3/91, g7-countries 5/72, g7-country 35/86, g7-estimate 20/73, g7-ex 13/7, g7-records 12/67, g7-valuecount 20/6;
  - p2-check 7/23, p2-ex-check 8/23, p3-check 215/10, p3-ex-check 8/23, p4-check 1/82, p4-ex-check 9/60;
  - pg-smoke 16/19;
  - s1-devil 12/60, s3-contiguity 11/5, s3-ex 6/5, s3-islands 10/19, s5-ex 8/60, s6-ex 14/67, s6-habitat 34/86, s6-zones 7/39.
- **Snapshots (35):**
  - d1-constraints 10/27;
  - d2-list 1/120, d2-provenance 8/30, d2-repeat 16/16, d2-shared-titles 2/178, d2-unnest 20/2;
  - f1-ex 6/27, f1-mammals 50/28, f1-skip 10/24;
  - f2-basis 7/19, f2-over-500 22/4, f2-periods 7/19, f2-recent-over-500 17/4, f2-skip 16/4, f2-years 11/4;
  - f3-bins 10/4, f3-brazil-list 12/23, f3-brazil-records 14/20, f3-ex 11/21, f3-listed-no-records 89/27, f3-on 14/16, f3-skip 14/16, f3-where 9/13;
  - f4-above-average 21/4, f4-ex 9/8, f4-ranks 16/4, f4-running 14/4, f4-skip 16/4, f4-top-dataset 71/220, f4-years 27/4;
  - s1-basis 7/19, s1-dominance 38/27, s1-ex 38/27, s1-listed-conflicts 2/65, s1-listed-species 50/27.
- **Extremes:**
  - The longest `EXPLAIN` line is 145 characters (g5-geography-index).
  - Leaving out c1-feed-file, the longest cell is 220 (f4-top-dataset row 7, a dataset title).
  - Over 50 rows: p3-check 215, f3-listed-no-records 89, f4-top-dataset 71.
  - Exactly 50 rows: f1-mammals and s1-listed-species (critwire's 50 mammals).
- **Node DuckDB and DuckDB-WASM render d2-list differently** (its hash differs), so browser results must come from the browser.

**Areas that are fine:**
- Python results (`renderPython`) and error results are never cut.
- `learn:port` parses only the header line (`port.ts:19`).
- `record.ts` writes `checked/` only when every gate has passed.

### Target design

**1. Format: one rule, in one place.**
- **Caps:** `result.ts` gets `export const SHOWN_ROWS = 50; export const MAX_CELL = 240;`.
- **Format:** the rendering doesn't change otherwise:
  - after row 50 comes the line `… N more row(s)`;
  - a cell over 240 code points shows its first 240, then `…`;
  - the hash is unchanged.

  The comment at `:23` gets the new numbers. The e2e may import both caps, since `e2e/helpers.ts` already imports result.ts.
- **One "shown whole" query (rev: Fable SC1):** `result.ts` gets `export function shownWhole(text: string): boolean`: true when line 1 is `-- result: <id> · <n> row(s) · sha256 <h>` and the first 12 hex of sha256 of lines 2 onward, joined by `\n`, equal `<h>`. It throws on any other header (Python, error): fail fast, the caller picks table results. A trailing `…` in real data doesn't fool it; it holds for `EXPLAIN` tables. Used by the H14 test, the invariant test (§4) and `adopt.mts`. No other "no cut cell" check exists.
- **Why 50:**
  - It's the brief's "about 50".
  - Once p3-check is reordered, every result the text reads fits in 50 rows. The longest H14 place is g7-country, at 35.
  - 50 keeps critwire's 50 mammals (f1-mammals, s1-listed-species) whole; 49 would cut both.
  - Only p3-check and two browser results stay capped by rows.
- **Why 240:**
  - It's the smallest round cap above every measured cell (220) and every `EXPLAIN` line (145), with about 10% to spare.
  - c1-feed's `fullest` cell (109) shows whole.
  - Only c1-feed-file (35,178) stays cut, as the brief wants.
- **The rule in 004 §0 "Result blocks"** becomes: "…then the column names, up to 50 rows (cells cut at 240 characters) and, past 50, how many more. The hash covers the column names and every row, uncut, so the cut never limits what is checked."

**2. Gate.**
- In `agree.ts`, `table()` throws `<id>: table cut at "<line>": a gate reads every row` when a line after the head matches `/^… \d+ more rows?$/`. The match is tested before the width check (`:34`), so a one-column gate table can't take the line as a row (rev: Gemini SC4).
- (rev: Astra 1) `zonal()` becomes: `sql = byKey("s6-zones", table(...), "eco_id")`, `geo = byKey("s6-geopandas", …)` (as now), then `for (const [id, z, g] of joinKeys(sql, geo, "eco_id", "s6-zones", "s6-geopandas", failures))` with the same records equality and `> 1` km² check. So the gate passes only when both sides hold the same `eco_id`s, each once: a missing id on either side fails `eco_id <id>: no s6-zones row` / `no s6-geopandas row`, and a duplicate throws `s6-zones: eco_id <id> appears twice` (or `s6-geopandas: …`), reported as a failure by `agreement()` (`:140-142`). No tolerance change.
- The header comment's "each zone s6-zones shows has s6-geopandas' records" becomes "both hold the same zones, each once, with equal records and km² within 1".
- The zonal gate passes over all 7 zones (Finding 3), same 7 ids both sides.

**3. Display.**
- **CSS:**
  - `results.css` gets one rule for both kinds of box. It loads after `blocks.css` in `learn.css`, so it wins:
    ```css
    /* A long result scrolls in its own box, down and across; the page never scrolls sideways. */
    pre.recorded, .result .table-wrap { max-block-size: min(36rem, 70svh); overflow: auto; }
    ```
    - 36rem is about 28 recorded lines (.85rem at line-height 1.5), or about 17 table rows.
    - 70svh keeps both edges of the box on a phone screen. At 200% text, 36rem is 1,152 px, so 70svh is the limit there.
  - (rev: Fable missed 2) Print shows every line, in `results.css` right after it:
    ```css
    @media print { pre.recorded, .result .table-wrap { max-block-size: none; overflow: visible; } }
    ```
  - `.result table` becomes `border-collapse: separate; border-spacing: 0`. Cells only have bottom borders, so it looks the same.
  - `.result thead th` adds `position: sticky; inset-block-start: 0; z-index: 1; background: var(--sheet)`. A live table keeps its column names in view while it scrolls.
  - No new colour or token. The pairs already used (ink on paper and sheet, the rule, the 2px ink head rule) already pass AA in learn-walk's axe run, in both schemes.
- **Markup:**
  - `module-html.ts:168` `labResult` emits `<pre class="recorded" role="group" aria-label="Recorded result of ${b.id}">` (rev: Fable SC2: d3's ~20 tab stops each say which block). `focusableScrollers` still adds `tabindex="0"`.
  - In `results.ts:48` `table()`, the wrap gets `role="group"` and `aria-label="Result table"`. It keeps tabIndex 0.
  - The comment at `pages.ts:81` changes from "What can scroll sideways" to "What can scroll". No code changes there.
- **Tests, written first:**
  - The pins in `module-html.test.ts:103,113,114,210` move to the new `<pre …>` (`aria-label="Recorded result of x1-pg"`, `… of x1-py`).
  - `learn-ui.spec.ts` `fitProblems` checks `main pre.recorded, main .result .table-wrap`:
    - a box that overflows downwards without `overflow-y: auto|scroll` is a problem;
    - so is a box taller than 70% of `innerHeight`, plus 1 px. (Today `overflow-x: auto` already computes `overflow-y` to `auto`, so this height check is what fails before the CSS.)
  - (rev: Gemini 1) The Phone test (`:728-750`) runs a live multi-row result before its `FITS` loop, so `.result .table-wrap` is exercised at every size:
    - PLAYGROUND: `runPlayground(page, "SELECT n, repeat('x', 300) AS wide FROM range(100) AS t (n) ORDER BY n")`: 100 rows, wider than 640 px, both axes;
    - F3: `runBlock(page.locator("#q-f3-listed-no-records"))` (89 rows, plain table, no cards);
    - both then assert `await expect(page.locator("main .result .table-wrap").first()).toBeVisible()`, so the check can't pass on zero boxes.
    - Before the CSS, both fail at every size ("taller than 70%": ~3,000 and ~2,700 px against 560). Pages without a run (MAP, G7, SETUP, DATA, P3) keep today's path.
  - The Phone list adds P3 (`/learn/power-bi/dax/`). Its `#q-p3-check pre.recorded` becomes a tall box with the format commit (53 lines, ~1,080 px at 100% text, rev: Fable 1).
  - (rev: Fable missed 2) A learn-ui "Print" test, `page.emulateMedia({ media: "print" })`: on PLAYGROUND after the same 100-row query, the `.result .table-wrap`, and on P3 `#q-p3-check pre.recorded`, each have computed `max-block-size: none` and `scrollHeight <= clientHeight + 1` (no hidden rows). It passes before the display CSS and fails if the cap lands without the print rule (PLAYGROUND from the display commit, P3 from the format commit's 53 lines).
  - Two learn-walk tests go beside d1's ArrowRight test:
    1. In the playground, run `SELECT n FROM range(100) AS t (n) ORDER BY n` and focus `.result .table-wrap`. `PageDown` scrolls the box, not the page (`scrollY` stays put), and the `thead th` stays at the top of the box. This fails before the CSS.
    2. `#q-p3-check pre.recorded`: the same check (no `thead`). It lands with the format commit, once the result has `SHOWN_ROWS + 3` = 53 lines (rev: Fable 1).

**4. The format change: one commit, right after the display change.**
1. **Tests first:**
   - `result.test`:
     - RR1 shows 50 rows;
     - RQ20 gets `… 1 more row` at 51 rows and `… 2 more rows` at 52;
     - RR2 cuts at 240 and keeps `é`×240 whole;
     - new: exactly 50 rows gives no "more" line.
     - new (rev: Fable SC1): `shownWhole` is true for `renderResult` of 50 rows and of a 240-character cell that ends in `…` as data; false at 51 rows and at a 241-character cell; throws on a `renderPython` header.
   - `runner.dbtest` OR1: `generate_series(1, 52)`, `repeat('x', 300)`, `/\n… 2 more rows$/`, `"x".repeat(240) + "…"`, "cells cut at 240".
   - `agree.test` (rev: Astra 1):
     - `zones()` becomes the full 7 rows of `checked/s6-zones.txt` (hash `72c259664d1d`), no "more" line; `GEO_ROWS` the 7 of `checked/s6-geopandas.txt`; AG7's pass case uses both whole.
     - AG7 adds: a zone geopandas has and s6-zones lacks fails `/eco_id 613: no s6-zones row/`; `470` twice in s6-zones fails `/s6-zones: eco_id 470 appears twice/`; twice in s6-geopandas fails `/s6-geopandas: eco_id 470 appears twice/`. The existing missing-geopandas case stays.
     - New AG9: a zones table followed by `… 2 more rows` fails `/s6-zones: table cut at "… 2 more rows"/`; so does an s5-lisa-sql table (`quadrant | cells`) followed by `… 1 more row`. (Every gate table has ≥ 2 columns, so the check-order case of Gemini SC4 is a code order, not a test.)
   - `learn-labs.spec.ts`:
     - the H14 test (§9);
     - the invariant test: every table result in `checked/` and `e2e/__snapshots__/` is `shownWhole`, except `LONG`:
       - p3-check, by rows;
       - f3-listed-no-records and f4-top-dataset, by rows (the page draws both whole);
       - c1-feed-file, by cell.

       Each `LONG` one has exactly `SHOWN_ROWS + 3` lines ending `… <n − 50> more rows` (c1-feed-file: 3 lines). A new long result then fails until someone decides what it shows.
   - learn-walk: the p3 keyboard test (§3).
   - `qa-fixes.ts`:
     - Q9's `has` becomes "the lab file checked the same 16 before it committed", and its values `["16 rows", "taxa | 143"]`. Its `not` stays.
     - New H14 rows for the reworded sentences (§6).
     - RL10 (`:118`, rev: Gemini SC5): its cut value `"… - South A"` becomes the whole cell, `"Black Rhinoceros | South Africa | introduced | present | Global Register of Introduced and Invasive Species - South Africa"` (65 characters, measured). learn-walk's `includes` (`learn-walk.spec.ts:127`) would pass the old prefix too, so this is a tightening.
2. **Code:**
   - `result.ts`;
   - `agree.ts`;
   - `expect.soft` at `learn-browser.spec.ts:310,492,710` and `learn-screens.spec.ts:20`. This stays permanent: a run then reports every differing block, and the test still fails.
   - (rev: Fable missed 1) The fifth site, `e2e/release/live.spec.ts:67,77` (and `:80-81` against `checked/`), stays a hard `expect`: it runs once, after deploy, where the first difference fails the release. No code change.
3. **Prose:** the five sentences (§6), 004 §0, 004:10882, and 004's own copies of those sentences.
4. **Build and check:**
   1. `pnpm typecheck && pnpm test`.
   2. `pnpm build --draft`. It warns about listing blocks, star blocks and the feed.
   3. A whole `pnpm learn:check --update`. It rewrites the 56 cut results and `checked.json`. result.ts is in the checker's import closure (`freshness.ts` `CHECKER_ENTRY`), so every key moves.
   4. `pnpm build --draft` again.
5. **Collect the browser results** (rev: Gemini 2): `E2E_ARTIFACTS=<state>/e2e-s-format pnpm exec playwright test e2e/learn-browser.spec.ts --retries=0`, learn-browser only. It fails on exactly the 35 cut snapshots and writes each `<id>-actual.txt` once. learn-screens (which re-asserts `f3-brazil-list`) runs only in step 7's whole e2e.
6. **Adopt them** with `<state>/adopt.mts`, a one-off in the state folder, not committed. It first asserts `git diff --quiet c4f35ed HEAD -- site/learn/labs/checked e2e/__snapshots__` (the display commit moved no result), then reads every changed `checked/` file (the old one is `git show HEAD:<path>`, rev: Gemini SC4) and every `-actual`, and checks:
   - Line 1 is unchanged, except for an `EXPLAIN` block (one with `-- plan:`), which it lists.
   - **A full display:** `shownWhole(new)` (§1). This proves the text is exactly the hashed result.
   - **A partial display by rows** (p3-check, f3-listed-no-records, f4-top-dataset): `SHOWN_ROWS + 3` lines; lines 3–7, each cell re-cut at 60 (split on ` | `, unescape, cut, escape), equal the old lines 3–7; the last line is `… <n − 50> more rows`. p3-check is still alphabetical here (rev: Astra 3): header `· 215 rows · sha256 a26cfe30c3ed`, line 3 `AD | 0 | 179.18 | 0.000`, 53 lines, last `… 165 more rows`.
   - **c1-feed-file** (rev: Astra 4), its own check, as it has 1 row and no "more" line:
     - exactly 3 lines; line 1 `-- result: c1-feed-file · 1 row · sha256 330d13fc6135`, unchanged; line 2 `feed`;
     - `checked/c1-feed.json` is byte-identical to HEAD's;
     - line 3 is the feed's first 240 code points plus `…` (241 code points), and starts with old line 3 less its `…` (60);
     - the first 12 hex of sha256(`"feed\n"` + the feed) are `330d13fc6135` (measured: the full result's hash holds; the feed has no `|` or newline, so escaping is identity);
     - `feedStaleness(feed, new file)` (`scripts/learn/feed.ts:20`) returns `[]`, the build's own check.
   - The `-actual` files are exactly the 35 cut snapshots: 35 paths, 35 distinct ids, nothing else.

   It then writes each of 004's result fences from the new file, deletes the 35 old snapshots, and logs each id to `<state>/format-adopt.log`.
7. **Re-seed and verify:**
   1. `pnpm learn:port d1 d2 f1 f2 f3 f4 s1` re-seeds the snapshots, so learn:port stays their only writer.
   2. `pnpm learn:port --check all`.
   3. Plain `pnpm build`.
   4. The header diff (§11) is empty.
   5. `pnpm typecheck`, `pnpm test`, OR1 (in `pnpm test:db`), and the whole `pnpm e2e`.
   6. Commit.

**5. Very long results.**
- **p3-check: the block and its twin change.**
  - SQL: `ORDER BY coalesce(r.records, 0) / NULLIF(h.forest_km2, 0) DESC NULLS LAST, h.country_code`.
  - DAX: `ORDER BY [Sample records per 1,000 km2 of forest] DESC, dim_country[country_code]`. DAX sorts a blank last, the same as `NULLS LAST`.
  - The hash changes from `a26cfe30c3ed` to `ad104051ecf7` (measured).
  - The result shows rows 1–50, then `… 165 more rows`. It starts MR, NE, BJ, NA, SG, KM, KE, LY, EG, ZA, SD, UG, CR.
  - What Lab step 3 reads is now visible: Mauritania (row 1), Benin (row 3, the first with at least 1,000 km²), Kenya (row 7) and South Africa (row 10).
  - The Result text (`p3.html:30`, 004:10589) is reworded:
    - Trinidad and Tobago and Åland give way to Costa Rica (row 13: 619 records, 23,208.77 km², 26.671);
    - and "a country with forest and no records gets 0 from `COALESCE`, and sorts last, past the rows shown".
  - Lab step 1's "row by row" still holds, because both are sorted the same way. (rev: Fable SC4, Astra SC2) It adds: "the result here shows the first 50 of its 215 rows; `p3.sql` returns them all".
  - **Acceptance, in this commit only (rev: Astra 3):** the H14 test's p3-check pin moves from §4's alphabetical one to: 53 lines (`SHOWN_ROWS + 3`), header `· 215 rows · sha256 ad104051ecf7`, line 3 (row 1) `MR | 2 | 0.10 | 20000.000`, rows 3, 7, 10, 13 (lines 5, 9, 12, 15) start `BJ |`, `KE |`, `ZA |`, `CR |`, last line `… 165 more rows`. The p3 qa row (Result text) lands here too.
  - **Order (rev: Astra 5):** edit `p3-check.sql`, `p3-measures.dax` and their 004 block fences; `pnpm build --draft`; whole `pnpm learn:check --update`; copy `checked/p3-check.txt` into 004's result fence; `pnpm learn:port --check all`; plain `pnpm build`.
- **f3-listed-no-records (89 rows) and f4-top-dataset (71 rows): no change.**
  - They are browser blocks: the page draws every row live (`DRAWN` is 200).
  - The prose reads the count and row 1 (f3), and rows 1–5 plus "read on down" (f4).
  - Their snapshots show 50 rows, then `… 39 more rows` and `… 21 more rows`. The hash still covers every row.
- **c1-feed-file stays cut,** at 240 characters.

**6. Reworded sentences.** Each changes in its page and in 004 together, and each gets a qa-fixes row with the old wording as `not`.
- **`setup.html:61`:** "The rows in every lab table, all 16 counts; the lab file checked the same 16 before it committed, so a lab that loaded has them." Q9 changes as in §4, plus a new row with `not: "The page prints the first five"`.
- **`d3.html:60` (004:3356):** drop "(that line is cut short above)", giving "…so its Bitmap Index Scan's `actual rows` is a stand-in, ten per page, …". The line now shows whole. No number is added, because `EXPLAIN` text can move.
- **`e4.html:33`:** "(the second, for its year, is the result's last row)".
- **`s3.html:30`:** "Comoros (109), Sri Lanka (26) and the Philippines (12) follow, then Singapore (11), Japan (2), Trinidad and Tobago (2), Mauritius (1) and Niue (1); …". Its `from` is `checked/s3-islands.txt`.
- **`c1.html:27` (004:10882):** "The result shows the cell's first 240 characters."
- **runner.dbtest's pins:** as in §4, step 1.

**7. Group 2.** Each number gets a block in the engine of its lab step's own blocks. Every result below was measured, and each block lands the 004 way, with a qa-fixes `from` row for each number the text quotes.
- **Group keys (rev: Astra 2):** a block that counts per dataset, species or country groups by its key (`dataset_key`, `species.id`, `country_code`), never by a display name, and orders by a unique tiebreaker after the name. `d2-shared-titles` shows why: 2 titles ("Order Primates" and an "Anfibios y reptiles…" checklist) each name 2 datasets. Re-run with the key in `GROUP BY`, every hash below is unchanged (no collision among these rows); sketches in `architect/blocks/*-final.sql`, `s1-tiger-key-duck.sql`, `p4-map3.sql`.

| H14 | Page, place | Engine | New id | Result | Sketch |
|---|---|---|---|---|---|
| S-29 | s1 Check, after its paragraph | browser (the Check answers s1-ex, a browser block) | `s1-tiger-2021` | 4 rows, sha `b2850710884a`: "Bengal Tiger (Panthera tigris) Sighting based on Photographs from Facebook in India \| 1198", then 2, 1, 1 | `SELECT d.title, count(*) AS records FROM occurrences o JOIN species s ON s.id = o.species_id JOIN datasets d ON d.dataset_key = o.dataset_key WHERE s.common_name = 'Tiger' AND o.year = 2021 GROUP BY d.dataset_key, d.title ORDER BY records DESC, d.title, d.dataset_key` (rev: Astra 2; Node DuckDB re-run: same 4 rows, `b2850710884a`) |
| S-29 | s2 Lab step 1, after s2-nni | PostGIS | `s2-off-island` | `records \| farthest_km` = `188 \| 4.2`, sha `deac8346cd8e` (measured) | The island CTE as in s4-cells (the largest `ST_Dump` part of Tasmania, in 3577). Devils not in it, but in a 5 km `s4_cells` cell (`EXISTS … ST_Contains`): `count(*)`, `round(max(ST_Distance)/1000, 1)` |
| S-29 | s4 Concept: the block sits in the Worked example after s4-cells, which prints the 28; the Concept links to `#q-s4-no-cell` | PostGIS | `s4-no-cell` | 5 rows: `AU \| Tasmania \| 101 \| 12 \| 148.06 \| -42.64` (Maria Island); `AU \| NULL \| NULL \| 10` (off the coast); Victoria 3; `US \| New Mexico \| … \| 2`; Northern Territory 1 | Devils in no 5 km cell, `LEFT JOIN` the `ST_Dump` parts of `admin1_shapes` by `ST_Contains`. Columns: country, admin1, the part's km², records, average lon and lat. `ORDER BY records DESC, country_code, admin1, part_km2, lon, lat` (rev: Gemini SC3; re-run: `e951488baed4`, unchanged). The Concept says "12 on Maria Island, the 101 km² part of Tasmania at 148.06° E" |
| S-29 | s6 Lab step 2, after s6-habitat | PostGIS | `s6-arable` | Red-eyed Tree Frog 216, Brown-throated Sloth 15, Jaguar 5 (236 in all, as the text says) | `occurrences ⋈ occurrence_habitats ⋈ habitat_classes` (`'Arable Land'`) `⋈ species`, in CR, `GROUP BY s.id, s.common_name ORDER BY records DESC, s.common_name, s.id` (rev: Astra 2's rule; re-run: `32c9bad5b83e`, unchanged) |
| P-33 | p1 Result | PostGIS over d6's star, after the five record-star blocks | `p1-check` | `40395 \| 2289 \| 0 \| 6545 \| 24002 \| 176` | One row from `fact_records`: `count(*)` and `count(*) FILTER` for year −1, country `ZZ`, month NULL, uncertainty NULL, and `NA` |
| P-33 | p1 Check's numbers; the slot `{{exercise:p1-ex-check}}` goes under `<h2>Exercise</h2>` right after `{{exercise:p1-ex}}` (`p1.html:44`), as `p2.html:45`, `p3.html:36`, `p4.html:37` (rev: Gemini SC1) | PostGIS, after dim-country, dim-habitat-class and fact-country-habitat | `p1-ex-check` | `75 \| 5578 \| 0 \| 0 \| 146579613.97 \| 822099.38 \| 33` | One row: classes, area rows, empty keys as `p1-ex.m:10` counts them (`country_code IS NULL OR country_code = '' OR habitat_code IS NULL`, rev: Gemini SC2), rows with no class (`LEFT JOIN`), the total, Namibia's total, Namibia's rows. Re-run: `61fd968ecd27`, unchanged |
| P-33 | p3 Lab step 4 | PostGIS, the 7 star blocks | `p3-jaguar-check` | 10 rows: `BR \| 1370 \| 4281766.08 \| 0.320` … `CR \| 94 \| 23208.77 \| 4.050`; sha `cd7c0567f5ec` | p3-check's forest subquery `JOIN` the jaguar's records by country; `ORDER BY records DESC, country_code` |
| P-33 | p4 Lab, the map step; the title and Credits steps point back to it | PostGIS, the 5 record-star blocks | `p4-map-check` | Jaguar 2000 records, 1995 places, 25 datasets, 22 to credit, largest the Jaguar Movement Database with 1948. Maned Wolf 1128, 697, 22, 17, ICMBio's SISBio 710. Tasmanian Devil 2000, 1014, 9, 7, the Tasmanian Natural Values Atlas 1413. Sha `dcc5ae7e0f9c` | Per species: `count(*)`, `count(DISTINCT (latitude, longitude))`, datasets, `FILTER (license = 'CC BY 4.0')` datasets, the largest dataset: `per_dataset` groups by `c.common_name, d.dataset_key, d.title`, `row_number() OVER (PARTITION BY common_name ORDER BY count(*) DESC, d.title, d.dataset_key)` (rev: Astra 2; re-run: `dcc5ae7e0f9c`, unchanged) |
| P-33 | p4, the same step | PostGIS, the same blocks | `p4-jaguar-check` | 10 rows: Brazil 1370, Paraguay 302, Argentina 125, Costa Rica 94, … Venezuela 1; sha `3d447bd7f56e` (measured) | The jaguar's `fact_records ⋈ dim_country`, `count(*)`, `GROUP BY c.country_code, c.name ORDER BY records DESC, c.country_code` |

- **p1's metadata:**
  - `curriculum.json` `tools` becomes `["PBI", "PG"]`.
  - 004's table row for p1 and its `**Tool:**` line become "PBI + PG".
  - `assemble.ts` builds `p1.sql`, and learn:check runs it like p2–p4's.
  - `.m` blocks take no `// twin:` header.
  - (rev: Gemini SC1) 004:10267's "with PostGIS twins (§3.2) from p2 on" becomes "with PostGIS twins (§3.2) from p2 on, and PostGIS checks of p1's load". `p1.html:1`'s lead adds, as p2–p4's leads do, one sentence: a PostGIS check beside the load computes its row counts and sums from the same star.
  - (rev: Fable SC5) `AGENTS.md`'s "`--module p2|p3|p4` replays d6's star blocks per twin" becomes "`--module p1|p2|p3|p4` replays d6's star blocks per check".
- **Getting the results into 004:**
  - **A new PostGIS result (rev: Astra 5):** `--module` prints and writes nothing, and `learn:port --check` fails a ran block in 004 with no `checked/<id>.txt` (`port.ts:188` "missing (004 has it)"). So, per group commit:
    1. write each block file and its slot; iterate with `learn:check --module <page>`;
    2. `pnpm build --draft`;
    3. one whole `pnpm learn:check --update`: writes every new `checked/<id>.txt` and `checked.json`;
    4. copy each block and its new `checked/<id>.txt` verbatim into 004 (block fence, then result fence); its header must equal §11's measured hash;
    5. `pnpm learn:port --check all`;
    6. plain `pnpm build`.

    This orders the brief's "004 way" for blocks with no result yet: learn:check stays `checked/`'s writer, and the commit still holds 004 and the files together.
  - **The new browser result** (s1-tiger-2021): seed 004 from Node DuckDB (`withBrowserTables`, as listing-blocks and star already do). Its columns are plain, with no LIST. The e2e confirms it; if it differs, take the `-actual` instead.

**8. Group 3.**
- **F-18:**
  - **The diagram:** `site/learn/diagrams/f3-cardinality{,-dark}.{html,svg}`. It's drawn with diagram-design and the `critwire` profile, exported with `export_svg.py --system-fonts`, and checked by the build's `DIAGRAM_TOKENS` check.
  - **What it shows:**
    - Three tables: species, occurrences and countries.
    - The join keys: `species.id` to `occurrences.species_id`, and `countries.code` to `occurrences.country_code`.
    - Crow's feet, as `site/learn/erd/schema.mmd:80,82` (rev: Fable SC3): `species ||--o{ occurrences` (exactly one species, zero-or-many occurrences) and `countries |o--o{ occurrences` (zero-or-one country, zero-or-many occurrences). Both occurrences ends are `o{`.
    - The SVG's `<title>` serves as the alt text.
  - **The prose:** in `f3.html:8` (and 004's f3 Concept), the two quoted Mermaid lines become words that read the drawing, followed by `{{diagram:f3-cardinality}}`. The link to the Schema page stays.
  - **Tests:**
    - `schema.spec.ts` `DIAGRAMS` gets `{ name: "f3-cardinality", url: "/learn/foundations/join/" }`, making 12.
    - A qa row on f3 with `not: "species ||--o{ occurrences"`.
- **F-23:**
  - **The block:** `f4-calendar`, a browser block, in Lab step 4 after its paragraph:
    ```sql
    SELECT c.year, count(o.id) AS records,
           count(o.id) - lag(count(o.id)) OVER (ORDER BY c.year) AS change,
           sum(count(o.id)) OVER (ORDER BY c.year ROWS UNBOUNDED PRECEDING) AS running_total
    FROM range(2010, 2024) AS c (year)
    LEFT JOIN occurrences AS o ON o.year = c.year AND o.species_id = 48
    GROUP BY c.year
    ORDER BY c.year;
    ```
  - **Its result:** f4-running's 14 rows, sha256 `fbd2f429964c` (measured in Node DuckDB).
  - **The prose after it says:**
    - the rows are the same because the devil has records in every year from 2010 to 2023;
    - `count(o.id)`, not `count(*)`, is what makes an empty year count 0;
    - start the calendar earlier (1995) to see it fill gaps.

    It names no gap years, since no block shows them.

**9. H14, place by place: what the reader sees after, and the test that pins it.**
- "The H14 test" is a learn-labs test. On the served page, each `#q-<id> pre.recorded` has the header `· n rows ·`, n + 2 lines, and is `shownWhole` (§1; rev: Fable SC1). Line counts are derived from `SHOWN_ROWS` (imported from result.ts), never typed (rev: Fable 1).
- "qa" is a QA_FIXES row: its `has` and `not` are checked on dist and on the origin, its `from.values` by learn-walk.

| H14 | Place | Before | After | Pinned by |
|---|---|---|---|---|
| D-28 | d3 Lab step 9, `d3-stats` | 5 of 6 | 6 of 6 | H14 test |
| D-28 | d3 Lab step 16, `d3-brin` (EXPLAIN) | 5 of 6 lines, line 5 cut | 6 whole lines; parenthesis dropped | H14 test; qa `not` |
| D-28 | d5 Lab step 1, `d5-privileges` | 5 of 13 | 13 | H14 test |
| G-38 | g1 `g1-area`, g2 `g2-invalid`, g4 `g4-ecoregions` | 5 of 9, 11, 7 | 9, 11, 7 | H14 test |
| G-38 | g7 `g7-country`, `g7-ex` | 5 of 35, 13 | 35, 13 | H14 test |
| S-28 | s1 `s1-devil`; s3 `s3-contiguity`, `s3-islands`, `s3-ex` | 5 of 12, 11, 10, 6 | 12, 11, 10, 6; s3 sentence reworded | H14 test; qa for s3 |
| S-28 | s6 `s6-zones`, `s6-habitat`, `s6-ex` | 5 of 7, 34, 14 | 7 (the gate reads all 7, the same 7 `eco_id`s as s6-geopandas, each once), 34, 14 | H14 test; agree.test AG7, AG9 |
| E-37 | e4 `e4-checks`, `e4-quarantine`, `e4-credits` | 5 of 10, 6, 33 | 10, 6, 33. The 29 CC BY and 4 CC0 datasets are all shown; 3,992 and 8 are sums of shown rows | H14 test; qa for e4 |
| P-32 | p2 `p2-check`, `p2-ex-check`; p3 `p3-ex-check`; p4 `p4-ex-check` | 5 of 7, 8, 8, 9 | 7, 8, 8, 9 | H14 test |
| P-32 | p3 `p3-check` | 5 of 215, alphabetical | 50 of 215, by ratio; the rows the Lab and Result read | H14 test, per commit (rev: Fable 1, Astra 3): `SHOWN_ROWS + 3` = 53 lines and last line `… 165 more rows` in both. Format commit: `sha256 a26cfe30c3ed`, row 1 `AD \| 0 \| 179.18 \| 0.000` (alphabetical). Ranking commit (§5): `sha256 ad104051ecf7`, row 1 `MR \| 2 \| 0.10 \| 20000.000`, rows 3/7/10/13 BJ/KE/ZA/CR; qa |
| C-7 | c1 `c1-feed` `fullest` | 60 characters | the whole cell, 109 characters | H14 test: holds `"records": 256` and `"recording_hot_spot": true` |
| C-7 (C-8) | c1 `c1-feed-file` sentence | "first 60 characters" | "first 240" | qa; adopt's c1-feed-file check (§4 step 6) and the build's `feedStaleness` |
| S-29 | s1 1,198; s2 4.2 km; s4 12 on Maria Island; s6 216 frogs | no block | `s1-tiger-2021`, `s2-off-island`, `s4-no-cell`, `s6-arable` | snapshot or `checked/` result; qa `from` |
| P-33 | p1 2,289, 6,545, 24,002, 176, 822,099.38, 33; p3 94 / 4.050 and 1,370 / 0.320; p4 1,014, 1,948, 302, 1,128, 22 of 25 | no block | `p1-check`, `p1-ex-check`, `p3-jaguar-check`, `p4-map-check`, `p4-jaguar-check` | `checked/` result; qa `from` |
| F-18 | f3 Concept | Mermaid quoted | `f3-cardinality` diagram | schema.spec `DIAGRAMS` (12); qa `not` |
| F-23 | f4 Lab step 4 | words only | `f4-calendar` | learn-browser snapshot |

**10. Handoff.**
- The lead closes H14 with a line per idea.
- A new item, "ideas for later", lists numbers the text states that no block shows and that H14 didn't list. For example:
  - p3's 22 countries under 10 km², its 105 with records, 40,394, and Niue with 30 others;
  - p4's 4 records north of Bass Strait and the Albuquerque specimens;
  - s6's 54 of 59 and 3.3 km;
  - s1's cheetah 919, softshell 362/87 and 11 species.

  No blocks for these: the brief allows new blocks only for groups 2 and 3.

**11. Hash lists,** in `/srv/critter-ai/agent-state/missions/critwire-learn-full-results/`.

Each line is `<path> <line 1>` for every `checked/*.txt` and `e2e/__snapshots__/*.txt` file. These are header lines, not file sha256s: the file hashes in `baseline-result-hashes.txt` change for every cut result.
- **`result-headers-before.txt`:** from `git show c4f35ed:<path>`.
- **`result-headers-format.txt`:** after the format commit. Its diff with "before" must be empty, apart from any `EXPLAIN` exceptions, which are listed.
- **`result-headers-after.txt`:** final. The expected diff with "before":
  - p3-check `a26cfe30c3ed` → `ad104051ecf7`;
  - 10 new ids, each hash measured on its final sketch (rev: all re-run after the Astra 2 / Gemini SC2–3 changes):
    - `s1-tiger-2021` `b2850710884a`
    - `s2-off-island` `deac8346cd8e`
    - `s4-no-cell` `e951488baed4`
    - `s6-arable` `32c9bad5b83e`
    - `p1-check` `f67f2007942a`
    - `p1-ex-check` `61fd968ecd27`
    - `p3-jaguar-check` `cd7c0567f5ec`
    - `p4-map-check` `dcc5ae7e0f9c`
    - `p4-jaguar-check` `3d447bd7f56e`
    - `f4-calendar` `fbd2f429964c`

    A recorded hash that differs is a bug to find (Brief: "a result that differs is a bug"), not a number to update.
- **`dist-hashes-after.txt`:** compared with `baseline-dist-hashes.txt`. `dist/index.html` and every `dist/learn/data/**` file except `index.html` must be identical.

**12. Order of work.** Each step leaves the app working:
1. **Display:** tests (fit with a run, print, keyboard), then CSS (cap, print rule, sticky head) and markup. No hash moves. Run learn-ui, learn-walk, learn-labs and `pnpm test`.
2. **The format change,** as §4. p3-check still alphabetical (Astra 3).
3. **p3-check,** in §5's order; its ranking pins land here.
4. **Group 2,** in §7's order (whole `--update` before `learn:port --check all`, rev: Astra 5). p3 and group 2 may share one commit and one whole `--update`, to save a 10-minute run; the commit then carries §5's p3 pins.
5. **Group 3:** the diagram, then `f4-calendar`. Browser only, so no learn:check is needed.
6. **Handoff.**
7. **Final verification:** the Definition of done, including the perf budget on the map and f3.

**Risks:**
- **`EXPLAIN` text can move** in a whole `--update`. There are 21 such blocks; g5-geography-index's header differed in an ad hoc run, though not in the Baseline's whole run. It's an allowed exception: the adopt script lists each one, and each goes under Decisions.
- **Time:**
  - a whole learn:check takes about 10 minutes, ×3;
  - the whole e2e about 19 minutes, ×3;
  - test:db 24 minutes, once.
  - (rev: Fable SC5) group 2 adds 5 star checks, each replaying 5–7 d6 blocks (twice under `--update`), and a `p1.sql` download run: a whole learn:check grows by a few minutes. Log the measured time after group 2.

  Run them one at a time.
- **Collecting the `-actual` files** depends on `expect.soft` landing first.
- **004's diff** is about 1,000 lines; `learn:port --check all` is the proof.
- **The DAX change to `ORDER BY` can't be run,** since Power BI is Windows-only. Its SQL twin is the checked answer, and the DAX change (tiebreak `dim_country[country_code]` kept) is reviewed by reading it; recorded under Decisions.
- **Performance:** f3 gains one SVG (about 8 KB; only one scheme's file downloads). Measure the F5 budget.
- **learn-screens shots change** (d3, g7, s4, p3, c1, f3). They are artifacts only, with no approved set unless `LEARN_SCREENS_APPROVED` is set.
- **Disk:** keep at most two e2e folders.
- **A box that scrolls down inside a page** is a nested scroll on touch screens. Capping it at 70svh leaves room to scroll the page around it.

### Rejected alternatives

- **A row cap of 100, 250 or no cap:** p3-check would show whole, a 215-row box, and 004 would grow by about 250 more lines. Once p3 is reordered, 50 covers every row the text reads.
- **A row cap under 50:** it would cut the 50th row of f1-mammals and of s1-listed-species.
- **No cell cap:** c1-feed-file's 35 KB would go into 004 and onto the page.
- **`--update-snapshots`:** it skips the old-against-new check, bypasses learn:port as the one writer, and the brief forbids it.
- **Seeding the format change from Node DuckDB:** d2-list renders differently there than in DuckDB-WASM.
- **p3-check kept alphabetical, with the text reworded to rows 1–50:** Lab step 3 reads the table by ratio, as Power BI shows it.
- **p3-check with `LIMIT 50`:** it breaks the twin, since the DAX returns all 215 rows, and the Result's "215 rows".
- **Sticky header lines inside `pre.recorded`:** they would need markup per line and max-content sizing for sideways scrolling. learn-labs reads the plain text.
- **`role="region"` on every result box:** d3 alone has about 20 boxes, and each would be a landmark. `group` names them without filling the landmark list.
- **A committed adopt script:** it's a one-off migration, and a tool would need tests and upkeep.
- **A looser zonal tolerance, or planar area in SQL:** the gate passes, so nothing needs fixing.
- **A calendar from 1995:** F-23 and the brief fix 2010–2023.
- **A shared view of jaguar records by country for p3 and p4:** it would be a lab object under the `learn_` rules, for 2 blocks.
- **Seeding a new `checked/<id>.txt` with `learn:port` from a `--module` print** (rev: Astra 5): learn:check is `checked/`'s proving writer; a hand-copied result would skip its two-run agreement.
- **A separate set check in `zonal()`** (rev: Astra 1): `byKey` + `joinKeys` already do it for moran and lisa; reuse them.
- **Collecting `-actual`s from learn-browser and learn-screens, de-duplicating by name** (rev: Gemini 2): one spec asserts each cut id once; no merge rule needed.
- **A per-block label on live tables:** `results.ts` `table()` has no block id; a live result is read beside its block, and the playground has one.

### Decisions (architecture)

- **Caps:** `SHOWN_ROWS = 50` keeps the 50 mammals whole; `MAX_CELL = 240` is above every measured cell except the 35 KB feed.
- **Formats:** the `… N more row(s)` line and the `…` cut stay as they are, so only the numbers change and no parser moves.
- **`agree.ts` `table()`** throws on a cut table: a gate must read every row (fail fast).
- **Zonal gate:** no tolerance or SQL fix. The 1 km² gaps are geodesic against planar area, inside the tolerance. (rev: Astra 1) It now requires the same unique `eco_id` set on both sides (`byKey` + `joinKeys`).
- **Group keys** (rev: Astra 2): new blocks group by `dataset_key`, `species.id` or `country_code`, with the name shown; measured hashes unchanged.
- **Print** (rev: Fable missed 2): `@media print` lifts the cap, so paper shows every shown line.
- **p3-check** is reordered by ratio, in SQL and DAX. Its hash change is the brief's "very long results" exception.
- **f3-listed-no-records and f4-top-dataset** don't change: the page draws them whole, and only their test snapshots are capped.
- **c1-feed-file** stays cut at 240, and `c1.html:27` says 240.
- **Result boxes:** at most `min(36rem, 70svh)` tall, `overflow: auto`, for recorded and live results alike, with the live head sticky. This meets the brief's "scrolls in its own box".
- **Names:** `role="group"`, so each box is focusable and named without a landmark per result. Recorded boxes: `aria-label="Recorded result of <id>"` (rev: Fable SC2); live tables: `aria-label="Result table"`.
- **Snapshot asserts** become `expect.soft` for good, so a run names every differing block.
- **The adopt script** lives in the state folder. Its proof is `shownWhole`, the prefix checks and c1-feed-file's own check (rev: Astra 4), recorded in `format-adopt.log`. Its base is `HEAD`, asserted equal to `c4f35ed` for results (rev: Gemini SC4).
- **`-actual` collection** runs learn-browser alone (rev: Gemini 2). The release smoke's snapshot asserts stay hard (rev: Fable missed 1).
- **p3-check acceptance** is split per commit (rev: Astra 3): 53 alphabetical lines in the format commit, the ranking only in §5's.
- **p3-measures.dax** keeps `dim_country[country_code]` as its tiebreak; checked by reading only (Power BI is Windows-only), its SQL twin is the run answer (rev: Fable SC4).
- **New browser results** are seeded from Node DuckDB and confirmed by the e2e (for plain columns, the same rendering).
- **Group 2 engines:** s1 is browser, because its Check reads the browser s1-ex. s2, s4 and s6 are PostGIS, like their lab steps' SQL. p1, p3 and p4 are PostGIS over d6's star.
- **p1 `tools`** become `["PBI", "PG"]`, because it now has PostGIS blocks, like p2–p4.
- **s4-no-cell** goes in the Worked example, linked from the Concept: the Concept has no blocks, and s4-cells, which it follows, prints the 28.
- **The f3 diagram** shows the 3 tables and 2 relationships the replaced sentence reads.
- **f4-calendar** keeps 2010–2023, as the brief says. The text says it equals f4-running's result and teaches `count(o.id)`.
- **Aggregates H14 didn't list** go to a new handoff item, not new blocks: the brief allows new blocks only for groups 2 and 3.
- **`EXPLAIN` text** that `--update` rewrites, if any, is listed here with its old and new header.

## Architecture review (Fable)

Reviewed at `61162bb`, against the code and the architect's measurement files. **Verdict:** APPROVE WITH CHANGES.

```
VERDICT: APPROVE_WITH_CHANGES
MUST-FIX:
1. p3-check's pinned line count is off by one. A result with a "more" line has rows shown + 3 lines: `site/learn/labs/checked/p3-check.txt` today is 8 lines for 5 rows (header, columns, 5 rows, `… 210 more rows`). At 50 rows it is 53 lines, not 52. The plan says 52 in §3 ("p3-check at 52 lines"; "once the result has 52 lines"), §4 step 1 and §9's P-32 row ("52 lines … last line `… 165 more rows`"), which also contradicts §9's own "n + 2 lines" for a whole result. Tests are written first, so the wrong pin goes straight into learn-labs and learn-walk. Fix: 53 everywhere, and in the test derive it (`SHOWN_ROWS + 3`) instead of typing it.
MISSED:
1. A fifth snapshot assert: `e2e/release/live.spec.ts:79` compares `f3-listed-no-records`, `s1-listed` and `d2-listing-facts` with `e2e/__snapshots__/` through the same `rendered()` (and `:81` `e4-list-rows` with `checked/`). Finding 2 says the release smoke "pins none of it". No code change is needed (it follows the new snapshots), but the release smoke is the last check of the format change: list it with the four sites, and leave it a hard `expect`.
2. Print. Learn has no `@media print` rule, so a printed lesson shows each recorded result whole today. `max-block-size` + `overflow: auto` would clip it at 36rem on paper. Add to `results.css`: `@media print { pre.recorded, .result .table-wrap { max-block-size: none; overflow: visible; } }`.
SHOULD-CONSIDER:
1. One "shown whole" check, by self-hash (sha256 of lines 2 onward = the header's 12 hex), in `e2e/helpers.ts`, used by the H14 test, the invariant test and `adopt.mts`. §4 and §9 say "no cut cell" without saying how; a test that looks for a trailing `…` misreads real data that ends in one. The self-hash is exact and holds for `EXPLAIN` blocks too.
2. Name each recorded box by its block: `aria-label="Result of <id>"` (`labResult` has `b.id`). d3 has about 20 tab stops that would all read "Recorded result". `group` over `region` is a fair call against 20 landmarks.
3. F-18: draw the occurrences end of both lines as zero-or-many (`o{`), as `site/learn/erd/schema.mmd:80,82` has it. §8's "countries is zero-or-one to many" is loose; a one-or-many foot would contradict the ERD and f3's own "zero or more records".
4. p3 Lab step 1 says to compare `p3-measures` with `p3-check` "row by row": add that the twin shows the first 50 of its 215 rows. The DAX `ORDER BY` can't be run here, so keep its tiebreak (`dim_country[country_code]`) and say in Decisions that it was checked by reading only.
5. Group 2 adds 5 star twins, each replaying 5–7 d6 blocks (twice under `--update`), plus a `p1.sql` download run. Note the new whole `learn:check` time in the Log, and update `AGENTS.md`'s "`--module p2|p3|p4` replays d6's star blocks" to include p1.
```

**Verified** (true as written):
- **Hash covers the uncut result:** `result.ts:27` hashes `rowLine(row, false)` for every row; only shown rows are cut. Changing the caps moves no header. Re-hashing s6-zones' 7 rows gives `72c259664d1d`, the recorded header.
- **Caps cover H14:** every H14 result is at most 35 rows (g7-country) except p3-check (215); the longest cell is 220 (f4-top-dataset), the longest `EXPLAIN` line 145, c1-feed's `fullest` 109. Only p3-check, f3-listed-no-records (89) and f4-top-dataset (71) exceed 50 rows; only c1-feed-file exceeds 240. Counts match: 43 + 32 results end in a "more" line; 21 blocks have `-- plan:`.
- **Gate, honestly widened:** `agree.ts:32-36` stops at the "more" line, so only 5 zones were checked. From the committed files, all 7 pass at the unchanged tolerance (`:121`, `> 1`): 617 is 637 against 636, 613 is 198 against 198, records equal. No tolerance or read is loosened; the throw on a cut table is fail fast. `record.ts:78-79` writes nothing on a gate failure.
- **Display commit moves no key:** the checker's import closure (27 files) holds `result.ts` and `agree.ts`, not `module-html.ts`, `pages.ts` or `site/learn/src/`. So only the format commit needs the whole `--update`.
- **Display:** `* { box-sizing: border-box }` (`base.css:3`), so the 70svh cap includes padding and the fit test's 70% holds. `results.css` loads after `blocks.css`. The chip row is `z-index: 2` (`frame.css:35`), above the sticky head's 1. `[tabindex="0"]:focus-visible` already rings both boxes (`base.css:37`). No new token or colour, so `tokenErrors` and AA are untouched. The recipe (focusable named wrapper, `overflow: auto` + `max-block-size`, `border-collapse: separate`, sticky head) matches the `responsive-table` guide.
- **Snapshot method:** Playwright 1.58.2 `handleDifferent` writes `<name>-actual.txt` on every mismatch under `updateSnapshots: "none"` (and `handleMissing` for a new block), so `expect.soft` at `learn-browser.spec.ts:310,492,710` and `learn-screens.spec.ts:20` yields all 35. Re-seeding through `learn:port` keeps it the only writer.
- **Over-cap results:** f3's prose reads the count and row 1 (`f3.html:35`); f4's reads the top rows and the Jaguar, which is row 5 (`f4.html:19`); the page draws both whole (`DRAWN = 200`). p3-check by ratio puts MR, BJ, KE, ZA, CR at rows 1, 3, 7, 10, 13 (`architect/p3-rank.txt`); `forest_km2` is numeric, so the `ORDER BY` division isn't integer division.
- **Group 2 engines:** s1's 1,198 is in its Check, which answers the browser block `s1-ex`; `s2-nni`, `s4-cells` and `s6-habitat` are PostGIS; s2 already reads `s4_cells` (`s2-quadrats.sql`). `s1-tiger-2021` re-run here: `b2850710884a`, 1198 + 2 + 1 + 1 = the text's 1,202. p1's download and stamp line follow from having a PostGIS block (`assemble.ts`, `module-html.ts:223`); nothing cross-checks `tools` against engines, and no test pins p1 as PBI-only.
- **Group 3:** `f4-calendar` re-run here: 14 rows, `fbd2f429964c`, equal to f4-running. `DIAGRAMS` has 11 entries (`schema.spec.ts:137`).
- **Scope:** `dist/learn/data/manifest.json` holds only data files (`cap`, `bytes`, `inputs`, `dois`, `files`), so no block or page change reaches `/learn/data/`; nothing touches `site/index.html` or `site/docs.*`.
- **Pins and prose:** `runner.dbtest.ts:489-500`, `result.test.ts` RR1/RQ20/RR2, `agree.test.ts:45`, Q9 (`qa-fixes.ts:22`), 004:32 and the five sentences are the whole list; a grep of the pages, `docs/` and `AGENTS.md` found no other text describing the cut. Q9's new value `taxa | 143` is the manifest's count.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. Require identical `eco_id` sets in `s6-zones` and `s6-geopandas`. Rejecting a truncation marker still lets the agreement check pass if SQL omits a zone that Python returns. Check uniqueness on both sides and retain the existing area tolerance.
2. Count datasets by `dataset_key` in `s1-tiger-2021` and in `p4-map-check`’s largest-dataset calculation. Both sketches group by title. `d2-shared-titles` demonstrates that distinct datasets can share a title, so those queries cannot reliably establish a single dataset’s contribution.
3. Split the `p3-check` acceptance criteria across the two commits. The format commit must preserve alphabetical order and its hash. Assert 53 lines there: header, columns, 50 rows and the omission marker. Assert Mauritania first only when the ranking change lands.
4. Give `c1-feed-file` its own migration check. Its single row has no omitted-row marker. Verify the 240-character prefix against the full checked feed and preserve the full-result hash.
5. Run the whole `learn:check --update` before requiring `learn:port --check all` to pass for new PostGIS blocks. The proposed `--module` run prints results without creating `checked/<id>.txt`, so the port check fails on the missing files.

SHOULD-CONSIDER:

1. Remove the result-box height cap when printing so later rows remain available on paper.
2. Tell p3 readers that the on-page comparison covers 50 of 215 rows and that `p3.sql` returns the rest.
3. Recheck branch freshness before merge. This review used `agent/critwire-learn-full-results` at `3cbbde9`. The read-only checkout blocked `git fetch`.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`fitProblems` never exercises `.result .table-wrap`, leaving live result boxes untested at 320/375 px and 200% text.** Plan §3 ([plans/2026-11-30-critwire-learn-full-results.md:322-325](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L322-L325)) adds `main .result .table-wrap` to `fitProblems` to enforce the brief's readable-box rule ([plans/2026-11-30-critwire-learn-full-results.md:32](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L32)), but `fitProblems` is only called in `Phone` ([e2e/learn-ui.spec.ts:738](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-ui.spec.ts#L738), [e2e/learn-ui.spec.ts:757](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-ui.spec.ts#L757)), which only runs `waitReady(page)` and never executes a query ([e2e/learn-ui.spec.ts:731-738](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-ui.spec.ts#L731-L738), [e2e/learn-ui.spec.ts:754-757](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-ui.spec.ts#L754-L757)). Thus `.result .table-wrap` matches 0 elements on every run (and in the Display commit, before `SHOWN_ROWS` rises from 5 to 50, no `pre.recorded` overflows either, so the new `fitProblems` check fails on nothing before the CSS lands). Run a multi-row query on `PLAYGROUND` (or `F3`'s `f3-listed-no-records`) before the `FITS` loop so `fitProblems` tests live result boxes at 320/375/200% text and fails before the CSS change.
2. **Format-migration snapshot collection produces duplicate `-actual.txt` files and violates §4 step 6's exact-35 check.** Plan §4 step 5 ([plans/2026-11-30-critwire-learn-full-results.md:361](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L361)) runs both `e2e/learn-browser.spec.ts` and `e2e/learn-screens.spec.ts`, while step 6 ([plans/2026-11-30-critwire-learn-full-results.md:366](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L366)) asserts "The `-actual` files are exactly the 35 cut snapshots, nothing else." `e2e/learn-browser.spec.ts` already asserts every course browser block ([e2e/learn-browser.spec.ts:302-310](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-browser.spec.ts#L302-L310), [e2e/learn-browser.spec.ts:474-492](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-browser.spec.ts#L474-L492)), and `e2e/learn-screens.spec.ts:17-20` ([e2e/learn-screens.spec.ts:17-21](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/learn-screens.spec.ts#L17-L21)) re-asserts `firstBrowserBlock("f3")` (`f3-brazil-list`, 12 rows, [e2e/helpers.ts:217-224](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/helpers.ts#L217-L224), [site/learn/modules/f3.html:19](file:///srv/critter-ai/worktrees/critwire-learn-full-results/site/learn/modules/f3.html#L19)), emitting 36 `-actual.txt` files (two `f3-brazil-list-actual.txt`) plus 60 unneeded screenshots. Collect from `e2e/learn-browser.spec.ts` alone in step 5; run `learn-screens.spec.ts` only in full verification.

SHOULD-CONSIDER:
1. **`p1` intro/004 metadata alignment & `p1-ex-check` placement:** [plans/004-learn-curriculum.md:10267](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/004-learn-curriculum.md#L10267) still states "with PostGIS twins (§3.2) from p2 on" and [site/learn/modules/p1.html:1](file:///srv/critter-ai/worktrees/critwire-learn-full-results/site/learn/modules/p1.html#L1) omits PostGIS; update both when `p1` gains `p1-check`/`p1-ex-check`/`p1.sql`. Also clarify §7 ([plans/2026-11-30-critwire-learn-full-results.md:411](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L411)): `p1-ex` is in `<h2>Exercise</h2>` ([site/learn/modules/p1.html:42-44](file:///srv/critter-ai/worktrees/critwire-learn-full-results/site/learn/modules/p1.html#L42-L44)), not `<h2>Check</h2>`, so `{{exercise:p1-ex-check}}` belongs in `Exercise` (matching p3/p4).
2. **`p1-ex-check` empty-key filter parity:** [site/learn/sql/p1-ex.m:10](file:///srv/critter-ai/worktrees/critwire-learn-full-results/site/learn/sql/p1-ex.m#L10) and [site/learn/modules/p1.html:47](file:///srv/critter-ai/worktrees/critwire-learn-full-results/site/learn/modules/p1.html#L47) check `country_code` for both `null` and `""` plus `habitat_code` for `null`; include `IS NULL` checks in `p1-ex-check` instead of only `f.country_code = ''`.
3. **`s4-no-cell` unique tie-breaker:** Add `lon, lat` to `s4-no-cell`'s `ORDER BY` ([plans/2026-11-30-critwire-learn-full-results.md:408](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L408)) so two parts of the same `admin1` with equal rounded `part_km2` and `records` still satisfy 004 §0's unique-key ordering rule ([plans/004-learn-curriculum.md:31](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/004-learn-curriculum.md#L31)).
4. **`agree.ts` `table()` check order and `adopt.mts` base ref:** Check `/^… \d+ more rows?$/` before `cells.length !== head.length` in [scripts/learn/agree.ts:32-36](file:///srv/critter-ai/worktrees/critwire-learn-full-results/scripts/learn/agree.ts#L32-L36) so even a future 1-column gate table fails fast; have `adopt.mts` diff against `HEAD` rather than hardcoded `c4f35ed` ([plans/2026-11-30-critwire-learn-full-results.md:362](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L362), [plans/2026-11-30-critwire-learn-full-results.md:492](file:///srv/critter-ai/worktrees/critwire-learn-full-results/plans/2026-11-30-critwire-learn-full-results.md#L492)).
5. **Tighten `RL10` pin:** [e2e/qa-fixes.ts:118](file:///srv/critter-ai/worktrees/critwire-learn-full-results/e2e/qa-fixes.ts#L118) pins the old 60-char prefix `"Global Register of Introduced and Invasive Species - South A"`; update to the full uncut string `"… - South Africa"` once `MAX_CELL = 240`.

## Revision notes

Revised at `2e20b27`. Each claim re-checked against the code; new measurements in `architect/blocks/*-final.sql`, `s1-tiger-key-duck.sql`, `p4-map3.sql`, `p4-jaguar-check.sql`.

MUST-FIX:
- **Fable 1** (p3-check 53 lines): confirmed (`checked/p3-check.txt` is 8 lines for 5 rows). 53 = `SHOWN_ROWS + 3` in §3 (Phone, learn-walk 2), §4 step 1 (invariant), step 6, §5, §9 P-32; tests import `SHOWN_ROWS`, never type it (§9 intro).
- **Fable missed 1** (release smoke): confirmed at `live.spec.ts:67,77` (snapshots) and `:80-81` (`checked/`). Finding 2, §4 step 2: fifth site, hard `expect`, no code change.
- **Fable missed 2** (print): confirmed no `@media print` in Learn. §3 CSS rule + learn-ui Print test; Finding 4; Decisions.
- **Astra 1** (zonal sets): confirmed `zonal()` walks SQL rows only. §2: `byKey` both sides + `joinKeys` (existing helpers), tolerance unchanged; AG7 cases (missing either side, duplicate either side) in §4; Finding 3. Today both sides hold the same 7 unique ids.
- **Astra 2** (group by key): confirmed `d2-shared-titles` has 2 shared titles. §7 rule + sketches: `s1-tiger-2021`, `p4-map-check` by `dataset_key` (also `s6-arable` by `species.id`, `p4-jaguar-check` by `country_code`); all re-run, hashes unchanged.
- **Astra 3** (p3 per commit): §4 step 6 (format: alphabetical, `a26cfe30c3ed`, row 1 `AD`, 53 lines), §5 (ranking: `ad104051ecf7`, row 1 `MR`, BJ/KE/ZA/CR), §9 P-32, §12.
- **Astra 4** (c1-feed-file): §4 step 6's own check: 3 lines, header unchanged, line 3 = feed's first 240 + `…`, prefix of old, sha256(`feed\n`+feed) = `330d13fc6135` (measured), `feedStaleness` = [], `c1-feed.json` unchanged.
- **Astra 5** (whole `--update` first): confirmed `port.ts:188` fails a missing `checked/<id>.txt` and `--module` writes nothing. §7 "Getting the results into 004" 6-step order; §5 and §12 follow it.
- **Gemini 1** (fit runs a query): confirmed callers `:738`, `:757` run none. §3: PLAYGROUND 100-row wide query and F3 `f3-listed-no-records` before `FITS`, plus a visible-box assert; fails before the CSS via the 70% height check.
- **Gemini 2** (35 not 36 actuals): confirmed `learn-screens.spec.ts:17-20` re-asserts `f3-brazil-list`. §4 step 5: learn-browser only, `--retries=0`; step 6 checks 35 paths, 35 distinct ids.

SHOULD-CONSIDER:
- Fable SC1 (one self-hash check): adopted, `shownWhole` in result.ts (§1), tests first.
- Fable SC2 (label by block): adopted for recorded boxes; live tables keep "Result table" (`table()` has no id; Rejected alternatives).
- Fable SC3 (crow's feet as ERD): adopted, §8.
- Fable SC4 / Astra SC2 (50 of 215; DAX read-only): adopted, §5 and Decisions.
- Fable SC5 (time, AGENTS.md p1): adopted, Risks and §7.
- Astra SC1 (print): same as Fable missed 2, adopted.
- Astra SC3 (freshness before merge): rejected here; the release unit already rebases on `origin/<base>` and re-runs the Verification.
- Gemini SC1 (p1 lead, 004:10267, Exercise placement): adopted, §7.
- Gemini SC2 (empty-key parity): adopted, §7; hash unchanged.
- Gemini SC3 (`lon, lat` tiebreak): adopted, §7; hash unchanged.
- Gemini SC4 (check order; adopt base `HEAD`): adopted, §2 and §4 step 6 (with a `c4f35ed` = `HEAD` assert).
- Gemini SC5 (RL10 whole cell): adopted, §4 step 1.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-11-30 06:12 UTC: Baseline: typecheck, test 862, test:db 140, build, port --check, learn:check, e2e 231 all pass; hashes saved.
- 2026-11-30 06:59 UTC: Architecture: caps 50 rows / 240 chars; zonal gate passes all 7 zones; p3-check re-sorted (only hash move); 9 group-2 blocks, f3-cardinality diagram, f4-calendar. Plan-only change.
- 2026-11-30 07:20 UTC: Fable review: APPROVE WITH CHANGES; 1 MUST-FIX (p3-check pinned lines 53 not 52), 2 missed (live.spec snapshot site, print rule), 5 SHOULD-CONSIDER. Plan-only change.
- 2026-11-30 07:45 UTC: Astra review: APPROVE_WITH_CHANGES; 5 MUST-FIX (s6 eco_id set equality, count datasets by key not title, p3-check criteria split per commit, c1-feed-file own check, whole learn:check --update before port --check), 3 SHOULD-CONSIDER. Closed handoff H14 (this mission's brief). Plan-only change.
- 2026-11-30 07:30 UTC: Gemini review: APPROVE_WITH_CHANGES; 2 MUST-FIX (fitProblems must run a query before checking live result boxes; collect format-migration actuals from learn-browser.spec only, not learn-screens: 36 not 35), 5 SHOULD-CONSIDER. Plan-only change.
- 2026-11-30 07:44 UTC: Revision: architect resolved all 10 MUST-FIX (+2 Fable missed); 12/13 SHOULD-CONSIDER adopted, branch-freshness rejected (release rebases). Re-ran changed sketches, hashes unchanged. Plan-only change.

## Summary
