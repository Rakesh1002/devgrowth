import { CheckCircle, Circle, ArrowRight } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { RoadmapTask, FunnelStage, RoadmapCategory } from '@devgrowth/shared/schemas'

interface StageCardProps {
  stage: FunnelStage
  tasks: RoadmapTask[]
  onCompleteTask: (taskId: string, completed: boolean) => void
  onSelectTask: (task: RoadmapTask) => void
  selectedTaskId?: string
  className?: string
}

const CATEGORY_COLORS: Record<RoadmapCategory, string> = {
  reddit: 'text-orange-400',
  producthunt: 'text-amber-400',
  seo: 'text-emerald-400',
  email: 'text-blue-400',
  content: 'text-purple-400',
  social: 'text-pink-400',
  community: 'text-cyan-400',
  other: 'text-zinc-400',
}

const STAGE_INFO: Record<FunnelStage, { title: string; tips: string[] }> = {
  awareness: {
    title: 'Awareness Stage (TOFU)',
    tips: [
      'Focus on providing value, not selling',
      'Target communities where your ICP hangs out',
      'Create shareable content that solves problems',
    ],
  },
  interest: {
    title: 'Interest Stage (MOFU)',
    tips: [
      'Capture emails with lead magnets',
      'Show social proof and case studies',
      'Build trust through consistent presence',
    ],
  },
  decision: {
    title: 'Decision Stage (BOFU)',
    tips: [
      'Address objections directly',
      'Offer risk-free trials or demos',
      'Use scarcity and urgency ethically',
    ],
  },
  action: {
    title: 'Action Stage',
    tips: [
      'Make the purchase process frictionless',
      'Follow up quickly with new users',
      'Ask for reviews and referrals',
    ],
  },
}

export function StageCard({
  stage,
  tasks,
  onCompleteTask,
  onSelectTask,
  selectedTaskId,
  className,
}: StageCardProps) {
  const info = STAGE_INFO[stage]
  const completedCount = tasks.filter((t) => t.completed).length
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <div className={cn('rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden', className)}>
      {/* Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-zinc-200">{info.title}</h3>
          <span className="text-sm text-zinc-500">
            {completedCount}/{tasks.length} done
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Tips */}
      <div className="p-4 bg-zinc-900/30 border-b border-zinc-800">
        <p className="text-xs text-zinc-500 mb-2">Tips for this stage:</p>
        <ul className="space-y-1">
          {info.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
              <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0 text-violet-400" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Tasks */}
      <div className="p-4 space-y-2 max-h-[300px] overflow-y-auto">
        {tasks.length === 0 ? (
          <p className="text-sm text-zinc-500 text-center py-4">
            No tasks assigned to this stage yet.
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => onSelectTask(task)}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all',
                task.completed
                  ? 'bg-zinc-800/30 opacity-60'
                  : 'bg-zinc-800/50 hover:bg-zinc-800',
                selectedTaskId === task.id && 'ring-1 ring-violet-500'
              )}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onCompleteTask(task.id, !task.completed)
                }}
              >
                {task.completed ? (
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 text-zinc-600 hover:text-zinc-400" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    'text-sm font-medium truncate',
                    task.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'
                  )}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-zinc-500">Day {task.day}</span>
                  <span
                    className={cn('text-xs capitalize', CATEGORY_COLORS[task.category])}
                  >
                    {task.category}
                  </span>
                </div>
              </div>

              {task.template && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400">
                  TEMPLATE
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

