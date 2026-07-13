import { useEffect, useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RefreshCw, Search, MessageCircle, Download, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type PopupLead = {
  id: string;
  phone: string;
  source_path: string | null;
  first_seen_at: string;
  discount_code: string | null;
  discount_pct: number | null;
};

const AdminPopupNumbers = () => {
  const [rows, setRows] = useState<PopupLead[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const { toast } = useToast();

  const load = async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from('leads')
      .select('id, phone, source_path, first_seen_at, discount_code, discount_pct')
      .not('discount_code', 'is', null)
      .order('first_seen_at', { ascending: false })
      .limit(1000);
    if (error) {
      toast({ title: 'Could not load numbers', description: error.message, variant: 'destructive' });
    } else {
      setRows((data || []) as PopupLead[]);
    }
    setBusy(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      r.phone.toLowerCase().includes(term) ||
      (r.source_path || '').toLowerCase().includes(term),
    );
  }, [rows, q]);

  const exportCsv = () => {
    const header = ['Phone', 'Source Page', 'Captured At', 'Discount Code', 'Discount %'];
    const lines = [header.join(',')].concat(
      filtered.map((r) => [
        r.phone,
        r.source_path || '',
        r.first_seen_at,
        r.discount_code || '',
        r.discount_pct ?? '',
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')),
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `popup-numbers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Popup Numbers">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search phone or source page…"
              className="pl-9"
            />
          </div>
          <Button variant="outline" onClick={load} disabled={busy}>
            <RefreshCw className={`w-4 h-4 mr-2 ${busy ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportCsv} disabled={!filtered.length}>
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <div className="text-sm text-muted-foreground ml-auto">
            {filtered.length} number{filtered.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Phone</th>
                  <th className="text-left p-3 font-medium">Source Page</th>
                  <th className="text-left p-3 font-medium">Captured</th>
                  <th className="text-left p-3 font-medium">Code</th>
                  <th className="text-right p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      {busy ? 'Loading…' : 'No popup submissions yet.'}
                    </td>
                  </tr>
                )}
                {filtered.map((r) => {
                  const waNum = r.phone.replace(/[^\d]/g, '');
                  return (
                    <tr key={r.id} className="border-t border-border">
                      <td className="p-3 font-mono">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                          {r.phone}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{r.source_path || '—'}</td>
                      <td className="p-3 text-muted-foreground whitespace-nowrap">
                        {new Date(r.first_seen_at).toLocaleString()}
                      </td>
                      <td className="p-3">
                        {r.discount_code ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-semibold">
                            {r.discount_code} · {r.discount_pct ?? 0}%
                          </span>
                        ) : '—'}
                      </td>
                      <td className="p-3 text-right">
                        <a
                          href={`https://wa.me/${waNum}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border hover:bg-muted transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Every WhatsApp number submitted via the 10% OFF popup appears here.
        </p>
      </div>
    </AdminLayout>
  );
};

export default AdminPopupNumbers;
