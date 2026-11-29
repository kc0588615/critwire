// Shared E2E helpers (plan §9): paths and origins, the committed records, the dist/ check, DuckDB, the local Caddy's
// access log, and Learn's browser pages (learnContext, waitReady, the course pages and running their blocks).
import { expect, type Browser, type BrowserContext, type BrowserContextOptions, type Locator, type Page } from "@playwright/test";
import { DuckDBInstance } from "@duckdb/node-api";
import { Ajv2020 } from "ajv/dist/2020.js";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Attribution } from "../scripts/build/attribution.ts";
import type { LabManifest } from "../scripts/build/learn/data.ts";
import { moduleUrl } from "../scripts/build/learn/module-html.ts";
import { SETUP_PAGE, type CoursePage, type Curriculum } from "../scripts/learn/course.ts";
import type { FeedAttribution } from "../scripts/learn/feed.ts";
import { readCourse } from "../scripts/learn/course-files.ts";
import { renderError, renderResult } from "../scripts/learn/result.ts";
import { readLabFiles } from "../scripts/learn/lab-files.ts";
import { speciesFile, type Species } from "../scripts/species.ts";

const repo = new URL("../", import.meta.url);
export const repoPath = (path: string) => fileURLToPath(new URL(path, repo));
export const distPath = (path: string) => repoPath(`dist/${path}`);

export const ARTIFACTS = resolve(process.env.E2E_ARTIFACTS ?? repoPath("e2e-artifacts"));
// Learn's approved screenshots (redesign §4.3, S8's pixel comparer): <dir>/<group>/<page>-<width>-<scheme>.png. Set,
// learn-screens compares each shot the folder holds against it; unset (plain pnpm e2e), it compares nothing.
export const SCREENS_APPROVED = process.env.LEARN_SCREENS_APPROVED ? resolve(process.env.LEARN_SCREENS_APPROVED) : undefined;
export const ORIGIN = "http://127.0.0.1:3100";
export const SECOND_ORIGIN = "http://127.0.0.1:3101";

// The docs page's sections (dist/index.html), in page order: each is a <section id> and a nav link.
export const DOCS_SECTIONS = ["about", "files", "fields", "countries", "range-listings", "licenses", "credits", "cite"];
// dist/v1/attribution.json, the file the docs page's credits are made from.
export const docsAttribution = async (): Promise<Attribution> => JSON.parse(await readFile(distPath("v1/attribution.json"), "utf8"));

export const speciesBytes = () => readFile(speciesFile);
export const records = async (): Promise<Species[]> => JSON.parse(await readFile(speciesFile, "utf8"));

// Record count per range.status.
export function statusCounts(species: readonly Pick<Species, "range">[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of species) counts[s.range.status] = (counts[s.range.status] ?? 0) + 1;
  return counts;
}

export const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

// /learn/data/manifest.json (scripts/build/learn/data.ts LabManifest), as the specs read it.
export const learnManifest = async (): Promise<LabManifest> => JSON.parse(await readFile(distPath("learn/data/manifest.json"), "utf8"));

// The first check: the specs test dist/, so it must be the build of the committed data: species.json, and (plan D15)
// /learn/data/ through its manifest: the /v1 inputs it was built from, the sample's sha256 and the copied data/learn/
// files.
export async function assertBuilt(): Promise<void> {
  const [built, data] = await Promise.all([readFile(distPath("v1/species.json")).catch(() => null), speciesBytes()]);
  if (!built?.equals(data)) throw new Error("dist/ is missing or older than data/species.json: run pnpm build");
  const manifest = await learnManifest().catch(() => null);
  if (!manifest) throw new Error("dist/learn/data/manifest.json is missing: run pnpm build");
  const stale: string[] = [];
  for (const [file, { sha256: want }] of Object.entries(manifest.inputs.v1)) {
    if (sha256(await readFile(distPath(`v1/${file}`))) !== want) stale.push(`inputs.v1 ${file}`);
  }
  const contributions = JSON.parse(await readFile(repoPath("data/gbif-learn-sample/contributions.json"), "utf8"));
  if (manifest.inputs.sample.sha256 !== contributions.sample.sha256) stale.push("inputs.sample");
  for (const f of await readLabFiles()) if (manifest.files[f.name]?.sha256 !== f.sha256) stale.push(f.name);
  if (stale.length) throw new Error(`dist/learn/data/ is older than data/ (${stale.join(", ")}): run pnpm build`);
}

// c1's feed against its JSON Schema 2020-12 (L5 plan T4): every error as `<path> <message>`, none when valid. Strict, so
// a schema keyword Ajv doesn't know throws instead of being ignored.
export function feedSchemaErrors(feed: unknown, schema: object): string[] {
  const validate = new Ajv2020({ strict: true, allErrors: true }).compile(schema);
  return validate(feed) ? [] : (validate.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message ?? e.keyword}`);
}

// A query-string tag that picks one test's requests out of the shared access log.
export const tag = () => `t=${randomUUID()}`;

export const sqlText = (value: string) => `'${value.replaceAll("'", "''")}'`;

// DuckDB for reading the exports. httpfs autoinstalls here on first use (the E2E may use the network; the build never).
export async function openDuckDB() {
  const db = await DuckDBInstance.create(":memory:", {
    extension_directory: repoPath("node_modules/.cache/critwire-duckdb"),
    autoinstall_known_extensions: "true",
    autoload_known_extensions: "true",
  });
  const con = await db.connect();
  return {
    rows: async (sql: string) => (await con.runAndReadAll(sql)).getRowObjectsJS() as Record<string, unknown>[],
    close: () => { con.closeSync(); db.closeSync(); },
  };
}
export type DuckDB = Awaited<ReturnType<typeof openDuckDB>>;

// species.parquet (a path or URL) as JSON records, in file order. A sources key a record leaves out comes back NULL
// (plan §4), so NULL source keys are dropped to compare with the JSON.
export async function parquetRecords(db: DuckDB, source: string): Promise<unknown[]> {
  const rows = await db.rows(`SELECT to_json(t)::VARCHAR AS j FROM read_parquet(${sqlText(source)}) t`);
  return rows.map(({ j }) => {
    const r = JSON.parse(j as string);
    r.sources = r.sources.map((s: object) => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null)));
    return r;
  });
}

// species.csv (a path or URL) as rows of strings, NULL for an empty field.
export const csvRows = (db: DuckDB, source: string) =>
  db.rows(`SELECT * FROM read_csv(${sqlText(source)}, header=true, all_varchar=true)`);

// What c1's feed must credit, from the files `origin` serves (L5 plan T4, T8; feedAttributionErrors): critwire's credit and
// the sample's (the one crediting datasets.csv) from /learn/data/manifest.json, and datasets.csv's (title, publisher, doi).
export async function servedFeedAttribution(db: DuckDB, origin: string): Promise<FeedAttribution> {
  const res = await fetch(`${origin}/learn/data/manifest.json`);
  if (!res.ok) throw new Error(`${origin}/learn/data/manifest.json: ${res.status}`);
  const { files } = (await res.json()) as LabManifest;
  const sources = Object.values(files).flatMap((f) => f.sources);
  const critwire = sources.find((s) => s.name === "critwire");
  const sample = sources.find((s) => s.datasets === "datasets.csv");
  if (!critwire || !sample) throw new Error(`${origin}/learn/data/manifest.json credits no critwire or no sample`);
  const datasets = (await csvRows(db, `${origin}/learn/data/datasets.csv`)).map(({ title, publisher, doi }) => ({ title, publisher, doi }) as FeedAttribution["datasets"][number]);
  return { critwire, sample, datasets };
}

// One request in Caddy's JSON access log.
export interface Access {
  request: { method: string; uri: string; headers: Record<string, string[]> };
  status: number;
}

export async function accessLog(): Promise<Access[]> {
  const text = await readFile(`${ARTIFACTS}/caddy-access.log`, "utf8").catch(() => "");
  return text.split("\n").filter(Boolean).map((line) => JSON.parse(line) as Access);
}

// Learn's browser pages (plan D13). learnContext: a new context where every request off ORIGIN is aborted and recorded
// in `offOrigin`, so a page that reaches for another host fails its test, except a card's photo: a request to a
// Wikimedia photo host for a record's photo.url is answered with PHOTO and recorded in `photos`. Routes a test adds
// later run first (Playwright's order). Routing disables the cache, so learn-timing uses a plain context instead.
// options go to browser.newContext (viewport, javaScriptEnabled, reducedMotion, permissions…).
const PHOTO_HOSTS = new Set(["https://thumb.wikimedia.org", "https://upload.wikimedia.org"]);
// A 1×1 PNG, the fixture every photo request gets.
const PHOTO = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

export async function learnContext(browser: Browser, options?: BrowserContextOptions): Promise<{ context: BrowserContext; offOrigin: string[]; photos: string[] }> {
  const photoUrls = new Set((await records()).flatMap((r) => (r.photo?.url ? [r.photo.url] : [])));
  const context = await browser.newContext(options);
  const offOrigin: string[] = [];
  const photos: string[] = [];
  await context.route("**/*", (route) => {
    const url = route.request().url();
    const { origin } = new URL(url);
    if (origin === ORIGIN) return route.continue();
    if (PHOTO_HOSTS.has(origin) && photoUrls.has(url)) {
      photos.push(url);
      return route.fulfill({ status: 200, contentType: "image/png", headers: { "Access-Control-Allow-Origin": "*" }, body: PHOTO });
    }
    offOrigin.push(url);
    return route.abort("blockedbyclient");
  });
  return { context, offOrigin, photos };
}

// The widths and schemes every Learn layout check covers.
export const WIDTHS = [1280, 375];
export const SCHEMES = ["light", "dark"] as const;

export const SCHEMA_PAGES = ["/learn/schema/", "/learn/schema/lab/", "/learn/schema/star/"];
// Every /learn/ page the build writes: the map, the playground, the data, setup, the schemas, the tracks, the built modules.
export const learnPageUrls = (c: Curriculum) =>
  ["/learn/", "/learn/playground/", "/learn/data/", "/learn/setup/", ...SCHEMA_PAGES, ...c.tracks.map((t) => `/learn/${t.id}/`), ...c.modules.filter((m) => m.state === "built").map(moduleUrl)];

// The engine's state on a Learn page (site/learn/src/app.ts sets body[data-engine], and body[data-changed] once the
// playground changed the tables).
export const engineState = (page: Page) => page.locator("body");

// Waits until the page's engine has run setup.sql (data-engine="ready"); fails fast on "failed".
export async function waitReady(page: Page, timeout = 30_000): Promise<void> {
  await expect(engineState(page)).toHaveAttribute("data-engine", /^(ready|failed)$/, { timeout });
  const state = await engineState(page).getAttribute("data-engine");
  if (state !== "ready") throw new Error(`engine failed: ${await page.locator("#engine-status").textContent()}`);
}

// A block's last result through the page's read-only test hook (plan D11): cells as cellText, or the error.
export type HookResult = { columns: string[]; rows: string[][]; truncated: boolean } | { error: string };
export const hookResult = (page: Page, blockId: string) =>
  page.evaluate((id) => (window as unknown as { critwireLearn: { result(id: string): unknown } }).critwireLearn.result(id), blockId) as Promise<HookResult | undefined>;

// Runs `sql` in the playground (/learn/playground/) and waits for its result (the region is aria-busy while it runs).
export async function runPlayground(page: Page, sql: string): Promise<void> {
  await page.locator("#playground-sql").fill(sql);
  await page.locator("#playground [data-run]").click();
  await expect(page.locator("#playground-result")).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
}

// The course pages (setup, then the built modules) with their URLs.
export async function coursePages(): Promise<{ page: CoursePage; url: string }[]> {
  const c = await readCourse();
  return c.pages.map((p) => ({ page: p, url: p.page.id === SETUP_PAGE ? "/learn/setup/" : moduleUrl(c.curriculum!.modules.find((m) => m.id === p.page.id)!) }));
}

// Clicks the block's Run (or Check) and waits for its region.
export async function runBlock(block: Locator): Promise<void> {
  await block.locator("[data-run]").click();
  await expect(block.locator(".result")).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
}

// A block's last outcome as the recorded text (scripts/learn/result.ts), the form its snapshot holds.
export async function rendered(page: Page, id: string): Promise<string> {
  const r = await hookResult(page, id);
  if (!r) throw new Error(`${id}: no result`);
  return "error" in r ? renderError(id, r.error) : renderResult(id, r);
}

// A module's first browser (DuckDB) block in page order, and the module's URL: the block the screenshots and the
// release smoke run.
export async function firstBrowserBlock(moduleId: string): Promise<{ id: string; url: string }> {
  const found = (await coursePages()).find((c) => c.page.page.id === moduleId);
  if (!found) throw new Error(`${moduleId}: no built page`);
  const { slots, blocks } = found.page;
  const id = slots.find((s) => s.kind === "block" && blocks.find((b) => b.id === s.name)?.engine === "duckdb")?.name;
  if (!id) throw new Error(`${moduleId}: no browser block`);
  return { id, url: found.url };
}
