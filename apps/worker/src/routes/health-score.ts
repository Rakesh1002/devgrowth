import { Hono } from 'hono'
import { eq, and, desc, gte } from 'drizzle-orm'
import { createDb } from '../lib/db'
import {
  projects,
  integrations,
  syncedMetrics,
  gtmCanvas,
  launchRoadmaps,
  roadmapTasks,
  icpProfiles,
} from '@devgrowth/db/schema'
import type { Env } from '../types/env'

const app = new Hono<{ Bindings: Env }>()

/**
 * Health Check Status
 */
type CheckStatus = 'pass' | 'warn' | 'fail' | 'unknown'

/**
 * Individual Health Check Result
 */
interface HealthCheck {
  id: string
  name: string
  category: 'analytics' | 'marketing' | 'revenue' | 'content' | 'setup'
  status: CheckStatus
  value?: string | number
  message: string
  ctaLabel?: string
  ctaUrl?: string
  priority: 'high' | 'medium' | 'low'
}

/**
 * Health Score Response
 */
interface HealthScoreResponse {
  success: true
  data: {
    overallScore: number
    grade: 'A' | 'B' | 'C' | 'D' | 'F'
    checks: HealthCheck[]
    summary: {
      passed: number
      warnings: number
      failed: number
      unknown: number
      total: number
    }
    insights: string[]
    lastUpdated: string
  }
}

/**
 * GET /api/health-score/:projectId - Get GTM health score for a project
 */
app.get('/:projectId', async (c) => {
  const projectId = c.req.param('projectId')
  const db = createDb(c.env)

  try {
    // Verify project exists
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, projectId),
    })

    if (!project) {
      return c.json({ success: false, error: 'Project not found', code: 'NOT_FOUND' }, 404)
    }

    const checks: HealthCheck[] = []
    const now = Date.now()
    const oneDayAgo = now - 24 * 60 * 60 * 1000
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000

    // ============================================
    // 1. SETUP CHECKS
    // ============================================

    // Check: GTM Canvas Complete
    const canvas = await db.query.gtmCanvas.findFirst({
      where: eq(gtmCanvas.projectId, projectId),
    })

    if (!canvas) {
      checks.push({
        id: 'canvas_exists',
        name: 'GTM Canvas',
        category: 'setup',
        status: 'fail',
        message: 'No GTM Canvas created. Define your go-to-market strategy.',
        ctaLabel: 'Create Canvas',
        ctaUrl: `/project/${projectId}/canvas`,
        priority: 'high',
      })
    } else if (canvas.status === 'draft') {
      const filledFields = [
        canvas.targetBeachhead,
        canvas.icpSummary,
        canvas.valueProposition,
        canvas.oneOffering,
        canvas.oneTrafficSource,
        canvas.oneConversionStrategy,
      ].filter(Boolean).length

      if (filledFields < 3) {
        checks.push({
          id: 'canvas_complete',
          name: 'GTM Canvas',
          category: 'setup',
          status: 'warn',
          value: `${filledFields}/6`,
          message: 'Canvas is incomplete. Fill in all Rule of One sections.',
          ctaLabel: 'Complete Canvas',
          ctaUrl: `/project/${projectId}/canvas`,
          priority: 'high',
        })
      } else {
        checks.push({
          id: 'canvas_complete',
          name: 'GTM Canvas',
          category: 'setup',
          status: 'pass',
          value: `${filledFields}/6`,
          message: 'GTM Canvas is set up with core strategy defined.',
          priority: 'high',
        })
      }
    } else {
      checks.push({
        id: 'canvas_complete',
        name: 'GTM Canvas',
        category: 'setup',
        status: 'pass',
        message: 'GTM Canvas is complete.',
        priority: 'high',
      })
    }

    // Check: ICP Defined
    const icps = await db.query.icpProfiles.findMany({
      where: eq(icpProfiles.projectId, projectId),
    })

    if (icps.length === 0) {
      checks.push({
        id: 'icp_defined',
        name: 'ICP Profile',
        category: 'setup',
        status: 'fail',
        message: 'No Ideal Customer Profile defined. Create your target persona.',
        ctaLabel: 'Create ICP',
        ctaUrl: `/project/${projectId}/icp`,
        priority: 'high',
      })
    } else {
      const primaryIcp = icps.find((icp) => icp.isPrimary)
      checks.push({
        id: 'icp_defined',
        name: 'ICP Profile',
        category: 'setup',
        status: primaryIcp ? 'pass' : 'warn',
        value: `${icps.length} profile${icps.length > 1 ? 's' : ''}`,
        message: primaryIcp
          ? `Primary ICP: ${primaryIcp.name}`
          : 'ICP defined but no primary selected.',
        ctaLabel: primaryIcp ? undefined : 'Set Primary',
        ctaUrl: primaryIcp ? undefined : `/project/${projectId}/icp`,
        priority: 'medium',
      })
    }

    // ============================================
    // 2. ROADMAP & ACTIVITY CHECKS
    // ============================================

    // Check: Roadmap Progress
    const roadmap = await db.query.launchRoadmaps.findFirst({
      where: eq(launchRoadmaps.projectId, projectId),
    })

    if (!roadmap) {
      checks.push({
        id: 'roadmap_exists',
        name: 'Launch Roadmap',
        category: 'marketing',
        status: 'fail',
        message: 'No roadmap generated. Get your 30-day marketing plan.',
        ctaLabel: 'Generate Roadmap',
        ctaUrl: `/project/${projectId}/roadmap`,
        priority: 'high',
      })
    } else {
      const progressPercent = roadmap.totalTasks > 0
        ? Math.round((roadmap.completedTasks / roadmap.totalTasks) * 100)
        : 0

      if (progressPercent < 25) {
        checks.push({
          id: 'roadmap_progress',
          name: 'Roadmap Progress',
          category: 'marketing',
          status: 'warn',
          value: `${progressPercent}%`,
          message: `${roadmap.completedTasks}/${roadmap.totalTasks} tasks completed. Keep going!`,
          ctaLabel: 'View Tasks',
          ctaUrl: `/project/${projectId}/roadmap`,
          priority: 'high',
        })
      } else if (progressPercent < 75) {
        checks.push({
          id: 'roadmap_progress',
          name: 'Roadmap Progress',
          category: 'marketing',
          status: 'pass',
          value: `${progressPercent}%`,
          message: `Good progress! ${roadmap.completedTasks}/${roadmap.totalTasks} tasks completed.`,
          priority: 'medium',
        })
      } else {
        checks.push({
          id: 'roadmap_progress',
          name: 'Roadmap Progress',
          category: 'marketing',
          status: 'pass',
          value: `${progressPercent}%`,
          message: `Excellent! ${roadmap.completedTasks}/${roadmap.totalTasks} tasks completed.`,
          priority: 'medium',
        })
      }

      // Check: Recent Activity
      const lastActivity = roadmap.lastActivityAt
      if (lastActivity) {
        const daysSinceActivity = Math.floor((now - lastActivity.getTime()) / (24 * 60 * 60 * 1000))
        if (daysSinceActivity > 7) {
          checks.push({
            id: 'recent_activity',
            name: 'Recent Activity',
            category: 'marketing',
            status: 'fail',
            value: `${daysSinceActivity} days`,
            message: `No activity for ${daysSinceActivity} days. Your streak is at risk!`,
            ctaLabel: 'Complete a Task',
            ctaUrl: `/project/${projectId}/roadmap`,
            priority: 'high',
          })
        } else if (daysSinceActivity > 2) {
          checks.push({
            id: 'recent_activity',
            name: 'Recent Activity',
            category: 'marketing',
            status: 'warn',
            value: `${daysSinceActivity} days ago`,
            message: `Last activity was ${daysSinceActivity} days ago.`,
            ctaLabel: 'Stay on Track',
            ctaUrl: `/project/${projectId}/roadmap`,
            priority: 'medium',
          })
        } else {
          checks.push({
            id: 'recent_activity',
            name: 'Recent Activity',
            category: 'marketing',
            status: 'pass',
            value: daysSinceActivity === 0 ? 'Today' : 'Yesterday',
            message: 'You\'re actively working on your GTM!',
            priority: 'low',
          })
        }
      }
    }

    // ============================================
    // 3. ANALYTICS INTEGRATION CHECKS
    // ============================================

    const projectIntegrations = await db.query.integrations.findMany({
      where: eq(integrations.projectId, projectId),
    })

    // Check: Analytics Connected
    const analyticsIntegration = projectIntegrations.find(
      (i) => i.provider === 'google_analytics' || i.provider === 'posthog' || i.provider === 'plausible'
    )

    if (!analyticsIntegration) {
      checks.push({
        id: 'analytics_connected',
        name: 'Analytics',
        category: 'analytics',
        status: 'fail',
        message: 'No analytics connected. Track your visitor data.',
        ctaLabel: 'Connect Analytics',
        ctaUrl: '/integrations',
        priority: 'high',
      })
    } else if (analyticsIntegration.status !== 'connected') {
      checks.push({
        id: 'analytics_connected',
        name: 'Analytics',
        category: 'analytics',
        status: 'warn',
        value: analyticsIntegration.provider,
        message: `${analyticsIntegration.provider} connection has issues.`,
        ctaLabel: 'Fix Connection',
        ctaUrl: '/integrations',
        priority: 'high',
      })
    } else {
      // Get recent traffic data
      const recentMetrics = await db.query.syncedMetrics.findFirst({
        where: and(
          eq(syncedMetrics.integrationId, analyticsIntegration.id),
          eq(syncedMetrics.metricType, 'visitors')
        ),
        orderBy: desc(syncedMetrics.periodStart),
      })

      if (recentMetrics) {
        const visitors = parseInt(recentMetrics.value) || 0
        checks.push({
          id: 'analytics_connected',
          name: 'Analytics',
          category: 'analytics',
          status: 'pass',
          value: `${visitors.toLocaleString()} visitors`,
          message: `Tracking ${visitors.toLocaleString()} visitors this period.`,
          priority: 'medium',
        })
      } else {
        checks.push({
          id: 'analytics_connected',
          name: 'Analytics',
          category: 'analytics',
          status: 'pass',
          value: analyticsIntegration.provider,
          message: 'Analytics connected and tracking.',
          priority: 'medium',
        })
      }
    }

    // ============================================
    // 4. REVENUE INTEGRATION CHECKS
    // ============================================

    const revenueIntegration = projectIntegrations.find(
      (i) => i.provider === 'stripe' || i.provider === 'lemonsqueezy' || i.provider === 'gumroad' || i.provider === 'paddle'
    )

    if (!revenueIntegration) {
      checks.push({
        id: 'revenue_connected',
        name: 'Revenue Tracking',
        category: 'revenue',
        status: 'warn',
        message: 'No payment provider connected. Track your revenue.',
        ctaLabel: 'Connect Stripe',
        ctaUrl: '/integrations',
        priority: 'medium',
      })
    } else if (revenueIntegration.status !== 'connected') {
      checks.push({
        id: 'revenue_connected',
        name: 'Revenue Tracking',
        category: 'revenue',
        status: 'warn',
        value: revenueIntegration.provider,
        message: `${revenueIntegration.provider} connection needs attention.`,
        ctaLabel: 'Fix Connection',
        ctaUrl: '/integrations',
        priority: 'medium',
      })
    } else {
      // Get MRR data
      const mrrMetric = await db.query.syncedMetrics.findFirst({
        where: and(
          eq(syncedMetrics.integrationId, revenueIntegration.id),
          eq(syncedMetrics.metricType, 'mrr')
        ),
        orderBy: desc(syncedMetrics.periodStart),
      })

      if (mrrMetric) {
        const mrr = parseInt(mrrMetric.value) || 0
        const mrrFormatted = (mrr / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
        checks.push({
          id: 'revenue_connected',
          name: 'Revenue Tracking',
          category: 'revenue',
          status: 'pass',
          value: mrrFormatted,
          message: `Current MRR: ${mrrFormatted}`,
          priority: 'high',
        })
      } else {
        checks.push({
          id: 'revenue_connected',
          name: 'Revenue Tracking',
          category: 'revenue',
          status: 'pass',
          value: revenueIntegration.provider,
          message: 'Revenue tracking connected.',
          priority: 'medium',
        })
      }
    }

    // ============================================
    // 5. CONTENT & SEO CHECKS
    // ============================================

    // Check: Website URL set
    if (!project.websiteUrl) {
      checks.push({
        id: 'website_url',
        name: 'Website URL',
        category: 'content',
        status: 'fail',
        message: 'No website URL set. Add your landing page URL.',
        ctaLabel: 'Add URL',
        ctaUrl: `/project/${projectId}/settings`,
        priority: 'medium',
      })
    } else {
      checks.push({
        id: 'website_url',
        name: 'Website URL',
        category: 'content',
        status: 'pass',
        value: new URL(project.websiteUrl).hostname,
        message: 'Website URL configured.',
        priority: 'low',
      })
    }

    // Check: Email Integration
    const emailIntegration = projectIntegrations.find(
      (i) => i.provider === 'convertkit' || i.provider === 'beehiiv' || i.provider === 'mailchimp' || i.provider === 'resend'
    )

    if (!emailIntegration) {
      checks.push({
        id: 'email_connected',
        name: 'Email Marketing',
        category: 'marketing',
        status: 'warn',
        message: 'No email provider connected. Build your audience.',
        ctaLabel: 'Connect Email',
        ctaUrl: '/integrations',
        priority: 'medium',
      })
    } else if (emailIntegration.status === 'connected') {
      // Get subscriber count
      const subscribersMetric = await db.query.syncedMetrics.findFirst({
        where: and(
          eq(syncedMetrics.integrationId, emailIntegration.id),
          eq(syncedMetrics.metricType, 'subscribers')
        ),
        orderBy: desc(syncedMetrics.periodStart),
      })

      if (subscribersMetric) {
        const subs = parseInt(subscribersMetric.value) || 0
        checks.push({
          id: 'email_connected',
          name: 'Email List',
          category: 'marketing',
          status: subs > 0 ? 'pass' : 'warn',
          value: `${subs.toLocaleString()} subscribers`,
          message: subs > 0 ? `Growing list with ${subs} subscribers.` : 'Email connected but list is empty.',
          priority: 'medium',
        })
      } else {
        checks.push({
          id: 'email_connected',
          name: 'Email Marketing',
          category: 'marketing',
          status: 'pass',
          value: emailIntegration.provider,
          message: 'Email marketing connected.',
          priority: 'medium',
        })
      }
    }

    // ============================================
    // CALCULATE OVERALL SCORE
    // ============================================

    const summary = {
      passed: checks.filter((c) => c.status === 'pass').length,
      warnings: checks.filter((c) => c.status === 'warn').length,
      failed: checks.filter((c) => c.status === 'fail').length,
      unknown: checks.filter((c) => c.status === 'unknown').length,
      total: checks.length,
    }

    // Weighted score calculation
    let score = 0
    let maxScore = 0

    for (const check of checks) {
      const weight = check.priority === 'high' ? 3 : check.priority === 'medium' ? 2 : 1
      maxScore += weight

      if (check.status === 'pass') {
        score += weight
      } else if (check.status === 'warn') {
        score += weight * 0.5
      }
      // fail and unknown add nothing
    }

    const overallScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
    const grade = overallScore >= 90 ? 'A' : overallScore >= 75 ? 'B' : overallScore >= 60 ? 'C' : overallScore >= 40 ? 'D' : 'F'

    // Generate insights
    const insights: string[] = []

    if (summary.failed > 0) {
      const criticalFailures = checks.filter((c) => c.status === 'fail' && c.priority === 'high')
      if (criticalFailures.length > 0) {
        insights.push(`⚠️ ${criticalFailures.length} critical item${criticalFailures.length > 1 ? 's' : ''} need attention.`)
      }
    }

    if (checks.find((c) => c.id === 'recent_activity' && c.status !== 'pass')) {
      insights.push('🔥 Complete a task today to maintain your streak!')
    }

    if (!analyticsIntegration || analyticsIntegration.status !== 'connected') {
      insights.push('📊 Connect analytics to track your marketing effectiveness.')
    }

    if (summary.passed >= summary.total * 0.8) {
      insights.push('🚀 Excellent setup! Focus on execution and iteration.')
    }

    const response: HealthScoreResponse = {
      success: true,
      data: {
        overallScore,
        grade,
        checks: checks.sort((a, b) => {
          // Sort by priority (high first), then by status (fail first)
          const priorityOrder = { high: 0, medium: 1, low: 2 }
          const statusOrder = { fail: 0, warn: 1, unknown: 2, pass: 3 }
          
          if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority]
          }
          return statusOrder[a.status] - statusOrder[b.status]
        }),
        summary,
        insights,
        lastUpdated: new Date().toISOString(),
      },
    }

    return c.json(response)
  } catch (error) {
    console.error('Health score error:', error)
    return c.json(
      { success: false, error: 'Failed to calculate health score', code: 'HEALTH_SCORE_ERROR' },
      500
    )
  }
})

export const healthScoreRoutes = app

