// Learn's browser engine (plan D11, D13 learn-browser; S11–S13, S15): boot, the origin fence, SC2's hash check, the
// row cap, Reset and Stop, the listings file by name, on the playground; then the playground's refusals, the changed generation, its table list
// and Download CSV, the test hook, cards and "N rows changed"; then every browser block of the course pages against its
// snapshot, every exercise and "Already know this?" check against its answer and a fixed wrong one (a passed skip check
// marks its module done); one engine (one worker) across three pages; the changed generation across pages, and a
// lesson editor's refusal of transaction control. The worker's .wasm fetch must reach context.route first, because the fence
// and the boot cases rely on routing.
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { dictionaries } from "../scripts/build/learn/erd.ts";
import { moduleUrl } from "../scripts/build/learn/module-html.ts";
import { readCourse } from "../scripts/learn/course-files.ts";
import { ERD_DIR } from "../scripts/learn/erd-model.ts";
import { DUCKDB_DIR, ASSETS } from "../site/learn/src/assets.ts";
import { coursePages, engineState, hookResult, learnContext, learnManifest, ORIGIN, records, rendered, repoPath, runBlock, runPlayground, waitReady } from "./helpers.ts";

const PLAYGROUND = "/learn/playground/";
const WASM = `${ORIGIN}${ASSETS}/${DUCKDB_DIR}/duckdb-eh.wasm`;
const status = (page: Page) => page.locator("#engine-status");
const result = (page: Page) => page.locator("#playground-result");

const run = runPlayground;

// The result table's body as rows of cell text.
const cells = (page: Page) => result(page).locator("tbody tr").evaluateAll((trs) =>
  trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent)));

test("the worker's own .wasm fetch reaches context.route", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const methods: string[] = [];
  await context.route(WASM, (route) => {
    methods.push(route.request().method());
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  // The page only HEADs the .wasm (boot step 1); the GET is the worker's.
  expect(methods.sort()).toEqual(["GET", "HEAD"]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("with the .wasm held back, the text is readable and Run is disabled, with progress", async ({ browser }) => {
  const { context } = await learnContext(browser);
  await context.route(WASM, () => {}); // never answered
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Playground");
  await expect(page.locator("#playground-sql")).toBeEditable();
  await expect(page.getByRole("button", { name: "Run" })).toBeDisabled();
  await expect(status(page)).toHaveText("Starting the database…");
  await expect(engineState(page)).toHaveAttribute("data-engine", "loading");
  await context.close();
});

test("with the .wasm answering 404, the page says why", async ({ browser }) => {
  const { context } = await learnContext(browser);
  await context.route(WASM, (route) => route.fulfill({ status: 404, body: "" }));
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await expect(engineState(page)).toHaveAttribute("data-engine", "failed");
  await expect(status(page)).toHaveText(`The database couldn't start: ${WASM} answered 404.`);
  await expect(page.getByRole("button", { name: "Run" })).toBeDisabled();
  await context.close();
});

test("a tampered /v1/species.parquet is refused (SC2)", async ({ browser }) => {
  const { context } = await learnContext(browser);
  await context.route(`${ORIGIN}/v1/species.parquet`, async (route) => {
    const body = await (await route.fetch()).body();
    body[100] ^= 0xff;
    return route.fulfill({ status: 200, body, contentType: "application/octet-stream" });
  });
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await expect(engineState(page)).toHaveAttribute("data-engine", "failed");
  await expect(status(page)).toHaveText(
    /^The database couldn't start: \/v1\/species\.parquet isn't the file \/learn\/data\/ was built from \(sha256 [0-9a-f]{64}\): reload; if it persists, the site is mid-update\.$/);
  await expect(page.getByRole("button", { name: "Run" })).toBeDisabled();
  await context.close();
});

test("a result is cut at 10,000 rows, 200 drawn, and the next query runs", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, "SELECT range AS n FROM range(25000)");
  await expect(result(page).locator(".result-summary")).toHaveText("The first 10,000 rows were kept; the rest were cut. Showing 200.");
  expect((await cells(page)).length).toBe(200);
  await run(page, "SELECT 42 AS answer");
  await expect(result(page).locator(".result-summary")).toHaveText("1 row.");
  expect(await cells(page)).toEqual([["42"]]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

// A query that runs until Stop or Reset ends it: 2·10¹² rows of a cross join whose small side (20,000 rows) fits in
// memory. Both sides at 10⁸ rows ran out of the engine's memory (about 800 MB for one side) within seconds, sometimes
// before the test saw it running (S11).
const ENDLESS = "SELECT sum(a.range * b.range) FROM range(100000000) a, range(20000) b";

test("Reset restores the tables; Stop ends a runaway query; the next query runs", async ({ browser }) => {
  const occurrences = (await learnManifest()).files["occurrences.parquet"]!.rows!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);

  await run(page, "CREATE TABLE mine AS SELECT 1 AS x; DELETE FROM occurrences");
  await run(page, "SELECT count(*) AS n FROM occurrences");
  expect(await cells(page)).toEqual([["0"]]);
  await page.getByRole("button", { name: "Reset database" }).click();
  await waitReady(page);
  await run(page, "SELECT count(*) AS n FROM occurrences");
  expect(await cells(page)).toEqual([[String(occurrences)]]);
  await run(page, "SELECT * FROM mine");
  await expect(result(page).locator(".result-error")).toContainText("statement 1 of 1:");
  await expect(result(page).locator(".result-error")).toContainText("mine");

  await page.locator("#playground-sql").fill(ENDLESS);
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("button", { name: "Stop" })).toBeEnabled();
  await page.getByRole("button", { name: "Stop" }).click();
  await waitReady(page);
  await expect(result(page).locator(".result-summary")).toHaveText("Stopped. The database was restarted.");
  await run(page, "SELECT 1 AS one");
  expect(await cells(page)).toEqual([["1"]]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("range-listings.parquet reads by name, and still does after Reset", async ({ browser }) => {
  const { rows } = JSON.parse(await readFile(repoPath("data/range-listings.json"), "utf8")) as { rows: unknown[] };
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  const LISTINGS = "SELECT count(*) AS n FROM read_parquet('range-listings.parquet')";
  await run(page, LISTINGS);
  expect(await cells(page)).toEqual([[String(rows.length)]]);
  await page.getByRole("button", { name: "Reset database" }).click();
  await waitReady(page);
  await run(page, LISTINGS);
  expect(await cells(page)).toEqual([[String(rows.length)]]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("Reset from one editor settles the others' running and queued runs: each re-enables and says its run was dropped", async ({ browser }) => {
  const c = await readCourse();
  const f1 = c.curriculum!.modules.find((m) => m.id === "f1")!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(moduleUrl(f1));
  await waitReady(page);
  const [running, queued, resetter] = ["#q-f1-unknown", "#q-f1-taxonomy", "#q-f1-no-photo"].map((s) => page.locator(s));
  await running.locator("textarea").fill(ENDLESS);
  await running.locator("[data-run]").click();
  await queued.locator("[data-run]").click();
  for (const b of [running, queued]) await expect(b.locator(".result")).toHaveAttribute("aria-busy", "true");
  await resetter.locator("[data-reset]").click();
  await waitReady(page);
  await expect(resetter.locator(".result-summary")).toHaveText("The database was reset: every table is as it was built.");
  for (const b of [running, queued]) {
    await expect(b.locator(".result")).not.toHaveAttribute("aria-busy", "true");
    await expect(b.locator("[data-run]")).toBeEnabled();
    await expect(b.locator("[data-stop]")).toBeDisabled();
    await expect(b.locator(".result-summary")).toHaveText("The database was restarted before this run finished. Run it again.");
  }
  expect(await hookResult(page, "f1-taxonomy")).toBeUndefined();
  await running.locator("textarea").fill("SELECT 1 AS one");
  await runBlock(running);
  expect(await hookResult(page, "f1-unknown")).toEqual({ columns: ["one"], rows: [["1"]], truncated: false });
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("transaction control is refused in the playground before anything runs", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, "CREATE TABLE mine AS SELECT 1 AS x; COMMIT");
  await expect(result(page).locator(".result-error")).toHaveText(
    "statement 2 of 2: COMMIT isn't run in the playground: an open transaction would break the lesson editors, which roll back their own; transactions are practised in psql");
  expect(await hookResult(page, "playground")).toEqual({ error: expect.stringMatching(/^statement 2 of 2: COMMIT isn't run/) });
  await expect(engineState(page)).not.toHaveAttribute("data-changed", "true");
  await run(page, "SELECT * FROM mine");
  await expect(result(page).locator(".result-error")).toContainText("mine");
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("a playground SELECT leaves the generation unchanged; a DELETE marks it changed; Reset clears it", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, "SELECT count(*) AS n FROM species; FROM countries LIMIT 1");
  await expect(engineState(page)).not.toHaveAttribute("data-changed", "true");
  await expect(status(page)).toHaveText("The database is ready.");
  await run(page, "DELETE FROM occurrences WHERE species_id = 25");
  await expect(engineState(page)).toHaveAttribute("data-changed", "true");
  await expect(status(page)).toHaveText("The database is ready. You changed its tables: Reset database restores them, and lesson checks wait until then.");
  await page.getByRole("button", { name: "Reset database" }).click();
  await waitReady(page);
  await expect(engineState(page)).not.toHaveAttribute("data-changed", "true");
  await expect(status(page)).toHaveText("The database is ready.");
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("the playground lists schema v2's tables linked to the dictionary, and Download CSV saves the last result", async ({ browser }) => {
  const tables = dictionaries(await readFile(repoPath(`${ERD_DIR}/schema.mmd`), "utf8")).map((d) => d.table);
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  for (const t of tables) await expect(page.locator(`#playground-tables a[href="/learn/schema/#t-${t}"]`)).toHaveText(t);
  await expect(page.locator(`#playground-tables a[href="/learn/schema/#species_taxonomy"]`)).toHaveText("species_taxonomy");
  const csv = page.getByRole("button", { name: "Download CSV" });
  await expect(csv).toBeDisabled();
  await waitReady(page);
  await run(page, "SELECT 1 AS n, 'a, \"b\"' AS s, NULL AS v, '' AS e UNION ALL SELECT 2, 'plain', 'x', 'y' ORDER BY n");
  await expect(csv).toBeEnabled();
  const [download] = await Promise.all([page.waitForEvent("download"), csv.click()]);
  expect(download.suggestedFilename()).toBe("result.csv");
  expect(await readFile(await download.path(), "utf8")).toBe('n,s,v,e\n1,"a, ""b""",,""\n2,plain,x,y\n');
  await run(page, "SELECT * FROM nope");
  await expect(csv).toBeDisabled();
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("the test hook reads the last result as cell text, with truncated", async ({ browser }) => {
  const { context } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  expect(await hookResult(page, "playground")).toBeUndefined();
  await run(page, "SELECT 1::BIGINT AS n, NULL AS v, [1, 2] AS l, 2.50::DECIMAL(4, 2) AS d, DATE '2026-10-20' AS day");
  expect(await hookResult(page, "playground")).toEqual({ columns: ["n", "v", "l", "d", "day"], rows: [["1", "NULL", "[1, 2]", "2.50", "2026-10-20"]], truncated: false });
  await run(page, "SELECT range AS n FROM range(10001)");
  const cut = await hookResult(page, "playground");
  expect(cut && "rows" in cut && [cut.rows.length, cut.truncated]).toEqual([10_000, true]);
  await run(page, "SELECT * FROM nope");
  expect(await hookResult(page, "playground")).toEqual({ error: expect.stringMatching(/^statement 1 of 1: Catalog Error: .*nope/) });
  await context.close();
});

test("-- show: cards draws a card per animal with its photo; the Table tab has the rows; a broken card rule says why", async ({ browser }) => {
  const species = (await records()).filter((r) => r.photo).slice(0, 3);
  const { context, offOrigin, photos } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, `-- show: cards\nSELECT id, scientific_name AS latin FROM species WHERE id IN (${species.map((s) => s.id).join(", ")}) ORDER BY id`);
  const cards = result(page).locator("article.card");
  await expect(cards).toHaveCount(3);
  await expect(cards.first().locator("h3")).toHaveText(species[0]!.commonName);
  await expect(cards.first()).toContainText(`latin: ${species[0]!.scientificName}`);
  await expect(cards.first().locator("img")).toHaveJSProperty("naturalWidth", 1);
  await expect(cards.first().locator(".credit")).toContainText(species[0]!.photo!.credit);
  await expect(result(page).getByRole("tab", { name: "Cards" })).toHaveAttribute("aria-selected", "true");
  await result(page).getByRole("tab", { name: "Table" }).click();
  await expect(result(page).getByRole("tab", { name: "Table" })).toHaveAttribute("aria-selected", "true");
  await expect(cards.first()).toBeHidden();
  expect(await cells(page)).toEqual(species.map((s) => [String(s.id), s.scientificName]));
  expect(photos.sort()).toEqual(species.map((s) => s.photo!.url).sort());

  await run(page, "-- show: cards\nSELECT 1 AS id UNION ALL SELECT 1");
  await expect(result(page).locator(".result-reason")).toHaveText("Cards need one row per animal, with its id in `id` or `species_id` (`id` 1 appears twice).");
  await expect(result(page).locator("article.card")).toHaveCount(0);
  expect(await cells(page)).toEqual([["1"], ["1"]]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("a statement that writes rows says N rows changed", async ({ browser }) => {
  const { context } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, "CREATE TABLE mine (a INT); INSERT INTO mine VALUES (1), (2), (3)");
  await expect(result(page).locator(".result-summary")).toHaveText("3 rows changed.");
  await run(page, "DELETE FROM mine WHERE a = 1");
  await expect(result(page).locator(".result-summary")).toHaveText("1 row changed.");
  await context.close();
});

// A walk over the course pages loads each one (an engine boot) and runs its blocks: about 5 s a page, so 15 s each.
const PAGE_BUDGET_MS = 15_000;

test("every browser block of the course pages equals its snapshot, and cards follow the card rule", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  const seen: string[] = [];
  const pages = await coursePages();
  test.setTimeout(PAGE_BUDGET_MS * pages.length);
  for (const { page: p, url } of pages) {
    const editors = p.slots.filter((s) => s.kind === "block").map((s) => p.blocks.find((b) => b.id === s.name)!).filter((b) => b.engine === "duckdb");
    if (!editors.length) continue;
    await page.goto(url);
    await waitReady(page);
    for (const b of editors) {
      const block = page.locator(`#q-${b.id}`);
      await expect(block.locator("textarea")).toHaveValue(b.code.replace(/\n+$/, ""));
      await runBlock(block);
      // Soft, here and at each snapshot below: one run writes every differing block's -actual.txt, not just the first.
      expect.soft(await rendered(page, b.id), b.id).toMatchSnapshot(`${b.id}.txt`);
      const r = await hookResult(page, b.id);
      const cards = /^-- show: cards$/m.test(b.code) && r && "rows" in r ? r.rows.length : 0;
      await expect(block.locator("article.card"), b.id).toHaveCount(cards);
      seen.push(b.id);
    }
  }
  // f3-brazil-list is the release smoke's block (cards, as its `-- show: cards` says).
  expect(seen).toEqual(
    expect.arrayContaining(["setup-counts", "f1-no-photo", "f1-page", "f2-count", "f2-distinct", "f3-brazil-list", "f3-listed-no-records", "f3-not-in", "f4-top-dataset", "f4-running", "d1-constraints", "d1-check-null", "d1-ex-same-url", "d2-list", "d2-sources", "d2-listing-facts", "d2-update-anomaly", "d2-delete-anomaly", "d2-ex-two-titles", "d6-export", "s1-basis", "s1-dominance", "s1-listed", "s1-listed-species", "s1-listed-conflicts"]),
  );
  expect(offOrigin).toEqual([]);
  await context.close();
});

// d1-ex's answer in two parts, so a wrong answer can drop one constraint.
const D1_TABLE = `CREATE TABLE species_photos (
  photo_id   INTEGER PRIMARY KEY,
  species_id INTEGER NOT NULL REFERENCES species (id),
  url        VARCHAR NOT NULL UNIQUE,
  license    VARCHAR NOT NULL CHECK (license LIKE 'CC%' OR license = 'Public domain'),
  credit     VARCHAR NOT NULL CHECK (trim(credit) <> '')
);
`;
const D1_FILL = `INSERT INTO species_photos
SELECT row_number() OVER (ORDER BY id), id, photo_url, photo_license, photo_credit
FROM species
WHERE photo_url IS NOT NULL;
SELECT count(*) AS photos, count(DISTINCT species_id) AS species, count(DISTINCT license) AS licenses
FROM species_photos;`;

// D1_TABLE with credit before license and url last: right, in another column order.
const D1_REORDERED = `CREATE TABLE species_photos (
  photo_id   INTEGER PRIMARY KEY,
  species_id INTEGER NOT NULL REFERENCES species (id),
  credit     VARCHAR NOT NULL CHECK (trim(credit) <> ''),
  license    VARCHAR NOT NULL CHECK (license LIKE 'CC%' OR license = 'Public domain'),
  url        VARCHAR NOT NULL UNIQUE
);
`;

// A fixed wrong answer for each exercise and skip check, and the hint it gets.
const WRONG: Record<string, { sql: string; hint: string }> = {
  // The NOT LIKE alone: a NULL license is neither CC nor not, so the two animals with no photo drop out.
  "f1-skip": {
    sql: "SELECT id, common_name, photo_license FROM species WHERE photo_license NOT LIKE 'CC%' ORDER BY common_name",
    hint: "Your result has 8 rows; the answer has 10.",
  },
  // One id forgotten: Blanding's Turtle, missing only its NCBI id, drops out.
  "f1-ex": {
    sql: "SELECT id, common_name, gbif_id, ncbi_id, inaturalist_id, wikidata_id FROM species WHERE gbif_id IS NULL OR inaturalist_id IS NULL OR wikidata_id IS NULL ORDER BY id",
    hint: "Your result has 5 rows; the answer has 6.",
  },
  // count(dataset_key) counts a dataset once per record, not once.
  "f2-skip": {
    sql: `SELECT species_id, count(*) AS records, count(dataset_key) AS datasets,
       sum(CASE WHEN basis_of_record = 'PRESERVED_SPECIMEN' THEN 1 ELSE 0 END) AS specimens, count(*) - count(year) AS no_year
FROM occurrences GROUP BY species_id HAVING count(DISTINCT dataset_key) > 25 ORDER BY records DESC, species_id`,
    hint: "Some rows differ from the answer.",
  },
  // count(year) counts the records with a year, not those without.
  "f2-ex": {
    sql: `SELECT basis_of_record, count(*) AS records, count(DISTINCT species_id) AS species, count(DISTINCT dataset_key) AS datasets,
       count(year) AS no_year
FROM occurrences GROUP BY basis_of_record HAVING count(*) >= 1000 ORDER BY records DESC, basis_of_record`,
    hint: "Some rows differ from the answer.",
  },
  // An inner join: the Falkland Islands, with no records, drop out instead of showing 0.
  "f3-skip": {
    sql: `SELECT c.code, c.name, count(DISTINCT o.species_id) AS species, count(o.id) AS records
FROM countries AS c JOIN occurrences AS o ON o.country_code = c.code
WHERE c.continent = 'South America' GROUP BY c.code, c.name ORDER BY c.name`,
    hint: "Your result has 13 rows; the answer has 14.",
  },
  // An anti join written with an inner join finds nothing: every pair it keeps has a record.
  "f3-ex": {
    sql: `SELECT c.code, c.name FROM countries AS c JOIN occurrences AS o ON o.country_code = c.code
WHERE c.continent = 'Africa' AND o.id IS NULL ORDER BY c.name`,
    hint: "Your result has 0 rows; the answer has 11.",
  },
  // The right rows by species_id: the order is part of the answer.
  "f4-skip": {
    sql: `WITH per_year AS (SELECT species_id, year, count(*) AS records FROM occurrences WHERE year IS NOT NULL GROUP BY species_id, year),
ranked AS (SELECT species_id, year, records, sum(records) OVER (PARTITION BY species_id) AS dated,
  row_number() OVER (PARTITION BY species_id ORDER BY records DESC, year DESC) AS place FROM per_year)
SELECT species_id, year, records, dated, round(100.0 * records / dated, 1) AS share_pct FROM ranked
WHERE place = 1 AND dated >= 1000 ORDER BY species_id`,
    hint: "The right rows, but in another row order: check your ORDER BY.",
  },
  // rank instead of row_number: the 11 mammals tied at 2,000 records all take place 1.
  "f4-ex": {
    sql: `WITH per_species AS (SELECT t.class, o.species_id, count(*) AS records FROM occurrences AS o
  JOIN species_taxonomy AS t ON t.species_id = o.species_id GROUP BY t.class, o.species_id),
ranked AS (SELECT class, species_id, records, rank() OVER (PARTITION BY class ORDER BY records DESC) AS place,
  round(100.0 * records / sum(records) OVER (PARTITION BY class), 1) AS share_pct FROM per_species)
SELECT class, species_id, records, place, share_pct FROM ranked WHERE place <= 3 ORDER BY class, place, species_id`,
    hint: "Your result has 17 rows; the answer has 9.",
  },
  // No UNIQUE on url: the counts are right, but the axolotl's photo goes in twice.
  "d1-ex": {
    sql: D1_TABLE.replace("url        VARCHAR NOT NULL UNIQUE", "url        VARCHAR NOT NULL") + D1_FILL,
    hint: `d1-ex-same-url should fail after your answer with "PRIMARY KEY or UNIQUE constraint violation", but it ran without an error.`,
  },
  // No key on r_datasets: the counts and the join are right, but a second title for a dataset goes in.
  "d2-ex": {
    sql: `CREATE TABLE r_species (species_id INTEGER PRIMARY KEY, common_name VARCHAR NOT NULL);
CREATE TABLE r_datasets (dataset_key VARCHAR NOT NULL, title VARCHAR NOT NULL, publisher VARCHAR NOT NULL);
CREATE TABLE r_records (id BIGINT PRIMARY KEY, species_id INTEGER NOT NULL REFERENCES r_species (species_id), dataset_key VARCHAR NOT NULL, license VARCHAR NOT NULL);
INSERT INTO r_species SELECT DISTINCT species_id, common_name FROM records_flat;
INSERT INTO r_datasets SELECT DISTINCT dataset_key, title, publisher FROM records_flat;
INSERT INTO r_records SELECT id, species_id, dataset_key, license FROM records_flat;
CREATE VIEW r_joined AS
SELECT r.id, r.species_id, s.common_name, r.dataset_key, d.title, d.publisher, r.license
FROM r_records AS r JOIN r_species AS s ON s.species_id = r.species_id JOIN r_datasets AS d ON d.dataset_key = r.dataset_key;
SELECT (SELECT count(*) FROM r_species) AS species, (SELECT count(*) FROM r_datasets) AS datasets, (SELECT count(*) FROM r_records) AS records,
       (SELECT count(*) FROM (SELECT * FROM records_flat EXCEPT SELECT * FROM r_joined)) AS lost,
       (SELECT count(*) FROM (SELECT * FROM r_joined EXCEPT SELECT * FROM records_flat)) AS added;`,
    hint: `d2-ex-two-titles should fail after your answer with "PRIMARY KEY or UNIQUE constraint violation", but it ran without an error.`,
  },
  // No Unknown member: the records without a year fall out of the fact, so it no longer reconciles.
  // No WHERE year IS NOT NULL: for 11 species the undated records outnumber every year and become the "busiest year".
  "s1-ex": {
    sql: `WITH totals AS (SELECT species_id, count(*) AS records FROM occurrences GROUP BY species_id HAVING count(*) >= 100),
per_year AS (SELECT species_id, year, count(*) AS n, row_number() OVER (PARTITION BY species_id ORDER BY count(*) DESC, year) AS place
  FROM occurrences GROUP BY species_id, year)
SELECT s.common_name, t.records, p.year, p.n, round(100.0 * p.n / t.records, 1) AS top_pct
FROM totals AS t JOIN per_year AS p ON p.species_id = t.species_id AND p.place = 1 JOIN species AS s ON s.id = t.species_id`,
    hint: "Some rows differ from the answer.",
  },
  "d6-ex": {
    sql: `CREATE TABLE dim_decade (decade INTEGER PRIMARY KEY, label VARCHAR NOT NULL);
INSERT INTO dim_decade SELECT DISTINCT year - year % 10, CAST(year - year % 10 AS VARCHAR) || 's' FROM occurrences WHERE year IS NOT NULL;
CREATE TABLE fact_species_decade (species_id INTEGER NOT NULL REFERENCES species (id), decade INTEGER NOT NULL REFERENCES dim_decade (decade), records INTEGER NOT NULL, PRIMARY KEY (species_id, decade));
INSERT INTO fact_species_decade SELECT species_id, year - year % 10, count(*) FROM occurrences WHERE year IS NOT NULL GROUP BY species_id, year - year % 10;
SELECT count(*) AS fact_rows, sum(records) AS records, sum(records) = (SELECT count(*) FROM occurrences) AS reconciles,
       sum(records) FILTER (WHERE decade = -1) AS unknown_decade FROM fact_species_decade;`,
    hint: "Some rows differ from the answer.",
  },
  // The match on the country alone: every country has some animal's listing.
  "f3-ex-listed": {
    sql: `SELECT c.name AS country
FROM species AS s
JOIN species_countries AS sc ON sc.species_id = s.id
JOIN countries AS c ON c.code = sc.country_code
WHERE s.common_name = 'Tiger'
  AND NOT EXISTS (SELECT 1 FROM read_parquet('range-listings.parquet') AS l
                  WHERE l.country = sc.country_code)
ORDER BY c.name`,
    hint: "Your result has 0 rows; the answer has 4.",
  },
};

test("every exercise and skip check rejects a fixed wrong answer and accepts its own (result = snapshot); a skip check marks its module done", async ({ browser }) => {
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  const seen: string[] = [];
  const pages = await coursePages();
  test.setTimeout(PAGE_BUDGET_MS * pages.length);
  for (const { page: p, url } of pages) {
    const exercises = p.slots.filter((s) => (s.kind === "exercise" || s.kind === "skip") && p.blocks.find((b) => b.id === s.name)!.engine === "duckdb");
    if (!exercises.length) continue;
    await page.goto(url);
    await waitReady(page);
    const markDone = page.locator(".mark-done");
    for (const s of exercises) {
      const b = p.blocks.find((x) => x.id === s.name)!;
      const block = page.locator(`#q-${b.id}`);
      const verdict = block.locator(".verdict");
      await expect(block.locator("textarea")).toHaveValue("");
      await block.locator("details summary").click();
      await expect(block.locator("details code")).toHaveText(b.code.replace(/\n+$/, ""));
      const wrong = WRONG[b.id];
      if (!wrong) throw new Error(`${b.id}: no fixed wrong answer in WRONG`);
      await block.locator("textarea").fill(wrong.sql);
      await runBlock(block);
      await expect(verdict, b.id).toHaveText(wrong.hint);
      await expect(verdict).toHaveAttribute("data-ok", "false");
      if (s.kind === "skip") await expect(markDone).toHaveAttribute("aria-pressed", "false");
      await block.locator("textarea").fill(b.code);
      await runBlock(block);
      await expect(verdict, b.id).toHaveText("Correct.");
      await expect(verdict).toHaveAttribute("data-ok", "true");
      expect.soft(await rendered(page, b.id), b.id).toMatchSnapshot(`${b.id}.txt`);
      if (s.kind === "skip") {
        await expect(markDone).toHaveAttribute("aria-pressed", "true");
        expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("critwire.learn.done.v1") ?? "{}")))).toContain(p.page.id);
      }
      seen.push(b.id);
    }
  }
  expect(seen).toEqual(expect.arrayContaining(["f1-skip", "f1-ex", "f2-skip", "f2-ex", "f3-skip", "f3-ex", "f3-ex-listed", "f4-skip", "f4-ex", "d1-ex", "d2-ex", "d6-ex", "s1-ex"]));
  expect(offOrigin).toEqual([]);
  await context.close();
});

// Right answers in another form the lessons teach (S11, clarity read F-13): a sum (HUGEINT, handed over as DECIMAL text)
// where the answer has a count (BigInt), and the other way round. Each must pass Check.
const OTHER_FORM: { module: string; id: string; sql: string }[] = [
  // f2's Concept: sum of a CASE counts some rows; the answer has count(*) - count(year).
  {
    module: "f2",
    id: "f2-ex",
    sql: "SELECT basis_of_record, count(*), count(DISTINCT species_id), count(DISTINCT dataset_key), sum(CASE WHEN year IS NULL THEN 1 ELSE 0 END) FROM occurrences GROUP BY basis_of_record HAVING count(*) >= 1000",
  },
  // FILTER, Dialects' short form, where the answer sums a CASE.
  {
    module: "f2",
    id: "f2-skip",
    sql: "SELECT species_id, count(*), count(DISTINCT dataset_key), count(*) FILTER (WHERE basis_of_record = 'PRESERVED_SPECIMEN'), count(*) - count(year) FROM occurrences GROUP BY species_id HAVING count(DISTINCT dataset_key) > 25 ORDER BY 2 DESC, 1",
  },
  // dated as count(year) (f2's tool), where the answer sums the per-year counts.
  {
    module: "f4",
    id: "f4-skip",
    sql: `WITH per_year AS (SELECT species_id, year, count(*) AS records FROM occurrences WHERE year IS NOT NULL GROUP BY species_id, year),
dated AS (SELECT species_id, count(year) AS dated FROM occurrences GROUP BY species_id),
ranked AS (SELECT p.species_id, p.year, p.records, d.dated, row_number() OVER (PARTITION BY p.species_id ORDER BY p.records DESC, p.year DESC) AS place FROM per_year p JOIN dated d ON d.species_id = p.species_id)
SELECT species_id, year, records, dated, round(100.0 * records / dated, 1) FROM ranked WHERE place = 1 AND dated >= 1000 ORDER BY 5 DESC, species_id`,
  },
];

test("a right answer with a sum where the answer has a count (or the other way round) passes Check", async ({ browser }) => {
  const c = await readCourse();
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  for (const { module, id, sql } of OTHER_FORM) {
    const url = moduleUrl(c.curriculum!.modules.find((m) => m.id === module)!);
    if (!page.url().endsWith(url)) {
      await page.goto(url);
      await waitReady(page);
    }
    const block = page.locator(`#q-${id}`);
    await block.locator("textarea").fill(sql);
    await runBlock(block);
    await expect(block.locator(".verdict"), id).toHaveText("Correct.");
    await expect(block.locator(".verdict")).toHaveAttribute("data-ok", "true");
  }
  expect(offOrigin).toEqual([]);
  await context.close();
});

// A query that holds the engine's queue a few seconds, so a check queued behind it settles after the next page is in.
const SLOW = "SELECT sum(a.range * b.range) AS s FROM range(20000) a, range(20000) b";

test("a skip check left running when the learner moves to the next module marks neither module done", async ({ browser }) => {
  const c = await readCourse();
  const [f1, f2] = ["f1", "f2"].map((id) => c.curriculum!.modules.find((m) => m.id === id)!);
  const answer = c.pages.find((p) => p.page.id === "f1")!.blocks.find((b) => b.id === "f1-skip")!.code;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(moduleUrl(f1!));
  await waitReady(page);
  await page.locator("#q-f1-unknown textarea").fill(SLOW);
  await page.locator("#q-f1-unknown [data-run]").click();
  const skip = page.locator("#q-f1-skip");
  await skip.locator("textarea").fill(answer);
  await skip.locator("[data-run]").click();
  await expect(skip.locator(".result")).toHaveAttribute("aria-busy", "true");
  await page.locator(`a[rel="next"][href="${moduleUrl(f2!)}"]`).click();
  await expect(page).toHaveURL(`${ORIGIN}${moduleUrl(f2!)}`);
  await expect(page.locator(".mark-done")).toHaveAttribute("data-module", "f2");
  // f2-count queues behind the slow query and the check, so once it's shown, the check has settled.
  await runBlock(page.locator("#q-f2-count"));
  await expect(page.locator("#q-f2-count .result-error")).toHaveCount(0);
  await expect(page.locator(".mark-done")).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("critwire.learn.done.v1") ?? "{}")))).toEqual([]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

// d1-ex's probes: a table missing one constraint gets the right counts, and the probe for that constraint fails it.
const D1_MISSING: { drop: [string, string]; hint: string }[] = [
  {
    drop: ["url        VARCHAR NOT NULL UNIQUE", "url        VARCHAR NOT NULL"],
    hint: `d1-ex-same-url should fail after your answer with "PRIMARY KEY or UNIQUE constraint violation", but it ran without an error.`,
  },
  {
    drop: ["species_id INTEGER NOT NULL REFERENCES species (id)", "species_id INTEGER NOT NULL"],
    hint: `d1-ex-no-species should fail after your answer with "Violates foreign key constraint", but it ran without an error.`,
  },
  {
    drop: ["license    VARCHAR NOT NULL CHECK (license LIKE 'CC%' OR license = 'Public domain')", "license    VARCHAR NOT NULL"],
    hint: `d1-ex-license should fail after your answer with "CHECK constraint failed", but it ran without an error.`,
  },
];

test("d1-ex: a table missing a unique, foreign key or CHECK constraint is rejected by that constraint's probe", async ({ browser }) => {
  const c = await readCourse();
  const d1 = c.curriculum!.modules.find((m) => m.id === "d1")!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(moduleUrl(d1));
  await waitReady(page);
  const block = page.locator("#q-d1-ex");
  const verdict = block.locator(".verdict");
  for (const { drop: [from, to], hint } of D1_MISSING) {
    expect(D1_TABLE).toContain(from);
    await block.locator("textarea").fill(D1_TABLE.replace(from, to) + D1_FILL);
    await runBlock(block);
    await expect(verdict).toHaveText(hint);
    await expect(verdict).toHaveAttribute("data-ok", "false");
  }
  await block.locator("textarea").fill(D1_TABLE + D1_FILL);
  await runBlock(block);
  await expect(verdict).toHaveText("Correct.");
  // The same table, its columns declared in another order: the probes name their columns, so it passes too.
  await block.locator("textarea").fill(D1_REORDERED + D1_FILL.replace(
    "INSERT INTO species_photos\n",
    "INSERT INTO species_photos (photo_id, species_id, url, license, credit)\n",
  ));
  await runBlock(block);
  await expect(verdict).toHaveText("Correct.");
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("f1, f2 and the playground, moved between by links, start one engine (one worker)", async ({ browser }) => {
  const c = await readCourse();
  const [f1, f2] = ["f1", "f2"].map((id) => c.curriculum!.modules.find((m) => m.id === id)!);
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  const workers: string[] = [];
  page.on("worker", (w) => workers.push(w.url()));
  await page.goto(moduleUrl(f1!));
  await waitReady(page);
  await runBlock(page.locator("#q-f1-unknown"));
  await expect(page.locator("#q-f1-unknown .result-error")).toHaveCount(0);
  await page.locator(`a[rel="next"][href="${moduleUrl(f2!)}"]`).click();
  await expect(page).toHaveURL(`${ORIGIN}${moduleUrl(f2!)}`);
  await waitReady(page);
  await runBlock(page.locator("#q-f2-count"));
  await expect(page.locator("#q-f2-count .result-error")).toHaveCount(0);
  await page.locator("header.site a[href=\"/learn/\"]").click();
  await page.locator(`main a[href="${PLAYGROUND}"]`).first().click();
  await expect(page).toHaveURL(`${ORIGIN}${PLAYGROUND}`);
  await waitReady(page);
  await run(page, "SELECT 1 AS one");
  expect(await cells(page)).toEqual([["1"]]);
  expect(workers).toEqual([`${ORIGIN}${ASSETS}/${DUCKDB_DIR}/duckdb-browser-eh.worker.js`]);
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("across pages, one engine: a playground SELECT leaves d6-ex's Check working; a DELETE makes it refuse until Reset", async ({ browser }) => {
  const c = await readCourse();
  const d6 = c.curriculum!.modules.find((m) => m.id === "d6")!;
  const ex = c.pages.find((p) => p.page.id === "d6")!.blocks.find((b) => b.id === "d6-ex")!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(PLAYGROUND);
  await waitReady(page);
  await run(page, "SELECT count(*) AS n FROM occurrences");
  // To d6 through the map, by nav.ts's swaps: the database keeps running.
  await page.locator("header.site a[href=\"/learn/\"]").click();
  await page.locator(`li[data-module="d6"] .module-title a`).click();
  await expect(page).toHaveURL(`${ORIGIN}${moduleUrl(d6)}`);
  const block = page.locator("#q-d6-ex");
  const verdict = block.locator(".verdict");
  await block.locator("textarea").fill(ex.code);
  await runBlock(block);
  await expect(verdict).toHaveText("Correct.");

  await page.goBack(); // the map
  await page.goBack(); // the playground
  await expect(page).toHaveURL(`${ORIGIN}${PLAYGROUND}`);
  await run(page, "DELETE FROM occurrences WHERE year IS NULL");
  await expect(engineState(page)).toHaveAttribute("data-changed", "true");
  await page.goForward();
  await page.goForward();
  await expect(page).toHaveURL(`${ORIGIN}${moduleUrl(d6)}`);
  await block.locator("textarea").fill(ex.code);
  await runBlock(block);
  await expect(verdict).toHaveText("Changed the tables? Reset database brings them back.");
  await expect(verdict).toHaveAttribute("data-ok", "false");

  await block.locator("[data-reset]").click();
  await waitReady(page);
  await expect(engineState(page)).not.toHaveAttribute("data-changed", "true");
  await runBlock(block);
  await expect(verdict).toHaveText("Correct.");
  expect(offOrigin).toEqual([]);
  await context.close();
});

test("a COMMIT typed in a lesson editor is refused before anything runs, and the next run's result is unchanged", async ({ browser }) => {
  const c = await readCourse();
  const d6 = c.curriculum!.modules.find((m) => m.id === "d6")!;
  const lesson = c.pages.find((p) => p.page.id === "d6")!.blocks.find((b) => b.id === "d6-export")!;
  const { context, offOrigin } = await learnContext(browser);
  const page = await context.newPage();
  await page.goto(moduleUrl(d6));
  await waitReady(page);
  const block = page.locator(`#q-${lesson.id}`);
  await block.locator("textarea").fill("DELETE FROM countries;\nCOMMIT;");
  await runBlock(block);
  await expect(block.locator(".result-error")).toHaveText(
    "statement 2 of 2: COMMIT isn't run here: this editor's changes are rolled back; use the playground");
  await expect(engineState(page)).not.toHaveAttribute("data-changed", "true");
  await block.locator("textarea").fill(lesson.code);
  await runBlock(block);
  expect.soft(await rendered(page, lesson.id)).toMatchSnapshot(`${lesson.id}.txt`);
  expect(offOrigin).toEqual([]);
  await context.close();
});
