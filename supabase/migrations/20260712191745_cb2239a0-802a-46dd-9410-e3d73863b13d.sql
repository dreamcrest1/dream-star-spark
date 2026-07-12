CREATE POLICY "leads_select_public" ON public.leads FOR SELECT USING (true);
GRANT SELECT ON public.leads TO anon;