import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, KeyRound } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const ResetPassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast({ title: 'Password too short', variant: 'destructive' });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast({ title: 'Reset failed', description: error.message, variant: 'destructive' });
    toast({ title: 'Password updated', description: 'You can now use your new password.' });
    navigate('/auth');
  };

  return (
    <div className="min-h-screen relative">
      <SEO title="Reset Password" description="Set a new password for your account." noindex />
      <Navbar />
      <main className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-md mx-auto glass-card rounded-3xl border border-neon-cyan/30 p-8">
          <div className="w-14 h-14 mx-auto rounded-full bg-neon-cyan/15 border border-neon-cyan/50 flex items-center justify-center mb-4">
            <KeyRound className="w-6 h-6 text-neon-cyan" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-6 text-center">Reset Password</h1>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="rp-pw">New Password</Label>
              <Input id="rp-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" disabled={busy} className="w-full bg-gradient-to-r from-neon-pink to-neon-cyan text-background">
              {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Update Password
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ResetPassword;
