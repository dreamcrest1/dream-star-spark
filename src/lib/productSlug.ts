/**
 * Keyword slugs for product URLs.
 *
 * Canonical product URL is /product/<slug>. Legacy /product/<id> links keep
 * working (the route resolves either form) and the page canonical always
 * points at the slug version.
 */

/** Hand-written slugs for documented, high-intent products (keyed by product id). */
export const SLUG_OVERRIDES: Record<number, string> = {
  // Indian OTT
  73: 'netflix-premium-4k-india',
  135: 'netflix-4k-tv-plan-3-months',
  81: 'amazon-prime-video-india',
  82: 'amazon-prime-video-single-device',
  53: 'jiohotstar-premium-india',
  130: 'disney-hotstar-premium-4k-india',
  24: 'disney-hotstar-super-fhd-india',
  134: 'sony-liv-premium',
  129: 'zee5-premium',
  // International OTT
  128: 'youtube-premium-india',
  141: 'spotify-premium-india',
  98: 'spotify-12-months-india',
  72: 'mubi-subscription-india',
  7: 'apple-tv-plus-india',
  6: 'amazon-prime-all-benefits-india',
  140: 'movie-box-pro',
  // AI tools
  15: 'chatgpt-plus-cheap-india',
  155: 'cursor-pro-cheap',
  21: 'cursor-ai-india',
  153: 'bolt-new-yearly',
  12: 'bolt-new-ai-yearly',
  50: 'jasper-ai-unlimited',
  18: 'creaitor-ai-unlimited',
  46: 'instantly-ai-growth',
  // Writing tools + software
  85: 'quillbot-premium-cheap',
  39: 'grammarly-premium-cheap',
  69: 'microsoft-365-cheap',
  160: 'microsoft-365-copilot-india',
};

export function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

/** Canonical slug for a product. */
export function productSlug(product: { id: number; name: string }): string {
  return SLUG_OVERRIDES[product.id] || `${slugifyName(product.name)}-${product.id}`;
}

/** Canonical path for a product. */
export function productPath(product: { id: number; name: string }): string {
  return `/product/${productSlug(product)}`;
}

/** Resolve a :id route param that may be a numeric id or a slug. */
export function findProductByParam<T extends { id: number; name: string }>(
  products: T[],
  param: string | undefined,
): T | undefined {
  if (!param) return undefined;
  if (/^\d+$/.test(param)) {
    const byId = products.find((p) => p.id === Number(param));
    if (byId) return byId;
  }
  const needle = param.toLowerCase();
  const bySlug = products.find((p) => productSlug(p) === needle);
  if (bySlug) return bySlug;
  // Tolerate slugs written without the id suffix.
  return products.find((p) => slugifyName(p.name) === needle);
}
