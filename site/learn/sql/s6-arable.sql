-- q: s6-arable
-- status: ran
-- engine: postgis
SELECT s.common_name, count(*) AS records
FROM occurrences AS o
JOIN occurrence_habitats AS oh ON oh.occurrence_id = o.id
JOIN habitat_classes AS hc ON hc.code = oh.habitat_code
JOIN species AS s ON s.id = o.species_id
WHERE o.country_code = 'CR' AND hc.name = 'Arable Land'
GROUP BY s.id, s.common_name
ORDER BY records DESC, s.common_name, s.id;
