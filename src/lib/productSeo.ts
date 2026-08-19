import type { Product } from '@/data/products';

/**
 * Keyword-driven SEO copy for product pages.
 *
 * Strategy: official brand sites own the navigational query ("netflix",
 * "chatgpt"). What is winnable is the *modifier layer* — brand + cheap /
 * price in india / buy / group buy / shared / discount / yearly plan. One
 * strong product page targets the whole modifier family for its brand, so
 * the title, H1, description and FAQ below are built from that matrix.
 *
 * We never generate "free account", "cracked", "mod apk" or bypass phrasing.
 */

const PLAN_NOISE =
  /\b(\d+\s*(month|months|mo|year|years|yr|days?|week|weeks)|one\s*month|lifetime|unlimited|private\s*account|subscription|plan|pro\s*plus|premium|pro|plus|max|ultra|creator|business|personal|family|tier\s*\d+|yearly|monthly|\(.*?\))\b/gi;

/** Human brand label, e.g. "Cursor Pro 1 Year" -> "Cursor" */
export function brandOf(name: string): string {
  const cleaned = name
    .replace(PLAN_NOISE, ' ')
    .replace(/[–—-]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || name.trim();
}

/** Short, human plan descriptor, e.g. "1 Year", "1 Month", "Lifetime" */
export function planOf(product: Product): string {
  const m = product.name.match(/(\d+\s*(?:months?|mo|years?|yr|days?|weeks?))/i);
  if (m) return m[1].replace(/\s+/g, ' ');
  if (/lifetime/i.test(product.name)) return 'Lifetime';
  if (/one\s*month/i.test(product.name)) return '1 Month';
  if (product.durationValue && product.durationUnit)
    return `${product.durationValue} ${product.durationUnit}`;
  return '';
}

const inr = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

const CATEGORY_TERM: Record<string, string> = {
  'Indian OTT': 'OTT subscription',
  'International OTT': 'international OTT subscription',
  'AI Tools': 'AI tool subscription',
  'Writing Tools': 'writing tool subscription',
  'SEO': 'SEO tool group buy',
  'Software': 'software licence',
  'Cloud Services': 'cloud plan',
  'Video Editing': 'video editing subscription',
  'Lead Generation': 'lead generation tool',
  'VPN': 'VPN plan',
};

const CATEGORY_LANDING: Record<string, string> = {
  'Indian OTT': '/ott-subscriptions',
  'International OTT': '/international-ott',
  'Writing Tools': '/writing-tools',
  Software: '/software-keys',
  'Cloud Services': '/cloud-services',
  'Video Editing': '/video-editing',
  SEO: '/seo-tools',
  'Lead Generation': '/lead-generation',
  'AI Tools': '/ai-tools',
};

export const categoryLandingPath = (category: string) =>
  CATEGORY_LANDING[category] || '/products';

export interface ProductSeo {
  title: string;
  description: string;
  keywords: string;
  h1: string;
  subheading: string;
  faqs: { q: string; a: string }[];
}

export function buildProductSeo(product: Product): ProductSeo {
  const brand = brandOf(product.name);
  const plan = planOf(product);
  const price = product.salePrice ?? product.regularPrice;
  const term = CATEGORY_TERM[product.category] || 'subscription';
  const isOtt = product.category.includes('OTT');
  const isKey = product.category === 'Software';

  // Title: buy-intent modifiers first, brand early, price as the hook.
  const titleCore = `${product.name} Price in India — ${inr(price)}`;
  const title =
    titleCore.length > 62 ? `${brand}${plan ? ` ${plan}` : ''} Price in India — ${inr(price)}` : titleCore;

  const description = [
    `Buy ${brand}${plan ? ` (${plan})` : ''} in India at ${inr(price)}`,
    product.salePrice ? ` instead of ${inr(product.regularPrice)}` : '',
    `. ${isKey ? 'Genuine licence key' : 'Fast activation'}, UPI payment, WhatsApp support and a written replacement policy.`,
  ]
    .join('')
    .slice(0, 158);

  const keywords = [
    `buy ${brand} india`,
    `${brand} cheap`,
    `${brand} price in india`,
    `${brand} at cheap price`,
    `${brand} discount`,
    `${brand} group buy`,
    `${brand} shared account`,
    `cheapest way to get ${brand}`,
    plan ? `${brand} ${plan.toLowerCase()} plan cheap` : '',
    `${brand} india plan`,
    `cheap ${term} india`,
  ]
    .filter(Boolean)
    .join(', ');

  const h1 = product.name;
  const subheading = `${brand}${plan ? ` · ${plan}` : ''} · ${term} at ${inr(price)} in India`;

  const faqs: { q: string; a: string }[] = [
    {
      q: `What is the price of ${brand} in India on this page?`,
      a: `${product.name} is listed at ${inr(price)}${
        product.salePrice ? `, down from the regular ${inr(product.regularPrice)}` : ''
      }. That is the full amount for the ${plan || 'listed'} plan — there is no separate activation or handling fee at checkout.`,
    },
    {
      q: `How is ${brand} delivered after I pay?`,
      a: isKey
        ? 'Your licence key and step-by-step redemption instructions are sent to the email address you enter at checkout, usually within a few minutes during support hours. Orders are processed by a person, not automatically.'
        : `Access is set up manually and sent to the email address you provide at checkout, usually within a few minutes during support hours (9 AM – 9 PM IST). You also get a confirmation on WhatsApp.`,
    },
    {
      q: `Is this a private account or shared/group-buy access?`,
      a: 'The delivery method for each plan is stated in the product description above. Private plans are activated on your own email and login; shared or group-buy access sits in a workspace used by other members, which is why it costs less. If the description is not clear for your use case, ask us on WhatsApp before paying — we would rather answer first than replace later.',
    },
    {
      q: `How long does the ${plan || 'plan'} validity last?`,
      a: `Validity starts from the moment access is delivered and runs for ${
        plan ? `the full ${plan.toLowerCase()}` : 'the duration stated in the listing'
      }. We do not shorten the term to cover setup time.`,
    },
    {
      q: 'What payment methods do you accept?',
      a: 'Payments are collected over UPI through our payment gateway, so you can pay from any UPI app. You get an order confirmation immediately after a successful payment.',
    },
    {
      q: 'What happens if it stops working?',
      a: 'Message us on WhatsApp with your order email and the exact error you see. If the plan fails inside its stated validity, our replacement policy on the terms page applies. We are an independent reseller, not an official partner of the brand, and we do not sell cracked or modified software.',
    },
  ];

  if (isOtt) {
    faqs.splice(4, 0, {
      q: `Can I use ${brand} on my smart TV and phone?`,
      a: 'Device support depends on the plan type. Private plans work anywhere the app is available, including smart TVs. Shared plans can be limited by the platform’s household or simultaneous-stream rules, so check the plan description above if TV playback matters to you.',
    });
  }

  return { title, description, keywords, h1, subheading, faqs };
}
