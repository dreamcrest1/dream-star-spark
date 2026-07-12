import { useEffect, useState } from 'react';
import { Loader2, ShoppingBag, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { trackProductClick } from '@/lib/trackClick';
import { useLeadIdentity } from '@/hooks/useLeadIdentity';
import { useDiscount } from '@/hooks/useDiscount';

interface BuyNowButtonProps {
  productName: string;
  productId?: string | number;
  amount: number | string;
  className?: string;
  children?: React.ReactNode;
}

const BuyNowButton = ({
  productName,
  productId,
  amount,
  className,
  children,
}: BuyNowButtonProps) => {
  const { toast } = useToast();
  const lead = useLeadIdentity();
  const { discount, applyTo } = useDiscount();
  const numericAmount = typeof amount === 'number' ? amount : Number(amount);
  const chargedAmount = Number.isFinite(numericAmount) ? applyTo(numericAmount) : numericAmount;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstname: '', email: '', phone: '' });

  // Prefill from soft identity when dialog opens.
  useEffect(() => {
    if (!open) return;
    if (lead.phone && !form.phone) {
      setForm((f) => ({ ...f, phone: lead.phone as string, firstname: f.firstname || lead.name || '' }));
    }
    // Suppress lead-capture popup while this dialog is open.
    document.body.dataset.checkoutOpen = '1';
    return () => { delete document.body.dataset.checkoutOpen; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lead.phone]);


  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = typeof amount === 'number' ? amount.toFixed(2) : String(amount);
    if (!/^\d+(\.\d{1,2})?$/.test(amt) || Number(amt) <= 0) {
      toast({ title: 'Price unavailable', description: 'Please contact us on WhatsApp for this product.', variant: 'destructive' });
      return;
    }
    if (!form.firstname.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !/^\d{10}$/.test(form.phone)) {
      toast({ title: 'Check your details', description: 'Enter name, valid email and 10-digit phone.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      if (productId !== undefined) trackProductClick({ id: productId, name: productName });
      const { data, error } = await supabase.functions.invoke('paypur-init', {
        body: {
          amount: amt,
          productinfo: productName,
          firstname: form.firstname.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        },
      });
      if (error || !data?.ok || !data?.pay_url) {
        throw new Error(data?.error || error?.message || 'Payment init failed');
      }
      window.location.href = data.pay_url;
    } catch (err: any) {
      toast({ title: 'Could not start payment', description: err.message, variant: 'destructive' });
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={className}
      >
        {children ?? (
          <>
            <ShoppingBag className="w-4 h-4" />
            Buy Now
          </>
        )}
      </button>

      <Dialog open={open} onOpenChange={(v) => !loading && setOpen(v)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">
              <span className="text-primary">Checkout</span> via UPI
            </DialogTitle>
            <DialogDescription>
              {productName} — ₹{chargedAmount.toLocaleString?.() ?? chargedAmount}
              {discount && Number.isFinite(numericAmount) && numericAmount !== chargedAmount && (
                <span className="ml-2 text-xs text-muted-foreground line-through">₹{numericAmount.toLocaleString()}</span>
              )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onPay} className="space-y-4">
            <div>
              <Label htmlFor="bn-name">Full Name</Label>
              <Input
                id="bn-name"
                value={form.firstname}
                onChange={(e) => setForm((f) => ({ ...f, firstname: e.target.value }))}
                placeholder="John Doe"
                maxLength={80}
                required
              />
            </div>
            <div>
              <Label htmlFor="bn-email">Email</Label>
              <Input
                id="bn-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                maxLength={120}
                required
              />
            </div>
            <div>
              <Label htmlFor="bn-phone">Phone (10 digits)</Label>
              <Input
                id="bn-phone"
                inputMode="numeric"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                placeholder="9999999999"
                required
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Secure UPI payment via Paypur. After payment you'll be redirected to WhatsApp to receive your activation.
            </p>
            {discount && (
              <div className="text-xs text-primary bg-primary/10 border border-primary/20 rounded-md px-3 py-2 text-center">
                🎉 {discount.pct}% OFF ({discount.code}) applied
              </div>
            )}
            <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-primary text-background hover:opacity-90">
              {loading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Starting…</>
              ) : (
                <>Pay ₹{chargedAmount.toLocaleString?.() ?? chargedAmount}</>
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BuyNowButton;
