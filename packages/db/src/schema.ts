import {
  sqliteTable,
  text,
  integer,
  index,
  primaryKey,
} from "drizzle-orm/sqlite-core";
import { sql, relations } from "drizzle-orm";

// ============================================
// Core Application Tables
// ============================================

/**
 * Users table - stores user profile and subscription info
 */
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  tier: text("tier", { enum: ["free", "pro"] })
    .notNull()
    .default("free"),
  credits: integer("credits").notNull().default(100),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(
    sql`(unixepoch())`
  ),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(
    sql`(unixepoch())`
  ),
});

/**
 * Projects table - marketing projects for each user
 */
export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    brandVoiceSummary: text("brand_voice_summary"),
    websiteUrl: text("website_url"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("projects_user_id_idx").on(table.userId)]
);

/**
 * Generations table - AI-generated content
 */
export const generations = sqliteTable(
  "generations",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["blog_post", "tweet", "strategy"] }).notNull(),
    status: text("status", { enum: ["pending", "completed", "failed"] })
      .notNull()
      .default("pending"),
    prompt: text("prompt").notNull(),
    content: text("content"),
    modelUsed: text("model_used"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (table) => [
    index("generations_project_id_idx").on(table.projectId),
    index("generations_status_idx").on(table.status),
  ]
);

/**
 * Analytics Events table - page views and custom events
 */
export const analyticsEvents = sqliteTable(
  "analytics_events",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    eventName: text("event_name").notNull(),
    visitorId: text("visitor_id").notNull(),
    path: text("path"),
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    country: text("country"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [
    index("analytics_events_project_id_idx").on(table.projectId),
    index("analytics_events_created_at_idx").on(table.createdAt),
    index("analytics_events_project_created_idx").on(
      table.projectId,
      table.createdAt
    ),
  ]
);

// ============================================
// Product Analysis & Launch Roadmap Tables
// ============================================

/**
 * Product Analysis table - stores URL analysis results
 */
export const productAnalysis = sqliteTable(
  "product_analysis",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    status: text("status", { enum: ["pending", "completed", "failed"] })
      .notNull()
      .default("pending"),
    // Extracted data (JSON strings)
    techStack: text("tech_stack"), // JSON array of detected technologies
    productType: text("product_type", {
      enum: [
        "b2b_saas",
        "b2c_app",
        "devtool",
        "mobile",
        "oss",
        "marketplace",
        "other",
      ],
    }),
    targetAudience: text("target_audience"), // AI-inferred audience description
    valueProposition: text("value_proposition"), // Extracted from landing page
    competitors: text("competitors"), // JSON array if detected
    // Raw extracted content
    pageTitle: text("page_title"),
    metaDescription: text("meta_description"),
    headings: text("headings"), // JSON array of H1, H2, H3 text
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (table) => [index("product_analysis_project_id_idx").on(table.projectId)]
);

/**
 * Launch Roadmaps table - stores generated roadmaps
 */
export const launchRoadmaps = sqliteTable(
  "launch_roadmaps",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["generating", "ready", "failed"] })
      .notNull()
      .default("generating"),
    totalTasks: integer("total_tasks").notNull().default(0),
    completedTasks: integer("completed_tasks").notNull().default(0),
    generatedAt: integer("generated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    lastActivityAt: integer("last_activity_at", { mode: "timestamp" }),
  },
  (table) => [index("launch_roadmaps_project_id_idx").on(table.projectId)]
);

/**
 * Roadmap Tasks table - individual tasks in a roadmap
 */
export const roadmapTasks = sqliteTable(
  "roadmap_tasks",
  {
    id: text("id").primaryKey(),
    roadmapId: text("roadmap_id")
      .notNull()
      .references(() => launchRoadmaps.id, { onDelete: "cascade" }),
    day: integer("day").notNull(), // Day 1-30
    title: text("title").notNull(),
    description: text("description"),
    category: text("category", {
      enum: [
        "reddit",
        "producthunt",
        "seo",
        "email",
        "content",
        "social",
        "community",
        "other",
      ],
    }).notNull(),
    funnelStage: text("funnel_stage", {
      enum: ["awareness", "interest", "decision", "action"],
    }), // Marketing funnel stage
    template: text("template"), // Copy-paste template if applicable
    resources: text("resources"), // JSON array of helpful links
    completed: integer("completed", { mode: "boolean" })
      .notNull()
      .default(false),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    sortOrder: integer("sort_order").notNull(),
  },
  (table) => [
    index("roadmap_tasks_roadmap_id_idx").on(table.roadmapId),
    index("roadmap_tasks_day_idx").on(table.day),
  ]
);

// ============================================
// ICP Profiles & GTM Canvas Tables
// ============================================

/**
 * ICP Profiles table - Ideal Customer Profile personas
 */
export const icpProfiles = sqliteTable(
  "icp_profiles",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    name: text("name").notNull(), // e.g., "Solo Developer Dave"
    role: text("role"), // e.g., "Indie Developer", "Startup CTO"
    companySize: text("company_size"), // e.g., "1-10", "Solo"
    painPoints: text("pain_points"), // JSON array
    goals: text("goals"), // JSON array
    channels: text("channels"), // JSON array - where they hang out
    objections: text("objections"), // JSON array
    demographics: text("demographics"), // JSON object with age, location, etc.
    psychographics: text("psychographics"), // JSON object with values, motivations
    isPrimary: integer("is_primary", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("icp_profiles_project_id_idx").on(table.projectId)]
);

/**
 * GTM Canvas table - Strategic canvas data
 */
export const gtmCanvas = sqliteTable(
  "gtm_canvas",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    // Rule of One sections
    targetBeachhead: text("target_beachhead"), // One specific market segment
    icpSummary: text("icp_summary"), // Single ideal customer profile summary
    valueProposition: text("value_proposition"), // Core problem solved
    oneOffering: text("one_offering"), // Primary product/feature to promote
    oneTrafficSource: text("one_traffic_source"), // Primary acquisition channel
    oneConversionStrategy: text("one_conversion_strategy"), // Primary conversion mechanism
    keyMetrics: text("key_metrics"), // JSON array of success indicators
    // Additional strategic data
    competitiveAdvantage: text("competitive_advantage"),
    pricingStrategy: text("pricing_strategy"),
    launchTimeline: text("launch_timeline"),
    status: text("status", { enum: ["draft", "complete"] })
      .notNull()
      .default("draft"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("gtm_canvas_project_id_idx").on(table.projectId)]
);

// ============================================
// Gamification Tables
// ============================================

/**
 * User Progress table - tracks XP, level, streaks
 */
export const userProgress = sqliteTable(
  "user_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    currentStreak: integer("current_streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    totalTasksCompleted: integer("total_tasks_completed").notNull().default(0),
    level: integer("level").notNull().default(1),
    xp: integer("xp").notNull().default(0),
    lastActivityAt: integer("last_activity_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("user_progress_user_id_idx").on(table.userId)]
);

/**
 * Achievements table - unlocked achievements
 */
export const achievements = sqliteTable(
  "achievements",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    achievementType: text("achievement_type", {
      enum: [
        "first_task",
        "first_week",
        "reddit_warrior",
        "seo_master",
        "content_creator",
        "email_expert",
        "product_hunt_ready",
        "social_butterfly",
        "community_builder",
        "streak_7",
        "streak_14",
        "streak_30",
        "level_5",
        "level_10",
        "canvas_complete",
        "roadmap_complete",
      ],
    }).notNull(),
    unlockedAt: integer("unlocked_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("achievements_user_id_idx").on(table.userId),
    index("achievements_type_idx").on(table.achievementType),
  ]
);

// ============================================
// GTM Resources Knowledge Base
// ============================================

/**
 * GTM Resources table - curated marketing resources
 */
export const gtmResources = sqliteTable(
  "gtm_resources",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    description: text("description"),
    category: text("category", {
      enum: [
        "reddit",
        "producthunt",
        "seo",
        "email",
        "content",
        "social",
        "community",
        "sales",
        "pricing",
        "landing_pages",
        "idea_validation",
        "user_research",
        "other",
      ],
    }).notNull(),
    funnelStage: text("funnel_stage", {
      enum: ["awareness", "interest", "decision", "action"],
    }),
    productTypes: text("product_types"), // JSON array of applicable product types
    tags: text("tags"), // JSON array of tags
    source: text("source", {
      enum: ["resources_1", "resources_2", "manual"],
    }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("gtm_resources_category_idx").on(table.category),
    index("gtm_resources_funnel_stage_idx").on(table.funnelStage),
  ]
);

// ============================================
// Onboarding Progress Table
// ============================================

/**
 * Onboarding Progress table - tracks user onboarding steps
 */
export const onboardingProgress = sqliteTable(
  "onboarding_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    currentStep: integer("current_step").notNull().default(1),
    completedSteps: text("completed_steps"), // JSON array of completed step numbers
    productAnalysisComplete: integer("product_analysis_complete", {
      mode: "boolean",
    })
      .notNull()
      .default(false),
    icpComplete: integer("icp_complete", { mode: "boolean" })
      .notNull()
      .default(false),
    channelSelectionComplete: integer("channel_selection_complete", {
      mode: "boolean",
    })
      .notNull()
      .default(false),
    canvasComplete: integer("canvas_complete", { mode: "boolean" })
      .notNull()
      .default(false),
    roadmapGenerated: integer("roadmap_generated", { mode: "boolean" })
      .notNull()
      .default(false),
    // Channel quiz answers
    channelQuizAnswers: text("channel_quiz_answers"), // JSON object
    recommendedChannel: text("recommended_channel"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("onboarding_progress_user_id_idx").on(table.userId)]
);

// ============================================
// Third-Party Integrations Tables
// ============================================

/**
 * Integrations table - stores OAuth connections to third-party services
 */
export const integrations = sqliteTable(
  "integrations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    provider: text("provider", {
      enum: [
        "google_analytics",
        "stripe",
        "posthog",
        "plausible",
        "github",
        "twitter",
        "linkedin",
        "mailchimp",
        "convertkit",
        "beehiiv",
        "resend",
        "gumroad",
        "lemonsqueezy",
        "paddle",
        "crisp",
        "intercom",
        "notion",
        "slack",
        "discord",
      ],
    }).notNull(),
    status: text("status", {
      enum: ["connected", "disconnected", "error", "pending"],
    })
      .notNull()
      .default("pending"),
    // Encrypted tokens (use Workers KV or D1 encryption in practice)
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    tokenExpiresAt: integer("token_expires_at", { mode: "timestamp" }),
    // Provider-specific identifiers
    externalAccountId: text("external_account_id"), // e.g., GA property ID, Stripe account
    externalProjectId: text("external_project_id"), // e.g., PostHog project ID
    // Sync configuration
    syncEnabled: integer("sync_enabled", { mode: "boolean" })
      .notNull()
      .default(true),
    lastSyncAt: integer("last_sync_at", { mode: "timestamp" }),
    syncFrequency: text("sync_frequency", {
      enum: ["realtime", "hourly", "daily", "weekly"],
    }).default("hourly"),
    // Metadata
    metadata: text("metadata"), // JSON object for provider-specific settings
    errorMessage: text("error_message"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("integrations_user_id_idx").on(table.userId),
    index("integrations_project_id_idx").on(table.projectId),
    index("integrations_provider_idx").on(table.provider),
  ]
);

/**
 * Synced Metrics table - aggregated metrics from all integrations
 */
export const syncedMetrics = sqliteTable(
  "synced_metrics",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    integrationId: text("integration_id")
      .notNull()
      .references(() => integrations.id, { onDelete: "cascade" }),
    metricType: text("metric_type", {
      enum: [
        // Traffic metrics
        "visitors",
        "pageviews",
        "sessions",
        "bounce_rate",
        "avg_session_duration",
        // Conversion metrics
        "signups",
        "trials_started",
        "conversions",
        "conversion_rate",
        // Revenue metrics
        "mrr",
        "arr",
        "revenue",
        "customers",
        "ltv",
        "churn_rate",
        "arpu",
        // Engagement metrics
        "active_users",
        "dau",
        "wau",
        "mau",
        "feature_usage",
        "retention_rate",
        // Email metrics
        "subscribers",
        "email_opens",
        "email_clicks",
        "unsubscribes",
        // Social metrics
        "followers",
        "impressions",
        "engagement_rate",
        "mentions",
        // Support metrics
        "tickets",
        "response_time",
        "csat_score",
        "nps_score",
        // Custom
        "custom",
      ],
    }).notNull(),
    value: text("value").notNull(), // Store as text for flexibility (numbers, JSON)
    valueType: text("value_type", {
      enum: ["number", "currency", "percentage", "duration", "json"],
    })
      .notNull()
      .default("number"),
    currency: text("currency"), // ISO code if valueType is currency
    period: text("period", {
      enum: ["realtime", "hourly", "daily", "weekly", "monthly", "all_time"],
    }).notNull(),
    periodStart: integer("period_start", { mode: "timestamp" }).notNull(),
    periodEnd: integer("period_end", { mode: "timestamp" }),
    // Comparison data
    previousValue: text("previous_value"),
    changePercent: text("change_percent"),
    trend: text("trend", { enum: ["up", "down", "stable"] }),
    // Metadata
    metadata: text("metadata"), // JSON for additional context
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("synced_metrics_project_id_idx").on(table.projectId),
    index("synced_metrics_integration_id_idx").on(table.integrationId),
    index("synced_metrics_type_idx").on(table.metricType),
    index("synced_metrics_period_idx").on(table.period, table.periodStart),
  ]
);

/**
 * Integration Webhooks table - incoming webhook events
 */
export const integrationWebhooks = sqliteTable(
  "integration_webhooks",
  {
    id: text("id").primaryKey(),
    integrationId: text("integration_id")
      .notNull()
      .references(() => integrations.id, { onDelete: "cascade" }),
    eventType: text("event_type").notNull(), // Provider-specific event type
    payload: text("payload").notNull(), // JSON payload
    processed: integer("processed", { mode: "boolean" })
      .notNull()
      .default(false),
    processedAt: integer("processed_at", { mode: "timestamp" }),
    errorMessage: text("error_message"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("integration_webhooks_integration_id_idx").on(table.integrationId),
    index("integration_webhooks_processed_idx").on(table.processed),
  ]
);

/**
 * Revenue Events table - normalized revenue data from all payment providers
 */
export const revenueEvents = sqliteTable(
  "revenue_events",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    integrationId: text("integration_id")
      .notNull()
      .references(() => integrations.id, { onDelete: "cascade" }),
    eventType: text("event_type", {
      enum: [
        "subscription_created",
        "subscription_updated",
        "subscription_cancelled",
        "subscription_renewed",
        "payment_succeeded",
        "payment_failed",
        "refund",
        "one_time_purchase",
        "trial_started",
        "trial_ended",
        "trial_converted",
      ],
    }).notNull(),
    // Normalized customer data
    customerId: text("customer_id"), // Internal DevGrowth customer ID if linked
    externalCustomerId: text("external_customer_id").notNull(), // Provider's customer ID
    customerEmail: text("customer_email"),
    // Financial data
    amount: integer("amount").notNull(), // In cents
    currency: text("currency").notNull().default("usd"),
    isRecurring: integer("is_recurring", { mode: "boolean" })
      .notNull()
      .default(false),
    interval: text("interval", { enum: ["month", "year", "week", "one_time"] }),
    // Subscription details
    planName: text("plan_name"),
    planId: text("plan_id"),
    // Attribution
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    referrer: text("referrer"),
    // Metadata
    metadata: text("metadata"),
    externalEventId: text("external_event_id"), // Provider's event ID
    occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("revenue_events_project_id_idx").on(table.projectId),
    index("revenue_events_integration_id_idx").on(table.integrationId),
    index("revenue_events_customer_idx").on(table.externalCustomerId),
    index("revenue_events_occurred_at_idx").on(table.occurredAt),
  ]
);

/**
 * User Behavior Events table - normalized events from PostHog/analytics
 */
export const userBehaviorEvents = sqliteTable(
  "user_behavior_events",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    integrationId: text("integration_id")
      .notNull()
      .references(() => integrations.id, { onDelete: "cascade" }),
    // User identification
    distinctId: text("distinct_id").notNull(), // PostHog distinct_id or similar
    userId: text("user_id"), // If identified
    sessionId: text("session_id"),
    // Event details
    eventName: text("event_name").notNull(),
    eventType: text("event_type", {
      enum: [
        "pageview",
        "click",
        "form_submit",
        "signup",
        "login",
        "feature_use",
        "error",
        "custom",
      ],
    }).notNull(),
    properties: text("properties"), // JSON
    // Context
    pagePath: text("page_path"),
    pageTitle: text("page_title"),
    referrer: text("referrer"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    // Device/geo
    deviceType: text("device_type", { enum: ["desktop", "mobile", "tablet"] }),
    browser: text("browser"),
    os: text("os"),
    country: text("country"),
    city: text("city"),
    // Timing
    occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("user_behavior_events_project_id_idx").on(table.projectId),
    index("user_behavior_events_distinct_id_idx").on(table.distinctId),
    index("user_behavior_events_event_name_idx").on(table.eventName),
    index("user_behavior_events_occurred_at_idx").on(table.occurredAt),
  ]
);

/**
 * Customer Profiles table - unified customer view across all integrations
 */
export const customerProfiles = sqliteTable(
  "customer_profiles",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    // Identity
    email: text("email").notNull(),
    name: text("name"),
    // External IDs (JSON map of provider -> ID)
    externalIds: text("external_ids").notNull(), // e.g., {"stripe": "cus_xxx", "posthog": "distinct_id"}
    // Lifecycle
    status: text("status", {
      enum: ["lead", "trial", "active", "churned", "reactivated"],
    })
      .notNull()
      .default("lead"),
    firstSeenAt: integer("first_seen_at", { mode: "timestamp" }),
    convertedAt: integer("converted_at", { mode: "timestamp" }),
    churnedAt: integer("churned_at", { mode: "timestamp" }),
    // Financial
    lifetimeValue: integer("lifetime_value").notNull().default(0), // In cents
    currentMrr: integer("current_mrr").notNull().default(0), // In cents
    currency: text("currency").default("usd"),
    totalPayments: integer("total_payments").notNull().default(0),
    // Engagement
    totalSessions: integer("total_sessions").notNull().default(0),
    lastActiveAt: integer("last_active_at", { mode: "timestamp" }),
    // Attribution
    acquisitionSource: text("acquisition_source"),
    acquisitionMedium: text("acquisition_medium"),
    acquisitionCampaign: text("acquisition_campaign"),
    // Segments & tags
    segments: text("segments"), // JSON array
    tags: text("tags"), // JSON array
    // Metadata
    metadata: text("metadata"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("customer_profiles_project_id_idx").on(table.projectId),
    index("customer_profiles_email_idx").on(table.email),
    index("customer_profiles_status_idx").on(table.status),
  ]
);

// ============================================
// Free Tool Results Table (for sharing)
// ============================================

/**
 * Tool Results table - stores generated results for sharing
 */
export const toolResults = sqliteTable(
  "tool_results",
  {
    id: text("id").primaryKey(), // Short shareable ID (e.g., 8 chars)
    toolType: text("tool_type", {
      enum: [
        "headline_grader",
        "og_checker",
        "seo_checker",
        "blog_writer",
        "gtm_generator",
        "reddit_post",
        "landing_roast",
        "twitter_thread",
      ],
    }).notNull(),
    // Input data (JSON)
    input: text("input").notNull(),
    // Result data (JSON)
    result: text("result").notNull(),
    // Optional user association
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    // Metadata
    ipHash: text("ip_hash"), // Hashed IP for rate limiting
    userAgent: text("user_agent"),
    // Stats
    viewCount: integer("view_count").notNull().default(0),
    // Timestamps
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    expiresAt: integer("expires_at", { mode: "timestamp" }), // Auto-delete after 30 days
  },
  (table) => [
    index("tool_results_tool_type_idx").on(table.toolType),
    index("tool_results_user_id_idx").on(table.userId),
    index("tool_results_created_at_idx").on(table.createdAt),
  ]
);

// ============================================
// Better-Auth Tables
// ============================================

/**
 * Auth User table - Better-Auth user storage
 */
export const authUser = sqliteTable("auth_user", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(
    sql`(unixepoch())`
  ),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(
    sql`(unixepoch())`
  ),
});

/**
 * Auth Session table - session management
 */
export const authSession = sqliteTable(
  "auth_session",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("auth_session_user_id_idx").on(table.userId),
    index("auth_session_token_idx").on(table.token),
  ]
);

/**
 * Auth Account table - OAuth providers
 */
export const authAccount = sqliteTable(
  "auth_account",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
      mode: "timestamp",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
      mode: "timestamp",
    }),
    scope: text("scope"),
    idToken: text("id_token"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [
    index("auth_account_user_id_idx").on(table.userId),
    index("auth_account_provider_idx").on(table.providerId, table.accountId),
  ]
);

/**
 * Auth Verification table - email verification tokens
 */
export const authVerification = sqliteTable(
  "auth_verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`
    ),
  },
  (table) => [index("auth_verification_identifier_idx").on(table.identifier)]
);

// ============================================
// Relations
// ============================================

export const usersRelations = relations(users, ({ one, many }) => ({
  projects: many(projects),
  progress: one(userProgress),
  achievements: many(achievements),
  onboardingProgress: one(onboardingProgress),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  generations: many(generations),
  analyticsEvents: many(analyticsEvents),
  productAnalysis: one(productAnalysis),
  launchRoadmap: one(launchRoadmaps),
  icpProfiles: many(icpProfiles),
  gtmCanvas: one(gtmCanvas),
  integrations: many(integrations),
  syncedMetrics: many(syncedMetrics),
  revenueEvents: many(revenueEvents),
  userBehaviorEvents: many(userBehaviorEvents),
  customerProfiles: many(customerProfiles),
}));

export const generationsRelations = relations(generations, ({ one }) => ({
  project: one(projects, {
    fields: [generations.projectId],
    references: [projects.id],
  }),
}));

export const analyticsEventsRelations = relations(
  analyticsEvents,
  ({ one }) => ({
    project: one(projects, {
      fields: [analyticsEvents.projectId],
      references: [projects.id],
    }),
  })
);

export const authUserRelations = relations(authUser, ({ many }) => ({
  sessions: many(authSession),
  accounts: many(authAccount),
}));

export const authSessionRelations = relations(authSession, ({ one }) => ({
  user: one(authUser, {
    fields: [authSession.userId],
    references: [authUser.id],
  }),
}));

export const authAccountRelations = relations(authAccount, ({ one }) => ({
  user: one(authUser, {
    fields: [authAccount.userId],
    references: [authUser.id],
  }),
}));

export const productAnalysisRelations = relations(
  productAnalysis,
  ({ one }) => ({
    project: one(projects, {
      fields: [productAnalysis.projectId],
      references: [projects.id],
    }),
  })
);

export const launchRoadmapsRelations = relations(
  launchRoadmaps,
  ({ one, many }) => ({
    project: one(projects, {
      fields: [launchRoadmaps.projectId],
      references: [projects.id],
    }),
    tasks: many(roadmapTasks),
  })
);

export const roadmapTasksRelations = relations(roadmapTasks, ({ one }) => ({
  roadmap: one(launchRoadmaps, {
    fields: [roadmapTasks.roadmapId],
    references: [launchRoadmaps.id],
  }),
}));

export const icpProfilesRelations = relations(icpProfiles, ({ one }) => ({
  project: one(projects, {
    fields: [icpProfiles.projectId],
    references: [projects.id],
  }),
}));

export const gtmCanvasRelations = relations(gtmCanvas, ({ one }) => ({
  project: one(projects, {
    fields: [gtmCanvas.projectId],
    references: [projects.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const onboardingProgressRelations = relations(
  onboardingProgress,
  ({ one }) => ({
    user: one(users, {
      fields: [onboardingProgress.userId],
      references: [users.id],
    }),
    project: one(projects, {
      fields: [onboardingProgress.projectId],
      references: [projects.id],
    }),
  })
);

export const integrationsRelations = relations(
  integrations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [integrations.userId],
      references: [users.id],
    }),
    project: one(projects, {
      fields: [integrations.projectId],
      references: [projects.id],
    }),
    syncedMetrics: many(syncedMetrics),
    webhooks: many(integrationWebhooks),
    revenueEvents: many(revenueEvents),
    userBehaviorEvents: many(userBehaviorEvents),
  })
);

export const syncedMetricsRelations = relations(syncedMetrics, ({ one }) => ({
  project: one(projects, {
    fields: [syncedMetrics.projectId],
    references: [projects.id],
  }),
  integration: one(integrations, {
    fields: [syncedMetrics.integrationId],
    references: [integrations.id],
  }),
}));

export const integrationWebhooksRelations = relations(
  integrationWebhooks,
  ({ one }) => ({
    integration: one(integrations, {
      fields: [integrationWebhooks.integrationId],
      references: [integrations.id],
    }),
  })
);

export const revenueEventsRelations = relations(revenueEvents, ({ one }) => ({
  project: one(projects, {
    fields: [revenueEvents.projectId],
    references: [projects.id],
  }),
  integration: one(integrations, {
    fields: [revenueEvents.integrationId],
    references: [integrations.id],
  }),
}));

export const userBehaviorEventsRelations = relations(
  userBehaviorEvents,
  ({ one }) => ({
    project: one(projects, {
      fields: [userBehaviorEvents.projectId],
      references: [projects.id],
    }),
    integration: one(integrations, {
      fields: [userBehaviorEvents.integrationId],
      references: [integrations.id],
    }),
  })
);

export const customerProfilesRelations = relations(
  customerProfiles,
  ({ one }) => ({
    project: one(projects, {
      fields: [customerProfiles.projectId],
      references: [projects.id],
    }),
  })
);

// ============================================
// Type Exports
// ============================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Generation = typeof generations.$inferSelect;
export type NewGeneration = typeof generations.$inferInsert;

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEvents.$inferInsert;

export type AuthUser = typeof authUser.$inferSelect;
export type NewAuthUser = typeof authUser.$inferInsert;

export type AuthSession = typeof authSession.$inferSelect;
export type NewAuthSession = typeof authSession.$inferInsert;

export type AuthAccount = typeof authAccount.$inferSelect;
export type NewAuthAccount = typeof authAccount.$inferInsert;

export type AuthVerification = typeof authVerification.$inferSelect;
export type NewAuthVerification = typeof authVerification.$inferInsert;

export type ProductAnalysis = typeof productAnalysis.$inferSelect;
export type NewProductAnalysis = typeof productAnalysis.$inferInsert;

export type LaunchRoadmap = typeof launchRoadmaps.$inferSelect;
export type NewLaunchRoadmap = typeof launchRoadmaps.$inferInsert;

export type RoadmapTask = typeof roadmapTasks.$inferSelect;
export type NewRoadmapTask = typeof roadmapTasks.$inferInsert;

export type IcpProfile = typeof icpProfiles.$inferSelect;
export type NewIcpProfile = typeof icpProfiles.$inferInsert;

export type GtmCanvas = typeof gtmCanvas.$inferSelect;
export type NewGtmCanvas = typeof gtmCanvas.$inferInsert;

export type UserProgress = typeof userProgress.$inferSelect;
export type NewUserProgress = typeof userProgress.$inferInsert;

export type Achievement = typeof achievements.$inferSelect;
export type NewAchievement = typeof achievements.$inferInsert;

export type GtmResource = typeof gtmResources.$inferSelect;
export type NewGtmResource = typeof gtmResources.$inferInsert;

export type OnboardingProgress = typeof onboardingProgress.$inferSelect;
export type NewOnboardingProgress = typeof onboardingProgress.$inferInsert;

export type Integration = typeof integrations.$inferSelect;
export type NewIntegration = typeof integrations.$inferInsert;

export type SyncedMetric = typeof syncedMetrics.$inferSelect;
export type NewSyncedMetric = typeof syncedMetrics.$inferInsert;

export type IntegrationWebhook = typeof integrationWebhooks.$inferSelect;
export type NewIntegrationWebhook = typeof integrationWebhooks.$inferInsert;

export type RevenueEvent = typeof revenueEvents.$inferSelect;
export type NewRevenueEvent = typeof revenueEvents.$inferInsert;

export type UserBehaviorEvent = typeof userBehaviorEvents.$inferSelect;
export type NewUserBehaviorEvent = typeof userBehaviorEvents.$inferInsert;

export type CustomerProfile = typeof customerProfiles.$inferSelect;
export type NewCustomerProfile = typeof customerProfiles.$inferInsert;

export type ToolResult = typeof toolResults.$inferSelect;
export type NewToolResult = typeof toolResults.$inferInsert;
