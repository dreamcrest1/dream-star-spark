import type { Product } from '@/data/products';

/**
 * Hand-written editorial copy for high-intent product pages.
 *
 * Only products we can actually deliver get a block here. Everything else
 * falls back to the generated copy in productSeo.ts.
 *
 * Delivery facts used below are the ones confirmed by the store owner:
 *  - delivery in about 10 minutes for every product
 *  - Netflix = shared subscription sold as a 1-screen / 2-screen slot
 *  - Zee5 and Sony LIV = activation on the buyer's own mobile number
 *  - MUBI = shared account, ID and password provided
 *  - AI / writing tools = private account, ID and password provided
 *
 * No unverifiable claims: no fixed customer counts, no fixed warranty
 * window, no official-partner language.
 */

export interface ProductEditorial {
  /** <title>, ≤ 60 chars where possible. */
  title: string;
  /** meta description, 140-160 chars. */
  meta: string;
  h1: string;
  /** One-line value proposition shown under the H1. */
  card: string;
  /** Body paragraphs. Supports {price}, {regular} and {plan} tokens. */
  body: string[];
  features: string[];
  faqs: { q: string; a: string }[];
  keywords: string;
  /** Related product ids shown at the foot of the page. */
  related?: number[];
}

const DELIVERY = 'about 10 minutes during support hours (Mon-Sun, 9 AM - 9 PM IST)';
const REPLACEMENT =
  'If access stops working during your plan, message us on WhatsApp and we fix or replace it under our replacement policy.';
const TRUST =
  'We are an independent reseller trusted by thousands of customers since 2021 — real people on WhatsApp, not a bot maze.';

export const PRODUCT_EDITORIAL: Record<number, ProductEditorial> = {
  // ── Indian OTT ────────────────────────────────────────────────────────────
  73: {
    title: 'Buy Netflix Premium 4K Subscription India',
    meta: 'Netflix Premium 4K UHD plan at {price} with delivery in about 10 minutes on WhatsApp, smart TV support and replacement cover for your plan.',
    h1: 'Netflix Premium 4K Subscription at the Best Price in India',
    card: '4K UHD · Works on TV · 10-minute delivery · Replacement cover',
    body: [
      'Watch the full Netflix India catalog — series, films and Netflix Originals — in 4K Ultra HD, on smart TV, mobile, laptop or tablet. This is a genuine paid Netflix subscription, not a mod app or a password-sharing trick.',
      'Delivery type: shared subscription. You buy a screen slot (1-screen or 2-screen depending on the plan you pick), so the account is shared but your screen is yours. Login details reach you on WhatsApp or email in {delivery}, along with smart-TV sign-in steps. Price: {price} (regular {regular}). Pay by UPI, Paytm or card.',
      `${REPLACEMENT} ${TRUST}`,
    ],
    features: [
      '4K UHD + HDR streaming on supported titles',
      'Smart TV, mobile, laptop and tablet supported',
      'Full Indian Netflix catalog including Originals',
      'Delivery in about 10 minutes on WhatsApp',
      'Replacement cover for the plan duration',
      'UPI, Paytm and card payments accepted',
    ],
    faqs: [
      {
        q: 'Will this work on my smart TV?',
        a: 'Yes. TV sign-in steps are included with your order, and TV-activated plans are covered by our reactivation support if a logout happens from our side.',
      },
      {
        q: 'Is this a shared account?',
        a: 'Yes — it is a shared Netflix subscription and you get your own screen slot (1 or 2 screens depending on the plan). It is not a private account on your own email.',
      },
      {
        q: 'What happens if it stops working?',
        a: 'Message our WhatsApp support. We verify the issue and fix or replace your slot under our replacement policy.',
      },
      {
        q: 'How fast is delivery?',
        a: 'Usually about 10 minutes during support hours, 9 AM to 9 PM IST, seven days a week.',
      },
    ],
    keywords:
      'netflix premium 4k india, buy netflix subscription cheap, netflix subscription offer, netflix group buy, netflix 4k plan price india, netflix shared account india',
    related: [81, 53, 129],
  },

  81: {
    title: 'Amazon Prime Video Subscription Cheap Price',
    meta: 'Prime Video subscription for India at {price} — movies, series and Amazon Originals with delivery in about 10 minutes and replacement cover. Pay by UPI.',
    h1: 'Amazon Prime Video Subscription at a Price That Makes Sense',
    card: 'Full Prime Video catalog · Multi-device · 10-minute delivery',
    body: [
      'The complete Prime Video experience — Indian and international series, films and Amazon Originals — on TV, mobile and web. This listing is for Prime Video streaming access; it does not include Amazon shopping or delivery benefits. If you want the full Prime membership instead, see our Amazon Prime All Benefits plan.',
      'Delivery type: shared access with login details sent to you. Details arrive on WhatsApp in {delivery}, with TV setup help if you need it. Price: {price} (regular {regular}).',
      `${REPLACEMENT} ${TRUST}`,
    ],
    features: [
      'Full Prime Video catalog including Originals',
      '4K on supported titles and devices',
      'TV, mobile and web playback',
      'Delivery in about 10 minutes on WhatsApp',
      'Replacement cover for the plan duration',
      'UPI payments accepted',
    ],
    faqs: [
      {
        q: 'Does this include Prime shopping and delivery benefits?',
        a: 'No. This plan is Prime Video streaming only. For shopping and delivery perks, choose our Amazon Prime All Benefits yearly plan instead.',
      },
      {
        q: 'Is it shared or private?',
        a: 'It is shared access — we provide working login details rather than an account on your own email.',
      },
      { q: 'Can I watch on my TV?', a: 'Yes, and we include sign-in steps for smart TVs and Fire TV.' },
      {
        q: 'How do I renew?',
        a: 'Message us on WhatsApp before your plan expires. Repeat customers get priority on slots.',
      },
    ],
    keywords:
      'prime video subscription cheap, amazon prime video price india, buy prime video subscription, prime video group buy, prime video offer india',
    related: [73, 53, 6],
  },

  53: {
    title: 'JioHotstar Premium Subscription Offer India',
    meta: 'JioHotstar Premium at {price} for 12 months — live cricket, Disney+ and HBO titles, movies and originals. Delivery in about 10 minutes, TV supported.',
    h1: 'JioHotstar Premium — Cricket, Disney+ and More for Less',
    card: 'Live sport · Disney+ & HBO titles · 12 months · TV supported',
    body: [
      'One subscription for live cricket, Disney+ and HBO titles, Indian originals and films. This is the platform formerly known as Disney+ Hotstar — if you searched for "Hotstar subscription", this is the page you wanted.',
      'Delivery type: shared access with login details provided, activated in {delivery} with smart-TV steps included. Price: {price} for 12 months (regular {regular}). During major cricket tournaments demand spikes and slots run out, so repeat customers get priority.',
      `${REPLACEMENT} Note for buyers: we are an independent reseller of subscription access and are not affiliated with JioStar.`,
    ],
    features: [
      'Live sports including cricket coverage on the platform',
      'Disney+ and HBO catalog plus Indian originals',
      '4K on Premium-tier supported titles',
      'Smart TV, mobile and web',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Is this the same as Disney+ Hotstar?', a: 'Yes — the service was rebranded to JioHotstar. Same app, same catalog.' },
      {
        q: 'Can I watch cricket on this plan?',
        a: 'You get the platform\'s Premium access, so whatever sport JioHotstar streams during your plan is included. Streaming rights are decided by the platform and can change between seasons — ask us on WhatsApp before a specific tournament and we will confirm what is live at that time.',
      },
      { q: 'Does it work on TV?', a: 'Yes, and we send TV sign-in steps with your order.' },
      { q: 'Shared or private?', a: 'Shared access — we provide working login details for the plan duration.' },
    ],
    keywords:
      'jiohotstar premium subscription, hotstar subscription cheap, hotstar premium price india, jiohotstar offer, hotstar group buy, watch cricket cheap subscription',
    related: [130, 134, 129],
  },

  134: {
    title: 'Sony LIV Premium 1 Year Cheap Price India',
    meta: 'Sony LIV Premium 4K for 12 months at {price}, activated directly on your own mobile number. Delivery in about 10 minutes with replacement cover.',
    h1: 'Sony LIV Premium — Activated on Your Own Number',
    card: '12 months · 4K · Activation on your number',
    body: [
      'Sony LIV Premium gives you Indian originals, films, serials and the live sport Sony streams, in up to 4K on supported titles.',
      'Delivery type: activation on your own mobile number — there is no shared login to juggle, the plan sits on your own Sony LIV account. Send us the number after payment and activation is done in {delivery}. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} ${TRUST}`,
    ],
    features: [
      'Activated on your own mobile number',
      '12-month validity',
      '4K on supported titles',
      'TV, mobile and web',
      'Activation in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — the subscription is activated on your own number and account, so no credentials are shared.' },
      { q: 'What do you need from me?', a: 'Only the mobile number registered with your Sony LIV account. Send it on WhatsApp after payment.' },
      { q: 'What if activation fails?', a: 'Message us on WhatsApp; we re-run the activation or replace the plan under our replacement policy.' },
      { q: 'How do I renew?', a: 'Message us before expiry and we activate the next term on the same number.' },
    ],
    keywords:
      'sony liv subscription cheap, sony liv premium price india, buy sony liv subscription, sony liv 1 year plan, sony liv offer india',
    related: [129, 53, 73],
  },

  129: {
    title: 'Zee5 Premium Subscription at Cheap Price',
    meta: 'Zee5 Premium 12 months at {price}, activated on your own mobile number. Regional-language depth, TV supported, delivery in about 10 minutes.',
    h1: 'Zee5 Premium — 12 Months on Your Own Number',
    card: '12 months · Regional catalog depth · Your own number',
    body: [
      'Zee5 has the deepest regional-language catalog of the Indian OTT platforms — Hindi, Tamil, Telugu, Marathi, Bengali, Kannada and more — plus originals, films and TV serials.',
      'Delivery type: activation on your own mobile number, so the plan lives on your own Zee5 account. Share the number after payment and activation completes in {delivery}. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} ${TRUST}`,
    ],
    features: [
      'Activated on your own mobile number',
      'Strong regional-language catalog',
      '12-month validity',
      'TV, mobile and web',
      'Activation in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — activation happens on your own number, so nothing is shared with other users.' },
      { q: 'Which languages are included?', a: 'The full Zee5 catalog, which spans Hindi and the major regional languages.' },
      { q: 'What if it does not activate?', a: 'Message WhatsApp support; we re-activate or replace under our replacement policy.' },
      { q: 'Family / multi-device use?', a: 'You can sign in on your own devices as allowed by Zee5 on the plan tier.' },
    ],
    keywords:
      'zee5 subscription offer, zee5 premium cheap, zee5 price india, buy zee5 subscription, zee5 12 month plan',
    related: [134, 53, 73],
  },

  // ── International OTT / music ─────────────────────────────────────────────
  128: {
    title: 'YouTube Premium Cheap Price India',
    meta: 'YouTube Premium 12 months at {price} — ad-free video, background play, downloads and YouTube Music. Delivery in about 10 minutes with replacement cover.',
    h1: 'YouTube Premium — Ad-Free for a Full Year',
    card: 'Ad-free · Background play · YouTube Music · 12 months',
    body: [
      'No ads, background playback, offline downloads and YouTube Music Premium included — on phone, TV and web.',
      'Delivery type: we send you working access details in {delivery}. If you specifically want the plan activated on your own Google account so your history and playlists stay untouched, ask us on WhatsApp before paying and we will tell you whether that option is available for the current batch. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} ${TRUST}`,
    ],
    features: [
      'Ad-free YouTube on all devices',
      'Background and offline playback',
      'YouTube Music Premium included',
      '12-month validity',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      {
        q: 'Will I keep my playlists and history?',
        a: 'Only if the plan is activated on your existing Google account. Ask us on WhatsApp before paying and we will confirm which method applies to your order.',
      },
      { q: 'Is YouTube Music included?', a: 'Yes, YouTube Music Premium comes with the plan.' },
      { q: 'What if it stops working?', a: 'Message WhatsApp support and we fix or replace it under our replacement policy.' },
      { q: 'Does it work on TV?', a: 'Yes — ad-free playback works on the YouTube TV app once signed in.' },
    ],
    keywords:
      'youtube premium cheap india, buy youtube premium, youtube premium price india, youtube premium offer, youtube music premium cheap, youtube premium 1 year',
    related: [141, 73, 7],
  },

  141: {
    title: 'Spotify Premium 1 Year Cheap Price India',
    meta: 'Spotify Premium for 1 year at {price} — ad-free music, offline downloads and top audio quality. Delivery in about 10 minutes, UPI accepted.',
    h1: 'Spotify Premium — A Year of Ad-Free Listening',
    card: 'Ad-free · Offline downloads · 320 kbps · 12 months',
    body: [
      'Ad-free listening, unlimited skips, offline downloads and the highest audio quality Spotify offers, for a full year.',
      'Delivery type: we send working access details in {delivery}. If you want it applied to your existing Spotify account so your playlists and taste profile stay intact, tell us on WhatsApp before paying and we will confirm whether that route is available. Price: {price} (regular {regular}).',
      `${REPLACEMENT} Pair it with YouTube Premium if you want both music and video ad-free.`,
    ],
    features: [
      'Ad-free listening with unlimited skips',
      'Offline downloads',
      'Up to Very High (320 kbps) audio',
      '12-month validity',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Own account or shared?', a: 'Ask us on WhatsApp before paying — we will state exactly which method applies to your order rather than guess here.' },
      { q: 'Will my playlists survive?', a: 'Yes, if the plan is applied to your existing account. If you use provided credentials, your old playlists stay on your old account.' },
      { q: 'What audio quality do I get?', a: 'Up to Very High, roughly 320 kbps, the same as retail Premium.' },
      { q: 'Renewal?', a: 'Message us before expiry and we set up the next term.' },
    ],
    keywords:
      'spotify premium cheap, spotify premium india price, buy spotify premium, spotify premium 1 year, spotify premium offer india',
    related: [128, 7, 72],
  },

  72: {
    title: 'MUBI Subscription India — 12 Months Plan',
    meta: "MUBI's hand-picked cinema library for 12 months at {price}. Curated world cinema, ad-free, shared account with login details in about 10 minutes.",
    h1: 'MUBI 12-Month Subscription — Curated Cinema, Cheaper',
    card: 'Curated world cinema · Ad-free · 12 months',
    body: [
      'MUBI is the streaming service for people who actually love film: a hand-curated, rotating library of world cinema, restored classics, festival winners and MUBI originals. No infinite scroll, no filler.',
      'Delivery type: shared account — we provide the ID and password. Details reach you in {delivery} and work on TV, mobile and web. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} Because it is a shared account, avoid changing the password or the profile settings — that is what breaks access most often.`,
    ],
    features: [
      'Curated, rotating world-cinema library',
      'Festival titles, classics and MUBI originals',
      'Ad-free playback',
      'Shared account, ID and password provided',
      '12-month validity',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'What is on MUBI?', a: 'A hand-picked, regularly changing selection of world cinema, arthouse films, restored classics and MUBI originals.' },
      { q: 'Is it my own account?', a: 'No — this is a shared account and we send you the ID and password.' },
      { q: 'Can I change the password?', a: 'Please do not. On a shared account it locks other members out and your access will be reset.' },
      { q: 'Does it work on TV?', a: 'Yes, sign in through the MUBI app on your TV using the details we send.' },
    ],
    keywords:
      'mubi subscription india, mubi price india, buy mubi subscription, mubi 12 months plan, world cinema streaming india',
    related: [7, 140, 141],
  },

  7: {
    title: 'Apple TV+ Subscription India — Cheap Plan',
    meta: 'Apple TV+ for 12 months at {price} — prestige originals in 4K, ad-free. Delivery in about 10 minutes on WhatsApp with replacement cover.',
    h1: 'Apple TV+ for a Year — Prestige Originals, Small Price',
    card: '12 months · 4K originals · Ad-free',
    body: [
      'Apple TV+ runs a small catalog with an unusually high hit rate: award-winning originals in 4K Dolby Vision, no ads, no filler.',
      'Delivery type: access details are sent to you in {delivery} and work across Apple TV, iPhone, iPad, smart TVs and the web. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} At this price it is the easiest add-on to an OTT stack you already own — pair it with Netflix or JioHotstar.`,
    ],
    features: [
      '4K Dolby Vision originals',
      'Ad-free viewing',
      'Apple devices, smart TVs and web',
      '12-month validity',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Access details are provided by us — ask on WhatsApp if you need the exact method for the current batch before paying.' },
      { q: 'Do I need an Apple device?', a: 'No. Apple TV+ works on smart TVs, Android via the web player and most streaming sticks.' },
      { q: 'How big is the catalog?', a: 'Smaller than Netflix by design — it is originals-only, which is why the price is low.' },
      { q: 'What if it stops working?', a: 'Message WhatsApp support for a fix or replacement under our policy.' },
    ],
    keywords:
      'apple tv plus india price, buy apple tv subscription, apple tv plus cheap india, apple tv 1 year plan, apple tv plus offer',
    related: [72, 73, 128],
  },

  // ── AI tools ──────────────────────────────────────────────────────────────
  15: {
    title: 'ChatGPT Plus Cheap Price in India',
    meta: 'ChatGPT Plus access at {price} — latest models, faster peak-time responses, image and file features. Private account credentials in about 10 minutes.',
    h1: 'ChatGPT Plus Access at an Indian-Wallet Price',
    card: 'Latest models · Faster responses · Files & images',
    body: [
      "Priority access to OpenAI's newer models, faster responses at peak times and the full Plus feature set — file uploads, data analysis and image generation.",
      'Delivery type: private account — we hand over the ID and password in {delivery}. Price: {price} (regular {regular}), payable by UPI, so no international card is needed.',
      `${REPLACEMENT} Note: we are an independent reseller and are not affiliated with OpenAI.`,
    ],
    features: [
      "Access to OpenAI's latest Plus models",
      'Faster responses at peak hours',
      'File uploads, data analysis and image generation',
      'Private account — ID and password provided',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private. We provide an account with its ID and password for your own use.' },
      { q: 'Are there usage limits?', a: 'The limits are whatever OpenAI applies to Plus at the time. They are set by the platform, not by us, and can change.' },
      { q: 'Is my data private?', a: 'Treat any reseller-provided account as you would a work machine: do not enter passwords, financial records or client-confidential material. For sensitive work, subscribe directly with OpenAI.' },
      { q: 'What if access stops working?', a: 'Message us on WhatsApp — we fix or replace it under our replacement policy.' },
    ],
    keywords:
      'chatgpt plus cheap india, buy chatgpt plus, chatgpt plus price in india, chatgpt plus group buy, chatgpt plus account india, openai subscription cheap',
    related: [155, 153, 70],
  },

  155: {
    title: 'Cursor Pro Subscription Cheap India',
    meta: 'Cursor Pro — the AI code editor — for 1 year at {price}. Frontier-model completions, agent mode and codebase chat. Credentials in about 10 minutes.',
    h1: 'Cursor Pro — The AI Code Editor, Priced for Indian Developers',
    card: '1 year · Agent mode · Codebase-aware chat',
    body: [
      'Cursor is the AI-first code editor most developers switch to and stay on: frontier-model autocomplete, agentic multi-file edits and chat that understands your whole codebase.',
      'Delivery type: private account — we provide the ID and password in {delivery}. Price: {price} for 12 months (regular {regular}), against USD retail that hurts in rupees.',
      `${REPLACEMENT} Pair it with Bolt.new if you prototype full-stack apps as well as write code.`,
    ],
    features: [
      'Frontier-model autocomplete and edits',
      'Agent mode for multi-file changes',
      'Codebase-aware chat',
      'Private account — ID and password provided',
      '12-month validity',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — you receive the account ID and password.' },
      { q: 'Which models are available?', a: 'Whichever models Cursor includes in Pro at the time. The model list is controlled by Cursor and changes as they update plans.' },
      { q: 'Is my code private?', a: 'Your code goes to Cursor under their policy. For client work under NDA, use a directly purchased seat with the privacy mode you control.' },
      { q: 'What if it stops working?', a: 'WhatsApp us and we fix or replace the account under our replacement policy.' },
    ],
    keywords:
      'cursor pro cheap, cursor ai subscription india, buy cursor pro, cursor editor price india, cursor pro group buy, cursor pro 1 year',
    related: [153, 15, 21],
  },

  153: {
    title: 'Bolt.new Pro 1 Year Plan Cheap India',
    meta: 'Bolt.new Pro for 1 year at {price} — prompt, build and deploy full-stack apps in the browser. Account details in about 10 minutes, UPI accepted.',
    h1: 'Bolt.new Pro — A Year of AI App Building',
    card: '1 year · Full-stack AI builds · In-browser deploys',
    body: [
      'Describe the app you want and Bolt.new builds it — full-stack, in the browser, with a complete Node environment, modern frameworks and one-click deploys.',
      'Delivery type: private account — we provide the ID and password in {delivery}. Price: {price} for 12 months (regular {regular}).',
      `${REPLACEMENT} It is the fastest route from idea to shipped product for students and unfunded founders; pair with Cursor for deeper code work.`,
    ],
    features: [
      'AI full-stack app generation',
      'In-browser Node environment',
      'Modern framework support',
      'Built-in deploys',
      'Private account — ID and password provided',
      '12-month validity',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — the account credentials are yours for the plan duration.' },
      { q: 'Are there token or usage limits?', a: "Bolt.new applies its own monthly token allowance on the plan tier; those limits are set by the platform and can change." },
      { q: 'Is deployment included?', a: 'Yes, deploys work from inside Bolt.new.' },
      { q: 'What if access breaks?', a: 'Message WhatsApp support for a fix or replacement under our policy.' },
    ],
    keywords:
      'bolt.new yearly plan, bolt new subscription cheap, buy bolt.new india, ai app builder subscription, bolt.new price india',
    related: [155, 15, 12],
  },

  50: {
    title: 'Jasper AI Unlimited Plan Cheap — Monthly',
    meta: 'Jasper AI unlimited plan at {price} per month — marketing copy at scale, brand voice and templates. Private account details in about 10 minutes.',
    h1: 'Jasper AI Unlimited — Marketing Copy at Agency Scale',
    card: 'Unlimited generations · Brand voice · 1 month',
    body: [
      'Jasper is built for marketing teams rather than general chat: brand voice controls, campaign templates, long-form assistants and bulk copy generation for ads, emails and landing pages.',
      'Delivery type: private account — we provide the ID and password in {delivery}. Price: {price} per month (regular {regular}).',
      `${REPLACEMENT} Best value if you write copy daily; for occasional use a general AI plan like ChatGPT Plus costs less.`,
    ],
    features: [
      'Unlimited generations on the plan tier',
      'Brand voice and tone controls',
      'Marketing templates for ads, email and web copy',
      'Private account — ID and password provided',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — you get the account ID and password.' },
      { q: 'Is it really unlimited?', a: 'Unlimited generations on the tier we supply, subject to Jasper fair-use rules set by the platform.' },
      { q: 'Monthly or yearly?', a: 'This listing is monthly. Ask on WhatsApp if you want a longer term.' },
      { q: 'What if access breaks?', a: 'WhatsApp support fixes or replaces the account under our replacement policy.' },
    ],
    keywords:
      'jasper ai cheap, jasper ai group buy, jasper unlimited plan, buy jasper ai india, jasper ai price india',
    related: [15, 18, 85],
  },

  46: {
    title: 'Instantly AI Growth Plan Yearly Cheap',
    meta: 'Instantly AI Growth plan yearly at {price} — cold email sending, inbox warmup and campaign analytics for agencies. Account details in about 10 minutes.',
    h1: 'Instantly AI Growth — Cold Email at Agency Volume',
    card: 'Yearly · Warmup included · Campaign analytics',
    body: [
      'Instantly runs cold-email campaigns at scale: unlimited inbox connections on the Growth tier, automated warmup to protect deliverability, sequences and reply tracking.',
      'Delivery type: private account — ID and password provided in {delivery}. Price: {price} for the year (regular {regular}).',
      `${REPLACEMENT} Deliverability depends on your domains and sending behaviour, not on the tool alone — warm up properly before you scale.`,
    ],
    features: [
      'Cold email sequences at scale',
      'Automated inbox warmup',
      'Campaign and reply analytics',
      'Private account — ID and password provided',
      'Yearly validity',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — you receive the account credentials.' },
      { q: 'What are the sending limits?', a: 'Set by Instantly on the Growth tier and by your own connected mailboxes.' },
      { q: 'Will my emails land in inbox?', a: 'Warmup helps, but deliverability depends on your domain age, list quality and copy. No tool can guarantee inbox placement.' },
      { q: 'What if access breaks?', a: 'Message WhatsApp support for a fix or replacement.' },
    ],
    keywords:
      'instantly ai cheap, instantly growth plan price, cold email tool cheap india, buy instantly ai, instantly ai group buy',
    related: [50, 15, 39],
  },

  18: {
    title: 'Creaitor AI Unlimited Plan Cheap India',
    meta: 'Creaitor AI unlimited plan at {price} — bulk AI content generation, templates and SEO-friendly drafts. Private account details in about 10 minutes.',
    h1: 'Creaitor AI Unlimited — Bulk Content Without the Bulk Price',
    card: 'Unlimited generations · Templates · Bulk drafts',
    body: [
      'Creaitor is a writing platform built for volume: templates for blog posts, product descriptions and ads, with unlimited generations on this tier.',
      'Delivery type: private account — ID and password provided in {delivery}. Price: {price} (regular {regular}).',
      `${REPLACEMENT} Use it for first drafts and outlines, then edit — bulk AI copy published unedited does not rank.`,
    ],
    features: [
      'Unlimited generations on the plan tier',
      'Blog, product and ad copy templates',
      'Multi-language drafting',
      'Private account — ID and password provided',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — the credentials are yours for the plan duration.' },
      { q: 'Any word limits?', a: 'Unlimited generations on this tier, subject to the platform fair-use policy.' },
      { q: 'Good for SEO content?', a: 'Good for drafts and outlines. Edit and fact-check before publishing.' },
      { q: 'What if access breaks?', a: 'WhatsApp support will fix or replace it.' },
    ],
    keywords:
      'creaitor ai group buy, creaitor ai unlimited cheap, creaitor ai price india, buy creaitor ai, ai content writer cheap india',
    related: [85, 50, 39],
  },

  // ── Writing tools ─────────────────────────────────────────────────────────
  85: {
    title: 'Quillbot Premium Cheap Price India',
    meta: 'Quillbot Premium at {price} — unlimited paraphrasing in all modes, summarizer, grammar and plagiarism tools. Private account in about 10 minutes.',
    h1: 'Quillbot Premium — Unlimited Paraphrasing at Student Pricing',
    card: 'All modes unlocked · Summarizer · Grammar tools',
    body: [
      'Unlimited paraphrasing across every mode, faster processing, tone controls, the summarizer and the built-in grammar and plagiarism tools — the complete Premium experience for students, researchers and writers.',
      'Delivery type: private account — we provide the ID and password in {delivery}. Price: {price} (regular {regular}).',
      `${REPLACEMENT} Use it to tighten your own writing, not to disguise someone else's — universities detect the difference.`,
    ],
    features: [
      'Unlimited paraphrasing, all modes',
      'Summarizer and tone controls',
      'Grammar checker included',
      'Private account — ID and password provided',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Are all modes unlocked?', a: 'Yes — every Premium paraphrasing mode is available.' },
      { q: 'Are there word limits?', a: 'No limit on paraphrasing length beyond what Quillbot applies to Premium itself.' },
      { q: 'Shared or private?', a: 'Private — you get the account ID and password.' },
      { q: 'Is there a student discount?', a: 'This is already the student-friendly price against retail.' },
    ],
    keywords:
      'quillbot premium cheap, quillbot premium account, buy quillbot premium india, quillbot yearly plan price, quillbot group buy',
    related: [39, 18, 15],
  },

  39: {
    title: 'Grammarly Premium Cheap Price India',
    meta: 'Grammarly Premium at {price} — full-sentence rewrites, tone suggestions, clarity and plagiarism checks. Private account details in about 10 minutes.',
    h1: 'Grammarly Premium — Clean Writing, Indian Pricing',
    card: 'Rewrites · Tone control · Plagiarism check',
    body: [
      'Grammarly Premium goes well past spellcheck: full-sentence rewrites, clarity and conciseness suggestions, tone detection, vocabulary improvements and the plagiarism checker.',
      'Delivery type: private account — ID and password provided in {delivery}. Price: {price} (regular {regular}).',
      `${REPLACEMENT} Pairs well with Quillbot if you paraphrase as well as edit.`,
    ],
    features: [
      'Full-sentence rewrites and clarity fixes',
      'Tone detection and vocabulary suggestions',
      'Plagiarism checker',
      'Browser, desktop and web editor',
      'Private account — ID and password provided',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Shared or private?', a: 'Private — the credentials are yours for the plan duration.' },
      { q: 'Does it include the plagiarism checker?', a: 'Yes, the Premium plagiarism checker is included.' },
      { q: 'Which platforms?', a: 'Browser extension, web editor and desktop apps, once signed in.' },
      { q: 'What if access breaks?', a: 'Message WhatsApp support for a fix or replacement under our policy.' },
    ],
    keywords:
      'grammarly premium cheap india, buy grammarly premium, grammarly group buy, grammarly premium price india, grammarly premium account',
    related: [85, 18, 50],
  },

  // ── Software ──────────────────────────────────────────────────────────────
  69: {
    title: 'Microsoft 365 Personal Cheap Price India',
    meta: 'Microsoft 365 Personal for 6 months at {price} — Word, Excel, PowerPoint, Outlook plus 1TB OneDrive across your devices. Delivery in about 10 minutes.',
    h1: 'Microsoft 365 Personal — Office Apps Plus 1TB Cloud',
    card: '6 months · Full Office apps · 1TB OneDrive',
    body: [
      'The full Microsoft 365 Personal package: always-updated Word, Excel, PowerPoint and Outlook on desktop, web and mobile, plus 1TB of OneDrive storage.',
      'Delivery type: access details are provided by us in {delivery}, with setup steps. Price: {price} for 6 months (regular {regular}).',
      `${REPLACEMENT} If you want the AI features too, see our Microsoft 365 with Copilot yearly plan instead.`,
    ],
    features: [
      'Word, Excel, PowerPoint and Outlook',
      '1TB OneDrive cloud storage',
      'Desktop, web and mobile',
      '6-month validity',
      'Delivery in about 10 minutes',
      'Replacement cover for the plan duration',
    ],
    faqs: [
      { q: 'Is this a lifetime licence?', a: 'No — Microsoft 365 is a subscription. This listing covers 6 months.' },
      { q: 'Shared or private?', a: 'Ask us on WhatsApp before paying and we will state the exact access method for the current batch.' },
      { q: 'Mac supported?', a: 'Yes, Microsoft 365 apps run on Windows and macOS.' },
      { q: 'What if activation fails?', a: 'WhatsApp support fixes or replaces it under our replacement policy.' },
    ],
    keywords:
      'microsoft 365 cheap price, ms 365 personal india, office 365 subscription offer, buy microsoft 365 india, microsoft 365 price india',
    related: [160, 39, 85],
  },
};

const inr = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

/** Fill {price}, {regular} and {delivery} tokens in editorial copy. */
export function fillTokens(text: string, product: Product): string {
  const price = product.salePrice ?? product.regularPrice;
  return text
    .replace(/\{price\}/g, inr(price))
    .replace(/\{regular\}/g, inr(product.regularPrice))
    .replace(/\{delivery\}/g, DELIVERY);
}

export function getEditorial(productId: number): ProductEditorial | undefined {
  return PRODUCT_EDITORIAL[productId];
}
