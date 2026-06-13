// Paypur payment init — signs the request server-side so the salt never reaches the browser.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const API_KEY = Deno.env.get('PAYPUR_API_KEY')!;
const SALT = Deno.env.get('PAYPUR_SALT')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;

const encoder = new TextEncoder();

async function hmacHex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    if (!API_KEY || !SALT) {
      return new Response(JSON.stringify({ ok: false, error: 'Paypur not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const amount = String(body.amount ?? '').trim();
    const productinfo = String(body.productinfo ?? 'Dreamstar Order').slice(0, 200);
    const firstname = String(body.firstname ?? '').trim().slice(0, 80);
    const email = String(body.email ?? '').trim().slice(0, 120);
    const phone = String(body.phone ?? '').trim().slice(0, 20);

    if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid amount' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!firstname || !email || !phone) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing customer details' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const order_id = 'ds_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const callback = `${SUPABASE_URL}/functions/v1/paypur-callback`;
    const surl = `${callback}?type=success&product=${encodeURIComponent(productinfo)}`;
    const furl = `${callback}?type=failure&product=${encodeURIComponent(productinfo)}`;

    const signature = await hmacHex([order_id, amount, surl, furl].join('|'), SALT);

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
      return new Response(
        JSON.stringify({ ok: false, error: data?.error || 'Paypur init failed' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(JSON.stringify({ ok: true, pay_url: data.pay_url, order_id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
