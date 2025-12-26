import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { projects, users } from '@devgrowth/db/schema'
import {
  CreateProjectSchema,
  UpdateProjectSchema,
} from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * GET /api/projects - List all projects for the authenticated user
 */
app.get('/', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, auth.user.id))
    .orderBy(projects.createdAt)

  return c.json({
    success: true,
    data: userProjects,
  })
})

/**
 * GET /api/projects/:id - Get a specific project
 */
app.get('/:id', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.param('id')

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

  // Check ownership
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

  return c.json({
    success: true,
    data: project,
  })
})

/**
 * POST /api/projects - Create a new project
 */
app.post('/', zValidator('json', CreateProjectSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const body = c.req.valid('json')

  const projectId = nanoid()

  const newProject = await db
    .insert(projects)
    .values({
      id: projectId,
      userId: auth.user.id,
      name: body.name,
      brandVoiceSummary: body.brandVoiceSummary || null,
      websiteUrl: body.websiteUrl || null,
    })
    .returning()
    .get()

  return c.json(
    {
      success: true,
      data: newProject,
    },
    201
  )
})

/**
 * PUT /api/projects/:id - Update a project
 */
app.put('/:id', zValidator('json', UpdateProjectSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.param('id')
  const body = c.req.valid('json')

  // Check ownership
  const existing = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get()

  if (!existing) {
    return c.json(
      {
        success: false,
        error: 'Project not found',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  if (existing.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  const updated = await db
    .update(projects)
    .set({
      ...body,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, projectId))
    .returning()
    .get()

  return c.json({
    success: true,
    data: updated,
  })
})

/**
 * DELETE /api/projects/:id - Delete a project
 */
app.delete('/:id', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.param('id')

  // Check ownership
  const existing = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get()

  if (!existing) {
    return c.json(
      {
        success: false,
        error: 'Project not found',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  if (existing.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  await db.delete(projects).where(eq(projects.id, projectId))

  return c.json({
    success: true,
    data: { id: projectId },
  })
})

export const projectsRoutes = app

