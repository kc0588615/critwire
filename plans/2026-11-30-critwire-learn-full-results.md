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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

## Architecture review (Fable)

## Architecture review (Astra)

## Architecture review (Gemini)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-11-30 06:12 UTC: Baseline: typecheck, test 862, test:db 140, build, port --check, learn:check, e2e 231 all pass; hashes saved.

## Summary
