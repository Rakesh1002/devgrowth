import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, and } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import { icpProfiles, projects, productAnalysis } from '@devgrowth/db/schema'
import {
  CreateIcpProfileSchema,
  UpdateIcpProfileSchema,
  GenerateIcpSchema,
} from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * GET /api/icp/:projectId - Get all ICP profiles for a project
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

  // Get all ICP profiles
  const profiles = await db
    .select()
    .from(icpProfiles)
    .where(eq(icpProfiles.projectId, projectId))

  // Parse JSON fields
  const parsedProfiles = profiles.map((profile) => ({
    ...profile,
    painPoints: profile.painPoints ? JSON.parse(profile.painPoints) : null,
    goals: profile.goals ? JSON.parse(profile.goals) : null,
    channels: profile.channels ? JSON.parse(profile.channels) : null,
    objections: profile.objections ? JSON.parse(profile.objections) : null,
    demographics: profile.demographics ? JSON.parse(profile.demographics) : null,
    psychographics: profile.psychographics ? JSON.parse(profile.psychographics) : null,
  }))

  return c.json({
    success: true,
    data: parsedProfiles,
  })
})

/**
 * POST /api/icp - Create a new ICP profile
 */
app.post('/', zValidator('json', CreateIcpProfileSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const data = c.req.valid('json')

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, data.projectId))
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

  // If this is the primary ICP, unset others
  if (data.isPrimary) {
    await db
      .update(icpProfiles)
      .set({ isPrimary: false })
      .where(eq(icpProfiles.projectId, data.projectId))
  }

  // Create ICP profile
  const profileId = nanoid()
  const newProfile = await db
    .insert(icpProfiles)
    .values({
      id: profileId,
      projectId: data.projectId,
      name: data.name,
      role: data.role || null,
      companySize: data.companySize || null,
      painPoints: data.painPoints ? JSON.stringify(data.painPoints) : null,
      goals: data.goals ? JSON.stringify(data.goals) : null,
      channels: data.channels ? JSON.stringify(data.channels) : null,
      objections: data.objections ? JSON.stringify(data.objections) : null,
      demographics: data.demographics ? JSON.stringify(data.demographics) : null,
      psychographics: data.psychographics ? JSON.stringify(data.psychographics) : null,
      isPrimary: data.isPrimary ?? false,
    })
    .returning()
    .get()

  // Parse JSON for response
  const responseProfile = {
    ...newProfile,
    painPoints: newProfile.painPoints ? JSON.parse(newProfile.painPoints) : null,
    goals: newProfile.goals ? JSON.parse(newProfile.goals) : null,
    channels: newProfile.channels ? JSON.parse(newProfile.channels) : null,
    objections: newProfile.objections ? JSON.parse(newProfile.objections) : null,
    demographics: newProfile.demographics ? JSON.parse(newProfile.demographics) : null,
    psychographics: newProfile.psychographics ? JSON.parse(newProfile.psychographics) : null,
  }

  return c.json({
    success: true,
    data: responseProfile,
  })
})

/**
 * PUT /api/icp/:id - Update an ICP profile
 */
app.put('/:id', zValidator('json', UpdateIcpProfileSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const profileId = c.req.param('id')
  const updates = c.req.valid('json')

  // Get existing profile with project info
  const profile = await db
    .select({
      profile: icpProfiles,
      project: projects,
    })
    .from(icpProfiles)
    .innerJoin(projects, eq(icpProfiles.projectId, projects.id))
    .where(eq(icpProfiles.id, profileId))
    .get()

  if (!profile || profile.project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Profile not found or access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // If setting as primary, unset others
  if (updates.isPrimary) {
    await db
      .update(icpProfiles)
      .set({ isPrimary: false })
      .where(eq(icpProfiles.projectId, profile.profile.projectId))
  }

  // Build update data
  const updateData: any = {}
  if (updates.name !== undefined) updateData.name = updates.name
  if (updates.role !== undefined) updateData.role = updates.role
  if (updates.companySize !== undefined) updateData.companySize = updates.companySize
  if (updates.painPoints !== undefined) updateData.painPoints = JSON.stringify(updates.painPoints)
  if (updates.goals !== undefined) updateData.goals = JSON.stringify(updates.goals)
  if (updates.channels !== undefined) updateData.channels = JSON.stringify(updates.channels)
  if (updates.objections !== undefined) updateData.objections = JSON.stringify(updates.objections)
  if (updates.demographics !== undefined) updateData.demographics = JSON.stringify(updates.demographics)
  if (updates.psychographics !== undefined) updateData.psychographics = JSON.stringify(updates.psychographics)
  if (updates.isPrimary !== undefined) updateData.isPrimary = updates.isPrimary

  updateData.updatedAt = new Date()

  // Update profile
  const updatedProfile = await db
    .update(icpProfiles)
    .set(updateData)
    .where(eq(icpProfiles.id, profileId))
    .returning()
    .get()

  // Parse JSON for response
  const responseProfile = {
    ...updatedProfile,
    painPoints: updatedProfile.painPoints ? JSON.parse(updatedProfile.painPoints) : null,
    goals: updatedProfile.goals ? JSON.parse(updatedProfile.goals) : null,
    channels: updatedProfile.channels ? JSON.parse(updatedProfile.channels) : null,
    objections: updatedProfile.objections ? JSON.parse(updatedProfile.objections) : null,
    demographics: updatedProfile.demographics ? JSON.parse(updatedProfile.demographics) : null,
    psychographics: updatedProfile.psychographics ? JSON.parse(updatedProfile.psychographics) : null,
  }

  return c.json({
    success: true,
    data: responseProfile,
  })
})

/**
 * DELETE /api/icp/:id - Delete an ICP profile
 */
app.delete('/:id', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const profileId = c.req.param('id')

  // Get existing profile with project info
  const profile = await db
    .select({
      profile: icpProfiles,
      project: projects,
    })
    .from(icpProfiles)
    .innerJoin(projects, eq(icpProfiles.projectId, projects.id))
    .where(eq(icpProfiles.id, profileId))
    .get()

  if (!profile || profile.project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Profile not found or access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Delete profile
  await db.delete(icpProfiles).where(eq(icpProfiles.id, profileId))

  return c.json({
    success: true,
    data: { id: profileId, deleted: true },
  })
})

/**
 * POST /api/icp/generate - Generate ICP profile with AI
 */
app.post('/generate', zValidator('json', GenerateIcpSchema), async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const { projectId, productDescription } = c.req.valid('json')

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

  // Get product analysis if available
  const analysis = await db
    .select()
    .from(productAnalysis)
    .where(eq(productAnalysis.projectId, projectId))
    .get()

  // Create placeholder ICP profile
  const profileId = nanoid()
  const newProfile = await db
    .insert(icpProfiles)
    .values({
      id: profileId,
      projectId,
      name: 'Generating...',
      isPrimary: true,
    })
    .returning()
    .get()

  // Unset other primary profiles
  await db
    .update(icpProfiles)
    .set({ isPrimary: false })
    .where(
      and(
        eq(icpProfiles.projectId, projectId),
        eq(icpProfiles.isPrimary, true)
      )
    )

  // Reset this one as primary
  await db
    .update(icpProfiles)
    .set({ isPrimary: true })
    .where(eq(icpProfiles.id, profileId))

  // Queue AI generation job
  const queueMessage = {
    type: 'ICP_GENERATE' as const,
    generationId: profileId,
    projectId,
    userId: auth.user.id,
    timestamp: Date.now(),
    context: {
      productDescription: productDescription || project.brandVoiceSummary,
      productAnalysis: analysis
        ? {
            productType: analysis.productType,
            targetAudience: analysis.targetAudience,
            valueProposition: analysis.valueProposition,
          }
        : undefined,
    },
  }

  await c.env.QUEUE.send(queueMessage)

  return c.json({
    success: true,
    data: {
      profileId,
      status: 'generating',
      message: 'ICP generation queued',
    },
  })
})

/**
 * POST /api/icp/:id/set-primary - Set an ICP as primary
 */
app.post('/:id/set-primary', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')
  const profileId = c.req.param('id')

  // Get existing profile with project info
  const profile = await db
    .select({
      profile: icpProfiles,
      project: projects,
    })
    .from(icpProfiles)
    .innerJoin(projects, eq(icpProfiles.projectId, projects.id))
    .where(eq(icpProfiles.id, profileId))
    .get()

  if (!profile || profile.project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: 'Profile not found or access denied',
        code: 'FORBIDDEN',
      },
      403
    )
  }

  // Unset other primary profiles
  await db
    .update(icpProfiles)
    .set({ isPrimary: false })
    .where(eq(icpProfiles.projectId, profile.profile.projectId))

  // Set this one as primary
  const updatedProfile = await db
    .update(icpProfiles)
    .set({ isPrimary: true, updatedAt: new Date() })
    .where(eq(icpProfiles.id, profileId))
    .returning()
    .get()

  return c.json({
    success: true,
    data: updatedProfile,
  })
})

export const icpRoutes = app

