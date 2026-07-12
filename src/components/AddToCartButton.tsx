import { ShoppingBag } from 'lucide-react';
import { useCart, CartKind } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';

interface Props {
  id: string | number;
  kind: CartKind;
  name: string;
  price: number;
  image?: string;
  durationValue?: number | null;
  durationUnit?: 'days' | 'months' | 'years' | null;
  planType?: 'subscription' | 'one-time-tool' | 'license-key';
  className?: string;
  compact?: boolean;
  /** Render just the cart icon (used inside tight product-card layouts). */
  iconOnly?: boolean;
  /** Short label for narrow cards. */
  compactLabel?: boolean;
  onAdded?: () => void;
}

const AddToCartButton = ({
  id, kind, name, price, image,
  durationValue, durationUnit, planType,
  className, compact, iconOnly, compactLabel, onAdded,
}: Props) => {
  const { addItem } = useCart();
  const { toast } = useToast();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!(price > 0)) {
          toast({ title: 'Contact for price', description: 'This item has no listed price — please contact us on WhatsApp.', variant: 'destructive' });
          return;
        }
        addItem({ id, kind, name, price, image, durationValue, durationUnit, planType });
        toast({ title: 'Added to cart', description: name });
        onAdded?.();
      }}
      className={
        className ??
        (compact
          ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-primary/40 bg-primary/10 text-primary text-xs font-display font-bold uppercase tracking-wider hover:bg-primary/20 transition-colors'
          : 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-primary/40 bg-primary/10 text-primary font-display font-bold uppercase tracking-wider text-sm hover:bg-primary/20 transition-colors')
      }
      aria-label={`Add ${name} to cart`}
    >
      <ShoppingBag className="w-4 h-4" />
      {!iconOnly && <span>{compactLabel ? 'Add' : 'Add to Cart'}</span>}
    </button>
  );
};

export default AddToCartButton;
