import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Interactive brand/product showcase.
 * Desktop: slow-rotating orbit of logo tiles (counter-rotates the label so it stays upright).
 * Mobile: horizontal auto-scrolling marquee, swipeable.
 * Honors prefers-reduced-motion → static grid.
 */

type ShowcaseItem = {
  name: string;
  href: string;
  color: string;
  initials: string;
};

const items: ShowcaseItem[] = [
  { name: 'Netflix',       href: '/products?search=Netflix',       color: '#E50914', initials: 'N'  },
  { name: 'Prime Video',   href: '/products?search=Prime',         color: '#00A8E1', initials: 'PV' },
  { name: 'Disney+ Hotstar', href: '/products?search=Hotstar',     color: '#1F80E0', initials: 'D+' },
  { name: 'ChatGPT',       href: '/ai-tools?search=ChatGPT',       color: '#10A37F', initials: 'GPT'},
  { name: 'Canva',         href: '/products?search=Canva',         color: '#00C4CC', initials: 'C'  },
  { name: 'Spotify',       href: '/products?search=Spotify',       color: '#1DB954', initials: 'S'  },
  { name: 'YouTube',       href: '/products?search=YouTube',       color: '#FF0000', initials: 'YT' },
  { name: 'Adobe',         href: '/products?search=Adobe',         color: '#FA0F00', initials: 'A'  },
  { name: 'Grammarly',     href: '/ai-tools?search=Grammarly',     color: '#15C39A', initials: 'G'  },
  { name: 'Notion',        href: '/ai-tools?search=Notion',        color: '#FFFFFF', initials: 'N'  },
  { name: 'Perplexity',    href: '/ai-tools?search=Perplexity',    color: '#20808D', initials: 'P'  },
  { name: 'Midjourney',    href: '/ai-tools?search=Midjourney',    color: '#8B8B8B', initials: 'MJ' },
];

const Tile = ({ item, size = 64 }: { item: ShowcaseItem; size?: number }) => (
  <Link
    to={item.href}
    aria-label={item.name}
    title={item.name}
    className="group flex flex-col items-center justify-center rounded-xl bg-card border border-border hover:border-primary/60 hover:bg-secondary transition-all shrink-0"
    style={{ width: size, height: size }}
  >
    <span
      className="font-display font-bold text-lg"
      style={{ color: item.color === '#FFFFFF' ? 'hsl(var(--foreground))' : item.color }}
    >
      {item.initials}
    </span>
    <span className="text-[9px] mt-0.5 text-muted-foreground group-hover:text-foreground truncate max-w-full px-1">
      {item.name}
    </span>
  </Link>
);

const ProductShowcase = () => {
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

  // Static fallback for reduced motion
  if (reduced) {
    return (
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-w-3xl mx-auto">
        {items.map((it) => <Tile key={it.name} item={it} size={72} />)}
      </div>
    );
  }

  if (isMobile) {
    // Marquee strip — duplicate for seamless loop
    return (
      <div
        className="relative overflow-hidden py-2"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
        }}
      >
        <div className="flex gap-3 animate-marquee" style={{ width: 'max-content' }}>
          {[...items, ...items].map((it, i) => (
            <Tile key={`${it.name}-${i}`} item={it} size={72} />
          ))}
        </div>
      </div>
    );
  }

  // Desktop orbit
  const radius = 190;
  return (
    <div className="relative mx-auto" style={{ width: 520, height: 520 }}>
      {/* faint ring guides */}
      <div className="absolute inset-0 rounded-full border border-border/50" />
      <div
        className="absolute rounded-full border border-border/30"
        style={{ inset: 60 }}
      />
      {/* center label */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Powering</div>
          <div className="font-display text-2xl font-bold mt-1">200+ brands</div>
          <div className="text-xs text-muted-foreground mt-1">tap a logo to shop</div>
        </div>
      </div>

      <div className="absolute inset-0 animate-orbit" style={{ transformOrigin: '50% 50%' }}>
        {items.map((it, i) => {
          const angle = (i / items.length) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <div
              key={it.name}
              className="absolute"
              style={{
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              }}
            >
              {/* counter-rotate so tile stays upright */}
              <div className="animate-orbit-counter">
                <Tile item={it} size={72} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductShowcase;
