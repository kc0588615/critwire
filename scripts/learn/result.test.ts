// RR1–RR9, SW1–SW6 (plan D2, 004 §0 "Result blocks"; full-results plan §1, §4): the one rendering of a result, shared
// by learn:check, learn:port and E2E; RQ20 and RQ18's ORDER BY half from the spike. Written before the code, seen
// failing first. Failure modes: two results that differ past row 50 hash alike; a cut cell or a `|` inside a cell
// changes what is hashed; NULL, lists or BigInt print differently in two places; an ORDER BY inside a comment passes the
// determinism check; a diff hides a missing line. Full-results plan's Failure modes:
// - F1: a 51st row is shown, or exactly 50 rows print a "more" line (RR1, RR9);
// - F2: the "more" line's count or plural is wrong: `… 1 more row` at 51, `… 2 more rows` at 52 (RQ20);
// - F3: the hash moves with the caps: two results differing only in row 51, or only past code point 240 of a cell, hash
//   the same (RQ20, RR2);
// - F4: a cell is cut by bytes, not code points (`é`×240 stays whole), or a 240-code-point cell is cut, or a 241 one
//   isn't (RR2);
// - F5: shownWhole says false for a whole result: 50 rows, 0 rows, a one-column EXPLAIN-style table, a "1 row" header
//   (SW1);
// - F6: shownWhole is fooled by data: a 240-code-point cell that ends in `…` as data is whole (SW2);
// - F7: shownWhole says true for a cut result: 51 rows, a 241-code-point cell (SW3, SW4);
// - F8: shownWhole says true for a whole-looking result whose shown text was edited (one cell changed, a row dropped and
//   the count kept): the self-hash must fail (SW5);
// - F9: shownWhole answers for a result that isn't a table: a renderPython header, a renderError header, text with no
//   header must throw (SW6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cellText } from "./cell.ts";
import { lineDiff, MAX_CELL, renderError, renderPython, renderResult, rowsOrdered, SHOWN_ROWS, shownWhole } from "./result.ts";

const nRows = (n: number) => Array.from({ length: n }, (_, i) => [i + 1]);

test("RR1 header line, columns, then up to 50 rows; 1 row is singular", () => {
  assert.equal(SHOWN_ROWS, 50);
  assert.equal(MAX_CELL, 240);
  assert.equal(renderResult("x", { columns: ["a", "b"], rows: [[1, "p"]] }), "-- result: x · 1 row · sha256 " + sha("a | b\n1 | p") + "\na | b\n1 | p");
  assert.match(renderResult("x", { columns: ["a"], rows: [] }), /^-- result: x · 0 rows · sha256 [0-9a-f]{12}\na$/);
  const out = renderResult("x", { columns: ["n"], rows: nRows(60) }).split("\n");
  assert.equal(out.length, 53, "header, columns, 50 rows, the more line");
  assert.equal(out[51], "50");
  assert.equal(out[52], "… 10 more rows");
});

test("RR9 exactly 50 rows: every row shown, no more line", () => {
  const out = renderResult("x", { columns: ["n"], rows: nRows(50) }).split("\n");
  assert.equal(out.length, 52);
  assert.equal(out.at(-1), "50");
});

const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 12);

test("RQ20 the sha256 covers the full result: results differing only in row 51 hash differently; '… n more rows'", () => {
  const rows = (last: string) => nRows(51).map(([n]) => [n, n === 51 ? last : "p"]);
  const a = renderResult("x", { columns: ["n", "v"], rows: rows("p") }).split("\n");
  const b = renderResult("x", { columns: ["n", "v"], rows: rows("q") }).split("\n");
  assert.notEqual(a[0], b[0]);
  assert.deepEqual(a.slice(1), b.slice(1));
  assert.match(a[0]!, /^-- result: x · 51 rows · sha256 [0-9a-f]{12}$/);
  assert.equal(a.at(-1), "… 1 more row");
  assert.equal(renderResult("x", { columns: ["n"], rows: nRows(52) }).split("\n").at(-1), "… 2 more rows");
});

test("RR2 cells over 240 characters are cut with … when shown, hashed uncut", () => {
  const long = "x".repeat(241);
  const out = renderResult("x", { columns: ["s"], rows: [[long]] }).split("\n");
  assert.equal(out[2], "x".repeat(240) + "…");
  assert.equal(out[0], `-- result: x · 1 row · sha256 ${sha("s\n" + long)}`);
  assert.equal(renderResult("x", { columns: ["s"], rows: [["x".repeat(240)]] }).split("\n")[2], "x".repeat(240), "240 is shown whole");
  assert.equal(renderResult("x", { columns: ["s"], rows: [["é".repeat(240)]] }).split("\n")[2], "é".repeat(240), "240 characters, not bytes");
  const a = renderResult("x", { columns: ["s"], rows: [["x".repeat(241) + "a"]] }).split("\n");
  const b = renderResult("x", { columns: ["s"], rows: [["x".repeat(241) + "b"]] }).split("\n");
  assert.notEqual(a[0], b[0], "a difference past character 240 moves the hash");
  assert.equal(a[2], b[2]);
});

test("RR3 | and newlines inside a cell or a column name are escaped", () => {
  assert.equal(renderResult("x", { columns: ["a|b"], rows: [["1|2\n3"]] }).split("\n").slice(1).join("\n"), "a\\|b\n1\\|2\\n3");
});

test("RR4 cellText: NULL, lists, BigInt, booleans, dates and structs print one way", () => {
  assert.equal(cellText(null), "NULL");
  assert.equal(cellText(undefined), "NULL");
  assert.equal(cellText([1, null, "a"]), "[1, NULL, a]");
  assert.equal(cellText(12345678901234567890n), "12345678901234567890");
  assert.equal(cellText(true), "true");
  assert.equal(cellText(new Date(Date.UTC(2020, 0, 2))), "2020-01-02T00:00:00.000Z");
  assert.equal(cellText({ k: 1, v: [2] }), "{k: 1, v: [2]}");
});

test("RR5 an error result is one line: the message's first line", () => {
  assert.equal(renderError("x", "statement 1 of 1: Constraint Error: dup\nLINE 1: …"), "-- result: x · error: statement 1 of 1: Constraint Error: dup");
});

test("RR6 lineDiff lists each differing line as - recorded / + now, extra and missing lines included", () => {
  assert.deepEqual(lineDiff("a\nb\nc", "a\nB\nc"), ["- b", "+ B"]);
  assert.deepEqual(lineDiff("a", "a\nb"), ["+ b"]);
  assert.deepEqual(lineDiff("a\nb", "a"), ["- b"]);
  assert.deepEqual(lineDiff("same", "same"), []);
});

test("RQ18 rowsOrdered: ORDER BY in code, or an EXPLAIN; not an ORDER BY in a comment or a string", () => {
  assert.equal(rowsOrdered("SELECT id FROM t ORDER  BY id"), true);
  assert.equal(rowsOrdered("explain (analyze) SELECT id FROM t"), true);
  assert.equal(rowsOrdered("SELECT id FROM t -- ORDER BY id"), false);
  assert.equal(rowsOrdered("SELECT 'order by' FROM t"), false);
  assert.equal(rowsOrdered("SELECT id FROM t"), false);
});

// PY10 (L4 plan §2): a Python block's result. Failure modes: two outputs that differ only in a final newline record
// alike; an empty output renders an empty line that 004's fence doesn't have.
test("PY10 renderPython: `-- result: <id> · python · sha256 <12 of stdout>`, then stdout less one final newline", () => {
  assert.equal(renderPython("x", "a\nb\n"), `-- result: x · python · sha256 ${sha("a\nb\n")}\na\nb`);
  assert.equal(renderPython("x", ""), "-- result: x · python · sha256 e3b0c44298fc", "nothing printed: the header alone (004's py-connect)");
  assert.notEqual(renderPython("x", "a"), renderPython("x", "a\n"), '"a" and "a\\n" differ');
  assert.equal(renderPython("x", "a\n\n"), `-- result: x · python · sha256 ${sha("a\n\n")}\na\n`, "only one final newline is dropped");
});

test("SW1 shownWhole: true for a whole result: 50 rows, 0 rows, a one-column EXPLAIN-style table, 1 row", () => {
  assert.equal(shownWhole(renderResult("x", { columns: ["n"], rows: nRows(50) })), true);
  assert.equal(shownWhole(renderResult("x", { columns: ["n"], rows: [] })), true);
  const plan = ["Seq Scan on t  (cost=0.00..1.00 rows=1 width=4)", "  Filter: (a = 1)", "Planning Time: 0.1 ms"];
  assert.equal(shownWhole(renderResult("x", { columns: ["QUERY PLAN"], rows: plan.map((l) => [l]) })), true);
  assert.equal(shownWhole(renderResult("x", { columns: ["a", "b"], rows: [[1, "p|q"]] })), true);
});

test("SW2 shownWhole: a 240-character cell ending in … as data is whole", () => {
  assert.equal(shownWhole(renderResult("x", { columns: ["s"], rows: [["x".repeat(239) + "…"]] })), true);
});

test("SW3 shownWhole: 51 rows is cut", () => {
  assert.equal(shownWhole(renderResult("x", { columns: ["n"], rows: nRows(51) })), false);
});

test("SW4 shownWhole: a 241-character cell is cut", () => {
  assert.equal(shownWhole(renderResult("x", { columns: ["s"], rows: [["x".repeat(241)]] })), false);
});

test("SW5 shownWhole: shown text edited (a cell changed, or a row dropped with the count kept) fails the self-hash", () => {
  const text = renderResult("x", { columns: ["n", "v"], rows: [[1, "a"], [2, "b"], [3, "c"]] });
  assert.equal(shownWhole(text), true);
  assert.equal(shownWhole(text.replace("2 | b", "2 | B")), false);
  assert.equal(shownWhole(text.split("\n").filter((l) => l !== "2 | b").join("\n")), false);
});

test("SW6 shownWhole throws on a result that isn't a table: Python, error, no header", () => {
  assert.throws(() => shownWhole(renderPython("x", "a\n")), /isn't a table result/);
  assert.throws(() => shownWhole(renderError("x", "boom")), /isn't a table result/);
  assert.throws(() => shownWhole("a | b\n1 | 2"), /isn't a table result/);
});
