import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onStarted?: () => void;
}

const CheckoutDialog = ({ open, onOpenChange, onStarted }: Props) => {
  const { items, subtotal, count } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstname: '', email: '', phone: '' });

  useEffect(() => {
    if (!open) return;
    // Prefill from auth user
    if (user?.email && !form.email) setForm((f) => ({ ...f, email: user.email || '' }));
    // Prefill from profile
    (async () => {
      if (!user) return;
      const { data } = await supabase.from('profiles').select('full_name, phone').eq('user_id', user.id).maybeSingle();
      if (data) {
        setForm((f) => ({
          firstname: f.firstname || data.full_name || '',
          email: f.email || user.email || '',
          phone: f.phone || data.phone || '',
        }));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user]);

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast({ title: 'Cart is empty', variant: 'destructive' });
      return;
    }
    if (!form.firstname.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !/^\d{10}$/.test(form.phone)) {
      toast({ title: 'Check your details', description: 'Name, valid email and 10-digit phone required.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('paypur-init', {
        body: {
          items: items.map(({ id, kind, name, price, qty, image, durationValue, durationUnit, planType }) => ({
            id, kind, name, price, qty, image, durationValue, durationUnit, planType,
          })),
          firstname: form.firstname.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          origin: window.location.origin,
        },
      });
      if (error || !data?.ok || !data?.pay_url) {
        throw new Error(data?.error || error?.message || 'Payment init failed');
      }
      onStarted?.();
      window.location.href = data.pay_url;
    } catch (err) {
      toast({ title: 'Could not start payment', description: (err as Error).message, variant: 'destructive' });
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !loading && onOpenChange(v)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">
            <span className="text-neon-pink">Checkout</span> via UPI
          </DialogTitle>
          <DialogDescription>
            {count} item{count === 1 ? '' : 's'} • Total ₹{subtotal.toLocaleString()}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onPay} className="space-y-4">
          <div>
            <Label htmlFor="co-name">Full Name</Label>
            <Input
              id="co-name"
              value={form.firstname}
              onChange={(e) => setForm((f) => ({ ...f, firstname: e.target.value }))}
              placeholder="John Doe"
              maxLength={80}
              required
            />
          </div>
          <div>
            <Label htmlFor="co-email">Email</Label>
            <Input
              id="co-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              maxLength={120}
              required
            />
          </div>
          <div>
            <Label htmlFor="co-phone">Phone (10 digits)</Label>
            <Input
              id="co-phone"
              inputMode="numeric"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
              placeholder="9999999999"
              required
            />
          </div>

          {!user && (
            <p className="text-xs text-muted-foreground">
              Buying as a guest.{' '}
              <a href="/auth" className="text-neon-cyan hover:underline">Create an account</a>{' '}
              after payment to track your orders.
            </p>
          )}

          <Button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-neon-pink to-neon-cyan text-background hover:opacity-90">
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Starting…</>
            ) : (
              <>Pay ₹{subtotal.toLocaleString()}</>
            )}
          </Button>

          <p className="text-[10px] text-center text-muted-foreground">
            Secure UPI payment via PayPur • You'll be redirected back after payment
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutDialog;
