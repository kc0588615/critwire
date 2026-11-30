// learn:check's PostGIS block runner (plan D3 step 4, S3; spike pg-engine.ts, run-queries.ts runBlock), on critwire_dev
// as critwire_lab, under the lab lock (withLabSchema). Written before the code, seen failing first. Fixture blocks only;
// §0's real blocks run from S5. Failure modes:
// PC1: the session isn't pg-session's (search_path, the 60 s timeout, the lab role) → assertSession refuses it; the
//      pg-session block as 004 §0 has it shows the runner's search_path, with 004's hash.
// RP1: a session that can't start → openSession rejects before any block runs.
// RP2: a geometry, geography, raster or bytea column → the block fails naming the column and the fix.
// RP3: values render as DuckDB's do (int8 digits, numeric text, float8, NULL, bool, date text), with the spike's hash.
// RP6/RQ12: a statement error without `-- expect: error` → fails naming the statement; the next block runs clean.
//      A server WARNING fails the block.
// RP7: a block over its time → cancelled, fails naming the time; the session still runs the next block.
// RP12: several rows without ORDER BY → fails; an EXPLAIN's lines are ordered; EXPLAIN in a comment doesn't count.
// SC6: a `-- plan:` assertion the plan breaks → fails naming the header line.
// RQ13: `-- expect: error` that doesn't hold (it ran, another error, an earlier statement failed) → fails; one that
//       holds renders the error.
// RQ14: a block's changes reach the next block → every block runs in BEGIN … ROLLBACK; `-- after:` blocks run first,
//       in the same transaction.
// RQ21: the result isn't the last statement's → it is.
// LK1–LK3, LK5: a learn_ role or schema a block would leave a learner's psql → fails naming it (after an expected
//       error too); a DROP ROLE with privileges left fails; learn_curriculum and learn_spatial never count.
// RQ23: recorded results: --update runs each block twice and writes checked/<id>.txt only when both agree and every
//       block passed; check mode then passes; a second --update changes nothing; a missing file and a differing one
//       fail (the latter with a line diff); a plan whose text moved passes on its assertions, with a note.
// TX1: a `-- tx: own` block (S4) leaves its transaction open or failed, or changes the session → fails, and the runner
//      rolls it back or restores the session, so the next block sees what it expects.
// TX3: it commits a change to a watched schema (the canary, learn_curriculum) → fails, naming the table.
// TX4–TX5: a `-- fails:` statement fails as marked and the block goes on; one that succeeds or fails otherwise fails.
// TX6: the result is the last statement that returned rows; a block with none fails; one over its time is cancelled.
// LK4: it commits a learn_ role or schema → fails naming it; the runner drops what the lab role made (it holds the lab
//      lock) and names anything else with the superuser's cleanup command, once.
// PC7: `-- boot` blocks run first, once (--update too), committed: later blocks see them; a failing one stops the run
//      before any other block.
// SS1: a `-- sessions:` block (S22, D5) runs each window's statements in its own session, in order; a `-- waits:`
//      statement blocked by the other window is left running and collected when its window runs next; the result is
//      every statement that returned rows, as window | statement | columns; both backends are gone afterwards.
// SS2: a `-- waits:` statement that doesn't wait → fails "didn't wait".
// SS3: an unmarked statement that waits → fails at once (well under the 5 s deadline) and is cancelled; nothing stays.
// SS4: a blocker that releases after 10 s → passes (the 5 s deadline is for being seen blocked, not for the wait).
// SS5: row statements with different columns, a committed change to a watched schema, a window left in a
//      transaction → each fails, named.
// SS6: an abort mid-wait → the run rejects with its reason, and both window backends are gone.
// NR4: a `-- needs: raster` block needs a grant or setting the lab role lacks → a raster made in SQL runs as
//      critwire_lab, through runBlocks (its raster check passes on critwire_dev); GDAL's version reads as a number.
// OR1 (L5 plan T4, S4): writeFeed needs the result runBlock rendered from, but the recorded text cuts rows and cells →
//      Outcome.result holds it uncut (every row, a 100-character cell whole) while `rendered` stays cut and hashes the whole.
// NR5: a server without postgis_raster sends the learner to a fix that changes nothing (--setup) → the refusal names
//      CREATE EXTENSION postgis_raster and the database.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import type postgres from "postgres";
import { loadEnv, requireEnv } from "../env.ts";
import { parseBlock, type Block } from "./blocks.ts";
import { testDatabase, withLabSchema, withScratchDatabase } from "../test-db.ts";
import { readTables } from "./check.ts";
import { renderResult } from "./result.ts";
import { LAB_ROLE, libpqTarget, pgConnect, urlTarget } from "./pg.ts";
import { learnObjects } from "./leaks.ts";
import { assertSession, blockRuns, openSession, runBlock, runBlocks, serverVersions, type LabSession, type Watch } from "./runner.ts";

loadEnv();
const target = urlTarget(requireEnv("LEARN_PG_URL"), "LEARN_PG_URL");
const dir = mkdtempSync(join(tmpdir(), "critwire-runner-"));

// The fixtures run while withLabSchema holds the lab lock and a learn_t_ schema; `session` is the runner's own.
let session: LabSession;
let schema: string;
let known: Set<string>;
let watch: Watch;
let release: () => void;
let done: Promise<void>;
before(async () => {
  await new Promise<void>((ready) => {
    done = withLabSchema(async (_sql: postgres.Sql, s: string) => {
      schema = s;
      session = await openSession(target);
      known = new Set(await learnObjects(session.sql));
      const admin = libpqTarget({ PGDATABASE: testDatabase });
      watch = { schemas: [schema], read: (s) => readTables(admin, s) };
      ready();
      await new Promise<void>((r) => (release = r));
      await session.end();
    });
  });
});
after(async () => {
  release();
  await done;
  rmSync(dir, { recursive: true, force: true });
});

function block(id: string, body: string, headers: string[] = []): Block {
  const { block, errors } = parseBlock(`${id}.sql`, [`-- q: ${id}`, "-- status: ran", "-- engine: postgis", ...headers, body].join("\n"));
  assert.deepEqual(errors, [], `fixture ${id}`);
  return block!;
}
const own = (id: string, body: string) => block(id, body, ["-- tx: own"]);
const run = (b: Block, page: Block[] = [b], timeoutMs?: number) => runBlock(session, b, new Map(page.map((x) => [x.id, x])), { known, watch, timeoutMs });
/** A rendered result without its header line, rows joined by `|`. */
const shown = (o: { rendered?: string }) => o.rendered?.split("\n").slice(1).join("|");
const newObjects = async () => (await learnObjects(session.sql)).filter((o) => !known.has(o));
/** A `-- sessions: A, B` block, its windows opened (and their pids kept) by `open`. */
const sessions = (id: string, body: string) => block(id, body, ["-- sessions: A, B"]);
let windowPids: number[] = [];
const runSessions = (b: Block, signal?: AbortSignal) => {
  windowPids = [];
  const open = async () => {
    const w = await openSession(target, signal);
    windowPids.push(w.pid);
    return w;
  };
  return runBlock(session, b, new Map([[b.id, b]]), { known, watch, open });
};
/** Waits up to 5 s for the window backends to end; returns those still there. */
async function windowsLeft(): Promise<number[]> {
  for (let i = 0; ; i++) {
    const left = (await session.sql<{ pid: number }[]>`select pid from pg_stat_activity where pid in ${session.sql(windowPids)}`).map((r) => r.pid);
    if (!left.length || i === 50) return left;
    await new Promise((r) => setTimeout(r, 100));
  }
}

test("PC1 the session is pg-session's, as the lab role; the pg-session block shows its search_path with 004's hash", async () => {
  const [shown] = await session.sql.unsafe("SELECT current_setting('search_path') AS search_path, current_setting('statement_timeout') AS statement_timeout, current_user::text AS role, current_user = session_user AS own_role");
  assertSession(shown!);
  assert.equal(shown!.role, LAB_ROLE);
  assert.throws(() => assertSession({ ...shown, search_path: "public" }), /search_path = public, expected learn_curriculum, public/);
  assert.throws(() => assertSession({ ...shown, statement_timeout: "0" }), /statement_timeout = 0, expected 1min/);
  assert.throws(() => assertSession({ ...shown, own_role: false }), /current_user = .*, not the session's own role/);
  const o = await run(block("pg-session", "SET search_path = learn_curriculum, public;\nSHOW search_path;"));
  assert.deepEqual(o.failures, []);
  assert.equal(o.rendered, "-- result: pg-session · 1 row · sha256 791623fd72db\nsearch_path\nlearn_curriculum, public");
});

test("RP1 a session that can't start rejects before any block", async () => {
  await assert.rejects(openSession({ ...target, port: 1 }), /ECONNREFUSED|connect/);
});

test("RP2 geometry, geography, raster and bytea columns fail, naming the column; rendered in SQL they pass", async () => {
  const cases: [string, string, string[]][] = [
    ["p2a", "SELECT ST_Point(1, 2) AS geom", []],
    ["p2b", "SELECT ST_Point(1, 2)::geography AS geog", []],
    ["p2c", "SELECT ST_MakeEmptyRaster(1, 1, 0, 0, 1) AS rast", ["-- needs: raster"]],
    ["p2d", "SELECT '\\x00ff'::bytea AS b", []],
  ];
  for (const [id, sql, headers] of cases) {
    const o = await run(block(id, sql, headers));
    const column = /AS (\w+)$/.exec(sql)![1];
    assert.match(o.failures.join("\n"), new RegExp(`^q ${id}: column ${column} is (geometry|geography|raster|bytea): render it in SQL \\(ST_AsText, round\\)$`), id);
  }
  const ok = await run(block("p2e", "SELECT ST_AsText(ST_Point(1, 2)) AS wkt"));
  assert.deepEqual(ok.failures, []);
  assert.match(ok.rendered!, /^-- result: p2e · 1 row · sha256 [0-9a-f]{12}\nwkt\nPOINT\(1 2\)$/);
});

test("RP3 values render as DuckDB's: int8 digits, numeric text, float8, NULL, bool, date; the spike's hash", async () => {
  const o = await run(block("p3a", "SELECT 1::int8 AS i, 1.50::numeric AS n, 0.1::float8 AS f, NULL::int AS z, true AS t, DATE '2026-10-20' AS d"));
  assert.deepEqual(o.failures, []);
  assert.equal(o.rendered, "-- result: p3a · 1 row · sha256 5c8d9b046b0e\ni | n | f | z | t | d\n1 | 1.50 | 0.1 | NULL | true | 2026-10-20");
});

test("RP6 RQ12 a statement error fails naming the statement; a WARNING fails; the next block runs clean", async () => {
  const a = await run(block("p6a", "SELECT 1 AS a;\nSELECT 1 / 0 AS a;\nSELECT 3 AS c"));
  assert.deepEqual(a.failures, ["q p6a: statement 2 of 3: division by zero"]);
  assert.equal(a.rendered, undefined);
  const b = await run(block("p6b", "SELECT 2 AS b"));
  assert.deepEqual(b.failures, []);
  assert.equal(b.rendered, "-- result: p6b · 1 row · sha256 cfaef02af973\nb\n2");
  const c = await run(block("p6c", "SELECT pg_advisory_unlock(424242) AS released"));
  assert.deepEqual(c.failures, ["q p6c: the server warned: WARNING: you don't own a lock of type ExclusiveLock"]);
});

test("RP7 a block over its time is cancelled and fails; the session runs the next block", async () => {
  const started = Date.now();
  const o = await run(block("p7a", "SELECT pg_sleep(30) IS NULL AS slept"), undefined, 1000);
  assert.deepEqual(o.failures, ["q p7a: timed out after 1 s (cancelled)"]);
  assert.ok(Date.now() - started < 10_000, "cancelled, not waited out");
  const next = await run(block("p7b", "SELECT 2 AS b"));
  assert.deepEqual(next.failures, []);
});

test("RP12 several rows need ORDER BY; an EXPLAIN's lines are ordered; EXPLAIN in a comment doesn't count", async () => {
  const g = await run(block("p12g", "SELECT x FROM generate_series(1, 3) AS g (x)"));
  assert.deepEqual(g.failures, ["q p12g: the last statement returns 3 rows without ORDER BY"]);
  const h = await run(block("p12h", "SELECT x FROM generate_series(1, 3) AS g (x) ORDER BY x"));
  assert.deepEqual(h.failures, []);
  assert.equal(h.rendered, "-- result: p12h · 3 rows · sha256 db7cfa416d2d\nx\n1\n2\n3");
  const k = await run(block("p12k", "/* EXPLAIN */ SELECT 'EXPLAIN' AS x FROM generate_series(1, 3) AS g (n)"));
  assert.deepEqual(k.failures, ["q p12k: the last statement returns 3 rows without ORDER BY"]);
  const plan = ["-- plan: rows 2", "-- plan: Function Scan on generate_series g", "-- plan: no Sort"];
  const j = await run(block("p12j", "SELECT 1 AS one;\nexplain (analyze, costs off, timing off, summary off)\nSELECT x FROM generate_series(1, 3) AS g (x) WHERE x > 1", plan));
  assert.deepEqual(j.failures, []);
  assert.equal(j.rendered, "-- result: p12j · 3 rows · sha256 061603b8f886\nQUERY PLAN\nFunction Scan on generate_series g (actual rows=2 loops=1)\n  Filter: (x > 1)\n  Rows Removed by Filter: 1");
});

test("SC6 a `-- plan:` assertion the plan breaks fails, naming its header line", async () => {
  const sql = "explain (analyze, costs off, timing off, summary off)\nSELECT x FROM generate_series(1, 3) AS g (x) WHERE x > 1";
  const o = await run(block("p12m", sql, ["-- plan: rows 3", "-- plan: Index Scan", "-- plan: no Filter"]));
  assert.deepEqual(o.failures, [
    "q p12m: line 4: `-- plan: rows 3`: the top node has actual rows=2",
    "q p12m: line 5: `-- plan: Index Scan`: no plan line has it",
    'q p12m: line 6: `-- plan: no Filter`: plan line 2 has it: "  Filter: (x > 1)"',
  ]);
});

test("RQ13 `-- expect: error` holds only for the last statement's error with its text", async () => {
  const t = `CREATE TABLE ${schema}.t13 (id int PRIMARY KEY);\nINSERT INTO ${schema}.t13 VALUES (1);\n`;
  const pass = await run(block("r13", `${t}INSERT INTO ${schema}.t13 VALUES (1)`, ["-- expect: error duplicate key"]));
  assert.deepEqual(pass.failures, []);
  assert.equal(pass.rendered, '-- result: r13 · error: statement 3 of 3: duplicate key value violates unique constraint "t13_pkey"');
  const ran = await run(block("r13a", "SELECT 1 AS a", ["-- expect: error duplicate key"]));
  assert.deepEqual(ran.failures, ['q r13a: expected an error containing "duplicate key", but it ran']);
  const other = await run(block("r13b", "SELECT no_such_column FROM pg_class", ["-- expect: error duplicate key"]));
  assert.deepEqual(other.failures, ['q r13b: the error lacks "duplicate key": statement 1 of 1: column "no_such_column" does not exist']);
  const early = await run(block("r13c", `${t}INSERT INTO ${schema}.t13 VALUES (1);\nSELECT 1 AS a`, ["-- expect: error duplicate key"]));
  assert.match(early.failures.join("\n"), /^q r13c: statement 3 of 4 failed; only the last statement may: statement 3 of 4: duplicate key/);
});

test("RQ14 every block runs in BEGIN … ROLLBACK; `-- after:` blocks run first in the same transaction; RQ21 last result", async () => {
  const a = block("r14a", `CREATE TABLE ${schema}.t14 (id int);\nINSERT INTO ${schema}.t14 VALUES (1), (2);\nSELECT count(*) AS n FROM ${schema}.t14`);
  const b = block("r14b", `CREATE TABLE ${schema}.t14 (id int);\nSELECT count(*) AS n FROM ${schema}.t14`);
  const c = block("r14c", `INSERT INTO ${schema}.t14 VALUES (3);\nSELECT count(*) AS n FROM ${schema}.t14`, ["-- after: r14a"]);
  const page = [a, b, c];
  const ra = await run(a, page);
  assert.deepEqual(ra.failures, []);
  assert.match(ra.rendered!, /\nn\n2$/);
  const rb = await run(b, page);
  assert.deepEqual(rb.failures, [], "r14a's table was rolled back");
  assert.match(rb.rendered!, /\nn\n0$/);
  const rc = await run(c, page);
  assert.deepEqual(rc.failures, []);
  assert.match(rc.rendered!, /\nn\n3$/);
  const [{ exists }] = await session.sql`select to_regclass(${`${schema}.t14`}) is not null as exists`;
  assert.equal(exists, false);
  const failing = block("r14d", "SELECT 1 / 0 AS x");
  const rd = await run(block("r14e", "SELECT 1 AS one", ["-- after: r14d"]), [failing, block("r14e", "SELECT 1 AS one", ["-- after: r14d"])]);
  assert.deepEqual(rd.failures, ["q r14e: after r14d: statement 1 of 1: division by zero"]);
});

test("LK1–LK3 LK5 a learn_ role or schema left for a learner's psql fails the block; ours never count", async () => {
  const lk1 = await run(block("lk1", "DO $$ BEGIN EXECUTE 'CREATE ROLE learn_t_lk1'; END $$;\nSELECT 1 AS a"));
  assert.match(lk1.failures.join("\n"), /^q lk1: leaves role learn_t_lk1 behind: the runner's ROLLBACK hides it, but a learner's psql keeps it; drop it in the block$/);
  const lk1e = await run(block("lk1e", "DO $$ BEGIN EXECUTE 'CREATE ROLE learn_t_lk1e'; END $$;\nSELECT 1 / 0 AS a", ["-- expect: error division by zero"]));
  assert.match(lk1e.failures.join("\n"), /^q lk1e: leaves role learn_t_lk1e behind/);
  const lk2 = await run(block("lk2", "DO $$ BEGIN EXECUTE 'CREATE SCHEMA learn_t_lk2'; END $$;\nSELECT 1 AS a"));
  assert.match(lk2.failures.join("\n"), /^q lk2: leaves schema learn_t_lk2 behind/);
  const lk3 = await run(block("lk3", "DO $$ BEGIN EXECUTE 'CREATE ROLE learn_t_lk3'; EXECUTE 'GRANT USAGE ON SCHEMA learn_curriculum TO learn_t_lk3'; EXECUTE 'DROP ROLE learn_t_lk3'; END $$;\nSELECT 1 AS a"));
  assert.match(lk3.failures.join("\n"), /^q lk3: statement 1 of 2: role "learn_t_lk3" cannot be dropped because some objects depend on it/);
  const lk5 = await run(block("lk5", "SELECT count(*) AS n FROM pg_namespace WHERE nspname IN ('learn_curriculum')"));
  assert.deepEqual(lk5.failures, []);
  const clean = await run(block("lkc", "CREATE ROLE learn_t_lkc;\nGRANT USAGE ON SCHEMA learn_curriculum TO learn_t_lkc;\nDROP OWNED BY learn_t_lkc;\nDROP ROLE learn_t_lkc;\nSELECT 1 AS a"));
  assert.deepEqual(clean.failures, []);
  assert.deepEqual((await learnObjects(session.sql)).filter((o) => !known.has(o)), [], "the ROLLBACK removed every leak");
});

test("RQ23 --update writes agreed results; check mode passes; a missing, edited or unstable result fails", async () => {
  const checked = join(dir, "checked");
  const page = [block("u1", "SELECT 1 AS a"), block("u2", "SELECT x FROM generate_series(1, 2) AS g (x) ORDER BY x")];
  const notes: string[] = [];
  const opts = (update: boolean) => ({ update, checkedDir: checked, known, log: (l: string) => notes.push(l) });
  await assert.rejects(runBlocks(session, page, opts(false)), /q u1: no recorded result: run pnpm learn:check --update[^]*q u2: no recorded result/);

  await runBlocks(session, page, opts(true));
  const file = join(checked, "u1.txt");
  assert.equal(readFileSync(file, "utf8"), "-- result: u1 · 1 row · sha256 4f395a2e9ea1\na\n1");
  const mtime = statSync(file).mtimeMs;
  await runBlocks(session, page, opts(false));
  await runBlocks(session, page, opts(true));
  assert.equal(statSync(file).mtimeMs, mtime, "a second --update leaves an equal file untouched");

  writeFileSync(file, "-- result: u1 · 1 row · sha256 000000000000\na\n2");
  await assert.rejects(runBlocks(session, page, opts(false)), /q u1: result differs from \S*checked\/u1\.txt[^]*- -- result: u1 · 1 row · sha256 000000000000\n\s*\+ -- result: u1 · 1 row · sha256 4f395a2e9ea1\n\s*- 2\n\s*\+ 1/);

  const unstable = block("u3", "SELECT clock_timestamp()::text AS t");
  await assert.rejects(runBlocks(session, [unstable], opts(true)), /q u3: two runs differ/);
  const failing = [block("u4", "SELECT 4 AS a"), block("u5", "SELECT 1 / 0 AS a")];
  await assert.rejects(runBlocks(session, failing, opts(true)), /q u5: statement 1 of 1: division by zero/);
  assert.throws(() => statSync(join(checked, "u4.txt")), /ENOENT/, "nothing written when a block failed");

  const plan = block("u6", "explain (analyze, costs off, timing off, summary off)\nSELECT x FROM generate_series(1, 3) AS g (x) WHERE x > 1", ["-- plan: rows 2", "-- plan: Filter"]);
  await runBlocks(session, [plan], opts(true));
  writeFileSync(join(checked, "u6.txt"), "-- result: u6 · 1 row · sha256 000000000000\nQUERY PLAN\nSeq Scan on elsewhere");
  notes.length = 0;
  await runBlocks(session, [plan], opts(false));
  assert.match(notes.join("\n"), /q u6: the plan's text differs from \S*checked\/u6\.txt \(its assertions hold\)/);
});

test("TX1 an own block that leaves its transaction open or failed, or changes the session, fails; the runner puts it back", async () => {
  const tx1 = await run(own("tx1", `BEGIN;\nCREATE TABLE ${schema}.tx1_t (id int);\nSELECT 1 AS a`));
  assert.deepEqual(tx1.failures, ["q tx1: left its transaction open; the runner rolled it back"]);
  const gone = await run(block("tx1-after", `SELECT to_regclass('${schema}.tx1_t') IS NULL AS gone`));
  assert.equal(shown(gone), "gone|true");
  const tx1b = await run(own("tx1b", "BEGIN;\nSELECT 1 / 0 AS a"));
  assert.deepEqual(tx1b.failures, ["q tx1b: statement 2 of 2: division by zero", "q tx1b: left its transaction open; the runner rolled it back"]);
  const tx1c = await run(own("tx1c", "DO $$ BEGIN EXECUTE 'SET search_path = public'; END $$;\nSELECT 1 AS a"));
  assert.deepEqual(tx1c.failures, ["q tx1c: changed the session: search_path = public, expected learn_curriculum, public; the runner restored it"]);
  const sp = await run(block("tx1c-after", "SELECT current_setting('search_path') AS sp"));
  assert.equal(shown(sp), "sp|learn_curriculum, public");
});

test("TX3 an own block that commits a change to a watched schema fails, naming the table", async () => {
  await session.sql.unsafe(`CREATE TABLE ${schema}.tx3 (v int); INSERT INTO ${schema}.tx3 VALUES (1)`);
  const a = await run(own("tx3", `BEGIN;\nUPDATE ${schema}.tx3 SET v = 2;\nCOMMIT;\nSELECT 1 AS a`));
  assert.match(a.failures.join("\n"), new RegExp(`^q tx3: committed a change: ${schema}\\.tx3: rows or values changed \\(1\\|`));
  const b = await run(own("tx3b", `BEGIN;\nCREATE TABLE ${schema}.tx3b (id int);\nCOMMIT;\nSELECT 1 AS a`));
  assert.match(b.failures.join("\n"), new RegExp(`q tx3b: committed a change: ${schema}\\.tx3b: added`));
  const clean = await run(own("tx3c", `BEGIN;\nUPDATE ${schema}.tx3 SET v = 3;\nROLLBACK;\nSELECT 1 AS a`));
  assert.deepEqual(clean.failures, []);
});

test("TX4–TX6 `-- fails:` statements fail as marked and the block goes on; the result is the last that returned rows", async () => {
  const tx4 = await run(own("tx4", "BEGIN;\n-- fails: division by zero\nSELECT 1 / 0 AS a;\n-- fails: current transaction is aborted\nSELECT 2 AS b;\nROLLBACK;\nSELECT 3 AS c"));
  assert.deepEqual(tx4.failures, []);
  assert.equal(shown(tx4), "c|3");
  const tx5a = await run(own("tx5a", "-- fails: division by zero\nSELECT 1 AS a;\nSELECT 2 AS b"));
  assert.deepEqual(tx5a.failures, ['q tx5a: statement 1 of 2 should fail with "division by zero" but succeeded']);
  const tx5b = await run(own("tx5b", "-- fails: does not exist\nSELECT 1 / 0 AS a;\nSELECT 2 AS b"));
  assert.deepEqual(tx5b.failures, ['q tx5b: statement 1 of 2 should fail with "does not exist" but failed with: division by zero']);
  const tx6 = await run(own("tx6", "BEGIN;\nCREATE TEMP TABLE tx6_t (id int) ON COMMIT DROP;\nINSERT INTO tx6_t VALUES (1), (2);\nSELECT count(*) AS n FROM tx6_t;\nROLLBACK"));
  assert.deepEqual(tx6.failures, []);
  assert.equal(shown(tx6), "n|2");
  const ok = await run(own("tx-ok", "BEGIN;\nCREATE TEMP TABLE tx_ok (id int) ON COMMIT DROP;\nINSERT INTO tx_ok VALUES (1), (2);\nROLLBACK;\nSELECT to_regclass('tx_ok') IS NULL AS rolled_back"));
  assert.deepEqual(ok.failures, []);
  assert.equal(shown(ok), "rolled_back|true");
  const none = await run(own("tx-none", "BEGIN;\nROLLBACK"));
  assert.deepEqual(none.failures, ["q tx-none: no statement returned rows to show"]);
  const slow = await run(own("tx-slow", "SELECT pg_sleep(30) IS NULL AS slept"), undefined, 1000);
  assert.deepEqual(slow.failures, ["q tx-slow: timed out after 1 s (cancelled)"]);
  assert.deepEqual((await run(block("tx-next", "SELECT 2 AS b"))).failures, []);
});

test("LK4 an own block's committed learn_ role or schema fails, named; the lab role's are dropped, others named once", async () => {
  const o = await run(own("lk4", "DO $$ BEGIN EXECUTE 'CREATE ROLE learn_t_lk4'; EXECUTE 'CREATE SCHEMA learn_t_lk4s'; END $$;\nSELECT 1 AS a"));
  assert.deepEqual(o.failures, [
    "q lk4: committed role learn_t_lk4; the runner dropped it",
    "q lk4: committed schema learn_t_lk4s; the runner dropped it",
  ]);
  assert.deepEqual(await newObjects(), []);
  const admin = pgConnect(libpqTarget({ PGDATABASE: testDatabase }));
  try {
    await admin.unsafe("CREATE ROLE learn_t_lk4su");
    const su = await run(own("lk4su", "SELECT 1 AS a"));
    assert.deepEqual(su.failures, [`q lk4su: committed role learn_t_lk4su; the lab role didn't make it, so as the superuser run: psql -d ${testDatabase} -c 'DROP OWNED BY learn_t_lk4su; DROP ROLE learn_t_lk4su'`]);
    assert.deepEqual((await run(block("lk4-next", "SELECT 1 AS a"))).failures, [], "named once, then known");
  } finally {
    await admin.unsafe("DROP ROLE IF EXISTS learn_t_lk4su");
    await admin.end();
  }
});

test("PC7 boot blocks run first and once, committed; later blocks see them; a failing one stops the run first", async () => {
  const checked = join(dir, "boot");
  const opts = (update: boolean) => ({ update, checkedDir: checked, known, watch, log: () => {} });
  const read = block("pc7-read", `SELECT count(*) AS cells FROM ${schema}.pc7_cells`);
  const page = [
    read,
    block("pc7-cells", `CREATE TABLE ${schema}.pc7_cells AS SELECT g AS id FROM generate_series(1, 3) AS g;\nSELECT count(*) AS cells FROM ${schema}.pc7_cells`, ["-- boot"]),
    block("pc7-more", `INSERT INTO ${schema}.pc7_cells VALUES (4);\nSELECT count(*) AS cells FROM ${schema}.pc7_cells`, ["-- boot"]),
  ];
  const cells = (id: string) => readFileSync(join(checked, `${id}.txt`), "utf8").split("\n").slice(1).join("|");
  await runBlocks(session, page, opts(true));
  assert.deepEqual([cells("pc7-cells"), cells("pc7-more"), cells("pc7-read")], ["cells|3", "cells|4", "cells|4"]);
  await session.sql.unsafe(`DROP TABLE ${schema}.pc7_cells`);
  await runBlocks(session, page, opts(false));
  await session.sql.unsafe(`DROP TABLE ${schema}.pc7_cells`);

  const failing = [block("pc7g", "SELECT 2 AS b"), block("pc7f", "SELECT 1 / 0 AS x", ["-- boot"])];
  await assert.rejects(runBlocks(session, failing, opts(false)), (e: Error) => {
    assert.match(e.message, /^boot block pc7f: q pc7f: statement 1 of 1: division by zero$/);
    return true;
  });
});

test("SS1 a sessions block runs window by window; a marked wait is collected later; rows are window | statement | columns", async () => {
  await session.sql.unsafe(`CREATE TABLE ${schema}.ss (id int PRIMARY KEY, v int); INSERT INTO ${schema}.ss VALUES (1, NULL)`);
  const o = await runSessions(sessions("ss1", [
    "-- window A", "BEGIN;", `UPDATE ${schema}.ss SET v = 7 WHERE id = 1;`,
    "-- window B", "BEGIN;", `SELECT v FROM ${schema}.ss WHERE id = 1;`, "-- waits: A holds the row", `UPDATE ${schema}.ss SET v = 8 WHERE id = 1;`,
    "-- window A", "ROLLBACK;",
    "-- window B", `SELECT v FROM ${schema}.ss WHERE id = 1;`, "ROLLBACK;",
  ].join("\n")));
  assert.deepEqual(o.failures, []);
  assert.equal(shown(o), "window | statement | v|B | 4 | NULL|B | 7 | 8");
  assert.equal(windowPids.length, 2);
  assert.deepEqual(await windowsLeft(), []);
});

test("SS2 a `-- waits:` statement that doesn't wait fails: didn't wait", async () => {
  const o = await runSessions(sessions("ss2", "-- window A\nSELECT 1 AS a;\n-- window B\n-- waits: nothing holds it\nSELECT 2 AS a"));
  assert.match(o.failures.join("\n"), /^q ss2: statement 2 \(window B\): didn't wait \(nothing holds it\)/);
  assert.deepEqual(await windowsLeft(), []);
});

test("SS3 an unmarked statement that waits fails at once and is cancelled", async () => {
  const started = Date.now();
  const o = await runSessions(sessions("ss3", [
    "-- window A", "BEGIN;", `UPDATE ${schema}.ss SET v = 7 WHERE id = 1;`,
    "-- window B", `UPDATE ${schema}.ss SET v = 8 WHERE id = 1;`,
    "-- window A", "ROLLBACK;",
    "-- window B", `SELECT v FROM ${schema}.ss WHERE id = 1`,
  ].join("\n")));
  assert.deepEqual(o.failures, ["q ss3: statement 3 (window B): waited for a lock held by window A without `-- waits:`; cancelled"]);
  assert.ok(Date.now() - started < 5_000, "failed at once, not at the detection deadline");
  assert.deepEqual(await windowsLeft(), []);
  assert.equal(shown(await run(block("ss3-after", `SELECT v FROM ${schema}.ss WHERE id = 1`))), "v|NULL");
});

test("SS4 a blocker that releases after 10 s passes", async () => {
  const started = Date.now();
  const o = await runSessions(sessions("ss4", [
    "-- window A", "BEGIN;", `UPDATE ${schema}.ss SET v = 7 WHERE id = 1;`,
    "-- window B", "BEGIN;", "-- waits: A holds the row", `UPDATE ${schema}.ss SET v = 8 WHERE id = 1;`,
    "-- window A", `SELECT v FROM ${schema}.ss, pg_sleep(10) WHERE id = 1;`, "ROLLBACK;",
    "-- window B", `SELECT v FROM ${schema}.ss WHERE id = 1;`, "ROLLBACK;",
  ].join("\n")));
  assert.deepEqual(o.failures, []);
  assert.ok(Date.now() - started >= 10_000);
  assert.equal(shown(o), "window | statement | v|A | 5 | 7|B | 7 | 8");
  assert.deepEqual(await windowsLeft(), []);
});

test("SS5 mixed columns, a committed change and a window left in a transaction each fail, named", async () => {
  const cols = await runSessions(sessions("ss5a", "-- window A\nSELECT 1 AS a;\n-- window B\nSELECT 2 AS b"));
  assert.deepEqual(cols.failures, ["q ss5a: the statements that return rows must share their columns: statement 1 (a), statement 2 (b)"]);
  const commit = await runSessions(sessions("ss5b", `-- window A\nUPDATE ${schema}.ss SET v = 1 WHERE id = 1;\n-- window B\nSELECT v FROM ${schema}.ss WHERE id = 1`));
  assert.match(commit.failures.join("\n"), new RegExp(`^q ss5b: committed a change: ${schema}\\.ss: rows or values changed`));
  await session.sql.unsafe(`UPDATE ${schema}.ss SET v = NULL WHERE id = 1`);
  const open = await runSessions(sessions("ss5c", "-- window A\nBEGIN;\nSELECT 1 AS a;\n-- window B\nSELECT 2 AS a"));
  assert.deepEqual(open.failures, ["q ss5c: window A left its transaction open; the runner rolled it back"]);
  assert.deepEqual(await windowsLeft(), []);
});

test("SS6 an abort mid-wait rejects with its reason; both window backends are gone", async () => {
  const abort = new AbortController();
  const b = sessions("ss6", [
    "-- window A", "BEGIN;", `UPDATE ${schema}.ss SET v = 7 WHERE id = 1;`,
    "-- window B", "-- waits: A holds the row", `UPDATE ${schema}.ss SET v = 8 WHERE id = 1;`,
    "-- window A", `SELECT v FROM ${schema}.ss, pg_sleep(30) WHERE id = 1;`, "ROLLBACK;",
    "-- window B", `SELECT v FROM ${schema}.ss WHERE id = 1`,
  ].join("\n"));
  setTimeout(() => abort.abort(new Error("stopped by the test")), 2000);
  await assert.rejects(runSessions(b, abort.signal), /stopped by the test/);
  assert.equal(windowPids.length, 2);
  assert.deepEqual(await windowsLeft(), []);
  assert.equal(shown(await run(block("ss6-after", `SELECT v FROM ${schema}.ss WHERE id = 1`))), "v|NULL");
});

test("NR4 a `-- needs: raster` block (a raster made in SQL) runs as the lab role; GDAL's version is read", async () => {
  const checked = join(dir, "checked-raster");
  const b = block("nr4", "SELECT current_user::text AS role, ST_Value(ST_AddBand(ST_MakeEmptyRaster(2, 2, 0, 0, 1, -1, 0, 0, 4326), '16BUI'::text, 106, 0), 1, 1) AS v", ["-- needs: raster"]);
  await runBlocks(session, [b], { update: true, checkedDir: checked, known, log: () => {} });
  assert.equal(readFileSync(join(checked, "nr4.txt"), "utf8").split("\n").slice(1).join("|"), `role | v|${LAB_ROLE} | 106`);
  assert.match((await serverVersions(session.sql)).gdal, /^\d+\.\d+(\.\d+)?$/);
});

test("NR5 a server without postgis_raster is refused, naming CREATE EXTENSION postgis_raster", async () => {
  await withScratchDatabase(["postgis"], async (scratch) => {
    const sql = pgConnect(scratch);
    try {
      await assert.rejects(serverVersions(sql),
        new RegExp(`PostGIS raster is missing in ${scratch.database} \\(the lab loader needs it\\): CREATE EXTENSION postgis_raster there as the superuser, then re-run`));
    } finally {
      await sql.end();
    }
  });
});

// XR1 (L5 plan T1, S1): a cross-page `-- after:` (p3's twin naming d6's star blocks). Failure modes: the run list's
// lookup misses another page's block, so `--module` fails; the runner brings the helper's own `-- after:` blocks, so
// learn:check runs more than the download; the result differs from the same block run with the helper on its page.
test("XR1 a cross-page `-- after:` runs exactly the listed blocks, in order, inside the block's transaction", async () => {
  const dim = block("xr-dim", `CREATE TEMP TABLE xr_dim AS SELECT 1 AS id UNION ALL SELECT 2;\nSELECT count(*) AS n FROM xr_dim`);
  const fact = block("xr-fact", `CREATE TEMP TABLE xr_fact AS SELECT id FROM xr_dim;\nSELECT count(*) AS n FROM xr_fact`, ["-- after: xr-dim"]);
  const twin = block("xr-twin", "SELECT count(*) AS n FROM xr_fact", ["-- after: xr-dim, xr-fact"]);
  const lone = block("xr-lone", "SELECT count(*) AS n FROM xr_fact", ["-- after: xr-fact"]);
  const course = new Map([dim, fact, twin, lone].map((b) => [b.id, b]));
  const runs = await blockRuns(session, [twin, lone], { update: false, known, watch, course, log: () => {} });
  assert.deepEqual(runs.map((r) => r.block.id), ["xr-twin", "xr-lone"], "the helpers aren't run as blocks of their own");
  const [t, l] = runs.map((r) => r.first);
  assert.deepEqual(t!.failures, []);
  assert.equal(shown(t!), "n|2");
  assert.match(l!.failures.join("\n"), /q xr-lone: after xr-fact: statement 1 of 2: relation "xr_dim" does not exist/, "never the helper's own after blocks");
  assert.equal(t!.rendered, (await run(twin, [dim, fact, twin])).rendered, "the same as with the helpers on its page");
  assert.deepEqual((await session.sql`select to_regclass('pg_temp.xr_dim') as t`)[0]!.t, null, "rolled back");
});

test("OR1 Outcome.result holds the uncut result; the recorded text is cut and hashes the whole", async () => {
  const b = block("or-uncut", "SELECT g AS n, repeat('x', 300) AS long FROM generate_series(1, 52) g ORDER BY g");
  const o = await run(b);
  assert.deepEqual(o.failures, []);
  assert.deepEqual(o.result?.columns, ["n", "long"]);
  assert.equal(o.result?.rows.length, 52);
  assert.equal(o.result?.rows[51]?.[1], "x".repeat(300));
  assert.equal(o.rendered, renderResult(b.id, o.result!));
  assert.match(o.rendered!, /^-- result: or-uncut · 52 rows · sha256 [0-9a-f]{12}\n/);
  assert.match(o.rendered!, /\n… 2 more rows$/);
  assert.ok(o.rendered!.includes(`x`.repeat(240) + "…"), "cells cut at 240");
});
