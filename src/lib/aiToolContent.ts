// Auto-generates rich product detail content for an AI tool from its name + meta.
import type { AiTool } from '@/data/aiTools';

const CATEGORY_RULES: Array<{ match: RegExp; category: string; tagline: string; features: string[] }> = [
  {
    match: /chatgpt|claude|gemini|perplexity|grok|copilot|merlin|manus|gpt/i,
    category: 'AI Chat Assistant',
    tagline: 'Next-gen AI assistant for writing, coding, research and brainstorming.',
    features: [
      'Unlimited high-quality responses',
      'Latest frontier model access',
      'File uploads & vision support',
      'Advanced reasoning & code generation',
      'Priority access during peak hours',
      'Custom instructions & memory',
    ],
  },
  {
    match: /eleven\s*labs|murf|speechify|descript|wispr|deepgram|fireflies|granola/i,
    category: 'AI Voice & Audio',
    tagline: 'Studio-grade AI voice generation, transcription and audio editing.',
    features: [
      'Ultra-realistic AI voices',
      'Multi-language support',
      'Voice cloning capability',
      'High-quality audio export',
      'Commercial usage rights',
      'API access included',
    ],
  },
  {
    match: /canva|figma|adobe|photoshop|illustrator|gamma|framer|magic\s*patterns|tilda|slidebean/i,
    category: 'Design & Creativity',
    tagline: 'Professional design tools with premium templates and assets.',
    features: [
      'Premium templates & assets library',
      'Brand kit & team collaboration',
      'High-resolution exports',
      'AI-powered design suggestions',
      'Unlimited storage',
      'Commercial license included',
    ],
  },
  {
    match: /lovable|cursor|bolt|replit|warp|retool|flutter|pycharm|n8n|make\.com|relay|gumloop|momen|guideless/i,
    category: 'Developer & Automation',
    tagline: 'Build, ship and automate faster with premium developer tools.',
    features: [
      'Unlimited projects & deployments',
      'Premium AI code generation',
      'Private repositories',
      'Team collaboration features',
      'Priority compute resources',
      'Advanced integrations & APIs',
    ],
  },
  {
    match: /notion|clickup|linear|loom|grammarly|intercom|posthog|mobbin|question\s*pro|chatprd|rezi|leads/i,
    category: 'Productivity & SaaS',
    tagline: 'Boost your team productivity with industry-leading SaaS.',
    features: [
      'Full premium feature unlock',
      'Unlimited workspaces / projects',
      'Advanced analytics & reporting',
      'Team collaboration tools',
      'Priority customer support',
      'Integrations with 100+ apps',
    ],
  },
  {
    match: /microsoft\s*365|office|one\s*drive|copilot/i,
    category: 'Microsoft Office',
    tagline: 'Complete Microsoft 365 productivity suite with Copilot AI.',
    features: [
      'Word, Excel, PowerPoint, Outlook',
      '1TB OneDrive cloud storage',
      'Microsoft Copilot AI built-in',
      'Install on multiple devices',
      'Always up-to-date apps',
      'Premium email & calendar',
    ],
  },
  {
    match: /nord\s*vpn|express\s*vpn|surfshark|vpn/i,
    category: 'VPN & Privacy',
    tagline: 'Secure, fast and private VPN for browsing anywhere.',
    features: [
      'Servers in 60+ countries',
      'No-logs policy',
      'Lightning-fast speeds',
      'Works on all devices',
      'Stream geo-blocked content',
      'Kill switch & double VPN',
    ],
  },
  {
    match: /coursera|datacamp|edx/i,
    category: 'Learning Platform',
    tagline: 'Unlimited access to world-class courses and certifications.',
    features: [
      'Unlimited course access',
      'Verified certificates',
      'Hands-on projects',
      'Career path guidance',
      'Downloadable for offline study',
      'Top university content',
    ],
  },
  {
    match: /supabase|firecrawl|vapi|deepgram|replicate|algolia/i,
    category: 'AI & Backend Infrastructure',
    tagline: 'Premium credits & infra for AI apps and backend services.',
    features: [
      'Pre-loaded usage credits',
      'Higher rate limits',
      'Production-grade infra',
      'Priority support',
      'Advanced features unlocked',
      'API & SDK access',
    ],
  },
];

const DEFAULT_RULE = {
  category: 'Premium Subscription',
  tagline: 'Unlock the full power of premium with zero limits.',
  features: [
    'Full premium feature unlock',
    'Unlimited usage on your plan',
    'Priority access & speed',
    'Latest features as they launch',
    'Multi-device support',
    'Hassle-free activation',
  ],
};

export interface ToolContent {
  category: string;
  tagline: string;
  features: string[];
  faqs: { q: string; a: string }[];
  howItWorks: string[];
  whatYouGet: string[];
}

export function generateToolContent(tool: AiTool): ToolContent {
  const rule = CATEGORY_RULES.find((r) => r.match.test(tool.name)) ?? DEFAULT_RULE;

  const isOwnAccount = /private\s*account|custom\s*username|key\s*will/i.test(tool.activation);
  const isOnYourMail = /customer\s*mail/i.test(tool.activation);

  const whatYouGet = [
    `${tool.validity || 'Premium'} access to ${tool.name}`,
    'Genuine subscription — not a cracked version',
    isOwnAccount
      ? 'Private account credentials delivered to you'
      : 'Activation on your own email / account',
    'Full premium features unlocked',
    '24×7 WhatsApp support if anything breaks',
  ];

  const howItWorks = [
    'Click Buy Now and complete the secure UPI payment.',
    "You'll be redirected to WhatsApp with your order details.",
    isOwnAccount
      ? 'We share private login credentials within minutes.'
      : isOnYourMail
        ? 'Share your email — we activate the subscription on it within minutes.'
        : 'Activation details are shared on WhatsApp within minutes.',
    `Enjoy ${tool.name} for the full ${tool.validity || 'subscription'} duration.`,
  ];

  const faqs = [
    {
      q: 'Is this a genuine subscription?',
      a: `Yes. ${tool.name} is activated through the official platform. You get all premium features as advertised by the provider.`,
    },
    {
      q: 'How fast is the activation?',
      a: 'Most orders are activated within 5–30 minutes. For some plans it can take a few hours during off-hours.',
    },
    {
      q: 'What if it stops working?',
      a: `We offer free replacement for the full ${tool.validity || 'subscription'} duration. Just message us on WhatsApp.`,
    },
    {
      q: 'Will I be able to use it on multiple devices?',
      a: 'Yes — within the limits set by the official provider for your plan.',
    },
    {
      q: 'Do you offer refunds?',
      a: 'If we fail to activate your subscription, you get a full refund. Refunds are not offered once the subscription is active.',
    },
  ];

  return {
    category: rule.category,
    tagline: rule.tagline,
    features: rule.features,
    faqs,
    howItWorks,
    whatYouGet,
  };
}
