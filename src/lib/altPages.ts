// Competitor-alternative landing pages.
//
// Ground rule: we make factual claims only about our own service. We do not
// state prices, uptime, tool counts or ratings for other providers — those
// change constantly and we cannot verify them. Each page describes what to
// check on ANY group-buy provider (including us) and what we commit to.

export interface AltPage {
  slug: string;
  competitor: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** What buyers usually search for when they type "<competitor> alternative" */
  whyLooking: string[];
  focusCategories: { label: string; href: string }[];
}

export const altPages: AltPage[] = [
  {
    slug: 'toolsurf-alternative',
    competitor: 'Toolsurf',
    title: 'Toolsurf Alternative in India — Dreamstar Solution',
    description:
      'Looking for a Toolsurf alternative? Compare on the things that matter: access type, delivery time, replacement policy and UPI payment. Honest checklist inside.',
    h1: 'Looking for a Toolsurf alternative?',
    lead:
      'If you are searching for an alternative, you already know what group buy is — you are trying to work out who to trust with the next payment. This page is a checklist for evaluating any provider in this niche, and a straight account of how Dreamstar Solution works so you can compare like for like.',
    whyLooking: [
      'Access stopped working mid-plan and replacement took too long',
      'It was unclear whether a plan was a private account or shared workspace access',
      'Payment options did not include a straightforward UPI flow',
      'Support went quiet after the sale',
    ],
    focusCategories: [
      { label: 'SEO tools', href: '/seo-tools' },
      { label: 'AI tools', href: '/ai-tools' },
      { label: 'Writing tools', href: '/writing-tools' },
    ],
  },
  {
    slug: 'flikover-alternative',
    competitor: 'Flikover',
    title: 'Flikover Alternative for Group Buy Tools | Dreamstar Solution',
    description:
      'A Flikover alternative for Indian buyers: shared vs private access stated upfront, manual delivery in minutes, UPI checkout and a written replacement policy.',
    h1: 'Looking for a Flikover alternative?',
    lead:
      'Group-buy providers look identical from the outside — same brand logos, similar prices, similar promises. The difference shows up after payment. Here is what to check before you switch, and exactly how we operate.',
    whyLooking: [
      'Shared workspaces were too crowded and credits ran out early in the month',
      'No clear answer on what happens when a tool changes its login policy',
      'Wanted a seller reachable on WhatsApp during Indian working hours',
      'Needed an invoice-friendly, UPI-based payment flow',
    ],
    focusCategories: [
      { label: 'SEO tools', href: '/seo-tools' },
      { label: 'Lead generation tools', href: '/lead-generation' },
      { label: 'Cloud & design plans', href: '/cloud-services' },
    ],
  },
  {
    slug: 'toolszap-alternative',
    competitor: 'ToolsZap',
    title: 'ToolsZap Alternative — Group Buy Tools India | Dreamstar',
    description:
      'A ToolsZap alternative for group buy tools in India. Access type disclosed per plan, human delivery, WhatsApp support and clear replacement terms. Compare here.',
    h1: 'Looking for a ToolsZap alternative?',
    lead:
      'Before you move your subscriptions somewhere new, it is worth knowing what actually differs between providers. Almost all of it comes down to four things: what type of access you get, how fast a human responds, what the replacement rule is, and whether the price holds at renewal.',
    whyLooking: [
      'Plan renewals were priced differently from the first purchase',
      'Access details arrived late or needed repeated follow-up',
      'Wanted a provider that states shared vs private access on the listing itself',
      'Needed a specific tool that was permanently out of stock',
    ],
    focusCategories: [
      { label: 'AI tools', href: '/ai-tools' },
      { label: 'Video editing tools', href: '/video-editing' },
      { label: 'SEO tools', href: '/seo-tools' },
    ],
  },
  {
    slug: 'seotooladda-alternative',
    competitor: 'SEOToolAdda',
    title: 'SEOToolAdda Alternative — SEO Group Buy India | Dreamstar',
    description:
      'An SEOToolAdda alternative for SEO group buy access in India. Shared-access limits stated upfront, UPI payment, WhatsApp support and a written replacement policy.',
    h1: 'Looking for an SEOToolAdda alternative?',
    lead:
      'SEO group buy lives or dies on workspace quality: how many people share a seat, how often logins break, and how quickly someone fixes it. This page explains how we run shared access and what we will and will not promise.',
    whyLooking: [
      'Shared SEO workspaces were logging out mid-audit',
      'Project slots were taken up by other members',
      'Query quotas exhausted before the month ended',
      'No clarity on which platforms were private vs pooled',
    ],
    focusCategories: [
      { label: 'SEO tools', href: '/seo-tools' },
      { label: 'Lead generation tools', href: '/lead-generation' },
      { label: 'Writing tools', href: '/writing-tools' },
    ],
  },
];

export const findAltPage = (slug?: string) => altPages.find((p) => p.slug === slug);

/** Shared, verifiable commitments used on every alternative page. */
export const dreamstarCommitments: { title: string; body: string }[] = [
  {
    title: 'Access type is on the listing, not in the fine print',
    body: 'Every product page states whether the plan is activated on your own email, supplied as shared/group workspace access, or delivered as an activation key. Shared access is cheaper and we say so plainly instead of describing it as "premium account".',
  },
  {
    title: 'A human processes every order',
    body: 'Orders are fulfilled manually, normally within a few minutes during support hours (Mon–Sun, 9 AM – 9 PM IST). Nothing is auto-generated, which is slower than a bot but means a person has actually checked your order.',
  },
  {
    title: 'UPI checkout',
    body: 'Payment runs over UPI through our gateway, so you can pay from any UPI app and keep the transaction record in your own bank statement.',
  },
  {
    title: 'Written replacement policy',
    body: 'If a plan fails inside its stated validity, the replacement terms published on our terms page apply. The policy is written down before you buy rather than negotiated after something breaks.',
  },
  {
    title: 'No cracked software, no bypasses',
    body: 'We resell genuine subscriptions and licences only. We do not supply cracked builds, modified installers, activation bypasses or "premium unlocked" APKs, and we are not an official partner or affiliate of the brands we resell.',
  },
  {
    title: 'Support on WhatsApp, one conversation',
    body: 'Pre-sales questions and post-sales issues go through the same WhatsApp number, so you are not re-explaining your order to a ticket queue.',
  },
];
