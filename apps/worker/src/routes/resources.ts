import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, like, and, or, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { z } from 'zod'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { gtmResources, roadmapTasks, launchRoadmaps } from '@devgrowth/db/schema'
import { ResourceQuerySchema } from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * GET /api/resources - Query resources with filters
 */
app.get('/', zValidator('query', ResourceQuerySchema), async (c) => {
  const db = createDb(c.env)
  const query = c.req.valid('query')

  const conditions = []

  if (query.category) {
    conditions.push(eq(gtmResources.category, query.category))
  }

  if (query.funnelStage) {
    conditions.push(eq(gtmResources.funnelStage, query.funnelStage))
  }

  if (query.search) {
    conditions.push(
      or(
        like(gtmResources.title, `%${query.search}%`),
        like(gtmResources.description, `%${query.search}%`)
      )
    )
  }

  if (query.productType) {
    // Check if productType is in the JSON array
    conditions.push(
      like(gtmResources.productTypes, `%${query.productType}%`)
    )
  }

  let resourcesQuery = db
    .select()
    .from(gtmResources)
    .orderBy(gtmResources.sortOrder)
    .limit(query.limit || 20)
    .offset(query.offset || 0)

  if (conditions.length > 0) {
    resourcesQuery = resourcesQuery.where(and(...conditions)) as any
  }

  const resources = await resourcesQuery

  return c.json({
    success: true,
    data: resources.map((r) => ({
      ...r,
      productTypes: r.productTypes ? JSON.parse(r.productTypes) : null,
      tags: r.tags ? JSON.parse(r.tags) : null,
    })),
  })
})

/**
 * GET /api/resources/by-category - Get resources grouped by category
 */
app.get('/by-category', async (c) => {
  const db = createDb(c.env)

  const resources = await db
    .select()
    .from(gtmResources)
    .orderBy(gtmResources.category, gtmResources.sortOrder)

  // Group by category
  const grouped = resources.reduce(
    (acc, r) => {
      if (!acc[r.category]) acc[r.category] = []
      acc[r.category].push({
        ...r,
        productTypes: r.productTypes ? JSON.parse(r.productTypes) : null,
        tags: r.tags ? JSON.parse(r.tags) : null,
      })
      return acc
    },
    {} as Record<string, any[]>
  )

  return c.json({
    success: true,
    data: grouped,
  })
})

/**
 * GET /api/resources/for-task/:taskId - Get relevant resources for a specific task
 */
app.get('/for-task/:taskId', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const taskId = c.req.param('taskId')

  // Get the task
  const task = await db
    .select({
      task: roadmapTasks,
      roadmap: launchRoadmaps,
    })
    .from(roadmapTasks)
    .innerJoin(launchRoadmaps, eq(roadmapTasks.roadmapId, launchRoadmaps.id))
    .where(eq(roadmapTasks.id, taskId))
    .get()

  if (!task) {
    return c.json(
      { success: false, error: 'Task not found', code: 'NOT_FOUND' },
      404
    )
  }

  // Get resources matching task category and funnel stage
  const conditions = [eq(gtmResources.category, task.task.category)]

  if (task.task.funnelStage) {
    conditions.push(eq(gtmResources.funnelStage, task.task.funnelStage))
  }

  const resources = await db
    .select()
    .from(gtmResources)
    .where(or(...conditions))
    .orderBy(gtmResources.sortOrder)
    .limit(10)

  return c.json({
    success: true,
    data: {
      task: task.task,
      resources: resources.map((r) => ({
        ...r,
        productTypes: r.productTypes ? JSON.parse(r.productTypes) : null,
        tags: r.tags ? JSON.parse(r.tags) : null,
      })),
    },
  })
})

/**
 * GET /api/resources/categories - Get all resource categories with counts
 */
app.get('/categories', async (c) => {
  const db = createDb(c.env)

  const resources = await db.select().from(gtmResources)

  // Count by category
  const categoryCounts = resources.reduce(
    (acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const categories = Object.entries(categoryCounts).map(([category, count]) => ({
    category,
    count,
  }))

  return c.json({
    success: true,
    data: categories,
  })
})

/**
 * POST /api/resources/seed - Seed the database with parsed resources (admin only)
 * This should be called once to populate the resources
 */
app.post('/seed', async (c) => {
  const db = createDb(c.env)

  // Curated resources from the strategy files
  // This is a simplified version - in production you'd parse the markdown files
  const CURATED_RESOURCES = [
    // Reddit Marketing
    {
      title: 'r/SideProject - Show your side projects',
      url: 'https://www.reddit.com/r/SideProject/',
      description: 'Great subreddit for sharing side projects. Very supportive community for indie hackers.',
      category: 'reddit' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'oss'],
      tags: ['launch', 'feedback', 'community'],
      source: 'resources_1' as const,
    },
    {
      title: 'r/IndiehHackers - Self Promotion flair',
      url: 'https://www.reddit.com/r/indiehackers/',
      description: 'Use the Self Promotion flair to share your product with other indie hackers.',
      category: 'reddit' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'oss'],
      tags: ['launch', 'community'],
      source: 'resources_1' as const,
    },
    {
      title: 'How to Get Your First Users on Reddit',
      url: 'https://www.youtube.com/watch?v=o16dGsXuYNI',
      description: 'Video guide on using Reddit for marketing without getting banned.',
      category: 'reddit' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'b2c_app'],
      tags: ['video', 'guide', 'strategy'],
      source: 'resources_1' as const,
    },
    // Product Hunt
    {
      title: 'Product Hunt Launch Guide',
      url: 'https://socialgrowthlab.notion.site/Engaging-your-network-for-a-Product-Hunt-Launch-fc37ed8746ba46ee914bc24e46d92dbd',
      description: 'Comprehensive guide for planning and executing a successful Product Hunt launch.',
      category: 'producthunt' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'b2c_app', 'mobile'],
      tags: ['guide', 'launch', 'strategy'],
      source: 'resources_1' as const,
    },
    {
      title: 'How to Launch on Product Hunt',
      url: 'https://blog.producthunt.com/how-to-launch-on-product-hunt-7c1843e06399',
      description: 'Official Product Hunt guide on launching your product.',
      category: 'producthunt' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'b2c_app'],
      tags: ['official', 'guide'],
      source: 'resources_2' as const,
    },
    // SEO
    {
      title: 'Backlinko SEO Blog',
      url: 'https://backlinko.com/blog',
      description: 'Brian Dean\'s SEO blog with actionable, data-driven strategies.',
      category: 'seo' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'marketplace'],
      tags: ['blog', 'strategy', 'backlinks'],
      source: 'resources_1' as const,
    },
    {
      title: 'Ahrefs SEO Tutorial',
      url: 'https://ahrefs.com/blog/learn-seo/',
      description: 'Free SEO course from Ahrefs covering keyword research to link building.',
      category: 'seo' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'marketplace'],
      tags: ['course', 'free', 'comprehensive'],
      source: 'resources_1' as const,
    },
    {
      title: 'Keyword Research Guide',
      url: 'https://neilpatel.com/ubersuggest/',
      description: 'Free keyword research tool by Neil Patel.',
      category: 'seo' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'marketplace'],
      tags: ['tool', 'free', 'keyword-research'],
      source: 'resources_1' as const,
    },
    // Email Marketing
    {
      title: 'Really Good Emails',
      url: 'https://reallygoodemails.com/',
      description: 'Collection of great email designs for inspiration.',
      category: 'email' as const,
      funnelStage: 'interest' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'marketplace'],
      tags: ['inspiration', 'design', 'examples'],
      source: 'resources_1' as const,
    },
    {
      title: 'Cold Email Masterclass',
      url: 'https://www.youtube.com/watch?v=dKwFXCWLLes',
      description: 'Video guide on writing cold emails that get responses.',
      category: 'email' as const,
      funnelStage: 'decision' as const,
      productTypes: ['b2b_saas'],
      tags: ['video', 'cold-email', 'sales'],
      source: 'resources_2' as const,
    },
    // Content Marketing
    {
      title: 'Content Marketing Institute',
      url: 'https://contentmarketinginstitute.com/',
      description: 'Comprehensive resource for content marketing strategies.',
      category: 'content' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool'],
      tags: ['blog', 'strategy', 'guides'],
      source: 'resources_2' as const,
    },
    {
      title: 'How to Write Technical Blog Posts',
      url: 'https://dev.to/t/techwriting',
      description: 'Dev.to tag for technical writing guides and tips.',
      category: 'content' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['devtool', 'oss'],
      tags: ['technical', 'writing', 'dev.to'],
      source: 'resources_1' as const,
    },
    // Social Media
    {
      title: 'Build in Public Handbook',
      url: 'https://www.buildinpublic.xyz/',
      description: 'Guide to building in public on Twitter/X.',
      category: 'social' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'oss'],
      tags: ['twitter', 'build-in-public', 'guide'],
      source: 'resources_1' as const,
    },
    {
      title: 'Twitter Growth Strategies',
      url: 'https://typefully.com/blog/twitter-growth',
      description: 'Actionable Twitter growth strategies for founders.',
      category: 'social' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'devtool', 'b2c_app'],
      tags: ['twitter', 'growth', 'strategy'],
      source: 'resources_1' as const,
    },
    // Community
    {
      title: 'Discord Community Building',
      url: 'https://discord.com/safety/360044104071-Tips-against-spam-and-hacking',
      description: 'Official Discord community building resources.',
      category: 'community' as const,
      funnelStage: 'decision' as const,
      productTypes: ['devtool', 'oss', 'b2c_app'],
      tags: ['discord', 'community', 'official'],
      source: 'resources_1' as const,
    },
    // User Research
    {
      title: 'How to Create Buyer Personas',
      url: 'https://neilpatel.com/blog/accurate-customer-personas/',
      description: 'Guide to creating accurate customer personas for marketing.',
      category: 'user_research' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool'],
      tags: ['personas', 'research', 'guide'],
      source: 'resources_2' as const,
    },
    {
      title: 'Jobs to Be Done Framework',
      url: 'https://www.youtube.com/watch?v=sfGtw2C95Ms',
      description: 'Video explaining the Jobs to Be Done framework for user research.',
      category: 'user_research' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool'],
      tags: ['jtbd', 'video', 'framework'],
      source: 'resources_2' as const,
    },
    // Pricing
    {
      title: 'SaaS Pricing Guide',
      url: 'https://www.priceintelligently.com/blog',
      description: 'ProfitWell\'s blog on SaaS pricing strategies.',
      category: 'pricing' as const,
      funnelStage: 'decision' as const,
      productTypes: ['b2b_saas'],
      tags: ['pricing', 'strategy', 'saas'],
      source: 'resources_1' as const,
    },
    {
      title: 'Psychology of Pricing',
      url: 'https://www.nickkolenda.com/psychological-pricing-strategies/',
      description: 'Comprehensive guide on pricing psychology.',
      category: 'pricing' as const,
      funnelStage: 'decision' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'marketplace'],
      tags: ['psychology', 'pricing', 'conversion'],
      source: 'resources_2' as const,
    },
    // Landing Pages
    {
      title: 'Landing Page Examples',
      url: 'https://landingfolio.com/',
      description: 'Collection of landing page designs for inspiration.',
      category: 'landing_pages' as const,
      funnelStage: 'interest' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool'],
      tags: ['inspiration', 'design', 'examples'],
      source: 'resources_1' as const,
    },
    {
      title: 'How to Write Landing Page Copy',
      url: 'https://copyhackers.com/2017/09/landing-page-copywriting/',
      description: 'Guide to writing compelling landing page copy.',
      category: 'landing_pages' as const,
      funnelStage: 'interest' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool'],
      tags: ['copywriting', 'guide', 'conversion'],
      source: 'resources_1' as const,
    },
    // Idea Validation
    {
      title: 'The Mom Test',
      url: 'https://www.momtestbook.com/',
      description: 'Book on how to talk to customers and learn if your business is a good idea.',
      category: 'idea_validation' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool', 'marketplace'],
      tags: ['book', 'customer-development', 'validation'],
      source: 'resources_2' as const,
    },
    {
      title: 'Lean Canvas Template',
      url: 'https://leanstack.com/lean-canvas/',
      description: 'One-page business plan template for startups.',
      category: 'idea_validation' as const,
      funnelStage: 'awareness' as const,
      productTypes: ['b2b_saas', 'b2c_app', 'devtool', 'marketplace'],
      tags: ['template', 'lean', 'planning'],
      source: 'resources_2' as const,
    },
    // Sales
    {
      title: 'SaaS Sales Email Templates',
      url: 'https://close.com/resources/sales-email-templates/',
      description: 'Collection of proven sales email templates for SaaS.',
      category: 'sales' as const,
      funnelStage: 'action' as const,
      productTypes: ['b2b_saas'],
      tags: ['templates', 'email', 'sales'],
      source: 'resources_1' as const,
    },
    {
      title: 'Cold Calling Scripts',
      url: 'https://gong.io/blog/cold-calling/',
      description: 'Data-driven cold calling tips from Gong.',
      category: 'sales' as const,
      funnelStage: 'action' as const,
      productTypes: ['b2b_saas'],
      tags: ['cold-calling', 'sales', 'scripts'],
      source: 'resources_1' as const,
    },
  ]

  // Clear existing resources
  await db.delete(gtmResources)

  // Insert new resources
  for (let i = 0; i < CURATED_RESOURCES.length; i++) {
    const resource = CURATED_RESOURCES[i]
    await db.insert(gtmResources).values({
      id: nanoid(),
      title: resource.title,
      url: resource.url,
      description: resource.description,
      category: resource.category,
      funnelStage: resource.funnelStage,
      productTypes: JSON.stringify(resource.productTypes),
      tags: JSON.stringify(resource.tags),
      source: resource.source,
      sortOrder: i,
    })
  }

  return c.json({
    success: true,
    data: {
      message: `Seeded ${CURATED_RESOURCES.length} resources`,
    },
  })
})

export const resourcesRoutes = app

