import { useParams, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Shield, Clock, Zap, Star, CheckCircle } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import ProductImage from '@/components/ProductImage';
import { trackProductClick } from '@/lib/trackClick';
import BuyNowButton from '@/components/BuyNowButton';
import AddToCartButton from '@/components/AddToCartButton';
import PriceTag from '@/components/PriceTag';
import { SITE_URL } from '@/lib/siteUrl';
import { buildProductSeo, categoryLandingPath, brandOf } from '@/lib/productSeo';
import { productPath, findProductByParam } from '@/lib/productSlug';
import { getEditorial, fillTokens } from '@/lib/productEditorial';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { products, loading } = useProducts();
  const product = findProductByParam(products, id);


  // Scroll to top when component mounts or id changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading && !product) {
    return (
      <div className="min-h-screen relative">
        <Navbar />
        <main className="relative z-10 pt-24 pb-32 md:pb-24">
          <div className="container mx-auto px-4 grid gap-8 md:grid-cols-2">
            <div className="aspect-square rounded-xl bg-muted animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 rounded bg-muted animate-pulse" />
              <div className="h-5 w-1/3 rounded bg-muted animate-pulse" />
              <div className="h-24 w-full rounded bg-muted animate-pulse" />
              <div className="h-11 w-full rounded bg-muted animate-pulse" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {

    return (
      <div className="min-h-screen relative">
        <SEO title="Product Not Found" description="The product you are looking for does not exist." noindex />
        <Navbar />
        <main className="relative z-10 pt-24 pb-32 md:pb-24 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold text-foreground mb-4">Product Not Found</h1>
            <Link to="/products">
              <Button className="bg-primary">Back to Products</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const discount = product.salePrice 
    ? Math.round(((product.regularPrice - product.salePrice) / product.regularPrice) * 100) 
    : 0;

  const editorial = getEditorial(product.id);
  const curatedRelated = (editorial?.related || [])
    .map((rid) => products.find((p) => p.id === rid))
    .filter((p): p is typeof product => !!p && p.id !== product.id);
  const relatedProducts = [
    ...curatedRelated,
    ...products.filter(
      (p) => p.category === product.category && p.id !== product.id && !curatedRelated.some((c) => c.id === p.id),
    ),
  ].slice(0, 4);

  const features = [
    { icon: Shield, text: 'Replacement support' },
    { icon: Clock, text: 'Delivery in ~10 min' },
    { icon: Zap, text: 'Genuine paid access' },
    { icon: Star, text: 'WhatsApp help 9AM-9PM' },
  ];


  const productUrl = `${SITE_URL}${productPath(product)}`;
  const generated = buildProductSeo(product);
  const landing = categoryLandingPath(product.category);

  const seo = {
    title: editorial ? fillTokens(editorial.title, product) : generated.title,
    description: editorial ? fillTokens(editorial.meta, product) : generated.description,
    keywords: editorial ? editorial.keywords : generated.keywords,
    h1: editorial ? editorial.h1 : generated.h1,
    subheading: editorial ? editorial.card : generated.subheading,
    faqs: editorial ? editorial.faqs : generated.faqs,
  };
  const bodyParagraphs = editorial
    ? editorial.body.map((t) => fillTokens(t, product))
    : [product.description];
  const highlightFeatures = editorial?.features ?? [];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: seo.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_URL}/products` },
      { '@type': 'ListItem', position: 3, name: product.category, item: `${SITE_URL}${landing}` },
      { '@type': 'ListItem', position: 4, name: product.name, item: productUrl },
    ],
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: editorial ? fillTokens(editorial.meta, product) : product.description,
    image: product.image,
    category: product.category,
    url: productUrl,
    brand: { '@type': 'Brand', name: 'Dreamstar Solution' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.salePrice ?? product.regularPrice,
      availability: 'https://schema.org/InStock',
      url: productUrl,
    },
  };

  return (
    <div className="min-h-screen relative">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        image={product.image}
        type="product"
        canonical={productUrl}
        jsonLd={[productJsonLd, breadcrumbJsonLd, faqJsonLd]}
      />
      <Navbar />

      <main className="relative z-10 pt-24 pb-32 md:pb-24">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8"
          >
            <Link 
              to="/products" 
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-body"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Products
            </Link>
          </motion.div>

          {/* Product Details */}
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              <div className="relative aspect-square rounded-2xl overflow-hidden glass-card border border-primary/30">
                {discount > 0 && (
                  <div className="absolute top-4 left-4 z-10 px-4 py-2 bg-gradient-to-r from-primary to-primary rounded-full">
                    <span className="font-display font-bold text-white">{discount}% OFF</span>
                  </div>
                )}
                <ProductImage
                  src={product.image}
                  name={product.name}
                  className="w-full h-full"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              </div>
              
              {/* Floating glow */}
              <motion.div
                className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/20 to-primary/20 blur-2xl -z-10"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Link
                to={landing}
                className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-display mb-4 hover:bg-primary/20 transition-colors"
              >
                {product.category}
              </Link>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                {seo.h1}
              </h1>

              <p className="font-body text-sm text-muted-foreground mb-4">{seo.subheading}</p>
              
              <div className="mb-6 space-y-4">
                {bodyParagraphs.map((para, i) => (
                  <p key={i} className="text-muted-foreground font-body text-base md:text-lg leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              {/* Price */}
              <div className="mb-8">
                <PriceTag
                  amount={product.salePrice ?? product.regularPrice}
                  original={product.salePrice ? product.regularPrice : undefined}
                  size="xl"
                />
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.text}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border"
                  >
                    <feature.icon className="w-5 h-5 text-primary" />
                    <span className="text-sm font-body text-foreground">{feature.text}</span>
                  </motion.div>
                ))}
              </div>

              {highlightFeatures.length > 0 && (
                <ul className="mb-8 grid gap-2 sm:grid-cols-2">
                  {highlightFeatures.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm font-body text-muted-foreground">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}


              {/* Buy Button */}
              <div className="flex flex-col sm:flex-row gap-3">
                <BuyNowButton
                  productId={product.id}
                  productName={product.name}
                  amount={product.salePrice ?? product.regularPrice}
                  className="flex-1 inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-primary via-primary to-primary rounded-xl font-display font-bold text-lg uppercase tracking-wider text-white shadow-lg shadow-neon-pink/30 hover:shadow-xl hover:shadow-neon-pink/40 transition-shadow"
                >
                  <ExternalLink className="w-5 h-5" />
                  {product.buttonText || 'Buy Now'}
                </BuyNowButton>
                <AddToCartButton
                  id={product.id}
                  kind="product"
                  name={product.name}
                  price={product.salePrice ?? product.regularPrice}
                  image={product.image}
                  durationValue={product.durationValue}
                  durationUnit={product.durationUnit}
                  planType={product.planType}
                />
              </div>

              {/* Trust Badges */}
              <div className="mt-6 flex flex-wrap gap-2">
                {['Secure UPI payment', 'Delivery in ~10 minutes', 'Replacement support'].map((badge) => (
                  <span key={badge} className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                    {badge}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Buyer FAQ — targets research-intent long-tail queries */}
          <section className="mb-16 max-w-3xl" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="font-display text-2xl font-bold text-foreground mb-6">
              {brandOf(product.name)} in India — common questions
            </h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {seo.faqs.map((f) => (
                <details key={f.q} className="group p-4">
                  <summary className="cursor-pointer list-none font-display text-sm md:text-base font-semibold text-foreground flex items-center justify-between gap-4">
                    {f.q}
                    <span aria-hidden className="text-muted-foreground group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 font-body text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Still unsure? <Link to="/contact" className="text-primary hover:underline">Ask us before you pay</Link> — read our{' '}
              <Link to="/terms" className="text-primary hover:underline">refund &amp; replacement policy</Link>, or browse more{' '}
              <Link to={landing} className="text-primary hover:underline">{product.category} plans</Link>.
            </p>
            <a
              href={`https://wa.me/919991483279?text=${encodeURIComponent(`Hi, I have a question about ${product.name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-primary/40 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              Ask on WhatsApp before you buy
            </a>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-8">
                Related <span className="text-primary">Products</span>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {relatedProducts.map((p, index) => (
                  <ProductCard key={p.id} product={p} index={index} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default ProductDetail;
