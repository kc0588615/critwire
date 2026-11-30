# Tour 3: Foundations (f1-f4)

The new look goes live after the release; until then critwire.com shows the old one.

## What it teaches

Foundations is four lessons, about 6 hours in all, and every block runs in the browser: nothing to install. Each lesson opens with "Already know this?": solve that one exercise and the lesson is marked done.

**f1 Select and filter** (1 h). Skill: `SELECT`, `WHERE`, `ORDER BY`, `NULL`. A query reads tables and returns a new table; it never changes the data. It is built from *clauses* (a keyword and what follows it), which you write in one order and the database runs in another: `FROM`, then `WHERE`, then `SELECT`, then `ORDER BY`, then `LIMIT`. A table has no order of its own, so "the first five" means nothing until you sort, and sorting last on a unique column keeps ties steady. `AND`, `OR` and `NOT` combine tests, and `LIKE 'CC%'` matches text that starts with CC. The big idea is `NULL`, a missing value that means "unknown": any comparison with it is unknown too, so `= NULL` never matches and you test with `IS NULL`. The lab adds a *view* (a stored query you read like a table) and paging with `LIMIT` and `OFFSET`. Next, f2 turns the rows you can now pick into counts.

**f2 Group and aggregate** (1.5 h). Skill: `GROUP BY`, `HAVING`, `CASE`, `COUNT(DISTINCT ...)`. The table is `occurrences`, the lab's sample of open GBIF records: one row per record of an animal at a place and, usually, a date. Each record says what kind of evidence it is (`basis_of_record`: a person's observation, a camera trap, a museum specimen and so on) and which dataset published it. An *aggregate* turns many rows into one value (`count`, `sum`, `min`, `max`, `avg`), and `GROUP BY` runs it once per group. `WHERE` filters rows before grouping; `HAVING` filters groups after, so only it can use a count. `CASE` inside `sum` counts only some rows, which turns one query into a small cross-table. One lesson to keep: many species stop at exactly 2,000 records because the sample caps each species there, not because of anything about the animals. Next, f3 answers questions that need more than one table.

**f3 Joins** (2 h). Skill: inner, left and anti joins; many-to-many; reading an ERD; light spatial in plain SQL (bounding boxes, 10° bins). A *join* pairs rows of two tables wherever a condition after `ON` is true. An inner join drops rows with no match, a left join keeps them with `NULL`s, and an *anti join* keeps only the rows with no match (`NOT EXISTS`). Two traps get a block each: a test on the right-hand table placed in `WHERE` quietly turns a left join into an inner one, and `NOT IN` returns nothing if its list holds one `NULL`. A *junction table* (`species_countries`) links animals and countries, many to many; joining two "many" tables at once multiplies rows and spoils every count. The lesson compares critwire's published country list for Brazil with the sample's records there, and a file of what named sources list with the countries that have records. It ends with coordinates in plain SQL: the smallest rectangle around a species' records, and counts per 10° box. Next, f4 builds bigger queries in steps.

**f4 Window functions** (1.5 h). Skill: CTEs, subqueries, window functions. A *subquery* is a query in brackets used as a table, a list or a single value; a *correlated* one reads the outer row. A *CTE* (`WITH name AS (...)`) names a step before the main query, so a long query reads top to bottom like a recipe. A *window function* computes a value for each row from related rows without collapsing them: `row_number`, `rank` and `dense_rank` for places, `sum(...) OVER (...)` for a group total on every row (so a share is one division), and with an order, running totals and `lag` for the previous row. Window results can't be filtered in `WHERE`; compute them in a CTE and filter outside. The lesson shows that the Jaguar's sample is almost all one GPS-collar dataset. Foundations ends here; the next track, Database architecture, starts with d1 Keys and constraints, which needs f4 and adds a PostgreSQL database on your own computer.

## Things to try

1. Open https://critwire.com/learn/foundations/select/ and run the first block under Worked example ("Which animals have no photo?"). Its first line, `-- show: cards`, draws each animal as a card; switch to the Table tab for the plain rows, and back.
2. On the same page, open "Already know this?", write an answer, and press Check. Then take out the part that keeps animals with no photo (`OR photo_license IS NULL`) and Check again: it now fails, though the rows look plausible.
3. Open https://critwire.com/learn/foundations/aggregate/ and go to the Exercise. New: Check now accepts a count written the way the Concept teaches, as a `sum` of a `CASE`. Try:
   ```sql
   SELECT basis_of_record, count(*) AS records,
          count(DISTINCT species_id) AS species,
          count(DISTINCT dataset_key) AS datasets,
          sum(CASE WHEN year IS NULL THEN 1 ELSE 0 END) AS no_year
   FROM occurrences
   GROUP BY basis_of_record
   HAVING count(*) >= 1000;
   ```
4. Open https://critwire.com/learn/foundations/join/ and press Schema beside any block: a dialog shows the browser's tables and their keys. Then, in Lab step 2, run the two blocks one after the other and compare how many countries each returns.
5. Open https://critwire.com/learn/foundations/window/ and run the `row_number`, `rank` and `dense_rank` block in Lab step 2. Watch where the ranks part ways after the tied species. Then go on to https://critwire.com/learn/database-architecture/keys/.
6. Switch your phone to dark mode (the pages follow the device setting) and open https://critwire.com/learn/foundations/join/. Scroll through a block and its result at phone width.

## Changes since the last tour

- Earlier-group shots moved on purpose since tour 2: none.
- Handoff items applied: none.
- These four lessons got 20 clarity edits (new definitions, such as clause, view, `LIKE`, GBIF, dataset and window frame, and a few reordered or corrected sentences). The list is in `plans/2026-11-29-critwire-learn-finish.md`, "Content changes".
- Check fix: exercise checks now compare number columns by value, so a right answer written with `sum(CASE ...)` passes against an answer written with `count`, and the other way round (Content changes, F-13).

## A quick quiz

1. The sample holds 40,395 records. How many of them have no year, and what is the oldest year a record has?
2. f3's Lab counts records since 2020 in each South American country with a left join. With the year test in `ON`, how many countries come back, and how many with the test moved to `WHERE`? Why the difference?
3. In f4's ranks block, 13 species tie at 2,000 records. What do `row_number`, `rank` and `dense_rank` give the next species after them?
