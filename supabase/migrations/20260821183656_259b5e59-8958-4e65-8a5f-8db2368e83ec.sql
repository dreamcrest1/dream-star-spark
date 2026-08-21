-- Products: sync bookkeeping
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS external_id text,
  ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS synced_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS products_external_id_key
  ON public.products (external_id) WHERE external_id IS NOT NULL;

-- AI tools mirrored from Dreamcrest
CREATE TABLE IF NOT EXISTS public.ai_tools (
  id bigserial PRIMARY KEY,
  external_id text,
  name text NOT NULL,
  validity text NOT NULL DEFAULT '',
  price text NOT NULL DEFAULT '',
  activation text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ai_tools_external_id_key
  ON public.ai_tools (external_id) WHERE external_id IS NOT NULL;

GRANT SELECT ON public.ai_tools TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_tools TO authenticated;
GRANT ALL ON public.ai_tools TO service_role;

ALTER TABLE public.ai_tools ENABLE ROW LEVEL SECURITY;

CREATE POLICY ai_tools_select_public ON public.ai_tools FOR SELECT USING (true);
CREATE POLICY ai_tools_admin_insert ON public.ai_tools FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY ai_tools_admin_update ON public.ai_tools FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY ai_tools_admin_delete ON public.ai_tools FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER ai_tools_set_updated_at BEFORE UPDATE ON public.ai_tools
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Sync run history + single-flight lease
CREATE TABLE IF NOT EXISTS public.sync_runs (
  id bigserial PRIMARY KEY,
  source text NOT NULL DEFAULT 'dreamcrest',
  trigger text NOT NULL DEFAULT 'manual',
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running',
  products_added integer NOT NULL DEFAULT 0,
  products_updated integer NOT NULL DEFAULT 0,
  products_archived integer NOT NULL DEFAULT 0,
  tools_added integer NOT NULL DEFAULT 0,
  tools_updated integer NOT NULL DEFAULT 0,
  tools_archived integer NOT NULL DEFAULT 0,
  error text
);

GRANT SELECT ON public.sync_runs TO authenticated;
GRANT ALL ON public.sync_runs TO service_role;

ALTER TABLE public.sync_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY sync_runs_admin_select ON public.sync_runs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS sync_runs_started_at_idx ON public.sync_runs (started_at DESC);