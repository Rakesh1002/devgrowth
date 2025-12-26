# DevGrowth

> **GTM Operating System for Technical Solopreneurs**
>
> An AI-powered marketing platform that lives in your IDE via MCP (Model Context Protocol).

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![TanStack](https://img.shields.io/badge/TanStack-Start-FF4154?logo=react)](https://tanstack.com/start)

---

## What is DevGrowth?

DevGrowth is a **GTM (Go-To-Market) Operating System** designed for developers who hate marketing. It provides:

- 🤖 **AI-Powered GTM Planning** — Analyzes your product and generates a personalized 30-day launch roadmap
- 💻 **IDE Integration** — MCP server brings marketing tasks directly into Cursor/VS Code
- 🎮 **Gamification** — Streaks, XP, and achievements keep you consistent
- 🛠️ **Free Tools** — Viral acquisition tools (Headline Grader, OG Checker, SEO Checker)
- 📊 **Integration Hub** — Unified metrics from GA4, Stripe, PostHog

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/Rakesh1002/devgrowth.git
cd devgrowth
pnpm install

# Set up database
wrangler d1 create marketing_hub_db
# Update apps/worker/wrangler.toml with database_id
pnpm db:generate && cd apps/worker && pnpm db:push

# Start development
pnpm dev
```

**Frontend:** http://localhost:3000  
**API:** http://localhost:8787

See [Getting Started Guide](docs/GETTING_STARTED.md) for full setup instructions.

---

## Documentation

### 📚 Technical Documentation

| Document                                   | Description                                |
| ------------------------------------------ | ------------------------------------------ |
| [Getting Started](docs/GETTING_STARTED.md) | Setup, prerequisites, first run            |
| [Architecture](docs/ARCHITECTURE.md)       | System design, tech stack, key decisions   |
| [API Reference](docs/API.md)               | Complete endpoint documentation            |
| [Database Schema](docs/DATABASE.md)        | D1/SQLite schema with Drizzle ORM          |
| [MCP Server](docs/MCP_SERVER.md)           | IDE integration via Model Context Protocol |
| [Deployment](docs/DEPLOYMENT.md)           | CI/CD, Cloudflare deployment               |

### 📋 Strategy & Roadmap

| Document                                          | Description                           |
| ------------------------------------------------- | ------------------------------------- |
| [Product Design](strategy/PRODUCT_DESIGN.md)      | UX strategy, user flows, monetization |
| [Go/No-Go Analysis](strategy/GO_NOGO_ANALYSIS.md) | Strategic assessment                  |
| [Next Steps](strategy/NEXT_STEPS.md)              | Action plan and execution roadmap     |
| [Viral Free Tools](strategy/VIRAL_FREE_TOOLS.md)  | Free tool acquisition strategy        |
| [Integrations](strategy/INTEGRATIONS.md)          | Third-party integration strategy      |

---

## Tech Stack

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

## Project Structure

```
devgrowth/
├── apps/
│   ├── web/              # TanStack Start frontend
│   │   └── web/
│   │       ├── src/
│   │       │   ├── components/   # UI components
│   │       │   ├── routes/       # Page routes
│   │       │   ├── hooks/        # Custom hooks
│   │       │   └── lib/          # Utilities
│   │       └── wrangler.jsonc
│   └── worker/           # Cloudflare Worker API
│       └── src/
│           ├── routes/           # API endpoints
│           ├── consumers/        # Queue consumers
│           ├── middleware/       # Auth, rate limiting
│           └── lib/              # Services
├── packages/
│   ├── db/               # Shared Drizzle schema
│   ├── mcp-server/       # MCP Server for IDE
│   └── shared/           # Shared Zod schemas
├── docs/                 # Technical documentation
├── strategy/             # Strategy & roadmap docs
└── pnpm-workspace.yaml
```

---

## Features

### ✅ Implemented

**Core Platform**

- Web Dashboard with TanStack Start
- API Layer (Hono on Cloudflare Workers)
- Database Schema (20+ tables)
- Authentication (Better-Auth)

**GTM Features**

- 7-step Onboarding Wizard
- GTM Canvas Editor
- ICP Builder
- 30-day Launch Roadmap
- Resource Library

**Gamification**

- Streak tracking
- XP and Levels
- 16 achievement types

**Free Tools**

- Headline Grader
- OG Tag Checker
- Reddit Post Generator
- SEO Checker
- Blog Writer
- GTM Plan Generator

**MCP Server**

- 26 GTM tools
- Resource declarations
- Prompt templates

**Integration Services**

- GA4Service
- PostHogService
- StripeService

### 🟡 In Progress

- Integration OAuth flows
- Health Score with real data
- Email drip sequences

### ❌ Planned

- Marketing CI/CD
- Social listening
- Programmatic SEO engine

---

## Development

### Commands

```bash
# Development
pnpm dev              # Start all servers
pnpm dev:web          # Frontend only
pnpm dev:worker       # API only

# Database
pnpm db:generate      # Generate migrations
pnpm db:studio        # Open Drizzle Studio

# Quality
pnpm typecheck        # Type checking
pnpm lint             # Linting

# Deployment
pnpm build            # Build all
```

### MCP Server

```bash
cd packages/mcp-server
pnpm build
```

Configure in Cursor (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "node",
      "args": ["/path/to/devgrowth/packages/mcp-server/dist/index.js"],
      "env": {
        "DEVGROWTH_API_URL": "http://localhost:8787",
        "DEVGROWTH_API_TOKEN": "your-token"
      }
    }
  }
}
```

---

## Deployment

Deploy to Cloudflare:

```bash
# API Worker
cd apps/worker
wrangler deploy

# Web (Cloudflare Pages)
cd apps/web/web
pnpm build
wrangler pages deploy .output/public
```

See [Deployment Guide](docs/DEPLOYMENT.md) for CI/CD setup.

---

## Contributing

1. Read the [Architecture](docs/ARCHITECTURE.md) document
2. Follow the [Getting Started](docs/GETTING_STARTED.md) guide
3. Check [API Reference](docs/API.md) for endpoint details
4. Submit a PR with tests

---

## License

MIT © DevGrowth

---

_Built for solopreneurs who ship._
