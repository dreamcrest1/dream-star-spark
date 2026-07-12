import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Package, Eye, Users, TrendingUp, Clock, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from './AdminLayout';

const WA = '919991483279';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, views7d: 0, visitors7d: 0, viewsToday: 0 });
  const [expiring, setExpiring] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const since = new Date(Date.now() - 7 * 86400_000).toISOString();
      const today = new Date(); today.setHours(0,0,0,0);
      const todayIso = today.toISOString();
      const in7d = new Date(Date.now() + 7 * 86400_000).toISOString();

      const [pc, vc, vall, vt, exp] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('page_views').select('*', { count: 'exact', head: true }).gte('created_at', since),
        supabase.from('page_views').select('visitor_id').gte('created_at', since),
        supabase.from('page_views').select('*', { count: 'exact', head: true }).gte('created_at', todayIso),
        supabase.from('orders')
          .select('order_id, full_name, phone, email, product_summary, amount, expires_at')
          .eq('status', 'success')
          .not('expires_at', 'is', null)
          .lte('expires_at', in7d)
          .gte('expires_at', new Date().toISOString())
          .order('expires_at', { ascending: true })
          .limit(20),
      ]);

      const uniqueVisitors = new Set((vall.data || []).map((r: { visitor_id: string | null }) => r.visitor_id).filter(Boolean));
      setStats({
        products: pc.count || 0,
        views7d: vc.count || 0,
        visitors7d: uniqueVisitors.size,
        viewsToday: vt.count || 0,
      });
      setExpiring(exp.data || []);
    })();
  }, []);

  const cards = [
    { label: 'Total Products', value: stats.products, icon: Package, color: 'text-neon-pink' },
    { label: 'Views Today', value: stats.viewsToday, icon: Eye, color: 'text-neon-cyan' },
    { label: 'Views (7 days)', value: stats.views7d, icon: TrendingUp, color: 'text-neon-purple' },
    { label: 'Unique Visitors (7d)', value: stats.visitors7d, icon: Users, color: 'text-neon-orange' },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{c.label}</span>
                <Icon className={`w-5 h-5 ${c.color}`} />
              </div>
              <div className="text-3xl font-display font-bold">{c.value.toLocaleString()}</div>
            </Card>
          );
        })}
      </div>

      {/* Expiring Soon */}
      <Card className="p-6 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-400" />
            Expiring in next 7 days
          </h2>
          <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
            {expiring.length} orders
          </span>
        </div>
        {expiring.length === 0 ? (
          <p className="text-sm text-muted-foreground">No renewals coming up. 🎉</p>
        ) : (
          <div className="space-y-2">
            {expiring.map((o) => {
              const days = Math.max(0, Math.ceil((new Date(o.expires_at).getTime() - Date.now()) / 86400000));
              const msg = `Hi ${o.full_name}! ⏰ Your subscription (${o.product_summary}) expires in ${days} day${days === 1 ? '' : 's'}. Renew now to avoid disruption. Order: ${o.order_id}`;
              return (
                <div key={o.order_id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-yellow-500/40 transition-colors">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold line-clamp-1">{o.product_summary}</div>
                    <div className="text-xs text-muted-foreground">
                      {o.full_name} • {o.phone} • Expires {new Date(o.expires_at).toLocaleDateString()} ({days}d)
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${o.phone.replace(/\D/g, '').slice(-10) ? '91' + o.phone.replace(/\D/g, '').slice(-10) : WA}?text=${encodeURIComponent(msg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-green-500/20 border border-green-500/40 text-green-400 text-xs font-display font-bold uppercase hover:bg-green-500/30 transition-colors"
                  >
                    <MessageCircle className="w-3 h-3" /> Nudge
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </Card>


      <Card className="p-6 mt-8">
        <h2 className="font-display text-xl font-bold mb-3">CMS Quick Actions</h2>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          <a href="/admin/page-builder" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🧱 <strong>Page Builder</strong> – drag/drop homepage sections + live preview</a>
          <a href="/admin/products" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">📦 <strong>Products</strong> – CRUD, AI descriptions, bulk-update payment URLs</a>
          <a href="/admin/blogs" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">📝 <strong>Blogs</strong> – full CMS with AI outline + SEO assist</a>
          <a href="/admin/pages" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">📄 <strong>Pages</strong> – edit Hero & About sections</a>
          <a href="/admin/settings" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">⚙️ <strong>Site Settings</strong> – header, footer, contact, social, SEO defaults</a>
          <a href="/admin/theme" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🎨 <strong>Theme</strong> – colors</a>
          <a href="/admin/theme-presets" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🎭 <strong>Theme Presets</strong> – save/switch full themes</a>
          <a href="/admin/media" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🖼️ <strong>Media Library</strong> – auto-WebP + AI alt text</a>
          <a href="/admin/brand-rules" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🏷️ <strong>Brand Logo Rules</strong> – fix broken product images</a>
          <a href="/admin/seo" className="p-3 rounded-lg border border-border hover:border-primary transition-colors">🔍 <strong>SEO Audit</strong> – validate every page</a>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;
