import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { gtmCanvas, projects } from '@devgrowth/db/schema'
import {
  CreateGtmCanvasSchema,
  UpdateGtmCanvasSchema,
  GenerateCanvasSchema,
} from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * GET /api/canvas/:projectId - Get canvas for a project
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
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Get canvas
  const canvas = await db
    .select()
    .from(gtmCanvas)
    .where(eq(gtmCanvas.projectId, projectId))
    .get()

  return c.json({
    success: true,
    data: canvas || null,
  })
})

/**
 * POST /api/canvas - Create canvas for a project
 */
app.post('/', zValidator('json', CreateGtmCanvasSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const { projectId } = c.req.valid('json')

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
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Check if canvas already exists
  const existingCanvas = await db
    .select()
    .from(gtmCanvas)
    .where(eq(gtmCanvas.projectId, projectId))
    .get()

  if (existingCanvas) {
    return c.json({
      success: true,
      data: existingCanvas,
    })
  }

  // Create new canvas
  const canvasId = nanoid()
  const newCanvas = await db
    .insert(gtmCanvas)
    .values({
      id: canvasId,
      projectId,
      status: 'draft',
    })
    .returning()
    .get()

  return c.json({
    success: true,
    data: newCanvas,
  })
})

/**
 * PUT /api/canvas/:projectId - Update canvas
 */
app.put('/:projectId', zValidator('json', UpdateGtmCanvasSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const projectId = c.req.param('projectId')
  const updates = c.req.valid('json')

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
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Get existing canvas
  const existingCanvas = await db
    .select()
    .from(gtmCanvas)
    .where(eq(gtmCanvas.projectId, projectId))
    .get()

  if (!existingCanvas) {
    return c.json(
      {
        success: false,
        error: 'Canvas not found',
        code: 'NOT_FOUND',
      },
      404
    )
  }

  // Handle keyMetrics array
  const updateData: any = { ...updates }
  if (updates.keyMetrics) {
    updateData.keyMetrics = JSON.stringify(updates.keyMetrics)
  }

  // Check if all fields are filled for complete status
  const allFields = [
    'targetBeachhead',
    'icpSummary',
    'valueProposition',
    'oneOffering',
    'oneTrafficSource',
    'oneConversionStrategy',
  ]

  const mergedCanvas = { ...existingCanvas, ...updateData }
  const isComplete = allFields.every(
    (field) => mergedCanvas[field] && mergedCanvas[field].trim()
  )

  if (isComplete && updates.status !== 'draft') {
    updateData.status = 'complete'
  }

  // Update canvas
  const updatedCanvas = await db
    .update(gtmCanvas)
    .set({
      ...updateData,
      updatedAt: new Date(),
    })
    .where(eq(gtmCanvas.projectId, projectId))
    .returning()
    .get()

  return c.json({
    success: true,
    data: updatedCanvas,
  })
})

/**
 * POST /api/canvas/generate - Generate canvas with AI
 */
app.post('/generate', zValidator('json', GenerateCanvasSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const { projectId } = c.req.valid('json')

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
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Get or create canvas
  let canvas = await db
    .select()
    .from(gtmCanvas)
    .where(eq(gtmCanvas.projectId, projectId))
    .get()

  if (!canvas) {
    const canvasId = nanoid()
    canvas = await db
      .insert(gtmCanvas)
      .values({
        id: canvasId,
        projectId,
        status: 'draft',
      })
      .returning()
      .get()
  }

  // Queue AI generation job
  const queueMessage = {
    type: 'CANVAS_GENERATE' as const,
    generationId: canvas.id,
    projectId,
    userId: auth.user.id,
    timestamp: Date.now(),
  }

  await c.env.QUEUE.send(queueMessage)

  return c.json({
    success: true,
    data: {
      canvasId: canvas.id,
      status: 'generating',
      message: 'Canvas generation queued',
    },
  })
})

/**
 * POST /api/canvas/generate-field - Generate single field with AI
 */
app.post(
  '/generate-field',
  zValidator(
    'json',
    GenerateCanvasSchema.extend({
      field: UpdateGtmCanvasSchema.keyof(),
    })
  ),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const { projectId, field } = c.req.valid('json')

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
          code: 'FORBIDDEN',
        },
        403
      )
    }

    // Get canvas
    const canvas = await db
      .select()
      .from(gtmCanvas)
      .where(eq(gtmCanvas.projectId, projectId))
      .get()

    if (!canvas) {
      return c.json(
        {
          success: false,
          error: 'Canvas not found. Create a canvas first.',
          code: 'NOT_FOUND',
        },
        404
      )
    }

    // Queue AI generation job for single field
    const queueMessage = {
      type: 'CANVAS_FIELD_GENERATE' as const,
      generationId: canvas.id,
      projectId,
      userId: auth.user.id,
      timestamp: Date.now(),
      field,
    }

    await c.env.QUEUE.send(queueMessage)

    return c.json({
      success: true,
      data: {
        canvasId: canvas.id,
        field,
        status: 'generating',
        message: `Generating ${field}...`,
      },
    })
  }
)

export const canvasRoutes = app

