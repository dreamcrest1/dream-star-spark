
DROP POLICY IF EXISTS "Public can insert lead" ON public.leads;
CREATE POLICY leads_public_insert ON public.leads FOR INSERT TO anon, authenticated
  WITH CHECK (phone IS NOT NULL AND length(phone) BETWEEN 4 AND 32);

DROP POLICY IF EXISTS page_views_insert_public ON public.page_views;
CREATE POLICY page_views_insert_public ON public.page_views FOR INSERT TO anon, authenticated
  WITH CHECK (path IS NOT NULL AND length(path) <= 2048);

DROP POLICY IF EXISTS product_clicks_insert_public ON public.product_clicks;
CREATE POLICY product_clicks_insert_public ON public.product_clicks FOR INSERT TO anon, authenticated
  WITH CHECK (product_id IS NOT NULL OR product_name IS NOT NULL);
