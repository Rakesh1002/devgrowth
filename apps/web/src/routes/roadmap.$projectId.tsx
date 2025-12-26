import { createFileRoute, Link } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import { useState } from 'react'
import {
  useRoadmap,
  useCompleteTask,
  useProject,
  useProductAnalysis,
  useGenerateRoadmap,
  useAnalyzeUrl,
} from '../lib/api-client'
import {
  CheckCircle,
  Circle,
  Loader2,
  Calendar,
  Target,
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Flame,
  ArrowLeft,
  RefreshCw,
  Globe,
} from 'lucide-react'
import type { RoadmapCategory } from '@devgrowth/shared/schemas'

export const Route = createFileRoute('/roadmap/$projectId')({
  component: RoadmapPage,
})

const CATEGORY_COLORS: Record<RoadmapCategory, { bg: string; text: string; border: string }> = {
  reddit: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  producthunt: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  seo: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  email: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  content: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  social: { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/30' },
  community: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  other: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-500/30' },
}

const CATEGORY_LABELS: Record<RoadmapCategory, string> = {
  reddit: 'Reddit',
  producthunt: 'Product Hunt',
  seo: 'SEO',
  email: 'Email',
  content: 'Content',
  social: 'Social',
  community: 'Community',
  other: 'Other',
}

function RoadmapPage() {
  const { projectId } = Route.useParams()

  const { data: projectData, isLoading: projectLoading } = useProject(projectId)
  const project = projectData?.data

  const { data: analysisData, isLoading: analysisLoading } = useProductAnalysis(projectId)
  const analysis = analysisData?.data

  const {
    data: roadmapData,
    isLoading: roadmapLoading,
    refetch: refetchRoadmap,
  } = useRoadmap(projectId, {
    refetchInterval:
      roadmapData?.data?.status === 'generating' ? 3000 : undefined,
  })
  const roadmap = roadmapData?.data

  const generateRoadmapMutation = useGenerateRoadmap()
  const analyzeUrlMutation = useAnalyzeUrl()
  const completeTaskMutation = useCompleteTask()

  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const toggleTask = (taskId: string) => {
    const newExpanded = new Set(expandedTasks)
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId)
    } else {
      newExpanded.add(taskId)
    }
    setExpandedTasks(newExpanded)
  }

  const handleCopyTemplate = async (template: string, taskId: string) => {
    await navigator.clipboard.writeText(template)
    setCopiedId(taskId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleCompleteTask = (taskId: string, completed: boolean) => {
    completeTaskMutation.mutate({
      taskId,
      data: { completed },
      projectId,
    })
  }

  const handleGenerateRoadmap = () => {
    generateRoadmapMutation.mutate({ projectId })
  }

  const handleAnalyzeUrl = () => {
    if (project?.websiteUrl) {
      analyzeUrlMutation.mutate({ projectId, url: project.websiteUrl })
    }
  }

  const isLoading = projectLoading || roadmapLoading

  // Group tasks by week
  const tasksByWeek = roadmap?.tasks?.reduce(
    (acc, task) => {
      const week = Math.ceil(task.day / 7)
      if (!acc[week]) acc[week] = []
      acc[week].push(task)
      return acc
    },
    {} as Record<number, typeof roadmap.tasks>
  )

  const progressPercent = roadmap
    ? Math.round((roadmap.completedTasks / roadmap.totalTasks) * 100) || 0
    : 0

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Back Link */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100 mb-2">
            Launch Roadmap
          </h1>
          <p className="text-zinc-400">
            {project?.name
              ? `30-day marketing plan for ${project.name}`
              : 'Your personalized 30-day marketing plan'}
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-violet-400 animate-spin" />
          </div>
        ) : !roadmap || roadmap.status === 'generating' ? (
          /* Generate Roadmap CTA */
          <div className="space-y-6">
            {/* Product Analysis Card */}
            {analysis && analysis.status === 'completed' ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5 text-emerald-400" />
                  Product Analysis Complete
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-zinc-500">Product Type:</span>
                    <p className="text-zinc-300 capitalize">
                      {analysis.productType?.replace('_', ' ') || 'Unknown'}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-500">Tech Stack:</span>
                    <p className="text-zinc-300">
                      {analysis.techStack?.slice(0, 3).join(', ') || 'Unknown'}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-zinc-500">Target Audience:</span>
                    <p className="text-zinc-300">
                      {analysis.targetAudience || 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>
            ) : project?.websiteUrl && !analysis ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="font-semibold text-zinc-200 mb-2 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-zinc-400" />
                  Analyze Your Product First
                </h3>
                <p className="text-sm text-zinc-400 mb-4">
                  We'll scan your website to understand your product and create
                  a personalized roadmap.
                </p>
                <button
                  onClick={handleAnalyzeUrl}
                  disabled={analyzeUrlMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-200 text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
                >
                  {analyzeUrlMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Target className="h-4 w-4" />
                      Analyze {project.websiteUrl}
                    </>
                  )}
                </button>
              </div>
            ) : null}

            {/* Generate CTA */}
            <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 p-8 text-center">
              {roadmap?.status === 'generating' ? (
                <>
                  <Loader2 className="h-12 w-12 text-violet-400 mx-auto mb-4 animate-spin" />
                  <h3 className="text-xl font-semibold text-zinc-200 mb-2">
                    Generating Your Roadmap...
                  </h3>
                  <p className="text-zinc-400 mb-4">
                    Our AI is crafting a personalized 30-day launch plan for
                    you. This usually takes 30-60 seconds.
                  </p>
                </>
              ) : (
                <>
                  <Sparkles className="h-12 w-12 text-violet-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-zinc-200 mb-2">
                    Ready to Launch?
                  </h3>
                  <p className="text-zinc-400 mb-6">
                    Generate a personalized 30-day roadmap with actionable tasks
                    and copy-paste templates.
                  </p>
                  <button
                    onClick={handleGenerateRoadmap}
                    disabled={generateRoadmapMutation.isPending}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-semibold hover:from-violet-600 hover:to-fuchsia-600 transition-all disabled:opacity-50"
                  >
                    {generateRoadmapMutation.isPending ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Starting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5" />
                        Generate My Roadmap
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          /* Roadmap Content */
          <div className="space-y-6">
            {/* Progress Card */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20">
                    <Flame className="h-6 w-6 text-violet-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-200">
                      Launch Progress
                    </h3>
                    <p className="text-sm text-zinc-500">
                      {roadmap.completedTasks} of {roadmap.totalTasks} tasks
                      completed
                    </p>
                  </div>
                </div>
                <div className="text-3xl font-bold text-violet-400">
                  {progressPercent}%
                </div>
              </div>
              <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Tasks by Week */}
            {tasksByWeek &&
              Object.entries(tasksByWeek).map(([week, tasks]) => (
                <div key={week} className="space-y-3">
                  <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Week {week}
                    {week === '1' && (
                      <span className="text-xs text-emerald-400">
                        (Quick Wins)
                      </span>
                    )}
                    {week === '4' && (
                      <span className="text-xs text-amber-400">
                        (Launch Time!)
                      </span>
                    )}
                  </h3>

                  <div className="space-y-2">
                    {tasks.map((task) => {
                      const isExpanded = expandedTasks.has(task.id)
                      const categoryStyle =
                        CATEGORY_COLORS[task.category as RoadmapCategory] ||
                        CATEGORY_COLORS.other

                      return (
                        <div
                          key={task.id}
                          className={`rounded-xl border bg-zinc-900/50 overflow-hidden transition-all ${
                            task.completed
                              ? 'border-zinc-800/50 opacity-60'
                              : 'border-zinc-800'
                          }`}
                        >
                          {/* Task Header */}
                          <div
                            className="flex items-center gap-4 p-4 cursor-pointer"
                            onClick={() => toggleTask(task.id)}
                          >
                            {/* Complete Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleCompleteTask(task.id, !task.completed)
                              }}
                              className="flex-shrink-0"
                            >
                              {task.completed ? (
                                <CheckCircle className="h-6 w-6 text-emerald-400" />
                              ) : (
                                <Circle className="h-6 w-6 text-zinc-600 hover:text-zinc-400 transition-colors" />
                              )}
                            </button>

                            {/* Day Badge */}
                            <span className="flex-shrink-0 text-xs font-medium text-zinc-500 w-12">
                              Day {task.day}
                            </span>

                            {/* Category Badge */}
                            <span
                              className={`flex-shrink-0 px-2 py-0.5 rounded text-xs font-medium ${categoryStyle.bg} ${categoryStyle.text} border ${categoryStyle.border}`}
                            >
                              {CATEGORY_LABELS[task.category as RoadmapCategory]}
                            </span>

                            {/* Title */}
                            <span
                              className={`flex-1 font-medium ${task.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}
                            >
                              {task.title}
                            </span>

                            {/* Expand Icon */}
                            {isExpanded ? (
                              <ChevronDown className="h-5 w-5 text-zinc-500" />
                            ) : (
                              <ChevronRight className="h-5 w-5 text-zinc-500" />
                            )}
                          </div>

                          {/* Expanded Content */}
                          {isExpanded && (
                            <div className="px-4 pb-4 pt-0 border-t border-zinc-800">
                              {/* Description */}
                              {task.description && (
                                <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                                  {task.description}
                                </p>
                              )}

                              {/* Template */}
                              {task.template && (
                                <div className="mt-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-zinc-500">
                                      Copy-Paste Template
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleCopyTemplate(task.template!, task.id)
                                      }
                                      className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                                    >
                                      {copiedId === task.id ? (
                                        <>
                                          <Check className="h-3 w-3" />
                                          Copied!
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          Copy
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <div className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700">
                                    <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-mono">
                                      {task.template}
                                    </pre>
                                  </div>
                                </div>
                              )}

                              {/* Resources */}
                              {task.resources && task.resources.length > 0 && (
                                <div className="mt-4">
                                  <span className="text-xs font-medium text-zinc-500 block mb-2">
                                    Helpful Resources
                                  </span>
                                  <div className="flex flex-wrap gap-2">
                                    {task.resources.map((resource, i) => (
                                      <a
                                        key={i}
                                        href={resource}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-800 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                                      >
                                        <ExternalLink className="h-3 w-3" />
                                        {new URL(resource).hostname}
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}

            {/* Regenerate Button */}
            <div className="flex justify-center pt-4">
              <button
                onClick={handleGenerateRoadmap}
                disabled={generateRoadmapMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 hover:text-zinc-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate Roadmap
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

