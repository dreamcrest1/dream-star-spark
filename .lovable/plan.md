# SEO fix pass

Canonical domain stays **dreamstarsolution.com**. The two scanner warnings about the
domain mismatch are expected until that domain is connected in Project Settings, so
nothing about URLs changes.

## What gets fixed

1. **Brand inconsistency** — "Dreamcrest Group" still appears in the About copy and
   site description. Replace with "Dreamstar Solution" in:
   - `src/components/About.tsx` (fallback body copy)
   - `src/data/siteContent.ts` (about description)
   - `src/hooks/useSiteSettings.ts` (default about text)

2. **Duplicate meta descriptions / social previews** — Products, Categories and Blog
   each already pass their own `description`, but a crawler that does not run JS only
   sees the static `index.html` head, so every route looks identical. Fixes:
   - Tighten and differentiate the three route descriptions (Products = catalogue and
     pricing, Categories = browse by need, Blog = guides and reviews) so they are
     clearly distinct for JS-executing crawlers.
   - Add explicit per-route `og:description` values via the existing `SEO` component
     (currently og reuses the meta description — keep that, but ensure each route
     supplies one instead of falling back to the site default).
   - Audit the remaining top routes (AI Tools, Contact, Group Buy Tools, category
     landing pages) so none fall back to the shared default description.

3. **Google Search Console** — not connected. Left as-is unless you want it set up; it
   requires authorizing a Google account in chat.

## Technical notes

- No URL, canonical, sitemap or robots changes; `BASE_URL` in
  `scripts/generate-sitemap.ts` and the `Sitemap:` line in `public/robots.txt` keep
  pointing at dreamstarsolution.com.
- Social-preview crawlers (LinkedIn, Slack, Facebook) do not execute JS, so per-page
  previews cannot be fully accurate on this static Vite stack; the app can get real
  per-page previews by upgrading to Lovable's latest SSR template
  ([what the upgrade gives you](https://lovable.dev/blog/building-apps-using-tanstack-start)).
- After the edits, mark the addressed findings fixed and suggest a rescan.

## Verification

Load Products, Categories, Blog and AI Tools in the preview and confirm each renders a
unique `<title>`, `<meta name="description">` and `og:description`.
