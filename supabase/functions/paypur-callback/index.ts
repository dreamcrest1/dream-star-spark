// Paypur callback — verifies signature, updates the order row, then redirects to the frontend.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SALT = Deno.env.get('PAYPUR_SALT')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const encoder = new TextEncoder();
async function hmacHex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

const redirect = (url: string) => new Response(null, { status: 302, headers: { Location: url } });

Deno.serve(async (req) => {
  // Accept BOTH GET (redirect) and POST (webhook) — Paypur may use either.
  const url = new URL(req.url);
  let params: URLSearchParams;
  if (req.method === 'POST') {
    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const b = await req.json().catch(() => ({} as Record<string, unknown>));
      params = new URLSearchParams(Object.entries(b).map(([k, v]) => [k, String(v)]));
    } else {
      const text = await req.text();
      params = new URLSearchParams(text);
    }
    for (const [k, v] of url.searchParams) if (!params.has(k)) params.set(k, v);
  } else {
    params = url.searchParams;
  }

  const type = params.get('type') || 'success';
  const order_id = params.get('order_id') || '';
  const txn_id = params.get('txn_id') || '';
  const status = params.get('status') || '';
  const amount = params.get('amount') || '';
  const signature = params.get('signature') || '';
  const returnBase = params.get('return') || '';

  let verified = false;
  if (SALT && txn_id && order_id && status && amount && signature) {
    const expected = await hmacHex([txn_id, order_id, status, amount].join('|'), SALT);
    verified = expected === signature;
  }

  const isSuccess = type === 'success' && verified && /success|paid|completed/i.test(status);

  // Update order row (service role bypasses RLS).
  if (order_id && SUPABASE_URL && SERVICE_ROLE) {
    try {
      const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });
      const raw: Record<string, string> = {};
      for (const [k, v] of params) raw[k] = v;

      // Compute expires_at on success: take the LONGEST plan in the order.
      let expires_at: string | null = null;
      if (isSuccess) {
        const { data: existing } = await admin.from('orders').select('items').eq('order_id', order_id).maybeSingle();
        const items = Array.isArray(existing?.items) ? (existing!.items as Array<Record<string, unknown>>) : [];
        const now = new Date();
        let bestMs = 0;
        for (const it of items) {
          const val = Number(it.durationValue);
          const unit = String(it.durationUnit || '');
          if (!val || !Number.isFinite(val) || !unit) continue;
          const d = new Date(now);
          if (unit === 'days') d.setDate(d.getDate() + val);
          else if (unit === 'months') d.setMonth(d.getMonth() + val);
          else if (unit === 'years') d.setFullYear(d.getFullYear() + val);
          const ms = d.getTime();
          if (ms > bestMs) { bestMs = ms; expires_at = d.toISOString(); }
        }
      }

      await admin.from('orders').update({
        status: isSuccess ? 'success' : (type === 'failure' ? 'failed' : 'cancelled'),
        txn_id: txn_id || null,
        signature_verified: verified,
        raw_callback: raw,
        ...(expires_at ? { expires_at } : {}),
      }).eq('order_id', order_id);
    } catch (e) {
      console.error('order update failed', e);
    }
  }

  // For POST webhook calls, respond with a JSON ack instead of redirecting.
  if (req.method === 'POST') {
    return new Response(JSON.stringify({ ok: true, verified, status: isSuccess ? 'success' : 'failed' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Redirect the buyer back to the frontend.
  const base = returnBase || 'https://dreamstarsolution.lovable.app';
  const path = isSuccess ? '/payment/success' : '/payment/failure';
  const qs = new URLSearchParams({ order_id, verified: verified ? '1' : '0' });
  return redirect(`${base}${path}?${qs.toString()}`);
});
