import { useEffect, useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { promoteFirstAdmin, useAdminSession } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import SEO from '@/components/SEO';

// Fixed internal identity — the admin never types or sees an email.
const ADMIN_EMAIL = 'admin@dreamstarsolutions.local';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { session, isAdmin, loading, refresh } = useAdminSession();

  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && session && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [loading, session, isAdmin, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setSubmitting(true);
    try {
      // Try sign-in first.
      let { error } = await supabase.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password,
      });

      // If the admin account doesn't exist yet, create it with this password.
      if (error && /invalid login credentials/i.test(error.message)) {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: ADMIN_EMAIL,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (signUpErr) throw signUpErr;

        // In case email confirmation is required, sign in again explicitly.
        const { error: siErr } = await supabase.auth.signInWithPassword({
          email: ADMIN_EMAIL,
          password,
        });
        if (siErr) throw siErr;
        error = null;
      }
      if (error) throw error;

      // Claim admin role for the first account.
      await promoteFirstAdmin();
      await refresh();

      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user?.id;
      if (!uid) throw new Error('Session missing after sign-in');

      const { data: role } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', uid)
        .eq('role', 'admin')
        .maybeSingle();

      if (role) {
        toast({ title: 'Welcome back, admin' });
        navigate('/admin/dashboard', { replace: true });
      } else {
        toast({
          title: 'Not authorised',
          description: 'This password is not associated with an admin account.',
          variant: 'destructive',
        });
      }
    } catch (err) {
      toast({
        title: 'Sign-in failed',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const onSignOut = async () => {
    await supabase.auth.signOut();
    await refresh();
    toast({ title: 'Signed out' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <SEO title="Admin Login" description="Admin panel login for Dreamstar Solution." noindex />
      <Card className="w-full max-w-md p-8 glass-card border-primary/30">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary flex items-center justify-center">
            <Lock className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold text-center mb-2">Admin Panel</h1>
        <p className="text-center text-muted-foreground mb-6 text-sm">
          Enter the admin password to continue
        </p>

        {session && !isAdmin && !loading && (
          <div className="mb-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 mt-0.5" />
            <div>
              Signed in without admin access.{' '}
              <button type="button" onClick={onSignOut} className="underline">Sign out</button>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="pwd">Password</Label>
            <Input
              id="pwd"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
              minLength={6}
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-primary text-white"
            disabled={submitting || !password}
          >
            {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Sign in
          </Button>

          <Link
            to="/"
            className="mt-2 inline-flex items-center justify-center gap-1.5 w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to site
          </Link>
        </form>

        <p className="mt-4 text-[11px] text-center text-muted-foreground">
          First time? The password you enter now becomes the permanent admin password.
        </p>
      </Card>
    </div>
  );
};

export default AdminLogin;
