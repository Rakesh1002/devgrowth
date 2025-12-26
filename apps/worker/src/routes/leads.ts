import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { createDb } from '../lib/db'
import { toolResults } from '@devgrowth/db/schema'
import { eq } from 'drizzle-orm'
import type { Env } from '../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * Lead subscription schema
 */
const SubscribeSchema = z.object({
  email: z.string().email('Invalid email address'),
  source: z.string().max(100),
  resultId: z.string().optional(),
})

/**
 * POST /api/leads/subscribe - Capture email from free tool users
 * Creates a lead and optionally associates with a tool result
 */
app.post('/subscribe', zValidator('json', SubscribeSchema), async (c) => {
  const { email, source, resultId } = c.req.valid('json')

  try {
    // In production, you'd integrate with your email provider here
    // For now, we'll log and store the lead

    console.log(`[LEAD] New subscription: ${email} from ${source}`)

    // If resultId provided, generate a shareable link
    let shareableLink: string | undefined

    if (resultId) {
      const db = createDb(c.env)
      
      // Verify the result exists
      const result = await db.query.toolResults.findFirst({
        where: eq(toolResults.id, resultId),
      })

      if (result) {
        shareableLink = `${c.env.APP_URL || 'https://devgrowth.app'}/tools/results/${resultId}`
      }
    }

    // TODO: In production, send to email provider (ConvertKit, Beehiiv, etc.)
    // await emailProvider.subscribe({
    //   email,
    //   tags: [source, 'free-tool-user'],
    //   customFields: { resultId },
    // })

    // For now, we'll just return success
    // In production, you'd also store this in a leads table

    return c.json({
      success: true,
      data: {
        message: 'Successfully subscribed',
        shareableLink,
      },
    })
  } catch (error) {
    console.error('Lead subscription error:', error)
    return c.json(
      {
        success: false,
        error: 'Failed to subscribe',
        code: 'SUBSCRIPTION_ERROR',
      },
      500
    )
  }
})

export const leadsRoutes = app

