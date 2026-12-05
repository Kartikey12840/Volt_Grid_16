-- Add nearby_amenities, priority, and metadata columns to stations for full frontend compatibility
ALTER TABLE public.stations
  ADD COLUMN IF NOT EXISTS nearby_amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS priority TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
