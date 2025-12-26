# MCP Server Documentation

> Complete guide to the DevGrowth MCP (Model Context Protocol) server for IDE integration.

---

## Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Tools Reference](#tools-reference)
5. [Resources](#resources)
6. [Prompts](#prompts)
7. [Usage Examples](#usage-examples)
8. [Troubleshooting](#troubleshooting)

---

## Overview

The DevGrowth MCP server enables IDE integration with Cursor, VS Code, and other MCP-compatible editors. It provides 26 GTM (Go-To-Market) tools that work directly in your development environment.

### Key Features

- **26 GTM Tools** — Task management, content generation, strategy access
- **Quick Commands** — Fast status checks without leaving your code
- **AI Content Generation** — Reddit posts, tweets, changelogs
- **Gamification** — Streaks, XP, achievements tracked in IDE
- **Resource Access** — Curated marketing resources

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        IDE (Cursor/VS Code)                      │
│                                                                  │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                    AI Assistant                          │   │
│   │                                                          │   │
│   │   "What GTM tasks should I do today?"                    │   │
│   │                    │                                     │   │
│   │                    ▼                                     │   │
│   │   ┌────────────────────────────────────────────────┐    │   │
│   │   │           MCP Server (stdio)                   │    │   │
│   │   │                                                │    │   │
│   │   │   gtm_get_todays_tasks()                       │    │   │
│   │   │           │                                    │    │   │
│   │   │           ▼                                    │    │   │
│   │   │   ┌──────────────────────────────────────┐    │    │   │
│   │   │   │       DevGrowth API                  │    │    │   │
│   │   │   │       (Cloudflare Workers)           │    │    │   │
│   │   │   └──────────────────────────────────────┘    │    │   │
│   │   │                                                │    │   │
│   │   └────────────────────────────────────────────────┘    │   │
│   │                                                          │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Installation

### 1. Build the MCP Server

```bash
cd packages/mcp-server
pnpm install
pnpm build
```

### 2. Verify Build

```bash
node dist/index.js
# Output: "DevGrowth MCP Server running on stdio"
# Press Ctrl+C to exit
```

### 3. Get API Token

You'll need an API token from DevGrowth. Either:

- Use a session token from the web app
- Create an API key in Settings (planned feature)

---

## Configuration

### Cursor

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "node",
      "args": ["/absolute/path/to/devgrowth/packages/mcp-server/dist/index.js"],
      "env": {
        "DEVGROWTH_API_URL": "http://localhost:8787",
        "DEVGROWTH_API_TOKEN": "your-api-token"
      }
    }
  }
}
```

**For production:**

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "node",
      "args": ["/path/to/devgrowth/packages/mcp-server/dist/index.js"],
      "env": {
        "DEVGROWTH_API_URL": "https://api.devgrowth.app",
        "DEVGROWTH_API_TOKEN": "your-production-token"
      }
    }
  }
}
```

### VS Code (with MCP Extension)

Add to `.vscode/settings.json`:

```json
{
  "mcp.servers": {
    "devgrowth": {
      "command": "node",
      "args": ["${workspaceFolder}/packages/mcp-server/dist/index.js"],
      "env": {
        "DEVGROWTH_API_URL": "http://localhost:8787",
        "DEVGROWTH_API_TOKEN": "${env:DEVGROWTH_API_TOKEN}"
      }
    }
  }
}
```

### Environment Variables

| Variable              | Required | Default                 | Description          |
| --------------------- | -------- | ----------------------- | -------------------- |
| `DEVGROWTH_API_URL`   | No       | `http://localhost:8787` | API base URL         |
| `DEVGROWTH_API_TOKEN` | Yes      | —                       | Authentication token |

---

## Tools Reference

### Quick Commands

These are optimized for fast, in-IDE usage.

#### `gtm_quick_status`

Get a one-line status summary.

```
Input: { projectId?: string }
Output: "📅 Day 12 | ✅ 0/3 tasks | 🔥 12 day streak | ⭐ Level 4"
```

#### `gtm_what_next`

Get AI-powered recommendation for next task.

```
Input: { projectId: string, availableTime?: number }
Output: { recommendation: Task, reason: string, quickAction: string }
```

#### `gtm_quick_generate`

Fast content generation for copy/paste.

```
Input: {
  projectId: string,
  type: "tweet" | "changelog" | "reddit_title" | "linkedin_post" | "email_subject",
  context?: string
}
Output: { type: string, content: string, characterCount: number }
```

#### `gtm_help`

Get help on available commands.

```
Input: { topic?: "getting-started" | "tasks" | "content" | "strategy" | "gamification" | "all" }
Output: { help: string }
```

---

### Task Management

#### `gtm_get_progress`

Get overall GTM progress.

```
Input: { projectId: string }
Output: {
  roadmap: { status, totalTasks, completedTasks, progressPercent },
  gamification: { level, xp, streak, tasksCompleted }
}
```

#### `gtm_list_tasks`

List tasks from roadmap with optional filters.

```
Input: {
  projectId: string,
  day?: number,          // 1-30
  category?: string,     // reddit, producthunt, seo, etc.
  completed?: boolean
}
Output: { tasks: Task[], count: number }
```

#### `gtm_get_todays_tasks`

Get today's tasks based on roadmap day.

```
Input: { projectId: string }
Output: { currentDay: number, tasks: Task[], pendingCount: number }
```

#### `gtm_complete_task`

Mark a task as complete and earn XP.

```
Input: { taskId: string, projectId: string }
Output: { success: true, message: "Task completed! +10 XP earned." }
```

---

### Content Generation

#### `gtm_generate_reddit_post`

Generate a Reddit post with title and body.

```
Input: {
  productName: string,
  problem: string,
  solution: string,
  targetSubreddit: "sideproject" | "indiehackers" | "entrepreneur" | "startups" | "SaaS" | "webdev",
  productUrl?: string
}
Output: {
  title: string,
  body: string,
  titleAlternatives: string[],
  tips: string[]
}
```

#### `gtm_generate_tweet`

Generate a tweet or thread.

```
Input: {
  projectId: string,
  topic: string,
  context?: string,
  style?: "casual" | "professional" | "build-in-public" | "announcement"
}
Output: { jobId: string, message: string }
```

#### `gtm_generate_changelog`

Generate a changelog entry from code changes.

```
Input: {
  changes: string,
  version?: string,
  projectName: string
}
Output: {
  changelog: string,
  tweetVersion: string
}
```

#### `gtm_grade_headline`

Grade and improve a headline.

```
Input: {
  headline: string,
  productType?: "saas" | "mobile_app" | "devtool" | "marketplace" | "other",
  targetAudience?: string
}
Output: {
  score: number,
  breakdown: { clarity, valueProposition, specificity, emotionalAppeal },
  issues: string[],
  strengths: string[],
  alternatives: string[]
}
```

---

### Strategy & Canvas

#### `gtm_get_canvas`

Get your GTM Canvas.

```
Input: { projectId: string }
Output: {
  targetBeachhead: string,
  icpSummary: string,
  valueProposition: string,
  oneOffering: string,
  oneTrafficSource: string,
  oneConversionStrategy: string,
  keyMetrics: string[],
  status: "draft" | "complete"
}
```

#### `gtm_update_canvas`

Update a canvas section.

```
Input: {
  projectId: string,
  field: "targetBeachhead" | "icpSummary" | "valueProposition" | "oneOffering" | "oneTrafficSource" | "oneConversionStrategy",
  value: string
}
Output: { success: true, updated: { [field]: value } }
```

#### `gtm_get_icp`

Get your Ideal Customer Profile.

```
Input: { projectId: string }
Output: {
  name: string,
  role: string,
  painPoints: string[],
  goals: string[],
  channels: string[],
  objections: string[]
}
```

---

### Resources

#### `gtm_get_resources`

Get curated marketing resources.

```
Input: {
  category?: "reddit" | "producthunt" | "seo" | "email" | "content" | "social" | "community" | "pricing" | "landing_pages",
  funnelStage?: "awareness" | "interest" | "decision" | "action",
  search?: string
}
Output: { resources: Resource[] }
```

---

### Automation Triggers

#### `gtm_on_commit`

Process a git commit and suggest marketing actions.

```
Input: {
  projectId: string,
  commitMessage: string,
  filesChanged?: string[]
}
Output: {
  commit: string,
  suggestions: string[],
  streakUpdated: true
}
```

Example suggestions:

- New feature → "Announce on Twitter/X"
- Bug fix → "Thank users who reported"
- Launch commit → "Check PH checklist"

#### `gtm_analyze_readme`

Analyze README for marketing effectiveness.

```
Input: {
  content: string,
  productType?: "b2b_saas" | "b2c_app" | "devtool" | "oss" | "mobile"
}
Output: {
  score: number,
  maxScore: 100,
  feedback: string[],
  missing: string[]
}
```

#### `gtm_check_og_tags`

Check Open Graph tags for a URL.

```
Input: { url: string }
Output: {
  url: string,
  score: number,
  tags: { [key]: string },
  missing: string[],
  recommendations: string[]
}
```

---

### Gamification

#### `gtm_get_streak`

Get streak, XP, and achievements.

```
Input: {}
Output: {
  streak: number,
  longestStreak: number,
  level: number,
  xp: number,
  tasksCompleted: number,
  achievements: Achievement[]
}
```

#### `gtm_record_activity`

Record daily activity to maintain streak.

```
Input: {}
Output: {
  streak: number,
  message: string,
  newAchievements: string[]
}
```

---

### Projects

#### `gtm_list_projects`

List all projects.

```
Input: {}
Output: { projects: { id, name, websiteUrl }[] }
```

#### `gtm_create_project`

Create a new project.

```
Input: { name: string, websiteUrl?: string }
Output: { success: true, project: Project, message: string }
```

---

## Resources

The MCP server exposes these resources:

| URI                      | Name           | Description            |
| ------------------------ | -------------- | ---------------------- |
| `devgrowth://gtm-canvas` | GTM Canvas     | Your strategy canvas   |
| `devgrowth://roadmap`    | Launch Roadmap | 30-day roadmap         |
| `devgrowth://icp`        | ICP Profile    | Ideal Customer Profile |

Access via MCP resource reading (depends on client support).

---

## Prompts

Pre-built prompts for common workflows:

### `gtm_daily_standup`

Get a daily GTM standup.

```
Arguments: { projectId: string }
```

Runs:

1. `gtm_get_todays_tasks`
2. `gtm_get_streak`
3. `gtm_get_progress`
4. Summarizes what to focus on

### `gtm_launch_checklist`

Pre-launch checklist.

```
Arguments: { launchPlatform: "producthunt" | "reddit" | "hackernews" }
```

Runs:

1. `gtm_get_resources` for platform
2. `gtm_check_og_tags`
3. Generate launch post
4. Provide checklist

### `gtm_content_ideas`

Generate content ideas based on ICP.

```
Arguments: { projectId: string, contentType: "blog" | "tweet" | "reddit" | "video" }
```

Runs:

1. `gtm_get_icp`
2. `gtm_get_canvas`
3. Generate targeted content ideas

---

## Usage Examples

### Morning Routine

```
You: "What's my GTM status?"

AI: [calls gtm_quick_status]
    "📅 Day 12 | ✅ 0/3 tasks | 🔥 12 day streak | ⭐ Level 4"

You: "What should I work on?"

AI: [calls gtm_what_next]
    "Your next priority: Post launch update on r/SideProject
     This is today's task for Day 12. You have 15 minutes available.
     Run gtm_quick_generate type=reddit_title to get started."
```

### Content Generation

```
You: "Generate a tweet about the new dark mode feature"

AI: [calls gtm_quick_generate with type="tweet", context="dark mode feature"]
    "🚀 Just shipped a new update to MyApp!

     Working on making it even better for you.

     What feature would you love to see next? 👇

     #buildinpublic #indiehackers"

     Character count: 167
```

### After Committing Code

```
You: "I just committed: feat: add payment flow"

AI: [calls gtm_on_commit with commitMessage="feat: add payment flow"]
    "Commit analyzed! Suggestions:
     📢 New feature detected! Consider announcing on Twitter/X.
     📝 Generate a changelog entry for this update."
```

### Strategy Review

```
You: "Show me my GTM canvas"

AI: [calls gtm_get_canvas]
    "GTM Canvas for MyApp:

     🎯 Target Beachhead: Solo developers launching SaaS
     👤 ICP: Technical founders, 25-45, building B2B tools
     💡 Value Proposition: Save 10 hours/week on marketing
     📦 One Offering: AI-powered GTM roadmap
     📈 One Traffic Source: Reddit r/SideProject
     🎯 Conversion Strategy: Free tools with upgrade prompts"
```

---

## Troubleshooting

### "Connection refused" Error

**Cause:** API not running or wrong URL.

**Solution:**

```bash
# Check API is running
curl http://localhost:8787/api/health

# Verify DEVGROWTH_API_URL in config
```

### "Unauthorized" Error

**Cause:** Missing or invalid API token.

**Solution:**

1. Get a valid session token from DevGrowth web app
2. Update `DEVGROWTH_API_TOKEN` in MCP config
3. Restart IDE

### Tools Not Appearing

**Cause:** MCP server not loaded.

**Solution:**

1. Check MCP config path is correct
2. Restart IDE
3. Check for errors in IDE's MCP output panel

### Server Crashes on Start

**Cause:** Build issues or missing dependencies.

**Solution:**

```bash
cd packages/mcp-server
rm -rf dist node_modules
pnpm install
pnpm build
node dist/index.js  # Test manually
```

### Slow Responses

**Cause:** AI generation or API latency.

**Solution:**

- Use quick commands (`gtm_quick_status`) for fast checks
- AI generation is async; check back for results

---

## Development

### Running in Development

```bash
cd packages/mcp-server

# Build and watch
pnpm dev

# Test manually
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
```

### Adding a New Tool

1. Add tool definition to `TOOLS` array:

```typescript
{
  name: "gtm_new_tool",
  description: "Description of what this tool does",
  inputSchema: {
    type: "object" as const,
    properties: {
      param1: { type: "string", description: "..." }
    },
    required: ["param1"]
  }
}
```

2. Add handler in `handleToolCall`:

```typescript
case "gtm_new_tool": {
  const { param1 } = args as { param1: string };
  // Implementation
  return JSON.stringify({ result: "..." });
}
```

3. Rebuild: `pnpm build`

---

_Last updated: December 2024_
