import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, and } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import {
  projects,
  productAnalysis,
  launchRoadmaps,
  roadmapTasks,
} from '@devgrowth/db/schema'
import { GenerateRoadmapSchema, CompleteTaskSchema } from '@devgrowth/shared/schemas'
import type { RoadmapJobMessage } from '../types/queue'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * POST /api/roadmap/generate - Generate a new roadmap for a project
 */
app.post('/generate', zValidator('json', GenerateRoadmapSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const { projectId } = c.req.valid('json')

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

  // Check if roadmap already exists
  const existingRoadmap = await db
    .select()
    .from(launchRoadmaps)
    .where(eq(launchRoadmaps.projectId, projectId))
    .get()

  if (existingRoadmap && existingRoadmap.status === 'ready') {
    return c.json({
      success: true,
      data: {
        id: existingRoadmap.id,
        status: existingRoadmap.status,
        message: 'Roadmap already exists',
      },
    })
  }

  // Get product analysis (optional but helpful)
  const analysis = await db
    .select()
    .from(productAnalysis)
    .where(eq(productAnalysis.projectId, projectId))
    .get()

  // Create or update roadmap record
  const roadmapId = existingRoadmap?.id || nanoid()

  if (existingRoadmap) {
    // Delete existing tasks if regenerating
    await db
      .delete(roadmapTasks)
      .where(eq(roadmapTasks.roadmapId, existingRoadmap.id))

    await db
      .update(launchRoadmaps)
      .set({
        status: 'generating',
        totalTasks: 0,
        completedTasks: 0,
      })
      .where(eq(launchRoadmaps.id, existingRoadmap.id))
  } else {
    await db.insert(launchRoadmaps).values({
      id: roadmapId,
      projectId,
      status: 'generating',
      totalTasks: 0,
      completedTasks: 0,
    })
  }

  // Queue roadmap generation job
  const queueMessage: RoadmapJobMessage = {
    type: 'ROADMAP',
    roadmapId,
    generationId: roadmapId,
    projectId,
    userId: auth.user.id,
    timestamp: Date.now(),
    projectName: project.name,
    productAnalysis: {
      productType: analysis?.productType || null,
      targetAudience: analysis?.targetAudience || null,
      valueProposition: analysis?.valueProposition || null,
      techStack: analysis?.techStack ? JSON.parse(analysis.techStack) : [],
    },
  }

  await c.env.QUEUE.send(queueMessage)

  return c.json(
    {
      success: true,
      data: {
        id: roadmapId,
        status: 'generating',
        message: 'Roadmap generation started',
      },
    },
    202
  )
})

/**
 * GET /api/roadmap/:projectId - Get roadmap with tasks for a project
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

  // Get roadmap
  const roadmap = await db
    .select()
    .from(launchRoadmaps)
    .where(eq(launchRoadmaps.projectId, projectId))
    .get()

  if (!roadmap) {
    return c.json(
      {
        success: false,
        error: 'No roadmap found for this project',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  // Get tasks
  const tasks = await db
    .select()
    .from(roadmapTasks)
    .where(eq(roadmapTasks.roadmapId, roadmap.id))
    .orderBy(roadmapTasks.sortOrder)

  // Parse JSON fields in tasks
  const parsedTasks = tasks.map((task) => ({
    ...task,
    resources: task.resources ? JSON.parse(task.resources) : null,
  }))

  return c.json({
    success: true,
    data: {
      ...roadmap,
      tasks: parsedTasks,
    },
  })
})

/**
 * PATCH /api/roadmap/tasks/:taskId - Update task completion status
 */
app.patch(
  '/tasks/:taskId',
  zValidator('json', CompleteTaskSchema),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const taskId = c.req.param('taskId')
    const { completed } = c.req.valid('json')

    // Get task and verify ownership through roadmap -> project chain
    const task = await db
      .select({
        task: roadmapTasks,
        roadmap: launchRoadmaps,
        project: projects,
      })
      .from(roadmapTasks)
      .innerJoin(launchRoadmaps, eq(roadmapTasks.roadmapId, launchRoadmaps.id))
      .innerJoin(projects, eq(launchRoadmaps.projectId, projects.id))
      .where(eq(roadmapTasks.id, taskId))
      .get()

    if (!task) {
      return c.json(
        {
          success: false,
          error: 'Task not found',
          code: 'NOT_FOUND',
        },
        404
      )
    }

    if (task.project.userId !== auth.user.id) {
      return c.json(
        {
          success: false,
          error: 'Access denied',
          code: 'FORBIDDEN',
        },
        403
      )
    }

    const wasCompleted = task.task.completed
    const now = new Date()

    // Update task
    await db
      .update(roadmapTasks)
      .set({
        completed,
        completedAt: completed ? now : null,
      })
      .where(eq(roadmapTasks.id, taskId))

    // Update roadmap completed count
    const delta = completed && !wasCompleted ? 1 : !completed && wasCompleted ? -1 : 0

    if (delta !== 0) {
      await db
        .update(launchRoadmaps)
        .set({
          completedTasks: task.roadmap.completedTasks + delta,
          lastActivityAt: now,
        })
        .where(eq(launchRoadmaps.id, task.roadmap.id))
    }

    return c.json({
      success: true,
      data: {
        id: taskId,
        completed,
        completedAt: completed ? now : null,
      },
    })
  }
)

export const roadmapRoutes = app

