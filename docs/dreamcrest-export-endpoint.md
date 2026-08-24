# Dreamcrest side: catalog export endpoint

Add this edge function to the **Dreamcrest** project. Dreamstar calls it hourly (and on
"Sync now") and mirrors whatever it returns.

Create the secret `DREAMSTAR_SYNC_KEY` in Dreamcrest with the **same value** as
`DREAMCREST_SYNC_KEY` in Dreamstar.

`supabase/functions/catalog-export/index.ts`

```ts
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-sync-key",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const KEY = Deno.env.get("DREAMSTAR_SYNC_KEY") ?? "";
  if (!KEY || req.headers.get("x-sync-key") !== KEY) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const { data: products } = await db
    .from("products")
    .select(`
      id, slug, name, description, regular_price, sale_price, original_price, discount_pct,
      category, image, image_url, image_alt, is_hot_selling, important_note,
      seo_title, seo_description, seo_keywords, og_image_url, sort_order
    `)
    .order("sort_order", { ascending: true })
    .order("id");

  const { data: aiTools } = await db
    .from("ai_tools") // rename to Dreamcrest's own AI-tools table if different
    .select(`
      id, name, validity, price, activation, image, description,
      important_note, sort_order
    `)
    .order("sort_order", { ascending: true })
    .order("id");

  return new Response(
    JSON.stringify({
      source: "dreamcrest",
      version: 1,
      generated_at: new Date().toISOString(),
      ai_tools_available: Array.isArray(aiTools),
      products: (products ?? []).map((p) => ({ ...p, external_id: String(p.id) })),
      aiTools: (aiTools ?? []).map((t) => ({ ...t, external_id: String(t.id) })),
    }),
    {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60",
      },
    },
  );
});
```

## Expected payload

```json
{
  "source": "dreamcrest",
  "version": 1,
  "generated_at": "2026-08-24T20:00:00.000Z",
  "ai_tools_available": true,
  "products": [
    {
      "external_id": "123",
      "slug": "netflix-premium-4k",
      "name": "Netflix Premium 4K",
      "description": "...",
      "regular_price": 999,
      "sale_price": 499,
      "original_price": 999,
      "discount_pct": 50,
      "category": "OTT Subscriptions",
      "image": "https://...",
      "image_alt": "Netflix Premium 4K",
      "is_hot_selling": true,
      "important_note": "...",
      "seo_title": "...",
      "seo_description": "...",
      "seo_keywords": "...",
      "og_image_url": "https://...",
      "sort_order": 0
    }
  ],
  "aiTools": [
    {
      "external_id": "45",
      "name": "ChatGPT Plus",
      "validity": "1 Month",
      "price": "1499",
      "activation": "Activated on customer mail",
      "image": "https://...",
      "description": "...",
      "important_note": "...",
      "sort_order": 0
    }
  ]
}
```

`external_id` is what keeps items matched across syncs — keep it stable.

## Safety behaviour on the Dreamstar side

- Items missing from an export are marked inactive (soft-archived), never deleted.
- A sync aborts if the export contains fewer than half the currently active items.
- Only one sync runs at a time (10-minute lease); failures are recorded in Admin → Catalog Sync.
- Dreamstar respects `ai_tools_available: false` and will skip AI-tool syncing without archiving existing tools.
