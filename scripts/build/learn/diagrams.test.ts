// The teaching diagrams (diagrams.ts; plan D14, S25), written before the code. Failure modes: a diagram ships without
// its dark variant or its diagram-design source, so it can't be redrawn or shows light on a dark page; an SVG without a
// <title> gives the page an image with no alt text; an SVG that loads a font, stylesheet or image from elsewhere
// breaks the offline build's promise and the origin fence; a file no page uses ships unseen; a stray file in the
// folder is mistaken for a diagram; the <img> lacks its size, alt or dark <source>. Diagram tokens (S7, plan 2026-11-29
// §2.8, §4.1): a diagram in diagram-design's default skin (orange accent, slate ink) ships beside the family's pages;
// a source is recoloured but its SVG not re-exported (or the reverse); a dark file carries light values; a family
// token is dropped, or one outside the family (--link) slips in; a file with no token block passes unchecked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { checkDiagrams, diagramHtml } from "./diagrams.ts";

// The family's palette, written out here so the test pins the values, not a copy of the code's constant.
const LIGHT = "--paper: #f6f8f3; --paper-2: #e1ede4; --ink: #1b2620; --muted: #55625a; --soft: #55625a; --rule: rgba(27,38,32,0.12); --rule-solid: #b5c4b9; --accent: #7d5a00; --accent-tint: rgba(125,90,0,0.10);";
const DARK = "--paper: #111813; --paper-2: #1b2821; --ink: #e3eae5; --muted: #a3b0a8; --soft: #a3b0a8; --rule: rgba(227,234,229,0.12); --rule-solid: rgba(163,176,168,0.30); --accent: #d9b84a; --accent-tint: rgba(217,184,74,0.12);";
const FONTS = "--font-sans: 'Geist', system-ui, sans-serif; --font-mono: 'Geist Mono', ui-monospace, monospace;";
// diagram-design's default skin (the profile before S7).
const DEFAULT_LIGHT = "--paper: #f5f5f5; --paper-2: #ececec; --ink: #2d3142; --muted: #4f5d75; --soft: #5a6580; --rule: rgba(45,49,66,0.12); --rule-solid: #bfc0c0; --accent: #bf4520; --accent-tint: rgba(191,69,32,0.08);";
const html = (tokens: string) => `<html><head><style>\n    :root {\n      ${tokens}\n      ${FONTS}\n    }\n    .bg { fill: var(--paper); }</style></head></html>`;
const svg = (title: string, body = "", tokens = LIGHT) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" role="img" aria-labelledby="flow-title flow-desc" id="flow-root"><title id="flow-title">${title}</title><desc id="flow-desc">d</desc><defs><style>#flow-root { ${tokens} ${FONTS} } #flow-root .bg { fill: var(--paper); }</style></defs>${body}</svg>`;
const files = (over: Record<string, string | undefined> = {}) => {
  const all: Record<string, string | undefined> = {
    "flow.html": html(LIGHT), "flow-dark.html": html(DARK), "flow.svg": svg("Data flows one way"), "flow-dark.svg": svg("Data flows one way", "", DARK), ...over,
  };
  return new Map(Object.entries(all).filter((e): e is [string, string] => e[1] !== undefined));
};
const used = new Set(["flow"]);
const errors = (over: Record<string, string | undefined>, u: ReadonlySet<string> = used) => checkDiagrams(files(over), u).errors;

test("DG1 a complete diagram: its title, and its size from the viewBox", () => {
  const { diagrams, errors: e } = checkDiagrams(files(), used);
  assert.deepEqual(e, []);
  assert.deepEqual(diagrams.get("flow"), { title: "Data flows one way", width: 800, height: 360 });
});

test("DG2 a missing variant or source is refused, each named", () => {
  assert.deepEqual(errors({ "flow-dark.svg": undefined }), ["site/learn/diagrams/flow-dark.svg: missing (flow needs flow.html, flow-dark.html, flow.svg, flow-dark.svg)"]);
  assert.deepEqual(errors({ "flow.html": undefined }), ["site/learn/diagrams/flow.html: missing (flow needs flow.html, flow-dark.html, flow.svg, flow-dark.svg)"]);
  assert.deepEqual(errors({ "flow-dark.html": undefined }), ["site/learn/diagrams/flow-dark.html: missing (flow needs flow.html, flow-dark.html, flow.svg, flow-dark.svg)"]);
});

test("DG3 an SVG without a <title>, or with an empty one, or without a viewBox, is refused", () => {
  assert.deepEqual(errors({ "flow-dark.svg": svg("x", "", DARK).replace(/<title.*<\/title>/, "") }), ["site/learn/diagrams/flow-dark.svg: no <title> (the page's alt text)"]);
  assert.deepEqual(errors({ "flow.svg": svg("  ") }), ["site/learn/diagrams/flow.svg: no <title> (the page's alt text)"]);
  assert.deepEqual(errors({ "flow.svg": svg("x").replace(' viewBox="0 0 800 360"', "") }), ['site/learn/diagrams/flow.svg: no viewBox="0 0 <width> <height>"']);
});

test("DG4 any reference outside the file is refused: @import, url(), href, src", () => {
  const remote = [
    "<style>@import url('https://fonts.googleapis.com/css2?family=Geist');</style>",
    '<style>@font-face { src: url("fonts/geist.woff2"); }</style>',
    '<image href="https://example.org/a.png"/>',
    '<use xlink:href="other.svg#a"/>',
    '<image src="a.png"/>',
  ];
  for (const body of remote) assert.deepEqual(errors({ "flow.svg": svg("x", body) }), ["site/learn/diagrams/flow.svg: a reference outside the file (the build is offline)"], body);
  // A fragment in the same file is fine; so is the SVG namespace.
  assert.deepEqual(errors({ "flow.svg": svg("x", '<marker id="flow-arrow"/><path marker-end="url(#flow-arrow)"/><use href="#flow-arrow"/>') }), []);
});

test("DG5 a diagram no page uses, and a file that isn't one, are refused", () => {
  assert.deepEqual(errors({}, new Set()), ["site/learn/diagrams/flow.svg: no page has {{diagram:flow}}"]);
  assert.deepEqual(errors({ "flow.png": "x" }), ["site/learn/diagrams/flow.png: not a diagram file (<name>.html, <name>-dark.html, <name>.svg, <name>-dark.svg)"]);
  assert.deepEqual(errors({ "Flow.svg": "x" }), ["site/learn/diagrams/Flow.svg: not a diagram file (<name>.html, <name>-dark.html, <name>.svg, <name>-dark.svg)"]);
});

test("DG6 the slot's HTML: a <picture> with the dark <source> and an <img> with its alt (escaped) and size", () => {
  const html = diagramHtml("flow", { title: "Rows <and> pages", width: 800, height: 360 });
  assert.ok(html.startsWith('<figure class="diagram" id="diagram-flow">'));
  assert.ok(html.includes('<source srcset="/learn/diagrams/flow-dark.svg" media="(prefers-color-scheme: dark)">'));
  assert.ok(html.includes('<img src="/learn/diagrams/flow.svg" alt="Rows &lt;and&gt; pages" width="800" height="360">'));
});

const FIX = "Fix: set the source's :root tokens from DIAGRAM_TOKENS (scripts/build/learn/diagrams.ts) and re-export both SVGs with export_svg.py --system-fonts; a diagram drawn in diagram-design's default skin means this machine's profile isn't the family's (docs/recovery.md §2)";
const tokenError = (file: string, scheme: string, problems: string[]) =>
  `site/learn/diagrams/${file}: colour tokens aren't the family's ${scheme} palette: ${problems.join("; ")}. ${FIX}`;

test("DG7 the family's tokens pass, with --read or without it; font tokens and spacing are ignored", () => {
  assert.deepEqual(errors({}), []);
  const read = (t: string, r: string) => `${t} --read: ${r};`;
  assert.deepEqual(errors({ "flow.html": html(read(LIGHT, "rgba(27,38,32,0.14)")), "flow.svg": svg("x", "", read(LIGHT, "rgba(27, 38, 32, 0.14)")) }), []);
  assert.deepEqual(errors({ "flow-dark.svg": svg("x", "", read(DARK, "rgba(227,234,229,0.16)")) }), []);
  assert.deepEqual(errors({ "flow.html": html(LIGHT.replace("#7d5a00", "#7D5A00")) }), []);
});

test("DG8 an off-family value is refused, in a light file and in a dark one (the default skin's accent)", () => {
  assert.deepEqual(errors({ "flow.svg": svg("x", "", LIGHT.replace("#7d5a00", "#bf4520")) }), [tokenError("flow.svg", "light", ["--accent is #bf4520, not #7d5a00"])]);
  assert.deepEqual(errors({ "flow-dark.html": html(DARK.replace("#d9b84a", "#bf4520")) }), [tokenError("flow-dark.html", "dark", ["--accent is #bf4520, not #d9b84a"])]);
  assert.deepEqual(errors({ "flow.svg": svg("x", "", `${LIGHT} --read: rgba(45,49,66,0.14);`) }), [tokenError("flow.svg", "light", ["--read is rgba(45,49,66,0.14), not rgba(27,38,32,0.14)"])]);
});

test("DG9 light values in a -dark file are refused", () => {
  const e = errors({ "flow-dark.svg": svg("x", "", LIGHT) });
  assert.equal(e.length, 1);
  assert.ok(e[0]!.startsWith("site/learn/diagrams/flow-dark.svg: colour tokens aren't the family's dark palette: --paper is #f6f8f3, not #111813;"), e[0]);
});

test("DG10 a family token missing is refused", () => {
  assert.deepEqual(errors({ "flow.html": html(LIGHT.replace("--rule-solid: #b5c4b9;", "")) }), [tokenError("flow.html", "light", ["--rule-solid missing"])]);
});

test("DG11 a colour token outside the family is refused (--link)", () => {
  assert.deepEqual(errors({ "flow.svg": svg("x", "", `${LIGHT} --link: #2e5aa8;`) }), [tokenError("flow.svg", "light", ["--link isn't a family token"])]);
});

test("DG12 a file with no token block is refused, never passed", () => {
  assert.deepEqual(errors({ "flow.html": "<html>" }), [`site/learn/diagrams/flow.html: no colour tokens (its :root token block). ${FIX}`]);
  assert.deepEqual(errors({ "flow.svg": svg("x", "", "") }), [`site/learn/diagrams/flow.svg: no colour tokens (its :root token block). ${FIX}`]);
});

test("DG13 a recoloured source beside its old SVG is refused (the SVG), and the reverse (the source)", () => {
  const e = errors({ "flow.svg": svg("x", "", DEFAULT_LIGHT) });
  assert.equal(e.length, 1);
  assert.ok(e[0]!.startsWith("site/learn/diagrams/flow.svg: colour tokens aren't the family's light palette: --paper is #f5f5f5, not #f6f8f3; "), e[0]);
  assert.ok(e[0]!.endsWith(FIX));
  const r = errors({ "flow.html": html(DEFAULT_LIGHT) });
  assert.equal(r.length, 1);
  assert.ok(r[0]!.startsWith("site/learn/diagrams/flow.html: "), r[0]);
});

test("DG14 the committed diagrams pass, all four files of each, read from disk", () => {
  const dir = new URL("../../../site/learn/diagrams/", import.meta.url);
  const all = new Map(readdirSync(dir).map((f) => [f, readFileSync(new URL(f, dir), "utf8")] as const));
  assert.equal(all.size, 48);
  const names = new Set([...all.keys()].map((f) => f.replace(/(-dark)?\.(html|svg)$/, "")));
  const { diagrams, errors: e } = checkDiagrams(all, names);
  assert.deepEqual(e, []);
  assert.equal(diagrams.size, 12);
});
