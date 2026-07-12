import { useEffect, useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, RefreshCw, Search, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Lead = {
  id: string;
  phone: string;
  name: string | null;
  visitor_id: string | null;
  source_path: string | null;
  first_seen_at: string;
  last_seen_at: string;
  whatsapp_sent_at: string | null;
  discount_code: string | null;
  discount_pct: number | null;
};

type Enriched = Lead & {
  page_views: number;
  last_product: { name: string; at: string } | null;
};

const AdminLeads = () => {
  const [leads, setLeads] = useState<Enriched[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [onlyUncontacted, setOnlyUncontacted] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setBusy(true);
    const { data: rows, error } = await supabase
      .from('leads')
      .select('*')
      .order('last_seen_at', { ascending: false })
      .limit(500);
    if (error) {
      toast({ title: 'Could not load leads', description: error.message, variant: 'destructive' });
      setBusy(false);
      return;
    }
    const base = (rows || []) as Lead[];

    // Enrich each lead by their visitor_id → page_views count + last product click.
    const visitorIds = base.map((l) => l.visitor_id).filter(Boolean) as string[];
    let clicksByVisitor: Record<string, { name: string; at: string }> = {};
    let viewsByVisitor: Record<string, number> = {};

    if (visitorIds.length) {
      const [{ data: clicks }, { data: views }] = await Promise.all([
        supabase
          .from('product_clicks')
          .select('visitor_id, product_name, created_at')
          .in('visitor_id', visitorIds)
          .order('created_at', { ascending: false }),
        supabase
          .from('page_views')
          .select('visitor_id')
          .in('visitor_id', visitorIds),
      ]);
      (clicks || []).forEach((c: any) => {
        if (!clicksByVisitor[c.visitor_id]) {
          clicksByVisitor[c.visitor_id] = { name: c.product_name, at: c.created_at };
        }
      });
      (views || []).forEach((v: any) => {
        viewsByVisitor[v.visitor_id] = (viewsByVisitor[v.visitor_id] || 0) + 1;
      });
    }

    const enriched: Enriched[] = base.map((l) => ({
      ...l,
      page_views: l.visitor_id ? viewsByVisitor[l.visitor_id] || 0 : 0,
      last_product: l.visitor_id ? clicksByVisitor[l.visitor_id] || null : null,
    }));
    setLeads(enriched);
    setBusy(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (onlyUncontacted && l.whatsapp_sent_at) return false;
      if (!q) return true;
      const s = q.toLowerCase();
      return [l.phone, l.name, l.last_product?.name].some((v) =>
        String(v || '').toLowerCase().includes(s),
      );
    });
  }, [leads, q, onlyUncontacted]);

  const openWhatsApp = async (lead: Enriched) => {
    const brand = lead.last_product?.name;
    const msg = brand
      ? `Hi${lead.name ? ' ' + lead.name : ''}! Saw you were checking out ${brand} on Dreamstar Solution. We have it live at a great price — happy to help you get set up. Reply here anytime!`
      : `Hi${lead.name ? ' ' + lead.name : ''}! Thanks for checking out Dreamstar Solution. Let me know if you'd like a hand picking a plan — happy to help.`;

    const url = `https://wa.me/91${lead.phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');

    const { error } = await supabase
      .from('leads')
      .update({ whatsapp_sent_at: new Date().toISOString() })
      .eq('id', lead.id);
    if (error) {
      toast({ title: 'Sent, but could not mark as contacted', description: error.message, variant: 'destructive' });
      return;
    }
    setLeads((prev) =>
      prev.map((x) => (x.id === lead.id ? { ...x, whatsapp_sent_at: new Date().toISOString() } : x)),
    );
  };

  const totalContacted = leads.filter((l) => l.whatsapp_sent_at).length;

  return (
    <AdminLayout title="Leads">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 text-sm">
          <div className="glass-card px-3 py-1.5 rounded-lg border border-border/50">
            Total leads: <span className="text-primary font-bold">{leads.length}</span>
          </div>
          <div className="glass-card px-3 py-1.5 rounded-lg border border-border/50">
            Contacted: <span className="text-primary font-bold">{totalContacted}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={onlyUncontacted}
              onChange={(e) => setOnlyUncontacted(e.target.checked)}
              className="accent-primary"
            />
            Only uncontacted
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search phone, name, product…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-8 w-64"
            />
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
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">First seen</th>
                <th className="text-left p-3">Last seen</th>
                <th className="text-right p-3">Views</th>
                <th className="text-left p-3">Last product</th>
                <th className="text-left p-3">Status</th>
                <th className="text-right p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-t border-border/30 hover:bg-muted/20">
                  <td className="p-3 align-top">
                    <div className="font-mono text-sm text-foreground">+91 {l.phone}</div>
                    {l.name && <div className="text-xs text-muted-foreground">{l.name}</div>}
                    {l.discount_code && l.discount_pct ? (
                      <div className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase px-1.5 py-0.5 rounded border border-primary/30 bg-primary/10 text-primary">
                        {l.discount_code} · {l.discount_pct}% OFF
                      </div>
                    ) : null}
                    {l.source_path && (
                      <div className="text-[10px] text-muted-foreground mt-1">from {l.source_path}</div>
                    )}
                  </td>
                  <td className="p-3 align-top text-xs text-muted-foreground">
                    {new Date(l.first_seen_at).toLocaleString()}
                  </td>
                  <td className="p-3 align-top text-xs text-muted-foreground">
                    {new Date(l.last_seen_at).toLocaleString()}
                  </td>
                  <td className="p-3 align-top text-right font-mono">{l.page_views}</td>
                  <td className="p-3 align-top max-w-xs">
                    {l.last_product ? (
                      <>
                        <div className="line-clamp-1 text-foreground">{l.last_product.name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(l.last_product.at).toLocaleString()}
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="p-3 align-top">
                    {l.whatsapp_sent_at ? (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase px-2 py-1 rounded-full border border-green-500/40 bg-green-500/10 text-green-400">
                        <CheckCircle2 className="w-3 h-3" />
                        Contacted
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase px-2 py-1 rounded-full border border-border bg-muted/30 text-muted-foreground">
                        New
                      </span>
                    )}
                  </td>
                  <td className="p-3 align-top text-right">
                    <Button
                      size="sm"
                      variant={l.whatsapp_sent_at ? 'outline' : 'default'}
                      onClick={() => openWhatsApp(l)}
                      className="gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    {busy ? 'Loading…' : 'No leads match.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4">
        Leads are captured via a soft opt-in popup on the site — no OTP, no login. The WhatsApp
        button opens a real chat in a new tab so you can review before hitting send.
      </p>
    </AdminLayout>
  );
};

export default AdminLeads;
