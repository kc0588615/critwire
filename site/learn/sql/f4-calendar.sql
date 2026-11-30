-- q: f4-calendar
-- status: ran
SELECT c.year, count(o.id) AS records,
       count(o.id) - lag(count(o.id)) OVER (ORDER BY c.year) AS change,
       sum(count(o.id)) OVER (ORDER BY c.year ROWS UNBOUNDED PRECEDING) AS running_total
FROM range(2010, 2024) AS c (year)
LEFT JOIN occurrences AS o ON o.year = c.year AND o.species_id = 48
GROUP BY c.year
ORDER BY c.year;
