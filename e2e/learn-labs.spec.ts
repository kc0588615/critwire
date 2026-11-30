// Learn's lab blocks on their pages and in their downloads (plan D13 learn-labs, S13; 004 §7.2–7.3): each page's
// /learn/labs/ file is served as the build assembled it (assemble.ts, what learn:check ran); each PostGIS block's
// page code appears verbatim in it, or, for an untested or two-session block, commented out under its reason; the
// result a page shows is checked/<id>.txt, and its versions line is checked.json's; an EXPLAIN block lists its
// `-- plan:` lines and labels its plan an example (D4); a Power BI block lists the files it reads (star files with the
// manifest's rows and sha256, which the served files match and star-check passes; c1's feed with its cells and the
// served file's sha256), and a DAX block links its PostGIS twin, shown with its recorded result. c1's feed is served as
// checked/c1-feed.json, valid against its served schema, says records not range, and agrees with c1-feed's recorded
// summary (L5 plan T8), and carries its license, critwire's attribution, the sample's citation and only sample datasets'
// credits (feedAttributionErrors against the served data manifest and datasets.csv); c1's page links both. The setup page links the checks'
// download (pg-checks.sql) and the loader. /learn/labs/requirements.txt is the labs' pin file (L4 plan §5). The copy rule
// (AGENTS.md; plan 2026-11-02-critwire-learn-range-lessons, Target design 5) is checked on the sources, so a source's
// title in a result cell isn't taken for copy. By
// Download.kind (L4 plan §10): a .sql holds its page's PostGIS blocks, a .py its Python blocks (untested ones behind
// `# `), each linked from its block; an .ipynb is served as assembled, its code cells the .py's cells in order (an
// untested block a Markdown cell, never code); a download naming s4_cells or s4_neighbours runs s4-cells right after
// pg-session or py-connect; the versions line names Python and requirements.txt on a page with a Python block; every
// download link on a page returns 200. H14 (plans/2026-11-30-critwire-learn-full-results.md §9): each recorded
// result the lesson text reads shows every row and cell; every table result in checked/ and e2e/__snapshots__/ is
// shown whole, except LONG's, each cut where the plan says.
import { expect, test } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { listingBlocks } from "../scripts/build/learn/listing-blocks.ts";
import { moduleUrl } from "../scripts/build/learn/module-html.ts";
import { codeOnly } from "../scripts/build/learn/sql.ts";
import { assembleDownloads, pageDownloads, type Download } from "../scripts/learn/assemble.ts";
import { CHECKED_DIR, PG_SESSION_ID, PY_CONNECT_ID, type Block } from "../scripts/learn/blocks.ts";
import { SETUP_PAGE, type CoursePage } from "../scripts/learn/course.ts";
import { readCourse } from "../scripts/learn/course-files.ts";
import { FEED, feedAttributionErrors } from "../scripts/learn/feed.ts";
import { readStamp } from "../scripts/learn/freshness.ts";
import { SHOWN_ROWS, shownWhole } from "../scripts/learn/result.ts";
import { checkInput, type StarManifest } from "../scripts/learn/star-check.ts";
import { distPath, feedSchemaErrors, learnContext, openDuckDB, ORIGIN, repoPath, servedFeedAttribution, sha256 } from "./helpers.ts";

const trimEnd = (s: string) => s.replace(/\n+$/, "");
const runnable = (b: Block) => b.status === "ran" && !b.sessions.length;
/** The engine whose blocks a download holds, and the comment mark that hides an unrun one; an .ipynb holds the .py's. */
const HOLDS = { sql: { engine: "postgis", mark: "--" }, py: { engine: "python", mark: "#" } } as const;
const isLab = (b: Block) => b.engine === "postgis" || b.engine === "python";
/** The module pages with Python blocks (L4), and the untested blocks the downloads must hide, by page. */
const PY_PAGES = ["s2", "s3", "s4", "s5", "s6", "e1", "e2", "e3", "e4", "e5"];
const UNTESTED = [["g3", "g3-iucn"], ["setup", "arcpy-moran"], ["e1", "e1-submit"]] as const;

async function course() {
  const c = await readCourse();
  const url = (p: CoursePage) => (p.page.id === SETUP_PAGE ? "/learn/setup/" : moduleUrl(c.curriculum!.modules.find((m) => m.id === p.page.id)!));
  return { pages: c.pages, url };
}

test("each download is served as assembled; each PostGIS (Python) block's page code is in its .sql (.py), verbatim or commented out under its reason, and links it", async ({ browser, request }) => {
  const { pages, url } = await course();
  const all = assembleDownloads(pages);
  const names = pageDownloads(all);
  for (const d of all) {
    const res = await request.get(`/learn/labs/${d.name}`);
    expect(res.status(), d.name).toBe(200);
    expect(await res.text(), d.name).toBe(d.text);
  }
  expect(all.filter((d) => d.kind === "sql").map((d) => d.name)).toEqual(expect.arrayContaining(["pg-checks.sql", "d6.sql", "g1.sql", "g2.sql", "g3.sql", "g4.sql", "g5.sql", "g6.sql", "g7.sql"]));
  // L4: every page with a Python block has its .py (and .ipynb, checked below).
  expect(all.filter((d) => d.kind === "py").map((d) => d.name)).toEqual(expect.arrayContaining(["setup.py", ...PY_PAGES.map((p) => `${p}.py`)]));
  // L3: g3-iucn reads the learner's own IUCN download, so g3.sql holds it commented out (checked below); L4: so do
  // setup.py arcpy-moran (ArcGIS Pro only) and e1.py e1-submit (a real GBIF download).
  for (const [p, id] of UNTESTED) expect(pages.find((x) => x.page.id === p)!.blocks.find((b) => b.id === id)?.status, id).toBe("untested");
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  for (const d of all.filter((x): x is Download & { kind: keyof typeof HOLDS } => x.kind in HOLDS)) {
    const { engine, mark } = HOLDS[d.kind];
    const course = pages.find((p) => p.page.id === d.page)!;
    // A .sql's blocks link it alone; a .py's link it and the page's .ipynb.
    const links = (d.kind === "sql" ? [d.name] : [d.name, names.get(d.page)!.ipynb!]).map((n) => `/learn/labs/${n}`);
    await page.goto(url(course));
    for (const b of course.blocks.filter((x) => x.engine === engine)) {
      const code = await page.locator(`#q-${b.id} pre.code`).textContent();
      expect(code, b.id).toBe(trimEnd(b.code));
      if (runnable(b)) expect(d.text.includes(code!), `${b.id} in ${d.name}`).toBe(true);
      else {
        const reason = b.status === "untested" ? b.reason : `it needs one psql window per session (${b.sessions.join(", ")})`;
        const commented = code!.split("\n").map((l) => (l ? `${mark} ${l}` : mark)).join("\n");
        expect(d.text.includes(`${mark} not run from this file: ${reason}. Run it by hand, as its page says.`), b.id).toBe(true);
        expect(d.text.includes(commented), `${b.id} commented out in ${d.name}`).toBe(true);
      }
      expect(await page.locator(`#q-${b.id} .download a`).evaluateAll((as) => as.map((a) => a.getAttribute("href"))), b.id).toEqual(links);
      expect(await page.locator(`#q-${b.id} .runs-after`).allTextContents(), `${b.id} says what to run first`).toEqual(b.after.length ? [`Runs after: ${b.after.join(", ")}`] : []);
    }
  }
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("a PostGIS or Python block shows checked/<id>.txt (or its untested reason); the page's versions line is checked.json's, once", async ({ browser }) => {
  const { pages, url } = await course();
  const stamp = readStamp()!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  for (const p of pages.filter((x) => x.blocks.some(isLab))) {
    await page.goto(url(p));
    const v = stamp.versions;
    const python = p.blocks.some((b) => b.engine === "python") ? `; Python ${v.python} with requirements.txt sha256 ${v.requirements}` : "";
    await expect(page.locator(".checked")).toHaveText([`Checked ${stamp.checked} on PostgreSQL ${v.postgresql}, PostGIS ${v.postgis}, GEOS ${v.geos}, GDAL ${v.gdal}${python}.`]);
    for (const b of p.blocks.filter(isLab)) {
      if (b.status === "untested") await expect(page.locator(`#q-${b.id} .untested`)).toHaveText(`Not run here: ${b.reason}.`);
      else expect(await page.locator(`#q-${b.id} pre.recorded`).textContent(), b.id)
        .toBe(trimEnd(await readFile(repoPath(`${CHECKED_DIR}/${b.id}.txt`), "utf8")));
      // An EXPLAIN block (plan D4): what its plan must show, one item per `-- plan:` line, its recorded plan an example.
      const checks = page.locator(`#q-${b.id} .plan-checks li`);
      await expect(checks, b.id).toHaveCount(b.plan.length);
      for (const [i, a] of b.plan.entries()) await expect(checks.nth(i), b.id).toContainText(a.kind === "rows" ? `actual rows=${a.rows}` : a.text);
      await expect(page.locator(`#q-${b.id} .plan-example`), b.id).toHaveCount(b.plan.length ? 1 : 0);
    }
  }
  expect(offOrigin).toEqual([]);
  await context.close();
});

// H14's places (plan §9): the recorded result its text reads, and its full row count. Line counts come from SHOWN_ROWS.
const H14_WHOLE: Record<string, number> = {
  "d3-stats": 6, "d5-privileges": 13, "g1-area": 9, "g2-invalid": 11, "g4-ecoregions": 7, "g7-country": 35, "g7-ex": 13,
  "s1-devil": 12, "s3-contiguity": 11, "s3-islands": 10, "s3-ex": 6, "s6-zones": 7, "s6-habitat": 34, "s6-ex": 14,
  "e4-checks": 10, "e4-quarantine": 6, "e4-credits": 33, "p2-check": 7, "p2-ex-check": 8, "p3-ex-check": 8, "p4-ex-check": 9,
  "c1-feed": 1,
};
const rowCount = (text: string) => Number(/^-- result: \S+ · (\d+) rows? · sha256 [0-9a-f]{12}$/.exec(text.split("\n")[0]!)?.[1] ?? NaN);

test("H14: each recorded result its lesson reads is shown whole on its page; p3-check shows its first rows", async ({ browser }) => {
  const { pages, url } = await course();
  const want = new Set([...Object.keys(H14_WHOLE), "d3-brin", "p3-check"]);
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  const seen: string[] = [];
  for (const p of pages) {
    const ids = p.blocks.filter((b) => want.has(b.id)).map((b) => b.id);
    if (!ids.length) continue;
    await page.goto(url(p));
    for (const id of ids) {
      seen.push(id);
      const text = trimEnd((await page.locator(`#q-${id} pre.recorded`).textContent()) ?? "");
      const lines = text.split("\n");
      if (id === "p3-check") {
        expect(lines, id).toHaveLength(SHOWN_ROWS + 3);
        // Ranked by the ratio (plan §5): the rows Lab step 3 and the Result read are rows 1, 3, 7, 10 and 13.
        expect(lines[0], id).toBe("-- result: p3-check · 215 rows · sha256 ad104051ecf7");
        expect(lines[2], id).toBe("MR | 2 | 0.10 | 20000.000");
        expect([lines[4], lines[8], lines[11], lines[14]].map((l) => l!.split(" | ")[0]), id).toEqual(["BJ", "KE", "ZA", "CR"]);
        expect(lines.at(-1), id).toBe(`… ${215 - SHOWN_ROWS} more rows`);
        continue;
      }
      expect(shownWhole(text), `${id} shown whole`).toBe(true);
      const n = id === "d3-brin" ? rowCount(text) : H14_WHOLE[id]!;
      expect(rowCount(text), id).toBe(n);
      expect(lines, id).toHaveLength(n + 2);
      if (id === "d3-brin") expect(lines.find((l) => l.includes("Bitmap Index Scan")), id).toMatch(/[^…]$/);
      if (id === "c1-feed") {
        expect(text, id).toContain('"records": 256');
        expect(text, id).toContain('"recording_hot_spot": true');
      }
    }
  }
  expect(seen.sort()).toEqual([...want].sort());
  expect(offOrigin).toEqual([]);
  await context.close();
});

// The results still cut (plan §4–§5): by rows, the first SHOWN_ROWS and a more line; c1-feed-file by its one cell.
const LONG_BY_ROWS = ["p3-check", "f3-listed-no-records", "f4-top-dataset"];
const LONG_BY_CELL = "c1-feed-file";

test("every table result in checked/ and e2e/__snapshots__/ is shown whole, except the long ones, cut as planned", async () => {
  const dirs = [CHECKED_DIR, "e2e/__snapshots__"];
  const problems: string[] = [];
  const long: string[] = [];
  for (const dir of dirs) {
    for (const name of (await readdir(repoPath(dir))).filter((n) => n.endsWith(".txt")).sort()) {
      const text = trimEnd(await readFile(repoPath(`${dir}/${name}`), "utf8"));
      if (!/^-- result: \S+ · \d+ rows? · sha256 [0-9a-f]{12}$/.test(text.split("\n")[0]!)) continue;
      const id = name.replace(/\.txt$/, "");
      const lines = text.split("\n");
      if (LONG_BY_ROWS.includes(id)) {
        long.push(id);
        if (lines.length !== SHOWN_ROWS + 3) problems.push(`${dir}/${name}: ${lines.length} lines, expected ${SHOWN_ROWS + 3}`);
        if (lines.at(-1) !== `… ${rowCount(text) - SHOWN_ROWS} more rows`) problems.push(`${dir}/${name}: last line ${JSON.stringify(lines.at(-1))}`);
      } else if (id === LONG_BY_CELL) {
        long.push(id);
        if (lines.length !== 3) problems.push(`${dir}/${name}: ${lines.length} lines, expected 3`);
      } else if (!shownWhole(text)) problems.push(`${dir}/${name}: not shown whole (a new long result: decide what it shows)`);
    }
  }
  expect(problems).toEqual([]);
  expect(long.sort()).toEqual([...LONG_BY_ROWS, LONG_BY_CELL].sort());
});

test("every download link on a Learn page returns 200", async ({ page, request }) => {
  const { pages, url } = await course();
  const seen = new Set<string>();
  for (const p of pages) {
    await page.goto(url(p));
    for (const href of await page.locator('main a[href^="/learn/labs/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) {
      if (seen.has(href)) continue;
      seen.add(href);
      expect((await request.get(href)).status(), `${href} on ${url(p)}`).toBe(200);
    }
  }
  expect([...seen]).toEqual(expect.arrayContaining(["/learn/labs/pg-checks.sql", "/learn/labs/g7.sql", "/learn/labs/requirements.txt", "/learn/labs/setup.py", "/learn/labs/setup.ipynb"]));
});

/** A .py's cells: the text after each `# %% <label>` line, up to the blank line before the next. */
const pyCells = (text: string) => text.split(/\n\n(?=# %% )/).slice(1).map((c) => {
  const [marker, ...code] = c.split("\n");
  return { label: marker!.slice("# %% ".length), code: trimEnd(code.join("\n")) };
});
type NbCell = { cell_type: string; id: string; source: string[] };

test("each .ipynb's code cells are its .py's cells, in order, with unique ids; an untested block is a Markdown cell, never code", async () => {
  const { pages } = await course();
  const all = assembleDownloads(pages);
  const py = all.filter((d) => d.kind === "py");
  expect(py.map((d) => d.name)).toEqual(expect.arrayContaining(["setup.py", ...PY_PAGES.map((p) => `${p}.py`)]));
  const markdown: string[] = [];
  for (const d of py) {
    const nb = JSON.parse(all.find((x) => x.page === d.page && x.kind === "ipynb")!.text) as { cells: NbCell[] };
    const ids = nb.cells.map((c) => c.id);
    expect(new Set(ids).size, d.name).toBe(ids.length);
    const cells = pyCells(d.text);
    const untested = new Set(pages.find((p) => p.page.id === d.page)!.blocks.filter((b) => b.engine === "python" && b.status === "untested").map((b) => b.id));
    const code = nb.cells.filter((c) => c.cell_type === "code").map((c) => ({ id: c.id, code: c.source.join("") }));
    expect(code, d.name).toEqual(cells.filter((c) => !untested.has(c.label)).map((c) => ({ id: c.label.replace(/^boot: /, ""), code: c.code })));
    for (const id of untested) {
      const cell = nb.cells.find((c) => c.id === id)!;
      expect(cell.cell_type, `${id} in ${d.page}.ipynb`).toBe("markdown");
      expect(cell.source.join(""), id).toMatch(/^not run from this file: .+\. Run it by hand, as its page says\.\n\n```python\n/);
      markdown.push(id);
    }
  }
  expect(markdown).toEqual(expect.arrayContaining(UNTESTED.filter(([p]) => p !== "g3").map(([, id]) => id)));
});

test("a download naming s4_cells or s4_neighbours runs s4-cells right after pg-session or py-connect", async () => {
  const { pages } = await course();
  const blocks = pages.flatMap((p) => p.blocks);
  const text = (id: string) => trimEnd(blocks.find((b) => b.id === id)!.text);
  // A .sql names a table in its code (a string literal or comment doesn't: g1-columns filters 's4_cells' out); a .py in its SQL strings.
  const names = (d: Download) => /\bs4_(cells|neighbours)\b/.test(d.kind === "sql" ? codeOnly(d.text) : d.text);
  const naming = assembleDownloads(pages).filter((x) => x.kind !== "ipynb" && names(x));
  // L4: s2–s5 read the 5 km and 10 km cells in both engines, and setup.py's gpkg-export writes them; L5: c1's feed (after s5-gistar).
  expect(naming.map((d) => d.name)).toEqual(expect.arrayContaining(["setup.py", ...["s2", "s3", "s4", "s5"].flatMap((p) => [`${p}.sql`, `${p}.py`]), "c1.sql"]));
  for (const d of naming) {
    const boot = d.kind === "sql"
      ? `${text(PG_SESSION_ID)}\n\nBEGIN;\n${text("s4-cells")}\nCOMMIT;\n`
      : `# %% ${PY_CONNECT_ID}\n${text(PY_CONNECT_ID)}\n\n# %% boot: s4-cells\n`;
    expect(d.text.includes(boot), d.name).toBe(true);
  }
});

test("p1–p4 and c1 are built; a Power BI block lists its inputs (star files, c1's feed) with their rows and sha256, the served files match, and a DAX block links its PostGIS twin", async ({ browser, request }) => {
  const { pages, url } = await course();
  const { curriculum } = await readCourse();
  const manifest = (await (await request.get("/learn/data/star/manifest.json")).json()) as StarManifest;
  const { context } = await learnContext(browser);
  const page = await context.newPage();
  const pbi = pages.flatMap((p) => p.blocks.filter((b) => b.engine === "powerbi").map((b) => [p, b] as const));
  expect(pbi.map(([, b]) => b.id)).toContain("pbi-smoke");
  // L5 (plan T8): the Power BI track and the capstone, each built, each with Power BI blocks; every block reads at
  // least one input, and every DAX block (.dax) has a twin.
  const L5 = ["p1", "p2", "p3", "p4", "c1"];
  for (const id of L5) expect(curriculum!.modules.find((m) => m.id === id)?.state, id).toBe("built");
  expect([...new Set(pbi.map(([p]) => p.page.id))].filter((id) => L5.includes(id)), "pages with Power BI blocks").toEqual(L5);
  for (const [, b] of pbi) {
    expect(b.inputs.length, `${b.id}'s inputs`).toBeGreaterThan(0);
    expect(b.twin !== undefined, `${b.id} has a twin`).toBe(b.file.endsWith(".dax"));
  }
  expect(pbi.filter(([, b]) => b.file.endsWith(".dax")).map(([p]) => p.page.id), "pages with DAX blocks").toEqual(expect.arrayContaining(["p2", "p3", "p4"]));
  expect(pbi.filter(([, b]) => b.inputs.includes(FEED.input)).map(([, b]) => b.id), "blocks reading c1's feed").toEqual(["c1-report"]);
  /** What the inputs table shows for an input, by kind: a star file from its manifest, the feed from the served file. */
  const expected = async (input: string): Promise<[string, string, string]> => {
    if (input === FEED.input) {
      const body = await (await request.get(`/learn/${input}`)).body();
      return [input, (JSON.parse(body.toString("utf8")) as { cells: unknown[] }).cells.length.toLocaleString("en-US"), sha256(body)];
    }
    const f = manifest.files[input.slice("star/".length)]!;
    expect(sha256(await (await request.get(`/learn/data/${input}`)).body()), input).toBe(f.sha256);
    return [input, f.rows.toLocaleString("en-US"), f.sha256];
  };
  for (const [p, b] of pbi) {
    await page.goto(url(p));
    await expect(page.locator(`#q-${b.id} .untested`)).toHaveText("Not run by critwire: Power BI Desktop is Windows-only.");
    const rows = await page.locator(`#q-${b.id} table.inputs tbody tr`).evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent)));
    const want = [];
    for (const input of b.inputs) want.push(await expected(input));
    expect(rows, b.id).toEqual(want);
    // What the M reads passes the star's checks: header, rows, sha256, keys (star-check).
    for (const input of b.inputs.filter((i) => i !== FEED.input)) expect((await checkInput(distPath("learn/data/star"), input)).errors, `${b.id} ${input}`).toEqual([]);
    // A DAX block's twin: on the page with its recorded result, linked, with what it doesn't check (T3).
    const twin = page.locator(`#q-${b.id} p.twin`);
    if (b.twin === undefined) await expect(twin, b.id).toHaveCount(0);
    else {
      await expect(twin, b.id).toHaveText(`The table it should return, from the same files in PostGIS: ${b.twin}. That twin checks the arithmetic only, not M parsing, relationship direction, filter context or DAX execution.`);
      await expect(twin.locator("a"), b.id).toHaveAttribute("href", `#q-${b.twin}`);
      expect(await page.locator(`#q-${b.twin} pre.recorded`).textContent(), b.twin)
        .toBe(trimEnd(await readFile(repoPath(`${CHECKED_DIR}/${b.twin}.txt`), "utf8")));
    }
  }
  await context.close();
});

test("c1's feed is checked/c1-feed.json as served, valid against its served schema, says records not range, and agrees with c1-feed's recorded summary", async ({ page, request }) => {
  const res = await request.get(`/learn/${FEED.input}`);
  expect(res.status()).toBe(200);
  const body = await res.body();
  expect(body.equals(await readFile(repoPath(FEED.file))), "served feed = checked/c1-feed.json").toBe(true);
  const schemaRes = await request.get("/learn/labs/c1-feed.schema.json");
  expect(schemaRes.status()).toBe(200);
  const schemaText = await schemaRes.text();
  expect(schemaText).toBe(await readFile(repoPath(FEED.schema), "utf8"));
  type Cell = { records: number; weight: number; recording_hot_spot: boolean };
  const feed = JSON.parse(body.toString("utf8")) as { meaning: string; credit: unknown[]; cells: Cell[] };
  expect(feedSchemaErrors(feed, JSON.parse(schemaText) as object)).toEqual([]);
  expect(feed.meaning).toContain("not its range");
  // c1-feed's summary row (one row; no cell holds " | "): what the file must hold, counted from the file itself.
  const [, header, row] = (await readFile(repoPath(`${CHECKED_DIR}/c1-feed.txt`), "utf8")).split("\n");
  const values = row!.split(" | ");
  const s = Object.fromEntries(header!.split(" | ").map((c, i) => [c, values[i]!]));
  expect(feed.cells.length, "cells").toBe(Number(s.cells));
  expect(feed.cells.reduce((n, c) => n + c.records, 0), "records").toBe(Number(s.records));
  expect(feed.cells.filter((c) => c.recording_hot_spot).length, "hot_spots").toBe(Number(s.hot_spots));
  expect(feed.credit.length, "datasets_to_credit").toBe(Number(s.datasets_to_credit));
  expect(body.length, "bytes").toBe(Number(s.bytes));
  // Six places each, so in millionths the sum is exact.
  expect(feed.cells.reduce((n, c) => n + Math.round(c.weight * 1e6), 0), "weight_sum").toBe(Math.round(Number(s.weight_sum) * 1e6));
  // The capstone's page links the feed and its schema.
  const { url, pages } = await course();
  await page.goto(url(pages.find((p) => p.page.id === "c1")!));
  for (const href of [`/learn/${FEED.input}`, "/learn/labs/c1-feed.schema.json"]) await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
});

test("c1's feed carries critwire's license and attribution, the sample's citation and only the sample datasets' credits, as served", async ({ request }) => {
  const feed: unknown = await (await request.get(`/learn/${FEED.input}`)).json();
  const db = await openDuckDB();
  try {
    expect(feedAttributionErrors(feed, await servedFeedAttribution(db, ORIGIN))).toEqual([]);
  } finally {
    db.close();
  }
});

test("the setup page covers the browser, PostGIS, Python and Power BI, and links pg-checks.sql, the loader, requirements.txt, setup.py and setup.ipynb", async ({ page }) => {
  expect((await page.goto("/learn/setup/"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["The browser", "PostgreSQL with PostGIS, on your computer", "Python", "Power BI Desktop"]);
  for (const href of ["/learn/labs/pg-checks.sql", "/learn/data/postgis/learn_curriculum.sql", "/learn/schema/lab/", "/learn/labs/requirements.txt", "/learn/labs/setup.py", "/learn/labs/setup.ipynb"])
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  for (const id of ["setup-counts", "pg-session", "pg-smoke", "pg-role-smoke", "pg-tx-smoke", "py-connect", "py-smoke", "pbi-smoke"]) await expect(page.locator(`#q-${id}`)).toHaveCount(1);
});

test("/learn/labs/requirements.txt is site/learn/labs/requirements.txt", async ({ request }) => {
  const res = await request.get("/learn/labs/requirements.txt");
  expect(res.status()).toBe(200);
  expect(await res.text()).toBe(await readFile(repoPath("site/learn/labs/requirements.txt"), "utf8"));
});

// The pages with a block reading /v1/range-listings; each holds COPY_LINE, and only they may use the words.
const READERS = ["d2", "f3", "s1"];
const COPY_LINE = `<p>On this page, native, introduced and range words describe only <code>/v1/range-listings</code> rows, worded as what a named source lists ("MDD lists it in Kenya as native or introduced before 1500"); records are still never range.</p>`;
const LISTING_WORDS = /\b(native|introduced)\b/i;
/** The one block outside READERS that may use the words: e4's made-up rows. */
const MADE_UP_ROWS = "e4-list-rows";

test("the copy rule: the pages reading range-listings are exactly READERS and each holds the line; native and introduced appear nowhere else in Learn's sources", async () => {
  const { pages } = await course();
  const { blocks, errors } = listingBlocks(pages);
  expect(errors).toEqual([]);
  expect([...new Set(blocks.map((b) => b.page))].sort()).toEqual(READERS);
  for (const id of READERS) expect(await readFile(repoPath(`site/learn/modules/${id}.html`), "utf8"), id).toContain(COPY_LINE);

  const fragments = [
    ...(await readdir(repoPath("site/learn/modules"))).filter((n) => !READERS.includes(n.replace(/\.html$/, ""))).map((n) => `site/learn/modules/${n}`),
    ...(await readdir(repoPath("site/learn/pages"))).map((n) => `site/learn/pages/${n}`),
    "site/learn/data/index.html",
    "site/learn/layout.html",
    "site/learn/curriculum.json",
  ];
  const found: string[] = [];
  for (const f of fragments) if (LISTING_WORDS.test(await readFile(repoPath(f), "utf8"))) found.push(f);
  for (const p of pages) {
    if (READERS.includes(p.page.id)) continue;
    for (const b of p.blocks) if (b.id !== MADE_UP_ROWS && LISTING_WORDS.test(b.text)) found.push(`block ${b.id}`);
  }
  expect(found).toEqual([]);
});
