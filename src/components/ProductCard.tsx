import { Eye, ShoppingBag, Sparkles } from 'lucide-react';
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
  bestseller: 'bg-warning/15 text-warning border border-warning/30',
  limited: 'bg-destructive/15 text-destructive border border-destructive/30',
  new: 'bg-primary/15 text-primary border border-primary/30',
};
const BADGE_LABEL: Record<NonNullable<Product['badge']>, string> = {
  bestseller: 'Bestseller',
  limited: 'Limited',
  new: 'New',
};

const ProductCard = ({ product }: ProductCardProps) => {
  const { id, name, image, regularPrice, salePrice, badge } = product;
  const displayPrice = salePrice ?? regularPrice;
  const discount = salePrice ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;

  return (
    <div className="group relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/40 hover:shadow-soft transition-all duration-200">
      {/* Image */}
      <Link to={`/product/${id}`} className="block relative aspect-square overflow-hidden bg-secondary">
        <ProductImage
          src={image}
          name={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-[10px] font-bold">
            {discount}% OFF
          </span>
        )}
        {badge && (
          <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${BADGE_STYLE[badge]}`}>
            {BADGE_LABEL[badge]}
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link to={`/product/${id}`}>
          <h3 className="font-display text-sm font-semibold text-foreground line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
            {name}
          </h3>
        </Link>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold text-foreground">
            ₹{displayPrice.toLocaleString()}
          </span>
          {salePrice && regularPrice > salePrice && (
            <span className="text-xs text-muted-foreground line-through">
              ₹{regularPrice.toLocaleString()}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-stretch gap-2">
          <BuyNowButton
            productId={id}
            productName={name}
            amount={displayPrice}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 px-3 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            Buy
          </BuyNowButton>
          <AddToCartButton
            id={id}
            kind="product"
            name={name}
            price={displayPrice}
            image={image}
            durationValue={product.durationValue}
            durationUnit={product.durationUnit}
            planType={product.planType}
            iconOnly
            className="inline-flex items-center justify-center h-11 w-11 shrink-0 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
          />
          <Link
            to={`/product/${id}`}
            aria-label="View product details"
            className="inline-flex items-center justify-center h-11 w-11 shrink-0 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
