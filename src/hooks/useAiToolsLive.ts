import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { aiTools as fallbackTools, type AiTool } from '@/data/aiTools';

/**
 * Live-sync AI tools from the published Google Sheet.
 * Sheet: pubhtml link converted to CSV via `pub?output=csv`.
 *
 * Strategy:
 *  - Return cached rows immediately (localStorage) or the static fallback.
 *  - Fetch CSV in the background; on success, update state + cache.
 *  - IDs are assigned by row index (1-based) so detail routes stay stable
 *    as long as sheet row order is preserved.
 */

const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1HoVlT4BrymVBVMOlnjXodld4yLFlnUa7vfgF5IIqXRA/gviz/tq?tqx=out:csv&gid=0';

const CACHE_KEY = 'dss_ai_tools_cache_v2';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface Cached {
  at: number;
  rows: AiTool[];
}

/** Minimal CSV parser that handles quoted fields with commas and escaped quotes. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; }
      } else {
        field += c;
      }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { cur.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        cur.push(field); field = '';
        if (cur.some((v) => v.length > 0)) rows.push(cur);
        cur = [];
      } else {
        field += c;
      }
    }
  }
  if (field.length > 0 || cur.length > 0) {
    cur.push(field);
    if (cur.some((v) => v.length > 0)) rows.push(cur);
  }
  return rows;
}

function rowsToTools(rows: string[][]): AiTool[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (name: string) => header.findIndex((h) => h === name);
  const iName = idx('tool name');
  const iValidity = idx('validity');
  const iPrice = idx('price');
  const iActivation = idx('activation type');
  const iImage = idx('product image');
  const iDesc = idx('product description');

  const out: AiTool[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const name = (iName >= 0 ? row[iName] : '')?.trim();
    if (!name) continue;
    const priceRaw = (iPrice >= 0 ? row[iPrice] : '')?.trim() || '';
    const priceNum = Number(priceRaw.replace(/[^\d.]/g, ''));
    out.push({
      id: r, // 1-based row index
      name,
      validity: (iValidity >= 0 ? row[iValidity] : '')?.trim() || '',
      price: Number.isFinite(priceNum) && priceNum > 0 ? String(priceNum) : '',
      activation: (iActivation >= 0 ? row[iActivation] : '')?.trim() || '',
      image: (iImage >= 0 ? row[iImage] : '')?.trim() || '',
      description: (iDesc >= 0 ? row[iDesc] : '')?.trim() || '',
    });
  }
  return out;
}

function readCache(): Cached | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Cached;
    if (!parsed?.rows || !Array.isArray(parsed.rows)) return null;
    return parsed;
  } catch { return null; }
}

function writeCache(rows: AiTool[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rows } satisfies Cached));
  } catch { /* ignore */ }
}

export function useAiToolsLive() {
  const cached = readCache();
  const [tools, setTools] = useState<AiTool[]>(
    cached?.rows?.length ? cached.rows : fallbackTools,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fresh = cached && Date.now() - cached.at < CACHE_TTL_MS;
    if (fresh) return;
    let cancelled = false;
    setLoading(true);

    // Preferred source: the `ai_tools` table, mirrored from Dreamcrest by the
    // catalog sync. Falls back to the legacy Google Sheet when it's still empty.
    const loadFromDb = async () => {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('id, name, validity, price, activation, image, description')
        .eq('active', true)
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true });
      if (error || !data || data.length === 0) return false;
      const rows: AiTool[] = data.map((t) => ({
        id: t.id as number,
        name: t.name ?? '',
        validity: t.validity ?? '',
        price: t.price ?? '',
        activation: t.activation ?? '',
        image: t.image ?? '',
        description: t.description ?? '',
      }));
      if (cancelled) return true;
      setTools(rows);
      writeCache(rows);
      setError(null);
      return true;
    };

    loadFromDb().then((done) => {
      if (cancelled) return;
      if (done) { setLoading(false); return; }
      fetchSheet();
    });

    const fetchSheet = () =>
    // Cache-bust so the CDN edge serves the latest sheet publish.
    fetch(`${SHEET_CSV_URL}&_=${Date.now()}`, { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`Sheet fetch failed: ${r.status}`);
        return r.text();
      })
      .then((text) => {
        const rows = rowsToTools(parseCSV(text));
        if (cancelled || rows.length === 0) return;
        setTools(rows);
        writeCache(rows);
        setError(null);
      })
      .catch((e) => { if (!cancelled) setError((e as Error).message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { tools, loading, error };
}
