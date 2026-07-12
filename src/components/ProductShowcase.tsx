import { useEffect, useMemo, useState } from 'react';
import { useProducts } from '@/hooks/useProducts';
import { getBrandDomain, getBrandLogo, PRODUCT_PLACEHOLDER } from '@/lib/brandLogo';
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
  <div
    aria-hidden
    className="block rounded-full border border-border/40 bg-card/40"
    style={{ width: size, height: size, padding: Math.max(4, size * 0.14) }}
  >
    <img
      src={logoFor(p)}
      alt=""
      loading="lazy"
      className="h-full w-full rounded-full object-contain"
      style={{ filter: 'saturate(1.2)' }}
      onError={(e) => { (e.currentTarget as HTMLImageElement).src = PRODUCT_PLACEHOLDER; }}
    />
  </div>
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
    ? { maxD: 620, tile: 36 }
    : { maxD: 1280, tile: 53 };
  const ringScales = [1, 0.78, 0.58, 0.4, 0.24];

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
      .map(([category, list], index) => {
        const ranked = [...list].sort((a, b) => demandScore(b) - demandScore(a)).slice(0, ITEM_COUNTS[index]);
        // Space apart items that share the same resolved brand logo so no two
        // identical logos sit adjacent on the ring.
        const spaced: Product[] = [];
        const pool = [...ranked];
        while (pool.length) {
          const prevKey = spaced.length ? (getBrandDomain(spaced[spaced.length - 1].name) ?? `img:${spaced[spaced.length - 1].image}`) : null;
          const pickIdx = pool.findIndex(p => (getBrandDomain(p.name) ?? `img:${p.image}`) !== prevKey);
          spaced.push(pool.splice(pickIdx === -1 ? 0 : pickIdx, 1)[0]);
        }
        return {
          category,
          items: spaced,
          diameter: geom.maxD * ringScales[index],
          duration: DURATIONS[index],
          direction: DIRECTIONS[index],
        };
      });
  }, [products, geom.maxD]);

  if (!rings.length) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{
        opacity: 0.44,
        maskImage:
          'radial-gradient(ellipse at center, transparent 0%, transparent 35%, rgba(0,0,0,0.25) 42%, rgba(0,0,0,0.85) 48%, rgba(0,0,0,1) 52%)',
        WebkitMaskImage:
          'radial-gradient(ellipse at center, transparent 0%, transparent 35%, rgba(0,0,0,0.25) 42%, rgba(0,0,0,0.85) 48%, rgba(0,0,0,1) 52%)',
      }}
    >
      {rings.map((ring, ringIndex) => {
        const radius = ring.diameter / 2;
        const keyframeName = ring.direction === 'cw' ? 'orbit-upright-cw' : 'orbit-upright-ccw';

        return (
          <div
            key={ring.category}
            className="absolute left-1/2 top-1/2"
            style={{
              width: ring.diameter,
              height: ring.diameter,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div
              className="relative h-full w-full rounded-full border border-border/40"
              data-ring={ringIndex}
            >
              {ring.items.map((product, itemIndex) => {
                const angle = (itemIndex / ring.items.length) * 360;
                const staticTransform = `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`;
                return (
                  <div
                    key={product.id}
                    className="absolute left-1/2 top-1/2"
                    style={{
                      marginLeft: -geom.tile / 2,
                      marginTop: -geom.tile / 2,
                      // CSS custom properties consumed by the orbit-upright-* keyframes.
                      ['--a0' as any]: `${angle}deg`,
                      ['--r' as any]: `${radius}px`,
                      transform: reduced ? staticTransform : undefined,
                      animation: reduced
                        ? undefined
                        : `${keyframeName} ${ring.duration}s linear infinite`,
                    }}
                  >
                    <Tile p={product} size={geom.tile} />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductShowcase;
