-- q: p4-map-check
-- status: ran
-- engine: postgis
-- after: d6-star-dim-species, d6-star-dim-country, d6-star-dim-dataset, d6-star-dim-year, d6-star-fact-records
WITH chosen AS (
  SELECT s.common_name, f.*
  FROM fact_records AS f JOIN dim_species AS s ON s.species_id = f.species_id
  WHERE s.common_name IN ('Tasmanian Devil', 'Jaguar', 'Maned Wolf')
), per_dataset AS (
  SELECT c.species_id, d.title, count(*) AS records,
         row_number() OVER (PARTITION BY c.species_id ORDER BY count(*) DESC, d.title, d.dataset_key) AS place
  FROM chosen AS c JOIN dim_dataset AS d ON d.dataset_key = c.dataset_key
  GROUP BY c.species_id, d.dataset_key, d.title
)
SELECT c.common_name, count(*) AS records,
       count(DISTINCT (c.latitude, c.longitude)) AS places,
       count(DISTINCT c.dataset_key) AS datasets,
       count(DISTINCT c.dataset_key) FILTER (WHERE c.license = 'CC BY 4.0') AS datasets_to_credit,
       p.title AS largest_dataset, p.records AS largest_dataset_records
FROM chosen AS c JOIN per_dataset AS p ON p.species_id = c.species_id AND p.place = 1
GROUP BY c.species_id, c.common_name, p.title, p.records
ORDER BY c.common_name;
