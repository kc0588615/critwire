---
mission: critwire-learn-full-results
project: critwire
branch: agent/critwire-learn-full-results
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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

Written from `5c81c66` (origin/main `1339194`), against the final Architecture (§1–§12, revised). Each step is one session: one commit (S2 is the format change's one commit), checks named, app working after it.

**Conventions (every step):**
- **Paths** (set in every Bash call; no shell state carries): `W=/srv/critter-ai/worktrees/critwire-learn-full-results` (run every repo command there), `M=/srv/critter-ai/agent-state/missions/critwire-learn-full-results`, `B=/srv/critter-ai/agent-state/orca/critwire-learn-redesign/baseline` (`metrics.mjs`, `metrics.json`).
- **Start:** `git status` (clean, or finish/revert an interrupted step), `git fetch origin --prune`; Log line names origin/main's sha (if it moved past `1339194`, carry on: the release unit rebases).
- **Logged check** = one Bash call, `mkdir -p $M/s<n> && cd $W && set -o pipefail && <cmd> 2>&1 | tee $M/s<n>/<check>.log`. The tool's bash has `pipefail` off, so without it a failed check exits 0 (finish plan C14). Passes on exit 0 plus its stated condition. Bash timeout 3,600,000 ms for a whole `learn:check`, whole e2e, `test:db`.
- **Heavy jobs one at a time** (build, learn:check, test, test:db, e2e, metrics). `pnpm learn:check`, e2e and `metrics.mjs` need `pnpm build` first and :3100/:3101 free.
- **E2E artifacts:** one folder per step, `$M/e2e-s<n>`; before writing it, `rm -rf $M/e2e-s*` (only the latest intermediate stays; `$M/e2e-final` is Verification's, never pruned). A step's specs run in one `pnpm exec playwright test <specs>` call into that folder.
- **The 004 way** (Brief): 004, block files and results in one commit; `pnpm learn:port --check all` and plain `pnpm build` pass before it. Only `learn:check --update` writes `checked/`; only `learn:port` writes `e2e/__snapshots__/` (S2's adopt script only deletes); never `--update-snapshots`. A result that differs from the measured hash below is a bug to find, never a number to update.
- **Header lists:** `bash $M/headers.sh <rev|-> <out>` (S1 writes it) prints `<path> <line 1>` per result file. Each step that moves results diffs `-` against `$M/result-headers-before.txt` and must show exactly the cumulative diff it states.
- **004 lines move** (S2 adds ≈ 1,000): find passages by module heading (`#### <id> · <slug>`) and text, never by the line numbers above.
- **Copy rules** for new prose: plain English for adults new to the topic; records, never range; native/introduced only where `learn-labs.spec.ts` allows (s1, d2, f3 and e4's made-up rows); no mission names; link only pages that exist.
- **End:** tick, one Log line (UTC, what, each check's result with counts, artifact path), a Decisions line per call made, commit (why) and push.
- **Pages** (QA rows' `url`): setup `/learn/setup/`; f3 `/learn/foundations/join/`; f4 `/learn/foundations/window/`; d3 `/learn/database-architecture/indexes/`; s1 `/learn/spatial-statistics/bias/`; s2 `…/point-patterns/`; s3 `…/weights/`; s4 `…/moran/`; s6 `…/zonal/`; e4 `/learn/etl/quality-provenance/`; p1 `/learn/power-bi/power-query/`; p3 `…/dax/`; p4 `…/maps-report/`; c1 `/learn/capstone/game-feed/`.

- [x] S1 · Display: long results scroll in their own named box (prep, tests first, CSS, markup)
  - **Prep** (state folder only, before any code edit; HEAD's code = Baseline's):
    1. `cp $M/e2e-baseline/results.json $M/baseline-e2e-results.json && rm -rf $M/e2e-baseline` (disk; the Baseline's numbers stay in the plan and `baseline-*.log`).
    2. Write `$M/headers.sh` (`sed`, not `head`: no SIGPIPE under pipefail):

           #!/usr/bin/env bash
           # headers.sh <rev|-> <out>: "<path> <line 1>" for every checked/*.txt and e2e/__snapshots__/*.txt at <rev>, or the work tree (-).
           set -euo pipefail
           cd /srv/critter-ai/worktrees/critwire-learn-full-results
           if [ "$1" = - ]; then ls -1 site/learn/labs/checked/*.txt e2e/__snapshots__/*.txt | LC_ALL=C sort | while read -r p; do printf '%s %s\n' "$p" "$(sed -n 1p "$p")"; done > "$2"
           else git ls-tree -r --name-only "$1" -- site/learn/labs/checked e2e/__snapshots__ | grep '\.txt$' | LC_ALL=C sort | while read -r p; do printf '%s %s\n' "$p" "$(git show "$1:$p" | sed -n 1p)"; done > "$2"; fi

       Run `bash $M/headers.sh c4f35ed $M/result-headers-before.txt`: 268 lines.
    3. Plain `pnpm build` (logged), then `pnpm exec tsx $B/metrics.mjs $M/metrics-before.json` (always pass the out path: finish plan F5).
    4. `cp -a /srv/critter-ai/agent-state/orca/critwire-learn-redesign/approved $M/approved`: this mission's screenshot reference (finish plan C4); the redesign's folder is never written. Decisions line.
  - **Tests first** (§3), each seen failing:
    - `scripts/build/learn/module-html.test.ts:103,113,114,210`: the four `<pre class="recorded">` pins become `<pre class="recorded" role="group" aria-label="Recorded result of x1-pg">` (`x1-py` at :210).
    - `e2e/learn-ui.spec.ts`:
      - `fitProblems`: for `main pre.recorded, main .result .table-wrap`, a box with `scrollHeight > clientHeight` whose `overflowY` isn't `auto|scroll` is a problem, and so is one taller than `0.7 * innerHeight + 1`.
      - `Phone` (the `[MAP, F3, G7, PLAYGROUND, SETUP, DATA]` loop): add `const P3 = "/learn/power-bi/dax/"`. Before the `FITS` loop, PLAYGROUND runs `runPlayground(page, "SELECT n, repeat('x', 300) AS wide FROM range(100) AS t (n) ORDER BY n")` and F3 `runBlock(page.locator("#q-f3-listed-no-records"))`; both then `await expect(page.locator("main .result .table-wrap").first()).toBeVisible()`.
      - New `Print` test: `page.emulateMedia({ media: "print" })`; PLAYGROUND after the same 100-row query (`.result .table-wrap`) and P3 (`#q-p3-check pre.recorded`): computed `max-block-size` is `none` and `scrollHeight <= clientHeight + 1`.
    - `e2e/learn-walk.spec.ts`, beside d1's ArrowRight test, titled "… scrolls down in its box …": playground, `runPlayground(page, "SELECT n FROM range(100) AS t (n) ORDER BY n")`, focus `.result .table-wrap`, `PageDown`: the box's `scrollTop` > 0 (poll), `scrollY` unchanged, `thead th`'s top within 1 px of the box's top.
    - Red: `pnpm exec tsx --test scripts/build/learn/module-html.test.ts` fails the 4 pins; plain build, then `E2E_ARTIFACTS=$M/e2e-s1 pnpm exec playwright test e2e/learn-ui.spec.ts e2e/learn-walk.spec.ts -g "Phone|Print|in its box"`: Phone PLAYGROUND and F3 fail ("taller than 70%", ≈ 3,000 / 2,700 px), the new learn-walk test fails; Print and the other Phone pages pass (Print is a guard). Log the red.
  - **Code** (§3; guide `responsive-table`, modern-web-guidance, matches this recipe):
    - `site/learn/src/css/results.css`: `pre.recorded, .result .table-wrap { max-block-size: min(36rem, 70svh); overflow: auto; }` with its comment, then `@media print { pre.recorded, .result .table-wrap { max-block-size: none; overflow: visible; } }`; `.result table` → `border-collapse: separate; border-spacing: 0`; `.result thead th` + `position: sticky; inset-block-start: 0; z-index: 1; background: var(--sheet)`. No new token or colour.
    - `scripts/build/learn/module-html.ts` `labResult`: `<pre class="recorded" role="group" aria-label="Recorded result of ${b.id}">` (`focusableScrollers` still adds `tabindex="0"`).
    - `site/learn/src/results.ts` `table()`: the wrap gets `role="group"` and `aria-label="Result table"` (setAttribute; `tabIndex` 0 kept).
    - `scripts/build/learn/pages.ts:81` comment: "What can scroll".
    - Planner's call: `expect.soft` at the 4 snapshot sites (`e2e/learn-browser.spec.ts:310,492,710`, `e2e/learn-screens.spec.ts:20`) lands here, so S2's collection run is ready (Risk "depends on expect.soft landing first"); no behaviour change while snapshots match. `e2e/release/live.spec.ts` stays hard. Decisions line.
  - **Checks:** `pnpm typecheck`; `pnpm test` (862 pass); plain `pnpm build` (passes with no `learn:check`: no checker-closure file touched); `git diff --quiet c4f35ed -- site/learn/labs/checked e2e/__snapshots__` exits 0; one e2e call `rm -rf $M/e2e-s* && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=$M/e2e-s1 pnpm exec playwright test e2e/learn-ui.spec.ts e2e/learn-walk.spec.ts e2e/learn-labs.spec.ts e2e/learn-browser.spec.ts e2e/learn-screens.spec.ts`: all pass. learn-screens compares with `$M/approved`: no recorded result moved, so no shot should; the live table's border model may shift f3's. A moved shot: open it beside its reference (Read both PNGs); border model only → re-record (S8's command) and name it under Decisions; anything else → fix here.

- [x] S2 · The format change: 50 rows, 240 characters, gate reads every row (one commit, §4)
  - **Files:** `scripts/learn/{result,result.test,agree,agree.test}.ts`, `scripts/learn/runner.dbtest.ts` (OR1), `e2e/{learn-labs.spec,learn-walk.spec,qa-fixes}.ts`, `site/learn/pages/setup.html`, `site/learn/modules/{d3,e4,s3,c1}.html`, `plans/004-learn-curriculum.md` (§0 "Result blocks", c1's `c1-feed-file` sentence, every changed result fence), `site/learn/labs/checked/` (56 + `checked.json`), `e2e/__snapshots__/` (35). Longest step (≈ 2 h; ≈ 40 min of runs).
  1. **Tests first** (Failure modes F1–F14, listed in each test file's header comment):
     - `result.test.ts`: RR1 (50 rows shown), RQ20 (`… 1 more row` at 51, `… 2 more rows` at 52), RR2 (cut at 240; `é`×240 whole), new RR9 (exactly 50: no "more" line), new SW1–SW6 (`shownWhole`).
     - `agree.test.ts` (AG7, AG9): `zones()` = the 7 rows in `$M/architect/gate.mts` (header `-- result: s6-zones · 7 rows · sha256 72c259664d1d`, no "more" line); `GEO_ROWS` = the 7 rows of `checked/s6-geopandas.txt`; AG7's pass case uses both whole; AG7 adds `/eco_id 613: no s6-zones row/`, `/s6-zones: eco_id 470 appears twice/`, `/s6-geopandas: eco_id 470 appears twice/`; AG9: zones + `… 2 more rows` fails `/s6-zones: table cut at "… 2 more rows"/`, `quadrant | cells` s5-lisa-sql + `… 1 more row` fails `/s5-lisa-sql: table cut at "… 1 more row"/`.
     - `runner.dbtest.ts` OR1: `generate_series(1, 52)`, `repeat('x', 300)`, `/\n… 2 more rows$/`, `"x".repeat(240) + "…"`, message "cells cut at 240".
     - `learn-labs.spec.ts`, importing `SHOWN_ROWS`, `shownWhole` from `../scripts/learn/result.ts`:
       - "H14: …" test, on each served page's `#q-<id> pre.recorded` text: header `· <n> row(s) ·`, `n + 2` lines, `shownWhole`. n (typed, H14's): d3-stats 6, d5-privileges 13, g1-area 9, g2-invalid 11, g4-ecoregions 7, g7-country 35, g7-ex 13, s1-devil 12, s3-contiguity 11, s3-islands 10, s3-ex 6, s6-zones 7, s6-habitat 34, s6-ex 14, e4-checks 10, e4-quarantine 6, e4-credits 33, p2-check 7, p2-ex-check 8, p3-ex-check 8, p4-ex-check 9, c1-feed 1 (its text holds `"records": 256` and `"recording_hot_spot": true`). d3-brin (an `EXPLAIN`, text can move): `shownWhole`, n from its own header, its `Bitmap Index Scan` line doesn't end in `…`. p3-check (alphabetical here, Astra 3): `SHOWN_ROWS + 3` lines, header `-- result: p3-check · 215 rows · sha256 a26cfe30c3ed`, line 3 `AD | 0 | 179.18 | 0.000`, last `… 165 more rows`.
       - "every table result is shown whole …" invariant test (§4): every `checked/*.txt` and `e2e/__snapshots__/*.txt` whose line 1 matches `^-- result: \S+ · \d+ rows? · sha256 [0-9a-f]{12}$` is `shownWhole`, except `LONG` = p3-check, f3-listed-no-records, f4-top-dataset (each `SHOWN_ROWS + 3` lines, last `… <n − 50> more rows`) and c1-feed-file (3 lines).
     - `learn-walk.spec.ts`: the second "… scrolls down in its box …" test, `#q-p3-check pre.recorded` on p3 (no `thead`).
     - `qa-fixes.ts`: Q9 `has: "the lab file checked the same 16 before it committed"`, values `["16 rows", "taxa | 143"]`, `not` kept; RL10's cut value → `"Black Rhinoceros | South Africa | introduced | present | Global Register of Introduced and Invasive Species - South Africa"`; one `q: "H14"` row per reworded sentence (step 3), `has` the new words, `not` the old: setup `"The page prints the first five"`, d3 `"(that line is cut short above)"`, e4 `"the row the result cuts"`, s3 `"the five rows the result cuts"` (from `site/learn/labs/checked/s3-islands.txt`, values `["10 rows", …the Singapore and Niue rows as the new file prints them]`), c1 `"first 60 characters"`.
     - Red: `pnpm exec tsx --test scripts/learn/result.test.ts scripts/learn/agree.test.ts` fails (no `shownWhole`; new cases); `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s2 pnpm exec playwright test e2e/learn-labs.spec.ts e2e/learn-walk.spec.ts -g "H14|shown whole|in its box|QA_FIXES"` on S1's build fails (learn-labs can't import `shownWhole`; the p3 box doesn't scroll; QA rows lack the new words). Log.
  2. **Code:** `result.ts`: `export const SHOWN_ROWS = 50; export const MAX_CELL = 240;`, the `:23` comment's numbers, `export function shownWhole(text: string): boolean` (§1). `agree.ts`: `table()` throws `<id>: table cut at "<line>": a gate reads every row` on `/^… \d+ more rows?$/`, tested before the width check; `zonal()` = `byKey` both sides + `joinKeys` (§2); header comment per §2.
  3. **Prose** (§6), page and 004 together: `setup.html:61`, `d3.html:60` (drop the parenthesis), `e4.html:33`, `s3.html:30`, `c1.html:27` ("first 240 characters"); 004 §0 "Result blocks" (§1's wording) and 004's c1 `c1-feed-file` sentence ("first 240 characters"). 004's d3, e4, s3 and setup passages don't describe the cut (grep): leave them.
  4. `pnpm typecheck && pnpm test`: pass.
  5. `pnpm build --draft`: passes, warning (never refusing) about stale labs (result.ts and agree.ts are in the checker's closure, so every key moved), listing blocks, star blocks and the feed.
  6. Whole `pnpm learn:check --update` (≈ 10 min): `learn:check: ok`; `git status --short site/learn/labs/checked` shows the 56 cut results, `checked.json`, and any `EXPLAIN` whose text moved; `git diff --quiet -- site/learn/labs/checked/c1-feed.json` exits 0. A gate failure writes nothing: fix only by the Decision rules (never the tolerance or the read).
  7. `pnpm build --draft`: only listing-block warnings left.
  8. **Collect:** `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s2-actuals pnpm exec playwright test e2e/learn-browser.spec.ts --retries=0`: fails on exactly the 35 cut snapshots; `find $M/e2e-s2-actuals/test-results -name '*-actual.txt' | wc -l` = 35.
  9. **Adopt:** write `$M/adopt.mts` (state folder, never committed) and run `pnpm exec tsx $M/adopt.mts $M/e2e-s2-actuals 2>&1 | tee $M/format-adopt.log`. It checks everything first and writes only if all pass (exit 1, nothing written, otherwise). Old = `git show HEAD:<path>`:
     - A1 `git diff --quiet c4f35ed HEAD -- site/learn/labs/checked e2e/__snapshots__` (S1 moved no result).
     - A2 the changed `checked/*.txt` = {HEAD's not `shownWhole`} (56) ∪ {`EXPLAIN` blocks, `-- plan:` in their block, whose text moved}, each EXPLAIN one listed.
     - A3 the `-actual` files = {HEAD's snapshots not `shownWhole`}: 35 paths, 35 distinct ids, nothing else.
     - A4 line 1 unchanged, except an `EXPLAIN` block's (listed old → new).
     - A5 every new file `shownWhole`, except the 4 `LONG`.
     - A6 p3-check, f3-listed-no-records, f4-top-dataset: `SHOWN_ROWS + 3` lines; lines 3–7, each cell re-cut at 60 (split on ` | `, unescape `\|`/`\n`, first 60 code points + `…` if longer, re-escape), equal old lines 3–7; last line `… <n − 50> more rows`. p3-check: line 1 `-- result: p3-check · 215 rows · sha256 a26cfe30c3ed`, line 3 `AD | 0 | 179.18 | 0.000`, last `… 165 more rows`.
     - A7 c1-feed-file (§4 step 6): 3 lines; line 1 `-- result: c1-feed-file · 1 row · sha256 330d13fc6135`; line 2 `feed`; `checked/c1-feed.json` byte-identical to HEAD's; line 3 = the feed's first 240 code points + `…`, and starts with old line 3 less its `…`; first 12 hex of sha256(`"feed\n"` + feed) = `330d13fc6135`; `feedStaleness(feed, new file)` (`scripts/learn/feed.ts:20`) = `[]`.
     - Then: each new file's text replaces the body of the one 004 ```` ```text ```` fence whose first line starts `-- result: <id> · ` (0 or 2+ such fences: fail before writing); delete the 35 old snapshot files; log each id (file, rows, old → new line count).
  10. `mkdir -p $M/format-actuals && find $M/e2e-s2-actuals/test-results -name '*-actual.txt' -exec cp {} $M/format-actuals/ \; && rm -rf $M/e2e-s2-actuals`.
  11. `pnpm learn:port d1 d2 f1 f2 f3 f4 s1` (writes the 35 snapshots), `pnpm learn:port --check all` (`34 pages (…), 552 files equal 004`), plain `pnpm build`.
  12. `bash $M/headers.sh - $M/result-headers-format.txt && diff $M/result-headers-before.txt $M/result-headers-format.txt`: empty, or only A4's `EXPLAIN` lines.
  13. `pnpm typecheck`; `pnpm test`; `pnpm exec tsx --test --test-concurrency=1 scripts/learn/runner.dbtest.ts` (OR1; `critwire_dev`); whole `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s2 pnpm e2e` (≈ 19 min): 237 passed (231 + S1's 3 + S2's 3), 0 failed/flaky/skipped.
  14. Decisions: the caps; each `EXPLAIN` exception (old → new header, or "none"); f3-listed-no-records and f4-top-dataset unchanged (the page draws every row; only their snapshots stop at 50); c1-feed-file stays cut at 240; the zonal gate now reads all 7 zones, same 7 `eco_id`s, no fix needed. Commit.

- [x] S3 · p3-check ranked by ratio (§5; its own commit)
  - **Files:** `site/learn/sql/p3-check.sql`, `site/learn/sql/p3-measures.dax`, `site/learn/modules/p3.html` (Lab step 1, Result), 004 `#### p3 · dax` (both block fences, p3-check's result fence, Lab step 1, **Result:**), `checked/{p3-check.txt,checked.json}`, `e2e/learn-labs.spec.ts`, `e2e/qa-fixes.ts`.
  1. **Pins first:** the H14 test's p3-check entry becomes: `SHOWN_ROWS + 3` lines, header `-- result: p3-check · 215 rows · sha256 ad104051ecf7`, line 3 `MR | 2 | 0.10 | 20000.000`, lines 5, 9, 12, 15 start `BJ |`, `KE |`, `ZA |`, `CR |`, last `… 165 more rows`. QA row `q: "H14"` on p3: `has` the new Costa Rica sentence, `not: "Trinidad and Tobago has 2 records"`, `from: { file: "site/learn/labs/checked/p3-check.txt", values: ["MR | 2 | 0.10 | 20000.000", "CR | 619 | 23208.77 | 26.671"] }`. Red: `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s3 pnpm exec playwright test e2e/learn-labs.spec.ts e2e/learn-walk.spec.ts -g "H14|QA_FIXES"` fails on S2's build.
  2. **Edit:** SQL `ORDER BY coalesce(r.records, 0) / NULLIF(h.forest_km2, 0) DESC NULLS LAST, h.country_code` (= `$M/architect/blocks/p3-check-ratio.sql`); DAX `ORDER BY [Sample records per 1,000 km2 of forest] DESC, dim_country[country_code]`; both fences in 004. Prose (§5): Result's Trinidad and Tobago and Åland give way to Costa Rica (row 13: 619 records, 23,208.77 km², 26.671) and "a country with forest and no records gets 0 from `COALESCE`, and sorts last, past the rows shown"; Lab step 1 adds "the result here shows the first 50 of its 215 rows; `p3.sql` returns them all".
  3. `pnpm build --draft`; whole `pnpm learn:check --update`: `ok`; `git status --short site/learn/labs/checked` = `p3-check.txt`, `checked.json` (+ any moved `EXPLAIN`, listed).
  4. Copy `checked/p3-check.txt` verbatim into 004's p3-check result fence; `pnpm learn:port --check all`; plain `pnpm build`.
  5. Header diff vs before: S2's, plus p3-check `a26cfe30c3ed` → `ad104051ecf7`.
  6. **Checks:** typecheck; `pnpm test`; `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s3 pnpm exec playwright test e2e/learn-labs.spec.ts e2e/learn-walk.spec.ts e2e/learn-ui.spec.ts`: pass (H14 p3 pin, p3 keyboard, Phone P3, Print P3).
  7. Decisions: p3-check's hash change (Brief's "very long results" exception) and the DAX change checked by reading only (Power BI is Windows-only; its SQL twin is the run answer). Commit.

- [x] S4 · S-29: s1-tiger-2021, s2-off-island, s4-no-cell, s6-arable (§7)
  - **Files:** new `site/learn/sql/{s1-tiger-2021,s2-off-island,s4-no-cell,s6-arable}.sql`; `site/learn/modules/{s1,s2,s4,s6}.html`; 004 `#### s1`, `s2`, `s4`, `s6` (block + result fences, prose); `checked/{s2-off-island,s4-no-cell,s6-arable}.txt` + `checked.json`; `e2e/__snapshots__/s1-tiger-2021.txt` (by `learn:port`); `e2e/qa-fixes.ts`.
  1. **Blocks** from `$M/architect/blocks/`: `s1-tiger-key-duck.sql` (browser: headers `-- q: s1-tiger-2021`, `-- status: ran`; ends `;`), `s2-off-final.sql` (drop its blank line), `s4-no-cell-final.sql`, `s6-arable-final.sql` (each `-- q:`, `-- status: ran`, `-- engine: postgis`, as written). **Slots and prose:** s1 Check, after its paragraph, `{{block:s1-tiger-2021}}`; s2 Lab step 1, after `{{block:s2-nni}}`; s4 Worked example, after `{{block:s4-cells}}`, and the Concept says "12 on Maria Island, the 101 km² part of Tasmania at 148.06° E" linking `#q-s4-no-cell`; s6 Lab step 2, after `{{block:s6-habitat}}`. Each block gets one lead-in sentence saying what it computes; the existing numbers stay as the text has them (they were checked true).
  2. **QA rows first** (`q: "H14"`, `has` = the sentence quoting the number): s1 1,198 from `e2e/__snapshots__/s1-tiger-2021.txt` `["4 rows", "Bengal Tiger (Panthera tigris) Sighting based on Photographs from Facebook in India | 1198"]`; s2 4.2 km from `checked/s2-off-island.txt` `["188 | 4.2"]`; s4 from `checked/s4-no-cell.txt` `["AU | Tasmania | 101 | 12 | 148.06 | -42.64"]`; s6 216 from `checked/s6-arable.txt` `["Red-eyed Tree Frog | 216"]`. Red: `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s4 pnpm exec playwright test e2e/learn-walk.spec.ts -g QA_FIXES` fails (files missing).
  3. Iterate `pnpm learn:check --module s2` (then s4, s6) to these headers (§11): `s2-off-island` `deac8346cd8e`, `s4-no-cell` `e951488baed4` (5 rows), `s6-arable` `32c9bad5b83e` (3 rows: 216, 15, 5).
  4. `pnpm build --draft`; whole `pnpm learn:check --update`: `ok`, writes the 3 results and `checked.json`.
  5. **Into 004:** each PostGIS block, then its `checked/<id>.txt`, verbatim, at its place in the page's 004 section. s1-tiger-2021: write `$M/seed-browser.mts <id>` (state folder; as `$M/architect/duck.mts`: the block after its `-- after:` blocks in `withBrowserTables(dist/)`, printing `renderResult(id, asResult(last))`), expect `-- result: s1-tiger-2021 · 4 rows · sha256 b2850710884a`; paste it into 004's result fence; `pnpm learn:port s1` writes the snapshot.
  6. `pnpm learn:port --check all`; plain `pnpm build`.
  7. Header diff vs before: S3's, plus 4 added lines with the hashes above.
  8. **Checks:** typecheck; `pnpm test`; `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s4 pnpm exec playwright test e2e/learn-browser.spec.ts e2e/learn-labs.spec.ts e2e/learn-walk.spec.ts`: pass. If s1-tiger-2021 differs from its seeded snapshot, take its `-actual.txt` from that run into 004, delete the snapshot, `pnpm learn:port s1`, rerun learn-browser; log it. Commit.

- [x] S5 · P-33: p1-check, p1-ex-check, p3-jaguar-check, p4-map-check, p4-jaguar-check; p1 gains PostGIS (§7)
  - **Files:** new `site/learn/sql/{p1-check,p1-ex-check,p3-jaguar-check,p4-map-check,p4-jaguar-check}.sql`; `site/learn/modules/{p1,p3,p4}.html`; `site/learn/curriculum.json` (p1 `tools` `["PBI", "PG"]`); 004 (`#### p1`, `p3`, `p4` fences and prose; the module table's p1 row `PBI` → `PBI + PG`; p1's `**Tool:** PBI` → `PBI + PG`; the Power BI track intro "with PostGIS twins (§3.2) from p2 on" → "with PostGIS twins (§3.2) from p2 on, and PostGIS checks of p1's load"); `AGENTS.md` ("`--module p2|p3|p4` replays d6's star blocks per twin" → "`--module p1|p2|p3|p4` replays d6's star blocks per check"); `checked/` 5 + `checked.json`; `e2e/qa-fixes.ts`.
  1. **Blocks** from `$M/architect/blocks/`: `p1-check.sql`, `p1-ex-check-final.sql`, `p3-jaguar.sql` (its `-- q:` becomes `p3-jaguar-check`), `p4-map3.sql` (`p4-map-check`), `p4-jaguar-check.sql`, `-- after:` lines as written. **Slots:** p1 Result `{{block:p1-check}}`; p1 `<h2>Exercise</h2>` `{{exercise:p1-ex-check}}` right after `{{exercise:p1-ex}}` (as `p2.html:45`); p3 Lab step 4 `{{block:p3-jaguar-check}}`; p4's map step both p4 blocks, and its title and Credits steps link back (`#q-p4-map-check`). p1's lead adds one sentence, as p2–p4's: a PostGIS check beside the load computes its row counts and sums from the same star.
  2. **QA rows first** (`q: "H14"`): p1 Result from `checked/p1-check.txt` `["40395 | 2289 | 0 | 6545 | 24002 | 176"]`; p1 Check from `checked/p1-ex-check.txt` `["75 | 5578 | 0 | 0 | 146579613.97 | 822099.38 | 33"]`; p3 from `checked/p3-jaguar-check.txt` `["BR | 1370 | 4281766.08 | 0.320", "CR | 94 | 23208.77 | 4.050"]`; p4 from `checked/p4-map-check.txt` (the Jaguar row: 2000, 1995, 25, 22, the Jaguar Movement Database, 1948; Maned Wolf 1128; Tasmanian Devil 1014, as the file prints them) and `checked/p4-jaguar-check.txt` `["Paraguay | 302"]`. Red: `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s5 pnpm exec playwright test e2e/learn-walk.spec.ts -g QA_FIXES` fails.
  3. Iterate `pnpm learn:check --module p1` (p3, p4; slow: each check replays the star) to (§11): `p1-check` `f67f2007942a`, `p1-ex-check` `61fd968ecd27`, `p3-jaguar-check` `cd7c0567f5ec` (10 rows), `p4-map-check` `dcc5ae7e0f9c` (3 rows), `p4-jaguar-check` `3d447bd7f56e` (10 rows).
  4. `pnpm build --draft`; whole `pnpm learn:check --update`: `ok`; writes the 5 results, `p1.sql`'s download key and `checked.json`; it runs `p1.sql` as a download. Log its wall time (Risks).
  5. Each block and its result verbatim into 004; `pnpm learn:port --check all`; plain `pnpm build` (`dist/learn/labs/p1.sql` exists).
  6. Header diff vs before: S4's, plus 5 added lines with the hashes above.
  7. **Checks:** typecheck; `pnpm test`; `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s5 pnpm exec playwright test e2e/learn-labs.spec.ts e2e/learn-walk.spec.ts e2e/learn-map.spec.ts`: pass (p1.sql served as assembled and linked; the p1–p4 test; the map shows p1's PG badge from `curriculum.json`). Decisions: p1's tools; AGENTS.md line. Commit.

- [x] S6 · F-18: f3's cardinality diagram (§8)
  - **Files:** `site/learn/diagrams/f3-cardinality{,-dark}.{html,svg}`, `site/learn/modules/f3.html` (Concept, `:8`), 004 `#### f3 · join` (**Concept:** and a **Diagram:** line, as g7's or s4's), `e2e/schema.spec.ts` (`DIAGRAMS`), `e2e/qa-fixes.ts`.
  1. **Tests first:** `DIAGRAMS` gets `{ name: "f3-cardinality", url: "/learn/foundations/join/" }` (12 entries); a QA row on f3, `has` the new words, `not: "species ||--o{ occurrences"`. Red: `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s6 pnpm exec playwright test e2e/schema.spec.ts e2e/learn-walk.spec.ts -g "teaching diagram|QA_FIXES"` fails (404, old text).
  2. **Draw** with the diagram-design skill, profile `critwire` (`.diagram-design`; first check `~/.diagram-design/profiles/critwire.md`'s Tokens equal `DIAGRAM_TOKENS`, `docs/recovery.md` §2), light and dark sources. Content (§8): tables species, occurrences, countries; keys `species.id` → `occurrences.species_id`, `countries.code` → `occurrences.country_code`; crow's feet as `site/learn/erd/schema.mmd:80,82`: `species ||--o{ occurrences`, `countries |o--o{ occurrences`. `<title>` says the point in words (it is the alt text). Export both with the skill's `scripts/export_svg.py --system-fonts`; `scripts/self_check.py --offline` OK on both.
  3. **Prose:** `f3.html:8`'s two quoted Mermaid lines become words that read the drawing ("one species, zero or more records"; "a record has at most one country, possibly none"), then `{{diagram:f3-cardinality}}`; the Schema page link stays. 004's f3 Concept the same, plus `**Diagram:** \`f3-cardinality\`, …`.
  4. **Checks:** `pnpm build --draft` and plain `pnpm build` (diagram tokens pass; no `learn:check`: no block changed); typecheck; `pnpm learn:port --check all`; `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s6 pnpm exec playwright test e2e/schema.spec.ts e2e/learn-walk.spec.ts e2e/learn-ui.spec.ts e2e/learn-labs.spec.ts`: pass (served SVGs and alt, dark source; axe on f3; Phone F3; copy rule). Header diff unchanged from S5's. Commit.

- [x] S7 · F-23: f4-calendar (§8)
  - **Files:** `site/learn/sql/f4-calendar.sql`, `site/learn/modules/f4.html` (Lab step 4, `:31`), 004 `#### f4 · window` (Lab step 4: block + result fence, prose), `e2e/__snapshots__/f4-calendar.txt` (by `learn:port`), `e2e/qa-fixes.ts`.
  1. **QA row first** on f4: `has` the new sentence on `count(o.id)`, `from: { file: "e2e/__snapshots__/f4-calendar.txt", values: ["14 rows · sha256 fbd2f429964c"] }`. Red: `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s7 pnpm exec playwright test e2e/learn-walk.spec.ts -g QA_FIXES` fails (no snapshot, no sentence).
  2. **Block** = `$M/architect/blocks/f4-calendar.sql` with headers `-- q: f4-calendar`, `-- status: ran`, ending `;`, after Lab step 4's paragraph. Prose (§8): the rows equal f4-running's because the devil has records in every year from 2010 to 2023; `count(o.id)`, not `count(*)`, makes an empty year count 0; start the calendar earlier (1995) to see it fill gaps. No gap years named.
  3. `pnpm exec tsx $M/seed-browser.mts f4-calendar`: `-- result: f4-calendar · 14 rows · sha256 fbd2f429964c`, and `diff <(tail -n +2 e2e/__snapshots__/f4-running.txt) <(pnpm exec tsx $M/seed-browser.mts f4-calendar | tail -n +2)` prints nothing. Into 004; `pnpm learn:port f4`.
  4. `pnpm learn:port --check all`; plain `pnpm build`; header diff: S5's plus `f4-calendar` `fbd2f429964c`.
  5. **Checks:** typecheck; `rm -rf $M/e2e-s* && E2E_ARTIFACTS=$M/e2e-s7 pnpm exec playwright test e2e/learn-browser.spec.ts e2e/learn-walk.spec.ts e2e/learn-labs.spec.ts`: pass (f4-calendar equals its snapshot; else S4 step 8's fallback). Commit.

- [x] S8 · learn-screens: re-record what moved
  1. Plain `pnpm build`; `rm -rf $M/e2e-s* && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=$M/e2e-s8 pnpm exec playwright test e2e/learn-screens.spec.ts` (logged; failures expected).
  2. **Expected to move** since S1: every lab page's shots, setup, d3, g3, g7, s4, s5, e2, p3 and c1 (more rows and cells shown, new blocks, and `checked.json`'s new date on the "Checked …" line); f3 (the diagram); map (p1's new PG badge). **Expected unchanged:** track, schema-lab, playground, data.
  3. For each failing shot, and each shot of an expected page (the comparer can time out before naming one: compare by file with `cmp`), open the actual beside `$M/approved/<group>/<shot>.png` (Read both). Groups: shared (map, track, setup, schema-lab, playground, data), foundations (f3), database-architecture (d3), gis-in-sql (g3, g7), spatial-statistics (s4, s5), etl (e2), power-bi (p3), capstone (c1).
     - Intended (a cause in item 2, boxes capped and scrolling, nothing clipped or overflowing) → re-record (finish plan C4, `S=$M`):

           R=$M/e2e-s8; G=<group>; X=<shot>.png; { grep -vF "  $X" $M/approved/$G.sha256; (cd $R && sha256sum $X); } > $M/approved/$G.sha256.new && mv $M/approved/$G.sha256.new $M/approved/$G.sha256 && cp $R/$X $M/approved/$G/

     - Unintended (an "unchanged" page moved, or a broken layout) → fix in this step if small and rerun, else add a fix step before S9 and end the unit.
  4. **Guard after:** `rm -rf $M/e2e-s* && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=$M/e2e-s8 pnpm exec playwright test e2e/learn-screens.spec.ts`: 15/15 pass.
  5. Decisions: the re-recorded shots by group, each with its cause. Plan-only commit.

- [x] S9 · H14 check, handoff and hash lists
  1. `bash $M/headers.sh - $M/result-headers-after.txt && diff $M/result-headers-before.txt $M/result-headers-after.txt`: exactly §11's expected diff (p3-check `a26cfe30c3ed` → `ad104051ecf7`; the 10 new ids with their hashes), plus each `EXPLAIN` exception under Decisions.
  2. Count the results that now show more: the files under `site/learn/labs/checked` and `e2e/__snapshots__` that weren't `shownWhole` at `c4f35ed` and differ now (expect 91 = 56 + 35, p3-check included though its header moved); record the number for the Summary.
  3. Add `## H14 check` to this plan, after `## Failure modes`: one row per H14 place (§9's rows), with what the reader now sees, read from the final files (rows shown of total, or the block or diagram, and its hash), and what pins it (the H14 test, the invariant test, a QA row, schema.spec `DIAGRAMS`, a learn-browser snapshot).
  4. Handoff `/srv/critter-ai/handoff/critwire.md`: under closed H14, after its **Picked up:** line, `**Done:**` one line per idea (D-28, G-38, S-28, E-37, P-32, C-7, S-29, P-33, F-18, F-23): what was done, which blocks or diagram, the commit. Then a new open item `### H16 · Learn: numbers the text states that no block shows (ideas for later)` in the handoff format (`Status: waiting on you`; `From: critwire-learn-full-results · <date>`; `Blocks: nothing`), listing §10's examples; reply: keep or drop each. No value in the title.
  5. No heavy check; `git status` shows only the plan. Plan-only commit.

- [x] S10 · Astra code review fix 1: p4-map-check keys by `species_id`, not `common_name`
  1. `site/learn/sql/p4-map-check.sql` and 004's `p4-map-check` fence (one commit, the 004 way): `chosen` carries `s.species_id`; `per_dataset` partitions and groups by `c.species_id` (keeps `c.common_name` for output); the final join `p.species_id = c.species_id`, `GROUP BY c.species_id, c.common_name, p.title, p.records`; `ORDER BY c.common_name` and the selected columns unchanged.
  2. `pnpm build --draft && pnpm learn:check --module p4`: `p4-map-check` hash stays `dcc5ae7e0f9c` (the 3 names are unique among 76 species, so the rows can't move). A different hash is a bug to find.
  3. Whole `pnpm learn:check --update` (logged): only `checked.json` changes (block source moved; result file identical); `pnpm learn:port --check all` → 572 equal; plain `pnpm build`; `pnpm typecheck`; e2e `learn-labs.spec.ts` into `$M/e2e-s10`.
- [x] S11 · Astra code review fix 3: 004 §4.3's `lab-sizes` fence shows all 8 rows
  1. In `plans/004-learn-curriculum.md` §4.3, replace `… 3 more rows` with `species_countries | 472`, `species_sources | 591`, `taxa | 143` (the 8 rows hash to the header's `792e5293a528`: checked at the review, `printf … | sha256sum`). Plan-only text in 004; no block file, no result moves.
  2. `grep -n 'more rows\?$' plans/004-learn-curriculum.md`: only `p3-check`, `f3-listed-no-records` and `f4-top-dataset` fences remain cut (plus §0's format description); fix any other standalone cut fence the same way (recompute its rows from the block, confirm the hash).
  3. `pnpm learn:port --check all` → 572 equal; plain `pnpm build`.

**Step risks:**
- S2 is long; if the session must stop before its commit, the next session finds the work uncommitted: finish it from the first unfinished numbered item (re-run from item 4 if unsure), never commit part of it.
- A whole `--update` (S2–S5) can rewrite an `EXPLAIN` text; QA rows quoting plan text (Q21 `d3-seq`) would then fail in learn-walk. That's a moved plan (Brief exception): reword the prose to the new plan line in the same step, under Decisions.
- The comparer's retakes can time out on a moved shot (finish S36): S8 compares by file as well as by test name.
- Disk (≈ 6 GB free): keep to one intermediate e2e folder; `$M/approved` (≈ 80 MB) and `$M/format-actuals` stay.

## Verification

The Definition of done, run by the final unit (mission rules, step 7) on the final commit, after the code reviews, in this order, one at a time. Each `V` is a logged check into `F=$M/final` (`mkdir -p $F`): `cd $W && set -o pipefail && <cmd> 2>&1 | tee $F/<V>.log`; passes on exit 0 plus its condition. Bash timeout 3,600,000 ms for V1, V5, V6.

1. **V1 · Whole E2E, screens compared** (E2E first): `pnpm build && rm -rf $M/e2e-final && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=$M/e2e-final pnpm e2e` → `237 passed`, 0 failed, flaky or skipped. It covers:
   - learn-walk: axe on every Learn page at 1280 and 375, light and dark; nothing sideways; both "scrolls down in its box" tests; `QA_FIXES` with every new row;
   - learn-labs: the H14 test, the invariant test, each recorded result as `checked/`, every download (p1.sql included);
   - learn-browser: every browser block equals its snapshot (s1-tiger-2021 and f4-calendar included);
   - learn-ui: Phone (P3 and live result boxes at 320, 375, 375 at 200% text, 1280 at 200%) and Print;
   - learn-screens: 60 shots, each equal to `$M/approved`; schema: 12 diagrams.
   - **Artifact:** `$M/e2e-final/` (`playwright-report/`, `results.json`, `test-results/` with traces and screenshots, the 60 shots). **Reproduce:** `pnpm build && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=<dir> pnpm e2e`.
   - A shot moved after S8 (a review fix, the rebase): open it beside its reference; intended → re-record (S8's command, `R=$M/e2e-final`), name it under Decisions and in the Summary, run V1 again; unintended → a fix step.
2. **V2 · Release smoke, dry run** (the format change's last local check; its asserts are hard):

       mkdir -p $F/release-dry && ( CRITWIRE_DIST=$PWD/dist CRITWIRE_FIXTURES=$PWD/e2e/fixtures E2E_ARTIFACTS=$F/release-dry caddy run --config e2e/Caddyfile --adapter caddyfile >/dev/null 2>&1 & C=$!; curl -sf --retry 30 --retry-connrefused --retry-delay 1 -o /dev/null http://127.0.0.1:3100/; RELEASE_ORIGIN=http://127.0.0.1:3100 E2E_ARTIFACTS=$F/release-dry pnpm exec playwright test -c playwright.release.config.ts; R=$?; kill $C; exit $R )

   → exit 0.
3. **V3** `pnpm typecheck` → exit 0. (No lint script exists; typecheck is the static check.)
4. **V4** `pnpm test` → `fail 0`; tests = 862 + those S2 added (logged).
5. **V5** `pnpm test:db` (after V1's build) → `pass 140`, `fail 0`.
6. **V6** whole `pnpm learn:check` → `learn:check: ok` and `unchanged: site/learn/labs/checked/checked.json`; `git status --short site/learn/labs/checked` empty.
7. **V7** `pnpm learn:port --check all` → `34 pages (…), 572 files equal 004` (552 + 10 block files + 8 `checked/` + 2 snapshots; a different count is explained in the Log before V7 passes).
8. **V8** `pnpm exec tsx e2e/range-listings-refusals.ts` (clean tree, after V1's build) → exit 0: every listing refusal still fires against the new snapshots; `git status` clean after it (interrupted: `git checkout -- data contracts site/learn/sql e2e/__snapshots__`). Then plain `pnpm build`, so V9–V11 read the final `dist/`.
9. **V9 · Result headers:** `bash $M/headers.sh - $M/result-headers-after.txt && diff $M/result-headers-before.txt $M/result-headers-after.txt` → exactly: `checked/p3-check.txt` `a26cfe30c3ed` → `ad104051ecf7`; 10 added: `s1-tiger-2021` `b2850710884a`, `s2-off-island` `deac8346cd8e`, `s4-no-cell` `e951488baed4`, `s6-arable` `32c9bad5b83e`, `p1-check` `f67f2007942a`, `p1-ex-check` `61fd968ecd27`, `p3-jaguar-check` `cd7c0567f5ec`, `p4-map-check` `dcc5ae7e0f9c`, `p4-jaguar-check` `3d447bd7f56e`, `f4-calendar` `fbd2f429964c`; plus only the `EXPLAIN` exceptions under Decisions.
10. **V10 · `/learn/data/` and the home page:**

        (cd dist && sha256sum $(awk '{print $2}' $M/baseline-dist-hashes.txt)) > $M/dist-hashes-after.txt && diff <(grep -v '  learn/data/index.html$' $M/baseline-dist-hashes.txt) <(grep -v '  learn/data/index.html$' $M/dist-hashes-after.txt) && diff <(cd dist && find learn/data -type f | LC_ALL=C sort) <(awk '{print $2}' $M/baseline-dist-hashes.txt | grep '^learn/data/' | LC_ALL=C sort)

    → no output, exit 0: `dist/index.html` and every `dist/learn/data/` file but `index.html` byte-identical, none added or removed.
11. **V11 · Performance budget** (finish plan V10): `pnpm exec tsx $B/metrics.mjs $F/metrics.json`, then the budget twice, `<base>` = `$B/metrics.json` → `$F/budget.txt` (the budget's own baseline) and `<base>` = `$M/metrics-before.json` → `$F/budget-mission.txt` (this mission's before, S1):

        node -e 'const [b,f]=process.argv.slice(1).map((p)=>require(p).pages),body=(p,k)=>p.requests.before.filter((r)=>r.kind===k).reduce((a,r)=>a+r.body,0);let bad=0;for(const k of Object.keys(b)){const o=b[k],n=f[k];for(const [m,v,lim,eq] of [["cls",n.clsMax,0.05],["lcp",n.lcpMedianMs,o.lcpMedianMs+150],["before",n.beforeFirstRun.bytes,o.beforeFirstRun.bytes+120000],["engine",body(n,"engine"),body(o,"engine"),1],["extension",body(n,"extension"),body(o,"extension"),1]]){const ok=eq?v===lim:v<=lim;bad+=!ok;console.log(k,m,v,ok?"ok":"FAIL",eq?"=":"<=",lim)}}process.exit(bad?1:0)' <base> $F/metrics.json

    Each exit 0, every line `ok`: per page (map, f3, playground) and width (1280, 375), CLS ≤ 0.05, LCP median ≤ base + 150 ms, bytes before the first run ≤ base + 120,000, engine and extension bytes equal.
12. **V12 · Records:** `## H14 check` lists every H14 place with what the reader sees and its pin; H14 in the handoff has its `**Done:**` lines; H16 exists; every Step is ticked with a Log line; Decisions hold each exception (p3-check, `EXPLAIN` moves, re-recorded shots); `git status` clean and the branch pushed.

Release (mission rules, not a V here): PR, merge, `deploy critwire`, then `RELEASE_ORIGIN=https://critwire.com E2E_ARTIFACTS=$F/release pnpm exec playwright test -c playwright.release.config.ts`: the format change's last check on the live site (`e2e/release/live.spec.ts` compares the new snapshots and `e4-list-rows`).

## Failure modes

Two parts are tested in isolation, so their failures are listed here first and written as tests (S2 item 1) before the code; each test file's header comment lists them. Everything else is checked end to end.

`scripts/learn/result.ts` (`result.test.ts`):
- F1 · A 51st row is shown, or exactly 50 rows print a "more" line (RR1, RR9).
- F2 · The "more" line's count or plural is wrong: `… 1 more row` at 51, `… 2 more rows` at 52 (RQ20).
- F3 · The hash moves with the caps: two results differing only in row 51, or only past code point 240 of a cell, hash the same (RQ20, RR2).
- F4 · A cell is cut by bytes, not code points (`é`×240 must stay whole), or a 240-code-point cell is cut, or a 241 one isn't (RR2).
- F5 · `shownWhole` says false for a whole result: 50 rows, 0 rows, a one-column `EXPLAIN`-style table, a "1 row" header (SW1).
- F6 · `shownWhole` is fooled by data: a 240-code-point cell that ends in `…` as data is whole (SW2).
- F7 · `shownWhole` says true for a cut result: 51 rows, a 241-code-point cell (SW3, SW4).
- F8 · `shownWhole` says true for a whole-looking result whose shown text was edited (one cell changed, a row dropped and the count kept): the self-hash must fail (SW5).
- F9 · `shownWhole` answers for a result that isn't a table: a `renderPython` header, a `renderError` header, text with no header must throw (SW6).

`scripts/learn/agree.ts` (`agree.test.ts`):
- F10 · A cut gate table passes: zones + `… 2 more rows`, s5-lisa-sql + `… 1 more row` must fail naming the block and the line (AG9).
- F11 · A zone only geopandas has passes (the SQL omitted it): `eco_id 613: no s6-zones row` (AG7).
- F12 · A duplicate `eco_id` passes on either side: `s6-zones: eco_id 470 appears twice`, `s6-geopandas: …` (AG7).
- F13 · The existing failures stop failing: records differ; km² differ by more than 1 (617 at 638 against 636); a zone missing in geopandas (AG7, kept).
- F14 · The real 7-zone pair fails: both whole tables (527 at 6062 against 6061, 617 at 637 against 636) must pass at the unchanged `> 1` (AG7 pass case). Every failure keeps its "fix the SQL, never the threshold" tail.

`OR1` (`runner.dbtest.ts`, `critwire_dev`) checks the same caps through the runner: `Outcome.result` holds all 52 rows and the 300-character cell; the recorded text ends `… 2 more rows` and shows `"x".repeat(240) + "…"`.

## H14 check

Read from the final files at S9 (`d451dd3`). "Whole" = header row count n, n + 2 lines, `shownWhole` (self-hash) true. "H14 test" = learn-labs `H14: each recorded result its lesson reads is shown whole on its page…` (`H14_WHOLE`, on the served page). "qa" = a `QA_FIXES` H14 row (`e2e/qa-fixes.ts:128-150`). 91 results now show more than before (56 `checked/` + 35 snapshots: cut at `c4f35ed`, changed now).

| H14 | Place | Reader now sees | Pinned by |
|---|---|---|---|
| D-28 | d3 Lab step 9, `d3-stats` | 6 of 6 rows, whole (`0058f437405b`) | H14 test |
| D-28 | d3 Lab step 16, `d3-brin` (EXPLAIN) | 6 whole plan lines (`8d3b91175bd6`); "(that line is cut short above)" gone | H14 test (row count from header); qa `not` |
| D-28 | d5 Lab step 1, `d5-privileges` | 13 of 13 (`18b775de531d`) | H14 test |
| G-38 | `g1-area`, `g2-invalid`, `g4-ecoregions` | 9, 11, 7 of the same (`0d3150fc692e`, `5b7784549a38`, `ed3884acd3d8`) | H14 test |
| G-38 | `g7-country`, `g7-ex` | 35, 13 of the same (`8104db915c8f`, `53600dc8b50d`) | H14 test |
| S-28 | `s1-devil`; `s3-contiguity`, `s3-islands`, `s3-ex` | 12; 11, 10, 6 of the same; s3's "five rows the result cuts" reworded | H14 test; qa (s3) |
| S-28 | `s6-zones`, `s6-habitat`, `s6-ex` | 7, 34, 14 of the same (`72c259664d1d`, `3494dd1c6e04`, `fb2d0c58861d`); zonal gate reads all 7 zones, passes | H14 test; agree.test AG7, AG9 |
| E-37 | `e4-checks`, `e4-quarantine`, `e4-credits` | 10, 6, 33 of the same (`2ac7773edbfd`, `786d6242a0ea`, `80800d03f9ae`): all 29 CC BY + 4 CC0 datasets shown | H14 test; qa (e4) |
| P-32 | `p2-check`, `p2-ex-check`, `p3-ex-check`, `p4-ex-check` | 7, 8, 8, 9 of the same | H14 test |
| P-32 | `p3-check` | 50 of 215, ranked by ratio (`ad104051ecf7`), 53 lines, last `… 165 more rows`; row 1 MR, Lab/Result rows MR, BJ, KE, ZA, CR (1, 3, 7, 10, 13) | H14 test; qa (p3) |
| C-7 | c1 `c1-feed` `fullest` | the whole 109-character cell, with `"records": 256` and `"recording_hot_spot": true` (`4eb751b94b5d`) | H14 test |
| C-7 (C-8) | c1 `c1-feed-file` sentence | "The result shows the cell's first 240 characters." | qa; build `feedStaleness` |
| S-29 | s1 1,198; s2 4.2 km; s4 12 on Maria Island; s6 216 frogs | `s1-tiger-2021` (browser, `b2850710884a`), `s2-off-island` (`deac8346cd8e`), `s4-no-cell` (`e951488baed4`), `s6-arable` (`32c9bad5b83e`) | learn-browser snapshot / `checked/` result; qa `from` (4 rows) |
| P-33 | p1 2,289, 6,545, 24,002, 176, 822,099.38, 33; p3 94 / 4.050, 1,370 / 0.320; p4 1,014, 1,948, 302, 1,128, 22 of 25 | `p1-check` (`f67f2007942a`), `p1-ex-check` (`61fd968ecd27`), `p3-jaguar-check` (`cd7c0567f5ec`), `p4-map-check` (`dcc5ae7e0f9c`), `p4-jaguar-check` (`3d447bd7f56e`); p1 now `PBI + PG`, `p1.sql` download | `checked/` result; qa `from` (7 rows) |
| F-18 | f3 Concept | `f3-cardinality` diagram (light, dark) in place of the quoted Mermaid line | schema.spec `DIAGRAMS` (12); qa `not` |
| F-23 | f4 Lab step 4 | `f4-calendar`: 2010–2023 left-joined to the devil's counts, 14 rows (`fbd2f429964c`) | learn-browser snapshot; qa |

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. [p4-map-check.sql:11](site/learn/sql/p4-map-check.sql#L11) ranks, joins and groups by `common_name`. Two species sharing a name would merge their counts and largest dataset. Use `species_id` throughout, as the plan requires.
2. [learn-labs.spec.ts:175](e2e/learn-labs.spec.ts#L175) strips trailing newlines before checking the result hash. For `SELECT '' AS value`, that removes the only data row and falsely reports truncation. Preserve the exact recorded bytes in the check and the page renderer.
3. [004-learn-curriculum.md:937](plans/004-learn-curriculum.md#L937) still cuts `lab-sizes` after five of eight rows. Restore `species_countries | 472`, `species_sources | 591` and `taxa | 143`. These reproduce the existing hash `792e5293a528`.

SHOULD-CONSIDER:

- Extend the completeness check to standalone result fences in 004. `learn:port --check all` passes despite the stale `lab-sizes` fence.


## Code review (Gemini)

VERDICT: APPROVE
MUST-FIX: none
SHOULD-CONSIDER:
1. [site/learn/sql/p4-map-check.sql:22](site/learn/sql/p4-map-check.sql#L22) (and its matching 004 fence): add `c.species_id` as a tiebreaker (`ORDER BY c.common_name, c.species_id`) to satisfy 004 §0's unique-key ordering rule and complete S10's keying by `species_id`.
2. [e2e/learn-labs.spec.ts:182](e2e/learn-labs.spec.ts#L182): support singular `"… 1 more row"` (matching `renderResult`'s `plural`) for any future `LONG_BY_ROWS` entry with `SHOWN_ROWS + 1` rows, and assert `!shownWhole(text)` for `LONG_BY_CELL` (line 185) so an entry can't linger in the exception list if it stops being cut.
3. [site/learn/modules/s6.html:23](site/learn/modules/s6.html#L23) (and its 004 copy): reword "every zone `s6-zones` shows" to "every zone in `s6-zones`" now that all 7 zones are shown and the zonal gate checks both sides symmetrically.

No MUST-FIX, so no steps added; the three SHOULD-CONSIDER items go to the Summary for the owner.

## Code review (Fable)

VERDICT: APPROVE
MUST-FIX: none

Checked (origin/main `1339194` .. `2324aeb`): every number the new prose states matches its recorded result (10 new blocks, re-ranked p3-check rows 1, 3, 7, 10, 13); f4's "start at 1995" true in `critwire_dev`; p3-check the only moved header hash; `shownWhole` over `checked/`, snapshots and 004 fences leaves only the 4 planned cut results; port --check all 572 equal; every block/result commit touched 004; no new native/introduced/range wording; typecheck ok, touched unit tests 43/43; p3-check box at 375 px capped 560 px, scrolls both ways, focus ring, named; f3-cardinality matches `schema.mmd`.

SHOULD-CONSIDER:
- [results.css:24](site/learn/src/css/results.css#L24), [learn-ui.spec.ts:779](e2e/learn-ui.spec.ts#L779): print lifts the height cap but keeps `white-space: pre` + `overflow: visible`, so wide results (c1-feed 1,241 px in a 721 px box; c1-feed-file 1,986) run off the paper; Print test measures height only. Add `white-space: pre-wrap; overflow-wrap: anywhere` for `pre.recorded` in print and assert `scrollWidth <= clientWidth`.
- [results.ts:51](site/learn/src/results.ts#L51): every live result box is named "Result table"; recorded boxes are named by block id. Name it from the block.
- [learn-labs.spec.ts:124](e2e/learn-labs.spec.ts#L124), [:176](e2e/learn-labs.spec.ts#L176), [agree.ts:23](scripts/learn/agree.ts#L23) (DRY): header regex and "… N more rows" format written three times; export one parser from `result.ts`.
- [p3.html:26](site/learn/modules/p3.html#L26) + 004: "The jaguar's countries" reads as range; "The countries with jaguar records" is safer.
- [learn-walk.spec.ts:122](e2e/learn-walk.spec.ts#L122), [:147](e2e/learn-walk.spec.ts#L147): two PageDown tests repeat focus/scroll/settle; one helper.

No MUST-FIX, so no steps added; the five SHOULD-CONSIDER items go to the Summary for the owner.


## Release

- Rebase on `origin/main` `1339194`: no-op (branch already on it); HEAD `8d6a0f5`.
- V1–V11 again into `$M/release/` (`run.sh`, `run.log`, one `V*.log` each): all pass. e2e 237 passed (`$M/e2e-release`); release dry run 9 passed; typecheck ok; test 870/870; test:db 140/140; learn:check ok, `checked.json` unchanged, `checked/` clean; port --check 572 equal; listing refusals ok, tree clean; result headers = `result-headers-after.txt`; `/learn/data/` + home hashes = baseline; budget 30/30 ok on both bases. V12: records as in the Final Verification.
- PR: https://github.com/kc0588615/critwire/pull/25 (no CI on critwire). Merged `--merge`, branch kept: merge commit `af8bf43`.
- Deploy's last line: `deploy critwire: live at https://critwire.com`. Log: `$M/release/deploy.log`. Live copy at `af8bf43`.
- Live smoke: `RELEASE_ORIGIN=https://critwire.com E2E_ARTIFACTS=$M/release/release-live pnpm exec playwright test -c playwright.release.config.ts`: 9 passed (`$M/release/release-live.log`; live snapshots and `e4-list-rows`). 200: `/`, `/learn/`, `/learn/data/`, `/learn/labs/p1.sql`, `/learn/diagrams/f3-cardinality.svg`, `/v1/species.json`; the six changed module pages (`foundations/join`, `foundations/window`, `power-bi/{dax,maps-report,power-query}`, `spatial-statistics/moran`) return 200 and are byte-identical to the local build.

Result: done

## Decisions

- 2026-11-30 (Steps): planner's notes on the architecture, resolved in Steps, architecture text left as reviewed: more learn-screens shots move than §3 lists (setup, g3, s5, e2, map; S8 lists all); 004 holds cut wording only at §0 and c1 (S2 edits only those); d3-brin (EXPLAIN) checked by `shownWhole` + header row count, not a fixed line count; sketch `p3-jaguar` renamed `p3-jaguar-check` (S5); AGENTS.md edit (Fable SC5, adopted §7) done in S5; draft build also warns stale labs after `result.ts`/`agree.ts` change (S2); H14 already closed, so S9 appends per-idea lines to it and opens H16 for later ideas.
- 2026-11-30 (S1): screenshot reference is `$M/approved`, a copy of the redesign's `approved/` (never written there).
- 2026-11-30 (S1): `expect.soft` lands at the 4 snapshot sites (learn-browser ×3, learn-screens) now, so S2's one run writes every `-actual.txt`; `e2e/release/live.spec.ts` stays hard.
- 2026-11-30 (S1): Steps' pins at `module-html.test.ts:113,114` said `x1-pg`; the block there is `x1-plan`, so its label is `Recorded result of x1-plan` (:103 `x1-pg`, :210 `x1-py` as written).
- 2026-11-30 (S1): learn-walk "scrolls down in its box" emulates reduced motion: base.css's `scroll-behavior: smooth` made `focus()` scroll the page while `scrollY` was read (first run: page moved 27 px); it also waits for the box's scroll to stop before reading `scrollY`. Still fails without the cap (box `scrollTop` stays 0).
- 2026-11-30 (S1): red also caught setup's `py-smoke` recorded box at 375, text 200% (577 px > 560): a real tall box today, fixed by the cap. No learn-screens shot moved (border model change invisible), none re-recorded.
- 2026-11-30 (S2): caps `SHOWN_ROWS = 50`, `MAX_CELL = 240` (exported from `result.ts`, with `shownWhole`). `EXPLAIN` exceptions: none (56 changed `checked/` = exactly the 56 cut at HEAD; header diff vs before empty). f3-listed-no-records and f4-top-dataset unchanged (page draws every row; snapshots stop at 50, `… 39`/`… 21 more rows`). c1-feed-file stays cut, now at 240; `c1-feed.json` byte-identical. Zonal gate now reads all 7 zones, same 7 `eco_id`s both sides, passes: no s6 fix.
- 2026-11-30 (S2): p3 keyboard test waits for `#q-p3-check pre.recorded`'s `tabindex="0"`, not `waitReady`: p3 has no browser block, so no engine boots (as learn-ui's Phone skips `waitReady` without a textarea). Its red wasn't seen alone: the red run stopped at learn-labs' import error; on S1's build the 8-line box can't scroll, so `scrollTop` stays 0.
- 2026-11-30 (S2): step 13's whole e2e ran with `LEARN_SCREENS_APPROVED=$M/approved` (stricter than written): 227 passed, 10 failed = the p3 test above (fixed, rerun passes) + 9 learn-screens tests failing only "moved from its approved shot" on S8's expected pages (setup, d3, g3, g7, s4, s5, e2, p3, c1); no fit failure. S8 re-records them.
- 2026-11-30 (S3): p3-check (and its DAX twin) ranked by ratio, highest first, code as tiebreak: hash `a26cfe30c3ed` → `ad104051ecf7` (Brief's "very long results" exception; as measured). Rows Lab step 3 and the Result read (MR, BJ, KE, ZA, CR) are rows 1, 3, 7, 10, 13 of the 50 shown. No `EXPLAIN` moved.
- 2026-11-30 (S3): `p3-measures`' new `ORDER BY [Sample records per 1,000 km2 of forest] DESC, dim_country[country_code]` checked by reading only (Power BI is Windows-only; `p3-check` is the run answer). Lab step 1 also says "both are sorted by the ratio, highest first", so "row by row" stays true.
- 2026-11-30 (S4): s2-off-island, s4-no-cell and s6-arable sit after the paragraph that reads the block before them (s2-nni's, s4-cells', s6-habitat's), not between that block and its paragraph, so each result stays next to its own explanation; each new block has a one-sentence lead-in. s4's Concept links its "12 on Maria Island" to `#q-s4-no-cell`; 004 names the block in code instead (004 has no in-page links). No `EXPLAIN` moved.
- 2026-11-30 (S5): p1 gains PostGIS: `curriculum.json` tools `["PBI", "PG"]`, 004's table row and **Tool:** `PBI + PG`, Power BI track intro adds "and PostGIS checks of p1's load", p1's lead one sentence; `p1.sql` is a new download (learn:check ran it: 0 ERROR lines). AGENTS.md: `--module p1|p2|p3|p4` replays d6's star blocks per check. p4's title and Credits steps link `#q-p4-map-check` on the page; 004 names the block in code instead (as S4's s4). p3's and p4's lead-ins are their own `<p>` inside the step, as s2's. No `EXPLAIN` moved.
- 2026-11-30 (S6): f3-cardinality: entity boxes with the join keys on aligned rows (`species.id`–`occurrences.species_id`, `countries.code`–`occurrences.country_code`, marked "or NULL"), IE crow's feet as `schema.mmd:80,82`, each end also named in words (EXACTLY ONE, ZERO OR MORE, ZERO OR ONE); `occurrences` is the one accent. Sources generated by `$M/s6/draw/gen.py` (light and dark from one script). diagram-design's `export_svg.py` strips any `.card` rule as wrapper chrome, so the crow's-foot class is `.crow`. 004's **Diagram:** line sits after f3's Concept list, saying "after the Concept's first paragraph" (where the page puts it).
- 2026-11-30 (S7): f4-calendar's lead-in names `range(2010, 2024)` and its left-out end, so a reader new to DuckDB's `range` reads the calendar; its follow-up says why `count(*)` would count an empty year as 1 (the left join's all-`NULL` row). 004 matches the page. No `EXPLAIN` moved.
- 2026-11-30 (S8): re-recorded 44 shots (all 4 of each): shared map (p1's PG badge), setup (pg-smoke's 16 rows, reworded line, date); foundations f3 (f3-cardinality diagram, wider results); database-architecture d3 (whole plans, d3-stats' sixth row, d3-ex-rows' 20); gis-in-sql g3, g7 (whole result tables); spatial-statistics s4 (s4-no-cell, Maria Island link, whole results), s5 (checked date only); etl e2 (checked date only); power-bi p3 (p3-check ranked by ratio, p3-jaguar-check, reworded steps); capstone c1 (c1-feed's 240-character cell, date). Reviewed by row-aligned crops (approved beside actual), light and dark, 1280 and 375: boxes capped and scrolling, nothing clipped. Track, schema-lab, data unchanged; playground-375-light differs by 10 pixels at 1 intensity level (antialiasing, passes the comparer): not re-recorded.
- 2026-11-30 (S8): shots to approve came from a run without the comparer. In the compared run, a compare that timed out (5 s retakes on a tall moved page) spoiled the next capture of that test: g3's and s5's 375 light captured 1280 wide and their 375 dark failed the fit check (scrollWidth 1280); c1-1280-dark and e2-375-dark repeated the first screen down the page. Without the comparer all 15 pass (fit included); once approved, the compared guard passes 15/15, so no spec change.
- 2026-11-30 (S9): final header diff = §11's exactly (p3-check moved, 10 new ids); `EXPLAIN` exceptions: none. 91 results show more (56 `checked/` + 35 snapshots), counted with `shownWhole` on `c4f35ed`'s files. H16 opened with §10's examples (p3, p4, s6, s1), as written on the pages.
- 2026-11-30 (Astra code review): MUST-FIX 1 (p4-map-check groups by `common_name`) accepted as S10: no current data breaks it (76 unique names), but a lab teaching joins should key by id; hash unchanged. The plan's own sketch (§7, rev Astra 2) had `common_name`, so this supersedes it. MUST-FIX 3 (004 §4.3 `lab-sizes` cut at 5 of 8) accepted as S11, its 3 rows checked against the hash. MUST-FIX 2 (learn-labs invariant test's `trimEnd` drops a final empty-string row) rejected: recorded files have no final newline (`record.ts` writes `renderResult`'s text as is), so `trimEnd` only bites a result whose last row is a single empty cell; then `shownWhole` fails, a loud false failure, never a false pass, and no result has such a row. SHOULD-CONSIDER (extend the completeness check to 004's standalone result fences) goes to the Summary.
- 2026-11-30 (S10): `chosen` keeps `f.*`, which already carries `species_id`; adding `s.species_id` as the step said would give `chosen` two `species_id` columns and make `c.species_id` ambiguous. `per_dataset` and the final join/group use `species_id`; output columns, order and hash (`dcc5ae7e0f9c`) unchanged.
- 2026-11-30 (Final Verification): the first V4 run failed DG14 (`diagrams.test.ts`: 44 committed diagram files pinned, 48 found). S6 added `f3-cardinality` but ran only e2e. Fixed the pins to 48 files / 12 diagrams in `850bd35` (test only). V1's run predates it and still holds, since no shipped file changed.

## Log

- 2026-11-30 06:12 UTC: Baseline: typecheck, test 862, test:db 140, build, port --check, learn:check, e2e 231 all pass; hashes saved.
- 2026-11-30 06:59 UTC: Architecture: caps 50 rows / 240 chars; zonal gate passes all 7 zones; p3-check re-sorted (only hash move); 9 group-2 blocks, f3-cardinality diagram, f4-calendar. Plan-only change.
- 2026-11-30 07:20 UTC: Fable review: APPROVE WITH CHANGES; 1 MUST-FIX (p3-check pinned lines 53 not 52), 2 missed (live.spec snapshot site, print rule), 5 SHOULD-CONSIDER. Plan-only change.
- 2026-11-30 07:45 UTC: Astra review: APPROVE_WITH_CHANGES; 5 MUST-FIX (s6 eco_id set equality, count datasets by key not title, p3-check criteria split per commit, c1-feed-file own check, whole learn:check --update before port --check), 3 SHOULD-CONSIDER. Closed handoff H14 (this mission's brief). Plan-only change.
- 2026-11-30 07:30 UTC: Gemini review: APPROVE_WITH_CHANGES; 2 MUST-FIX (fitProblems must run a query before checking live result boxes; collect format-migration actuals from learn-browser.spec only, not learn-screens: 36 not 35), 5 SHOULD-CONSIDER. Plan-only change.
- 2026-11-30 07:44 UTC: Revision: architect resolved all 10 MUST-FIX (+2 Fable missed); 12/13 SHOULD-CONSIDER adopted, branch-freshness rejected (release rebases). Re-ran changed sketches, hashes unchanged. Plan-only change.
- 2026-11-30 08:05 UTC: Steps: planner wrote S1–S9, Verification V1–V12 (final artifact `e2e-final`), Failure modes F1–F14; added Gemini/Fable code review headings. Plan-only change.
- 2026-11-30 08:55 UTC: S1 (origin/main `1339194`): result boxes capped `min(36rem, 70svh)`, scroll both ways, print whole; sticky live head; named groups. Red seen (module-html 3 tests; Phone F3, playground, setup; walk box test). typecheck ok; test 862/862; plain build ok; checked/ + snapshots unchanged vs c4f35ed; e2e (ui, walk, labs, browser, screens) 144/144, no shot moved; artifact `$M/e2e-s1`. Prep: headers.sh, result-headers-before (268), metrics-before.json, approved copy.
- 2026-11-30 09:55 UTC: S2 (origin/main `1339194`): format change, caps 50 rows / 240 chars, `shownWhole`, gate refuses cut tables, zonal keys both sides; 5 sentences reworded (+004 §0, c1). Red seen (result/agree unit tests; e2e import error). typecheck ok; test 870/870; OR1 ok (runner.dbtest 27/27); learn:check --update ok (all 4 gates ok), 56 results + checked.json, feed unchanged; collect 35 actuals; adopt ok (`$M/format-adopt.log`: 91 fences, 0 EXPLAIN moves); port 35 written, --check all 552 equal; plain build clean; header diff empty; e2e 227 pass + 9 screens moved (S8) + p3 keyboard test fixed (rerun 2/2); artifact `$M/e2e-s2`, actuals `$M/format-actuals`.
- 2026-11-30 10:21 UTC: S3 (origin/main `1339194`): p3-check + DAX twin ranked by ratio; p3 Result now reads Costa Rica (row 13), Lab step 1 says 50 of 215. Red seen (H14 p3 pin, QA_FIXES). learn:check --update ok (only p3-check + checked.json changed); port --check all 552 equal; plain build clean; header diff = before + p3-check `a26cfe30c3ed` → `ad104051ecf7`; typecheck ok; test 870/870; e2e (labs, walk, ui) 110/110; artifact `$M/e2e-s3`.
- 2026-11-30 10:55 UTC: S4 (origin/main `1339194`): s1-tiger-2021 (browser), s2-off-island, s4-no-cell, s6-arable (PostGIS) + lead-ins, s4 Concept link; 4 H14 QA rows. Red seen (QA_FIXES: snapshot missing). --module s2/s4/s6 hashes = §11; s1 seed `b2850710884a`; learn:check --update ok (3 new results + checked.json only); port s1 1 written, --check all 560 equal; plain build clean; header diff = S3's + the 4 new lines; typecheck ok; test 870/870; e2e (browser, labs, walk) 88/88; artifact `$M/e2e-s4`.
- 2026-11-30 11:24 UTC: S5 (origin/main `1339194`): p1-check, p1-ex-check (p1 gains PG, `p1.sql`), p3-jaguar-check, p4-map-check, p4-jaguar-check + lead-ins, p4 links; 7 H14 QA rows. Red seen (QA_FIXES: p1-check.txt missing). --module p1/p3/p4 hashes = §11; learn:check --update ok (828 s; 5 new results + checked.json only); port --check all 570 equal; plain build clean; header diff = S4's + the 5 new lines; typecheck ok; test 870/870; e2e (labs, walk, map) 72/72; artifact `$M/e2e-s5`.
- 2026-11-30 11:37 UTC: S6 (origin/main `1339194`): f3-cardinality diagram (light, dark; self_check --offline OK; tokens = DIAGRAM_TOKENS), f3 Concept + 004 reworded, `{{diagram:f3-cardinality}}`, 004 **Diagram:** line; schema.spec DIAGRAMS 12; H14 QA row. Red seen (diagram 404; QA_FIXES old text). build --draft + plain build clean; typecheck ok; port --check all 570 equal; header diff = S5's; e2e (schema, walk, ui, labs) 114/114; artifact `$M/e2e-s6`.
- 2026-11-30 11:49 UTC: S7 (origin/main `1339194`): f4-calendar (browser) after Lab step 4's paragraph, lead-in + `count(o.id)` follow-up, 004 same; H14 F-23 QA row. Red seen (QA_FIXES: f4-calendar.txt missing). Seed `fbd2f429964c` = f4-running's rows; port f4 1 written, --check all 572 equal; plain build clean; header diff = S5's + f4-calendar (= §11's final set); typecheck ok; e2e (browser, walk, labs) 88/88; artifact `$M/e2e-s7`.
- 2026-11-30 12:21 UTC: S8 (origin/main `1339194`): learn-screens re-recorded. Compared run: 11 failed on moved shots (expected pages) + 2 comparer-spoiled fit checks (g3, s5 375 dark); uncompared run 15/15 (fits); 44 moved shots reviewed and re-recorded (`$M/s8/rerecorded.txt`), sha256 lists check ok; guard (compared) 15/15; artifact `$M/e2e-s8`. Plan-only change.
- 2026-11-30 12:23 UTC: S9 (origin/main `1339194`): header diff vs before = §11 exactly (p3-check `a26cfe30c3ed` → `ad104051ecf7` + 10 new; 0 EXPLAIN moves; `$M/result-headers-after.txt`, 278 lines); results showing more: 91 (cut by `shownWhole` at `c4f35ed`, changed now: 56 + 35; 50 non-table files skipped); `## H14 check` added (16 rows, read from final files); handoff H14 `**Done:**` lines + H16 opened. Plan-only change; no heavy check.
- 2026-11-30 12:46 UTC: S10 (origin/main `1339194`): p4-map-check ranks, joins and groups by `species_id` (block + 004; `f.*` already carries it, Decisions). --module p4 hash `dcc5ae7e0f9c` unchanged; learn:check --update ok (only checked.json changed); port --check all 572 equal; plain build clean; typecheck ok; e2e learn-labs 13/13; artifact `$M/e2e-s10` (e2e-s8 removed).
- 2026-11-30 12:29 UTC: Code review (Astra, origin/main `1339194`): APPROVE_WITH_CHANGES; MUST-FIX 1 (p4-map-check by species_id) → S10, 3 (004 lab-sizes fence cut) → S11, 2 (test trimEnd) rejected (Decisions); 1 SHOULD-CONSIDER for Summary. Plan-only change.
- 2026-11-30 12:47 UTC: S11 (origin/main `1339194`): 004 §4.3 `lab-sizes` fence shows all 8 rows (`species_countries`, `species_sources`, `taxa` restored; hash `792e5293a528` recomputed, equal). All 230 table fences in 004 checked with `shownWhole`: only f3-listed-no-records (89), f4-top-dataset (71), p3-check (215) and c1-feed-file (one 35 KB cell) stay cut, as designed. port --check all 572 equal; plain build clean. Plan + 004 text only.
- 2026-11-30 12:52 UTC: Code review (Gemini, origin/main `1339194`): APPROVE, no MUST-FIX; 3 SHOULD-CONSIDER for Summary (p4-map-check species_id tiebreaker, H14 test plural/`!shownWhole` for LONG_BY_CELL, s6 wording). Plan-only change.
- 2026-11-30 13:01 UTC: Code review (Fable, origin/main `1339194`): APPROVE, no MUST-FIX; 5 SHOULD-CONSIDER for Summary (print wraps wide results, live box names, DRY header parser, p3 jaguar wording, PageDown helper). Plan-only change.
- 2026-11-30 14:52 UTC: Final Verification (origin/main `1339194`): V1 e2e 237/237 (`$M/e2e-final`); V2 release dry run 9/9; V3 ok; V4 870/870 after the DG14 fix (`850bd35`); V5 140/140; V6 ok, unchanged; V7 572 equal; V8 33/0; V9 = §11; V10 no diff; V11 30/30 ok, both bases; V12 records ok. Summary written, status done.
- 2026-11-30 15:59 UTC: Release: V1–V11 re-run on `8d6a0f5` all pass (`$M/release`); PR #25 merged `af8bf43`; `deploy critwire` live; live smoke 9 passed, changed pages 200 and equal to the build.

## Summary

**What changed (H14, all done; live once released).**
- **Group 1, full results.** `result.ts` caps rose from 5 rows / 60 characters to 50 rows / 240 characters (004 §0 changed in the same commit). 91 results now show more: 56 recorded PostGIS/Python results in `checked/` and 35 browser snapshots. Every hash stayed the same except `p3-check`, which is now ranked by ratio (215 rows, `a26cfe30c3ed` → `ad104051ecf7`), so the 50 rows shown include every row the text reads. No `EXPLAIN` plan moved. Long results scroll in their own focusable, named box, capped at `min(36rem, 70svh)`, and print in full. The page never scrolls sideways at 375 px or at 200% text. Five sentences that described the cut were reworded. The zonal agreement gate now reads all 7 of s6's zones and passes. Still cut by design: `f3-listed-no-records` (89 rows), `f4-top-dataset` (71) and `p3-check` (215), which show 50 rows each, and `c1-feed-file`, which shows the first 240 characters of its 35 KB cell.
- **Group 2, numbers you can see.** Nine new blocks:
  - S-29: `s1-tiger-2021` (browser), plus `s2-off-island`, `s4-no-cell` and `s6-arable` (PostGIS).
  - P-33: `p1-check`, `p1-ex-check`, `p3-jaguar-check`, `p4-map-check` and `p4-jaguar-check` (PostGIS over d6's star). p1 now lists PG and has a `p1.sql` download.
  - Every result matches the number the text states.
- **Group 3, teaching extras.** F-18: new diagram `f3-cardinality` (light and dark) replaces the quoted Mermaid line. F-23: new block `f4-calendar` (browser) builds the years 2010–2023 left-joined to the devil's counts, 14 rows.
- **Screens.** 44 learn-screens shots were re-recorded on pages whose results grew (S8, Decisions).
- **Handoff.** H14 has a `**Done:**` line per idea. H16 is open with the later ideas (more stated numbers, in p3, p4, s6 and s1).

**Reviews.**
- Architecture: Fable, Astra and Gemini all said APPROVE_WITH_CHANGES. Every MUST-FIX was resolved in the Revision.
- Code, Astra: APPROVE_WITH_CHANGES. Two MUST-FIX items were fixed (S10: p4-map-check keys by `species_id`; S11: 004's `lab-sizes` fence shows all 8 rows). One was rejected (test `trimEnd`; reason under Decisions).
- Code, Gemini: APPROVE. Code, Fable: APPROVE.

**SHOULD-CONSIDER, for the owner (not done):**
- Astra: extend the completeness check to 004's standalone result fences.
- Gemini: give `p4-map-check` a `species_id` tiebreaker in its ORDER BY; the H14 test should accept the singular "… 1 more row" and assert `!shownWhole` for LONG_BY_CELL; reword s6's "every zone `s6-zones` shows".
- Fable: in print, wrap wide results (`pre-wrap`) and test their width; name live result boxes after their block; one shared parser for the result header and "more rows" line; p3's "The jaguar's countries" → "The countries with jaguar records"; one helper for the two PageDown tests.

**Final Verification** (on `850bd35`, origin/main `1339194`, logs in `$M/final/`):
- V1: 237 passed, none flaky or skipped. **Artifact:** `/srv/critter-ai/agent-state/missions/critwire-learn-full-results/e2e-final/`. **Reproduce:** `pnpm build && LEARN_SCREENS_APPROVED=$M/approved E2E_ARTIFACTS=<dir> pnpm e2e`.
- V2 release dry run: 9 passed. V3 typecheck: ok. V4 test: 870/870, after the DG14 fix (Decisions). V5 test:db: 140/140. V6 learn:check: ok, `checked.json` unchanged.
- V7 port --check all: 572 files equal. V8 listing refusals: 33 cases, 0 failed, tree clean.
- V9 headers: matches §11 exactly. V10: `/learn/data/` and the home page are byte-identical. V11 budget: 30/30 `ok` against both bases.

**Release:** PR #25 merged (`af8bf43`), deployed, live smoke 9 passed; changed pages live and equal to the build.
