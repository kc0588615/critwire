# Tour 4: Database architecture (d1-d6)

The new look goes live after the release; until then critwire.com shows the old one.

## What it teaches

Database architecture is six lessons, about 12 hours in all. d1 and d2 start in the browser; d3, d4 and d5 run in your own PostgreSQL, which the setup page installs and loads; d6 builds in PostgreSQL and exports in the browser. A PostgreSQL block shows its code and the result critwire recorded, with a Copy button; each such lesson also has a `.sql` download for psql.

**d1 Keys and constraints** (2 h). Skill: entities; natural and surrogate keys; `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`; generated columns. An *entity* is a kind of thing the database keeps facts about, and each becomes a table with a *key*: the columns that pick out exactly one row. A key is one kind of *constraint*, a rule the database checks on every change and refuses to break. A *natural key* is one the world already uses (a scientific name, an ISO country code); a *surrogate* is a number the database makes up. Names change, so critwire's primary key is a surrogate `id` and the natural keys are `UNIQUE` beside it. A foreign key checks that a value exists in the other table, not that it is true: a record can say Australia while its point sits in Brazil. A `CHECK` passes a `NULL`, so it doesn't replace `NOT NULL`. PostgreSQL indexes every primary and unique key but no foreign key. Next, d2 decides which table each fact belongs in.

**d2 Normalization** (2 h). Skill: 1NF to 3NF from nested JSON; functional dependencies; when to denormalize. A *functional dependency* (`X → Y`) says one value fixes another: a dataset has one title. It is a rule about the world; rows can disprove one, never prove it. A fact stored in many places invites *anomalies*: a fix that reaches only some copies, a delete that takes the last copy with it, a fact that can't be stored until something else exists. The normal forms remove them: one value per cell (1NF), nothing that depends on part of a key (2NF), nothing that depends on another non-key column (3NF). The lesson reads critwire's own nested `species.parquet` and splits it into the browser's tables, asks whether a license belongs to a record or to its dataset (both, as two different facts), and shows that a listing's origin and presence are two facts too. Repeating facts on purpose is safe when every copy is rebuilt from one source. Next, d3 makes queries on those tables fast.

**d3 Indexes and query plans** (2 h). Skill: B-tree, GiST and BRIN indexes; `EXPLAIN` and `EXPLAIN ANALYZE`; planner statistics. With nothing better, PostgreSQL reads every page of a table (a *sequential scan*). An *index* leads from a value to its rows; the *planner* picks the plan it expects to be cheapest, from statistics that `ANALYZE` collects. A sequential scan has four usual causes: no index fits, the column is hidden in an expression (`year / 10`), the filter keeps most of the table, or the statistics are wrong. A B-tree keeps values sorted, and a two-column index jumps only on its first column. GiST indexes shapes by their bounding boxes, so `ST_DWithin` uses it and `ST_Distance(…) < d` doesn't. BRIN keeps the smallest and largest value per group of pages: tiny, and only as good as the rows' physical order. Next, d4 makes changes safe.

**d4 Transactions** (2 h). Skill: ACID, MVCC, isolation levels, locks, savepoints, `ON CONFLICT`. A *transaction* is a group of statements that happens entirely or not at all. psql commits each statement by itself unless you type `BEGIN`, so a failed script can leave half a load behind; inside one transaction, `ROLLBACK` leaves nothing. A *savepoint* undoes only part. *MVCC* stores each change as a new row version, so readers never wait for writers, while two writers of one row do. *Isolation levels* say how much of other sessions' finished work a transaction sees; repeatable read refuses to update a row changed since it began, and the application retries. The lesson's aim is a load you can run again after a failure: replace everything in one transaction, or upsert with `INSERT … ON CONFLICT`, which skips or updates rows already there. Next, d5 decides who may run what.

**d5 Roles and privileges** (1.5 h). Skill: schemas, roles, `GRANT` and `REVOKE`, default privileges, least privilege, a taste of row-level security. PostgreSQL has one kind of account, the *role*; one that can log in is a user, one that can't is a group. Privileges go to a group, and each tool gets a login that is a member. A reader needs a privilege at every level: database, schema, table. `PUBLIC` (every role) has some by default, so read the server's actual grants instead of guessing. A grant on all tables covers only the tables that exist today; *default privileges* cover the ones a named role makes later. *Row-level security* adds a filter to every query a role runs: two partner roles count the same table and each sees only its own country's records. Next, d6 (which builds on d2 and d4) shapes the data for reports.

**d6 Star schemas** (2.5 h). Skill: grain, facts, dimensions, conformed dimensions, unknown members, slowly changing dimensions (types 1 and 2); star vs snowflake; export. A *fact table* holds the events you count, a *dimension table* one way to slice them; drawn, the fact sits in the middle like a star. The *grain*, what one fact row is, comes first: here, one sample record. Dimensions are wide and flat on purpose. A missing country or year maps to an *unknown member* (`ZZ`, `-1`) in one place, so every total adds up. Two facts that share a dimension are compared by summing each first, never by joining them to each other. A *type 1* change overwrites a value; *type 2* keeps each version with the years it was valid, so a report can group "as it was" or "as it is". The star is exported as one CSV per table, the files Power BI reads later. The track ends here; the next one, GIS in SQL, starts with g1 Coordinate reference systems, which needs only f4.

## Things to try

1. Open https://critwire.com/learn/database-architecture/keys/ and run the block under Worked example that adds a second animal with the tiger's id, 25. The error is the result: the database refused it, and nothing was added.
2. On the same page, go to the Exercise. New: Check no longer cares in which order you declare the columns. Try this table, with `credit` before `license` and `url` last, and press Check:
   ```sql
   CREATE TABLE species_photos (
     photo_id   INTEGER PRIMARY KEY,
     species_id INTEGER NOT NULL REFERENCES species (id),
     credit     VARCHAR NOT NULL CHECK (trim(credit) <> ''),
     license    VARCHAR NOT NULL CHECK (license LIKE 'CC%' OR license = 'Public domain'),
     url        VARCHAR NOT NULL UNIQUE
   );
   INSERT INTO species_photos (photo_id, species_id, url, license, credit)
   SELECT row_number() OVER (ORDER BY id), id, photo_url, photo_license, photo_credit
   FROM species WHERE photo_url IS NOT NULL;
   SELECT count(*) AS photos, count(DISTINCT species_id) AS species,
          count(DISTINCT license) AS licenses
   FROM species_photos;
   ```
3. Open https://critwire.com/learn/database-architecture/normalize/ and, in the Lab, run step 3's two blocks (the flat table), then step 5's (the delete). Compare how many datasets the flat table still knows with how many `datasets` lists.
4. Open https://critwire.com/learn/database-architecture/indexes/ and press Lab schema beside any block: a dialog shows the PostGIS lab's tables, with links to every column in words and to the diagram alone. Then read Lab steps 11 and 12 and compare the planner's guess before and after the extended statistics.
5. Open https://critwire.com/learn/database-architecture/star/ and go to the Exercise: build the decade summary in the browser and press Check. The new line in the task shows how to write the `1990s` labels with `||`.
6. Switch your phone to dark mode and open https://critwire.com/learn/database-architecture/transactions/. Scroll through Lab step 5, the two-window block, and its recorded result at phone width.

## Changes since the last tour

- Earlier-group shots moved on purpose since tour 3: one, `f3-1280-light` (Foundations), re-recorded at this checkpoint. Not a content change: Chromium resolves the code font's generic `monospace` to DejaVu Sans Mono at the page's first layout and to Liberation Mono once a full-page capture resizes the page; the first capture painted the second font with the first layout's page height, so the approved shot had 28 px of extra blank at its foot. The screenshot test now takes one throwaway capture first. What the shot shows is unchanged.
- Handoff items applied: none. One item was opened, H14 (ideas for later from the clarity reads); it blocks nothing.
- These six lessons got 26 clarity edits (new definitions, such as constraint, GBIF's backbone, trigger, `::`, DDL, ACLs, Darwin Core and `DECIMAL(12, 2)`; clearer exercise tasks that say the shape of the answer; d3's BRIN and Incremental Sort explained). The list is in `plans/2026-11-29-critwire-learn-finish.md`, "Content changes".
- Check fix: d1's three exercise probes now name their columns, so a correct table declared in another column order passes (Content changes, D-7). Their recorded results didn't change.

## A quick quiz

1. In d2's flat table, the Lab deletes the records of every dataset that has only one record in the sample. How many datasets does the flat table still know afterwards, out of how many that `datasets` lists, and which anomaly is that?
2. In d3, the planner estimates the Tasmanian devil's records in Australia by multiplying two frequencies. What does it estimate, how many are there really, and what does it estimate after `CREATE STATISTICS`?
3. In d6's Lab step 2, Trinidad and Tobago has 2 records in the sample. How many "records" does joining the two facts to each other give, and why?
