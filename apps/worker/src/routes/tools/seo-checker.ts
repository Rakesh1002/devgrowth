import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import * as cheerio from 'cheerio'
import type { Env } from '../../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * SEO Checker Input Schema
 */
export const SeoCheckerSchema = z.object({
  url: z.string().url('Invalid URL provided'),
})

export type SeoCheckerInput = z.infer<typeof SeoCheckerSchema>

/**
 * SEO Check Result Item
 */
interface SeoCheckItem {
  category: 'meta' | 'content' | 'technical' | 'mobile' | 'performance'
  name: string
  status: 'pass' | 'warn' | 'fail'
  value: string | number | null
  recommendation: string | null
  priority: 'high' | 'medium' | 'low'
}

/**
 * SEO Checker Result Schema
 */
export const SeoCheckerResultSchema = z.object({
  url: z.string(),
  score: z.number(),
  grade: z.enum(['A', 'B', 'C', 'D', 'F']),
  checks: z.array(z.object({
    category: z.enum(['meta', 'content', 'technical', 'mobile', 'performance']),
    name: z.string(),
    status: z.enum(['pass', 'warn', 'fail']),
    value: z.union([z.string(), z.number()]).nullable(),
    recommendation: z.string().nullable(),
    priority: z.enum(['high', 'medium', 'low']),
  })),
  summary: z.object({
    passed: z.number(),
    warnings: z.number(),
    failed: z.number(),
    total: z.number(),
  }),
  metadata: z.object({
    title: z.string().nullable(),
    description: z.string().nullable(),
    canonical: z.string().nullable(),
    robots: z.string().nullable(),
    ogImage: z.string().nullable(),
  }),
})

export type SeoCheckerResult = z.infer<typeof SeoCheckerResultSchema>

/**
 * GET /tools/seo-checker - Run SEO audit on a URL
 * This is a public endpoint (no auth required) for lead generation
 */
app.get('/', zValidator('query', SeoCheckerSchema), async (c) => {
  const { url } = c.req.valid('query')

  try {
    // Fetch the URL
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'DevGrowth SEO Checker Bot/1.0 (+https://devgrowth.app/tools/seo-checker)',
        'Accept': 'text/html,application/xhtml+xml',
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

    const checks: SeoCheckItem[] = []

    // ============================================
    // META TAGS CHECKS
    // ============================================

    // Title tag
    const title = $('title').text().trim()
    if (!title) {
      checks.push({
        category: 'meta',
        name: 'Title Tag',
        status: 'fail',
        value: null,
        recommendation: 'Add a <title> tag to your page. Titles should be 50-60 characters.',
        priority: 'high',
      })
    } else if (title.length < 30) {
      checks.push({
        category: 'meta',
        name: 'Title Tag',
        status: 'warn',
        value: `${title.length} chars`,
        recommendation: 'Title is too short. Aim for 50-60 characters to maximize SERP visibility.',
        priority: 'medium',
      })
    } else if (title.length > 60) {
      checks.push({
        category: 'meta',
        name: 'Title Tag',
        status: 'warn',
        value: `${title.length} chars`,
        recommendation: 'Title is too long. Google may truncate it in search results. Aim for 50-60 characters.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Title Tag',
        status: 'pass',
        value: `${title.length} chars`,
        recommendation: null,
        priority: 'high',
      })
    }

    // Meta description
    const metaDescription = $('meta[name="description"]').attr('content')?.trim()
    if (!metaDescription) {
      checks.push({
        category: 'meta',
        name: 'Meta Description',
        status: 'fail',
        value: null,
        recommendation: 'Add a meta description tag. Aim for 150-160 characters with your target keyword.',
        priority: 'high',
      })
    } else if (metaDescription.length < 100) {
      checks.push({
        category: 'meta',
        name: 'Meta Description',
        status: 'warn',
        value: `${metaDescription.length} chars`,
        recommendation: 'Meta description is too short. Aim for 150-160 characters.',
        priority: 'medium',
      })
    } else if (metaDescription.length > 160) {
      checks.push({
        category: 'meta',
        name: 'Meta Description',
        status: 'warn',
        value: `${metaDescription.length} chars`,
        recommendation: 'Meta description is too long. It may be truncated. Aim for 150-160 characters.',
        priority: 'low',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Meta Description',
        status: 'pass',
        value: `${metaDescription.length} chars`,
        recommendation: null,
        priority: 'high',
      })
    }

    // Canonical URL
    const canonical = $('link[rel="canonical"]').attr('href')
    if (!canonical) {
      checks.push({
        category: 'meta',
        name: 'Canonical URL',
        status: 'warn',
        value: null,
        recommendation: 'Add a canonical URL to prevent duplicate content issues.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Canonical URL',
        status: 'pass',
        value: canonical,
        recommendation: null,
        priority: 'medium',
      })
    }

    // Robots meta
    const robotsMeta = $('meta[name="robots"]').attr('content')
    if (robotsMeta?.includes('noindex')) {
      checks.push({
        category: 'meta',
        name: 'Robots Meta',
        status: 'warn',
        value: robotsMeta,
        recommendation: 'Page is set to noindex. Search engines will not index this page.',
        priority: 'high',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Robots Meta',
        status: 'pass',
        value: robotsMeta || 'Not set (defaults to index,follow)',
        recommendation: null,
        priority: 'medium',
      })
    }

    // OG Tags
    const ogImage = $('meta[property="og:image"]').attr('content')
    const ogTitle = $('meta[property="og:title"]').attr('content')
    if (!ogImage || !ogTitle) {
      checks.push({
        category: 'meta',
        name: 'Open Graph Tags',
        status: 'warn',
        value: null,
        recommendation: 'Add Open Graph tags (og:title, og:description, og:image) for better social sharing.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Open Graph Tags',
        status: 'pass',
        value: 'Present',
        recommendation: null,
        priority: 'medium',
      })
    }

    // Twitter Card
    const twitterCard = $('meta[name="twitter:card"]').attr('content')
    if (!twitterCard) {
      checks.push({
        category: 'meta',
        name: 'Twitter Card',
        status: 'warn',
        value: null,
        recommendation: 'Add Twitter Card meta tags for better Twitter sharing previews.',
        priority: 'low',
      })
    } else {
      checks.push({
        category: 'meta',
        name: 'Twitter Card',
        status: 'pass',
        value: twitterCard,
        recommendation: null,
        priority: 'low',
      })
    }

    // ============================================
    // CONTENT CHECKS
    // ============================================

    // H1 tag
    const h1s = $('h1')
    if (h1s.length === 0) {
      checks.push({
        category: 'content',
        name: 'H1 Heading',
        status: 'fail',
        value: null,
        recommendation: 'Add exactly one H1 heading that includes your main keyword.',
        priority: 'high',
      })
    } else if (h1s.length > 1) {
      checks.push({
        category: 'content',
        name: 'H1 Heading',
        status: 'warn',
        value: `${h1s.length} found`,
        recommendation: 'Multiple H1 tags found. Use only one H1 per page for best SEO.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'content',
        name: 'H1 Heading',
        status: 'pass',
        value: h1s.first().text().slice(0, 50),
        recommendation: null,
        priority: 'high',
      })
    }

    // Heading hierarchy
    const h2s = $('h2').length
    const h3s = $('h3').length
    if (h2s === 0) {
      checks.push({
        category: 'content',
        name: 'Heading Structure',
        status: 'warn',
        value: `H2: ${h2s}, H3: ${h3s}`,
        recommendation: 'Add H2 subheadings to structure your content and improve readability.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'content',
        name: 'Heading Structure',
        status: 'pass',
        value: `H2: ${h2s}, H3: ${h3s}`,
        recommendation: null,
        priority: 'medium',
      })
    }

    // Image alt tags
    const images = $('img')
    const imagesWithoutAlt = images.filter((_, el) => !$(el).attr('alt')).length
    if (images.length > 0) {
      if (imagesWithoutAlt > 0) {
        checks.push({
          category: 'content',
          name: 'Image Alt Text',
          status: imagesWithoutAlt > images.length / 2 ? 'fail' : 'warn',
          value: `${imagesWithoutAlt}/${images.length} missing`,
          recommendation: 'Add descriptive alt text to all images for accessibility and SEO.',
          priority: 'medium',
        })
      } else {
        checks.push({
          category: 'content',
          name: 'Image Alt Text',
          status: 'pass',
          value: `All ${images.length} images have alt text`,
          recommendation: null,
          priority: 'medium',
        })
      }
    }

    // Word count (rough estimate)
    const bodyText = $('body').text().replace(/\s+/g, ' ').trim()
    const wordCount = bodyText.split(' ').filter(w => w.length > 2).length
    if (wordCount < 300) {
      checks.push({
        category: 'content',
        name: 'Content Length',
        status: 'warn',
        value: `~${wordCount} words`,
        recommendation: 'Page has thin content. Aim for at least 500+ words for better SEO.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'content',
        name: 'Content Length',
        status: 'pass',
        value: `~${wordCount} words`,
        recommendation: null,
        priority: 'medium',
      })
    }

    // ============================================
    // TECHNICAL CHECKS
    // ============================================

    // HTTPS
    if (!url.startsWith('https://')) {
      checks.push({
        category: 'technical',
        name: 'HTTPS',
        status: 'fail',
        value: 'Not using HTTPS',
        recommendation: 'Switch to HTTPS for security and SEO benefits.',
        priority: 'high',
      })
    } else {
      checks.push({
        category: 'technical',
        name: 'HTTPS',
        status: 'pass',
        value: 'Enabled',
        recommendation: null,
        priority: 'high',
      })
    }

    // Viewport meta
    const viewport = $('meta[name="viewport"]').attr('content')
    if (!viewport) {
      checks.push({
        category: 'mobile',
        name: 'Viewport Meta',
        status: 'fail',
        value: null,
        recommendation: 'Add viewport meta tag for mobile responsiveness.',
        priority: 'high',
      })
    } else {
      checks.push({
        category: 'mobile',
        name: 'Viewport Meta',
        status: 'pass',
        value: 'Present',
        recommendation: null,
        priority: 'high',
      })
    }

    // Schema.org markup
    const schemaScripts = $('script[type="application/ld+json"]').length
    if (schemaScripts === 0) {
      checks.push({
        category: 'technical',
        name: 'Schema Markup',
        status: 'warn',
        value: 'Not found',
        recommendation: 'Add structured data (JSON-LD) to help search engines understand your content.',
        priority: 'medium',
      })
    } else {
      checks.push({
        category: 'technical',
        name: 'Schema Markup',
        status: 'pass',
        value: `${schemaScripts} found`,
        recommendation: null,
        priority: 'medium',
      })
    }

    // Language attribute
    const htmlLang = $('html').attr('lang')
    if (!htmlLang) {
      checks.push({
        category: 'technical',
        name: 'Language Attribute',
        status: 'warn',
        value: null,
        recommendation: 'Add lang attribute to <html> tag (e.g., lang="en").',
        priority: 'low',
      })
    } else {
      checks.push({
        category: 'technical',
        name: 'Language Attribute',
        status: 'pass',
        value: htmlLang,
        recommendation: null,
        priority: 'low',
      })
    }

    // Internal links
    const internalLinks = $('a[href^="/"], a[href^="' + new URL(url).origin + '"]').length
    if (internalLinks < 3) {
      checks.push({
        category: 'content',
        name: 'Internal Links',
        status: 'warn',
        value: `${internalLinks} found`,
        recommendation: 'Add more internal links to help with site navigation and SEO.',
        priority: 'low',
      })
    } else {
      checks.push({
        category: 'content',
        name: 'Internal Links',
        status: 'pass',
        value: `${internalLinks} found`,
        recommendation: null,
        priority: 'low',
      })
    }

    // Calculate score and grade
    const passed = checks.filter(c => c.status === 'pass').length
    const warnings = checks.filter(c => c.status === 'warn').length
    const failed = checks.filter(c => c.status === 'fail').length
    const total = checks.length

    // Weighted score calculation
    let score = 0
    for (const check of checks) {
      const weight = check.priority === 'high' ? 3 : check.priority === 'medium' ? 2 : 1
      if (check.status === 'pass') score += weight
      else if (check.status === 'warn') score += weight * 0.5
      // fail adds nothing
    }
    const maxScore = checks.reduce((acc, c) => acc + (c.priority === 'high' ? 3 : c.priority === 'medium' ? 2 : 1), 0)
    const finalScore = Math.round((score / maxScore) * 100)

    const grade = finalScore >= 90 ? 'A' : finalScore >= 75 ? 'B' : finalScore >= 60 ? 'C' : finalScore >= 40 ? 'D' : 'F'

    const result: SeoCheckerResult = {
      url,
      score: finalScore,
      grade,
      checks,
      summary: { passed, warnings, failed, total },
      metadata: {
        title: title || null,
        description: metaDescription || null,
        canonical: canonical || null,
        robots: robotsMeta || null,
        ogImage: ogImage || null,
      },
    }

    return c.json({
      success: true,
      data: result,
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

    console.error('SEO Checker error:', error)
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

export const seoCheckerRoutes = app

