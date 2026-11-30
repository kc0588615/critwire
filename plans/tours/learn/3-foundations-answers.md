# Tour 3: answers

1. **2,289 records have no year; the oldest is from 1599.** The block `f2-count` prints records 40395, with_year 38106 and first_year 1599. `count(year)` skips the `NULL`s, so 40,395 − 38,106 = 2,289 records have no year.
   Proof: `e2e/__snapshots__/f2-count.txt` (the block sits in `site/learn/modules/f2.html`, "Worked example"; the 1599 also in its "Result").

2. **14 countries, then 9.** In `ON`, the year test is part of the match, so a country with no recent record still gets a row, with 0. In `WHERE`, that country's `o.year` is `NULL`, the test is unknown, and `WHERE` drops the row: the left join has become an inner join.
   Proof: `e2e/__snapshots__/f3-on.txt` ("14 rows") and `e2e/__snapshots__/f3-where.txt` ("9 rows"); `site/learn/modules/f3.html`, "Lab" step 2, and "Result" ("14 countries become 9").

3. **14, 14 and 2.** `row_number` just keeps counting. `rank` gives the 13 tied species 1 and skips to 14 after them. `dense_rank` gives them 1 and doesn't skip, so the next is 2.
   Proof: `site/learn/modules/f4.html`, "Result" ("13 species share rank 1, so `rank` jumps to 14 and `dense_rank` to 2") and "Lab" step 2 (13 species at the cap of 2,000). `e2e/__snapshots__/f4-ranks.txt` shows the block's first five rows, each with 2000 records and `by_rank` 1, `by_dense_rank` 1.
