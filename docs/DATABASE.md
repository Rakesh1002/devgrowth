# Database Schema

> Complete documentation of the DevGrowth D1 database schema using Drizzle ORM.

---

## Table of Contents

1. [Overview](#overview)
2. [Core Tables](#core-tables)
3. [GTM Feature Tables](#gtm-feature-tables)
4. [Gamification Tables](#gamification-tables)
5. [Integration Tables](#integration-tables)
6. [Authentication Tables](#authentication-tables)
7. [Relationships](#relationships)
8. [Migrations](#migrations)

---

## Overview

### Technology Stack

| Component | Technology |
|-----------|------------|
| **Database** | Cloudflare D1 (SQLite) |
| **ORM** | Drizzle ORM |
| **Schema Location** | `packages/db/src/schema.ts` |
| **Config** | `packages/db/drizzle.config.ts` |

### Conventions

- **IDs**: Text (UUID or nanoid)
- **Timestamps**: Integer (Unix epoch) for SQLite compatibility
- **JSON Fields**: Stored as TEXT, parsed in application
- **Booleans**: INTEGER with mode "boolean" (0/1)

---

## Core Tables

### `users`

Core user profile and subscription information.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | User ID |
| `email` | TEXT UNIQUE | Email address |
| `name` | TEXT | Display name |
| `tier` | TEXT | `free` or `pro` |
| `credits` | INTEGER | AI generation credits |
| `stripeCustomerId` | TEXT | Stripe customer ID |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

```typescript
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  tier: text("tier", { enum: ["free", "pro"] }).notNull().default("free"),
  credits: integer("credits").notNull().default(100),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});
```

### `projects`

Marketing projects owned by users.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Project ID |
| `userId` | TEXT FK | Owner user ID |
| `name` | TEXT | Project name |
| `brandVoiceSummary` | TEXT | Brand voice description |
| `websiteUrl` | TEXT | Product website URL |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

**Indexes:** `projects_user_id_idx`

### `generations`

AI-generated content records.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Generation ID |
| `projectId` | TEXT FK | Parent project |
| `type` | TEXT | `blog_post`, `tweet`, `strategy` |
| `status` | TEXT | `pending`, `completed`, `failed` |
| `prompt` | TEXT | Input prompt |
| `content` | TEXT | Generated content |
| `modelUsed` | TEXT | AI model identifier |
| `createdAt` | INTEGER | Creation timestamp |
| `completedAt` | INTEGER | Completion timestamp |

**Indexes:** `generations_project_id_idx`, `generations_status_idx`

### `analyticsEvents`

Page views and custom analytics events.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Event ID |
| `projectId` | TEXT FK | Parent project |
| `eventName` | TEXT | Event name |
| `visitorId` | TEXT | Anonymous visitor ID |
| `path` | TEXT | Page path |
| `referrer` | TEXT | Traffic source |
| `userAgent` | TEXT | Browser user agent |
| `country` | TEXT | Visitor country |
| `createdAt` | INTEGER | Event timestamp |

**Indexes:** `analytics_events_project_id_idx`, `analytics_events_created_at_idx`

---

## GTM Feature Tables

### `productAnalysis`

URL analysis results from onboarding.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Analysis ID |
| `projectId` | TEXT FK | Parent project |
| `url` | TEXT | Analyzed URL |
| `status` | TEXT | `pending`, `completed`, `failed` |
| `techStack` | TEXT | JSON array of technologies |
| `productType` | TEXT | Product category enum |
| `targetAudience` | TEXT | AI-inferred audience |
| `valueProposition` | TEXT | Extracted value prop |
| `competitors` | TEXT | JSON array of competitors |
| `pageTitle` | TEXT | Page title |
| `metaDescription` | TEXT | Meta description |
| `headings` | TEXT | JSON array of headings |
| `createdAt` | INTEGER | Creation timestamp |
| `completedAt` | INTEGER | Completion timestamp |

**Product Types:**
- `b2b_saas`
- `b2c_app`
- `devtool`
- `mobile`
- `oss`
- `marketplace`
- `other`

### `launchRoadmaps`

30-day launch roadmap metadata.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Roadmap ID |
| `projectId` | TEXT FK | Parent project |
| `status` | TEXT | `generating`, `ready`, `failed` |
| `totalTasks` | INTEGER | Total task count |
| `completedTasks` | INTEGER | Completed count |
| `generatedAt` | INTEGER | Generation timestamp |
| `lastActivityAt` | INTEGER | Last task activity |

### `roadmapTasks`

Individual tasks in a launch roadmap.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Task ID |
| `roadmapId` | TEXT FK | Parent roadmap |
| `day` | INTEGER | Day number (1-30) |
| `title` | TEXT | Task title |
| `description` | TEXT | Task description |
| `category` | TEXT | Task category enum |
| `funnelStage` | TEXT | Marketing funnel stage |
| `template` | TEXT | Copy-paste template |
| `resources` | TEXT | JSON array of links |
| `completed` | INTEGER | Completion status |
| `completedAt` | INTEGER | Completion timestamp |
| `sortOrder` | INTEGER | Display order |

**Categories:**
- `reddit`
- `producthunt`
- `seo`
- `email`
- `content`
- `social`
- `community`
- `other`

**Funnel Stages:**
- `awareness`
- `interest`
- `decision`
- `action`

### `icpProfiles`

Ideal Customer Profile personas.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | ICP ID |
| `projectId` | TEXT FK | Parent project |
| `name` | TEXT | Persona name |
| `role` | TEXT | Job role |
| `companySize` | TEXT | Company size range |
| `painPoints` | TEXT | JSON array |
| `goals` | TEXT | JSON array |
| `channels` | TEXT | JSON array of channels |
| `objections` | TEXT | JSON array |
| `demographics` | TEXT | JSON object |
| `psychographics` | TEXT | JSON object |
| `isPrimary` | INTEGER | Primary persona flag |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `gtmCanvas`

Strategic GTM canvas (Rule of One framework).

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Canvas ID |
| `projectId` | TEXT FK | Parent project |
| `targetBeachhead` | TEXT | One specific market |
| `icpSummary` | TEXT | Single ICP summary |
| `valueProposition` | TEXT | Core problem solved |
| `oneOffering` | TEXT | Primary product/feature |
| `oneTrafficSource` | TEXT | Primary channel |
| `oneConversionStrategy` | TEXT | Primary conversion mechanism |
| `keyMetrics` | TEXT | JSON array of metrics |
| `competitiveAdvantage` | TEXT | Differentiator |
| `pricingStrategy` | TEXT | Pricing approach |
| `launchTimeline` | TEXT | Timeline notes |
| `status` | TEXT | `draft` or `complete` |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `gtmResources`

Curated marketing resources knowledge base.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Resource ID |
| `title` | TEXT | Resource title |
| `url` | TEXT | Resource URL |
| `description` | TEXT | Description |
| `category` | TEXT | Category enum |
| `funnelStage` | TEXT | Funnel stage |
| `productTypes` | TEXT | JSON array |
| `tags` | TEXT | JSON array of tags |
| `source` | TEXT | `resources_1`, `resources_2`, `manual` |
| `sortOrder` | INTEGER | Display order |
| `createdAt` | INTEGER | Creation timestamp |

### `onboardingProgress`

User onboarding wizard progress.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Progress ID |
| `userId` | TEXT FK | User ID |
| `projectId` | TEXT FK | Associated project |
| `currentStep` | INTEGER | Current step (1-7) |
| `completedSteps` | TEXT | JSON array |
| `productAnalysisComplete` | INTEGER | Step completion flag |
| `icpComplete` | INTEGER | Step completion flag |
| `channelSelectionComplete` | INTEGER | Step completion flag |
| `canvasComplete` | INTEGER | Step completion flag |
| `roadmapGenerated` | INTEGER | Step completion flag |
| `channelQuizAnswers` | TEXT | JSON object |
| `recommendedChannel` | TEXT | AI-recommended channel |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

---

## Gamification Tables

### `userProgress`

User XP, level, and streak tracking.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Progress ID |
| `userId` | TEXT FK UNIQUE | User ID |
| `currentStreak` | INTEGER | Current streak days |
| `longestStreak` | INTEGER | Best streak ever |
| `totalTasksCompleted` | INTEGER | Lifetime tasks |
| `level` | INTEGER | Current level |
| `xp` | INTEGER | Total XP earned |
| `lastActivityAt` | INTEGER | Last activity timestamp |
| `createdAt` | INTEGER | Creation timestamp |

**Level Thresholds:**
- Level 1: 0 XP
- Level 2: 100 XP
- Level 3: 250 XP
- Level 4: 500 XP
- Level 5: 1000 XP

### `achievements`

Unlocked achievement records.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Achievement ID |
| `userId` | TEXT FK | User ID |
| `achievementType` | TEXT | Achievement type enum |
| `unlockedAt` | INTEGER | Unlock timestamp |

**Achievement Types:**
- `first_task` - First marketing task
- `first_week` - Completed first week
- `reddit_warrior` - All Reddit tasks
- `seo_master` - All SEO tasks
- `content_creator` - Content milestones
- `email_expert` - Email milestones
- `product_hunt_ready` - PH prep complete
- `social_butterfly` - Social tasks
- `community_builder` - Community tasks
- `streak_7` - 7-day streak
- `streak_14` - 14-day streak
- `streak_30` - 30-day streak
- `level_5` - Reached level 5
- `level_10` - Reached level 10
- `canvas_complete` - Canvas finished
- `roadmap_complete` - 30-day roadmap done

---

## Integration Tables

### `integrations`

OAuth connections to third-party services.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Integration ID |
| `userId` | TEXT FK | User ID |
| `projectId` | TEXT FK | Project ID |
| `provider` | TEXT | Provider enum (19 options) |
| `status` | TEXT | `connected`, `disconnected`, `error`, `pending` |
| `accessToken` | TEXT | Encrypted access token |
| `refreshToken` | TEXT | Encrypted refresh token |
| `tokenExpiresAt` | INTEGER | Token expiration |
| `externalAccountId` | TEXT | Provider account ID |
| `externalProjectId` | TEXT | Provider project ID |
| `syncEnabled` | INTEGER | Sync enabled flag |
| `lastSyncAt` | INTEGER | Last sync timestamp |
| `syncFrequency` | TEXT | `realtime`, `hourly`, `daily`, `weekly` |
| `metadata` | TEXT | JSON provider settings |
| `errorMessage` | TEXT | Last error message |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

**Providers:**
- Analytics: `google_analytics`, `plausible`, `posthog`
- Payments: `stripe`, `gumroad`, `lemonsqueezy`, `paddle`
- Email: `mailchimp`, `convertkit`, `beehiiv`, `resend`
- Social: `twitter`, `linkedin`
- Dev: `github`
- Support: `crisp`, `intercom`
- Productivity: `notion`, `slack`, `discord`

### `syncedMetrics`

Aggregated metrics from integrations.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Metric ID |
| `projectId` | TEXT FK | Project ID |
| `integrationId` | TEXT FK | Source integration |
| `metricType` | TEXT | Metric type enum (30+ types) |
| `value` | TEXT | Metric value (flexible) |
| `valueType` | TEXT | `number`, `currency`, `percentage`, `duration`, `json` |
| `currency` | TEXT | ISO currency code |
| `period` | TEXT | Time period |
| `periodStart` | INTEGER | Period start timestamp |
| `periodEnd` | INTEGER | Period end timestamp |
| `previousValue` | TEXT | Previous period value |
| `changePercent` | TEXT | Change percentage |
| `trend` | TEXT | `up`, `down`, `stable` |
| `metadata` | TEXT | JSON additional context |
| `createdAt` | INTEGER | Creation timestamp |

### `revenueEvents`

Normalized revenue data from payment providers.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Event ID |
| `projectId` | TEXT FK | Project ID |
| `integrationId` | TEXT FK | Source integration |
| `eventType` | TEXT | Event type enum |
| `customerId` | TEXT | Internal customer ID |
| `externalCustomerId` | TEXT | Provider customer ID |
| `customerEmail` | TEXT | Customer email |
| `amount` | INTEGER | Amount in cents |
| `currency` | TEXT | ISO currency code |
| `isRecurring` | INTEGER | Recurring flag |
| `interval` | TEXT | `month`, `year`, `week`, `one_time` |
| `planName` | TEXT | Plan name |
| `planId` | TEXT | Plan identifier |
| `utmSource` | TEXT | UTM source |
| `utmMedium` | TEXT | UTM medium |
| `utmCampaign` | TEXT | UTM campaign |
| `referrer` | TEXT | Original referrer |
| `metadata` | TEXT | JSON additional data |
| `externalEventId` | TEXT | Provider event ID |
| `occurredAt` | INTEGER | Event timestamp |
| `createdAt` | INTEGER | Creation timestamp |

### `customerProfiles`

Unified customer view (CDP).

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Profile ID |
| `projectId` | TEXT FK | Project ID |
| `email` | TEXT | Customer email |
| `name` | TEXT | Customer name |
| `externalIds` | TEXT | JSON map of provider IDs |
| `status` | TEXT | Lifecycle status |
| `firstSeenAt` | INTEGER | First seen timestamp |
| `convertedAt` | INTEGER | Conversion timestamp |
| `churnedAt` | INTEGER | Churn timestamp |
| `lifetimeValue` | INTEGER | LTV in cents |
| `currentMrr` | INTEGER | Current MRR in cents |
| `currency` | TEXT | ISO currency code |
| `totalPayments` | INTEGER | Payment count |
| `totalSessions` | INTEGER | Session count |
| `lastActiveAt` | INTEGER | Last activity |
| `acquisitionSource` | TEXT | UTM source |
| `acquisitionMedium` | TEXT | UTM medium |
| `acquisitionCampaign` | TEXT | UTM campaign |
| `segments` | TEXT | JSON array |
| `tags` | TEXT | JSON array |
| `metadata` | TEXT | JSON additional data |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `toolResults`

Free tool results for sharing.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Short shareable ID |
| `toolType` | TEXT | Tool type enum |
| `input` | TEXT | JSON input data |
| `result` | TEXT | JSON result data |
| `userId` | TEXT FK | Optional user ID |
| `ipHash` | TEXT | Hashed IP for rate limiting |
| `userAgent` | TEXT | Browser user agent |
| `viewCount` | INTEGER | View count |
| `createdAt` | INTEGER | Creation timestamp |
| `expiresAt` | INTEGER | Auto-delete timestamp |

---

## Authentication Tables

### `authUser`

Better-Auth user storage.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | User ID |
| `name` | TEXT | Display name |
| `email` | TEXT UNIQUE | Email address |
| `emailVerified` | INTEGER | Verification status |
| `image` | TEXT | Profile image URL |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `authSession`

Session management.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Session ID |
| `userId` | TEXT FK | User ID |
| `token` | TEXT UNIQUE | Session token |
| `expiresAt` | INTEGER | Expiration timestamp |
| `ipAddress` | TEXT | Client IP |
| `userAgent` | TEXT | Browser user agent |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `authAccount`

OAuth provider accounts.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Account ID |
| `userId` | TEXT FK | User ID |
| `accountId` | TEXT | Provider account ID |
| `providerId` | TEXT | Provider identifier |
| `accessToken` | TEXT | OAuth access token |
| `refreshToken` | TEXT | OAuth refresh token |
| `accessTokenExpiresAt` | INTEGER | Token expiration |
| `refreshTokenExpiresAt` | INTEGER | Refresh expiration |
| `scope` | TEXT | OAuth scopes |
| `idToken` | TEXT | ID token |
| `password` | TEXT | Hashed password |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

### `authVerification`

Email verification tokens.

| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT PK | Verification ID |
| `identifier` | TEXT | Email or identifier |
| `value` | TEXT | Verification token |
| `expiresAt` | INTEGER | Expiration timestamp |
| `createdAt` | INTEGER | Creation timestamp |
| `updatedAt` | INTEGER | Last update timestamp |

---

## Relationships

```
users
├── projects (1:many)
│   ├── generations (1:many)
│   ├── analyticsEvents (1:many)
│   ├── productAnalysis (1:1)
│   ├── launchRoadmaps (1:1)
│   │   └── roadmapTasks (1:many)
│   ├── icpProfiles (1:many)
│   ├── gtmCanvas (1:1)
│   ├── integrations (1:many)
│   │   ├── syncedMetrics (1:many)
│   │   ├── integrationWebhooks (1:many)
│   │   ├── revenueEvents (1:many)
│   │   └── userBehaviorEvents (1:many)
│   └── customerProfiles (1:many)
├── userProgress (1:1)
├── achievements (1:many)
└── onboardingProgress (1:1)

authUser
├── authSession (1:many)
└── authAccount (1:many)
```

---

## Migrations

### Generate Migration

After editing `packages/db/src/schema.ts`:

```bash
pnpm db:generate
```

This creates migration files in `packages/db/drizzle/`.

### Apply Migration (Local)

```bash
cd apps/worker
pnpm db:push
```

### Apply Migration (Production)

```bash
cd apps/worker
pnpm db:push:prod
```

### View Database

```bash
pnpm db:studio
```

Opens Drizzle Studio at http://localhost:4983

### Manual SQL Execution

```bash
wrangler d1 execute marketing_hub_db --local --command "SELECT * FROM users LIMIT 5;"
```

---

_Last updated: December 2024_

