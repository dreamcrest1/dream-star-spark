import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { getBrandLogo, PRODUCT_PLACEHOLDER } from '@/lib/brandLogo';
import type { Product } from '@/data/products';

/**
 * Concentric rotating rings showcase.
 * Top 5 product categories become 5 nested rings. Directions alternate from
 * the outside in (CW, CCW, CW, CCW, CW). Outer rings are intentionally larger
 * than the container height so their top/bottom arcs are clipped, leaving
 * only side arcs visible — the inner rings sit fully inside as complete
 * circles.
 *
 * Honors `prefers-reduced-motion` → renders static.
 * Hovering the container pauses all rotations.
 */

type Ring = {
  category: string;
  color: string;
  items: Product[];
  diameter: number;
  duration: number;
  direction: 'cw' | 'ccw';
};

// Distinct hues (all live design tokens or fixed accents) for each ring/legend.
const RING_COLORS = [
  'hsl(217 91% 60%)',   // primary blue
  'hsl(280 70% 62%)',   // violet
  'hsl(160 65% 48%)',   // emerald
  'hsl(30 90% 58%)',    // amber
  'hsl(340 78% 60%)',   // rose
];

const DURATIONS = [80, 62, 50, 40, 32]; // seconds, outer -> inner
const DIRECTIONS: Array<'cw' | 'ccw'> = ['cw', 'ccw', 'cw', 'ccw', 'cw'];

/** Placeholder-aware logo resolver: prefer explicit image, else brand map. */
/** Prefer clean brand logo; fall back to product image, then placeholder. */
const logoFor = (p: Product) => {
  const brand = getBrandLogo(p.name);
  if (brand !== PRODUCT_PLACEHOLDER) return brand;
  return p.image || PRODUCT_PLACEHOLDER;
};

const Tile = ({ p, size }: { p: Product; size: number }) => (
  <Link
    to={`/product/${p.id}`}
    aria-label={p.name}
    title={p.name}
    className="block rounded-full bg-card border border-border hover:border-primary hover:shadow-soft transition-all"
    style={{ width: size, height: size, padding: Math.max(4, size * 0.14) }}
  >
    <img
      src={logoFor(p)}
      alt=""
      loading="lazy"
      className="w-full h-full object-contain rounded-full"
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
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Container + ring geometry, responsive.
  const geom = isMobile
    ? { w: 360, h: 320, maxD: 380, tile: 30 }   // near-square on mobile
    : { w: 960, h: 420, maxD: 720, tile: 44 };  // wide 2.3:1 on desktop
  const ringScales = [1.0, 0.78, 0.58, 0.4, 0.24];

  const rings = useMemo<Ring[]>(() => {
    if (!products.length) return [];
    const byCat = new Map<string, Product[]>();
    for (const p of products) {
      const arr = byCat.get(p.category) ?? [];
      arr.push(p);
      byCat.set(p.category, arr);
    }
    const topCats = [...byCat.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 5);

    // Outer rings get more items so spacing looks consistent.
    const counts = [14, 12, 10, 8, 6];
    return topCats.map(([category, list], i) => ({
      category,
      color: RING_COLORS[i],
      items: list.slice(0, counts[i]),
      diameter: geom.maxD * ringScales[i],
      duration: DURATIONS[i],
      direction: DIRECTIONS[i],
    }));
  }, [products, geom.maxD]);

  if (!rings.length) {
    return <div style={{ height: geom.h }} className="mx-auto max-w-[960px] w-full" />;
  }

  return (
    <div className="mx-auto w-full" style={{ maxWidth: geom.w }}>
      <div
        className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-subtle mx-auto w-full"
        style={{ height: geom.h }}
        aria-label="Explore top brands across categories"
      >
        {/* Rings */}
        {rings.map((ring, ri) => {
          const n = ring.items.length;
          const radius = ring.diameter / 2;
          const anim = reduced
            ? undefined
            : `${ring.direction === 'cw' ? 'orbit' : 'orbit-counter'} ${ring.duration}s linear infinite`;
          const counterAnim = reduced
            ? undefined
            : `${ring.direction === 'cw' ? 'orbit-counter' : 'orbit'} ${ring.duration}s linear infinite`;

          return (
            <div
              key={ring.category}
              className="absolute left-1/2 top-1/2 rounded-full border border-border/40 pointer-events-none"
              style={{
                width: ring.diameter,
                height: ring.diameter,
                transform: 'translate(-50%, -50%)',
                animation: anim,
                animationPlayState: 'running',
              }}
              data-ring={ri}
            >
              {ring.items.map((p, i) => {
                const angle = (i / n) * 360;
                return (
                  <div
                    key={p.id}
                    className="absolute left-1/2 top-1/2 pointer-events-auto"
                    style={{
                      transform: `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`,
                      marginLeft: -geom.tile / 2,
                      marginTop: -geom.tile / 2,
                    }}
                  >
                    <div
                      style={{
                        animation: counterAnim,
                        animationPlayState: 'running',
                      }}
                    >
                      <Tile p={p} size={geom.tile} />
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Center label — sits above all rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="text-center px-6 py-4 rounded-xl bg-background/70 backdrop-blur-sm border border-border/60">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {rings.length} categories
            </div>
            <div className="font-display text-xl md:text-2xl font-bold mt-1">
              Tap any logo
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              to explore that brand
            </div>
          </div>
        </div>

        {/* Pause on hover: applied via CSS at the group level */}
        <style>{`
          .group:hover [data-ring],
          .group:hover [data-ring] > div > div {
            animation-play-state: paused !important;
          }
        `}</style>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
        {rings.map((r) => (
          <div key={r.category} className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: r.color }}
            />
            <span className="text-muted-foreground">{r.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductShowcase;
