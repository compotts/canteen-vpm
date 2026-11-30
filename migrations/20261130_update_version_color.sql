ALTER TABLE app_updates
ADD COLUMN IF NOT EXISTS version_color text NOT NULL DEFAULT 'gray';
