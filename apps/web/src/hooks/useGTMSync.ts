import { useEffect, useCallback, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  queryKeys,
  useUserProgress,
  useRecordActivity,
  useAwardXp,
} from '../lib/api-client'

/**
 * Hook to keep GTM state synchronized between web and IDE
 * 
 * This hook:
 * 1. Records daily activity on page load (maintains streak)
 * 2. Provides callbacks for common GTM actions
 * 3. Handles real-time updates when tasks are completed
 * 4. Shows achievement notifications
 */
export function useGTMSync(projectId?: string) {
  const queryClient = useQueryClient()
  const recordActivity = useRecordActivity()
  const awardXp = useAwardXp()
  const hasRecordedActivity = useRef(false)

  // Record activity once on mount
  useEffect(() => {
    if (!hasRecordedActivity.current) {
      hasRecordedActivity.current = true
      recordActivity.mutate()
    }
  }, [])

  // Callback to refresh all GTM data
  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.userProgress })
    queryClient.invalidateQueries({ queryKey: queryKeys.achievements })
    if (projectId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.roadmap(projectId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.canvas(projectId) })
    }
  }, [queryClient, projectId])

  // Callback for task completion with XP awarding
  const completeTaskWithXP = useCallback(
    async (taskId: string) => {
      if (!projectId) return

      // Complete the task
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8787'}/api/roadmap/tasks/${taskId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
          body: JSON.stringify({ completed: true }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to complete task')
      }

      // Award XP
      const xpResult = await awardXp.mutateAsync({
        xpAmount: 10,
        reason: 'task_complete',
        projectId,
      })

      // Refresh queries
      refresh()

      return {
        xpAwarded: 10,
        newLevel: xpResult.data.progress.level,
        newAchievements: xpResult.data.newAchievements,
      }
    },
    [projectId, awardXp, refresh]
  )

  // Check if there are new achievements to show
  const { data: progressData } = useUserProgress()
  const achievements = progressData?.data?.achievements || []

  return {
    refresh,
    completeTaskWithXP,
    recordActivity: recordActivity.mutate,
    isRecordingActivity: recordActivity.isPending,
    achievements,
  }
}

/**
 * Hook for showing achievement notifications
 */
export function useAchievementNotifications() {
  const { data: progressData } = useUserProgress()
  const previousAchievements = useRef<string[]>([])

  const currentAchievements = progressData?.data?.achievements?.map(
    (a: any) => a.type
  ) || []

  // Find new achievements
  const newAchievements = currentAchievements.filter(
    (type: string) => !previousAchievements.current.includes(type)
  )

  useEffect(() => {
    previousAchievements.current = currentAchievements
  }, [currentAchievements])

  return {
    newAchievements,
    hasNewAchievements: newAchievements.length > 0,
  }
}

/**
 * Hook for the GTM health score calculation
 */
export function useGTMHealthScore(projectId?: string) {
  // This would typically fetch real data and calculate the score
  // For now, return mock data that can be replaced with real implementation

  const calculateScore = useCallback(() => {
    // Mock implementation - replace with real checks
    const checks = [
      {
        id: 'analytics',
        label: 'Analytics Installed',
        status: 'pass' as const,
        message: 'Tracking pixel is active',
        points: 15,
      },
      {
        id: 'og-tags',
        label: 'OG Tags Valid',
        status: 'pass' as const,
        message: 'Social previews look great',
        points: 10,
      },
      {
        id: 'roadmap',
        label: 'Launch Roadmap',
        status: 'pass' as const,
        message: 'Day 12 of 30',
        points: 20,
      },
      {
        id: 'content',
        label: 'Content Activity',
        status: 'warn' as const,
        message: 'No post in 5 days',
        points: -10,
        action: { label: 'Create Post', href: '/editor' },
      },
      {
        id: 'email-list',
        label: 'Email List',
        status: 'fail' as const,
        message: 'Less than 100 subscribers',
        points: -15,
        action: { label: 'View Guide', href: '/resources?category=email' },
      },
      {
        id: 'icp',
        label: 'ICP Defined',
        status: 'pass' as const,
        message: 'Technical Solopreneur Sarah',
        points: 15,
      },
    ]

    const maxPoints = checks.reduce((sum, c) => sum + Math.abs(c.points), 0)
    const deductions = checks.reduce(
      (sum, c) => (c.status !== 'pass' ? sum + Math.abs(c.points) : sum),
      0
    )
    const score = Math.max(
      0,
      Math.min(100, Math.round(((maxPoints - deductions) / maxPoints) * 100))
    )

    return { score, checks }
  }, [projectId])

  return calculateScore()
}

/**
 * Hook for managing the current day in the roadmap
 */
export function useRoadmapDay(projectId?: string) {
  // This would fetch the actual roadmap and calculate the current day
  // For now, return a computed value

  const getCurrentDay = useCallback(() => {
    // In a real implementation, this would look at the roadmap's generatedAt
    // and calculate how many days have passed
    return 12 // Mock value
  }, [projectId])

  return {
    currentDay: getCurrentDay(),
    totalDays: 30,
  }
}

/**
 * Shared types for GTM events (can be used by both web and MCP)
 */
export interface GTMEvent {
  type: 'task_complete' | 'xp_awarded' | 'achievement_unlocked' | 'streak_updated'
  payload: Record<string, unknown>
  timestamp: number
}

/**
 * Event emitter for GTM events (enables sync between web and MCP)
 */
class GTMEventEmitter {
  private listeners: Map<string, Set<(event: GTMEvent) => void>> = new Map()

  on(type: string, callback: (event: GTMEvent) => void) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set())
    }
    this.listeners.get(type)!.add(callback)
    return () => this.off(type, callback)
  }

  off(type: string, callback: (event: GTMEvent) => void) {
    this.listeners.get(type)?.delete(callback)
  }

  emit(event: GTMEvent) {
    this.listeners.get(event.type)?.forEach((cb) => cb(event))
    this.listeners.get('*')?.forEach((cb) => cb(event))
  }
}

// Singleton instance
export const gtmEvents = new GTMEventEmitter()

