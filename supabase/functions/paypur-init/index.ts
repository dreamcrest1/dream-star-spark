// Paypur payment init — signs the request server-side and creates a pending order row.
// Accepts EITHER a cart payload { items: [{id,name,price,qty,kind}], firstname, email, phone }
// OR a legacy single-item payload { amount, productinfo, firstname, email, phone } for BuyNowButton.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const API_KEY = Deno.env.get('PAYPUR_API_KEY')!;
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

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    if (!API_KEY || !SALT) return json({ ok: false, error: 'Paypur not configured' }, 500);

    const body = await req.json();
    const firstname = String(body.firstname ?? '').trim().slice(0, 80);
    const email = String(body.email ?? '').trim().slice(0, 120);
    const phone = String(body.phone ?? '').trim().slice(0, 20);

    if (!firstname || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{10}$/.test(phone)) {
      return json({ ok: false, error: 'Invalid customer details' }, 400);
    }

    // Normalize items — always compute total server-side.
    let items: Array<{
      id: string | number; kind: string; name: string; price: number; qty: number;
      image?: string;
      durationValue?: number | null; durationUnit?: string | null; planType?: string;
    }> = [];

    if (Array.isArray(body.items) && body.items.length > 0) {
      for (const it of body.items) {
        const price = Number(it.price);
        const qty = Math.max(1, Math.min(20, Number(it.qty) || 1));
        const name = String(it.name ?? '').slice(0, 200);
        if (!name || !(price > 0) || !Number.isFinite(price)) {
          return json({ ok: false, error: `Invalid item: ${name || '(no name)'}` }, 400);
        }
        items.push({
          id: it.id ?? name,
          kind: String(it.kind ?? 'product').slice(0, 20),
          name,
          price,
          qty,
          image: typeof it.image === 'string' ? it.image.slice(0, 500) : undefined,
          durationValue: it.durationValue == null ? null : Number(it.durationValue),
          durationUnit: it.durationUnit ? String(it.durationUnit).slice(0, 10) : null,
          planType: it.planType ? String(it.planType).slice(0, 30) : undefined,
        });
      }
    } else {
      // Legacy single-item path
      const amount = Number(body.amount);
      const productinfo = String(body.productinfo ?? 'Dreamstar Order').slice(0, 200);
      if (!(amount > 0) || !Number.isFinite(amount)) return json({ ok: false, error: 'Invalid amount' }, 400);
      items = [{ id: 'legacy', kind: 'product', name: productinfo, price: amount, qty: 1 }];
    }

    const grossTotal = items.reduce((n, i) => n + i.price * i.qty, 0);

    // Server-side discount lookup — the source of truth for granted discounts.
    // Match by phone or the last 10 digits so different stored normalisations
    // (e.g. "+919991483279" vs "9991483279") still resolve to the same lead.
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });
    const digits = phone.replace(/\D/g, '');
    const last10 = digits.slice(-10);
    let discountPct = 0;
    let discountCode: string | null = null;
    try {
      const { data: leadRows } = await admin
        .from('leads')
        .select('phone, discount_pct, discount_code')
        .or(`phone.eq.${phone},phone.eq.${digits},phone.eq.${last10},phone.eq.+91${last10}`)
        .limit(5);
      const granted = (leadRows || []).find((l) => (l as any).discount_pct && (l as any).discount_pct > 0) as any;
      if (granted) {
        discountPct = Math.min(100, Math.max(0, Number(granted.discount_pct) || 0));
        discountCode = granted.discount_code || null;
      }
    } catch (e) {
      console.warn('discount lookup failed', e);
    }

    const netTotal = discountPct > 0
      ? Math.max(0, Math.round((grossTotal * (1 - discountPct / 100)) * 100) / 100)
      : grossTotal;
    const amount = netTotal.toFixed(2);
    if (Number(amount) <= 0) return json({ ok: false, error: 'Cart total must be greater than zero' }, 400);

    const productSummary = items.length === 1
      ? `${items[0].name}${items[0].qty > 1 ? ` × ${items[0].qty}` : ''}`
      : `${items[0].name} + ${items.length - 1} more`;
    const productinfo = (discountCode ? `${productSummary} (${discountCode} -${discountPct}%)` : productSummary).slice(0, 200);

    const order_id = 'ds_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    // Frontend origin — try Origin header, else fall back to a query param set by client, else Referer.
    const origin =
      req.headers.get('origin') ||
      String(body.origin || '').trim() ||
      req.headers.get('referer')?.replace(/\/$/, '') ||
      '';

    const callback = `${SUPABASE_URL}/functions/v1/paypur-callback`;
    const surl = `${callback}?type=success&order_id=${order_id}&return=${encodeURIComponent(origin)}`;
    const furl = `${callback}?type=failure&order_id=${order_id}&return=${encodeURIComponent(origin)}`;

    const signature = await hmacHex([order_id, amount, surl, furl].join('|'), SALT);

    // Insert pending order BEFORE calling PayPur so we have a record even if PayPur errors.
    // (`admin` client already created above for the discount lookup.)

    // Best-effort: link to user if the request carried an Authorization JWT.
    let user_id: string | null = null;
    const authHeader = req.headers.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const anon = createClient(SUPABASE_URL, Deno.env.get('SUPABASE_ANON_KEY') || '', {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: userData } = await anon.auth.getUser();
      user_id = userData?.user?.id ?? null;
    }

    const { error: insertError } = await admin.from('orders').insert({
      order_id,
      user_id,
      email,
      phone,
      full_name: firstname,
      items,
      amount,
      status: 'pending',
      product_summary: productSummary,
      plan_snapshot: {
        item_count: items.length,
        max_duration: items.reduce((m, i) => {
          const days = i.durationUnit === 'days' ? (i.durationValue || 0)
            : i.durationUnit === 'months' ? (i.durationValue || 0) * 30
            : i.durationUnit === 'years' ? (i.durationValue || 0) * 365 : 0;
          return Math.max(m, days);
        }, 0),
        gross_amount: grossTotal,
        discount_code: discountCode,
        discount_pct: discountPct || null,
      },
    });
    if (insertError) {
      console.error('order insert failed', insertError);
      return json({ ok: false, error: 'Failed to create order' }, 500);
    }

    // Call PayPur
    const res = await fetch('https://upi.paypur.in/api/merchant/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-PAYPUR-KEY': API_KEY },
      body: JSON.stringify({
        order_id, amount, surl, furl, productinfo, firstname, email, phone, signature,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok || !data?.pay_url) {
      console.error('paypur init failed', res.status, data);
      await admin.from('orders').update({ status: 'failed', raw_callback: data }).eq('order_id', order_id);
      return json({ ok: false, error: data?.error || 'Paypur init failed' }, 502);
    }

    await admin.from('orders').update({ pay_url: data.pay_url }).eq('order_id', order_id);

    return json({ ok: true, pay_url: data.pay_url, order_id });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: (e as Error).message }, 500);
  }
});
