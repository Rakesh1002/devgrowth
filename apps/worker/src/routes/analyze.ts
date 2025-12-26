import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import * as cheerio from 'cheerio'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { projects, productAnalysis } from '@devgrowth/db/schema'
import { AnalyzeUrlSchema } from '@devgrowth/shared/schemas'
import type { AnalysisJobMessage } from '../types/queue'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * Known technology patterns for detection
 */
const TECH_PATTERNS: Record<string, RegExp[]> = {
  'Next.js': [/next/i, /_next\//],
  React: [/react/i, /\breact-dom\b/i],
  Vue: [/vue/i, /vuejs/i],
  Svelte: [/svelte/i],
  Angular: [/angular/i, /ng-/],
  Tailwind: [/tailwind/i],
  Bootstrap: [/bootstrap/i],
  WordPress: [/wp-content/i, /wordpress/i],
  Shopify: [/shopify/i, /cdn\.shopify/i],
  Vercel: [/vercel/i, /\.vercel\.app/],
  Netlify: [/netlify/i],
  Cloudflare: [/cloudflare/i],
  Stripe: [/stripe/i, /js\.stripe\.com/],
  Firebase: [/firebase/i],
  Supabase: [/supabase/i],
  AWS: [/amazonaws/i, /cloudfront/i],
  Google: [/google-analytics/i, /googletagmanager/i, /gtag/i],
}

/**
 * POST /api/analyze - Start analyzing a URL for a project
 */
app.post('/', zValidator('json', AnalyzeUrlSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const { projectId, url } = c.req.valid('json')

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get()

  if (!project) {
    return c.json(
      {
        success: false,
        error: 'Project not found',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  if (project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Access denied to this project',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Check if analysis already exists
  const existingAnalysis = await db
    .select()
    .from(productAnalysis)
    .where(eq(productAnalysis.projectId, projectId))
    .get()

  if (existingAnalysis && existingAnalysis.status === 'completed') {
    return c.json({
      success: true,
      data: {
        id: existingAnalysis.id,
        status: existingAnalysis.status,
        message: 'Analysis already exists',
      },
    })
  }

  try {
    // Fetch and parse the URL
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'DevGrowth Analyzer Bot/1.0 (+https://devgrowth.app)',
        Accept: 'text/html,application/xhtml+xml',
      },
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      return c.json(
        {
          success: false,
          error: `Failed to fetch URL: ${response.status}`,
          code: 'FETCH_ERROR',
        },
        400
      )
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // Extract page data
    const pageTitle = $('title').text().trim() || null
    const metaDescription =
      $('meta[name="description"]').attr('content')?.trim() ||
      $('meta[property="og:description"]').attr('content')?.trim() ||
      null

    // Extract headings
    const headings: string[] = []
    $('h1, h2, h3').each((_, el) => {
      const text = $(el).text().trim()
      if (text && text.length < 200) {
        headings.push(text)
      }
    })

    // Detect tech stack from HTML
    const techStack = new Set<string>()
    const fullHtml = html.toLowerCase()

    for (const [tech, patterns] of Object.entries(TECH_PATTERNS)) {
      for (const pattern of patterns) {
        if (pattern.test(fullHtml)) {
          techStack.add(tech)
          break
        }
      }
    }

    // Extract visible text (limited)
    $('script, style, nav, footer, header').remove()
    const visibleText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 2000)

    // Create or update analysis record
    const analysisId = existingAnalysis?.id || nanoid()

    if (existingAnalysis) {
      await db
        .update(productAnalysis)
        .set({
          status: 'pending',
          url,
          pageTitle,
          metaDescription,
          headings: JSON.stringify(headings.slice(0, 20)),
          techStack: JSON.stringify(Array.from(techStack)),
        })
        .where(eq(productAnalysis.id, existingAnalysis.id))
    } else {
      await db.insert(productAnalysis).values({
        id: analysisId,
        projectId,
        url,
        status: 'pending',
        pageTitle,
        metaDescription,
        headings: JSON.stringify(headings.slice(0, 20)),
        techStack: JSON.stringify(Array.from(techStack)),
      })
    }

    // Queue AI analysis job
    const queueMessage: AnalysisJobMessage = {
      type: 'ANALYSIS',
      analysisId,
      generationId: analysisId,
      projectId,
      userId: auth.user.id,
      url,
      timestamp: Date.now(),
      extractedData: {
        pageTitle,
        metaDescription,
        headings: headings.slice(0, 10),
        techStack: Array.from(techStack),
        visibleText: visibleText.slice(0, 1500),
      },
    }

    await c.env.QUEUE.send(queueMessage)

    return c.json(
      {
        success: true,
        data: {
          id: analysisId,
          status: 'pending',
          message: 'Analysis started',
        },
      },
      202
    )
  } catch (error) {
    console.error('Analysis error:', error)

    if (error instanceof Error && error.name === 'AbortError') {
      return c.json(
        {
          success: false,
          error: 'URL took too long to respond',
          code: 'TIMEOUT',
        },
        408
      )
    }

    return c.json(
      {
        success: false,
        error: 'Failed to analyze URL',
        code: 'ANALYSIS_ERROR',
      },
      500
    )
  }
})

/**
 * GET /api/analyze/:projectId - Get analysis for a project
 */
app.get('/:projectId', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.param('projectId')

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get()

  if (!project || project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Project not found or access denied',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  const analysis = await db
    .select()
    .from(productAnalysis)
    .where(eq(productAnalysis.projectId, projectId))
    .get()

  if (!analysis) {
    return c.json(
      {
        success: false,
        error: 'No analysis found for this project',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  // Parse JSON fields
  const result = {
    ...analysis,
    techStack: analysis.techStack ? JSON.parse(analysis.techStack) : null,
    headings: analysis.headings ? JSON.parse(analysis.headings) : null,
    competitors: analysis.competitors ? JSON.parse(analysis.competitors) : null,
  }

  return c.json({
    success: true,
    data: result,
  })
})

export const analyzeRoutes = app

