import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RefreshCw, Search } from 'lucide-react';

const statusColor: Record<string, string> = {
  success: 'bg-green-500/20 text-green-400 border-green-500/40',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  failed: 'bg-red-500/20 text-red-400 border-red-500/40',
  cancelled: 'bg-muted text-muted-foreground border-border',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  const load = async () => {
    setBusy(true);
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(500);
    setOrders(data || []);
    setBusy(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = orders.filter((o) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return [o.order_id, o.email, o.phone, o.full_name, o.product_summary, o.txn_id].some((v) => String(v || '').toLowerCase().includes(s));
  });

  const totalSuccess = orders.filter((o) => o.status === 'success').reduce((n, o) => n + Number(o.amount || 0), 0);

  return (
    <AdminLayout title="Orders">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 text-sm">
          <div className="glass-card px-3 py-1.5 rounded-lg border border-border/50">Total orders: <span className="text-neon-cyan font-bold">{orders.length}</span></div>
          <div className="glass-card px-3 py-1.5 rounded-lg border border-border/50">Successful revenue: <span className="text-neon-pink font-bold">₹{totalSuccess.toLocaleString()}</span></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search order, email, phone…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-8 w-64" />
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={busy}>
            <RefreshCw className={`w-4 h-4 mr-2 ${busy ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card/60 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Order</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-left p-3">Items</th>
                <th className="text-right p-3">Amount</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-t border-border/30 hover:bg-muted/20">
                  <td className="p-3 align-top">
                    <div className="font-mono text-xs">{o.order_id}</div>
                    {o.txn_id && <div className="font-mono text-[10px] text-muted-foreground mt-1">txn: {o.txn_id}</div>}
                    {o.signature_verified && <div className="text-[10px] text-green-400 mt-1">✓ Signature verified</div>}
                  </td>
                  <td className="p-3 align-top">
                    <div>{o.full_name}</div>
                    <div className="text-xs text-muted-foreground">{o.email}</div>
                    <div className="text-xs text-muted-foreground">{o.phone}</div>
                  </td>
                  <td className="p-3 align-top max-w-xs">
                    <div className="line-clamp-2">{o.product_summary}</div>
                  </td>
                  <td className="p-3 align-top text-right font-display text-neon-pink">₹{Number(o.amount).toLocaleString()}</td>
                  <td className="p-3 align-top">
                    <span className={`text-[10px] uppercase px-2 py-1 rounded-full border ${statusColor[o.status] || statusColor.pending}`}>{o.status}</span>
                  </td>
                  <td className="p-3 align-top text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No orders match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
