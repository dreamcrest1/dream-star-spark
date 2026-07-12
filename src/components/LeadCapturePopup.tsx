import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  isPopupEligible, isValidIndianPhone, markPopupDismissed,
  saveLeadIdentityLocal, upsertLead,
} from '@/lib/leadIdentity';

const DESKTOP_DELAY_MS = 8000;
const MOBILE_DELAY_MS = 10000;
const MOBILE_SCROLL_PCT = 0.7;

const isTouch = () =>
  typeof window !== 'undefined' &&
  (('ontouchstart' in window) || navigator.maxTouchPoints > 0);

/**
 * Lightweight "remember me" popup. Shown at most once per visitor
 * (see `isPopupEligible`). Never blocks: closing it fully releases the page.
 *
 * Trigger rules:
 *  - Desktop: 8s dwell OR exit-intent (mouse leaves toward top).
 *  - Mobile:  10s dwell OR 70% scroll depth (no exit-intent on touch).
 */
const LeadCapturePopup = () => {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [thanked, setThanked] = useState(false);
  const location = useLocation();
  const { toast } = useToast();
  const triggeredRef = useRef(false);

  // Suppress on admin routes; checkout/cart open is signalled via a body attr
  // toggled by the drawer/dialog wrappers (see App wiring).
  const suppressed = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (suppressed) return;
    if (!isPopupEligible()) return;

    let cancelled = false;

    const trigger = () => {
      if (cancelled || triggeredRef.current) return;
      // Don't intrude on modal flows (cart drawer / checkout dialog).
      if (document.body.dataset.checkoutOpen === '1') return;
      triggeredRef.current = true;
      setOpen(true);
    };

    const delay = isTouch() ? MOBILE_DELAY_MS : DESKTOP_DELAY_MS;
    const dwellTimer = window.setTimeout(trigger, delay);

    // Desktop exit-intent
    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) trigger();
    };
    if (!isTouch()) {
      document.addEventListener('mouseleave', onMouseLeave);
    }

    // Mobile scroll depth
    const onScroll = () => {
      const doc = document.documentElement;
      const pct = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      if (pct >= MOBILE_SCROLL_PCT) trigger();
    };
    if (isTouch()) {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(dwellTimer);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [suppressed]);

  const onOpenChange = (v: boolean) => {
    if (!v && !thanked) {
      // X or overlay click without submit → snooze 14 days.
      markPopupDismissed();
    }
    setOpen(v);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIndianPhone(phone)) {
      toast({
        title: 'Invalid phone number',
        description: 'Enter a valid 10-digit Indian mobile number.',
        variant: 'destructive',
      });
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await upsertLead({
        phone,
        sourcePath: location.pathname,
      });
      if (error) throw error;
      saveLeadIdentityLocal(phone);
      setThanked(true);
      window.setTimeout(() => setOpen(false), 1400);
    } catch (err) {
      toast({
        title: 'Could not save',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (suppressed) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-border bg-card">
        {thanked ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">You're on the list</h2>
            <p className="text-sm text-muted-foreground">
              We'll ping you on WhatsApp when a great deal drops.
            </p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-2">
                <MessageCircle className="w-5 h-5 text-primary" />
              </div>
              <DialogTitle className="text-xl font-semibold">
                Get instant WhatsApp alerts on deals
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                One number. No spam. Unsubscribe anytime.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <Label htmlFor="lead-phone" className="text-sm">WhatsApp number</Label>
                <div className="mt-1.5 flex items-stretch rounded-md border border-border bg-background focus-within:border-primary transition-colors">
                  <span className="px-3 flex items-center text-sm text-muted-foreground border-r border-border">
                    +91
                  </span>
                  <Input
                    id="lead-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="10-digit mobile"
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                    maxLength={10}
                    aria-invalid={phone.length > 0 && !isValidIndianPhone(phone)}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {submitting ? 'Saving…' : 'Notify me'}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                We'll only message you about relevant deals — real human, not a bot.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LeadCapturePopup;
