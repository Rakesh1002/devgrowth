# DevGrowth Documentation

> **DevGrowth** is a GTM (Go-To-Market) Operating System for technical solopreneurs. It provides an IDE-native marketing copilot via MCP (Model Context Protocol) and a web dashboard for strategic planning.

---

## Documentation Structure

### 📚 Technical Documentation (What's Built)

| Document                                | Description                                      |
| --------------------------------------- | ------------------------------------------------ |
| [Getting Started](./GETTING_STARTED.md) | Setup instructions, prerequisites, and first run |
| [Architecture](./ARCHITECTURE.md)       | System design, tech stack, and key decisions     |
| [API Reference](./API.md)               | Complete API endpoint documentation              |
| [Database Schema](./DATABASE.md)        | D1/SQLite schema with Drizzle ORM                |
| [MCP Server](./MCP_SERVER.md)           | IDE integration via Model Context Protocol       |
| [Deployment](./DEPLOYMENT.md)           | CI/CD, Cloudflare deployment, and environments   |

### 📋 Strategy & Roadmap (What's Planned)

Located in `/strategy/`:

| Document                                                        | Description                               |
| --------------------------------------------------------------- | ----------------------------------------- |
| [Product Design](../strategy/PRODUCT_DESIGN.md)                 | UX strategy, user flows, and monetization |
| [Go/No-Go Analysis](../strategy/GO_NOGO_ANALYSIS.md)            | Investment memo and strategic assessment  |
| [Next Steps](../strategy/NEXT_STEPS.md)                         | Action plan and execution roadmap         |
| [Viral Free Tools](../strategy/VIRAL_FREE_TOOLS.md)             | Free tool strategy for acquisition        |
| [Integrations](../strategy/INTEGRATIONS.md)                     | Third-party integration strategy          |
| [Implementation Summary](../strategy/IMPLEMENTATION_SUMMARY.md) | Summary of what was built                 |

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/your-org/devgrowth.git
cd devgrowth
pnpm install

# Start development servers
pnpm dev
```

**Frontend:** http://localhost:3000  
**API:** http://localhost:8787

See [Getting Started](./GETTING_STARTED.md) for full setup instructions.

---

## Project Overview

### What DevGrowth Does

1. **AI-Powered GTM Planning** — Analyzes your product and generates a personalized 30-day launch roadmap
2. **IDE Integration** — MCP server brings GTM tasks directly into Cursor/VS Code
3. **Gamification** — Streaks, XP, and achievements keep you consistent
4. **Free Tools** — Viral acquisition tools (Headline Grader, OG Checker, etc.)
5. **Integration Hub** — Unified metrics from GA4, Stripe, PostHog

### Tech Stack at a Glance

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| **Frontend** | TanStack Start (React + Vite + TanStack Router) |
| **Backend**  | Cloudflare Workers + Hono                       |
| **Database** | Cloudflare D1 (SQLite) + Drizzle ORM            |
| **Auth**     | Better-Auth                                     |
| **AI**       | Cloudflare Workers AI                           |
| **Queue**    | Cloudflare Queues                               |
| **IDE**      | MCP Server (@modelcontextprotocol/sdk)          |

---

## Implementation Status

### ✅ Fully Implemented

- **Core Platform**
  - Web Dashboard with TanStack Start
  - API Layer with Hono on Cloudflare Workers
  - Database Schema (20+ tables with Drizzle ORM)
  - Authentication with Better-Auth

- **GTM Features**
  - 7-step Onboarding Wizard
  - GTM Canvas Editor
  - ICP Wizard with PersonaCard
  - 30-day Launch Roadmap Generator
  - Resource Library

- **Gamification**
  - Streak tracking
  - XP and Levels
  - 16 achievement types
  - Daily task completion

- **Free Tools**
  - Headline Grader ✅
  - OG Tag Checker ✅
  - Reddit Post Generator ✅
  - SEO Checker ✅
  - Blog Writer ✅
  - GTM Plan Generator ✅

- **MCP Server**
  - 26 GTM tools
  - Resource declarations
  - Prompt templates

- **Integration Services**
  - GA4Service (ready)
  - PostHogService (ready)
  - StripeService (ready)

### 🟡 Partially Implemented

- **Integration OAuth Flows** — Scaffolding exists, needs completion
- **Health Score** — UI built, needs real data connections
- **Email Drip Sequences** — Schema ready, logic pending

### ❌ Not Yet Implemented

- **Marketing CI/CD** — Automated weekly audits
- **Social Listening** — Reddit/HN mention alerts
- **Programmatic SEO Engine** — Template-driven pages

---

## Repository Structure

```
devgrowth/
├── apps/
│   ├── web/              # TanStack Start frontend
│   │   └── web/
│   │       ├── src/
│   │       │   ├── components/   # UI components
│   │       │   ├── routes/       # Page routes
│   │       │   ├── hooks/        # Custom React hooks
│   │       │   └── lib/          # Utilities
│   │       └── wrangler.jsonc    # Cloudflare Pages config
│   └── worker/           # Cloudflare Worker API
│       └── src/
│           ├── routes/           # API endpoints
│           ├── consumers/        # Queue consumers
│           ├── middleware/       # Auth, rate limiting
│           └── lib/              # Shared utilities
├── packages/
│   ├── db/               # Shared Drizzle schema
│   ├── mcp-server/       # MCP Server for IDE
│   └── shared/           # Shared Zod schemas
├── docs/                 # Technical documentation (you are here)
├── strategy/             # Strategy & roadmap docs
└── pnpm-workspace.yaml   # Monorepo config
```

---

## Contributing

1. Read the [Architecture](./ARCHITECTURE.md) document
2. Follow the [Getting Started](./GETTING_STARTED.md) guide
3. Check the [API Reference](./API.md) for endpoint details
4. Review [Database Schema](./DATABASE.md) before data changes

---

## License

MIT

---

_Documentation last updated: December 2024_
