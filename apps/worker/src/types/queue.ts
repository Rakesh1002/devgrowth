/**
 * Queue job types for AI processing
 */
export const JobTypes = {
  CONTENT: 'CONTENT',
  STRATEGY: 'STRATEGY',
  ANALYSIS: 'ANALYSIS',
  ROADMAP: 'ROADMAP',
  CANVAS_GENERATE: 'CANVAS_GENERATE',
  CANVAS_FIELD_GENERATE: 'CANVAS_FIELD_GENERATE',
  ICP_GENERATE: 'ICP_GENERATE',
  INTEGRATION_SYNC: 'INTEGRATION_SYNC',
  PROCESS_WEBHOOK: 'PROCESS_WEBHOOK',
} as const

export type JobType = (typeof JobTypes)[keyof typeof JobTypes]

/**
 * Base queue message structure
 */
export interface BaseQueueMessage {
  type: JobType
  generationId: string
  projectId: string
  userId: string
  timestamp: number
}

/**
 * Content generation job message
 * Uses @cf/openai/gpt-oss-120b for creative content
 */
export interface ContentJobMessage extends BaseQueueMessage {
  type: 'CONTENT'
  prompt: string
  contentType: 'blog_post' | 'tweet'
  brandVoice?: string
}

/**
 * Strategy generation job message
 * Uses @cf/deepseek-ai/deepseek-r1-distill-qwen-32b for reasoning
 */
export interface StrategyJobMessage extends BaseQueueMessage {
  type: 'STRATEGY'
  prompt: string
  context?: {
    websiteUrl?: string
    industry?: string
    targetAudience?: string
  }
}

/**
 * Product analysis job message
 * Analyzes a URL to extract product info using DeepSeek for reasoning
 */
export interface AnalysisJobMessage extends BaseQueueMessage {
  type: 'ANALYSIS'
  analysisId: string
  url: string
  extractedData: {
    pageTitle: string | null
    metaDescription: string | null
    headings: string[]
    techStack: string[]
    visibleText: string
  }
}

/**
 * Roadmap generation job message
 * Generates a personalized 30-day launch roadmap
 */
export interface RoadmapJobMessage extends BaseQueueMessage {
  type: 'ROADMAP'
  roadmapId: string
  productAnalysis: {
    productType: string | null
    targetAudience: string | null
    valueProposition: string | null
    techStack: string[]
  }
  projectName: string
}

/**
 * Canvas generation job message
 * Generates the entire GTM Canvas with AI
 */
export interface CanvasGenerateJobMessage extends BaseQueueMessage {
  type: 'CANVAS_GENERATE'
}

/**
 * Canvas field generation job message
 * Generates a single field in the GTM Canvas
 */
export interface CanvasFieldGenerateJobMessage extends BaseQueueMessage {
  type: 'CANVAS_FIELD_GENERATE'
  field: string
}

/**
 * ICP generation job message
 * Generates an Ideal Customer Profile with AI
 */
export interface IcpGenerateJobMessage extends BaseQueueMessage {
  type: 'ICP_GENERATE'
  context?: {
    productDescription?: string
    productAnalysis?: {
      productType: string | null
      targetAudience: string | null
      valueProposition: string | null
    }
  }
}

/**
 * Integration sync job message
 * Syncs data from third-party integrations
 */
export interface IntegrationSyncJobMessage {
  type: 'INTEGRATION_SYNC'
  integrationId: string
  userId: string
  provider: string
  fullSync?: boolean
}

/**
 * Process webhook job message
 * Processes incoming webhooks from integrations
 */
export interface ProcessWebhookJobMessage {
  type: 'PROCESS_WEBHOOK'
  provider: string
  payload: any
  receivedAt: string
}

/**
 * Union type for all queue messages
 */
export type QueueMessage =
  | ContentJobMessage
  | StrategyJobMessage
  | AnalysisJobMessage
  | RoadmapJobMessage
  | CanvasGenerateJobMessage
  | CanvasFieldGenerateJobMessage
  | IcpGenerateJobMessage
  | IntegrationSyncJobMessage
  | ProcessWebhookJobMessage

/**
 * Queue job result
 */
export interface JobResult {
  success: boolean
  generationId: string
  content?: string
  error?: string
  modelUsed: string
  processingTime: number
}
