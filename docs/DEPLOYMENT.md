# Deployment Guide

> Complete guide for deploying DevGrowth to Cloudflare with CI/CD.

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Manual Deployment](#manual-deployment)
5. [CI/CD with GitHub Actions](#cicd-with-github-actions)
6. [Database Migrations](#database-migrations)
7. [Monitoring & Observability](#monitoring--observability)
8. [Rollback Procedures](#rollback-procedures)
9. [Production Checklist](#production-checklist)

---

## Overview

DevGrowth is deployed entirely on Cloudflare:

| Component      | Service            | URL                    |
| -------------- | ------------------ | ---------------------- |
| **API Worker** | Cloudflare Workers | `api.devgrowth.app`    |
| **Web App**    | Cloudflare Pages   | `devgrowth.app`        |
| **Database**   | Cloudflare D1      | Edge-replicated        |
| **Storage**    | Cloudflare R2      | `assets.devgrowth.app` |
| **AI**         | Workers AI         | Included               |
| **Queue**      | Cloudflare Queues  | Background jobs        |

### Environment Tiers

| Environment     | Purpose                | URL                                 |
| --------------- | ---------------------- | ----------------------------------- |
| **Development** | Local development      | `localhost:8787` / `localhost:3000` |
| **Staging**     | Pre-production testing | `staging.devgrowth.app`             |
| **Production**  | Live application       | `devgrowth.app`                     |

---

## Prerequisites

### Cloudflare Account Setup

1. **Create Cloudflare Account** at [cloudflare.com](https://cloudflare.com)
2. **Enable Workers Paid Plan** ($5/month) for:
   - Increased CPU limits
   - Workers AI access
   - Queues
3. **Add Custom Domain** (optional but recommended)

### Required Cloudflare Resources

Create these before deployment:

```bash
# D1 Database
wrangler d1 create devgrowth-db-prod

# R2 Bucket
wrangler r2 bucket create devgrowth-assets-prod

# Queue
wrangler queues create devgrowth-ai-queue-prod
```

### Secrets

Set these secrets for production:

```bash
cd apps/worker

# Authentication
wrangler secret put BETTER_AUTH_SECRET

# Stripe
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET

# OAuth (optional)
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put GITHUB_CLIENT_ID
wrangler secret put GITHUB_CLIENT_SECRET
```

---

## Environment Setup

### Production Wrangler Config

Create `apps/worker/wrangler.prod.toml`:

```toml
name = "devgrowth-api"
main = "src/index.ts"
compatibility_date = "2024-12-30"
compatibility_flags = ["nodejs_compat"]

# Production D1
[[d1_databases]]
binding = "DB"
database_name = "devgrowth-db-prod"
database_id = "your-prod-database-id"

# Production Queue
[[queues.producers]]
queue = "devgrowth-ai-queue-prod"
binding = "AI_QUEUE"

[[queues.consumers]]
queue = "devgrowth-ai-queue-prod"
max_batch_size = 10
max_batch_timeout = 30
max_retries = 3
dead_letter_queue = "devgrowth-ai-dlq-prod"

# Production R2
[[r2_buckets]]
binding = "ASSETS"
bucket_name = "devgrowth-assets-prod"

# Workers AI
[ai]
binding = "AI"

# Production vars
[vars]
ENVIRONMENT = "production"
APP_URL = "https://devgrowth.app"

# Custom domain (optional)
routes = [
  { pattern = "api.devgrowth.app", custom_domain = true }
]
```

### Staging Wrangler Config

Create `apps/worker/wrangler.staging.toml`:

```toml
name = "devgrowth-api-staging"
main = "src/index.ts"
compatibility_date = "2024-12-30"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "devgrowth-db-staging"
database_id = "your-staging-database-id"

# ... similar to prod with staging resources

[vars]
ENVIRONMENT = "staging"
APP_URL = "https://staging.devgrowth.app"
```

---

## Manual Deployment

### Deploy API Worker

```bash
cd apps/worker

# Deploy to production
wrangler deploy --config wrangler.prod.toml

# Deploy to staging
wrangler deploy --config wrangler.staging.toml
```

### Deploy Web App

```bash
cd apps/web/web

# Build
pnpm build

# Deploy to Cloudflare Pages
wrangler pages deploy .output/public --project-name devgrowth-web
```

### Apply Database Migrations

```bash
# Generate migrations
pnpm db:generate

# Apply to production
cd apps/worker
wrangler d1 migrations apply devgrowth-db-prod
```

---

## CI/CD with GitHub Actions

### Workflow File

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
  CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "pnpm"

      - run: pnpm install

      - name: Type Check
        run: pnpm typecheck

      - name: Lint
        run: pnpm lint

      - name: Test
        run: pnpm test

  deploy-staging:
    needs: test
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "pnpm"

      - run: pnpm install

      - name: Deploy Worker to Staging
        run: |
          cd apps/worker
          npx wrangler deploy --config wrangler.staging.toml

      - name: Deploy Web to Staging
        run: |
          cd apps/web/web
          pnpm build
          npx wrangler pages deploy .output/public \
            --project-name devgrowth-web-staging \
            --branch ${{ github.head_ref }}

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "pnpm"

      - run: pnpm install

      - name: Run Database Migrations
        run: |
          cd apps/worker
          npx wrangler d1 migrations apply devgrowth-db-prod

      - name: Deploy Worker to Production
        run: |
          cd apps/worker
          npx wrangler deploy --config wrangler.prod.toml

      - name: Deploy Web to Production
        run: |
          cd apps/web/web
          pnpm build
          npx wrangler pages deploy .output/public \
            --project-name devgrowth-web \
            --branch main
```

### Required GitHub Secrets

Set these in GitHub repository settings:

| Secret                  | Description                                                  |
| ----------------------- | ------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`  | Cloudflare API token with Workers, D1, R2, Pages permissions |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID                                   |

### Branch Protection

Configure branch protection for `main`:

1. Require pull request reviews
2. Require status checks (test job)
3. Require branches to be up to date

---

## Database Migrations

### Migration Strategy

1. **Backward Compatible First** — Add new columns as nullable
2. **Deploy Code** — Update application to handle new schema
3. **Migrate Data** — Run data migration if needed
4. **Cleanup** — Remove old columns in future release

### Generate Migration

```bash
# Edit packages/db/src/schema.ts
# Then generate migration
pnpm db:generate
```

### Apply to Production

```bash
# Review migration first
cat packages/db/drizzle/migration.sql

# Apply
cd apps/worker
wrangler d1 migrations apply devgrowth-db-prod
```

### Rollback Migration

D1 doesn't support automatic rollback. Create a reverse migration:

```bash
# Create rollback migration manually
wrangler d1 execute devgrowth-db-prod --command "ALTER TABLE users DROP COLUMN new_column;"
```

---

## Monitoring & Observability

### Cloudflare Dashboard

- **Workers Analytics** — Request counts, errors, latency
- **D1 Metrics** — Query performance, storage usage
- **Queues Metrics** — Job throughput, failures

### Error Tracking (Sentry)

Add Sentry integration:

```typescript
// apps/worker/src/index.ts
import * as Sentry from "@sentry/cloudflare";

Sentry.init({
  dsn: c.env.SENTRY_DSN,
  environment: c.env.ENVIRONMENT,
});
```

### Health Check Endpoint

```typescript
// apps/worker/src/routes/health.ts
app.get("/api/health", async (c) => {
  const dbCheck = await c.env.DB.prepare("SELECT 1").first();

  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: c.env.ENVIRONMENT,
    database: dbCheck ? "connected" : "error",
  });
});
```

### Uptime Monitoring

Use external monitoring (e.g., UptimeRobot, Checkly):

- Monitor `https://api.devgrowth.app/api/health`
- Alert on 5xx errors
- Alert on response time > 1s

---

## Rollback Procedures

### Worker Rollback

Cloudflare keeps previous versions:

```bash
# List deployments
wrangler deployments list

# Rollback to previous version
wrangler rollback
```

### Pages Rollback

Via Cloudflare Dashboard:

1. Go to Pages project
2. Select "Deployments"
3. Click "Rollback to this deployment"

### Database Rollback

For critical issues:

1. **Restore from backup** (if D1 backups enabled)
2. **Manual SQL** to reverse changes
3. **Point-in-time recovery** (Enterprise feature)

---

## Production Checklist

### Before First Deployment

- [ ] Cloudflare account on paid plan
- [ ] D1 database created
- [ ] R2 bucket created
- [ ] Queue created
- [ ] All secrets configured
- [ ] Custom domain configured
- [ ] SSL certificate active

### Pre-Deployment

- [ ] All tests passing
- [ ] Type check passing
- [ ] Lint passing
- [ ] Database migrations reviewed
- [ ] Environment variables verified

### Post-Deployment

- [ ] Health check returning 200
- [ ] Key flows working (auth, create project, etc.)
- [ ] No errors in Cloudflare dashboard
- [ ] No errors in Sentry

### Security Checklist

- [ ] All secrets in environment, not code
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] CSP headers configured
- [ ] OAuth redirect URIs restricted

---

## Troubleshooting

### Deployment Fails

```bash
# Check wrangler logs
wrangler tail

# Verify config
wrangler whoami
wrangler d1 list
```

### 502 Errors After Deploy

Usually a code error. Check:

```bash
# View realtime logs
wrangler tail --format pretty
```

### D1 Connection Issues

```bash
# Verify database exists
wrangler d1 list

# Check database ID matches config
cat wrangler.prod.toml | grep database_id
```

### Queue Not Processing

```bash
# Check queue status
wrangler queues list

# View queue messages
wrangler queues get devgrowth-ai-queue-prod
```

---

## Cost Estimation

### Cloudflare Workers Paid ($5/month base)

| Resource        | Free Tier      | Expected Usage | Cost        |
| --------------- | -------------- | -------------- | ----------- |
| Worker Requests | 100K/day       | ~1M/month      | Included    |
| D1 Rows Read    | 5M/day         | ~10M/month     | Included    |
| D1 Rows Written | 100K/day       | ~500K/month    | Included    |
| R2 Storage      | 10GB           | ~1GB           | Included    |
| Workers AI      | 10K tokens/day | Variable       | Pay-per-use |
| Queues          | 1M/month       | ~100K/month    | Included    |

**Estimated Monthly Cost:** $5-25 depending on AI usage

---

_Last updated: December 2024_
