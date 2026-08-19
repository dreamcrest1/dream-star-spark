import { useEffect, useMemo } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SEO from '@/components/SEO';
import ProductCard from '@/components/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import { seoCategories, findSeoCategory } from '@/lib/seoCategories';
import { productPath } from '@/lib/productSlug';
import { SITE_URL } from '@/lib/siteUrl';

const CategoryLanding = ({ slugProp }: { slugProp?: string }) => {
  const params = useParams<{ slug: string }>();
  const slug = slugProp || params.slug;
  const cat = findSeoCategory(slug);
  const { products } = useProducts();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  const items = useMemo(
    () => (cat ? products.filter((p) => p.category === cat.category) : []),
    [products, cat]
  );

  if (!cat) return <Navigate to="/products" replace />;

  const url = `${SITE_URL}/${cat.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_URL}/products` },
        { '@type': 'ListItem', position: 3, name: cat.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: cat.h1,
      numberOfItems: items.length,
      itemListElement: items.slice(0, 30).map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        url: `${SITE_URL}${productPath(p)}`,
      })),
    },
  ];

  return (
    <div className="min-h-screen relative">
      <SEO
        title={cat.title}
        description={cat.description}
        keywords={cat.keywords}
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
              <li><Link to="/products" className="hover:text-foreground transition-colors">Products</Link></li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{cat.name}</li>
            </ol>
          </nav>

          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mb-10"
          >
            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
              {cat.h1}
            </h1>
            {cat.intro.map((p) => (
              <p key={p.slice(0, 24)} className="font-body text-sm md:text-base text-muted-foreground mb-3">
                {p}
              </p>
            ))}
            <p className="text-sm text-muted-foreground">
              Delivery, validity and replacement terms are listed in our{' '}
              <Link to="/terms" className="text-primary hover:underline">terms &amp; refund policy</Link>. Questions before
              you buy? <Link to="/contact" className="text-primary hover:underline">Contact support</Link>.
            </p>
          </motion.header>

          <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-5">
            {items.length} {cat.name} plans available
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {items.length === 0 && (
            <p className="text-muted-foreground">
              Nothing listed in this category right now —{' '}
              <Link to="/products" className="text-primary hover:underline">browse all products</Link>.
            </p>
          )}

          {/* Internal linking to sibling categories */}
          <section className="mt-16 pt-10 border-t border-border">
            <h2 className="font-display text-xl font-bold text-foreground mb-5">Other categories</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {seoCategories
                .filter((c) => c.slug !== cat.slug)
                .map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={`/${c.slug}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground hover:border-primary/50 transition-colors"
                    >
                      {c.name}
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

export default CategoryLanding;
