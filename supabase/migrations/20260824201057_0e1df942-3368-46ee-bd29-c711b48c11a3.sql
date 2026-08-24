-- Add columns required by the Dreamcrest catalog sync for richer product data.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS image_alt text,
  ADD COLUMN IF NOT EXISTS is_hot_selling boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS important_note text,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS seo_keywords text,
  ADD COLUMN IF NOT EXISTS og_image_url text;

ALTER TABLE public.ai_tools
  ADD COLUMN IF NOT EXISTS important_note text;
