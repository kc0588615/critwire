// Learn's assets (assets.ts; plan D8.6, D11 bundle, S10; R7), written before the code. Failure modes: the self-hosted
// parquet extension differs from its sha256 pin or is missing; the installed @duckdb/duckdb-wasm isn't the version
// site/learn/src/assets.ts pins (the bundle and the vendored engine files would disagree); a file under
// dist/learn/assets/ that is neither under a versioned folder nor content-hashed (its fixed mtime would hide a change from
// deploy's rsync quick check and from Caddy's ETag); a `node:` import in the bundle (esbuild must fail, not stub it);
// two bundles of the same sources differing; a written asset without the fixed mtime.
// tokenErrors (plan 2026-11-29-critwire-learn-redesign §4.1, S1): Learn's tokens.css drifting from the home's docs.css.
// Per :root block (light, dark, forced colors), the family names docs.css declares there must be tokens.css's, value for
// value: a changed value in any block; a name docs.css declares that tokens.css lacks; a family name tokens.css declares
// where docs.css doesn't (it would drift from the inherited value); docs.css's light block missing one of the 10 (the
// family can't shrink silently); a block missing in either file; a block yielding no family name (a parser that matches
// nothing must refuse, never pass).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { ASSET_DIRS, BUNDLE_ENTRIES, FIXED_MTIME, TOKENS_CSS, assetErrors, bundle, tokenErrors, unversionedAssets, writeAssets } from "./assets.ts";
import { docsStyle } from "../docs.ts";

const tmp = mkdtempSync(join(tmpdir(), "critwire-assets-"));
test.after(() => rmSync(tmp, { recursive: true, force: true }));
let n = 0;
const fresh = (): string => { const d = join(tmp, String(++n)); mkdirSync(d, { recursive: true }); return d; };
const write = (path: string, text: string): void => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); };
const files = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => relative(dir, join(e.parentPath, e.name))).sort();
function assertHas(got: string[], ...want: (string | RegExp)[]): void {
  for (const w of want)
    assert.ok(got.some((g) => (typeof w === "string" ? g.includes(w) : w.test(g))), `no error with ${w}; got:\n${got.join("\n")}`);
}

const EXT = "v1.5.6/wasm_eh/parquet.duckdb_extension.wasm";

test("the committed extension and the installed duckdb-wasm pass", () => {
  assert.deepEqual(assetErrors(), []);
});

test("an extension whose sha256 differs from its pin is refused", () => {
  const extensions = fresh();
  write(join(extensions, EXT), "not the extension");
  assertHas(assetErrors({ ...ASSET_DIRS, extensions }), /duckdb-ext\/v1\.5\.6\/wasm_eh\/parquet\.duckdb_extension\.wasm: sha256 [0-9a-f]{64}, pinned 33094a01/);
});

test("a missing extension is refused", () => {
  assertHas(assetErrors({ ...ASSET_DIRS, extensions: fresh() }), "parquet.duckdb_extension.wasm: missing");
});

test("an installed @duckdb/duckdb-wasm other than the pin is refused", () => {
  const duckdbWasm = fresh();
  write(join(duckdbWasm, "package.json"), JSON.stringify({ name: "@duckdb/duckdb-wasm", version: "1.33.0" }));
  assertHas(assetErrors({ ...ASSET_DIRS, duckdbWasm }), "@duckdb/duckdb-wasm: installed 1.33.0, site/learn/src/assets.ts pins 1.33.1-dev65.0");
});

test("a missing @duckdb/duckdb-wasm is refused", () => {
  assertHas(assetErrors({ ...ASSET_DIRS, duckdbWasm: fresh() }), "@duckdb/duckdb-wasm: not installed (pnpm install)");
});

test("only versioned or content-hashed paths pass under assets/", () => {
  assert.deepEqual(unversionedAssets([
    "duckdb-1.33.1-dev65.0/duckdb-eh.wasm",
    "duckdb-1.33.1-dev65.0/duckdb-browser-eh.worker.js",
    "duckdb-ext/v1.5.6/wasm_eh/parquet.duckdb_extension.wasm",
    "app-5XHN3RRL.js",
    "learn-Q7ZXK2LM.css",
  ]), []);
  const bad = ["app.js", "duckdb/duckdb-eh.wasm", "duckdb-ext/wasm_eh/parquet.duckdb_extension.wasm", "app-abc.js", "img/logo.svg", "duckdb-eh.wasm"];
  assert.deepEqual(unversionedAssets(bad), bad.map((p) => `dist/learn/assets/${p}: neither in a versioned folder nor content-hashed`));
});

test("a node: import fails the bundle", async () => {
  const dir = fresh();
  write(join(dir, "entry.ts"), 'import { readFileSync } from "node:fs";\nconsole.log(readFileSync);\n');
  await assert.rejects(bundle([join(dir, "entry.ts")], join(dir, "out")), /node:fs/);
});

test("the Learn entries bundle to app-<hash>.js and learn-<hash>.css, the same bytes every time", async () => {
  const [a, b] = [fresh(), fresh()];
  const names = await bundle(BUNDLE_ENTRIES, a);
  assert.deepEqual(await bundle(BUNDLE_ENTRIES, b), names);
  assert.equal(names.length, 2);
  assert.match(names[0], /^app-[A-Z0-9]{8}\.js$/);
  assert.match(names[1], /^learn-[A-Z0-9]{8}\.css$/);
  for (const f of names) assert.ok(readFileSync(join(a, f)).equals(readFileSync(join(b, f))), `${f} differs between two bundles`);
});

test("writeAssets: the engine files, the extension mirror and the bundle, each at the fixed mtime", async () => {
  const out = fresh();
  const urls = await writeAssets(pathToFileURL(`${out}/`));
  const assets = join(out, "learn/assets");
  const got = files(assets);
  assert.deepEqual(got.filter((f) => !/^(app|learn)-/.test(f)), [
    "duckdb-1.33.1-dev65.0/duckdb-browser-eh.worker.js",
    "duckdb-1.33.1-dev65.0/duckdb-eh.wasm",
    `duckdb-ext/${EXT}`,
  ]);
  assert.deepEqual(unversionedAssets(got), []);
  assert.match(urls.js, /^\/learn\/assets\/app-[A-Z0-9]{8}\.js$/);
  assert.match(urls.css, /^\/learn\/assets\/learn-[A-Z0-9]{8}\.css$/);
  assert.ok(got.includes(urls.js.slice("/learn/assets/".length)) && got.includes(urls.css.slice("/learn/assets/".length)));
  for (const f of got) assert.equal(statSync(join(assets, f)).mtime.getTime(), FIXED_MTIME.getTime(), `${f} mtime`);
  assert.ok(readFileSync(join(assets, "duckdb-ext", EXT)).equals(readFileSync(join(ASSET_DIRS.extensions, EXT))));
});

// A docs.css and a tokens.css that agree, cut to their token blocks (docs.css's shape: 10 in light, 7 in dark, 8 forced).
const LIGHT = `--paper: #f6f8f3; --ink: #1b2620; --lichen: #55625a; --moss: #1f6b45; --fern: #e1ede4; --rule: #cbd8ce;
  --pollen: #f2d36b; --on-pollen: #1b2620; --sans: "Atkinson Hyperlegible Next", system-ui, sans-serif; --mono: ui-monospace, monospace;`;
const DARK = "--paper: #111813; --ink: #e3eae5; --lichen: #a3b0a8; --moss: #7fd1a3; --fern: #1b2821; --rule: #2e3d34; --pollen: #d9b84a;";
const FORCED = "--paper: Canvas; --ink: CanvasText; --lichen: CanvasText; --moss: LinkText; --fern: Canvas; --rule: CanvasText; --pollen: Highlight; --on-pollen: HighlightText;";
const css = ({ light = LIGHT, dark = DARK, forced = FORCED, extra = "" }: { light?: string | null; dark?: string | null; forced?: string | null; extra?: string } = {}) => [
  light === null ? "" : `/* tokens */\n:root {\n  color-scheme: light dark;\n  ${light}\n  --gutter: 1.25rem; ${extra}\n}`,
  dark === null ? "" : `@media (prefers-color-scheme: dark) {\n  :root { ${dark} }\n}`,
  forced === null ? "" : `@media (forced-colors: active) {\n  :root { ${forced} }\n}`,
  "@media (pointer: coarse) { :root { --paper: red; } }\nbody { color: var(--ink); }",
].join("\n");
const DOCS = "site/docs.css";
const TOKENS = "site/learn/src/css/tokens.css";

test("tokenErrors: the committed docs.css and tokens.css agree", () => {
  assert.deepEqual(tokenErrors(readFileSync(docsStyle, "utf8"), readFileSync(TOKENS_CSS, "utf8")), []);
});

test("tokenErrors: equal blocks pass; Learn's own tokens and other :root rules are ignored", () => {
  assert.deepEqual(tokenErrors(css(), css({ extra: "--sheet: #fdfefc; --rust: #a3381f;" })), []);
});

test("tokenErrors: a changed value in the light block is refused", () => {
  assertHas(tokenErrors(css(), css({ light: LIGHT.replace("#1f6b45", "#1f6b46") })), `${TOKENS}: light --moss is #1f6b46, ${DOCS} has #1f6b45`);
});

test("tokenErrors: a changed value in the dark block is refused", () => {
  assertHas(tokenErrors(css(), css({ dark: DARK.replace("#111813", "#101813") })), `${TOKENS}: dark --paper is #101813, ${DOCS} has #111813`);
});

test("tokenErrors: a changed value in the forced-colors block is refused", () => {
  assertHas(tokenErrors(css(), css({ forced: FORCED.replace("--moss: LinkText", "--moss: CanvasText") })), `${TOKENS}: forced --moss is CanvasText, ${DOCS} has LinkText`);
});

test("tokenErrors: a name docs.css declares in a block that tokens.css's lacks is refused", () => {
  assertHas(tokenErrors(css(), css({ dark: DARK.replace(" --pollen: #d9b84a;", "") })), `${TOKENS}: dark lacks --pollen (${DOCS}: #d9b84a)`);
});

test("tokenErrors: a family name tokens.css declares where docs.css doesn't is refused", () => {
  assertHas(tokenErrors(css(), css({ dark: `${DARK} --on-pollen: #1b2620;` })), `${TOKENS}: dark declares --on-pollen, which ${DOCS}'s doesn't`);
});

test("tokenErrors: docs.css's light block missing one of the family is refused", () => {
  const short = LIGHT.replace(" --rule: #cbd8ce;", "");
  assertHas(tokenErrors(css({ light: short }), css({ light: short })), `${DOCS}: light lacks --rule`);
});

test("tokenErrors: a block missing in either file is refused", () => {
  assertHas(tokenErrors(css({ forced: null }), css()), `${DOCS}: no forced :root block`);
  assertHas(tokenErrors(css(), css({ dark: null })), `${TOKENS}: no dark :root block`);
  assertHas(tokenErrors(css(), css({ light: null })), `${TOKENS}: no light :root block`);
});

test("tokenErrors: a block with no family name, or files with no tokens at all, are refused", () => {
  assertHas(tokenErrors(css(), css({ dark: "--sheet: #0c120e;" })), `${TOKENS}: dark :root block declares no family token`);
  const none = tokenErrors("body { color: red; }", "");
  assertHas(none, `${DOCS}: no light :root block`, `${TOKENS}: no light :root block`, `${DOCS}: no forced :root block`);
});
