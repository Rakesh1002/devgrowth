import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { createDb } from '../lib/db'
import { toolResults } from '@devgrowth/db/schema'
import { eq, sql } from 'drizzle-orm'
import type { Env } from '../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * Generate a short, shareable ID (8 characters)
 */
function generateShortId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Hash IP address for rate limiting without storing PII
 */
async function hashIp(ip: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(ip + 'devgrowth-salt')
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

/**
 * Tool result save schema
 */
const SaveResultSchema = z.object({
  toolType: z.enum([
    'headline_grader',
    'og_checker',
    'seo_checker',
    'blog_writer',
    'gtm_generator',
    'reddit_post',
    'landing_roast',
    'twitter_thread',
  ]),
  input: z.record(z.unknown()),
  result: z.record(z.unknown()),
})

/**
 * POST /api/tool-results - Save a tool result for sharing
 */
app.post('/', zValidator('json', SaveResultSchema), async (c) => {
  const { toolType, input, result } = c.req.valid('json')
  const db = createDb(c.env)

  try {
    // Get client IP for rate limiting
    const clientIp = c.req.header('CF-Connecting-IP') || 
                     c.req.header('X-Forwarded-For')?.split(',')[0] || 
                     'unknown'
    const ipHash = await hashIp(clientIp)

    // Generate unique short ID
    let id = generateShortId()
    let attempts = 0
    
    // Ensure uniqueness (very unlikely to collide, but check anyway)
    while (attempts < 5) {
      const existing = await db.query.toolResults.findFirst({
        where: eq(toolResults.id, id),
      })
      if (!existing) break
      id = generateShortId()
      attempts++
    }

    // Set expiration (30 days from now)
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

    // Save the result
    await db.insert(toolResults).values({
      id,
      toolType,
      input: JSON.stringify(input),
      result: JSON.stringify(result),
      ipHash,
      userAgent: c.req.header('User-Agent')?.slice(0, 200),
      viewCount: 0,
      expiresAt,
    })

    const shareUrl = `${c.env.APP_URL || 'https://devgrowth.app'}/tools/results/${id}`

    return c.json({
      success: true,
      data: {
        id,
        shareUrl,
        expiresAt: expiresAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Save tool result error:', error)
    return c.json(
      {
        success: false,
        error: 'Failed to save result',
        code: 'SAVE_ERROR',
      },
      500
    )
  }
})

/**
 * GET /api/tool-results/:id - Retrieve a saved tool result
 */
app.get('/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env)

  try {
    const result = await db.query.toolResults.findFirst({
      where: eq(toolResults.id, id),
    })

    if (!result) {
      return c.json(
        {
          success: false,
          error: 'Result not found or expired',
          code: 'NOT_FOUND',
        },
        404
      )
    }

    // Check if expired
    if (result.expiresAt && result.expiresAt < new Date()) {
      return c.json(
        {
          success: false,
          error: 'This result has expired',
          code: 'EXPIRED',
        },
        410
      )
    }

    // Increment view count (non-blocking)
    c.executionCtx.waitUntil(
      db.update(toolResults)
        .set({ viewCount: sql`${toolResults.viewCount} + 1` })
        .where(eq(toolResults.id, id))
    )

    return c.json({
      success: true,
      data: {
        id: result.id,
        toolType: result.toolType,
        input: JSON.parse(result.input),
        result: JSON.parse(result.result),
        viewCount: result.viewCount + 1,
        createdAt: result.createdAt?.toISOString(),
        expiresAt: result.expiresAt?.toISOString(),
      },
    })
  } catch (error) {
    console.error('Get tool result error:', error)
    return c.json(
      {
        success: false,
        error: 'Failed to retrieve result',
        code: 'RETRIEVE_ERROR',
      },
      500
    )
  }
})

export const toolResultsRoutes = app

