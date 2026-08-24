import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bot, Video, Briefcase, Users, Palette, Tv, Globe, Code, Pencil, Search, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import SEO from '@/components/SEO';


const categories = [
  { 
    name: 'AI Tools', 
    description: 'ChatGPT, AI Writers, Image Generators & more',
    productCount: 32, 
    icon: Bot, 
    color: 'cyan',
    slug: 'ai-tools',
    gradient: 'from-cyan-500 to-blue-500'
  },
  { 
    name: 'Video Editing', 
    description: 'Professional video creation & editing tools',
    productCount: 18, 
    icon: Video, 
    color: 'pink',
    slug: 'video-editing',
    gradient: 'from-pink-500 to-rose-500'
  },
  { 
    name: 'Writing Tools', 
    description: 'Grammar checkers, paraphrasers & content tools',
    productCount: 15, 
    icon: Pencil, 
    color: 'purple',
    slug: 'writing-tools',
    gradient: 'from-purple-500 to-violet-500'
  },
  { 
    name: 'SEO Tools', 
    description: 'Keyword research, backlinks & SEO optimization',
    productCount: 12, 
    icon: Search, 
    color: 'orange',
    slug: 'seo',
    gradient: 'from-orange-500 to-amber-500'
  },
  { 
    name: 'Cloud Services', 
    description: 'Design assets, templates & cloud storage',
    productCount: 20, 
    icon: Palette, 
    color: 'pink',
    slug: 'digital-assets',
    gradient: 'from-fuchsia-500 to-pink-500'
  },
  { 
    name: 'Indian OTT', 
    description: 'Netflix, Prime Video, Hotstar & more',
    productCount: 24, 
    icon: Tv, 
    color: 'cyan',
    slug: 'indian-ott',
    gradient: 'from-teal-500 to-cyan-500'
  },
  { 
    name: 'International OTT', 
    description: 'HBO Max, Hulu, Paramount+ & more',
    productCount: 12, 
    icon: Globe, 
    color: 'purple',
    slug: 'international-ott',
    gradient: 'from-indigo-500 to-purple-500'
  },
  { 
    name: 'Software', 
    description: 'Adobe, Autodesk, Windows & productivity tools',
    productCount: 43, 
    icon: Code, 
    color: 'orange',
    slug: 'software',
    gradient: 'from-red-500 to-orange-500'
  },
  { 
    name: 'Lead Generation', 
    description: 'Find leads, manage clients & grow business',
    productCount: 6, 
    icon: Users, 
    color: 'cyan',
    slug: 'lead-gen',
    gradient: 'from-emerald-500 to-teal-500'
  },
];

const Categories = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen relative">
      <SEO
        title="All Categories – OTT, AI Tools, SEO, Software & More"
        description="Not sure what you need? Browse Dreamstar by category — streaming, AI writing, video editing, SEO, design and business tools — and compare plans side by side."
        keywords="OTT categories, AI tools category, premium software India, digital product categories"
      />
      <Navbar />
      
      <main className="relative z-10 pt-24 pb-32 md:pb-24">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10 md:mb-14"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card mb-5">
              <Palette className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Browse Categories
              </span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3">
              Explore Our Categories
            </h1>
            <p className="font-body text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Find exactly what you need from our curated collection of premium digital products.
            </p>
          </motion.div>

          {/* Categories Grid — mobile 2-col, tighter cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.3) }}
              >
                <Link to={`/products?category=${category.slug}`} className="block h-full">
                  <div className="group h-full rounded-2xl border border-border bg-card p-4 sm:p-5 transition-colors hover:border-primary/50 hover:bg-card/80 flex flex-col">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                      <category.icon className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-primary" />
                    </div>

                    <h3 className="font-semibold text-foreground text-sm sm:text-base leading-tight mb-1">
                      {category.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-3">
                      {category.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        {category.productCount}+ items
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        Explore <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center mt-12 md:mt-16"
          >
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
            >
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </main>


      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Categories;
