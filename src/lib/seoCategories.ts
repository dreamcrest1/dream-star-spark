// SEO landing-page definitions. Each entry becomes a crawlable route with a
// unique title, description, H1 and intro copy, mapped onto a product category.

export interface SeoCategory {
  slug: string;
  /** Category value as stored on products */
  category: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  keywords: string;
}

export const seoCategories: SeoCategory[] = [
  {
    slug: 'ott-subscriptions',
    category: 'Indian OTT',
    name: 'OTT Subscriptions',
    title: 'OTT Subscriptions in India — Cheap Plans | Dreamstar Solution',
    description:
      'Buy Indian OTT subscription plans from ₹99 — Netflix, Prime Video, JioHotstar, SonyLIV and more. Fast activation, UPI checkout and a clear replacement policy.',
    h1: 'OTT Subscriptions in India',
    intro: [
      'Indian OTT subscription plans, priced for real budgets. This page lists every streaming plan we currently supply — Netflix, Amazon Prime Video, JioHotstar, SonyLIV, ZEE5, Aha and more — with the exact price, the plan duration and how each one is delivered before you pay.',
      'Dreamstar Solution is an independent reseller. We are not an official partner, agent or affiliate of any streaming company, and we never present brand logos as endorsements. Each listing states whether the plan is activated on your own email address, provided as shared or group access, or supplied as an activation key, so you know precisely what you are buying.',
      'Orders are processed manually by a human, typically within a few minutes during support hours. You pay over UPI, receive confirmation on WhatsApp, and get access details on the email you provide at checkout. If a plan stops working within its stated validity, our replacement policy applies — read the terms before ordering so expectations are clear on both sides.',
    ],
    keywords:
      'OTT subscription India, cheap Netflix plan India, Prime Video subscription, JioHotstar plan, SonyLIV subscription price',
  },
  {
    slug: 'international-ott',
    category: 'International OTT',
    name: 'International OTT',
    title: 'International OTT Subscriptions India | Dreamstar Solution',
    description:
      'Global streaming plans for Indian buyers — HBO Max, Hulu, Paramount+, Apple TV+ and more. Transparent pricing, quick activation and a written replacement policy.',
    h1: 'International OTT Subscriptions',
    intro: [
      'Streaming services that are hard to buy from India, listed with plain pricing. This page covers international platforms such as HBO Max, Hulu, Paramount+, Peacock and Apple TV+, along with the duration of each plan and the delivery method used.',
      'We are an independent reseller and hold no official partnership with any of these platforms. Where a plan is shared or group access rather than a private account activated on your own email, the listing says so — that distinction matters for profile limits, device counts and password changes.',
      'Availability on international platforms moves faster than on Indian ones, so prices and stock change. If a listing is out of stock or you need a duration that is not shown, message us on WhatsApp and we will confirm before you pay. Every order is covered by the replacement terms linked on each product page.',
    ],
    keywords:
      'international OTT India, HBO Max India subscription, Hulu subscription India, Paramount Plus India, Apple TV Plus plan',
  },
  {
    slug: 'writing-tools',
    category: 'Writing Tools',
    name: 'Writing Tools',
    title: 'Premium Writing Tools Subscriptions India | Dreamstar Solution',
    description:
      'Grammarly, Quillbot, Quetext and other writing and paraphrasing tools at reseller prices. Activated on your email, delivered fast, with clear replacement terms.',
    h1: 'Writing & Paraphrasing Tool Subscriptions',
    intro: [
      'Premium writing software for students, freelancers and content teams — grammar checkers, paraphrasers, plagiarism scanners and long-form writing assistants — at prices well below the retail card rate.',
      'Each listing shows the plan duration and the activation method. Tools activated on your own email give you a private workspace and your own document history. Shared or group-buy access is cheaper but is used alongside other members, so it suits drafting and checking work rather than storing confidential material. We label which is which; we do not blur the difference.',
      'Dreamstar Solution resells these subscriptions independently and is not affiliated with the software vendors named on this page. We do not supply cracked builds, modified installers or bypasses of any kind — everything listed is a genuine subscription plan. Support runs on WhatsApp, and the replacement policy linked on each product page covers access issues inside the stated validity period.',
    ],
    keywords:
      'Grammarly premium India price, Quillbot premium subscription, plagiarism checker subscription India, paraphrasing tool subscription',
  },
  {
    slug: 'software-keys',
    category: 'Software',
    name: 'Software & Windows Keys',
    title: 'Software & Windows Office Keys India | Dreamstar Solution',
    description:
      'Genuine software subscriptions and activation keys — Windows, Office, Adobe and productivity suites — at reseller prices with fast delivery and support on WhatsApp.',
    h1: 'Software Subscriptions & Activation Keys',
    intro: [
      'Desktop software licences and subscription plans for Windows, Microsoft Office, Adobe applications and other productivity suites. Every listing states the licence duration and whether it is delivered as an activation key or as a subscription applied to your own account.',
      'Activation keys are sent after payment along with step-by-step redemption instructions. If a key does not redeem, send us the exact on-screen error over WhatsApp and we will replace it under the terms shown on the product page — that is the fastest route to a working licence.',
      'We resell independently and claim no partnership with Microsoft, Adobe or any other vendor listed here. We do not sell cracked software, patched installers or activation bypasses. If a licence type has restrictions — a single device, a region lock, a specific edition — the product page says so before you buy.',
    ],
    keywords:
      'Windows key India, Microsoft Office key price India, Adobe subscription India, cheap software licence India',
  },
  {
    slug: 'cloud-services',
    category: 'Cloud Services',
    name: 'Cloud Services',
    title: 'Cloud Storage & Design Cloud Plans India | Dreamstar Solution',
    description:
      'Cloud storage, design asset libraries and creative cloud plans at reseller prices. Clear delivery method on every listing, UPI payment and WhatsApp support.',
    h1: 'Cloud Storage & Creative Cloud Plans',
    intro: [
      'Cloud storage upgrades, stock asset libraries and creative cloud plans, listed with the storage limit or asset entitlement, the plan duration and the price you actually pay.',
      'Some plans are applied directly to your own account — you keep the files and the login. Others are shared team seats, which cost less but sit inside a workspace used by other members. Storage plans in particular are worth reading carefully: shared seats are not the right home for private backups, and each product page states which type it is.',
      'Dreamstar Solution is an independent reseller with no official partnership with the providers named here. Delivery is manual and usually completed within minutes during support hours. Access problems inside the stated validity are handled under the replacement policy linked from every product page.',
    ],
    keywords:
      'cloud storage plan India cheap, design asset subscription India, creative cloud plan price India',
  },
  {
    slug: 'video-editing',
    category: 'Video Editing',
    name: 'Video Editing Tools',
    title: 'Video Editing Tool Subscriptions India | Dreamstar Solution',
    description:
      'Video editors, AI video generators and motion tools at reseller prices. Every listing shows plan length and activation type. UPI checkout, support on WhatsApp.',
    h1: 'Video Editing & AI Video Tool Subscriptions',
    intro: [
      'Editing suites, AI video generators, captioning tools and motion-graphics libraries used by creators, agencies and social media teams — priced per plan duration rather than per seat at retail rates.',
      'Rendering credits and export limits differ between plans, so each listing carries the specifics along with the delivery method: activated on your own email, supplied as shared workspace access, or delivered as an activation key. Export watermarks, credit resets and device limits are set by the software vendor, not by us, and are noted where they apply.',
      'We resell independently and are not affiliated with any vendor listed on this page. No cracked builds and no modified installers are sold here. If a tool stops working inside its stated validity, the replacement policy linked from each product page applies — contact us on WhatsApp with the account email used at checkout.',
    ],
    keywords:
      'video editing subscription India, AI video generator subscription India, cheap video editor plan India',
  },
  {
    slug: 'seo-tools',
    category: 'SEO',
    name: 'SEO Tools',
    title: 'SEO Tool Subscriptions India — Group Buy | Dreamstar Solution',
    description:
      'Keyword research, backlink and rank-tracking tool access at group-buy prices. Clear disclosure of shared vs private access on every listing. Fast WhatsApp support.',
    h1: 'SEO Tool Subscriptions & Group Buy Access',
    intro: [
      'Keyword research, backlink analysis, site audit and rank-tracking platforms, available at a fraction of the direct subscription cost through shared access plans.',
      'Most SEO platforms are sold here as group-buy access: several users share one workspace, so you get the data and reports without paying an enterprise price. This is stated openly on every listing. Group access means shared query quotas and, on some platforms, shared project slots — if you need a private workspace with your own saved projects, message us first and we will tell you whether a private plan is available.',
      'Dreamstar Solution has no partnership or affiliation with the SEO platforms named here. Access is delivered after payment with login instructions, and any downtime or access failure inside the stated validity is covered by the replacement policy linked on each product page.',
    ],
    keywords:
      'SEO tools group buy India, keyword research tool subscription India, backlink tool group buy price',
  },
  {
    slug: 'lead-generation',
    category: 'Lead Generation',
    name: 'Lead Generation Tools',
    title: 'Lead Generation Tool Subscriptions India | Dreamstar Solution',
    description:
      'Email finders, B2B database and outreach tool access at reseller prices. Credit limits and access type disclosed on every listing. UPI payment, WhatsApp support.',
    h1: 'Lead Generation & Outreach Tool Subscriptions',
    intro: [
      'Email finders, verified B2B contact databases, LinkedIn prospecting add-ons and cold-outreach platforms used by agencies and sales teams in India, at reseller pricing.',
      'Credits are the thing to check on this category. Each listing shows the monthly credit or export allowance included and whether the plan is a private account on your own email or shared workspace access with a pooled credit balance. Shared plans are cheaper; pooled credits can run out earlier in the month if the workspace is busy, and we say so rather than leaving you to discover it.',
      'We are an independent reseller with no affiliation to the platforms listed here. Use these tools within the sending and data rules of the platform and applicable law. Delivery is manual and typically completed within minutes during support hours, and access failures inside the stated validity fall under the replacement policy linked from each product page.',
    ],
    keywords:
      'lead generation tool India, email finder subscription India, B2B database subscription price India',
  },
];

export const findSeoCategory = (slug?: string) =>
  seoCategories.find((c) => c.slug === slug);
