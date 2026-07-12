
-- 1. Roles infrastructure
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_roles_self_read" ON public.user_roles;
CREATE POLICY "user_roles_self_read" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 2. Harden existing SECURITY DEFINER trigger functions (not meant to be user-callable)
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. BLOGS: public read, admin write
DROP POLICY IF EXISTS blogs_insert_public ON public.blogs;
DROP POLICY IF EXISTS blogs_update_public ON public.blogs;
DROP POLICY IF EXISTS blogs_delete_public ON public.blogs;
CREATE POLICY blogs_admin_insert ON public.blogs FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY blogs_admin_update ON public.blogs FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY blogs_admin_delete ON public.blogs FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 4. BRAND_RULES: public read, admin write
DROP POLICY IF EXISTS brand_rules_insert_public ON public.brand_rules;
DROP POLICY IF EXISTS brand_rules_update_public ON public.brand_rules;
DROP POLICY IF EXISTS brand_rules_delete_public ON public.brand_rules;
CREATE POLICY brand_rules_admin_insert ON public.brand_rules FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY brand_rules_admin_update ON public.brand_rules FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY brand_rules_admin_delete ON public.brand_rules FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. PRODUCTS: public read, admin write
DROP POLICY IF EXISTS products_insert_public ON public.products;
DROP POLICY IF EXISTS products_update_public ON public.products;
DROP POLICY IF EXISTS products_delete_public ON public.products;
CREATE POLICY products_admin_insert ON public.products FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY products_admin_update ON public.products FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY products_admin_delete ON public.products FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 6. SITE_SETTINGS: public read, admin write
DROP POLICY IF EXISTS site_settings_insert_public ON public.site_settings;
DROP POLICY IF EXISTS site_settings_update_public ON public.site_settings;
DROP POLICY IF EXISTS site_settings_delete_public ON public.site_settings;
CREATE POLICY site_settings_admin_insert ON public.site_settings FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY site_settings_admin_update ON public.site_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY site_settings_admin_delete ON public.site_settings FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 7. MEDIA (table): public read, admin write
DROP POLICY IF EXISTS media_insert_public ON public.media;
DROP POLICY IF EXISTS media_delete_public ON public.media;
CREATE POLICY media_admin_insert ON public.media FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY media_admin_delete ON public.media FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 8. LEADS: admin-only read; keep public INSERT for lead capture; remove permissive UPDATE
DROP POLICY IF EXISTS leads_select_public ON public.leads;
DROP POLICY IF EXISTS "Public can update lead by phone" ON public.leads;
CREATE POLICY leads_admin_select ON public.leads FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY leads_admin_update ON public.leads FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 9. ORDERS: drop anon lookup (authenticated user policy remains)
DROP POLICY IF EXISTS "Anon lookup by order_id" ON public.orders;
CREATE POLICY orders_admin_select ON public.orders FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 10. PAGE_VIEWS / PRODUCT_CLICKS: admin-only read
DROP POLICY IF EXISTS page_views_select_public ON public.page_views;
DROP POLICY IF EXISTS product_clicks_select_public ON public.product_clicks;
CREATE POLICY page_views_admin_select ON public.page_views FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY product_clicks_admin_select ON public.product_clicks FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 11. STORAGE: remove broad listing for media bucket; restrict writes to admins.
-- Public bucket URLs still serve files directly via CDN without needing a SELECT policy.
DROP POLICY IF EXISTS media_public_read ON storage.objects;
DROP POLICY IF EXISTS media_public_insert ON storage.objects;
DROP POLICY IF EXISTS media_public_delete ON storage.objects;
CREATE POLICY media_admin_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY media_admin_update ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY media_admin_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'));
