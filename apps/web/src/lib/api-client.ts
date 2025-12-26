import { hc } from 'hono/client'

// Note: In production, this type would come from the worker package
// For now, we define a minimal type to avoid circular dependencies
type AppType = any

// API client configuration
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8787'

/**
 * Typed Hono client for the DevGrowth Worker API
 * Provides full type safety for all API calls
 */
export const api = hc<AppType>(API_BASE_URL, {
  headers: () => {
    // Get auth token from storage if available
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem('auth_token') 
      : null
    
    return token ? { Authorization: `Bearer ${token}` } : {}
  },
})

/**
 * Helper to handle API responses
 */
export async function handleApiResponse<T>(
  promise: Promise<Response>
): Promise<T> {
  const response = await promise

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: 'Unknown error',
      code: 'UNKNOWN',
    }))
    throw new ApiError(
      error.error || 'Request failed',
      error.code || 'UNKNOWN',
      response.status
    )
  }

  return response.json()
}

/**
 * Custom API error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// ============================================
// API Hook Helpers
// ============================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  CreateProject,
  GenerateContent,
  AnalyticsQuery,
  RedditPostGeneratorInput,
  RedditPostResult,
  HeadlineGraderInput,
  HeadlineGradeResult,
  AnalyzeUrlInput,
  ProductAnalysisResult,
  GenerateRoadmapInput,
  LaunchRoadmap,
  CompleteTaskInput,
  GtmCanvas,
  UpdateGtmCanvas,
  CreateIcpProfile,
  UpdateIcpProfile,
  IcpProfile,
  UserProgress,
  Achievement,
  AchievementType,
  OnboardingProgress,
  UpdateOnboarding,
  GtmResource,
  ResourceQuery,
} from '@devgrowth/shared/schemas'

/**
 * Query keys for cache management
 */
export const queryKeys = {
  projects: ['projects'] as const,
  project: (id: string) => ['projects', id] as const,
  generations: (projectId: string) => ['generations', projectId] as const,
  generation: (id: string) => ['generation', id] as const,
  analytics: (projectId: string) => ['analytics', projectId] as const,
  analysis: (projectId: string) => ['analysis', projectId] as const,
  roadmap: (projectId: string) => ['roadmap', projectId] as const,
  canvas: (projectId: string) => ['canvas', projectId] as const,
  icpProfiles: (projectId: string) => ['icp', projectId] as const,
  userProgress: ['userProgress'] as const,
  achievements: ['achievements'] as const,
  onboarding: ['onboarding'] as const,
  resources: (query?: ResourceQuery) => ['resources', query] as const,
  resourcesForTask: (taskId: string) => ['resources', 'task', taskId] as const,
  resourceCategories: ['resources', 'categories'] as const,
}

/**
 * Hook to fetch all projects
 */
export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: async () => {
      const response = await api.api.projects.$get()
      return handleApiResponse<{ success: true; data: any[] }>(
        Promise.resolve(response)
      )
    },
  })
}

/**
 * Hook to fetch a single project
 */
export function useProject(id: string) {
  return useQuery({
    queryKey: queryKeys.project(id),
    queryFn: async () => {
      const response = await api.api.projects[':id'].$get({
        param: { id },
      })
      return handleApiResponse<{ success: true; data: any }>(
        Promise.resolve(response)
      )
    },
    enabled: !!id,
  })
}

/**
 * Hook to create a project
 */
export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateProject) => {
      const response = await api.api.projects.$post({
        json: data,
      })
      return handleApiResponse<{ success: true; data: any }>(
        Promise.resolve(response)
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects })
    },
  })
}

/**
 * Hook to generate content
 */
export function useGenerateContent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: GenerateContent) => {
      const response = await api.api.generate.$post({
        json: data,
      })
      return handleApiResponse<{
        success: true
        data: { jobId: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.generations(variables.projectId),
      })
    },
  })
}

/**
 * Hook to fetch generation status
 */
export function useGeneration(id: string, options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: queryKeys.generation(id),
    queryFn: async () => {
      const response = await api.api.generate[':id'].$get({
        param: { id },
      })
      return handleApiResponse<{ success: true; data: any }>(
        Promise.resolve(response)
      )
    },
    enabled: !!id,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * Hook to fetch analytics data
 */
export function useAnalytics(query: AnalyticsQuery) {
  return useQuery({
    queryKey: [...queryKeys.analytics(query.projectId), query],
    queryFn: async () => {
      const response = await api.api.analytics.$get({
        query: {
          projectId: query.projectId,
          startDate: query.startDate,
          endDate: query.endDate,
          groupBy: query.groupBy,
        },
      })
      return handleApiResponse<{ success: true; data: any }>(
        Promise.resolve(response)
      )
    },
    enabled: !!query.projectId,
  })
}

// ============================================
// Free Tools API Hooks (Lead Magnets)
// ============================================

/**
 * Hook to generate a Reddit post
 */
export function useGenerateRedditPost() {
  return useMutation({
    mutationFn: async (data: RedditPostGeneratorInput) => {
      const response = await fetch(`${API_BASE_URL}/tools/reddit-post`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      return handleApiResponse<{ success: true; data: RedditPostResult }>(
        Promise.resolve(response)
      )
    },
  })
}

/**
 * Hook to grade a headline
 */
export function useGradeHeadline() {
  return useMutation({
    mutationFn: async (data: HeadlineGraderInput) => {
      const response = await fetch(`${API_BASE_URL}/tools/headline-grader`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      return handleApiResponse<{ success: true; data: HeadlineGradeResult }>(
        Promise.resolve(response)
      )
    },
  })
}

// ============================================
// Product Analysis API Hooks
// ============================================

/**
 * Hook to analyze a product URL
 */
export function useAnalyzeUrl() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: AnalyzeUrlInput) => {
      const response = await api.api.analyze.$post({
        json: data,
      })
      return handleApiResponse<{
        success: true
        data: { id: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.analysis(variables.projectId),
      })
    },
  })
}

/**
 * Hook to fetch product analysis for a project
 */
export function useProductAnalysis(
  projectId: string,
  options?: { refetchInterval?: number }
) {
  return useQuery({
    queryKey: queryKeys.analysis(projectId),
    queryFn: async () => {
      const response = await api.api.analyze[':projectId'].$get({
        param: { projectId },
      })
      return handleApiResponse<{ success: true; data: ProductAnalysisResult }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
    refetchInterval: options?.refetchInterval,
  })
}

// ============================================
// Launch Roadmap API Hooks
// ============================================

/**
 * Hook to generate a roadmap
 */
export function useGenerateRoadmap() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: GenerateRoadmapInput) => {
      const response = await api.api.roadmap.generate.$post({
        json: data,
      })
      return handleApiResponse<{
        success: true
        data: { id: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.roadmap(variables.projectId),
      })
    },
  })
}

/**
 * Hook to fetch roadmap with tasks
 */
export function useRoadmap(
  projectId: string,
  options?: { refetchInterval?: number }
) {
  return useQuery({
    queryKey: queryKeys.roadmap(projectId),
    queryFn: async () => {
      const response = await api.api.roadmap[':projectId'].$get({
        param: { projectId },
      })
      return handleApiResponse<{ success: true; data: LaunchRoadmap }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * Hook to complete/uncomplete a task
 */
export function useCompleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      taskId,
      data,
      projectId,
    }: {
      taskId: string
      data: CompleteTaskInput
      projectId: string
    }) => {
      const response = await api.api.roadmap.tasks[':taskId'].$patch({
        param: { taskId },
        json: data,
      })
      return handleApiResponse<{
        success: true
        data: { id: string; completed: boolean; completedAt: string | null }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.roadmap(variables.projectId),
      })
    },
  })
}

// ============================================
// GTM Canvas API Hooks
// ============================================

/**
 * Hook to fetch GTM canvas for a project
 */
export function useCanvas(
  projectId: string,
  options?: { refetchInterval?: number }
) {
  return useQuery({
    queryKey: queryKeys.canvas(projectId),
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/canvas/${projectId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: GtmCanvas | null }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * Hook to create a canvas
 */
export function useCreateCanvas() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (projectId: string) => {
      const response = await fetch(`${API_BASE_URL}/api/canvas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ projectId }),
      })
      return handleApiResponse<{ success: true; data: GtmCanvas }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.canvas(projectId),
      })
    },
  })
}

/**
 * Hook to update a canvas field
 */
export function useUpdateCanvas() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      updates,
    }: {
      projectId: string
      updates: UpdateGtmCanvas
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/canvas/${projectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(updates),
      })
      return handleApiResponse<{ success: true; data: GtmCanvas }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.canvas(projectId),
      })
    },
  })
}

/**
 * Hook to generate entire canvas with AI
 */
export function useGenerateCanvas() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (projectId: string) => {
      const response = await fetch(`${API_BASE_URL}/api/canvas/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ projectId }),
      })
      return handleApiResponse<{
        success: true
        data: { canvasId: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.canvas(projectId),
      })
    },
  })
}

/**
 * Hook to generate a single canvas field with AI
 */
export function useGenerateCanvasField() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      field,
    }: {
      projectId: string
      field: string
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/canvas/generate-field`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ projectId, field }),
      })
      return handleApiResponse<{
        success: true
        data: { canvasId: string; field: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.canvas(projectId),
      })
    },
  })
}

// ============================================
// ICP Profile API Hooks
// ============================================

/**
 * Hook to fetch ICP profiles for a project
 */
export function useIcpProfiles(
  projectId: string,
  options?: { refetchInterval?: number }
) {
  return useQuery({
    queryKey: queryKeys.icpProfiles(projectId),
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/icp/${projectId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: IcpProfile[] }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * Hook to create an ICP profile
 */
export function useCreateIcpProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateIcpProfile) => {
      const response = await fetch(`${API_BASE_URL}/api/icp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(data),
      })
      return handleApiResponse<{ success: true; data: IcpProfile }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.icpProfiles(data.projectId),
      })
    },
  })
}

/**
 * Hook to update an ICP profile
 */
export function useUpdateIcpProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      profileId,
      projectId,
      updates,
    }: {
      profileId: string
      projectId: string
      updates: UpdateIcpProfile
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/icp/${profileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(updates),
      })
      return handleApiResponse<{ success: true; data: IcpProfile }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.icpProfiles(projectId),
      })
    },
  })
}

/**
 * Hook to delete an ICP profile
 */
export function useDeleteIcpProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      profileId,
      projectId,
    }: {
      profileId: string
      projectId: string
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/icp/${profileId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: { id: string; deleted: boolean } }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.icpProfiles(projectId),
      })
    },
  })
}

/**
 * Hook to generate ICP with AI
 */
export function useGenerateIcp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      productDescription,
    }: {
      projectId: string
      productDescription?: string
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/icp/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ projectId, productDescription }),
      })
      return handleApiResponse<{
        success: true
        data: { profileId: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.icpProfiles(projectId),
      })
    },
  })
}

/**
 * Hook to set an ICP as primary
 */
export function useSetPrimaryIcp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      profileId,
      projectId,
    }: {
      profileId: string
      projectId: string
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/icp/${profileId}/set-primary`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: IcpProfile }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.icpProfiles(projectId),
      })
    },
  })
}

// ============================================
// Gamification API Hooks
// ============================================

/**
 * Hook to fetch user progress (streak, level, XP, etc.)
 */
export function useUserProgress() {
  return useQuery({
    queryKey: queryKeys.userProgress,
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/gamification/progress`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: UserProgress & {
          achievements: Array<{ type: AchievementType; unlockedAt: string | null }>
        }
      }>(Promise.resolve(response))
    },
  })
}

/**
 * Hook to fetch achievements
 */
export function useAchievements() {
  return useQuery({
    queryKey: queryKeys.achievements,
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/gamification/achievements`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: Array<{ type: AchievementType; unlockedAt: string | null }>
      }>(Promise.resolve(response))
    },
  })
}

/**
 * Hook to record daily activity (updates streak)
 */
export function useRecordActivity() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/gamification/record-activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: {
          progress: UserProgress
          newAchievements: AchievementType[]
        }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProgress })
      queryClient.invalidateQueries({ queryKey: queryKeys.achievements })
    },
  })
}

/**
 * Hook to award XP for completing tasks
 */
export function useAwardXp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      xpAmount,
      reason,
      projectId,
    }: {
      xpAmount: number
      reason: 'task_complete' | 'week_complete' | 'achievement' | 'canvas_complete' | 'roadmap_complete'
      projectId?: string
    }) => {
      const response = await fetch(`${API_BASE_URL}/api/gamification/award-xp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ xpAmount, reason, projectId }),
      })
      return handleApiResponse<{
        success: true
        data: {
          progress: UserProgress
          newAchievements: AchievementType[]
          xpAwarded: number
        }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProgress })
      queryClient.invalidateQueries({ queryKey: queryKeys.achievements })
    },
  })
}

// ============================================
// Onboarding API Hooks
// ============================================

/**
 * Hook to fetch onboarding progress
 */
export function useOnboardingProgress() {
  return useQuery({
    queryKey: queryKeys.onboarding,
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/onboarding`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: OnboardingProgress & {
          completedSteps: number[]
          channelQuizAnswers: any | null
        }
      }>(Promise.resolve(response))
    },
  })
}

/**
 * Hook to update onboarding progress
 */
export function useUpdateOnboarding() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (updates: UpdateOnboarding) => {
      const response = await fetch(`${API_BASE_URL}/api/onboarding`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(updates),
      })
      return handleApiResponse<{
        success: true
        data: OnboardingProgress & {
          completedSteps: number[]
          channelQuizAnswers: any | null
        }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.onboarding })
    },
  })
}

/**
 * Hook to link a project to onboarding
 */
export function useLinkOnboardingProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (projectId: string) => {
      const response = await fetch(`${API_BASE_URL}/api/onboarding/link-project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ projectId }),
      })
      return handleApiResponse<{
        success: true
        data: OnboardingProgress & {
          completedSteps: number[]
          channelQuizAnswers: any | null
        }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.onboarding })
    },
  })
}

/**
 * Hook to complete an onboarding step
 */
export function useCompleteOnboardingStep() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (step: number) => {
      const response = await fetch(`${API_BASE_URL}/api/onboarding/complete-step`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({ step }),
      })
      return handleApiResponse<{
        success: true
        data: OnboardingProgress & {
          completedSteps: number[]
          channelQuizAnswers: any | null
        }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.onboarding })
    },
  })
}

// ============================================
// Resources API Hooks
// ============================================

/**
 * Hook to fetch resources with filters
 */
export function useResources(query?: Partial<ResourceQuery>) {
  return useQuery({
    queryKey: queryKeys.resources(query as ResourceQuery),
    queryFn: async () => {
      const params = new URLSearchParams()
      if (query?.category) params.set('category', query.category)
      if (query?.funnelStage) params.set('funnelStage', query.funnelStage)
      if (query?.productType) params.set('productType', query.productType)
      if (query?.search) params.set('search', query.search)
      if (query?.limit) params.set('limit', String(query.limit))
      if (query?.offset) params.set('offset', String(query.offset))

      const response = await fetch(
        `${API_BASE_URL}/api/resources?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{ success: true; data: GtmResource[] }>(
        Promise.resolve(response)
      )
    },
  })
}

/**
 * Hook to fetch resources for a specific task
 */
export function useResourcesForTask(taskId: string) {
  return useQuery({
    queryKey: queryKeys.resourcesForTask(taskId),
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/api/resources/for-task/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{
        success: true
        data: { task: any; resources: GtmResource[] }
      }>(Promise.resolve(response))
    },
    enabled: !!taskId,
  })
}

/**
 * Hook to fetch resource categories with counts
 */
export function useResourceCategories() {
  return useQuery({
    queryKey: queryKeys.resourceCategories,
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/resources/categories`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: Array<{ category: string; count: number }>
      }>(Promise.resolve(response))
    },
  })
}

// ============================================
// Integrations API Hooks
// ============================================

import type {
  Integration,
  ConnectIntegration,
  UpdateIntegration,
  MetricsQuery,
  SyncedMetric,
  CustomerProfile,
  CustomersQuery,
  UnifiedDashboardMetrics,
  IntegrationProvider,
} from '@devgrowth/shared/schemas'

// Add to queryKeys
export const integrationsQueryKeys = {
  integrations: ['integrations'] as const,
  integration: (id: string) => ['integrations', id] as const,
  unifiedMetrics: (projectId: string) => ['integrations', 'metrics', 'unified', projectId] as const,
  metrics: (projectId: string, query?: Partial<MetricsQuery>) => ['integrations', 'metrics', projectId, query] as const,
  customers: (projectId: string, query?: Partial<CustomersQuery>) => ['integrations', 'customers', projectId, query] as const,
  customer: (id: string) => ['integrations', 'customers', 'detail', id] as const,
}

/**
 * Hook to fetch all integrations for user
 */
export function useIntegrations() {
  return useQuery({
    queryKey: integrationsQueryKeys.integrations,
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/integrations`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: {
          integrations: Integration[]
          available: Array<{
            provider: IntegrationProvider
            name: string
            description: string
            category: string
            icon: string
            connected: boolean
            tier: string
          }>
        }
      }>(Promise.resolve(response))
    },
  })
}

/**
 * Hook to fetch a single integration
 */
export function useIntegration(id: string) {
  return useQuery({
    queryKey: integrationsQueryKeys.integration(id),
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: Integration }>(
        Promise.resolve(response)
      )
    },
    enabled: !!id,
  })
}

/**
 * Hook to connect a new integration
 */
export function useConnectIntegration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: ConnectIntegration) => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(data),
      })
      return handleApiResponse<{
        success: true
        data: { id: string; provider: string; status: string; message: string }
      }>(Promise.resolve(response))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: integrationsQueryKeys.integrations })
    },
  })
}

/**
 * Hook to update an integration
 */
export function useUpdateIntegration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateIntegration }) => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify(data),
      })
      return handleApiResponse<{ success: true; data: { message: string } }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: integrationsQueryKeys.integrations })
      queryClient.invalidateQueries({ queryKey: integrationsQueryKeys.integration(variables.id) })
    },
  })
}

/**
 * Hook to disconnect an integration
 */
export function useDisconnectIntegration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: { message: string } }>(
        Promise.resolve(response)
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: integrationsQueryKeys.integrations })
    },
  })
}

/**
 * Hook to trigger manual sync
 */
export function useTriggerSync() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/${id}/sync`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{ success: true; data: { message: string } }>(
        Promise.resolve(response)
      )
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: integrationsQueryKeys.integration(id) })
    },
  })
}

/**
 * Hook to get OAuth URL for a provider
 */
export function useGetOAuthUrl() {
  return useMutation({
    mutationFn: async ({
      provider,
      projectId,
      redirectUrl,
    }: {
      provider: IntegrationProvider
      projectId?: string
      redirectUrl?: string
    }) => {
      const params = new URLSearchParams()
      if (projectId) params.set('projectId', projectId)
      if (redirectUrl) params.set('redirectUrl', redirectUrl)

      const response = await fetch(
        `${API_BASE_URL}/api/integrations/oauth/${provider}?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{
        success: true
        data: { authUrl: string; state: string; provider: string }
      }>(Promise.resolve(response))
    },
  })
}

/**
 * Hook to fetch unified dashboard metrics
 */
export function useUnifiedMetrics(projectId: string) {
  return useQuery({
    queryKey: integrationsQueryKeys.unifiedMetrics(projectId),
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/api/integrations/metrics/unified?projectId=${projectId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{ success: true; data: UnifiedDashboardMetrics }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  })
}

/**
 * Hook to fetch specific metrics
 */
export function useMetrics(projectId: string, query?: Partial<MetricsQuery>) {
  return useQuery({
    queryKey: integrationsQueryKeys.metrics(projectId, query),
    queryFn: async () => {
      const params = new URLSearchParams({ projectId })
      if (query?.integrationId) params.set('integrationId', query.integrationId)
      if (query?.metricType) params.set('metricType', query.metricType)
      if (query?.period) params.set('period', query.period)
      if (query?.limit) params.set('limit', String(query.limit))

      const response = await fetch(
        `${API_BASE_URL}/api/integrations/metrics?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{ success: true; data: { metrics: SyncedMetric[] } }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
  })
}

/**
 * Hook to fetch customer profiles
 */
export function useCustomers(projectId: string, query?: Partial<CustomersQuery>) {
  return useQuery({
    queryKey: integrationsQueryKeys.customers(projectId, query),
    queryFn: async () => {
      const params = new URLSearchParams({ projectId })
      if (query?.status) params.set('status', query.status)
      if (query?.segment) params.set('segment', query.segment)
      if (query?.search) params.set('search', query.search)
      if (query?.sortBy) params.set('sortBy', query.sortBy)
      if (query?.sortOrder) params.set('sortOrder', query.sortOrder)
      if (query?.limit) params.set('limit', String(query.limit))
      if (query?.offset) params.set('offset', String(query.offset))

      const response = await fetch(
        `${API_BASE_URL}/api/integrations/customers?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
          },
        }
      )
      return handleApiResponse<{ success: true; data: { customers: CustomerProfile[] } }>(
        Promise.resolve(response)
      )
    },
    enabled: !!projectId,
  })
}

/**
 * Hook to fetch single customer profile with history
 */
export function useCustomer(id: string) {
  return useQuery({
    queryKey: integrationsQueryKeys.customer(id),
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/integrations/customers/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
      })
      return handleApiResponse<{
        success: true
        data: {
          customer: CustomerProfile
          revenueHistory: any[]
        }
      }>(Promise.resolve(response))
    },
    enabled: !!id,
  })
}

