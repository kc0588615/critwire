# Tour 2: how the course works

The new look goes live after the release; until then critwire.com shows the old one.

## What it teaches

**The course.** critwire Learn teaches working with data on critwire's open species data and a sample of open GBIF occurrence records. A *record* is one observation of an animal at a place and time. The course counts and maps records; it never treats them as where an animal lives. There are 33 lessons (called modules on the site) in 7 tracks, about 68 hours in all: Foundations (6 h), Database architecture (12 h), GIS in SQL (12.5 h), Spatial statistics (12.5 h), ETL (10 h), Power BI (7 h) and a Capstone (8 h). Each module lists its *prerequisites*, the modules to finish first, and its hours, lab and exercise included.

**A lesson page.** Every module follows the same order: Concept, Worked example, Lab, Result, Exercise, Check, Dialects. A *block* is one piece of code on the page. Browser blocks have a Run button and run right there. In the Exercise you write your own query: browser exercises check your answer, and the other tools show critwire's answer to compare. The Foundations modules open with "Already know this?": solve that one and the module is marked done. Done ticks stay in your browser only. PostGIS and Python blocks show the result critwire's own run printed, with the versions it ran on, so you can compare yours. Each lab also comes as one file to download: `.sql` for PostGIS, `.py` and a notebook `.ipynb` for Python, with the blocks in order.

**Four kinds of lab.**
- *Browser:* DuckDB, a database engine, running inside the page. Nothing to install. All of Foundations runs here.
- *PostgreSQL with PostGIS:* a database on your own computer (PostGIS is PostgreSQL's spatial extension). Database architecture and GIS in SQL run here.
- *Python:* scripts and notebooks in a pinned environment on your computer, reading the same database. Spatial statistics and ETL use it.
- *Power BI Desktop* (Windows only): M queries and DAX measures you copy from the page into Power BI. They read the star schema's CSV files by URL. critwire checks those files on every build, but can't run Power BI itself.

**Set up your tools.** One page sets up each tool once. It shows two ways to install PostgreSQL 16 with PostGIS 3.4 on Windows (Docker, or the EDB installer). It loads the lab with one file, `learn_curriculum.sql`, and gives four checks to run. Then it builds the Python environment with `uv` and checks Power BI with one query. The browser needs nothing.

**The playground.** An empty editor over the browser's tables, for any SQL you like. Changes stay until Reset database or a reload, and Download CSV saves a result.

**The schema pages.** Three diagrams of tables and their keys (an *ERD*, entity–relationship diagram): the browser's tables, the PostGIS lab tables, and the Power BI star. A *star schema* keeps the numbers in fact tables and the labels in dimension tables around them. Each page also says every relationship in words and lists every column in a data dictionary.

**The lab data page.** Every file the labs read, with rows, size, sha256 and sources. It also lists the GBIF sample's datasets and licenses (CC0 1.0 or CC BY 4.0 only), and the DOI of the one GBIF download the sample comes from, so anyone can fetch the same records.

**Where to start.** Foundations, lesson f1, Select and filter: one hour, in the browser, nothing to install. The other tracks build on Foundations.

## Things to try

1. Open the map, https://critwire.com/learn/. New: a masthead with a tag drawing, and each track as a tray of module tags (id, title, tools, hours, prerequisites). Tap the Foundations heading to open its track page, https://critwire.com/learn/foundations/, which shows each module's skills and questions.
2. Open https://critwire.com/learn/foundations/select/, run a block, and scroll to the bottom. New: the prev/next card to the next module.
3. Open https://critwire.com/learn/playground/. New: the rail of tables beside the editor; each links to its columns. Run the sample query, then try `SELECT count(*) FROM occurrences;`.
4. Open https://critwire.com/learn/gis-in-sql/crs/ and scroll to its Lab. New: lab instructions as numbered steps.
5. Open https://critwire.com/learn/schema/star/, then the browser and lab schemas from the links at the top. Then https://critwire.com/learn/data/.
6. Switch your phone to dark mode (the pages follow the device setting), and reload the map. Turn the phone sideways and back to see the layout reflow.

## A quick quiz

1. The setup page's first block counts the rows of every browser table. How many records does `occurrences` hold?
2. The Power BI check query on the setup page should return 251 rows. There are 250 countries: what is the extra row, and why is it there?
3. You make a table of your own inside the schema `learn_curriculum`, then load `learn_curriculum.sql` again. What happens to your table, and where should you keep your own work?

## Moved shots and handoff items

None: this is the first tour.
