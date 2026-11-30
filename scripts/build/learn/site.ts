// The Learn site's inputs (plan D8.1): site/learn/'s sources, read and checked before the build writes anything.
// readLearnInputs reads the course (learn/course-files.ts
// readCourse: the curriculum, the pages' slots, every block file's lint, recorded results without a block) and the ERD
// sources (erd.ts readErds: each parses, schema.mmd keeps v1.mmd, markers, accTitle/accDescr, sources), the star's
// blocks and Power BI inputs (star.ts starBlocks, inputErrors), the listing blocks (listing-blocks.ts), the engine pins (assets.ts assetErrors),
// the design tokens against the home's (assets.ts tokenErrors), and the
// teaching diagrams the pages name (diagrams.ts readDiagrams: both variants, sources, <title>, offline, used). A ran
// PostGIS block without its recorded result fails a plain build and only warns with --draft (D16's loop: learn:check
// --update writes it). Throws naming every error. Writes nothing.
// assertLabsFresh (plan D6), once the data manifest is written: checked.json against the freshness the build recomputes
// (learn/freshness.ts), and c1's feed against c1-feed-file's recorded result (learn/feed.ts feedErrors, L5 plan T4), then
// its license and credits against the lab's (feedAttributionErrors, credits.ts feedAttribution); a plain build refuses a
// stale lab or feed, --draft only warns.
// writeLearn (plan D8.6, D12), last: the Learn site under dist/learn/: its assets; the lab downloads (labs/<page>.sql,
// .py and .ipynb, assemble.ts, the files learn:check ran and checked.json stamps) and the labs' requirements.txt (L4
// plan §5); c1's feed and its schema (labs/c1-feed.json, labs/c1-feed.schema.json), once the course has c1-feed-file
// and the feed is written; the drawn ERDs (schema/<name>.svg); the teaching
// diagrams (diagrams/<name>.svg and <name>-dark.svg); then the pages
// (pages.ts: the schema pages from the ERD sources, /learn/data/ from its published manifest.json), which read
// checked.json, the star manifest writeStar wrote and the published feed (the Power BI inputs); then the 120 MB cap over
// dist/learn/data/, its index.html included.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { assembleDownloads, pageDownloads } from "../../learn/assemble.ts";
import { courseBlocks, type CoursePage, type Curriculum } from "../../learn/course.ts";
import { readCourse } from "../../learn/course-files.ts";
import { parseErd } from "../../learn/erd-model.ts";
import { FEED, feedAttributionErrors, feedErrors, type FeedState } from "../../learn/feed.ts";
import { readFreshness, readRecorded, readStamp, staleness } from "../../learn/freshness.ts";
import type { StarManifest } from "../../learn/star-check.ts";
import { LABS_REQUIREMENTS } from "../../venv.ts";
import { DUCKDB_EXT, DUCKDB_WASM } from "../../../site/learn/src/assets.ts";
import type { PowerBiInput } from "./module-html.ts";
import { TOKENS_CSS, assetErrors, tokenErrors, writeAssets } from "./assets.ts";
import { assertCap, fileSizes } from "./cap.ts";
import type { LabManifest } from "./data.ts";
import type { LabPageInput } from "./page.ts";
import { docsStyle } from "../docs.ts";
import { feedAttribution, type CreditContext } from "./credits.ts";
import { learnPages, readTemplates, writePages } from "./pages.ts";
import { DRAWN_ERDS, readErds, type ErdSvgs, type ErdTexts } from "./erd.ts";
import { listingBlocks, type ListingBlock } from "./listing-blocks.ts";
import { starBlocks, inputErrors, type StarBlock } from "./star.ts";
import { readDiagrams, type Diagram } from "./diagrams.ts";

export interface LearnInputs {
  curriculum: Curriculum;
  /** In page order, with their blocks. */
  pages: CoursePage[];
  /** site/learn/erd/'s sources, checked. */
  erds: ErdTexts;
  /** Their committed SVGs, each current. */
  svgs: ErdSvgs;
  /** The blocks writeStar runs, in order. */
  star: StarBlock[];
  /** The blocks reading /v1/range-listings.parquet, each with its page; assertListingBlocks runs them. */
  listings: ListingBlock[];
  /** The teaching diagrams, checked, and their SVG files' texts by file name. */
  diagrams: { diagrams: Map<string, Diagram>; svgs: Map<string, string> };
}

/** site/learn/'s sources, checked; throws naming every error. */
export async function readLearnInputs({ draft }: { draft: boolean }): Promise<LearnInputs> {
  const { curriculum, pages, errors, missing } = await readCourse();
  const erds = await readErds();
  const star = starBlocks(pages);
  const listings = listingBlocks(pages);
  const diagrams = await readDiagrams(pages);
  if (draft) for (const m of missing) console.warn(`build --draft: ${m}`);
  const all = [...errors, ...erds.errors, ...star.errors, ...listings.errors, ...inputErrors(pages), ...diagrams.errors, ...assetErrors(), ...tokenErrors(readFileSync(docsStyle, "utf8"), readFileSync(TOKENS_CSS, "utf8")), ...(draft ? [] : missing)];
  if (all.length) throw new Error(`site/learn: ${all.length} error(s):\n${all.join("\n")}`);
  return { curriculum: curriculum!, pages, erds: erds.texts, svgs: erds.svgs, star: star.blocks, listings: listings.blocks, diagrams };
}

const repo = new URL("../../../", import.meta.url);
const readRepo = (path: string) => (existsSync(new URL(path, repo)) ? readFileSync(new URL(path, repo), "utf8") : undefined);

/** c1's feed as committed, with what binds it (learn/feed.ts). */
function readFeed(pages: readonly CoursePage[]): FeedState {
  return { block: courseBlocks(pages).has(FEED.block), feed: readRepo(FEED.file), recorded: readRecorded(pages).get(FEED.block), schema: existsSync(new URL(FEED.schema, repo)) };
}

/** The committed feed as JSON, `undefined` (an error of feedAttributionErrors) if it isn't JSON. */
function parseFeed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Throws (warns with `draft`) naming every way checked.json fails to prove the labs `pages` publish, and c1's feed
 * fails to be c1-feed-file's result or to carry the license and credits `labCredits` give; `dist`: the built site.
 */
export function assertLabsFresh(dist: string, pages: readonly CoursePage[], labCredits: CreditContext, { draft }: { draft: boolean }): void {
  const feed = readFeed(pages);
  const errors = [
    ...staleness(readStamp(), readFreshness(dist, pages)),
    ...feedErrors(feed),
    ...(feed.block && feed.feed !== undefined ? feedAttributionErrors(parseFeed(feed.feed), feedAttribution(labCredits)) : []),
  ];
  if (draft) for (const e of errors) console.warn(`build --draft: ${e}`);
  else if (errors.length) throw new Error(`site/learn/labs: ${errors.length} error(s):\n${errors.join("\n")}`);
}

/**
 * Writes the Learn site under `out` (dist/): the assets, the downloads, the ERD SVGs, the diagrams, then the pages;
 * `lab`: /learn/data/'s datasets and counts. Then refuses dist/learn/data/ over the cap.
 */
export async function writeLearn(out: URL, { curriculum, pages, erds, svgs, diagrams }: LearnInputs, { draft, lab }: { draft: boolean; lab: LabPageInput }): Promise<void> {
  const bundle = await writeAssets(out);
  console.log(`learn assets: engine ${DUCKDB_WASM.version}, extensions ${DUCKDB_EXT.names.join(", ")}, bundle ${bundle.js} ${bundle.css}`);

  const downloads = assembleDownloads(pages);
  const labs = new URL("learn/labs/", out);
  await mkdir(labs, { recursive: true });
  for (const d of downloads) await writeFile(new URL(d.name, labs), d.text);
  await copyFile(LABS_REQUIREMENTS, new URL("requirements.txt", labs));
  const { block, feed: feedText, schema: hasSchema } = readFeed(pages);
  // Published once bound (assertLabsFresh refused it otherwise, or --draft warned); a --draft build without it skips it.
  const feed = block && hasSchema ? feedText : undefined;
  const feedSchema = `labs/${basename(FEED.schema)}`;
  if (feed !== undefined) {
    await writeFile(new URL(`learn/${FEED.input}`, out), feed);
    await copyFile(new URL(FEED.schema, repo), new URL(`learn/${feedSchema}`, out));
  }
  const published = ["requirements.txt", ...(feed === undefined ? [] : [basename(FEED.input), basename(feedSchema)])];
  console.log(`learn labs: ${downloads.map((d) => d.name).join(", ")}, ${published.join(", ")}`);

  const schema = new URL("learn/schema/", out);
  await mkdir(schema, { recursive: true });
  for (const n of DRAWN_ERDS) await writeFile(new URL(`${n}.svg`, schema), svgs[n]!);

  const drawn = new URL("learn/diagrams/", out);
  await mkdir(drawn, { recursive: true });
  for (const [n, text] of diagrams.svgs) await writeFile(new URL(n, drawn), text);

  const star = (JSON.parse(await readFile(new URL("learn/data/star/manifest.json", out), "utf8")) as StarManifest).files;
  const manifest = JSON.parse(await readFile(new URL("learn/data/manifest.json", out), "utf8")) as LabManifest;
  const inputs = new Map<string, PowerBiInput>(Object.entries(star).map(([f, { rows, sha256 }]) => [`star/${f}`, { url: `/learn/data/star/${f}`, rows, sha256 }]));
  if (feed !== undefined) {
    const rows = (JSON.parse(feed) as { cells: unknown[] }).cells.length;
    inputs.set(FEED.input, { url: `/learn/${FEED.input}`, rows, sha256: createHash("sha256").update(feed).digest("hex") });
  }
  const html = learnPages({
    curriculum,
    pages,
    downloads: pageDownloads(downloads),
    templates: await readTemplates(),
    erds,
    context: {
      recorded: readRecorded(pages),
      stamp: readStamp(),
      inputs,
      draft,
      erdTitles: { schema: parseErd(erds.schema).title!, lab: parseErd(erds.lab).title! },
      diagrams: diagrams.diagrams,
    },
    lab: { ...lab, manifest },
  });
  await writePages(out, bundle, html);
  console.log(`learn html: ${html.map((p) => `/learn/${p.dir}`).join(", ")}`);
  assertCap("dist/learn/data/", await fileSizes(new URL("learn/data/", out)));
}
