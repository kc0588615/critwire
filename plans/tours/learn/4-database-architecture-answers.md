# Tour 4: answers

1. **316 of 400: a delete anomaly.** 84 datasets have only one record in the sample. In the flat table each record carries its dataset's title and publisher, so deleting those records deletes everything the table knew about those 84 datasets. `datasets`, where each dataset is stored once, still lists all 400.
   Proof: `e2e/__snapshots__/d2-delete-anomaly.txt` (`datasets_in_flat` 316, `datasets_in_table` 400); `site/learn/modules/d2.html`, "Lab" step 5 ("84 datasets have one record in the sample") and "Result" ("84 datasets lost with their last records (316 left of 400)").

2. **230, against 1,998 really; then 1,998.** The planner treats species and country as independent and multiplies their frequencies, but nearly all the devil's records are in Australia, so the guess is nearly nine times too low. `CREATE STATISTICS` records the combinations that really occur, and the estimate becomes exact.
   Proof: `site/learn/labs/checked/d3-independent.txt` (`planner_estimate` 230, `actual` 1998) and `site/learn/labs/checked/d3-extended.txt` (species 48, `AU`, `planner_estimate` 1998); `site/learn/modules/d3.html`, "Lab" steps 11 and 12, and "Result" ("put the devil's Australian records at 230 when there are 1,998").

3. **44.** Trinidad and Tobago has 22 habitat classes in the habitat fact, so joining the facts row to row pairs each of its 2 records with each of the 22 rows: 2 × 22 = 44. The habitat area doubles too (5,067.71 km² becomes 10,135.42), and Åland, with no records, drops out. Summing each fact to the country first, then joining the sums on the shared `dim_country`, gives 2 records and 5,067.71 km².
   Proof: `site/learn/labs/checked/d6-drill-across.txt` (TT: 2 and 5067.71 "each fact summed, then joined", 44 and 10135.42 "facts joined to each other"; AX: 0 and 761.16 only in the first way); `site/learn/modules/d6.html`, "Lab" step 2 ("2 records and 22 habitat classes, so joining the facts gives 44").
