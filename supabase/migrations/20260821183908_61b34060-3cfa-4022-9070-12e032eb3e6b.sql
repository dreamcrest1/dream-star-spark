CREATE TABLE IF NOT EXISTS public.sync_secrets (
  key text PRIMARY KEY,
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.sync_secrets TO service_role;
ALTER TABLE public.sync_secrets ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: only backend (service role) can read this table.

INSERT INTO public.sync_secrets (key, value)
VALUES ('cron_token', encode(gen_random_bytes(32), 'hex'))
ON CONFLICT (key) DO NOTHING;

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

DO $$
DECLARE tok text;
BEGIN
  SELECT value INTO tok FROM public.sync_secrets WHERE key = 'cron_token';

  PERFORM cron.unschedule('dreamcrest-hourly-sync')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'dreamcrest-hourly-sync');

  PERFORM cron.schedule(
    'dreamcrest-hourly-sync',
    '7 * * * *',
    format($cmd$
      SELECT net.http_post(
        url := 'https://pnwiqmpxypusqmhpmkqi.supabase.co/functions/v1/sync-dreamcrest',
        headers := jsonb_build_object('Content-Type','application/json','x-cron-token',%L),
        body := '{"trigger":"cron"}'::jsonb
      );
    $cmd$, tok)
  );
END $$;