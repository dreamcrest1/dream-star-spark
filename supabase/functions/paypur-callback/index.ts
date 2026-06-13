// Paypur callback — Paypur redirects the buyer here with payment outcome.
// We verify the signature, then 302 the buyer to WhatsApp with a prefilled message.
const SALT = Deno.env.get('PAYPUR_SALT')!;
const WHATSAPP_NUMBER = '919991483279';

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

function redirect(url: string) {
  return new Response(null, { status: 302, headers: { Location: url } });
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const p = url.searchParams;
  const type = p.get('type') || 'success';
  const order_id = p.get('order_id') || '';
  const txn_id = p.get('txn_id') || '';
  const status = p.get('status') || '';
  const amount = p.get('amount') || '';
  const signature = p.get('signature') || '';
  const product = p.get('product') || 'Order';

  let verified = false;
  if (SALT && txn_id && order_id && status && amount && signature) {
    const expected = await hmacHex([txn_id, order_id, status, amount].join('|'), SALT);
    verified = expected === signature;
  }

  const isSuccess = type === 'success' && verified && /success|paid|completed/i.test(status);

  const msg = isSuccess
    ? `Hi Dreamstar! ✅ I just completed my payment.%0A%0A*Product:* ${product}%0A*Amount:* ₹${amount}%0A*Order ID:* ${order_id}%0A*Txn ID:* ${txn_id}%0A%0APlease activate my subscription.`
    : `Hi Dreamstar! ❌ My payment failed/cancelled.%0A%0A*Product:* ${product}%0A*Order ID:* ${order_id || 'N/A'}%0A%0APlease help me complete the order.`;

  return redirect(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`);
});
