import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { Env } from '../../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * AI Models
 */
const REASONING_MODEL = '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b'

/**
 * GTM Generator Input Schema
 */
export const GtmGeneratorSchema = z.object({
  productUrl: z.string().url('Invalid URL').optional(),
  productName: z.string().min(2, 'Product name is required').max(100),
  productDescription: z.string().min(20, 'Describe your product in at least 20 characters').max(1000),
  targetAudience: z.string().min(10, 'Describe your target audience').max(500),
  launchDate: z.string().optional(), // ISO date string
  budget: z.enum(['none', 'small', 'medium', 'large']).default('none'),
  stage: z.enum(['pre_launch', 'just_launched', 'early_growth', 'scaling']).default('pre_launch'),
  existingChannels: z.array(z.string()).optional(),
})

export type GtmGeneratorInput = z.infer<typeof GtmGeneratorSchema>

/**
 * GTM Plan Result
 */
export const GtmPlanResultSchema = z.object({
  summary: z.object({
    primaryChannel: z.string(),
    totalTasks: z.number(),
    estimatedHoursPerWeek: z.number(),
    keyMetrics: z.array(z.string()),
  }),
  canvas: z.object({
    targetBeachhead: z.string(),
    icpSummary: z.string(),
    valueProposition: z.string(),
    oneOffering: z.string(),
    oneTrafficSource: z.string(),
    oneConversionStrategy: z.string(),
  }),
  roadmap: z.array(z.object({
    week: z.number(),
    theme: z.string(),
    tasks: z.array(z.object({
      day: z.number(),
      title: z.string(),
      description: z.string(),
      category: z.string(),
      estimatedMinutes: z.number(),
      template: z.string().optional(),
    })),
  })),
  channelStrategy: z.array(z.object({
    channel: z.string(),
    priority: z.enum(['primary', 'secondary', 'experiment']),
    reasoning: z.string(),
    tactics: z.array(z.string()),
  })),
  contentCalendar: z.array(z.object({
    week: z.number(),
    content: z.array(z.object({
      type: z.string(),
      title: z.string(),
      platform: z.string(),
    })),
  })),
})

export type GtmPlanResult = z.infer<typeof GtmPlanResultSchema>

/**
 * POST /tools/gtm-generator - Generate a personalized GTM plan
 * This is a public endpoint (no auth required) for lead generation
 */
app.post('/', zValidator('json', GtmGeneratorSchema), async (c) => {
  const input = c.req.valid('json')

  try {
    const prompt = `You are an expert Go-To-Market strategist for indie hackers and solopreneurs.

Generate a comprehensive 30-day GTM (Go-To-Market) plan for the following product:

PRODUCT: ${input.productName}
DESCRIPTION: ${input.productDescription}
TARGET AUDIENCE: ${input.targetAudience}
STAGE: ${input.stage.replace('_', ' ')}
BUDGET: ${input.budget}
${input.productUrl ? `WEBSITE: ${input.productUrl}` : ''}
${input.launchDate ? `LAUNCH DATE: ${input.launchDate}` : ''}
${input.existingChannels?.length ? `EXISTING CHANNELS: ${input.existingChannels.join(', ')}` : ''}

Create a detailed plan that includes:

1. GTM CANVAS (Rule of One):
   - Target Beachhead: The ONE specific market segment to focus on first
   - ICP Summary: The ONE ideal customer profile
   - Value Proposition: The ONE core problem you solve
   - One Offering: The ONE product/feature to promote
   - One Traffic Source: The ONE primary acquisition channel
   - One Conversion Strategy: The ONE conversion mechanism

2. 4-WEEK ROADMAP:
   For each week, provide 5-7 specific tasks with:
   - Day number (1-30)
   - Title
   - Description
   - Category (reddit, producthunt, seo, email, content, social, community)
   - Estimated minutes
   - Template text if applicable

3. CHANNEL STRATEGY:
   - Recommend 3-4 channels ranked by priority
   - Explain why each channel fits this product
   - Provide specific tactics for each

4. CONTENT CALENDAR:
   - What to publish each week
   - Platform and content type

Return ONLY valid JSON in this exact format:
{
  "summary": {
    "primaryChannel": "reddit",
    "totalTasks": 25,
    "estimatedHoursPerWeek": 5,
    "keyMetrics": ["signups", "activation_rate", "weekly_active_users"]
  },
  "canvas": {
    "targetBeachhead": "...",
    "icpSummary": "...",
    "valueProposition": "...",
    "oneOffering": "...",
    "oneTrafficSource": "...",
    "oneConversionStrategy": "..."
  },
  "roadmap": [
    {
      "week": 1,
      "theme": "Foundation & First Post",
      "tasks": [
        {
          "day": 1,
          "title": "Set up Reddit account",
          "description": "Create or optimize your Reddit account...",
          "category": "reddit",
          "estimatedMinutes": 15,
          "template": "Optional template text"
        }
      ]
    }
  ],
  "channelStrategy": [
    {
      "channel": "Reddit",
      "priority": "primary",
      "reasoning": "...",
      "tactics": ["tactic 1", "tactic 2"]
    }
  ],
  "contentCalendar": [
    {
      "week": 1,
      "content": [
        {"type": "post", "title": "Launch story", "platform": "Reddit"}
      ]
    }
  ]
}

Make the plan specific, actionable, and realistic for a solo founder with limited time.
Focus on ${input.budget === 'none' ? 'zero-budget organic tactics' : 'a mix of organic and paid tactics'}.
No other text, just the JSON.`

    const response = await c.env.AI.run(REASONING_MODEL, {
      messages: [
        { role: 'user', content: prompt },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    })

    if (!response || typeof response !== 'object' || !('response' in response)) {
      throw new Error('Invalid AI response format')
    }

    const aiResponse = (response as { response: string }).response

    // Parse the JSON response
    let result: GtmPlanResult
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No JSON found in response')
      }
      result = JSON.parse(jsonMatch[0])

      // Validate structure
      if (!result.summary || !result.canvas || !result.roadmap) {
        throw new Error('Invalid response structure')
      }
    } catch (parseError) {
      console.error('Failed to parse GTM plan:', aiResponse)
      
      // Return a fallback plan
      result = generateFallbackPlan(input)
    }

    return c.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('GTM Generator error:', error)

    if (error instanceof Error && error.message.includes('rate limit')) {
      return c.json(
        {
          success: false,
          error: 'AI service is busy. Please try again in a moment.',
          code: 'RATE_LIMITED',
        },
        429
      )
    }

    return c.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate GTM plan',
        code: 'GENERATION_ERROR',
      },
      500
    )
  }
})

/**
 * Generate a fallback GTM plan when AI fails
 */
function generateFallbackPlan(input: GtmGeneratorInput): GtmPlanResult {
  return {
    summary: {
      primaryChannel: 'reddit',
      totalTasks: 20,
      estimatedHoursPerWeek: 5,
      keyMetrics: ['signups', 'activation_rate', 'weekly_active_users'],
    },
    canvas: {
      targetBeachhead: `Early adopters looking for ${input.productName.toLowerCase()} solutions`,
      icpSummary: input.targetAudience,
      valueProposition: input.productDescription,
      oneOffering: input.productName,
      oneTrafficSource: 'Reddit (r/SideProject, r/IndieHackers)',
      oneConversionStrategy: 'Free trial with email capture',
    },
    roadmap: [
      {
        week: 1,
        theme: 'Foundation & First Post',
        tasks: [
          {
            day: 1,
            title: 'Set up Reddit account',
            description: 'Create or optimize your Reddit account with a clear bio and karma building.',
            category: 'reddit',
            estimatedMinutes: 15,
          },
          {
            day: 2,
            title: 'Research relevant subreddits',
            description: 'Find 5-10 subreddits where your target audience hangs out.',
            category: 'reddit',
            estimatedMinutes: 30,
          },
          {
            day: 3,
            title: 'Draft your launch post',
            description: 'Write an authentic story about why you built this product.',
            category: 'reddit',
            estimatedMinutes: 45,
            template: `[Show-off Saturday] ${input.productName} - A tool I built to solve my own problem\n\nHey everyone! I've been working on ${input.productName} and wanted to share it with you...`,
          },
          {
            day: 5,
            title: 'Post to r/SideProject',
            description: 'Share your launch post and engage with comments.',
            category: 'reddit',
            estimatedMinutes: 20,
          },
        ],
      },
      {
        week: 2,
        theme: 'Community Engagement',
        tasks: [
          {
            day: 8,
            title: 'Reply to 5 relevant Reddit threads',
            description: 'Find threads where your product could help and provide genuine value.',
            category: 'community',
            estimatedMinutes: 30,
          },
          {
            day: 10,
            title: 'Post to r/IndieHackers',
            description: 'Share your progress update or ask for feedback.',
            category: 'reddit',
            estimatedMinutes: 25,
          },
          {
            day: 12,
            title: 'Write a "lessons learned" post',
            description: 'Share what you\'ve learned building your product.',
            category: 'content',
            estimatedMinutes: 45,
          },
        ],
      },
      {
        week: 3,
        theme: 'Content & SEO Foundation',
        tasks: [
          {
            day: 15,
            title: 'Check and fix OG tags',
            description: 'Use DevGrowth OG Checker to verify your social previews.',
            category: 'seo',
            estimatedMinutes: 20,
          },
          {
            day: 17,
            title: 'Write your first blog post',
            description: 'Create a how-to guide related to your product.',
            category: 'content',
            estimatedMinutes: 60,
          },
          {
            day: 19,
            title: 'Share blog post on Twitter',
            description: 'Turn your blog post into a thread.',
            category: 'social',
            estimatedMinutes: 20,
          },
        ],
      },
      {
        week: 4,
        theme: 'Scaling & Optimization',
        tasks: [
          {
            day: 22,
            title: 'Analyze Reddit post performance',
            description: 'Review what worked, double down on winning content.',
            category: 'reddit',
            estimatedMinutes: 20,
          },
          {
            day: 24,
            title: 'Set up email capture',
            description: 'Add a lead magnet or newsletter signup.',
            category: 'email',
            estimatedMinutes: 30,
          },
          {
            day: 26,
            title: 'Prepare Product Hunt launch',
            description: 'Draft your PH tagline, description, and visuals.',
            category: 'producthunt',
            estimatedMinutes: 45,
          },
          {
            day: 28,
            title: 'Cross-post content to Dev.to',
            description: 'Repurpose your blog post for developer audiences.',
            category: 'content',
            estimatedMinutes: 20,
          },
          {
            day: 30,
            title: 'Review and plan next 30 days',
            description: 'Analyze metrics, identify winning channels, plan next phase.',
            category: 'other',
            estimatedMinutes: 30,
          },
        ],
      },
    ],
    channelStrategy: [
      {
        channel: 'Reddit',
        priority: 'primary',
        reasoning: 'Direct access to early adopters, free, high engagement potential for developer/indie products.',
        tactics: [
          'Post authentic launch stories on r/SideProject',
          'Engage in relevant threads before posting',
          'Use Show-off Saturday format',
        ],
      },
      {
        channel: 'Twitter/X',
        priority: 'secondary',
        reasoning: 'Build in public, connect with other builders, amplify content.',
        tactics: [
          'Share daily updates on progress',
          'Turn blog posts into threads',
          'Engage with indie hacker community',
        ],
      },
      {
        channel: 'SEO',
        priority: 'experiment',
        reasoning: 'Long-term organic traffic, compounds over time.',
        tactics: [
          'Write how-to guides targeting problem keywords',
          'Optimize landing page meta tags',
          'Build backlinks through guest posts',
        ],
      },
    ],
    contentCalendar: [
      {
        week: 1,
        content: [
          { type: 'post', title: 'Launch story', platform: 'Reddit' },
        ],
      },
      {
        week: 2,
        content: [
          { type: 'post', title: 'Progress update', platform: 'Reddit' },
          { type: 'thread', title: 'Building in public update', platform: 'Twitter' },
        ],
      },
      {
        week: 3,
        content: [
          { type: 'blog', title: 'How-to guide', platform: 'Website' },
          { type: 'thread', title: 'Blog post thread', platform: 'Twitter' },
        ],
      },
      {
        week: 4,
        content: [
          { type: 'post', title: 'Lessons learned', platform: 'Reddit' },
          { type: 'article', title: 'Technical deep dive', platform: 'Dev.to' },
        ],
      },
    ],
  }
}

export const gtmGeneratorRoutes = app

