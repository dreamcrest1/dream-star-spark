import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Loader2, LogIn, UserPlus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';

const Auth = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [busy, setBusy] = useState(false);

  const [login, setLogin] = useState({ email: '', password: '' });
  const [signup, setSignup] = useState({ full_name: '', email: '', phone: '', password: '' });

  useEffect(() => {
    // Handle reset-password links that land here
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (hash.get('type') === 'recovery') navigate('/reset-password', { replace: true });
  }, [navigate]);

  if (!loading && user) return <Navigate to="/my-orders" replace />;

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(login);
    setBusy(false);
    if (error) return toast({ title: 'Login failed', description: error.message, variant: 'destructive' });
    toast({ title: 'Welcome back!' });
    navigate('/my-orders');
  };

  const onSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signup.password.length < 6) return toast({ title: 'Password too short', description: 'Use at least 6 characters.', variant: 'destructive' });
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: signup.email,
      password: signup.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { full_name: signup.full_name, phone: signup.phone },
      },
    });
    setBusy(false);
    if (error) return toast({ title: 'Sign-up failed', description: error.message, variant: 'destructive' });
    toast({ title: 'Account created', description: 'Check your email to confirm, then log in.' });
    setTab('login');
  };

  const onForgot = async () => {
    if (!/^\S+@\S+\.\S+$/.test(login.email)) return toast({ title: 'Enter your email first', variant: 'destructive' });
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(login.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return toast({ title: 'Could not send reset email', description: error.message, variant: 'destructive' });
    toast({ title: 'Reset email sent', description: 'Check your inbox for the reset link.' });
  };

  return (
    <div className="min-h-screen relative">
      <SEO title="Sign In or Create Account" description="Access your Dreamstar Solution account." noindex />
      <Navbar />
      <main className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-md mx-auto glass-card rounded-3xl border border-neon-cyan/30 p-8">
          <h1 className="font-display text-3xl font-bold mb-6 text-center">
            <span className="text-neon-pink neon-text">Dream</span>
            <span className="text-neon-cyan neon-text-cyan">Star</span> Account
          </h1>

          <Tabs value={tab} onValueChange={(v) => setTab(v as 'login' | 'signup')}>
            <TabsList className="grid grid-cols-2 w-full mb-6">
              <TabsTrigger value="login"><LogIn className="w-4 h-4 mr-1" /> Login</TabsTrigger>
              <TabsTrigger value="signup"><UserPlus className="w-4 h-4 mr-1" /> Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={onLogin} className="space-y-4">
                <div>
                  <Label htmlFor="li-email">Email</Label>
                  <Input id="li-email" type="email" value={login.email} onChange={(e) => setLogin((f) => ({ ...f, email: e.target.value }))} required />
                </div>
                <div>
                  <Label htmlFor="li-pw">Password</Label>
                  <Input id="li-pw" type="password" value={login.password} onChange={(e) => setLogin((f) => ({ ...f, password: e.target.value }))} required />
                </div>
                <Button type="submit" disabled={busy} className="w-full bg-gradient-to-r from-neon-pink to-neon-cyan text-background">
                  {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Log In
                </Button>
                <button type="button" onClick={onForgot} className="text-xs text-neon-cyan hover:underline block mx-auto">
                  Forgot password?
                </button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={onSignup} className="space-y-4">
                <div>
                  <Label htmlFor="su-name">Full Name</Label>
                  <Input id="su-name" value={signup.full_name} onChange={(e) => setSignup((f) => ({ ...f, full_name: e.target.value }))} required />
                </div>
                <div>
                  <Label htmlFor="su-email">Email</Label>
                  <Input id="su-email" type="email" value={signup.email} onChange={(e) => setSignup((f) => ({ ...f, email: e.target.value }))} required />
                </div>
                <div>
                  <Label htmlFor="su-phone">Phone (10 digits)</Label>
                  <Input id="su-phone" inputMode="numeric" value={signup.phone} onChange={(e) => setSignup((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))} required />
                </div>
                <div>
                  <Label htmlFor="su-pw">Password (min 6 chars)</Label>
                  <Input id="su-pw" type="password" value={signup.password} onChange={(e) => setSignup((f) => ({ ...f, password: e.target.value }))} required />
                </div>
                <Button type="submit" disabled={busy} className="w-full bg-gradient-to-r from-neon-pink to-neon-cyan text-background">
                  {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-center text-xs text-muted-foreground mt-6">
            <Link to="/" className="hover:text-neon-pink">← Back to home</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Auth;
