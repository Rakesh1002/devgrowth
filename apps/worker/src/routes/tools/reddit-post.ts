import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { Env } from '../../types/env'
import {
  RedditPostGeneratorSchema,
  type RedditPostResult,
  type TargetSubreddit,
} from '@devgrowth/shared/schemas'

const app = new Hono<{ Bindings: Env }>()

/**
 * AI Model for reasoning/strategy tasks
 */
const AI_MODEL = '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b'

/**
 * Subreddit-specific rules and tips
 */
const SUBREDDIT_INFO: Record<
  TargetSubreddit,
  { rules: string[]; flair: string | null; bestTime: string }
> = {
  sideproject: {
    rules: [
      'Use "Show r/SideProject" flair for launches',
      'Include what you built, why, and tech stack',
      'Be authentic - share the journey, not just the pitch',
      'Respond to every comment to boost engagement',
    ],
    flair: 'Show r/SideProject',
    bestTime: 'Tuesday-Thursday, 9-11am EST',
  },
  indiehackers: {
    rules: [
      'Focus on the indie hacker journey and learnings',
      'Share revenue numbers if comfortable (builds trust)',
      'Ask for specific feedback, not just "what do you think?"',
      'Avoid pure self-promotion - add value first',
    ],
    flair: null,
    bestTime: 'Weekdays, 10am-2pm EST',
  },
  entrepreneur: {
    rules: [
      'Lead with the business problem, not the product',
      'Include metrics and traction if available',
      'Avoid being too salesy - focus on value',
      'Engage genuinely in comments',
    ],
    flair: null,
    bestTime: 'Monday-Wednesday, 8-10am EST',
  },
  startups: {
    rules: [
      'Focus on startup lessons and insights',
      'Be prepared for tough questions',
      'Share your validation process',
      'Include what you learned, not just what you built',
    ],
    flair: null,
    bestTime: 'Tuesday-Thursday, 10am-12pm EST',
  },
  SaaS: {
    rules: [
      'Lead with the pain point you solve',
      'Include pricing model if relevant',
      'Be specific about your target customer',
      'Share your acquisition strategy',
    ],
    flair: null,
    bestTime: 'Weekdays, 9am-12pm EST',
  },
  webdev: {
    rules: [
      'Focus on technical implementation details',
      'Share the tech stack and why you chose it',
      'Include code snippets or architecture decisions',
      'Be prepared for technical feedback',
    ],
    flair: 'Showoff Saturday',
    bestTime: 'Saturday for showoffs, Weekdays for discussions',
  },
}

/**
 * POST /tools/reddit-post - Generate a Reddit launch post
 * This is a public endpoint (no auth required) for lead generation
 */
app.post('/', zValidator('json', RedditPostGeneratorSchema), async (c) => {
  const input = c.req.valid('json')

  try {
    const subredditInfo = SUBREDDIT_INFO[input.targetSubreddit]

    const systemPrompt = `You are an expert at writing Reddit posts that get upvotes and engagement in startup/tech communities. You understand Reddit culture deeply - authenticity over marketing speak, value over promotion, story over pitch.

Your task is to generate a Reddit post for r/${input.targetSubreddit}.

CRITICAL RULES FOR THIS SUBREDDIT:
${subredditInfo.rules.map((r) => `- ${r}`).join('\n')}

REDDIT BEST PRACTICES:
- Start with a hook that creates curiosity
- Use "I" statements - this is a personal story
- Include specific details (numbers, timeframes, challenges)
- End with a clear call-to-action (feedback request, not a sales pitch)
- Keep paragraphs short (2-3 sentences max)
- Use line breaks for readability
- Avoid marketing buzzwords ("revolutionary", "game-changing", etc.)
- Be humble and authentic about challenges faced

OUTPUT FORMAT:
Return a JSON object with exactly these fields:
{
  "title": "A compelling title under 300 chars that creates curiosity",
  "body": "The full post body with proper Reddit markdown formatting"
}

Only return the JSON object, no other text.`

    const userPrompt = `Generate a Reddit launch post for:

Product Name: ${input.productName}
${input.productUrl ? `URL: ${input.productUrl}` : ''}
Problem: ${input.problem}
Solution: ${input.solution}
Target Subreddit: r/${input.targetSubreddit}

Make it authentic, engaging, and likely to get upvotes. Focus on the story and journey, not just the product.`

    const response = await c.env.AI.run(AI_MODEL, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 2000,
      temperature: 0.7,
    })

    if (!response || typeof response !== 'object' || !('response' in response)) {
      throw new Error('Invalid AI response format')
    }

    const aiResponse = (response as { response: string }).response

    // Parse the JSON response from AI
    let parsedPost: { title: string; body: string }
    try {
      // Extract JSON from the response (AI might add extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No JSON found in response')
      }
      parsedPost = JSON.parse(jsonMatch[0])
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse)
      throw new Error('Failed to parse generated post')
    }

    const result: RedditPostResult = {
      title: parsedPost.title,
      body: parsedPost.body,
      subredditTips: subredditInfo.rules,
      bestTimeToPost: subredditInfo.bestTime,
      flairSuggestion: subredditInfo.flair,
    }

    return c.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Reddit post generation error:', error)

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
        error:
          error instanceof Error ? error.message : 'Failed to generate post',
        code: 'GENERATION_ERROR',
      },
      500
    )
  }
})

export const redditPostRoutes = app

