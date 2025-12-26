# DevGrowth MCP Server

> **GTM Copilot for your IDE** — Run marketing tasks without leaving your code editor.

The DevGrowth MCP (Model Context Protocol) server integrates Go-To-Market automation directly into Cursor, VS Code, and other MCP-compatible IDEs. Check tasks, generate content, track streaks, and ship marketing alongside your code.

## ⚡ Quick Start

### 1. Install

```bash
npm install -g @devgrowth/mcp-server
# or
pnpm add -g @devgrowth/mcp-server
```

### 2. Configure Cursor

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "devgrowth-mcp",
      "env": {
        "DEVGROWTH_API_URL": "https://api.devgrowth.app",
        "DEVGROWTH_API_TOKEN": "your-api-token"
      }
    }
  }
}
```

Get your API token from the [DevGrowth Dashboard](https://devgrowth.app/settings) → API Keys.

### 3. Restart Cursor

After saving `mcp.json`, restart Cursor to load the MCP server.

---

## 🎯 Daily Workflow

Here's the recommended workflow for technical solopreneurs:

### Morning: Quick Status Check

```
> gtm_quick_status

📅 Day 12 | ✅ 0/3 tasks | 🔥 12 day streak | ⭐ Level 4
```

### During Coding: Get Recommendations

```
> gtm_what_next

{
  "recommendation": {
    "title": "Post launch update on r/SideProject",
    "category": "reddit",
    "estimatedMinutes": 15
  },
  "reason": "This is today's priority task for Day 12."
}
```

### Generate Content Quickly

```
> gtm_quick_generate type=tweet context="just shipped dark mode"

🚀 Just shipped a new update to MyApp!

just shipped dark mode

What feature would you love to see next? 👇

#buildinpublic #indiehackers
```

### After Commits: Marketing Suggestions

```
> gtm_on_commit commitMessage="feat: add stripe integration"

{
  "suggestions": [
    "📢 New feature detected! Consider announcing on Twitter/X.",
    "📝 Generate a changelog entry for this update."
  ]
}
```

### End of Day: Track Progress

```
> gtm_record_activity

Streak: 13 days 🔥 | New achievements: streak_14 🏆
```

---

## 🛠️ Available Commands

### Quick Commands (IDE-Optimized)

| Command              | Description                                         |
| -------------------- | --------------------------------------------------- |
| `gtm_quick_status`   | One-line status of your GTM progress                |
| `gtm_what_next`      | AI recommendation for what to do next               |
| `gtm_quick_generate` | Generate content instantly (tweet, changelog, etc.) |
| `gtm_help`           | Get help on available commands                      |

### Task Management

| Command                | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `gtm_get_todays_tasks` | List today's marketing tasks                   |
| `gtm_list_tasks`       | List all tasks (filter by day/category/status) |
| `gtm_complete_task`    | Mark a task complete (+10 XP)                  |
| `gtm_get_progress`     | Full progress report with roadmap stats        |

### Content Generation

| Command                    | Description                        |
| -------------------------- | ---------------------------------- |
| `gtm_generate_reddit_post` | Full Reddit post with story format |
| `gtm_generate_tweet`       | Tweet or thread for Twitter/X      |
| `gtm_generate_changelog`   | Release notes from code changes    |
| `gtm_grade_headline`       | Score and improve headlines        |

### Strategy & Planning

| Command             | Description                                     |
| ------------------- | ----------------------------------------------- |
| `gtm_get_canvas`    | View your GTM Canvas (beachhead, ICP, channels) |
| `gtm_update_canvas` | Update a section of your strategy               |
| `gtm_get_icp`       | View your Ideal Customer Profile                |
| `gtm_get_resources` | Get curated marketing resources                 |

### Automation & Analysis

| Command              | Description                                  |
| -------------------- | -------------------------------------------- |
| `gtm_on_commit`      | Process commit and suggest marketing actions |
| `gtm_analyze_readme` | Analyze README for marketing improvements    |
| `gtm_check_og_tags`  | Validate Open Graph meta tags                |

### Gamification

| Command               | Description                           |
| --------------------- | ------------------------------------- |
| `gtm_get_streak`      | Check streak, XP, level, achievements |
| `gtm_record_activity` | Log daily activity (maintains streak) |

### Projects

| Command              | Description            |
| -------------------- | ---------------------- |
| `gtm_list_projects`  | List all your projects |
| `gtm_create_project` | Create a new project   |

---

## 📖 Command Examples

### Generate a Reddit Post

```
> gtm_generate_reddit_post
  productName="MyApp"
  problem="Solopreneurs struggle to track marketing tasks"
  solution="AI-powered GTM roadmap that lives in your IDE"
  targetSubreddit="sideproject"
```

### Grade a Headline

```
> gtm_grade_headline
  headline="The Best Project Management Tool"
  productType="saas"
  targetAudience="developers"

{
  "score": 42,
  "feedback": "Too generic. Add specificity and benefits.",
  "suggestions": [
    "Ship Projects 2x Faster (Without the Chaos)",
    "Project Management That Actually Feels Like Coding"
  ]
}
```

### Get Marketing Resources

```
> gtm_get_resources category="reddit" funnelStage="awareness"

{
  "resources": [
    {
      "title": "How to launch on r/SideProject",
      "url": "https://...",
      "description": "Complete guide to Reddit launches"
    }
  ]
}
```

### Analyze Your README

```
> gtm_analyze_readme content="# MyApp\n\nA simple tool."

{
  "score": 35,
  "missing": ["Features section", "Getting Started", "Demo link"],
  "feedback": ["README is quite short. Consider adding more detail."]
}
```

---

## 🎮 Gamification

DevGrowth includes gamification to keep you motivated:

- **🔥 Streaks**: Log activity daily to maintain your streak
- **⭐ XP**: Earn XP by completing tasks
- **📈 Levels**: Level up as you accumulate XP
- **🏆 Achievements**: Unlock badges for milestones

### XP Rewards

| Action             | XP   |
| ------------------ | ---- |
| Complete a task    | +10  |
| Daily streak bonus | +5   |
| Unlock achievement | +50  |
| Complete week      | +100 |

### Achievement Types

- `first_task` - Complete your first marketing task
- `streak_7` - 7-day marketing streak
- `streak_14` - 14-day marketing streak
- `streak_30` - 30-day marketing streak
- `reddit_warrior` - Complete all Reddit tasks
- `product_hunt_ready` - Complete all PH prep tasks
- `roadmap_complete` - Finish your 30-day roadmap

---

## 🔧 Configuration

### Environment Variables

| Variable              | Description                   | Default                 |
| --------------------- | ----------------------------- | ----------------------- |
| `DEVGROWTH_API_URL`   | API server URL                | `http://localhost:8787` |
| `DEVGROWTH_API_TOKEN` | Your API authentication token | (required)              |

### Using with Local Development

For local development against the DevGrowth worker:

```json
{
  "mcpServers": {
    "devgrowth": {
      "command": "npx",
      "args": [
        "ts-node",
        "/path/to/devgrowth/packages/mcp-server/src/index.ts"
      ],
      "env": {
        "DEVGROWTH_API_URL": "http://localhost:8787",
        "DEVGROWTH_API_TOKEN": "dev-token"
      }
    }
  }
}
```

---

## 📚 Prompts

The MCP server includes pre-built prompts for common workflows:

### Daily Standup

```
Use prompt: gtm_daily_standup projectId="your-project-id"
```

This runs:

1. Gets today's tasks
2. Checks your streak
3. Gets overall progress
4. Summarizes what to focus on

### Launch Checklist

```
Use prompt: gtm_launch_checklist launchPlatform="producthunt"
```

This creates a comprehensive pre-launch checklist for your chosen platform.

### Content Ideas

```
Use prompt: gtm_content_ideas projectId="your-project-id" contentType="blog"
```

Generates content ideas based on your ICP and strategy.

---

## 🚀 Best Practices

1. **Start your day with `gtm_quick_status`** - Quick context on where you are
2. **Run `gtm_on_commit` after shipping features** - Get marketing suggestions automatically
3. **Use `gtm_what_next` when you have spare time** - AI picks the highest-impact task
4. **Maintain your streak** - Consistency beats intensity for marketing
5. **Check resources before unfamiliar tasks** - `gtm_get_resources` has curated guides

---

## 🆘 Troubleshooting

### "Unknown tool" error

Make sure you're using the exact command name (e.g., `gtm_quick_status` not `quick_status`).

### "API error: 401"

Your API token is invalid or expired. Generate a new one from the dashboard.

### Server not loading in Cursor

1. Check `mcp.json` syntax is valid JSON
2. Ensure the command path is correct
3. Restart Cursor completely
4. Check Cursor's developer console for errors

### Commands timing out

The DevGrowth API may be slow on first request (cold start). Try again after a few seconds.

---

## 📝 License

MIT © DevGrowth

---

Built with ❤️ for solopreneurs who ship.
