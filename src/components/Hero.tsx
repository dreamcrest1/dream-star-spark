import { lazy, Suspense } from 'react';
import { ArrowRight, ShieldCheck, Zap, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const ProductShowcase = lazy(() => import('@/components/ProductShowcase'));

const Hero = () => {
  const { settings } = useSiteSettings();
  const h = settings.hero || {};

  const headline =
    h.heading1 || h.heading2Pink || h.heading2Cyan
      ? `${h.heading1 || 'Premium digital'} ${h.heading2Pink || 'products'}${h.heading2Mid || ' at '}${h.heading2Cyan || 'fair'} ${h.heading3 || 'prices'}`
      : 'Premium digital products at fair prices';

  const subheading =
    h.subheading ||
    'Access top-tier AI tools, OTT subscriptions, and premium software — delivered instantly.';

  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 px-4">
      {/* very subtle radial vignette — the only background flourish */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 0%, hsl(var(--primary) / 0.10), transparent 70%)',
        }}
      />

      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card/60 text-xs font-medium text-muted-foreground mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            {h.badge || 'Trusted by 15,000+ customers in India'}
          </span>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05] max-w-4xl text-foreground">
            {headline}
          </h1>

          <p className="mt-5 max-w-2xl text-base sm:text-lg text-muted-foreground">
            {subheading}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <Link
              to={h.ctaPrimaryHref || '/products'}
              className="inline-flex items-center justify-center gap-2 min-h-11 px-6 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors shadow-glow-primary"
            >
              {h.ctaPrimary || 'Browse products'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={h.ctaSecondaryHref || '/categories'}
              className="inline-flex items-center justify-center min-h-11 px-6 rounded-lg border border-border text-foreground font-semibold text-sm hover:bg-secondary transition-colors"
            >
              {h.ctaSecondary || 'Explore categories'}
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-primary" /> Instant delivery</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-primary" /> 100% genuine</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary" /> 24/7 support</span>
          </div>
        </div>

        {/* Interactive product showcase */}
        <div className="mt-12 md:mt-16">
          <Suspense fallback={<div className="h-48 md:h-80" />}>
            <ProductShowcase />
          </Suspense>
        </div>
      </div>
    </section>
  );
};

export default Hero;
