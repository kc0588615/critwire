// A Learn page's frame (plan 2026-11-29-critwire-learn-redesign §2.5): the crumbs, the page's head, an index of its
// sections and its body, for the modules (module-html.ts moduleFrame), setup, the schema pages and /learn/data/
// (pages.ts). The map, the track pages and the playground have none: lists, or one task (a track page has the crumbs). Pure. Tests: frame-html.test.ts.
// - Crumbs: <nav aria-label="Breadcrumbs"> holding an ol; the last item is the page itself, a link with
//   aria-current="page"; the separators are CSS (breadcrumbs guide).
// - The index: every <h2> outside a <dialog>, in order, by its target (sectionIndex); only with 3 or more, since a
//   page of two sections needs none. Its label is a <p>, not a heading, so the page's outline stays its own (setup's
//   four h2s are pinned). site/learn/src/toc.ts makes it follow the reader.
// - A block's head strip (blockHead, every block of module-html.ts) and its Copy button (copyButton); examples() gives a
//   page's prose code samples the same strip, so every code a learner may paste elsewhere has one (§2.4).
import { esc } from "../html.ts";

/** A Copy button for the element `target` (its `.value` if a field, else its text; site/learn/src/copy.ts), named
 *  "Copy <what>" so the buttons on a page differ; hidden until copy.ts finds the Clipboard API. Its status sits beside
 *  it, outside the button, whose children aren't announced (copy-button guide). Never inside <pre> or <code>. */
export const copyButton = (target: string, what: string) =>
  `<span class="copy"><button type="button" data-copy="${esc(target)}" hidden>Copy<span class="visually-hidden"> ${esc(what)}</span></button><span role="status"></span></span>`;

/** A block's head strip: its label (HTML), the engine it runs on (or ""), then its tools (Copy, Schema) at the end. */
export const blockHead = (label: string, engine: string, tools: readonly string[] = []) =>
  `<div class="block-head">${label}${engine ? ` <span class="engine">${esc(engine)}</span>` : ""}${tools.length ? `<span class="tools">${tools.join("")}</span>` : ""}</div>`;

const PRE = /<pre\b([^>]*)>[\s\S]*?<\/pre>/g;

/** `html` with each <pre> in a div.example under a head strip holding its Copy button, the <pre> given
 *  id="sample-<n>" (n from 1, in page order) unless it has an id. For a page's own prose, before its block slots
 *  fill (module-html.ts renderFragment), so a block's code never passes through here. Pure. */
export function examples(html: string): string {
  let n = 0;
  return html.replace(PRE, (pre, attrs: string) => {
    n++;
    const own = /\sid="([^"]+)"/.exec(attrs)?.[1];
    const id = own ?? `sample-${n}`;
    const tagged = own ? pre : `<pre id="${id}"${pre.slice(4)}`;
    return `<div class="example">${blockHead("", "", [copyButton(id, `sample ${n}`)])}${tagged}</div>`;
  });
}

/** A crumb: a page above this one, or (the last) the page itself. */
export interface Crumb { href: string; text: string }
/** An index entry: the id its link targets and the h2's text. */
export interface IndexEntry { id: string; text: string }

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
/** An HTML fragment's text: tags dropped, the entities esc() writes read back. */
const text = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e]!).trim();
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// A dialog (skipped whole: its h2 titles the dialog, not a section of the page), or an h2 with what precedes it on
// its line of markup, so an h2 opening a <section id> takes the section's id.
const H2 = /<dialog\b[\s\S]*?<\/dialog>|(<section\b[^>]*\sid="([^"]+)"[^>]*>\s*)?<h2\b([^>]*)>([\s\S]*?)<\/h2>/g;

/** `body` with an id on each <h2> outside a <dialog> that has no target, and those h2s' targets in order: the h2's
 *  own id, else the id of the <section> it opens, else the slug of its text. Refuses an h2 with no text for a slug.
 *  Duplicate ids are idErrors' (pages.ts), page-wide. */
export function sectionIndex(body: string, file: string): { body: string; entries: IndexEntry[] } {
  const entries: IndexEntry[] = [];
  const out = body.replace(H2, (all, section: string | undefined, sectionId: string | undefined, attrs: string | undefined, inner: string | undefined) => {
    if (inner === undefined) return all; // a dialog
    const label = text(inner);
    const own = /\sid="([^"]+)"/.exec(attrs!)?.[1];
    const id = own ?? sectionId ?? slug(label);
    if (!id) throw new Error(`${file}: an <h2> with no text for an id: <h2${attrs}>${inner}</h2>`);
    entries.push({ id, text: label });
    return own || sectionId ? all : `${section ?? ""}<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  return { body: out, entries };
}

/** Every page's first crumb: the course map. */
export const LEARN_CRUMB: Crumb = { href: "/learn/", text: "Learn" };

/** The crumbs: a nav of an ol, the last item the page itself. Framed pages and the track pages (map-html.ts). */
export const crumbsHtml = (crumbs: readonly Crumb[]) =>
  `<nav class="crumbs" aria-label="Breadcrumbs"><ol>${crumbs.map((c, i) =>
    `<li><a href="${esc(c.href)}"${i === crumbs.length - 1 ? ' aria-current="page"' : ""}>${esc(c.text)}</a></li>`).join("")}</ol></nav>`;

const indexHtml = (entries: readonly IndexEntry[], label: string) =>
  `<nav class="toc" aria-labelledby="toc-title"><p id="toc-title">${esc(label)}</p><ul>${entries.map((e) =>
    `<li><a href="#${esc(e.id)}">${esc(e.text)}</a></li>`).join("")}</ul></nav>`;

export interface Frame {
  crumbs: readonly Crumb[];
  /** The page's head: its h1 (with a module's tag, badges and prerequisites) and lead (HTML). */
  head: string;
  /** The rest of the page (HTML). */
  body: string;
  /** The index's label: "In this lesson" on a module, "On this page" elsewhere. */
  label: string;
  /** The page's source, named in a refusal. */
  file: string;
}

/** A page in its frame: div.lesson (has-index when it has an index) of the crumbs and head, the index, the body. */
export function framed({ crumbs, head, body, label, file }: Frame): string {
  const { body: indexed, entries } = sectionIndex(body, file);
  const index = entries.length >= 3;
  return [
    `<div class="lesson${index ? " has-index" : ""}">`,
    `<div class="lesson-head">`,
    crumbsHtml(crumbs),
    head,
    `</div>`,
    ...(index ? [indexHtml(entries, label)] : []),
    `<div class="lesson-body">`,
    indexed,
    `</div>`,
    `</div>`,
  ].join("\n");
}

/** `html` split after its head: an optional leading <h1>, then its lead paragraph. Refuses a page without a lead. */
export function splitHead(html: string, file: string): { head: string; body: string } {
  const m = /^\s*(?:<h1>[\s\S]*?<\/h1>\s*)?<p class="lead">[\s\S]*?<\/p>/.exec(html);
  if (!m) throw new Error(`${file}: the page doesn't start with its <h1> and <p class="lead">`);
  return { head: m[0].trim(), body: html.slice(m[0].length).replace(/^\n/, "") };
}
