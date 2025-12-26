import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { Env } from '../../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * AI Models
 */
const REASONING_MODEL = '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b'
const CREATIVE_MODEL = '@cf/openai/gpt-oss-120b'

/**
 * Blog Writer Input Schema
 */
export const BlogWriterSchema = z.object({
  topic: z.string().min(10, 'Topic must be at least 10 characters').max(500),
  targetKeyword: z.string().max(100).optional(),
  audience: z.string().min(5, 'Describe your target audience').max(200),
  postType: z.enum(['how_to', 'listicle', 'comparison', 'tutorial', 'thought_leadership']),
  wordCount: z.enum(['500', '1000', '1500', '2000']).default('1000'),
  tone: z.enum(['technical', 'casual', 'professional', 'storytelling']).default('professional'),
  includeCode: z.boolean().default(false),
  productContext: z.string().max(500).optional(),
})

export type BlogWriterInput = z.infer<typeof BlogWriterSchema>

/**
 * Blog Writer Result Schema
 */
export const BlogWriterResultSchema = z.object({
  title: z.string(),
  alternativeTitles: z.array(z.string()),
  metaDescription: z.string(),
  outline: z.array(z.object({
    heading: z.string(),
    subheadings: z.array(z.string()).optional(),
    keyPoints: z.array(z.string()),
  })),
  content: z.string(),
  wordCount: z.number(),
  seoScore: z.number(),
  seoTips: z.array(z.string()),
  imagePrompt: z.string(),
})

export type BlogWriterResult = z.infer<typeof BlogWriterResultSchema>

/**
 * POST /tools/blog-writer - Generate a full blog post with AI
 * This is a public endpoint (no auth required) for lead generation
 */
app.post('/', zValidator('json', BlogWriterSchema), async (c) => {
  const input = c.req.valid('json')

  try {
    // Step 1: Generate outline with reasoning model
    const outlinePrompt = `You are an expert content strategist and SEO specialist.

Create a detailed blog post outline for the following:

TOPIC: ${input.topic}
TARGET KEYWORD: ${input.targetKeyword || 'Not specified'}
AUDIENCE: ${input.audience}
POST TYPE: ${input.postType.replace('_', ' ')}
WORD COUNT TARGET: ${input.wordCount} words
TONE: ${input.tone}
${input.productContext ? `PRODUCT CONTEXT: ${input.productContext}` : ''}

Requirements:
1. Create an SEO-optimized title (and 2 alternatives)
2. Write a compelling meta description (150-160 chars)
3. Structure the outline with H2 and H3 headings
4. Each section should have key points to cover
5. Include a hook/introduction and conclusion sections

Return ONLY a valid JSON object in this exact format:
{
  "title": "Main title here",
  "alternativeTitles": ["Alt 1", "Alt 2"],
  "metaDescription": "Description here (150-160 chars)",
  "outline": [
    {
      "heading": "Introduction",
      "keyPoints": ["Hook", "Thesis", "Preview"]
    },
    {
      "heading": "H2 Section Title",
      "subheadings": ["H3 Subsection if needed"],
      "keyPoints": ["Point 1", "Point 2"]
    }
  ],
  "imagePrompt": "Prompt for featured image generation"
}

No other text, just the JSON.`

    const outlineResponse = await c.env.AI.run(REASONING_MODEL, {
      messages: [
        { role: 'user', content: outlinePrompt },
      ],
      max_tokens: 2000,
      temperature: 0.7,
    })

    if (!outlineResponse || typeof outlineResponse !== 'object' || !('response' in outlineResponse)) {
      throw new Error('Invalid outline generation response')
    }

    const outlineText = (outlineResponse as { response: string }).response

    // Parse outline JSON
    let outlineData: {
      title: string
      alternativeTitles: string[]
      metaDescription: string
      outline: Array<{ heading: string; subheadings?: string[]; keyPoints: string[] }>
      imagePrompt: string
    }

    try {
      const jsonMatch = outlineText.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error('No JSON found')
      outlineData = JSON.parse(jsonMatch[0])
    } catch {
      // Fallback outline
      outlineData = {
        title: `${input.topic}: A Complete Guide`,
        alternativeTitles: [
          `How to Master ${input.topic}`,
          `The Ultimate Guide to ${input.topic}`,
        ],
        metaDescription: `Learn everything you need to know about ${input.topic}. This comprehensive guide covers key strategies, best practices, and actionable tips.`,
        outline: [
          { heading: 'Introduction', keyPoints: ['Hook', 'What you\'ll learn', 'Why it matters'] },
          { heading: 'Understanding the Basics', keyPoints: ['Core concepts', 'Key terms', 'Foundation'] },
          { heading: 'Step-by-Step Guide', keyPoints: ['Step 1', 'Step 2', 'Step 3'] },
          { heading: 'Best Practices', keyPoints: ['Tip 1', 'Tip 2', 'Tip 3'] },
          { heading: 'Conclusion', keyPoints: ['Summary', 'Next steps', 'Call to action'] },
        ],
        imagePrompt: `A professional, modern illustration representing ${input.topic}`,
      }
    }

    // Step 2: Generate full content with creative model
    const contentPrompt = `You are an expert ${input.tone} blog writer targeting ${input.audience}.

Write a complete blog post based on this outline:

TITLE: ${outlineData.title}
OUTLINE:
${outlineData.outline.map((section, i) => 
  `${i + 1}. ${section.heading}
   ${section.subheadings ? section.subheadings.map(s => `   - ${s}`).join('\n') : ''}
   Key points: ${section.keyPoints.join(', ')}`
).join('\n\n')}

REQUIREMENTS:
- Target word count: ${input.wordCount} words
- Tone: ${input.tone}
- ${input.includeCode ? 'Include relevant code examples where appropriate' : 'Focus on concepts without code examples'}
- ${input.targetKeyword ? `Naturally include the keyword "${input.targetKeyword}" throughout` : ''}
- Use markdown formatting (## for H2, ### for H3, **bold**, *italic*, bullet points)
- Start with a compelling hook
- End with a clear call-to-action
- Write for ${input.audience}
${input.productContext ? `- Subtly reference: ${input.productContext}` : ''}

Write the full blog post now. Use markdown formatting.`

    const contentResponse = await c.env.AI.run(CREATIVE_MODEL, {
      messages: [
        { role: 'system', content: `You are an expert ${input.tone} content writer who creates engaging, SEO-friendly blog posts for ${input.audience}.` },
        { role: 'user', content: contentPrompt },
      ],
      max_tokens: 4000,
      temperature: 0.8,
    })

    if (!contentResponse || typeof contentResponse !== 'object' || !('response' in contentResponse)) {
      throw new Error('Invalid content generation response')
    }

    const content = (contentResponse as { response: string }).response

    // Calculate word count
    const wordCount = content.split(/\s+/).filter(w => w.length > 0).length

    // Calculate SEO score
    const seoScore = calculateSeoScore(content, outlineData.title, input.targetKeyword || '')
    const seoTips = generateSeoTips(content, input.targetKeyword || '', wordCount, parseInt(input.wordCount))

    const result: BlogWriterResult = {
      title: outlineData.title,
      alternativeTitles: outlineData.alternativeTitles,
      metaDescription: outlineData.metaDescription,
      outline: outlineData.outline,
      content,
      wordCount,
      seoScore,
      seoTips,
      imagePrompt: outlineData.imagePrompt,
    }

    return c.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Blog writer error:', error)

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
        error: error instanceof Error ? error.message : 'Failed to generate blog post',
        code: 'GENERATION_ERROR',
      },
      500
    )
  }
})

/**
 * Calculate a basic SEO score
 */
function calculateSeoScore(content: string, title: string, keyword: string): number {
  let score = 50 // Base score

  // Title checks
  if (title.length >= 50 && title.length <= 60) score += 10
  else if (title.length >= 40 && title.length <= 70) score += 5

  // Keyword in title
  if (keyword && title.toLowerCase().includes(keyword.toLowerCase())) score += 10

  // Content length
  const wordCount = content.split(/\s+/).length
  if (wordCount >= 1000) score += 10
  if (wordCount >= 1500) score += 5

  // Heading structure
  const h2Count = (content.match(/^##\s/gm) || []).length
  const h3Count = (content.match(/^###\s/gm) || []).length
  if (h2Count >= 3) score += 5
  if (h3Count >= 2) score += 5

  // Keyword density (if provided)
  if (keyword) {
    const keywordCount = (content.toLowerCase().match(new RegExp(keyword.toLowerCase(), 'g')) || []).length
    const density = (keywordCount / wordCount) * 100
    if (density >= 0.5 && density <= 2.5) score += 10
    else if (density > 2.5) score -= 5 // Keyword stuffing
  }

  // Has lists
  if (content.includes('- ') || content.includes('* ')) score += 5

  return Math.min(100, Math.max(0, score))
}

/**
 * Generate SEO improvement tips
 */
function generateSeoTips(content: string, keyword: string, actualWordCount: number, targetWordCount: number): string[] {
  const tips: string[] = []

  // Word count check
  if (actualWordCount < targetWordCount * 0.8) {
    tips.push(`Content is ${targetWordCount - actualWordCount} words short of target. Consider expanding key sections.`)
  }

  // Heading structure
  const h2Count = (content.match(/^##\s/gm) || []).length
  if (h2Count < 3) {
    tips.push('Add more H2 headings to improve content structure and scannability.')
  }

  // Keyword usage
  if (keyword) {
    const keywordCount = (content.toLowerCase().match(new RegExp(keyword.toLowerCase(), 'g')) || []).length
    if (keywordCount < 3) {
      tips.push(`Include your target keyword "${keyword}" more naturally throughout the content.`)
    }
    if (!content.slice(0, 300).toLowerCase().includes(keyword.toLowerCase())) {
      tips.push('Include your target keyword in the first 100-150 words.')
    }
  }

  // Lists check
  if (!content.includes('- ') && !content.includes('* ')) {
    tips.push('Add bullet points or numbered lists to break up text and improve readability.')
  }

  // Internal/external links reminder
  tips.push('Remember to add internal links to related content on your site.')
  tips.push('Include 2-3 authoritative external links to support your claims.')

  return tips.slice(0, 5) // Return top 5 tips
}

export const blogWriterRoutes = app

