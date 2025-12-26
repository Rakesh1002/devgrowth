import { useState } from 'react'
import {
  CheckCircle2,
  Circle,
  Sparkles,
  Clock,
  ChevronRight,
  Copy,
  Check,
  Loader2,
  Calendar,
  SkipForward,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { Link } from '@tanstack/react-router'

interface Task {
  id: string
  title: string
  description?: string
  category: string
  day: number
  completed: boolean
  completedAt?: string
  estimatedMinutes?: number
  template?: string
  funnelStage?: string
}

interface TodaysTasksProps {
  tasks: Task[]
  currentDay: number
  totalDays: number
  projectId?: string
  onComplete?: (taskId: string) => Promise<void>
  onGenerate?: (taskId: string) => Promise<string>
  onSkip?: (taskId: string) => void
  isLoading?: boolean
}

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  reddit: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
  producthunt: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' },
  seo: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  email: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' },
  content: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
  social: { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
  community: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  default: { bg: 'bg-zinc-500/20', text: 'text-zinc-400', border: 'border-zinc-500/30' },
}

export function TodaysTasks({
  tasks,
  currentDay,
  totalDays,
  projectId,
  onComplete,
  onGenerate,
  onSkip,
  isLoading = false,
}: TodaysTasksProps) {
  const [completingId, setCompletingId] = useState<string | null>(null)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [generatedContent, setGeneratedContent] = useState<Record<string, string>>({})

  const todaysTasks = tasks.filter((t) => t.day === currentDay)
  const completedCount = todaysTasks.filter((t) => t.completed).length
  const totalCount = todaysTasks.length
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const handleComplete = async (taskId: string) => {
    if (!onComplete || completingId) return
    setCompletingId(taskId)
    try {
      await onComplete(taskId)
    } finally {
      setCompletingId(null)
    }
  }

  const handleGenerate = async (taskId: string) => {
    if (!onGenerate || generatingId) return
    setGeneratingId(taskId)
    try {
      const content = await onGenerate(taskId)
      setGeneratedContent((prev) => ({ ...prev, [taskId]: content }))
    } finally {
      setGeneratingId(null)
    }
  }

  const handleCopy = async (taskId: string, content: string) => {
    await navigator.clipboard.writeText(content)
    setCopiedId(taskId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-violet-400" />
              Today's Focus
            </h2>
            <p className="text-sm text-zinc-500">
              Day {currentDay} of {totalDays}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-zinc-100">
              {completedCount}/{totalCount}
            </div>
            <div className="text-xs text-zinc-500">tasks done</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-zinc-500">
            <span>+{completedCount * 10} XP earned today</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
        </div>
      </div>

      {/* Tasks list */}
      <div className="divide-y divide-zinc-800">
        {todaysTasks.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-zinc-200">All done for today!</h3>
            <p className="text-sm text-zinc-500 mt-1">
              Come back tomorrow for more tasks.
            </p>
          </div>
        ) : (
          todaysTasks.map((task) => {
            const colors = categoryColors[task.category] || categoryColors.default
            const content = generatedContent[task.id]

            return (
              <div
                key={task.id}
                className={cn(
                  'p-4 transition-colors',
                  task.completed && 'bg-zinc-800/30'
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <button
                    onClick={() => handleComplete(task.id)}
                    disabled={completingId === task.id || task.completed}
                    className={cn(
                      'flex-shrink-0 mt-0.5 transition-colors',
                      task.completed
                        ? 'text-emerald-500'
                        : 'text-zinc-600 hover:text-zinc-400'
                    )}
                  >
                    {completingId === task.id ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : task.completed ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  {/* Task content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          'text-sm font-medium',
                          task.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'
                        )}
                      >
                        {task.title}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium uppercase',
                          colors.bg,
                          colors.text
                        )}
                      >
                        {task.category}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-sm text-zinc-500 mt-1 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    {/* Generated content preview */}
                    {content && (
                      <div className="mt-3 p-3 rounded-lg bg-zinc-800/50 border border-zinc-700">
                        <p className="text-sm text-zinc-300 whitespace-pre-wrap line-clamp-4">
                          {content}
                        </p>
                        <button
                          onClick={() => handleCopy(task.id, content)}
                          className="mt-2 flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          {copiedId === task.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy to clipboard
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Task meta & actions */}
                    <div className="flex items-center gap-4 mt-3">
                      {task.estimatedMinutes && !task.completed && (
                        <span className="flex items-center gap-1 text-xs text-zinc-500">
                          <Clock className="h-3.5 w-3.5" />
                          ~{task.estimatedMinutes} min
                        </span>
                      )}

                      {task.completed && task.completedAt && (
                        <span className="text-xs text-emerald-500">
                          +10 XP • Done {new Date(task.completedAt).toLocaleTimeString()}
                        </span>
                      )}

                      {!task.completed && (
                        <div className="flex items-center gap-2">
                          {task.template && onGenerate && (
                            <button
                              onClick={() => handleGenerate(task.id)}
                              disabled={generatingId === task.id}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-300 text-xs font-medium hover:bg-violet-500/30 transition-colors disabled:opacity-50"
                            >
                              {generatingId === task.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5" />
                              )}
                              Generate
                            </button>
                          )}

                          {projectId && (
                            <Link
                              to={`/roadmap/${projectId}`}
                              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                              View in Roadmap
                              <ChevronRight className="h-3 w-3" />
                            </Link>
                          )}

                          {onSkip && (
                            <button
                              onClick={() => onSkip(task.id)}
                              className="flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                            >
                              <SkipForward className="h-3 w-3" />
                              Skip
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer - View full roadmap */}
      {projectId && (
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-800/30">
          <Link
            to={`/roadmap/${projectId}`}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 transition-colors"
          >
            View Full Roadmap
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  )
}

