import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SEO from '@/components/SEO';
import ProductCard from '@/components/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import { SITE_URL } from '@/lib/siteUrl';
import { altPages, dreamstarCommitments } from '@/lib/altPages';

const GROUP_BUY_CATEGORIES = ['SEO', 'AI Tools', 'Writing Tools', 'Lead Generation'];

const faqs = [
  {
    q: 'What is a group buy subscription?',
    a: 'A group buy is a shared subscription: one paid workspace or seat on a premium tool is used by several members, and the cost is split. You get the tool’s functionality at a fraction of the direct price, in exchange for sharing quotas and, on some platforms, project space with other users.',
  },
  {
    q: 'Is group buy safe to use?',
    a: 'It is safe in the sense that you are using the genuine tool, not a cracked copy — but it has real limits. Shared logins can be reset by the platform, credits are pooled, and confidential client data does not belong in a shared workspace. Use group buy for research, drafting and analysis; use a private plan when the data is sensitive. We state which plans are shared and which are private on every listing.',
  },
  {
    q: 'How is group buy different from a private account?',
    a: 'A private plan is activated on your own email address: your login, your saved projects, your quota. A group-buy plan is access to a workspace we maintain, shared with other members and priced far lower. Both are listed on this site and the type is written on the product page.',
  },
  {
    q: 'How do I pay, and how fast is delivery?',
    a: 'Payment is over UPI through our gateway. Orders are processed manually and access details are typically sent within a few minutes during support hours (Mon–Sun, 9 AM – 9 PM IST), to the email you enter at checkout.',
  },
  {
    q: 'What if the tool stops working during my plan?',
    a: 'Message us on WhatsApp with your order email and the exact error. If access fails inside the stated validity, the replacement policy on our terms page applies. Platform-side policy changes can end a shared plan early; when that happens we replace or substitute rather than leaving it broken.',
  },
  {
    q: 'Do you sell cracked or "premium unlocked" versions?',
    a: 'No. Everything here is a genuine subscription, seat or licence key. We do not supply cracked software, modified installers, activation bypasses or APK mods, and we are not an official partner of any brand we resell.',
  },
];

const GroupBuyTools = () => {
  const { products } = useProducts();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const items = useMemo(
    () => products.filter((p) => GROUP_BUY_CATEGORIES.includes(p.category)).slice(0, 24),
    [products]
  );

  const url = `${SITE_URL}/group-buy-tools`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Group buy tools', item: url },
    ],
  };

  return (
    <div className="min-h-screen relative">
      <SEO
        title="Group Buy Tools India — SEO & AI Tool Access | Dreamstar"
        description="Group buy tools in India: SEO, AI and writing tool access at shared prices. Shared vs private stated per plan, UPI payment, WhatsApp support, written replacement policy."
        keywords="group buy tools, group buy tools india, group buy seo tools, group buy ai tools, cheap group buy service, trusted group buy sites india, group buy panel, group buy tools with upi payment"
        canonical={url}
        jsonLd={jsonLd}
      />
      <Navbar />

      <main className="relative z-10 pt-24 pb-32 md:pb-24">
        <div className="container mx-auto px-4">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-foreground transition-colors">Home</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">Group buy tools</li>
            </ol>
          </nav>

          <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mb-12">
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
              Group Buy Tools in India
            </h1>
            <p className="font-body text-muted-foreground mb-3">
              Premium SEO, AI and writing platforms cost more per month than most Indian freelancers and small agencies
              bill for an entire project. Group buy solves that by splitting one paid workspace between several members —
              you get the real tool at a fraction of list price, and you share the quota that comes with it.
            </p>
            <p className="font-body text-muted-foreground mb-3">
              This page collects every plan we run on that model, along with an honest account of what shared access can
              and cannot do. Group buy is genuinely good value for keyword research, content drafting, competitor
              analysis and prospecting. It is the wrong choice for confidential client data or for work that depends on
              a private project archive — and we would rather tell you that here than after you have paid.
            </p>
            <p className="font-body text-muted-foreground">
              Payment is over UPI, delivery is manual and typically completed within minutes during support hours, and
              our replacement terms are published in advance on the{' '}
              <Link to="/terms" className="text-primary hover:underline">terms page</Link>.
            </p>
          </motion.header>

          <section className="mb-14">
            <h2 className="font-display text-2xl font-bold text-foreground mb-5">How we run group buy</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dreamstarCommitments.map((c) => (
                <div key={c.title} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-display text-sm font-bold text-foreground mb-2">{c.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-14">
            <h2 className="font-display text-2xl font-bold text-foreground mb-5">Available group buy plans</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Looking for something specific? Browse{' '}
              <Link to="/seo-tools" className="text-primary hover:underline">SEO tools</Link>,{' '}
              <Link to="/ai-tools" className="text-primary hover:underline">AI tools</Link>,{' '}
              <Link to="/writing-tools" className="text-primary hover:underline">writing tools</Link> or{' '}
              <Link to="/lead-generation" className="text-primary hover:underline">lead generation tools</Link>.
            </p>
          </section>

          <section className="mb-14 max-w-3xl" aria-labelledby="gb-faq">
            <h2 id="gb-faq" className="font-display text-2xl font-bold text-foreground mb-6">
              Group buy questions, answered straight
            </h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {faqs.map((f) => (
                <details key={f.q} className="group p-4">
                  <summary className="cursor-pointer list-none font-display text-sm md:text-base font-semibold text-foreground flex items-center justify-between gap-4">
                    {f.q}
                    <span aria-hidden className="text-muted-foreground group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 font-body text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="pt-8 border-t border-border">
            <h2 className="font-display text-xl font-bold text-foreground mb-5">Comparing providers?</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {altPages.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/${p.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground hover:border-primary/50 transition-colors"
                  >
                    {p.competitor} alternative
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default GroupBuyTools;
