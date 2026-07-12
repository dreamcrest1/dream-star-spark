
CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL UNIQUE,
  name text,
  visitor_id text,
  source_path text,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  whatsapp_sent_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX leads_visitor_id_idx ON public.leads (visitor_id);
CREATE INDEX leads_phone_idx ON public.leads (phone);
CREATE INDEX leads_last_seen_idx ON public.leads (last_seen_at DESC);

GRANT SELECT, INSERT, UPDATE ON public.leads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Anonymous soft-identity capture: anyone can insert a lead row and update
-- the row for a phone they know (upsert flow from the popup).
CREATE POLICY "Public can insert lead"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Public can update lead by phone"
  ON public.leads FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Reads are admin-only via service role / edge fns; no public SELECT policy.
-- (Admin panel reads via the service_role key path.)

CREATE TRIGGER leads_set_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
