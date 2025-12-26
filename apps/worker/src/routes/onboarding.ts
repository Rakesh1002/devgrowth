import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { z } from 'zod'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import {
  onboardingProgress,
  projects,
} from '@devgrowth/db/schema'
import { UpdateOnboardingSchema, ChannelQuizAnswersSchema } from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware
app.use('*', authMiddleware)

// Channel recommendation weights
const CHANNEL_WEIGHTS = {
  reddit: {
    productType: { b2b_saas: 3, devtool: 4, oss: 5, b2c_app: 2, mobile: 2, marketplace: 2, other: 2 },
    timeAvailability: { minimal: 2, moderate: 4, significant: 3 },
    budgetAvailability: { none: 5, small: 4, medium: 3, large: 2 },
    contentComfort: { low: 2, medium: 4, high: 5 },
    technicalComfort: { low: 2, medium: 3, high: 4 },
  },
  producthunt: {
    productType: { b2b_saas: 4, devtool: 5, oss: 4, b2c_app: 3, mobile: 3, marketplace: 3, other: 2 },
    timeAvailability: { minimal: 3, moderate: 4, significant: 5 },
    budgetAvailability: { none: 4, small: 4, medium: 3, large: 3 },
    contentComfort: { low: 2, medium: 3, high: 4 },
    technicalComfort: { low: 3, medium: 4, high: 5 },
  },
  seo: {
    productType: { b2b_saas: 4, devtool: 3, oss: 2, b2c_app: 4, mobile: 2, marketplace: 5, other: 3 },
    timeAvailability: { minimal: 1, moderate: 3, significant: 5 },
    budgetAvailability: { none: 2, small: 3, medium: 4, large: 5 },
    contentComfort: { low: 2, medium: 4, high: 5 },
    technicalComfort: { low: 3, medium: 4, high: 5 },
  },
  content: {
    productType: { b2b_saas: 4, devtool: 3, oss: 3, b2c_app: 3, mobile: 2, marketplace: 3, other: 3 },
    timeAvailability: { minimal: 1, moderate: 3, significant: 5 },
    budgetAvailability: { none: 4, small: 4, medium: 3, large: 2 },
    contentComfort: { low: 1, medium: 3, high: 5 },
    technicalComfort: { low: 4, medium: 4, high: 4 },
  },
  social: {
    productType: { b2b_saas: 3, devtool: 2, oss: 3, b2c_app: 5, mobile: 5, marketplace: 4, other: 3 },
    timeAvailability: { minimal: 2, moderate: 4, significant: 4 },
    budgetAvailability: { none: 4, small: 4, medium: 3, large: 2 },
    contentComfort: { low: 2, medium: 4, high: 5 },
    technicalComfort: { low: 5, medium: 4, high: 3 },
  },
  email: {
    productType: { b2b_saas: 5, devtool: 3, oss: 2, b2c_app: 3, mobile: 3, marketplace: 4, other: 3 },
    timeAvailability: { minimal: 3, moderate: 4, significant: 4 },
    budgetAvailability: { none: 2, small: 3, medium: 4, large: 5 },
    contentComfort: { low: 2, medium: 4, high: 5 },
    technicalComfort: { low: 4, medium: 4, high: 4 },
  },
  community: {
    productType: { b2b_saas: 3, devtool: 4, oss: 5, b2c_app: 3, mobile: 2, marketplace: 3, other: 3 },
    timeAvailability: { minimal: 1, moderate: 3, significant: 5 },
    budgetAvailability: { none: 4, small: 4, medium: 3, large: 2 },
    contentComfort: { low: 3, medium: 4, high: 5 },
    technicalComfort: { low: 3, medium: 4, high: 5 },
  },
} as const

/**
 * Calculate recommended channel based on quiz answers
 */
function calculateRecommendedChannel(
  answers: z.infer<typeof ChannelQuizAnswersSchema>
): string {
  const scores: Record<string, number> = {}

  for (const [channel, weights] of Object.entries(CHANNEL_WEIGHTS)) {
    let score = 0
    score += weights.productType[answers.productType] || 2
    score += weights.timeAvailability[answers.timeAvailability] || 2
    score += weights.budgetAvailability[answers.budgetAvailability] || 2
    score += weights.contentComfort[answers.contentComfort] || 2
    score += weights.technicalComfort[answers.technicalComfort] || 2
    
    // Boost if they have existing skills in this area
    if (answers.existingSkills.includes(channel)) {
      score += 3
    }
    
    scores[channel] = score
  }

  // Find highest scoring channel
  let maxScore = 0
  let recommended = 'reddit' // default
  for (const [channel, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      recommended = channel
    }
  }

  return recommended
}

/**
 * GET /api/onboarding - Get onboarding progress
 */
app.get('/', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  let progress = await db
    .select()
    .from(onboardingProgress)
    .where(eq(onboardingProgress.userId, auth.user.id))
    .get()

  // Create if doesn't exist
  if (!progress) {
    progress = await db
      .insert(onboardingProgress)
      .values({
        id: nanoid(),
        userId: auth.user.id,
      })
      .returning()
      .get()
  }

  return c.json({
    success: true,
    data: {
      ...progress,
      completedSteps: progress.completedSteps ? JSON.parse(progress.completedSteps) : [],
      channelQuizAnswers: progress.channelQuizAnswers ? JSON.parse(progress.channelQuizAnswers) : null,
    },
  })
})

/**
 * PUT /api/onboarding - Update onboarding progress
 */
app.put('/', zValidator('json', UpdateOnboardingSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const body = c.req.valid('json')

  let progress = await db
    .select()
    .from(onboardingProgress)
    .where(eq(onboardingProgress.userId, auth.user.id))
    .get()

  if (!progress) {
    progress = await db
      .insert(onboardingProgress)
      .values({
        id: nanoid(),
        userId: auth.user.id,
      })
      .returning()
      .get()
  }

  // Process updates
  const updates: Record<string, any> = {
    updatedAt: new Date(),
  }

  if (body.currentStep !== undefined) updates.currentStep = body.currentStep
  if (body.productAnalysisComplete !== undefined) updates.productAnalysisComplete = body.productAnalysisComplete
  if (body.icpComplete !== undefined) updates.icpComplete = body.icpComplete
  if (body.channelSelectionComplete !== undefined) updates.channelSelectionComplete = body.channelSelectionComplete
  if (body.canvasComplete !== undefined) updates.canvasComplete = body.canvasComplete
  if (body.roadmapGenerated !== undefined) updates.roadmapGenerated = body.roadmapGenerated
  if (body.recommendedChannel !== undefined) updates.recommendedChannel = body.recommendedChannel

  if (body.completedSteps !== undefined) {
    updates.completedSteps = JSON.stringify(body.completedSteps)
  }

  if (body.channelQuizAnswers !== undefined) {
    updates.channelQuizAnswers = JSON.stringify(body.channelQuizAnswers)
    // Calculate recommended channel
    updates.recommendedChannel = calculateRecommendedChannel(body.channelQuizAnswers)
    updates.channelSelectionComplete = true
  }

  const updated = await db
    .update(onboardingProgress)
    .set(updates)
    .where(eq(onboardingProgress.id, progress.id))
    .returning()
    .get()

  return c.json({
    success: true,
    data: {
      ...updated,
      completedSteps: updated.completedSteps ? JSON.parse(updated.completedSteps) : [],
      channelQuizAnswers: updated.channelQuizAnswers ? JSON.parse(updated.channelQuizAnswers) : null,
    },
  })
})

/**
 * POST /api/onboarding/link-project - Link a project to onboarding
 */
app.post(
  '/link-project',
  zValidator('json', z.object({ projectId: z.string() })),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const { projectId } = c.req.valid('json')

    // Verify project ownership
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .get()

    if (!project || project.userId !== auth.user.id) {
      return c.json(
        { success: false, error: 'Project not found', code: 'NOT_FOUND' },
        404
      )
    }

    let progress = await db
      .select()
      .from(onboardingProgress)
      .where(eq(onboardingProgress.userId, auth.user.id))
      .get()

    if (!progress) {
      progress = await db
        .insert(onboardingProgress)
        .values({
          id: nanoid(),
          userId: auth.user.id,
          projectId,
        })
        .returning()
        .get()
    } else {
      progress = await db
        .update(onboardingProgress)
        .set({ projectId, updatedAt: new Date() })
        .where(eq(onboardingProgress.id, progress.id))
        .returning()
        .get()
    }

    return c.json({
      success: true,
      data: {
        ...progress,
        completedSteps: progress.completedSteps ? JSON.parse(progress.completedSteps) : [],
        channelQuizAnswers: progress.channelQuizAnswers ? JSON.parse(progress.channelQuizAnswers) : null,
      },
    })
  }
)

/**
 * POST /api/onboarding/submit-quiz - Submit channel quiz and get recommendation
 */
app.post(
  '/submit-quiz',
  zValidator('json', ChannelQuizAnswersSchema),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const quizAnswers = c.req.valid('json')

    const recommendedChannel = calculateRecommendedChannel(quizAnswers)

    let progress = await db
      .select()
      .from(onboardingProgress)
      .where(eq(onboardingProgress.userId, auth.user.id))
      .get()

    if (!progress) {
      progress = await db
        .insert(onboardingProgress)
        .values({
          id: nanoid(),
          userId: auth.user.id,
          channelQuizAnswers: JSON.stringify(quizAnswers),
          recommendedChannel,
          channelSelectionComplete: true,
        })
        .returning()
        .get()
    } else {
      progress = await db
        .update(onboardingProgress)
        .set({
          channelQuizAnswers: JSON.stringify(quizAnswers),
          recommendedChannel,
          channelSelectionComplete: true,
          updatedAt: new Date(),
        })
        .where(eq(onboardingProgress.id, progress.id))
        .returning()
        .get()
    }

    // Generate channel explanation
    const channelExplanations: Record<string, { name: string; why: string; nextSteps: string[] }> = {
      reddit: {
        name: 'Reddit Marketing',
        why: 'Based on your technical product and available time, Reddit communities like r/SideProject and r/IndieHackers are perfect for reaching developers and early adopters who appreciate authentic conversations.',
        nextSteps: [
          'Identify 3-5 subreddits where your target audience hangs out',
          'Spend 1-2 weeks engaging genuinely before any self-promotion',
          'Create a launch post using our Reddit Post Generator',
        ],
      },
      producthunt: {
        name: 'Product Hunt Launch',
        why: 'Your developer tool is an excellent fit for Product Hunt! The community loves well-crafted dev tools and your technical background will help you engage authentically.',
        nextSteps: [
          'Prepare compelling visuals and demo video',
          'Build a "ship page" before launch',
          'Engage with the community for 2-4 weeks pre-launch',
        ],
      },
      seo: {
        name: 'SEO & Content',
        why: 'For sustainable, long-term growth, SEO will compound over time. Your ability to create technical content positions you well for ranking in developer searches.',
        nextSteps: [
          'Identify 10-20 long-tail keywords your audience searches',
          'Create a content calendar with 2-4 posts per month',
          'Optimize your landing page for primary keywords',
        ],
      },
      content: {
        name: 'Content Marketing',
        why: 'Your comfort with content creation makes this your superpower. Technical tutorials and insights will establish you as an authority.',
        nextSteps: [
          'Start with 1 pillar piece of content',
          'Repurpose into tweets, LinkedIn posts, and short videos',
          'Build an email list from day one',
        ],
      },
      social: {
        name: 'Social Media (Twitter/X)',
        why: 'Building in public on Twitter/X is ideal for reaching developers and potential early adopters. Your product type resonates well with social audiences.',
        nextSteps: [
          'Commit to posting daily (start small, 1-2 tweets)',
          'Share your journey, wins, and learnings',
          'Engage with other builders in your space',
        ],
      },
      email: {
        name: 'Email Marketing',
        why: 'For B2B/SaaS, email remains the highest-converting channel. Your budget and time allow for proper nurturing sequences.',
        nextSteps: [
          'Set up a lead magnet (free tool, guide, or checklist)',
          'Create a 5-email welcome sequence',
          'Plan weekly or bi-weekly newsletter',
        ],
      },
      community: {
        name: 'Community Building',
        why: 'Your open-source/developer focus makes community building natural. Engaged communities become your best advocates.',
        nextSteps: [
          'Start a Discord or Slack community',
          'Engage daily with community members',
          'Create exclusive content for community members',
        ],
      },
    }

    return c.json({
      success: true,
      data: {
        recommendedChannel,
        explanation: channelExplanations[recommendedChannel] || channelExplanations.reddit,
        quizAnswers,
      },
    })
  }
)

/**
 * POST /api/onboarding/complete-step - Mark a step as complete
 */
app.post(
  '/complete-step',
  zValidator('json', z.object({ step: z.number().min(1).max(6) })),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const { step } = c.req.valid('json')

    let progress = await db
      .select()
      .from(onboardingProgress)
      .where(eq(onboardingProgress.userId, auth.user.id))
      .get()

    if (!progress) {
      progress = await db
        .insert(onboardingProgress)
        .values({
          id: nanoid(),
          userId: auth.user.id,
          completedSteps: JSON.stringify([step]),
          currentStep: step + 1,
        })
        .returning()
        .get()
    } else {
      const completedSteps = progress.completedSteps
        ? JSON.parse(progress.completedSteps)
        : []
      
      if (!completedSteps.includes(step)) {
        completedSteps.push(step)
      }

      progress = await db
        .update(onboardingProgress)
        .set({
          completedSteps: JSON.stringify(completedSteps),
          currentStep: Math.max(progress.currentStep, step + 1),
          updatedAt: new Date(),
        })
        .where(eq(onboardingProgress.id, progress.id))
        .returning()
        .get()
    }

    return c.json({
      success: true,
      data: {
        ...progress,
        completedSteps: progress.completedSteps ? JSON.parse(progress.completedSteps) : [],
        channelQuizAnswers: progress.channelQuizAnswers ? JSON.parse(progress.channelQuizAnswers) : null,
      },
    })
  }
)

/**
 * POST /api/onboarding/reset - Reset onboarding progress
 */
app.post('/reset', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  await db
    .delete(onboardingProgress)
    .where(eq(onboardingProgress.userId, auth.user.id))

  const newProgress = await db
    .insert(onboardingProgress)
    .values({
      id: nanoid(),
      userId: auth.user.id,
    })
    .returning()
    .get()

  return c.json({
    success: true,
    data: {
      ...newProgress,
      completedSteps: [],
      channelQuizAnswers: null,
    },
  })
})

export const onboardingRoutes = app

