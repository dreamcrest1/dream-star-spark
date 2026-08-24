ALTER TABLE public.sync_runs
  ADD COLUMN IF NOT EXISTS logs jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS attempt integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS retry_of bigint REFERENCES public.sync_runs(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS duration_ms integer,
  ADD COLUMN IF NOT EXISTS etag text;

-- Seed the feed URL so the admin page is pre-configured.
INSERT INTO public.site_settings (key, value)
VALUES (
  'dreamcrest_sync',
  jsonb_build_object(
    'export_url', 'https://clfjjlyblzzkahdxgmom.supabase.co/functions/v1/catalog-feed',
    'enabled', true
  )
)
ON CONFLICT (key) DO UPDATE
SET value = jsonb_build_object(
  'export_url', 'https://clfjjlyblzzkahdxgmom.supabase.co/functions/v1/catalog-feed',
  'enabled', true
)
WHERE NOT (site_settings.value ? 'export_url');