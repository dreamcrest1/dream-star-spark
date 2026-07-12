import { useMemo } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Clock, Zap, Shield, CheckCircle, Sparkles, Tag, MessageCircle,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import ProductImage from '@/components/ProductImage';
import BuyNowButton from '@/components/BuyNowButton';
import AddToCartButton from '@/components/AddToCartButton';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { aiTools } from '@/data/aiTools';
import { guessLogo } from '@/lib/guessLogo';
import { generateToolContent } from '@/lib/aiToolContent';
import { parsePlan } from '@/lib/parseDuration';

const WHATSAPP = 'https://wa.me/919991483279';

const AiToolDetail = () => {
  const { id } = useParams<{ id: string }>();
  const tool = useMemo(() => aiTools.find((t) => String(t.id) === id), [id]);

  if (!tool) return <Navigate to="/ai-tools" replace />;

  const content = generateToolContent(tool);
  const priceNum = Number(tool.price);
  const hasPrice = !!tool.price && !Number.isNaN(priceNum) && priceNum > 0;

  // Related — same category by name match heuristic
  const related = aiTools
    .filter((t) => t.id !== tool.id && t.name.split(' ')[0] === tool.name.split(' ')[0])
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SEO
        title={`${tool.name} – Buy ${tool.validity} Subscription at ₹${tool.price || 'Best Price'}`}
        description={`${content.tagline} Get ${tool.name} (${tool.validity}) at ₹${tool.price || 'unbeatable price'} from Dreamstar Solution. ${tool.activation}.`}
      />
      <Navbar />

      <main className="pt-28 pb-20 px-4 max-w-7xl mx-auto">
        <Link
          to="/ai-tools"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-neon-cyan transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to AI Tools
        </Link>

        <div className="grid lg:grid-cols-2 gap-10 mb-16">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative"
          >
            <div className="aspect-square rounded-3xl overflow-hidden glass-card border border-border/50">
              <ProductImage
                src={guessLogo(tool.name, tool.image)}
                name={tool.name}
                className="w-full h-full"
                loading="eager"
              />
            </div>
            <div className="absolute inset-0 rounded-3xl pointer-events-none shadow-[0_0_60px_-15px_hsl(var(--neon-pink)/0.4)]" />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className="bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40">
                <Tag className="w-3 h-3 mr-1" /> {content.category}
              </Badge>
              {tool.validity && (
                <Badge className="bg-neon-pink/20 text-neon-pink border border-neon-pink/40">
                  <Clock className="w-3 h-3 mr-1" /> {tool.validity}
                </Badge>
              )}
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold mb-3 leading-tight">
              {tool.name}
            </h1>
            <p className="text-muted-foreground font-body mb-6">{content.tagline}</p>

            <div className="flex items-baseline gap-3 mb-6">
              {hasPrice ? (
                <>
                  <span className="font-display text-4xl font-bold text-neon-pink">
                    ₹{priceNum.toLocaleString()}
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    ₹{Math.round(priceNum * 2.5).toLocaleString()}
                  </span>
                  <Badge className="bg-gradient-to-r from-neon-pink to-neon-purple text-white border-0">
                    60% OFF
                  </Badge>
                </>
              ) : (
                <span className="font-display text-2xl font-bold text-neon-cyan">
                  Contact for Price
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Zap className="w-4 h-4 text-neon-pink" />
              <span>{tool.activation}</span>
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              {hasPrice ? (
                <BuyNowButton
                  productId={tool.id}
                  productName={tool.name}
                  amount={priceNum}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan rounded-xl font-display font-bold text-base uppercase tracking-wider text-white shadow-lg shadow-neon-pink/30 hover:shadow-xl hover:shadow-neon-pink/40 transition-shadow"
                >
                  <Sparkles className="w-5 h-5" />
                  Buy Now — ₹{priceNum.toLocaleString()}
                </BuyNowButton>
              ) : (
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-neon-cyan to-neon-pink rounded-xl font-display font-bold text-base uppercase tracking-wider text-background"
                >
                  <MessageCircle className="w-5 h-5" />
                  Get Quote on WhatsApp
                </a>
              )}
              {hasPrice && (() => {
                const plan = parsePlan(tool.name + ' ' + (tool.validity || ''), content.category);
                return (
                  <AddToCartButton
                    id={tool.id}
                    kind="ai-tool"
                    name={tool.name}
                    price={priceNum}
                    image={guessLogo(tool.name, tool.image)}
                    durationValue={plan.durationValue}
                    durationUnit={plan.durationUnit}
                    planType={plan.planType}
                  />
                );
              })()}
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan font-display font-bold uppercase tracking-wider text-sm hover:bg-neon-cyan/20 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Ask Question
              </a>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Shield, label: 'Genuine Subscription' },
                { icon: Zap, label: 'Fast Activation' },
                { icon: CheckCircle, label: 'Replacement Warranty' },
                { icon: MessageCircle, label: '24×7 WhatsApp Support' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 p-3 rounded-xl bg-card/50 border border-border/50"
                >
                  <Icon className="w-4 h-4 text-neon-cyan" />
                  <span className="text-xs font-body">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Features */}
        <section className="mb-16">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">
            What's <span className="text-neon-pink neon-text">Included</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.features.map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-4 rounded-xl glass-card border border-border/50"
              >
                <CheckCircle className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                <span className="text-sm font-body">{f}</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How it works + What you get */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <section>
            <h2 className="font-display text-2xl font-bold mb-5">
              How It <span className="text-neon-cyan neon-text-cyan">Works</span>
            </h2>
            <ol className="space-y-4">
              {content.howItWorks.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-neon-pink to-neon-purple text-white font-display font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <p className="text-sm font-body text-muted-foreground pt-1">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold mb-5">
              What You <span className="text-neon-pink neon-text">Get</span>
            </h2>
            <ul className="space-y-3">
              {content.whatYouGet.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 p-3 rounded-lg bg-card/30 border border-border/30"
                >
                  <Sparkles className="w-4 h-4 text-neon-cyan flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-body">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* FAQs */}
        <section className="mb-16">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">
            Frequently Asked <span className="text-neon-cyan neon-text-cyan">Questions</span>
          </h2>
          <Accordion type="single" collapsible className="glass-card rounded-2xl border border-border/50 px-6">
            {content.faqs.map((faq, i) => (
              <AccordionItem key={i} value={`f${i}`} className="border-border/40">
                <AccordionTrigger className="font-display text-left hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground font-body">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-6">
              Related <span className="text-neon-pink neon-text">Plans</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/ai-tools/${r.id}`}
                  className="glass-card rounded-xl overflow-hidden border border-border/50 hover:border-neon-pink/60 transition-colors group"
                >
                  <div className="aspect-square bg-deep-purple/40">
                    <ProductImage
                      src={guessLogo(r.name, r.image)}
                      name={r.name}
                      className="w-full h-full group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-display text-xs font-bold line-clamp-2 mb-1">{r.name}</h3>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{r.validity}</span>
                      <span className="text-neon-pink font-bold">
                        {r.price ? `₹${r.price}` : '—'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AiToolDetail;
