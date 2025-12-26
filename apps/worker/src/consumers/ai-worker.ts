import { eq } from 'drizzle-orm'
import type { Env } from '../types/env'
import type { Database } from '../lib/db'
import type {
  QueueMessage,
  ContentJobMessage,
  StrategyJobMessage,
  AnalysisJobMessage,
  RoadmapJobMessage,
  CanvasGenerateJobMessage,
  CanvasFieldGenerateJobMessage,
  IcpGenerateJobMessage,
  IntegrationSyncJobMessage,
  ProcessWebhookJobMessage,
} from '../types/queue'
import {
  generations,
  productAnalysis,
  launchRoadmaps,
  roadmapTasks,
  gtmCanvas,
  icpProfiles,
  projects,
} from '@devgrowth/db/schema'
import { nanoid } from 'nanoid'
import { processIntegrationSync } from './integration-sync'

/**
 * AI Model identifiers for Workers AI
 */
const AI_MODELS = {
  // Creative content generation - OpenAI GPT-OSS 120B
  CONTENT: '@cf/openai/gpt-oss-120b',
  // Strategy and reasoning - DeepSeek R1 Distill
  STRATEGY: '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b',
} as const

/**
 * Process a queue message for AI content generation
 */
export async function processQueueMessage(
  message: QueueMessage,
  env: Env,
  db: Database
): Promise<void> {
  const startTime = Date.now()
  const jobId = 'generationId' in message ? message.generationId : 'integrationId' in message ? (message as IntegrationSyncJobMessage).integrationId : 'unknown'

  try {
    console.log(`Processing ${message.type} job: ${jobId}`)

    switch (message.type) {
      case 'CONTENT':
        await processContentJob(message as ContentJobMessage, env, db)
        break

      case 'STRATEGY':
        await processStrategyJob(message as StrategyJobMessage, env, db)
        break

      case 'ANALYSIS':
        await processAnalysisJob(message as AnalysisJobMessage, env, db)
        break

      case 'ROADMAP':
        await processRoadmapJob(message as RoadmapJobMessage, env, db)
        break

      case 'CANVAS_GENERATE':
        await processCanvasGenerateJob(message as CanvasGenerateJobMessage, env, db)
        break

      case 'CANVAS_FIELD_GENERATE':
        await processCanvasFieldGenerateJob(message as CanvasFieldGenerateJobMessage, env, db)
        break

      case 'ICP_GENERATE':
        await processIcpGenerateJob(message as IcpGenerateJobMessage, env, db)
        break

      case 'INTEGRATION_SYNC':
      case 'PROCESS_WEBHOOK':
        await processIntegrationSync(
          message as IntegrationSyncJobMessage | ProcessWebhookJobMessage,
          env,
          db
        )
        break

      default:
        throw new Error(`Unknown job type: ${(message as any).type}`)
    }

    const processingTime = Date.now() - startTime
    console.log(
      `Completed ${message.type} job ${jobId} in ${processingTime}ms`
    )
  } catch (error) {
    console.error(`Failed to process job ${jobId}:`, error)

    // Handle failure based on job type
    if (message.type === 'CONTENT' || message.type === 'STRATEGY') {
      const genMessage = message as ContentJobMessage | StrategyJobMessage
      await db
        .update(generations)
        .set({
          status: 'failed',
          content: error instanceof Error ? error.message : 'Unknown error',
          completedAt: new Date(),
        })
        .where(eq(generations.id, genMessage.generationId))
    } else if (message.type === 'ANALYSIS') {
      await db
        .update(productAnalysis)
        .set({
          status: 'failed',
          completedAt: new Date(),
        })
        .where(eq(productAnalysis.id, (message as AnalysisJobMessage).analysisId))
    } else if (message.type === 'ROADMAP') {
      await db
        .update(launchRoadmaps)
        .set({
          status: 'failed',
        })
        .where(eq(launchRoadmaps.id, (message as RoadmapJobMessage).roadmapId))
    } else if (message.type === 'CANVAS_GENERATE' || message.type === 'CANVAS_FIELD_GENERATE') {
      // Canvas errors don't need special handling, data stays as-is
      console.error('Canvas generation failed:', message.generationId)
    } else if (message.type === 'ICP_GENERATE') {
      // Delete the placeholder ICP profile
      await db
        .delete(icpProfiles)
        .where(eq(icpProfiles.id, message.generationId))
    }

    // Re-throw to trigger queue retry
    throw error
  }
}

/**
 * Process a content generation job using GPT-OSS 120B
 */
async function processContentJob(
  message: ContentJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const systemPrompt = buildContentSystemPrompt(message)

  const response = await env.AI.run(AI_MODELS.CONTENT, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message.prompt },
    ],
    max_tokens: message.contentType === 'tweet' ? 300 : 4000,
    temperature: 0.7,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const result = (response as { response: string }).response

  await db
    .update(generations)
    .set({
      status: 'completed',
      content: result,
      modelUsed: AI_MODELS.CONTENT,
      completedAt: new Date(),
    })
    .where(eq(generations.id, message.generationId))
}

/**
 * Process a strategy generation job using DeepSeek R1
 */
async function processStrategyJob(
  message: StrategyJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const systemPrompt = buildStrategySystemPrompt(message)

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message.prompt },
    ],
    max_tokens: 8000,
    temperature: 0.3,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const result = (response as { response: string }).response

  await db
    .update(generations)
    .set({
      status: 'completed',
      content: result,
      modelUsed: AI_MODELS.STRATEGY,
      completedAt: new Date(),
    })
    .where(eq(generations.id, message.generationId))
}

/**
 * Process a product analysis job using DeepSeek R1
 */
async function processAnalysisJob(
  message: AnalysisJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const { extractedData } = message

  const systemPrompt = `You are a product analyst specializing in startups and SaaS products. Your task is to analyze a product's landing page and extract key information.

Based on the following extracted data from a landing page, provide an analysis in JSON format.

PAGE TITLE: ${extractedData.pageTitle || 'Not found'}
META DESCRIPTION: ${extractedData.metaDescription || 'Not found'}
DETECTED TECH STACK: ${extractedData.techStack.join(', ') || 'Unknown'}
HEADINGS: ${extractedData.headings.join(' | ') || 'None found'}
PAGE CONTENT: ${extractedData.visibleText}

Analyze this and return ONLY a JSON object (no other text) with these fields:
{
  "productType": "b2b_saas" | "b2c_app" | "devtool" | "mobile" | "oss" | "marketplace" | "other",
  "targetAudience": "A 1-2 sentence description of who this product is for",
  "valueProposition": "The main value proposition in 1-2 sentences",
  "competitors": ["list", "of", "potential", "competitors"] // or empty array if unknown
}`

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Analyze this product and return the JSON analysis.' },
    ],
    max_tokens: 1000,
    temperature: 0.3,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const aiResponse = (response as { response: string }).response

  // Parse the JSON response
  let analysis: {
    productType: string
    targetAudience: string
    valueProposition: string
    competitors: string[]
  }

  try {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found')
    analysis = JSON.parse(jsonMatch[0])
  } catch {
    // Fallback if parsing fails
    analysis = {
      productType: 'other',
      targetAudience: 'Unable to determine',
      valueProposition: extractedData.metaDescription || 'Unable to determine',
      competitors: [],
    }
  }

  // Update the analysis record
  await db
    .update(productAnalysis)
    .set({
      status: 'completed',
      productType: analysis.productType as any,
      targetAudience: analysis.targetAudience,
      valueProposition: analysis.valueProposition,
      competitors: JSON.stringify(analysis.competitors),
      completedAt: new Date(),
    })
    .where(eq(productAnalysis.id, message.analysisId))
}

/**
 * Process a roadmap generation job using DeepSeek R1
 */
async function processRoadmapJob(
  message: RoadmapJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const { productAnalysis: analysis, projectName } = message

  const systemPrompt = `You are a marketing strategist for indie hackers and solopreneurs. Your task is to create a personalized 30-day launch roadmap.

PROJECT: ${projectName}
PRODUCT TYPE: ${analysis.productType || 'Unknown'}
TARGET AUDIENCE: ${analysis.targetAudience || 'Unknown'}
VALUE PROPOSITION: ${analysis.valueProposition || 'Unknown'}
TECH STACK: ${analysis.techStack.join(', ') || 'Unknown'}

Create exactly 10-12 high-impact marketing tasks spread across 30 days. Focus on:
- Days 1-7: Quick wins (Reddit, communities, direct outreach)
- Days 8-20: Content and SEO foundation
- Days 21-30: Product Hunt prep and launch

Return ONLY a JSON array (no other text) with this structure:
[
  {
    "day": 1,
    "title": "Action-oriented title",
    "description": "2-3 sentence description of what to do and why",
    "category": "reddit" | "producthunt" | "seo" | "email" | "content" | "social" | "community" | "other",
    "template": "Copy-paste template text if applicable, or null",
    "resources": ["helpful link 1", "helpful link 2"] // or empty array
  }
]

Make tasks specific and actionable. Include templates for Reddit posts, cold emails, etc.`

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Generate the 30-day launch roadmap as a JSON array.' },
    ],
    max_tokens: 6000,
    temperature: 0.4,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const aiResponse = (response as { response: string }).response

  // Parse the JSON response
  let tasks: Array<{
    day: number
    title: string
    description: string
    category: string
    template: string | null
    resources: string[]
  }>

  try {
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('No JSON array found')
    tasks = JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Failed to parse roadmap tasks:', aiResponse)
    throw new Error('Failed to generate roadmap tasks')
  }

  // Insert tasks into database
  const taskInserts = tasks.map((task, index) => ({
    id: nanoid(),
    roadmapId: message.roadmapId,
    day: task.day,
    title: task.title,
    description: task.description,
    category: task.category as any,
    template: task.template,
    resources: task.resources.length > 0 ? JSON.stringify(task.resources) : null,
    completed: false,
    sortOrder: index,
  }))

  // Insert all tasks
  for (const task of taskInserts) {
    await db.insert(roadmapTasks).values(task)
  }

  // Update roadmap status
  await db
    .update(launchRoadmaps)
    .set({
      status: 'ready',
      totalTasks: tasks.length,
    })
    .where(eq(launchRoadmaps.id, message.roadmapId))
}

/**
 * Build system prompt for content generation
 */
function buildContentSystemPrompt(message: ContentJobMessage): string {
  let prompt = `You are an expert marketing copywriter specializing in ${message.contentType === 'tweet' ? 'social media content' : 'long-form blog posts'}.`

  if (message.brandVoice) {
    prompt += `\n\nBrand Voice Guidelines:\n${message.brandVoice}`
  }

  if (message.contentType === 'tweet') {
    prompt += `\n\nGuidelines:
- Keep the content under 280 characters
- Use engaging, punchy language
- Include relevant hashtags if appropriate
- Make it shareable and engaging
- Focus on value and clarity`
  } else {
    prompt += `\n\nGuidelines:
- Write in a clear, engaging style
- Use headers and subheaders for organization
- Include actionable insights
- Optimize for SEO with natural keyword usage
- Aim for comprehensive coverage of the topic
- Include a compelling introduction and conclusion`
  }

  return prompt
}

/**
 * Build system prompt for strategy generation
 */
function buildStrategySystemPrompt(message: StrategyJobMessage): string {
  let prompt = `You are a senior marketing strategist with expertise in Go-To-Market strategies for solopreneurs and indie hackers.

Your task is to provide detailed, actionable marketing strategies based on the user's request.

Guidelines:
- Think step by step through the problem
- Provide concrete, actionable recommendations
- Consider budget constraints (assume bootstrapped/limited budget)
- Focus on high-leverage, low-cost marketing tactics
- Include timeline and priority recommendations
- Reference specific tools and platforms where appropriate`

  if (message.context?.websiteUrl) {
    prompt += `\n\nWebsite/Product URL: ${message.context.websiteUrl}`
  }

  if (message.context?.industry) {
    prompt += `\nIndustry: ${message.context.industry}`
  }

  if (message.context?.targetAudience) {
    prompt += `\nTarget Audience: ${message.context.targetAudience}`
  }

  prompt += `\n\nFormat your response with clear sections:
1. Executive Summary
2. Recommended Strategy
3. Action Items (prioritized)
4. Timeline
5. Expected Outcomes & Metrics`

  return prompt
}

/**
 * Process a canvas generation job using DeepSeek R1
 */
async function processCanvasGenerateJob(
  message: CanvasGenerateJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  // Get project info and any existing analysis
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, message.projectId))
    .get()

  const analysis = await db
    .select()
    .from(productAnalysis)
    .where(eq(productAnalysis.projectId, message.projectId))
    .get()

  const systemPrompt = `You are a GTM (Go-To-Market) strategist specializing in indie hackers and solopreneurs.
Your task is to fill out a GTM Strategy Canvas based on the "Rule of One" principle:
- ONE target market
- ONE ideal customer
- ONE offering
- ONE traffic source
- ONE conversion strategy

PROJECT NAME: ${project?.name || 'Unknown'}
${project?.brandVoiceSummary ? `BRAND DESCRIPTION: ${project.brandVoiceSummary}` : ''}
${project?.websiteUrl ? `WEBSITE: ${project.websiteUrl}` : ''}
${analysis?.productType ? `PRODUCT TYPE: ${analysis.productType}` : ''}
${analysis?.targetAudience ? `TARGET AUDIENCE: ${analysis.targetAudience}` : ''}
${analysis?.valueProposition ? `VALUE PROPOSITION: ${analysis.valueProposition}` : ''}

Generate a complete GTM Canvas. Return ONLY a JSON object (no other text) with these fields:
{
  "targetBeachhead": "A specific market segment to dominate (1-2 sentences)",
  "icpSummary": "Description of the ideal customer persona (2-3 sentences)",
  "valueProposition": "The core problem you solve (1-2 sentences)",
  "oneOffering": "The primary product/feature to promote",
  "oneTrafficSource": "The single best acquisition channel (e.g., Reddit, Twitter, SEO)",
  "oneConversionStrategy": "How prospects become customers (e.g., Free tool → Email → Trial)",
  "keyMetrics": ["metric1", "metric2", "metric3"],
  "competitiveAdvantage": "What makes this unique (1-2 sentences)",
  "pricingStrategy": "Pricing approach (e.g., Freemium, $29/mo)",
  "launchTimeline": "When to launch (e.g., 30-day sprint)"
}`

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Generate the complete GTM Canvas as JSON.' },
    ],
    max_tokens: 2000,
    temperature: 0.4,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const aiResponse = (response as { response: string }).response

  // Parse the JSON response
  let canvasData: {
    targetBeachhead: string
    icpSummary: string
    valueProposition: string
    oneOffering: string
    oneTrafficSource: string
    oneConversionStrategy: string
    keyMetrics: string[]
    competitiveAdvantage: string
    pricingStrategy: string
    launchTimeline: string
  }

  try {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found')
    canvasData = JSON.parse(jsonMatch[0])
  } catch {
    throw new Error('Failed to parse canvas data from AI response')
  }

  // Update the canvas
  await db
    .update(gtmCanvas)
    .set({
      targetBeachhead: canvasData.targetBeachhead,
      icpSummary: canvasData.icpSummary,
      valueProposition: canvasData.valueProposition,
      oneOffering: canvasData.oneOffering,
      oneTrafficSource: canvasData.oneTrafficSource,
      oneConversionStrategy: canvasData.oneConversionStrategy,
      keyMetrics: JSON.stringify(canvasData.keyMetrics),
      competitiveAdvantage: canvasData.competitiveAdvantage,
      pricingStrategy: canvasData.pricingStrategy,
      launchTimeline: canvasData.launchTimeline,
      status: 'complete',
      updatedAt: new Date(),
    })
    .where(eq(gtmCanvas.id, message.generationId))
}

/**
 * Process a single canvas field generation job
 */
async function processCanvasFieldGenerateJob(
  message: CanvasFieldGenerateJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const canvas = await db
    .select()
    .from(gtmCanvas)
    .where(eq(gtmCanvas.id, message.generationId))
    .get()

  if (!canvas) {
    throw new Error('Canvas not found')
  }

  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, message.projectId))
    .get()

  const fieldPrompts: Record<string, string> = {
    targetBeachhead: 'Define a specific market segment to dominate first (be specific, e.g., "Solo developers building B2B SaaS in the productivity space")',
    icpSummary: 'Describe the ideal customer in 2-3 sentences (their role, experience, main frustration)',
    valueProposition: 'What core problem do you solve better than anyone else? (1-2 sentences)',
    oneOffering: 'What is the ONE product/feature to promote first?',
    oneTrafficSource: 'Which single traffic source should be the focus? (e.g., Reddit r/SideProject, Twitter, SEO)',
    oneConversionStrategy: 'How will prospects become customers? (e.g., Free tool → Email capture → Trial)',
    keyMetrics: 'What 3-5 metrics indicate success? Return as comma-separated list.',
    competitiveAdvantage: 'What makes this unique compared to alternatives? (1-2 sentences)',
    pricingStrategy: 'What is the pricing strategy? (e.g., Freemium, $29/mo Pro)',
    launchTimeline: 'When to launch? (e.g., 30-day sprint starting next week)',
  }

  const context = `
PROJECT: ${project?.name || 'Unknown'}
${project?.brandVoiceSummary ? `DESCRIPTION: ${project.brandVoiceSummary}` : ''}
${canvas.targetBeachhead ? `TARGET BEACHHEAD: ${canvas.targetBeachhead}` : ''}
${canvas.icpSummary ? `ICP: ${canvas.icpSummary}` : ''}
${canvas.valueProposition ? `VALUE PROP: ${canvas.valueProposition}` : ''}
`.trim()

  const systemPrompt = `You are a GTM strategist. Based on the context below, ${fieldPrompts[message.field] || 'provide a value for this field'}

CONTEXT:
${context}

Return ONLY the value, no explanation or JSON formatting.`

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Generate the ${message.field} field value.` },
    ],
    max_tokens: 500,
    temperature: 0.4,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  let value = (response as { response: string }).response.trim()

  // Handle keyMetrics specially (convert to JSON array)
  if (message.field === 'keyMetrics') {
    const metrics = value.split(',').map((m) => m.trim()).filter(Boolean)
    value = JSON.stringify(metrics)
  }

  // Update the canvas field
  await db
    .update(gtmCanvas)
    .set({
      [message.field]: value,
      updatedAt: new Date(),
    })
    .where(eq(gtmCanvas.id, message.generationId))
}

/**
 * Process an ICP generation job using DeepSeek R1
 */
async function processIcpGenerateJob(
  message: IcpGenerateJobMessage,
  env: Env,
  db: Database
): Promise<void> {
  const systemPrompt = `You are a customer research expert specializing in indie hackers and solopreneur products.
Your task is to create a detailed Ideal Customer Profile (ICP) persona.

${message.context?.productDescription ? `PRODUCT DESCRIPTION: ${message.context.productDescription}` : ''}
${message.context?.productAnalysis?.productType ? `PRODUCT TYPE: ${message.context.productAnalysis.productType}` : ''}
${message.context?.productAnalysis?.targetAudience ? `TARGET AUDIENCE: ${message.context.productAnalysis.targetAudience}` : ''}
${message.context?.productAnalysis?.valueProposition ? `VALUE PROPOSITION: ${message.context.productAnalysis.valueProposition}` : ''}

Create a detailed ICP persona. Return ONLY a JSON object (no other text) with these fields:
{
  "name": "Persona name (e.g., 'Solo Developer Dave', 'Startup Sarah')",
  "role": "Their role/title (e.g., 'Indie Developer', 'Technical Founder')",
  "companySize": "Company size (e.g., 'Solo', '2-10', '11-50')",
  "painPoints": ["pain point 1", "pain point 2", "pain point 3"],
  "goals": ["goal 1", "goal 2", "goal 3"],
  "channels": ["where they hang out 1", "where they hang out 2"],
  "objections": ["objection 1", "objection 2"]
}

Make it specific to indie hackers/solopreneurs building products.`

  const response = await env.AI.run(AI_MODELS.STRATEGY, {
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Generate the ICP persona as JSON.' },
    ],
    max_tokens: 1500,
    temperature: 0.4,
  })

  if (!response || typeof response !== 'object' || !('response' in response)) {
    throw new Error('Invalid AI response format')
  }

  const aiResponse = (response as { response: string }).response

  // Parse the JSON response
  let icpData: {
    name: string
    role: string
    companySize: string
    painPoints: string[]
    goals: string[]
    channels: string[]
    objections: string[]
  }

  try {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found')
    icpData = JSON.parse(jsonMatch[0])
  } catch {
    throw new Error('Failed to parse ICP data from AI response')
  }

  // Update the ICP profile
  await db
    .update(icpProfiles)
    .set({
      name: icpData.name,
      role: icpData.role,
      companySize: icpData.companySize,
      painPoints: JSON.stringify(icpData.painPoints),
      goals: JSON.stringify(icpData.goals),
      channels: JSON.stringify(icpData.channels),
      objections: JSON.stringify(icpData.objections),
      updatedAt: new Date(),
    })
    .where(eq(icpProfiles.id, message.generationId))
}
