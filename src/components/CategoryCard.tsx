import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  name: string;
  productCount: number;
  icon: LucideIcon;
  /** Legacy: color prop is accepted but ignored — all cards use the single accent. */
  color?: 'pink' | 'cyan' | 'purple' | 'orange';
  href: string;
  index: number;
}

/**
 * Minimal category card — matches ProductCard's language.
 * Single accent token (no per-category rainbow), no corner glow blob,
 * tight vertical rhythm so mobile 2-col grid has no dead space.
 */
const CategoryCard = ({ name, productCount, icon: Icon, href, index }: CategoryCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
    >
      <Link to={href} className="block h-full">
        <div
          className="group h-full rounded-2xl border border-border bg-card p-4 sm:p-5 transition-colors hover:border-primary/50 hover:bg-card/80 flex flex-col"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
            <Icon className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-primary" />
          </div>

          <h3 className="font-semibold text-foreground text-sm sm:text-base leading-tight mb-1">
            {name}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {productCount} products
          </p>

          <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
            Explore <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
