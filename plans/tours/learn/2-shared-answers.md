# Tour 2: answers

1. **40,395 records.** The block `setup-counts` prints taxa 143, species 76, sources 5, species_sources 591, countries 250, species_countries 472, datasets 400, occurrences 40395, species_taxonomy 76.
   Proof: `e2e/__snapshots__/setup-counts.txt` (the block sits in `site/learn/pages/setup.html`, "The browser").

2. **`ZZ`, the star's "unknown" member.** A record in no country points at `dim_country`'s `ZZ` row, so every fact row has a country key and no record drops out of a report because its key was empty.
   Proof: `site/learn/pages/setup.html`, "Power BI Desktop" ("251 rows: 250 countries, plus `ZZ`…"); `site/learn/pages/schema-star.html`, "Star schema: what Power BI reads" (the unknown-member paragraph).

3. **It is gone.** A second load drops the schema and builds it again, so any table you made in it goes with it. Keep your own work in another schema. If an object of yours elsewhere depends on `learn_curriculum` (a view, foreign key, trigger or policy), the file refuses to reload and changes nothing.
   Proof: `site/learn/pages/setup.html`, "Loading, and loading again"; `site/learn/data/index.html`, "PostGIS".
