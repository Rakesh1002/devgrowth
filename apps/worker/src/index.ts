import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import type { Env } from './types/env'
import { freeToolRateLimit, aiGenerationRateLimit } from './middleware/rate-limit'
import type { QueueMessage } from './types/queue'
import { createDb } from './lib/db'
import { createAuth } from './lib/auth'
import { projectsRoutes } from './routes/projects'
import { generateRoutes } from './routes/generate'
import { analyticsRoutes } from './routes/analytics'
import { analyzeRoutes } from './routes/analyze'
import { roadmapRoutes } from './routes/roadmap'
import { canvasRoutes } from './routes/canvas'
import { icpRoutes } from './routes/icp'
import { gamificationRoutes } from './routes/gamification'
import { onboardingRoutes } from './routes/onboarding'
import { resourcesRoutes } from './routes/resources'
import integrationsRoutes from './routes/integrations'
import { healthScoreRoutes } from './routes/health-score'
import { leadsRoutes } from './routes/leads'
import { toolResultsRoutes } from './routes/tool-results'
import { ogCheckerRoutes } from './routes/tools/og-checker'
import { redditPostRoutes } from './routes/tools/reddit-post'
import { headlineGraderRoutes } from './routes/tools/headline-grader'
import { blogWriterRoutes } from './routes/tools/blog-writer'
import { seoCheckerRoutes } from './routes/tools/seo-checker'
import { gtmGeneratorRoutes } from './routes/tools/gtm-generator'
import { processQueueMessage } from './consumers/ai-worker'

// Create Hono app with typed env
const app = new Hono<{ Bindings: Env }>()

// Global middleware
app.use('*', logger())
app.use(
  '*',
  cors({
    origin: ['http://localhost:3000', 'https://devgrowth.app'],
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

// Global error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err)
  return c.json(
    {
      success: false,
      error: err.message || 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
    500
  )
})

// Health check
app.get('/', (c) => {
  return c.json({
    success: true,
    data: {
      name: 'DevGrowth API',
      version: '1.0.0',
      status: 'healthy',
    },
  })
})

// Better-Auth routes
app.on(['GET', 'POST'], '/api/auth/*', async (c) => {
  const auth = createAuth(c.env)
  return auth.handler(c.req.raw)
})

// Mount API routes
app.route('/api/projects', projectsRoutes)
app.route('/api/generate', generateRoutes)
app.route('/api/analytics', analyticsRoutes)
app.route('/api/analyze', analyzeRoutes)
app.route('/api/roadmap', roadmapRoutes)
app.route('/api/canvas', canvasRoutes)
app.route('/api/icp', icpRoutes)
app.route('/api/gamification', gamificationRoutes)
app.route('/api/onboarding', onboardingRoutes)
app.route('/api/resources', resourcesRoutes)
app.route('/api/integrations', integrationsRoutes)
app.route('/api/health-score', healthScoreRoutes)
app.route('/api/leads', leadsRoutes)
app.route('/api/tool-results', toolResultsRoutes)

// Mount free tools (lead magnets - no auth required, with rate limiting)
app.use('/tools/*', freeToolRateLimit())
app.route('/tools/og-checker', ogCheckerRoutes)
app.route('/tools/reddit-post', redditPostRoutes)
app.route('/tools/headline-grader', headlineGraderRoutes)
app.route('/tools/blog-writer', blogWriterRoutes)
app.route('/tools/seo-checker', seoCheckerRoutes)
app.route('/tools/gtm-generator', gtmGeneratorRoutes)

// 404 handler
app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: 'Not found',
      code: 'NOT_FOUND',
    },
    404
  )
})

// Export app type for Hono client
export type AppType = typeof app

// Export default handler for Cloudflare Workers
export default {
  /**
   * HTTP request handler
   */
  fetch: app.fetch,

  /**
   * Queue message handler for AI job processing
   */
  async queue(
    batch: MessageBatch<QueueMessage>,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    const db = createDb(env)

    for (const message of batch.messages) {
      try {
        await processQueueMessage(message.body, env, db)
        message.ack()
      } catch (error) {
        console.error('Queue processing error:', error)
        // Retry the message
        message.retry()
      }
    }
  },
}

