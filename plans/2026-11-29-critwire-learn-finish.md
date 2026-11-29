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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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
- **C2 Checkpoints** (revised) S9, S12, S15, S18, S21, S24, S27, S30, in this order; checks first, evidence only once all pass; each logged check in C14's form, logs `$S/s<c>/<check>.log`:
  1. plain `pnpm build` (stale lab: whole `learn:check`, commit `checked.json`, build again; conditional, not every time: C16); hash diff empty;
  2. `rm -rf $S/runs/gate-<n>`, prune `$S/runs/` to its newest folder, `E2E_ARTIFACTS=$S/runs/gate-<n> pnpm e2e`: all pass, none skipped or flaky;
  3. metrics and budget every time (the brief lists them; Orca had them only at S9): `pnpm exec tsx $B/metrics.mjs $S/runs/gate-<n>/metrics.json`, V10's command with that file for `$F/metrics.json`, `| tee $S/runs/gate-<n>/budget.txt`: exit 0;
  4. from n = 3, the guard over `$S/runs/gate-<n>`: each `FAILED` shot opened beside its `$S/approved/<group>/` reference; intended → named in the Log, this tour and Decisions; unintended → C15 (a);
  5. the evidence, only when 1–4 passed and every guard line is intended: the gate record `$S/gates/<n>/screens.sha256` (Orca command); the approval record of n's group (Orca command, from `$S/runs/gate-<n>`), here, not in the next step: the Read steps drop item 1, S31 drops "approval record: capstone"; each intended move re-recorded (C4); `cp $S/runs/gate-<n>/{metrics.json,budget.txt} $S/gates/<n>/`;
  6. the handoff read (C5), then the tour (C3); commit `S<c>: checkpoint <n>` (plan, tours, any fix), push, then ntfy. "`dist/` stays as built, for the preview" goes.
- **C3 Tours:** `plans/tours/learn/<n>-<group>.md` + `<n>-<group>-answers.md`, group = the Orca Steps' group ids (`2-shared`, `3-foundations`, `4-database-architecture`, `5-gis-in-sql`, `6-spatial-statistics`, `7-etl`, `8-power-bi`, `9-capstone`: 16 files). Writer: a general-purpose subagent at Opus 5.5 high (no named role runs at high); it writes only those two files, from the group's `modules/<id>.html`, `curriculum.json` `skill` lines and both plans; tour 2 (revised) from the shared pages instead: `pages/{map,track,setup,playground,schema-schema,schema-lab,schema-star}.html`, `data/index.html`, `curriculum.json`'s tracks. Content: Orca Notes "Tours"; things to try on `https://critwire.com/learn/…`, with the opening line about the release; answers cite `checked/<id>.txt`, `e2e/__snapshots__/<id>.txt` or file + heading; Learn's copy rules hold (records, never range; own words; existing pages only). Each tour also lists earlier-group shots moved on purpose since the last one (C2.4, C15 (b), S7's retry) and handoff items applied. ntfy: the brief's command verbatim, after the push.
- **C4 Reference shots** (revised): checkpoint n's approval record, `$S/approved/<group>.sha256` + `<group>/`, is the reference. Once a move is judged intended and named, that shot is re-recorded from its run, so the guard and V8 compare against the latest accepted image, never a list of names (a second move of the same shot fails again):
  ```sh
  R=<run>; G=<group>; X=<shot>.png
  { grep -vF "  $X" $S/approved/$G.sha256; (cd $R && sha256sum $X); } > $S/approved/$G.sha256.new && mv $S/approved/$G.sha256.new $S/approved/$G.sha256 && cp $R/$X $S/approved/$G/
  ```
  Then `(cd $R && sha256sum -c --quiet $S/approved/*.sha256)` prints nothing. Same after checkpoint 9 (S30a, S31a, S32+, the release rebase; `R` = that step's run or `$F/e2e`), named under Decisions and in the Summary. S8's pixel-comparer fallback, if chosen, reads the same folder; there a re-record is its update command (S8's Decisions) for that one shot.
- **C5 Danby's word:** `/srv/critter-ai/handoff/critwire.md` (last item H12). Picked up at every session start (lead rules) and read again at each checkpoint. A `Status: done` item about this mission: a tour answer is checked against its `-answers.md`, the verdict in **Picked up:**; a change follows the Decision rules (revised): into its track's Apply (or S6–S8 for the shared layer) while that step is unticked, else C15 (b). Each goes under Decisions, the item is closed, nothing waits.
- **C6 Clarity reads** (S10, S13, …, S28): the lead builds, runs `preview start critwire /srv/critter-ai/worktrees/critwire-learn-finish` (absolute: cwd resets between calls), and hands the read to an `architect` subagent (Opus 5.5 xhigh). It writes only `### <Track>` under this plan's `## Clarity reads`; any scratch script (Playwright on :4310) goes under `/srv/critter-ai/agent-state/missions/critwire-learn-finish/`. The lead then runs `preview stop critwire`, rules on block items under Decisions in the same unit, and appends dropped "better example" items to one handoff item for the mission (`Blocks: nothing`; one push, not one per track), since the reader can't edit the handoff file. Design rule (revised; Brief Decision rules): an item that needs a design change the Orca plan didn't approve is dropped into that same handoff item, for later, unless a correctness, accessibility or budget check fails without it; then the lead takes it under Decisions. Plan-only commit.
- **C7 S7's "escalate"** (revised): a handoff item (`Blocks: S7, diagrams`), the SVG diff saved in `$S/s7/`; revert S7 whole (uncommitted: its files restored; the profile is set only after the diff check, so it's untouched) and move S7's line per C15 (c), tick nothing, commit the plan; the next unit is S8. The retry uses the answer if any. If the retry above S30 stops again unanswered: `MISSION_BLOCKED: S7 diagram export` (the Goal's diagrams; S31 on would rerun after it). A late S7 moves recorded shots (setup, d3, g3, g7, s4, e2 show diagrams): named and re-recorded per C2.4, C4.
- **C8 Logs:** this plan gets `## Clarity reads`, `## Content changes`, `## Guides used`, `## Code review (Gemini)` and `## Code review (Fable)` (the Steps stage adds them). V12 and the Summary read content changes and guides across both plans.
- **C9 Base `origin/main` for everything** (revised): `astra-review --code origin/main`, `gemini-review --code origin/main <plan>`, Fable on `git diff origin/main...HEAD`, the rebase, `gh pr create --base main`. Each review unit and the release start with `git fetch origin --prune` and log `origin/main`'s sha (fetch failed: "freshness unverified"). Three-dot diffs keep a moved main out of the reviews; the release rebase reruns Verification (Orca Risks, Base drift).
- **C10 After S31** (revised): Astra → Gemini → Fable code reviews (Fable = `architecture-reviewer` on the diff against both plans; `Skipped:` if out of credits), each over S1–S5 too. MUST-FIX fixes become S32, S33…, each with its own checks (C16 if it edits a page; moved shots per C4). Design rule (Brief Decision rules): a MUST-FIX that needs a design change the Orca plan didn't approve goes in the handoff file for later and is recorded as rejected under Decisions, unless a correctness, accessibility or budget check fails without it; then it's a fix step, under Decisions. Then the lead's full Verification into `$F/`, the Summary, and the `deploy` release (no preview stop).
- **C11 Verification** (revised): every V in C14's form (`$F/<V>.log`; V10's `| tee $F/budget.txt` too). V8 passes only when empty: references are the latest accepted images (C4); a shot moved after checkpoint 9 is opened beside its reference: intended → named under Decisions and in the Summary, re-recorded (C4), V8 again; unintended → a fix step. V12: `plans/tours/learn/` holds the 16 files; each `Status: done` handoff item about the mission is closed and has its Decisions line. "A review or preview fix" → "a review fix". `$F/e2e` is emptied before each rerun of V7.
- **C12 Summary:** the mission brief's list replaces Orca's (no per-stop asks, no three Orca lines). Orca Decisions' "at Deliver, a handoff note" (share `copy.ts`, `toc.ts` and the tokens with the home; `docs.css:2` stale) is added in the Summary unit.
- **C13 Disk:** e2e artifacts only under `$S/runs/` (checkpoint runs included): prune it to the newest folder before a run writes (a rerun first removes its own folder, C2.2). Never prune `$S/gates/` (hashes, metrics, budget: KB), `$S/s<n>/` (logs), `$S/approved/`, `$B/` or `$S/final/`.
- **C14 Logged checks** (new; Fable 1, Astra 1): each logged check is one Bash call `set -o pipefail; <cmd> 2>&1 | tee <log>`. The tool's bash has `pipefail` off and keeps no shell state between calls, so without it a pipeline returns `tee`'s 0 (Fable: `node -e 'process.exit(1)' | tee /dev/null; echo $?` → `0`). For: Every step's checks (`$S/s<n>/<check>.log`), C2, C16, V1–V12. A check passes on exit 0 plus its own condition (hash diff and guard print nothing; budget lines all `ok`). Evidence (gate and approval records, re-records, metrics into `$S/gates/`) is written only after every check of its unit passed (C2.5).
- **C15 Fix and insert order** (new; Fable 2, Astra 2). The runner takes the first unticked item under Steps. An inserted step is named for the last ticked step before it, next free letter (`S11a`, `S11b`), and sits just above the first unticked item.
  - (a) A checkpoint check fails, or the guard shows an unintended move: fix it in the same unit and restart at C2.1. Too big for the unit: insert the fix step `S<p>a` (p = the step before the checkpoint) above the unticked checkpoint, with its own checks, commit the plan without evidence, end the unit; the next session does `S<p>a`, then the checkpoint from C2.1.
  - (b) A handoff change to a track or the shared layer whose steps are ticked: a step inserted as above (found at C2.6: the checkpoint ticks first). If the first unticked item is a checkpoint, that checkpoint covers it (its guard names the moves, its tour lists them). Else it's `S<c>a` after the last ticked checkpoint n: the change, its own checks (C16 if it edits a page), then C2.1–5 of checkpoint n again (the run replaces `$S/runs/gate-<n>`): gate record and metrics re-recorded, each shot it moved on purpose re-recorded per C4 (any group's, n's included); no new tour: named in the next tour, or in the Summary after checkpoint 9. After S31 is ticked: a fix step as in C10, then Verification again.
  - (c) A deferred S7 (C7): its line moves to just above S30 at once, and up to just above the next unticked checkpoint once its handoff item is answered; that checkpoint's whole e2e, guard, records and tour cover it.
- **C16 Learn loop after page edits** (new; Astra 4). A step that changes `site/learn/{layout.html,pages/,modules/,data/index.html,curriculum.json}` (S6, each Apply S11…S29, any inserted or fix step that does) runs, in place of Every step's plain build, `pnpm build --draft && pnpm learn:check && pnpm build` (whole `learn:check`, C14's form), then `git status --porcelain`: a changed `checked.json` is committed with the step; then the hash diff and its specs (AGENTS.md:72). A block fix keeps Orca Apply's `--update` form. C2.1 stays conditional, not unconditional:
  - a checkpoint follows its edit step with only plan and tour edits between (Read steps write the plan; S7, S8 as planned touch none of those files, and C16 applies to one that does), and that step ran the loop;
  - the stamp keys every repo input `learn:check` reads (`scripts/learn/freshness.ts:1-13,90-113`: block texts and their after-chains, boot blocks, lab files' sha256s, the checker's import closure, `canary.sql`, `requirements.txt`, the downloads as assembled, `lab.mmd`; prose, templates, `curriculum.json`, CSS and diagrams are outside it, Orca §3), and plain build refuses any mismatch (`staleness`, `:122-138`). So a second whole run re-proves the same inputs: ≈ 9.5 min each (`$B/learn-check.log` 9m31s; L5's baseline 9m20s), ≈ 76 min over 8 checkpoints. V5's whole run stays (Definition of done; it also meets the db and venv versions, recorded but never compared).
- **C17 `AGENTS.md`, `docs/recovery.md`** (new; Fable MISSED 2, Astra 5). Added to Scope (Decisions, 2026-11-29): `AGENTS.md:45` sends state outside Git to `docs/recovery.md`, and AGENTS.md lists every build refusal and spec.
  - S7: `docs/recovery.md` §2 gains the profile: `~/.diagram-design/profiles/critwire.md`, one per machine (VPS `/home/critter-ai/…`, WSL), outside Git, its tokens = `DIAGRAM_TOKENS` (`scripts/build/learn/diagrams.ts`); copies `$S/diagram-profile/critwire.md` (after S7) and `critwire.md.orig` (before); restore: copy `critwire.md` over it (WSL: `scp` from the VPS) or set its Tokens table from `DIAGRAM_TOKENS` by hand; undo: the `.orig`; until a machine is restored, `checkDiagrams` refuses a diagram drawn there, naming the fix (Orca Decisions, profile). `AGENTS.md:67` (diagrams) gains the token refusal.
  - S31, before V1: AGENTS.md for what S1–S8 added, as on the branch, each with its message's gist: `tokenErrors` (`assets.ts:110`, from `site.ts:72`, `--draft` too): `site/learn/src/css/tokens.css`'s family tokens equal `site/docs.css`'s in the light, dark and forced blocks, so a home token edit refuses Learn's build until tokens.css follows; `idErrors` (`pages.ts:97`, thrown by `renderPage` `:139`): an id twice, or an `href="#…"`, `data-copy`, `commandfor` or `aria-labelledby` naming none; `splitHead` (`frame-html.ts:109-111`): a framed page must start with its `<h1>` and `<p class="lead">`; `sectionIndex` (`frame-html.ts:63`): an `<h2>` with no text for an id. Into `:50` (`pnpm build`; `fonts/` now Learn's too) and `:65-68` (`src/css/` and its seven sheets via `learn.css`; `data/index.html`, a main-only fragment). `:15`'s axe-core list gains `e2e/learn-ui.spec.ts`. A refusal S6–S30 adds is listed in the same edit (Orca Failure modes lists it first).

**Baseline and fit** (S6–S31, V1–V12 against `60221b1`)

- **Baseline:** green, nothing to fix; `$S/runs/` = `s5`, `handover`. Free disk is 8.3 GB now (the brief's 9.5 GB was before the worktree and the handover run).
- **Exist and fit:** `map-html.ts`, `module-html.ts`, `pages/{map,track,playground}.html`, `css/course.css`, `diagrams.ts` + `.test.ts`, the 22 diagram sources and 22 SVGs, `e2e/learn-{screens,ui,timing}.spec.ts`, `$B/{metrics,shots,serve}.mjs` (V10's keys match `$B/metrics.json`), `$S/mocks/build/recolor.mjs`, `~/.diagram-design/profiles/critwire.md`, diagram-design 2.6.136's `export_svg.py` (stdlib only; cache and marketplace copies identical), the `preview` script, `gemini-review --code <base> <plan>`, `ntfy.env` (`NTFY_TOPIC` set), V11's `e2e/Caddyfile` variables, `playwright.release.config.ts`. S6's 18 bare lab `<ol>`s are there (g1–g7, s1–s6, e1–e5; f3 already has `class="steps"`). Q13 and Q14's text are on the map and in `trackMain`'s summary.
- **F1 · S6 track page:** `pages/track.html:1` is still `<p class="crumbs"><a href="/learn/">All tracks</a></p>`, because S3 framed only modules, setup, the schemas and data. S6 gives it the frame's breadcrumbs (Learn / track) by exporting `crumbsHtml` (`frame-html.ts:70`, now private). It doesn't use `framed`, which would index the module `<h2>`s (`map-html.ts:58`; revised from `:56`), and §2.5 gives tracks no index. Nothing pins "All tracks"; learn-map needs `main a[href="/learn/"]`, which the crumb keeps.
- **F2 · S6 files:** add `css/base.css` (S5 left the tag recipe's `:is()` there for S6's module tags; Orca Decisions S5) and `frame-html.ts` (F1). The playground rail may touch `schema-html.ts` (`tablesList`). All are in Scope and outside the closure. The rail keeps (revised) `#playground`, `#playground-sql`, `#playground-result` and `[data-run]` (`pages/playground.html:5,7,9,15`): `$B/metrics.mjs:49-51` (the "before" method, never edited) and `e2e/helpers.ts:188-190` select by them.
- **F3 · S6 map nav:** "Course pages" was done in S2 (Orca Decisions S2, `map.html:12`); S6 only keeps it.
- **F4 · Prev/next:** MH9's `Previous: Title d1 (d1)` strings (`module-html.test.ts:184-185`) change with `moduleLink` (`module-html.ts:257`) in S6's commit, as written. The e2e select by `a[rel=next][href]` and `nav.prev-next a[href]` (`learn-browser.spec.ts:507,569`, `learn-ui.spec.ts:245`), so they're unaffected.
- **F5 · Metrics:** `$B/metrics.mjs` with no argument overwrites `$B/metrics.json`, the "before". Always pass an out path.
- **F6 · Expected guard hits:** the `map` shots show every module title, and `track` (`/learn/foundations/`) shows Foundations' skills and questions. Any `curriculum.json` wording change moves recorded shared shots: intended, named per C2.4 and re-recorded per C4 (revised).
- No other misfit found.

**Risks**

- **Size:** S6–S31 is 26 steps, plus 4 stages, 3 code reviews, the final Verification and the release. 8 checkpoints × ≈ 15 min e2e + metrics (the handover run took 14.7 min). V1–V12 (≈ 40 min) runs up to three times (S31, the final Verification, the release rebase). C16: 8 learn loops (S6, 7 Applies) × ≈ 10 min.
- **Disk:** after the runs, `$B/e2e` and `$S/final/e2e` (≈ 1 GB each), ≈ 6 GB stays free.
- **Shared state:** `preview start` replaces any other critwire preview (one unit per project). `critwire_dev` is shared with `/srv/critter-ai/critwire`, so don't run there meanwhile. The Orca worktree is never written.
- **Links:** tour links point at the branch, so `gh pr merge` runs without `--delete-branch`.

### Revision

From `7a5e4ef`; `git fetch origin --prune` ok, `origin/main` still `c3c7b2b`. C-items edited in place, marked (revised) or (new). No redesign.

MUST-FIX:
- **Fable 1, Astra 1** (piped checks can't fail): C14 (new): `set -o pipefail; <cmd> 2>&1 | tee <log>` in one call, for every step's checks, C2, C16 and V1–V12 (pipefail off in the tool's bash: checked, `set -o`). C2 (revised) reordered: checks (build, e2e, metrics and budget into the run folder, guard), then evidence (C2.5) only when all passed. C11 (revised).
- **Fable 2, Astra 2** (fix and deferral steps vs the runner): C15 (new), one naming and placement rule: (a) a failed check or unintended move at a checkpoint is fixed in the unit, restarting at C2.1, or by `S<p>a` above the unticked checkpoint; (b) a handoff change to an applied track: the checkpoint next in line covers it, else `S<c>a` after the ticked checkpoint reruns C2.1–5 and re-records, no new tour; (c) a deferred S7 moves above S30, then up to the next checkpoint once answered; a second stop there is `MISSION_BLOCKED` (C7). C2.4, C5, C7 point to it.
- **Fable 3, Astra 3** (V8 after checkpoint 9; names, not images): C4 (revised): each intended move re-records that shot's line and PNG (command tried on scratch files: the guard fails, passes after the re-record, fails again on a second move). C11 (revised): V8 passes only when empty; moves after checkpoint 9 are named under Decisions and in the Summary, re-recorded. Fable's SHOULD-CONSIDER 1 is the same fix.
- **Astra 4** (learn loop after page edits): C16 (new): the AGENTS.md:72 loop with a whole `learn:check` in each page-editing step (S6, the Applies, page-editing fix steps). C2.1 stays conditional: same tree as its edit step, and the stamp covers every input (`freshness.ts:90-113`), so an unconditional run there re-proves identical inputs, ≈ 76 min for nothing. V5 keeps the whole run.
- **Astra 5, Fable MISSED 2** (recovery.md, AGENTS.md): C17 (new): S7 writes the profile's backup and restore into `docs/recovery.md` §2 and its refusal into AGENTS.md; S31 adds S1–S8's refusals as they exist (`tokenErrors`, `idErrors`, `splitHead`, `sectionIndex`'s empty id) and `learn-ui.spec.ts`. Scope line under Decisions.
- **Fable MISSED 1** (design rule): C6 and C10 (revised).

SHOULD-CONSIDER taken: tour 2's inputs (Fable 2, Astra 1) in C3; playground selectors (Fable 3) in F2; `origin/main` fetched and logged before each review and the release (Astra 2) in C9; Fable's `map-html.ts:58` in F1.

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

All 8 MUST-FIX and both MISSED resolved (Architecture, `### Revision`): new C14 pipefail, C15 fix and insert order, C16 learn loop in page-editing steps (C2.1 kept conditional, with evidence), C17 AGENTS.md and recovery.md; C2 checks before evidence, C4 per-shot re-record, C11 V8 empty only; C6 and C10 carry the design rule. 4 SHOULD-CONSIDER taken (C3, F2, C9, F1); none rejected.

## Steps

From `1d14dd4`. "Orca plan" = `plans/2026-11-29-critwire-learn-redesign.md` (frozen, never edited); "§" = its Architecture; "Orca Decisions" = its `## Decisions`; C1–C17 and F1–F6 = this plan's Architecture. S1–S5 are done (Orca plan, Steps and Log, 04:17–06:35 UTC). S6–S8 are §6's pieces under the same numbers; S9 is checkpoint 2; then three steps per track (Read, Apply, Checkpoint); S31 runs Verification. Ticks, Log lines, Decisions, clarity reads, content changes and guides go in this plan.

### Every step

- **Prelude** (C14: no shell state, cwd included, carries between Bash calls). Every call that uses these variables starts with:
  ```sh
  cd /srv/critter-ai/worktrees/critwire-learn-finish && S=/srv/critter-ai/agent-state/orca/critwire-learn-redesign && B=$S/baseline && F=$S/final && SHOTS=$(echo {map,track,setup,schema-lab,playground,data,f3,d3,g3,g7,s4,s5,e2,p3,c1}-{1280,375}-{light,dark}.png) && set -o pipefail &&
  ```
  A **logged check** is one call: the prelude, then `<cmd> 2>&1 | tee $S/s<n>/<check>.log` (`mkdir -p $S/s<n>` first; `<n>` is the step's number, letter included). It passes on exit 0 plus its own condition: the hash diff and the guard print nothing, and every budget line says `ok`. Long calls get a Bash timeout of 3,600,000 ms: a whole e2e run (≈ 15 min), a whole `learn:check` (≈ 10 min), V1–V12.
- **Start:** `git fetch origin --prune` (if it fails, the Log line says "freshness unverified"); a clean tree on `agent/critwire-learn-finish`; handoff items with `Status: done` picked up first (lead rules), with any change routed by C5; read the § parts the step names.
- **Tests first:** its §4.1 unit tests and its `e2e/learn-ui.spec.ts` checks, seen failing before the code (Failure modes).
- **Checks** (the edit steps: S6–S8, Apply, inserted and fix steps; Read and Checkpoint steps have their own), each logged:
  - `pnpm typecheck`; `pnpm test`.
  - Plain `pnpm build`. A step that changes `site/learn/{layout.html,pages/,modules/,data/index.html,curriculum.json}` runs C16's loop instead: `pnpm build --draft && pnpm learn:check && pnpm build` (a whole `learn:check`), then `git status --porcelain`; a changed `checked.json` is committed with the step.
  - **The hash diff:** `{ find dist/learn/data -type f ! -path dist/learn/data/index.html; echo dist/index.html; } | LC_ALL=C sort | xargs sha256sum | diff $B/hashes.txt -`, no output.
  - After the Disk prune: `E2E_ARTIFACTS=$S/runs/s<n> pnpm exec playwright test <its specs>`, where `learn-x` means `e2e/learn-x.spec.ts`. Only the checkpoint steps and S31 run the whole suite.
- **Finish:** tick it; add one Log line (UTC, what, checks); log each modern-web-guidance guide used under `## Guides used` (`S<n>`, with its verbatim quote) and each significant call under Decisions; commit code and plan as `S<n>: …` (why, ending with the Co-Authored-By line); push.
- **Labs stay fresh (§3):** no edit to, or new import into, the 27-file closure. If plain build says `lab <id> is stale`, undo that edit, or run a whole `pnpm learn:check` and commit `checked.json` in the same commit.
- **Pinned text (§3):** a step that changes a template, renderer or lesson has learn-map, learn-labs and learn-walk (QA rows, axe) among its specs.
- **Disk (C13):** e2e artifacts go only under `$S/runs/`. Before a run writes, remove its own folder if it exists, then prune `$S/runs/` to its newest folder: `ls -1dt $S/runs/*/ | tail -n +2 | xargs -r rm -rf`. Never prune `$S/gates/`, `$S/s<n>/`, `$S/approved/`, `$B/` or `$F/`.
- **Too big:** replace its checkbox in place with `S<n>a`, `S<n>b`… (its text moves under them), each with its own checks; do the first.
- **Fix and insert order (C15).** The runner takes the first unticked item under Steps. An inserted step is named for the last ticked step before it, with the next free letter (`S11a`, `S11b`), and sits just above the first unticked item.
  - (a) A checkpoint check fails, or the guard shows an unintended move: fix it in the unit and restart at checkpoint item 1. If the fix is too big, insert `S<p>a` (p = the step before the checkpoint) above the unticked checkpoint with its own checks, commit the plan without evidence, and end the unit.
  - (b) A handoff change to a track, or the shared layer, whose steps are ticked gets an inserted step. If a checkpoint finds it, that checkpoint ticks first.
    - If the first unticked item is a checkpoint, the step is the change and its checks, and that checkpoint covers it: its guard names the moves, its tour lists them.
    - Otherwise it's `S<c>a` after the last ticked checkpoint n: the change, its own checks (C16 if it edits a page), then checkpoint n's items 1–5 again. The run replaces `$S/runs/gate-<n>`, the gate record and metrics are re-recorded, and each shot it moved on purpose is re-recorded (C4, any group's). No new tour: the change is named in the next tour, or in the Summary after checkpoint 9.
    - After S31 is ticked, it's a fix step as in After S31, then Verification again.
  - (c) A deferred S7: see S7.

### Shots and approvals (§4.3; C4)

- **Shots:** `SHOTS` (in the prelude) lists learn-screens' 60 shots after S8, at the top of `E2E_ARTIFACTS`.
- **Groups,** with the checkpoint that records each:
  - shared (2): map, track, setup, schema-lab, playground, data;
  - foundations (3): f3;
  - database-architecture (4): d3;
  - gis-in-sql (5): g3, g7;
  - spatial-statistics (6): s4, s5;
  - etl (7): e2;
  - power-bi (8): p3;
  - capstone (9): c1.
- **Gate record** (checkpoint n): `mkdir -p $S/gates/<n> && (cd $S/runs/gate-<n> && sha256sum $SHOTS) > $S/gates/<n>/screens.sha256`.
- **Approval record** (checkpoint n, from its run): the reference that later guards and V8 compare against. Pages are `|`-joined, as `g3|g7`:
  ```sh
  mkdir -p $S/approved/<group> && grep -E '  (<pages>)-' $S/gates/<n>/screens.sha256 > $S/approved/<group>.sha256 && (cd $S/runs/gate-<n> && cp $(awk '{print $2}' $S/approved/<group>.sha256) $S/approved/<group>/)
  ```
- **Guard:** `(cd <run> && sha256sum -c --quiet $S/approved/*.sha256)`, no output. Each `FAILED` line is a recorded shot that moved (Checkpoint n, item 4; V8).
- **Re-record** a move judged intended (C4). Afterwards the guard prints nothing, and a second move of the same shot fails again:
  ```sh
  R=<run>; G=<group>; X=<shot>.png
  { grep -vF "  $X" $S/approved/$G.sha256; (cd $R && sha256sum $X); } > $S/approved/$G.sha256.new && mv $S/approved/$G.sha256.new $S/approved/$G.sha256 && cp $R/$X $S/approved/$G/
  ```
  Name it under Decisions, and in the next tour (in the Summary after checkpoint 9).
- **Pixel comparer:** if S8 chose it, its record, guard and one-shot update commands (S8's Decisions) replace these, and its update is the re-record.

### Checkpoint n (C2; was "Prepare gate n")

Steps S9, S12, S15, S18, S21, S24, S27 and S30. `<c>` is the step's number and `<n>` the checkpoint's; each step names its group and pages. Checks come first, in this order, each logged to `$S/s<c>/`. Evidence is written only once they all pass (C14). A failure or an unintended move follows C15 (a).

1. **Build** (`build.log`): plain `pnpm build`. If it refuses `lab <id> is stale`, run a whole `pnpm learn:check` (`learn-check.log`), put `checked.json` in this commit and build again. Per C16 this shouldn't happen: the edit step ran the loop, and only plan and tour edits followed. **Hash diff** (`hashes.log`): no output.
2. **E2E** (`e2e.log`):
   - `rm -rf $S/runs/gate-<n>`, then prune `$S/runs/` (Disk);
   - `ss -ltn | grep -E ':310[0-2]\b'` prints nothing;
   - `E2E_ARTIFACTS=$S/runs/gate-<n> pnpm e2e`: every test passes, none skipped or flaky, learn-timing included.
3. **Metrics and budget** (`metrics.log`; F5: always pass the out path):
   - `pnpm exec tsx $B/metrics.mjs $S/runs/gate-<n>/metrics.json`;
   - then V10's `node -e '…'` with the arguments `$B/metrics.json $S/runs/gate-<n>/metrics.json`, logged as `2>&1 | tee $S/runs/gate-<n>/budget.txt`: exit 0, every line `ok`.
4. **Guard** (n ≥ 3; `guard.log`): the guard over `$S/runs/gate-<n>`. Open each `FAILED` shot beside its `$S/approved/<group>/` reference.
   - Intended (a change made on purpose: shared CSS, `curriculum.json` wording (F6), a handoff change, a late S7): name it, with its cause, in the Log line, this tour and Decisions.
   - Unintended: C15 (a).
5. **Evidence** (only when 1–4 passed and every guard line is intended):
   - the gate record, and group n's approval record;
   - each intended move re-recorded (`R=$S/runs/gate-<n>`), after which the guard prints nothing (`guard-after.log`);
   - `cp $S/runs/gate-<n>/{metrics.json,budget.txt} $S/gates/<n>/`.
6. **Handoff, tour, commit, phone:**
   - Read `/srv/critter-ai/handoff/critwire.md` for `Status: done` items about this mission (C5). Check a tour answer against its `-answers.md` and put the verdict in **Picked up:**. A change goes into its track's Apply (S6–S8 for the shared layer) while that step is unticked; otherwise C15 (b), and this checkpoint ticks first. Record each under Decisions and close the item.
   - Then the tour (Tours).
   - Tick the step. Log line: test count, metrics before → after, guard lines and their causes, handoff items applied.
   - Commit `S<c>: checkpoint <n>` (plan, tours, any fix, `checked.json` if item 1 needed it); push; then send the tour's ntfy line.

### Tours (C3; the brief's Tours)

At each checkpoint (item 6, after the handoff read), a general-purpose subagent (Opus 5.5 · high) writes two files and nothing else: `plans/tours/learn/<n>-<group>.md` and `<n>-<group>-answers.md`. The groups are `2-shared`, `3-foundations`, `4-database-architecture`, `5-gis-in-sql`, `6-spatial-statistics`, `7-etl`, `8-power-bi` and `9-capstone`.

- **Inputs:** the group's `site/learn/modules/<id>.html`, their `curriculum.json` `skill` lines, and both plans.
  - Tour 2 reads the shared pages instead: `site/learn/pages/{map,track,setup,playground,schema-schema,schema-lab,schema-star}.html`, `site/learn/data/index.html` and `curriculum.json`'s tracks.
  - It covers what the course is, how its labs work (browser, PostGIS, Python, Power BI) and where to start (Orca Gates, stop 2).
- **Content** (Orca Notes, "Tours"):
  - It opens with one line: the new look goes live after the release, and until then critwire.com shows the old one.
  - **What it teaches:** per lesson, the skill it builds, its key ideas in plain words (a short paragraph), and how it leads to the next lesson.
  - **Things to try:** 4–6 clicks on `https://critwire.com/learn/…`, such as running a block, opening an exercise, dark mode, phone width, and anything new in this group.
  - **A quick quiz:** 3 questions from the lessons. The answers go only in `-answers.md`, each citing its proof: `site/learn/labs/checked/<id>.txt`, `e2e/__snapshots__/<id>.txt`, or file + heading.
  - It also lists earlier-group shots moved on purpose since the last tour (Checkpoint item 4, C15 (b), a late S7) and the handoff items applied.
- **Copy rules:** Learn's: records, never range; our own words; links only to pages that exist.
- **Phone,** after the push. This is the brief's command; keep the title ASCII:
  ```sh
  ( . /srv/critter-ai/agent-state/secrets/ntfy.env; curl -s --max-time 15 -H "Title: critwire Learn: tour <n> ready" -H "Click: https://github.com/kc0588615/critwire/blob/agent/critwire-learn-finish/plans/tours/learn/<n>-<group>.md" -d "<group>: <one line>" "https://ntfy.sh/$NTFY_TOPIC" >/dev/null || true )
  ```

### Shared layer

S1–S5: done (Orca plan).

- [x] S6 · **Course pages** (§2.6 Map/track, Prev/next, Lab steps; Visual direction's Layout; F1–F4).
  - **Map:** the masthead in `main` (h1, lead, a fresh inline-SVG tag drawing); `section.track#<id>` trays of `li[data-module]` tags (`.module-title`, `.badges` with tools and hours only, `.prereqs`, `.done` "✓ done"). The module tags join the specimen-tag recipe's `:is()` in `css/base.css` (Orca Decisions S5). The map's nav stays "Course pages" (done in S2; F3).
  - **Track page:** the frame's breadcrumbs (Learn / track), by exporting `crumbsHtml` (`frame-html.ts:70`). Not `framed`: tracks get no index (F1).
  - **Prev/next:** `nav.prev-next` cards.
  - **Playground:** the rail. It keeps `#playground`, `#playground-sql`, `#playground-result` and `[data-run]` (F2).
  - **Lab steps:** `class="steps"` on the 18 bare lab `<ol>`s (g1–g7, s1–s6, e1–e5; a class only).
  - **Files:** `scripts/build/learn/{map-html,module-html,frame-html}.ts` (and `schema-html.ts`'s `tablesList` if the rail needs it), `site/learn/pages/{map,track,playground}.html`, `site/learn/src/css/{course,base}.css`, and those 18 modules.
  - **Same commit:** MH9's prev/next strings (`module-html.test.ts:184-185`, which change with `moduleLink` at `module-html.ts:257`; F4).
  - **Checks:** C16's loop in place of the plain build, because the step edits `pages/` and `modules/`.
  - **Specs:**
    - learn-map: h1s, `.track-hours`, titles, `#nav-status`, `.badges li`, link text = title, and `main a[href="/learn/"]`, which the crumb keeps;
    - learn-browser (playground), learn-labs, learn-walk (Q13, Q14);
    - learn-ui, which selects prev/next (F4).
- [x] S7 · **Diagrams** (§2.8; Orca Decisions: the profile; C7, C17).
  - **Tests first:** §4.1's diagram tokens, in `scripts/build/learn/diagrams.test.ts`.
  - **Code:** `DIAGRAM_TOKENS` and `checkDiagrams`' guard in `scripts/build/learn/diagrams.ts`.
  - **Then, in order:**
    1. `mkdir -p $S/diagram-profile $S/s7`; copy `~/.diagram-design/profiles/critwire.md` to `$S/diagram-profile/critwire.md.orig`.
    2. Swap the token block of the 22 sources `site/learn/diagrams/*.html` by the `SWAP` table in `$S/mocks/build/recolor.mjs`.
    3. Re-export each source to its `.svg` with diagram-design's exporter, never editing an SVG by hand: `python3 -I /home/critter-ai/.claude/plugins/cache/diagram-design/diagram-design/2.6.136/skills/diagram-design/scripts/export_svg.py --system-fonts <name>.html <name>.svg`.
    4. Check that each of the 22 SVGs equals `git show HEAD:<file>` once both `:root` token blocks are cut. Use a scratch script under `/srv/critter-ai/agent-state/missions/critwire-learn-finish/`.
       - **Any other difference stops S7 (C7).**
       - Save the diff in `$S/s7/`.
       - Add a handoff item (`Blocks: S7, diagrams`) naming the diff's path and what differs.
       - Restore S7's files: `git restore --staged --worktree -- site/learn/diagrams scripts/build/learn/diagrams.ts scripts/build/learn/diagrams.test.ts`. After that, `git status --porcelain` shows only the plan. The profile isn't touched yet.
       - Move this line to just above S30 (C15 (c)) and tick nothing. Add a Log line and commit the plan. The next unit is S8.
       - Once the item is answered, move the line up to just above the next unticked checkpoint. The retry uses the answer, if there is one. If the retry above S30 stops again with no answer, end with `MISSION_BLOCKED: S7 diagram export`.
       - A late S7 moves recorded shots (setup, d3, g3, g7, s4 and e2 show diagrams). That checkpoint's guard names and re-records them.
    5. Set the profile's Tokens table, `notes:` and `updated:` from `DIAGRAM_TOKENS`, and save the result as `$S/diagram-profile/critwire.md`.
    6. Add the handoff item for WSL's copy (`/srv/critter-ai/handoff/critwire.md`, next free `H<n>`), with Orca Decisions' restore steps.
    7. **C17:** `docs/recovery.md` §2 gains the profile:
       - where it lives: `~/.diagram-design/profiles/critwire.md`, outside Git, one per machine (VPS `/home/critter-ai/…`, and WSL);
       - its tokens equal `DIAGRAM_TOKENS`;
       - the copies: `$S/diagram-profile/critwire.md` (after S7) and `critwire.md.orig` (before);
       - restore: copy `critwire.md` over it (to WSL, `scp` it from the VPS), or set its Tokens table from `DIAGRAM_TOKENS` by hand;
       - undo: copy the `.orig` instead;
       - until a machine is restored, `checkDiagrams` refuses a diagram drawn there and names the fix.

       `AGENTS.md:67` (diagrams) gains the token refusal.
  - **Checks:** plain build (S7 edits no page file).
  - **Specs:** learn-walk, learn-screens (g3, g7, s4, e2), learn-labs.
- [x] S8 · **Phone, 200% text, reduced motion, forced colors; learn-screens** (§2.7, §4.2 Phone, §4.3).
  - **Tests first:** learn-ui Phone, reduced motion and forced colors.
  - **Code:** the CSS fixes they need: targets of 24/44 px, the forced-colors token map and underlines, diagram images with `forced-color-adjust: none`.
  - **learn-screens:** `e2e/learn-screens.spec.ts` adds `track` (`/learn/foundations/`), `playground` and `data` (15 pages × 4 = `$SHOTS`). Before each shot it awaits `document.fonts.ready` and every `img`'s `decode()`.
  - **Two-run check on one build:** learn-screens into `$S/runs/s8-a`, then into `$S/runs/s8-b`, then `diff <(cd $S/runs/s8-a && sha256sum $SHOTS) <(cd $S/runs/s8-b && sha256sum $SHOTS)`.
    - No output: use the sha256 guard above.
    - Any line: use §4.3's pixel comparer, `toHaveScreenshot` against `$S/approved/`. It is on only when an env var names that folder, so plain `pnpm e2e` passes before any approval. Its record, guard and one-shot update commands go under Decisions (C4).
  - **Checks:** C16 only if S8 edits a page file.
  - **Specs:** learn-ui, learn-screens, learn-walk, learn-map.
- [x] S9 · **Checkpoint 2** (`after shared layer`): Checkpoint n with n = 2. No guard: nothing is recorded yet. Group shared, pages `map|track|setup|schema-lab|playground|data`; tour `2-shared`. Log: test count, metrics before → after.

### Tracks

Each track is three steps. The architecture names no track-specific polish (§5 keeps polish to a track's own files, and the lab lists' `ol.steps` is S6's), so any polish the read or a handoff item asks for goes into Apply.

- **Read** (C6; the plan is the one repo file it changes, so no checks beyond the build):
  1. Plain `pnpm build` (logged, `build.log`); then `preview start critwire /srv/critter-ai/worktrees/critwire-learn-finish` (:4310; use the absolute path).
  2. An `architect` subagent (Opus 5.5 · xhigh) reads the track, per §5.
     - **What it reads:** the track page (`http://127.0.0.1:4310/learn/<track>/`), then each lesson in curriculum order at 1280 light, as an adult who has done only the prerequisites.
     - **How:** it runs every browser block and reads every recorded result (`site/learn/labs/checked/<id>.txt`, `e2e/__snapshots__/<id>.txt`). Its scratch Playwright scripts against :4310 go under `/srv/critter-ai/agent-state/missions/critwire-learn-finish/` and resolve Playwright from the worktree, as `$B/serve.mjs` does.
     - **What it writes:** only `### <Track> (<ids>)` under this plan's `## Clarity reads`. Items are `<L>-<n>` (L = F, D, G, S, E, P, C), each with the lesson and section, a quote of 15 words or fewer, the kind, the fix in final words, and a ruling by §5 and the Brief's Decision rules.
     - **Rulings:**
       - accepted;
       - dropped, with its reason; a better example, or a design change the Orca plan didn't approve, is dropped "for later";
       - block, naming the block and its real error;
       - `design`: a design change that a correctness, accessibility or budget check needs, naming that check.
  3. The lead:
     - runs `preview stop critwire`;
     - rules on the block and `design` items under Decisions, in this unit;
     - adds the "for later" items to the mission's one handoff item for later ideas (`/srv/critter-ai/handoff/critwire.md`, `Blocks: nothing`). The first Read with any creates it as the next free `H<n>`; later Reads append to it. The lead does this because the reader can't edit the handoff file.
  4. Tick; Log line (items accepted, dropped, block, design); commit the plan only as `S<n>: clarity read <track>`; push.
- **Apply:**
  - **What goes in:**
    - each accepted item, in its lesson (`site/learn/modules/<id>.html`), or a title or question in `curriculum.json` (with 004 §2 and `scripts/learn/course.test.ts`);
    - each block or `design` item the lead accepted under Decisions;
    - each handoff change for this track (C5).

    Each gets one line under `## Content changes`: item · lesson · what was unclear · what changed.
  - **Test rules** (Brief):
    - a reworded `qa-fixes.ts` `has` changes in the same commit, and its `not` never comes back;
    - `COPY_LINE` byte for byte on d2, f3 and s1;
    - native and introduced nowhere else but the block `e4-list-rows`;
    - setup's headings stay.
  - **Block fixes** the lead approved, each its own commit, the 004 way:
    1. `plans/004-learn-curriculum.md`, the block file and its recorded result together;
    2. `pnpm learn:port --check all`;
    3. `pnpm build --draft && pnpm learn:check --update && pnpm build`;
    4. `checked/`, `checked.json` and snapshots committed with 004.
  - **Checks:** Every step's, with C16's loop in place of the plain build. A block fix's `--update` run stands in for it in that commit.
  - **Expected moves:** a `curriculum.json` wording change moves the recorded `map` and `track` shots (F6). That's intended; the next checkpoint names and re-records them.
  - **Nothing to apply** (no accepted item, no handoff change): tick it with a Log line saying so; no checks.
  - **Specs:** learn-labs, learn-walk, learn-map, learn-browser.
- **Checkpoint n:** see Checkpoint n above.

- [x] S10 · Read Foundations (f1–f4). f3 holds a `COPY_LINE`.
- [x] S11 · Apply Foundations.
- [x] S12 · Checkpoint 3 (`after foundations`): group foundations, pages `f3`; tour `3-foundations`.
- [x] S13 · Read Database architecture (d1–d6). d2 holds a `COPY_LINE`. p2–p4 replay d6's star blocks, so after a d6 block fix, `--module p2|p3|p4` is slow; that isn't a regression.
- [x] S14 · Apply Database architecture.
- [x] S15 · Checkpoint 4 (`after database-architecture`): group database-architecture, pages `d3`; tour `4-database-architecture`.
- [x] S16 · Read GIS in SQL (g1–g7). g7's raster blocks say `-- needs: raster`. A g7 block over 20 s is restructured, never given a longer `statement_timeout`.
- [x] S17 · Apply GIS in SQL.
- [x] S18 · Checkpoint 5 (`after gis-in-sql`): group gis-in-sql, pages `g3|g7`; tour `5-gis-in-sql`.
- [x] S19 · Read Spatial statistics (s1–s6). s1 holds a `COPY_LINE`. SQL and PySAL agree for Moran, Gi\*, LISA and zonal (`scripts/learn/agree.ts`), so a block fix changes its pair. `--module s5` is slow.
- [x] S20 · Apply Spatial statistics.
- [x] S21 · Checkpoint 6 (`after spatial-statistics`): group spatial-statistics, pages `s4|s5`; tour `6-spatial-statistics`.
- [x] S22 · Read ETL (e1–e5). native and introduced stay in `e4-list-rows`, never in e4's prose.
- [x] S23 · Apply ETL.
- [x] S24 · Checkpoint 7 (`after etl`): group etl, pages `e2`; tour `7-etl`.
- [ ] S25 · Read Power BI (p1–p4). `.m`/`.dax` blocks; a `.dax` block's `// twin:` is a PostGIS block of its page.
- [ ] S26 · Apply Power BI.
- [ ] S27 · Checkpoint 8 (`after power-bi`): group power-bi, pages `p3`; tour `8-power-bi`.
- [ ] S28 · Read Capstone (c1). A fix to `c1-feed-file` rewrites `checked/c1-feed.json` through `learn:check --update`, and the build checks the feed's credits.
- [ ] S29 · Apply Capstone.
- [ ] S30 · Checkpoint 9 (`after capstone`): group capstone, pages `c1`; tour `9-capstone`. This is the last tour: a shot moved after it is named under Decisions and in the Summary (C11).

### Verification step

- [ ] S31 · **Verification.**
  1. **AGENTS.md first (C17).** Add what S1–S8 added, as it is on the branch, each with the gist of its message:
     - `tokenErrors` (`scripts/build/learn/assets.ts:110`, from `site.ts:72`, `--draft` too): `site/learn/src/css/tokens.css`'s family tokens equal `site/docs.css`'s in the light, dark and forced blocks, so a home token edit refuses Learn's build until `tokens.css` follows;
     - `idErrors` (`pages.ts:97`, thrown by `renderPage` at `:139`): an id twice, or an `href="#…"`, `data-copy`, `commandfor` or `aria-labelledby` that names no id;
     - `splitHead` (`frame-html.ts:109-111`): a framed page must start with its `<h1>` and `<p class="lead">`;
     - `sectionIndex` (`frame-html.ts:63`): an `<h2>` with no text for an id;
     - any refusal S6–S30 added (Failure modes).

     These go into `AGENTS.md:50` (`pnpm build`; `fonts/` is now Learn's too) and `:65-68` (`src/css/` and its seven sheets via `learn.css`; `data/index.html`, a main-only fragment). `:15`'s axe-core list gains `e2e/learn-ui.spec.ts`. Commit `S31: AGENTS.md …` and push.
  2. **Then `## Verification` V1–V12,** into `$F/`.
  3. **A failure:**
     - If it fits in this unit, fix it, then run V1–V12 again.
     - If it's too big, insert `S30a` above this line (C15) with its checks, commit the plan and end the unit. The next session does `S30a`, then S31 again from V1.
  4. **Finish:** tick; Log line with each V's result; commit `S31: Verification …`; push.

Review fix steps (`S32`, `S33`, …) go here, below S31, above the next heading.

### After S31: reviews, final Verification, release (no checkboxes)

These are units too, found by the state of their sections. A checkbox here would break the lead rules' "every step checked" condition for Astra's review. They run in order.

- **Every one of them:**
  - Each review unit and the release start with `git fetch origin --prune` and log `origin/main`'s sha in the Log line ("freshness unverified" if the fetch fails).
  - The base is `origin/main`, whatever the session prompt says (C9).
  - Each review covers the whole branch, S1–S5 included.

1. **Astra code review** (lead rules, final code review). When every step is ticked and `## Code review (Astra)` is empty: from the repo root, `astra-review --code origin/main plans/2026-11-29-critwire-learn-finish.md` (Bash timeout 3,660,000 ms). Its output goes under `## Code review (Astra)`. Exit 3/4/5: `Skipped: <the script's reason>`.
2. **Gemini code review** (the brief). When `## Code review (Astra)` is filled, its fix steps are ticked, and `## Code review (Gemini)` is empty: `gemini-review --code origin/main plans/2026-11-29-critwire-learn-finish.md` (same timeout). Its output goes under `## Code review (Gemini)`. Exit 3/4/5: `Skipped: <reason>`.
3. **Fable code review** (the brief). When `## Code review (Gemini)` is filled, its fix steps are ticked, and `## Code review (Fable)` is empty: the `architecture-reviewer` subagent reviews `git diff origin/main...HEAD` against both plans, giving VERDICT, MUST-FIX and SHOULD-CONSIDER. Its output goes under `## Code review (Fable)`. If Fable is out of credits: `Skipped: <reason>`.

   **Each review's items (C10):**
   - **A MUST-FIX the lead agrees is real** becomes a fix step `S32`, `S33`, …, placed below S31 and any earlier fix steps. Each has Every step's checks (C16 if it edits a page). Shots it moves are re-recorded (C4) and named under Decisions. Later sessions do them.
   - **A MUST-FIX that needs a design change the Orca plan didn't approve** goes in the handoff file as a later item and is recorded as rejected under Decisions. The exception: if a correctness, accessibility or budget check fails without it, it becomes a fix step, under Decisions.
   - **Other rejected items:** under Decisions, with the reason.
   - **SHOULD-CONSIDER items:** into the Summary.

   Commit, push, `MISSION_CONTINUE`.
4. **Final Verification and Summary** (lead rules; all three review sections filled, every step ticked).
   - **Verification:** V1–V12 into `$F/`. The artifact is `$F/e2e/`.
   - **The Summary** (brief, C12):
     - what changed per group;
     - each review's verdict: architecture (Fable, Astra) and code (Astra, Gemini, Fable);
     - the numbers before (`$B`) and after (`$F`);
     - content changes counted per track, across both plans;
     - links to the 8 tours (`https://github.com/kc0588615/critwire/blob/agent/critwire-learn-finish/plans/tours/learn/<n>-<group>.md`);
     - two lines on the handover from Orca: what carried over cleanly, and what didn't;
     - shots moved after checkpoint 9 (C11);
     - the reviews' SHOULD-CONSIDER items.
   - **Handoff:** add the handoff item that Orca Decisions owe at Deliver, as an item for later: share `copy.ts`, `toc.ts` and the tokens with the home; `docs.css:2` is stale (C12).
   - Set `status: done`; commit, push, `MISSION_CONTINUE`.
5. **Release** (`deploy`, lead rules; no preview stop):
   1. Rebase on `origin/main`.
   2. V1–V12 again (`R=$F/e2e` for any re-record); push.
   3. `gh pr create --base main`, if there's no PR yet.
   4. `gh pr merge <n> --merge`, without `--delete-branch`: the tour links point at the branch.
   5. `deploy critwire`.
   6. The release smoke, which reruns `e2e/qa-fixes.ts` on the live site: `RELEASE_ORIGIN=https://critwire.com E2E_ARTIFACTS=$F/release-live pnpm exec playwright test -c playwright.release.config.ts`.
   7. The record under `## Release`; `Result: done`; `MISSION_DONE`.

### Failure modes

Orca's Failure modes hold: unit tests come first, from §4.1's failure lists. Of those, only S7's diagram tokens are left: `scripts/build/learn/diagrams.test.ts`, written and seen failing before `DIAGRAM_TOKENS` and `checkDiagrams`' guard, in the same commit.

Delta: nothing this plan adds is code (checkpoints, tours, ntfy, re-records, `AGENTS.md`, `docs/recovery.md`), so none of it gets a unit test. A build refusal that S6–S30 adds lists its failures here before its code, and goes into AGENTS.md at S31 (C17).

### Risks

Orca's Risks hold (learn-timing; shot hashes, settled by S8's two-run check), with these deltas:

- **Base drift:** `origin/main` was `c3c7b2b` at Revision. Each review and the release log it (C9).
  - If it moved, the release rebase reruns V1–V12, and any line in V6 is explained under Decisions. A `docs.css` change on main makes `tokenErrors` refuse until `tokens.css` follows it.
  - The rebased branch is pushed with `--force-with-lease` (the repo's "rebase before the PR"). The tour paths don't change.
- **Disk:** 8.3 GB free.
  - C13 keeps `$S/runs/` to two folders while a run writes.
  - `$S/runs/handover` is pruned at S7's run, as the brief's disk rule allows; `$B` stays the "before".
  - At the end, `$B/e2e` and `$F/e2e` hold about 1 GB each.
- **Runner limits:** 31 more sessions plus fix steps: 26 steps, 3 reviews, the final Verification and the release. With the 6 sessions so far that's about 37, against a cap of 60; one session may run at most 4 h. The longest unit, S31 (AGENTS.md plus V1–V12) or a checkpoint whose lab went stale, is about 1 h.
- **Shared state:** `preview start` replaces any other critwire preview. `critwire_dev` is shared with `/srv/critter-ai/critwire`. The Orca worktree is never written.

## Verification

Final checks run on the final commit, from the worktree, one at a time. Each is a logged check (Every step's prelude; C14) into `$F/<V>.log` (`V1.log` …), and passes on exit 0 plus its own condition. They run in S31, in the final unit after the code reviews, and after the release rebase. A review fix afterwards reruns V1–V12 into `$F/` (Brief).

Before the checks:
- `git fetch origin --prune`;
- `git status --porcelain` is empty;
- `ss -ltn | grep -E ':310[0-2]\b'` prints nothing;
- `$S/runs/` is pruned to its newest folder (C13);
- `mkdir -p $F && rm -rf $F/e2e`. C11: `$F/e2e` is emptied before every run of V7.

1. **V1** `pnpm typecheck`: exit 0.
2. **V2** `pnpm test`: 0 failures. The count is the Baseline's 824 plus §4.1's new tests (849 at this plan's Baseline).
3. **V3** `pnpm build` (plain): exit 0.
4. **V4** `pnpm learn:port --check all`: every ported file equals 004 (Baseline: 34 pages, 552 files).
5. **V5** `pnpm learn:check` (whole, ≈ 10 min, `.venv-learn`): ok, every block equal to its recorded result. Then `git status --porcelain` is empty, or shows only `site/learn/labs/checked/checked.json`. In that case, commit it as `Verification: checked.json`, push, and run V3 again.
6. **V6** the hash diff (Every step), logged as `2>&1 | tee $F/hashes.diff`: empty, `dist/index.html` included. Any line is explained under Decisions.
7. **V7** `E2E_ARTIFACTS=$F/e2e pnpm e2e`: every test passes, none skipped or flaky. That's the Baseline's 185, learn-screens' 3 new pages and learn-ui's (213 at this plan's Baseline, before S8). It includes:
   - learn-walk: axe on every Learn page at 1280 and 375, light and dark; the QA rows;
   - learn-screens;
   - learn-timing.

   `pnpm exec playwright test --list e2e/learn-ui.spec.ts` lists tests for history, copy, the index, focus, no JS and the phone.
   - **Artifact:** `$F/e2e/`, with `playwright-report/`, `results.json`, traces and screenshots in `test-results/`, and the 60 shots.
   - **Reproduce:** `pnpm build && E2E_ARTIFACTS=<dir> pnpm e2e`.
8. **V8** the guard over `$F/e2e`, logged as `2>&1 | tee $F/approved.check`: empty (C11). The references are the latest accepted images (C4).
   - A shot moved after checkpoint 9 (by `S30a`, `S32`+ or the release rebase) is opened beside its reference.
     - Intended: name it under Decisions and in the Summary, re-record it (`R=$F/e2e`), and run V8 again.
     - Unintended: a fix step (C15, C10), then V1–V12 again.
   - If S8 chose the pixel comparer, use its guard command (Decisions).
9. **V9** screens: `mkdir -p $F/screens && (cd $F/e2e && cp $SHOTS $F/screens/)`, then `pnpm exec tsx $B/shots.mjs $F/shots` (the playground, by the Baseline's method). The names match `$B/screens/` for before and after; track and data are new.
10. **V10** metrics: `pnpm exec tsx $B/metrics.mjs $F/metrics.json` (F5: always pass the out path). Then the budget, logged to `$F/budget.txt`:
    ```sh
    node -e 'const [b,f]=process.argv.slice(1).map((p)=>require(p).pages),body=(p,k)=>p.requests.before.filter((r)=>r.kind===k).reduce((a,r)=>a+r.body,0);let bad=0;for(const k of Object.keys(b)){const o=b[k],n=f[k];for(const [m,v,lim,eq] of [["cls",n.clsMax,0.05],["lcp",n.lcpMedianMs,o.lcpMedianMs+150],["before",n.beforeFirstRun.bytes,o.beforeFirstRun.bytes+120000],["engine",body(n,"engine"),body(o,"engine"),1],["extension",body(n,"extension"),body(o,"extension"),1]]){const ok=eq?v===lim:v<=lim;bad+=!ok;console.log(k,m,v,ok?"ok":"FAIL",eq?"=":"<=",lim)}}process.exit(bad?1:0)' $B/metrics.json $F/metrics.json 2>&1 | tee $F/budget.txt
    ```
    It passes on exit 0 with every line `ok`. Per page (map, f3, playground) and width (1280, 375):
    - CLS ≤ 0.05;
    - LCP median ≤ the Baseline's + 150 ms;
    - bytes before the first run ≤ the Baseline's + 120,000;
    - the engine's and extension's body bytes equal the Baseline's (they load as today).

    Checkpoints run the same command with `$S/runs/gate-<n>/metrics.json` in place of `$F/metrics.json`.
11. **V11** the release smoke's dry run (its config's local mode), so the live smoke, QA rows on the origin included, passes before the merge. It is one call:
    ```sh
    <prelude> mkdir -p $F/release-dry && ( CRITWIRE_DIST=$PWD/dist CRITWIRE_FIXTURES=$PWD/e2e/fixtures E2E_ARTIFACTS=$F/release-dry caddy run --config e2e/Caddyfile --adapter caddyfile >/dev/null 2>&1 & C=$!; curl -sf --retry 30 --retry-connrefused --retry-delay 1 -o /dev/null http://127.0.0.1:3100/; RELEASE_ORIGIN=http://127.0.0.1:3100 E2E_ARTIFACTS=$F/release-dry pnpm exec playwright test -c playwright.release.config.ts; R=$?; kill $C; exit $R ) 2>&1 | tee $F/V11.log
    ```
    It passes on exit 0.
12. **V12** the plans' logs and the tours:
    - one `## Content changes` line per applied item, across both plans, counted per track;
    - every guide named in code or Decisions is listed under `## Guides used` (both plans), with its quote;
    - `plans/tours/learn/` holds the 16 tour files. This prints nothing:
      ```sh
      diff <(LC_ALL=C ls plans/tours/learn) <(for g in 2-shared 3-foundations 4-database-architecture 5-gis-in-sql 6-spatial-statistics 7-etl 8-power-bi 9-capstone; do echo $g.md; echo $g-answers.md; done | LC_ALL=C sort)
      ```
    - each handoff item about this mission that was `Status: done` is closed with a **Picked up:** line and has its Decisions line. `grep -n '^Status: done' /srv/critter-ai/handoff/critwire.md` shows none about it.

Then the Log line, with each V's result. Commit (`S31: …` in S31, `Verification: …` in the final unit) and push. The final unit's Summary takes its numbers from that unit's run: test and e2e counts; metrics before and after (`$B/metrics.json`, `$F/metrics.json`); the hash diff; content changes per track.

## Clarity reads

### Foundations (f1–f4)

Read at 1280 light on :4310 as an adult new to SQL (setup done; each lesson's prerequisites only). Fixes are the module HTML as it should read (`site/learn/modules/<id>.html`). None rewords a `e2e/qa-fixes.ts` `has` (Q15, Q40, Q78, RL3–RL5 untouched), touches f3's `COPY_LINE` or adds native/introduced/range words, and none changes `curriculum.json`.

- **F-1** · f1 Concept · "Its clauses run in a fixed order, whatever order you write them in" · other (reads as "write them in any order"; "clause" undefined) · Replace that sentence's opening, up to the colon, with: `It is built from clauses, each a keyword and what follows it. You write them in one order, <code>SELECT … FROM … WHERE … ORDER BY … LIMIT</code>, but they run in another:` (the list after the colon stays). · **accepted**.
- **F-2** · f1 Concept → Exercise · "Which animals are missing at least one of them?" · step jump (`f1-ex` needs `OR`; the lesson never teaches `AND`/`OR`/`NOT`, only the skip's answer uses `OR`) · Add a new paragraph between Concept's first and second paragraphs: `<p>A condition can combine tests: <code>AND</code> is true when both are, <code>OR</code> when at least one is, and <code>NOT</code> turns true into false and false into true.` (F-3's sentence completes it). · **accepted** (prose; `f1-ex` and its result are right, so no block change).
- **F-3** · f1 Concept · "and NOT LIKE 'CC%' silently drops the rows whose license is NULL" · undefined term (`LIKE`, `%`) · End F-2's new paragraph with: ` <code>LIKE</code> compares text with a pattern in which <code>%</code> stands for any run of characters, even none: <code>photo_license LIKE 'CC%'</code> is true for every license that starts with CC.</p>` · **accepted**.
- **F-4** · f1 Worked example · "-- show: cards" (first line of `f1-no-photo`) · undefined term (comments; why the result is cards) · Replace `Which animals have no photo? <code>photo_url</code> is <code>NULL</code> where critwire has none:` with `Which animals have no photo? <code>photo_url</code> is <code>NULL</code> where critwire has none. The query's first line is a comment: SQL ignores everything after <code>--</code> on a line, and this page reads <code>-- show: cards</code> as "draw each row as a card" (the Table tab shows the plain rows):` · **accepted** (Cards and Table tabs checked on the page).
- **F-5** · f1 Lab step 1 · "the view species_taxonomy has one row per species" · undefined term (view) · After `…with its class, order, family and genus.` insert ` A view is a stored query you read like a table (<a href="/learn/schema/#species_taxonomy">the Schema page</a> says how this one is built).` · **accepted** (anchor exists on /learn/schema/).
- **F-6** · f1 Lab step 3 · "LIMIT takes a page and OFFSET skips the pages before it" · other (`OFFSET` counts rows, not pages) · Replace the step's sentence with `A page shows a few rows at a time. <code>LIMIT 5</code> keeps five rows and <code>OFFSET 5</code> first skips five rows (rows, not pages), so together they give the second page of five, rows 6 to 10:` · **accepted** (5 and 6–10: `f1-page`'s code, its 5-row result, the page's Result).
- **F-7** · f1 Exercise · "critwire links each animal to other catalogues through outside ids" · undefined term (GBIF: first use in the lessons, never expanded in Learn) · After that sentence's `…<code>wikidata_id</code>).` add ` GBIF, the Global Biodiversity Information Facility, pools species records from museums, surveys and observers' apps; the lab's records come from it.` · **accepted** (f2–f4 then covered by prerequisite).
- **F-8** · f1 Check · "Your rows must equal the answer's, column by column, in any row order." · exercise success unclear (whether column names must match; `check.ts` ignores them) · After that sentence add ` Column names don't count; the order of the columns does.` · **accepted** (f1 only; f2–f4 covered by prerequisite).
- **F-9** · f2 Concept · "count(year) counts the rows where year isn't NULL" · step jump (`year`, `dataset_key` used before the table is introduced; "dataset" never defined) · Move the paragraph starting `The table is <code>occurrences</code>` to the top of Concept and end it with ` Each record also names its dataset (<code>dataset_key</code>): the collection a museum, a survey or an app published it in; the table <code>datasets</code> gives each one's title and publisher.` · **accepted**.
- **F-10** · f2 Concept · "a person's observation, a camera trap or GPS collar (MACHINE_OBSERVATION), a museum specimen" · undefined term (6 of `f2-basis`'s 7 values unnamed; the Result and exercise lean on them) · Replace that list with `a person's observation (<code>HUMAN_OBSERVATION</code>), a camera trap or GPS collar (<code>MACHINE_OBSERVATION</code>), a museum specimen (<code>PRESERVED_SPECIMEN</code>), a tissue or DNA sample (<code>MATERIAL_SAMPLE</code>), a specimen cited in a publication (<code>MATERIAL_CITATION</code>), or, when the publisher didn't say which, <code>OBSERVATION</code> or <code>OCCURRENCE</code>.` · **accepted**.
- **F-11** · f2 Worked example · "A record with no year falls in no period" · step jump (`count(*) - count(year)` and `BETWEEN` unexplained; the skip and exercise both need "no year") · Replace the paragraph before `f2-periods` with `Both at once: one row per basis of record, one column per period, each a <code>sum</code> of a <code>CASE</code> that is 1 for the rows in that period (<code>BETWEEN 1900 AND 1999</code> includes both ends). A record with no year falls in no period, so it gets a column of its own: <code>count(*) - count(year)</code>, every row less the rows that have a year.` · **accepted** (years from the block's own code).
- **F-12** · f2 Result · "Every dataset in datasets contributed at least one record" · missing why · Replace that sentence with `Every dataset in <code>datasets</code> contributed at least one record: the records name 400 different datasets, as many as <code>datasets</code> has rows (<a href="/learn/setup/">Set up your tools</a> counts them). Only two licenses remain, because the sample keeps only CC0 1.0 and CC BY 4.0 records.` · **accepted** (400, 2: `f2-distinct`; 400 rows: `setup-counts`).
- **F-13** · f2 Concept → Exercise (also f2 and f4 "Already know this?") · "or inside sum to count only some rows" · **block** · `f2-ex`, `f2-skip`, `f4-skip`: Check rejects correct answers ("Some rows differ from the answer.") when a count column is a `sum` on one side and a `count` on the other. `engine.ts` `cell` hands a DECIMAL (DuckDB's `sum` of integers is HUGEINT, sent as DECIMAL) over as text (`decimalText`), and `check.ts` `cellEq` never equals text with a BigInt. Seen on :4310: `f2-ex` with `sum(CASE WHEN year IS NULL THEN 1 ELSE 0 END)`, as Concept teaches, fails; with `::BIGINT` or `count(*) FILTER (WHERE year IS NULL)` it passes. `f2-skip` with `FILTER` (Dialects calls it the short form) fails. `f4-skip` with dated records as `count(year)` (f2's tool) fails; `::HUGEINT` passes. Fix (no block, result or 004 change): `checkResult` compares a column both results mark numeric (`Result.numeric`) by value, a DECIMAL's text taken as BigInt when integral, else Number, before `cellEq`. List the failure cases in `scripts/learn/exercise.test.ts` first: sum against count both ways; scaled DECIMAL against DOUBLE; VARCHAR `'175'` still unequal to 175. learn-browser's fixed wrong answers must still fail. It likely reaches other tracks' browser exercises too.
- **F-14** · f3 Concept · "aliases (species AS s) keep the column names short and unambiguous" · undefined term (`s.id` dot notation) · After `unambiguous` insert `: <code>s.id</code> is the <code>id</code> column of the table named <code>s</code>, which matters when both tables have an <code>id</code>` · **accepted**.
- **F-15** · f3 Concept (many-to-many) · "an animal is recorded in many countries, a country holds many animals" · other (records, never range: "holds" says where animals live) · Replace the parenthesis with `(an animal has records in many countries, a country has records of many animals)` · **accepted**.
- **F-16** · f3 Concept → Exercise · "Write it with NOT EXISTS." · step jump (no block shows `NOT EXISTS` or a subquery that reads the outer row; f4 defines that later) · In the anti-join bullet, after `…WHERE &lt;match&gt;)</code>.` insert ` In the second form the inner query refers to the outer row, so it runs, in effect, once per outer row: <code>NOT EXISTS (SELECT 1 FROM occurrences AS o WHERE o.species_id = s.id)</code> is true for a species that no record names. It selects <code>1</code> because only whether a row exists counts.` · **accepted**.
- **F-17** · f3 Lab step 5 · "GROUP BY west, south" (`f3-bins`) · missing why (f2 taught that `SELECT` runs after `GROUP BY`) · End the step's paragraph with ` <code>GROUP BY west, south</code> uses two names from <code>SELECT</code>, which runs later: PostgreSQL and DuckDB allow that, SQL Server doesn't (Dialects).` · **accepted**.
- **F-18** · f3 Concept · "the line species ||--o{ occurrences reads" · other (quotes the ERD's Mermaid text, but the Schema page shows a drawing) · Show the species–occurrences–countries part of the drawn ERD on f3 as a `{{diagram:}}`. · **dropped for later** (a new diagram is a design change the Orca design didn't approve; ERD and its line ends are already defined on the linked Schema page).
- **F-19** · f4 Worked example · "Three steps, one CTE each" · other (`f4-top-dataset` has two CTEs and a main query) · Replace `Three steps, one CTE each: count records per species and dataset; put each species' total and a place on every row; keep place 1 and join the dataset's title.` with `Three steps: count records per species and dataset (the CTE <code>per_dataset</code>); put each species' total and a place on every row (the CTE <code>ranked</code>); then the main query keeps place 1 and joins the dataset's title.` · **accepted**.
- **F-20** · f4 Lab step 1 · "A subquery in FROM counts per species; a scalar subquery in HAVING" · step jump (the prose reads as two subqueries side by side; in `f4-above-average` one is inside the other) · Replace the step's second sentence with `The scalar subquery in <code>HAVING</code> gives that average: inside it, a subquery in <code>FROM</code> counts records per species, and <code>avg</code> averages those counts. The outer query counts per species again and keeps the counts above it.` · **accepted**.
- **F-21** · f4 Lab step 3 · "sum(count(*)) OVER (), a window over every row, is the total." · missing why (an aggregate inside a window aggregate) · Replace that sentence with `<code>count(*)</code> is each year's records, from <code>GROUP BY</code>; <code>sum(count(*)) OVER ()</code> adds those counts over a window of every row (empty brackets: no partition, no order), so it is the total of all the years since 2000.` · **accepted**.
- **F-22** · f4 Lab step 4 · "ROWS UNBOUNDED PRECEDING makes the frame" · undefined term (frame) and missing why (the `NULL` in 2010's `change`) · Replace `<code>ROWS UNBOUNDED PRECEDING</code> makes the frame "every row up to this one"; it matters only when the order has ties, but saying it is clearer.` with `A window's frame is the part of it the function reads at each row; <code>ROWS UNBOUNDED PRECEDING</code> makes it "every row up to this one". Without it, rows that tie in the window's order would all get the total up to the last of them; here each year is one row, so nothing changes, but saying it is clearer. 2010 has no row before it, so its <code>change</code> is <code>NULL</code>.` · **accepted** (2010, `NULL`: `f4-running`).
- **F-23** · f4 Lab step 4 · "A calendar of years, left-joined (f3), fills such gaps." · other (says what, not how) · A block building the calendar (`range(2010, 2024)` left-joined to the Devil's counts). · **dropped for later** (a new block is a better example; blocks change only for real errors).

Totals: 23 items — 20 accepted, 2 dropped (2 for later), 1 block, 0 design.
Ran all 31 browser blocks of f1–f4 (6, 7, 13, 5) at 1280 light: each on-page result renders byte for byte as its `e2e/__snapshots__/<id>.txt`, sha256 included (f1–f4 have no `checked/` results). All 9 exercise and skip checks pass with their own answers. Newcomer variants are in F-13 (scripts and `results.json`: `/srv/critter-ai/agent-state/missions/critwire-learn-finish/s10/`).

### Database architecture (d1–d6)

Read at 1280 light on :4310 as an adult who has done Foundations and setup, each lesson with only its own prerequisites (d1: f4; d2, d3: d1; d4: d3; d5: d4; d6: d2, d4). Fixes are the module HTML as it should read (`site/learn/modules/<id>.html`). The `e2e/qa-fixes.ts` `has` strings on d1–d6 (Q16–Q25, Q54, Q76, Q79, RL12–RL15) are left alone: no fix rewrites the text they hold. No fix touches d2's `COPY_LINE` or adds native, introduced or range words (d2's fixes avoid the word "range"), and none changes `curriculum.json`. Every number in a fix is in its page's recorded results. Only D-7 touches blocks (d1's three Check inserts; their recorded results don't change). No fix touches d6's star blocks, which p2–p4 replay, so no `--module p2|p3|p4` run is needed for this track. The PostgreSQL facts behind D-14, D-16 and D-24 were checked as `critwire_lab` in `critwire_dev`, each in a rolled-back transaction.

- **D-1** · d1 Concept · "let the database refuse what breaks the rules" (lead; "constraint" is never defined) · undefined term · At the end of Concept's first paragraph, after `…picks out exactly one row.`, add ` A key is one kind of <strong>constraint</strong>: a rule declared with a table, which the database checks on every change that could break it, refusing that change.` · **accepted**.
- **D-2** · d1 Worked example · "These four animals' GBIF ids are synonyms in GBIF's backbone" · undefined term (backbone) · Replace `synonyms in GBIF's backbone: GBIF files` with `synonyms in GBIF's backbone, the taxonomy GBIF matches every record's name against: GBIF files` · **accepted**.
- **D-3** · d1 Lab step 7 · "give species a rank column that can only say genus" · missing why (`DEFAULT 'genus'` in `d1-rank-fk`: how a new `NOT NULL` column fills rows already there; step 9's error says "updated to DEFAULT") · Replace `a rank column that can only say <code>genus</code>, and point the pair at the pair.` with `a rank column that can only say <code>genus</code> (<code>DEFAULT 'genus'</code> is the value a row gets when none is given, so the rows already there get it too), and point the pair at the pair.` · **accepted**.
- **D-4** · d1 Lab step 7 · "No trigger is needed." · undefined term (trigger) · Replace with `No trigger, a function of your own that the database runs on every write, is needed.` · **accepted**.
- **D-5** · d1 Lab step 8 · "'occurrences'::regclass turns a table's name into the id they use" · undefined term (`::`, first cast in the course; d3–d6 use `::bigint`, `::text::text[]`, `xmin::text`) · Replace `<code>'occurrences'::regclass</code> turns` with `<code>::</code> converts a value to another type, so <code>'occurrences'::regclass</code> turns` (Q18's `has`, earlier in the sentence, stays). · **accepted**.
- **D-6** · d1 Exercise · "a surrogate photo_id" · step jump (the step before is PostgreSQL's identity column; in the browser `photo_id INTEGER GENERATED ALWAYS AS IDENTITY` fails with `{"exception_type":"Not implemented","exception_message":"Constraint not implemented!"}`; "numbered by species id" doesn't say how) · Replace `(<code>photo_url</code>, <code>photo_license</code>, <code>photo_credit</code>, numbered by species id), and count the photos, the animals and the licenses.` with `(<code>photo_url</code>, <code>photo_license</code>, <code>photo_credit</code>), and count the photos, the animals and the licenses. Number the photos yourself, in species id order: DuckDB, the browser's engine, has no identity columns (Dialects), so <code>GENERATED ALWAYS AS IDENTITY</code> fails here with "Constraint not implemented".` · **accepted** (photo id = species id and a `SEQUENCE` default both pass, seen on :4310).
- **D-7** · d1 Exercise → Check · "each must fail with the error named (unique, foreign key, CHECK)" · **block** · `d1-ex-same-url`, `d1-ex-no-species`, `d1-ex-license`: Check rejects a correct table. The three probes `INSERT INTO species_photos` without a column list, so their values land by position. A table with the five asked-for columns and constraints, declared in another order, fails. Seen on :4310 with `credit` before `license`, and with `url` after `license`: "d1-ex-same-url should fail after your answer with "PRIMARY KEY or UNIQUE constraint violation", but it failed with: … CHECK constraint failed on table species_photos". Fix, the 004 way: each probe becomes `INSERT INTO species_photos (photo_id, species_id, url, license, credit)` + its `SELECT`/`VALUES` as now. Run on :4310 after the reference answer, the three named-column probes render byte for byte as their snapshots, so no result or snapshot changes. On the reordered table they fail with the error each expects. With it, in Check, after `whatever you named your constraints.` add ` The inserts name the columns, so use the names above, in any order.`
- **D-8** · d2 Worked example · ""range".countriesWithOpenRecords reaches into the record" · missing why (first double-quoted name in the course; single quotes so far meant text) · After `reaches into the record` insert ` (double quotes mark a name, as single quotes mark a text; they keep this one apart from an SQL keyword spelled the same)` · **accepted** (DuckDB reads it unquoted too, so the fix says "keep apart", not "must").
- **D-9** · d2 Worked example · "Here is the jaguar's record, its countries one list in one cell" · other (records, never range: "its countries" reads as where the jaguar lives; `d2-unnest` lists `US`) · Replace with `Here is the jaguar's record; the countries with open records of it are one list in one cell:` · **accepted**.
- **D-10** · d2 Lab step 2 · "(The sample's license is the stricter of the two.)" · other (two what? "the sample's license" reads as one license for the whole sample) · Replace with `(In the sample, <code>occurrences.license</code> is the stricter of a record's own license and its dataset's, as <a href="/learn/data/">the lab data page</a> says; for these four it is the record's CC BY 4.0.)` · **accepted** (4, CC BY 4.0: `d2-license-differs`).
- **D-11** · d2 Exercise · "r_records (id, species_id, dataset_key, license)" · step jump (no type given; `id INTEGER`, as d1's exercise used, fails: "Conversion Error: Type INT64 with value 2147661861 can't be cast … INT32"; `BIGINT` never shown before d2) · After `foreign keys to the other two.` add ` Give <code>id</code> the type <code>BIGINT</code>, a whole number with room for GBIF's record ids, some of which are too large for <code>INTEGER</code>.` · **accepted**.
- **D-12** · d2 Exercise · "count each table's rows, and the rows that joining the three back loses or adds" · exercise success unclear (a row per table gets "Your result has 2 columns; the answer has 5.") · Replace `(both should be 0).</p>` with `(both should be 0): five counts in one row, in that order.</p>` · **accepted**.
- **D-13** · d3 Concept (`EXPLAIN` bullet) · "so wrap it in BEGIN … ROLLBACK" · undefined term (transaction, BEGIN/ROLLBACK: d4 comes after d3; the paragraph after the diagram and the worked example lean on it) · Replace `so wrap it in <code>BEGIN</code> … <code>ROLLBACK</code>.</li>` with `so wrap it in <code>BEGIN</code> … <code>ROLLBACK</code>: the statements between them are one transaction, and <code>ROLLBACK</code> undoes all of it, indexes and statistics included (<a href="/learn/database-architecture/transactions/">Transactions, d4</a>).</li>` · **accepted**.
- **D-14** · d3 Lab step 10 · "most_common_vals::text::text[]" (`d3-mcv`) · missing why (a cast twice over) · After `…with the default sample they would be close.` add ` <code>most_common_vals</code> has a type of its own that <code>unnest</code> can't open, so the query turns it into text and back into a list of text; <code>unnest</code> of two lists, in <code>FROM</code>, pairs them item by item.` · **accepted** (PostgreSQL 16: plain `unnest(most_common_vals)` fails, "cannot determine element type of "anyarray" argument").
- **D-15** · d3 Lab step 16 · "PostgreSQL counts ten rows per page in its actual rows" · other (that line is cut off in `d3-brin`'s result; `lossy`, against Concept's `exact`, is undefined) · Replace `A BRIN index returns page ranges, not rows; PostgreSQL counts ten rows per page in its <code>actual rows</code>.` with `A BRIN index returns page ranges, not rows, so its Bitmap Index Scan's <code>actual rows</code> (that line is cut short above) is a stand-in, ten per page, and <code>Heap Blocks</code> says <code>lossy</code>: the pages are known but not which of their rows match, so every row on them is rechecked (<code>Rows Removed by Index Recheck: 26264</code>).` · **accepted** (26264: `d3-brin`).
- **D-16** · d3 Check · "An index on (species_id) alone, or on (year, species_id), still needs the Sort." · exercise success unclear (the likeliest wrong answer, lab step 7's `(species_id, year)`, isn't named, and its plan shows an undefined `Incremental Sort`) · Replace that sentence with `An index on <code>(species_id)</code> alone still needs the <code>Sort</code>. Lab step 7's <code>(species_id, year)</code>, or <code>(year, species_id)</code>, comes close: the years arrive in order but the ids inside each year don't, so the plan shows an <code>Incremental Sort</code>, which sorts each year's rows, and reads more than twenty rows.` · **accepted** (both plans checked on PostgreSQL 16 after `d3-analyze`: `Incremental Sort`, `Presorted Key: year`).
- **D-17** · d4 Concept (Atomicity) · "(DDL is transactional)" · undefined term · Replace with `(DDL, the statements that create, change and drop tables and other objects, is transactional)` · **accepted**.
- **D-18** · d4 Lab step 5 · "each after pg-session" · undefined term (a setup block id, unlinked; a second window starts without the search path) · Replace `each after <code>pg-session</code>;` with `each after <a href="/learn/setup/#q-pg-session"><code>pg-session</code></a>, the setup page's <code>SET search_path</code> line, since a new window starts without it;` · **accepted** (`#q-pg-session` exists on /learn/setup/).
- **D-19** · d4 Lab step 5 · "the result lists what each SELECT returned, by window and statement number" · other (numbers count both windows: `d4-wait`'s `B | 7`, while B types five statements) · Replace `by window and statement number.` with `by window and statement number, counting every statement of the block, both windows together.` · **accepted** (`d4-wait` B 4 and 7, `d4-isolation` A 2 and 4).
- **D-20** · d4 Exercise → Check · "write one statement … run it twice" · exercise success unclear (the answer logs `run` 1 then 2 by hand; the same text twice fails on the log's key) · Replace `run it twice, and show the log.` with `run it twice, as run 1 and run 2, and show the log.`, and in Check `the same statement again for run 2.` with `the same statement again, with 2 for its run number.` · **accepted**.
- **D-21** · d5 Lab step 1 · "read from its ACLs" · undefined term · Replace `read from its ACLs:` with `read from its access control lists (ACLs, each object's record of who was granted what):` · **accepted**.
- **D-22** · d5 Check · "rolname LIKE 'learn\_%'" · undefined term (f1 taught `%` only; `_` and `\_` new) · After `LIKE 'learn\_%'</code> is 0` insert ` (in <code>LIKE</code>, <code>_</code> stands for any one character and <code>\_</code> for an underscore)` · **accepted**.
- **D-23** · d6 Worked example (`dim_year`) · "year - year % 10" (`d6-star-dim-year`) · undefined term (f1 taught `%` as a `LIKE` wildcard; the exercise needs the decade) · After `…the same unknown-member rule.` add ` Its <code>decade</code> is <code>year - year % 10</code>: outside a <code>LIKE</code> pattern, <code>%</code> gives the remainder of a division, so 2026's decade is 2020.` · **accepted** (2026: `d6-star-dim-year`'s `last_year`).
- **D-24** · d6 Worked example (`fact_country_habitat`) · "in PostgreSQL a decimal can't be infinite while NaN fails the upper bound" · missing why (`DECIMAL(12, 2)` undefined; why a bound at all) · Replace from `The <code>CHECK</code> keeps an area` to `fails the upper bound.` with `<code>DECIMAL(12, 2)</code> holds exact numbers of up to 12 digits, 2 of them after the point. The <code>CHECK</code> keeps an area at least 0 and at most the largest such number. That upper bound refuses <code>NaN</code> ("not a number"), which a PostgreSQL decimal can hold and sorts above every number; infinity can't be stored in that type at all. The same text runs in DuckDB, which writes the published star and can't compare a decimal with <code>'Infinity'</code>, so the check names neither.` · **accepted** (PostgreSQL 16: `'NaN'::numeric(12,2) <= 9999999999.99` is false; `'Infinity'::numeric(12,2)` fails "cannot hold an infinite value").
- **D-25** · d6 Lab step 5 · "Darwin Core's eventDate and dateIdentified" · undefined term (first use in the course) · Replace `(Darwin Core's <code>eventDate</code> and <code>dateIdentified</code>)` with `(in Darwin Core, the standard set of record fields GBIF's data follow, <code>eventDate</code> and <code>dateIdentified</code>)` · **accepted**.
- **D-26** · d6 Exercise · "labelled like 1990s" · step jump (`||` is in no block of d6's prerequisites; the answer needs it) · Replace `labelled like <code>1990s</code>, plus an unknown member)` with `labelled like <code>1990s</code>, plus an unknown member; <code>||</code> joins two texts, so <code>CAST(1990 AS VARCHAR) || 's'</code> is <code>'1990s'</code>)` · **accepted**.
- **D-27** · d6 Exercise · "prove it reconciles … and say how many are in the unknown decade" · exercise success unclear (the fact's row count is asked only in Check; a two-column answer gets "Your result has 2 columns; the answer has 4.", and counting the unknown decade's fact rows, not records, gets "Some rows differ") · Replace `Then prove it reconciles: its records must add up to the records in <code>occurrences</code>, and say how many are in the unknown decade.` with `Then prove it reconciles, in one row of four columns: the fact's rows, the records they add up to, whether that equals the records in <code>occurrences</code> (<code>true</code> or <code>false</code>), and the records in the unknown decade.` · **accepted** (a `BIGINT` measure and `floor(year / 10) * 10` both pass, seen on :4310).
- **D-28** · d3 Lab step 9, d5 Lab step 1 · "The other trues come from PUBLIC: USAGE on public and every function." · other (a PostGIS result shows five rows, each line cut at 60 characters, and the prose reads past the cut: `d5-privileges` hides 8 of its 13 rows; `year`'s 0.62 is `d3-stats`' hidden sixth row; D-15's line) · Record and show the rows the prose reads (learn:check's `checked/` format and the renderer). · **dropped for later** (a design change the Orca design didn't approve; no correctness, accessibility or budget check fails, and the prose states the facts).

Totals: 28 items — 26 accepted, 1 dropped (1 for later), 1 block, 0 design.
Ran all 30 browser blocks of d1–d6 at 1280 light (d1 13, d2 15, d6 2; d3–d5 have none): each on-page result renders byte for byte as its `e2e/__snapshots__/<id>.txt`, sha256 included. Read the 71 recorded PostGIS results the lessons show (d1 9, d3 24, d4 16, d5 6, d6 16; `d5-database` is untested and has none). The 3 browser exercise checks pass with their own answers: `d1-ex` with its 3 probes, `d2-ex` with its probe, and `d6-ex`. d3–d5's exercises are PostGIS, with recorded answers and no on-page Check. Newcomer variants are in D-6, D-7, D-11, D-12, D-16 and D-27. No browser variant hit F-13's sum-versus-count bug (a `BIGINT` measure passes `d6-ex`). Scripts and outputs (`results.json`, `variants.json`, `probes.json`, `exercises.json`): `/srv/critter-ai/agent-state/missions/critwire-learn-finish/s13/`.

### GIS in SQL (g1–g7)

Read at 1280 light on :4310 as an adult who has done Foundations and setup, each lesson with only its own prerequisites (g1: f4; g2: g1; g3: g2; g4: g3; g5: g3, d3; g6: g4; g7: g6): only g5 may lean on Database architecture, and g5 is on neither g6's nor g7's path. Fixes are the module HTML as it should read (`site/learn/modules/<id>.html`). The `e2e/qa-fixes.ts` `has` strings on g1–g7 (Q26–Q37, Q76, Q80) are left alone: no fix rewrites the text they hold or brings back a `not` (all 40 edits applied to copies of the sources keep the 14 strings in the sources; `simulate.py`). No fix adds native, introduced or range words (G-20 keeps the appendix's one "range"), links a page that isn't built, or changes `curriculum.json`; every number in a fix is in its page's recorded results (G-17's are the scale's own name). Only G-24 touches a block: `g5-ex`'s plan list, not its SQL or recorded result. All nine g7 blocks say `-- needs: raster`, and none comes near 20 s as `critwire_lab` (below), so none needs restructuring.

- **G-1** · g1 Concept · "the model of the Earth's shape (an ellipsoid, and a datum that fixes it" · undefined term (ellipsoid; every g lesson then measures "on the ellipsoid") · Replace `(an ellipsoid, and a datum that fixes it to the planet)` with `(an ellipsoid, a sphere slightly flattened at the poles, and a datum that fixes it to the planet)` · **accepted**.
- **G-2** · g1 Concept (Projected) · "more so away from its two standard parallels, 18° S and 36° S" · undefined term · Replace `more so away from its two standard parallels, 18° S and 36° S.` with `more so away from its two standard parallels, 18° S and 36° S, the two latitudes along which it keeps lengths exact.` · **accepted** (Lab step 4's "Outside its standard parallels" then reads).
- **G-3** · g1 Concept (geography), Worked example · "geom::geography casts." · undefined term and missing why (`::` is new on g1's path: f1–f4 never cast and d1 isn't a prerequisite; every g1 block rounds through `::numeric`) · Replace `<code>geom::geography</code> casts.` with `<code>geom::geography</code> casts a geometry to it (<code>::</code> converts a value to another type).`; after the Worked example's `close enough to pick a latitude.)` add ` The blocks round through <code>::numeric</code>: PostgreSQL's <code>round(x, digits)</code> takes only its exact <code>numeric</code> type, not the floating-point numbers that <code>ST_Area</code>, <code>ST_Y</code> and <code>cos</code> return.` · **accepted** (PostgreSQL 16 as `critwire_lab`: `round(double precision, integer)` does not exist).
- **G-4** · g1 Concept (geography) · "A local projected system (an Albers or UTM zone)" · undefined term (UTM; g4's buffer bullet uses it again) · Replace `(an Albers or UTM zone)` with `(an Albers, or a UTM zone: Universal Transverse Mercator cuts the globe into narrow north–south strips, each with a projection of its own)` · **accepted**.
- **G-5** · g1 Concept (How to look) · "srtext in WKT, proj4text in PROJ's short form" · undefined term (WKT, defined only in g2; PROJ) · Replace `(<code>srtext</code> in WKT, <code>proj4text</code> in PROJ's short form)` with `(<code>srtext</code> in WKT, well-known text, a standard text form that <a href="/learn/gis-in-sql/load-validate/">g2</a> also uses for shapes; <code>proj4text</code> in the short form of PROJ, the library <code>ST_Transform</code> converts coordinates with)` · **accepted**.
- **G-6** · g1 Worked example · "1 ÷ cos² of its centroid's latitude" · undefined term (centroid) · Replace `1 ÷ cos² of its centroid's latitude:</p>` with `1 ÷ cos² of its centroid's latitude (a shape's centroid is the point at the centre of its area):</p>` · **accepted**.
- **G-7** · g1 Lab step 2 · "Which system each lab shape is in:" · undefined term (the four tables appear with no word on what they hold; g2 says "an admin-1 area" and "RESOLVE ecoregions", g4 cuts Costa Rica by ecoregions with a `biome` column; the data page names the sources but defines neither term) · Replace `<li><p>Which system each lab shape is in:</p>` with `<li><p>Which system each lab shape is in. <code>occurrences</code> holds the records' points; the outlines come from two open maps: countries (<code>country_shapes</code>) and admin-1 areas (<code>admin1_shapes</code>: a country's first level of division, its states or provinces) from Natural Earth, a public-domain world map, and <code>ecoregions</code> from RESOLVE's ecoregion map, which divides the land into regions each with its own mix of plants, animals and climate, grouped into biomes, broad types such as tropical moist forest:</p>` · **accepted** (Concept's mention links the data page; this is the tables' first showing).
- **G-8** · g1 Exercise · "show for each its southern and northern latitudes" · step jump (`ST_YMin` and `ST_YMax` appear only in Check; g1 reads `ST_Y` of points) · Replace `show for each its southern and northern latitudes,` with `show for each its southern and northern latitudes (<code>ST_YMin(geom)</code> and <code>ST_YMax(geom)</code>, the south and north edges of its bounding box, f3),` · **accepted**.
- **G-9** · g2 Concept (WKT) · "from the OGC's Simple Features standard" · undefined term · Replace `from the OGC's Simple Features standard` with `from the Simple Features standard of the OGC (Open Geospatial Consortium, a body that publishes open GIS standards)` · **accepted**.
- **G-10** · g2 Concept (The loader) · "carries each shape as WKB written out in base64 text" · undefined term (base64 is explained only in Lab step 2) · Replace `carries each shape as WKB written out in base64 text,` with `carries each shape as WKB written out in base64, which writes any bytes as letters, digits, <code>+</code> and <code>/</code> so that they fit in a text file,` · **accepted**.
- **G-11** · g2 Concept (Valid) · "which PostGIS checks with the GEOS library" · undefined term · Define GEOS here. · **dropped** (the prerequisite covers it: setup's version note calls GEOS "the geometry library under PostGIS").
- **G-12** · g2 Concept (Valid) → Lab step 3 · "no ring crosses itself" · step jump (the rule as written allows Goiás, whose "ring touches itself at a point", yet step 3 finds it invalid) · Replace `no ring crosses itself;` with `no ring crosses or touches itself;` · **accepted** (`g2-invalid`: `BRA-1294 | Ring Self-intersection`; Dialects' `ST_IsValid(geom, 1)` sentence agrees).
- **G-13** · g2 Concept (DE-9IM) · "where a's interior, boundary and exterior meet b's" · undefined term (g3's `ST_Contains` and g4's `ST_Touches` lean on "interior") · After `boundary and exterior meet b's` insert ` (a polygon's boundary is its rings, its interior the area inside them, its exterior everything else; a point is all interior, with no boundary)` · **accepted**.
- **G-14** · g2 Worked example · "so their signed areas cancel" · undefined term (the reason the bow-tie's area is 0) · Replace `so their signed areas cancel` with `so their signed areas (an area counts as positive when its ring runs one way round, negative when it runs the other) cancel` · **accepted** (Q28's text, later in the paragraph, untouched).
- **G-15** · g2 Lab step 4 · "a test the spatial index answers (Indexes, d3)" · step jump (no index on the lab tables is mentioned before, and d3 isn't on g2's path) · Replace `a test the spatial index answers (<a href="/learn/database-architecture/indexes/">Indexes, d3</a>),` with `a test that the lab file's index on each <code>geom</code> column answers without reading the shapes (<a href="/learn/database-architecture/indexes/">Indexes, d3</a>; <a href="/learn/gis-in-sql/spatial-index/">Spatial indexes, g5</a>),` · **accepted** (the loader builds a GiST index on each geometry column).
- **G-16** · g3 Concept (which table first) · "tested against the records its spatial index (Indexes, d3) finds inside its bounding box" · other (both "its" read as the outline's; the index is on the records) · Replace `tested against the records its spatial index (<a href="/learn/database-architecture/indexes/">Indexes, d3</a>) finds inside its bounding box.` with `tested against the records that the index on <code>occurrences.geom</code> finds inside the outline's bounding box (<a href="/learn/database-architecture/indexes/">Indexes, d3</a>; <a href="/learn/gis-in-sql/spatial-index/">Spatial indexes, g5</a>).` · **accepted** (Q80's "summarize per record", later in the bullet, untouched).
- **G-17** · g3 Concept (two sources) · "The outlines are Natural Earth's, simplified to 1:50m." · undefined term (1:50m; g3–g7 lean on it nine times, and g7's Check names 1:10m) · Replace that sentence with `The outlines are Natural Earth's, simplified to 1:50m: drawn for maps at a scale of 1 to 50 million, so a border or a coast can sit kilometres from where it is on the ground (Natural Earth's 1:10m is its more detailed scale).` · **accepted**.
- **G-18** · g3 Lab step 2 · "GROUP BY 1" (`g3-agree`; also `g5-coast`) · undefined term (f1–f4 group by names) · Replace `on the per-record summary:</p>` with `on the per-record summary. <code>GROUP BY 1</code> and <code>ORDER BY 1</code> refer to the first column of <code>SELECT</code>, the outcome, by its position:</p>` · **accepted**.
- **G-19** · g3 Lab step 3 · "string_agg(c.country_code, '+' ORDER BY c.country_code)" (`g3-disagree`, `g3-two-outlines`) · undefined term (step 4's `FR+GF` comes from it) · Replace `<li><p>Where they disagree, GBIF's code against the outline's:</p>` with `<li><p>Where they disagree, GBIF's code against the outline's. <code>string_agg(c.country_code, '+' ORDER BY c.country_code)</code> joins a group's codes into one text with <code>+</code> between them, so a record in two outlines shows both:</p>` · **accepted**.
- **G-20** · g3 Optional appendix · "IUCN's range maps may be downloaded with a free account" · undefined term (IUCN, first used on g's path here and again by g7's habitat classes; shapefile; SIS taxon id) · Replace `<p>IUCN's range maps may be downloaded` with `<p>The range maps of IUCN, the International Union for Conservation of Nature, may be downloaded`; `Load your shapefile into` with `Load your shapefile (a common GIS file format: a <code>.shp</code> file of shapes beside a <code>.dbf</code> file of fields) into`; and `the SIS taxon id in <code>iucn_id</code>)` with `the SIS taxon id, IUCN's number for the species, in <code>iucn_id</code>)` · **accepted** (keeps the paragraph's one "range" and adds none; Q29's text untouched).
- **G-21** · g3 Check · "and ROLLUP adds a total row" · undefined term (`GROUP BY ROLLUP` and `GROUPING` in `g3-ex`, then `g4-overlaps`, `g7-countries`, `g7-country`, `g7-ex`) · Replace `and <code>ROLLUP</code> adds a total row.` with `and <code>GROUP BY ROLLUP (country_code)</code> adds a total row, one more group holding every row, whose <code>country_code</code> is <code>NULL</code>; <code>GROUPING(country_code)</code> is 1 on that row, so the query names it <code>all</code> and sorts it last.` · **accepted**.
- **G-22** · g3 Check · "Without MATERIALIZED, PostgreSQL may inline the CTE" · undefined term (f4's Dialects only names it; g7 uses it in every windowed block) · Replace `Without <code>MATERIALIZED</code>, PostgreSQL may inline the CTE and work out` with `<code>MATERIALIZED</code> makes PostgreSQL run the CTE once and keep its rows. Without it, PostgreSQL may inline the CTE, copying its query into the one that reads it, and work out` · **accepted**.
- **G-23** · g4 Lab step 1 · "Had the pieces been a partition, the two would add up" · other (wrong term: g2's partition has no gaps, so there would be no gap to add; the layer without overlaps is a coverage) · Replace `Had the pieces been a partition, the two would add up to the outline exactly;` with `Had the pieces not overlapped (a coverage, g2), the two would add up to the outline exactly;` · **accepted**.
- **G-24** · g5 Exercise · "a line with Index Scan using occurrences_geography_idx" (`g5-ex`'s plan list) · **block** · `g5-ex`: the listed lines, which the page says a plan must show to pass, reject a correct answer. The list names the answer's index, but the Exercise never asks for that name, Concept writes `CREATE INDEX … USING gist ((geom::geography))`, and Check speaks of "an Index Scan on your index". Seen as `critwire_lab` in `critwire_dev` (rolled back): created as Concept writes it, with no name, the index is `occurrences_geom_idx1`, and its right plan (`Limit (actual rows=20 …)`, `Index Scan using occurrences_geom_idx1`, `Order By: ((geom)::geography <-> …`, no Sort) fails the list; so does any other name (`v_idx` on `geography(geom)` or on `(geom::geography)`, with the point as `ST_Point(…, 4326)::geography`, `ST_MakePoint(…)::geography` or from a CTE: each the same plan, and record 6004135264 16th). Fix, the 004 way: `-- plan: Index Scan using occurrences_geography_idx` becomes `-- plan: Index Scan using`; the `-- plan: Order By: ((geom)::geography <->` line already pins the geography index (the `geom` index's would read `(geom <->`, and no index gives a Seq Scan and a Sort, both refused). The SQL and recorded result don't change. Prose-only alternative, if the lead prefers no block change: after the Exercise's `no <code>Sort</code> and no <code>Seq Scan</code>.` add ` Name the index <code>occurrences_geography_idx</code>, as the answer does: unnamed, PostgreSQL calls it <code>occurrences_geom_idx1</code>.`
- **G-25** · g6 Concept (Cells at the coast) · "Count with ST_Contains: a record on the edge between two cells is then in neither" · missing why (g3 made `ST_Covers` the usual choice) · Replace `Count with <code>ST_Contains</code>: a record on the edge between two cells is then in neither, with <code>ST_Intersects</code> in both (<a href="/learn/gis-in-sql/spatial-join/">Spatial joins, g3</a>).` with `This module counts with <code>ST_Contains</code>, not g3's usual <code>ST_Covers</code>: a record on the edge between two cells is then in neither, where <code>ST_Covers</code> or <code>ST_Intersects</code> would put it in both and count it twice (<a href="/learn/gis-in-sql/spatial-join/">Spatial joins, g3</a>). Lab step 1 checks that no record is lost that way.` · **accepted** (`g6-records`: all 1,784 main-island records are in a cell at both sizes).
- **G-26** · g6 Worked example · "FROM island, ST_HexagonGrid(10000, ST_Transform(island.geom, 3577)) AS h" · step jump (a function that returns rows, in `FROM`, reading the row before it) · After `and the largest part is the main island.` insert ` <code>ST_HexagonGrid</code> returns rows, so it sits in <code>FROM</code> after <code>island</code> and reads <code>island.geom</code>, as <code>LATERAL</code> would (<a href="/learn/foundations/join/">Joins, f3</a>): <code>h.geom</code>, <code>h.i</code> and <code>h.j</code> are its columns.` · **accepted** (Q32's sentence, before it, untouched).
- **G-27** · g6 Lab step 3 · "the moved grid is drawn over the island moved back, then moved forward" · step jump (`ST_Translate` is never named) · Replace `so the moved grid is drawn over the island moved back, then moved forward:` with `so the block moves the island back by the shift with <code>ST_Translate(geom, dx, dy)</code>, which adds dx and dy to every coordinate, draws the grid over it, and moves each cell forward by the same shift:` · **accepted**.
- **G-28** · g7 Concept (A raster) · "sets the rest to nodata" · undefined term (nodata; also band, in `ST_Value(rast, band, point)`) · Replace `<strong>A raster</strong> is a grid of cells, each holding a number.` with `<strong>A raster</strong> is a grid of cells, each holding a number, or <strong>nodata</strong>, a value set aside to mean the cell has none. A raster can hold several grids of numbers over the same cells, its <strong>bands</strong>, numbered from 1; the habitat map has one.` · **accepted** (every `habitat_clips` tile has one band, seen as `critwire_lab`; the blocks read band 1).
- **G-29** · g7 Concept (A raster) · "GDAL drivers a server doesn't enable by default" · undefined term (GDAL; also raster2pgsql) · Replace `which needs two settings and GDAL drivers a server doesn't enable by default.` with `which needs two settings and drivers of GDAL (the library PostGIS reads raster files with; a driver reads one file format) that a server doesn't enable by default.`, and `(raster2pgsql's <code>-t 256x256</code>, or <code>ST_Tile</code>)` with `(cut by <code>raster2pgsql</code>, the raster loader that comes with PostGIS, with <code>-t 256x256</code>, or in SQL by <code>ST_Tile</code>)` · **accepted**.
- **G-30** · g7 Concept (The habitat map), Lab step 3 · "no cell is 100 m by 100 m except on the equator" · other (wrong: a cell is 0.000898° tall too, a little under 100 m at these latitudes, as the worked example measures, so no cell is 100 m square; and step 3's "0.978 of an equator cell" is 0.978 of a 100 m square, `ground_over_map`) · Replace `100 m at the equator, narrower east–west by cos φ away from it (<a href="/learn/gis-in-sql/crs/">Coordinate reference systems, g1</a>). It isn't Web Mercator, and no cell is 100 m by 100 m except on the equator.` with `100 m wide at the equator and narrower east–west by cos φ away from it (<a href="/learn/gis-in-sql/crs/">Coordinate reference systems, g1</a>), and, as the Earth is flattened, a little under 100 m tall at the clips' latitudes (99.4 m in the Costa Rica window, 99.8 m in Tasmania's: the worked example). It isn't Web Mercator, and no cell is 100 m by 100 m.`; in Lab step 3 replace `at 10° N a cell covers 0.978 of an equator cell (the worked example)` with `at 10° N a cell covers 0.978 of a 100 m square (the worked example's <code>ground_over_map</code>)` · **accepted** (99.4, 99.8 and 0.9779: `g7-latitude`; on WGS 84 an equator cell is 100.0 m wide and about 99.3 m tall, a figure the fix leaves out).
- **G-31** · g7 Concept (Two ways) · "the per mille of each 1 km cell it covers" · undefined term · Replace `(for each class, the per mille of each 1 km cell it covers)` with `(for each class, the share of each 1 km cell it covers, in thousandths: per mille)` · **accepted** (Q33's sentence, later in the bullet, untouched).
- **G-32** · g7 Data · "lets ST_Union mosaic tiles without resampling a cell" · undefined term (mosaic, resample) · Replace `That is what lets <code>ST_Union</code> mosaic tiles without resampling a cell.` with `That is what lets <code>ST_Union</code> mosaic tiles, joining them into one raster, without resampling a cell, that is, without working out values for a new grid.` · **accepted**.
- **G-33** · g7 Data · "Each windowed block names its window in win" · undefined term (`ST_MakeEnvelope`, in every windowed block and `g7-scale`) · Replace `Each windowed block names its window in <code>win</code> and builds it` with `Each windowed block names its window in <code>win</code>, as a rectangle (<code>ST_MakeEnvelope(west, south, east, north, srid)</code>), and builds it` · **accepted** (Q35's text, earlier in the paragraph, untouched).
- **G-34** · g7 Worked example · "one cell per row built from it" · undefined term (`generate_series` in `g7-latitude`) · Replace `one cell per row built from it,` with `one cell per row built from it (<code>generate_series(1, height)</code> returns the numbers 1 to the window's height, one row each),` · **accepted**.
- **G-35** · g7 Lab step 4 · "so DISTINCT ON keeps each record once" · undefined term (d4 defines it, and d4 isn't on g7's path) · Replace `so <code>DISTINCT ON</code> keeps each record once, on its highest-numbered tile:` with `so <code>DISTINCT ON (o.id)</code>, which keeps the first row of each <code>o.id</code> in the order of the query's <code>ORDER BY</code> (here <code>o.id, h.tile DESC</code>), keeps each record once, on its highest-numbered tile:` · **accepted**.
- **G-36** · g7 Lab step 4 · "the two maps agree; most records just aren't on the majority" · other (the result says the opposite: 344 of 625 and 1,225 of 1,991 records are on their cell's majority class, most of them; and two different 78s follow in consecutive sentences) · Replace from `Yet the 1 km class is the most common` to `isn't the 100 m majority,` with `Yet the 1 km class is the most common 100 m class in its cell for 617 and 1,921: the two maps agree, and a record whose classes differ is nearly always one that isn't on its cell's majority class. Only 344 of the 625 Costa Rican records and 1,225 of the 1,991 Tasmanian ones are; in Costa Rica, 78 sit on montane forest in 1 km cells that are mostly arable land. Of the 78 records over both clips (8 and 70) whose 1 km class isn't the 100 m majority,` · **accepted** (`g7-scale`: 625, 1,991, 617, 1,921, 344, 1,225; 8 = 625 − 617, 70 = 1,991 − 1,921).
- **G-37** · g7 Check · "found the same pattern, larger: marine classes +12.5 % and +13.9 %" · other (this window's marine classes come out smaller by method 3, 900 at −1.2 % and 909 at −1.1 %, so "the same pattern" reads as a contradiction; the pattern is which classes differ) · Replace `found the same pattern, larger:` with `found the same pattern, the coastal classes differing most, but larger, with method 3 above method 1:` · **accepted** (the fix adds no number; −1.2 and −1.1 are `g7-ex` rows the page cuts, seen in its full result).
- **G-38** · g1 Worked example and Result, g2 Lab step 3, g4 Worked example, g7 Lab step 6 and Check · "from 1.13 for the Northern Territory to Tasmania's 1.81" · other (the prose reads rows the shown result cuts: `g1-area` shows 5 of 9 rows, `g2-invalid` 5 of 11 (ecoregion 811's 481 to 477 parts), `g4-ecoregions` 5 of 7 (the two mangrove ecoregions), `g7-country` 5 of 35 (coral reef, rivers), `g7-ex` 5 of 13 (intertidal, urban, marine)) · Show the rows the prose reads. · **dropped for later** (the same design change as D-28, already in handoff H14; no correctness, accessibility or budget check fails, and g7's numbers match its full results).

Totals: 38 items — 35 accepted, 2 dropped (1 for later), 1 block, 0 design.
GIS in SQL has no browser block: all 47 blocks on g1–g7 are PostGIS (46 ran, with recorded results; `g3-iucn` is untested by design), no g page starts the browser engine (`body[data-engine]` unset), `e2e/__snapshots__/` holds no g file, and the 7 exercises are PostGIS with recorded answers and no on-page Check. So 0 browser blocks ran, and no Check could reject a right answer except through a plan list (G-24). Read the track page and g1–g7 at 1280 light on :4310 (text, HTML and a full-page shot each; no page error, no request off :4310), and all 46 recorded results (`checked/g*.txt`: g1 6, g2 7, g3 6, g4 5, g5 8, g6 5, g7 9) against the prose: every number the prose takes from a shown row matches. As `critwire_lab` in `critwire_dev`, each in a rolled-back transaction: g7's nine raster blocks, timed at 0.3 to 1.1 s each, `g7-ex` 4.1 s and `g7-country` 7.0 s, their full results equal to `checked/` and to the prose's numbers from cut rows (G-38); the PostgreSQL facts behind G-3, G-24 and G-28; newcomer variants for `g5-ex` (G-24) and `g4-ex` (no cast back to geometry gives a geography strip of the same 2,673 and 2,289 km²: no item). Scripts and outputs (`read.mjs`, `results.json`, `timing.txt`, `out-g7-*.txt`, and `fixes.py` + `simulate.py`, which apply the accepted fixes to copies of the sources and check the rules above): `/srv/critter-ai/agent-state/missions/critwire-learn-finish/s16/`.

### Spatial statistics (s1–s6)

Read at 1280 light on :4310 as an adult who has done Foundations, setup and GIS in SQL up to each lesson's own prerequisites (s1: g3; s2: s1, g6; s3: s2; s4: s3; s5: s4; s6: s5, g7): g5 and d1–d6 are on no s lesson's path, and g7 only on s6's. Fixes are the module HTML as it should read (`site/learn/modules/<id>.html`). The `e2e/qa-fixes.ts` `has` strings on s1–s6 (Q38–Q53, Q80, RL6–RL11) are left alone: no fix rewrites the text they hold or brings back a `not` (all 26 edits applied to copies of the sources keep the 24 strings, S-21 inserting after Q50's text, not inside it; s1's `COPY_LINE` stays byte for byte; no native, introduced or range word added, s2–s6 still having none and s1 the same counts; `simulate.py`: 26 edits, 24 qa-fixes rows, 0 problems). No fix links a page that isn't built (S-9's one new link, `/learn/spatial-statistics/moran/#q-s4-cells`, resolves) or changes `curriculum.json`, and every number in a fix is in its page's recorded results (S-3's 441 and 192 are `s1-basis`'s last rows, which the page shows in full once run). No item touches a block, so no SQL–PySAL pair of `scripts/learn/agree.ts` (Moran, Gi\*, LISA, zonal) moves.

Ran all 6 browser blocks of the track (all on s1: 5 editors and the exercise `s1-ex` with its own answer, "Correct."): each result renders byte for byte as its `e2e/__snapshots__/<id>.txt`, sha256 included; s2–s6 start no browser engine. Read all 35 recorded results: the 6 snapshots and the 29 `checked/s*.txt` (s1 2, s2 5, s3 6, s4 7, s5 5, s6 4; 8 of them Python). As `critwire_lab` in `critwire_dev`, each in a rolled-back transaction after `pg-session` and `s4-cells`: all 21 PostGIS blocks equal their `checked/` text (the 9 cut ones in their shown rows and row count), in 1.4 to 8.9 s each with `s4-cells` (slowest `s3-knn` 8.9 s, `s5-ex` 8.4 s with `s5-gistar`, `s2-nni` 5.9 s); the 8 Python blocks took 1.7 to 3.2 s in S17's whole `learn:check`. Nothing is slower than expected (`--module s5` wasn't run). Also as `critwire_lab`: the facts behind S-15, S-17, S-22 and S-27, and every number in S-28 and S-29. The track page (6 lessons, 12.5 hours, every link built) needs no item.

- **S-1** · s1 Concept (Telemetry) · "A thousand fixes from a few collared animals aren't a thousand sightings" · undefined term (fix; again in Lab step 2, Q39's "134,690 fixes", and Check) · Replace `a GPS collar logs one animal every few hours, wherever it walks.` with `a GPS collar logs one animal's position, a <strong>fix</strong>, every few hours, wherever it walks.` · **accepted**.
- **S-2** · s1 Concept (The sample) · "picked by a hash of the GBIF id" · undefined term (hash) · Replace `picked by a hash of the GBIF id, which works like a fixed random draw` with `picked by a hash of the GBIF id (a number worked out from the id that looks random but is always the same for that id), which works like a fixed random draw` · **accepted**.
- **S-3** · s1 Worked example · "The two rows below the cut are MATERIAL_CITATION (441) and OCCURRENCE (192)." · other (a browser block shows every row once run, all 7 here: the page has no cut, only the snapshot file does) · Replace `The two rows below the cut are` with `The last two rows are` · **accepted** (441, 192: `s1-basis` as run on :4310, equal to its snapshot).
- **S-4** · s1 Lab step 2 · "The title test (ILIKE '%GPS%') is a shortcut" · undefined term (`ILIKE`) · Define it here. · **dropped** (the prerequisite covers it: f1's Dialects, "`LIKE` is case-sensitive and `ILIKE` isn't"; s1's Dialects says it again).
- **S-5** · s1 Lab step 4 · "on rows with no narrower area" · undefined term (the `area` column, first seen here) · Replace `on rows with no narrower <code>area</code>:` with `on rows with no narrower <code>area</code> (the part of the country a source limits its row to, such as Hawaii or the Azores):` · **accepted** (`contracts/v1.json` `rangeListings.area`'s meaning, in our words; `COPY_LINE`, earlier in the step, untouched).
- **S-6** · s1 Exercise → Check · "how many records it holds, and its share of all the species' records" · exercise success unclear (the answer has 5 columns, the species' total among them, and a share rounded to one decimal; the task asks for neither) · After `and its share of all the species' records.` add ` Give one row per species with five columns, in this order: its common name, its records, that year, the year's records, and the share in per cent to one decimal.` · **accepted** (seen on :4310: no total column gets "Your result has 4 columns; the answer has 5."; the share unrounded, as a fraction or in whole per cent, or the scientific name or id for the common name, get "Some rows differ from the answer."; `arg_max` (Dialects), `QUALIFY` and max-then-`min(year)` pass).
- **S-7** · s2 Concept (Quadrats) · "follows a Poisson distribution, whose variance equals its mean" · undefined term (Poisson distribution, variance: first in the course; s4 and s5 lean on variance) · Replace `follows a Poisson distribution, whose variance equals its mean,` with `follows a Poisson distribution, the spread of counts when each point falls independently at the same average rate, whose <strong>variance</strong> (the average of the squared differences between the counts and their mean) equals its mean,` · **accepted** (the Worked example's `var_samp` sentence then says which average).
- **S-8** · s2 Concept (nearest-neighbour index) · "its z-score divides the difference by the standard error" · undefined term (z-score, standard error; s4's z-scores and s5's Gi\* lean on them) · Replace `its z-score divides the difference by the standard error <code>0.26136 ÷ √(n² ÷ A)</code>.` with `its <strong>z-score</strong> divides the difference, observed minus expected, by the <strong>standard error</strong> <code>0.26136 ÷ √(n² ÷ A)</code>, the typical size of that difference when the points are random, so z counts how many of those typical differences the observed mean lies from the expected one.` · **accepted**.
- **S-9** · s2 Worked example · "to run the blocks one at a time, run s4-cells once first" · ambiguous instruction (the block is on s4's page, two lessons ahead, and unlinked) · Replace `run <code>s4-cells</code> once first. The variance-to-mean ratio` with `run <a href="/learn/spatial-statistics/moran/#q-s4-cells"><code>s4-cells</code></a>, on s4's page, once first. The variance-to-mean ratio` · **accepted** (the anchor exists; s3 and s5 say the same after s2 and s4, so they need no link).
- **S-10** · s2 Lab step 1 · "<-> with LIMIT 1 finds each point's nearest other point" · undefined term (g5 defines `<->`, and g5 is on no s lesson's path) · Replace `<code>&lt;-&gt;</code> with <code>LIMIT 1</code> finds` with `<code>&lt;-&gt;</code> is the distance between two geometries, so <code>ORDER BY a.geom &lt;-&gt; b.geom</code> with <code>LIMIT 1</code> finds` · **accepted** (the g5 link stays; s2's and s3's Dialects then read).
- **S-11** · s2 Lab step 1 · "the duplicates make it look twice as strong" · other (only z doubles; R's distance from 1 grows by half, 0.452 to 0.671) · Replace `the duplicates make it look twice as strong.` with `the duplicates make it look stronger: R falls from 0.548 to 0.329 and z roughly doubles.` · **accepted** (`s2-nni`: 0.548, 0.329; z −26.1 and −54.3).
- **S-12** · s2 Lab step 1 · "would happen by chance less than 5 % of the time" · undefined term (p-value: s2's Dialects, s4's pseudo p-value and s5's blocks use it before s5's Concept defines it) · After `would happen by chance less than 5 % of the time.` add ` That chance is the <strong>p-value</strong>: below 0.05 beyond ±1.96, and far smaller at −26.1.` · **accepted** (Q43's "A z-score beyond ±1.96", before it, untouched; −26.1: `s2-nni`).
- **S-13** · s2 Lab step 3 · "a Gaussian kernel with a 5 km bandwidth" · undefined term (Gaussian; s4's "normal distribution" and s5's "standard normal" lean on the curve) · Replace `a Gaussian kernel with a 5 km bandwidth,` with `a Gaussian kernel (each point's bump has the bell shape of the normal distribution, highest at the point and fading smoothly with distance) with a 5 km bandwidth,` · **accepted**.
- **S-14** · s3 Concept (Row standardization) · "The weighted sum Σ_j w_ij y_j is then the mean" · undefined term (Σ, first in the course, and s4's and s5's formulas are built of it; `y`) · Replace `The weighted sum <code>Σ_j w_ij y_j</code> is then` with `The weighted sum <code>Σ_j w_ij y_j</code> (<code>Σ_j</code> adds up over every unit j, and <code>y_j</code> is unit j's value) is then` · **accepted**.
- **S-15** · s3 Lab step 2 · "The 12 overlapping countries are the eight pairs of nested outlines" · other (12 countries as eight pairs reads as a miscount of 16) · Replace `The 12 overlapping countries are the eight pairs of nested outlines from` with `The 12 overlapping countries make up the eight pairs of nested outlines, five of them France's, from` · **accepted** (five: the sentence's own list; as `critwire_lab`, France's outline intersects 15 others and touches 10, and the 12 are exactly the listed places).
- **S-16** · s3 Lab step 3 · "Ten islands hold records, among them Australia … The other five are" · other (two named plus "the other five" reads as seven of ten; the three shown between them go unnamed) · Replace `The other five are Singapore (11),` with `Comoros (109), Sri Lanka (26) and the Philippines (12) follow, and the five rows the result cuts are Singapore (11),` · **accepted** (109, 26, 12: `s3-islands`' shown rows).
- **S-17** · s4 Concept (Cells, not points) · "and 2 in New Mexico" · missing why (devil records in the USA, unexplained) · Replace `and 2 in New Mexico)` with `and 2 in New Mexico, museum specimens recorded in Albuquerque)` · **accepted** (as `critwire_lab`: both are MSB Mammal Collection preserved specimens at 35.078° N, 106.663° W; `s1-devil` lists that dataset).
- **S-18** · s4 Concept (Is I far from E[I]?) · "divides the difference by the standard deviation … That variance has a closed form" · step jump (from standard deviation to "that variance" with nothing joining them; "closed form") · Replace `divides the difference by the standard deviation I would have with no pattern. That variance has a closed form under two assumptions:` with `divides the difference by the standard deviation I would have with no pattern, the square root of its variance (for a statistic, the same as <a href="/learn/spatial-statistics/point-patterns/">s2</a>'s standard error). That variance has a formula under two assumptions:` · **accepted**.
- **S-19** · s4 Concept (permutation test) · "the smallest possible pseudo p-value is 1/1000" · undefined term (pseudo p-value, and why 1/1000, not 0) · Replace `With 999 shuffles, the smallest possible <strong>pseudo p-value</strong> is 1/1000.` with `The <strong>pseudo p-value</strong> is that count plus 1 (the real arrangement counts as one of the possible ones) over the number of shuffles plus 1: "pseudo" because it is estimated from shuffles, not given by a formula. With 999 shuffles the smallest possible is 1/1000.` · **accepted** (esda's `p_sim`; `s4-permutations`' 0.0010).
- **S-20** · s4 Lab step 4 · "esda's global Moran takes no seed" · undefined term (seed; s5's "a fixed seed" and `seed=2026` lean on it) · Replace `The permutation test on the 5 km cells. esda's` with `The permutation test on the 5 km cells. The shuffles are random; a <strong>seed</strong>, the number a random number generator starts from, makes them the same every run. esda's` · **accepted**.
- **S-21** · s5 Concept (p-values from z) · "Under the null hypothesis, here no spatial pattern, a z-score follows the standard normal" · undefined term (null hypothesis, given only by its instance; standard normal) · Replace `here no spatial pattern, a z-score follows the standard normal distribution,` with `here no spatial pattern (the claim a test starts from and asks the data to reject), a z-score follows the standard normal distribution (the normal curve centred on 0 with a standard deviation of 1),` · **accepted** (Q50's `has`, "Under the null hypothesis, here no spatial pattern", stays whole: the parenthesis follows it).
- **S-22** · s5 Concept (Local Moran's I) · "gives each cell its own share of global Moran's I" · other ("share" reads as parts that add up to I; the page's `I_i` average to it) · Replace `gives each cell its own share of global Moran's I:` with `gives each cell its own part of global Moran's I, so that the cells' values average to it:` · **accepted** (as `critwire_lab`: the 1,094 `I_i` of the page's formula average to 0.273296, s4's I, and add up to 299).
- **S-23** · s5 Concept (Many tests at once) · "controls the expected share of false positives among the cells kept" · undefined term (false positive; `p_(k)`) · Replace `controls the expected share of false positives among the cells kept: sort the m p-values, find the largest rank k with <code>p_(k) ≤ k · 0.05 / m</code>,` with `controls the expected share of <strong>false positives</strong> (cells that pass with no real pattern there) among the cells kept: sort the m p-values from the smallest, find the largest rank k whose p-value <code>p_(k)</code> is at most <code>k · 0.05 / m</code>,` · **accepted**.
- **S-24** · s5 Lab step 2 · "29 high-low outliers survive too" · missing why (the result's low-high row is the one row neither this step nor Result reads) · After `the shape of an atlas grid point or a sampling site.` add ` The other outliers, low-high cells (below the mean, among neighbours above it), number 34 at p ≤ 0.05 and 2 after the correction.` · **accepted** (34, 2: `s5-lisa`).
- **S-25** · s5 Exercise · "How much of the record do the 39 hot spots … hold" · other ("the record" reads as one record) · Replace `How much of the record do the 39 hot spots that survive the false discovery rate hold, and who recorded it?` with `How many of the devil's records do the 39 hot spots that survive the false discovery rate hold, and who recorded them?` · **accepted**.
- **S-26** · s6 Concept (chi-square) · "on (zones − 1) degrees of freedom" · undefined term (degrees of freedom; how χ² gives Lab step 1's p) · Replace `on (zones − 1) degrees of freedom.` with `on (zones − 1) <strong>degrees of freedom</strong>, the number of counts free to vary once their total is fixed; its p-value is the chance of a χ² at least this large if the counts did follow the expectation.` · **accepted**.
- **S-27** · s6 Lab step 2 · "The highest ratios belong to small classes at the coast" · other (misreads `s6-habitat`: the second highest ratio, 13.51, is permanent freshwater lakes, inland, in a row the page cuts) · Replace `The highest ratios belong to small classes at the coast:` with `Some of the highest ratios belong to small classes at the coast:` · **accepted** (adds no number; the full result as `critwire_lab`: 20.01 coral reef, 13.51 lakes, 9.50 Marine Neritic, 3.09 marshes and pools).
- **S-28** · s1 Lab step 3; s3 Worked example, Lab step 3 and Check; s6 Worked example, Lab step 2 and Check · "the other 9 rows are museum specimens and one observation" · other (the prose reads rows the shown result cuts: `s1-devil` shows 5 of 12 (Q38's 20 of 28), `s3-contiguity` 5 of 11 (the 10 km grid's 221 and 6), `s3-islands` 5 of 10, `s3-ex` 5 of 6 (939 cells at 8.66 km), `s6-zones` 5 of 7 (the mangroves' 7 and 7.41), `s6-habitat` 5 of 34, `s6-ex` 5 of 14 (coral reef 7 to 4)) · Show the rows the prose reads. · **dropped for later** (the same change as D-28 and G-38, in handoff H14; no correctness, accessibility or budget check fails, and every number matches the full results).
- **S-29** · s1 Check; s2 Lab steps 1 and 3; s4 Concept; s6 Lab steps 1 and 2 · "216 of them are red-eyed tree frogs" · other (numbers no block computes: s1's 1,198 tiger records from one Facebook dataset, 11 species, 362 against 87; s2's 4.2 km, cells 947 and 948 bordering 917, and cell 888's other neighbours' 6 records; s4's 12 on Maria Island and 2 in New Mexico; s6's 3 records in two pieces, 216 frogs and 3.3 km) · A block for each. · **dropped for later** (each is true, checked as `critwire_lab`; a block only to show a number is a better example).

Totals: 29 items — 26 accepted, 3 dropped (2 for later), 0 block, 0 design.
Scripts and outputs (`read.mjs`, `results.json`, `compare.ts`, `variants.mjs` + `variants.json`, `pgrun.sh`, `out-*.txt`, `verify*.sql`, `timing.txt`, page text, HTML and full-page shots, and `fixes.py` + `simulate.py`, which apply the accepted fixes to copies of the sources and check the rules above): `/srv/critter-ai/agent-state/missions/critwire-learn-finish/s19/`.

### ETL (e1–e5)

Read at 1280 light on :4310 as an adult who has done setup and each lesson's prerequisites only (e1: f2; e2: e1, d4; e3: e2; e4: e3; e5: e4): e1's path is f1 and f2 alone, the later lessons' add f3, f4, d1, d3, d4 and the e lessons before them; d2, d5, d6, GIS in SQL and Spatial statistics are on no e lesson's path. Fixes are the module HTML as it should read (`site/learn/modules/<id>.html`). The `e2e/qa-fixes.ts` `has` strings on e1–e5 (Q56–Q62, Q80, Q81, RL16–RL19) are left alone: no fix rewrites the text they hold or brings back a `not` (all 38 edits applied to copies of the sources keep the 15 strings, Q62's in `e4-derived`'s code; E-27 edits the sentence after RL16's, not RL16's). No fix adds native, introduced or range words: e4's native and introduced stay in the block `e4-list-rows`, e1–e5's prose still has none, and each page keeps its count of "range" (value ranges and e4's `/#range-listings` link); no e page holds a `COPY_LINE`. No fix links a page that isn't built (7 new links, each resolving: g1, g4, e1–e4, f2; E-1's one outside link is Python's own tutorial) or changes `curriculum.json`, and every number in a fix is in its page's recorded results or its block's code (E-15's 1000 is `e2-geopandas`' `buffer(1000)`). No item touches a block, and none needs a design change. `simulate.py`: 38 edits, 35 items, 15 qa-fixes rows, 0 problems.

Ran the track's one browser block, `e3-pick` (e3's Worked example; e1, e2, e4 and e5 start no browser engine, and no e exercise has an on-page Check): its result renders byte for byte as `e2e/__snapshots__/e3-pick.txt`, sha256 included. No page error and no request off :4310. Read all 29 recorded results: that snapshot and the 28 `checked/e*.txt` (e1 6, e2 7, e3 5, e4 6, e5 4; 22 Python, 6 PostGIS; `e1-submit` is untested by design, since it makes a real GBIF download). As `critwire_lab` in `critwire_dev`, each in a rolled-back transaction: all 6 PostGIS blocks render byte for byte as their `checked/` text, sha256 included (`e4-checks`, `e4-quarantine` and `e4-credits` in their shown rows and row count), in 0.05 to 0.21 s each with psql's start (slowest `e4-checks`, 158 ms in the server); the 22 Python blocks took 0.0 to 2.6 s each in S20's whole `learn:check` (slowest `e1-retry` 2.6 s, `e5-runs` 2.4 s) and weren't rerun. Also as `critwire_lab`: the facts behind E-10, E-11, E-25, E-26 and E-37, and e4 Concept's 0, 0 claims (no record within 5° of it; two tiger records at 0°, 102° E, in Indonesia); in Python 3.12, E-7's. The track page (5 lessons, 10 hours, every link built) needs no item; E-9 answers its e2 skill line.

- **E-1** · e1 Concept · "Everything runs in the Python environment" (lead) · other (e1 is the first lesson on its path built on reading Python: f1 and f2 are SQL, setup only runs two helper blocks, and nothing says the course assumes the language) · After Concept's first paragraph's `…a long download meets.` add ` The client is Python, to read and run: the lesson says what each part does and why, not how the language works, which <a href="https://docs.python.org/3/tutorial/">Python's own tutorial</a> teaches.` · **accepted** (an open reference linked, not rewritten; setup's Python section is shared, so the track's own fix goes here).
- **E-2** · e1 Concept (Two ways in) · "you POST a query (a predicate) with your GBIF account" · undefined term (API, GET and POST, header, status code, body: Transient failures' codes, `Retry-After`, `Content-Length`, "opened with a 200", "a cut body" and Lab step 5's "GETs retry … the POST never retries" lean on them; f1 and f2 never meet HTTP) · Replace `<li><strong>Two ways in.</strong> The <strong>search API</strong>` with `<li><strong>Two ways in.</strong> GBIF answers programs through two APIs, sets of web addresses a program sends requests to. Each request is HTTP: a <strong>GET</strong> reads, a <strong>POST</strong> sends something for the server to act on, named <strong>headers</strong> travel before the body of each request and each answer, and every answer opens with a status code, <code>200</code> for success. The <strong>search API</strong>` · **accepted**.
- **E-3** · e1 Concept (Two ways in) · "with a DOI that cites exactly that file" · undefined term (DOI: first on e1's path; again in Result, e4 and e5's Exercise) · Replace `with a <strong>DOI</strong> that cites exactly that file;` with `with a <strong>DOI</strong> (Digital Object Identifier: a permanent name for one published item, opened by <code>https://doi.org/</code> followed by it) that cites exactly that file;` · **accepted** (e5's Exercise builds the same link).
- **E-4** · e1 Concept (Pin the taxonomy) · "a key means something only in one checklist" · undefined term (taxa, checklist) · Replace `A query names taxa by key, and a key means something only in one checklist.` with `A query names taxa (species, genera, families and the other named groups of a taxonomy) by key, and a key means something only in one checklist, a taxonomy published with keys of its own.` · **accepted**.
- **E-5** · e1 Worked example · "equal, as JSON, the ones GBIF stored" · undefined term (JSON: d2 isn't on e1's path; the request, the intent file and the manifest are all JSON) · Replace `<p>The request, built from <code>species.gbif_id</code> (73 keys) in the lab database.` with `<p>The request, built from <code>species.gbif_id</code> (73 keys) in the lab database: a Python dictionary, sent to GBIF as JSON, a text form of named fields and lists that can nest.` · **accepted** (Q57's `has`, in the next paragraph, untouched).
- **E-6** · e1 Worked example · "a coordinate with no geospatial issue, the record marked present" · undefined term and missing why (geospatial issue; how a record can be other than present) · Replace `a coordinate with no geospatial issue, the record marked present,` with `a coordinate with no geospatial issue (a problem GBIF's own checks found in it, such as a point outside the country the record names), the record marked present (GBIF also publishes records of an animal looked for and not found),` · **accepted** (GBIF's geospatial issues include its country–coordinate mismatch; its `occurrenceStatus` is `PRESENT` or `ABSENT`; Q80's "open licenses only", before it, untouched).
- **E-7** · e1 Check · "and a naive now would raise a TypeError" · undefined term · Replace `and a naive <code>now</code> would raise a <code>TypeError</code>.` with `and a naive <code>now</code>, one with no time zone, would raise a <code>TypeError</code>.` · **accepted** (Python 3.12: `parsedate_to_datetime` of a GMT date carries `timezone.utc`, and subtracting a naive datetime raises "can't subtract offset-naive and offset-aware datetimes").
- **E-8** · e2 Concept (Staging) · "or bytes that aren't valid UTF-8 stop COPY" · undefined term (encoding, UTF-8, Latin-1: Lab step 1's third file is "Latin-1, not UTF-8", and `22021`'s gloss names the connection's encoding) · After `…and its error gives the line.` add ` UTF-8 is the encoding this connection uses, the rule that turns each character into bytes; a file saved in another, such as Latin-1, writes é as one byte that isn't valid UTF-8 there.` · **accepted** (`e2-copy-fails`: `0xe9 0x65 0x0a`, Latin-1's é, then "e" and the line's end).
- **E-9** · e2 Concept (Typed tables) · "Staging tables, types, COPY, upserts, geometry" (the track page's skill line) · other (e2 promises upserts and shows none: its typed insert fills an empty table) · After `…as they were before the run (<a href="/learn/database-architecture/transactions/">d4</a>).` add ` Into a table that already holds rows, the same <code>SELECT</code> feeds an upsert, <code>INSERT … ON CONFLICT</code>: d4's stage, then merge (<a href="/learn/etl/idempotent/">e3</a> upserts by GBIF's key).` · **accepted** (d4's "Stage, then merge" bullet; `e3-rerun` upserts on `id`, the record's gbifID; no `curriculum.json` change).
- **E-10** · e2 Concept (Check before you cast) → Exercise · "pg_input_error_info gives the message the cast would have raised" · step jump (`e2-ex` asks for that message, but the function returns a row, and `pg_input_error_info(…).message` is a syntax error, so the first try fails) · Replace `<code>pg_input_error_info</code> gives the message the cast would have raised.</li>` with `<code>pg_input_error_info(value, type)</code> gives the error the cast would have raised as one row of four fields, <code>message</code>, <code>detail</code>, <code>hint</code> and <code>sql_error_code</code>, so <code>(pg_input_error_info(value, type)).message</code> is its message: the call needs brackets of its own before the dot.</li>` · **accepted** (PostgreSQL 16 as `critwire_lab`: `pg_input_error_info('c. 2015', 'integer').message` fails "syntax error at or near ".""; bracketed, it gives `invalid input syntax for type integer: "c. 2015"`, and the row's columns are those four; `e2-ex` and its result unchanged).
- **E-11** · e2 Worked example → Lab step 2 · "A TEMP table can't have a foreign key to a lasting table" · undefined term (`TEMP`: every e2 block stages into one; setup only names the privilege) · Replace `<p>The file and the staging step. The block prints nothing;` with `<p>The file and the staging step, into a <code>TEMP</code> table: one only its own connection sees, dropped when that connection closes. The block prints nothing;` · **accepted** (as `critwire_lab`: a `TEMP` table's foreign key to `species` fails "constraints on temporary tables may reference only temporary tables").
- **E-12** · e2 Worked example · "Pafuri\north bank gains a line break" · other (reads as a break added; the result's `Pafuri↵orth bank` has lost the n, and ↵ is unexplained) · Replace `<code>Pafuri\north bank</code> gains a line break,` with `the <code>\n</code> in <code>Pafuri\north bank</code> becomes a line break (the result shows it as ↵, <code>Pafuri↵orth bank</code>),` · **accepted** (`e2-copy`).
- **E-13** · e2 Lab step 2 · "each record has a point in SRID 4326" · undefined term (SRID: GIS in SQL is on no e lesson's path, and the schema page isn't a prerequisite) · Replace `Missing values arrive as NULL, and each record has a point in SRID 4326.` with `Missing values arrive as NULL, and each record has a point in SRID 4326, a spatial reference id: the number that names a coordinate system, here longitude and latitude on WGS 84, the system GPS uses (<a href="/learn/gis-in-sql/crs/">Coordinate reference systems, g1</a>).` · **accepted** (`e2-typed`'s `geometry(Point, 4326)`).
- **E-14** · e2 Lab step 4 · "read_postgis turns a query into a GeoDataFrame" · undefined term · Replace `<code>read_postgis</code> turns a query into a GeoDataFrame,` with `<code>read_postgis</code> turns a query into a GeoDataFrame (GeoPandas' table in memory, one row per shape, with a column of geometries),` · **accepted**.
- **E-15** · e2 Lab step 4 · "writes 2,000 one-kilometre buffers in EPSG:3577 (Australian Albers, in metres)" · undefined term (EPSG, buffer, and why metres matter; g1 and g4 aren't on e2's path) · Replace `as points in EPSG:4326 and writes 2,000 one-kilometre buffers in EPSG:3577 (Australian Albers, in metres),` with `as points in EPSG:4326 (EPSG, the usual registry of coordinate systems, gives that system the same number) and writes 2,000 buffers, each the area within one kilometre of a record (<a href="/learn/gis-in-sql/measure-overlay/">Distance and overlay, g4</a>), in EPSG:3577 (Australian Albers, a flat map of Australia measured in metres, so a buffer of 1000 is 1 km),` · **accepted** (2,000, 4326, 3577: `e2-geopandas`; 1000: its `buffer(1000)`; Q60's "The catalog (`pg_class`", the next sentence, untouched).
- **E-16** · e3 Concept (Deterministic output) · "or random() without a seed, is not" · undefined term (seed: s4 defines it, off e3's path) · Replace `or <code>random()</code> without a seed, is not.` with `or <code>random()</code> without a seed (the number a random number generator starts from: the same seed gives the same draws), is not.` · **accepted**.
- **E-17** · e3 Concept (Deterministic output) · "orders each species' records by the md5 of their id" · undefined term (md5: first on the e path, where e1 defined only sha256) · Replace `The lab sample orders each species' records by the <code>md5</code> of their id, then the id` with `The lab sample orders each species' records by the <code>md5</code> of their id (a fingerprint like <a href="/learn/etl/extract/">e1</a>'s sha256, older and shorter: 32 hex digits), then the id` · **accepted** (32: `e3-pick-pg`'s `ids_md5`).
- **E-18** · e3 Worked example · "Its result block has the same hash as the browser's" · other (the browser's result shows no hash, so the sha256 in the PostgreSQL result's first line has nothing to match) · Replace `<p>The same SQL in PostgreSQL. Its result block has the same hash as the browser's: the same rows, in two engines.</p>` with `<p>The same SQL in PostgreSQL gives the browser's row, value for value, <code>ids_md5</code> included: the same records, in two engines.</p>` · **accepted** (`e3-pick` on :4310 and `e3-pick-pg`: 4766, 71, `6e68cc75…`).
- **E-19** · e3 Lab step 1 · "The corrected input gets a new run id and loads" · undefined term (run id: Concept keys the ledger by each batch's checksum; the block and its result say run id) · Replace `<li><p>The batch ledger. A plain append against an idempotent load,` with `<li><p>The batch ledger, <code>load_runs</code>: one row per batch applied, keyed by its <strong>run id</strong>, here the sha256 of the batch's rows. A plain append against an idempotent load,` · **accepted** (`e3-rerun`'s `load`).
- **E-20** · e3 Lab step 2 · "Runs 1 to 4 load A, B, then A again." · other (four runs, three inputs named; run 2's skip goes unread) · Replace that sentence with `Runs 1 to 4 take A, A again (skipped: the same key), B, then A once more.` · **accepted** (`e3-snapshot`; Q81's "adds a CHECK on the license", before the block, untouched).
- **E-21** · e3 The case study · "derive rebuilds each request from the registry" · undefined term · Replace `<code>derive</code> rebuilds each request from the registry and compares it` with `<code>derive</code> rebuilds each request from the registry (critwire's list of species and their ids, <code>data/base.json</code>) and compares it` · **accepted** (`scripts/derive/gbif.ts` `assertGbifFresh` rebuilds each URL from the base names).
- **E-22** · e3 The case study · "A GBIF derived-dataset DOI is minted only for a pushed commit, tagged" · step jump (derived datasets are e4's, after e3; "deposit" undefined) · Replace `<li>A GBIF derived-dataset DOI is minted only for a pushed commit, tagged, so the deposit it points at never moves;` with `<li>A GBIF derived-dataset DOI (one for a subset of GBIF's records that credits each dataset in it: <a href="/learn/etl/quality-provenance/">e4</a>) is minted only for a commit that is pushed and tagged in git, so the files it points at never move;` · **accepted** (the registration's `sourceUrl` is the tagged commit's `data/`).
- **E-23** · e3 Exercise · "with COPY (…) TO STDOUT, twice" · step jump (e2 shows only `COPY … FROM STDIN`; reading COPY's output in Python, which the answer hashes, is never shown) · After `…and compare each pair's sha256.` add ` <code>TO STDOUT</code> sends the file to the client instead of writing it on the server: psycopg's <code>cursor.copy</code> hands it over in pieces of bytes, the way it took them in <a href="/learn/etl/transform-load/">e2</a>.` · **accepted** (`e3-ex`'s `export`).
- **E-24** · e4 Concept (What the sample is) · "its counts are neither abundance nor an even measure of effort" · undefined term (abundance, effort; and "GPS fixes from each collared animal": fix is s1's term, off e4's path) · Replace `so its counts are neither abundance nor an even measure of effort.` with `so its counts measure neither abundance (how many animals there are) nor, evenly, effort (how hard people looked).`, and `and many GPS fixes from each collared animal` with `and many positions logged by a GPS collar on each tracked animal` · **accepted** (the counts stay records, never range).
- **E-25** · e4 Worked example · "and s1 already met it" · other (s1 is on no e lesson's path; f2, which is, met 1599 as the sample's oldest year) · Replace `The year is a placeholder or an error, and <a href="/learn/spatial-statistics/bias/">s1</a> already met it.` with `The year is a placeholder or an error: <a href="/learn/foundations/aggregate/">f2</a> found it as the sample's oldest year, and <a href="/learn/spatial-statistics/bias/">Bias in records, s1</a>, meets it again.` · **accepted** (f2's "The oldest record is from 1599"; as `critwire_lab`, all 10 records before 1700 are the devil's, dated 1599).
- **E-26** · e4 Lab step 1 · "Each made-up record breaks one check except the last" · other (contradicts the clause after it: 9000000001 breaks none) · Replace `Each made-up record breaks one check except the last, which breaks two and gets two report rows; record 9000000001 passes them all and would load.` with `Records 9000000002 to 9000000005 break one check each, and 9000000006 breaks two, so it gets two report rows (the second, for its year, is the row the result cuts); record 9000000001 passes them all and would load.` · **accepted** (`e4-quarantine`: 6 rows, the sixth `9000000006 | year after the download (2026)`, seen in its full result as `critwire_lab`; the fix adds no number).
- **E-27** · e4 Lab step 2 · "whether a person gave the list a role" · undefined term (role; Row 5's paragraph and the link to critwire's listings lean on it) · Replace `then by whether a person gave the list a role:</p>` with `then by whether a person gave the list a role (a ruling, made after reading the whole list, on what kind of list it is and so how its rows are read):</p>` · **accepted** (RL16's "Five made-up rows from four made-up lists", the sentence before, and RL17–RL19 untouched; no native or introduced added to the prose).
- **E-28** · e4 Exercise · "count the staged rows breaking it and keep the first key" · exercise success unclear ("first" with no order is e3's unordered-output trap; the answer's and Check's first key is the lowest) · Replace `count the staged rows breaking it and keep the first key;` with `count the staged rows breaking it and keep the first key in key order, the lowest;` · **accepted** (`e4-ex`'s `min(id)`).
- **E-29** · e5 Concept (A job is one command) · "puts the traceback in its error output and exits 1" · undefined term (traceback, error output: the diagram's and `e5-runs`' "traceback on stderr", and cron's `2>&1`, lean on them) · Replace `it writes the reason, puts the traceback in its error output and exits 1.` with `it writes the reason, puts the traceback (Python's report of the error and the calls that led to it) in its error output (stderr, the second stream a program writes, beside its normal output, stdout) and exits 1.` · **accepted**.
- **E-30** · e5 Concept (The scheduler's environment) · "cron, a systemd timer and Task Scheduler start the job without your shell's profile" · undefined term (cron, systemd, profile, crontab, unit: first in the course) · Replace `cron, a systemd timer and Task Scheduler start the job without your shell's profile,` with `cron (the classic Unix scheduler), a systemd timer (a schedule kept by systemd, the service manager of most Linux systems) and Windows' Task Scheduler start the job without your shell's profile (the start-up file, such as <code>~/.bashrc</code>, where your terminal's settings live),`, and `(the crontab, the unit's <code>EnvironmentFile=</code>, the account's variables)` with `(the crontab, cron's file of jobs; the <code>EnvironmentFile=</code> of the job's unit, the file that describes it to systemd; the account's variables)` · **accepted**.
- **E-31** · e5 Concept (The scheduler's environment) · "keep the password in the password file" · undefined term · Name the file here. · **dropped** (the prerequisite covers it: setup's Connection settings put the password in `~/.pgpass` or `%APPDATA%\postgresql\pgpass.conf`, and Scheduling it names both again).
- **E-32** · e5 Concept (Logs) · "to a file or the journal" · undefined term · Replace `to a file or the journal.</li>` with `to a file or the journal (systemd's log, read with <code>journalctl</code>).</li>` · **accepted**.
- **E-33** · e5 Concept (A refresh you can restart) · "pg_try_advisory_xact_lock doesn't wait" · undefined term (advisory lock: d4's locks are on rows and tables, and e3's Dialects only names the function) · Replace `<code>pg_try_advisory_xact_lock</code> doesn't wait:` with `It is an <strong>advisory lock</strong>, one on a number the job picks rather than on a row or a table, which only sessions asking for the same number respect. <code>pg_try_advisory_xact_lock</code> doesn't wait:` · **accepted** (Dialects' `hashtext` sentence then says where the number comes from).
- **E-34** · e5 Lab step 2 · "Each line is one process: its exit code and the one line it logged." · other (the indented lines are the block's own reads, and run 7's line covers two processes) · Replace that sentence with `Each <code>run</code> line is one process, with its exit code and the one line it logged (run 7's line sums up two); an indented line reads the target and the state row back.` · **accepted** (`e5-runs`).
- **E-35** · e5 Scheduling it (cron) · "17 4 * * 1" · undefined term (the crontab's five fields; `>>` and `2>&1`) · Replace `cron reads <code>VAR=value</code> lines` with `A crontab line is five time fields, minute, hour, day of the month, month and day of the week (1 is Monday, 0 or 7 Sunday; <code>*</code> means any), then the command, so <code>17 4 * * 1</code> is 04:17 every Monday. cron reads <code>VAR=value</code> lines`, and `With <code>&gt;&gt; refresh.log 2&gt;&amp;1</code>, everything` with `With <code>&gt;&gt; refresh.log 2&gt;&amp;1</code> (<code>&gt;&gt;</code> adds stdout to the end of the file, and <code>2&gt;&amp;1</code> sends stderr to the same place), everything` · **accepted** (Dialects' `pg_cron` line, `'17 4 * * 1'`, then reads too).
- **E-36** · e5 Scheduling it (systemd) · "WorkingDirectory=%h/etl" · undefined term (`%h`, `Type=oneshot`) · Replace `(<code>Persistent=true</code>) and logs to the journal:</p>` with `(<code>Persistent=true</code>) and logs to the journal. In the unit files below, <code>%h</code> stands for your home folder, and <code>Type=oneshot</code> makes a service run its command once, to the end, each time it starts:</p>` · **accepted**.
- **E-37** · e4 Worked example, Lab steps 1 and 4 · "Every reject check is 0: the sample was loaded with them" · other (the prose reads rows the shown result cuts: `e4-checks` shows 5 of 10 rows, one of its six reject checks; `e4-quarantine` 5 of 6 (E-26's year row); `e4-credits` 5 of 33, where the prose reads 29 CC BY 4.0 datasets with 3,992 records and 4 CC0 1.0 datasets with 8) · Show the rows the prose reads. · **dropped for later** (the same change as D-28, G-38 and S-28, in handoff H14; no correctness, accessibility or budget check fails, and every number matches the full results, checked as `critwire_lab`).

Totals: 37 items — 35 accepted, 2 dropped (1 for later), 0 block, 0 design.
Scripts and outputs (`read.mjs`, `results.json`, `compare.ts`, `pgrun.sh`, `pgcheck.py`, `out-*.txt`, `verify.sql`, page text, HTML and full-page shots, and `fixes.py` + `simulate.py` (`simulate.txt`), which apply the accepted fixes to copies of the sources and check the rules above): `/srv/critter-ai/agent-state/missions/critwire-learn-finish/s22/`.

## Content changes

- F-1 · f1 Concept · "clauses" undefined; read as "write them in any order" · defines a clause, gives the written order, then the run order.
- F-2 · f1 Concept · `f1-ex` needs `OR`, never taught · new paragraph on `AND`, `OR`, `NOT`.
- F-3 · f1 Concept · `LIKE` and `%` undefined · same paragraph defines `LIKE` and `%`, with `'CC%'`.
- F-4 · f1 Worked example · `-- show: cards` unexplained · says what a comment is and what the page does with that one.
- F-5 · f1 Lab step 1 · "view" undefined · defines a view, links `/learn/schema/#species_taxonomy`.
- F-6 · f1 Lab step 3 · `OFFSET` read as counting pages · `LIMIT 5` / `OFFSET 5` count rows; rows 6 to 10.
- F-7 · f1 Exercise · GBIF never expanded · one sentence on what GBIF is.
- F-8 · f1 Check · whether column names count · "Column names don't count; the order of the columns does."
- F-9 · f2 Concept · `year`, `dataset_key` used before the table · table paragraph moved to the top; datasets defined.
- F-10 · f2 Concept · 6 of `f2-basis`'s 7 values unnamed · each basis value named.
- F-11 · f2 Worked example · `BETWEEN`, `count(*) - count(year)` unexplained · both explained.
- F-12 · f2 Result · why every dataset contributed · 400 datasets named = 400 rows (setup counts).
- F-13 · f2, f4 exercises and skips (Check) · right `sum` answers rejected against a `count` · `check.ts` compares numeric columns by value (commit `0eaf736`; no block, result or 004 change).
- F-14 · f3 Concept · `s.id` dot notation · explained.
- F-15 · f3 Concept · "a country holds many animals" (says where animals live) · "has records of many animals".
- F-16 · f3 Concept · `NOT EXISTS` / correlated subquery not shown before the exercise · one worked example of it.
- F-17 · f3 Lab step 5 · `GROUP BY west, south` against f2's run order · why it works, and where it doesn't.
- F-19 · f4 Worked example · "one CTE each" (two CTEs) · names the two CTEs and the main query.
- F-20 · f4 Lab step 1 · two subqueries read as side by side · one inside the other, said in order.
- F-21 · f4 Lab step 3 · aggregate inside a window aggregate · what each part adds up.
- F-22 · f4 Lab step 4 · "frame" undefined; 2010's `NULL` change · defines a frame; says why 2010 is `NULL`.
- D-1 · d1 Concept · "constraint" undefined · defines a constraint after the key.
- D-2 · d1 Worked example · GBIF's backbone undefined · says what it is.
- D-3 · d1 Lab step 7 · `DEFAULT 'genus'` unexplained · how a default fills existing rows.
- D-4 · d1 Lab step 7 · "trigger" undefined · defined inline.
- D-5 · d1 Lab step 8 · `::` (first cast) unexplained · says it converts a type.
- D-6 · d1 Exercise · identity column fails in DuckDB; numbering unsaid · number photos yourself; why IDENTITY fails here.
- D-7 · d1 Exercise → Check · probes inserted by position, rejecting a right table in another column order · probes name their columns (004, block files; results unchanged; commit `43a8338`); Check says any order.
- D-8 · d2 Worked example · first double-quoted name · what double quotes mark.
- D-9 · d2 Worked example · "its countries" read as where it lives · "the countries with open records of it".
- D-10 · d2 Lab step 2 · "stricter of the two" unclear · record's vs dataset's license, links the lab data page.
- D-11 · d2 Exercise · `INTEGER` id overflows · use `BIGINT`, defined.
- D-12 · d2 Exercise · answer's shape unsaid · five counts in one row, in order.
- D-13 · d3 Concept · transaction, `BEGIN`/`ROLLBACK` before d4 · one-line definition, links d4.
- D-14 · d3 Lab step 10 · `::text::text[]` unexplained · why the double cast; paired `unnest`.
- D-15 · d3 Lab step 16 · BRIN `actual rows`, `lossy` unclear · stand-in count, lossy pages, recheck count.
- D-16 · d3 Check · likeliest wrong index unnamed; `Incremental Sort` undefined · names `(species_id, year)`, explains Incremental Sort.
- D-17 · d4 Concept · "DDL" undefined · defined inline.
- D-18 · d4 Lab step 5 · `pg-session` unlinked · links setup's block, says why.
- D-19 · d4 Lab step 5 · statement numbers span both windows · says so.
- D-20 · d4 Exercise, Check · same text twice fails the log key · run 1 and run 2.
- D-21 · d5 Lab step 1 · "ACLs" undefined · expanded and defined.
- D-22 · d5 Check · `_`, `\_` in `LIKE` new · defined.
- D-23 · d6 Worked example · `%` as remainder · explained, 2026 → 2020.
- D-24 · d6 Worked example · `DECIMAL(12, 2)`, why the bound · type defined; bound refuses NaN; infinity unstorable.
- D-25 · d6 Lab step 5 · Darwin Core undefined · defined inline.
- D-26 · d6 Exercise · `||` never shown · defined with `'1990s'`.
- D-27 · d6 Exercise · answer's shape unsaid · one row, four columns, named.
- G-1 · g1 Concept · ellipsoid undefined · defined inline.
- G-2 · g1 Concept · standard parallels undefined · defined: latitudes that keep lengths exact.
- G-3 · g1 Concept, Worked example · `::` cast new; why `::numeric` · cast defined; `round(x, digits)` takes only numeric.
- G-4 · g1 Concept · UTM undefined · defined inline.
- G-5 · g1 How to look · WKT, PROJ undefined · both defined, g2 linked.
- G-6 · g1 Worked example · centroid undefined · defined inline.
- G-7 · g1 Lab step 2 · four lab tables never introduced · each table, admin-1, ecoregion, biome defined.
- G-8 · g1 Exercise · `ST_YMin`/`ST_YMax` only in Check · named in the task.
- G-9 · g2 Concept · OGC undefined · expanded.
- G-10 · g2 Concept · base64 defined only later · defined at first use.
- G-12 · g2 Concept → Lab step 3 · validity rule allowed Goiás's touching ring · "crosses or touches itself".
- G-13 · g2 DE-9IM · interior/boundary/exterior undefined · defined for polygons and points.
- G-14 · g2 Worked example · signed area undefined · defined inline.
- G-15 · g2 Lab step 4 · "the spatial index" never introduced · names the lab file's geom indexes; links d3, g5.
- G-16 · g3 Concept · ambiguous "its" (index on records) · names `occurrences.geom`'s index; links d3, g5.
- G-17 · g3 Concept · 1:50m undefined · scale explained, 1:10m named.
- G-18 · g3 Lab step 2 · `GROUP BY 1` by position · explained.
- G-19 · g3 Lab step 3 · `string_agg` undefined · explained, `FR+GF` follows.
- G-20 · g3 appendix · IUCN, shapefile, SIS id undefined · each defined; range-word count unchanged.
- G-21 · g3 Check · `ROLLUP`/`GROUPING` unexplained · total row and its label explained.
- G-22 · g3 Check · `MATERIALIZED`, inline undefined · both explained.
- G-23 · g4 Lab step 1 · "partition" wrong term · "not overlapped (a coverage, g2)".
- G-24 · g5 Exercise → Check · plan list named the answer's index, rejecting a right unnamed one · `-- plan: Index Scan using` (004, block file; result unchanged; commit `1feed52`).
- G-25 · g6 Concept · why `ST_Contains`, not g3's `ST_Covers` · reason given; step 1's check named.
- G-26 · g6 Worked example · set-returning `ST_HexagonGrid` in `FROM` · explained, LATERAL linked (f3).
- G-27 · g6 Lab step 3 · `ST_Translate` never named · named and explained.
- G-28 · g7 Concept · nodata, band undefined · both defined.
- G-29 · g7 Concept · GDAL, driver, raster2pgsql undefined · each defined.
- G-30 · g7 Concept, Lab step 3 · wrong: "100 m by 100 m on the equator" · cell height 99.4/99.8 m stated; "0.978 of a 100 m square".
- G-31 · g7 Concept · per mille undefined · "share in thousandths".
- G-32 · g7 Data · mosaic, resample undefined · both defined.
- G-33 · g7 Data · `ST_MakeEnvelope` unexplained · argument order shown.
- G-34 · g7 Worked example · `generate_series` unexplained · explained.
- G-35 · g7 Lab step 4 · `DISTINCT ON` (d4, off path) · explained with this query's `ORDER BY`.
- G-36 · g7 Lab step 4 · prose contradicted result (most records are on the majority) · reworded with 625/1,991, 344/1,225, 8+70.
- G-37 · g7 Check · "same pattern, larger" read as contradiction · says which classes, which direction.
- S-1 · s1 Concept · "fix" undefined · defined inline.
- S-2 · s1 Concept · hash undefined · defined inline.
- S-3 · s1 Worked example · "below the cut" (page shows all rows once run) · "The last two rows".
- S-5 · s1 Lab step 4 · `area` column undefined · defined (Hawaii, Azores).
- S-6 · s1 Exercise · answer's shape unsaid · one row per species, five columns, share to one decimal.
- S-7 · s2 Concept · Poisson, variance undefined · both defined.
- S-8 · s2 Concept · z-score, standard error undefined · both defined.
- S-9 · s2 Worked example · `s4-cells` two lessons ahead, unlinked · linked to s4's block.
- S-10 · s2 Lab step 1 · `<->` (g5, off path) · defined with its `ORDER BY`.
- S-11 · s2 Lab step 1 · "twice as strong" wrong for R · R 0.548 → 0.329, z roughly doubles.
- S-12 · s2 Lab step 1 · p-value used before defined · defined, ±1.96 and −26.1.
- S-13 · s2 Lab step 3 · Gaussian undefined · bell-shaped bump explained.
- S-14 · s3 Concept · Σ, `y_j` undefined · both explained.
- S-15 · s3 Lab step 2 · 12 countries as eight pairs read as miscount · "make up", five of them France's.
- S-16 · s3 Lab step 3 · three shown islands unnamed · Comoros, Sri Lanka, Philippines named; cut rows said.
- S-17 · s4 Concept · devil records in New Mexico unexplained · museum specimens in Albuquerque.
- S-18 · s4 Concept · standard deviation → variance jump; "closed form" · joined, s2 linked; "a formula".
- S-19 · s4 Concept · pseudo p-value, why 1/1000 · defined (count + 1 over shuffles + 1).
- S-20 · s4 Lab step 4 · seed undefined · defined.
- S-21 · s5 Concept · null hypothesis, standard normal undefined · both defined after Q50's text.
- S-22 · s5 Concept · "share" read as summing to I · "part … average to it".
- S-23 · s5 Concept · false positive, `p_(k)` undefined · both explained.
- S-24 · s5 Lab step 2 · low-high row never read · 34 at p ≤ 0.05, 2 after correction.
- S-25 · s5 Exercise · "the record" read as one record · "How many of the devil's records".
- S-26 · s6 Concept · degrees of freedom, χ²'s p undefined · both explained.
- S-27 · s6 Lab step 2 · "highest ratios … at the coast" (lakes are second) · "Some of the highest".
- E-1 · e1 Concept · Python assumed, never said · client is Python; Python's tutorial linked.
- E-2 · e1 Concept (Two ways in) · API, GET/POST, headers, status code undefined · defined before the two APIs.
- E-3 · e1 Concept (Two ways in) · DOI undefined · defined, `https://doi.org/` form.
- E-4 · e1 Concept (Pin the taxonomy) · taxa, checklist undefined · both defined.
- E-5 · e1 Worked example · JSON undefined · request = Python dict sent as JSON; JSON defined.
- E-6 · e1 Worked example · geospatial issue, "present" unexplained · both explained.
- E-7 · e1 Check · naive datetime undefined · "one with no time zone".
- E-8 · e2 Concept (Staging) · UTF-8, Latin-1, encoding undefined · encoding defined, é example.
- E-9 · e2 Concept (Typed tables) · skill line promises upserts, none shown · `INSERT … ON CONFLICT` named, d4 + e3 linked.
- E-10 · e2 Concept (Check before you cast) · `pg_input_error_info(…).message` a syntax error · row of four fields; brackets before the dot.
- E-11 · e2 Worked example · `TEMP` table undefined · defined.
- E-12 · e2 Worked example · "gains a line break" misread; ↵ unexplained · `\n` becomes a break, shown as ↵.
- E-13 · e2 Lab step 2 · SRID undefined · defined, WGS 84; g1 linked.
- E-14 · e2 Lab step 4 · GeoDataFrame undefined · defined.
- E-15 · e2 Lab step 4 · EPSG, buffer, why metres · all three explained; g4 linked.
- E-16 · e3 Concept · seed undefined · defined.
- E-17 · e3 Concept · md5 undefined · fingerprint like e1's sha256, 32 hex digits.
- E-18 · e3 Worked example · browser shows no hash to match · "value for value, `ids_md5` included".
- E-19 · e3 Lab step 1 · run id undefined · `load_runs` keyed by run id (batch sha256).
- E-20 · e3 Lab step 2 · four runs, three inputs named · A, A again (skipped), B, A once more.
- E-21 · e3 The case study · "the registry" undefined · `data/base.json` named.
- E-22 · e3 The case study · derived-dataset DOI, deposit ahead of e4 · defined, e4 linked; "files it points at".
- E-23 · e3 Exercise · `COPY … TO STDOUT` in Python never shown · explained, e2 linked.
- E-24 · e4 Concept · abundance, effort, GPS fix undefined · defined; "positions logged by a GPS collar".
- E-25 · e4 Worked example · s1 off path · f2 (where 1599 was found) linked first, s1 after.
- E-26 · e4 Lab step 1 · "each breaks one … except the last" contradicts 9000000001 · records named by id.
- E-27 · e4 Lab step 2 · list role undefined · defined.
- E-28 · e4 Exercise · "first key" with no order · "in key order, the lowest".
- E-29 · e5 Concept · traceback, stderr undefined · both defined.
- E-30 · e5 Concept (Scheduler's environment) · cron, systemd, profile, crontab, unit undefined · all defined.
- E-32 · e5 Concept (Logs) · journal undefined · systemd's log, `journalctl`.
- E-33 · e5 Concept (Restart) · advisory lock undefined · defined.
- E-34 · e5 Lab step 2 · "each line is one process" wrong for indented lines, run 7 · `run` lines vs read-back lines.
- E-35 · e5 Scheduling it (cron) · crontab fields, `>>`, `2>&1` undefined · five fields explained, `17 4 * * 1` read; redirects explained.
- E-36 · e5 Scheduling it (systemd) · `%h`, `Type=oneshot` undefined · both explained.

## Guides used

- S8 · `color`: ERD and diagram images opt out of forced recolouring, the ERDs on a white mat (`--mat` left out of the forced map), and disabled buttons take `GrayText` at full opacity ("Use `forced-color-adjust: none` only where color is essential information"; "Define system color fallbacks for color tokens using `@media (forced-colors: active)`").
- S8 · `form-factor-adaptation`: `--target` (24 px, 44 under `(pointer: coarse)`) as a minimum on every button, summary, crumb and the wordmark, not on links in running text ("Make every control at least 24×24 CSS pixels (WCAG 2.5.8), and at least 44×44 on touch screens"; "Links inside sentences are exempt.").
- S8 · `motion`: smooth scroll only inside `no-preference`, none declared and then cancelled ("default to the static state and enable the animation inside `@media (prefers-reduced-motion: no-preference)`").

## Code review (Astra)

## Code review (Gemini)

## Code review (Fable)

## Release

## Decisions

- 2026-11-29 · Lead (Steps): `$S/runs/handover` (Baseline's e2e) may be pruned by C13 at S7's run. Why: the brief's Disk note keeps only the last two e2e folders under `$S/runs/`; the never-delete rule covers the final Verification's artifact (`$F/e2e`), and `$B` stays the "before". Its result is in Baseline.
- 2026-11-29 · Lead (Steps): review fixes are `S32+` below the ticked S31 (C10), not "before Verification"; the final-Verification unit reruns V1–V12 after them. Tour and handoff checks live in V12; V8 passes only when empty (C11 over the brief's V8 wording).
- 2026-11-29 · Architect (revision): Scope adds `AGENTS.md` and `docs/recovery.md`, outside the Brief's Scope. Why: `AGENTS.md:45` sends state outside Git (S7's diagram profile) to `docs/recovery.md`, and AGENTS.md lists every build refusal and spec, which S1–S8 add to (`tokenErrors`, `idErrors`, `splitHead`, `sectionIndex`, S7's diagram tokens, `e2e/learn-ui.spec.ts`). Edits: C17 (S7, S31); nothing else in those files.
- 2026-11-29 · S6: the lesson h1's module id joins the specimen tag now (Visual direction lists it with the map's tags and prev/next), and `.module-id` is Atkinson, not mono (Visual direction, Type); `.block-id` stays mono. The recipe's first rule is a plain selector list, not `:is()`: `:is()` takes its most specific argument (`.card .label`, 0,2,0) for all, so each use's own `--notch`/`--fill` overrides (`ol.modules > li`, `h1 .module-id`) would lose. `LEARN_CRUMB` moved beside `crumbsHtml` in `frame-html.ts` (both exported) so `pages.ts` and the track pages share one first crumb. The track page's tray is `ol.modules.wide` itself (fern, as the map's `section.track`), no wrapper. The playground's content sits in `div.playground` (the layout owns `main`, so it can't take a class): rail with h2 "Tables" and its note "Each links to its columns in the schema" (replacing the paragraph before the list), and the editor becomes a bench card (`.block.editor#playground`, head strip + body); ids and `[data-run]` kept (F2); the grid's 4th row is `1fr` so a tall rail doesn't spread the title, lead and editor. The hours badge is `li.hours` (plain text beside the tool chips), so MH9's badge string changed with its prev/next strings. Prev/next cards' link names read "Previous Group and aggregate f2" (spaces between the card's block parts). The masthead's tag drawing is filled fern, since it sits in `main` on paper, not in the band as in the mock. 18 bare lab lists got `class="steps"`; the other 15 modules already had it, but no CSS did, so `ol.steps` now draws its moss rings on all 33. No modern-web-guidance guide was newly consulted (the mock CSS and Orca §2.6 carried the patterns).
- 2026-11-29 · S7: the token guard reads every custom-property declaration in a diagram file (`--font-*` aside), not a `:root` block: the SVG exports carry theirs as `#<name>-root { … }`, so a `:root`-only parser would find nothing in 22 files. No colour declaration at all refuses (never passes). One error per file lists each problem (`--x is A, not B`; `--x missing`; `--x isn't a family token`) and the fix (recolour from `DIAGRAM_TOKENS`, re-export; default skin → the machine's profile, `docs/recovery.md` §2). Values compare case- and space-insensitive. Tests DG7–DG14 pin the family's values as literals, not the constant. The profile: the 9 family rows set, a `read` row added, `link` kept but marked "not in critwire's family: its build refuses `--link`", `ink-strong` untouched (no diagram uses it). Re-export proven byte-stable first: the 22 unchanged sources re-exported equal HEAD's SVGs byte for byte; after the swap each SVG differs from HEAD only in its token block (`s7-diffcheck.sh`, no output). WSL's profile: handoff H13. No modern-web-guidance guide consulted (no HTML/CSS change).
- 2026-11-29 · S8: **pixel comparer** (the two-run check printed a line: `playground-375-light` alternates between two hashes, ±2 colour levels on the Run button's edge, antialiasing; f3's index highlight also differed, fixed at its cause: each shot now starts at the page top, pointer off, focus cleared, first index entry current). `e2e/learn-screens.spec.ts` compares, only with `LEARN_SCREENS_APPROVED=<dir>`, each shot `<dir>/<group>/<shot>.png` holds, by `expect.soft(page).toHaveScreenshot([group, shot], { fullPage: true, animations: "allow" })` (`playwright.config.ts` `expect.toHaveScreenshot.pathTemplate` = `<dir>/{arg}{ext}`; Playwright's default threshold, `maxDiffPixels` 0); plain `pnpm e2e` compares nothing. Proven on one build (`$S/s8/comparer-proof.log`): 15 approved shots pass, a doctored one fails by name. It replaces "Shots and approvals" as follows (C4):
  - **Record** (checkpoint n): the approval record's `cp` into `$S/approved/<group>/` (unchanged; its `.sha256` file stays as the list, no longer the guard).
  - **Guard** (checkpoint item 4, V8): `LEARN_SCREENS_APPROVED=$S/approved E2E_ARTIFACTS=$S/runs/gate-<n>/guard pnpm exec playwright test e2e/learn-screens.spec.ts 2>&1 | tee $S/s<c>/guard.log`: exit 0. Each `<shot> moved from its approved shot` is a moved shot; its expected, actual and diff PNGs are under `guard/test-results/`. Inside the gate's run folder, so the Disk prune never removes a gate run for it.
  - **Update** (re-record an intended move): the plan's re-record command (`R=$S/runs/gate-<n>`; copies the PNG, rewrites its `.sha256` line), then the guard again (`guard-after.log`): it passes, and a second move of that shot fails again.
- 2026-11-29 · S8 (code): `button` and `summary` take `--target` as a minimum (summary by block padding, so its marker stays); crumbs and the wordmark `inline-flex` at `--target`; `body { overflow-wrap: break-word }` (g7's long coordinates and a citation pushed 375 px at 200% text sideways; only breaks what would overflow); a Power BI block's inputs table sits in `div.table-wrap` (setup's sha256s, 379 px at 200%; `module-html.ts`, not a closure file). `nav.ts`: a swap lands with `behavior: "instant"` and `focus({ preventScroll: true })`, so the new smooth scroll applies only to same-page jumps. Forced colors: selected tab `text-decoration: underline` (its bar stays). learn-ui's No JS test runs with `reducedMotion: "reduce"`, as the repo's other anchor-clicking tests do: with smooth scroll the Schema link was still moving when clicked. For S31's AGENTS.md pass: `LEARN_SCREENS_APPROVED` and learn-ui's S8 checks belong in its e2e lines.
- 2026-11-29 · S9: learn-screens in compare mode (`LEARN_SCREENS_APPROVED`) is `test.slow()` (90 s): proving the new `$S/approved/shared/` with the comparer (not required at n = 2, run so checkpoint 3's guard isn't its first use), data's test overran 30 s (each full-page `toHaveScreenshot` shoots again until two match) and passed in 40.5 s with it; plain `pnpm e2e` unchanged. All 24 shared shots matched on that second run (`$S/s9/guard-preview.log`). Tour 2 says Power BI blocks are copied from the page (no `.m`/`.dax` download exists) and dark mode follows the device (no site switch).
- 2026-11-29 · S10 (block F-13): **accepted**, fixed in Check, not in a block. Real error (an exercise unsolvable by the taught method): DuckDB's `sum` of integers is HUGEINT, which `engine.ts` `cell` hands over as DECIMAL text (`decimalText`), while `count` comes as BigInt; `check.ts` `cellEq` then falls to `===` and rejects the right rows (`f2-ex` by Concept's `sum(CASE …)`, `f2-skip` by `FILTER`, `f4-skip` by `count(year)`). S11 does it as its own commit: failure cases first in `scripts/learn/exercise.test.ts` (sum vs count both ways; scaled DECIMAL vs DOUBLE; VARCHAR `'175'` still ≠ 175; learn-browser's wrong answers still fail), then `checkResult` compares a column both results mark numeric (`Result.numeric`, S5) by value, DECIMAL text as BigInt when integral, else Number. No block, result or 004 change; `check.ts` isn't in learn-check's closure, so labs stay fresh. Not a design change. Other tracks' browser exercises get the same fix; later reads needn't re-report it. F-18, F-23 (for later) → handoff H14.
- 2026-11-29 · S11: learn-browser's runaway query (`range(10⁸) × range(10⁸)`, both Reset/Stop tests) ran DuckDB-WASM out of memory (488 MB) within seconds, since its cross join holds one side (≈ 800 MB) in memory; when the error beat the test's busy check, the test failed (3 of 5 runs on the S11 build; passed at gate 2 by timing). Now one shared `ENDLESS` with a 20,000-row side: 2·10¹² rows, runs until Stop or Reset, 12/12. A test fix, not a product change; in F-13's commit, as it surfaced in that commit's check. F-13's other-form answers (`f2-ex` by `sum(CASE …)`, `f2-skip` by `FILTER`, `f4-skip` by `count(year)`) are a learn-browser test, seen failing on the old build. The column-order hint reads each result's own numeric columns by value (positions no longer line up there); the verdict needs both.
- 2026-11-29 · S13 (block D-7): **accepted**. Real error (an exercise rejects a correct answer): `d1-ex-same-url`, `d1-ex-no-species`, `d1-ex-license` insert into `species_photos` without a column list, so a right table declared in another column order fails the wrong constraint. S14 does it as its own commit, the 004 way: each probe names `(photo_id, species_id, url, license, credit)`, Check gains one sentence; the reader saw the named-column probes render byte for byte as their snapshots, so no recorded result moves (`learn:port --check all` and `--update` prove it). D-28 dropped for later → handoff H14.
- 2026-11-29 · S15: **f3-1280-light re-recorded** (intended; foundations group). Not content: Chromium resolves the mono stack's `monospace` (no SF/Menlo/Consolas here) to DejaVu Sans Mono at first layout and to Liberation Mono once a full-page capture overrides the device metrics (CDP `CSS.getPlatformFontsForNode`, every page: setup, f3, d3). That first capture paints Liberation but keeps DejaVu's page height, so each page's first shot (`<page>-1280-light`) could carry a stale height; f3 at 1280 wraps differently, so its approved shot had 28 px of extra blank at the foot (rows 0–10,497 identical), and the comparer's retakes (10,498 px) failed it 3/3. Surfaced now because checkpoint 4 is the first guard over f3 (foundations was approved after S12's guard). Fix in `e2e/learn-screens.spec.ts`: one throwaway full-page capture per page before its shots, so every shot is in the steady state (proof `$S/s15/fix-proof.log`: f3-1280-light 10,498 px, equal to the guard's actual; the other 3 f3 shots byte-identical). The product's font stack is untouched: a visitor's browser resolves it once. First-pass logs `$S/s15/first-pass/`.
- 2026-11-29 · S16 (block G-24): **accepted**, the block way, not the prose alternative. Real error (an exercise rejects a correct answer): `g5-ex`'s `-- plan: Index Scan using occurrences_geography_idx`, shown as "What the plan must show", names an index the Exercise never asks for; Concept's unnamed `CREATE INDEX` gives `occurrences_geom_idx1`, whose right plan fails the list. Why the block: the Check already says "your index", and `-- plan: Order By: ((geom)::geography <->` still pins the geography index, so the list should test the plan, not a name. S17 does it as its own commit, the 004 way: that line becomes `-- plan: Index Scan using` in 004 and `site/learn/sql/g5-ex.sql`; SQL and recorded result unchanged (`learn:port --check all`, `learn:check --update` prove it). G-38 dropped for later (same change as D-28; H14 gains its cases). G-11 dropped (setup defines GEOS).
- 2026-11-29 · S18: **8 shots re-recorded** (intended): `setup-*` (shared) and `d3-*` (database-architecture), each 4 shots, 46–64 px. Cause: the "Checked <date> on PostgreSQL …" line those pages print moved 2026-11-02 → 2026-11-29, since S17's G-24 commit (`1feed52`) ran `learn:check --update`, which stamps `checked.json`'s `checked` date. Diff bbox is that line only (`setup-1280-light` x 406–424, y 4471–4482; d3 same x). Not in the hash diff (it covers `dist/learn/data/` and `dist/index.html`). Any later `--update` moves them again; that checkpoint re-records them the same way.

## Log

- 2026-11-29 06:58 UTC · Baseline: venv ok, typecheck ok, test 849/849, plain build ok, hash diff empty, e2e 213/213 (`$S/runs/handover`); Orca plan `continued:` added.
- 2026-11-29 07:04 UTC · Architecture: architect wrote the short section (approved design pointer, brief changes C1–C13, fit F1–F6 for S6/metrics, risks); no code, no checks needed.
- 2026-11-29 07:13 UTC · Fable review: APPROVE WITH CHANGES, 3 MUST-FIX (pipefail on piped checks; fix/deferral step order vs runner; V8 after checkpoint 9), 2 missed (design-change rule, AGENTS.md/recovery.md); plan-only, no checks needed.
- 2026-11-29 07:16 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (pipefail; step order vs runner/S7 retry; per-shot digest after intended changes; full learn:check loop after page edits; S7 diagram profile in recovery.md), 2 SHOULD-CONSIDER; plan-only, no checks needed.
- 2026-11-29 07:25 UTC · Revision: architect resolved all 8 MUST-FIX + 2 MISSED (new C14 pipefail, C15 fix/insert order, C16 learn loop in page-editing steps, C17 AGENTS.md/recovery.md; C2, C4, C6, C7, C10, C11 revised); 4 SHOULD-CONSIDER taken; Scope Decision added; plan-only, no checks needed.
- 2026-11-29 07:39 UTC · Steps: planner wrote S6–S31 (26 steps, Orca numbers, C1–C17/F1–F6 applied), shared subsections (Every step prelude, Shots, Checkpoint n, Tours, After S31 review/release units), V1–V12 per C11, C8 sections; 2 Decisions; plan-only, no checks needed.
- 2026-11-29 08:14 UTC · S6: map masthead in main (h1, lead, inline tag drawing), intro beside "Course pages", fern track trays of module tags (`li[data-module]` specimen tags; `.badges` tools + `li.hours`; paper fill when done); track page crumbs (exported `crumbsHtml`, `LEARN_CRUMB`) and one-per-row tray; prev/next cards with tags; lesson h1 id as a tag; playground rail + bench card (ids kept); `ol.steps` moss rings (18 lists classed); MH9 strings. typecheck ok; test 849/849; learn loop (draft build, whole learn:check ok, checked.json unchanged, plain build) ok; hash diff empty; learn-map/browser/labs/walk/ui 117/117; artifacts `$S/runs/s6`, logs `$S/s6/`.
- 2026-11-29 08:29 UTC · S7: `DIAGRAM_TOKENS` + `checkDiagrams` token guard (DG7–DG14 seen failing first); 22 sources' token blocks swapped by recolor.mjs's SWAP, 22 SVGs re-exported (`export_svg.py --system-fonts`; each differs from HEAD only in its token block); profile set (`$S/diagram-profile/critwire.md{,.orig}`); handoff H13 (WSL profile); `docs/recovery.md` §2, AGENTS.md diagrams line. typecheck ok; test 857/857; plain build ok; hash diff empty; learn-walk/screens/labs 74/74; artifacts `$S/runs/s7`, logs `$S/s7/`.
- 2026-11-29 09:36 UTC · S8: learn-ui Phone (6 pages × 320/375/375 text 200%/640, targets ≥ 24; 4 pages ≥ 44 on touch), Reduced motion, Forced colors seen failing first; CSS fixes (targets, summary, crumbs, wordmark, break-word, smooth scroll under no-preference, forced tab underline, GrayText disabled, images `forced-color-adjust: none` + white ERD mat), Power BI inputs in `table-wrap`, `nav.ts` instant swap scroll; learn-screens + track/playground/data (15 × 4) waiting for fonts and image decode from a fixed state. Two-run check: 1 line (antialiasing) → pixel comparer (Decisions). typecheck ok; test 857/857; plain build ok; hash diff empty; learn-ui/screens/walk/map/labs/browser 144/144; artifacts `$S/runs/s8`, logs `$S/s8/`.
- 2026-11-29 10:18 UTC · S9: checkpoint 2. Plain build ok; hash diff empty; e2e 228/228 (none skipped/flaky, learn-timing incl., `$S/runs/gate-2`); budget 30/30 ok (LCP ms before → after: map 96→96 / 76→84, f3 96→164 / 96→108, playground 76→84 / 72→80; CLS max 0.033→0.030; before-first-run +38,803 B per page, cap +120,000); gate record 60 shots, shared approval 24 shots; no guard (n = 2); handoff: no done items. Fix: learn-screens `test.slow()` in compare mode (Decisions); typecheck ok, test 857/857, compare-mode learn-screens 15/15. Tour `plans/tours/learn/2-shared{,-answers}.md`. Logs `$S/s9/`.
- 2026-11-29 10:33 UTC · S10: clarity read Foundations (architect, 1280 light on :4310): 23 items, 20 accepted, 2 dropped for later (F-18, F-23 → handoff H14), 1 block (F-13, Check's sum-vs-count compare; accepted, Decisions), 0 design; all 31 browser blocks match their snapshots. Plain build ok (`$S/s10/build.log`); origin/main c3c7b2b; handoff: no done items.
- 2026-11-29 11:18 UTC · S11: applied Foundations: F-13 in its own commit (`check.ts` by-value numeric compare; CK11–CK14 and learn-browser other-form test seen failing first; runaway-query flake fixed, Decisions), then 20 prose items in f1–f4 (Content changes). typecheck ok; test 861/861; learn loop ok (whole learn:check ok, `checked.json` unchanged); port --check all ok; hash diff empty; learn-labs/walk/map/browser 90/90; artifacts `$S/runs/s11`, logs `$S/s11/`. No guide consulted (prose and a pure compare). Expected moves at checkpoint 3: f3 shots (prose).
- 2026-11-29 11:45 UTC · S12: checkpoint 3. Plain build ok; hash diff empty; e2e 229/229 (none skipped/flaky, learn-timing incl., `$S/runs/gate-3`); budget 30/30 ok (LCP ms baseline → now: map 96→100 / 76→84, f3 96→116 / 96→104, playground 76→80 / 72→76; CLS max 0.030); guard (pixel comparer) 15/15, no shared shot moved; gate record 60 shots, foundations approval 4 f3 shots (S11's prose is their baseline); handoff: no done items. Tour `plans/tours/learn/3-foundations{,-answers}.md`. Logs `$S/s12/`.
- 2026-11-29 12:08 UTC · S13: clarity read Database architecture (architect, 1280 light on :4310): 28 items, 26 accepted, 1 dropped for later (D-28 → handoff H14), 1 block (D-7, d1's Check probes insert by position; accepted, Decisions), 0 design; all 30 browser blocks match their snapshots, 71 recorded PostGIS results read. Plain build ok (`$S/s13/build.log`); origin/main c3c7b2b; handoff: no done items.
- 2026-11-29 12:58 UTC · S14: applied Database architecture: D-7 in its own commit (`43a8338`: d1-ex's 3 probes name their columns in 004 + block files, Check sentence; learn-browser d1-ex reordered table seen failing first; port --check all ok; learn:check --update moved nothing), then 26 prose items in d1–d6 (Content changes). typecheck ok; test 861/861; learn loop ok (whole learn:check ok, `checked.json` unchanged); hash diff empty; learn-labs/walk/map/browser 90/90; artifacts `$S/runs/s14`, logs `$S/s14/`. No guide consulted (prose and a block). Expected moves at checkpoint 4: d3 shots get their baseline (prose); no shared or f3 shot should move.
- 2026-11-29 14:03 UTC · S15: checkpoint 4. First pass: guard failed f3-1280-light (stale first-shot height from a mono font re-resolve; Decisions), fixed in learn-screens (throwaway capture first; typecheck ok), restarted at item 1. Plain build ok; hash diff empty; e2e 229/229 (none skipped/flaky, learn-timing incl., `$S/runs/gate-4`); budget 30/30 ok (LCP ms baseline → now: map 96→100 / 76→84, f3 96→116 / 96→104, playground 76→80 / 72→72; CLS max 0.030); guard 14/15 → f3-1280-light intended (spec fix), re-recorded; guard-after 15/15 (shared, foundations, new d3); gate record 60 shots, database-architecture approval 4 d3 shots; handoff: no done items. Tour `plans/tours/learn/4-database-architecture{,-answers}.md`. Logs `$S/s15/`.
- 2026-11-29 14:27 UTC · S16: clarity read GIS in SQL (architect, 1280 light on :4310): 38 items, 35 accepted, 2 dropped (G-38 for later → handoff H14; G-11 covered by setup), 1 block (G-24, g5-ex's plan list names the answer's index; accepted, Decisions), 0 design; no browser blocks on g1–g7, 46 recorded PostGIS results read; g7 raster blocks all `-- needs: raster`, slowest 7.0 s (`g7-country`). Plain build ok (`$S/s16/build.log`); handoff: no done items.
- 2026-11-29 15:08 UTC · S17: applied GIS in SQL: G-24 in its own commit (`1feed52`: g5-ex `-- plan: Index Scan using` in 004 + block file; probe as critwire_lab, Concept's unnamed index `occurrences_geom_idx1`, seen failing before, passing after, `s17/g5ex-probe.mts`; port --check all ok; learn:check --update: only g5-ex's key moved, result unchanged), then 35 prose items in g1–g4, g6, g7 (S16's `fixes.py` via `s17/apply.py`; Content changes). typecheck ok; test 861/861; learn loop ok (whole learn:check ok, `checked.json` unchanged); port --check all ok; hash diff empty; learn-labs/walk/map/browser 90/90; artifacts `$S/runs/s17`, logs `$S/s17/`. No guide consulted (prose and a block). Expected moves at checkpoint 5: g3, g7 shots (prose).
- 2026-11-29 15:43 UTC · S18: checkpoint 5. Plain build ok; hash diff empty; e2e 229/229 (none skipped/flaky, learn-timing incl., `$S/runs/gate-5`); budget 30/30 ok (LCP ms baseline → now: map 96→100 / 76→80, f3 96→128 / 96→108, playground 76→88 / 72→80; CLS max 0.030); guard 13/15 → setup ×4, d3 ×4 intended (S17's `--update` moved the Checked date; Decisions), re-recorded; guard-after 15/15 (shared, foundations, database-architecture, new gis-in-sql); gate record 60 shots, gis-in-sql approval 8 g3/g7 shots; handoff: no done items. Tour `plans/tours/learn/5-gis-in-sql{,-answers}.md`. Logs `$S/s18/`.
- 2026-11-29 16:06 UTC · S19: clarity read Spatial statistics (architect, 1280 light on :4310): 29 items, 26 accepted, 3 dropped (S-28, S-29 for later → handoff H14; S-4 covered by f1's Dialects), 0 block, 0 design; all 6 browser blocks (s1) match their snapshots, 35 recorded results read, 21 PostGIS blocks rerun as critwire_lab equal `checked/` (slowest `s3-knn` 8.9 s); simulate.py: 26 edits, 24 qa-fixes rows, COPY_LINE intact, 0 problems (`/srv/critter-ai/agent-state/missions/critwire-learn-finish/s19/`). Plain build ok (`$S/s19/build.log`); origin/main c3c7b2b; handoff: no done items.
- 2026-11-29 16:36 UTC · S20: applied Spatial statistics: 26 prose items in s1–s6 (S19's `fixes.py` via `s20/apply.py`; Content changes); no block, no SQL–PySAL pair moved. typecheck ok; test 861/861; learn loop ok (whole learn:check ok, `checked.json` unchanged); port --check all ok; hash diff empty; learn-labs/walk/map/browser 90/90 (QA rows incl.); artifacts `$S/runs/s20`, logs `$S/s20/`; origin/main c3c7b2b; handoff: no done items. No guide consulted (prose). Expected moves at checkpoint 6: s4, s5 shots (prose).
- 2026-11-29 17:07 UTC · S21: checkpoint 6. Plain build ok; hash diff empty; e2e 229/229 (none skipped/flaky, learn-timing incl., `$S/runs/gate-6`); budget 30/30 ok (LCP ms baseline → now: map 96→100 / 76→84, f3 96→116 / 96→108, playground 76→80 / 72→76; CLS max 0.030); guard 15/15, no recorded shot moved (no `--update` since S18); gate record 60 shots, spatial-statistics approval 8 s4/s5 shots; guard-after 15/15 over the new approvals (so checkpoint 7 isn't their first comparison); handoff: no done items. Tour `plans/tours/learn/6-spatial-statistics{,-answers}.md`. Logs `$S/s21/`.
- 2026-11-29 17:40 UTC · S22: clarity read ETL (architect, 1280 light on :4310): 37 items, 35 accepted (E-1's Python-tutorial link kept: setup links no Python reference, e1 is the track's first Python lesson), 2 dropped (E-37 for later → handoff H14; E-31 covered by setup), 0 block, 0 design; the 1 browser block (`e3-pick`) matches its snapshot, 29 recorded results read, 6 PostGIS blocks rerun as critwire_lab equal `checked/` (slowest `e4-checks` 0.21 s); simulate.py: 38 edits, 15 qa-fixes rows, 0 problems, `e4-list-rows` the only native/introduced (`/srv/critter-ai/agent-state/missions/critwire-learn-finish/s22/`). Plain build ok (`$S/s22/build.log`); origin/main c3c7b2b; handoff: no done items.
- 2026-11-29 17:56 UTC · S23: applied ETL: 35 prose items (38 edits) in e1–e5 (S22's `fixes.py` via `s23/apply.py`; Content changes); no block, no result moved; native/introduced still only in `e4-list-rows`. typecheck ok; test 861/861; learn loop ok (whole learn:check ok, `checked.json` unchanged); port --check all ok; hash diff empty; learn-labs/walk/map/browser 90/90 (QA rows incl.); artifacts `$S/runs/s23`, logs `$S/s23/`; origin/main c3c7b2b; handoff: no done items. No guide consulted (prose). Expected moves at checkpoint 7: e2 shots (prose).
- 2026-11-29 18:31 UTC · S24: checkpoint 7. Plain build ok; hash diff empty; e2e 229/229 (none skipped/flaky, learn-timing incl., `$S/runs/gate-7`); budget 30/30 ok (LCP ms baseline → now: map 96→104 / 76→84, f3 96→160 / 96→108, playground 76→84 / 72→76; CLS max 0.030); guard 15/15, no recorded shot moved (no `--update` since S18); gate record 60 shots, etl approval 4 e2 shots; guard-after 15/15 over the new approvals; handoff: no done items. Tour `plans/tours/learn/7-etl{,-answers}.md` (numbers spot-checked against `checked/e2-copy`, `e3-snapshot`, `e5-ex`). Logs `$S/s24/`.

## Summary
