-- q: s4-no-cell
-- status: ran
-- engine: postgis
WITH devils AS (
  SELECT o.id, o.country_code, o.geom, ST_Transform(o.geom, 3577) AS g
  FROM occurrences AS o JOIN species AS s ON s.id = o.species_id
  WHERE s.scientific_name = 'Sarcophilus harrisii'
), outside AS (
  SELECT d.* FROM devils AS d
  WHERE NOT EXISTS (SELECT 1 FROM s4_cells AS c WHERE c.edge_m = 5000 AND ST_Contains(c.geom, d.g))
), parts AS (
  SELECT a.country_code, a.name, (ST_Dump(a.geom)).geom AS geom FROM admin1_shapes AS a
)
SELECT o.country_code, p.name AS admin1, round((ST_Area(p.geom::geography) / 1e6)::numeric) AS part_km2,
       count(*) AS records, round(avg(ST_X(o.geom))::numeric, 2) AS lon, round(avg(ST_Y(o.geom))::numeric, 2) AS lat
FROM outside AS o LEFT JOIN parts AS p ON ST_Contains(p.geom, o.geom)
GROUP BY o.country_code, p.name, p.geom
ORDER BY records DESC, o.country_code, admin1, part_km2, lon, lat;
