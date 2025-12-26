import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import * as cheerio from 'cheerio'
import type { Env } from '../../types/env'
import { OGCheckQuerySchema, type OGMetaData } from '@devgrowth/shared/schemas'

const app = new Hono<{ Bindings: Env }>()

/**
 * GET /tools/og-check - Validate Open Graph meta tags for a URL
 * This is a public endpoint (no auth required) for lead generation
 */
app.get('/og-check', zValidator('query', OGCheckQuerySchema), async (c) => {
  const { url } = c.req.valid('query')

  try {
    // Fetch the URL with a reasonable timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'DevGrowth OG Checker Bot/1.0 (+https://devgrowth.app/tools/og-check)',
        Accept: 'text/html,application/xhtml+xml',
      },
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      return c.json(
        {
          success: false,
          error: `Failed to fetch URL: ${response.status} ${response.statusText}`,
          code: 'FETCH_ERROR',
        },
        400
      )
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('text/html')) {
      return c.json(
        {
          success: false,
          error: 'URL does not return HTML content',
          code: 'INVALID_CONTENT_TYPE',
        },
        400
      )
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // Extract Open Graph meta tags
    const ogData: OGMetaData = {
      url,
      title:
        $('meta[property="og:title"]').attr('content') ||
        $('title').text() ||
        null,
      description:
        $('meta[property="og:description"]').attr('content') ||
        $('meta[name="description"]').attr('content') ||
        null,
      image: $('meta[property="og:image"]').attr('content') || null,
      siteName: $('meta[property="og:site_name"]').attr('content') || null,
      type: $('meta[property="og:type"]').attr('content') || null,
      twitterCard: $('meta[name="twitter:card"]').attr('content') || null,
      twitterTitle: $('meta[name="twitter:title"]').attr('content') || null,
      twitterDescription:
        $('meta[name="twitter:description"]').attr('content') || null,
      twitterImage: $('meta[name="twitter:image"]').attr('content') || null,
    }

    // Validate and provide recommendations
    const issues: string[] = []
    const recommendations: string[] = []

    if (!ogData.title) {
      issues.push('Missing og:title')
      recommendations.push(
        'Add <meta property="og:title" content="Your Page Title"> to your HTML head'
      )
    } else if (ogData.title.length > 60) {
      issues.push('og:title is too long (>60 characters)')
      recommendations.push(
        'Keep your og:title under 60 characters for best display'
      )
    }

    if (!ogData.description) {
      issues.push('Missing og:description')
      recommendations.push(
        'Add <meta property="og:description" content="Your page description"> to your HTML head'
      )
    } else if (ogData.description.length > 200) {
      issues.push('og:description is too long (>200 characters)')
      recommendations.push(
        'Keep your og:description under 200 characters for best display'
      )
    }

    if (!ogData.image) {
      issues.push('Missing og:image')
      recommendations.push(
        'Add <meta property="og:image" content="https://example.com/image.png"> for rich previews on social media'
      )
    } else {
      // Check if image URL is absolute
      try {
        new URL(ogData.image)
      } catch {
        issues.push('og:image should be an absolute URL')
        recommendations.push(
          'Use absolute URLs for og:image (e.g., https://example.com/image.png)'
        )
      }
    }

    if (!ogData.twitterCard) {
      issues.push('Missing twitter:card')
      recommendations.push(
        'Add <meta name="twitter:card" content="summary_large_image"> for Twitter previews'
      )
    }

    const score = calculateOGScore(ogData)

    return c.json({
      success: true,
      data: {
        metadata: ogData,
        score,
        issues,
        recommendations,
        previewUrls: {
          facebook: `https://developers.facebook.com/tools/debug/?q=${encodeURIComponent(url)}`,
          twitter: `https://cards-dev.twitter.com/validator`,
          linkedin: `https://www.linkedin.com/post-inspector/inspect/${encodeURIComponent(url)}`,
        },
      },
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return c.json(
        {
          success: false,
          error: 'Request timeout - URL took too long to respond',
          code: 'TIMEOUT',
        },
        408
      )
    }

    console.error('OG Check error:', error)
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
 * Calculate a score for OG tag completeness (0-100)
 */
function calculateOGScore(ogData: OGMetaData): number {
  let score = 0
  const weights = {
    title: 25,
    description: 20,
    image: 30,
    siteName: 5,
    type: 5,
    twitterCard: 10,
    twitterImage: 5,
  }

  if (ogData.title) score += weights.title
  if (ogData.description) score += weights.description
  if (ogData.image) score += weights.image
  if (ogData.siteName) score += weights.siteName
  if (ogData.type) score += weights.type
  if (ogData.twitterCard) score += weights.twitterCard
  if (ogData.twitterImage || ogData.image) score += weights.twitterImage

  return score
}

export const ogCheckerRoutes = app

