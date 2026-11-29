// A Learn page's frame (frame-html.ts; plan 2026-11-29-critwire-learn-redesign §2.5, §4.1), written before the code.
// Failure modes: an h2 gets an id other than the one its links need (its own, else its section's, else its text's
// slug), so an index link or a deep link lands nowhere; an h2 inside a <dialog> (the Schema dialogs) is indexed or
// given an id; inline markup (<code>, an entity) leaks into a slug or a link's text; a page with two sections gets an
// index it doesn't need; an h2 with no letters gets an empty id, which no link can reach, instead of a refusal naming
// its file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { framed, sectionIndex, splitHead } from "./frame-html.ts";

const FILE = "site/learn/modules/x1.html";

test("FH1 an h2's target: its own id, else its section's, else the slug of its text", () => {
  const body = [
    '<h2 id="species_taxonomy">The view <code>species_taxonomy</code></h2>',
    '<section id="files">\n<h2>Files</h2>\n</section>',
    "<h2>Worked example</h2>",
  ].join("\n");
  const { body: out, entries } = sectionIndex(body, FILE);
  assert.deepEqual(entries, [
    { id: "species_taxonomy", text: "The view species_taxonomy" },
    { id: "files", text: "Files" },
    { id: "worked-example", text: "Worked example" },
  ]);
  assert.ok(out.includes('<h2 id="species_taxonomy">The view <code>species_taxonomy</code></h2>'), "own id kept, once");
  assert.ok(out.includes('<section id="files">\n<h2>Files</h2>'), "a section's h2 gets no second id");
  assert.ok(out.includes('<h2 id="worked-example">Worked example</h2>'));
});

test("FH2 a slug reads inline markup and entities as text", () => {
  const { entries } = sectionIndex("<h2>Already know <code>this</code>?</h2><h2>Q &amp; A: 2&#39;s &lt;rows&gt;</h2>", FILE);
  assert.deepEqual(entries, [
    { id: "already-know-this", text: "Already know this?" },
    { id: "q-a-2-s-rows", text: "Q & A: 2's <rows>" },
  ]);
});

test("FH3 an h2 inside a <dialog> is neither indexed nor given an id", () => {
  const dialog = '<dialog id="dialog-schema" aria-labelledby="dialog-schema-title">\n<h2 id="dialog-schema-title">The tables</h2>\n</dialog>';
  const plain = '<dialog id="d2">\n<h2>No id here</h2>\n</dialog>';
  const { body, entries } = sectionIndex(`<h2>Concept</h2>\n${dialog}\n${plain}\n<h2>Lab</h2>`, FILE);
  assert.deepEqual(entries.map((e) => e.id), ["concept", "lab"]);
  assert.ok(body.includes(dialog) && body.includes(plain), "the dialogs as they were");
});

test("FH4 an h2 with no text for a slug is refused, naming the file", () => {
  assert.throws(() => sectionIndex("<h2>Concept</h2><h2>—</h2>", FILE), /site\/learn\/modules\/x1\.html: an <h2> with no text for an id: <h2>—<\/h2>/);
  assert.throws(() => sectionIndex("<h2><code></code></h2>", FILE), /x1\.html: an <h2> with no text for an id/);
});

const CRUMBS = [{ href: "/learn/", text: "Learn" }, { href: "/learn/foundations/", text: "Foundations" }, { href: "/learn/foundations/join/", text: "Joins & more" }];
const HEAD = '<h1>Joins</h1>\n<p class="lead">Lead.</p>';

test("FH5 the frame: crumbs as a Breadcrumbs nav of an ol, the last one current; the head; the index; the body", () => {
  const html = framed({ crumbs: CRUMBS, head: HEAD, body: "<h2>Concept</h2><p>a</p><h2>Lab</h2><h2>Check</h2>", label: "In this lesson", file: FILE });
  assert.ok(html.startsWith('<div class="lesson has-index">\n<div class="lesson-head">\n<nav class="crumbs" aria-label="Breadcrumbs"><ol>'
    + '<li><a href="/learn/">Learn</a></li><li><a href="/learn/foundations/">Foundations</a></li>'
    + '<li><a href="/learn/foundations/join/" aria-current="page">Joins &amp; more</a></li></ol></nav>\n' + HEAD + "\n</div>\n"), html);
  assert.ok(html.includes('<nav class="toc" aria-labelledby="toc-title"><p id="toc-title">In this lesson</p><ul>'
    + '<li><a href="#concept">Concept</a></li><li><a href="#lab">Lab</a></li><li><a href="#check">Check</a></li></ul></nav>\n'
    + '<div class="lesson-body">\n<h2 id="concept">Concept</h2><p>a</p><h2 id="lab">Lab</h2><h2 id="check">Check</h2>\n</div>\n</div>'), html);
});

test("FH6 two indexed h2s: no index, no has-index, the ids still set", () => {
  const html = framed({ crumbs: CRUMBS, head: HEAD, body: "<h2>Concept</h2><h2>Lab</h2>", label: "On this page", file: FILE });
  assert.ok(html.startsWith('<div class="lesson">\n'));
  assert.ok(!html.includes("toc"));
  assert.ok(html.includes('<h2 id="concept">Concept</h2><h2 id="lab">Lab</h2>'));
});

test("FH7 an index link's text is escaped", () => {
  const html = framed({ crumbs: CRUMBS, head: HEAD, body: "<h2>A &amp; B</h2><h2>C</h2><h2>D</h2>", label: "On this page", file: FILE });
  assert.ok(html.includes('<li><a href="#a-b">A &amp; B</a></li>'));
});

// splitHead's failure modes: a page without its lead reaches the frame with no head (the lead lands under the index),
// or the split eats into the body.
test("FH8 splitHead: the h1 and lead, or the lead alone, off the top; a page without a lead is refused, naming the file", () => {
  assert.deepEqual(splitHead('<h1>Set up</h1>\n<p class="lead">A <a href="/">b</a>.</p>\n<p>c</p><p class="lead">d</p>', FILE),
    { head: '<h1>Set up</h1>\n<p class="lead">A <a href="/">b</a>.</p>', body: '<p>c</p><p class="lead">d</p>' });
  assert.deepEqual(splitHead('<p class="lead">L.</p>\n\n<h2>Concept</h2>', FILE), { head: '<p class="lead">L.</p>', body: "\n<h2>Concept</h2>" });
  assert.throws(() => splitHead("<h1>T</h1>\n<p>no lead</p>", FILE), /site\/learn\/modules\/x1\.html: the page doesn't start with its <h1> and <p class="lead">/);
  assert.throws(() => splitHead('<p>x</p><p class="lead">late</p>', FILE), /x1\.html: the page doesn't start/);
});
