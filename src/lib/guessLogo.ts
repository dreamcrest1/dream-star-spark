import { getBrandLogo, PRODUCT_PLACEHOLDER } from './brandLogo';

/**
 * Heuristic logo finder for AI tools when no explicit image URL is provided.
 *
 * Strategy:
 * 1. Use the existing BRAND_DOMAINS map via getBrandLogo (covers ~80 well-known brands).
 * 2. If no match, take the first meaningful token of the tool name
 *    (strip suffixes like "Pro", "Plan", "AI", numbers, parens) and
 *    guess a `.com` / `.ai` / `.io` domain, then hit Google's favicon API.
 */
const STRIP_WORDS = new Set([
  'pro', 'plus', 'premium', 'plan', 'subscription', 'lifetime', 'starter',
  'business', 'creator', 'personal', 'enterprise', 'advanced', 'standard',
  'basic', 'free', 'trial', 'with', 'and', 'the', 'for', 'a', 'an', 'of',
  'on', 'mail', 'email', 'account', 'private', 'will', 'be', 'provided',
  'key', 'credit', 'credits', 'dollar', 'dollars', 'month', 'months', 'year', 'years',
]);

function slugify(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s.]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STRIP_WORDS.has(w) && !/^\d+$/.test(w));
  return cleaned[0] || '';
}

export function guessLogo(name: string, providedImage?: string | null): string {
  if (providedImage && providedImage.trim() !== '') return providedImage.trim();

  const brand = getBrandLogo(name);
  if (brand && brand !== PRODUCT_PLACEHOLDER) return brand;

  const slug = slugify(name);
  if (!slug) return PRODUCT_PLACEHOLDER;

  // Prefer .com — Google's favicon service resolves redirects gracefully.
  return `https://www.google.com/s2/favicons?domain=${slug}.com&sz=256`;
}
