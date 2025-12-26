import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { Env } from '../../types/env'
import {
  HeadlineGraderSchema,
  type HeadlineGradeResult,
} from '@devgrowth/shared/schemas'

const app = new Hono<{ Bindings: Env }>()

/**
 * AI Model for creative content tasks
 */
const AI_MODEL = '@cf/openai/gpt-oss-120b'

/**
 * POST /tools/headline-grader - Grade and improve a landing page headline
 * This is a public endpoint (no auth required) for lead generation
 */
app.post('/', zValidator('json', HeadlineGraderSchema), async (c) => {
  const input = c.req.valid('json')

  try {
    const systemPrompt = `You are an expert copywriter who specializes in high-converting landing page headlines. You understand the psychology of headlines and what makes people click.

Your task is to grade a headline and provide improvements.

HEADLINE GRADING CRITERIA:
1. Clarity (0-25 points): Is it immediately clear what the product does?
2. Value Proposition (0-25 points): Does it communicate a clear benefit?
3. Specificity (0-25 points): Does it use specific language vs vague claims?
4. Emotional Appeal (0-25 points): Does it create curiosity or address pain?

COMMON ISSUES TO CHECK:
- Too vague or generic ("The best solution for...")
- Feature-focused instead of benefit-focused
- Too long (ideal: 6-12 words)
- Missing power words
- No clear target audience
- Buzzword overload
- Weak verbs

WHAT MAKES A GREAT HEADLINE:
- Addresses a specific pain point
- Promises a clear outcome
- Uses numbers when relevant
- Creates urgency or curiosity
- Speaks directly to the target audience
- Uses strong, active verbs

OUTPUT FORMAT:
Return a JSON object with exactly these fields:
{
  "score": <number 0-100>,
  "issues": ["issue 1", "issue 2"],
  "strengths": ["strength 1", "strength 2"],
  "alternatives": [
    {"headline": "Better headline 1", "reasoning": "Why this works better"},
    {"headline": "Better headline 2", "reasoning": "Why this works better"},
    {"headline": "Better headline 3", "reasoning": "Why this works better"}
  ]
}

Only return the JSON object, no other text.`

    const userPrompt = `Grade this landing page headline and provide 3 improved alternatives:

Headline: "${input.headline}"
${input.productType ? `Product Type: ${input.productType}` : ''}
${input.targetAudience ? `Target Audience: ${input.targetAudience}` : ''}

Be specific about what works and what doesn't. The alternatives should be progressively better versions.`

    const response = await c.env.AI.run(AI_MODEL, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 1500,
      temperature: 0.7,
    })

    if (!response || typeof response !== 'object' || !('response' in response)) {
      throw new Error('Invalid AI response format')
    }

    const aiResponse = (response as { response: string }).response

    // Parse the JSON response from AI
    let parsedResult: HeadlineGradeResult
    try {
      // Extract JSON from the response (AI might add extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error('No JSON found in response')
      }
      parsedResult = JSON.parse(jsonMatch[0])

      // Validate the structure
      if (
        typeof parsedResult.score !== 'number' ||
        !Array.isArray(parsedResult.issues) ||
        !Array.isArray(parsedResult.strengths) ||
        !Array.isArray(parsedResult.alternatives)
      ) {
        throw new Error('Invalid response structure')
      }

      // Clamp score to 0-100
      parsedResult.score = Math.max(0, Math.min(100, parsedResult.score))
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse)
      throw new Error('Failed to parse headline analysis')
    }

    return c.json({
      success: true,
      data: parsedResult,
    })
  } catch (error) {
    console.error('Headline grader error:', error)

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
          error instanceof Error
            ? error.message
            : 'Failed to analyze headline',
        code: 'ANALYSIS_ERROR',
      },
      500
    )
  }
})

export const headlineGraderRoutes = app

