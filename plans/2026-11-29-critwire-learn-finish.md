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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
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

## Architecture review (Fable)

## Architecture review (Astra)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-11-29 06:58 UTC · Baseline: venv ok, typecheck ok, test 849/849, plain build ok, hash diff empty, e2e 213/213 (`$S/runs/handover`); Orca plan `continued:` added.

## Summary
