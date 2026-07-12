
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS discount_code text,
  ADD COLUMN IF NOT EXISTS discount_pct integer;

-- Allow the anon-insert policy to still write the discount fields.
-- (Existing INSERT policy already permits inserts scoped by phone length, unchanged.)
