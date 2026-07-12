import { Link, useSearchParams } from 'react-router-dom';
import { XCircle, MessageCircle, RotateCcw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';

const WHATSAPP = '919991483279';

const PaymentFailure = () => {
  const [sp] = useSearchParams();
  const orderId = sp.get('order_id') || '';
  const msg = `Hi Dreamstar! ❌ My payment failed or was cancelled.%0A%0A*Order ID:* ${orderId || 'N/A'}%0A%0APlease help me complete the order.`;

  return (
    <div className="min-h-screen relative">
      <SEO title="Payment Failed" description="Payment was not completed." noindex />
      <Navbar />
      <main className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-lg mx-auto glass-card rounded-3xl border border-neon-pink/40 p-8 md:p-10 text-center shadow-[0_0_60px_-15px_hsl(var(--neon-pink)/0.4)]">
          <div className="w-20 h-20 mx-auto rounded-full bg-neon-pink/15 border border-neon-pink/50 flex items-center justify-center mb-5">
            <XCircle className="w-10 h-10 text-neon-pink" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">
            Payment <span className="text-neon-pink neon-text">Failed</span>
          </h1>
          <p className="text-muted-foreground font-body mb-6">
            Your payment could not be completed. Your cart is still saved — you can try again.
          </p>
          {orderId && (
            <p className="text-xs text-muted-foreground mb-4">
              Reference: <span className="font-mono">{orderId}</span>
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan font-display font-bold uppercase tracking-wider text-sm hover:bg-neon-cyan/20 transition-colors">
              <RotateCcw className="w-4 h-4" />
              Try Again
            </Link>
            <a href={`https://wa.me/${WHATSAPP}?text=${msg}`} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan text-background font-display font-bold uppercase tracking-wider text-sm">
              <MessageCircle className="w-4 h-4" />
              Get Help
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentFailure;
