// A Learn page's HTML (module-html.ts; plan D12, F10, S13; 004 §7.2), written before the code. Failure modes: a slot
// the pass doesn't know, or a stray `{{`, reaches the page as text (F10); a block's code closes its own element or its
// `{{` (M records) trips the leftover check; a PostGIS block shows no result, another block's, or versions other than
// checked.json's, or the versions line repeats; a ran block without its recorded result reaches a deployable page; a
// Power BI block's inputs aren't the published star files; an editor loses its `-- after:` chain or its probe's
// expected error; a skip check on a block the browser can't run; Previous/Next or a prerequisite link to a page that
// doesn't exist. Python (L4 plan §7): a Python block on a page without its .py and .ipynb, or a PostGIS block without
// its .sql, reaches the page with a dead link; a Python block links the .sql (or the reverse); the versions line misses
// the Python and requirements.txt it ran on, or names them on a page without Python; a Python exercise shows its answer
// openly; an untested Python block shows a result.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlock, type Block } from "../../learn/blocks.ts";
import type { Curriculum, Module, Slot } from "../../learn/course.ts";
import { fillBlockSlots, moduleFrame, moduleUrl, renderFragment, type PageContext } from "./module-html.ts";

function block(file: string, text: string): Block {
  const { block, errors } = parseBlock(file, text);
  assert.deepEqual(errors, []);
  return block!;
}
const LESSON = block("site/learn/sql/x1-count.sql", "-- q: x1-count\n-- status: ran\nSELECT count(*) AS n FROM species WHERE a < 3;\n");
const AFTER = block("site/learn/sql/x1-more.sql", "-- q: x1-more\n-- status: ran\n-- after: x1-count\nSELECT 1 AS one;\n");
const EX = block("site/learn/sql/x1-ex.sql", "-- q: x1-ex\n-- status: ran\nCREATE TABLE t (a INTEGER PRIMARY KEY);\nSELECT 1 AS one;\n");
const PROBE = block("site/learn/sql/x1-probe.sql", "-- q: x1-probe\n-- status: ran\n-- after: x1-ex\n-- expect: error Duplicate key\nINSERT INTO t VALUES (1), (1);\n");
const PG = block("site/learn/sql/x1-pg.sql", "-- q: x1-pg\n-- status: ran\n-- engine: postgis\nSELECT '</pre>' AS tag;\n");
const PLAN = block("site/learn/sql/x1-plan.sql", "-- q: x1-plan\n-- status: ran\n-- engine: postgis\n-- plan: rows 9\n-- plan: Index Cond: (a < 3)\n-- plan: no Seq Scan\nEXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)\nSELECT a FROM t WHERE a < 3;\n");
const PG2 = block("site/learn/sql/x1-pg2.sql", "-- q: x1-pg2\n-- status: untested: it needs two psql windows\n-- engine: postgis\nSELECT 2 AS two;\n");
const PY = block("site/learn/sql/x1-py.py", "# q: x1-py\n# status: ran\n# after: py-connect\nprint('<b>')\n");
const PYEX = block("site/learn/sql/x1-pyex.py", "# q: x1-pyex\n# status: ran\nprint(2)\n");
const PYU = block("site/learn/sql/x1-pyu.py", "# q: x1-pyu\n# status: untested: it submits a real GBIF download\nprint(3)\n");
const PBI = block("site/learn/sql/x1-pbi.m", '// q: x1-pbi\n// status: untested: Power BI is Windows-only\n// input: star/dim_country.csv\nlet T = Table.TransformColumnTypes(S, {{"a", type text}}) in T\n');
const DAX = block("site/learn/sql/x1-dax.dax", "// q: x1-dax\n// status: untested: Power BI is Windows-only\n// input: star/dim_country.csv, labs/c1-feed.json\n// twin: x1-pg\nEVALUATE dim_country\n");

const ctx = (over: Partial<PageContext> = {}): PageContext => ({
  file: "site/learn/modules/x1.html",
  blocks: new Map([LESSON, AFTER, EX, PROBE, PG, PLAN, PG2, PBI, DAX].map((b) => [b.id, b])),
  recorded: new Map([
    ["x1-pg", "-- result: x1-pg · 1 row · sha256 000000000000\ntag\n</pre>"],
    ["x1-py", "-- result: x1-py · python · sha256 222222222222\n<b>"],
    ["x1-pyex", "-- result: x1-pyex · python · sha256 333333333333\n2"],
    ["x1-plan", "-- result: x1-plan · 2 rows · sha256 111111111111\nQUERY PLAN\nIndex Scan using t_a_idx on t (actual rows=9 loops=1)\n  Index Cond: (a < 3)"],
  ]),
  stamp: { checked: "2026-10-28", versions: { postgresql: "16.15", postgis: "3.4.2", geos: "3.12.1", gdal: "3.8.4", python: "3.12.3", requirements: "0123456789ab" } },
  downloads: { sql: "x1.sql", py: "x1.py", ipynb: "x1.ipynb" },
  inputs: new Map([
    ["star/dim_country.csv", { url: "/learn/data/star/dim_country.csv", rows: 250, sha256: "ab".repeat(32) }],
    ["labs/c1-feed.json", { url: "/learn/labs/c1-feed.json", rows: 307, sha256: "cd".repeat(32) }],
  ]),
  draft: false,
  erdTitles: { schema: "Schema v2", lab: "The lab database" },
  diagrams: new Map([["flow", { title: "Data flows one way", width: 800, height: 360 }]]),
  ...over,
});
/** The page's blocks with its Python ones: a page with a Python block. */
const withPython = { blocks: new Map([LESSON, AFTER, EX, PROBE, PG, PLAN, PG2, PBI, DAX, PY, PYEX, PYU].map((b) => [b.id, b])) };
const render = (html: string, over: Partial<PageContext> = {}) => renderFragment(html, ctx(over));
const count = (html: string, s: string) => html.split(s).length - 1;

test("MH1 a leftover {{ is refused, naming the page", () => {
  for (const html of ["<p>{{title}}</p>", "<p>{{ block:x1-count }}</p>", "<p>{{block:x1-count}</p>", "<p>a {{ b</p>"]) {
    assert.throws(() => fillBlockSlots("site/learn/modules/x1.html", html, () => ""), /^Error: site\/learn\/modules\/x1\.html: a leftover \{\{/, html);
  }
  assert.equal(fillBlockSlots("p.html", "<p>{{block:a}} and {{exercise:b in order}}</p>", (s: Slot) => `[${s.kind} ${s.name} ${s.inOrder}]`),
    "<p>[block a false] and [exercise b true]</p>");
});

test("MH2 an unknown slot kind is refused", () => {
  assert.throws(() => fillBlockSlots("site/learn/modules/x1.html", "{{video:x1-count}}", () => ""), /site\/learn\/modules\/x1\.html: unknown slot kind "video"/);
});

test("MH3 code is escaped, and a `{{` in it (M records) is no leftover", () => {
  const html = render("{{block:x1-count}}\n{{block:x1-pg}}\n{{block:x1-pbi}}");
  assert.ok(html.includes("WHERE a &lt; 3;"));
  assert.ok(html.includes("&#39;&lt;/pre&gt;&#39;"));
  assert.ok(html.includes("{{&quot;a&quot;, type text}}"));
  assert.ok(!html.includes("</pre>' AS"));
});

test("MH4 a browser block is an editor with its id, `-- after:` chain and probe text; no test headers in the editor", () => {
  const html = render("{{block:x1-count}}{{block:x1-more}}{{exercise:x1-ex}}{{block:x1-probe}}");
  assert.match(html, /<textarea id="sql-x1-count" data-block="x1-count"[^>]*>\nSELECT count\(\*\)/);
  assert.match(html, /data-block="x1-more" data-after="x1-count"/);
  assert.ok(html.includes('Runs after: <a href="#q-x1-count">x1-count</a>'));
  assert.match(html, /data-block="x1-probe" data-after="x1-ex" data-expect="Duplicate key"/);
  assert.ok(!html.includes("-- q:") && !html.includes("-- status:"));
  // the exercise: an empty answer, Check, a live verdict, and the reference behind Show answer
  assert.match(html, /<div class="block exercise" id="q-x1-ex" data-exercise="x1-ex" data-ordered="false" data-after="">/);
  assert.match(html, /<textarea id="answer-x1-ex"[^>]*>\n<\/textarea>/);
  assert.match(html, /<details><summary>Show answer<\/summary><div class="block-head"><span class="block-id">x1-ex<\/span><span class="tools"><span class="copy"><button type="button" data-copy="code-x1-ex" hidden>Copy<span class="visually-hidden"> x1-ex<\/span><\/button><span role="status"><\/span><\/span><\/span><\/div><pre class="code" id="code-x1-ex"><code data-block="x1-ex">CREATE TABLE t/);
  // the editor: Copy (its field) and Schema in its head strip, Run the primary button
  assert.ok(html.includes('<div class="block-head"><label for="sql-x1-count">Query <span class="block-id">x1-count</span></label> <span class="engine">Browser</span><span class="tools"><span class="copy"><button type="button" data-copy="sql-x1-count" hidden>Copy<span class="visually-hidden"> x1-count</span></button><span role="status"></span></span><button type="button" data-dialog="schema" command="show-modal" commandfor="dialog-schema">Schema</button><a class="schema-link" href="/learn/schema/">Schema</a></span></div>'));
  assert.ok(html.includes('<button type="button" class="primary" data-run disabled>Run</button>'));
  assert.ok(html.includes('<dialog id="dialog-schema" aria-labelledby="dialog-schema-title" closedby="any">'));
  assert.ok(html.includes('<form method="dialog"><button autofocus>Close</button></form>'));
  assert.match(render("{{exercise:x1-ex in order}}"), /data-ordered="true"/);
});

test("MH5 a PostGIS block: code, its recorded result, the download; the versions line once per page", () => {
  const html = render("{{block:x1-pg}}{{block:x1-pg2}}");
  assert.equal(count(html, "Checked 2026-10-28 on PostgreSQL 16.15, PostGIS 3.4.2, GEOS 3.12.1, GDAL 3.8.4."), 1);
  assert.ok(html.indexOf("Checked 2026-10-28") < html.indexOf('id="q-x1-pg"'));
  assert.ok(html.includes('<pre class="recorded" role="group" aria-label="Recorded result of x1-pg">\n-- result: x1-pg · 1 row · sha256 000000000000\ntag\n&lt;/pre&gt;</pre>'));
  assert.ok(html.includes('<p class="untested">Not run here: it needs two psql windows.</p>'));
  assert.equal(count(html, '<a href="/learn/labs/x1.sql">x1.sql</a>'), 2);
  assert.equal(count(html, 'data-dialog="lab"'), 2);
  assert.equal(count(html, '<dialog id="dialog-lab"'), 1);
});

test("MH5b an EXPLAIN block lists what its plan must show, from its `-- plan:` lines, and labels the recorded plan an example", () => {
  const html = render("{{block:x1-plan}}");
  assert.ok(html.includes('<ul class="plan-checks"><li>the top node returns 9 rows (<code>actual rows=9</code>)</li><li>a line with <code>Index Cond: (a &lt; 3)</code></li><li>no line with <code>Seq Scan</code></li></ul>'));
  assert.ok(html.indexOf('class="plan-checks"') < html.indexOf('<pre class="recorded" role="group" aria-label="Recorded result of x1-plan">'));
  assert.match(html, /<p class="plan-example">An example plan, from the versions above; yours passes if it shows the lines listed, whatever else differs\.<\/p>\n<pre class="recorded" role="group" aria-label="Recorded result of x1-plan">/);
  assert.ok(!render("{{block:x1-pg}}").includes("plan-checks"));
  assert.ok(!render("{{block:x1-pg}}").includes("plan-example"));
});

test("MH6 a ran PostGIS block without its recorded result: refused, unless --draft; no checked.json: refused", () => {
  assert.throws(() => render("{{block:x1-pg}}", { recorded: new Map() }), /x1-pg: no recorded result/);
  assert.match(render("{{block:x1-pg}}", { recorded: new Map(), draft: true }), /No result recorded yet/);
  assert.throws(() => render("{{block:x1-pg}}", { stamp: undefined }), /checked\.json/);
  assert.throws(() => render("{{block:x1-pg}}", { downloads: { py: "x1.py", ipynb: "x1.ipynb" } }), /x1-pg: the page has no \.sql download/);
});

test("MH7 a Power BI block lists its inputs with the star manifest's rows and sha256; an unpublished input is refused", () => {
  const html = render("{{block:x1-pbi}}");
  assert.ok(html.includes('<a href="/learn/data/star/dim_country.csv">star/dim_country.csv</a></td><td>250</td><td><code>' + "ab".repeat(32)));
  assert.ok(html.includes("Not run by critwire: Power BI Desktop is Windows-only."));
  assert.throws(() => render("{{block:x1-pbi}}", { inputs: new Map() }), /x1-pbi: input star\/dim_country\.csv isn't built/);
});

const TWIN = '<p class="twin">The table it should return, from the same files in PostGIS: <a href="#q-x1-pg">x1-pg</a>. That twin checks the arithmetic only, not M parsing, relationship direction, filter context or DAX execution.</p>';

test("MH15 a DAX block: the Windows-only line, then its twin's sentence linking #q-<twin>; an M block has no twin line", () => {
  const dax = part(render("{{block:x1-dax}}"), "x1-dax");
  assert.ok(dax.includes(`<p class="untested">Not run by critwire: Power BI Desktop is Windows-only.</p>\n${TWIN}`), dax);
  assert.equal(count(dax, 'class="twin"'), 1);
  assert.ok(!render("{{block:x1-pbi}}").includes('class="twin"'));
});

test("MH16 a Power BI exercise renders behind Show answer; a Power BI skip is still refused", () => {
  assert.match(render("{{exercise:x1-dax}}"), /^<details class="exercise-answer"><summary>Show answer<\/summary>\n<div class="block powerbi" id="q-x1-dax">[\s\S]*<\/div>\n<\/details>$/);
  assert.throws(() => render("{{skip:x1-pbi}}"), /\{\{skip:x1-pbi\}\}: a skip check runs in the browser, and x1-pbi is powerbi/);
});

test("MH17 the inputs table comes from PageContext.inputs: star and feed URLs, rows, sha256; a missing input is a draft note or a refusal", () => {
  const dax = part(render("{{block:x1-dax}}"), "x1-dax");
  assert.ok(dax.includes('<tr><td><a href="/learn/data/star/dim_country.csv">star/dim_country.csv</a></td><td>250</td><td><code>' + "ab".repeat(32) + "</code></td></tr>"), dax);
  assert.ok(dax.includes('<tr><td><a href="/learn/labs/c1-feed.json">labs/c1-feed.json</a></td><td>307</td><td><code>' + "cd".repeat(32) + "</code></td></tr>"), dax);
  const only = new Map([...ctx().inputs].filter(([k]) => k.startsWith("star/")));
  assert.ok(part(render("{{block:x1-dax}}", { inputs: only, draft: true }), "x1-dax").includes('<tr><td>labs/c1-feed.json</td><td colspan="2">not built yet (draft build)</td></tr>'));
  assert.throws(() => render("{{block:x1-dax}}", { inputs: only }), /site\/learn\/modules\/x1\.html: q x1-dax: input labs\/c1-feed\.json isn't built/);
});

test("MH8 refused slots: a skip check on a non-browser block, a diagram not in site/learn/diagrams/, a block the page lacks; a diagram renders", () => {
  assert.throws(() => render("{{skip:x1-pg}}"), /\{\{skip:x1-pg\}\}: a skip check runs in the browser/);
  assert.throws(() => render("{{diagram:none}}"), /\{\{diagram:none\}\}: no diagram none/);
  assert.match(render("{{diagram:flow}}"), /<img src="\/learn\/diagrams\/flow\.svg" alt="Data flows one way"/);
  assert.throws(() => render("{{block:x1-none}}"), /\{\{block:x1-none\}\}: no block x1-none on the page/);
  assert.match(render("{{skip:x1-ex}}"), /data-exercise="x1-ex" data-skip/);
});

const mod = (id: string, over: Partial<Module> = {}): Module => ({
  id, slug: `s-${id}`, title: `Title ${id}`, track: "database-architecture", tools: ["PG", "B"], hours: 2.5, prereqs: [],
  state: "built", skill: "x", questions: ["Why?"], ...over,
});
const CURRICULUM: Curriculum = {
  tracks: [{ id: "foundations", title: "Foundations" }, { id: "database-architecture", title: "Database architecture" }],
  modules: [mod("f1", { track: "foundations" }), mod("d1"), mod("d2", { state: "planned" }), mod("d3", { prereqs: ["f1", "d2"] }), mod("d4", { state: "planned" }), mod("d5")],
};

test("MH9 the frame: crumbs, title and id, badges, prerequisites linked only when built, the lead, Previous/Next among built modules of the track", () => {
  const d3 = CURRICULUM.modules[3]!;
  assert.equal(moduleUrl(d3), "/learn/database-architecture/s-d3/");
  const html = moduleFrame(d3, CURRICULUM, '<p class="lead">Lead d3.</p>\n<p>body</p>');
  assert.ok(html.startsWith('<div class="lesson">\n<div class="lesson-head">\n<nav class="crumbs" aria-label="Breadcrumbs"><ol><li><a href="/learn/">Learn</a></li>'
    + '<li><a href="/learn/database-architecture/">Database architecture</a></li><li><a href="/learn/database-architecture/s-d3/" aria-current="page">Title d3</a></li></ol></nav>\n'
    + '<h1>Title d3 <span class="module-id">d3</span></h1>\n'), html);
  assert.ok(html.includes('<li>PostgreSQL with PostGIS</li><li>Browser</li><li class="hours">2.5 hours</li>'));
  assert.ok(html.includes('Prerequisites: <a href="/learn/foundations/s-f1/">Title f1</a> (f1), Title d2 (d2, in preparation)</p>\n<p class="lead">Lead d3.</p>\n</div>'));
  assert.ok(html.includes('<div class="lesson-body">\n<p>body</p>'));
  assert.ok(html.includes('<button type="button" class="mark-done" data-module="d3" aria-pressed="false">Mark done</button>'));
  assert.ok(html.includes('<a rel="prev" href="/learn/database-architecture/s-d1/"><span class="dir">Previous</span> <span><span class="title">Title d1</span> <span class="tag">d1</span></span></a>'));
  assert.ok(html.includes('<a rel="next" href="/learn/database-architecture/s-d5/"><span class="dir">Next</span> <span><span class="title">Title d5</span> <span class="tag">d5</span></span></a>'));
  const f1 = moduleFrame(CURRICULUM.modules[0]!, CURRICULUM, '<p class="lead">L.</p>');
  assert.ok(!f1.includes('rel="prev"') && !f1.includes('rel="next"') && !f1.includes("Prerequisites"));
  assert.throws(() => moduleFrame(d3, CURRICULUM, "<p>body</p>"), /site\/learn\/modules\/d3\.html: the page doesn't start with its <h1> and <p class="lead">/);
});

/** The part of `html` from block `id`'s element to the next block's. */
const part = (html: string, id: string) => {
  const from = html.indexOf(`id="q-${id}"`);
  assert.ok(from >= 0, id);
  const next = html.indexOf('<div class="block ', from); // the next block's card, not this one's head or body
  return html.slice(from, next < 0 ? undefined : next);
};

test("MH10 a Python block on a page without its .py or .ipynb download is refused, naming the block", () => {
  assert.throws(() => render("{{block:x1-py}}", { ...withPython, downloads: { sql: "x1.sql" } }), /x1-py: the page has no \.py download/);
  assert.throws(() => render("{{block:x1-py}}", { ...withPython, downloads: { sql: "x1.sql", py: "x1.py" } }), /x1-py: the page has no \.ipynb download/);
});

test("MH11 a Python block: its code read-only with Copy and Lab schema, its recorded result, links to the .py and .ipynb; a PostGIS block beside it links the .sql", () => {
  const html = render("{{block:x1-pg}}{{block:x1-py}}", withPython);
  const py = part(html, "x1-py");
  assert.ok(py.includes('<div class="block-head"><span class="block-id">x1-py</span> <span class="engine">Python</span><span class="tools"><span class="copy"><button type="button" data-copy="code-x1-py" hidden>Copy<span class="visually-hidden"> x1-py</span></button><span role="status"></span></span><button type="button" data-dialog="lab" command="show-modal" commandfor="dialog-lab">Lab schema</button><a class="schema-link" href="/learn/schema/lab/">Lab schema</a></span></div>'));
  assert.ok(py.includes('<pre class="code" id="code-x1-py"><code>print(&#39;&lt;b&gt;&#39;)</code></pre>'));
  assert.ok(!py.includes("# q:") && !py.includes("# after:") && !py.includes("<textarea"));
  assert.ok(py.includes('<pre class="recorded" role="group" aria-label="Recorded result of x1-py">\n-- result: x1-py · python · sha256 222222222222\n&lt;b&gt;</pre>'));
  assert.ok(py.includes('<p class="download">In <a href="/learn/labs/x1.py">x1.py</a> and <a href="/learn/labs/x1.ipynb">x1.ipynb</a>, with the blocks it runs after.</p>'));
  assert.ok(!py.includes("x1.sql"));
  const pg = part(html, "x1-pg");
  assert.ok(pg.includes('<a href="/learn/labs/x1.sql">x1.sql</a>') && !pg.includes("x1.py"));
  assert.equal(count(html, '<dialog id="dialog-lab"'), 1);
});

test("MH12 the versions line: once, before the first lab block of either engine; Python and requirements.txt only on a page with a Python block", () => {
  const line = "Checked 2026-10-28 on PostgreSQL 16.15, PostGIS 3.4.2, GEOS 3.12.1, GDAL 3.8.4; Python 3.12.3 with requirements.txt sha256 0123456789ab.";
  const html = render("{{block:x1-py}}{{block:x1-pg}}{{block:x1-pyu}}", withPython);
  assert.equal(count(html, '<p class="checked">'), 1);
  assert.equal(count(html, line), 1);
  assert.ok(html.indexOf(line) < html.indexOf('id="q-x1-py"'));
  // A page with a Python block shows the suffix before its PostGIS blocks too; a page without one never shows it.
  assert.ok(render("{{block:x1-pg}}", withPython).includes(line));
  const plain = render("{{block:x1-pg}}");
  assert.ok(plain.includes("GDAL 3.8.4.</p>") && !plain.includes("Python"));
});

test("MH13 a Python exercise shows its answer as a PostGIS one does: Show answer around its code and recorded result", () => {
  const html = render("{{exercise:x1-pyex}}", withPython);
  assert.match(html, /<details class="exercise-answer"><summary>Show answer<\/summary>\n(<p class="checked">[^\n]*\n)?<div class="block lab" id="q-x1-pyex">/);
  assert.ok(html.indexOf("</details>") > html.indexOf("-- result: x1-pyex · python · sha256 333333333333\n2</pre>"));
  assert.ok(!html.includes("<textarea"));
});

test("MH14 an untested Python block shows its reason, no result", () => {
  const html = part(render("{{block:x1-pyu}}", withPython), "x1-pyu");
  assert.ok(html.includes('<p class="untested">Not run here: it submits a real GBIF download.</p>'));
  assert.ok(!html.includes('class="recorded"'));
  assert.ok(html.includes('<pre class="code" id="code-x1-pyu"><code>print(3)</code></pre>'));
});
