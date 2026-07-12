import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Gift, Loader2, Sparkles } from 'lucide-react';
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { getVisitorId } from '@/lib/trackClick';
import {
  DISCOUNT_KEY, DISCOUNT_SEEN_KEY, grantDiscount,
} from '@/hooks/useDiscount';
import { LEAD_PHONE_KEY } from '@/lib/leadIdentity';

const SHOW_DELAY_MS = 3500;
const AUTO_DISMISS_MS = 5000;
const CODE = 'WELCOME10';
const PCT = 10;

/** Accepts +? and 8-15 digits (E.164-ish), tolerating spaces/dashes. */
const normalize = (raw: string) => raw.replace(/[^\d+]/g, '');
const isValidPhone = (raw: string) => {
  const n = normalize(raw).replace(/^\+/, '');
  return /^\d{8,15}$/.test(n);
};

const DiscountPopup = () => {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [remaining, setRemaining] = useState(AUTO_DISMISS_MS);
  const [paused, setPaused] = useState(false);
  const location = useLocation();
  const { toast } = useToast();
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const shownThisMountRef = useRef(false);

  const suppressed =
    location.pathname.startsWith('/admin') ||
    /^\/payment\/(success|failure)$/.test(location.pathname);

  // Decide to open on mount (once per page load).
  useEffect(() => {
    if (suppressed || shownThisMountRef.current) return;
    try {
      if (localStorage.getItem(DISCOUNT_SEEN_KEY) === '1') return;
      if (localStorage.getItem(DISCOUNT_KEY)) return;
    } catch { /* ignore */ }

    const t = window.setTimeout(() => {
      if (document.body.dataset.checkoutOpen === '1') return;
      shownThisMountRef.current = true;
      setOpen(true);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [suppressed]);

  // Countdown loop with pause support.
  useEffect(() => {
    if (!open) return;
    setRemaining(AUTO_DISMISS_MS);
    lastTickRef.current = null;

    const tick = (t: number) => {
      if (lastTickRef.current == null) lastTickRef.current = t;
      const delta = t - lastTickRef.current;
      lastTickRef.current = t;
      if (!paused) {
        setRemaining((prev) => {
          const next = prev - delta;
          if (next <= 0) {
            setOpen(false);
            return 0;
          }
          return next;
        });
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [open, paused]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalize(phone);
    if (!isValidPhone(normalized)) {
      toast({
        title: 'Enter a valid phone',
        description: 'Please enter your WhatsApp number (8–15 digits).',
        variant: 'destructive',
      });
      return;
    }
    setSubmitting(true);
    setPaused(true);
    try {
      const visitor_id = getVisitorId();
      const now = new Date().toISOString();
      // Use INSERT (not upsert) — anon has INSERT policy on leads but not UPDATE,
      // so ON CONFLICT DO UPDATE would fail RLS. If phone already exists, we treat
      // the unique-violation as "already granted" and continue silently.
      const { error } = await supabase.from('leads').insert({
        phone: normalized,
        visitor_id,
        source_path: location.pathname,
        last_seen_at: now,
        discount_code: CODE,
        discount_pct: PCT,
      });
      // 23505 = unique_violation — phone already captured earlier, that's fine.
      if (error && (error as any).code !== '23505') throw error;

      grantDiscount({ code: CODE, phone: normalized, pct: PCT });
      try {
        // Also seed soft identity so checkout forms pre-fill.
        localStorage.setItem(LEAD_PHONE_KEY, normalized);
      } catch { /* ignore */ }

      toast({
        title: '🎉 10% OFF unlocked!',
        description: 'Applied sitewide. Enjoy your discount.',
      });
      setOpen(false);
    } catch (err) {
      toast({
        title: 'Could not save',
        description: (err as Error).message,
        variant: 'destructive',
      });
      setPaused(false);
    } finally {
      setSubmitting(false);
    }
  };

  const onOpenChange = (v: boolean) => {
    // Manual close: do NOT set any long-lived flag — popup returns next reload.
    setOpen(v);
  };

  if (suppressed) return null;

  const pct = Math.max(0, Math.min(100, (remaining / AUTO_DISMISS_MS) * 100));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md p-0 overflow-hidden border-border bg-card"
        onPointerDownCapture={() => {
          // Pause the moment the user interacts anywhere inside the popup.
          if (!paused) setPaused(true);
        }}
      >
        {/* Countdown bar */}
        <div className="h-1 w-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary transition-[width] duration-100 ease-linear"
            style={{ width: `${pct}%` }}
            aria-hidden
          />
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-primary font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Limited time
              </div>
              <DialogTitle className="text-xl sm:text-2xl font-bold leading-tight">
                10% OFF today
              </DialogTitle>
            </div>
          </div>

          <DialogDescription className="text-sm text-muted-foreground mb-5">
            Drop your WhatsApp number and unlock instant 10% off on every product.
          </DialogDescription>

          <form onSubmit={onSubmit} className="space-y-3">
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onFocus={() => setPaused(true)}
              onKeyDown={() => setPaused(true)}
              placeholder="WhatsApp number"
              aria-label="WhatsApp number"
              className="w-full h-12 rounded-lg border border-border bg-background px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary transition-colors"
              style={{ fontSize: '16px' /* prevents iOS zoom */ }}
              maxLength={20}
              disabled={submitting}
            />

            <Button
              type="submit"
              disabled={submitting || !phone.trim()}
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Unlocking…</>
              ) : (
                <>Unlock 10% OFF</>
              )}
            </Button>

            <p className="text-[11px] text-center text-muted-foreground pt-1">
              Code <span className="font-mono font-semibold text-foreground">{CODE}</span> applies automatically at checkout. No spam.
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DiscountPopup;
