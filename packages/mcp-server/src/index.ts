#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// Configuration
const API_BASE_URL = process.env.DEVGROWTH_API_URL || "http://localhost:8787";
const API_TOKEN = process.env.DEVGROWTH_API_TOKEN || "";

// =============================================================================
// API Client
// =============================================================================

async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}

// =============================================================================
// Tool Definitions
// =============================================================================

const TOOLS = [
  // GTM Progress & Tasks
  {
    name: "gtm_get_progress",
    description:
      "Get your current GTM (Go-To-Market) progress including roadmap status, completed tasks, and streak. Use this to check overall marketing progress.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID to get progress for",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "gtm_list_tasks",
    description:
      "List GTM tasks from your launch roadmap. Filter by day, category, or completion status. Categories: reddit, producthunt, seo, email, content, social, community.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        day: {
          type: "number",
          description: "Filter by specific day (1-30)",
        },
        category: {
          type: "string",
          enum: [
            "reddit",
            "producthunt",
            "seo",
            "email",
            "content",
            "social",
            "community",
          ],
          description: "Filter by category",
        },
        completed: {
          type: "boolean",
          description: "Filter by completion status",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "gtm_complete_task",
    description:
      "Mark a GTM task as complete. This updates your roadmap progress and awards XP.",
    inputSchema: {
      type: "object" as const,
      properties: {
        taskId: {
          type: "string",
          description: "Task ID to mark as complete",
        },
        projectId: {
          type: "string",
          description: "Project ID for XP tracking",
        },
      },
      required: ["taskId", "projectId"],
    },
  },
  {
    name: "gtm_get_todays_tasks",
    description:
      "Get today's GTM tasks based on your roadmap. Shows what marketing tasks you should focus on today.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
      },
      required: ["projectId"],
    },
  },

  // Content Generation
  {
    name: "gtm_generate_reddit_post",
    description:
      "Generate a Reddit post for your product. Optimized for subreddits like r/SideProject, r/IndiehHackers, etc.",
    inputSchema: {
      type: "object" as const,
      properties: {
        productName: {
          type: "string",
          description: "Name of your product",
        },
        problem: {
          type: "string",
          description: "The problem your product solves",
        },
        solution: {
          type: "string",
          description: "How your product solves it",
        },
        targetSubreddit: {
          type: "string",
          enum: [
            "sideproject",
            "indiehackers",
            "entrepreneur",
            "startups",
            "SaaS",
            "webdev",
          ],
          description: "Target subreddit",
        },
        productUrl: {
          type: "string",
          description: "URL to your product (optional)",
        },
      },
      required: ["productName", "problem", "solution", "targetSubreddit"],
    },
  },
  {
    name: "gtm_generate_tweet",
    description:
      "Generate a tweet or Twitter thread about your product, feature, or update. Optimized for engagement.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        topic: {
          type: "string",
          description: "What to tweet about (feature, launch, update, tip)",
        },
        context: {
          type: "string",
          description: "Additional context or details",
        },
        style: {
          type: "string",
          enum: ["casual", "professional", "build-in-public", "announcement"],
          description: "Tweet style",
        },
      },
      required: ["projectId", "topic"],
    },
  },
  {
    name: "gtm_generate_changelog",
    description:
      "Generate a changelog entry from your recent code changes. Perfect for release notes and updates.",
    inputSchema: {
      type: "object" as const,
      properties: {
        changes: {
          type: "string",
          description: "Description of code changes (or git diff summary)",
        },
        version: {
          type: "string",
          description: "Version number (e.g., 1.2.0)",
        },
        projectName: {
          type: "string",
          description: "Name of your project",
        },
      },
      required: ["changes", "projectName"],
    },
  },
  {
    name: "gtm_grade_headline",
    description:
      "Grade and improve a headline for your landing page, blog post, or ad. Get a score and alternatives.",
    inputSchema: {
      type: "object" as const,
      properties: {
        headline: {
          type: "string",
          description: "The headline to grade",
        },
        productType: {
          type: "string",
          enum: ["saas", "mobile_app", "devtool", "marketplace", "other"],
          description: "Type of product",
        },
        targetAudience: {
          type: "string",
          description: "Who is this headline for?",
        },
      },
      required: ["headline"],
    },
  },

  // GTM Canvas & Strategy
  {
    name: "gtm_get_canvas",
    description:
      "Get your GTM Canvas - the strategic overview of your go-to-market strategy including target beachhead, ICP, value prop, and channels.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "gtm_update_canvas",
    description:
      "Update a section of your GTM Canvas. Use this to refine your strategy.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        field: {
          type: "string",
          enum: [
            "targetBeachhead",
            "icpSummary",
            "valueProposition",
            "oneOffering",
            "oneTrafficSource",
            "oneConversionStrategy",
          ],
          description: "Canvas field to update",
        },
        value: {
          type: "string",
          description: "New value for the field",
        },
      },
      required: ["projectId", "field", "value"],
    },
  },
  {
    name: "gtm_get_icp",
    description:
      "Get your ICP (Ideal Customer Profile) persona including pain points, goals, and where they hang out.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
      },
      required: ["projectId"],
    },
  },

  // Resources & Knowledge
  {
    name: "gtm_get_resources",
    description:
      "Get curated marketing resources for a specific topic or task. Returns guides, tools, and examples.",
    inputSchema: {
      type: "object" as const,
      properties: {
        category: {
          type: "string",
          enum: [
            "reddit",
            "producthunt",
            "seo",
            "email",
            "content",
            "social",
            "community",
            "pricing",
            "landing_pages",
          ],
          description: "Resource category",
        },
        funnelStage: {
          type: "string",
          enum: ["awareness", "interest", "decision", "action"],
          description: "Marketing funnel stage",
        },
        search: {
          type: "string",
          description: "Search term",
        },
      },
    },
  },

  // Automation Triggers
  {
    name: "gtm_on_commit",
    description:
      "Process a git commit and suggest marketing actions. Call this after committing code to get marketing suggestions.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        commitMessage: {
          type: "string",
          description: "Git commit message",
        },
        filesChanged: {
          type: "array",
          items: { type: "string" },
          description: "List of changed files",
        },
      },
      required: ["projectId", "commitMessage"],
    },
  },
  {
    name: "gtm_analyze_readme",
    description:
      "Analyze your README.md and suggest improvements for marketing. Checks for missing sections, unclear value prop, etc.",
    inputSchema: {
      type: "object" as const,
      properties: {
        content: {
          type: "string",
          description: "README.md content",
        },
        productType: {
          type: "string",
          enum: ["b2b_saas", "b2c_app", "devtool", "oss", "mobile"],
          description: "Type of product",
        },
      },
      required: ["content"],
    },
  },
  {
    name: "gtm_check_og_tags",
    description:
      "Check Open Graph meta tags for a URL. Validates and suggests improvements for social sharing.",
    inputSchema: {
      type: "object" as const,
      properties: {
        url: {
          type: "string",
          description: "URL to check",
        },
      },
      required: ["url"],
    },
  },

  // Gamification
  {
    name: "gtm_get_streak",
    description:
      "Get your current marketing streak, XP, level, and achievements. Stay motivated!",
    inputSchema: {
      type: "object" as const,
      properties: {},
    },
  },
  {
    name: "gtm_record_activity",
    description:
      "Record daily marketing activity to maintain your streak. Call this when you do any marketing task.",
    inputSchema: {
      type: "object" as const,
      properties: {},
    },
  },

  // Projects
  {
    name: "gtm_list_projects",
    description: "List all your DevGrowth projects.",
    inputSchema: {
      type: "object" as const,
      properties: {},
    },
  },
  {
    name: "gtm_create_project",
    description: "Create a new project for GTM tracking.",
    inputSchema: {
      type: "object" as const,
      properties: {
        name: {
          type: "string",
          description: "Project name",
        },
        websiteUrl: {
          type: "string",
          description: "Website URL (optional)",
        },
      },
      required: ["name"],
    },
  },

  // Quick Commands (IDE-optimized)
  {
    name: "gtm_quick_status",
    description:
      "Get a quick one-line status of your GTM progress. Perfect for a fast check without leaving your code.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description:
            "Project ID (optional, uses first project if not specified)",
        },
      },
    },
  },
  {
    name: "gtm_what_next",
    description:
      "Get AI-powered recommendation for what marketing task to do next based on your current progress and goals.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        availableTime: {
          type: "number",
          description: "How many minutes you have available (default: 15)",
        },
      },
      required: ["projectId"],
    },
  },
  {
    name: "gtm_quick_generate",
    description:
      "Quickly generate marketing content based on type. Returns content immediately for copy/paste.",
    inputSchema: {
      type: "object" as const,
      properties: {
        projectId: {
          type: "string",
          description: "Project ID",
        },
        type: {
          type: "string",
          enum: [
            "tweet",
            "changelog",
            "reddit_title",
            "linkedin_post",
            "email_subject",
          ],
          description: "Type of content to generate",
        },
        context: {
          type: "string",
          description:
            "Additional context (e.g., feature name, update description)",
        },
      },
      required: ["projectId", "type"],
    },
  },
  {
    name: "gtm_help",
    description:
      "Get help on available GTM commands and how to use them effectively.",
    inputSchema: {
      type: "object" as const,
      properties: {
        topic: {
          type: "string",
          enum: [
            "getting-started",
            "tasks",
            "content",
            "strategy",
            "gamification",
            "all",
          ],
          description: "Help topic",
        },
      },
    },
  },
];

// =============================================================================
// Tool Handlers
// =============================================================================

async function handleToolCall(
  name: string,
  args: Record<string, unknown>
): Promise<string> {
  try {
    switch (name) {
      // GTM Progress & Tasks
      case "gtm_get_progress": {
        const { projectId } = args as { projectId: string };
        const [roadmapRes, progressRes] = await Promise.all([
          apiRequest(`/api/roadmap/${projectId}`),
          apiRequest("/api/gamification/progress"),
        ]);

        const roadmap = roadmapRes.data;
        const progress = progressRes.data;

        return JSON.stringify({
          roadmap: {
            status: roadmap?.status || "not_started",
            totalTasks: roadmap?.totalTasks || 0,
            completedTasks: roadmap?.completedTasks || 0,
            progressPercent: roadmap?.totalTasks
              ? Math.round((roadmap.completedTasks / roadmap.totalTasks) * 100)
              : 0,
          },
          gamification: {
            level: progress?.level || 1,
            xp: progress?.xp || 0,
            streak: progress?.currentStreak || 0,
            tasksCompleted: progress?.totalTasksCompleted || 0,
          },
        });
      }

      case "gtm_list_tasks": {
        const { projectId, day, category, completed } = args as {
          projectId: string;
          day?: number;
          category?: string;
          completed?: boolean;
        };

        const roadmapRes = await apiRequest(`/api/roadmap/${projectId}`);
        let tasks = roadmapRes.data?.tasks || [];

        if (day !== undefined) tasks = tasks.filter((t: any) => t.day === day);
        if (category) tasks = tasks.filter((t: any) => t.category === category);
        if (completed !== undefined)
          tasks = tasks.filter((t: any) => t.completed === completed);

        return JSON.stringify({
          tasks: tasks.map((t: any) => ({
            id: t.id,
            day: t.day,
            title: t.title,
            description: t.description,
            category: t.category,
            completed: t.completed,
            template: t.template,
          })),
          count: tasks.length,
        });
      }

      case "gtm_complete_task": {
        const { taskId, projectId } = args as {
          taskId: string;
          projectId: string;
        };

        await apiRequest(`/api/roadmap/tasks/${taskId}`, {
          method: "PATCH",
          body: JSON.stringify({ completed: true }),
        });

        // Award XP
        await apiRequest("/api/gamification/award-xp", {
          method: "POST",
          body: JSON.stringify({
            xpAmount: 10,
            reason: "task_complete",
            projectId,
          }),
        });

        return JSON.stringify({
          success: true,
          message: "Task completed! +10 XP earned.",
        });
      }

      case "gtm_get_todays_tasks": {
        const { projectId } = args as { projectId: string };
        const roadmapRes = await apiRequest(`/api/roadmap/${projectId}`);
        const tasks = roadmapRes.data?.tasks || [];

        // Calculate which day we're on based on roadmap creation
        const createdAt = new Date(roadmapRes.data?.generatedAt || Date.now());
        const now = new Date();
        const dayNumber = Math.min(
          30,
          Math.max(
            1,
            Math.ceil(
              (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
            )
          )
        );

        const todaysTasks = tasks.filter((t: any) => t.day === dayNumber);
        const incompleteTasks = todaysTasks.filter((t: any) => !t.completed);

        return JSON.stringify({
          currentDay: dayNumber,
          tasks: todaysTasks.map((t: any) => ({
            id: t.id,
            title: t.title,
            category: t.category,
            completed: t.completed,
            template: t.template,
          })),
          pendingCount: incompleteTasks.length,
        });
      }

      // Content Generation
      case "gtm_generate_reddit_post": {
        const { productName, problem, solution, targetSubreddit, productUrl } =
          args as {
            productName: string;
            problem: string;
            solution: string;
            targetSubreddit: string;
            productUrl?: string;
          };

        const res = await apiRequest("/tools/reddit-post", {
          method: "POST",
          body: JSON.stringify({
            productName,
            problem,
            solution,
            targetSubreddit,
            productUrl,
          }),
        });

        return JSON.stringify(res.data);
      }

      case "gtm_generate_tweet": {
        const { projectId, topic, context, style } = args as {
          projectId: string;
          topic: string;
          context?: string;
          style?: string;
        };

        const res = await apiRequest("/api/generate", {
          method: "POST",
          body: JSON.stringify({
            projectId,
            type: "tweet",
            prompt: `Generate a ${style || "casual"} tweet about: ${topic}. ${
              context ? `Context: ${context}` : ""
            }`,
          }),
        });

        return JSON.stringify({
          jobId: res.data.jobId,
          message: "Tweet generation started. Check back shortly for results.",
        });
      }

      case "gtm_generate_changelog": {
        const { changes, version, projectName } = args as {
          changes: string;
          version?: string;
          projectName: string;
        };

        // Generate changelog locally (simple version)
        const changelog = `## ${version ? `v${version}` : "Latest"} - ${
          new Date().toISOString().split("T")[0]
        }

### What's New in ${projectName}

${changes
  .split("\n")
  .filter((line) => line.trim())
  .map((change) => `- ${change.trim()}`)
  .join("\n")}

---
Made with ❤️ by the ${projectName} team`;

        return JSON.stringify({
          changelog,
          tweetVersion: `🚀 ${projectName} Update!\n\n${
            changes.split("\n")[0]
          }\n\nCheck it out 👇`,
        });
      }

      case "gtm_grade_headline": {
        const { headline, productType, targetAudience } = args as {
          headline: string;
          productType?: string;
          targetAudience?: string;
        };

        const res = await apiRequest("/tools/headline-grader", {
          method: "POST",
          body: JSON.stringify({ headline, productType, targetAudience }),
        });

        return JSON.stringify(res.data);
      }

      // GTM Canvas & Strategy
      case "gtm_get_canvas": {
        const { projectId } = args as { projectId: string };
        const res = await apiRequest(`/api/canvas/${projectId}`);

        return JSON.stringify(res.data || { status: "not_created" });
      }

      case "gtm_update_canvas": {
        const { projectId, field, value } = args as {
          projectId: string;
          field: string;
          value: string;
        };

        const res = await apiRequest(`/api/canvas/${projectId}`, {
          method: "PUT",
          body: JSON.stringify({ [field]: value }),
        });

        return JSON.stringify({
          success: true,
          updated: { [field]: value },
        });
      }

      case "gtm_get_icp": {
        const { projectId } = args as { projectId: string };
        const res = await apiRequest(`/api/icp/${projectId}`);

        const icps = res.data || [];
        const primary = icps.find((icp: any) => icp.isPrimary) || icps[0];

        if (!primary) {
          return JSON.stringify({
            status: "not_created",
            message: "No ICP defined yet.",
          });
        }

        return JSON.stringify({
          name: primary.name,
          role: primary.role,
          painPoints: primary.painPoints ? JSON.parse(primary.painPoints) : [],
          goals: primary.goals ? JSON.parse(primary.goals) : [],
          channels: primary.channels ? JSON.parse(primary.channels) : [],
          objections: primary.objections ? JSON.parse(primary.objections) : [],
        });
      }

      // Resources
      case "gtm_get_resources": {
        const { category, funnelStage, search } = args as {
          category?: string;
          funnelStage?: string;
          search?: string;
        };

        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (funnelStage) params.set("funnelStage", funnelStage);
        if (search) params.set("search", search);
        params.set("limit", "10");

        const res = await apiRequest(`/api/resources?${params.toString()}`);

        return JSON.stringify({
          resources: res.data.map((r: any) => ({
            title: r.title,
            url: r.url,
            description: r.description,
            category: r.category,
          })),
        });
      }

      // Automation Triggers
      case "gtm_on_commit": {
        const { projectId, commitMessage, filesChanged } = args as {
          projectId: string;
          commitMessage: string;
          filesChanged?: string[];
        };

        const suggestions: string[] = [];
        const lowerMessage = commitMessage.toLowerCase();

        // Analyze commit and suggest actions
        if (
          lowerMessage.includes("feature") ||
          lowerMessage.includes("add") ||
          lowerMessage.includes("new")
        ) {
          suggestions.push(
            "📢 New feature detected! Consider announcing on Twitter/X."
          );
          suggestions.push("📝 Generate a changelog entry for this update.");
        }

        if (lowerMessage.includes("fix") || lowerMessage.includes("bug")) {
          suggestions.push(
            "🐛 Bug fix detected. Consider thanking users who reported it."
          );
        }

        if (
          lowerMessage.includes("launch") ||
          lowerMessage.includes("release")
        ) {
          suggestions.push(
            "🚀 Launch commit detected! Check your Product Hunt launch checklist."
          );
          suggestions.push(
            "📣 Prepare Reddit posts for r/SideProject and r/IndiehHackers."
          );
        }

        if (filesChanged?.some((f) => f.includes("README"))) {
          suggestions.push(
            "📄 README updated. Verify it includes clear value proposition."
          );
        }

        if (
          filesChanged?.some(
            (f) => f.includes("landing") || f.includes("index.html")
          )
        ) {
          suggestions.push(
            "🎯 Landing page changed. Check OG tags are still correct."
          );
        }

        // Record activity for streak
        await apiRequest("/api/gamification/record-activity", {
          method: "POST",
        }).catch(() => {});

        return JSON.stringify({
          commit: commitMessage,
          suggestions,
          streakUpdated: true,
        });
      }

      case "gtm_analyze_readme": {
        const { content, productType } = args as {
          content: string;
          productType?: string;
        };

        const analysis: Record<string, any> = {
          score: 0,
          maxScore: 100,
          feedback: [],
          missing: [],
        };

        // Check for key sections
        const checks = [
          {
            pattern: /#{1,2}\s*(what|about|overview)/i,
            name: "Clear Description",
            points: 15,
          },
          {
            pattern: /#{1,2}\s*(feature|why|benefit)/i,
            name: "Features/Benefits",
            points: 15,
          },
          {
            pattern: /#{1,2}\s*(install|getting started|quick start)/i,
            name: "Getting Started",
            points: 15,
          },
          {
            pattern: /#{1,2}\s*(usage|how to|example)/i,
            name: "Usage Examples",
            points: 10,
          },
          { pattern: /\[!\[/i, name: "Badges/Screenshots", points: 10 },
          {
            pattern: /#{1,2}\s*(contributing)/i,
            name: "Contributing Guide",
            points: 5,
          },
          { pattern: /#{1,2}\s*(license)/i, name: "License", points: 5 },
          { pattern: /https?:\/\/[^\s]+/i, name: "Links", points: 5 },
          { pattern: /demo|try|live/i, name: "Demo Link", points: 10 },
          {
            pattern: /#{1,2}\s*(roadmap|future)/i,
            name: "Roadmap",
            points: 10,
          },
        ];

        for (const check of checks) {
          if (check.pattern.test(content)) {
            analysis.score += check.points;
            analysis.feedback.push(`✅ ${check.name}`);
          } else {
            analysis.missing.push(`❌ Missing: ${check.name}`);
          }
        }

        // Check length
        if (content.length < 500) {
          analysis.feedback.push(
            "⚠️ README is quite short. Consider adding more detail."
          );
        }

        return JSON.stringify(analysis);
      }

      case "gtm_check_og_tags": {
        const { url } = args as { url: string };
        const res = await apiRequest(
          `/tools/og-checker?url=${encodeURIComponent(url)}`
        );
        return JSON.stringify(res.data);
      }

      // Gamification
      case "gtm_get_streak": {
        const res = await apiRequest("/api/gamification/progress");
        const data = res.data;

        return JSON.stringify({
          streak: data?.currentStreak || 0,
          longestStreak: data?.longestStreak || 0,
          level: data?.level || 1,
          xp: data?.xp || 0,
          tasksCompleted: data?.totalTasksCompleted || 0,
          achievements: data?.achievements || [],
        });
      }

      case "gtm_record_activity": {
        const res = await apiRequest("/api/gamification/record-activity", {
          method: "POST",
        });
        const { progress, newAchievements } = res.data;

        let message = `Streak: ${progress.currentStreak} days 🔥`;
        if (newAchievements?.length > 0) {
          message += ` | New achievements: ${newAchievements.join(", ")} 🏆`;
        }

        return JSON.stringify({
          streak: progress.currentStreak,
          message,
          newAchievements,
        });
      }

      // Projects
      case "gtm_list_projects": {
        const res = await apiRequest("/api/projects");
        return JSON.stringify({
          projects: res.data.map((p: any) => ({
            id: p.id,
            name: p.name,
            websiteUrl: p.websiteUrl,
          })),
        });
      }

      case "gtm_create_project": {
        const { name, websiteUrl } = args as {
          name: string;
          websiteUrl?: string;
        };
        const res = await apiRequest("/api/projects", {
          method: "POST",
          body: JSON.stringify({ name, websiteUrl }),
        });

        return JSON.stringify({
          success: true,
          project: res.data,
          message: `Project "${name}" created! Now run gtm_get_progress to start your GTM journey.`,
        });
      }

      // Quick Commands (IDE-optimized)
      case "gtm_quick_status": {
        const { projectId } = args as { projectId?: string };

        // Get first project if not specified
        let pid = projectId;
        if (!pid) {
          const projectsRes = await apiRequest("/api/projects");
          pid = projectsRes.data?.[0]?.id;
          if (!pid) {
            return JSON.stringify({
              status:
                "📭 No projects yet. Run gtm_create_project to get started!",
            });
          }
        }

        const [roadmapRes, progressRes] = await Promise.all([
          apiRequest(`/api/roadmap/${pid}`).catch(() => ({ data: null })),
          apiRequest("/api/gamification/progress").catch(() => ({
            data: null,
          })),
        ]);

        const roadmap = roadmapRes.data;
        const progress = progressRes.data;

        const streak = progress?.currentStreak || 0;
        const level = progress?.level || 1;
        const tasks = roadmap?.tasks || [];
        const completedToday = tasks.filter(
          (t: any) => t.completed && t.day === (roadmap?.currentDay || 1)
        ).length;
        const totalToday = tasks.filter(
          (t: any) => t.day === (roadmap?.currentDay || 1)
        ).length;

        const statusLine = `📅 Day ${
          roadmap?.currentDay || 1
        } | ✅ ${completedToday}/${totalToday} tasks | 🔥 ${streak} day streak | ⭐ Level ${level}`;

        return JSON.stringify({
          status: statusLine,
          projectId: pid,
        });
      }

      case "gtm_what_next": {
        const { projectId, availableTime = 15 } = args as {
          projectId: string;
          availableTime?: number;
        };

        const [roadmapRes, icpRes, canvasRes] = await Promise.all([
          apiRequest(`/api/roadmap/${projectId}`).catch(() => ({ data: null })),
          apiRequest(`/api/icp/${projectId}`).catch(() => ({ data: [] })),
          apiRequest(`/api/canvas/${projectId}`).catch(() => ({ data: null })),
        ]);

        const tasks = roadmapRes.data?.tasks || [];
        const currentDay = roadmapRes.data?.currentDay || 1;
        const icp = icpRes.data?.[0];

        // Find incomplete tasks for today and upcoming
        const incompleteTasks = tasks.filter((t: any) => !t.completed);
        const todaysTasks = incompleteTasks.filter(
          (t: any) => t.day === currentDay
        );

        // Prioritize by time available
        let recommendation: any = null;
        let reason = "";

        if (todaysTasks.length > 0) {
          // Sort by estimated time (quick wins first if time is limited)
          const sortedTasks = [...todaysTasks].sort((a: any, b: any) => {
            const timeA = a.estimatedMinutes || 15;
            const timeB = b.estimatedMinutes || 15;
            return timeA - timeB;
          });

          // Find task that fits in available time
          recommendation =
            sortedTasks.find(
              (t: any) => (t.estimatedMinutes || 15) <= availableTime
            ) || sortedTasks[0];
          reason = `This is today's priority task for Day ${currentDay}.`;
        } else if (incompleteTasks.length > 0) {
          // Look ahead to tomorrow's tasks
          recommendation = incompleteTasks[0];
          reason = `You've completed today's tasks! Here's what's coming up.`;
        }

        if (!recommendation) {
          return JSON.stringify({
            recommendation: null,
            message:
              "🎉 All tasks complete! Check your dashboard for new opportunities.",
            suggestion:
              'Consider posting a "build in public" update on Twitter about your progress.',
          });
        }

        return JSON.stringify({
          recommendation: {
            id: recommendation.id,
            title: recommendation.title,
            category: recommendation.category,
            estimatedMinutes: recommendation.estimatedMinutes || 15,
            template: recommendation.template,
          },
          reason,
          quickAction: `To complete this task, you can generate content with: gtm_quick_generate`,
          targetAudience: icp
            ? `Remember, your ICP is: ${icp.name} - ${icp.role}`
            : null,
        });
      }

      case "gtm_quick_generate": {
        const { projectId, type, context } = args as {
          projectId: string;
          type: string;
          context?: string;
        };

        // Get project context
        const [projectRes, icpRes] = await Promise.all([
          apiRequest(`/api/projects/${projectId}`).catch(() => ({
            data: null,
          })),
          apiRequest(`/api/icp/${projectId}`).catch(() => ({ data: [] })),
        ]);

        const project = projectRes.data;
        const icp = icpRes.data?.[0];
        const productName = project?.name || "My Product";

        let content = "";

        switch (type) {
          case "tweet":
            content = `🚀 Just shipped a new update to ${productName}!

${context || "Working on making it even better for you."}

What feature would you love to see next? 👇

#buildinpublic #indiehackers`;
            break;

          case "changelog":
            content = `## What's New

${
  context
    ? context
        .split(",")
        .map((c) => `- ${c.trim()}`)
        .join("\n")
    : "- Bug fixes and improvements"
}

Thanks for your continued support! 🙏`;
            break;

          case "reddit_title":
            content = `[Show-off Saturday] ${productName} - ${
              context || "A tool I built to solve my own problem"
            }`;
            break;

          case "linkedin_post":
            content = `After months of building in public, I'm excited to share an update on ${productName}.

${
  context ||
  "The journey of building a product from scratch has taught me so much."
}

Key lessons learned:
• Start with a clear problem
• Talk to users early and often
• Ship fast, iterate faster

What's been your biggest learning as a founder? I'd love to hear your experiences.

#startup #entrepreneurship #buildinpublic`;
            break;

          case "email_subject":
            content = `🎉 ${productName}: ${
              context || "Big update just dropped!"
            }`;
            break;

          default:
            content = `Content for ${productName}: ${
              context || "Update coming soon!"
            }`;
        }

        return JSON.stringify({
          type,
          content,
          characterCount: content.length,
          tip:
            type === "tweet"
              ? "Keep tweets under 280 characters for best engagement."
              : null,
        });
      }

      case "gtm_help": {
        const { topic = "all" } = args as { topic?: string };

        const helpSections: Record<string, string> = {
          "getting-started": `
🚀 GETTING STARTED WITH DEVGROWTH

1. Create a project: gtm_create_project
2. Check your status: gtm_quick_status
3. See today's tasks: gtm_get_todays_tasks
4. Complete a task: gtm_complete_task

Quick tip: Run gtm_what_next to get personalized recommendations!
`,
          tasks: `
📋 TASK MANAGEMENT

• gtm_get_todays_tasks - See what's due today
• gtm_list_tasks - List all tasks (filter by day/category)
• gtm_complete_task - Mark task as done (+10 XP!)
• gtm_what_next - Get smart recommendation

Categories: reddit, producthunt, seo, email, content, social, community
`,
          content: `
✍️ CONTENT GENERATION

• gtm_quick_generate - Fast content for copy/paste
  Types: tweet, changelog, reddit_title, linkedin_post, email_subject

• gtm_generate_reddit_post - Full Reddit post with story
• gtm_generate_tweet - Twitter thread or single tweet
• gtm_grade_headline - Score and improve headlines
• gtm_generate_changelog - Release notes from changes
`,
          strategy: `
🎯 GTM STRATEGY

• gtm_get_canvas - View your GTM Canvas
• gtm_update_canvas - Update strategy sections
• gtm_get_icp - View your Ideal Customer Profile
• gtm_get_resources - Get curated marketing resources
• gtm_analyze_readme - Improve your GitHub README
`,
          gamification: `
🏆 GAMIFICATION & STREAKS

• gtm_get_streak - Check streak, XP, level, achievements
• gtm_record_activity - Log activity (maintains streak)
• gtm_get_progress - Full progress report

Earn XP by completing tasks! Keep your streak alive by doing at least one task per day.
`,
        };

        if (topic === "all") {
          return JSON.stringify({
            help: Object.values(helpSections).join("\n---\n"),
          });
        }

        return JSON.stringify({
          help:
            helpSections[topic] ||
            `Unknown topic: ${topic}. Try: getting-started, tasks, content, strategy, gamification`,
        });
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return JSON.stringify({
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

// =============================================================================
// Prompts
// =============================================================================

const PROMPTS = [
  {
    name: "gtm_daily_standup",
    description: "Get your daily GTM standup - what to focus on today",
    arguments: [
      {
        name: "projectId",
        description: "Your project ID",
        required: true,
      },
    ],
  },
  {
    name: "gtm_launch_checklist",
    description: "Pre-launch checklist to ensure you're ready",
    arguments: [
      {
        name: "launchPlatform",
        description:
          "Where are you launching? (producthunt, reddit, hackernews)",
        required: true,
      },
    ],
  },
  {
    name: "gtm_content_ideas",
    description: "Generate content ideas based on your product and ICP",
    arguments: [
      {
        name: "projectId",
        description: "Your project ID",
        required: true,
      },
      {
        name: "contentType",
        description: "Type of content (blog, tweet, reddit, video)",
        required: true,
      },
    ],
  },
];

// =============================================================================
// Server Setup
// =============================================================================

const server = new Server(
  {
    name: "devgrowth-mcp",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// List tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS,
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const result = await handleToolCall(name, args || {});

  return {
    content: [{ type: "text", text: result }],
  };
});

// List resources
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: "devgrowth://gtm-canvas",
      name: "GTM Canvas",
      description: "Your Go-To-Market strategy canvas",
      mimeType: "application/json",
    },
    {
      uri: "devgrowth://roadmap",
      name: "Launch Roadmap",
      description: "Your 30-day launch roadmap",
      mimeType: "application/json",
    },
    {
      uri: "devgrowth://icp",
      name: "ICP Profile",
      description: "Your Ideal Customer Profile",
      mimeType: "application/json",
    },
  ],
}));

// Read resources
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  // These would need a projectId to work properly
  // For now, return instructions
  return {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify({
          message:
            "Use gtm_list_projects to get your project ID, then use the appropriate tool.",
        }),
      },
    ],
  };
});

// List prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: PROMPTS,
}));

// Get prompt
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "gtm_daily_standup":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Run a GTM daily standup for project ${
                args?.projectId || "my project"
              }:
1. First, get today's tasks using gtm_get_todays_tasks
2. Check my streak with gtm_get_streak
3. Get my overall progress with gtm_get_progress
4. Summarize what I should focus on today and celebrate any wins!`,
            },
          },
        ],
      };

    case "gtm_launch_checklist":
      const platform = args?.launchPlatform || "producthunt";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Create a ${platform} launch checklist:
1. Get relevant resources with gtm_get_resources for ${platform}
2. Check OG tags with gtm_check_og_tags
3. Generate a launch post with the appropriate generator
4. Provide a comprehensive pre-launch checklist`,
            },
          },
        ],
      };

    case "gtm_content_ideas":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Generate ${
                args?.contentType || "blog"
              } content ideas for project ${args?.projectId || "my project"}:
1. Get my ICP with gtm_get_icp
2. Get my GTM canvas with gtm_get_canvas
3. Based on my target audience and value prop, suggest 5 content ideas
4. For each idea, explain why it would resonate with my ICP`,
            },
          },
        ],
      };

    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("DevGrowth MCP Server running on stdio");
}

main().catch(console.error);
