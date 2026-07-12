import { useDiscount } from '@/hooks/useDiscount';

interface Props {
  amount: number;
  /** Optional original/sale price to show struck-through when different. */
  original?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBadge?: boolean;
}

const SIZE = {
  sm: { main: 'text-sm font-semibold', old: 'text-xs' },
  md: { main: 'text-lg font-bold', old: 'text-xs' },
  lg: { main: 'text-2xl font-bold', old: 'text-sm' },
  xl: { main: 'text-4xl font-bold', old: 'text-base' },
};

/**
 * Renders a price, automatically applying the sitewide discount from
 * `useDiscount()`. When the discount is active, shows the original amount
 * struck through and the discounted amount in the primary colour.
 */
const PriceTag = ({ amount, original, size = 'md', className, showBadge = true }: Props) => {
  const { discount, applyTo } = useDiscount();
  const sizeCls = SIZE[size];
  const active = !!discount && amount > 0;
  const finalPrice = active ? applyTo(amount) : amount;

  const strike = active ? amount : original && original > amount ? original : undefined;

  return (
    <span className={`inline-flex items-baseline gap-2 flex-wrap ${className ?? ''}`}>
      <span className={`font-display text-foreground ${sizeCls.main}`}>
        ₹{finalPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}
      </span>
      {strike !== undefined && (
        <span className={`text-muted-foreground line-through ${sizeCls.old}`}>
          ₹{strike.toLocaleString()}
        </span>
      )}
      {active && showBadge && (
        <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
          {discount!.pct}% OFF
        </span>
      )}
    </span>
  );
};

export default PriceTag;
