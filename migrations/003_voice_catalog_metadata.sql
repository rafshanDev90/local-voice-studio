ALTER TABLE voices ADD COLUMN display_name TEXT;
ALTER TABLE voices ADD COLUMN gender TEXT;
ALTER TABLE voices ADD COLUMN accent TEXT;
ALTER TABLE voices ADD COLUMN description TEXT;
ALTER TABLE voices ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
ALTER TABLE voices ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 1000;

UPDATE voices
SET display_name = 'Demo',
    gender = 'female',
    accent = 'US',
    description = 'legacy demo alias for Heart',
    featured = 0,
    sort_order = 0
WHERE id = 'demo';
