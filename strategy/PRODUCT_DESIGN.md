# DevGrowth Product Design & UX Strategy

## Executive Summary

DevGrowth is a **GTM Operating System** for technical solopreneurs that integrates seamlessly into their existing development workflow. Unlike traditional marketing courses or dashboards, DevGrowth meets developers where they are—in their IDE—while providing a strategic command center via the web.

---

## Target Persona: "The Technical Solopreneur"

### Demographics

- **Role:** Solo founder, indie hacker, or technical co-founder
- **Stage:** Pre-launch to $10k MRR
- **Capital:** Self-funded, typically <$5,000 starting capital
- **Skills:** Strong engineering, weak marketing/distribution

### Psychographics

- Views marketing as "fuzzy" and uncomfortable
- Prefers deterministic systems with measurable outcomes
- Experiences context-switching fatigue between coding and marketing
- Values efficiency and automation over learning for learning's sake
- Willing to pay for tools that save time, not courses that teach theory

### Pain Points

1. **Analysis Paralysis:** Overwhelmed by marketing options
2. **Inconsistent Execution:** Starts strong, then drops off
3. **No Feedback Loop:** Doesn't know if efforts are working
4. **Context Switching:** Loses flow when switching to marketing tasks

---

## Core Design Principles

### 1. "Infrastructure, Not Information"

- We sell tools that **execute**, not courses that teach
- Every piece of content leads to an **action**
- The platform does the work; the user approves

### 2. "Compiler Feedback for Marketing"

- Instant, binary feedback: ✅ Good / ❌ Needs Fix
- Health scores that mirror CI/CD status checks
- Warnings that become actionable tasks

### 3. "Meet Them Where They Are"

- Primary interface: IDE (via MCP)
- Secondary interface: Web dashboard (for planning)
- 80% of daily use happens without leaving the code editor

### 4. "Progress Over Perfection"

- Gamification drives consistency
- Small daily wins > sporadic big efforts
- Streaks and XP make marketing feel achievable

---

## The Two-Mode Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DEVGROWTH ECOSYSTEM                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────────────┐    ┌─────────────────────────┐           │
│   │   IDE MODE (MCP)        │    │   WEB MODE (Dashboard)  │           │
│   │   "The Daily Driver"    │    │   "The Command Center"  │           │
│   ├─────────────────────────┤    ├─────────────────────────┤           │
│   │                         │    │                         │           │
│   │ • Quick task check-off  │    │ • Full GTM Canvas       │           │
│   │ • AI content generation │    │ • Analytics overview    │           │
│   │ • Commit-triggered tips │    │ • Roadmap timeline      │           │
│   │ • "What's next?" query  │    │ • ICP management        │           │
│   │ • Streak maintenance    │    │ • Resource library      │           │
│   │                         │    │ • Settings & billing    │           │
│   │ TARGET: 80% of use      │    │ TARGET: 20% of use      │           │
│   │ FREQUENCY: Multiple/day │    │ FREQUENCY: Weekly       │           │
│   │                         │    │                         │           │
│   └───────────┬─────────────┘    └───────────┬─────────────┘           │
│               │                              │                          │
│               └──────────────┬───────────────┘                          │
│                              │                                          │
│                    ┌─────────▼─────────┐                                │
│                    │   SHARED STATE    │                                │
│                    │   (API + D1 DB)   │                                │
│                    │                   │                                │
│                    │ • Task progress   │                                │
│                    │ • XP & streaks    │                                │
│                    │ • Generated content│                               │
│                    │ • Canvas & ICP    │                                │
│                    └───────────────────┘                                │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## User Journey Flow

### Phase 1: Discovery (Free Tools)

```
User searches "check og tags" → Finds OG Checker tool → Uses for free
                                                      ↓
                          "Want more tools? Create free account"
```

### Phase 2: Onboarding (5-Minute Setup)

```
Sign up → Enter product URL → AI analyzes product
                                    ↓
                            Answer 5 questions about ICP
                                    ↓
                            Channel quiz (3 questions)
                                    ↓
                    AI generates personalized 30-day roadmap
                                    ↓
                    "Install MCP in Cursor to get started"
```

### Phase 3: Daily Execution (The Core Loop)

```
┌──────────────────────────────────────────────────────────────────┐
│                     THE DAILY GTM LOOP                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  MORNING (IDE)                                                   │
│  ──────────────                                                  │
│  Developer opens Cursor → Types "gtm today"                      │
│  → Sees: "3 tasks for today | Streak: 12 days 🔥"               │
│  → Task 1: Post Reddit update (template ready)                   │
│  → [Generate] → [Copy] → [Mark Done] → +10 XP                    │
│                                                                  │
│  DURING CODING                                                   │
│  ─────────────                                                   │
│  Commits "feat: add payment flow"                                │
│  → MCP suggests: "New feature! Draft a tweet?"                   │
│  → [Yes] → AI generates tweet → [Copy] → Posted                  │
│                                                                  │
│  END OF DAY (Optional Web Check)                                 │
│  ───────────────────────────────                                 │
│  Opens dashboard → Sees Health Score: 78/100                     │
│  → 1 warning: "Headline score dropped"                           │
│  → [Fix Now] → AI generates alternatives → Applied               │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Phase 4: Growth & Retention

```
Week 2: Unlocks "First Week Complete" achievement
Week 4: Roadmap complete → New roadmap generated based on progress
Month 2: Upgraded to paid for unlimited AI generations
Month 3: Using "Marketing CI/CD" for automated health checks
```

---

## Key UI Components

### 1. GTM Health Score Widget

The "at-a-glance" system health indicator.

```
┌─────────────────────────────────────────────────────┐
│  GTM Health Score                                   │
│                                                     │
│        ╭──────────────────╮                         │
│        │                  │                         │
│        │       78         │  🟢 Good                │
│        │      /100        │                         │
│        │                  │                         │
│        ╰──────────────────╯                         │
│                                                     │
│  ✅ Analytics: Installed & tracking                 │
│  ✅ OG Tags: Valid                                  │
│  ⚠️  Content: No post in 7 days (-5 pts)           │
│  ❌ Email: List < 100 subscribers (-10 pts)        │
│                                                     │
│  [View All Checks]  [Fix Issues]                    │
└─────────────────────────────────────────────────────┘
```

### 2. Today's Tasks Panel

Focused, actionable daily view.

```
┌─────────────────────────────────────────────────────┐
│  📋 Today's Focus                    Day 12 of 30   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ○ Post launch update on r/SideProject             │
│    Category: Reddit | Est: 15 min                   │
│    [Generate Post] [View Template] [Skip]           │
│                                                     │
│  ○ Reply to 3 relevant Reddit threads              │
│    Category: Community | Est: 20 min                │
│    [Find Threads] [Skip]                            │
│                                                     │
│  ✓ Tweet about yesterday's feature (Done 9:42 AM)  │
│    +10 XP earned                                    │
│                                                     │
├─────────────────────────────────────────────────────┤
│  Progress: ████████░░ 1/3 tasks | +10 XP today      │
└─────────────────────────────────────────────────────┘
```

### 3. Streak & XP Display

Gamification that motivates consistency.

```
┌─────────────────────────────────────────────────────┐
│  🔥 12-day streak                    Level 4        │
│  ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░ Longest: 18        │
│                                                     │
│  ⭐ 2,450 XP                                        │
│  ████████████████░░░░░░░░░░ 550 to Level 5          │
│                                                     │
│  Recent: 🏆 Reddit Warrior | 🎯 First Week Complete │
└─────────────────────────────────────────────────────┘
```

### 4. Quick Action Bar (IDE)

Terminal-style interface in MCP responses.

```
┌─────────────────────────────────────────────────────┐
│ DevGrowth GTM Copilot                               │
├─────────────────────────────────────────────────────┤
│                                                     │
│ > gtm today                                         │
│                                                     │
│ 📅 Day 12 | 🔥 12-day streak | ⭐ Level 4           │
│                                                     │
│ TODAY'S TASKS (2 remaining):                        │
│ ┌──────────────────────────────────────────────┐    │
│ │ 1. [REDDIT] Post launch update               │    │
│ │    Run: gtm generate reddit --subreddit      │    │
│ │         sideproject --type launch_update     │    │
│ │                                              │    │
│ │ 2. [COMMUNITY] Reply to 3 threads            │    │
│ │    Run: gtm find threads                     │    │
│ └──────────────────────────────────────────────┘    │
│                                                     │
│ Commands: today | generate | complete | streak      │
└─────────────────────────────────────────────────────┘
```

---

## Monetization Strategy

### Pricing Tiers

| Tier         | Price  | Target              | Key Features                                    |
| ------------ | ------ | ------------------- | ----------------------------------------------- |
| **Free**     | $0/mo  | Explorers           | Canvas, ICP, 5 AI gen/mo, Basic MCP             |
| **Builder**  | $19/mo | Active launchers    | 100 AI gen/mo, Full roadmap, Gamification       |
| **Scale**    | $49/mo | Revenue stage       | Unlimited AI, Marketing CI/CD, Social listening |
| **Lifetime** | $299   | Subscription averse | Builder tier forever                            |

### Upgrade Triggers

1. Hit AI generation limit during active launch
2. First paying customer (time to track properly)
3. Mentioned on social media (need alerts)
4. Health score drops below 60 (need monitoring)

### Revenue Model

- Primary: Subscription (MRR)
- Secondary: Lifetime deals (cash injection)
- Future: Affiliate marketplace (partner tools)

---

## Success Metrics

### North Star Metric

**Weekly Active GTM Actions (WAGA):** # of marketing tasks completed per week

### Supporting Metrics

| Metric                 | Target             | Why It Matters          |
| ---------------------- | ------------------ | ----------------------- |
| Daily MCP Usage        | 60%+ of paid users | IDE integration working |
| 7-Day Streak Rate      | 40%+ of paid users | Habit formation         |
| AI Gen per User/Week   | 15+                | Platform stickiness     |
| Free → Paid Conversion | 5%+                | Value demonstrated      |
| Monthly Churn          | <5%                | Retention working       |

---

## Implementation Priority

### Phase 1: MVP (Weeks 1-4)

- [x] MCP server with core tools
- [ ] Web dashboard with health score
- [ ] Today's tasks panel
- [ ] Basic gamification (streak, XP)

### Phase 2: Retention (Weeks 5-8)

- [ ] Marketing CI/CD automated checks
- [ ] Achievement system
- [ ] Social listening alerts
- [ ] Commit-triggered suggestions

### Phase 3: Scale (Weeks 9-12)

- [ ] Programmatic SEO engine
- [ ] Team features
- [ ] API access
- [ ] Integrations (Notion, Linear)

---

## Technical Architecture

### Frontend Stack

- **Framework:** TanStack Start (React + Vite)
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** TanStack Query (React Query)
- **Charts:** Recharts or Victory

### Backend Stack

- **Runtime:** Cloudflare Workers
- **Framework:** Hono
- **Database:** Cloudflare D1 (SQLite)
- **ORM:** Drizzle
- **AI:** Cloudflare Workers AI
- **Queue:** Cloudflare Queues

### MCP Integration

- **Protocol:** Model Context Protocol (MCP)
- **Transport:** stdio
- **SDK:** @modelcontextprotocol/sdk

---

## Appendix: Competitor Positioning

| Competitor       | Weakness                  | Our Advantage             |
| ---------------- | ------------------------- | ------------------------- |
| Reforge          | $2k/year, corporate focus | Free tier, IDE-native     |
| Demand Curve     | Text-heavy, passive       | Interactive, executable   |
| Indie Hackers    | Noise, survivorship bias  | Personalized, structured  |
| ShipFast         | Code only, no marketing   | Marketing complement      |
| Generic AI tools | No context, one-off       | Continuous, context-aware |

**Our Moat:** The only GTM tool that lives in the developer's IDE and compounds value through daily use.
