import { z } from 'zod'

// ============================================
// Enums
// ============================================

export const UserTier = z.enum(['free', 'pro'])
export type UserTier = z.infer<typeof UserTier>

export const GenerationType = z.enum(['blog_post', 'tweet', 'strategy'])
export type GenerationType = z.infer<typeof GenerationType>

export const GenerationStatus = z.enum(['pending', 'completed', 'failed'])
export type GenerationStatus = z.infer<typeof GenerationStatus>

// ============================================
// User Schemas
// ============================================

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  tier: UserTier,
  credits: z.number().int().min(0),
  stripeCustomerId: z.string().nullable(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type User = z.infer<typeof UserSchema>

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  tier: UserTier.optional().default('free'),
  credits: z.number().int().min(0).optional().default(100),
})
export type CreateUser = z.infer<typeof CreateUserSchema>

export const UpdateUserSchema = z.object({
  name: z.string().optional(),
  tier: UserTier.optional(),
  credits: z.number().int().min(0).optional(),
})
export type UpdateUser = z.infer<typeof UpdateUserSchema>

// ============================================
// Project Schemas
// ============================================

export const ProjectSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  brandVoiceSummary: z.string().nullable(),
  websiteUrl: z.string().url().nullable(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type Project = z.infer<typeof ProjectSchema>

export const CreateProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  brandVoiceSummary: z.string().max(5000).optional(),
  websiteUrl: z.string().url('Invalid URL').optional(),
})
export type CreateProject = z.infer<typeof CreateProjectSchema>

export const UpdateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  brandVoiceSummary: z.string().max(5000).optional(),
  websiteUrl: z.string().url().optional(),
})
export type UpdateProject = z.infer<typeof UpdateProjectSchema>

// ============================================
// Generation Schemas
// ============================================

export const GenerationSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: GenerationType,
  status: GenerationStatus,
  prompt: z.string(),
  content: z.string().nullable(),
  modelUsed: z.string().nullable(),
  createdAt: z.date().nullable(),
  completedAt: z.date().nullable(),
})
export type Generation = z.infer<typeof GenerationSchema>

export const CreateGenerationSchema = z.object({
  projectId: z.string(),
  type: GenerationType,
  prompt: z.string().min(1, 'Prompt is required').max(10000),
})
export type CreateGeneration = z.infer<typeof CreateGenerationSchema>

export const GenerateContentSchema = z.object({
  projectId: z.string(),
  type: GenerationType,
  prompt: z.string().min(1, 'Prompt is required').max(10000),
})
export type GenerateContent = z.infer<typeof GenerateContentSchema>

// ============================================
// Analytics Schemas
// ============================================

export const AnalyticsEventSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  eventName: z.string(),
  visitorId: z.string(),
  path: z.string().nullable(),
  referrer: z.string().nullable(),
  userAgent: z.string().nullable(),
  country: z.string().nullable(),
  createdAt: z.date(),
})
export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>

export const TrackEventSchema = z.object({
  projectId: z.string(),
  eventName: z.string().min(1).max(100),
  visitorId: z.string(),
  path: z.string().optional(),
  referrer: z.string().optional(),
  userAgent: z.string().optional(),
  country: z.string().optional(),
})
export type TrackEvent = z.infer<typeof TrackEventSchema>

export const AnalyticsQuerySchema = z.object({
  projectId: z.string(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(['day', 'week', 'month']).optional().default('day'),
})
export type AnalyticsQuery = z.infer<typeof AnalyticsQuerySchema>

// ============================================
// Queue Job Schemas
// ============================================

export const JobType = z.enum(['CONTENT', 'STRATEGY', 'ANALYSIS', 'ROADMAP'])
export type JobType = z.infer<typeof JobType>

export const QueueJobPayload = z.object({
  type: JobType,
  generationId: z.string(),
  projectId: z.string(),
  prompt: z.string(),
  userId: z.string(),
})
export type QueueJobPayload = z.infer<typeof QueueJobPayload>

// ============================================
// API Response Schemas
// ============================================

export const ApiSuccessResponse = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
  })

export const ApiErrorResponse = z.object({
  success: z.literal(false),
  error: z.string(),
  code: z.string(),
})
export type ApiErrorResponse = z.infer<typeof ApiErrorResponse>

export const PaginatedResponse = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
    hasMore: z.boolean(),
  })

// ============================================
// OG Checker Schemas
// ============================================

export const OGCheckQuerySchema = z.object({
  url: z.string().url('Invalid URL provided'),
})
export type OGCheckQuery = z.infer<typeof OGCheckQuerySchema>

export const OGMetaDataSchema = z.object({
  url: z.string(),
  title: z.string().nullable(),
  description: z.string().nullable(),
  image: z.string().nullable(),
  siteName: z.string().nullable(),
  type: z.string().nullable(),
  twitterCard: z.string().nullable(),
  twitterTitle: z.string().nullable(),
  twitterDescription: z.string().nullable(),
  twitterImage: z.string().nullable(),
})
export type OGMetaData = z.infer<typeof OGMetaDataSchema>

// ============================================
// Analytics Aggregation Response
// ============================================

export const AnalyticsDataPointSchema = z.object({
  date: z.string(),
  pageViews: z.number(),
  uniqueVisitors: z.number(),
})
export type AnalyticsDataPoint = z.infer<typeof AnalyticsDataPointSchema>

export const AnalyticsResponseSchema = z.object({
  projectId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  totalPageViews: z.number(),
  totalUniqueVisitors: z.number(),
  dataPoints: z.array(AnalyticsDataPointSchema),
})
export type AnalyticsResponse = z.infer<typeof AnalyticsResponseSchema>

// ============================================
// Free Tools Schemas (Lead Magnets)
// ============================================

export const TargetSubreddit = z.enum([
  'sideproject',
  'indiehackers',
  'entrepreneur',
  'startups',
  'SaaS',
  'webdev',
])
export type TargetSubreddit = z.infer<typeof TargetSubreddit>

export const RedditPostGeneratorSchema = z.object({
  productName: z.string().min(1, 'Product name is required').max(100),
  productUrl: z.string().url('Invalid URL').optional(),
  problem: z
    .string()
    .min(10, 'Describe the problem in at least 10 characters')
    .max(500),
  solution: z
    .string()
    .min(10, 'Describe your solution in at least 10 characters')
    .max(500),
  targetSubreddit: TargetSubreddit,
})
export type RedditPostGeneratorInput = z.infer<typeof RedditPostGeneratorSchema>

export const RedditPostResultSchema = z.object({
  title: z.string(),
  body: z.string(),
  subredditTips: z.array(z.string()),
  bestTimeToPost: z.string(),
  flairSuggestion: z.string().nullable(),
})
export type RedditPostResult = z.infer<typeof RedditPostResultSchema>

export const HeadlineGraderSchema = z.object({
  headline: z.string().min(3, 'Headline is too short').max(200),
  productType: z
    .enum(['saas', 'mobile_app', 'devtool', 'marketplace', 'other'])
    .optional(),
  targetAudience: z.string().max(200).optional(),
})
export type HeadlineGraderInput = z.infer<typeof HeadlineGraderSchema>

export const HeadlineGradeResultSchema = z.object({
  score: z.number().min(0).max(100),
  issues: z.array(z.string()),
  strengths: z.array(z.string()),
  alternatives: z.array(
    z.object({
      headline: z.string(),
      reasoning: z.string(),
    })
  ),
})
export type HeadlineGradeResult = z.infer<typeof HeadlineGradeResultSchema>

// ============================================
// Product Analysis Schemas
// ============================================

export const ProductType = z.enum([
  'b2b_saas',
  'b2c_app',
  'devtool',
  'mobile',
  'oss',
  'marketplace',
  'other',
])
export type ProductType = z.infer<typeof ProductType>

export const AnalyzeUrlSchema = z.object({
  projectId: z.string(),
  url: z.string().url('Invalid URL provided'),
})
export type AnalyzeUrlInput = z.infer<typeof AnalyzeUrlSchema>

export const ProductAnalysisResultSchema = z.object({
  id: z.string(),
  url: z.string(),
  status: z.enum(['pending', 'completed', 'failed']),
  techStack: z.array(z.string()).nullable(),
  productType: ProductType.nullable(),
  targetAudience: z.string().nullable(),
  valueProposition: z.string().nullable(),
  competitors: z.array(z.string()).nullable(),
  pageTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
  headings: z.array(z.string()).nullable(),
})
export type ProductAnalysisResult = z.infer<typeof ProductAnalysisResultSchema>

// ============================================
// Launch Roadmap Schemas
// ============================================

export const RoadmapCategory = z.enum([
  'reddit',
  'producthunt',
  'seo',
  'email',
  'content',
  'social',
  'community',
  'other',
])
export type RoadmapCategory = z.infer<typeof RoadmapCategory>

export const RoadmapTaskSchema = z.object({
  id: z.string(),
  day: z.number().min(1).max(30),
  title: z.string(),
  description: z.string().nullable(),
  category: RoadmapCategory,
  template: z.string().nullable(),
  resources: z.array(z.string()).nullable(),
  completed: z.boolean(),
  completedAt: z.date().nullable(),
})
export type RoadmapTask = z.infer<typeof RoadmapTaskSchema>

export const LaunchRoadmapSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: z.enum(['generating', 'ready', 'failed']),
  totalTasks: z.number(),
  completedTasks: z.number(),
  tasks: z.array(RoadmapTaskSchema),
})
export type LaunchRoadmap = z.infer<typeof LaunchRoadmapSchema>

export const GenerateRoadmapSchema = z.object({
  projectId: z.string(),
})
export type GenerateRoadmapInput = z.infer<typeof GenerateRoadmapSchema>

export const CompleteTaskSchema = z.object({
  completed: z.boolean(),
})
export type CompleteTaskInput = z.infer<typeof CompleteTaskSchema>

// ============================================
// Funnel Stage Schema
// ============================================

export const FunnelStage = z.enum(['awareness', 'interest', 'decision', 'action'])
export type FunnelStage = z.infer<typeof FunnelStage>

// ============================================
// ICP Profile Schemas
// ============================================

export const IcpProfileSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  name: z.string(),
  role: z.string().nullable(),
  companySize: z.string().nullable(),
  painPoints: z.array(z.string()).nullable(),
  goals: z.array(z.string()).nullable(),
  channels: z.array(z.string()).nullable(),
  objections: z.array(z.string()).nullable(),
  demographics: z.record(z.string()).nullable(),
  psychographics: z.record(z.string()).nullable(),
  isPrimary: z.boolean(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type IcpProfile = z.infer<typeof IcpProfileSchema>

export const CreateIcpProfileSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1, 'Name is required').max(100),
  role: z.string().max(100).optional(),
  companySize: z.string().max(50).optional(),
  painPoints: z.array(z.string()).optional(),
  goals: z.array(z.string()).optional(),
  channels: z.array(z.string()).optional(),
  objections: z.array(z.string()).optional(),
  demographics: z.record(z.string()).optional(),
  psychographics: z.record(z.string()).optional(),
  isPrimary: z.boolean().optional().default(false),
})
export type CreateIcpProfile = z.infer<typeof CreateIcpProfileSchema>

export const UpdateIcpProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  role: z.string().max(100).optional(),
  companySize: z.string().max(50).optional(),
  painPoints: z.array(z.string()).optional(),
  goals: z.array(z.string()).optional(),
  channels: z.array(z.string()).optional(),
  objections: z.array(z.string()).optional(),
  demographics: z.record(z.string()).optional(),
  psychographics: z.record(z.string()).optional(),
  isPrimary: z.boolean().optional(),
})
export type UpdateIcpProfile = z.infer<typeof UpdateIcpProfileSchema>

export const GenerateIcpSchema = z.object({
  projectId: z.string(),
  productDescription: z.string().max(2000).optional(),
})
export type GenerateIcpInput = z.infer<typeof GenerateIcpSchema>

// ============================================
// GTM Canvas Schemas
// ============================================

export const GtmCanvasSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  targetBeachhead: z.string().nullable(),
  icpSummary: z.string().nullable(),
  valueProposition: z.string().nullable(),
  oneOffering: z.string().nullable(),
  oneTrafficSource: z.string().nullable(),
  oneConversionStrategy: z.string().nullable(),
  keyMetrics: z.array(z.string()).nullable(),
  competitiveAdvantage: z.string().nullable(),
  pricingStrategy: z.string().nullable(),
  launchTimeline: z.string().nullable(),
  status: z.enum(['draft', 'complete']),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type GtmCanvas = z.infer<typeof GtmCanvasSchema>

export const CreateGtmCanvasSchema = z.object({
  projectId: z.string(),
})
export type CreateGtmCanvas = z.infer<typeof CreateGtmCanvasSchema>

export const UpdateGtmCanvasSchema = z.object({
  targetBeachhead: z.string().max(500).optional(),
  icpSummary: z.string().max(1000).optional(),
  valueProposition: z.string().max(500).optional(),
  oneOffering: z.string().max(200).optional(),
  oneTrafficSource: z.string().max(100).optional(),
  oneConversionStrategy: z.string().max(200).optional(),
  keyMetrics: z.array(z.string()).optional(),
  competitiveAdvantage: z.string().max(500).optional(),
  pricingStrategy: z.string().max(200).optional(),
  launchTimeline: z.string().max(100).optional(),
  status: z.enum(['draft', 'complete']).optional(),
})
export type UpdateGtmCanvas = z.infer<typeof UpdateGtmCanvasSchema>

export const GenerateCanvasSchema = z.object({
  projectId: z.string(),
})
export type GenerateCanvasInput = z.infer<typeof GenerateCanvasSchema>

// ============================================
// Gamification Schemas
// ============================================

export const AchievementType = z.enum([
  'first_task',
  'first_week',
  'reddit_warrior',
  'seo_master',
  'content_creator',
  'email_expert',
  'product_hunt_ready',
  'social_butterfly',
  'community_builder',
  'streak_7',
  'streak_14',
  'streak_30',
  'level_5',
  'level_10',
  'canvas_complete',
  'roadmap_complete',
])
export type AchievementType = z.infer<typeof AchievementType>

export const AchievementSchema = z.object({
  id: z.string(),
  userId: z.string(),
  achievementType: AchievementType,
  unlockedAt: z.date().nullable(),
})
export type Achievement = z.infer<typeof AchievementSchema>

export const UserProgressSchema = z.object({
  id: z.string(),
  userId: z.string(),
  currentStreak: z.number(),
  longestStreak: z.number(),
  totalTasksCompleted: z.number(),
  level: z.number(),
  xp: z.number(),
  lastActivityAt: z.date().nullable(),
  createdAt: z.date().nullable(),
})
export type UserProgress = z.infer<typeof UserProgressSchema>

// XP rewards configuration
export const XP_REWARDS = {
  TASK_COMPLETE: 10,
  WEEK_COMPLETE: 50,
  STREAK_DAILY: 5,
  ACHIEVEMENT_UNLOCK: 25,
  CANVAS_COMPLETE: 100,
  ROADMAP_COMPLETE: 200,
} as const

// Level thresholds
export const LEVEL_THRESHOLDS = [
  0,    // Level 1
  100,  // Level 2
  250,  // Level 3
  500,  // Level 4
  1000, // Level 5
  1750, // Level 6
  2750, // Level 7
  4000, // Level 8
  5500, // Level 9
  7500, // Level 10
] as const

// Achievement metadata
export const ACHIEVEMENT_METADATA: Record<AchievementType, { name: string; description: string; icon: string }> = {
  first_task: { name: 'First Steps', description: 'Complete your first task', icon: '🎯' },
  first_week: { name: 'Week One Done', description: 'Complete all Week 1 tasks', icon: '📅' },
  reddit_warrior: { name: 'Reddit Warrior', description: 'Complete all Reddit tasks', icon: '🦊' },
  seo_master: { name: 'SEO Master', description: 'Complete all SEO tasks', icon: '📈' },
  content_creator: { name: 'Content Creator', description: 'Complete all content tasks', icon: '✍️' },
  email_expert: { name: 'Email Expert', description: 'Complete all email tasks', icon: '📧' },
  product_hunt_ready: { name: 'Product Hunt Ready', description: 'Complete Product Hunt prep', icon: '🐱' },
  social_butterfly: { name: 'Social Butterfly', description: 'Complete all social tasks', icon: '🦋' },
  community_builder: { name: 'Community Builder', description: 'Complete all community tasks', icon: '👥' },
  streak_7: { name: '7-Day Streak', description: 'Maintain a 7-day streak', icon: '🔥' },
  streak_14: { name: '14-Day Streak', description: 'Maintain a 14-day streak', icon: '🔥🔥' },
  streak_30: { name: '30-Day Streak', description: 'Maintain a 30-day streak', icon: '🔥🔥🔥' },
  level_5: { name: 'Level 5 Marketer', description: 'Reach level 5', icon: '⭐' },
  level_10: { name: 'Marketing Master', description: 'Reach level 10', icon: '🏆' },
  canvas_complete: { name: 'Strategist', description: 'Complete your GTM Canvas', icon: '🗺️' },
  roadmap_complete: { name: 'Launch Ready', description: 'Complete entire roadmap', icon: '🚀' },
}

// ============================================
// GTM Resources Schemas
// ============================================

export const ResourceCategory = z.enum([
  'reddit',
  'producthunt',
  'seo',
  'email',
  'content',
  'social',
  'community',
  'sales',
  'pricing',
  'landing_pages',
  'idea_validation',
  'user_research',
  'other',
])
export type ResourceCategory = z.infer<typeof ResourceCategory>

export const GtmResourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string(),
  description: z.string().nullable(),
  category: ResourceCategory,
  funnelStage: FunnelStage.nullable(),
  productTypes: z.array(ProductType).nullable(),
  tags: z.array(z.string()).nullable(),
  source: z.enum(['resources_1', 'resources_2', 'manual']),
  sortOrder: z.number(),
  createdAt: z.date().nullable(),
})
export type GtmResource = z.infer<typeof GtmResourceSchema>

export const ResourceQuerySchema = z.object({
  category: ResourceCategory.optional(),
  funnelStage: FunnelStage.optional(),
  productType: ProductType.optional(),
  search: z.string().optional(),
  limit: z.number().int().min(1).max(100).optional().default(20),
  offset: z.number().int().min(0).optional().default(0),
})
export type ResourceQuery = z.infer<typeof ResourceQuerySchema>

// ============================================
// Onboarding Schemas
// ============================================

export const OnboardingProgressSchema = z.object({
  id: z.string(),
  userId: z.string(),
  projectId: z.string().nullable(),
  currentStep: z.number(),
  completedSteps: z.array(z.number()).nullable(),
  productAnalysisComplete: z.boolean(),
  icpComplete: z.boolean(),
  channelSelectionComplete: z.boolean(),
  canvasComplete: z.boolean(),
  roadmapGenerated: z.boolean(),
  channelQuizAnswers: z.record(z.string()).nullable(),
  recommendedChannel: z.string().nullable(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type OnboardingProgress = z.infer<typeof OnboardingProgressSchema>

export const ChannelQuizAnswersSchema = z.object({
  productType: ProductType,
  targetAudience: z.string(),
  existingSkills: z.array(z.string()),
  timeAvailability: z.enum(['minimal', 'moderate', 'significant']),
  budgetAvailability: z.enum(['none', 'small', 'medium', 'large']),
  contentComfort: z.enum(['low', 'medium', 'high']),
  technicalComfort: z.enum(['low', 'medium', 'high']),
})
export type ChannelQuizAnswers = z.infer<typeof ChannelQuizAnswersSchema>

export const UpdateOnboardingSchema = z.object({
  currentStep: z.number().optional(),
  completedSteps: z.array(z.number()).optional(),
  productAnalysisComplete: z.boolean().optional(),
  icpComplete: z.boolean().optional(),
  channelSelectionComplete: z.boolean().optional(),
  canvasComplete: z.boolean().optional(),
  roadmapGenerated: z.boolean().optional(),
  channelQuizAnswers: ChannelQuizAnswersSchema.optional(),
  recommendedChannel: z.string().optional(),
})
export type UpdateOnboarding = z.infer<typeof UpdateOnboardingSchema>

// ============================================
// Third-Party Integration Schemas
// ============================================

export const IntegrationProvider = z.enum([
  'google_analytics',
  'stripe',
  'posthog',
  'plausible',
  'github',
  'twitter',
  'linkedin',
  'mailchimp',
  'convertkit',
  'beehiiv',
  'resend',
  'gumroad',
  'lemonsqueezy',
  'paddle',
  'crisp',
  'intercom',
  'notion',
  'slack',
  'discord',
])
export type IntegrationProvider = z.infer<typeof IntegrationProvider>

export const IntegrationStatus = z.enum(['connected', 'disconnected', 'error', 'pending'])
export type IntegrationStatus = z.infer<typeof IntegrationStatus>

export const SyncFrequency = z.enum(['realtime', 'hourly', 'daily', 'weekly'])
export type SyncFrequency = z.infer<typeof SyncFrequency>

export const IntegrationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  projectId: z.string().nullable(),
  provider: IntegrationProvider,
  status: IntegrationStatus,
  externalAccountId: z.string().nullable(),
  externalProjectId: z.string().nullable(),
  syncEnabled: z.boolean(),
  lastSyncAt: z.date().nullable(),
  syncFrequency: SyncFrequency.nullable(),
  metadata: z.record(z.any()).nullable(),
  errorMessage: z.string().nullable(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type Integration = z.infer<typeof IntegrationSchema>

export const ConnectIntegrationSchema = z.object({
  provider: IntegrationProvider,
  projectId: z.string().optional(),
  // OAuth response data
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  tokenExpiresAt: z.string().datetime().optional(),
  // API key-based auth
  apiKey: z.string().optional(),
  // Provider-specific identifiers
  externalAccountId: z.string().optional(),
  externalProjectId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})
export type ConnectIntegration = z.infer<typeof ConnectIntegrationSchema>

export const UpdateIntegrationSchema = z.object({
  syncEnabled: z.boolean().optional(),
  syncFrequency: SyncFrequency.optional(),
  externalProjectId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})
export type UpdateIntegration = z.infer<typeof UpdateIntegrationSchema>

// ============================================
// Synced Metrics Schemas
// ============================================

export const MetricType = z.enum([
  // Traffic metrics
  'visitors', 'pageviews', 'sessions', 'bounce_rate', 'avg_session_duration',
  // Conversion metrics
  'signups', 'trials_started', 'conversions', 'conversion_rate',
  // Revenue metrics
  'mrr', 'arr', 'revenue', 'customers', 'ltv', 'churn_rate', 'arpu',
  // Engagement metrics
  'active_users', 'dau', 'wau', 'mau', 'feature_usage', 'retention_rate',
  // Email metrics
  'subscribers', 'email_opens', 'email_clicks', 'unsubscribes',
  // Social metrics
  'followers', 'impressions', 'engagement_rate', 'mentions',
  // Support metrics
  'tickets', 'response_time', 'csat_score', 'nps_score',
  // Custom
  'custom',
])
export type MetricType = z.infer<typeof MetricType>

export const MetricValueType = z.enum(['number', 'currency', 'percentage', 'duration', 'json'])
export type MetricValueType = z.infer<typeof MetricValueType>

export const MetricPeriod = z.enum(['realtime', 'hourly', 'daily', 'weekly', 'monthly', 'all_time'])
export type MetricPeriod = z.infer<typeof MetricPeriod>

export const SyncedMetricSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  integrationId: z.string(),
  metricType: MetricType,
  value: z.string(),
  valueType: MetricValueType,
  currency: z.string().nullable(),
  period: MetricPeriod,
  periodStart: z.date(),
  periodEnd: z.date().nullable(),
  previousValue: z.string().nullable(),
  changePercent: z.string().nullable(),
  trend: z.enum(['up', 'down', 'stable']).nullable(),
  metadata: z.record(z.any()).nullable(),
  createdAt: z.date().nullable(),
})
export type SyncedMetric = z.infer<typeof SyncedMetricSchema>

export const MetricsQuerySchema = z.object({
  projectId: z.string(),
  integrationId: z.string().optional(),
  metricType: MetricType.optional(),
  period: MetricPeriod.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.number().int().min(1).max(1000).optional().default(100),
})
export type MetricsQuery = z.infer<typeof MetricsQuerySchema>

// ============================================
// Revenue Events Schemas
// ============================================

export const RevenueEventType = z.enum([
  'subscription_created',
  'subscription_updated',
  'subscription_cancelled',
  'subscription_renewed',
  'payment_succeeded',
  'payment_failed',
  'refund',
  'one_time_purchase',
  'trial_started',
  'trial_ended',
  'trial_converted',
])
export type RevenueEventType = z.infer<typeof RevenueEventType>

export const RevenueEventSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  integrationId: z.string(),
  eventType: RevenueEventType,
  customerId: z.string().nullable(),
  externalCustomerId: z.string(),
  customerEmail: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  isRecurring: z.boolean(),
  interval: z.enum(['month', 'year', 'week', 'one_time']).nullable(),
  planName: z.string().nullable(),
  planId: z.string().nullable(),
  utmSource: z.string().nullable(),
  utmMedium: z.string().nullable(),
  utmCampaign: z.string().nullable(),
  referrer: z.string().nullable(),
  metadata: z.record(z.any()).nullable(),
  externalEventId: z.string().nullable(),
  occurredAt: z.date(),
  createdAt: z.date().nullable(),
})
export type RevenueEvent = z.infer<typeof RevenueEventSchema>

// ============================================
// Customer Profile Schemas
// ============================================

export const CustomerStatus = z.enum(['lead', 'trial', 'active', 'churned', 'reactivated'])
export type CustomerStatus = z.infer<typeof CustomerStatus>

export const CustomerProfileSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  externalIds: z.record(z.string()),
  status: CustomerStatus,
  firstSeenAt: z.date().nullable(),
  convertedAt: z.date().nullable(),
  churnedAt: z.date().nullable(),
  lifetimeValue: z.number(),
  currentMrr: z.number(),
  currency: z.string().nullable(),
  totalPayments: z.number(),
  totalSessions: z.number(),
  lastActiveAt: z.date().nullable(),
  acquisitionSource: z.string().nullable(),
  acquisitionMedium: z.string().nullable(),
  acquisitionCampaign: z.string().nullable(),
  segments: z.array(z.string()).nullable(),
  tags: z.array(z.string()).nullable(),
  metadata: z.record(z.any()).nullable(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
})
export type CustomerProfile = z.infer<typeof CustomerProfileSchema>

export const CustomersQuerySchema = z.object({
  projectId: z.string(),
  status: CustomerStatus.optional(),
  segment: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['ltv', 'lastActive', 'created', 'mrr']).optional().default('created'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  limit: z.number().int().min(1).max(100).optional().default(50),
  offset: z.number().int().min(0).optional().default(0),
})
export type CustomersQuery = z.infer<typeof CustomersQuerySchema>

// ============================================
// Unified Dashboard Schemas
// ============================================

export const UnifiedDashboardMetricsSchema = z.object({
  // Traffic (from GA4/Plausible)
  traffic: z.object({
    visitors: z.number(),
    pageviews: z.number(),
    bounceRate: z.number(),
    avgSessionDuration: z.number(),
    topSources: z.array(z.object({
      source: z.string(),
      visitors: z.number(),
      change: z.number().nullable(),
    })),
  }).nullable(),
  
  // Revenue (from Stripe/LemonSqueezy)
  revenue: z.object({
    mrr: z.number(),
    arr: z.number(),
    customers: z.number(),
    churnRate: z.number(),
    ltv: z.number(),
    recentTransactions: z.array(z.object({
      amount: z.number(),
      currency: z.string(),
      email: z.string(),
      type: z.string(),
      date: z.date(),
    })),
  }).nullable(),
  
  // Engagement (from PostHog)
  engagement: z.object({
    dau: z.number(),
    wau: z.number(),
    mau: z.number(),
    retentionRate: z.number(),
    topFeatures: z.array(z.object({
      feature: z.string(),
      usage: z.number(),
    })),
  }).nullable(),
  
  // Email (from ConvertKit/Beehiiv)
  email: z.object({
    subscribers: z.number(),
    openRate: z.number(),
    clickRate: z.number(),
    recentCampaigns: z.array(z.object({
      subject: z.string(),
      sentAt: z.date(),
      opens: z.number(),
      clicks: z.number(),
    })),
  }).nullable(),
  
  // Funnel Attribution
  funnel: z.object({
    stages: z.array(z.object({
      stage: z.string(),
      count: z.number(),
      conversionRate: z.number(),
    })),
    bySource: z.array(z.object({
      source: z.string(),
      visitors: z.number(),
      signups: z.number(),
      trials: z.number(),
      paid: z.number(),
      conversionRate: z.number(),
    })),
  }).nullable(),
})
export type UnifiedDashboardMetrics = z.infer<typeof UnifiedDashboardMetricsSchema>

// ============================================
// AI Insights Schemas
// ============================================

export const InsightSeverity = z.enum(['info', 'success', 'warning', 'critical'])
export type InsightSeverity = z.infer<typeof InsightSeverity>

export const InsightCategory = z.enum([
  'channel_performance',
  'churn_risk',
  'growth_opportunity',
  'content_performance',
  'conversion_optimization',
  'engagement_alert',
  'revenue_milestone',
  'anomaly_detection',
])
export type InsightCategory = z.infer<typeof InsightCategory>

export const AIInsightSchema = z.object({
  id: z.string(),
  category: InsightCategory,
  severity: InsightSeverity,
  title: z.string(),
  description: z.string(),
  recommendation: z.string(),
  actions: z.array(z.object({
    label: z.string(),
    action: z.string(), // e.g., "generate_content", "view_segment", "add_to_roadmap"
    params: z.record(z.any()).optional(),
  })),
  metrics: z.record(z.any()).nullable(),
  createdAt: z.date(),
})
export type AIInsight = z.infer<typeof AIInsightSchema>

// ============================================
// Integration Webhook Schemas
// ============================================

export const WebhookEventSchema = z.object({
  id: z.string(),
  integrationId: z.string(),
  eventType: z.string(),
  payload: z.record(z.any()),
  processed: z.boolean(),
  processedAt: z.date().nullable(),
  errorMessage: z.string().nullable(),
  createdAt: z.date().nullable(),
})
export type WebhookEvent = z.infer<typeof WebhookEventSchema>

// ============================================
// Integration Providers Metadata
// ============================================

export const INTEGRATION_PROVIDERS_METADATA: Record<IntegrationProvider, {
  name: string
  description: string
  category: 'analytics' | 'payments' | 'email' | 'social' | 'support' | 'community' | 'development' | 'productivity'
  icon: string
  authType: 'oauth' | 'api_key' | 'both'
  docsUrl: string
  tier: 'free' | 'builder' | 'scale'
}> = {
  google_analytics: {
    name: 'Google Analytics 4',
    description: 'Track website traffic, user behavior, and conversion data',
    category: 'analytics',
    icon: '📊',
    authType: 'oauth',
    docsUrl: 'https://developers.google.com/analytics',
    tier: 'free',
  },
  stripe: {
    name: 'Stripe',
    description: 'Revenue metrics, subscriptions, and payment data',
    category: 'payments',
    icon: '💳',
    authType: 'api_key',
    docsUrl: 'https://stripe.com/docs/api',
    tier: 'free',
  },
  posthog: {
    name: 'PostHog',
    description: 'Product analytics, user behavior, and feature flags',
    category: 'analytics',
    icon: '🦔',
    authType: 'api_key',
    docsUrl: 'https://posthog.com/docs/api',
    tier: 'free',
  },
  plausible: {
    name: 'Plausible',
    description: 'Privacy-focused website analytics',
    category: 'analytics',
    icon: '📈',
    authType: 'api_key',
    docsUrl: 'https://plausible.io/docs',
    tier: 'builder',
  },
  github: {
    name: 'GitHub',
    description: 'Repository stars, releases, and issue tracking',
    category: 'development',
    icon: '🐙',
    authType: 'oauth',
    docsUrl: 'https://docs.github.com/en/rest',
    tier: 'builder',
  },
  twitter: {
    name: 'Twitter/X',
    description: 'Social metrics and engagement data',
    category: 'social',
    icon: '🐦',
    authType: 'oauth',
    docsUrl: 'https://developer.twitter.com/en/docs',
    tier: 'builder',
  },
  linkedin: {
    name: 'LinkedIn',
    description: 'Professional network engagement',
    category: 'social',
    icon: '💼',
    authType: 'oauth',
    docsUrl: 'https://docs.microsoft.com/en-us/linkedin/',
    tier: 'scale',
  },
  mailchimp: {
    name: 'Mailchimp',
    description: 'Email marketing and subscriber data',
    category: 'email',
    icon: '📧',
    authType: 'oauth',
    docsUrl: 'https://mailchimp.com/developer/',
    tier: 'builder',
  },
  convertkit: {
    name: 'ConvertKit',
    description: 'Creator-focused email marketing',
    category: 'email',
    icon: '✉️',
    authType: 'api_key',
    docsUrl: 'https://developers.convertkit.com/',
    tier: 'builder',
  },
  beehiiv: {
    name: 'Beehiiv',
    description: 'Modern newsletter platform',
    category: 'email',
    icon: '🐝',
    authType: 'api_key',
    docsUrl: 'https://developers.beehiiv.com/',
    tier: 'builder',
  },
  resend: {
    name: 'Resend',
    description: 'Developer-first email sending',
    category: 'email',
    icon: '📤',
    authType: 'api_key',
    docsUrl: 'https://resend.com/docs',
    tier: 'builder',
  },
  gumroad: {
    name: 'Gumroad',
    description: 'Digital product sales',
    category: 'payments',
    icon: '🛒',
    authType: 'oauth',
    docsUrl: 'https://app.gumroad.com/api',
    tier: 'builder',
  },
  lemonsqueezy: {
    name: 'Lemon Squeezy',
    description: 'Modern payments for digital products',
    category: 'payments',
    icon: '🍋',
    authType: 'api_key',
    docsUrl: 'https://docs.lemonsqueezy.com/',
    tier: 'builder',
  },
  paddle: {
    name: 'Paddle',
    description: 'Subscription billing and payments',
    category: 'payments',
    icon: '🏓',
    authType: 'api_key',
    docsUrl: 'https://developer.paddle.com/',
    tier: 'builder',
  },
  crisp: {
    name: 'Crisp',
    description: 'Customer support and live chat',
    category: 'support',
    icon: '💬',
    authType: 'api_key',
    docsUrl: 'https://docs.crisp.chat/',
    tier: 'scale',
  },
  intercom: {
    name: 'Intercom',
    description: 'Customer messaging platform',
    category: 'support',
    icon: '🗣️',
    authType: 'oauth',
    docsUrl: 'https://developers.intercom.com/',
    tier: 'scale',
  },
  notion: {
    name: 'Notion',
    description: 'Sync tasks and documentation',
    category: 'productivity',
    icon: '📝',
    authType: 'oauth',
    docsUrl: 'https://developers.notion.com/',
    tier: 'scale',
  },
  slack: {
    name: 'Slack',
    description: 'Team notifications and alerts',
    category: 'community',
    icon: '💬',
    authType: 'oauth',
    docsUrl: 'https://api.slack.com/',
    tier: 'scale',
  },
  discord: {
    name: 'Discord',
    description: 'Community engagement metrics',
    category: 'community',
    icon: '🎮',
    authType: 'oauth',
    docsUrl: 'https://discord.com/developers/docs',
    tier: 'builder',
  },
}

