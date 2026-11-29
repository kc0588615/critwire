// Learn's HTML pages (plan D12): each page's main inside site/learn/layout.html, with the home's font (docs.ts FONT,
// FONT_LICENSE: one file at one URL, cached across the home and Learn) and the bundle's two URLs (assets.ts writeAssets): the map and the track pages (map-html.ts), the playground (with schema
// v2's tables listed), the three schema pages (schema-html.ts), /learn/data/ (page.ts, from the published manifest), the
// setup page and each built module (its fragment's block slots filled by module-html.ts, a module inside its frame).
// The setup page, the modules and /learn/data/ give each prose code sample a Copy button (frame-html.ts examples).
// The layout's band lists the course's shared pages, the current one marked (aria-current, set here: the build is the one
// place the current page is decided; nav.ts swaps the band in with each page), and a page with a description gets its meta.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import type { DownloadKind } from "../../learn/assemble.ts";
import { SETUP_PAGE, type CoursePage, type Curriculum } from "../../learn/course.ts";
import { FONT, FONT_LICENSE } from "../docs.ts";
import { esc, fillSlots } from "../html.ts";
import type { BundleUrls } from "./assets.ts";
import type { LabManifest } from "./data.ts";
import { DRAWN_ERDS, type ErdTexts } from "./erd.ts";
import { examples, framed, splitHead, type Crumb } from "./frame-html.ts";
import { mapMain, trackMain } from "./map-html.ts";
import { moduleFrame, moduleUrl, renderFragment, type PageContext } from "./module-html.ts";
import { labMain, labPageTemplate, type LabPageInput } from "./page.ts";
import { SCHEMA_URLS, schemaMain, tablesList } from "./schema-html.ts";

const learnDir = new URL("../../../site/learn/", import.meta.url);

export interface LearnPage {
  /** Its folder under /learn/, written as index.html. */
  dir: string;
  /** <body data-page>: the bundle's init for it (site/learn/src/app.ts). */
  page: string;
  title: string;
  /** Its <meta name="description">, if it has one. */
  description?: string;
  /** Its <main> content (HTML). */
  main: string;
}

/** What every course page shares: module-html.ts's PageContext less the page's own blocks, file and downloads. */
export type CourseContext = Omit<PageContext, "file" | "blocks" | "downloads">;

export interface PagesInput {
  curriculum: Curriculum;
  /** In page order (course.ts). */
  pages: readonly CoursePage[];
  /** Each page's download names under /learn/labs/ by kind, by page id (assemble.ts pageDownloads). */
  downloads: ReadonlyMap<string, Partial<Record<DownloadKind, string>>>;
  /** site/learn/pages/*.html. */
  templates: Templates;
  /** site/learn/erd/'s sources (erd.ts). */
  erds: ErdTexts;
  context: CourseContext;
  /** /learn/data/'s inputs: the published manifest.json, the sample's datasets and their counts. */
  lab: LabPageInput & { manifest: LabManifest };
}

/** Every Learn page this build writes. Pure. */
export function learnPages({ curriculum, pages, downloads, templates, erds, context, lab }: PagesInput): LearnPage[] {
  // A shared page with sections, in its frame: Learn, then the page itself.
  const frame = (dir: string, title: string, html: string, file: string) =>
    framed({ crumbs: [LEARN_CRUMB, { href: `/learn/${dir}`, text: title }], ...splitHead(html, file), label: "On this page", file });
  const out: LearnPage[] = [
    { dir: "", page: "map", title: "Course map", main: mapMain(curriculum, templates.map) },
    ...curriculum.tracks.map((t): LearnPage => ({ dir: `${t.id}/`, page: "track", title: t.title, main: trackMain(curriculum, t, templates.track) })),
    { dir: "playground/", page: "playground", title: "Playground", main: fillSlots(templates.playground, { tables: tablesList(erds) }, "site/learn/pages/playground.html") },
    ...DRAWN_ERDS.map((n): LearnPage => ({
      dir: SCHEMA_URLS[n].slice("/learn/".length), page: "schema", title: SCHEMA_TITLES[n],
      main: frame(SCHEMA_URLS[n].slice("/learn/".length), SCHEMA_TITLES[n], schemaMain(n, erds, templates[`schema-${n}`]), `site/learn/pages/schema-${n}.html`),
    })),
    { dir: "data/", page: "data", title: "Lab data", description: DATA_DESCRIPTION, main: frame("data/", "Lab data", examples(labMain(templates.data, lab.manifest, lab)), "site/learn/data/index.html") },
  ];
  for (const { page, blocks } of pages) {
    const main = renderFragment(examples(page.html), { ...context, file: page.file, blocks: new Map(blocks.map((b) => [b.id, b])), downloads: downloads.get(page.id) ?? {} });
    if (page.id === SETUP_PAGE) {
      out.push({ dir: "setup/", page: "module", title: SETUP_TITLE, main: frame("setup/", SETUP_TITLE, main, page.file) });
      continue;
    }
    const m = curriculum.modules.find((x) => x.id === page.id)!;
    out.push({ dir: moduleUrl(m).slice("/learn/".length), page: "module", title: `${m.title} (${m.id})`, main: moduleFrame(m, curriculum, main) });
  }
  return out;
}

// What can scroll sideways: a <pre>, or an element whose class list holds the token table-wrap or diagram. A block's
// code is escaped, so `<pre` and `class="` only come from our own markup.
const SCROLLER = /<(pre(?=[\s>])|[a-z]+(?=[^<>]*?\sclass="(?:[^"]*\s)?(?:table-wrap|diagram)(?:\s[^"]*)?"))[^<>]*>/g;

/** `main` with every sideways scroller in the tab order, so the keyboard can scroll it (WCAG 2.1.1). Pure. */
export function focusableScrollers(main: string): string {
  return main.replace(SCROLLER, (tag, name: string) => (/\stabindex=/.test(tag) ? tag : `<${name} tabindex="0"${tag.slice(name.length + 1)}`));
}

// What a page's ids must answer: each id once; each in-page link, copy button, invoker and aria-labelledby token names
// one. Attribute values are escaped everywhere (esc), so these only match our own markup.
const ID = /\sid="([^"]*)"/g;
const REFS = [/\shref="#([^"]*)"/g, /\sdata-copy="([^"]*)"/g, /\scommandfor="([^"]*)"/g] as const;
const LABELLED = /\saria-labelledby="([^"]*)"/g;

/** Why a rendered page's ids don't hold: an id given twice, a reference naming no id, a bare href="#". Pure. */
export function idErrors(html: string): string[] {
  const counts = new Map<string, number>();
  for (const [, id] of html.matchAll(ID)) counts.set(id!, (counts.get(id!) ?? 0) + 1);
  const errors = [...counts].filter(([, n]) => n > 1).map(([id, n]) => `id "${id}" appears ${n} times`);
  for (const re of REFS) for (const [all, id] of html.matchAll(re)) {
    const ref = all.trim();
    if (id === "") errors.push(`${ref} names no id`);
    else if (!counts.has(id!)) errors.push(`${ref} names no id on the page`);
  }
  for (const [all, ids] of html.matchAll(LABELLED)) {
    const missing = ids!.split(/\s+/).filter((id) => !counts.has(id));
    if (missing.length) errors.push(`${all.trim()} names no id on the page: ${missing.join(" ")}`);
  }
  return errors;
}

const LEARN_CRUMB: Crumb = { href: "/learn/", text: "Learn" };
const SETUP_TITLE = "Set up your tools";

const DATA_DESCRIPTION = "The open data files every critwire Learn lab reads: a GBIF occurrence sample, map shapes, habitat summaries and a PostGIS loader, with their sources and licenses.";

// The band's links: the course's shared pages, by their folder under /learn/.
const BAND: readonly (readonly [dir: string, text: string])[] = [["", "Learn"], ["setup/", "Setup"], ["playground/", "Playground"], ["data/", "Lab data"]];

/** The band's list, the page in `dir` marked current. Pure. */
export const bandNav = (dir: string) =>
  `<ul>${BAND.map(([d, text]) => `<li><a href="/learn/${d}"${d === dir ? ' aria-current="page"' : ""}>${esc(text)}</a></li>`).join("")}</ul>`;

/** A page: `main` (HTML) inside `layout`. Refuses a page whose ids don't hold (idErrors), naming it. Pure. */
export function renderPage(layout: string, bundle: BundleUrls, page: Pick<LearnPage, "dir" | "page" | "title" | "description" | "main">): string {
  const html = fillSlots(layout, {
    title: esc(page.title),
    meta: page.description === undefined ? "" : `<meta name="description" content="${esc(page.description)}">\n`,
    nav: bandNav(page.dir),
    fontUrl: esc(`/${FONT}`),
    fontLicenseUrl: esc(`/${FONT_LICENSE}`),
    css: `<link rel="stylesheet" href="${esc(bundle.css)}">`,
    js: `<script type="module" src="${esc(bundle.js)}"></script>`,
    page: esc(page.page),
    main: focusableScrollers(page.main),
  }, "site/learn/layout.html");
  const errors = idErrors(html);
  if (errors.length) throw new Error(`/learn/${page.dir}: ${errors.join("; ")}`);
  return html;
}

const SCHEMA_TITLES = { schema: "Schema: the browser's tables", lab: "Lab schema: the PostGIS tables", star: "Star schema: what Power BI reads" };

const TEMPLATES = ["map", "track", "playground", "schema-schema", "schema-lab", "schema-star"] as const;
/** site/learn/pages/*.html, and `data`: site/learn/data/index.html. */
export type Templates = Record<(typeof TEMPLATES)[number] | "data", string>;

export async function readTemplates(): Promise<Templates> {
  const texts = await Promise.all(TEMPLATES.map((t) => readFile(new URL(`pages/${t}.html`, learnDir), "utf8")));
  return { ...Object.fromEntries(TEMPLATES.map((t, i) => [t, texts[i]!])), data: await readFile(labPageTemplate, "utf8") } as Templates;
}

/** Writes each page under `out`/learn/<dir>index.html. */
export async function writePages(out: URL, bundle: BundleUrls, pages: readonly LearnPage[]): Promise<void> {
  const layout = await readFile(new URL("layout.html", learnDir), "utf8");
  for (const p of pages) {
    const dir = new URL(`learn/${p.dir}`, out);
    await mkdir(dir, { recursive: true });
    await writeFile(new URL("index.html", dir), renderPage(layout, bundle, p));
  }
}
