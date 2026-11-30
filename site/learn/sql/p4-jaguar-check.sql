-- q: p4-jaguar-check
-- status: ran
-- engine: postgis
-- after: d6-star-dim-species, d6-star-dim-country, d6-star-dim-dataset, d6-star-dim-year, d6-star-fact-records
SELECT c.name, count(*) AS records
FROM fact_records AS f
JOIN dim_species AS s ON s.species_id = f.species_id
JOIN dim_country AS c ON c.country_code = f.country_code
WHERE s.common_name = 'Jaguar'
GROUP BY c.country_code, c.name
ORDER BY records DESC, c.country_code;
