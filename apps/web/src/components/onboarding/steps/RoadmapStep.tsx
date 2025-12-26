import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Loader2,
  CheckCircle,
  Sparkles,
  Rocket,
  Calendar,
  Target,
  Users,
  Mail,
  MessageSquare,
  BarChart3,
  Globe,
} from 'lucide-react'
import { Button } from '../../ui/button'
import { useRoadmap, useGenerateRoadmap } from '../../../lib/api-client'
import type { OnboardingProgress } from '@devgrowth/shared/schemas'
import { cn } from '../../../lib/utils'

interface RoadmapStepProps {
  projectId: string | null
  progress: OnboardingProgress
  onUpdateProgress: (updates: Partial<OnboardingProgress>) => Promise<void>
  onCompleteStep: (step: number) => Promise<void>
}

const CATEGORY_CONFIG: Record<
  string,
  { icon: any; color: string; bgColor: string }
> = {
  reddit: {
    icon: MessageSquare,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
  },
  producthunt: {
    icon: Rocket,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
  },
  seo: {
    icon: Globe,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
  },
  email: {
    icon: Mail,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
  },
  content: {
    icon: MessageSquare,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
  },
  social: {
    icon: Users,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10',
  },
  community: {
    icon: Users,
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
  },
  other: {
    icon: Target,
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-500/10',
  },
}

export function RoadmapStep({
  projectId,
  progress,
  onUpdateProgress,
}: RoadmapStepProps) {
  const { data: roadmapData, isLoading: roadmapLoading } = useRoadmap(
    projectId || '',
    {
      refetchInterval:
        !progress.roadmapGenerated &&
        roadmapData?.data?.status === 'generating'
          ? 3000
          : undefined,
    }
  )
  const roadmap = roadmapData?.data

  const generateRoadmapMutation = useGenerateRoadmap()

  useEffect(() => {
    if (roadmap && roadmap.status === 'ready' && !progress.roadmapGenerated) {
      onUpdateProgress({ roadmapGenerated: true })
    }
  }, [roadmap, progress.roadmapGenerated, onUpdateProgress])

  const handleGenerateRoadmap = async () => {
    if (!projectId) return
    try {
      await generateRoadmapMutation.mutateAsync({ projectId })
    } catch (error) {
      console.error('Failed to generate roadmap:', error)
    }
  }

  const isGenerating =
    generateRoadmapMutation.isPending ||
    (roadmap && roadmap.status === 'generating')

  // Group tasks by week
  const tasksByWeek =
    roadmap?.tasks?.reduce(
      (acc: Record<number, any[]>, task: any) => {
        const week = Math.ceil(task.day / 7)
        if (!acc[week]) acc[week] = []
        acc[week].push(task)
        return acc
      },
      {}
    ) || {}

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-zinc-100 mb-3">
          Your 30-Day Launch Roadmap
        </h2>
        <p className="text-zinc-400">
          A personalized, actionable plan to launch and grow your product.
        </p>
      </motion.div>

      {/* Generate Button */}
      {!roadmap && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 p-8 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center"
        >
          <Rocket className="h-16 w-16 mx-auto mb-4 text-violet-400" />
          <h3 className="text-xl font-semibold text-zinc-100 mb-2">
            Ready to Launch?
          </h3>
          <p className="text-zinc-400 text-sm mb-6 max-w-md mx-auto">
            Based on your GTM canvas and recommended channel, we'll create a
            day-by-day launch plan with actionable tasks.
          </p>
          <Button
            onClick={handleGenerateRoadmap}
            size="lg"
            className="bg-gradient-to-r from-violet-600 to-purple-600"
          >
            <Sparkles className="h-5 w-5 mr-2" />
            Generate My Roadmap
          </Button>
        </motion.div>
      )}

      {/* Generating State */}
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-xl border border-violet-500/30 bg-violet-500/5 text-center mb-8"
        >
          <Loader2 className="h-16 w-16 mx-auto mb-4 text-violet-400 animate-spin" />
          <h3 className="text-xl font-semibold text-zinc-100 mb-2">
            Building your roadmap...
          </h3>
          <p className="text-zinc-400 text-sm">
            AI is creating a customized 30-day launch plan just for you.
          </p>
        </motion.div>
      )}

      {/* Roadmap Preview */}
      {roadmap && roadmap.status === 'ready' && roadmap.tasks && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 text-center">
              <p className="text-3xl font-bold text-zinc-100">
                {roadmap.totalTasks}
              </p>
              <p className="text-sm text-zinc-400">Total Tasks</p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 text-center">
              <p className="text-3xl font-bold text-emerald-400">
                {roadmap.completedTasks || 0}
              </p>
              <p className="text-sm text-zinc-400">Completed</p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 text-center">
              <p className="text-3xl font-bold text-violet-400">30</p>
              <p className="text-sm text-zinc-400">Days</p>
            </div>
          </div>

          {/* Week Breakdown */}
          {Object.entries(tasksByWeek)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([week, tasks]: [string, any[]]) => (
              <motion.div
                key={week}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Number(week) * 0.1 }}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-violet-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-100">
                      Week {week}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {tasks.length} tasks
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {tasks.slice(0, 3).map((task: any) => {
                    const config = CATEGORY_CONFIG[task.category] || CATEGORY_CONFIG.other
                    const Icon = config.icon

                    return (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-zinc-800/50"
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded flex items-center justify-center flex-shrink-0',
                            config.bgColor
                          )}
                        >
                          <Icon className={cn('h-4 w-4', config.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-zinc-200 truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-zinc-500">
                            Day {task.day}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  {tasks.length > 3 && (
                    <p className="text-xs text-zinc-500 text-center py-2">
                      +{tasks.length - 3} more tasks
                    </p>
                  )}
                </div>
              </motion.div>
            ))}

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="p-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-center"
          >
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-emerald-400" />
            <h3 className="text-xl font-semibold text-zinc-100 mb-2">
              Your GTM Setup is Complete!
            </h3>
            <p className="text-zinc-400 mb-4">
              You now have a personalized strategy and roadmap. Click "Finish
              Setup" to access your dashboard and start executing.
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>Product Analyzed</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>ICP Defined</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>Channel Selected</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

