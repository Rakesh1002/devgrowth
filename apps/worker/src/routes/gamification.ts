import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, and, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { z } from 'zod'
import type { Env } from '../types/env'
import { createDb } from '../lib/db'
import { authMiddleware, type AuthContext } from '../middleware/auth'
import {
  userProgress,
  achievements,
  roadmapTasks,
  launchRoadmaps,
} from '@devgrowth/db/schema'
import { XP_REWARDS, LEVEL_THRESHOLDS, type AchievementType } from '@devgrowth/shared/schemas'

const app = new Hono<{
  Bindings: Env
  Variables: { auth: AuthContext }
}>()

// Apply auth middleware to all routes
app.use('*', authMiddleware)

/**
 * Helper to calculate level from XP
 */
function calculateLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      return i + 1
    }
  }
  return 1
}

/**
 * Helper to check and award achievements
 */
async function checkAchievements(
  db: ReturnType<typeof createDb>,
  userId: string,
  progress: typeof userProgress.$inferSelect,
  projectId?: string
): Promise<AchievementType[]> {
  const newAchievements: AchievementType[] = []

  // Get existing achievements
  const existingAchievements = await db
    .select()
    .from(achievements)
    .where(eq(achievements.userId, userId))

  const hasAchievement = (type: AchievementType) =>
    existingAchievements.some((a) => a.achievementType === type)

  // First task
  if (progress.totalTasksCompleted >= 1 && !hasAchievement('first_task')) {
    newAchievements.push('first_task')
  }

  // Streak achievements
  if (progress.currentStreak >= 7 && !hasAchievement('streak_7')) {
    newAchievements.push('streak_7')
  }
  if (progress.currentStreak >= 14 && !hasAchievement('streak_14')) {
    newAchievements.push('streak_14')
  }
  if (progress.currentStreak >= 30 && !hasAchievement('streak_30')) {
    newAchievements.push('streak_30')
  }

  // Level achievements
  if (progress.level >= 5 && !hasAchievement('level_5')) {
    newAchievements.push('level_5')
  }
  if (progress.level >= 10 && !hasAchievement('level_10')) {
    newAchievements.push('level_10')
  }

  // Category-specific achievements (if projectId provided)
  if (projectId) {
    const roadmap = await db
      .select()
      .from(launchRoadmaps)
      .where(eq(launchRoadmaps.projectId, projectId))
      .get()

    if (roadmap) {
      const tasks = await db
        .select()
        .from(roadmapTasks)
        .where(eq(roadmapTasks.roadmapId, roadmap.id))

      const categoryTaskCounts = tasks.reduce(
        (acc, task) => {
          if (!acc[task.category]) acc[task.category] = { total: 0, completed: 0 }
          acc[task.category].total++
          if (task.completed) acc[task.category].completed++
          return acc
        },
        {} as Record<string, { total: number; completed: number }>
      )

      // Check category achievements
      if (
        categoryTaskCounts['reddit']?.completed === categoryTaskCounts['reddit']?.total &&
        categoryTaskCounts['reddit']?.total > 0 &&
        !hasAchievement('reddit_warrior')
      ) {
        newAchievements.push('reddit_warrior')
      }

      if (
        categoryTaskCounts['seo']?.completed === categoryTaskCounts['seo']?.total &&
        categoryTaskCounts['seo']?.total > 0 &&
        !hasAchievement('seo_master')
      ) {
        newAchievements.push('seo_master')
      }

      if (
        categoryTaskCounts['content']?.completed === categoryTaskCounts['content']?.total &&
        categoryTaskCounts['content']?.total > 0 &&
        !hasAchievement('content_creator')
      ) {
        newAchievements.push('content_creator')
      }

      if (
        categoryTaskCounts['email']?.completed === categoryTaskCounts['email']?.total &&
        categoryTaskCounts['email']?.total > 0 &&
        !hasAchievement('email_expert')
      ) {
        newAchievements.push('email_expert')
      }

      if (
        categoryTaskCounts['producthunt']?.completed === categoryTaskCounts['producthunt']?.total &&
        categoryTaskCounts['producthunt']?.total > 0 &&
        !hasAchievement('product_hunt_ready')
      ) {
        newAchievements.push('product_hunt_ready')
      }

      if (
        categoryTaskCounts['social']?.completed === categoryTaskCounts['social']?.total &&
        categoryTaskCounts['social']?.total > 0 &&
        !hasAchievement('social_butterfly')
      ) {
        newAchievements.push('social_butterfly')
      }

      if (
        categoryTaskCounts['community']?.completed === categoryTaskCounts['community']?.total &&
        categoryTaskCounts['community']?.total > 0 &&
        !hasAchievement('community_builder')
      ) {
        newAchievements.push('community_builder')
      }

      // Check if all tasks completed
      const allCompleted = tasks.every((t) => t.completed)
      if (allCompleted && tasks.length > 0 && !hasAchievement('roadmap_complete')) {
        newAchievements.push('roadmap_complete')
      }

      // Check first week
      const weekOneTasks = tasks.filter((t) => t.day <= 7)
      const weekOneComplete = weekOneTasks.every((t) => t.completed)
      if (weekOneComplete && weekOneTasks.length > 0 && !hasAchievement('first_week')) {
        newAchievements.push('first_week')
      }
    }
  }

  // Insert new achievements
  for (const type of newAchievements) {
    await db.insert(achievements).values({
      id: nanoid(),
      userId,
      achievementType: type,
    })
  }

  return newAchievements
}

/**
 * GET /api/gamification/progress - Get user progress
 */
app.get('/progress', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  let progress = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, auth.user.id))
    .get()

  // Create progress record if it doesn't exist
  if (!progress) {
    progress = await db
      .insert(userProgress)
      .values({
        id: nanoid(),
        userId: auth.user.id,
      })
      .returning()
      .get()
  }

  // Get achievements
  const userAchievements = await db
    .select()
    .from(achievements)
    .where(eq(achievements.userId, auth.user.id))

  return c.json({
    success: true,
    data: {
      ...progress,
      achievements: userAchievements.map((a) => ({
        type: a.achievementType,
        unlockedAt: a.unlockedAt,
      })),
    },
  })
})

/**
 * POST /api/gamification/record-activity - Record activity (for streak tracking)
 */
app.post('/record-activity', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  let progress = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, auth.user.id))
    .get()

  if (!progress) {
    progress = await db
      .insert(userProgress)
      .values({
        id: nanoid(),
        userId: auth.user.id,
        currentStreak: 1,
        longestStreak: 1,
        lastActivityAt: new Date(),
      })
      .returning()
      .get()
  } else {
    // Check if last activity was yesterday (continue streak) or today (no change)
    const now = new Date()
    const lastActivity = progress.lastActivityAt ? new Date(progress.lastActivityAt) : null
    
    if (lastActivity) {
      const daysSinceActivity = Math.floor(
        (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
      )

      if (daysSinceActivity === 0) {
        // Already recorded today, no change
        return c.json({ success: true, data: progress })
      } else if (daysSinceActivity === 1) {
        // Continue streak
        const newStreak = progress.currentStreak + 1
        progress = await db
          .update(userProgress)
          .set({
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, progress.longestStreak),
            xp: progress.xp + XP_REWARDS.STREAK_DAILY,
            lastActivityAt: now,
          })
          .where(eq(userProgress.userId, auth.user.id))
          .returning()
          .get()
      } else {
        // Streak broken
        progress = await db
          .update(userProgress)
          .set({
            currentStreak: 1,
            lastActivityAt: now,
          })
          .where(eq(userProgress.userId, auth.user.id))
          .returning()
          .get()
      }
    } else {
      // First activity
      progress = await db
        .update(userProgress)
        .set({
          currentStreak: 1,
          longestStreak: 1,
          lastActivityAt: now,
        })
        .where(eq(userProgress.userId, auth.user.id))
        .returning()
        .get()
    }
  }

  // Check for new achievements
  const newAchievements = await checkAchievements(db, auth.user.id, progress)

  return c.json({
    success: true,
    data: {
      progress,
      newAchievements,
    },
  })
})

/**
 * POST /api/gamification/award-xp - Award XP for completing a task
 */
app.post(
  '/award-xp',
  zValidator(
    'json',
    z.object({
      xpAmount: z.number().int().min(1),
      reason: z.enum(['task_complete', 'week_complete', 'achievement', 'canvas_complete', 'roadmap_complete']),
      projectId: z.string().optional(),
    })
  ),
  async (c) => {
    const db = createDb(c.env)
    const auth = c.get('auth')
    const { xpAmount, reason, projectId } = c.req.valid('json')

    let progress = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, auth.user.id))
      .get()

    if (!progress) {
      progress = await db
        .insert(userProgress)
        .values({
          id: nanoid(),
          userId: auth.user.id,
          xp: xpAmount,
          totalTasksCompleted: reason === 'task_complete' ? 1 : 0,
        })
        .returning()
        .get()
    } else {
      const newXp = progress.xp + xpAmount
      const newLevel = calculateLevel(newXp)
      const newTasksCompleted =
        reason === 'task_complete'
          ? progress.totalTasksCompleted + 1
          : progress.totalTasksCompleted

      progress = await db
        .update(userProgress)
        .set({
          xp: newXp,
          level: newLevel,
          totalTasksCompleted: newTasksCompleted,
        })
        .where(eq(userProgress.userId, auth.user.id))
        .returning()
        .get()
    }

    // Check for new achievements
    const newAchievements = await checkAchievements(db, auth.user.id, progress, projectId)

    // Award bonus XP for achievements
    if (newAchievements.length > 0) {
      const bonusXp = newAchievements.length * XP_REWARDS.ACHIEVEMENT_UNLOCK
      const newXpTotal = progress.xp + bonusXp
      const newLevel = calculateLevel(newXpTotal)

      progress = await db
        .update(userProgress)
        .set({
          xp: newXpTotal,
          level: newLevel,
        })
        .where(eq(userProgress.userId, auth.user.id))
        .returning()
        .get()
    }

    return c.json({
      success: true,
      data: {
        progress,
        newAchievements,
        xpAwarded: xpAmount,
      },
    })
  }
)

/**
 * GET /api/gamification/achievements - Get all achievements
 */
app.get('/achievements', async (c) => {
  const db = createDb(c.env)
  const auth = c.get('auth')

  const userAchievements = await db
    .select()
    .from(achievements)
    .where(eq(achievements.userId, auth.user.id))

  return c.json({
    success: true,
    data: userAchievements.map((a) => ({
      type: a.achievementType,
      unlockedAt: a.unlockedAt,
    })),
  })
})

export const gamificationRoutes = app

