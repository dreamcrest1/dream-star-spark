import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Package, ChevronRight, LogOut, RotateCcw, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { subscriptionStatus } from '@/lib/parseDuration';
import { useToast } from '@/hooks/use-toast';

const statusColor: Record<string, string> = {
  success: 'bg-green-500/20 text-green-400 border-green-500/40',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  failed: 'bg-red-500/20 text-red-400 border-red-500/40',
  cancelled: 'bg-muted text-muted-foreground border-border',
};

const subStatusColor: Record<string, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/40',
  expiring: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  expired: 'bg-red-500/20 text-red-400 border-red-500/40',
  unknown: 'bg-muted text-muted-foreground border-border',
};

const MyOrders = () => {
  const { user, loading, signOut } = useAuth();
  const { addItem, openCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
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

  const subs = useMemo(() => {
    return orders
      .filter((o) => o.status === 'success')
      .map((o) => ({ ...o, subStatus: subscriptionStatus(o.expires_at) }));
  }, [orders]);

  const counts = {
    active: subs.filter((s) => s.subStatus === 'active').length,
    expiring: subs.filter((s) => s.subStatus === 'expiring').length,
    expired: subs.filter((s) => s.subStatus === 'expired').length,
  };

  const renew = (order: any) => {
    const items = Array.isArray(order.items) ? order.items : [];
    if (items.length === 0) return toast({ title: 'Nothing to renew', variant: 'destructive' });
    for (const it of items) {
      addItem({
        id: it.id,
        kind: it.kind || 'product',
        name: it.name,
        price: Number(it.price),
        image: it.image,
        durationValue: it.durationValue ?? null,
        durationUnit: it.durationUnit ?? null,
        planType: it.planType,
        qty: Number(it.qty) || 1,
      });
    }
    toast({ title: 'Added to cart', description: 'Ready to renew — checkout now.' });
    openCart();
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const renderSubs = (list: any[]) => (
    <div className="space-y-3">
      {list.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">Nothing here yet.</p>
      )}
      {list.map((o) => (
        <div key={o.id} className="glass-card rounded-2xl border border-border/50 p-5">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="min-w-0">
              <p className="font-accent text-base line-clamp-1">{o.product_summary}</p>
              <p className="text-xs text-muted-foreground font-mono mt-1">{o.order_id}</p>
            </div>
            <span className={`text-[10px] uppercase px-2 py-1 rounded-full border shrink-0 ${subStatusColor[o.subStatus]}`}>
              {o.subStatus}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <div className="text-muted-foreground text-xs">
              Purchased {new Date(o.created_at).toLocaleDateString()}
              {o.expires_at && (
                <> • Expires <span className="text-foreground">{new Date(o.expires_at).toLocaleDateString()}</span></>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-display text-neon-pink text-lg">₹{Number(o.amount).toLocaleString()}</span>
              {(o.subStatus === 'expiring' || o.subStatus === 'expired') && (
                <Button size="sm" onClick={() => renew(o)} className="bg-gradient-to-r from-neon-pink to-neon-cyan text-background">
                  <RotateCcw className="w-3 h-3 mr-1" /> Renew
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen relative">
      <SEO title="My Orders & Subscriptions" description="Your order history and subscription status." noindex />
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

          {/* Summary strip */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="glass-card rounded-xl p-4 border border-green-500/30">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><CheckCircle2 className="w-3 h-3 text-green-400" /> Active</div>
              <div className="font-display text-2xl text-green-400">{counts.active}</div>
            </div>
            <div className="glass-card rounded-xl p-4 border border-yellow-500/30">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><Clock className="w-3 h-3 text-yellow-400" /> Expiring soon</div>
              <div className="font-display text-2xl text-yellow-400">{counts.expiring}</div>
            </div>
            <div className="glass-card rounded-xl p-4 border border-red-500/30">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><AlertTriangle className="w-3 h-3 text-red-400" /> Expired</div>
              <div className="font-display text-2xl text-red-400">{counts.expired}</div>
            </div>
          </div>

          {busy ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : orders.length === 0 ? (
            <div className="glass-card rounded-2xl border border-border/50 p-10 text-center">
              <Package className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="font-display text-lg mb-2">No orders yet</p>
              <Link to="/products" className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan text-background font-display uppercase text-sm">
                Browse Products <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <Tabs defaultValue="subscriptions">
              <TabsList className="grid grid-cols-2 w-full mb-4">
                <TabsTrigger value="subscriptions">My Subscriptions</TabsTrigger>
                <TabsTrigger value="all">All Orders</TabsTrigger>
              </TabsList>

              <TabsContent value="subscriptions" className="space-y-6">
                {counts.expiring > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-bold mb-2 text-yellow-400">Expiring soon</h3>
                    {renderSubs(subs.filter((s) => s.subStatus === 'expiring'))}
                  </div>
                )}
                {counts.expired > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-bold mb-2 text-red-400">Expired</h3>
                    {renderSubs(subs.filter((s) => s.subStatus === 'expired'))}
                  </div>
                )}
                <div>
                  <h3 className="font-display text-lg font-bold mb-2">Active</h3>
                  {renderSubs(subs.filter((s) => s.subStatus === 'active' || s.subStatus === 'unknown'))}
                </div>
              </TabsContent>

              <TabsContent value="all">
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="glass-card rounded-2xl border border-border/50 p-5 hover:border-neon-pink/40 transition-colors">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="min-w-0">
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
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MyOrders;
