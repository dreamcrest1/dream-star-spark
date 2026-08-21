import { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { RefreshCw, Save, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SyncRun = {
  id: number;
  trigger: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  products_added: number;
  products_updated: number;
  products_archived: number;
  tools_added: number;
  tools_updated: number;
  tools_archived: number;
  error: string | null;
};

const AdminCatalogSync = () => {
  const [exportUrl, setExportUrl] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [runs, setRuns] = useState<SyncRun[]>([]);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [counts, setCounts] = useState({ products: 0, tools: 0 });
  const { toast } = useToast();

  const load = async () => {
    const [{ data: setting }, { data: runRows }, products, tools] = await Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'dreamcrest_sync').maybeSingle(),
      supabase.from('sync_runs').select('*').order('started_at', { ascending: false }).limit(15),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('active', true),
      supabase.from('ai_tools').select('id', { count: 'exact', head: true }).eq('active', true),
    ]);
    const v = (setting?.value ?? {}) as { export_url?: string; enabled?: boolean };
    setExportUrl(v.export_url ?? '');
    setEnabled(v.enabled !== false);
    setRuns((runRows ?? []) as SyncRun[]);
    setCounts({ products: products.count ?? 0, tools: tools.count ?? 0 });
  };

  useEffect(() => { load(); }, []);

  const saveSettings = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .upsert(
        { key: 'dreamcrest_sync', value: { export_url: exportUrl.trim(), enabled } },
        { onConflict: 'key' },
      );
    setSaving(false);
    toast(
      error
        ? { title: 'Could not save', description: error.message, variant: 'destructive' }
        : { title: 'Sync settings saved' },
    );
  };

  const runSync = async () => {
    setSyncing(true);
    const { data, error } = await supabase.functions.invoke('sync-dreamcrest', { body: {} });
    setSyncing(false);
    if (error) {
      toast({ title: 'Sync failed', description: error.message, variant: 'destructive' });
    } else if ((data as { error?: string })?.error) {
      toast({ title: 'Sync failed', description: (data as { error: string }).error, variant: 'destructive' });
    } else {
      const d = data as Record<string, number>;
      toast({
        title: 'Sync complete',
        description: `Products +${d.products_added ?? 0} / ~${d.products_updated ?? 0} / archived ${d.products_archived ?? 0} · Tools +${d.tools_added ?? 0} / ~${d.tools_updated ?? 0}`,
      });
    }
    load();
  };

  return (
    <AdminLayout title="Catalog Sync">
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground max-w-2xl">
          Mirrors products and AI tools from Dreamcrest into this store. Dreamcrest is the source
          of truth for names, descriptions, images, categories and prices — checkout, SEO and
          payments stay here. Runs automatically every hour; items missing from an export are
          hidden, never deleted.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Active products</div>
            <div className="text-2xl font-semibold">{counts.products}</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Active AI tools</div>
            <div className="text-2xl font-semibold">{counts.tools}</div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="export-url">Dreamcrest export URL</label>
            <Input
              id="export-url"
              value={exportUrl}
              onChange={(e) => setExportUrl(e.target.value)}
              placeholder="https://dreamcrest.net/functions/v1/catalog-export"
            />
            <p className="text-xs text-muted-foreground">
              Must return JSON: <code>{'{ "products": [...], "aiTools": [...] }'}</code>. The sync
              sends the shared key in an <code>x-sync-key</code> header.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Hourly automatic sync</div>
              <div className="text-xs text-muted-foreground">Turn off to pause scheduled runs.</div>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save settings
            </Button>
            <Button variant="secondary" onClick={runSync} disabled={syncing || !exportUrl.trim()}>
              {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {syncing ? 'Syncing…' : 'Sync now'}
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-sm font-semibold">Recent runs</h2>
            <Button size="sm" variant="ghost" onClick={load}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3">Status</th>
                  <th className="p-3">Started</th>
                  <th className="p-3">Trigger</th>
                  <th className="p-3">Products (+/~/hidden)</th>
                  <th className="p-3">Tools (+/~/hidden)</th>
                </tr>
              </thead>
              <tbody>
                {runs.length === 0 && (
                  <tr><td colSpan={5} className="p-4 text-muted-foreground">No syncs yet.</td></tr>
                )}
                {runs.map((r) => (
                  <tr key={r.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1.5">
                        {r.status === 'success' ? (
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        ) : r.status === 'running' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                        {r.status}
                      </span>
                      {r.error && (
                        <div className="mt-1 max-w-sm text-xs text-destructive">{r.error}</div>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap">{new Date(r.started_at).toLocaleString()}</td>
                    <td className="p-3">{r.trigger}</td>
                    <td className="p-3 whitespace-nowrap">
                      {r.products_added} / {r.products_updated} / {r.products_archived}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {r.tools_added} / {r.tools_updated} / {r.tools_archived}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCatalogSync;
