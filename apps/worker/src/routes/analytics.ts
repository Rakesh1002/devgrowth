import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, and, gte, lte, sql, count, countDistinct } from 'drizzle-orm'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { analyticsEvents, projects } from '@devgrowth/db/schema'
import { AnalyticsQuerySchema } from '@devgrowth/shared/schemas'
import { z } from 'zod'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * GET /api/analytics - Get analytics data for a project
 */
app.get('/', zValidator('query', AnalyticsQuerySchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const query = c.req.valid('query')

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, query.projectId))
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
        error: 'Access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Set default date range (last 30 days)
  const endDate = query.endDate ? new Date(query.endDate) : new Date()
  const startDate = query.startDate
    ? new Date(query.startDate)
    : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)

  // Get total counts
  const totals = await db
    .select({
      totalPageViews: count(),
      totalUniqueVisitors: countDistinct(analyticsEvents.visitorId),
    })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.projectId, query.projectId),
        gte(analyticsEvents.createdAt, startDate),
        lte(analyticsEvents.createdAt, endDate)
      )
    )
    .get()

  // Get data points grouped by date
  const dateFormat =
    query.groupBy === 'week'
      ? '%Y-W%W'
      : query.groupBy === 'month'
        ? '%Y-%m'
        : '%Y-%m-%d'

  const dataPoints = await db
    .select({
      date: sql<string>`strftime('${sql.raw(dateFormat)}', datetime(${analyticsEvents.createdAt}, 'unixepoch'))`.as(
        'date'
      ),
      pageViews: count(),
      uniqueVisitors: countDistinct(analyticsEvents.visitorId),
    })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.projectId, query.projectId),
        gte(analyticsEvents.createdAt, startDate),
        lte(analyticsEvents.createdAt, endDate)
      )
    )
    .groupBy(
      sql`strftime('${sql.raw(dateFormat)}', datetime(${analyticsEvents.createdAt}, 'unixepoch'))`
    )
    .orderBy(
      sql`strftime('${sql.raw(dateFormat)}', datetime(${analyticsEvents.createdAt}, 'unixepoch'))`
    )

  return c.json({
    success: true,
    data: {
      projectId: query.projectId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalPageViews: totals?.totalPageViews || 0,
      totalUniqueVisitors: totals?.totalUniqueVisitors || 0,
      dataPoints: dataPoints.map((dp) => ({
        date: dp.date,
        pageViews: dp.pageViews,
        uniqueVisitors: dp.uniqueVisitors,
      })),
    },
  })
})

/**
 * GET /api/analytics/top-pages - Get top pages for a project
 */
app.get('/top-pages', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.query('projectId')
  const limit = parseInt(c.req.query('limit') || '10', 10)

  if (!projectId) {
    return c.json(
      {
        success: false,
        error: 'projectId query parameter is required',
        code: 'BAD_REQUEST',
      },
      400
    )
  }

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

  const topPages = await db
    .select({
      path: analyticsEvents.path,
      pageViews: count(),
      uniqueVisitors: countDistinct(analyticsEvents.visitorId),
    })
    .from(analyticsEvents)
    .where(eq(analyticsEvents.projectId, projectId))
    .groupBy(analyticsEvents.path)
    .orderBy(sql`count(*) DESC`)
    .limit(limit)

  return c.json({
    success: true,
    data: topPages,
  })
})

/**
 * GET /api/analytics/referrers - Get top referrers for a project
 */
app.get('/referrers', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.query('projectId')
  const limit = parseInt(c.req.query('limit') || '10', 10)

  if (!projectId) {
    return c.json(
      {
        success: false,
        error: 'projectId query parameter is required',
        code: 'BAD_REQUEST',
      },
      400
    )
  }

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

  const referrers = await db
    .select({
      referrer: analyticsEvents.referrer,
      visits: count(),
      uniqueVisitors: countDistinct(analyticsEvents.visitorId),
    })
    .from(analyticsEvents)
    .where(eq(analyticsEvents.projectId, projectId))
    .groupBy(analyticsEvents.referrer)
    .orderBy(sql`count(*) DESC`)
    .limit(limit)

  return c.json({
    success: true,
    data: referrers,
  })
})

export const analyticsRoutes = app

