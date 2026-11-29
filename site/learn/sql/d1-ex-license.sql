-- q: d1-ex-license
-- status: ran
-- after: d1-ex
-- expect: error CHECK constraint failed
INSERT INTO species_photos (photo_id, species_id, url, license, credit)
VALUES (1000, 74, 'https://example.org/axolotl-2.jpg', 'All rights reserved', 'A. Photographer');
