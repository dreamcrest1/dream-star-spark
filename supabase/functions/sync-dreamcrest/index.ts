// Mirrors the Dreamcrest catalog (products + AI tools) into this project's tables.
// Source of truth = Dreamcrest. Items missing from the export are archived, never deleted.
//
// Auth (any one of):
//  - header `x-cron-token: <db sync_secrets.cron_token>` (hourly pg_cron job)
//  - header `x-sync-key: <DREAMCREST_SYNC_KEY>`          (external callers)
//  - Authorization: Bearer <user jwt> of a user with the `admin` role (Sync now / Retry now)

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
/** Fetch timeout per attempt. */
const FETCH_TIMEOUT_MS = 20_000;
/** Retry schedule in seconds. */
const RETRY_DELAYS = [1, 3, 8];

type LogLevel = "info" | "warn" | "error";
interface LogEntry {
  at: string;
  level: LogLevel;
  step: string;
  message: string;
  data?: Record<string, unknown>;
}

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
  slug: string;
  name: string;
  description: string;
  regular_price: number;
  sale_price: number | null;
  category: string;
  image: string;
  image_alt: string;
  is_hot_selling: boolean;
  important_note: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image_url: string;
  sort_order: number;
}

interface NormTool {
  external_id: string;
  name: string;
  validity: string;
  price: string;
  activation: string;
  image: string;
  description: string;
  important_note: string;
  sort_order: number;
}

interface RunState {
  runId: number;
  logs: LogEntry[];
  attempt: number;
  startedAt: number;
  db: ReturnType<typeof createClient>;
}

function normalizeProduct(raw: RawProduct, i: number): NormProduct | null {
  const name = str(raw.name ?? raw.title ?? raw.product_name);
  if (!name) return null;
  const regular =
    num(raw.regular_price ?? raw.original_price ?? raw.price ?? raw.mrp) ?? 0;
  const sale = num(raw.sale_price ?? raw.discounted_price);
  return {
    external_id: str(raw.external_id ?? raw.id ?? raw.slug ?? `${normKey(name)}-${i}`),
    slug: str(raw.slug ?? raw.external_id ?? `${normKey(name)}-${i}`),
    name,
    description: str(raw.description ?? raw.desc ?? raw.details),
    regular_price: regular,
    sale_price: sale !== null && regular > 0 && sale >= regular ? null : sale,
    category: str(raw.category ?? raw.cat, "Uncategorized"),
    image: str(raw.image ?? raw.image_url ?? raw.thumbnail),
    image_alt: str(raw.image_alt ?? raw.alt_text),
    is_hot_selling: raw.is_hot_selling === true || str(raw.is_hot_selling) === "true",
    important_note: str(raw.important_note),
    seo_title: str(raw.seo_title),
    seo_description: str(raw.seo_description),
    seo_keywords: str(raw.seo_keywords),
    og_image_url: str(raw.og_image_url),
    sort_order: Number(raw.sort_order ?? i) || i,
  };
}

function normalizeTool(raw: RawProduct, i: number): NormTool | null {
  const name = str(raw.name ?? raw.title ?? raw.tool_name);
  if (!name) return null;
  return {
    external_id: str(raw.external_id ?? raw.id ?? `${normKey(name)}-${normKey(str(raw.validity))}-${i}`),
    name,
    validity: str(raw.validity ?? raw.duration ?? raw.plan),
    price: str(raw.price ?? raw.amount ?? raw.sale_price),
    activation: str(raw.activation ?? raw.delivery ?? raw.activation_type),
    image: str(raw.image ?? raw.image_url),
    description: str(raw.description ?? raw.desc),
    important_note: str(raw.important_note),
    sort_order: Number(raw.sort_order ?? i) || i,
  };
}

function log(state: RunState, level: LogLevel, step: string, message: string, data?: Record<string, unknown>) {
  state.logs.push({ at: new Date().toISOString(), level, step, message, data });
}

async function finish(
  state: RunState,
  status: "success" | "failed" | "skipped" | "aborted",
  error: string | null,
  summary: Record<string, number>,
) {
  const durationMs = Date.now() - state.startedAt;
  await state.db
    .from("sync_runs")
    .update({
      status,
      finished_at: new Date().toISOString(),
      duration_ms: durationMs,
      error: error?.slice(0, 2000) ?? null,
      logs: state.logs,
      attempt: state.attempt,
      ...summary,
    })
    .eq("id", state.runId);
}

async function fetchWithTimeout(
  url: string,
  headers: Record<string, string>,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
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

  const providedKey = req.headers.get("x-sync-key") ?? "";
  if (!authorized && SYNC_KEY && providedKey === SYNC_KEY) authorized = true;

  let retryOf: number | null = null;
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

  // Parse optional retry_of from body.
  let body: { retry_of?: number } = {};
  try {
    const text = await req.text();
    body = text ? JSON.parse(text) : {};
  } catch { /* ignore */ }
  retryOf = body.retry_of ?? null;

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
    .insert({ source: "dreamcrest", trigger, status: "running", retry_of: retryOf })
    .select("id")
    .single();
  if (runErr || !runRow) return json({ error: runErr?.message ?? "Could not start run" }, 500);

  const state: RunState = {
    runId: runRow.id,
    logs: [],
    attempt: 1,
    startedAt: Date.now(),
    db,
  };

  const fail = async (status: "failed" | "aborted", message: string, summary: Record<string, number> = {}) => {
    log(state, status === "aborted" ? "warn" : "error", "finish", message);
    await finish(state, status, message, summary);
    return json({ error: message, run_id: state.runId, logs: state.logs }, status === "aborted" ? 422 : 502);
  };

  try {
    log(state, "info", "settings", "Loaded sync settings", { url: exportUrl, enabled, trigger });

    // ---------- fetch with retry ----------
    let lastFetchError = "";
    let res: Response | null = null;
    let storedEtag = "";

    const { data: lastRun } = await db
      .from("sync_runs")
      .select("etag")
      .not("etag", "is", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    storedEtag = (lastRun?.etag as string) ?? "";

    for (let attempt = 1; attempt <= RETRY_DELAYS.length + 1; attempt++) {
      state.attempt = attempt;
      const headers: Record<string, string> = {
        "x-sync-key": SYNC_KEY,
        Accept: "application/json",
      };
      if (storedEtag) headers["If-None-Match"] = storedEtag;

      log(state, "info", "fetch", `Fetch attempt ${attempt}`, {
        url: exportUrl,
        timeout_ms: FETCH_TIMEOUT_MS,
        has_etag: !!storedEtag,
      });

      try {
        res = await fetchWithTimeout(exportUrl, headers, FETCH_TIMEOUT_MS);
        lastFetchError = "";
        log(state, "info", "fetch", `HTTP ${res.status}`, {
          status: res.status,
          bytes: res.headers.get("content-length") ?? "unknown",
          etag: res.headers.get("etag") ?? "",
        });
        if (res.ok || res.status === 304) break;
        if (res.status >= 400 && res.status < 500 && res.status !== 429) {
          const body = await res.text();
          lastFetchError = `HTTP ${res.status}: ${body.slice(0, 500)}`;
          break; // terminal client error
        }
        lastFetchError = `HTTP ${res.status}`;
      } catch (e) {
        lastFetchError = e instanceof Error ? e.message : String(e);
        log(state, "warn", "fetch", `Attempt ${attempt} failed`, { error: lastFetchError });
      }

      if (attempt <= RETRY_DELAYS.length) {
        const delay = RETRY_DELAYS[attempt - 1];
        log(state, "info", "fetch", `Retrying in ${delay}s`);
        await new Promise((r) => setTimeout(r, delay * 1000));
      }
    }

    if (!res) {
      return await fail("failed", `Could not reach Dreamcrest feed after ${RETRY_DELAYS.length + 1} attempts: ${lastFetchError}`);
    }

    if (res.status === 304) {
      const etag = res.headers.get("etag") ?? storedEtag;
      log(state, "info", "finish", "Feed unchanged (304); nothing to do");
      await finish(state, "skipped", null, { products_added: 0, products_updated: 0, products_archived: 0, tools_added: 0, tools_updated: 0, tools_archived: 0 });
      await db.from("sync_runs").update({ etag }).eq("id", state.runId);
      return json({ ok: true, skipped: true, reason: "no changes", run_id: state.runId });
    }

    if (!res.ok) {
      const body = await res.text();
      return await fail("failed", `Dreamcrest feed returned ${res.status}: ${body.slice(0, 500)}`);
    }

    const etag = res.headers.get("etag") ?? "";
    if (etag) {
      await db.from("sync_runs").update({ etag }).eq("id", state.runId);
    }

    // ---------- parse ----------
    let payload: Record<string, unknown>;
    try {
      payload = await res.json();
    } catch (e) {
      return await fail("failed", `Invalid JSON from feed: ${e instanceof Error ? e.message : String(e)}`);
    }

    const rawProducts = (payload.products ?? payload.items ?? []) as RawProduct[];
    const rawTools = (payload.aiTools ?? payload.ai_tools ?? payload.tools ?? []) as RawProduct[];
    const aiToolsAvailable = payload.ai_tools_available !== false;

    log(state, "info", "parse", "Payload parsed", {
      source: payload.source,
      version: payload.version,
      generated_at: payload.generated_at,
      last_modified: payload.last_modified,
      product_count: rawProducts.length,
      tool_count: rawTools.length,
      ai_tools_available: aiToolsAvailable,
    });

    if (!Array.isArray(rawProducts) || (!aiToolsAvailable && !Array.isArray(rawTools) && rawTools.length > 0)) {
      return await fail("aborted", "Export payload malformed: products must be an array, and aiTools must be an array when ai_tools_available is true.");
    }

    // ---------- normalize + de-dupe ----------
    const products = new Map<string, NormProduct>();
    rawProducts.forEach((r, i) => {
      const p = normalizeProduct(r, i);
      if (p) products.set(p.external_id, p);
    });

    const tools = new Map<string, NormTool>();
    if (aiToolsAvailable) {
      rawTools.forEach((r, i) => {
        const t = normalizeTool(r, i);
        if (t) tools.set(t.external_id, t);
      });
    }

    if (products.size === 0 && tools.size === 0) {
      return await fail("aborted", "Export returned no items — aborting to protect the live catalog.");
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

    log(state, "info", "guard", "Guard check", {
      incoming_products: products.size,
      live_products: liveProductCount,
      incoming_tools: tools.size,
      live_tools: liveToolCount,
      min_ratio: MIN_RATIO,
    });

    if ((liveProductCount ?? 0) > 10 && products.size < (liveProductCount ?? 0) * MIN_RATIO) {
      return await fail(
        "aborted",
        `Export had ${products.size} products but the live catalog has ${liveProductCount}. Aborted to avoid wiping the catalog.`,
        { products_added: 0, products_updated: 0, products_archived: 0, tools_added: 0, tools_updated: 0, tools_archived: 0 },
      );
    }
    if (
      aiToolsAvailable &&
      (liveToolCount ?? 0) > 10 &&
      tools.size < (liveToolCount ?? 0) * MIN_RATIO
    ) {
      return await fail(
        "aborted",
        `Export had ${tools.size} AI tools but the live catalog has ${liveToolCount}. Aborted to avoid wiping the catalog.`,
        { products_added: 0, products_updated: 0, products_archived: 0, tools_added: 0, tools_updated: 0, tools_archived: 0 },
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

    let nextId = Math.max(0, ...(existingProducts ?? []).map((r) => Number(r.id) || 0)) + 1;
    const keptProductIds: number[] = [];
    const productRows: Record<string, unknown>[] = [];

    for (const p of products.values()) {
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
        slug: p.slug,
        name: p.name,
        description: p.description,
        regular_price: p.regular_price,
        sale_price: p.sale_price,
        category: p.category,
        image: p.image,
        image_alt: p.image_alt,
        is_hot_selling: p.is_hot_selling,
        important_note: p.important_note,
        seo_title: p.seo_title,
        seo_description: p.seo_description,
        seo_keywords: p.seo_keywords,
        og_image_url: p.og_image_url,
        active: true,
        synced_at: now,
      });
    }

    for (let i = 0; i < productRows.length; i += 200) {
      const chunk = productRows.slice(i, i + 200);
      const { error } = await db.from("products").upsert(chunk, { onConflict: "id" });
      if (error) return await fail("failed", `Product upsert failed: ${error.message}`);
    }

    const { data: archivedProducts, error: archProdErr } = await db
      .from("products")
      .update({ active: false })
      .eq("active", true)
      .not("id", "in", `(${keptProductIds.join(",") || "0"})`)
      .select("name");
    if (archProdErr) return await fail("failed", `Product archive failed: ${archProdErr.message}`);

    log(state, "info", "products", "Products synced", {
      added: productsAdded,
      updated: productsUpdated,
      archived: archivedProducts?.length ?? 0,
      archived_names: (archivedProducts ?? []).slice(0, 5).map((r) => r.name),
    });

    // ---------- ai tools ----------
    let archivedTools: { id?: number }[] | null = null;
    if (aiToolsAvailable) {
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
        if (error) return await fail("failed", `AI tool update failed: ${error.message}`);
      }
      for (let i = 0; i < insertTools.length; i += 200) {
        const { data, error } = await db
          .from("ai_tools")
          .insert(insertTools.slice(i, i + 200))
          .select("id");
        if (error) return await fail("failed", `AI tool insert failed: ${error.message}`);
        for (const r of data ?? []) keptToolIds.push(r.id as number);
      }

      const { data: archived, error: archToolErr } = await db
        .from("ai_tools")
        .update({ active: false })
        .eq("active", true)
        .not("id", "in", `(${keptToolIds.join(",") || "0"})`)
        .select("id");
      if (archToolErr) return await fail("failed", `AI tool archive failed: ${archToolErr.message}`);
      archivedTools = archived;

      log(state, "info", "tools", "AI tools synced", {
        added: toolsAdded,
        updated: toolsUpdated,
        archived: archivedTools?.length ?? 0,
      });
    } else {
      log(state, "info", "tools", "AI tools unavailable in this feed; skipped without archiving");
    }

    const summary = {
      products_added: productsAdded,
      products_updated: productsUpdated,
      products_archived: archivedProducts?.length ?? 0,
      tools_added: toolsAdded,
      tools_updated: toolsUpdated,
      tools_archived: archivedTools?.length ?? 0,
    };

    log(state, "info", "finish", "Sync completed", { ...summary, duration_ms: Date.now() - state.startedAt });
    await finish(state, "success", null, summary);

    return json({ ok: true, run_id: state.runId, ...summary });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    log(state, "error", "finish", `Unhandled exception: ${message}`);
    await finish(state, "failed", message, {
      products_added: 0,
      products_updated: 0,
      products_archived: 0,
      tools_added: 0,
      tools_updated: 0,
      tools_archived: 0,
    });
    return json({ error: message, run_id: state.runId, logs: state.logs }, 500);
  }
});
