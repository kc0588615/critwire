# Tour 5: answers

1. **67,697 km² on the ellipsoid, 67,696 km² in Albers, 122,485 km² in Web Mercator: 1.81 times too large.** Albers is equal-area for Australia, so it agrees with the ellipsoid. Web Mercator stretches every area at a point by 1 ÷ cos² of its latitude, and at Tasmania's centroid, 41.9° S, that is 1.81, the same as the stretch measured.
   Proof: `site/learn/labs/checked/g1-area.txt` (Tasmania: `lat` -41.9, `geography_km2` 67697, `albers_km2` 67696, `mercator_km2` 122485, `stretch` 1.81, `one_over_cos2` 1.81); `site/learn/modules/g1.html`, "Worked example" ("Web Mercator draws it 1.81 times too large, 122,485 km²").

2. **933, every one inside France's outline and an overseas region's: French Guiana 924, Réunion 6, Martinique 3.** The map draws France with its overseas regions, and each region also has an outline of its own, so a record there is covered by both and a spatial join returns it twice. 932 of them agree with their GBIF code; the one that doesn't is coded Suriname and sits inside French Guiana's outline.
   Proof: `site/learn/labs/checked/g3-two-outlines.txt` (`FR+GF` with GBIF code GF 923 and SR 1, `FR+RE` 6, `FR+MQ` 3) and `site/learn/labs/checked/g3-agree.txt` (`in_two_outlines` 932 for agree, 1 for disagree); `site/learn/modules/g3.html`, "Lab" step 4 ("933 records sit in two outlines").

3. **13.0 %, 23.9 % and 15.7 %.** Going from 5 km to 10 km cells is the scale effect: larger cells merge clusters, so the fullest cell grows from 256 to 475 records. Moving the 10 km grid by half an edge, same size, is the zoning effect: one cluster that sat in one cell is split across several, and the fullest cell drops to 310.
   Proof: `site/learn/labs/checked/g6-maup.txt` (`edge_m` 5000, `shift_m` 0: `max_n` 256, `top_cell_pct` 13.0; 10000, 0: 475, 23.9; 10000, 5000: 310, 15.7); `site/learn/modules/g6.html`, "Lab" step 3 and "Result".
