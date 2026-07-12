import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Package, ChevronRight, LogOut } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

const statusColor: Record<string, string> = {
  success: 'bg-green-500/20 text-green-400 border-green-500/40',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  failed: 'bg-red-500/20 text-red-400 border-red-500/40',
  cancelled: 'bg-muted text-muted-foreground border-border',
};

const MyOrders = () => {
  const { user, loading, signOut } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setBusy(true);
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200);
      setOrders(data || []);
      setBusy(false);
    })();
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen relative">
      <SEO title="My Orders" description="Your order history." noindex />
      <Navbar />
      <main className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold">
                My <span className="text-neon-cyan neon-text-cyan">Orders</span>
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Signed in as {user.email}</p>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </div>

          {busy ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : orders.length === 0 ? (
            <div className="glass-card rounded-2xl border border-border/50 p-10 text-center">
              <Package className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="font-display text-lg mb-2">No orders yet</p>
              <p className="text-sm text-muted-foreground mb-4">Your purchases will appear here.</p>
              <Link to="/products" className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan text-background font-display uppercase text-sm">
                Browse Products <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="glass-card rounded-2xl border border-border/50 p-5 hover:border-neon-pink/40 transition-colors">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <p className="font-accent text-base line-clamp-1">{o.product_summary}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">{o.order_id}</p>
                    </div>
                    <span className={`text-[10px] uppercase px-2 py-1 rounded-full border ${statusColor[o.status] || statusColor.pending}`}>
                      {o.status}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-muted-foreground">{new Date(o.created_at).toLocaleString()}</span>
                    <span className="font-display text-neon-pink text-lg">₹{Number(o.amount).toLocaleString()}</span>
                  </div>
                  {Array.isArray(o.items) && o.items.length > 0 && (
                    <ul className="mt-3 pt-3 border-t border-border/30 text-xs text-muted-foreground space-y-1">
                      {o.items.slice(0, 4).map((it: any, i: number) => (
                        <li key={i} className="flex justify-between">
                          <span className="line-clamp-1 pr-2">• {it.name} × {it.qty}</span>
                          <span>₹{(Number(it.price) * Number(it.qty)).toLocaleString()}</span>
                        </li>
                      ))}
                      {o.items.length > 4 && <li>+ {o.items.length - 4} more</li>}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MyOrders;
