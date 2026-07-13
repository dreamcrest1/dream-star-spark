import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ExternalLink, Clock, Zap } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import ProductImage from '@/components/ProductImage';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { aiTools as _staticAiTools } from '@/data/aiTools';
import { guessLogo } from '@/lib/guessLogo';
import BuyNowButton from '@/components/BuyNowButton';
import PriceTag from '@/components/PriceTag';
import { useAiToolsLive } from '@/hooks/useAiToolsLive';

const AiTools = () => {
  const [q, setQ] = useState('');
  const [validity, setValidity] = useState<string>('all');
  const { tools: aiTools } = useAiToolsLive();

  const validityOptions = useMemo(() => {
    const set = new Set(aiTools.map((t) => t.validity).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [aiTools]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return aiTools.filter((t) => {
      const matchQ = !term || t.name.toLowerCase().includes(term);
      const matchV = validity === 'all' || t.validity === validity;
      return matchQ && matchV;
    });
  }, [q, validity, aiTools]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SEO
        title="AI Tools Subscriptions – Dreamstar Solution"
        description="Premium AI tools at unbeatable prices: ChatGPT, Claude, Perplexity, ElevenLabs, Lovable, Cursor, Adobe, Canva, and 100+ more."
      />
      <Navbar />

      <main className="pt-32 pb-20 px-4 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
            AI{' '}
            TOOLS
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto font-body">
            {aiTools.length}+ premium AI tools and SaaS subscriptions at insane prices. Activated on
            your email — start using in minutes.
          </p>
        </motion.div>

        {/* Filters */}
        <div className="glass-card rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-3 border border-border/50">
          <div className="flex-1 flex items-center gap-2 px-3 rounded-lg bg-background/50 border border-border">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tools (ChatGPT, Claude, Cursor...)"
              className="border-0 bg-transparent focus-visible:ring-0"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {validityOptions.map((v) => (
              <Button
                key={v}
                size="sm"
                variant={validity === v ? 'default' : 'outline'}
                onClick={() => setValidity(v)}
                className="text-xs"
              >
                {v === 'all' ? 'All Durations' : v}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.02, 0.4) }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/60 transition-all group flex flex-col"
            >
              <Link to={`/ai-tools/${tool.id}`} className="block">
                <div className="aspect-square bg-deep-purple/40 relative overflow-hidden">
                  <ProductImage
                    src={guessLogo(tool.name, tool.image)}
                    name={tool.name}
                    className="w-full h-full transition-transform group-hover:scale-105"
                  />
                  {tool.validity && (
                    <Badge className="absolute top-2 right-2 bg-primary/90 text-background border-0">
                      <Clock className="w-3 h-3 mr-1" />
                      {tool.validity}
                    </Badge>
                  )}
                </div>
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <Link to={`/ai-tools/${tool.id}`}>
                  <h3 className="font-display font-bold text-sm mb-2 line-clamp-2 min-h-[2.5rem] hover:text-primary transition-colors">
                    {tool.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                  <Zap className="w-3 h-3 text-primary" />
                  <span className="line-clamp-1">{tool.activation}</span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div className="font-display font-bold text-lg text-primary">
                    {tool.price ? (
                      <PriceTag amount={Number(tool.price)} size="md" />
                    ) : 'Contact'}
                  </div>
                  {tool.price ? (
                    <BuyNowButton
                      productId={tool.id}
                      productName={tool.name}
                      amount={Number(tool.price)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-primary to-primary text-background text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                    >
                      Buy
                      <ExternalLink className="w-3 h-3" />
                    </BuyNowButton>
                  ) : (
                    <a
                      href="https://wa.me/919991483279"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/50 text-primary text-xs font-bold uppercase tracking-wider hover:bg-primary/10 transition-colors"
                    >
                      Enquire
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No tools match your search.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AiTools;
