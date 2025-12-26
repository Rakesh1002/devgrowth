# Architecture & Key Decisions

> This document outlines the system architecture, technology choices, and key architectural decisions made for DevGrowth.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Tech Stack](#tech-stack)
3. [Architectural Decisions](#architectural-decisions)
4. [Module Structure](#module-structure)
5. [Data Flow](#data-flow)
6. [AI Strategy](#ai-strategy)
7. [Security](#security)

---

## System Overview

DevGrowth is built as a **monorepo** with three main applications:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          DevGrowth Platform                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐      │
│   │   Web App       │   │   API Worker    │   │   MCP Server    │      │
│   │   (TanStack)    │   │   (Hono)        │   │   (stdio)       │      │
│   │                 │   │                 │   │                 │      │
│   │ • Dashboard     │   │ • REST API      │   │ • 26 GTM tools  │      │
│   │ • Onboarding    │   │ • Auth          │   │ • IDE commands  │      │
│   │ • Tools UI      │   │ • AI Gen        │   │ • Prompts       │      │
│   │ • Canvas        │   │ • Webhooks      │   │                 │      │
│   └────────┬────────┘   └────────┬────────┘   └────────┬────────┘      │
│            │                     │                     │                │
│            └──────────┬──────────┴──────────┬──────────┘                │
│                       │                     │                           │
│              ┌────────▼────────┐   ┌────────▼────────┐                  │
│              │   Cloudflare    │   │   Cloudflare    │                  │
│              │   D1 (SQLite)   │   │   Workers AI    │                  │
│              └─────────────────┘   └─────────────────┘                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend: TanStack Start

| Choice              | Rationale                                             |
| ------------------- | ----------------------------------------------------- |
| **TanStack Start**  | Full-stack React with file-based routing, SSR support |
| **TanStack Router** | Type-safe routing with automatic code splitting       |
| **TanStack Query**  | Server state management with caching                  |
| **Tailwind CSS**    | Utility-first CSS for rapid UI development            |
| **shadcn/ui**       | Copy-paste component library (not a dependency)       |

**Why not Next.js?**

- TanStack Start is framework-agnostic and runs on Cloudflare Workers
- Better alignment with Cloudflare edge deployment model
- More control over rendering behavior

### Backend: Cloudflare Workers + Hono

| Choice                 | Rationale                                      |
| ---------------------- | ---------------------------------------------- |
| **Cloudflare Workers** | Edge-first, scale-to-zero, global distribution |
| **Hono**               | Lightweight, Web Standards-based, type-safe    |
| **Drizzle ORM**        | Type-safe SQL, works with D1, lightweight      |
| **Zod**                | Runtime validation with TypeScript inference   |

**Why not Express/Fastify?**

- Not compatible with Cloudflare Workers runtime
- Hono is designed for edge environments

**Why not Prisma?**

- Too large for Workers bundle size limit (~1MB)
- Drizzle is ~10x smaller and D1-native

### Database: Cloudflare D1

| Choice                     | Rationale                                        |
| -------------------------- | ------------------------------------------------ |
| **D1 (SQLite)**            | Serverless, edge-replicated, included in Workers |
| **Drizzle ORM**            | Type-safe queries, migrations, lightweight       |
| **Timestamps as integers** | Better SQLite compatibility (Unix epoch)         |

**Why not PostgreSQL/MySQL?**

- D1 is included in Cloudflare Workers pricing
- No connection pooling complexity
- Edge-replicated for low latency

### AI: Cloudflare Workers AI

| Model                                          | Use Case                                |
| ---------------------------------------------- | --------------------------------------- |
| `@cf/openai/gpt-oss-120b`                      | Creative content (blogs, tweets, posts) |
| `@cf/deepseek-ai/deepseek-r1-distill-qwen-32b` | Strategy, reasoning, analysis           |

**Why two models?**

- GPT-OSS for creative, brand-aligned content
- DeepSeek R1 for structured reasoning (roadmaps, analysis)

### Authentication: Better-Auth

| Choice             | Rationale                                   |
| ------------------ | ------------------------------------------- |
| **Better-Auth**    | Modern, edge-compatible, multiple providers |
| **OAuth**          | GitHub, Google for developer users          |
| **Email/Password** | Fallback for all users                      |

**Why not Lucia/Auth.js?**

- Better-Auth designed for edge runtimes
- Built-in D1 adapter

---

## Architectural Decisions

### ADR-001: Monorepo Structure

**Decision:** Use pnpm workspaces with shared packages.

**Context:** Need to share types, schemas, and database definitions between frontend, backend, and MCP server.

**Consequences:**

- ✅ Single version of truth for types
- ✅ Atomic changes across packages
- ✅ Simplified CI/CD
- ❌ Slightly more complex initial setup

### ADR-002: Edge-First Architecture

**Decision:** All compute runs on Cloudflare Workers at the edge.

**Context:** Target users are global developers who expect low latency.

**Consequences:**

- ✅ Sub-50ms response times globally
- ✅ Scale-to-zero (no fixed costs)
- ✅ No cold start issues (V8 isolates)
- ❌ No Node.js APIs (fs, child_process)
- ❌ Bundle size limits (~1MB)

### ADR-003: Async AI Processing via Queues

**Decision:** Offload AI generation to Cloudflare Queues.

**Context:** AI inference can take 5-30 seconds, exceeding Worker CPU limits.

**Consequences:**

- ✅ No timeout issues
- ✅ Automatic retries on failure
- ✅ Rate limit handling
- ❌ Slightly more complex polling for results

```typescript
// Pattern: Queue-based AI generation
// 1. API receives request, creates pending record, enqueues job
// 2. Queue consumer processes with AI
// 3. Frontend polls for completion
```

### ADR-004: IDE-First via MCP

**Decision:** Primary interaction happens in the IDE via MCP, not web dashboard.

**Context:** Target users (developers) live in their IDE. Context-switching kills productivity.

**Consequences:**

- ✅ Unique positioning vs competitors
- ✅ Higher engagement (in-workflow)
- ✅ Natural fit for developers
- ❌ MCP adoption still early
- ❌ Need fallback web experience

### ADR-005: Gamification for Retention

**Decision:** Implement streaks, XP, levels, and achievements.

**Context:** Marketing is a habit, not an event. Need to encourage consistency.

**Consequences:**

- ✅ Daily active usage incentive
- ✅ Visible progress tracking
- ✅ Fun, developer-friendly UX
- ❌ Could feel gimmicky if overdone

### ADR-006: Free Tools for Acquisition

**Decision:** Build standalone free tools that drive organic traffic.

**Context:** CAC for developer products is high. Need organic acquisition.

**Consequences:**

- ✅ SEO traffic from tool searches
- ✅ Viral sharing (scores/grades)
- ✅ Demonstrates value before signup
- ❌ Engineering investment upfront

---

## Module Structure

### Web App (`apps/web/web/src/`)

```
src/
├── components/
│   ├── dashboard/       # Dashboard widgets
│   │   ├── GTMHealthScore.tsx
│   │   ├── TodaysTasks.tsx
│   │   ├── StreakWidget.tsx
│   │   └── QuickCommandBar.tsx
│   ├── onboarding/      # 7-step wizard
│   ├── canvas/          # GTM Canvas editor
│   ├── icp/             # ICP builder
│   ├── gamification/    # XP, streaks, achievements
│   ├── integrations/    # Third-party connections
│   └── ui/              # Base UI components
├── routes/
│   ├── __root.tsx       # Root layout
│   ├── index.tsx        # Landing page
│   ├── dashboard.tsx    # Main dashboard
│   ├── onboarding.tsx   # Onboarding flow
│   ├── canvas.$projectId.tsx
│   ├── roadmap.$projectId.tsx
│   └── tools/           # Free tools pages
├── hooks/
│   ├── useGTMSync.ts    # Shared state sync
│   └── useAudioRecorder.ts
└── lib/
    ├── api-client.ts    # Typed API client
    └── utils.ts
```

### API Worker (`apps/worker/src/`)

```
src/
├── index.ts             # Entry point (fetch + queue handlers)
├── routes/
│   ├── projects.ts      # Project CRUD
│   ├── generate.ts      # AI generation
│   ├── analytics.ts     # Analytics queries
│   ├── analyze.ts       # Product analysis
│   ├── roadmap.ts       # Launch roadmap
│   ├── canvas.ts        # GTM Canvas
│   ├── icp.ts           # ICP profiles
│   ├── gamification.ts  # XP, streaks
│   ├── integrations.ts  # Third-party OAuth
│   ├── health-score.ts  # GTM health checks
│   ├── resources.ts     # Curated content
│   └── tools/           # Free tool endpoints
│       ├── headline-grader.ts
│       ├── og-checker.ts
│       ├── reddit-post.ts
│       ├── seo-checker.ts
│       ├── blog-writer.ts
│       └── gtm-generator.ts
├── consumers/
│   ├── ai-worker.ts     # AI job processor
│   └── integration-sync.ts
├── middleware/
│   ├── auth.ts          # Authentication
│   └── rate-limit.ts    # Rate limiting
└── lib/
    ├── db.ts            # Drizzle instance
    ├── auth.ts          # Better-Auth setup
    └── integrations/    # Third-party services
        ├── ga4-service.ts
        ├── posthog-service.ts
        └── stripe-service.ts
```

### MCP Server (`packages/mcp-server/src/`)

```
src/
└── index.ts             # Single-file MCP server
    ├── TOOLS[]          # 26 tool definitions
    ├── handleToolCall() # Tool execution
    ├── PROMPTS[]        # Prompt templates
    └── Server setup     # stdio transport
```

---

## Data Flow

### Content Generation Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Worker    │────▶│   Queue     │────▶│  AI Worker  │
│  (Web/MCP)  │     │   API       │     │             │     │  Consumer   │
└─────────────┘     └──────┬──────┘     └─────────────┘     └──────┬──────┘
                           │                                        │
                           │ 1. Create pending                      │
                           │    generation record                   │
                           ▼                                        ▼
                    ┌─────────────┐                          ┌─────────────┐
                    │     D1      │◀─────────────────────────│  Workers AI │
                    │  Database   │    3. Update with result │             │
                    └──────┬──────┘                          └─────────────┘
                           │
                           │ 2. Poll for status
                           ▼
                    ┌─────────────┐
                    │   Client    │
                    │  (display)  │
                    └─────────────┘
```

### Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│ Better-Auth │────▶│   OAuth     │
│             │     │  Middleware │     │  Provider   │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                           ▼                    │
                    ┌─────────────┐             │
                    │     D1      │◀────────────┘
                    │  (sessions) │   Store tokens
                    └─────────────┘
```

---

## AI Strategy

### Model Selection

```typescript
// Creative content
const CREATIVE_MODEL = "@cf/openai/gpt-oss-120b";

// Reasoning & strategy
const REASONING_MODEL = "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b";

// Usage pattern
async function generateContent(type: ContentType) {
  if (type === "strategy" || type === "analysis") {
    return env.AI.run(REASONING_MODEL, { ... });
  }
  return env.AI.run(CREATIVE_MODEL, { ... });
}
```

### Prompt Engineering

```typescript
// System prompts stored per content type
const SYSTEM_PROMPTS = {
  reddit: `You are an expert at writing authentic Reddit posts...`,
  tweet: `You are a Twitter growth expert...`,
  headline: `You are a conversion copywriting expert...`,
};
```

### Cost Optimization

1. **Caching** — Cache common generations
2. **Model selection** — Use cheaper models for simple tasks
3. **Batching** — Combine related prompts
4. **Truncation** — Limit context window usage

---

## Security

### Authentication

- **Sessions** stored in D1 with secure tokens
- **CSRF protection** via SameSite cookies
- **OAuth** state parameter validation

### API Security

- **Zod validation** on all inputs
- **Rate limiting** per IP/user
- **CORS** restricted to allowed origins

### Data Protection

- **Encrypted tokens** for OAuth (planned)
- **GDPR-compliant** data deletion
- **No PII in logs**

### Secrets Management

```bash
# Secrets set via Wrangler CLI
wrangler secret put BETTER_AUTH_SECRET
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET
```

---

## Performance Considerations

### Edge Deployment

- All compute at edge (~50ms global latency)
- D1 edge-replicated for read performance
- No cold starts (V8 isolates)

### Bundle Size

- Worker bundle < 1MB
- Drizzle instead of Prisma
- Tree-shaking aggressive

### Caching

- TanStack Query for client cache
- KV for session cache (planned)
- R2 for static assets

---

_Last updated: December 2024_
