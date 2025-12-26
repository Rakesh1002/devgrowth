# DevGrowth Deployment Guide

## 🚀 Quick Deploy Checklist

### Prerequisites
- [Cloudflare account](https://dash.cloudflare.com)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) installed and authenticated
- Domain configured in Cloudflare (e.g., `devgrowth.app`)

---

## 📋 Step 1: Configure Cloudflare Resources

### Create D1 Database
```bash
# Create the database
wrangler d1 create marketing_hub_db

# Note the database_id from output and update wrangler.toml
```

### Create Queue
```bash
# Create the AI job queue
wrangler queues create ai-job-queue

# Create dead letter queue for failed jobs
wrangler queues create ai-job-dlq
```

### Create R2 Bucket
```bash
# Create assets bucket
wrangler r2 bucket create assets
```

---

## 🔑 Step 2: Configure Secrets

Run these commands to set up secrets for the worker:

```bash
cd apps/worker

# Core authentication secret
wrangler secret put BETTER_AUTH_SECRET
# Enter a strong 32+ character random string

# Stripe integration
wrangler secret put STRIPE_SECRET_KEY
# Enter your Stripe secret key (sk_live_... or sk_test_...)

wrangler secret put STRIPE_WEBHOOK_SECRET
# Enter your Stripe webhook secret (whsec_...)

# OAuth - Google
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET

# OAuth - GitHub  
wrangler secret put GITHUB_CLIENT_ID
wrangler secret put GITHUB_CLIENT_SECRET

# OAuth - Twitter/X
wrangler secret put TWITTER_CLIENT_ID
wrangler secret put TWITTER_CLIENT_SECRET
```

---

## 🏗️ Step 3: Update Configuration Files

### Update Worker wrangler.toml
In `apps/worker/wrangler.toml`, replace:
```toml
database_id = "your-database-id-here"
```
With the actual database ID from Step 1.

### Update Web wrangler.jsonc (Optional)
The web app is pre-configured. Update `APP_URL` and `API_URL` if using different domains.

---

## 🚀 Step 4: Deploy

### Deploy API Worker
```bash
cd apps/worker
pnpm run deploy
# Or for production: wrangler deploy --env production
```

### Deploy Web App
```bash
cd apps/web/web
pnpm run build
wrangler deploy
```

---

## 🌐 Step 5: Configure DNS

In Cloudflare Dashboard:
1. Add an `A` record for your root domain
2. Add a `CNAME` for `api.devgrowth.app` → your worker

Or use Workers Routes in the dashboard.

---

## ✅ Step 6: Verify Deployment

### Health Checks
- **Landing Page**: https://devgrowth.app
- **API Health**: https://api.devgrowth.app/api/health
- **Guides**: https://devgrowth.app/guides
- **Free Tools**: https://devgrowth.app/tools

### Test Critical Flows
1. [ ] Landing page loads with animations
2. [ ] Newsletter signup works
3. [ ] Free tools work (Headline Grader, SEO Audit)
4. [ ] Guides render with images
5. [ ] OAuth flows work (if configured)

---

## 🔧 Environment Variables Reference

### Worker (apps/worker)

| Variable | Description | Required |
|----------|-------------|----------|
| `BETTER_AUTH_SECRET` | Auth encryption secret | ✅ |
| `STRIPE_SECRET_KEY` | Stripe API key | ✅ |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook verification | ✅ |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | ⚪ |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | ⚪ |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | ⚪ |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | ⚪ |
| `TWITTER_CLIENT_ID` | Twitter OAuth client ID | ⚪ |
| `TWITTER_CLIENT_SECRET` | Twitter OAuth client secret | ⚪ |

### Web (apps/web/web)

| Variable | Description | Default |
|----------|-------------|---------|
| `ENVIRONMENT` | Environment name | production |
| `APP_URL` | Frontend URL | https://devgrowth.app |
| `API_URL` | API URL | https://api.devgrowth.app |

---

## 📊 Post-Deploy Setup

### 1. Set Up Stripe Webhook
1. Go to [Stripe Dashboard > Webhooks](https://dashboard.stripe.com/webhooks)
2. Add endpoint: `https://api.devgrowth.app/api/webhooks/stripe`
3. Select events: `checkout.session.completed`, `customer.subscription.*`
4. Copy webhook secret and set via `wrangler secret put STRIPE_WEBHOOK_SECRET`

### 2. Configure OAuth Callbacks
Update OAuth app settings with production URLs:
- **Google**: `https://api.devgrowth.app/api/integrations/callback/ga4`
- **GitHub**: `https://api.devgrowth.app/api/integrations/callback/github`
- **Twitter**: `https://api.devgrowth.app/api/integrations/callback/twitter`

### 3. Run Database Migrations
```bash
cd apps/worker
wrangler d1 migrations apply marketing_hub_db --env production
```

---

## 🆘 Troubleshooting

### Common Issues

**Build fails with TypeScript errors**
```bash
pnpm install
pnpm run build --force
```

**Wrangler auth issues**
```bash
wrangler login
wrangler whoami
```

**Database not found**
- Ensure database_id matches in wrangler.toml
- Check database exists: `wrangler d1 list`

**Worker not responding**
- Check logs: `wrangler tail`
- Verify secrets are set: `wrangler secret list`

---

## 📁 Project Structure

```
devgrowth/
├── apps/
│   ├── worker/           # Cloudflare Worker API
│   │   ├── src/
│   │   │   ├── api/      # Hono API routes
│   │   │   ├── consumers/ # Queue consumers
│   │   │   └── lib/      # Shared utilities
│   │   └── wrangler.toml
│   │
│   └── web/web/          # TanStack Start frontend
│       ├── src/
│       │   ├── components/
│       │   ├── routes/   # File-based routing
│       │   └── data/     # Static content (guides, comparisons)
│       └── wrangler.jsonc
│
├── packages/
│   ├── db/              # Drizzle ORM schema
│   └── shared/          # Shared types/schemas
│
└── strategy/            # Product/marketing docs
```

---

## 🎉 You're Live!

Once deployed, you should see:
- Beautiful Dracula-themed landing page
- Working newsletter signup
- SEO-optimized marketing guides
- Free AI-powered tools
- Comparison pages for programmatic SEO

**Next Steps:**
1. Set up analytics (PostHog, GA4)
2. Launch on Twitter/X with free tools
3. Submit to Product Hunt
4. Monitor error rates and performance
