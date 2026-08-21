// Mirrors the Dreamcrest catalog (products + AI tools) into this project's tables.
// Source of truth = Dreamcrest. Items missing from the export are archived, never deleted.
//
// Auth (any one of):
//  - header `x-cron-token: <db sync_secrets.cron_token>` (hourly pg_cron job)
//  - header `x-sync-key: <DREAMCREST_SYNC_KEY>`          (external callers)
//  - Authorization: Bearer <user jwt> of a user with the `admin` role (Sync now button)

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key, x-cron-token",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

/** Guard rail: abort if the export shrank below this fraction of the live catalog. */
const MIN_RATIO = 0.5;
/** Stale lease after this long — protects against a crashed run blocking future syncs. */
const LEASE_MS = 10 * 60 * 1000;

type RawProduct = Record<string, unknown>;

const str = (v: unknown, fallback = "") =>
  v === null || v === undefined ? fallback : String(v).trim();

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
};

const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

interface NormProduct {
  external_id: string;
  name: string;
  description: string;
  regular_price: number;
  sale_price: number | null;
  category: string;
  image: string;
}

interface NormTool {
  external_id: string;
  name: string;
  validity: string;
  price: string;
  activation: string;
  image: string;
  description: string;
  sort_order: number;
}

function normalizeProduct(raw: RawProduct, i: number): NormProduct | null {
  const name = str(raw.name ?? raw.title ?? raw.product_name);
  if (!name) return null;
  const regular =
    num(raw.regular_price ?? raw.regularPrice ?? raw.price ?? raw.mrp) ?? 0;
  const sale = num(raw.sale_price ?? raw.salePrice ?? raw.discounted_price);
  return {
    external_id: str(raw.external_id ?? raw.id ?? raw.slug ?? `${normKey(name)}-${i}`),
    name,
    description: str(raw.description ?? raw.desc ?? raw.details),
    regular_price: regular,
    // Never let sale price exceed regular price.
    sale_price: sale !== null && regular > 0 && sale >= regular ? null : sale,
    category: str(raw.category ?? raw.cat, "Uncategorized"),
    image: str(raw.image ?? raw.image_url ?? raw.thumbnail),
  };
}

function normalizeTool(raw: RawProduct, i: number): NormTool | null {
  const name = str(raw.name ?? raw.title ?? raw.tool_name);
  if (!name) return null;
  return {
    external_id: str(
      raw.external_id ?? raw.id ?? `${normKey(name)}-${normKey(str(raw.validity))}-${i}`,
    ),
    name,
    validity: str(raw.validity ?? raw.duration ?? raw.plan),
    price: str(raw.price ?? raw.amount ?? raw.sale_price),
    activation: str(raw.activation ?? raw.delivery ?? raw.activation_type),
    image: str(raw.image ?? raw.image_url),
    description: str(raw.description ?? raw.desc),
    sort_order: i,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const SYNC_KEY = Deno.env.get("DREAMCREST_SYNC_KEY") ?? "";
  const db = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false },
  });

  // ---------- authorize ----------
  let trigger = "cron";
  let authorized = false;

  // 1. Internal hourly cron: token lives only in the database.
  const cronToken = req.headers.get("x-cron-token") ?? "";
  if (cronToken) {
    const { data: tokenRow } = await db
      .from("sync_secrets")
      .select("value")
      .eq("key", "cron_token")
      .maybeSingle();
    authorized = !!tokenRow?.value && tokenRow.value === cronToken;
    if (!authorized) return json({ error: "Unauthorized" }, 401);
  }

  // 2. Shared key (external callers), 3. admin session (Sync now button).
  const providedKey = req.headers.get("x-sync-key") ?? "";
  if (!authorized && SYNC_KEY && providedKey === SYNC_KEY) authorized = true;
  if (!authorized) {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Unauthorized" }, 401);
    const { data: userData, error: userErr } = await db.auth.getUser(token);
    if (userErr || !userData?.user) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await db.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Admin role required" }, 403);
    trigger = "manual";
  }

  // ---------- config ----------
  const { data: settingRow } = await db
    .from("site_settings")
    .select("value")
    .eq("key", "dreamcrest_sync")
    .maybeSingle();
  const setting = (settingRow?.value ?? {}) as Record<string, unknown>;
  const exportUrl = str(setting.export_url ?? Deno.env.get("DREAMCREST_EXPORT_URL"));
  const enabled = setting.enabled !== false;

  if (!exportUrl) {
    return json(
      { error: "Dreamcrest export URL is not configured yet. Set it in Admin > Catalog Sync." },
      400,
    );
  }
  if (!enabled && trigger === "cron") {
    return json({ skipped: true, reason: "sync disabled" });
  }

  // ---------- single-flight lease ----------
  const { data: running } = await db
    .from("sync_runs")
    .select("id, started_at")
    .eq("status", "running")
    .order("started_at", { ascending: false })
    .limit(1);
  const active = running?.[0];
  if (active && Date.now() - new Date(active.started_at).getTime() < LEASE_MS) {
    return json({ skipped: true, reason: "another sync is already running" });
  }
  if (active) {
    await db
      .from("sync_runs")
      .update({ status: "failed", error: "timed out", finished_at: new Date().toISOString() })
      .eq("id", active.id);
  }

  const { data: runRow, error: runErr } = await db
    .from("sync_runs")
    .insert({ source: "dreamcrest", trigger, status: "running" })
    .select("id")
    .single();
  if (runErr || !runRow) return json({ error: runErr?.message ?? "Could not start run" }, 500);
  const runId = runRow.id;

  const fail = async (message: string, status = 502) => {
    await db
      .from("sync_runs")
      .update({ status: "failed", error: message.slice(0, 2000), finished_at: new Date().toISOString() })
      .eq("id", runId);
    return json({ error: message, run_id: runId }, status);
  };

  try {
    // ---------- fetch ----------
    const res = await fetch(exportUrl, {
      headers: { "x-sync-key": SYNC_KEY, Accept: "application/json" },
    });
    if (!res.ok) {
      const body = await res.text();
      return await fail(`Dreamcrest export failed [${res.status}]: ${body.slice(0, 500)}`);
    }
    const payload = (await res.json()) as Record<string, unknown>;
    const rawProducts = (payload.products ?? payload.items ?? []) as RawProduct[];
    const rawTools = (payload.aiTools ?? payload.ai_tools ?? payload.tools ?? []) as RawProduct[];
    if (!Array.isArray(rawProducts) || !Array.isArray(rawTools)) {
      return await fail("Export payload must contain `products` and `aiTools` arrays.", 422);
    }

    // ---------- normalize + de-dupe ----------
    const products = new Map<string, NormProduct>();
    rawProducts.forEach((r, i) => {
      const p = normalizeProduct(r, i);
      if (p) products.set(p.external_id, p);
    });
    const tools = new Map<string, NormTool>();
    rawTools.forEach((r, i) => {
      const t = normalizeTool(r, i);
      if (t) tools.set(t.external_id, t);
    });

    if (products.size === 0 && tools.size === 0) {
      return await fail("Export returned no items — aborting to protect the live catalog.", 422);
    }

    // ---------- guard rail ----------
    const { count: liveProductCount } = await db
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("active", true);
    const { count: liveToolCount } = await db
      .from("ai_tools")
      .select("id", { count: "exact", head: true })
      .eq("active", true);

    if ((liveProductCount ?? 0) > 10 && products.size < (liveProductCount ?? 0) * MIN_RATIO) {
      return await fail(
        `Export had ${products.size} products but the live catalog has ${liveProductCount}. Aborted to avoid wiping the catalog.`,
        422,
      );
    }
    if ((liveToolCount ?? 0) > 10 && tools.size < (liveToolCount ?? 0) * MIN_RATIO) {
      return await fail(
        `Export had ${tools.size} AI tools but the live catalog has ${liveToolCount}. Aborted to avoid wiping the catalog.`,
        422,
      );
    }

    const now = new Date().toISOString();
    let productsAdded = 0;
    let productsUpdated = 0;
    let toolsAdded = 0;
    let toolsUpdated = 0;

    // ---------- products ----------
    const { data: existingProducts } = await db
      .from("products")
      .select("id, name, external_id")
      .limit(5000);
    const byExternal = new Map<string, { id: number }>();
    const byName = new Map<string, { id: number; external_id: string | null }>();
    for (const row of existingProducts ?? []) {
      if (row.external_id) byExternal.set(row.external_id, { id: row.id as number });
      const key = normKey(row.name as string);
      if (!byName.has(key)) byName.set(key, { id: row.id as number, external_id: row.external_id });
    }

    let nextId =
      Math.max(0, ...(existingProducts ?? []).map((r) => Number(r.id) || 0)) + 1;
    const keptProductIds: number[] = [];
    const productRows: Record<string, unknown>[] = [];

    for (const p of products.values()) {
      // Match on external id first; fall back to name only for rows never synced before,
      // so existing product ids (and their SEO slugs) survive the first sync.
      const nameMatch = byName.get(normKey(p.name));
      const match =
        byExternal.get(p.external_id) ?? (nameMatch && !nameMatch.external_id ? nameMatch : undefined);
      const id = match?.id ?? nextId++;
      if (match) productsUpdated++;
      else productsAdded++;
      keptProductIds.push(id);
      productRows.push({
        id,
        external_id: p.external_id,
        name: p.name,
        description: p.description,
        regular_price: p.regular_price,
        sale_price: p.sale_price,
        category: p.category,
        image: p.image,
        active: true,
        synced_at: now,
      });
    }

    for (let i = 0; i < productRows.length; i += 200) {
      const chunk = productRows.slice(i, i + 200);
      const { error } = await db.from("products").upsert(chunk, { onConflict: "id" });
      if (error) return await fail(`Product upsert failed: ${error.message}`, 500);
    }

    const { data: archivedProducts, error: archProdErr } = await db
      .from("products")
      .update({ active: false })
      .eq("active", true)
      .not("id", "in", `(${keptProductIds.join(",") || "0"})`)
      .select("id");
    if (archProdErr) return await fail(`Product archive failed: ${archProdErr.message}`, 500);

    // ---------- ai tools ----------
    const { data: existingTools } = await db
      .from("ai_tools")
      .select("id, external_id")
      .limit(5000);
    const toolByExternal = new Map<string, number>();
    for (const row of existingTools ?? []) {
      if (row.external_id) toolByExternal.set(row.external_id as string, row.id as number);
    }

    const keptToolIds: number[] = [];
    const insertTools: Record<string, unknown>[] = [];
    const updateTools: Record<string, unknown>[] = [];

    for (const t of tools.values()) {
      const existingId = toolByExternal.get(t.external_id);
      const row = { ...t, active: true, synced_at: now };
      if (existingId) {
        toolsUpdated++;
        keptToolIds.push(existingId);
        updateTools.push({ id: existingId, ...row });
      } else {
        toolsAdded++;
        insertTools.push(row);
      }
    }

    for (let i = 0; i < updateTools.length; i += 200) {
      const { error } = await db
        .from("ai_tools")
        .upsert(updateTools.slice(i, i + 200), { onConflict: "id" });
      if (error) return await fail(`AI tool update failed: ${error.message}`, 500);
    }
    for (let i = 0; i < insertTools.length; i += 200) {
      const { data, error } = await db
        .from("ai_tools")
        .insert(insertTools.slice(i, i + 200))
        .select("id");
      if (error) return await fail(`AI tool insert failed: ${error.message}`, 500);
      for (const r of data ?? []) keptToolIds.push(r.id as number);
    }

    const { data: archivedTools, error: archToolErr } = await db
      .from("ai_tools")
      .update({ active: false })
      .eq("active", true)
      .not("id", "in", `(${keptToolIds.join(",") || "0"})`)
      .select("id");
    if (archToolErr) return await fail(`AI tool archive failed: ${archToolErr.message}`, 500);

    const summary = {
      products_added: productsAdded,
      products_updated: productsUpdated,
      products_archived: archivedProducts?.length ?? 0,
      tools_added: toolsAdded,
      tools_updated: toolsUpdated,
      tools_archived: archivedTools?.length ?? 0,
    };

    await db
      .from("sync_runs")
      .update({ ...summary, status: "success", finished_at: new Date().toISOString() })
      .eq("id", runId);

    return json({ ok: true, run_id: runId, ...summary });
  } catch (e) {
    return await fail(e instanceof Error ? e.message : String(e), 500);
  }
});
