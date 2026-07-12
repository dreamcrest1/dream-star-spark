import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { getBrandLogo, PRODUCT_PLACEHOLDER } from '@/lib/brandLogo';
import type { Product } from '@/data/products';

type Ring = {
  category: string;
  items: Product[];
  diameter: number;
  duration: number;
  direction: 'cw' | 'ccw';
};

const DURATIONS = [80, 62, 50, 40, 32];
const DIRECTIONS: Array<'cw' | 'ccw'> = ['cw', 'ccw', 'cw', 'ccw', 'cw'];
const ITEM_COUNTS = [14, 12, 10, 8, 6];

const logoFor = (p: Product) => {
  const brand = getBrandLogo(p.name);
  if (brand !== PRODUCT_PLACEHOLDER) return brand;
  return p.image || PRODUCT_PLACEHOLDER;
};

const demandScore = (p: Product) =>
  (p.badge === 'bestseller' ? 1000 : p.badge === 'new' ? 500 : p.badge === 'limited' ? 250 : 0) +
  (p.salePrice && p.regularPrice > p.salePrice
    ? Math.round(((p.regularPrice - p.salePrice) / p.regularPrice) * 100)
    : 0);

const Tile = ({ p, size }: { p: Product; size: number }) => (
  <Link
    to={`/product/${p.id}`}
    aria-label={p.name}
    title={p.name}
    className="block rounded-full border border-border bg-card transition-all hover:border-primary hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    style={{ width: size, height: size, padding: Math.max(4, size * 0.14) }}
  >
    <img
      src={logoFor(p)}
      alt=""
      loading="lazy"
      className="h-full w-full rounded-full object-contain"
      onError={(e) => { (e.currentTarget as HTMLImageElement).src = PRODUCT_PLACEHOLDER; }}
    />
  </Link>
);

const ProductShowcase = () => {
  const { products } = useProducts();
  const [reduced, setReduced] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const onReducedChange = () => setReduced(reducedQuery.matches);
    const onMobileChange = () => setIsMobile(mobileQuery.matches);

    onReducedChange();
    onMobileChange();
    reducedQuery.addEventListener('change', onReducedChange);
    mobileQuery.addEventListener('change', onMobileChange);
    return () => {
      reducedQuery.removeEventListener('change', onReducedChange);
      mobileQuery.removeEventListener('change', onMobileChange);
    };
  }, []);

  const geom = isMobile
    ? { w: 360, h: 340, maxD: 330, tile: 32 }
    : { w: 1040, h: 430, maxD: 760, tile: 46 };
  const ringScales = isMobile ? [1, 0.78, 0.58, 0.4, 0.24] : [1, 0.76, 0.56, 0.38, 0.22];

  const rings = useMemo<Ring[]>(() => {
    if (!products.length) return [];
    const byCategory = new Map<string, Product[]>();
    for (const product of products) {
      const list = byCategory.get(product.category) ?? [];
      list.push(product);
      byCategory.set(product.category, list);
    }

    return [...byCategory.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 5)
      .map(([category, list], index) => ({
        category,
        items: [...list].sort((a, b) => demandScore(b) - demandScore(a)).slice(0, ITEM_COUNTS[index]),
        diameter: geom.maxD * ringScales[index],
        duration: DURATIONS[index],
        direction: DIRECTIONS[index],
      }));
  }, [products, geom.maxD, ringScales]);

  if (!rings.length) {
    return <div style={{ height: geom.h }} className="mx-auto w-full max-w-[1040px]" />;
  }

  return (
    <div className="mx-auto w-full" style={{ maxWidth: geom.w }}>
      <div
        className="product-showcase group relative mx-auto w-full overflow-hidden rounded-2xl border border-border bg-card shadow-subtle"
        style={{ height: geom.h }}
        aria-label="Explore top brands across categories"
      >
        {rings.map((ring, ringIndex) => {
          const radius = ring.diameter / 2;
          const ringAnimation = reduced
            ? undefined
            : `${ring.direction === 'cw' ? 'orbit' : 'orbit-counter'} ${ring.duration}s linear infinite`;
          const counterAnimation = reduced
            ? undefined
            : `${ring.direction === 'cw' ? 'orbit-counter' : 'orbit'} ${ring.duration}s linear infinite`;

          return (
            <div
              key={ring.category}
              className="absolute left-1/2 top-1/2 pointer-events-none"
              style={{
                width: ring.diameter,
                height: ring.diameter,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div
                className="relative h-full w-full rounded-full border border-border/55"
                style={{ animation: ringAnimation, animationPlayState: 'running' }}
                data-ring={ringIndex}
              >
                {!isMobile && (
                  <div
                    className="absolute left-1/2 top-1/2 z-10 pointer-events-auto"
                    style={{ transform: `rotate(0deg) translate(${Math.max(radius - 10, 0)}px) rotate(0deg)` }}
                  >
                    <div
                      className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background/90 px-2.5 py-1 text-[10px] font-medium text-foreground shadow-subtle backdrop-blur-sm whitespace-nowrap"
                      style={{ animation: counterAnimation, animationPlayState: 'running' }}
                    >
                      {ring.category}
                    </div>
                  </div>
                )}

                {ring.items.map((product, itemIndex) => {
                  const angle = (itemIndex / ring.items.length) * 360;
                  return (
                    <div
                      key={product.id}
                      className="absolute left-1/2 top-1/2 pointer-events-auto"
                      style={{
                        transform: `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`,
                        marginLeft: -geom.tile / 2,
                        marginTop: -geom.tile / 2,
                      }}
                    >
                      <div style={{ animation: counterAnimation, animationPlayState: 'running' }}>
                        <Tile p={product} size={geom.tile} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="rounded-xl border border-border/60 bg-background/80 px-5 py-4 text-center shadow-subtle backdrop-blur-sm sm:px-6">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Top {rings.length} categories
            </div>
            <div className="font-display mt-1 text-xl font-bold text-foreground md:text-2xl">
              Tap any logo
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              to shop that brand
            </div>
          </div>
        </div>

        <style>{`
          .product-showcase:hover [data-ring],
          .product-showcase:hover [data-ring] [style*="animation"] {
            animation-play-state: paused !important;
          }
        `}</style>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
        {rings.map((ring, index) => (
          <div key={ring.category} className="flex items-center gap-1.5">
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-primary/30 bg-primary/10 px-1 text-[10px] font-semibold text-primary">
              {index + 1}
            </span>
            <span className="text-muted-foreground">{ring.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductShowcase;
