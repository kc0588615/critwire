// A Learn page's HTML (plan D12, F10; 004 §7.2): the block-slot pass over a page fragment, each block by engine, and a
// module's frame. Pure. Tests: module-html.test.ts.
// - The pass replaces `{{block:<id>}}`, `{{exercise:<id>[ in order]}}` and `{{skip:<id>[ in order]}}` (course.ts
//   pageSlots), and refuses an unknown kind or any other `{{` left in the fragment (F10). The rendered code is
//   inserted after the check, so a `{{` in a block (M records) is no leftover.
// - Every block is one card (plan 2026-11-29-critwire-learn-redesign §2.6): a head strip (frame-html.ts blockHead: its
//   label or id, its engine, Copy and Schema or Lab schema at the end), then its body.
// - duckdb: an editor holding the block's code (test headers dropped), `data-block`/`data-after` (and `data-expect` for
//   a probe), Copy (the editor's text, edits included), Schema, then Run, Stop, Reset database and a result region
//   (cards.ts tabs). The page's script runs it isolated after its `-- after:` blocks' code as written
//   (site/learn/src/pages/module.ts).
// - Schema and Lab schema: a button opening its dialog by invoker commands (dialogs.ts only where they're missing),
//   beside a link to the same page that shows only without JavaScript; the dialog closes on Esc or a click outside.
// - postgis: the code, read-only, with Copy; the result learn:check recorded (checked/<id>.txt) or the untested reason;
//   an EXPLAIN block's `-- plan:` lines in words above its recorded plan, an example; the page's .sql; Lab schema.
// - python (L4 plan §7): the same, linking the page's .py and .ipynb.
// - Before the page's first PostGIS or Python block: "Checked <date> on PostgreSQL…", from checked.json, plus the
//   Python and requirements.txt it ran on when the page has a Python block.
// - powerbi (m, dax): the code; the files it reads (PageContext.inputs: star files, c1's feed) with their rows and
//   sha256; "Not run by critwire"; a DAX block's PostGIS twin, linked, and what the twin doesn't check.
// - diagram: a <picture>, light and dark, with its alt (diagrams.ts).
// - exercise and skip (duckdb): Your answer, Check, a verdict, the reference behind Show answer (with Copy); a skip check marks the
//   module done. A PostGIS, Python or Power BI exercise: Show answer around the block.
import type { DownloadKind } from "../../learn/assemble.ts";
import type { Block } from "../../learn/blocks.ts";
import type { PlanAssertion } from "../../learn/plan.ts";
import { pageSlots, type Curriculum, type Module, type Slot, type TOOLS } from "../../learn/course.ts";
import type { Stamp } from "../../learn/freshness.ts";
import { esc, link } from "../html.ts";
import { diagramHtml, type Diagram } from "./diagrams.ts";
import { blockHead, copyButton, framed, splitHead } from "./frame-html.ts";

export interface PageContext {
  /** The fragment's path, for errors. */
  file: string;
  /** The page's blocks, by id. */
  blocks: ReadonlyMap<string, Block>;
  /** site/learn/labs/checked/<id>.txt, by id. */
  recorded: ReadonlyMap<string, string>;
  /** checked.json's versions and date; undefined before the first learn:check. */
  stamp: Pick<Stamp, "checked" | "versions"> | undefined;
  /** The page's downloads under /learn/labs/ by kind (assemble.ts pageDownloads): .sql with PostGIS blocks, .py and .ipynb with Python ones. */
  downloads: Partial<Record<DownloadKind, string>>;
  /** Power BI `// input:` files the build publishes, by input: where it's served, its rows and sha256. */
  inputs: ReadonlyMap<string, PowerBiInput>;
  /** --draft: a ran PostGIS or Python block may lack its recorded result, a Power BI input its file (preview only). */
  draft: boolean;
  /** The Schema and Lab schema dialogs' SVG titles (their .mmd accTitle). */
  erdTitles: Record<Dialog, string>;
  /** site/learn/diagrams/'s diagrams, checked (diagrams.ts). */
  diagrams: ReadonlyMap<string, Diagram>;
}

export interface PowerBiInput {
  url: string;
  rows: number;
  sha256: string;
}

type Dialog = "schema" | "lab";
const DIALOGS: Record<Dialog, { heading: string; svg: string; page: string }> = {
  schema: { heading: "Schema: the browser's tables", svg: "/learn/schema/schema.svg", page: "/learn/schema/" },
  lab: { heading: "Lab schema: the PostGIS tables", svg: "/learn/schema/lab.svg", page: "/learn/schema/lab/" },
};

export const TOOL_NAMES: Record<(typeof TOOLS)[number], string> = {
  B: "Browser", PG: "PostgreSQL with PostGIS", Py: "Python", PBI: "Power BI Desktop",
};

const trimEnd = (s: string) => s.replace(/\n+$/, "");
const rows = (code: string) => Math.min(20, Math.max(3, trimEnd(code).split("\n").length));
const n = (x: number) => x.toLocaleString("en-US");
/** "1 hour", "1.5 hours": a module's or a track's time. */
export const hoursText = (h: number) => `${Number(h.toFixed(1))} ${h === 1 ? "hour" : "hours"}`;

/** `html` with each block slot replaced by `render(slot)`; throws on a bad slot or a leftover `{{`, naming `file`. */
export function fillBlockSlots(file: string, html: string, render: (slot: Slot) => string): string {
  const { slots, errors } = pageSlots(file, html);
  if (errors.length) throw new Error(errors.join("\n"));
  const rest = slots.reduce((h, s) => h.replaceAll(s.text, ""), html);
  const at = rest.indexOf("{{");
  if (at >= 0) throw new Error(`${file}: a leftover {{ (not a block slot): ${JSON.stringify(rest.slice(at, at + 40))}`);
  return slots.reduce((h, s) => h.replaceAll(s.text, () => render(s)), html);
}

// The Schema and Lab schema dialogs open by invoker commands (dialog guide), dialogs.ts only where those are missing;
// without JavaScript the button hides and its link to the same page shows (css/blocks.css, `scripting: none`).
const dialogButton = (d: Dialog) => {
  const name = d === "lab" ? "Lab schema" : "Schema";
  return `<button type="button" data-dialog="${d}" command="show-modal" commandfor="dialog-${d}">${name}</button><a class="schema-link" href="${DIALOGS[d].page}">${name}</a>`;
};

function dialogHtml(d: Dialog, title: string): string {
  const { heading, svg, page } = DIALOGS[d];
  return [
    `<dialog id="dialog-${d}" aria-labelledby="dialog-${d}-title" closedby="any">`,
    `<h2 id="dialog-${d}-title">${esc(heading)}</h2>`,
    `<img src="${svg}" alt="${esc(title)}">`,
    `<p><a href="${page}">Every column, in words</a> · <a href="${svg}">The diagram alone</a></p>`,
    `<form method="dialog"><button autofocus>Close</button></form>`,
    `</dialog>`,
  ].join("\n");
}

/** The blocks to run first: a link on this page, the bare id for another page's (py-connect, d6's star). */
const runsAfter = (b: Block, ctx: PageContext): string[] =>
  b.after.length ? [`<p class="runs-after">Runs after: ${b.after.map((id) => (ctx.blocks.has(id) ? `<a href="#q-${id}">${id}</a>` : id)).join(", ")}</p>`] : [];

const SHORTCUT = `<span class="note">Ctrl+Enter or ⌘+Enter runs it too.</span>`;
const editorButtons = (run: string) =>
  `<div class="buttons"><button type="button" class="primary" data-run disabled>${run}</button><button type="button" data-stop disabled>Stop</button><button type="button" data-reset disabled>Reset database</button>${SHORTCUT}</div>`;

function editorHtml(b: Block, ctx: PageContext): string {
  const expect = b.expectError === undefined ? "" : ` data-expect="${esc(b.expectError)}"`;
  return [
    `<div class="block editor" id="q-${b.id}">`,
    blockHead(`<label for="sql-${b.id}">Query <span class="block-id">${b.id}</span></label>`, TOOL_NAMES.B, [copyButton(`sql-${b.id}`, b.id), dialogButton("schema")]),
    ...runsAfter(b, ctx),
    `<div class="block-body">`,
    `<textarea id="sql-${b.id}" data-block="${b.id}" data-after="${b.after.join(" ")}"${expect} rows="${rows(b.code)}" spellcheck="false" autocapitalize="off">`,
    `${esc(trimEnd(b.code))}</textarea>`,
    editorButtons("Run"),
    `<div id="result-${b.id}" class="result" aria-live="polite"></div>`,
    `</div>`,
    `</div>`,
  ].join("\n");
}

function exerciseHtml(b: Block, inOrder: boolean, skip: boolean): string {
  return [
    `<div class="block exercise" id="q-${b.id}" data-exercise="${b.id}"${skip ? " data-skip" : ""} data-ordered="${inOrder}" data-after="${b.after.join(" ")}">`,
    blockHead(`<label for="answer-${b.id}">Your answer</label>`, TOOL_NAMES.B, [dialogButton("schema")]),
    `<div class="block-body">`,
    `<textarea id="answer-${b.id}" rows="${rows(b.code)}" spellcheck="false" autocapitalize="off">`,
    `</textarea>`,
    editorButtons("Check"),
    `<p class="verdict" id="verdict-${b.id}" role="status"></p>`,
    `<div id="result-${b.id}" class="result" aria-live="polite"></div>`,
    `<details><summary>Show answer</summary>${blockHead(`<span class="block-id">${b.id}</span>`, "", [copyButton(`code-${b.id}`, b.id)])}<pre class="code" id="code-${b.id}"><code data-block="${b.id}">${esc(trimEnd(b.code))}</code></pre></details>`,
    `</div>`,
    `</div>`,
  ].join("\n");
}

/** A lab or Power BI block's head strip, its `-- after:` line, then its code (read-only). */
const codeHead = (b: Block, engine: string, tools: readonly string[], note: string[] = []) =>
  [
    blockHead(`<span class="block-id">${b.id}</span>`, engine, [copyButton(`code-${b.id}`, b.id), ...tools]),
    ...note,
    `<div class="block-body">`,
    `<pre class="code" id="code-${b.id}"><code>${esc(trimEnd(b.code))}</code></pre>`,
  ].join("\n");

/** An EXPLAIN block's `-- plan:` lines in words, and the recorded plan labelled an example (plan D4); "" for other blocks. */
function planChecks(b: Block): string {
  if (!b.plan.length) return "";
  const item = (a: PlanAssertion) =>
    a.kind === "rows" ? `the top node returns ${a.rows} rows (<code>actual rows=${a.rows}</code>)` : `${a.kind === "no" ? "no line" : "a line"} with <code>${esc(a.text)}</code>`;
  return (
    `<p>What the plan must show:</p>\n<ul class="plan-checks">${b.plan.map((a) => `<li>${item(a)}</li>`).join("")}</ul>\n` +
    `<p class="plan-example">An example plan, from the versions above; yours passes if it shows the lines listed, whatever else differs.</p>\n`
  );
}

function labResult(b: Block, ctx: PageContext): string {
  if (b.status === "untested") return `<p class="untested">Not run here: ${esc(b.reason)}.</p>`;
  const recorded = ctx.recorded.get(b.id);
  if (recorded !== undefined) return planChecks(b) + `<pre class="recorded" role="group" aria-label="Recorded result of ${b.id}">\n${esc(trimEnd(recorded))}</pre>`;
  if (ctx.draft) return `<p class="untested">No result recorded yet (draft build): run pnpm learn:check --update.</p>`;
  throw new Error(`${ctx.file}: q ${b.id}: no recorded result (site/learn/labs/checked/${b.id}.txt)`);
}

const LAB_ENGINES = { postgis: { name: "PostgreSQL with PostGIS", kinds: ["sql"] }, python: { name: "Python", kinds: ["py", "ipynb"] } } as const;

/** A PostGIS or Python block: its code with Copy and Lab schema, its result, and the page's downloads that hold it. */
function labHtml(b: Block, engine: keyof typeof LAB_ENGINES, ctx: PageContext): string {
  const { name, kinds } = LAB_ENGINES[engine];
  const links = kinds.map((k) => {
    const file = ctx.downloads[k];
    if (file === undefined) throw new Error(`${ctx.file}: q ${b.id}: the page has no .${k} download`);
    return `<a href="/learn/labs/${esc(file)}">${esc(file)}</a>`;
  });
  return [
    `<div class="block lab" id="q-${b.id}">`,
    codeHead(b, name, [dialogButton("lab")], runsAfter(b, ctx)),
    labResult(b, ctx),
    `<p class="download">In ${links.join(" and ")}, with the blocks it runs after.</p>`,
    `</div>`,
    `</div>`,
  ].join("\n");
}

function powerBiHtml(b: Block, ctx: PageContext): string {
  const inputs = b.inputs.map((input) => {
    const f = ctx.inputs.get(input);
    if (f) return `<tr><td>${link(f.url, input)}</td><td>${n(f.rows)}</td><td><code>${esc(f.sha256)}</code></td></tr>`;
    if (ctx.draft) return `<tr><td>${esc(input)}</td><td colspan="2">not built yet (draft build)</td></tr>`;
    throw new Error(`${ctx.file}: q ${b.id}: input ${input} isn't built`);
  });
  const twin = b.twin === undefined ? [] : [
    `<p class="twin">The table it should return, from the same files in PostGIS: <a href="#q-${b.twin}">${b.twin}</a>. ` +
      "That twin checks the arithmetic only, not M parsing, relationship direction, filter context or DAX execution.</p>",
  ];
  return [
    `<div class="block powerbi" id="q-${b.id}">`,
    codeHead(b, `Power BI (${b.file.endsWith(".dax") ? "DAX" : "M"})`, []),
    // In a scrolling box (pages.ts gives it tabindex="0"): the sha256s outgrow a phone at large text.
    `<div class="table-wrap"><table class="inputs"><caption>The files it reads</caption><thead><tr><th scope="col">File</th><th scope="col">Rows</th><th scope="col">sha256</th></tr></thead><tbody>${inputs.join("")}</tbody></table></div>`,
    `<p class="untested">Not run by critwire: Power BI Desktop is Windows-only.</p>`,
    ...twin,
    `</div>`,
    `</div>`,
  ].join("\n");
}

/** A page fragment with its block slots filled, then the dialogs its buttons open. */
export function renderFragment(html: string, ctx: PageContext): string {
  const dialogs = new Set<Dialog>();
  let versionsShown = false;
  const versions = () => {
    if (versionsShown) return "";
    versionsShown = true;
    if (!ctx.stamp) throw new Error(`${ctx.file}: lab blocks, but no site/learn/labs/checked/checked.json: run pnpm learn:check`);
    const v = ctx.stamp.versions;
    // A stamp from before GDAL was recorded is stale (the checker changed with it), so only a --draft build shows one.
    const gdal = v.gdal === undefined ? "" : `, GDAL ${esc(v.gdal)}`;
    const python = !hasPython ? "" : `; Python ${esc(v.python)} with requirements.txt sha256 ${esc(v.requirements)}`;
    return `<p class="checked">Checked ${esc(ctx.stamp.checked)} on PostgreSQL ${esc(v.postgresql)}, PostGIS ${esc(v.postgis)}, GEOS ${esc(v.geos)}${gdal}${python}.</p>\n`;
  };
  const hasPython = [...ctx.blocks.values()].some((b) => b.engine === "python");
  const lab = (b: Block, engine: keyof typeof LAB_ENGINES) => {
    dialogs.add("lab");
    return versions() + labHtml(b, engine, ctx);
  };
  const body = fillBlockSlots(ctx.file, html, (slot) => {
    const at = `${ctx.file}: ${slot.text}`;
    if (slot.kind === "diagram") {
      const d = ctx.diagrams.get(slot.name);
      if (!d) throw new Error(`${at}: no diagram ${slot.name}`);
      return diagramHtml(slot.name, d);
    }
    const b = ctx.blocks.get(slot.name);
    if (!b) throw new Error(`${at}: no block ${slot.name} on the page`);
    if (slot.kind === "skip" && b.engine !== "duckdb") throw new Error(`${at}: a skip check runs in the browser, and ${b.id} is ${b.engine}`);
    if (b.engine === "duckdb") {
      dialogs.add("schema");
      return slot.kind === "block" ? editorHtml(b, ctx) : exerciseHtml(b, slot.inOrder, slot.kind === "skip");
    }
    const html = b.engine === "powerbi" ? powerBiHtml(b, ctx) : lab(b, b.engine);
    return slot.kind === "block" ? html : `<details class="exercise-answer"><summary>Show answer</summary>\n${html}\n</details>`;
  });
  return [body, ...[...dialogs].map((d) => dialogHtml(d, ctx.erdTitles[d]))].join("\n");
}

/** A module's URL: /learn/<track>/<slug>/. */
export const moduleUrl = (m: Pick<Module, "track" | "slug">) => `/learn/${m.track}/${m.slug}/`;

/** A Previous or Next card (§2.6): the direction, then the title and the module's tag. The spaces between the parts
 *  keep them apart in the link's name ("Previous Joins f3"), since the card lays them out as blocks. */
const moduleLink = (m: Module, rel: "prev" | "next") =>
  `<a rel="${rel}" href="${moduleUrl(m)}"><span class="dir">${rel === "prev" ? "Previous" : "Next"}</span> <span><span class="title">${esc(m.title)}</span> <span class="tag">${m.id}</span></span></a>`;

/** A module's tool badges, then its hours as plain text. */
export const badges = (m: Module) => `<ul class="badges">${m.tools.map((t) => `<li>${TOOL_NAMES[t]}</li>`).join("")}<li class="hours">${hoursText(m.hours)}</li></ul>`;

/** "Prerequisites: <title> (<id>), …", built ones linked, planned ones "in preparation"; "" without any. */
export function prerequisites(m: Module, curriculum: Curriculum): string {
  if (!m.prereqs.length) return "";
  const byId = new Map(curriculum.modules.map((x) => [x.id, x]));
  const list = m.prereqs.map((id) => {
    const p = byId.get(id)!;
    return p.state === "built" ? `${link(moduleUrl(p), p.title)} (${p.id})` : `${esc(p.title)} (${p.id}, in preparation)`;
  });
  return `<p class="prereqs">Prerequisites: ${list.join(", ")}</p>`;
}

/** A module page's main, in its frame (frame-html.ts): crumbs (Learn, its track, itself), title and id, badges,
 *  prerequisites and `body`'s lead; the index; the rest of `body`, Mark done, Previous and Next among built modules of
 *  its track. */
export function moduleFrame(m: Module, curriculum: Curriculum, body: string): string {
  const track = curriculum.modules.filter((x) => x.track === m.track && x.state === "built");
  const i = track.indexOf(m);
  const near = [i > 0 ? moduleLink(track[i - 1]!, "prev") : "", i >= 0 && i < track.length - 1 ? moduleLink(track[i + 1]!, "next") : ""].filter(Boolean);
  const trackTitle = curriculum.tracks.find((t) => t.id === m.track)!.title;
  const file = `site/learn/modules/${m.id}.html`;
  const { head: lead, body: rest } = splitHead(body, file);
  return framed({
    crumbs: [{ href: "/learn/", text: "Learn" }, { href: `/learn/${m.track}/`, text: trackTitle }, { href: moduleUrl(m), text: m.title }],
    head: [`<h1>${esc(m.title)} <span class="module-id">${m.id}</span></h1>`, badges(m), prerequisites(m, curriculum), lead].filter(Boolean).join("\n"),
    body: [
      rest,
      `<p class="module-end"><button type="button" class="mark-done" data-module="${m.id}" aria-pressed="false">Mark done</button></p>`,
      ...(near.length ? [`<nav class="prev-next" aria-label="${esc(trackTitle)}">${near.join(" ")}</nav>`] : []),
    ].join("\n"),
    label: "In this lesson",
    file,
  });
}
