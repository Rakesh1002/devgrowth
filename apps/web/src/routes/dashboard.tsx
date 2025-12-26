import { createFileRoute, Link } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import {
  useProjects,
  useUserProgress,
  useRoadmap,
  useCompleteTask,
  useAwardXp,
  useRecordActivity,
} from '../lib/api-client'
import {
  Plus,
  FolderOpen,
  Map,
  Target,
  ArrowRight,
  Rocket,
  Wand2,
} from 'lucide-react'
import { GTMHealthScore, defaultHealthChecks } from '../components/dashboard/GTMHealthScore'
import { TodaysTasks } from '../components/dashboard/TodaysTasks'
import { StreakWidget } from '../components/dashboard/StreakWidget'
import { QuickCommandBar } from '../components/dashboard/QuickCommandBar'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { data: projectsData, isLoading: projectsLoading } = useProjects()
  const { data: progressData, isLoading: progressLoading } = useUserProgress()
  const projects = projectsData?.data || []
  const userProgress = progressData?.data

  // Get the first/active project for demo
  const activeProject = projects[0]
  const { data: roadmapData, isLoading: roadmapLoading } = useRoadmap(
    activeProject?.id || '',
    { refetchInterval: 5000 }
  )

  const completeTask = useCompleteTask()
  const awardXp = useAwardXp()
  const recordActivity = useRecordActivity()

  // Record activity on mount
  useEffect(() => {
    recordActivity.mutate()
  }, [])

  // Calculate current day from roadmap
  const roadmap = roadmapData?.data
  const tasks = roadmap?.tasks || []
  const currentDay = roadmap?.currentDay || 1

  // Handle task completion
  const handleCompleteTask = async (taskId: string) => {
    if (!activeProject) return
    await completeTask.mutateAsync({
      taskId,
      data: { completed: true },
      projectId: activeProject.id,
    })
    await awardXp.mutateAsync({
      xpAmount: 10,
      reason: 'task_complete',
      projectId: activeProject.id,
    })
  }

  // Handle command from quick bar
  const handleCommand = async (command: string): Promise<string> => {
    const cmd = command.toLowerCase().trim()

    if (cmd === 'gtm today' || cmd === 'today') {
      const todaysTasks = tasks.filter((t: any) => t.day === currentDay)
      const completed = todaysTasks.filter((t: any) => t.completed).length
      return `📅 Day ${currentDay} | 🔥 ${userProgress?.currentStreak || 0}-day streak | ⭐ Level ${userProgress?.level || 1}

TODAY'S TASKS (${todaysTasks.length - completed} remaining):
${todaysTasks
  .map(
    (t: any, i: number) =>
      `${t.completed ? '✓' : '○'} ${i + 1}. [${t.category.toUpperCase()}] ${t.title}`
  )
  .join('\n')}

Commands: today | generate | complete | streak`
    }

    if (cmd === 'check streak' || cmd === 'streak') {
      return `🔥 Current Streak: ${userProgress?.currentStreak || 0} days
🏆 Longest Streak: ${userProgress?.longestStreak || 0} days
⭐ Level: ${userProgress?.level || 1}
💎 Total XP: ${userProgress?.xp || 0}

Keep going! ${7 - (userProgress?.currentStreak || 0)} days to unlock 7-Day Streak badge.`
    }

    if (cmd.startsWith('generate')) {
      return `✨ Content generation started!

To generate content:
1. Go to Editor → Select project → Choose type
2. Or use: devgrowth-mcp generate reddit in Cursor

Available types: reddit, tweet, blog, email`
    }

    if (cmd === 'help') {
      return `Available commands:
• gtm today - Show today's tasks
• check streak - View streak & XP
• generate [type] - Generate content
• what next - Get next recommendation

For full IDE integration, install devgrowth-mcp in Cursor.`
    }

    return `Unknown command: "${command}"

Type 'help' for available commands.`
  }

  const hasProjects = projects.length > 0
  const isLoading = projectsLoading || progressLoading

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Welcome header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">
            Welcome back{userProgress?.currentStreak ? ` 🔥` : ''}
          </h1>
          <p className="mt-1 text-zinc-400">
            {hasProjects
              ? "Here's your GTM command center. Let's ship some marketing."
              : 'Get started by creating your first project.'}
          </p>
        </div>

        {/* No projects state */}
        {!projectsLoading && !hasProjects && (
          <div className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-8 text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center mb-4">
              <Rocket className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-zinc-100 mb-2">
              Ready to launch your GTM?
            </h2>
            <p className="text-zinc-400 max-w-md mx-auto mb-6">
              Start with our guided onboarding to create a personalized 30-day
              marketing roadmap powered by AI.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:from-violet-600 hover:to-fuchsia-600 transition-all"
              >
                <Wand2 className="h-5 w-5" />
                Start Guided Setup
              </Link>
              <button className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700 transition-all">
                <Plus className="h-5 w-5" />
                Create Blank Project
              </button>
            </div>
          </div>
        )}

        {/* Main dashboard grid */}
        {hasProjects && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Left column - Health Score & Tasks */}
            <div className="lg:col-span-2 space-y-6">
              {/* GTM Health Score */}
              <GTMHealthScore
                projectId={activeProject?.id}
                checks={defaultHealthChecks}
                isLoading={projectsLoading}
              />

              {/* Today's Tasks */}
              <TodaysTasks
                tasks={tasks}
                currentDay={currentDay}
                totalDays={roadmap?.totalDays || 30}
                projectId={activeProject?.id}
                onComplete={handleCompleteTask}
                isLoading={roadmapLoading}
              />
            </div>

            {/* Right column - Streak & Commands */}
            <div className="space-y-6">
              {/* Streak Widget */}
              <StreakWidget
                currentStreak={userProgress?.currentStreak || 0}
                longestStreak={userProgress?.longestStreak || 0}
                level={userProgress?.level || 1}
                xp={userProgress?.xp || 0}
                totalTasksCompleted={userProgress?.totalTasksCompleted || 0}
                recentAchievements={userProgress?.achievements || []}
              />

              {/* Quick Command Bar */}
              <QuickCommandBar onCommand={handleCommand} />
            </div>
          </div>
        )}

        {/* Projects section */}
        {hasProjects && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-200">Your Projects</h2>
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-medium hover:from-violet-600 hover:to-fuchsia-600 transition-all"
              >
                <Plus className="h-4 w-4" />
                New Project
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project: any) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div>
          <h2 className="text-lg font-semibold text-zinc-200 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              title="Generate Content"
              description="Create SEO-optimized posts"
              href="/editor"
              icon={<Wand2 className="h-5 w-5" />}
              gradient="from-violet-500/20 to-fuchsia-500/20"
            />
            <QuickActionCard
              title="Reddit Post"
              description="Draft authentic launch posts"
              href="/tools/reddit-post"
              icon={<Target className="h-5 w-5" />}
              gradient="from-orange-500/20 to-red-500/20"
            />
            <QuickActionCard
              title="Grade Headlines"
              description="Score your landing page copy"
              href="/tools/headline-grader"
              icon={<Target className="h-5 w-5" />}
              gradient="from-cyan-500/20 to-blue-500/20"
            />
            <QuickActionCard
              title="Resource Library"
              description="Curated marketing guides"
              href="/resources"
              icon={<FolderOpen className="h-5 w-5" />}
              gradient="from-emerald-500/20 to-teal-500/20"
            />
          </div>
        </div>

        {/* IDE integration CTA */}
        <div className="mt-8 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100 mb-1">
                🚀 Level up with IDE Integration
              </h3>
              <p className="text-sm text-zinc-400 max-w-lg">
                Install the DevGrowth MCP server to run GTM commands directly from
                Cursor. Generate content, check tasks, and maintain your streak
                without leaving your code editor.
              </p>
            </div>
            <Link
              to="/settings"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 text-white font-medium hover:bg-violet-600 transition-colors"
            >
              Setup MCP
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function ProjectCard({ project }: { project: any }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 hover:border-zinc-700 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
          <FolderOpen className="h-5 w-5 text-violet-400" />
        </div>
      </div>
      <h3 className="font-medium text-zinc-200 mb-1 group-hover:text-violet-300 transition-colors">
        {project.name}
      </h3>
      <p className="text-sm text-zinc-500 line-clamp-2">
        {project.brandVoiceSummary || 'No brand voice defined'}
      </p>
      {project.websiteUrl && (
        <p className="text-xs text-zinc-600 mt-2 truncate">{project.websiteUrl}</p>
      )}
      <div className="mt-4 pt-3 border-t border-zinc-800 flex gap-2">
        <Link
          to="/roadmap/$projectId"
          params={{ projectId: project.id }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-300 text-xs font-medium hover:bg-violet-500/20 transition-colors"
        >
          <Map className="h-3.5 w-3.5" />
          Roadmap
        </Link>
        <Link
          to="/canvas/$projectId"
          params={{ projectId: project.id }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium hover:bg-zinc-700 transition-colors"
        >
          <Target className="h-3.5 w-3.5" />
          Canvas
        </Link>
      </div>
    </div>
  )
}

function QuickActionCard({
  title,
  description,
  href,
  icon,
  gradient,
}: {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  gradient: string
}) {
  return (
    <Link
      to={href}
      className={`block rounded-xl border border-zinc-800 bg-gradient-to-br ${gradient} p-4 hover:border-violet-500/50 transition-all group`}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="text-violet-400 group-hover:text-violet-300 transition-colors">
          {icon}
        </div>
        <h3 className="font-medium text-zinc-200 group-hover:text-violet-300 transition-colors">
          {title}
        </h3>
      </div>
      <p className="text-sm text-zinc-500">{description}</p>
    </Link>
  )
}
