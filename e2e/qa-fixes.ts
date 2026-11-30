// One row per prose or external-URL fix of the Learn QA pass (plans/006-learn-qa.md): the served page holds `has` and not
// `not`, in its HTML as written, so a link's URL counts and a sentence is matched between its tags. `from`: the recorded
// result (repo path) a number came from, checked on dist/ only by learn-walk.spec.ts. Run on dist/ and, by
// release/live.spec.ts, on the origin. RL rows: the Learn range lessons (plans/2026-11-02-critwire-learn-range-lessons.md).
import type { APIRequestContext } from "@playwright/test";

export interface QaFix {
  q: string;
  url: string;
  has: string;
  not?: string;
  from?: { file: string; values: string[] };
}

export const QA_FIXES: QaFix[] = [
  { q: "Q5", url: "/learn/setup/", has: "uv pip install --constraint requirements.txt jupyterlab" },
  { q: "Q6", url: "/learn/setup/", has: "source $HOME/.local/bin/env" },
  { q: "Q6", url: "/learn/setup/", has: "$env:Path = \"$HOME\\.local\\bin;$env:Path\"" },
  { q: "Q7", url: "/learn/setup/", has: "docker exec -it learn-pg psql -U postgres -d learn" },
  { q: "Q8", url: "/learn/setup/", has: "export PGHOST=localhost PGPORT=5432 PGUSER=postgres PGDATABASE=learn" },
  { q: "Q8", url: "/learn/setup/", has: "libpq, PostgreSQL's client library", not: "libpq's standard environment variables" },
  { q: "Q9", url: "/learn/setup/", has: "the lab file checked the same 16 before it committed", not: "The same 16 counts mean", from: { file: "site/learn/labs/checked/pg-smoke.txt", values: ["16 rows", "taxa | 143"] } },
  { q: "Q10", url: "/learn/data/", has: "the extensions <code>postgis</code> and <code>postgis_raster</code>", not: "and the PostGIS extension" },
  { q: "Q11", url: "/learn/data/", has: "<li><a href=\"/learn/\">Learn</a></li><li><a href=\"/learn/data/\" aria-current=\"page\">Lab data</a></li>" },
  { q: "Q12", url: "/learn/schema/lab/", has: "two clips of the 100 m map, all of Costa Rica and all of Tasmania", not: "whole-country" },
  { q: "Q13", url: "/learn/", has: "the browser's check your answer, the others show theirs to compare", not: "an exercise that checks your answer" },
  { q: "Q14", url: "/learn/capstone/", has: "1 module, 8 hours.", not: "Work through them in order" },
  { q: "Q15", url: "/learn/foundations/join/", has: "stretch it over 257° of longitude, the long way round through Africa and Asia", not: "across the Pacific", from: { file: "e2e/__snapshots__/f3-bbox.txt", values: ["-106.663485", "150.254131"] } },
  { q: "Q16", url: "/learn/setup/", has: "names them under its heading, as Runs after" },
  { q: "Q16", url: "/learn/database-architecture/indexes/", has: "Runs after: <a href=\"#q-d3-analyze\">d3-analyze</a>, <a href=\"#q-d3-many-rows\">d3-many-rows</a>", not: "Every block of this module runs after this one" },
  { q: "Q17", url: "/learn/database-architecture/star/", has: "<code>ROLLBACK;</code> a star you already built", from: { file: "site/learn/labs/checked/d6-unknown.txt", values: ["fact_records joined to dim_country | 40396"] } },
  { q: "Q18", url: "/learn/database-architecture/keys/", has: "PostgreSQL describes itself in its <strong>catalog</strong>" },
  { q: "Q19", url: "/learn/database-architecture/normalize/", has: "Parquet, a compressed format that stores data column by column" },
  { q: "Q20", url: "/learn/database-architecture/normalize/", has: "The taxonomy and its own id are from the Catalogue of Life", not: "the outside ids from Wikidata and GBIF", from: { file: "e2e/__snapshots__/d2-provenance.txt", values: ["ids.col | Catalogue of Life"] } },
  { q: "Q21", url: "/learn/database-architecture/indexes/", has: "(40,386 of 40,395 rows thrown away to find the pangolin's nine)", not: "the pangolin's 40,395 rows", from: { file: "site/learn/labs/checked/d3-seq.txt", values: ["Rows Removed by Filter: 40386"] } },
  { q: "Q22", url: "/learn/database-architecture/indexes/", has: "<code>license</code> a little (0.39)", from: { file: "site/learn/labs/checked/d3-stats.txt", values: ["license | 0 | 2 | 0.39390513"] } },
  { q: "Q23", url: "/learn/database-architecture/indexes/", has: "Ask for the records of 2026, 74 of them,", not: "this year's records", from: { file: "site/learn/labs/checked/d3-few-rows.txt", values: ["year >= 2026"] } },
  { q: "Q24", url: "/learn/database-architecture/indexes/", has: "<code>VACUUM</code>, PostgreSQL's housekeeping" },
  { q: "Q25", url: "/learn/database-architecture/transactions/", has: "<code>IS DISTINCT FROM</code> is <code>&lt;&gt;</code> for values that may be <code>NULL</code>" },
  { q: "Q26", url: "/learn/gis-in-sql/crs/", has: "about 80 at its northern coast", not: "about 81 at its northern coast" },
  { q: "Q27", url: "/learn/gis-in-sql/load-validate/", has: "<code>(ST_IsValidDetail(geom)).reason</code>" },
  { q: "Q28", url: "/learn/gis-in-sql/load-validate/", has: "the left half of the 2 × 2 square it sits in", not: "the square's left half" },
  { q: "Q29", url: "/learn/gis-in-sql/spatial-join/", has: "call that id <code>id_no</code> and hold several rows per taxon" },
  { q: "Q30", url: "/learn/gis-in-sql/measure-overlay/", has: "the buffer's round ends add a little", not: "and smaller where the sea" },
  { q: "Q31", url: "/learn/gis-in-sql/spatial-index/", has: "529 more within 25 km", not: "529 within 25 km" },
  { q: "Q32", url: "/learn/gis-in-sql/grids/", has: "<code>ST_Dump</code> splits a MultiPolygon into one row per part" },
  { q: "Q33", url: "/learn/gis-in-sql/raster/", has: "Method 2, counting cells on coarser copies of the map, wasn't chosen" },
  { q: "Q34", url: "/learn/gis-in-sql/raster/", has: "come out 4.8 and 3.9 % smaller", not: "come out 3.9 and 4.8 %" },
  { q: "Q35", url: "/learn/gis-in-sql/raster/", has: "on a grid of 0.05° steps", not: "square holding the most" },
  { q: "Q36", url: "/learn/gis-in-sql/raster/", has: "some of Costa Rica or Tasmania", not: "The country reaches every edge" },
  { q: "Q37", url: "/learn/gis-in-sql/raster/", has: "the worst are all under 135 km²", not: "the worst are islands" },
  { q: "Q38", url: "/learn/spatial-statistics/bias/", has: "20 of the 28 museum specimens", not: "19 of the 28" },
  { q: "Q39", url: "/learn/spatial-statistics/bias/", has: "134,690 fixes from 117 jaguars", not: "from a few animals" },
  { q: "Q39", url: "/learn/power-bi/maps-report/", has: "and they draw collared animals' paths;", not: "a few collared" },
  { q: "Q39", url: "/learn/capstone/game-feed/", has: "GPS-collar fixes, so a jaguar feed", not: "fixes of a few animals" },
  { q: "Q40", url: "/learn/foundations/window/", has: "one GPS-collar dataset is almost everything", not: "one GPS-collar study" },
  { q: "Q40", url: "/learn/spatial-statistics/zonal/", has: "from how many datasets?", not: "collar study" },
  { q: "Q40", url: "/learn/capstone/game-feed/", has: "If one dataset dominates", not: "If one study dominates" },
  { q: "Q41", url: "/learn/spatial-statistics/bias/", has: "the standard vocabulary for biodiversity records", not: "a Darwin Core term" },
  { q: "Q42", url: "/learn/spatial-statistics/point-patterns/", has: "Both tests say clustered", not: "Every test says clustered" },
  { q: "Q42", url: "/learn/spatial-statistics/point-patterns/", has: "Every method below measures", not: "Every test below measures" },
  { q: "Q43", url: "/learn/spatial-statistics/point-patterns/", has: "A z-score beyond ±1.96", not: "A z-score below −1.96" },
  { q: "Q44", url: "/learn/spatial-statistics/point-patterns/", has: "188 records lie in a cell but outside the island" },
  { q: "Q45", url: "/learn/spatial-statistics/point-patterns/", has: "the same number as the distinct locations above, by chance" },
  { q: "Q46", url: "/learn/spatial-statistics/point-patterns/", has: "<code>ST_ClusterWithinWin</code>", not: "<code>ST_ClusterWithin</code>" },
  { q: "Q47", url: "/learn/spatial-statistics/weights/", has: "would show as a row with 0", not: "wouldn't appear here at all" },
  { q: "Q48", url: "/learn/spatial-statistics/moran/", has: "by about 10⁻¹² at most", not: "by 10⁻¹² at most" },
  { q: "Q49", url: "/learn/spatial-statistics/moran/", has: "Unlike most blocks, this one keeps its work", not: "This block runs when a PostGIS run starts" },
  { q: "Q50", url: "/learn/spatial-statistics/local/", has: "Under the null hypothesis, here no spatial pattern", not: "Under the null hypothesis a z-score" },
  { q: "Q51", url: "/learn/spatial-statistics/local/", has: "if no test passes", not: "if every test would pass" },
  { q: "Q52", url: "/learn/spatial-statistics/local/", has: "times (n − 1)/n" },
  { q: "Q53", url: "/learn/spatial-statistics/local/", has: "the museum's dataset 21.4 %", not: "material samples 21.4 %" },
  { q: "Q54", url: "/learn/database-architecture/keys/", has: "tbls also lists <code>s4_cells</code>" },
  { q: "Q56", url: "/learn/etl/extract/", has: "the lab sample's five filters", not: "six filters", from: { file: "site/learn/labs/checked/e1-request.txt", values: ["LICENSE in", "HAS_COORDINATE equals", "HAS_GEOSPATIAL_ISSUE equals", "OCCURRENCE_STATUS equals", "BASIS_OF_RECORD in"] } },
  { q: "Q57", url: "/learn/etl/extract/", has: "equal, as JSON, the ones GBIF stored", not: "Apart from <code>creator</code>" },
  { q: "Q58", url: "/learn/etl/transform-load/", has: "the decimal comma in the next record", not: "two records later" },
  { q: "Q59", url: "/learn/etl/transform-load/", has: "takes the geometry column's name, <code>geom</code> unless you say otherwise", not: "needs the geometry column's name" },
  { q: "Q60", url: "/learn/etl/transform-load/", has: "The catalog (<code>pg_class</code>", not: "The catalogue (" },
  { q: "Q61", url: "/learn/etl/idempotent/", has: "The SQL blocks run in your own PostgreSQL with PostGIS and the Python blocks in the Python environment", not: "The Python blocks run in the Python environment" },
  { q: "Q61", url: "/learn/etl/quality-provenance/", has: "Everything runs in your own PostgreSQL with PostGIS and the Python environment", not: "Everything runs in the Python environment" },
  { q: "Q63", url: "/learn/power-bi/power-query/", has: "The other seven tables.", not: "The other six tables." },
  { q: "Q64", url: "/learn/power-bi/model/", has: "(its icon on the left bar, paste, Run)", not: "Home → DAX query view" },
  { q: "Q65", url: "/learn/power-bi/dax/", has: "as does Seven seas, on its 7 records" },
  { q: "Q66", url: "/learn/power-bi/maps-report/", has: "with p2's <code>Records</code> measure", not: "with p3's <code>Records</code> measure" },
  { q: "Q67", url: "/learn/power-bi/maps-report/", has: "and with no gateway, because they're on a public URL", not: "with no gateway, because the base URL is fixed" },
  { q: "Q68", url: "/learn/power-bi/maps-report/", has: "it needs the <code>folium</code> package, not in the course's pins" },
  { q: "Q69", url: "/learn/capstone/game-feed/", has: "the worked example and the exercise run in your own PostgreSQL", not: "everything runs in your own PostgreSQL" },
  { q: "Q70", url: "/learn/capstone/game-feed/", has: "mostly one telemetry dataset gives a feed about that dataset", not: "one telemetry study" },
  { q: "Q71", url: "/learn/capstone/game-feed/", has: "1,948 of the jaguar's 2,000 records are GPS-collar fixes", not: "2,000 records are 1,948" },
  { q: "Q72", url: "/learn/capstone/game-feed/", has: "<a href=\"/learn/power-bi/power-query/\">p1</a>'s connection to your own PostgreSQL", not: "PostgreSQL connection does" },
  { q: "Q73", url: "/learn/capstone/game-feed/", has: "Microsoft's list of Excel for Mac's Power Query sources has no web source", not: "on Windows and Mac" },
  { q: "Q74", url: "/learn/power-bi/model/", has: "<strong>DAX</strong> (Data Analysis Expressions), Power BI's formula and query language" },
  { q: "Q75", url: "/learn/power-bi/model/", has: "<strong>slicer</strong>, a list on the report page that filters what the page shows" },
  { q: "Q76", url: "/learn/database-architecture/keys/", has: "Prerequisites: <a href=\"/learn/foundations/window/\">Window functions</a> (f4)", not: "Prerequisites: <a href=\"/learn/foundations/join/\">" },
  { q: "Q76", url: "/learn/gis-in-sql/crs/", has: "Prerequisites: <a href=\"/learn/foundations/window/\">Window functions</a> (f4)", not: "Prerequisites: <a href=\"/learn/foundations/join/\">" },
  { q: "Q77", url: "/learn/capstone/game-feed/", has: "<a href=\"/learn/etl/schedule/\">Scheduling</a> (e5), <a href=\"/learn/power-bi/maps-report/\">", not: "<a href=\"/learn/etl/quality-provenance/\">Quality and provenance</a> (e4), <a href=\"/learn/power-bi/maps-report/\">" },
  { q: "Q78", url: "/learn/foundations/join/", has: "The row multiplier, or fan-out.", not: "The row multiplier. The Jaguar" },
  { q: "Q79", url: "/learn/database-architecture/transactions/", has: "<code>DISTINCT ON (key)</code>, which keeps one row per key, or a check in staging", not: "(<code>DISTINCT ON</code>, or a check" },
  { q: "Q80", url: "/learn/etl/extract/", has: "open licenses only", not: "licences" },
  { q: "Q80", url: "/learn/etl/transform-load/", has: "<strong>Licenses.</strong>", not: "icence" },
  { q: "Q80", url: "/learn/power-bi/power-query/", has: "a Pro license allows eight a day", not: "licence" },
  { q: "Q80", url: "/learn/power-bi/maps-report/", has: "A Pro license allows eight refreshes a day", not: "licence" },
  { q: "Q80", url: "/learn/gis-in-sql/spatial-join/", has: "summarize per record", not: "summarise" },
  { q: "Q80", url: "/learn/gis-in-sql/raster/", has: "Two ways to summarize a country", not: "summarise" },
  { q: "Q80", url: "/learn/spatial-statistics/zonal/", has: "<strong>Zonal statistics</strong> summarize what falls", not: "summarise" },
  { q: "Q55", url: "/learn/labs/s4.sql", has: "A `-- boot` block commits, so what it creates stays." },
  { q: "Q62", url: "/learn/etl/quality-provenance/", has: "# the GBIF download the records came from", not: "came from (§4.2)" },
  { q: "Q81", url: "/learn/etl/idempotent/", has: "adds a CHECK on the license", not: "licence" },
  { q: "RL1", url: "/learn/setup/", has: "The page also fetches <code>/v1/range-listings.parquet</code>, which builds no table: a few lesson blocks read that file in place." },
  { q: "RL2", url: "/learn/data/", has: "critwire's species, countries and range-listings files under", not: "critwire's species and countries files" },
  { q: "RL3", url: "/learn/foundations/join/", has: "These 89 rows start with the Aardvark in Burundi", from: { file: "e2e/__snapshots__/f3-listed-no-records.txt", values: ["89 rows", "Aardvark | Burundi | native-or-pre-1500 | Mammal Diversity Database"] } },
  { q: "RL4", url: "/learn/foundations/join/", has: "MDD lists 89 animal and country pairs with no open record", from: { file: "e2e/__snapshots__/f3-listed-no-records.txt", values: ["89 rows"] } },
  { q: "RL5", url: "/learn/foundations/join/", has: "<p>Four countries. Each is a question to ask", from: { file: "e2e/__snapshots__/f3-ex-listed.txt", values: ["4 rows"] } },
  { q: "RL6", url: "/learn/spatial-statistics/bias/", has: "MDD lists these animals as present in 364 animal and country pairs: 275 of them (75.5 %) have open records and 89 have none.", from: { file: "e2e/__snapshots__/s1-listed.txt", values: ["Mammal Diversity Database | 364 | 275 | 75.5 | 89 | 379 | 94"] } },
  { q: "RL7", url: "/learn/spatial-statistics/bias/", has: "the mammals have open records in 379 animal and country pairs, and 94 of those are on no listing from any source.", from: { file: "e2e/__snapshots__/s1-listed.txt", values: ["Mammal Diversity Database | 364 | 275 | 75.5 | 89 | 379 | 94"] } },
  { q: "RL8", url: "/learn/spatial-statistics/bias/", has: "These 50 rows start with the Aardvark: MDD lists it in 42 countries, 19 with open records and 23 without.", from: { file: "e2e/__snapshots__/s1-listed-species.txt", values: ["50 rows", "Aardvark | Mammal Diversity Database | 42 | 19 | 23"] } },
  { q: "RL9", url: "/learn/spatial-statistics/bias/", has: "The African Savanna Elephant has 10 of 34 without, and the Giant Pangolin 10 of 17.", from: { file: "e2e/__snapshots__/s1-listed-species.txt", values: ["African Savanna Elephant | Mammal Diversity Database | 34 | 24 | 10", "Giant Pangolin | Mammal Diversity Database | 17 | 7 | 10"] } },
  { q: "RL10", url: "/learn/spatial-statistics/bias/", has: "For the Black Rhinoceros in South Africa, South Africa's list in the Global Register of Introduced and Invasive Species says introduced, and MDD says native or introduced before 1500.", from: { file: "e2e/__snapshots__/s1-listed-conflicts.txt", values: ["2 rows", "Black Rhinoceros | South Africa | introduced | present | Global Register of Introduced and Invasive Species - South Africa", "Black Rhinoceros | South Africa | native-or-pre-1500 | present | Mammal Diversity Database"] } },
  { q: "RL11", url: "/learn/spatial-statistics/bias/", has: "of MDD's 364 rows marked present for the mammals, 275 (75.5 %) have open records and 89 have none, and 94 of the mammals' 379 animal and country pairs with open records are on no listing from any source.", from: { file: "e2e/__snapshots__/s1-listed.txt", values: ["Mammal Diversity Database | 364 | 275 | 75.5 | 89 | 379 | 94"] } },
  { q: "RL12", url: "/learn/database-architecture/normalize/", has: "<code>native-or-pre-1500</code>, MDD's value for native or introduced before 1500, comes with <code>present</code> (364 rows) and with <code>uncertain</code> (36)", from: { file: "e2e/__snapshots__/d2-listing-facts.txt", values: ["native-or-pre-1500 | present | 364 | 1", "native-or-pre-1500 | uncertain | 36 | 1"] } },
  { q: "RL13", url: "/learn/database-architecture/normalize/", has: "<code>introduced</code> also comes with both (7 rows from 6 sources, and 3)", from: { file: "e2e/__snapshots__/d2-listing-facts.txt", values: ["introduced | present | 7 | 6", "introduced | uncertain | 3 | 1"] } },
  { q: "RL14", url: "/learn/database-architecture/normalize/", has: "<code>native</code> with <code>absent</code>: 6 rows, from one source", from: { file: "e2e/__snapshots__/d2-listing-facts.txt", values: ["native | absent | 6 | 1"] } },
  { q: "RL15", url: "/learn/database-architecture/normalize/", has: "6 mammal rows say <code>native</code> and <code>absent</code> at once", from: { file: "e2e/__snapshots__/d2-listing-facts.txt", values: ["5 rows", "native | absent | 6 | 1"] } },
  { q: "RL16", url: "/learn/etl/quality-provenance/", has: "Five made-up rows from four made-up lists", from: { file: "site/learn/labs/checked/e4-list-rows.txt", values: ["5 rows", "List A", "List B", "List C", "Catalogue D"] } },
  { q: "RL17", url: "/learn/etl/quality-provenance/", has: "Rows 2 and 3 disagree about XB, and both stay", from: { file: "site/learn/labs/checked/e4-list-rows.txt", values: ["2 | List A | CC0 1.0 | XB | native | kept", "3 | List B | CC BY 4.0 | XB | introduced | kept"] } },
  { q: "RL18", url: "/learn/etl/quality-provenance/", has: "Row 4 goes for its license", from: { file: "site/learn/labs/checked/e4-list-rows.txt", values: ["4 | List C | CC BY-NC 4.0 | XB | introduced | dropped: license"] } },
  { q: "RL19", url: "/learn/etl/quality-provenance/", has: "Row 5 is the hard one", from: { file: "site/learn/labs/checked/e4-list-rows.txt", values: ["5 | Catalogue D | CC BY 4.0 | XA | introduced | dropped: list has no role"] } },
  // H14 (plans/2026-11-30-critwire-learn-full-results.md §6): sentences that described the old 5-row, 60-character cut.
  { q: "H14", url: "/learn/setup/", has: "The rows in every lab table, all 16 counts; the lab file checked the same 16", not: "The page prints the first five" },
  { q: "H14", url: "/learn/database-architecture/indexes/", has: "so its Bitmap Index Scan's <code>actual rows</code> is a stand-in, ten per page", not: "(that line is cut short above)" },
  { q: "H14", url: "/learn/etl/quality-provenance/", has: "(the second, for its year, is the result's last row)", not: "the row the result cuts" },
  { q: "H14", url: "/learn/spatial-statistics/weights/", has: "Comoros (109), Sri Lanka (26) and the Philippines (12) follow, then Singapore (11), Japan (2), Trinidad and Tobago (2), Mauritius (1) and Niue (1);", not: "the five rows the result cuts", from: { file: "site/learn/labs/checked/s3-islands.txt", values: ["10 rows", "SG | Singapore | 11", "NU | Niue | 1"] } },
  { q: "H14", url: "/learn/power-bi/dax/", has: "Costa Rica, row 13, has 619 records and 23,208.77 km² of forest: 26.671 sample records per 1,000 km². A country with forest and no records gets 0 from <code>COALESCE</code>, and sorts last, past the rows shown.", not: "Trinidad and Tobago has 2 records", from: { file: "site/learn/labs/checked/p3-check.txt", values: ["MR | 2 | 0.10 | 20000.000", "CR | 619 | 23208.77 | 26.671"] } },
  { q: "H14", url: "/learn/capstone/game-feed/", has: "The result shows the cell's first 240 characters.", not: "first 60 characters" },
  // H14 S-29 (§7): numbers the text states, now each computed by a block on its page.
  { q: "H14", url: "/learn/spatial-statistics/bias/", has: "1,198 of the tiger's are photographs of tigers posted on Facebook in India, gathered into one dataset", from: { file: "e2e/__snapshots__/s1-tiger-2021.txt", values: ["4 rows", "Bengal Tiger (Panthera tigris) Sighting based on Photographs from Facebook in India | 1198"] } },
  { q: "H14", url: "/learn/spatial-statistics/point-patterns/", has: "188 records lie in a cell but outside the island, at most 4.2 km from it", from: { file: "site/learn/labs/checked/s2-off-island.txt", values: ["188 | 4.2"] } },
  { q: "H14", url: "/learn/spatial-statistics/moran/", has: "<a href=\"#q-s4-no-cell\">12 on Maria Island</a>, the 101 km² part of Tasmania at 148.06° E", from: { file: "site/learn/labs/checked/s4-no-cell.txt", values: ["AU | Tasmania | 101 | 12 | 148.06 | -42.64"] } },
  { q: "H14", url: "/learn/spatial-statistics/zonal/", has: "216 of them are red-eyed tree frogs", from: { file: "site/learn/labs/checked/s6-arable.txt", values: ["Red-eyed Tree Frog | 216"] } },
  // H14 P-33 (§7): p1's load checks and p3/p4's jaguar and map numbers, each now computed by a PostGIS check over d6's star.
  { q: "H14", url: "/learn/power-bi/power-query/", has: "2,289 records have year <code>-1</code> (unknown) and none has country <code>ZZ</code>; 6,545 have no month and 24,002 no stated uncertainty, all null; 176 are from Namibia", from: { file: "site/learn/labs/checked/p1-check.txt", values: ["40395 | 2289 | 0 | 6545 | 24002 | 176"] } },
  { q: "H14", url: "/learn/power-bi/power-query/", has: "146,579,613.97 km² in all, and 822,099.38 km² for Namibia, whose 33 rows kept their code", from: { file: "site/learn/labs/checked/p1-ex-check.txt", values: ["75 | 5578 | 0 | 0 | 146579613.97 | 822099.38 | 33"] } },
  { q: "H14", url: "/learn/power-bi/dax/", has: "Costa Rica shows 94 records and 4.050, Brazil 1,370 records and 0.320", from: { file: "site/learn/labs/checked/p3-jaguar-check.txt", values: ["BR | 1370 | 4281766.08 | 0.320", "CR | 94 | 23208.77 | 4.050"] } },
  { q: "H14", url: "/learn/power-bi/maps-report/", has: "the devil's 2,000 records sit at 1,014 places", from: { file: "site/learn/labs/checked/p4-map-check.txt", values: ["Jaguar | 2000 | 1995 | 25 | 22 | Jaguar Movement Database: a GPS-based movement dataset of the apex predator in Neotropics | 1948", "Maned Wolf | 1128 | 697 | 22 | 17 |", "Tasmanian Devil | 2000 | 1014 | 9 | 7 | Tasmanian Natural Values Atlas | 1413"] } },
  { q: "H14", url: "/learn/power-bi/maps-report/", has: "choose Maned Wolf and it reads <a href=\"#q-p4-map-check\">1,128</a>.", from: { file: "site/learn/labs/checked/p4-map-check.txt", values: ["Maned Wolf | 1128 |"] } },
  { q: "H14", url: "/learn/power-bi/maps-report/", has: "for the jaguar, <a href=\"#q-p4-map-check\">22 of its 25 datasets</a>.", from: { file: "site/learn/labs/checked/p4-map-check.txt", values: ["Jaguar | 2000 | 1995 | 25 | 22 |"] } },
  { q: "H14", url: "/learn/power-bi/maps-report/", has: "the jaguar's records lie mostly in Brazil (1,370) and Paraguay (302)", from: { file: "site/learn/labs/checked/p4-jaguar-check.txt", values: ["Brazil | 1370", "Paraguay | 302"] } },
  { q: "H14", url: "/learn/foundations/join/", has: "the drawing below shows the part this module joins: one species has zero or more records", not: "species ||--o{ occurrences" },
  // H14 F-23 (§8): f4's calendar of years, left-joined.
  { q: "H14", url: "/learn/foundations/window/", has: "<code>count(o.id)</code>, not <code>count(*)</code>, is what makes an empty year count 0", from: { file: "e2e/__snapshots__/f4-calendar.txt", values: ["14 rows · sha256 fbd2f429964c"] } },
];

// What's wrong with each row on the origin `request` points at; [] when every fix shows.
export async function qaFixErrors(request: APIRequestContext): Promise<string[]> {
  const errors: string[] = [];
  for (const { q, url, has, not } of QA_FIXES) {
    const res = await request.get(url);
    if (res.status() !== 200) {
      errors.push(`${q} ${url}: ${res.status()}`);
      continue;
    }
    const html = await res.text();
    if (!html.includes(has)) errors.push(`${q} ${url}: lacks "${has}"`);
    if (not && html.includes(not)) errors.push(`${q} ${url}: still has "${not}"`);
  }
  return errors;
}
