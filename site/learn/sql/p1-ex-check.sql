-- q: p1-ex-check
-- status: ran
-- engine: postgis
-- after: d6-star-dim-country, d6-star-dim-habitat-class, d6-star-fact-country-habitat
SELECT (SELECT count(*) FROM dim_habitat_class) AS classes,
       count(*) AS area_rows,
       count(*) FILTER (WHERE f.country_code IS NULL OR f.country_code = '' OR f.habitat_code IS NULL) AS empty_key,
       count(*) FILTER (WHERE c.habitat_code IS NULL) AS no_class,
       sum(f.est_area_km2) AS total_km2,
       sum(f.est_area_km2) FILTER (WHERE f.country_code = 'NA') AS namibia_km2,
       count(*) FILTER (WHERE f.country_code = 'NA') AS namibia_rows
FROM fact_country_habitat AS f
LEFT JOIN dim_habitat_class AS c ON c.habitat_code = f.habitat_code;
