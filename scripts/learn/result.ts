// A block's result as text (004 §0 "Result blocks"; spike plan-queries.ts): the one rendering learn:check records in
// site/learn/labs/checked/<id>.txt, E2E compares with its snapshots, and learn:port seeds from 004. Pure.
// Tests: result.test.ts.
import { createHash } from "node:crypto";
import { codeOnly } from "../build/learn/sql.ts";
import { cellText } from "./cell.ts";

export interface Result {
  columns: string[];
  rows: unknown[][];
}

/** A recorded result shows its cells up to this many code points (plans/2026-11-30-critwire-learn-full-results.md §1). */
export const MAX_CELL = 240;
/** A recorded result shows up to this many rows, then how many more. */
export const SHOWN_ROWS = 50;
const sha12 = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 12);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const escapeCell = (s: string) => s.replaceAll("|", "\\|").replaceAll("\n", "\\n");
const cut = (s: string) => {
  const chars = [...s];
  return chars.length > MAX_CELL ? chars.slice(0, MAX_CELL).join("") + "…" : s;
};
const rowLine = (row: unknown[], shorten: boolean) => row.map((v) => escapeCell(shorten ? cut(cellText(v)) : cellText(v))).join(" | ");

// `-- result: <id> · <n> rows · sha256 <12 hex>`, the column names, the first 50 rows (cells cut at 240 characters)
// and how many more. The hash covers the column names and every row, uncut. No final newline.
export function renderResult(id: string, r: Result): string {
  const header = r.columns.map(escapeCell).join(" | ");
  const sha = sha12([header, ...r.rows.map((row) => rowLine(row, false))].join("\n"));
  const more = r.rows.length - SHOWN_ROWS;
  return [
    `-- result: ${id} · ${plural(r.rows.length, "row")} · sha256 ${sha}`,
    header,
    ...r.rows.slice(0, SHOWN_ROWS).map((row) => rowLine(row, true)),
    ...(more > 0 ? [`… ${plural(more, "more row")}`] : []),
  ].join("\n");
}

const TABLE_HEADER = /^-- result: \S+ · (\d+) rows? · sha256 ([0-9a-f]{12})$/;

/** True when a table result's text is the whole result: its header's row count and hash match the lines shown, so no
 * row or cell was cut (or edited). Throws on any other text (a Python or error result): the caller picks tables. */
export function shownWhole(text: string): boolean {
  const [first, ...rest] = text.split("\n");
  const m = TABLE_HEADER.exec(first!);
  if (!m) throw new Error(`shownWhole: ${JSON.stringify(first)} isn't a table result's header`);
  return rest.length === Number(m[1]) + 1 && sha12(rest.join("\n")) === m[2];
}

// A Python block's result (L4 plan §2; PY10): `-- result: <id> · python · sha256 <12 hex of stdout>`, then stdout less
// one final newline. The hash covers stdout as printed, so "a" and "a\n" differ.
export function renderPython(id: string, stdout: string): string {
  const sha = sha12(stdout);
  return [`-- result: ${id} · python · sha256 ${sha}`, ...(stdout ? [stdout.replace(/\n$/, "")] : [])].join("\n");
}

// An `-- expect: error` block's result: the error message's first line.
export const renderError = (id: string, message: string) => `-- result: ${id} · error: ${message.split("\n")[0]}`;

// Positional line diff: `- recorded` / `+ now` for each line that differs.
export function lineDiff(recorded: string, now: string): string[] {
  const a = recorded.split("\n");
  const b = now.split("\n");
  const out: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    if (a[i] !== undefined) out.push(`- ${a[i]}`);
    if (b[i] !== undefined) out.push(`+ ${b[i]}`);
  }
  return out;
}

// A multi-row result is deterministic only in a known order: an ORDER BY in the code, or an EXPLAIN's plan lines.
export const rowsOrdered = (statement: string) => /\border\s+by\b|^\s*explain\b/i.test(codeOnly(statement));
