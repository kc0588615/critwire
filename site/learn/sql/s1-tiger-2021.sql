-- q: s1-tiger-2021
-- status: ran
SELECT d.title, count(*) AS records
FROM occurrences AS o
JOIN species AS s ON s.id = o.species_id
JOIN datasets AS d ON d.dataset_key = o.dataset_key
WHERE s.common_name = 'Tiger' AND o.year = 2021
GROUP BY d.dataset_key, d.title
ORDER BY records DESC, d.title, d.dataset_key;
