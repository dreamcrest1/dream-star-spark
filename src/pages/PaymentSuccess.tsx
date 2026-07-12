import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, ShoppingBag, User } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

const WHATSAPP = '919991483279';

const PaymentSuccess = () => {
  const [sp] = useSearchParams();
  const orderId = sp.get('order_id') || '';
  const verified = sp.get('verified') === '1';
  const { clear } = useCart();
  const { user } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clear(); // empty the cart on successful landing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (async () => {
      if (!orderId) { setLoading(false); return; }
      const { data } = await supabase.from('orders').select('*').eq('order_id', orderId).maybeSingle();
      setOrder(data);
      setLoading(false);
    })();
  }, [orderId]);

  const items = Array.isArray(order?.items) ? order.items : [];
  const message = order
    ? `Hi Dreamstar! ✅ I just completed my payment.%0A%0A*Order ID:* ${order.order_id}%0A*Amount:* ₹${order.amount}%0A*Items:* ${encodeURIComponent(order.product_summary)}%0A%0APlease activate my subscription.`
    : `Hi Dreamstar! I just completed my payment. Order: ${orderId}`;

  return (
    <div className="min-h-screen relative">
      <SEO title="Payment Successful" description="Your payment has been received." noindex />
      <Navbar />
      <main className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="glass-card rounded-3xl border border-neon-cyan/40 p-8 md:p-10 text-center shadow-[0_0_60px_-15px_hsl(var(--neon-cyan)/0.4)]">
            <div className="w-20 h-20 mx-auto rounded-full bg-neon-cyan/15 border border-neon-cyan/50 flex items-center justify-center mb-5">
              <CheckCircle2 className="w-10 h-10 text-neon-cyan" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              Payment <span className="text-neon-cyan neon-text-cyan">Successful</span>
            </h1>
            <p className="text-muted-foreground font-body mb-6">
              Thank you! Your order has been recorded and our team has been notified.
            </p>

            <div className="text-left rounded-xl bg-card/40 border border-border/40 p-4 mb-6 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Order ID</span><span className="font-mono">{orderId || '—'}</span></div>
              {order && (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-display text-neon-pink">₹{Number(order.amount).toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="uppercase text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/40">{order.status}</span></div>
                  {order.txn_id && <div className="flex justify-between"><span className="text-muted-foreground">Txn ID</span><span className="font-mono text-xs">{order.txn_id}</span></div>}
                  <div className="pt-2 border-t border-border/40 mt-2">
                    <p className="text-muted-foreground text-xs mb-1">Items</p>
                    <ul className="space-y-1">
                      {items.map((it: any, i: number) => (
                        <li key={i} className="flex justify-between">
                          <span className="line-clamp-1 pr-2">{it.name} × {it.qty}</span>
                          <span>₹{(Number(it.price) * Number(it.qty)).toLocaleString()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
              {loading && <p className="text-xs text-muted-foreground text-center">Loading order details…</p>}
              {!verified && (
                <p className="text-xs text-yellow-400 mt-2">
                  Note: signature verification pending — if you see this after a real payment, please reach out on WhatsApp with your order ID.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={`https://wa.me/${WHATSAPP}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan text-background font-display font-bold uppercase tracking-wider text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Send Order on WhatsApp
              </a>
              {user ? (
                <Link to="/my-orders" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan font-display font-bold uppercase tracking-wider text-sm hover:bg-neon-cyan/20 transition-colors">
                  <ShoppingBag className="w-4 h-4" />
                  View My Orders
                </Link>
              ) : (
                <Link to="/auth" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan font-display font-bold uppercase tracking-wider text-sm hover:bg-neon-cyan/20 transition-colors">
                  <User className="w-4 h-4" />
                  Create Account to Track
                </Link>
              )}
            </div>

            <div className="mt-6 text-center">
              <Link to="/" className="text-sm text-muted-foreground hover:text-neon-pink transition-colors">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentSuccess;
