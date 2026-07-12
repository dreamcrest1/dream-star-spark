import { motion } from 'framer-motion';
import { Sparkles, Eye, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type Product } from '@/data/products';
import ProductImage from '@/components/ProductImage';
import BuyNowButton from '@/components/BuyNowButton';
import AddToCartButton from '@/components/AddToCartButton';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const BADGE_STYLE: Record<NonNullable<Product['badge']>, string> = {
  bestseller: 'bg-gradient-to-r from-neon-orange to-neon-pink text-white',
  limited: 'bg-gradient-to-r from-red-500 to-neon-pink text-white',
  new: 'bg-gradient-to-r from-neon-cyan to-neon-purple text-white',
};
const BADGE_LABEL: Record<NonNullable<Product['badge']>, string> = {
  bestseller: '★ Bestseller',
  limited: 'Limited',
  new: 'New',
};

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { id, name, image, regularPrice, salePrice, badge } = product;
  const displayPrice = salePrice ?? regularPrice;
  const discount = salePrice ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="group relative"
    >
      <motion.div
        whileHover={{ y: -8 }}
        className="relative glass-card rounded-2xl overflow-hidden border border-border/50 hover:border-neon-pink/50 transition-all duration-300"
      >
        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-3 left-3 z-20 px-3 py-1 bg-gradient-to-r from-neon-pink to-neon-purple rounded-full">
            <span className="text-xs font-display font-bold text-white">{discount}% OFF</span>
          </div>
        )}
        {/* Merchandising Badge */}
        {badge && (
          <div className={`absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full ${BADGE_STYLE[badge]}`}>
            <span className="text-[10px] font-display font-bold uppercase tracking-wider">{BADGE_LABEL[badge]}</span>
          </div>
        )}

        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-deep-purple">
          <ProductImage
            src={image}
            name={name}
            className="w-full h-full group-hover:scale-110 transition-transform duration-500"
          />
          
          {/* Glitch Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
          
          {/* Scanlines */}
          <div className="absolute inset-0 scanlines opacity-30" />

          {/* Quick Actions Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 p-3"
          >
            <div className="flex gap-2 w-full">
              <Link
                to={`/product/${id}`}
                className="flex-1 px-3 py-2 bg-neon-cyan/20 border border-neon-cyan rounded-lg font-display font-bold uppercase text-[10px] flex items-center justify-center gap-1 hover:bg-neon-cyan/30 transition-colors text-neon-cyan"
              >
                <Eye className="w-3 h-3" />
                View
              </Link>
              <BuyNowButton
                productId={id}
                productName={name}
                amount={displayPrice}
                className="flex-1 px-3 py-2 bg-gradient-to-r from-neon-pink to-neon-purple rounded-lg font-display font-bold uppercase text-[10px] flex items-center justify-center gap-1 hover:scale-105 transition-transform text-white"
              >
                <ShoppingBag className="w-3 h-3" />
                Buy
              </BuyNowButton>
            </div>
            <AddToCartButton
              id={id}
              kind="product"
              name={name}
              price={displayPrice}
              image={image}
              durationValue={product.durationValue}
              durationUnit={product.durationUnit}
              planType={product.planType}
              className="w-full px-3 py-2 rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan text-[10px] font-display font-bold uppercase tracking-wider hover:bg-neon-cyan/20 transition-colors flex items-center justify-center gap-1"
            />
          </motion.div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-accent text-sm md:text-base line-clamp-2 mb-3 group-hover:text-neon-cyan transition-colors tracking-wide">
            {name}
          </h3>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-accent text-lg text-neon-pink tracking-wider">
                ₹{displayPrice.toLocaleString()}
              </span>
              {salePrice && regularPrice > salePrice && (
                <span className="text-xs font-body text-muted-foreground line-through">
                  ₹{regularPrice.toLocaleString()}
                </span>
              )}
            </div>

            <motion.div
              animate={{
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              <Sparkles className="w-5 h-5 text-neon-cyan" />
            </motion.div>
          </div>
        </div>

        {/* Neon Border Glow */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{
            opacity: 1,
            boxShadow: '0 0 20px hsl(320 100% 60% / 0.3), inset 0 0 20px hsl(320 100% 60% / 0.1)',
          }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    </motion.div>
  );
};

export default ProductCard;
