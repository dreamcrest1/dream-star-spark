import { useEffect, useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { RefreshCw, Save, Loader2, CheckCircle2, XCircle, AlertTriangle, ChevronDown, ChevronUp, Copy, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type LogEntry = {
  at: string;
  level: 'info' | 'warn' | 'error';
  step: string;
  message: string;
  data?: Record<string, unknown>;
};

type SyncRun = {
  id: number;
  trigger: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  duration_ms: number | null;
  attempt: number;
  retry_of: number | null;
  products_added: number;
  products_updated: number;
  products_archived: number;
  tools_added: number;
  tools_updated: number;
  tools_archived: number;
  error: string | null;
  logs: LogEntry[];
};

const FEED_URL = 'https://clfjjlyblzzkahdxgmom.supabase.co/functions/v1/catalog-feed';

const levelColor: Record<string, string> = {
  info: 'text-foreground',
  warn: 'text-amber-500',
  error: 'text-destructive',
};

const AdminCatalogSync = () => {
  const [exportUrl, setExportUrl] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [runs, setRuns] = useState<SyncRun[]>([]);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testing, setTesting] = useState(false);
  const [counts, setCounts] = useState({ products: 0, tools: 0 });
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [retrying, setRetrying] = useState<number | null>(null);
  const { toast } = useToast();

  const load = async () => {
    const [{ data: setting }, { data: runRows }, products, tools] = await Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'dreamcrest_sync').maybeSingle(),
      supabase.from('sync_runs').select('*').order('started_at', { ascending: false }).limit(25),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('active', true),
      supabase.from('ai_tools').select('id', { count: 'exact', head: true }).eq('active', true),
    ]);
    const v = (setting?.value ?? {}) as { export_url?: string; enabled?: boolean };
    setExportUrl(v.export_url ?? FEED_URL);
    setEnabled(v.enabled !== false);
    setRuns((runRows ?? []) as unknown as SyncRun[]);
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

  const invokeSync = async (body: object = {}) => {
    const { data, error } = await supabase.functions.invoke('sync-dreamcrest', { body });
    if (error) throw new Error(error.message);
    if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
    return data;
  };

  const runSync = async () => {
    setSyncing(true);
    try {
      const d = (await invokeSync()) as Record<string, number>;
      toast({
        title: d?.skipped ? 'Sync skipped' : 'Sync complete',
        description: d?.skipped
          ? 'Feed reported no changes since last sync.'
          : `Products +${d.products_added ?? 0} / ~${d.products_updated ?? 0} / archived ${d.products_archived ?? 0} · Tools +${d.tools_added ?? 0} / ~${d.tools_updated ?? 0}`,
      });
    } catch (e) {
      toast({ title: 'Sync failed', description: (e as Error).message, variant: 'destructive' });
    } finally {
      setSyncing(false);
      load();
    }
  };

  const retryRun = async (runId: number) => {
    setRetrying(runId);
    try {
      await invokeSync({ retry_of: runId });
      toast({ title: 'Retry sync complete' });
    } catch (e) {
      toast({ title: 'Retry failed', description: (e as Error).message, variant: 'destructive' });
    } finally {
      setRetrying(null);
      load();
    }
  };

  const testFeed = async () => {
    setTesting(true);
    try {
      const res = await fetch(exportUrl.trim(), { headers: { Accept: 'application/json' } });
      if (res.status === 304) {
        toast({ title: 'Feed test', description: '304 Not Modified — nothing changed since last sync.' });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const json = await res.json();
      toast({
        title: 'Feed test OK',
        description: `${json.count ?? json.products?.length ?? 0} products, ${json.aiTools?.length ?? 0} AI tools, generated ${json.generated_at ? new Date(json.generated_at).toLocaleString() : 'unknown'}`,
      });
    } catch (e) {
      toast({ title: 'Feed test failed', description: (e as Error).message, variant: 'destructive' });
    } finally {
      setTesting(false);
    }
  };

  const copyLogs = (run: SyncRun) => {
    const text = run.logs
      .map((l) => `[${new Date(l.at).toISOString()}] ${l.level.toUpperCase()} ${l.step}: ${l.message}${l.data ? ` ${JSON.stringify(l.data)}` : ''}`)
      .join('\n');
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Logs copied' }));
  };

  const latestRun = runs[0];
  const lastSuccess = runs.find((r) => r.status === 'success');
  const lastSuccessAgo = lastSuccess?.finished_at ? Date.now() - new Date(lastSuccess.finished_at).getTime() : null;
  const stale = lastSuccessAgo !== null && lastSuccessAgo > 3 * 60 * 60 * 1000;

  const banner = useMemo(() => {
    if (!latestRun) return null;
    if (latestRun.status === 'failed' || latestRun.status === 'aborted') {
      return {
        type: 'error' as const,
        title: latestRun.status === 'aborted' ? 'Last sync was aborted' : 'Last sync failed',
        message: latestRun.error ?? 'Check the run logs below.',
      };
    }
    if (stale) {
      return {
        type: 'warning' as const,
        title: 'Last successful sync is stale',
        message: `No successful sync in ${Math.round(lastSuccessAgo! / 36e5)} hours. The next hourly run is due soon.`,
      };
    }
    return null;
  }, [latestRun, stale, lastSuccessAgo]);

  return (
    <AdminLayout title="Catalog Sync">
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground max-w-2xl">
          Mirrors products and AI tools from Dreamcrest into this store. Dreamcrest is the source
          of truth for names, descriptions, images, categories and prices — checkout, SEO and
          payments stay here. Runs automatically every hour; items missing from an export are
          hidden, never deleted.
        </p>

        {banner && (
          <div className={`rounded-lg border p-4 ${
            banner.type === 'error'
              ? 'border-destructive/30 bg-destructive/10'
              : 'border-amber-500/30 bg-amber-500/10'
          }`}>
            <div className="flex items-start gap-3">
              {banner.type === 'error' ? (
                <XCircle className="h-5 w-5 text-destructive shrink-0" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              )}
              <div className="flex-1">
                <div className="font-medium">{banner.title}</div>
                <div className="text-sm text-muted-foreground">{banner.message}</div>
              </div>
              <Button size="sm" onClick={runSync} disabled={syncing}>
                {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Retry sync now
              </Button>
            </div>
          </div>
        )}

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
              placeholder={FEED_URL}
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
            <Button variant="outline" onClick={testFeed} disabled={testing || !exportUrl.trim()}>
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {testing ? 'Testing…' : 'Test feed'}
            </Button>
          </div>

          {lastSuccess && (
            <div className={`text-xs ${stale ? 'text-amber-500' : 'text-muted-foreground'}`}>
              Last successful sync: {new Date(lastSuccess.finished_at!).toLocaleString()}
              {stale && ` (over 3 hours ago)`}
            </div>
          )}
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
                  <th className="p-3">Attempt</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Products (+/~/hidden)</th>
                  <th className="p-3">Tools (+/~/hidden)</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {runs.length === 0 && (
                  <tr><td colSpan={8} className="p-4 text-muted-foreground">No syncs yet.</td></tr>
                )}
                {runs.map((r) => (
                  <>
                    <tr key={r.id} className="border-t border-border align-top">
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1.5">
                          {r.status === 'success' ? (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          ) : r.status === 'running' ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : r.status === 'skipped' ? (
                            <RefreshCw className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <XCircle className="h-4 w-4 text-destructive" />
                          )}
                          {r.status}
                        </span>
                        {r.error && !expanded[r.id] && (
                          <div className="mt-1 max-w-sm text-xs text-destructive">{r.error}</div>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">{new Date(r.started_at).toLocaleString()}</td>
                      <td className="p-3">{r.trigger}{r.retry_of ? ` (retry #${r.id})` : ''}</td>
                      <td className="p-3">{r.attempt}</td>
                      <td className="p-3 whitespace-nowrap">{r.duration_ms ? `${r.duration_ms}ms` : '-'}</td>
                      <td className="p-3 whitespace-nowrap">
                        {r.products_added} / {r.products_updated} / {r.products_archived}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {r.tools_added} / {r.tools_updated} / {r.tools_archived}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {(r.status === 'failed' || r.status === 'aborted') && (
                            <Button size="sm" variant="ghost" onClick={() => retryRun(r.id)} disabled={retrying === r.id}>
                              {retrying === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => setExpanded((p) => ({ ...p, [r.id]: !p[r.id] }))}>
                            {expanded[r.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                    {expanded[r.id] && (
                      <tr className="border-t border-border">
                        <td colSpan={8} className="p-0">
                          <div className="bg-muted/40 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Step logs</div>
                              <Button size="sm" variant="ghost" onClick={() => copyLogs(r)}>
                                <Copy className="h-4 w-4" /> Copy logs
                              </Button>
                            </div>
                            {r.error && (
                              <div className="rounded bg-destructive/10 p-2 text-xs text-destructive font-mono">
                                {r.error}
                              </div>
                            )}
                            <div className="space-y-1 font-mono text-xs">
                              {r.logs?.map((l, i) => {
                                const ago = Math.round((new Date(l.at).getTime() - new Date(r.started_at).getTime()) / 1000);
                                return (
                                  <div key={i} className="flex gap-3">
                                    <span className="text-muted-foreground w-12 shrink-0">+{ago}s</span>
                                    <span className={`uppercase w-12 shrink-0 ${levelColor[l.level]}`}>{l.level}</span>
                                    <span className="text-muted-foreground w-20 shrink-0">{l.step}</span>
                                    <span className="flex-1">{l.message}</span>
                                  </div>
                                );
                              })}
                              {(!r.logs || r.logs.length === 0) && <div className="text-muted-foreground">No logs captured.</div>}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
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
