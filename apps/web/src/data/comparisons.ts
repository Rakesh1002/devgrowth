/**
 * Programmatic SEO: Comparison Pages
 * Auto-generated comparison content for high-intent keywords
 */

export interface ComparisonProduct {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  website: string;
  pricing: {
    type: 'free' | 'freemium' | 'paid' | 'enterprise';
    startingPrice?: string;
    freeTrialDays?: number;
  };
  features: {
    name: string;
    available: boolean;
    notes?: string;
  }[];
  pros: string[];
  cons: string[];
  bestFor: string;
  rating: number;
}

export interface Comparison {
  slug: string;
  product1: ComparisonProduct;
  product2: ComparisonProduct;
  category: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  verdict: string;
  useCase1: string;
  useCase2: string;
}

// Competitor data for programmatic pages
export const competitors: ComparisonProduct[] = [
  {
    name: 'Notion',
    slug: 'notion',
    tagline: 'The all-in-one workspace',
    description: 'Notion is a workspace that combines notes, docs, wikis, and project management in one tool.',
    website: 'https://notion.so',
    pricing: {
      type: 'freemium',
      startingPrice: '$8/month',
      freeTrialDays: 0
    },
    features: [
      { name: 'GTM Planning', available: true, notes: 'Via templates' },
      { name: 'AI-Powered Tools', available: true, notes: 'Notion AI add-on' },
      { name: 'Free Marketing Tools', available: false },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: true, notes: 'Manual setup' },
      { name: 'Integration Hub', available: true },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Highly flexible and customizable',
      'Great for documentation',
      'Strong community templates',
      'Good collaboration features'
    ],
    cons: [
      'Steep learning curve',
      'Can be overwhelming for simple use cases',
      'Not marketing-focused',
      'No built-in marketing tools'
    ],
    bestFor: 'Teams needing a flexible documentation and project management tool',
    rating: 4.5
  },
  {
    name: 'Trello',
    slug: 'trello',
    tagline: 'Organize anything, together',
    description: 'Trello is a visual project management tool using boards, lists, and cards.',
    website: 'https://trello.com',
    pricing: {
      type: 'freemium',
      startingPrice: '$5/month',
      freeTrialDays: 14
    },
    features: [
      { name: 'GTM Planning', available: true, notes: 'Via power-ups' },
      { name: 'AI-Powered Tools', available: false },
      { name: 'Free Marketing Tools', available: false },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: true, notes: 'Timeline view' },
      { name: 'Integration Hub', available: true },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Very easy to use',
      'Visual kanban boards',
      'Good free tier',
      'Many integrations'
    ],
    cons: [
      'Limited for complex projects',
      'No marketing features',
      'Power-ups cost extra',
      'Not AI-powered'
    ],
    bestFor: 'Simple task and project management',
    rating: 4.3
  },
  {
    name: 'Linear',
    slug: 'linear',
    tagline: 'The issue tracking tool you\'ll enjoy using',
    description: 'Linear is a modern issue tracking and project management tool built for software teams.',
    website: 'https://linear.app',
    pricing: {
      type: 'freemium',
      startingPrice: '$8/month',
      freeTrialDays: 0
    },
    features: [
      { name: 'GTM Planning', available: false },
      { name: 'AI-Powered Tools', available: true, notes: 'Issue suggestions' },
      { name: 'Free Marketing Tools', available: false },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: true },
      { name: 'Integration Hub', available: true },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Beautiful, fast interface',
      'Great for dev teams',
      'Excellent keyboard shortcuts',
      'GitHub integration'
    ],
    cons: [
      'Engineering-focused only',
      'No marketing tools',
      'Not for non-technical users',
      'Limited customization'
    ],
    bestFor: 'Software development teams needing fast issue tracking',
    rating: 4.7
  },
  {
    name: 'Monday.com',
    slug: 'monday',
    tagline: 'Work OS for any team',
    description: 'Monday.com is a work operating system that powers teams to run projects and workflows.',
    website: 'https://monday.com',
    pricing: {
      type: 'paid',
      startingPrice: '$9/seat/month',
      freeTrialDays: 14
    },
    features: [
      { name: 'GTM Planning', available: true, notes: 'Marketing templates' },
      { name: 'AI-Powered Tools', available: true },
      { name: 'Free Marketing Tools', available: false },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: true },
      { name: 'Integration Hub', available: true },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Very visual interface',
      'Marketing templates available',
      'Strong automations',
      'Good reporting'
    ],
    cons: [
      'Expensive for solopreneurs',
      'Complex pricing',
      'Can be overwhelming',
      'No free marketing tools'
    ],
    bestFor: 'Teams needing visual project management with automations',
    rating: 4.4
  },
  {
    name: 'Jasper AI',
    slug: 'jasper',
    tagline: 'AI content platform for marketing teams',
    description: 'Jasper is an AI writing assistant designed for marketing and content creation.',
    website: 'https://jasper.ai',
    pricing: {
      type: 'paid',
      startingPrice: '$49/month',
      freeTrialDays: 7
    },
    features: [
      { name: 'GTM Planning', available: false },
      { name: 'AI-Powered Tools', available: true, notes: 'Core feature' },
      { name: 'Free Marketing Tools', available: false },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: false },
      { name: 'Integration Hub', available: true },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Excellent AI writing',
      'Many templates',
      'Brand voice training',
      'Good for long-form content'
    ],
    cons: [
      'Very expensive',
      'No strategy tools',
      'Credit-based limits',
      'No free tier'
    ],
    bestFor: 'Marketing teams needing AI-powered content creation',
    rating: 4.3
  },
  {
    name: 'Copy.ai',
    slug: 'copy-ai',
    tagline: 'AI-powered copywriting',
    description: 'Copy.ai is an AI copywriting tool that helps create marketing copy and content.',
    website: 'https://copy.ai',
    pricing: {
      type: 'freemium',
      startingPrice: '$49/month',
      freeTrialDays: 0
    },
    features: [
      { name: 'GTM Planning', available: false },
      { name: 'AI-Powered Tools', available: true, notes: 'Core feature' },
      { name: 'Free Marketing Tools', available: true, notes: 'Limited' },
      { name: 'ICP Analysis', available: false },
      { name: 'Roadmap Generation', available: false },
      { name: 'Integration Hub', available: false },
      { name: 'Solopreneur Focus', available: false },
    ],
    pros: [
      'Good free tier',
      'Many copy templates',
      'Easy to use',
      'Quick outputs'
    ],
    cons: [
      'Limited strategy tools',
      'No GTM planning',
      'Basic integrations',
      'Quality varies'
    ],
    bestFor: 'Quick AI-generated marketing copy',
    rating: 4.2
  }
];

// DevGrowth as comparison baseline
export const devgrowth: ComparisonProduct = {
  name: 'DevGrowth',
  slug: 'devgrowth',
  tagline: 'Marketing OS for Solopreneurs',
  description: 'DevGrowth is an AI-powered marketing operating system designed specifically for solo founders and indie hackers.',
  website: 'https://devgrowth.app',
  pricing: {
    type: 'freemium',
    startingPrice: '$0',
    freeTrialDays: 0
  },
  features: [
    { name: 'GTM Planning', available: true, notes: 'AI-powered' },
    { name: 'AI-Powered Tools', available: true, notes: 'DeepSeek + GPT' },
    { name: 'Free Marketing Tools', available: true, notes: '6+ tools' },
    { name: 'ICP Analysis', available: true },
    { name: 'Roadmap Generation', available: true, notes: 'AI-generated' },
    { name: 'Integration Hub', available: true },
    { name: 'Solopreneur Focus', available: true, notes: 'Core focus' },
  ],
  pros: [
    'Built specifically for solopreneurs',
    'Free marketing tools included',
    'AI-powered GTM planning',
    'All-in-one marketing OS',
    'No team required'
  ],
  cons: [
    'Newer platform',
    'Smaller community',
    'Limited enterprise features'
  ],
  bestFor: 'Solo founders and indie hackers who need an all-in-one marketing solution',
  rating: 4.8
};

// Generate comparison pages
export function generateComparison(competitor: ComparisonProduct): Comparison {
  const featuresList = competitor.features.map(f => f.name);
  const devgrowthWins = devgrowth.features.filter(f => f.available && !competitor.features.find(cf => cf.name === f.name && cf.available)).map(f => f.name);
  const competitorWins = competitor.features.filter(f => f.available && !devgrowth.features.find(df => df.name === f.name && df.available)).map(f => f.name);
  
  return {
    slug: `devgrowth-vs-${competitor.slug}`,
    product1: devgrowth,
    product2: competitor,
    category: 'Marketing & GTM Tools',
    metaTitle: `DevGrowth vs ${competitor.name} (2025) | Best for Solopreneurs?`,
    metaDescription: `Compare DevGrowth and ${competitor.name} for solopreneur marketing. Features, pricing, and which is better for indie hackers and solo founders.`,
    intro: `Looking for the best marketing tool for your solo venture? This comparison breaks down DevGrowth vs ${competitor.name} to help you choose the right platform for your needs.

Both tools serve different purposes in the marketing stack. ${competitor.name} focuses on ${competitor.bestFor.toLowerCase()}, while DevGrowth is built specifically as a marketing operating system for solopreneurs.`,
    verdict: devgrowthWins.length > competitorWins.length 
      ? `**DevGrowth is the better choice** if you're a solopreneur looking for an all-in-one marketing solution with free tools and AI-powered GTM planning. ${competitor.name} might be better if you specifically need ${competitor.bestFor.toLowerCase()}.`
      : `Both tools have their strengths. Choose **DevGrowth** for solopreneur-focused marketing with free tools, or **${competitor.name}** if you need ${competitor.bestFor.toLowerCase()}.`,
    useCase1: `Choose DevGrowth if you're a solo founder who needs free marketing tools, AI-powered GTM planning, and an all-in-one marketing operating system without the complexity of enterprise tools.`,
    useCase2: `Choose ${competitor.name} if you ${competitor.bestFor.toLowerCase()} and don't need solopreneur-specific features like ICP analysis or free marketing tools.`
  };
}

// All comparisons
export const comparisons: Comparison[] = competitors.map(generateComparison);

// Helper functions
export function getComparisonBySlug(slug: string): Comparison | undefined {
  return comparisons.find(c => c.slug === slug);
}

export function getAllComparisonSlugs(): string[] {
  return comparisons.map(c => c.slug);
}

