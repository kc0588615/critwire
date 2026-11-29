---
mission: critwire-learn-finish
project: critwire
branch: agent/critwire-learn-finish
status: active
started: 2026-11-29 06:36 UTC
---

# Mission: finish the critwire Learn redesign, unattended

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

Finish the Learn redesign that the Orca mission `critwire-learn-redesign` started, with no stops for Danby, and release it.

- **Starting point:** this mission starts `--from kc0588615/learn-redesign`. That branch has the Orca plan, `plans/2026-11-29-critwire-learn-redesign.md`:
  - the brief;
  - Baseline, Visual direction and mocks, and Architecture, which Fable and Astra reviewed and Revision fixed;
  - **Danby's approval of the design** on 2026-11-29, including the one `scripts/build.ts` line;
  - Steps S1–S31 and Verification V1–V12;
  - the steps done so far: S1 up to the last ticked step. That's S4 at least, and S5 if the Orca worker pushed it.

  Its frontmatter may still say `status: active`, because the Orca chat asked Danby to confirm the handover and he may not answer there. The Orca chat starts nothing more either way.
- **When it's done:** the Orca brief's Goal holds in full (the look, modern web, clearer lessons, tours), and the result is live. Only the parts that waited for Danby change (below).

### Why

Danby can't sit through stops that are hours apart. The design is approved, so the rest runs unattended as a normal mission. He still wants to learn the course one group of lessons at a time, so the tours stay, but they no longer wait for him.

### What carries over, and what changes

**Binding, unchanged:** the Orca plan's `## Brief` (Scope, Definition of done, Decision rules, Notes), its Visual direction, its Architecture with Revision, its Steps and its Verification. This brief overrides them only where it says so.

**The pipeline, mapped:**

- **Baseline:** check the branch as handed over, in the new worktree:
  - `.env`, `node_modules`, `pnpm learn:venv`;
  - `pnpm typecheck`, `pnpm test`, plain `pnpm build`, and the hash diff against `$B/hashes.txt`;
  - the whole `pnpm e2e` once, with `E2E_ARTIFACTS=$S/runs/handover`.

  Then set the Orca plan's frontmatter to `status: handed-over` and add `continued: plans/<this plan's file>`. That is the only edit ever made to the Orca plan. The Orca Baseline in `$B` stays the "before" for the budget and the Summary. Don't redo it.
- **Architecture:** don't redesign. `## Architecture` is a short section:
  - it points to the Orca plan's Visual direction and Architecture as the approved design;
  - it lists only what this brief changes and anything Baseline found.
- **Fable and Astra architecture reviews:** review only that section and the changed steps, and whether the remaining steps still fit the code as it is now.
- **Steps:** the planner copies the Orca plan's steps into `## Steps` under the same numbers, with the changes below, and its V1–V12 into `## Verification`.
  - **Which steps:** from the first unticked step through S31. That's S5 if the Orca worker didn't push it.
  - **Redoing S5:** an unticked S5 is redone from the Orca plan, never from files in the Orca worktree.
  - **Editing a step:** only where this brief changes it, or where Baseline shows it no longer fits. Rewrite the Orca wording:
    - the branch `kc0588615/learn-redesign` (the plan's "Start") becomes `agent/critwire-learn-finish`;
    - "coordinator" and `worker_done` become the lead and the Log;
    - S7's "escalate" becomes a handoff item, with `MISSION_BLOCKED` only if nothing else can go ahead;
    - V8 and V12 check `plans/tours/learn/` and the handoff items applied, not `$S/tours/` and Danby's words at the stops.
- **The base is `origin/main` for everything,** whatever the session prompt says: rebase on `origin/main`, open the PR with `--base main`, and run every review against `origin/main`. The `--from` branch is only where this mission starts.
- **Final reviews, in this order:**
  1. Astra, as the lead's rules say.
  2. Gemini (`gemini-review --code origin/main <plan>`), the same way.
  3. Fable: once `## Code review (Gemini)` is filled, its fix steps are ticked and `## Code review (Fable)` is empty (add the section if missing), that's a unit of work. The `architecture-reviewer` subagent reviews `git diff origin/main...HEAD` against both plans. Its output goes under that heading, with the same MUST-FIX handling, or `Skipped: <reason>` if Fable is out of credits.

  Each review covers the whole branch, S1–S5 included. The Summary waits for all three.
- **Release:** `deploy`, as `MISSION_RELEASE` says, when the final checks and reviews pass. There is no preview stop.

**What changes because nothing waits for Danby:**

- **No gates.** A step "Prepare gate N" becomes "Checkpoint N" and does the same work: build, hash diff, the whole e2e run, metrics and the budget check. Then it writes the tour (below) and carries on.
- **Keep the Orca plan's folder names** (such as `$S/gates/2/`), so its commands work unchanged:
  - `S=/srv/critter-ai/agent-state/orca/critwire-learn-redesign`
  - `B=$S/baseline`
- **Approval records:** where a step says "approval record: X (gate N)", the record is checkpoint N's instead. Its `learn-screens` shots and hashes become the reference that later steps compare against: the sha256 guard, and `$S/approved/` where the Orca plan uses it.
- **Changes to finished groups:** a later change to an earlier group's shots is allowed only if it's intended. List it in the next tour and under Decisions.
- **Clarity reads:** a subagent at Opus 5.5 xhigh writes each one (the architect role fits: it edits only the plan). The lead rules on the block items by the Decision rules.
- **The local server stays:** the Read steps still run `preview start critwire "$PWD"`, so the reader can run every browser block, then `preview stop critwire`. It's plain Caddy on :4310 and needs no Orca. "No preview" in this brief means no stop for Danby.
- **Danby's word:** the Orca rule "Danby's words at a gate win" becomes the handoff file. At each checkpoint, the lead reads `/srv/critter-ai/handoff/critwire.md` for new `H<n>` items about this mission with `Status: done`. Danby, or the control room for him, may add a tour answer or a change there. The lead applies each one under the Decision rules and records it under Decisions. Nothing waits for him.
- **Logs:** the Orca plan is frozen, so new entries for `## Clarity reads`, `## Content changes`, `## Guides used`, and the Gemini and Fable code reviews go in this mission's plan. Add the sections. V12 and the Summary read `## Guides used` and `## Content changes` across both plans.

### Tours

- **What:** one per checkpoint, numbered like the Orca gates:
  - 2: the shared layer, how the course works;
  - 3–9: Foundations, Database architecture, GIS in SQL, Spatial statistics, ETL, Power BI, Capstone.

  The content is the Orca plan's Notes, "Tours" (what it teaches, things to try, a 3-question quiz). Answers go in a separate file, each citing its proof.
- **Things to try:** written for the live site, `https://critwire.com/learn/…`. Each tour opens with one line saying the new look goes live after the release, and until then critwire.com shows the old one.
- **Where:** committed with the checkpoint step, in `plans/tours/learn/<n>-<group>.md` and `<n>-<group>-answers.md`. They're readable on GitHub from his phone.
- **His phone:** after pushing, send each tour with a link to it:
  `( . /srv/critter-ai/agent-state/secrets/ntfy.env; curl -s --max-time 15 -H "Title: critwire Learn: tour <n> ready" -H "Click: https://github.com/kc0588615/critwire/blob/agent/critwire-learn-finish/plans/tours/learn/<n>-<group>.md" -d "<group>: <one line>" "https://ntfy.sh/$NTFY_TOPIC" >/dev/null || true )`. Keep the title ASCII.
- **Who writes it:** a subagent at Opus 5.5 high, from the lessons, their `skill` lines and the plan.

### Scope

As the Orca brief's Scope, plus `plans/tours/learn/`. The Orca plan is frozen apart from Baseline's status lines.

### Definition of done

- **Checks and logs:** the Orca brief's Definition of done, with these changes:
  - no preview approval;
  - tours as above;
  - "Danby's answers at each gate" becomes the handoff items applied, if any.
- **Final checks** (V1–V12): pass on the final commit, and rerun after any review fix.
- **The Summary has:**
  - what changed per group, each review's verdict, the numbers before (`$B`) and after, and the content changes counted per track;
  - links to the 8 tours;
  - two lines on the handover from Orca: what carried over cleanly and what didn't.
- **Released:** PR merged, `deploy critwire`, and the release smoke passed (it reruns `e2e/qa-fixes.ts` against the live site).

### Decision rules

- The Orca brief's Decision rules hold, except the gate rule above.
- The approved design isn't reopened. A finding that needs a design change the Orca plan didn't approve goes in the handoff file as a later item, unless a correctness, accessibility or budget check fails without it. That case goes under Decisions.

### Notes

- **The Orca run** (`run_73e34d4b631d`) has ended. Its worktree, `~/orca/workspaces/critwire/learn-redesign`, isn't this mission's: don't write there.
- **Skill pack `web`:** this mission starts with `--skills web`. `frontend-design` and diagram-design are on for every critwire session.
- **Size:** 26 steps or so, with the whole e2e suite (about 13 minutes) at each of the 8 checkpoints.
- **Disk:** the control room cleaned the three finished mission worktrees before the start, so the disk has about 9.5 GB free. The new worktree takes about 1.5 GB, and each whole e2e run about 1 GB, so keep only the last two e2e artifact folders under `$S/runs/` and `$S/gates/`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `2e42316` (= `kc0588615/learn-redesign` `250d4dd` + mission start; S1–S5 ticked in the Orca plan). Base `origin/main` `c3c7b2b`, unchanged since the Orca Baseline. `S=/srv/critter-ai/agent-state/orca/critwire-learn-redesign`, `B=$S/baseline` (the "before", not redone). Logs: `/srv/critter-ai/agent-state/missions/critwire-learn-finish/baseline/<check>.log`.

| Check | Result |
|---|---|
| `.env` | `DATABASE_URL`, `LEARN_PG_URL` → `critwire_dev`; `CRITWIRE_DB_TARGET=critwire_dev` |
| `node_modules` | present |
| `pnpm learn:venv` | ok (`.venv-learn` created; worktree had none) |
| `pnpm typecheck` | ok |
| `pnpm test` | 849/849 pass (Orca Baseline 824 + S1–S5's 25) |
| `pnpm build` (plain) | ok, no stale lab; `dist/learn/data/` 96,026,555 B |
| hash diff vs `$B/hashes.txt` | empty (25 files, `dist/index.html` included) |
| `E2E_ARTIFACTS=$S/runs/handover pnpm e2e` | 213/213 pass, 0 skipped/flaky (14.7 min); 70 PNGs; report `$S/runs/handover/playwright-report/` |
| lint | no lint script in the repo (typecheck stands in) |

Pre-existing failures: none. The branch as handed over fits S6 onward: S5's Log line matches the tree. `$S/runs/` holds `s5` and `handover` (s4 deleted). Handoff file: no `Status: done` items. Orca plan: frontmatter already `status: handed-over` (control room); added `continued:`.

## Architecture

From `60221b1` (handover + Baseline), base `origin/main` `c3c7b2b`. Read: both plans, and the files, specs, scripts and commands S6–S31 and V1–V12 name (checked below). No redesign.

**Approved design (binding, unchanged):** `plans/2026-11-29-critwire-learn-redesign.md` (frozen): `## Visual direction`; `## Architecture` §1 Findings, §2 Target design (2.1–2.8), §3 Constraints (27-file closure, hashes, budget), §4 Tests (4.1 failure lists first), §5 Clarity read, §6 Order and risks, `### Revision`; its `## Decisions` (Gate 1's `build.ts` line, diagram profile, ported helpers, scrollspy fallback, `docs.css:2`, S1–S5's calls); `## Steps` (Every step, Shots and approvals, Tracks, Failure modes, Risks) and `## Verification`. Steps keep citing its § numbers and Decisions; new Decisions, logs and ticks go in this plan.

**What this brief changes** (C-ids, for the reviews and the planner)

- **C1 Wording:** `kc0588615/learn-redesign` → `agent/critwire-learn-finish`; coordinator → the lead; `worker_done` → the Log line; "gate n" → "checkpoint n" (numbers 2–9 kept, and `$S/gates/<n>/`, `$S/runs/gate-<n>/`). Gates 1 and 10 and `## Gates` go.
- **C2 Checkpoints** S9, S12, S15, S18, S21, S24, S27, S30, in this order:
  1. plain `pnpm build` (stale lab: whole `learn:check`, commit `checked.json`, build again); hash diff empty;
  2. prune `$S/runs/` to its newest folder; `E2E_ARTIFACTS=$S/runs/gate-<n> pnpm e2e`: all pass, none skipped or flaky;
  3. the gate record `$S/gates/<n>/screens.sha256` (Orca command);
  4. from n = 3, the guard over `$S/runs/gate-<n>`: each moved shot opened beside `$S/approved/<group>/`'s; intended → named in the Log, this tour and Decisions; unintended → fixed in `S<c>a` before the checkpoint ticks;
  5. the approval record of n's group (Orca command, from `$S/runs/gate-<n>`), here, not in the next step: the Read steps drop item 1, S31 drops "approval record: capstone";
  6. metrics and budget every time (the brief lists them; Orca had them only at S9): `pnpm exec tsx $B/metrics.mjs $S/gates/<n>/metrics.json`, V10's command with that file for `$F/metrics.json`, `| tee $S/gates/<n>/budget.txt`, exit 0;
  7. the handoff read (C5), then the tour (C3); commit `S<c>: checkpoint <n>` (plan, tours, any fix), push, then ntfy. "`dist/` stays as built, for the preview" goes.
- **C3 Tours:** `plans/tours/learn/<n>-<group>.md` + `<n>-<group>-answers.md`, group = the Orca Steps' group ids (`2-shared`, `3-foundations`, `4-database-architecture`, `5-gis-in-sql`, `6-spatial-statistics`, `7-etl`, `8-power-bi`, `9-capstone`: 16 files). Writer: a general-purpose subagent at Opus 5.5 high (no named role runs at high); it writes only those two files, from the group's `modules/<id>.html`, `curriculum.json` `skill` lines and both plans. Content: Orca Notes "Tours"; things to try on `https://critwire.com/learn/…`, with the opening line about the release; answers cite `checked/<id>.txt`, `e2e/__snapshots__/<id>.txt` or file + heading; Learn's copy rules hold (records, never range; own words; existing pages only). Each tour also lists moved earlier-group shots (C2.4) and handoff items applied since the last one. ntfy: the brief's command verbatim, after the push.
- **C4 Reference shots:** checkpoint n's, in `$S/approved/<group>.sha256` + `<group>/`; S8's pixel-comparer fallback, if chosen, reads the same folder.
- **C5 Danby's word:** `/srv/critter-ai/handoff/critwire.md` (last item H12). Picked up at every session start (lead rules) and read again at each checkpoint. A `Status: done` item about this mission: a tour answer is checked against its `-answers.md`, the verdict in **Picked up:**; a change follows the Decision rules, into its track's Apply if that track isn't applied yet, else a step `S<c>a` after the current checkpoint with that checkpoint's checks. Each goes under Decisions, the item is closed, nothing waits.
- **C6 Clarity reads** (S10, S13, …, S28): the lead builds, runs `preview start critwire /srv/critter-ai/worktrees/critwire-learn-finish` (absolute: cwd resets between calls), and hands the read to an `architect` subagent (Opus 5.5 xhigh). It writes only `### <Track>` under this plan's `## Clarity reads`; any scratch script (Playwright on :4310) goes under `/srv/critter-ai/agent-state/missions/critwire-learn-finish/`. The lead then runs `preview stop critwire`, rules on block items under Decisions in the same unit, and appends dropped "better example" items to one handoff item for the mission (`Blocks: nothing`; one push, not one per track), since the reader can't edit the handoff file. Plan-only commit.
- **C7 S7's "escalate":** a handoff item, the SVG diff saved in the mission state folder; revert S7 whole (its guard refuses the unrecoloured diagrams) and go on with S8; `MISSION_BLOCKED` only if nothing else can go ahead. S7 then lands before S31. Setup (shared) and d3 show diagrams, so a late S7 moves recorded shots: name them per C2.4.
- **C8 Logs:** this plan gets `## Clarity reads`, `## Content changes`, `## Guides used`, `## Code review (Gemini)` and `## Code review (Fable)` (the Steps stage adds them). V12 and the Summary read content changes and guides across both plans.
- **C9 Base `origin/main` for everything:** `astra-review --code origin/main`, `gemini-review --code origin/main <plan>`, Fable on `git diff origin/main...HEAD`, the rebase, `gh pr create --base main`.
- **C10 After S31:** Astra → Gemini → Fable code reviews (Fable = `architecture-reviewer` on the diff against both plans; `Skipped:` if out of credits), each over S1–S5 too. MUST-FIX fixes become S32, S33…, each with its own checks. Then the lead's full Verification into `$F/`, the Summary, and the `deploy` release (no preview stop).
- **C11 Verification:** V8 passes when empty, or only shots named under Decisions and in a tour. V12: `plans/tours/learn/` holds the 16 files; each `Status: done` handoff item about the mission is closed and has its Decisions line. "A review or preview fix" → "a review fix". `$F/e2e` is emptied before each rerun of V7.
- **C12 Summary:** the mission brief's list replaces Orca's (no per-stop asks, no three Orca lines). Orca Decisions' "at Deliver, a handoff note" (share `copy.ts`, `toc.ts` and the tokens with the home; `docs.css:2` stale) is added in the Summary unit.
- **C13 Disk:** e2e artifacts only under `$S/runs/` (checkpoint runs included): prune it to the newest folder before a run writes. Never prune `$S/gates/` (hashes, metrics, budget: KB), `$S/approved/`, `$B/` or `$S/final/`.

**Baseline and fit** (S6–S31, V1–V12 against `60221b1`)

- **Baseline:** green, nothing to fix; `$S/runs/` = `s5`, `handover`. Free disk is 8.3 GB now (the brief's 9.5 GB was before the worktree and the handover run).
- **Exist and fit:** `map-html.ts`, `module-html.ts`, `pages/{map,track,playground}.html`, `css/course.css`, `diagrams.ts` + `.test.ts`, the 22 diagram sources and 22 SVGs, `e2e/learn-{screens,ui,timing}.spec.ts`, `$B/{metrics,shots,serve}.mjs` (V10's keys match `$B/metrics.json`), `$S/mocks/build/recolor.mjs`, `~/.diagram-design/profiles/critwire.md`, diagram-design 2.6.136's `export_svg.py` (stdlib only; cache and marketplace copies identical), the `preview` script, `gemini-review --code <base> <plan>`, `ntfy.env` (`NTFY_TOPIC` set), V11's `e2e/Caddyfile` variables, `playwright.release.config.ts`. S6's 18 bare lab `<ol>`s are there (g1–g7, s1–s6, e1–e5; f3 already has `class="steps"`). Q13 and Q14's text are on the map and in `trackMain`'s summary.
- **F1 · S6 track page:** `pages/track.html:1` is still `<p class="crumbs"><a href="/learn/">All tracks</a></p>`, because S3 framed only modules, setup, the schemas and data. S6 gives it the frame's breadcrumbs (Learn / track) by exporting `crumbsHtml` (`frame-html.ts:70`, now private). It doesn't use `framed`, which would index the module `<h2>`s (`map-html.ts:56`), and §2.5 gives tracks no index. Nothing pins "All tracks"; learn-map needs `main a[href="/learn/"]`, which the crumb keeps.
- **F2 · S6 files:** add `css/base.css` (S5 left the tag recipe's `:is()` there for S6's module tags; Orca Decisions S5) and `frame-html.ts` (F1). The playground rail may touch `schema-html.ts` (`tablesList`). All are in Scope and outside the closure.
- **F3 · S6 map nav:** "Course pages" was done in S2 (Orca Decisions S2, `map.html:12`); S6 only keeps it.
- **F4 · Prev/next:** MH9's `Previous: Title d1 (d1)` strings (`module-html.test.ts:184-185`) change with `moduleLink` (`module-html.ts:257`) in S6's commit, as written. The e2e select by `a[rel=next][href]` and `nav.prev-next a[href]` (`learn-browser.spec.ts:507,569`, `learn-ui.spec.ts:245`), so they're unaffected.
- **F5 · Metrics:** `$B/metrics.mjs` with no argument overwrites `$B/metrics.json`, the "before". Always pass an out path.
- **F6 · Expected guard hits:** the `map` shots show every module title, and `track` (`/learn/foundations/`) shows Foundations' skills and questions. Any `curriculum.json` wording change moves recorded shared shots: intended, named per C2.4.
- No other misfit found.

**Risks**

- **Size:** S6–S31 is 26 steps, plus 4 stages, 3 code reviews, the final Verification and the release. 8 checkpoints × ≈ 15 min e2e + metrics (the handover run took 14.7 min). V1–V12 (≈ 40 min) runs up to three times (S31, the final Verification, the release rebase).
- **Disk:** after the runs, `$B/e2e` and `$S/final/e2e` (≈ 1 GB each), ≈ 6 GB stays free.
- **Shared state:** `preview start` replaces any other critwire preview (one unit per project). `critwire_dev` is shared with `/srv/critter-ai/critwire`, so don't run there meanwhile. The Orca worktree is never written.
- **Links:** tour links point at the branch, so `gh pr merge` runs without `--delete-branch`.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

From `2724386`. No redesign asked for or needed. C1–C13 cover the Brief's changes (gaps under MISSED), and F1–F6 hold. Checked by reading or running:
- **F1–F4:** `track.html:1`; `crumbsHtml` private at `frame-html.ts:70`; `learn-map.spec.ts:76` needs `main a[href="/learn/"]`, nothing pins "All tracks"; MH9 `module-html.test.ts:184-185`; `moduleLink` `module-html.ts:257`. The module `<h2>`s are `map-html.ts:58`, not `:56`. 18 bare lab `<ol>`s (g1–g7, s1–s6, e1–e5).
- **F5, metrics:** `$B/metrics.mjs <out>` runs at HEAD and leaves `$B/metrics.json` alone. V10's node command, run bare on that file: exit 0 (before-first-run +37 KB of 120 KB on the map and f3; CLS ≤ 0.0304; LCP ≤ 116 ms).
- **Preview:** a plain `caddy file-server` on `dist/` (what `preview start critwire` runs) boots the engine and runs a playground query (10 rows), so the reads can run browser blocks on :4310.
- **S7:** `recolor.mjs`'s token strings are in all 11 light and 11 dark sources; exporter and profile exist.
- **Others:** `gemini-review --code <base> <plan>`; `ntfy.env` sets `NTFY_TOPIC`; handoff's last item is H12, none `done`; the repo's `delete_branch_on_merge` is false, so tour links survive the merge; 8.3 GB free.

MUST-FIX:

1. **Piped checks can't fail.** V10 ends `| tee $F/budget.txt` with "Passing: exit 0" (Orca plan `:650-652`); Verification sends every check through `2>&1 | tee` (`:637`); C2.6 repeats it at 8 checkpoints. The Bash tool's shell is bash 5.2 with `pipefail` off (`set -o`): `node -e 'process.exit(1)' | tee /dev/null; echo $?` prints `0`. So a budget FAIL, a failed typecheck, build, `learn:check` or e2e all "exit 0"; Orca's "checked on the Baseline against itself: exit 0" proved nothing. Fix in C2.6 and C11: each piped check starts with `set -o pipefail;` (shell state doesn't carry between calls) or tests `${PIPESTATUS[0]}`.
2. **Fix and deferral steps against the runner's order.** A session takes the first unticked item under Steps. Three C-items break on that:
   - **C2.4:** an unintended move is "fixed in `S<c>a` before the checkpoint ticks". Orca's letters sit after `S<c>` (Steps, "Gate fixes"), so the next session reruns the unticked checkpoint, not the fix.
   - **C5:** uses the other convention (`S<c>a` after a ticked checkpoint, "with that checkpoint's checks") without saying which of C2.1–7 rerun. Group n's approval record exists by then, so C2.4's guard flags the group's own shots.
   - **C7:** a reverted S7 stays the first unticked item, so the next session redoes S7 instead of S8.

   Fix, one rule: (a) an unintended move is fixed in the same unit, restarting at C2.1, or its fix step is inserted above the unticked `S<c>`; (b) a handoff change to an applied track is `S<c>a` after the ticked `S<c>`: the change, then C2.1–6 again, re-recording the gate record, metrics and the approval records of the groups it meant to change, no new tour (named in the next one); (c) on C7, S7's line moves to just above a later checkpoint, S30 at the latest, so a whole e2e, the guard, the records and a tour cover it.
3. **C11's V8 can't pass after checkpoint 9.** It allows "only shots named under Decisions and in a tour". A code-review fix (S32+) or `S31a` comes after tour 9, the last, and a shared CSS fix moves most of the 60 shots. Fix: after checkpoint 9, a moved shot is named under Decisions and in the Summary (Orca V8's wording, `:646`).

MISSED:

1. **The Brief's design rule isn't in C1–C13:** a finding that needs a design change the Orca plan didn't approve becomes a handoff "later" item, unless a correctness, accessibility or budget check fails without it (then Decisions). Add it to C10 (review MUST-FIX items) and C6 (read items), so the planner carries it into Steps.
2. **No step updates `AGENTS.md` or `docs/recovery.md`** (`git diff --stat origin/main...HEAD -- AGENTS.md docs/` is empty). The branch adds build refusals (`tokenErrors`, which ties `docs.css` to `css/tokens.css`; `idErrors`; S7's diagram tokens) and `e2e/learn-ui.spec.ts`; AGENTS.md lists every refusal and spec. S7 changes state outside Git (the profile); AGENTS.md sends that to `docs/recovery.md`. Neither file is in the Orca Scope's In list: add them to S7 and S31 with a Decisions line.

SHOULD-CONSIDER:

1. **Refresh the reference after an intended move.** C2.5 could also re-record the earlier-group shots it just named (line and PNG). Otherwise every later guard and V8 repeat the same `FAILED` lines, and a second, unintended move of the same shot hides behind them. F6 makes `map-*` and `track-*` move at the first title or question edit.
2. **Tour 2's inputs** are `pages/{map,setup,playground,schema-*}.html` and `data/index.html`, not `modules/<id>.html` as C3 says for every group.
3. **S6's playground rail keeps** `#playground`, `#playground-sql`, `#playground-result` and `[data-run]`: `$B/metrics.mjs` (the "before" method, not to be edited) and `e2e/helpers.ts` select by them.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **C2/C11 can report a failed check as passing.** The `tee` pipelines return the logger’s exit status by default. Enable `pipefail` for every logged check and promote checkpoint evidence only after all checks pass.
2. **C2/C7 can stall the unattended runner.** It selects the first unchecked step. Fix a failed checkpoint within that step or insert its repair before it. Move a deferred S7 to an explicit retry before checkpoint 9 so S8 can proceed.
3. **C4/C11 approve screenshot filenames too broadly.** Once an intended change to `map-375-dark.png` is recorded, a second regression to that file can satisfy V8. Record the accepted image and digest after each reviewed change. Apply the same rule to post-tour review fixes and record those in the Summary.
4. **C2 skips the required Learn validation after page edits.** S6 and the track Apply steps edit pages, but C2 runs `learn:check` only when the freshness stamp is stale. Page prose is outside that stamp. After each affected group, run the draft build, whole `learn:check`, plain build and E2E sequence required by [AGENTS.md](/srv/critter-ai/worktrees/critwire-learn-finish/AGENTS.md:72).
5. **S7 changes persistent state outside Git.** Add the diagram profile’s backup location and restore procedure to `docs/recovery.md` in S7, as required by [AGENTS.md](/srv/critter-ai/worktrees/critwire-learn-finish/AGENTS.md:45).

SHOULD-CONSIDER:

1. Give tour 2’s writer the shared page sources. Its map, setup, playground, schema and data pages live outside `modules/`.
2. Confirm `origin/main` before release review. I reviewed `agent/critwire-learn-finish` at `6e45559` against local `origin/main` at `c3c7b2b`. Remote freshness was unverified.

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-11-29 06:58 UTC · Baseline: venv ok, typecheck ok, test 849/849, plain build ok, hash diff empty, e2e 213/213 (`$S/runs/handover`); Orca plan `continued:` added.
- 2026-11-29 07:04 UTC · Architecture: architect wrote the short section (approved design pointer, brief changes C1–C13, fit F1–F6 for S6/metrics, risks); no code, no checks needed.
- 2026-11-29 07:13 UTC · Fable review: APPROVE WITH CHANGES, 3 MUST-FIX (pipefail on piped checks; fix/deferral step order vs runner; V8 after checkpoint 9), 2 missed (design-change rule, AGENTS.md/recovery.md); plan-only, no checks needed.
- 2026-11-29 07:16 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (pipefail; step order vs runner/S7 retry; per-shot digest after intended changes; full learn:check loop after page edits; S7 diagram profile in recovery.md), 2 SHOULD-CONSIDER; plan-only, no checks needed.

## Summary
