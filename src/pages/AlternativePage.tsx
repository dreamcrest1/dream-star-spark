import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SEO from '@/components/SEO';
import { SITE_URL } from '@/lib/siteUrl';
import { findAltPage, dreamstarCommitments, altPages } from '@/lib/altPages';

const AlternativePage = ({ slugProp }: { slugProp?: string }) => {
  const params = useParams<{ slug: string }>();
  const page = findAltPage(slugProp || params.slug);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slugProp]);

  if (!page) return <Navigate to="/products" replace />;

  const url = `${SITE_URL}/${page.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Group buy tools', item: `${SITE_URL}/group-buy-tools` },
      { '@type': 'ListItem', position: 3, name: `${page.competitor} alternative`, item: url },
    ],
  };

  return (
    <div className="min-h-screen relative">
      <SEO title={page.title} description={page.description} canonical={url} jsonLd={jsonLd} />
      <Navbar />

      <main className="relative z-10 pt-24 pb-32 md:pb-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-foreground transition-colors">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link to="/group-buy-tools" className="hover:text-foreground transition-colors">Group buy tools</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{page.competitor} alternative</li>
            </ol>
          </nav>

          <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">{page.h1}</h1>
            <p className="font-body text-base text-muted-foreground">{page.lead}</p>
            <p className="font-body text-sm text-muted-foreground mt-3">
              Note on fairness: we do not publish {page.competitor}&rsquo;s prices, tool counts or uptime here. Those change
              often and we cannot verify them from the outside — check their site directly. What follows is what to compare,
              and what we commit to in writing.
            </p>
          </motion.header>

          <section className="mb-12">
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">
              Why people search for a {page.competitor} alternative
            </h2>
            <ul className="space-y-2">
              {page.whyLooking.map((w) => (
                <li key={w} className="flex gap-3 text-sm text-muted-foreground">
                  <span aria-hidden className="text-primary">•</span>
                  {w}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              None of these are unique to one provider — they are the standard failure modes of shared subscription access.
              A good provider reduces them and tells you the limits upfront; nobody eliminates them entirely.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-display text-2xl font-bold text-foreground mb-5">How Dreamstar Solution works</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {dreamstarCommitments.map((c) => (
                <div key={c.title} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-display text-sm font-bold text-foreground mb-2 flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    {c.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Checklist before you pay anyone</h2>
            <ol className="space-y-3 text-sm text-muted-foreground list-decimal pl-5">
              <li>Does the listing say whether access is private or shared? If not, ask before paying.</li>
              <li>Is the validity period stated, and does it start at delivery or at purchase?</li>
              <li>Is there a written replacement rule, and where is it published?</li>
              <li>Can you reach a human before you buy? Test it with one question.</li>
              <li>Does the payment leave a record in your bank statement?</li>
              <li>Does the seller claim official partnership with the brands? Resellers are not partners — that claim is a red flag.</li>
            </ol>
          </section>

          <section className="mb-12">
            <h2 className="font-display text-2xl font-bold text-foreground mb-5">Start with these categories</h2>
            <ul className="grid sm:grid-cols-3 gap-3">
              {page.focusCategories.map((c) => (
                <li key={c.href}>
                  <Link
                    to={c.href}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground hover:border-primary/50 transition-colors"
                  >
                    {c.label}
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="pt-8 border-t border-border">
            <h2 className="font-display text-xl font-bold text-foreground mb-4">Other comparisons</h2>
            <ul className="flex flex-wrap gap-3">
              {altPages
                .filter((p) => p.slug !== page.slug)
                .map((p) => (
                  <li key={p.slug}>
                    <Link to={`/${p.slug}`} className="text-sm text-primary hover:underline">
                      {p.competitor} alternative
                    </Link>
                  </li>
                ))}
              <li>
                <Link to="/group-buy-tools" className="text-sm text-primary hover:underline">
                  What is group buy?
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default AlternativePage;
