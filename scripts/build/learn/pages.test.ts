// A Learn page's checks (pages.ts; plan 2026-11-29-critwire-learn-redesign §2.5, §4.1), written before the code.
// idErrors' failure modes: two elements share an id (two h2s slugging alike, a slug equal to a block's q-<id>, a
// dictionary's t-<table>, the view's species_taxonomy, main or toc-title), so a link lands on the wrong one; a link,
// copy button, invoker or aria-labelledby names an id the page lacks, so it does nothing; a bare href="#" jumps to the
// top. focusableScrollers' failure modes: a scroller whose class list holds table-wrap or diagram among other classes
// stays out of the tab order (the keyboard can't scroll it); a lookalike class (table-wrapper, diagrams) is caught;
// an element that already has a tabindex gets a second one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { focusableScrollers, idErrors } from "./pages.ts";

test("PG1 a page whose ids are unique and whose references all land passes", () => {
  const html = [
    '<a href="#main">Skip</a><main id="main"><nav aria-labelledby="toc-title"><p id="toc-title">x</p><a href="#concept">c</a></nav>',
    '<h2 id="concept">Concept</h2><div id="q-x1-a"><button data-copy="code-x1-a">Copy</button><pre id="code-x1-a"></pre></div>',
    '<button commandfor="dialog-lab">Lab schema</button><dialog id="dialog-lab" aria-labelledby="dialog-lab-title t2"><h2 id="dialog-lab-title">L</h2><p id="t2"></p></dialog>',
    '<a href="/learn/schema/#t-species">elsewhere</a></main>',
  ].join("");
  assert.deepEqual(idErrors(html), []);
});

test("PG2 an id twice is refused, once per id", () => {
  for (const [a, b] of [["concept", "concept"], ["q-x1-a", "q-x1-a"], ["t-species", "t-species"], ["species_taxonomy", "species_taxonomy"], ["main", "main"], ["toc-title", "toc-title"]])
    assert.deepEqual(idErrors(`<h2 id="${a}">A</h2><div id="${b}"></div><p id="ok"></p>`), [`id "${a}" appears 2 times`]);
});

test("PG3 a reference to no id is refused, for each kind", () => {
  assert.deepEqual(idErrors('<a href="#nowhere">x</a>'), ['href="#nowhere" names no id on the page']);
  assert.deepEqual(idErrors('<button data-copy="code-x">Copy</button>'), ['data-copy="code-x" names no id on the page']);
  assert.deepEqual(idErrors('<button commandfor="dialog-x">S</button>'), ['commandfor="dialog-x" names no id on the page']);
  assert.deepEqual(idErrors('<dialog aria-labelledby="a b"><h2 id="a"></h2></dialog>'), ['aria-labelledby="a b" names no id on the page: b']);
});

test("PG4 a bare href=\"#\" is refused", () => {
  assert.deepEqual(idErrors('<a href="#">top</a>'), ['href="#" names no id']);
});

test("PG5 an id or reference inside escaped text is no id or reference", () => {
  assert.deepEqual(idErrors('<pre><code>&lt;a href=&quot;#x&quot; id=&quot;y&quot;&gt;</code></pre><div data-id="z"></div>'), []);
});

test("PG6 focusableScrollers: pre, and the class token table-wrap or diagram alone, first, middle or last", () => {
  assert.equal(focusableScrollers("<pre><code>a</code></pre>"), '<pre tabindex="0"><code>a</code></pre>');
  assert.equal(focusableScrollers('<pre class="code">'), '<pre tabindex="0" class="code">');
  for (const cls of ["table-wrap", "table-wrap wide", "a table-wrap b", "a table-wrap", "diagram", "x diagram"])
    assert.equal(focusableScrollers(`<div class="${cls}">`), `<div tabindex="0" class="${cls}">`, cls);
  assert.equal(focusableScrollers('<figure id="f" class="diagram">'), '<figure tabindex="0" id="f" class="diagram">');
});

test("PG7 focusableScrollers: not a lookalike class, not <preview>, and an existing tabindex kept, in either order", () => {
  for (const tag of ['<div class="table-wrapper">', '<div class="diagrams">', '<div class="my-table-wrap">', "<preview>", '<p data-class="diagram">'])
    assert.equal(focusableScrollers(tag), tag, tag);
  for (const tag of ['<div tabindex="-1" class="table-wrap">', '<div class="table-wrap" tabindex="-1">', '<pre tabindex="0">', '<pre class="x" tabindex="-1">'])
    assert.equal(focusableScrollers(tag), tag, tag);
});
