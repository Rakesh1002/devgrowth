# API Reference

> Complete documentation of the DevGrowth REST API running on Cloudflare Workers.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Error Handling](#error-handling)
4. [Endpoints](#endpoints)
   - [Projects](#projects)
   - [Content Generation](#content-generation)
   - [Roadmap & Tasks](#roadmap--tasks)
   - [GTM Canvas](#gtm-canvas)
   - [ICP Profiles](#icp-profiles)
   - [Gamification](#gamification)
   - [Analytics](#analytics)
   - [Integrations](#integrations)
   - [Resources](#resources)
   - [Free Tools](#free-tools)

---

## Overview

**Base URL:** `http://localhost:8787` (development) or `https://api.devgrowth.app` (production)

**Content Type:** All requests and responses use `application/json`

**Rate Limits:**
- Authenticated: 1000 requests/hour
- Unauthenticated (tools): 100 requests/hour

---

## Authentication

DevGrowth uses **Better-Auth** with session-based authentication.

### Session Header

```http
Authorization: Bearer <session-token>
```

### OAuth Endpoints

```http
GET /api/auth/signin/github
GET /api/auth/signin/google
GET /api/auth/callback/github
GET /api/auth/callback/google
POST /api/auth/signout
```

### Email/Password

```http
POST /api/auth/signup
POST /api/auth/signin
```

---

## Error Handling

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "error": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Endpoints

### Projects

#### Create Project

```http
POST /api/projects
```

**Request:**
```json
{
  "name": "My SaaS Product",
  "websiteUrl": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "proj_abc123",
    "name": "My SaaS Product",
    "websiteUrl": "https://example.com",
    "createdAt": "2024-12-01T00:00:00Z"
  }
}
```

#### List Projects

```http
GET /api/projects
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "proj_abc123",
      "name": "My SaaS Product",
      "websiteUrl": "https://example.com",
      "createdAt": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Get Project

```http
GET /api/projects/:id
```

#### Update Project

```http
PUT /api/projects/:id
```

**Request:**
```json
{
  "name": "Updated Name",
  "brandVoiceSummary": "Professional, technical, friendly"
}
```

#### Delete Project

```http
DELETE /api/projects/:id
```

---

### Content Generation

#### Queue Generation Job

```http
POST /api/generate
```

**Request:**
```json
{
  "projectId": "proj_abc123",
  "type": "blog_post",
  "prompt": "Write a blog post about developer productivity"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jobId": "gen_xyz789",
    "status": "pending"
  }
}
```

#### Get Generation Status

```http
GET /api/generate/:id
```

**Response (pending):**
```json
{
  "success": true,
  "data": {
    "id": "gen_xyz789",
    "status": "pending",
    "createdAt": "2024-12-01T00:00:00Z"
  }
}
```

**Response (completed):**
```json
{
  "success": true,
  "data": {
    "id": "gen_xyz789",
    "status": "completed",
    "content": "# Developer Productivity\n\n...",
    "modelUsed": "@cf/openai/gpt-oss-120b",
    "completedAt": "2024-12-01T00:00:30Z"
  }
}
```

#### List Generations

```http
GET /api/generate?projectId=proj_abc123
```

---

### Roadmap & Tasks

#### Get Roadmap

```http
GET /api/roadmap/:projectId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "roadmap_123",
    "projectId": "proj_abc123",
    "status": "ready",
    "totalTasks": 30,
    "completedTasks": 12,
    "generatedAt": "2024-12-01T00:00:00Z",
    "tasks": [
      {
        "id": "task_001",
        "day": 1,
        "title": "Set up analytics",
        "description": "Install PostHog or Google Analytics",
        "category": "seo",
        "completed": true,
        "template": "1. Create PostHog account...",
        "resources": ["https://posthog.com/docs"]
      }
    ]
  }
}
```

#### Generate Roadmap

```http
POST /api/roadmap/:projectId/generate
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jobId": "roadmap_gen_123",
    "message": "Roadmap generation started"
  }
}
```

#### Complete Task

```http
PATCH /api/roadmap/tasks/:taskId
```

**Request:**
```json
{
  "completed": true
}
```

#### Get Today's Tasks

```http
GET /api/roadmap/:projectId/today
```

---

### GTM Canvas

#### Get Canvas

```http
GET /api/canvas/:projectId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "canvas_123",
    "projectId": "proj_abc123",
    "targetBeachhead": "Solo developers launching SaaS",
    "icpSummary": "Technical founders, 25-45, building B2B tools",
    "valueProposition": "Save 10 hours/week on marketing tasks",
    "oneOffering": "AI-powered GTM roadmap",
    "oneTrafficSource": "Reddit r/SideProject",
    "oneConversionStrategy": "Free tools with upgrade prompts",
    "keyMetrics": ["Signups", "MRR", "DAU"],
    "status": "complete"
  }
}
```

#### Update Canvas

```http
PUT /api/canvas/:projectId
```

**Request:**
```json
{
  "targetBeachhead": "Updated beachhead",
  "valueProposition": "New value prop"
}
```

#### Create Canvas

```http
POST /api/canvas
```

**Request:**
```json
{
  "projectId": "proj_abc123",
  "targetBeachhead": "Solo developers"
}
```

---

### ICP Profiles

#### Get ICP Profiles

```http
GET /api/icp/:projectId
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "icp_123",
      "projectId": "proj_abc123",
      "name": "Solo Developer Dave",
      "role": "Indie Hacker",
      "companySize": "1",
      "painPoints": ["No time for marketing", "Hates cold outreach"],
      "goals": ["Get first 100 users", "Validate product-market fit"],
      "channels": ["Reddit", "Hacker News", "Twitter"],
      "objections": ["Too expensive", "I can do this myself"],
      "isPrimary": true
    }
  ]
}
```

#### Create ICP Profile

```http
POST /api/icp/:projectId
```

**Request:**
```json
{
  "name": "Startup Sarah",
  "role": "Technical Co-founder",
  "painPoints": ["Overwhelmed by marketing options"],
  "goals": ["Reach $10k MRR"],
  "channels": ["LinkedIn", "Product Hunt"],
  "isPrimary": false
}
```

#### Update ICP Profile

```http
PUT /api/icp/:projectId/:icpId
```

---

### Gamification

#### Get Progress

```http
GET /api/gamification/progress
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentStreak": 12,
    "longestStreak": 18,
    "totalTasksCompleted": 47,
    "level": 4,
    "xp": 2450,
    "xpToNextLevel": 550,
    "achievements": [
      {
        "type": "streak_7",
        "unlockedAt": "2024-12-01T00:00:00Z"
      }
    ]
  }
}
```

#### Record Activity

```http
POST /api/gamification/record-activity
```

**Response:**
```json
{
  "success": true,
  "data": {
    "progress": {
      "currentStreak": 13,
      "xp": 2460
    },
    "newAchievements": []
  }
}
```

#### Award XP

```http
POST /api/gamification/award-xp
```

**Request:**
```json
{
  "xpAmount": 10,
  "reason": "task_complete",
  "projectId": "proj_abc123"
}
```

---

### Analytics

#### Get Analytics Overview

```http
GET /api/analytics?projectId=proj_abc123&period=7d
```

**Response:**
```json
{
  "success": true,
  "data": {
    "visitors": 1250,
    "pageviews": 3400,
    "bounceRate": 0.42,
    "avgSessionDuration": 125,
    "topPages": [
      { "path": "/", "views": 800 },
      { "path": "/pricing", "views": 450 }
    ],
    "topReferrers": [
      { "source": "reddit.com", "visits": 320 },
      { "source": "twitter.com", "visits": 180 }
    ]
  }
}
```

#### Get Top Pages

```http
GET /api/analytics/top-pages?projectId=proj_abc123
```

#### Get Referrers

```http
GET /api/analytics/referrers?projectId=proj_abc123
```

---

### Integrations

#### List Integrations

```http
GET /api/integrations
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "int_123",
      "provider": "stripe",
      "status": "connected",
      "lastSyncAt": "2024-12-01T00:00:00Z"
    },
    {
      "id": "int_456",
      "provider": "posthog",
      "status": "connected",
      "lastSyncAt": "2024-12-01T00:00:00Z"
    }
  ]
}
```

#### Connect Integration

```http
POST /api/integrations/:provider/connect
```

Initiates OAuth flow for supported providers.

#### Disconnect Integration

```http
DELETE /api/integrations/:id
```

#### Trigger Sync

```http
POST /api/integrations/:id/sync
```

#### Get Unified Metrics

```http
GET /api/integrations/metrics?projectId=proj_abc123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "mrr": 4200,
    "visitors": 12400,
    "dau": 847,
    "subscribers": 1247,
    "sources": {
      "stripe": { "mrr": 4200, "customers": 127 },
      "posthog": { "dau": 847, "wau": 2100 },
      "google_analytics": { "visitors": 12400 }
    }
  }
}
```

---

### Resources

#### List Resources

```http
GET /api/resources?category=reddit&funnelStage=awareness&limit=10
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `funnelStage` | string | Filter by funnel stage |
| `search` | string | Search in title/description |
| `limit` | number | Max results (default: 50) |
| `offset` | number | Pagination offset |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "res_123",
      "title": "How to Launch on Reddit",
      "url": "https://example.com/reddit-guide",
      "description": "Complete guide to Reddit marketing",
      "category": "reddit",
      "funnelStage": "awareness",
      "tags": ["reddit", "launch", "community"]
    }
  ]
}
```

---

### Free Tools

These endpoints are publicly accessible without authentication.

#### Headline Grader

```http
POST /tools/headline-grader
```

**Request:**
```json
{
  "headline": "Ship Your SaaS Faster",
  "productType": "saas",
  "targetAudience": "developers"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 72,
    "breakdown": {
      "clarity": 85,
      "valueProposition": 70,
      "specificity": 60,
      "emotionalAppeal": 73
    },
    "issues": [
      "Could be more specific about the benefit"
    ],
    "strengths": [
      "Clear action verb",
      "Addresses a pain point"
    ],
    "alternatives": [
      "Ship Your SaaS 10x Faster with AI",
      "From Idea to Launch in 30 Days",
      "Stop Building, Start Shipping"
    ]
  }
}
```

#### OG Tag Checker

```http
GET /tools/og-checker?url=https://example.com
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "score": 85,
    "tags": {
      "og:title": "Example Site",
      "og:description": "This is an example",
      "og:image": "https://example.com/og.png",
      "og:url": "https://example.com",
      "twitter:card": "summary_large_image"
    },
    "missing": ["og:type"],
    "recommendations": [
      "Add og:type meta tag"
    ],
    "previews": {
      "facebook": "...",
      "twitter": "...",
      "linkedin": "..."
    }
  }
}
```

#### Reddit Post Generator

```http
POST /tools/reddit-post
```

**Request:**
```json
{
  "productName": "DevGrowth",
  "problem": "Developers don't know how to market",
  "solution": "AI-powered GTM roadmap in your IDE",
  "targetSubreddit": "sideproject",
  "productUrl": "https://devgrowth.app"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "[Show-off Saturday] DevGrowth - GTM Copilot for Developers",
    "body": "Hey r/SideProject!\n\nI've been building...",
    "titleAlternatives": [
      "I built a tool that generates marketing plans for developers",
      "Developers: here's how I automate my GTM"
    ],
    "tips": [
      "Post on Saturday morning EST",
      "Engage with every comment"
    ]
  }
}
```

#### SEO Checker

```http
POST /tools/seo-checker
```

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "score": 78,
    "checks": {
      "metaTitle": { "status": "pass", "value": "Example Site" },
      "metaDescription": { "status": "warn", "value": "Too short" },
      "h1": { "status": "pass", "value": "Welcome" },
      "headingStructure": { "status": "pass" },
      "imageAltText": { "status": "fail", "missing": 3 },
      "internalLinks": { "status": "pass", "count": 12 },
      "schemaMarkup": { "status": "fail" }
    },
    "recommendations": [
      "Add alt text to 3 images",
      "Add JSON-LD schema markup"
    ]
  }
}
```

#### Blog Writer

```http
POST /tools/blog-writer
```

**Request:**
```json
{
  "topic": "How to Launch on Product Hunt",
  "targetAudience": "indie hackers",
  "wordCount": "1500",
  "tone": "casual",
  "includeCode": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "The Ultimate Guide to Launching on Product Hunt",
    "metaDescription": "Learn how to prepare and execute...",
    "outline": [
      { "heading": "Introduction", "type": "h2" },
      { "heading": "Before Launch Day", "type": "h2" }
    ],
    "content": "# The Ultimate Guide...",
    "wordCount": 1523,
    "seoScore": 82,
    "imagePrompt": "Minimalist illustration of a rocket..."
  }
}
```

#### GTM Plan Generator

```http
POST /tools/gtm-generator
```

**Request:**
```json
{
  "productUrl": "https://example.com",
  "targetAudience": "developers",
  "launchDate": "2024-02-01"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "productAnalysis": {
      "name": "Example Product",
      "type": "devtool",
      "valueProposition": "..."
    },
    "recommendedChannels": [
      {
        "channel": "reddit",
        "reason": "High developer engagement",
        "priority": 1
      }
    ],
    "roadmap": [
      {
        "day": 1,
        "tasks": [
          { "title": "Set up analytics", "category": "seo" }
        ]
      }
    ],
    "metrics": ["Signups", "Trial starts", "Conversions"],
    "budget": {
      "recommended": 0,
      "breakdown": "Organic-first approach"
    }
  }
}
```

---

## Rate Limiting

Rate limits are applied per IP for unauthenticated requests and per user for authenticated requests.

**Headers returned:**

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704067200
```

**When rate limited:**

```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "code": "RATE_LIMITED",
  "retryAfter": 3600
}
```

---

## Webhooks

### Stripe Webhook

```http
POST /webhooks/stripe
```

Handles Stripe events:
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

### PostHog Webhook

```http
POST /webhooks/posthog
```

Handles PostHog events for behavior tracking sync.

---

_Last updated: December 2024_

