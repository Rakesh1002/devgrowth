# Getting Started

> Complete setup guide for running DevGrowth locally and preparing for deployment.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Database Setup](#database-setup)
5. [Running Locally](#running-locally)
6. [MCP Server Setup](#mcp-server-setup)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

| Software | Minimum Version | Installation |
|----------|-----------------|--------------|
| **Node.js** | 20.x | [nodejs.org](https://nodejs.org/) |
| **pnpm** | 9.x | `npm install -g pnpm` |
| **Wrangler CLI** | 3.x | `npm install -g wrangler` |

### Cloudflare Account

You need a Cloudflare account with the following services enabled:

- **Workers** — Compute runtime
- **D1** — SQLite database
- **R2** — Object storage
- **Queues** — Async job processing
- **Workers AI** — AI inference

Most of these have generous free tiers sufficient for development.

### Verify Installation

```bash
node --version    # Should show v20.x or higher
pnpm --version    # Should show 9.x or higher
wrangler --version # Should show 3.x
```

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/devgrowth.git
cd devgrowth
```

### 2. Install Dependencies

```bash
pnpm install
```

This installs dependencies for all workspaces:
- `apps/web` — Frontend
- `apps/worker` — API
- `packages/db` — Database schema
- `packages/shared` — Shared types
- `packages/mcp-server` — IDE integration

### 3. Authenticate with Cloudflare

```bash
wrangler login
```

This opens a browser window for authentication.

---

## Configuration

### Environment Variables

#### API Worker (`apps/worker/.dev.vars`)

Create this file for local development:

```bash
# Authentication
BETTER_AUTH_SECRET=generate-a-random-32-char-string-here

# Stripe (for payment processing)
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxx

# OAuth Providers (optional)
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxx
GITHUB_CLIENT_ID=Iv1.xxxxxxxxxxxxxxxxxxxx
GITHUB_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxx
```

Generate a secure secret:

```bash
openssl rand -base64 32
```

#### Web App (`apps/web/web/.env`)

```bash
VITE_API_URL=http://localhost:8787
```

### Wrangler Configuration

The default `apps/worker/wrangler.toml` is pre-configured. You'll update the D1 database ID after creation.

---

## Database Setup

### 1. Create D1 Database

```bash
cd apps/worker
wrangler d1 create marketing_hub_db
```

This outputs a database ID. Copy it.

### 2. Update Wrangler Config

Edit `apps/worker/wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "marketing_hub_db"
database_id = "your-database-id-here"  # <-- Paste ID here
```

### 3. Create R2 Bucket

```bash
wrangler r2 bucket create assets
```

### 4. Create Queue

```bash
wrangler queues create ai-job-queue
```

### 5. Generate Database Schema

From the repository root:

```bash
pnpm db:generate
```

This creates migration files from the Drizzle schema.

### 6. Push Schema to D1

For local development:

```bash
cd apps/worker
pnpm db:push
```

For production:

```bash
pnpm db:push:prod
```

### 7. Verify Database

```bash
wrangler d1 execute marketing_hub_db --local --command "SELECT name FROM sqlite_master WHERE type='table';"
```

You should see all tables listed.

---

## Running Locally

### Start Both Servers

From the repository root:

```bash
pnpm dev
```

This starts:
- **Frontend** at http://localhost:3000
- **API Worker** at http://localhost:8787

### Start Individually

```bash
# Frontend only
pnpm dev:web

# API only
pnpm dev:worker
```

### Access the App

1. Open http://localhost:3000
2. Click "Get Started" to begin onboarding
3. The API should auto-connect

### Verify API

```bash
curl http://localhost:8787/api/health
# Should return: {"status":"ok","timestamp":...}
```

---

## MCP Server Setup

The MCP server enables IDE integration with Cursor, VS Code, and other MCP-compatible editors.

### 1. Build the MCP Server

```bash
cd packages/mcp-server
pnpm build
```

### 2. Configure Cursor

Add to your Cursor settings (`~/.cursor/mcp.json` or workspace settings):

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "node",
      "args": ["/path/to/devgrowth/packages/mcp-server/dist/index.js"],
      "env": {
        "DEVGROWTH_API_URL": "http://localhost:8787",
        "DEVGROWTH_API_TOKEN": "your-api-token"
      }
    }
  }
}
```

### 3. Verify MCP Connection

In Cursor, open the command palette and type "MCP". You should see DevGrowth tools available.

### 4. Test a Tool

Ask the AI assistant:
> "Use gtm_help to show available GTM commands"

See [MCP Server Documentation](./MCP_SERVER.md) for full tool reference.

---

## Development Workflow

### Making Changes

1. **Frontend changes** — Edit files in `apps/web/web/src/`
2. **API changes** — Edit files in `apps/worker/src/`
3. **Schema changes** — Edit `packages/db/src/schema.ts`

### After Schema Changes

```bash
pnpm db:generate  # Generate new migrations
cd apps/worker
pnpm db:push      # Apply to local D1
```

### View Database

```bash
pnpm db:studio
```

Opens Drizzle Studio at http://localhost:4983

### Run Type Checking

```bash
pnpm typecheck
```

### Run Linting

```bash
pnpm lint
```

---

## Troubleshooting

### "Database not found" Error

**Cause:** D1 database ID not configured or not pushed.

**Solution:**
```bash
# Check wrangler.toml has correct database_id
wrangler d1 list  # Verify database exists
pnpm db:push      # Push schema
```

### "Workers AI not available" Error

**Cause:** Workers AI not enabled on your Cloudflare account.

**Solution:** Enable Workers AI in Cloudflare dashboard under Workers > AI.

### "Module not found" Errors

**Cause:** Dependencies not installed or workspace links broken.

**Solution:**
```bash
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### CORS Errors in Browser

**Cause:** API URL mismatch or missing CORS headers.

**Solution:** 
- Verify `VITE_API_URL` in `.env` matches running API
- Check API is running on correct port

### MCP Server Not Connecting

**Cause:** Path or environment variables incorrect.

**Solution:**
```bash
# Test MCP server directly
cd packages/mcp-server
node dist/index.js
# Should output: "DevGrowth MCP Server running on stdio"
```

### Queue Jobs Not Processing

**Cause:** Queue consumer not running in dev.

**Solution:** Wrangler runs queue consumers automatically in `wrangler dev`. Check terminal output for queue logs.

---

## Next Steps

1. ✅ Complete the onboarding flow to create your first project
2. ✅ Set up the MCP server for IDE integration
3. ✅ Try the free tools at http://localhost:3000/tools
4. 📚 Read the [Architecture](./ARCHITECTURE.md) document
5. 📚 Review the [API Reference](./API.md)

---

_Last updated: December 2024_

