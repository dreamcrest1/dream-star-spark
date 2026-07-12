
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS plan_snapshot jsonb;

CREATE INDEX IF NOT EXISTS orders_expires_at_idx
  ON public.orders (expires_at)
  WHERE expires_at IS NOT NULL AND status = 'success';
