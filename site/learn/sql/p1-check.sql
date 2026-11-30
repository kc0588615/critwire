-- q: p1-check
-- status: ran
-- engine: postgis
-- after: d6-star-dim-species, d6-star-dim-country, d6-star-dim-dataset, d6-star-dim-year, d6-star-fact-records
SELECT count(*) AS records,
       count(*) FILTER (WHERE year = -1) AS year_unknown,
       count(*) FILTER (WHERE country_code = 'ZZ') AS country_zz,
       count(*) FILTER (WHERE month IS NULL) AS no_month,
       count(*) FILTER (WHERE coordinate_uncertainty_m IS NULL) AS no_uncertainty,
       count(*) FILTER (WHERE country_code = 'NA') AS namibia
FROM fact_records;
