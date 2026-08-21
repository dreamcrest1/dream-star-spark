# Sync Dreamcrest catalog into Dreamstar

Dreamcrest becomes the single source of truth for products and AI tools. Dreamstar mirrors its catalog — same names, descriptions, images, categories and prices — while keeping its own payment gateway, checkout, discounts, SEO and design untouched.

## How it works

```text
Dreamcrest backend                Dreamstar backend                 Dreamstar site
[ /catalog-export ]  --hourly-->  [ sync-dreamcrest ]  -- writes --> products
  (read-only JSON)   + manual     (fetch, compare,                   ai_tools
                       button      upsert, archive)                  (public read)
```

1. Dreamcrest exposes one read-only export endpoint returning its products and AI tools as JSON, protected by a shared key so only Dreamstar can call it.
2. A Dreamstar sync job fetches that JSON, then adds new items, updates changed ones, and hides items that no longer exist on Dreamcrest (soft archive, never hard delete — so nothing breaks if an export ever comes back empty or partial).
3. The job runs automatically every hour and can be triggered instantly from a new "Catalog Sync" page in the admin panel, which shows last run time, counts of added/updated/archived, and any errors.
4. The storefront keeps reading from Dreamstar's own database, so pages stay fast and the site still works if Dreamcrest is temporarily down.

## What stays yours

- Payment gateway, keys and salt — untouched; checkout still runs through your own gateway.
- Orders, leads, discount popup, blog, SEO metadata, slugs and theme — untouched.
- Product URLs stay stable: an item keeps the same Dreamstar page as long as it exists on Dreamcrest.

## Safety rules

- Sync only overwrites catalog fields (name, description, price, image, category, validity/activation). It never touches orders or customer data.
- If the export returns far fewer items than the last successful run (for example under 50% of the previous count), the run aborts and flags it in admin instead of wiping the catalog.
- Import failures are logged and surfaced in admin; a failed run leaves the previous catalog intact.

## What you need to do on Dreamcrest

The export endpoint has to be added in the Dreamcrest project — I cannot edit that project from here. Once this plan is approved I will produce the exact endpoint code plus the shared key, and you paste it into a message in the Dreamcrest project (one message, no manual coding).

## Technical details

- New Dreamstar table `ai_tools` (id, external_id, name, validity, price, activation, image, description, sort_order, active, synced_at) with public SELECT and admin/service-role writes; `useAiToolsLive` switches from the Google Sheet to this table with the existing static list as fallback.
- `products` gets `external_id text unique`, `active boolean default true`, `synced_at timestamptz`; storefront queries filter `active = true`. Existing rows are matched to Dreamcrest items by normalised name so current IDs and slugs are preserved.
- New table `sync_runs` (source, started_at, finished_at, status, added, updated, archived, error) powering the admin history view.
- New edge function `sync-dreamcrest`: fetches `DREAMCREST_EXPORT_URL` with `x-sync-key: DREAMCREST_SYNC_KEY`, validates the payload with Zod, applies the guard rail, upserts in batches on `external_id`, archives missing rows, and writes a `sync_runs` record. Manual trigger requires an admin session; the scheduled call uses the shared key.
- Hourly schedule via pg_cron calling the function, with a single-flight lease so overlapping runs exit early.
- New admin route `/admin/catalog-sync` (Sync now button, last-run status, run history table, per-run counts and errors).
- Two new secrets on Dreamstar: `DREAMCREST_EXPORT_URL`, `DREAMCREST_SYNC_KEY`.
- On Dreamcrest: one edge function returning `{ products: [...], aiTools: [...] }`, gated on the same shared key.
