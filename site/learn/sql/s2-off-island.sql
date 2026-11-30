-- q: s2-off-island
-- status: ran
-- engine: postgis
WITH island AS (
  SELECT (part).geom
  FROM (SELECT ST_Dump(ST_Transform(geom, 3577)) AS part
        FROM admin1_shapes WHERE country_code = 'AU' AND name = 'Tasmania') AS parts
  ORDER BY ST_Area((part).geom) DESC
  LIMIT 1
), devils AS (
  SELECT o.id, ST_Transform(o.geom, 3577) AS geom
  FROM occurrences AS o JOIN species AS s ON s.id = o.species_id
  WHERE s.scientific_name = 'Sarcophilus harrisii'
)
SELECT count(*) AS records,
       round((max(ST_Distance(d.geom, island.geom)) / 1000)::numeric, 1) AS farthest_km
FROM devils AS d, island
WHERE NOT ST_Contains(island.geom, d.geom)
  AND EXISTS (SELECT 1 FROM s4_cells AS c WHERE c.edge_m = 5000 AND ST_Contains(c.geom, d.geom));
